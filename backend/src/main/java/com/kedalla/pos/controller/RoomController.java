package com.kedalla.pos.controller;

import com.kedalla.pos.entity.Room;
import com.kedalla.pos.service.RoomService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = "http://localhost:5173")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }


    // ==========================================
    // GET ALL ROOMS
    // ==========================================

    @GetMapping
    public List<Room> getAllRooms() {

        return roomService.getAllRooms();
    }


    // ==========================================
    // GET ROOM BY ID
    // ==========================================

    @GetMapping("/{id}")
    public ResponseEntity<Room> getRoomById(
            @PathVariable Long id) {

        return roomService.getRoomById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }


    // ==========================================
    // CREATE ROOM
    // ==========================================

    @PostMapping
    public ResponseEntity<Room> createRoom(
            @RequestBody Room room) {

        Room savedRoom =
                roomService.createRoom(room);

        return ResponseEntity.ok(savedRoom);
    }


    // ==========================================
    // UPDATE ROOM
    // ==========================================

    @PutMapping("/{id}")
    public ResponseEntity<Room> updateRoom(
            @PathVariable Long id,
            @RequestBody Room room) {

        return roomService.updateRoom(id, room)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }


    // ==========================================
    // MARK ROOM AS AVAILABLE
    // ==========================================

    @PutMapping("/{id}/available")
    public ResponseEntity<?> markAsAvailable(
            @PathVariable Long id) {

        try {

            return roomService.markAsAvailable(id)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(409)
                    .body(e.getMessage());
        }
    }


    // ==========================================
    // DELETE ROOM
    // ==========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRoom(
            @PathVariable Long id) {

        boolean deleted =
                roomService.deleteRoom(id);

        if (!deleted) {

            return ResponseEntity
                    .notFound()
                    .build();
        }

        return ResponseEntity
                .noContent()
                .build();
    }
}