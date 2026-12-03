-- Datos de prueba solo para desarrollo. Se puede ejecutar varias veces.
-- Contraseñas en claro: admin -> admin123 | camarero -> camarero123

INSERT INTO users (username, password, role) VALUES
    ('admin', '$2a$10$c6gO77UgbRyR7qS8LIrEb.lDxrS1pjZAvXTAvL3uWemCLIdHmaVNC', 'ADMIN'),
    ('camarero', '$2a$10$QeKK/SQjfdi45QrqmAEdYuzp7NeO/U8LZHbBb0XvXXBpX/cNa.zkK', 'CAMARERO')
ON CONFLICT (username) DO NOTHING;

INSERT INTO products (id, name, price, category, description, image_url, available) VALUES
    ('11111111-1111-4111-8111-111111111111', 'Clásica', 8.50, 'Hamburguesas', 'Ternera, lechuga, tomate y cebolla', '/img/clasica.jpg', TRUE),
    ('22222222-2222-4222-8222-222222222222', 'Cheeseburger', 9.50, 'Hamburguesas', 'Ternera, doble queso cheddar y pepinillos', '/img/cheeseburger.jpg', TRUE),
    ('33333333-3333-4333-8333-333333333333', 'Bacon BBQ', 10.90, 'Hamburguesas', 'Ternera, bacon crujiente, cebolla frita y salsa barbacoa', '/img/bacon-bbq.jpg', TRUE),
    ('44444444-4444-4444-8444-444444444444', 'Patatas fritas', 3.50, 'Complementos', 'Ración de patatas fritas caseras', '/img/patatas.jpg', TRUE),
    ('55555555-5555-4555-8555-555555555555', 'Refresco', 2.20, 'Bebidas', 'Lata de 33 cl a elegir', '/img/refresco.jpg', TRUE)
ON CONFLICT (id) DO NOTHING;
