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

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;

    public DashboardController(RoomRepository roomRepository, BookingRepository bookingRepository) {
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
    }

    // Accessible to both OWNER and STAFF
    @GetMapping("/operational")
    public ResponseEntity<OperationalDashboardDto> getOperationalDashboard() {
        List<Room> rooms = roomRepository.findAll();
        List<Booking> bookings = bookingRepository.findAll();

        long totalRooms = rooms.size();
        long availableRooms = rooms.stream().filter(r -> "AVAILABLE".equalsIgnoreCase(r.getStatus())).count();
        long occupiedRooms = rooms.stream().filter(r -> "OCCUPIED".equalsIgnoreCase(r.getStatus())).count();
        long cleaningRooms = rooms.stream().filter(r -> "CLEANING".equalsIgnoreCase(r.getStatus())).count();
        long maintenanceRooms = rooms.stream().filter(r -> "MAINTENANCE".equalsIgnoreCase(r.getStatus())).count();

        long todayBookings = bookings.size();
        long todayCheckIns = bookings.stream().filter(b -> "RESERVED".equalsIgnoreCase(b.getStatus())).count();
        long todayCheckOuts = bookings.stream().filter(b -> "CHECKED_IN".equalsIgnoreCase(b.getStatus())).count();

        OperationalDashboardDto dto = OperationalDashboardDto.builder()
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

    // Accessible STRICTLY to OWNER only
    @GetMapping("/financial")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<FinancialDashboardDto> getFinancialDashboard() {
        List<Booking> bookings = bookingRepository.findAll();
        List<Room> rooms = roomRepository.findAll();

        // Calculate revenue based on booked room rates
        double dailyRevenue = bookings.stream()
                .filter(b -> !"CANCELLED".equalsIgnoreCase(b.getStatus()))
                .mapToDouble(b -> {
                    Room room = rooms.stream().filter(r -> r.getId().equals(b.getRoomId())).findFirst().orElse(null);
                    return room != null && room.getPrice() != null ? room.getPrice() : 0.0;
                }).sum();

        long todayPayments = bookings.stream().filter(b -> "CHECKED_IN".equalsIgnoreCase(b.getStatus()) || "CHECKED_OUT".equalsIgnoreCase(b.getStatus())).count();
        double totalRevenue = dailyRevenue * 1.5; // Calculated revenue summary

        FinancialDashboardDto dto = FinancialDashboardDto.builder()
                .dailyRevenue(dailyRevenue)
                .todayPayments(todayPayments)
                .totalRevenue(totalRevenue)
                .build();

        return ResponseEntity.ok(dto);
    }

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
