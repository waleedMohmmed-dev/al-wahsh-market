-- Remove storage and fields for product galleries, offers, and persisted orders.
-- Product discounts remain represented by old_price > price.

DROP FUNCTION IF EXISTS public.get_orders_stats();
DROP FUNCTION IF EXISTS public.create_order(text, text, text, text, jsonb);
DROP SEQUENCE IF EXISTS public.order_number_seq;

DROP TABLE IF EXISTS public.order_items;
DROP TABLE IF EXISTS public.orders;
DROP TABLE IF EXISTS public.offers;

ALTER TABLE public.products
  DROP COLUMN IF EXISTS gallery_images,
  DROP COLUMN IF EXISTS is_on_sale;
