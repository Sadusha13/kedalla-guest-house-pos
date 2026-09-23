package com.kedalla.pos.service;

import com.kedalla.pos.entity.Room;
import com.kedalla.pos.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class RoomService {

    private final RoomRepository roomRepository;

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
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

                    room.setPrice(
                            updatedRoom.getPrice()
                    );

                    /*
                     * Keep the existing room status.
                     *
                     * Status should normally be changed
                     * through operational workflows.
                     */
                    return roomRepository.save(room);
                });
    }

    // ==========================================
    // DELETE ROOM
    // ==========================================

    public boolean deleteRoom(Long id) {

        if (!roomRepository.existsById(id)) {
            return false;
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