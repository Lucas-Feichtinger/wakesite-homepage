-- Media library images shown on the homepage gallery/hero/obstacle sections.
-- No mock data: file_path must point to a real uploaded file on disk, so rows are only
-- ever created through the admin Media Library upload UI, never seeded with fake paths.
CREATE TABLE public.gallery_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category VARCHAR(20) NOT NULL,
    slot_key VARCHAR(100),
    title VARCHAR(200),
    alt_text VARCHAR(300),
    file_path VARCHAR(500) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    CONSTRAINT chk_gallery_images_category CHECK (category IN ('HERO', 'OBSTACLE', 'GALLERY', 'EVENT'))
);

CREATE INDEX idx_gallery_images_category ON public.gallery_images(category) WHERE deleted_at IS NULL;
