package com.example.marriagehall.controller;

import com.example.marriagehall.dto.BookingRequest;
import com.example.marriagehall.entity.HallBooking;
import com.example.marriagehall.service.HallBookingService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/hall-bookings")
@CrossOrigin
public class HallBookingController {
    private final HallBookingService service;
    public HallBookingController(HallBookingService service) { this.service = service; }

    @GetMapping public List<HallBooking> all() { return service.findAll(); }
    @GetMapping("/{id}") public HallBooking one(@PathVariable Long id) { return service.findById(id); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public HallBooking create(@Valid @RequestBody BookingRequest request) { return service.create(request); }
    @PutMapping("/{id}") public HallBooking update(@PathVariable Long id, @Valid @RequestBody BookingRequest request) { return service.update(id, request); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }

    @GetMapping("/reports/dates")
    public List<HallBooking> byDates(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return service.byDateRange(start, end);
    }
    @GetMapping("/reports/capacity")
    public List<HallBooking> byCapacity(@RequestParam Integer minCapacity) { return service.byCapacity(minCapacity); }
    @GetMapping("/reports/status")
    public List<HallBooking> byStatus(@RequestParam String status) { return service.byStatus(status); }
}
