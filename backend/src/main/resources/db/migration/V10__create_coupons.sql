-- Discount coupons minted from VIP_TICKET (percentage-off) or GIFT_VOUCHER (balance) purchases.
CREATE TABLE public.coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    owner_id UUID REFERENCES public.users(id),
    source_product_order_id UUID REFERENCES public.product_orders(id),
    type VARCHAR(30) NOT NULL,
    percentage_off NUMERIC(5,2),
    original_value NUMERIC(10,2),
    remaining_value NUMERIC(10,2),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_coupons_type CHECK (
        (type = 'VIP_PERCENTAGE' AND percentage_off IS NOT NULL AND original_value IS NULL AND remaining_value IS NULL)
        OR (type = 'BALANCE' AND original_value IS NOT NULL AND remaining_value IS NOT NULL AND percentage_off IS NULL)
    )
);

INSERT INTO public.coupons (code, owner_id, source_product_order_id, type, percentage_off, status)
SELECT 'VIP-MAX8231',
       (SELECT id FROM public.users WHERE email = 'max.mustermann@example.com'),
       (SELECT id FROM public.product_orders WHERE contact_phone = '+43 660 3000001'),
       'VIP_PERCENTAGE', 33.00, 'ACTIVE';

INSERT INTO public.coupons (code, owner_id, source_product_order_id, type, original_value, remaining_value, status)
SELECT 'GIFT-LENA5017',
       (SELECT id FROM public.users WHERE email = 'lena.gruber@example.com'),
       (SELECT id FROM public.product_orders WHERE contact_phone = '+43 660 3000002'),
       'BALANCE', 50.00, 25.00, 'ACTIVE';
