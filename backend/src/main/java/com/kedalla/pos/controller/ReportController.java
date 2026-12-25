package com.kedalla.pos.controller;

import com.kedalla.pos.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    // =========================================================
    // 1. DASHBOARD SUMMARY
    // =========================================================

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getSummary() {

        return ResponseEntity.ok(
                reportService.getSummary()
        );
    }

    // =========================================================
    // 2. BOOKING REPORT
    // =========================================================

    @GetMapping("/bookings")
    public ResponseEntity<List<Map<String, Object>>> getBookingReport() {

        return ResponseEntity.ok(
                reportService.getBookingReport()
        );
    }

    // =========================================================
    // 3. GUEST REPORT
    // =========================================================

    @GetMapping("/guests")
    public ResponseEntity<List<Map<String, Object>>> getGuestReport() {

        return ResponseEntity.ok(
                reportService.getGuestReport()
        );
    }

    // =========================================================
    // 4. OCCUPANCY REPORT
    // =========================================================

    @GetMapping("/occupancy")
    public ResponseEntity<Map<String, Object>> getOccupancyReport(

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date

    ) {

        return ResponseEntity.ok(
                reportService.getOccupancyReport(date)
        );
    }

    // =========================================================
    // 5. CHECK-IN / CHECK-OUT REPORT
    // =========================================================

    @GetMapping("/checkins")
    public ResponseEntity<List<Map<String, Object>>> getCheckInOutReport() {

        return ResponseEntity.ok(
                reportService.getCheckInOutReport()
        );
    }

    // =========================================================
    // 6. AVERAGE STAY
    // =========================================================

    @GetMapping("/average-stay")
    public ResponseEntity<Map<String, Object>> getAverageStay() {

        return ResponseEntity.ok(
                reportService.getAverageStay()
        );
    }

    // =========================================================
    // 7. EARNINGS REPORT (DAY / WEEK / MONTH)
    // =========================================================

    @GetMapping("/earnings")
    public ResponseEntity<Map<String, Object>> getEarningsReport(

            @RequestParam(defaultValue = "day")
            String period,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date

    ) {

        return ResponseEntity.ok(
                reportService.getEarningsReport(period, date)
        );
    }

    // =========================================================
    // OLD REVENUE ENDPOINT
    // =========================================================

    @GetMapping("/revenue")
    public ResponseEntity<Map<String, Object>> getRevenueReport() {

        return ResponseEntity.ok(
                Map.of(
                        "reportType", "REVENUE",
                        "status", "NOT_AVAILABLE",
                        "message",
                        "Revenue reporting will be available after Billing and Payment modules are implemented."
                )
        );
    }
}