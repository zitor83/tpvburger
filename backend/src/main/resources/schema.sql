CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price NUMERIC(19, 2) NOT NULL,
    category VARCHAR(255) NOT NULL,
    description VARCHAR(500) NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    available BOOLEAN NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL
);

-- Segunda barrera frente a nombres duplicados (peticiones simultáneas que pasen la comprobación del servicio).
-- El adaptador de persistencia reconoce este nombre para traducir la violación a ProductAlreadyExistsException.
CREATE UNIQUE INDEX IF NOT EXISTS ux_products_name_lower ON products (LOWER(name));
