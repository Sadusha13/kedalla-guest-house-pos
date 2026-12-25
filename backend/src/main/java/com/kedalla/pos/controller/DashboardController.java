package com.kedalla.pos.controller;

import com.kedalla.pos.entity.Booking;
import com.kedalla.pos.entity.Room;
import com.kedalla.pos.repository.BookingRepository;
import com.kedalla.pos.repository.RoomRepository;

import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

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

        long reservedRooms = rooms.stream()
                .filter(room ->
                        "RESERVED".equalsIgnoreCase(room.getStatus()))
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

                        .reservedRooms(reservedRooms)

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
    public ResponseEntity<FinancialDashboardDto>
    getFinancialDashboard() {

        List<Room> rooms = roomRepository.findAll();
        List<Booking> bookings = bookingRepository.findAll();
        LocalDate today = LocalDate.now();
        LocalDateTime startOfToday = today.atStartOfDay();
        LocalDateTime startOfTomorrow = today.plusDays(1).atStartOfDay();

        Map<Long, Double> roomRates = rooms.stream()
                .collect(Collectors.toMap(
                        Room::getId,
                        room -> room.getPrice() == null ? 0.0 : room.getPrice(),
                        (firstRate, secondRate) -> firstRate
                ));

        double dailyRevenue = bookings.stream()
                .filter(booking -> isRevenueBooking(booking))
                .filter(booking -> overlaps(
                        booking,
                        startOfToday,
                        startOfTomorrow
                ))
                .mapToDouble(booking -> booking.getRoomPrice() != null
                        ? booking.getRoomPrice()
                        : roomRates.getOrDefault(
                                booking.getRoomId(),
                                0.0
                        ))
                .sum();

        double totalRevenue = bookings.stream()
                .filter(booking -> isRevenueBooking(booking))
                .filter(booking -> booking.getCheckIn() != null)
                .filter(booking -> !booking.getCheckIn().toLocalDate().isAfter(today))
                .mapToDouble(booking -> (booking.getRoomPrice() != null
                        ? booking.getRoomPrice()
                        : roomRates.getOrDefault(
                                booking.getRoomId(),
                                0.0
                        )) * stayNights(booking))
                .sum();

        long todayPayments = bookings.stream()
                .filter(booking ->
                        "CHECKED_IN".equalsIgnoreCase(booking.getStatus())
                                || "CHECKED_OUT".equalsIgnoreCase(booking.getStatus()))
                .count();


        FinancialDashboardDto dto =
                FinancialDashboardDto.builder()

                        .dailyRevenue(dailyRevenue)

                        .todayPayments(todayPayments)

                        .totalRevenue(totalRevenue)

                        .build();


        return ResponseEntity.ok(dto);
    }

        private boolean isRevenueBooking(Booking booking) {
                return booking.getCheckIn() != null
                                && !"CANCELLED".equalsIgnoreCase(booking.getStatus());
        }

        private boolean overlaps(
                        Booking booking,
                        LocalDateTime periodStart,
                        LocalDateTime periodEnd
        ) {
                return booking.getCheckIn().isBefore(periodEnd)
                                && (booking.getCheckOut() == null
                                || booking.getCheckOut().isAfter(periodStart));
        }

        private long stayNights(Booking booking) {
                if (booking.getCheckOut() == null) {
                        return 1;
                }

                return Math.max(
                                1,
                                ChronoUnit.DAYS.between(
                                                booking.getCheckIn().toLocalDate(),
                                                booking.getCheckOut().toLocalDate()
                                )
                );
        }


    // =========================================================
    // OPERATIONAL DTO
    // =========================================================

    @Data
    @NoArgsConstructor
    @Builder
    public static class OperationalDashboardDto {

        private long totalRooms;

        private long availableRooms;

        private long reservedRooms;

        private long occupiedRooms;

        private long cleaningRooms;

        private long maintenanceRooms;

        private long todayBookings;

        private long todayCheckIns;

        private long todayCheckOuts;

        public OperationalDashboardDto(long totalRooms, long availableRooms, long reservedRooms,
                                long occupiedRooms, long cleaningRooms, long maintenanceRooms,
                                long todayBookings, long todayCheckIns, long todayCheckOuts) {
                        this.totalRooms = totalRooms;
                        this.availableRooms = availableRooms;
                        this.reservedRooms = reservedRooms;
                        this.occupiedRooms = occupiedRooms;
                        this.cleaningRooms = cleaningRooms;
                        this.maintenanceRooms = maintenanceRooms;
                        this.todayBookings = todayBookings;
                        this.todayCheckIns = todayCheckIns;
                        this.todayCheckOuts = todayCheckOuts;
        }
    }


    // =========================================================
    // FINANCIAL DTO
    // =========================================================

    @Data
    @NoArgsConstructor
    @Builder
    public static class FinancialDashboardDto {

        private double dailyRevenue;

        private long todayPayments;

        private double totalRevenue;

        public FinancialDashboardDto(double dailyRevenue, long todayPayments, double totalRevenue) {
            this.dailyRevenue = dailyRevenue;
            this.todayPayments = todayPayments;
            this.totalRevenue = totalRevenue;
        }
    }
}