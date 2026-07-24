-- Users: all users (members + admins + staff).
CREATE TABLE public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    role VARCHAR(100) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(50),
    preferred_language VARCHAR(5),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    CONSTRAINT chk_users_role CHECK (role IN ('CUSTOMER', 'EMPLOYEE', 'ADMIN'))
);

CREATE INDEX idx_users_role ON public.users(role);

-- Service/activity definitions + base pricing (one row per type, not duplicated per scheduled instance).
CREATE TABLE public.session_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    price_child VARCHAR(30) NOT NULL,
    price_adult VARCHAR(30) NOT NULL,
    hours VARCHAR(30) NOT NULL DEFAULT '',
    booking_type VARCHAR(20) NOT NULL DEFAULT 'CALENDAR',
    sort_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Specific bookable instances (date, time, location, capacity).
CREATE TABLE public.scheduled_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_type_id UUID NOT NULL REFERENCES public.session_types(id),
    title VARCHAR(120) NOT NULL,
    location VARCHAR(150) NOT NULL DEFAULT '',
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    capacity INT NOT NULL,
    booked_count INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE INDEX idx_scheduled_sessions_time ON public.scheduled_sessions(start_time, end_time);
CREATE INDEX idx_scheduled_sessions_type ON public.scheduled_sessions(session_type_id);

-- Staff assigned to a scheduled session (many-to-many).
CREATE TABLE public.scheduled_session_staff (
    scheduled_session_id UUID NOT NULL REFERENCES public.scheduled_sessions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (scheduled_session_id, user_id)
);

CREATE INDEX idx_scheduled_session_staff_user ON public.scheduled_session_staff(user_id);

-- User bookings linking to scheduled sessions.
CREATE TABLE public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scheduled_session_id UUID NOT NULL REFERENCES public.scheduled_sessions(id),
    customer_id UUID NOT NULL REFERENCES public.users(id),
    contact_name VARCHAR(200) NOT NULL,
    contact_phone VARCHAR(50) NOT NULL,
    party_size INT NOT NULL,
    exclusive BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED',
    cancelled_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE INDEX idx_bookings_session ON public.bookings(scheduled_session_id);
CREATE INDEX idx_bookings_customer ON public.bookings(customer_id);

-- Per-ticket gear/type line items within a booking.
CREATE TABLE public.booking_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    ticket_number INT NOT NULL,
    board_choice VARCHAR(20) NOT NULL DEFAULT 'none',
    wetsuit BOOLEAN NOT NULL DEFAULT FALSE,
    ticket_type VARCHAR(10),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_booking_tickets_booking ON public.booking_tickets(booking_id);

-- Direct-purchase products not tied to any scheduled session (VIP-Ticket, Gutschein).
CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    price_child VARCHAR(30) NOT NULL,
    price_adult VARCHAR(30) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Orders against those direct-purchase products.
CREATE TABLE public.product_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id),
    customer_id UUID NOT NULL REFERENCES public.users(id),
    contact_name VARCHAR(200) NOT NULL,
    contact_phone VARCHAR(50) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    ticket_type VARCHAR(10),
    recipient_first_name VARCHAR(100),
    recipient_last_name VARCHAR(100),
    coupon_value INT,
    status VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED',
    cancelled_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE INDEX idx_product_orders_product ON public.product_orders(product_id);
CREATE INDEX idx_product_orders_customer ON public.product_orders(customer_id);

-- News & upcoming events.
CREATE TABLE public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(150) NOT NULL,
    event_date DATE NOT NULL,
    description VARCHAR(300) NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Track admin changes (schema-ready, not yet written to by any service).
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES public.users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,
    details TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Payment records linked to either a booking or a product order (schema-ready, no gateway wired yet).
CREATE TABLE public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID REFERENCES public.bookings(id),
    product_order_id UUID REFERENCES public.product_orders(id),
    amount NUMERIC(10, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'EUR',
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    transaction_id VARCHAR(200),
    gateway_response TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_payments_target CHECK (
        (CASE WHEN booking_id IS NOT NULL THEN 1 ELSE 0 END) +
        (CASE WHEN product_order_id IS NOT NULL THEN 1 ELSE 0 END) = 1
    )
);

-- Email/SMS notification log (schema-ready, not yet written to by any service).
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id),
    channel VARCHAR(20) NOT NULL,
    subject VARCHAR(200),
    body TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'SENT',
    sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
