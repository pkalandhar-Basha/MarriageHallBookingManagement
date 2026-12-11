package com.example.marriagehall.repository;

import com.example.marriagehall.entity.HallBooking;
import com.example.marriagehall.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface HallBookingRepository extends JpaRepository<HallBooking, Long> {
    boolean existsByHallNameIgnoreCaseAndEventDateAndBookingStatusNotAndBookingIdNot(
        String hallName, LocalDate eventDate, BookingStatus excludedStatus, Long bookingId);
    boolean existsByHallNameIgnoreCaseAndEventDateAndBookingStatusNot(
        String hallName, LocalDate eventDate, BookingStatus excludedStatus);
    List<HallBooking> findByEventDateBetweenOrderByEventDateAsc(LocalDate start, LocalDate end);
    List<HallBooking> findByHallCapacityGreaterThanEqualOrderByEventDateAsc(Integer minCapacity);
    List<HallBooking> findByBookingStatusOrderByEventDateAsc(BookingStatus status);
}
