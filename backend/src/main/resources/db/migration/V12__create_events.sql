-- Public event announcements shown on the homepage.
CREATE TABLE public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    event_date DATE NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE INDEX idx_events_date ON public.events(event_date) WHERE deleted_at IS NULL;

INSERT INTO public.events (title, event_date, description, image_url, sort_order, created_by)
SELECT 'Summer Wake Jam', DATE '2026-08-15',
       'Freestyle-Contest für alle Levels mit Live-DJ und Grillstand direkt am Wasser.',
       'https://picsum.photos/seed/wakepark-event-1/800/450', 1,
       (SELECT id FROM public.users WHERE email = 'admin@wakesite.com');

INSERT INTO public.events (title, event_date, description, image_url, sort_order, created_by)
SELECT 'Sunset Session Night', DATE '2026-08-25',
       'Fahren bei Flutlicht bis in den Abend, im Anschluss gemütliches Beisammensein an der Bar.',
       'https://picsum.photos/seed/wakepark-event-2/800/450', 2,
       (SELECT id FROM public.users WHERE email = 'admin@wakesite.com');

INSERT INTO public.events (title, event_date, description, image_url, sort_order, created_by)
SELECT 'Foil Clinic Wochenende', DATE '2026-09-20',
       'Zweitägiger Workshop rund um das Hydrofoil-Board mit persönlichem Coaching.',
       'https://picsum.photos/seed/wakepark-event-3/800/450', 3,
       (SELECT id FROM public.users WHERE email = 'admin@wakesite.com');

INSERT INTO public.events (title, event_date, description, image_url, sort_order, created_by)
SELECT 'Season Closing Party', DATE '2026-10-10',
       'Saisonabschluss mit Preisverleihung, Musik und einer letzten Fahrt vor der Winterpause.',
       'https://picsum.photos/seed/wakepark-event-4/800/450', 4,
       (SELECT id FROM public.users WHERE email = 'admin@wakesite.com');
