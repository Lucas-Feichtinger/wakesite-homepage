-- Per-person gear/coaching selections within a booking.
CREATE TABLE public.booking_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    ticket_number INTEGER NOT NULL,
    board_choice VARCHAR(20) NOT NULL DEFAULT 'none',
    wetsuit BOOLEAN NOT NULL DEFAULT FALSE,
    ticket_type VARCHAR(20),
    coaching BOOLEAN NOT NULL DEFAULT FALSE,
    foil BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_booking_tickets_booking ON public.booking_tickets(booking_id);

INSERT INTO public.booking_tickets (booking_id, ticket_number, board_choice, wetsuit, ticket_type, coaching)
SELECT id, 1, 'beginner', TRUE, 'ADULT', FALSE FROM public.bookings WHERE contact_phone = '+43 660 2000001';
INSERT INTO public.booking_tickets (booking_id, ticket_number, board_choice, wetsuit, ticket_type, coaching)
SELECT id, 2, 'none', FALSE, 'CHILD', FALSE FROM public.bookings WHERE contact_phone = '+43 660 2000001';

INSERT INTO public.booking_tickets (booking_id, ticket_number, board_choice, wetsuit, ticket_type, coaching)
SELECT id, 1, 'pro', TRUE, 'ADULT', TRUE FROM public.bookings WHERE contact_phone = '+43 660 2000002';

INSERT INTO public.booking_tickets (booking_id, ticket_number, board_choice, wetsuit, ticket_type, coaching)
SELECT id, 1, 'beginner', FALSE, 'CHILD', TRUE FROM public.bookings WHERE contact_phone = '+43 660 2000003';

INSERT INTO public.booking_tickets (booking_id, ticket_number, board_choice, wetsuit, ticket_type, coaching)
SELECT id, 1, 'pro', TRUE, 'ADULT', FALSE FROM public.bookings WHERE contact_phone = '+43 660 2000004';
INSERT INTO public.booking_tickets (booking_id, ticket_number, board_choice, wetsuit, ticket_type, coaching)
SELECT id, 2, 'beginner', FALSE, 'ADULT', FALSE FROM public.bookings WHERE contact_phone = '+43 660 2000004';
INSERT INTO public.booking_tickets (booking_id, ticket_number, board_choice, wetsuit, ticket_type, coaching)
SELECT id, 3, 'none', FALSE, 'CHILD', FALSE FROM public.bookings WHERE contact_phone = '+43 660 2000004';
