ALTER TABLE public.product_orders
    ADD COLUMN recipient_email VARCHAR(255),
    ADD COLUMN gift_message VARCHAR(200);
