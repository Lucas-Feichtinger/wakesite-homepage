-- Specific bookable calendar instances, denormalized from session_types.
CREATE TABLE public.scheduled_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_type_id UUID NOT NULL REFERENCES public.session_types(id),
    title VARCHAR(200) NOT NULL,
    location VARCHAR(200),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    capacity INTEGER NOT NULL,
    booked_count INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    CONSTRAINT chk_scheduled_sessions_capacity_nonneg CHECK (capacity >= 0),
    CONSTRAINT chk_scheduled_sessions_booked_count_nonneg CHECK (booked_count >= 0)
);

CREATE INDEX idx_scheduled_sessions_time_range ON public.scheduled_sessions(start_time, end_time);
CREATE INDEX idx_scheduled_sessions_type ON public.scheduled_sessions(session_type_id);

-- SESSION: 4 fixed daily 3-hour windows (09-12, 12-15, 15-18, 18-21), capacity 12,
-- seeded for the next 30 days. booked_count is varied deterministically (0/30/65/85/100 %
-- of capacity, cycling every 5 rows) so the calendar UI shows a realistic mix of availability.
-- On the current week's camp weekdays (see CAMP below), the 09-12 and 12-15 windows are
-- skipped since the lift is occupied by camp 09:00-13:00; a reduced-capacity 19-21 slot is
-- added further down to make up the lost hour of throughput.
-- RENTAL sessions are intentionally not seeded here -- they are created on demand per booking.
WITH camp_days AS (
    SELECT CURRENT_DATE + ((8 - EXTRACT(DOW FROM CURRENT_DATE)::int) % 7) + n AS day
    FROM generate_series(0, 4) AS n
),
windows AS (
    SELECT gs::date AS day, w.start_hour, w.end_hour
    FROM generate_series(CURRENT_DATE, CURRENT_DATE + INTERVAL '29 days', INTERVAL '1 day') AS gs
    CROSS JOIN (VALUES (9, 12), (12, 15), (15, 18), (18, 21)) AS w(start_hour, end_hour)
    WHERE NOT (gs::date IN (SELECT day FROM camp_days) AND w.start_hour IN (9, 12))
),
numbered AS (
    SELECT day, start_hour, end_hour, ROW_NUMBER() OVER (ORDER BY day, start_hour) AS rn
    FROM windows
)
INSERT INTO public.scheduled_sessions (session_type_id, title, location, start_time, end_time, capacity, booked_count, status, is_public)
SELECT
    (SELECT id FROM public.session_types WHERE code = 'SESSION'),
    'Session',
    'Cable Park',
    day + (start_hour || ' hours')::interval,
    day + (end_hour || ' hours')::interval,
    12,
    CASE MOD(rn, 5)
        WHEN 0 THEN 0
        WHEN 1 THEN ROUND(12 * 0.30)
        WHEN 2 THEN ROUND(12 * 0.65)
        WHEN 3 THEN ROUND(12 * 0.85)
        WHEN 4 THEN 12
    END,
    'ACTIVE',
    TRUE
FROM numbered;

-- Compensating evening slot on camp weekdays: shorter 19-21 window, reduced 8-slot capacity,
-- filling the throughput lost when camp occupies the lift during the 09-12/12-15 windows.
WITH camp_days AS (
    SELECT CURRENT_DATE + ((8 - EXTRACT(DOW FROM CURRENT_DATE)::int) % 7) + n AS day, n
    FROM generate_series(0, 4) AS n
)
INSERT INTO public.scheduled_sessions (session_type_id, title, location, start_time, end_time, capacity, booked_count, status, is_public)
SELECT
    (SELECT id FROM public.session_types WHERE code = 'SESSION'),
    'Session',
    'Cable Park',
    day + INTERVAL '19 hours',
    day + INTERVAL '21 hours',
    8,
    CASE n WHEN 0 THEN 0 WHEN 1 THEN 2 WHEN 2 THEN 5 WHEN 3 THEN 7 WHEN 4 THEN 8 END,
    'ACTIVE',
    TRUE
FROM camp_days;

-- CAMP: current week only (Mon 09:00 - Fri 13:00), capacity 12.
-- Mirrors the admin-created shape from camps-admin-page.tsx; further weeks are managed by admins.
WITH mondays AS (
    SELECT CURRENT_DATE + ((8 - EXTRACT(DOW FROM CURRENT_DATE)::int) % 7) AS week_start
)
INSERT INTO public.scheduled_sessions (session_type_id, title, location, start_time, end_time, capacity, booked_count, status, is_public)
SELECT
    (SELECT id FROM public.session_types WHERE code = 'CAMP'),
    'Summer Camp',
    'Cable Park',
    week_start + INTERVAL '9 hours',
    (week_start + 4) + INTERVAL '13 hours',
    12,
    4,
    'ACTIVE',
    TRUE
FROM mondays;
