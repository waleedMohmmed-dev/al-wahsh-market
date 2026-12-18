-- Remove admin-only database access for dashboard sections that no longer exist.
-- Customer order creation remains available through the SECURITY DEFINER RPC.

DROP POLICY IF EXISTS "Admins can insert categories" ON public.categories;
DROP POLICY IF EXISTS "Admins can update categories" ON public.categories;
DROP POLICY IF EXISTS "Admins can delete categories" ON public.categories;

DROP POLICY IF EXISTS "Admins can insert offers" ON public.offers;
DROP POLICY IF EXISTS "Admins can update offers" ON public.offers;
DROP POLICY IF EXISTS "Admins can delete offers" ON public.offers;

DROP POLICY IF EXISTS "Admins can select orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can insert orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can update orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can delete orders" ON public.orders;

DROP POLICY IF EXISTS "Admins can select order_items" ON public.order_items;
DROP POLICY IF EXISTS "Admins can insert order_items" ON public.order_items;
DROP POLICY IF EXISTS "Admins can update order_items" ON public.order_items;
DROP POLICY IF EXISTS "Admins can delete order_items" ON public.order_items;

DROP FUNCTION IF EXISTS public.get_orders_stats();
