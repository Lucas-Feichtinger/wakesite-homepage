-- Outbound notification log (email/SMS confirmations etc).
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id),
    channel VARCHAR(30) NOT NULL,
    subject VARCHAR(200),
    body TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'SENT',
    sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON public.notifications(user_id);

INSERT INTO public.notifications (user_id, channel, subject, body, status)
SELECT id, 'EMAIL', 'Buchungsbestätigung', 'Deine Session wurde erfolgreich gebucht.', 'SENT'
FROM public.users WHERE email = 'max.mustermann@example.com';

INSERT INTO public.notifications (user_id, channel, subject, body, status)
SELECT id, 'EMAIL', 'Buchungsbestätigung', 'Deine exklusive Session wurde erfolgreich gebucht.', 'SENT'
FROM public.users WHERE email = 'lena.gruber@example.com';

INSERT INTO public.notifications (user_id, channel, subject, body, status)
SELECT id, 'EMAIL', 'Camp-Anmeldung bestätigt', 'Deine Anmeldung zum Wakeboard-Camp wurde bestätigt.', 'SENT'
FROM public.users WHERE email = 'tom.berger@example.com';

INSERT INTO public.notifications (user_id, channel, subject, body, status)
SELECT id, 'SMS', 'Zahlung ausstehend', 'Deine Zahlung für die Buchung ist noch ausstehend.', 'SENT'
FROM public.users WHERE email = 'max.mustermann@example.com';
