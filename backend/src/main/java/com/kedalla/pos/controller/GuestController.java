package com.kedalla.pos.controller;

import com.kedalla.pos.entity.Guest;
import com.kedalla.pos.service.GuestService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/guests")
@CrossOrigin(origins = "http://localhost:5173")
public class GuestController {

    private final GuestService guestService;

    public GuestController(GuestService guestService) {
        this.guestService = guestService;
    }

    // ==========================================
    // GET ALL GUESTS
    // OWNER + STAFF
    // ==========================================

    @GetMapping
    @PreAuthorize("hasAnyRole('OWNER', 'STAFF')")
    public List<Guest> getAllGuests() {
        return guestService.getAllGuests();
    }

    // ==========================================
    // SEARCH GUESTS
    // OWNER + STAFF
    // ==========================================

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('OWNER', 'STAFF')")
    public List<Guest> searchGuests(
            @RequestParam String type,
            @RequestParam String value) {

        return switch (type.toLowerCase()) {

            case "name" ->
                    guestService.searchByName(value);

            case "telephone" ->
                    guestService.searchByTelephone(value);

            case "vehicle" ->
                    guestService.searchByVehicle(value);

            case "nic" ->
                    guestService.searchByNic(value)
                            .map(List::of)
                            .orElse(List.of());

            default ->
                    List.of();
        };
    }

    // ==========================================
    // GET GUEST BY ID
    // OWNER + STAFF
    // ==========================================

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('OWNER', 'STAFF')")
    public ResponseEntity<Guest> getGuestById(
            @PathVariable Long id) {

        return guestService.getGuestById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ==========================================
    // CREATE GUEST
    // OWNER + STAFF
    // ==========================================

    @PostMapping
    @PreAuthorize("hasAnyRole('OWNER', 'STAFF')")
    public ResponseEntity<Guest> createGuest(
            @RequestBody Guest guest) {

        Guest savedGuest = guestService.createGuest(guest);

        return ResponseEntity.ok(savedGuest);
    }

    // ==========================================
    // UPDATE GUEST
    // OWNER + STAFF
    // ==========================================

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('OWNER', 'STAFF')")
    public ResponseEntity<Guest> updateGuest(
            @PathVariable Long id,
            @RequestBody Guest guest) {

        return guestService.updateGuest(id, guest)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ==========================================
    // DELETE GUEST
    // OWNER ONLY
    // ==========================================

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<Void> deleteGuest(
            @PathVariable Long id) {

        boolean deleted = guestService.deleteGuest(id);

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}