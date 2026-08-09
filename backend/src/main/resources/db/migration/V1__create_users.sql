-- All users (customers + staff + admins).
CREATE TABLE public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    role VARCHAR(100) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(50),
    preferred_language VARCHAR(5),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    CONSTRAINT chk_users_role CHECK (role IN ('CUSTOMER', 'EMPLOYEE', 'ADMIN'))
);

CREATE INDEX idx_users_role ON public.users(role);

-- ==========================================
-- Admin User
-- Email: admin@wakesite.com
-- Password: admin123
-- ==========================================
INSERT INTO public.users (email, password_hash, enabled, role, first_name, last_name)
VALUES (
    'admin@wakesite.com',
    '$2a$12$nm8lrg4RTzBPcDAlz92kb.WXd92rvCetR18Rk.D0RM7zW5uENQUo2',
    TRUE,
    'ADMIN',
    'Lucas',
    'Feichtinger'
);

-- ==========================================
-- Employee User
-- Email: employee@wakesite.com
-- Password: test123
-- ==========================================
INSERT INTO public.users (email, password_hash, enabled, role, first_name, last_name)
VALUES (
    'employee@wakesite.com',
    '$2a$12$2vMZbv0x3WFLlroIE.J4Ve2wwY9.LqayuAuELvgkToICYcH927jAG',
    TRUE,
    'EMPLOYEE',
    'Anna',
    'Wagner'
);

-- ==========================================
-- Demo customers (all share Password: test123, same hash as employee above)
-- ==========================================
INSERT INTO public.users (email, password_hash, enabled, role, first_name, last_name, phone, preferred_language)
VALUES
('max.mustermann@example.com', '$2a$12$2vMZbv0x3WFLlroIE.J4Ve2wwY9.LqayuAuELvgkToICYcH927jAG', TRUE, 'CUSTOMER', 'Max', 'Mustermann', '+43 660 1000001', 'de'),
('lena.gruber@example.com', '$2a$12$2vMZbv0x3WFLlroIE.J4Ve2wwY9.LqayuAuELvgkToICYcH927jAG', TRUE, 'CUSTOMER', 'Lena', 'Gruber', '+43 660 1000002', 'de'),
('tom.berger@example.com', '$2a$12$2vMZbv0x3WFLlroIE.J4Ve2wwY9.LqayuAuELvgkToICYcH927jAG', TRUE, 'CUSTOMER', 'Tom', 'Berger', '+43 660 1000003', 'en');
