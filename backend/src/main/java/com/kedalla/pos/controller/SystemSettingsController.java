package com.kedalla.pos.controller;

import com.kedalla.pos.entity.SystemSettings;
import com.kedalla.pos.service.SystemSettingsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@PreAuthorize("hasRole('OWNER')")
public class SystemSettingsController {

    private final SystemSettingsService settingsService;

    public SystemSettingsController(
            SystemSettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping
    public ResponseEntity<SystemSettings> getSettings() {

        return ResponseEntity.ok(
                settingsService.getSettings()
        );
    }

    @PutMapping
    public ResponseEntity<?> updateSettings(
            @RequestBody SystemSettings request) {

        try {

            SystemSettings updated =
                    settingsService.updateSettings(request);

            return ResponseEntity.ok(updated);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            e.getMessage()
                    ));
        }
    }
}