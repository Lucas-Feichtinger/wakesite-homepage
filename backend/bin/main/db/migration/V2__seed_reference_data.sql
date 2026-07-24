-- ==========================================
-- Admin User
-- Email: admin@wakesite.com
-- Password: admin123
-- ==========================================
INSERT INTO public.users (email, password_hash, enabled, role, first_name, last_name)
VALUES (
    'admin@wakesite.com',
    '$2a$12$nm8lrg4RTzBPcDAlz92kb.WXd92rvCetR18Rk.D0RM7zW5uENQUo2',
    TRUE,
    'ADMIN',
    'Lucas ',
    'Feichtinger'
);

-- ==========================================
-- Employee User
-- Email: employee@wakesite.com
-- Password: test123
-- ==========================================
INSERT INTO public.users (email, password_hash, enabled, role)
VALUES (
    'employee@wakesite.com',
    '$2a$12$2vMZbv0x3WFLlroIE.J4Ve2wwY9.LqayuAuELvgkToICYcH927jAG',
    TRUE,
    'EMPLOYEE'
);

INSERT INTO public.session_types (code, name, description, price_child, price_adult, hours, booking_type, sort_order)
VALUES
(
    'RENTAL',
    'Liftmiete',
    'Jede weitere Stunde 95€. Miete einen Wakeboardlift für dich und deine Freunde.',
    '100,00 €',
    '100,00 €',
    'Ab 1 Stunde',
    'RENTAL',
    0
),
(
    'LIMITED_3H',
    '3 Stunden limited',
    '3 Stunden Wakeboarden - nur 5 Plätze pro Cable.',
    '48,00 €',
    '48,00 €',
    '3 Stunden',
    'CALENDAR',
    1
),
(
    'PRIORITY',
    '15 min Priority',
    '15 Minuten Vorrang in der Fast Lane - kaum Wartezeit.',
    '28,00 €',
    '28,00 €',
    '1 Stunde',
    'CALENDAR',
    2
),
(
    'BEGINNER',
    'Anfängerkurs',
    'Einsteigerkurs mit Funkhelm-Coaching direkt am Wasser.',
    '69,00 €',
    '69,00 €',
    '3 Stunden',
    'CALENDAR',
    3
),
(
    'ADVANCED',
    'Pro Coaching',
    'Individuelles Coaching für Inverts und Obstacles.',
    '69,00 €',
    '69,00 €',
    '3 Stunden',
    'CALENDAR',
    4
),
(
    'EVENING',
    'Abendkarte',
    'Wakeboarden in den letzten beiden Öffnungsstunden.',
    '38,00 €',
    '38,00 €',
    '2 Stunden',
    'CALENDAR',
    5
),
(
    'CAMP',
    'Sommer Camp',
    'Wakeboard-Camp für Kinder und Erwachsene, Mo-Fr 9-13 Uhr.',
    '165,00 €',
    '229,00 €',
    '1 Woche',
    'CALENDAR',
    6
),
(
    'FOIL',
    'Foilen lernen',
    'Erste Schritte oder Verbesserung deiner Foil-Skills.',
    '84,00 €',
    '84,00 €',
    '2 Stunden',
    'CALENDAR',
    7
);

INSERT INTO public.products (code, name, description, price_child, price_adult, sort_order)
VALUES
(
    'VIP_TICKET',
    'VIP-Ticket',
    'Mit diesem Ticket erhältst Du 12 Monate lang 33% Rabatt auf alle Coachings, Tickets, Leihmaterial und Getränke (bei Liftmiete aliquoter Rabatt nach Anzahl der Teilnehmer). Für Online Buchungen erhältst Du einen Rabattcode, für Zahlungen vor Ort eine VIP Karte im Scheckkartenformat.

33% Rabatt auf alle Tickets und Getränke 1 Jahr lang
Individuelle Geschwindigkeitssteuerung der Anlage
Kein mühsames retour schwimmen',
    '233,00 €',
    '333,00 €',
    0
),
(
    'GIFT_VOUCHER',
    'Gutschein',
    'Einlösbar auf deine Bestellung.',
    '20,00 €',
    '20,00 €',
    1
);

INSERT INTO public.events (title, event_date, description, image_url, sort_order)
VALUES
(
    'Neue Season startet',
    '2026-08-01',
    'Ab August wieder mit verlängerten Öffnungszeiten am Wasser.',
    'https://images.unsplash.com/photo-1652553427090-aa9cbbcf6ba6?w=800&h=500&fit=crop&auto=format',
    0
),
(
    'Nightride Event',
    '2026-08-15',
    'Wakeboarden unter Flutlicht mit Live-DJ direkt am Steg.',
    'https://images.unsplash.com/photo-1663627654773-d23a1750597d?w=800&h=500&fit=crop&auto=format',
    1
),
(
    'Summer Camp Anmeldung offen',
    '2026-08-25',
    'Sichere dir jetzt einen Platz im Wakeboard-Camp für Kinder und Erwachsene.',
    'https://images.unsplash.com/photo-1533395918585-3a9f567248bd?w=800&h=500&fit=crop&auto=format',
    2
),
(
    'Herbstliches Finale',
    '2026-09-20',
    'Letzte Session der Saison mit großem Abschlussfest.',
    'https://images.unsplash.com/photo-1652553426584-a5718dfb3181?w=800&h=500&fit=crop&auto=format',
    3
);
