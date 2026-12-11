package com.example.marriagehall.dto;

import com.example.marriagehall.entity.BookingStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record BookingRequest(
    @NotBlank @Size(max = 100) String customerName,
    @NotBlank @Size(max = 100) String hallName,
    @NotNull @FutureOrPresent LocalDate eventDate,
    @NotNull @Min(51) Integer hallCapacity,
    @NotNull @DecimalMin(value = "0.01") @Digits(integer = 10, fraction = 2) BigDecimal rentAmount,
    @NotNull BookingStatus bookingStatus
) {}
