-- Customer bookings against scheduled_sessions.
CREATE TABLE public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scheduled_session_id UUID NOT NULL REFERENCES public.scheduled_sessions(id),
    customer_id UUID REFERENCES public.users(id),
    contact_name VARCHAR(200),
    contact_phone VARCHAR(50),
    party_size INTEGER NOT NULL DEFAULT 1,
    exclusive BOOLEAN NOT NULL DEFAULT FALSE,
    lift_preference VARCHAR(10),
    status VARCHAR(30) NOT NULL DEFAULT 'CONFIRMED',
    cancelled_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    CONSTRAINT chk_bookings_party_size_pos CHECK (party_size > 0)
);

CREATE INDEX idx_bookings_scheduled_session ON public.bookings(scheduled_session_id);
CREATE INDEX idx_bookings_customer ON public.bookings(customer_id);

-- Each demo booking gets a distinct contact_phone so later migrations (booking_tickets,
-- coupon_redemptions, payments) can look it up by subquery without needing a fixed UUID.
INSERT INTO public.bookings (scheduled_session_id, customer_id, contact_name, contact_phone, party_size, exclusive, lift_preference, status)
SELECT s.id, (SELECT id FROM public.users WHERE email = 'max.mustermann@example.com'),
       'Max Mustermann', '+43 660 2000001', 2, FALSE, NULL, 'CONFIRMED'
FROM public.scheduled_sessions s
JOIN public.session_types st ON st.id = s.session_type_id
WHERE st.code = 'SESSION' AND s.booked_count > 0
ORDER BY s.start_time
LIMIT 1;

INSERT INTO public.bookings (scheduled_session_id, customer_id, contact_name, contact_phone, party_size, exclusive, lift_preference, status)
SELECT s.id, (SELECT id FROM public.users WHERE email = 'lena.gruber@example.com'),
       'Lena Gruber', '+43 660 2000002', 1, TRUE, 'LEFT', 'CONFIRMED'
FROM public.scheduled_sessions s
JOIN public.session_types st ON st.id = s.session_type_id
WHERE st.code = 'SESSION' AND s.booked_count > 0
ORDER BY s.start_time
OFFSET 1 LIMIT 1;

INSERT INTO public.bookings (scheduled_session_id, customer_id, contact_name, contact_phone, party_size, exclusive, lift_preference, status)
SELECT s.id, (SELECT id FROM public.users WHERE email = 'tom.berger@example.com'),
       'Tom Berger', '+43 660 2000003', 1, FALSE, NULL, 'CONFIRMED'
FROM public.scheduled_sessions s
JOIN public.session_types st ON st.id = s.session_type_id
WHERE st.code = 'CAMP' AND s.booked_count > 0
ORDER BY s.start_time
LIMIT 1;

INSERT INTO public.bookings (scheduled_session_id, customer_id, contact_name, contact_phone, party_size, exclusive, lift_preference, status)
SELECT s.id, (SELECT id FROM public.users WHERE email = 'max.mustermann@example.com'),
       'Max Mustermann', '+43 660 2000004', 3, FALSE, NULL, 'CONFIRMED'
FROM public.scheduled_sessions s
JOIN public.session_types st ON st.id = s.session_type_id
WHERE st.code = 'SESSION' AND s.booked_count > 0
ORDER BY s.start_time
OFFSET 2 LIMIT 1;
