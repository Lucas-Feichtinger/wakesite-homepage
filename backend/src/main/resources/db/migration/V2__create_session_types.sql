-- Catalog of bookable/marketing session types (calendar-based products).
CREATE TABLE public.session_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price_child NUMERIC(10,2) NOT NULL DEFAULT 0,
    price_adult NUMERIC(10,2) NOT NULL DEFAULT 0,
    hours VARCHAR(100),
    booking_type VARCHAR(30) NOT NULL DEFAULT 'CALENDAR',
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    CONSTRAINT chk_session_types_price_child_nonneg CHECK (price_child >= 0),
    CONSTRAINT chk_session_types_price_adult_nonneg CHECK (price_adult >= 0)
);

CREATE INDEX idx_session_types_active ON public.session_types(is_active) WHERE deleted_at IS NULL;

-- Only the currently live catalog is seeded here; the retired skill-level types
-- (BEGINNER/ADVANCED/EVENING) were folded into SESSION and are not recreated.
INSERT INTO public.session_types (code, name, description, price_child, price_adult, hours, booking_type, sort_order, is_active)
VALUES
('RENTAL', 'Lift-Miete', 'Miete des Wasserskilifts für eine private Session inklusive Betreuung. Ideal für Gruppen, die den Lift exklusiv nutzen möchten.', 45.00, 45.00, '1 Stunde', 'CALENDAR', 1, TRUE),
('LIMITED_3H', 'Freies Fahren 3h', 'Freies Fahren am Cable-Lift für bis zu 3 Stunden. Perfekt zum Ausprobieren oder für erfahrene Fahrer, die flexibel bleiben möchten.', 35.00, 35.00, '3 Stunden', 'CALENDAR', 2, TRUE),
('SESSION', 'Session', 'Wakeboarden am Cable - freies Zeitfenster, buchbar in 3-Stunden-Slots.', 69.00, 69.00, '3 Stunden', 'CALENDAR', 3, TRUE),
('CAMP', 'Wakeboard-Camp', 'Wakeboard-Camp für Kinder und Erwachsene, Mo-Fr 9-13 Uhr.', 249.00, 289.00, 'Mo-Fr, 9-13 Uhr', 'CALENDAR', 4, TRUE),
('FOIL', 'Foil-Session', 'Einführung und freies Fahren mit dem Hydrofoil-Board. Für Fortgeschrittene mit Wakeboard-Erfahrung, inklusive Kurzeinweisung.', 55.00, 55.00, '2 Stunden', 'CALENDAR', 5, TRUE);
