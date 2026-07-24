-- Redeemable coupon codes minted from VIP-Ticket / Gutschein product purchases.
CREATE TABLE public.coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(20) NOT NULL UNIQUE,
    owner_id UUID NOT NULL REFERENCES public.users(id),
    source_product_order_id UUID REFERENCES public.product_orders(id),
    type VARCHAR(20) NOT NULL,
    percentage_off NUMERIC(5, 2),
    original_value NUMERIC(10, 2),
    remaining_value NUMERIC(10, 2),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_coupons_type CHECK (
        (type = 'VIP_PERCENTAGE' AND percentage_off IS NOT NULL AND original_value IS NULL AND remaining_value IS NULL)
        OR
        (type = 'BALANCE' AND percentage_off IS NULL AND original_value IS NOT NULL AND remaining_value IS NOT NULL)
    )
);

CREATE INDEX idx_coupons_owner ON public.coupons(owner_id);
CREATE INDEX idx_coupons_code ON public.coupons(code);

-- Audit trail of coupon usage against session bookings.
CREATE TABLE public.coupon_redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coupon_id UUID NOT NULL REFERENCES public.coupons(id),
    booking_id UUID REFERENCES public.bookings(id),
    discount_amount NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_coupon_redemptions_coupon ON public.coupon_redemptions(coupon_id);
CREATE INDEX idx_coupon_redemptions_booking ON public.coupon_redemptions(booking_id);
