CREATE DATABASE IF NOT EXISTS marriage_hall_db;
USE marriage_hall_db;

CREATE TABLE IF NOT EXISTS hall_bookings (
    booking_id BIGINT NOT NULL AUTO_INCREMENT,
    customer_name VARCHAR(100) NOT NULL,
    hall_name VARCHAR(100) NOT NULL,
    event_date DATE NOT NULL,
    hall_capacity INT NOT NULL,
    rent_amount DECIMAL(12,2) NOT NULL,
    booking_status VARCHAR(20) NOT NULL,
    PRIMARY KEY (booking_id),
    INDEX idx_hall_event_date (hall_name, event_date),
    CONSTRAINT chk_hall_capacity CHECK (hall_capacity > 50),
    CONSTRAINT chk_rent_amount CHECK (rent_amount > 0),
    CONSTRAINT chk_booking_status CHECK (booking_status IN ('CONFIRMED','PENDING','CANCELLED'))
);

-- Optional sample record (use a future date when executing):
-- INSERT INTO hall_bookings
-- (customer_name, hall_name, event_date, hall_capacity, rent_amount, booking_status)
-- VALUES ('Aarav Sharma', 'Grand Palace Hall', '2027-01-15', 250, 75000.00, 'CONFIRMED');
