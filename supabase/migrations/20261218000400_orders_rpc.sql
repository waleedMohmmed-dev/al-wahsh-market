-- =============================================================================
-- ASWAQ ELWAHSH (أسواق الوحش) — Phase 5: Atomic Order Creation & Stats RPCs
-- =============================================================================

CREATE SEQUENCE IF NOT EXISTS public.order_number_seq START WITH 1001 INCREMENT BY 1;

-- 1. Atomic, server-verified order creation RPC
-- Runs as SECURITY DEFINER so anonymous customers can place orders ONLY through
-- this validated, atomic function without weakening RLS on orders/order_items.
CREATE OR REPLACE FUNCTION public.create_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_customer_notes text DEFAULT NULL,
  p_items jsonb DEFAULT '[]'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_name text := btrim(COALESCE(p_customer_name, ''));
  v_phone text := btrim(COALESCE(p_customer_phone, ''));
  v_address text := btrim(COALESCE(p_customer_address, ''));
  v_notes text := NULLIF(btrim(COALESCE(p_customer_notes, '')), '');
  v_item jsonb;
  v_slug text;
  v_qty integer;
  v_product record;
  v_offer record;
  v_unit_price numeric(10, 2);
  v_line_total numeric(10, 2);
  v_subtotal numeric(10, 2) := 0;
  v_delivery_fee numeric(10, 2) := 0;
  v_total numeric(10, 2) := 0;
  v_order_id uuid;
  v_order_number text;
  v_seq bigint;
  v_prepared_items jsonb := '[]'::jsonb;
  v_discount numeric(10, 2);
  v_discounted numeric(10, 2);
BEGIN
  IF char_length(v_name) < 3 THEN
    RAISE EXCEPTION 'يرجى إدخال الاسم بالكامل (٣ أحرف على الأقل)';
  END IF;

  IF v_phone !~ '^01[0125][0-9]{8}$' THEN
    RAISE EXCEPTION 'يرجى إدخال رقم هاتف مصري صحيح مكون من ١١ رقم يبدأ بـ 01';
  END IF;

  IF char_length(v_address) < 8 THEN
    RAISE EXCEPTION 'يرجى إدخال العنوان بالتفصيل لتسهيل التوصيل';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'سلة التسوق فارغة، أضف منتجات أولاً';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_slug := btrim(COALESCE(v_item ->> 'slug', ''));
    IF v_slug = '' THEN
      RAISE EXCEPTION 'معرف المنتج غير صالح';
    END IF;

    IF (v_item ->> 'quantity') IS NULL OR (v_item ->> 'quantity') !~ '^[0-9]+$' THEN
      RAISE EXCEPTION 'الكمية المطلوبة غير صالحة';
    END IF;

    v_qty := (v_item ->> 'quantity')::integer;
    IF v_qty < 1 OR v_qty > 99 THEN
      RAISE EXCEPTION 'الكمية يجب أن تكون بين 1 و 99';
    END IF;

    SELECT p.id, p.name, p.slug, p.price, p.old_price, p.is_active, p.is_available
    INTO v_product
    FROM public.products p
    WHERE p.slug = v_slug
    LIMIT 1;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'أحد المنتجات في السلة غير موجود: %', v_slug;
    END IF;

    IF NOT v_product.is_active OR NOT v_product.is_available THEN
      RAISE EXCEPTION 'المنتج "%" غير متوفر حالياً', v_product.name;
    END IF;

    v_unit_price := v_product.price;

    -- Apply active, non-expired offer consistently with storefront catalog logic
    SELECT o.discount_type, o.discount_value
    INTO v_offer
    FROM public.offers o
    WHERE o.product_id = v_product.id
      AND o.is_active = true
      AND o.starts_at <= timezone('utc', now())
      AND (o.ends_at IS NULL OR o.ends_at > timezone('utc', now()))
    ORDER BY o.created_at DESC
    LIMIT 1;

    IF FOUND THEN
      IF v_offer.discount_type = 'percentage' THEN
        v_discount := (v_unit_price * v_offer.discount_value) / 100.0;
      ELSE
        v_discount := v_offer.discount_value;
      END IF;
      v_discounted := GREATEST(0, round(v_unit_price - v_discount, 2));
      IF v_discounted < v_unit_price AND (v_product.old_price IS NULL OR v_product.old_price <= v_unit_price) THEN
        v_unit_price := v_discounted;
      END IF;
    END IF;

    v_line_total := round(v_unit_price * v_qty, 2);
    v_subtotal := v_subtotal + v_line_total;

    v_prepared_items := v_prepared_items || jsonb_build_object(
      'product_id', v_product.id,
      'product_name', v_product.name,
      'unit_price', v_unit_price,
      'quantity', v_qty,
      'line_total', v_line_total
    );
  END LOOP;

  v_total := v_subtotal + v_delivery_fee;
  v_seq := nextval('public.order_number_seq');
  v_order_number := 'ORD-' || to_char(timezone('utc', now()), 'YYYYMMDD') || '-' || lpad(v_seq::text, 4, '0');

  INSERT INTO public.orders (
    order_number,
    customer_name,
    customer_phone,
    customer_address,
    customer_notes,
    subtotal,
    delivery_fee,
    total,
    status
  )
  VALUES (
    v_order_number,
    v_name,
    v_phone,
    v_address,
    v_notes,
    v_subtotal,
    v_delivery_fee,
    v_total,
    'pending'
  )
  RETURNING id INTO v_order_id;

  INSERT INTO public.order_items (
    order_id,
    product_id,
    product_name,
    unit_price,
    quantity,
    line_total
  )
  SELECT
    v_order_id,
    (elem ->> 'product_id')::uuid,
    elem ->> 'product_name',
    (elem ->> 'unit_price')::numeric(10, 2),
    (elem ->> 'quantity')::integer,
    (elem ->> 'line_total')::numeric(10, 2)
  FROM jsonb_array_elements(v_prepared_items) AS elem;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'delivery_fee', v_delivery_fee,
    'total', v_total,
    'items', v_prepared_items
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_order(text, text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order(text, text, text, text, jsonb) TO anon, authenticated;

-- 2. Admin-only efficient aggregate stats RPC for /admin/orders
CREATE OR REPLACE FUNCTION public.get_orders_stats()
RETURNS TABLE (
  total_orders bigint,
  pending_orders bigint,
  confirmed_orders bigint,
  processing_orders bigint,
  completed_orders bigint,
  cancelled_orders bigint,
  total_order_value numeric
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  RETURN QUERY
  SELECT
    count(*)::bigint AS total_orders,
    count(*) FILTER (WHERE status = 'pending')::bigint AS pending_orders,
    count(*) FILTER (WHERE status = 'confirmed')::bigint AS confirmed_orders,
    count(*) FILTER (WHERE status = 'processing')::bigint AS processing_orders,
    count(*) FILTER (WHERE status = 'completed')::bigint AS completed_orders,
    count(*) FILTER (WHERE status = 'cancelled')::bigint AS cancelled_orders,
    COALESCE(sum(total) FILTER (WHERE status <> 'cancelled'), 0)::numeric AS total_order_value
  FROM public.orders;
END;
$$;

REVOKE ALL ON FUNCTION public.get_orders_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_orders_stats() TO authenticated;
