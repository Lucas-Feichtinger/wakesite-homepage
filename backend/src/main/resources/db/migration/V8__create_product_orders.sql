-- Customer orders against direct-purchase products (no scheduled session involved).
CREATE TABLE public.product_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id),
    customer_id UUID REFERENCES public.users(id),
    contact_name VARCHAR(200),
    contact_phone VARCHAR(50),
    quantity INTEGER NOT NULL DEFAULT 1,
    ticket_type VARCHAR(20),
    recipient_first_name VARCHAR(100),
    recipient_last_name VARCHAR(100),
    coupon_value INTEGER,
    status VARCHAR(30) NOT NULL DEFAULT 'CONFIRMED',
    cancelled_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    CONSTRAINT chk_product_orders_quantity_pos CHECK (quantity > 0)
);

CREATE INDEX idx_product_orders_product ON public.product_orders(product_id);
CREATE INDEX idx_product_orders_customer ON public.product_orders(customer_id);

INSERT INTO public.product_orders (product_id, customer_id, contact_name, contact_phone, quantity, ticket_type, status)
SELECT (SELECT id FROM public.products WHERE code = 'VIP_TICKET'),
       (SELECT id FROM public.users WHERE email = 'max.mustermann@example.com'),
       'Max Mustermann', '+43 660 3000001', 1, 'ADULT', 'CONFIRMED';

INSERT INTO public.product_orders (product_id, customer_id, contact_name, contact_phone, quantity, recipient_first_name, recipient_last_name, coupon_value, status)
SELECT (SELECT id FROM public.products WHERE code = 'GIFT_VOUCHER'),
       (SELECT id FROM public.users WHERE email = 'lena.gruber@example.com'),
       'Lena Gruber', '+43 660 3000002', 1, 'Julia', 'Huber', 50, 'CONFIRMED';

INSERT INTO public.product_orders (product_id, customer_id, contact_name, contact_phone, quantity, ticket_type, status)
SELECT (SELECT id FROM public.products WHERE code = 'PRIORITY'),
       (SELECT id FROM public.users WHERE email = 'tom.berger@example.com'),
       'Tom Berger', '+43 660 3000003', 2, 'ADULT', 'CONFIRMED';
