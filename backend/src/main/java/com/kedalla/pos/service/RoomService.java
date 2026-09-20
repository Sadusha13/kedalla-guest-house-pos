package com.kedalla.pos.service;

import com.kedalla.pos.entity.Room;
import com.kedalla.pos.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class RoomService {

    private final RoomRepository roomRepository;


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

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

        return roomRepository.save(room);
    }


    // ==========================================
    // UPDATE ROOM
    // ==========================================

    public Optional<Room> updateRoom(
            Long id,
            Room updatedRoom) {

        return roomRepository.findById(id)

                .map(room -> {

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

                    room.setStatus(
                            updatedRoom.getStatus()
                    );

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

    public Optional<Room> markAsAvailable(
            Long roomId) {

        return roomRepository.findById(roomId)

                .map(room -> {

                    // Only CLEANING rooms can become AVAILABLE
                    if (!"CLEANING".equalsIgnoreCase(
                            room.getStatus())) {

                        throw new IllegalArgumentException(
                                "Only CLEANING rooms can be marked as AVAILABLE."
                        );
                    }


                    // Change room status
                    room.setStatus("AVAILABLE");


                    // Save updated room
                    return roomRepository.save(room);
                });
    }
}