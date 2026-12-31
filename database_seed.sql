-- Demo accounts for local testing only.
-- Vendor login: demo-vendor@example.test / DemoVendor123!
-- Customer login: demo-customer@example.test / DemoCustomer123!
INSERT IGNORE INTO users (email, password_hash, first_name, last_name, phone, email_verified_at)
VALUES
    ('demo-vendor@example.test', '$2a$12$BSH/K8zxxrxsb493tQnaO.qNpC.HzKcy2hLE2gVjBSAVLpZmEqhre', 'Demo', 'Vendor', NULL, UTC_TIMESTAMP()),
    ('demo-customer@example.test', '$2a$12$k1RQjuM2hOor18KW1FF16.m4h8B7ULbUSJGFa92JHTlKmYD32UESa', 'Demo', 'Customer', NULL, UTC_TIMESTAMP());

INSERT IGNORE INTO vendors
    (user_id, name, description, location, phone, categories, opening_time, closing_time, prep_minutes, is_open)
SELECT
    user_id,
    'Chop Box Campus Kitchen',
    'Ghanaian favourites, freshly prepared for the campus.',
    'University of Ghana, Legon - Main Gate',
    '+233 00 000 0000',
    JSON_ARRAY('Meals', 'Snacks', 'Drinks'),
    '08:00:00',
    '20:00:00',
    20,
    TRUE
FROM users
WHERE email = 'demo-vendor@example.test';

INSERT INTO menu_items (vendor_id, name, description, price, category, template, is_available)
SELECT v.vendor_id, 'Smoky Jollof & Chicken', 'Party-style jollof rice served with grilled chicken.', 45.00, 'Meals', 'rice', TRUE
FROM vendors v
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND NOT EXISTS (
      SELECT 1 FROM menu_items m
      WHERE m.vendor_id = v.vendor_id AND m.name = 'Smoky Jollof & Chicken'
  );

INSERT INTO menu_items (vendor_id, name, description, price, category, template, is_available)
SELECT v.vendor_id, 'Waakye Special', 'Waakye with gari, spaghetti, shito, and your choice of extras.', 38.00, 'Meals', 'rice', TRUE
FROM vendors v
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND NOT EXISTS (
      SELECT 1 FROM menu_items m
      WHERE m.vendor_id = v.vendor_id AND m.name = 'Waakye Special'
  );

INSERT INTO menu_items (vendor_id, name, description, price, category, template, is_available)
SELECT v.vendor_id, 'Banku & Grilled Tilapia', 'Banku with grilled tilapia, pepper, and fresh vegetables.', 55.00, 'Meals', 'none', TRUE
FROM vendors v
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND NOT EXISTS (
      SELECT 1 FROM menu_items m
      WHERE m.vendor_id = v.vendor_id AND m.name = 'Banku & Grilled Tilapia'
  );

INSERT INTO menu_items (vendor_id, name, description, price, category, template, is_available)
SELECT v.vendor_id, 'Chicken Shawarma', 'Grilled chicken, fresh vegetables, and house sauce in a wrap.', 35.00, 'Quick Meals', 'none', TRUE
FROM vendors v
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND NOT EXISTS (
      SELECT 1 FROM menu_items m
      WHERE m.vendor_id = v.vendor_id AND m.name = 'Chicken Shawarma'
  );

INSERT INTO menu_items (vendor_id, name, description, price, category, template, is_available)
SELECT v.vendor_id, 'Chilled Sobolo', 'House-brewed hibiscus drink with ginger and pineapple.', 12.00, 'Drinks', 'drink', TRUE
FROM vendors v
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND NOT EXISTS (
      SELECT 1 FROM menu_items m
      WHERE m.vendor_id = v.vendor_id AND m.name = 'Chilled Sobolo'
  );

INSERT INTO menu_customization_groups (item_id, name, selection_type, is_required, display_order)
SELECT m.item_id, 'Choose a protein', 'single', TRUE, 0
FROM menu_items m
JOIN vendors v ON v.vendor_id = m.vendor_id
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND m.name = 'Smoky Jollof & Chicken'
  AND NOT EXISTS (
      SELECT 1 FROM menu_customization_groups g
      WHERE g.item_id = m.item_id AND g.name = 'Choose a protein'
  );

INSERT INTO menu_customization_groups (item_id, name, selection_type, is_required, display_order)
SELECT m.item_id, 'Add a side', 'multiple', FALSE, 1
FROM menu_items m
JOIN vendors v ON v.vendor_id = m.vendor_id
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND m.name = 'Smoky Jollof & Chicken'
  AND NOT EXISTS (
      SELECT 1 FROM menu_customization_groups g
      WHERE g.item_id = m.item_id AND g.name = 'Add a side'
  );

