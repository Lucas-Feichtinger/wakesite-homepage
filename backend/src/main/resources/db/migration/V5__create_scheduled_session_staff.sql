-- Staff assigned to work a given scheduled session.
CREATE TABLE public.scheduled_session_staff (
    scheduled_session_id UUID NOT NULL REFERENCES public.scheduled_sessions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    PRIMARY KEY (scheduled_session_id, user_id)
);

-- Assign the employee to the first upcoming SESSION slot and the first upcoming CAMP week.
INSERT INTO public.scheduled_session_staff (scheduled_session_id, user_id)
SELECT s.id, (SELECT id FROM public.users WHERE email = 'employee@wakesite.com')
FROM public.scheduled_sessions s
JOIN public.session_types st ON st.id = s.session_type_id
WHERE st.code = 'SESSION'
ORDER BY s.start_time
LIMIT 1;

INSERT INTO public.scheduled_session_staff (scheduled_session_id, user_id)
SELECT s.id, (SELECT id FROM public.users WHERE email = 'employee@wakesite.com')
FROM public.scheduled_sessions s
JOIN public.session_types st ON st.id = s.session_type_id
WHERE st.code = 'CAMP'
ORDER BY s.start_time
LIMIT 1;
