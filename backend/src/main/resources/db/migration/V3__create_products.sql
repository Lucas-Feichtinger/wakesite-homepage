-- Direct-purchase items (not tied to a scheduled session). Includes public products
-- (VIP ticket, gift voucher, priority ticket) and internal addon-pricing entries used
-- only for gear/coaching surcharge lookups (is_active = FALSE, never listed for purchase).
CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price_child NUMERIC(10,2) NOT NULL DEFAULT 0,
    price_adult NUMERIC(10,2) NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    CONSTRAINT chk_products_price_child_nonneg CHECK (price_child >= 0),
    CONSTRAINT chk_products_price_adult_nonneg CHECK (price_adult >= 0)
);

CREATE INDEX idx_products_active ON public.products(is_active) WHERE deleted_at IS NULL;

-- Public, purchasable products.
INSERT INTO public.products (code, name, description, price_child, price_adult, sort_order, is_active)
VALUES
('VIP_TICKET', 'VIP-Ticket', 'Einmaliges VIP-Ticket mit 33% Rabatt auf alle zukünftigen Buchungen für ein Jahr.', 233.00, 333.00, 10, TRUE),
('GIFT_VOUCHER', 'Geschenkgutschein', 'Gutschein über einen frei wählbaren Betrag, einlösbar für jede Buchung.', 20.00, 20.00, 11, TRUE),
('PRIORITY', 'Priority-Ticket', 'Bevorzugter Einlass und reservierter Startplatz am Lift ohne Warteschlange. Ideal für alle, die keine Zeit verlieren möchten.', 39.00, 49.00, 12, TRUE);

-- Internal addon-pricing entries (gear/coaching surcharges). Not shown in any product listing.
INSERT INTO public.products (code, name, description, price_child, price_adult, sort_order, is_active)
VALUES
('GEAR_BOARD_BEGINNER', 'Board-Zuschlag Anfänger', 'Interne Preisreferenz für Anfänger-Board-Zuschlag.', 10.00, 10.00, 90, FALSE),
('GEAR_BOARD_PRO', 'Board-Zuschlag Profi', 'Interne Preisreferenz für Profi-Board-Zuschlag.', 20.00, 20.00, 91, FALSE),
('GEAR_WETSUIT', 'Neoprenanzug-Zuschlag', 'Interne Preisreferenz für Neoprenanzug-Zuschlag.', 8.00, 8.00, 92, FALSE),
('GEAR_FOIL', 'Foil-Zuschlag', 'Interne Preisreferenz für Foil-Board-Zuschlag.', 20.00, 20.00, 93, FALSE),
('RENTAL_EXTRA_HOUR', 'Zusätzliche Lift-Stunde', 'Interne Preisreferenz für zusätzliche Lift-Miet-Stunde.', 95.00, 95.00, 94, FALSE),
('COACHING', 'Coaching-Zuschlag', 'Interne Preisreferenz für persönliches Coaching.', 25.00, 25.00, 95, FALSE);