INSERT INTO menu_customization_groups (item_id, name, selection_type, is_required, display_order)
SELECT m.item_id, 'Extras', 'quantity', FALSE, 0
FROM menu_items m
JOIN vendors v ON v.vendor_id = m.vendor_id
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND m.name = 'Waakye Special'
  AND NOT EXISTS (
      SELECT 1 FROM menu_customization_groups g
      WHERE g.item_id = m.item_id AND g.name = 'Extras'
  );

INSERT INTO menu_customization_options (group_id, name, price, display_order)
SELECT g.group_id, 'Grilled chicken', 0.00, 0
FROM menu_customization_groups g
JOIN menu_items m ON m.item_id = g.item_id
JOIN vendors v ON v.vendor_id = m.vendor_id
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND m.name = 'Smoky Jollof & Chicken'
  AND g.name = 'Choose a protein'
  AND NOT EXISTS (
      SELECT 1 FROM menu_customization_options o
      WHERE o.group_id = g.group_id AND o.name = 'Grilled chicken'
  );

INSERT INTO menu_customization_options (group_id, name, price, display_order)
SELECT g.group_id, 'Fried fish', 8.00, 1
FROM menu_customization_groups g
JOIN menu_items m ON m.item_id = g.item_id
JOIN vendors v ON v.vendor_id = m.vendor_id
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND m.name = 'Smoky Jollof & Chicken'
  AND g.name = 'Choose a protein'
  AND NOT EXISTS (
      SELECT 1 FROM menu_customization_options o
      WHERE o.group_id = g.group_id AND o.name = 'Fried fish'
  );

INSERT INTO menu_customization_options (group_id, name, price, display_order)
SELECT g.group_id, 'Plantain', 7.00, 0
FROM menu_customization_groups g
JOIN menu_items m ON m.item_id = g.item_id
JOIN vendors v ON v.vendor_id = m.vendor_id
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND m.name = 'Smoky Jollof & Chicken'
  AND g.name = 'Add a side'
  AND NOT EXISTS (
      SELECT 1 FROM menu_customization_options o
      WHERE o.group_id = g.group_id AND o.name = 'Plantain'
  );

INSERT INTO menu_customization_options (group_id, name, price, display_order)
SELECT g.group_id, 'Coleslaw', 4.00, 1
FROM menu_customization_groups g
JOIN menu_items m ON m.item_id = g.item_id
JOIN vendors v ON v.vendor_id = m.vendor_id
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND m.name = 'Smoky Jollof & Chicken'
  AND g.name = 'Add a side'
  AND NOT EXISTS (
      SELECT 1 FROM menu_customization_options o
      WHERE o.group_id = g.group_id AND o.name = 'Coleslaw'
  );

INSERT INTO menu_customization_options (group_id, name, price, display_order)
SELECT g.group_id, 'Boiled egg', 5.00, 0
FROM menu_customization_groups g
JOIN menu_items m ON m.item_id = g.item_id
JOIN vendors v ON v.vendor_id = m.vendor_id
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND m.name = 'Waakye Special'
  AND g.name = 'Extras'
  AND NOT EXISTS (
      SELECT 1 FROM menu_customization_options o
      WHERE o.group_id = g.group_id AND o.name = 'Boiled egg'
  );

INSERT INTO menu_customization_options (group_id, name, price, display_order)
SELECT g.group_id, 'Sausage', 8.00, 1
FROM menu_customization_groups g
JOIN menu_items m ON m.item_id = g.item_id
JOIN vendors v ON v.vendor_id = m.vendor_id
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND m.name = 'Waakye Special'
  AND g.name = 'Extras'
  AND NOT EXISTS (
      SELECT 1 FROM menu_customization_options o
      WHERE o.group_id = g.group_id AND o.name = 'Sausage'
  );

INSERT INTO menu_customization_options (group_id, name, price, display_order)
SELECT g.group_id, 'Plantain', 7.00, 2
FROM menu_customization_groups g
JOIN menu_items m ON m.item_id = g.item_id
JOIN vendors v ON v.vendor_id = m.vendor_id
JOIN users u ON u.user_id = v.user_id
WHERE u.email = 'demo-vendor@example.test'
  AND m.name = 'Waakye Special'
  AND g.name = 'Extras'
  AND NOT EXISTS (
      SELECT 1 FROM menu_customization_options o
      WHERE o.group_id = g.group_id AND o.name = 'Plantain'
  );
