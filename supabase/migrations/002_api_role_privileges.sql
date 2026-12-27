-- Apply this migration to existing projects where the initial schema was
-- already installed without the PostgREST role grants below.
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON
  public.restaurants,
  public.food_categories,
  public.food_items
TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.profiles,
  public.delivery_addresses,
  public.orders,
  public.order_items
TO authenticated;

GRANT USAGE, SELECT ON SEQUENCE public.order_number_seq TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;
