-- ============================================================
-- MotoVault — Migration 003: Seed Maintenance Types
-- Based on Yamaha scooter maintenance manual
-- ============================================================

INSERT INTO maintenance_types (name, category, interval_km, interval_months, description, sort_order) VALUES

-- ENGINE
('Engine Oil',          'Engine', 3000,  NULL, 'Change engine oil and check oil level', 10),
('Engine Oil Strainer', 'Engine', 9000,  NULL, 'Clean or replace oil strainer/filter',  11),
('Spark Plug',          'Engine', 6000,  NULL, 'Inspect and replace spark plug',         12),
('Fuel Filter',         'Engine', 12000, NULL, 'Inspect and replace fuel filter element',13),
('Air Filter',          'Engine', 12000, NULL, 'Clean or replace air filter element',    14),
('Coolant',             'Engine', 12000, NULL, 'Check coolant level; replace at 24k km', 15),

-- CVT / DRIVETRAIN
('V-Belt',              'CVT',        25000, NULL, 'Replace V-belt drive belt',                20),
('Final Gear Oil',      'Drivetrain', 12000, NULL, 'Change final gear/transmission oil',       21),

-- BRAKES
('Brake Pads (Front)',  'Brakes', 6000, NULL, 'Inspect front brake pad wear',       30),
('Brake Pads (Rear)',   'Brakes', 6000, NULL, 'Inspect rear brake pad wear',        31),
('Brake Fluid',         'Brakes', NULL, 24,   'Change brake fluid every 2 years',  32),
('Brake Hose',          'Brakes', NULL, 48,   'Inspect brake hose; replace every 4 years', 33),

-- ELECTRICAL
('Battery',             'Electrical', NULL, 24, 'Inspect battery; charge or replace as needed', 40),
('Lights',              'Electrical', NULL, 12, 'Check all lights and indicators',               41),
('Switches',            'Electrical', NULL, 12, 'Check all switches for proper operation',       42),

-- WHEELS / SUSPENSION
('Tires',               'Wheels',     NULL, NULL, 'Inspect tread depth, cracks, air pressure', 50),
('Wheel Bearings',      'Wheels',     24000, NULL, 'Inspect front and rear wheel bearings',    51),
('Front Fork',          'Suspension', 24000, NULL, 'Inspect fork seals and operation',          60),
('Rear Shock',          'Suspension', 24000, NULL, 'Inspect rear shock absorber',               61),

-- CHASSIS / CONTROLS
('Steering Bearings',   'Chassis',  24000, NULL, 'Inspect steering head bearings',    70),
('Throttle Cable',      'Controls', 12000, NULL, 'Inspect, clean and lubricate throttle cable', 80);
