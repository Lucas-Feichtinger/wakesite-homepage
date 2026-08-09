-- Payment records for bookings and product orders. Exactly one target must be set.
CREATE TABLE public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID REFERENCES public.bookings(id),
    product_order_id UUID REFERENCES public.product_orders(id),
    amount NUMERIC(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'EUR',
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    transaction_id VARCHAR(200),
    gateway_response TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_payments_amount_nonneg CHECK (amount >= 0),
    CONSTRAINT chk_payments_target CHECK (
        (booking_id IS NOT NULL AND product_order_id IS NULL)
        OR (booking_id IS NULL AND product_order_id IS NOT NULL)
    )
);

CREATE INDEX idx_payments_booking ON public.payments(booking_id);
CREATE INDEX idx_payments_product_order ON public.payments(product_order_id);

INSERT INTO public.payments (booking_id, amount, status, transaction_id, gateway_response)
SELECT id, 138.00, 'COMPLETED', 'txn_bk_2000001', 'APPROVED' FROM public.bookings WHERE contact_phone = '+43 660 2000001';
INSERT INTO public.payments (booking_id, amount, status, transaction_id, gateway_response)
SELECT id, 44.00, 'COMPLETED', 'txn_bk_2000002', 'APPROVED' FROM public.bookings WHERE contact_phone = '+43 660 2000002';
INSERT INTO public.payments (booking_id, amount, status, transaction_id, gateway_response)
SELECT id, 249.00, 'COMPLETED', 'txn_bk_2000003', 'APPROVED' FROM public.bookings WHERE contact_phone = '+43 660 2000003';
INSERT INTO public.payments (booking_id, amount, status, transaction_id, gateway_response)
SELECT id, 207.00, 'PENDING', 'txn_bk_2000004', NULL FROM public.bookings WHERE contact_phone = '+43 660 2000004';

INSERT INTO public.payments (product_order_id, amount, status, transaction_id, gateway_response)
SELECT id, 333.00, 'COMPLETED', 'txn_po_3000001', 'APPROVED' FROM public.product_orders WHERE contact_phone = '+43 660 3000001';
INSERT INTO public.payments (product_order_id, amount, status, transaction_id, gateway_response)
SELECT id, 50.00, 'COMPLETED', 'txn_po_3000002', 'APPROVED' FROM public.product_orders WHERE contact_phone = '+43 660 3000002';
INSERT INTO public.payments (product_order_id, amount, status, transaction_id, gateway_response)
SELECT id, 98.00, 'COMPLETED', 'txn_po_3000003', 'APPROVED' FROM public.product_orders WHERE contact_phone = '+43 660 3000003';
