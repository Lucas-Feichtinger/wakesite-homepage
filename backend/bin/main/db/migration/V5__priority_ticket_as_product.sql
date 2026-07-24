-- "15 min Priority" no longer has a fixed date/time slot: it's now a direct-purchase
-- product (like VIP-Ticket/Gutschein) rather than a bookable calendar session type.
-- No scheduled_sessions rows ever referenced it, so the session_types row can be dropped outright.
DELETE FROM public.session_types WHERE code = 'PRIORITY';

INSERT INTO public.products (code, name, description, price_child, price_adult, sort_order)
VALUES (
    'PRIORITY',
    '15 min Priority',
    'Fast-Lane-Vorrang, ganz ohne festen Termin – du entscheidest, wann du kommst, solange der Lift in Betrieb ist. Einfach am Wasser anmelden und mit Vorrang vor der Warteschlange fahren.

Kein fixer Zeitslot – gültig an jedem Öffnungstag
15 Minuten Fahrzeit mit bevorzugtem Einstieg in der Fast Lane
Board und Neoprenanzug optional dazubuchbar',
    '28,00 €',
    '28,00 €',
    2
);

-- Per-ticket gear/type line items for direct-purchase product orders (mirrors booking_tickets).
CREATE TABLE public.product_order_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_order_id UUID NOT NULL REFERENCES public.product_orders(id) ON DELETE CASCADE,
    ticket_number INT NOT NULL,
    board_choice VARCHAR(20) NOT NULL DEFAULT 'none',
    wetsuit BOOLEAN NOT NULL DEFAULT FALSE,
    ticket_type VARCHAR(10),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_product_order_tickets_order ON public.product_order_tickets(product_order_id);
