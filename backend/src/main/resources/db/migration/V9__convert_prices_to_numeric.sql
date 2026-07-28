ALTER TABLE public.session_types
    ALTER COLUMN price_child TYPE NUMERIC(10,2)
        USING regexp_replace(replace(price_child, ',', '.'), '[^0-9.]', '', 'g')::NUMERIC(10,2),
    ALTER COLUMN price_adult TYPE NUMERIC(10,2)
        USING regexp_replace(replace(price_adult, ',', '.'), '[^0-9.]', '', 'g')::NUMERIC(10,2);

ALTER TABLE public.session_types
    ADD CONSTRAINT chk_session_types_price_child_nonneg CHECK (price_child >= 0),
    ADD CONSTRAINT chk_session_types_price_adult_nonneg CHECK (price_adult >= 0);

ALTER TABLE public.products
    ALTER COLUMN price_child TYPE NUMERIC(10,2)
        USING regexp_replace(replace(price_child, ',', '.'), '[^0-9.]', '', 'g')::NUMERIC(10,2),
    ALTER COLUMN price_adult TYPE NUMERIC(10,2)
        USING regexp_replace(replace(price_adult, ',', '.'), '[^0-9.]', '', 'g')::NUMERIC(10,2);

ALTER TABLE public.products
    ADD CONSTRAINT chk_products_price_child_nonneg CHECK (price_child >= 0),
    ADD CONSTRAINT chk_products_price_adult_nonneg CHECK (price_adult >= 0);
