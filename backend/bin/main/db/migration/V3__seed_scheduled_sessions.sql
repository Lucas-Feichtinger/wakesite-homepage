INSERT INTO public.scheduled_sessions (
    title,
    session_type_id,
    start_time,
    end_time,
    capacity
)
WITH days AS (
    SELECT day
    FROM generate_series(
        CURRENT_DATE,
        CURRENT_DATE + INTERVAL '1 month',
        INTERVAL '1 day'
    ) AS day
)

-- WEEKDAYS
SELECT
    s.title,
    st.id,
    d.day + s.start_time,
    d.day + s.end_time,
    s.capacity
FROM days d
CROSS JOIN (
    VALUES
        ('Kids Camp', 'CAMP', TIME '09:00', TIME '13:00', 12),
        ('Beginner', 'BEGINNER', TIME '13:00', TIME '16:00', 6),
        ('Advanced', 'ADVANCED', TIME '16:00', TIME '19:00', 6),
        ('Evening Session', 'EVENING', TIME '19:00', TIME '21:00', 6)
) AS s (
    title,
    type_code,
    start_time,
    end_time,
    capacity
)
JOIN public.session_types st ON st.code = s.type_code
WHERE EXTRACT(ISODOW FROM d.day) BETWEEN 1 AND 5

UNION ALL

-- WEEKENDS
SELECT
    s.title,
    st.id,
    d.day + s.start_time,
    d.day + s.end_time,
    s.capacity
FROM days d
CROSS JOIN (
    VALUES
        ('Beginner', 'BEGINNER', TIME '09:00', TIME '12:00', 6),
        ('Advanced', 'ADVANCED', TIME '12:00', TIME '15:00', 6),
        ('Beginner', 'BEGINNER', TIME '15:00', TIME '18:00', 6),
        ('Lift rented', 'RENTAL', TIME '18:00', TIME '20:00', 10)
) AS s (
    title,
    type_code,
    start_time,
    end_time,
    capacity
)
JOIN public.session_types st ON st.code = s.type_code
WHERE EXTRACT(ISODOW FROM d.day) IN (6, 7);
