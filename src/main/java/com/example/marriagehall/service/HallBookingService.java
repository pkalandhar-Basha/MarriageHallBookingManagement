package com.example.marriagehall.service;

import com.example.marriagehall.dto.BookingRequest;
import com.example.marriagehall.entity.*;
import com.example.marriagehall.repository.HallBookingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class HallBookingService {
    private final HallBookingRepository repository;
    public HallBookingService(HallBookingRepository repository) { this.repository = repository; }

    @Transactional(readOnly = true)
    public List<HallBooking> findAll() { return repository.findAll(); }

    @Transactional(readOnly = true)
    public HallBooking findById(Long id) {
        return repository.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking " + id + " was not found"));
    }

    public HallBooking create(BookingRequest request) {
        validateConflict(request, null);
        return repository.save(toEntity(request, new HallBooking()));
    }

    public HallBooking update(Long id, BookingRequest request) {
        HallBooking current = findById(id);
        validateConflict(request, id);
        return repository.save(toEntity(request, current));
    }

    public void delete(Long id) {
        HallBooking booking = findById(id);
        repository.delete(booking);
    }

    @Transactional(readOnly = true)
    public List<HallBooking> byDateRange(LocalDate start, LocalDate end) {
        if (start == null || end == null || end.isBefore(start))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide valid start and end dates.");
        return repository.findByEventDateBetweenOrderByEventDateAsc(start, end);
    }

    @Transactional(readOnly = true)
    public List<HallBooking> byCapacity(Integer minCapacity) {
        if (minCapacity == null || minCapacity < 51)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "minCapacity must be at least 51.");
        return repository.findByHallCapacityGreaterThanEqualOrderByEventDateAsc(minCapacity);
    }

    @Transactional(readOnly = true)
    public List<HallBooking> byStatus(String status) {
        try { return repository.findByBookingStatusOrderByEventDateAsc(BookingStatus.valueOf(status.toUpperCase())); }
        catch (Exception ex) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be CONFIRMED, PENDING, or CANCELLED."); }
    }

    private void validateConflict(BookingRequest r, Long currentId) {
        // Cancelled bookings do not reserve a hall/date.
        if (r.bookingStatus() == BookingStatus.CANCELLED) return;
        boolean conflict = currentId == null
            ? repository.existsByHallNameIgnoreCaseAndEventDateAndBookingStatusNot(r.hallName().trim(), r.eventDate(), BookingStatus.CANCELLED)
            : repository.existsByHallNameIgnoreCaseAndEventDateAndBookingStatusNotAndBookingIdNot(r.hallName().trim(), r.eventDate(), BookingStatus.CANCELLED, currentId);
        if (conflict) throw new ResponseStatusException(HttpStatus.CONFLICT,
            "This hall already has an active booking for the selected event date.");
    }

    private HallBooking toEntity(BookingRequest r, HallBooking b) {
        b.setCustomerName(r.customerName().trim());
        b.setHallName(r.hallName().trim());
        b.setEventDate(r.eventDate());
        b.setHallCapacity(r.hallCapacity());
        b.setRentAmount(r.rentAmount());
        b.setBookingStatus(r.bookingStatus());
        return b;
    }
}
