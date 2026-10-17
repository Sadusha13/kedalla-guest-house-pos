package com.kedalla.pos.service;

import com.kedalla.pos.entity.Booking;
import com.kedalla.pos.entity.BookingGuest;
import com.kedalla.pos.entity.Guest;
import com.kedalla.pos.entity.Room;
import com.kedalla.pos.repository.BookingGuestRepository;
import com.kedalla.pos.repository.BookingRepository;
import com.kedalla.pos.repository.GuestRepository;
import com.kedalla.pos.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class ReportService {

    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final GuestRepository guestRepository;
    private final BookingGuestRepository bookingGuestRepository;

    public ReportService(
            RoomRepository roomRepository,
            BookingRepository bookingRepository,
            GuestRepository guestRepository,
            BookingGuestRepository bookingGuestRepository
    ) {
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
        this.guestRepository = guestRepository;
        this.bookingGuestRepository = bookingGuestRepository;
    }

    // =========================================================
    // 1. DASHBOARD SUMMARY
    // =========================================================

    public Map<String, Object> getSummary() {

        List<Room> rooms = roomRepository.findAll();

        long totalRooms = rooms.size();

        long available = countByStatus(rooms, "AVAILABLE");
        long occupied = countByStatus(rooms, "OCCUPIED");
        long reserved = countByStatus(rooms, "RESERVED");
        long cleaning = countByStatus(rooms, "CLEANING");
        long maintenance = countByStatus(rooms, "MAINTENANCE");

        Map<String, Object> summary = new LinkedHashMap<>();

        summary.put("totalRooms", totalRooms);
        summary.put("available", available);
        summary.put("occupied", occupied);
        summary.put("reserved", reserved);
        summary.put("cleaning", cleaning);
        summary.put("maintenance", maintenance);

        return summary;
    }

    private long countByStatus(List<Room> rooms, String status) {

        return rooms.stream()
                .filter(room ->
                        status.equalsIgnoreCase(room.getStatus())
                )
                .count();
    }

    // =========================================================
    // 2. BOOKING REPORT
    // =========================================================

    public List<Map<String, Object>> getBookingReport() {

        List<Booking> bookings = bookingRepository.findAll();

        return bookings.stream()
                .sorted(
                        Comparator.comparing(
                                Booking::getCheckIn,
                                Comparator.nullsLast(Comparator.reverseOrder())
                        )
                )
                .map(booking -> {

                    Map<String, Object> data =
                            new LinkedHashMap<>();

                    data.put("bookingNo", booking.getBookingNo());
                    data.put("roomId", booking.getRoomId());
                    data.put("room", getRoomNumber(booking.getRoomId()));
                    data.put("checkIn", booking.getCheckIn());
                    data.put("checkOut", booking.getCheckOut());
                    data.put(
                            "numberOfGuests",
                            booking.getNumberOfGuests()
                    );
                    data.put("status", booking.getStatus());

                    return data;
                })
                .toList();
    }

    private String getRoomNumber(Long roomId) {

        if (roomId == null) {
            return "-";
        }

        return roomRepository.findById(roomId)
                .map(Room::getRoomNumber)
                .orElse("-");
    }

    // =========================================================
    // 3. GUEST REPORT
    // =========================================================

    public List<Map<String, Object>> getGuestReport() {

        List<Guest> guests = guestRepository.findAll();

        return guests.stream()
                .sorted(
                        Comparator.comparing(
                                Guest::getName,
                                Comparator.nullsLast(
                                        String.CASE_INSENSITIVE_ORDER
                                )
                        )
                )
                .map(guest -> {

                    Map<String, Object> data =
                            new LinkedHashMap<>();

                    data.put("guestId", guest.getId());
                    data.put("name", guest.getName());
                    data.put("nic", guest.getNic());
                    data.put("telephone", guest.getTelephone());
                    data.put("vehicleNo", guest.getVehicleNo());
                    data.put(
                            "numberOfStays",
                            getNumberOfStays(guest.getId())
                    );

                    return data;
                })
                .toList();
    }

    private long getNumberOfStays(Long guestId) {

        return bookingGuestRepository
                .findByGuestId(guestId)
                .stream()
                .map(BookingGuest::getBookingId)
                .distinct()
                .count();
    }

    // =========================================================
    // 4. OCCUPANCY REPORT
    // =========================================================

    public Map<String, Object> getOccupancyReport(
            LocalDate date
    ) {

        if (date == null) {
            date = LocalDate.now();
        }

        List<Room> rooms = roomRepository.findAll();

        int totalRooms = rooms.size();

        LocalDateTime startOfDay =
                date.atStartOfDay();

        LocalDateTime endOfDay =
                date.atTime(LocalTime.MAX);

        Set<Long> occupiedRoomIds = new HashSet<>();

        for (Room room : rooms) {

            List<Booking> bookings =
                    bookingRepository.findOverlappingBookings(
                            room.getId(),
                            startOfDay,
                            endOfDay
                    );

            boolean occupied = bookings.stream()
                    .anyMatch(booking ->
                            "CHECKED_IN".equalsIgnoreCase(
                                    booking.getStatus()
                            )
                    );

            if (occupied) {
                occupiedRoomIds.add(room.getId());
            }
        }

        int occupiedRooms = occupiedRoomIds.size();

        int availableRooms =
                Math.max(totalRooms - occupiedRooms, 0);

        double occupancyPercentage =
                totalRooms == 0
                        ? 0
                        : (occupiedRooms * 100.0) / totalRooms;

        Map<String, Object> data =
                new LinkedHashMap<>();

        data.put("date", date);
        data.put("totalRooms", totalRooms);
        data.put("occupiedRooms", occupiedRooms);
        data.put("availableRooms", availableRooms);
        data.put(
                "occupancyPercentage",
                Math.round(occupancyPercentage * 100.0) / 100.0
        );

        return data;
    }

    // =========================================================
    // 5. CHECK-IN / CHECK-OUT REPORT
    // =========================================================

    public List<Map<String, Object>> getCheckInOutReport() {

        List<Booking> bookings =
                bookingRepository.findAll();

        List<Map<String, Object>> report =
                new ArrayList<>();

        for (Booking booking : bookings) {

            List<BookingGuest> bookingGuests =
                    bookingGuestRepository
                            .findByBookingId(booking.getId());

            String room =
                    getRoomNumber(booking.getRoomId());

            if (bookingGuests.isEmpty()) {

                Map<String, Object> data =
                        createCheckInOutRow(
                                booking,
                                room,
                                "-"
                        );

                report.add(data);

            } else {

                for (BookingGuest bookingGuest :
                        bookingGuests) {

                    String guestName =
                            guestRepository
                                    .findById(
                                            bookingGuest.getGuestId()
                                    )
                                    .map(Guest::getName)
                                    .orElse("-");

                    Map<String, Object> data =
                            createCheckInOutRow(
                                    booking,
                                    room,
                                    guestName
                            );

                    report.add(data);
                }
            }
        }

        report.sort(
                Comparator.comparing(
                        row -> (LocalDateTime) row.get("checkIn"),
                        Comparator.nullsLast(
                                Comparator.reverseOrder()
                        )
                )
        );

        return report;
    }

    private Map<String, Object> createCheckInOutRow(
            Booking booking,
            String room,
            String guestName
    ) {

        Map<String, Object> data =
                new LinkedHashMap<>();

        data.put("date",
                booking.getCheckIn() != null
                        ? booking.getCheckIn().toLocalDate()
                        : null
        );

        data.put("bookingNo", booking.getBookingNo());
        data.put("room", room);
        data.put("guest", guestName);
        data.put("checkIn", booking.getCheckIn());
        data.put("checkOut", booking.getCheckOut());
        data.put("status", booking.getStatus());

        return data;
    }

    // =========================================================
    // 6. AVERAGE STAY
    // =========================================================

    public Map<String, Object> getAverageStay() {

        List<Booking> bookings =
                bookingRepository.findAll();

        List<Long> stayDurations =
                bookings.stream()
                        .filter(booking ->
                                booking.getCheckIn() != null
                                        && booking.getCheckOut() != null
                        )
                        .map(booking ->
                                ChronoUnit.DAYS.between(
                                        booking.getCheckIn().toLocalDate(),
                                        booking.getCheckOut().toLocalDate()
                                )
                        )
                        .filter(days -> days >= 0)
                        .toList();

        double average =
                stayDurations.isEmpty()
                        ? 0
                        : stayDurations.stream()
                                .mapToLong(Long::longValue)
                                .average()
                                .orElse(0);

        Map<String, Object> data =
                new LinkedHashMap<>();

        data.put(
                "averageStayDays",
                Math.round(average * 100.0) / 100.0
        );

        data.put(
                "completedStays",
                stayDurations.size()
        );

        return data;
    }
}