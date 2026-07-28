-- Mock varied booked_count values on the seeded scheduled_sessions so the calendar
-- and lift-rental pickers show a realistic mix of available/limited/full statuses
-- instead of the uniform "empty" state left by V3's seed (which never set booked_count).
WITH ranked AS (
    SELECT id, capacity, ROW_NUMBER() OVER (ORDER BY start_time, id) AS rn
    FROM public.scheduled_sessions
)
UPDATE public.scheduled_sessions s
SET booked_count = ROUND(r.capacity * CASE MOD(r.rn, 5)
        WHEN 0 THEN 0.0
        WHEN 1 THEN 0.3
        WHEN 2 THEN 0.65
        WHEN 3 THEN 0.85
        ELSE 1.0
    END)::INT
FROM ranked r
WHERE s.id = r.id;
