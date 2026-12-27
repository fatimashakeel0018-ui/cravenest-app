-- ============================================================
-- CraveNest MVP — Sample Seed Data (Idempotent)
-- Uses bundled high-resolution local assets inside /public/images/
-- Run AFTER 001_initial_schema.sql
-- ============================================================

-- 1. FOOD CATEGORIES
INSERT INTO public.food_categories (name, slug, image_url, sort_order) VALUES
  ('Burgers', 'burgers', '/images/rest-hearth-burger.png', 1),
  ('Biryani & Desi', 'biryani-desi', '/images/rest-spice-hearth.png', 2),
  ('Wood-Fired Pizza', 'pizza', '/images/rest-ember-crust.png', 3),
  ('Noodles & Bowls', 'noodles-bowls', '/images/rest-noodle-nest.png', 4),
  ('Fresh & Healthy', 'fresh-healthy', '/images/rest-green-bowl.png', 5),
  ('Desserts & Coffee', 'desserts-coffee', '/images/rest-sugar-crumb.svg', 6)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  image_url = EXCLUDED.image_url,
  sort_order = EXCLUDED.sort_order;

-- 2. RESTAURANTS
INSERT INTO public.restaurants (
  name, slug, description, cuisine_type, image_url, address,
  delivery_time_min, delivery_time_max, delivery_fee, min_order_amount,
  rating_display, is_featured, is_active
) VALUES
  (
    'Hearth & Bun',
    'hearth-and-bun',
    'Hand-smashed grass-fed patties, toasted brioche buns, and rosemary sea-salt fries crafted fresh for every order.',
    'Burgers & Grill',
    '/images/rest-hearth-burger.png',
    '42 Maple Arcade, Gulberg',
    20, 35, 2.49, 8.00, 4.8, true, true
  ),
  (
    'Spice Hearth',
    'spice-hearth',
    'Slow-dum saffron biryanis, smoky charcoal kebabs, and comforting home-style curries steeped in whole spices.',
    'Biryani & Desi',
    '/images/rest-spice-hearth.png',
    '18 Courtyard Lane, Model Town',
    30, 45, 1.99, 10.00, 4.9, true, true
  ),
  (
    'Ember Crust',
    'ember-crust',
    '48-hour fermented sourdough crusts blistered inside a stone oven, topped with San Marzano sauce and fresh basil.',
    'Wood-Fired Pizza',
    '/images/rest-ember-crust.png',
    '9 Terrace Walk, DHA Phase 5',
    25, 40, 2.99, 12.00, 4.7, true, true
  ),
  (
    'Noodle Nest',
    'noodle-nest',
    'Velvety broths, glossy wok-tossed noodles, jammy soft-boiled eggs, and crisp seasonal greens.',
    'Noodles & Asian',
    '/images/rest-noodle-nest.png',
    '105 Willow Street, Johar Town',
    25, 35, 2.49, 9.00, 4.8, true, true
  ),
  (
    'Verde Harvest',
    'verde-harvest',
    'Sun-bright Mediterranean bowls, crispy herb falafel, whipped hummus, and vibrant roasted vegetables.',
    'Fresh & Healthy',
    '/images/rest-green-bowl.png',
    '74 Garden Row, Clifton',
    20, 30, 1.99, 9.00, 4.7, true, true
  ),
  (
    'Sugar & Crumb',
    'sugar-and-crumb',
    'Small-batch fudge brownies, honey pistachio baklava, and cold-brew caramel lattes for sweet moments.',
    'Desserts & Coffee',
    '/images/rest-sugar-crumb.svg',
    '12 Bakery Square, Clifton',
    15, 25, 1.49, 6.00, 4.9, true, true
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  cuisine_type = EXCLUDED.cuisine_type,
  image_url = EXCLUDED.image_url,
  address = EXCLUDED.address,
  delivery_time_min = EXCLUDED.delivery_time_min,
  delivery_time_max = EXCLUDED.delivery_time_max,
  delivery_fee = EXCLUDED.delivery_fee,
  min_order_amount = EXCLUDED.min_order_amount,
  rating_display = EXCLUDED.rating_display,
  is_featured = EXCLUDED.is_featured,
  is_active = EXCLUDED.is_active;

-- 3. FOOD ITEMS (only insert if restaurant doesn't already have that item name)
WITH items (r_slug, c_slug, name, description, price, image_url, is_veg, is_pop, is_avail) AS (
  VALUES
    -- Hearth & Bun
    ('hearth-and-bun', 'burgers', 'Classic Double Smash', 'Two seared beef patties, aged cheddar, caramelized onions, crisp lettuce, and smoky house sauce on brioche.', 11.99, '/images/rest-hearth-burger.png', false, true, true),
    ('hearth-and-bun', 'burgers', 'Truffle Mushroom Melt', 'Roasted cremini mushrooms, melted Swiss cheese, garlic aioli, and fresh arugula on toasted brioche.', 12.99, '/images/rest-hearth-burger.png', false, false, true),
    ('hearth-and-bun', 'burgers', 'Crispy Garden Crunch', 'Golden spiced chickpea & herb patty, avocado slaw, pickled jalapeños, and tangy yogurt sauce.', 10.49, '/images/rest-green-bowl.png', true, true, true),
    ('hearth-and-bun', 'burgers', 'Rosemary Sea-Salt Fries', 'Twice-cooked crisp skin-on fries tossed with fresh rosemary and house dipping aioli.', 4.99, '/images/rest-hearth-burger.png', true, false, true),

    -- Spice Hearth
    ('spice-hearth', 'biryani-desi', 'Royal Saffron Chicken Biryani', 'Slow-cooked basmati rice layered with marinated chicken, saffron milk, mint, fried onions, and cool cucumber raita.', 12.49, '/images/rest-spice-hearth.png', false, true, true),
    ('spice-hearth', 'biryani-desi', 'Smoky Beef Dum Biryani', 'Tender spiced beef simmered overnight with whole cardamom, caramelized shallots, and aromatic rice.', 14.49, '/images/rest-spice-hearth.png', false, true, true),
    ('spice-hearth', 'biryani-desi', 'Garden Vegetable Pulao', 'Fragrant spiced basmati tossed with roasted cauliflower, sweet peas, carrots, and toasted cashews.', 9.99, '/images/rest-spice-hearth.png', true, false, true),
    ('spice-hearth', 'biryani-desi', 'Charred Malai Chicken Skewers', 'Creamy herb-marinated chicken grilled over charcoal, served with mint chutney and warm flatbread.', 11.29, '/images/rest-spice-hearth.png', false, false, true),

    -- Ember Crust
    ('ember-crust', 'pizza', 'Wood-Fired Margherita', 'San Marzano tomato base, fresh fior di latte mozzarella, torn sweet basil, and extra-virgin olive oil.', 13.49, '/images/rest-ember-crust.png', true, true, true),
    ('ember-crust', 'pizza', 'Spicy Pepperoni & Honey', 'Crisp cupped pepperoni, bubbling mozzarella, chili flakes, and a warm drizzle of wildflower honey.', 15.99, '/images/rest-ember-crust.png', false, true, true),
    ('ember-crust', 'pizza', 'Roasted Garlic Chicken', 'Smoky grilled chicken, caramelized red onions, charred corn, creamy garlic sauce, and fresh parsley.', 14.99, '/images/rest-ember-crust.png', false, false, true),
    ('ember-crust', 'pizza', 'Blistered Herb Flatbread', 'Stone-baked sourdough flatbread brushed with rosemary garlic butter and flaky sea salt.', 6.99, '/images/rest-ember-crust.png', true, false, true),

    -- Noodle Nest
    ('noodle-nest', 'noodles-bowls', 'Sesame Chicken Ramen', 'Rich savory broth, springy wheat noodles, seared chicken, jammy egg, baby bok choy, and toasted sesame.', 13.99, '/images/rest-noodle-nest.png', false, true, true),
    ('noodle-nest', 'noodles-bowls', 'Chili Garlic Wok Noodles', 'Glossy hand-pulled noodles tossed with bell peppers, scallions, roasted garlic oil, and crushed chilies.', 11.49, '/images/rest-noodle-nest.png', true, true, true),
    ('noodle-nest', 'noodles-bowls', 'Miso Mushroom Broth Bowl', 'Umami white miso broth with crispy shiitake mushrooms, soft tofu, sweet corn, and nori.', 12.29, '/images/rest-noodle-nest.png', true, false, true),
    ('noodle-nest', 'noodles-bowls', 'Crispy Honey Soy Wings', 'Double-fried golden chicken wings glazed in ginger-soy caramel and topped with scallions.', 9.49, '/images/rest-noodle-nest.png', false, false, true),

    -- Verde Harvest
    ('verde-harvest', 'fresh-healthy', 'Crispy Falafel Harvest Bowl', 'Herb falafel, whipped hummus, roasted sweet potatoes, cucumber, tomatoes, pomegranate, and tahini drizzle.', 11.79, '/images/rest-green-bowl.png', true, true, true),
    ('verde-harvest', 'fresh-healthy', 'Chargrilled Lemon Chicken Bowl', 'Warm farro grains, lemon-oregano chicken breast, feta crumble, olives, and crisp baby greens.', 13.49, '/images/rest-green-bowl.png', false, true, true),
    ('verde-harvest', 'fresh-healthy', 'Smoked Halloumi Warm Salad', 'Golden seared halloumi, roasted beets, candied walnuts, orange segments, and honey-mustard dressing.', 12.99, '/images/rest-green-bowl.png', true, false, true),
    ('verde-harvest', 'fresh-healthy', 'Whipped Hummus & Warm Pita', 'Silky chickpea hummus topped with paprika oil, toasted pine nuts, and fluffy pita triangles.', 6.49, '/images/rest-green-bowl.png', true, false, true),

    -- Sugar & Crumb
    ('sugar-and-crumb', 'desserts-coffee', 'Warm Fudge Brownie Box', 'Three rich dark-chocolate brownies with crackly tops, dusted with Dutch-process cocoa.', 8.99, '/images/rest-sugar-crumb.svg', true, true, true),
    ('sugar-and-crumb', 'desserts-coffee', 'Honey Pistachio Baklava', 'Flaky golden phyllo layered with roasted pistachios and finished in fragrant orange-blossom honey.', 7.99, '/images/rest-sugar-crumb.svg', true, true, true),
    ('sugar-and-crumb', 'desserts-coffee', 'Iced Caramel Cloud Latte', 'Double espresso poured over chilled milk, house salted caramel syrup, and velvet foam.', 5.49, '/images/rest-sugar-crumb.svg', true, true, true),
    ('sugar-and-crumb', 'desserts-coffee', 'Cardamom Cold Brew', 'Slow-steeped smooth cold brew infused with freshly crushed green cardamom pods.', 4.99, '/images/rest-sugar-crumb.svg', true, false, true)
)
INSERT INTO public.food_items (
  restaurant_id, category_id, name, description, price, image_url,
  is_vegetarian, is_popular, is_available
)
SELECT
  r.id,
  c.id,
  i.name,
  i.description,
  i.price,
  i.image_url,
  i.is_veg,
  i.is_pop,
  i.is_avail
FROM items i
JOIN public.restaurants r ON r.slug = i.r_slug
JOIN public.food_categories c ON c.slug = i.c_slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.food_items existing
  WHERE existing.restaurant_id = r.id AND existing.name = i.name
);
