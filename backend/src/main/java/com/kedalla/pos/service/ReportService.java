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

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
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

    // =========================================================
    // 7. EARNINGS REPORT (DAY / WEEK / MONTH)
    // =========================================================

    public Map<String, Object> getEarningsReport(
            String period,
            LocalDate date
    ) {

        LocalDate targetDate =
                date != null ? date : LocalDate.now();

        String normalizedPeriod =
                normalizePeriod(period);

        LocalDate periodStart =
                getPeriodStart(normalizedPeriod, targetDate);

        LocalDate periodEnd =
                getPeriodEnd(normalizedPeriod, targetDate);

        List<Room> rooms = roomRepository.findAll();
        List<Booking> bookings = bookingRepository.findAll();

        Map<Long, Room> roomById = new HashMap<>();
        for (Room room : rooms) {
            roomById.put(room.getId(), room);
        }

        PeriodCalculation selectedCalc = calculatePeriodEarnings(
                bookings,
                roomById,
                periodStart,
                periodEnd,
                true
        );

        LocalDate weekStart = getPeriodStart("week", targetDate);
        LocalDate weekEnd = getPeriodEnd("week", targetDate);
        LocalDate monthStart = getPeriodStart("month", targetDate);
        LocalDate monthEnd = getPeriodEnd("month", targetDate);

        PeriodCalculation dayCalc = calculatePeriodEarnings(
                bookings,
                roomById,
                targetDate,
                targetDate,
                false
        );

        PeriodCalculation weekCalc = calculatePeriodEarnings(
                bookings,
                roomById,
                weekStart,
                weekEnd,
                false
        );

        PeriodCalculation monthCalc = calculatePeriodEarnings(
                bookings,
                roomById,
                monthStart,
                monthEnd,
                false
        );

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("period", normalizedPeriod);
        response.put("date", targetDate);
        response.put("startDate", periodStart);
        response.put("endDate", periodEnd);
        response.put("totalEarnings", selectedCalc.totalEarnings);
        response.put("realizedEarnings", selectedCalc.realizedEarnings);
        response.put("reservedEarnings", selectedCalc.reservedEarnings);
        response.put("totalNights", selectedCalc.totalNights);
        response.put("bookingCount", selectedCalc.bookings.size());
        response.put("dayEarnings", dayCalc.totalEarnings);
        response.put("weekEarnings", weekCalc.totalEarnings);
        response.put("monthEarnings", monthCalc.totalEarnings);
        response.put("dailyBreakdown", selectedCalc.dailyBreakdown);
        response.put("bookings", selectedCalc.bookings);

        return response;
    }

    private String normalizePeriod(String period) {
        if (period == null) {
            return "day";
        }
        return switch (period.trim().toLowerCase()) {
            case "week" -> "week";
            case "month" -> "month";
            default -> "day";
        };
    }

    private LocalDate getPeriodStart(String period, LocalDate date) {
        return switch (period) {
            case "week" -> date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
            case "month" -> date.withDayOfMonth(1);
            default -> date;
        };
    }

    private LocalDate getPeriodEnd(String period, LocalDate date) {
        return switch (period) {
            case "week" -> getPeriodStart("week", date).plusDays(6);
            case "month" -> date.withDayOfMonth(date.lengthOfMonth());
            default -> date;
        };
    }

    private PeriodCalculation calculatePeriodEarnings(
            List<Booking> bookings,
            Map<Long, Room> roomById,
            LocalDate periodStart,
            LocalDate periodEnd,
            boolean includeDetails
    ) {
        double totalEarnings = 0.0;
        double realizedEarnings = 0.0;
        double reservedEarnings = 0.0;
        long totalNights = 0L;

        Map<LocalDate, Double> dailyTotals = new LinkedHashMap<>();
        if (includeDetails) {
            for (LocalDate d = periodStart; !d.isAfter(periodEnd); d = d.plusDays(1)) {
                dailyTotals.put(d, 0.0);
            }
        }

        List<Map<String, Object>> bookingRows = new ArrayList<>();
        LocalDate periodExclusiveEnd = periodEnd.plusDays(1);

        for (Booking booking : bookings) {
            if (booking.getCheckIn() == null
                    || "CANCELLED".equalsIgnoreCase(booking.getStatus())) {
                continue;
            }

            LocalDate checkInDate = booking.getCheckIn().toLocalDate();
            LocalDate rawCheckOutDate = booking.getCheckOut() != null
                    ? booking.getCheckOut().toLocalDate()
                    : checkInDate.plusDays(1);
            LocalDate effectiveCheckOutDate = rawCheckOutDate.isAfter(checkInDate)
                    ? rawCheckOutDate
                    : checkInDate.plusDays(1);

            LocalDate overlapStart = checkInDate.isAfter(periodStart)
                    ? checkInDate
                    : periodStart;
            LocalDate overlapEnd = effectiveCheckOutDate.isBefore(periodExclusiveEnd)
                    ? effectiveCheckOutDate
                    : periodExclusiveEnd;

            long nightsInPeriod = ChronoUnit.DAYS.between(overlapStart, overlapEnd);
            if (nightsInPeriod <= 0) {
                continue;
            }

            Room room = roomById.get(booking.getRoomId());
            double fallbackRoomRate = room != null && room.getPrice() != null
                    ? room.getPrice()
                    : 0.0;
            double nightlyRate = booking.getRoomPrice() != null
                    ? booking.getRoomPrice()
                    : fallbackRoomRate;
            double earning = nightsInPeriod * nightlyRate;

            totalEarnings += earning;
            totalNights += nightsInPeriod;

            if ("CHECKED_IN".equalsIgnoreCase(booking.getStatus())
                    || "CHECKED_OUT".equalsIgnoreCase(booking.getStatus())) {
                realizedEarnings += earning;
            } else {
                reservedEarnings += earning;
            }

            if (includeDetails) {
                for (LocalDate d = overlapStart; d.isBefore(overlapEnd); d = d.plusDays(1)) {
                    dailyTotals.computeIfPresent(d, (key, val) -> val + nightlyRate);
                }

                Map<String, Object> row = new LinkedHashMap<>();
                row.put("bookingNo", booking.getBookingNo());
                row.put("room", room != null ? room.getRoomNumber() : "-");
                row.put("roomType", room != null ? room.getType() : "-");
                row.put("checkIn", booking.getCheckIn());
                row.put("checkOut", booking.getCheckOut());
                row.put("nightsInPeriod", nightsInPeriod);
                row.put("nightlyRate", nightlyRate);
                row.put("earning", earning);
                row.put("status", booking.getStatus());
                bookingRows.add(row);
            }
        }

        List<Map<String, Object>> dailyBreakdown = new ArrayList<>();
        if (includeDetails) {
            bookingRows.sort(
                    Comparator.comparing(
                            row -> (LocalDateTime) row.get("checkIn"),
                            Comparator.nullsLast(Comparator.reverseOrder())
                    )
            );
            for (Map.Entry<LocalDate, Double> entry : dailyTotals.entrySet()) {
                Map<String, Object> dayRow = new LinkedHashMap<>();
                dayRow.put("date", entry.getKey());
                dayRow.put("earning", entry.getValue());
                dailyBreakdown.add(dayRow);
            }
        }

        return new PeriodCalculation(
                totalEarnings,
                realizedEarnings,
                reservedEarnings,
                totalNights,
                dailyBreakdown,
                bookingRows
        );
    }

    private record PeriodCalculation(
            double totalEarnings,
            double realizedEarnings,
            double reservedEarnings,
            long totalNights,
            List<Map<String, Object>> dailyBreakdown,
            List<Map<String, Object>> bookings
    ) {
    }
}