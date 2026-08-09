-- Historical record of coupon usage against a booking.
CREATE TABLE public.coupon_redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coupon_id UUID NOT NULL REFERENCES public.coupons(id),
    booking_id UUID REFERENCES public.bookings(id),
    discount_amount NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_coupon_redemptions_amount_nonneg CHECK (discount_amount >= 0)
);

CREATE INDEX idx_coupon_redemptions_coupon ON public.coupon_redemptions(coupon_id);
CREATE INDEX idx_coupon_redemptions_booking ON public.coupon_redemptions(booking_id);

-- Redemption of 25.00 against the GIFT-LENA5017 balance coupon (original 50.00, remaining 25.00 afterwards).
INSERT INTO public.coupon_redemptions (coupon_id, booking_id, discount_amount)
SELECT (SELECT id FROM public.coupons WHERE code = 'GIFT-LENA5017'),
       (SELECT id FROM public.bookings WHERE contact_phone = '+43 660 2000002'),
       25.00;
