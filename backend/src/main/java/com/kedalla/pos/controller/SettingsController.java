package com.kedalla.pos.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@PreAuthorize("hasRole('OWNER')")
public class SettingsController {

    @GetMapping
    public ResponseEntity<?> getSystemSettings() {
        return ResponseEntity.ok(Map.of(
                "resortName", "Kedalla Family Resort",
                "currency", "LKR",
                "taxRate", 0.0,
                "checkInTime", "14:00",
                "checkOutTime", "11:00"
        ));
    }

    @PutMapping
    public ResponseEntity<?> updateSystemSettings(@RequestBody Map<String, Object> settings) {
        return ResponseEntity.ok(Map.of(
                "status", "SUCCESS",
                "message", "System settings updated successfully",
                "settings", settings
        ));
    }
}
