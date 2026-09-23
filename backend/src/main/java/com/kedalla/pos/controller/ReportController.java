package com.kedalla.pos.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@PreAuthorize("hasRole('OWNER')")
public class ReportController {

    @GetMapping
    public ResponseEntity<?> getReportsSummary() {
        return ResponseEntity.ok(Map.of(
                "title", "Kedalla Resort Revenue & Occupancy Report",
                "status", "ACTIVE",
                "metrics", List.of(
                        Map.of("category", "Room Occupancy Rate", "value", "75%"),
                        Map.of("category", "Monthly Gross Revenue", "value", "LKR 450,000"),
                        Map.of("category", "Average Stay Duration", "value", "2.5 Days")
                )
        ));
    }

    @GetMapping("/revenue")
    public ResponseEntity<?> getRevenueReport() {
        return ResponseEntity.ok(Map.of(
                "reportType", "REVENUE",
                "dailyTotal", 35000.0,
                "monthlyTotal", 450000.0
        ));
    }
}
