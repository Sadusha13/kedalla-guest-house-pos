package com.kedalla.pos.service;

import com.kedalla.pos.entity.Room;
import com.kedalla.pos.repository.BookingRepository;
import com.kedalla.pos.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;

    public RoomService(RoomRepository roomRepository, BookingRepository bookingRepository) {
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
    }

    // ==========================================
    // GET ALL ROOMS
    // ==========================================

    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    // ==========================================
    // GET ROOM BY ID
    // ==========================================

    public Optional<Room> getRoomById(Long id) {
        return roomRepository.findById(id);
    }

    // ==========================================
    // CREATE ROOM
    // ==========================================

    public Room createRoom(Room room) {

        if (roomRepository.existsByRoomNumber(room.getRoomNumber())) {
            throw new IllegalArgumentException(
                    "Room number already exists."
            );
        }

        if (room.getStatus() == null || room.getStatus().isBlank()) {
            room.setStatus("AVAILABLE");
        }

        if (room.getPrice() == null) {
            room.setPrice(0.0);
        }

        return roomRepository.save(room);
    }

    // ==========================================
    // UPDATE ROOM
    // ==========================================

    public Optional<Room> updateRoom(Long id, Room updatedRoom) {

        return roomRepository.findById(id)
                .map(room -> {

                    // Check duplicate room number
                    if (!room.getRoomNumber()
                            .equals(updatedRoom.getRoomNumber())
                            && roomRepository.existsByRoomNumber(
                            updatedRoom.getRoomNumber())) {

                        throw new IllegalArgumentException(
                                "Room number already exists."
                        );
                    }

                    room.setRoomNumber(
                            updatedRoom.getRoomNumber()
                    );

                    room.setType(
                            updatedRoom.getType()
                    );

                    room.setCapacity(
                            updatedRoom.getCapacity()
                    );

                    if (updatedRoom.getPrice() != null) {
                        room.setPrice(updatedRoom.getPrice());
                    }

                    if (updatedRoom.getStatus() != null
                            && !updatedRoom.getStatus().isBlank()) {
                        room.setStatus(updatedRoom.getStatus());
                    }

                    return roomRepository.save(room);
                });
    }

    // ==========================================
    // DELETE ROOM
    // ==========================================

    public boolean deleteRoom(Long id) {
        Optional<Room> roomOpt = roomRepository.findById(id);
        if (roomOpt.isEmpty()) {
            return false;
        }

        Room room = roomOpt.get();
        if ("OCCUPIED".equalsIgnoreCase(room.getStatus()) || "RESERVED".equalsIgnoreCase(room.getStatus())) {
            throw new IllegalArgumentException(
                    "Cannot delete Room " + room.getRoomNumber() + " because its current status is " + room.getStatus() + "."
            );
        }

        boolean hasActiveBookings = bookingRepository.findAll().stream()
                .anyMatch(b -> b.getRoomId() != null && b.getRoomId().equals(id)
                        && !"CHECKED_OUT".equalsIgnoreCase(b.getStatus())
                        && !"CANCELLED".equalsIgnoreCase(b.getStatus()));

        if (hasActiveBookings) {
            throw new IllegalArgumentException(
                    "Cannot delete Room " + room.getRoomNumber() + " because it has upcoming or active reservations."
            );
        }

        roomRepository.deleteById(id);
        return true;
    }

    // ==========================================
    // MARK ROOM AS AVAILABLE
    // ==========================================

    public Optional<Room> markAsAvailable(Long roomId) {

        return roomRepository.findById(roomId)
                .map(room -> {

                    // Only CLEANING rooms can become AVAILABLE
                    if (!"CLEANING".equalsIgnoreCase(
                            room.getStatus())) {

                        throw new IllegalArgumentException(
                                "Only CLEANING rooms can be marked as AVAILABLE."
                        );
                    }

                    room.setStatus("AVAILABLE");

                    return roomRepository.save(room);
                });
    }
}