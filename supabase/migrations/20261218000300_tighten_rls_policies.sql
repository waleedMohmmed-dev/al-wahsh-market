-- =============================================================================
-- ASWAQ ELWAHSH (أسواق الوحش) — Phase 3: Tighten RLS Policies
-- Eliminates multiple permissive SELECT policies on catalog tables while
-- preserving strict admin-only write access and private orders protection.
-- =============================================================================

-- 1. Categories
DROP POLICY IF EXISTS "Public can read active categories" ON public.categories;
DROP POLICY IF EXISTS "Admins have full access to categories" ON public.categories;

CREATE POLICY "Categories select policy"
  ON public.categories
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can insert categories"
  ON public.categories
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update categories"
  ON public.categories
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete categories"
  ON public.categories
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 2. Products
DROP POLICY IF EXISTS "Public can read active products" ON public.products;
DROP POLICY IF EXISTS "Admins have full access to products" ON public.products;

CREATE POLICY "Products select policy"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can insert products"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update products"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete products"
  ON public.products
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 3. Offers
DROP POLICY IF EXISTS "Public can read valid active offers" ON public.offers;
DROP POLICY IF EXISTS "Admins have full access to offers" ON public.offers;

CREATE POLICY "Offers select policy"
  ON public.offers
  FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR (
      is_active = true
      AND starts_at <= timezone('utc', now())
      AND (ends_at IS NULL OR ends_at > timezone('utc', now()))
      AND EXISTS (
        SELECT 1
        FROM public.products p
        WHERE p.id = offers.product_id
          AND p.is_active = true
      )
    )
  );

CREATE POLICY "Admins can insert offers"
  ON public.offers
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update offers"
  ON public.offers
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete offers"
  ON public.offers
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4. Orders (explicit admin-only policies)
DROP POLICY IF EXISTS "Admins have full access to orders" ON public.orders;

CREATE POLICY "Admins can select orders"
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can insert orders"
  ON public.orders
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update orders"
  ON public.orders
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete orders"
  ON public.orders
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 5. Order Items (explicit admin-only policies)
DROP POLICY IF EXISTS "Admins have full access to order_items" ON public.order_items;

CREATE POLICY "Admins can select order_items"
  ON public.order_items
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can insert order_items"
  ON public.order_items
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update order_items"
  ON public.order_items
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete order_items"
  ON public.order_items
  FOR DELETE
  TO authenticated
  USING (public.is_admin());
