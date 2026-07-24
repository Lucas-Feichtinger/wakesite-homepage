-- Fuller placeholder copy for the session-type descriptions shown on the booking page
-- (previously a single terse sentence each).
UPDATE public.session_types SET description =
    'Miete einen Wakeboardlift exklusiv für dich und deine Freunde – ideal für Gruppen und private Trainingszeiten. Jede weitere Stunde 95 €.'
    WHERE code = 'RENTAL';

UPDATE public.session_types SET description =
    '3 Stunden Wakeboarden – nur 5 Plätze pro Cable. Kleine Gruppe, mehr Fahrzeit für dich.'
    WHERE code = 'LIMITED_3H';

UPDATE public.session_types SET description =
    'Einsteigerkurs mit Funkhelm-Coaching direkt am Wasser. Perfekt für deinen ersten Kontakt mit dem Wakeboard – kleine Gruppen, viel Geduld, schnelle Erfolge.'
    WHERE code = 'BEGINNER';

UPDATE public.session_types SET description =
    'Individuelles Coaching für Inverts und Obstacles. Für Fahrer:innen mit Vorerfahrung, die an Sprüngen, Grabs und Parkelementen feilen wollen.'
    WHERE code = 'ADVANCED';

UPDATE public.session_types SET description =
    'Wakeboarden in den letzten beiden Öffnungsstunden. Entspannte Atmosphäre, goldenes Licht, ideal nach der Arbeit.'
    WHERE code = 'EVENING';

UPDATE public.session_types SET description =
    'Wakeboard-Camp für Kinder und Erwachsene, Mo–Fr 9–13 Uhr. Tägliches Coaching in fester Gruppe mit gemeinsamen Fortschritten über die ganze Woche.'
    WHERE code = 'CAMP';

UPDATE public.session_types SET description =
    'Erste Schritte oder Verbesserung deiner Foil-Skills. Persönliche Betreuung für ruhiges, kontrolliertes Gleiten über dem Wasser.'
    WHERE code = 'FOIL';
