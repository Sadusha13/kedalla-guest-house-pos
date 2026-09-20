package com.kedalla.pos.controller;

import com.kedalla.pos.entity.Guest;
import com.kedalla.pos.service.GuestService;
import org.springframework.http.ResponseEntity;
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

    // GET all guests
    @GetMapping
    public List<Guest> getAllGuests() {
        return guestService.getAllGuests();
    }

    // GET guest by ID
    @GetMapping("/{id}")
    public ResponseEntity<Guest> getGuestById(
            @PathVariable Long id) {

        return guestService.getGuestById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // CREATE guest
    @PostMapping
    public ResponseEntity<Guest> createGuest(
            @RequestBody Guest guest) {

        Guest savedGuest = guestService.createGuest(guest);

        return ResponseEntity.ok(savedGuest);
    }

    // UPDATE guest
    @PutMapping("/{id}")
    public ResponseEntity<Guest> updateGuest(
            @PathVariable Long id,
            @RequestBody Guest guest) {

        return guestService.updateGuest(id, guest)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE guest
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGuest(
            @PathVariable Long id) {

        boolean deleted = guestService.deleteGuest(id);

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    // SEARCH guests
    @GetMapping("/search")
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
}