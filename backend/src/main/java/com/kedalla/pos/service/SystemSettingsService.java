package com.kedalla.pos.service;

import com.kedalla.pos.entity.SystemSettings;
import com.kedalla.pos.repository.SystemSettingsRepository;
import org.springframework.stereotype.Service;

import java.time.LocalTime;

@Service
public class SystemSettingsService {

    private final SystemSettingsRepository repository;

    public SystemSettingsService(
            SystemSettingsRepository repository) {
        this.repository = repository;
    }

    public SystemSettings getSettings() {

        return repository.findById(1L)
                .orElseGet(this::createDefaultSettings);
    }

    public SystemSettings updateSettings(
            SystemSettings request) {

        validate(request);

        SystemSettings settings =
                repository.findById(1L)
                        .orElseGet(this::createDefaultSettings);

        settings.setResortName(
                request.getResortName().trim()
        );

        settings.setAddress(
                clean(request.getAddress())
        );

        settings.setTelephone(
                clean(request.getTelephone())
        );

        settings.setEmail(
                clean(request.getEmail())
        );

        settings.setWhatsapp(
                clean(request.getWhatsapp())
        );

        settings.setCheckInTime(
                request.getCheckInTime()
        );

        settings.setCheckOutTime(
                request.getCheckOutTime()
        );

        settings.setMaxGuests(
                request.getMaxGuests()
        );

        settings.setBookingPrefix(
                request.getBookingPrefix()
                        .trim()
                        .toUpperCase()
        );

        settings.setSystemName(
                request.getSystemName().trim()
        );

        settings.setSystemActive(
                request.getSystemActive() == null
                        || request.getSystemActive()
        );

        settings.setId(1L);

        return repository.save(settings);
    }

    private SystemSettings createDefaultSettings() {

        SystemSettings settings = new SystemSettings();

        settings.setId(1L);
        settings.setResortName(
                "Kedalla Family Resort"
        );
        settings.setAddress("");
        settings.setTelephone("");
        settings.setEmail("");
        settings.setWhatsapp("");
        settings.setCheckInTime(
                LocalTime.of(14, 0)
        );
        settings.setCheckOutTime(
                LocalTime.of(12, 0)
        );
        settings.setMaxGuests(10);
        settings.setBookingPrefix("BK");
        settings.setSystemName(
                "Kedalla Family Resort Management System"
        );
        settings.setSystemActive(true);

        return repository.save(settings);
    }

    private void validate(SystemSettings request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Settings data is required"
            );
        }

        if (request.getResortName() == null
                || request.getResortName().isBlank()) {

            throw new IllegalArgumentException(
                    "Resort name is required"
            );
        }

        if (request.getSystemName() == null
                || request.getSystemName().isBlank()) {

            throw new IllegalArgumentException(
                    "System name is required"
            );
        }

        if (request.getCheckInTime() == null) {
            throw new IllegalArgumentException(
                    "Check-in time is required"
            );
        }

        if (request.getCheckOutTime() == null) {
            throw new IllegalArgumentException(
                    "Check-out time is required"
            );
        }

        if (request.getMaxGuests() == null
                || request.getMaxGuests() < 1) {

            throw new IllegalArgumentException(
                    "Maximum guests must be at least 1"
            );
        }

        if (request.getBookingPrefix() == null
                || request.getBookingPrefix().isBlank()) {

            throw new IllegalArgumentException(
                    "Booking prefix is required"
            );
        }
    }

    private String clean(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }
}