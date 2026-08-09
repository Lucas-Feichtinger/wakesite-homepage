-- Per-person gear selections within a direct-purchase product order (e.g. PRIORITY tickets).
CREATE TABLE public.product_order_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_order_id UUID NOT NULL REFERENCES public.product_orders(id) ON DELETE CASCADE,
    ticket_number INTEGER NOT NULL,
    board_choice VARCHAR(20) NOT NULL DEFAULT 'none',
    wetsuit BOOLEAN NOT NULL DEFAULT FALSE,
    ticket_type VARCHAR(20),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_product_order_tickets_order ON public.product_order_tickets(product_order_id);

INSERT INTO public.product_order_tickets (product_order_id, ticket_number, board_choice, wetsuit, ticket_type)
SELECT id, 1, 'pro', TRUE, 'ADULT' FROM public.product_orders WHERE contact_phone = '+43 660 3000003';
INSERT INTO public.product_order_tickets (product_order_id, ticket_number, board_choice, wetsuit, ticket_type)
SELECT id, 2, 'none', FALSE, 'ADULT' FROM public.product_orders WHERE contact_phone = '+43 660 3000003';
