package com.kedalla.pos.controller;

import com.kedalla.pos.entity.Booking;
import com.kedalla.pos.entity.Room;
import com.kedalla.pos.repository.BookingRepository;
import com.kedalla.pos.repository.RoomRepository;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;

    public DashboardController(
            RoomRepository roomRepository,
            BookingRepository bookingRepository) {

        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
    }


    // =========================================================
    // OPERATIONAL DASHBOARD
    // OWNER + STAFF
    // =========================================================

    @GetMapping("/operational")
    public ResponseEntity<OperationalDashboardDto> getOperationalDashboard() {

        List<Room> rooms = roomRepository.findAll();
        List<Booking> bookings = bookingRepository.findAll();

        LocalDate today = LocalDate.now();


        // -----------------------------------------------------
        // ROOM STATISTICS
        // -----------------------------------------------------

        long totalRooms = rooms.size();

        long availableRooms = rooms.stream()
                .filter(room ->
                        "AVAILABLE".equalsIgnoreCase(room.getStatus()))
                .count();

        long occupiedRooms = rooms.stream()
                .filter(room ->
                        "OCCUPIED".equalsIgnoreCase(room.getStatus()))
                .count();

        long cleaningRooms = rooms.stream()
                .filter(room ->
                        "CLEANING".equalsIgnoreCase(room.getStatus()))
                .count();

        long maintenanceRooms = rooms.stream()
                .filter(room ->
                        "MAINTENANCE".equalsIgnoreCase(room.getStatus()))
                .count();


        // -----------------------------------------------------
        // TODAY'S BOOKINGS
        // -----------------------------------------------------

        long todayBookings = bookings.stream()
                .filter(booking ->
                        booking.getCheckIn() != null &&
                        booking.getCheckIn()
                                .toLocalDate()
                                .equals(today))
                .count();


        // -----------------------------------------------------
        // TODAY'S CHECK-INS
        // -----------------------------------------------------

        long todayCheckIns = bookings.stream()
                .filter(booking ->
                        booking.getCheckIn() != null &&
                        booking.getCheckIn()
                                .toLocalDate()
                                .equals(today) &&
                        "RESERVED".equalsIgnoreCase(
                                booking.getStatus()
                        ))
                .count();


        // -----------------------------------------------------
        // TODAY'S CHECK-OUTS
        // -----------------------------------------------------

        long todayCheckOuts = bookings.stream()
                .filter(booking ->
                        booking.getCheckOut() != null &&
                        booking.getCheckOut()
                                .toLocalDate()
                                .equals(today) &&
                        "CHECKED_IN".equalsIgnoreCase(
                                booking.getStatus()
                        ))
                .count();


        OperationalDashboardDto dto =
                OperationalDashboardDto.builder()

                        .totalRooms(totalRooms)

                        .availableRooms(availableRooms)

                        .occupiedRooms(occupiedRooms)

                        .cleaningRooms(cleaningRooms)

                        .maintenanceRooms(maintenanceRooms)

                        .todayBookings(todayBookings)

                        .todayCheckIns(todayCheckIns)

                        .todayCheckOuts(todayCheckOuts)

                        .build();


        return ResponseEntity.ok(dto);
    }


    // =========================================================
    // FINANCIAL DASHBOARD
    // OWNER ONLY
    // =========================================================

    @GetMapping("/financial")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<FinancialDashboardDto>
    getFinancialDashboard() {

        /*
         * NOTE:
         *
         * The payment/invoice module has not been implemented yet.
         * Therefore we do NOT calculate fake revenue here.
         *
         * Real financial calculations will be connected later to:
         *
         * Invoice
         * Payment
         * Payment Method
         * Booking charges
         *
         */


        FinancialDashboardDto dto =
                FinancialDashboardDto.builder()

                        .dailyRevenue(0.0)

                        .todayPayments(0)

                        .totalRevenue(0.0)

                        .build();


        return ResponseEntity.ok(dto);
    }


    // =========================================================
    // OPERATIONAL DTO
    // =========================================================

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OperationalDashboardDto {

        private long totalRooms;

        private long availableRooms;

        private long occupiedRooms;

        private long cleaningRooms;

        private long maintenanceRooms;

        private long todayBookings;

        private long todayCheckIns;

        private long todayCheckOuts;
    }


    // =========================================================
    // FINANCIAL DTO
    // =========================================================

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FinancialDashboardDto {

        private double dailyRevenue;

        private long todayPayments;

        private double totalRevenue;
    }
}