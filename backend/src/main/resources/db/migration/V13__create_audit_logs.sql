-- Append-only trail of admin/staff actions for accountability.
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES public.users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id UUID,
    details TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_actor ON public.audit_logs(actor_id);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);

INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, details)
SELECT (SELECT id FROM public.users WHERE email = 'admin@wakesite.com'),
       'CREATE', 'EVENT', e.id, 'Created event "' || e.title || '"'
FROM public.events e WHERE e.title = 'Summer Wake Jam';

INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, details)
SELECT (SELECT id FROM public.users WHERE email = 'admin@wakesite.com'),
       'CREATE', 'SESSION_TYPE', st.id, 'Seeded session type "' || st.code || '"'
FROM public.session_types st WHERE st.code = 'CAMP';

INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, details)
SELECT (SELECT id FROM public.users WHERE email = 'admin@wakesite.com'),
       'UPDATE', 'PRODUCT', p.id, 'Adjusted pricing for "' || p.code || '"'
FROM public.products p WHERE p.code = 'PRIORITY';

INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, details)
SELECT (SELECT id FROM public.users WHERE email = 'employee@wakesite.com'),
       'CANCEL', 'BOOKING', b.id, 'Handled cancellation request by phone'
FROM public.bookings b WHERE b.contact_phone = '+43 660 2000004';
