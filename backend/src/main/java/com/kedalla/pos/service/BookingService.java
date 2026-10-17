package com.kedalla.pos.service;

import com.kedalla.pos.entity.Booking;
import com.kedalla.pos.entity.Room;
import com.kedalla.pos.repository.BookingRepository;
import com.kedalla.pos.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;


    
    // CONSTRUCTOR
    

    public BookingService(
            BookingRepository bookingRepository,
            RoomRepository roomRepository) {

        this.bookingRepository = bookingRepository;
        this.roomRepository = roomRepository;
    }


     
    // GET ALL BOOKINGS
   

    public List<Booking> getAllBookings() {

        return bookingRepository.findAll();
    }


    
    // GET BOOKING BY ID
    

    public Optional<Booking> getBookingById(Long id) {

        return bookingRepository.findById(id);
    }



    // CREATE BOOKING
    

    public Booking createBooking(Booking booking) {

        // Check duplicate booking number
        Optional<Booking> existingBooking =
                bookingRepository.findByBookingNo(
                        booking.getBookingNo()
                );

        if (existingBooking.isPresent()) {

            throw new IllegalArgumentException(
                    "Booking number already exists: "
                            + booking.getBookingNo()
            );
        }


        // Check room availability
        List<Booking> overlappingBookings =
                bookingRepository.findOverlappingBookings(
                        booking.getRoomId(),
                        booking.getCheckIn(),
                        booking.getCheckOut()
                );

        if (!overlappingBookings.isEmpty()) {

            throw new IllegalArgumentException(
                    "Room "
                            + booking.getRoomId()
                            + " is already booked for the selected time."
            );
        }

        Room room = roomRepository.findById(booking.getRoomId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Room not found."
                ));

        if (!"AVAILABLE".equalsIgnoreCase(room.getStatus())) {
            throw new IllegalArgumentException(
                    "Only AVAILABLE rooms can be reserved."
            );
        }

        if (booking.getStatus() == null || booking.getStatus().isBlank()) {
            booking.setStatus("RESERVED");
        }

        Booking savedBooking = bookingRepository.save(booking);
        room.setStatus("RESERVED");
        roomRepository.save(room);

        return savedBooking;
    }


    // UPDATE BOOKING
   

    public Optional<Booking> updateBooking(
            Long id,
            Booking updatedBooking) {

        return bookingRepository.findById(id)

                .map(booking -> {

                                        Long previousRoomId = booking.getRoomId();

                    // Check duplicate booking number
                    Optional<Booking> duplicateBooking =
                            bookingRepository.findByBookingNo(
                                    updatedBooking.getBookingNo()
                            );

                    if (duplicateBooking.isPresent()
                            && !duplicateBooking.get()
                            .getId()
                            .equals(id)) {

                        throw new IllegalArgumentException(
                                "Booking number already exists: "
                                        + updatedBooking.getBookingNo()
                        );
                    }


                    // Check room availability
                    List<Booking> overlappingBookings =
                            bookingRepository.findOverlappingBookings(
                                    updatedBooking.getRoomId(),
                                    updatedBooking.getCheckIn(),
                                    updatedBooking.getCheckOut()
                            );


                    // Ignore the current booking
                    boolean conflictExists =
                            overlappingBookings.stream()
                                    .anyMatch(
                                            existing ->
                                                    !existing.getId()
                                                            .equals(id)
                                    );


                    if (conflictExists) {

                        throw new IllegalArgumentException(
                                "Room "
                                        + updatedBooking.getRoomId()
                                        + " is already booked for the selected time."
                        );
                    }


                    // Update booking details
                    booking.setBookingNo(
                            updatedBooking.getBookingNo()
                    );

                    booking.setRoomId(
                            updatedBooking.getRoomId()
                    );

                    booking.setCheckIn(
                            updatedBooking.getCheckIn()
                    );

                    booking.setCheckOut(
                            updatedBooking.getCheckOut()
                    );

                    booking.setNumberOfGuests(
                            updatedBooking.getNumberOfGuests()
                    );

                    booking.setStatus(
                            updatedBooking.getStatus()
                    );


                                        Booking savedBooking = bookingRepository.save(booking);

                                        if (!previousRoomId.equals(updatedBooking.getRoomId())) {
                                                roomRepository.findById(previousRoomId)
                                                                .filter(room -> "RESERVED".equalsIgnoreCase(room.getStatus()))
                                                                .ifPresent(room -> {
                                                                        room.setStatus("AVAILABLE");
                                                                        roomRepository.save(room);
                                                                });
                                        }

                                        updateRoomStatusForBooking(updatedBooking);
                                        return savedBooking;
                });
    }



    // DELETE BOOKING
    

    public boolean deleteBooking(Long id) {

                Optional<Booking> booking = bookingRepository.findById(id);

                if (booking.isEmpty()) {

            return false;
        }

                if ("RESERVED".equalsIgnoreCase(booking.get().getStatus())) {
                        roomRepository.findById(booking.get().getRoomId())
                                        .filter(room -> "RESERVED".equalsIgnoreCase(room.getStatus()))
                                        .ifPresent(room -> {
                                                room.setStatus("AVAILABLE");
                                                roomRepository.save(room);
                                        });
                }

        bookingRepository.deleteById(id);

        return true;
    }

        private void updateRoomStatusForBooking(Booking booking) {
                roomRepository.findById(booking.getRoomId())
                                .ifPresent(room -> {
                                        if ("RESERVED".equalsIgnoreCase(booking.getStatus())) {
                                                room.setStatus("RESERVED");
                                                roomRepository.save(room);
                                        }
                                });
        }


   
    // FIND BOOKING BY BOOKING NUMBER
    

    public Optional<Booking> findByBookingNo(
            String bookingNo) {

        return bookingRepository.findByBookingNo(
                bookingNo
        );
    }



    // CHECK-IN BOOKING
    

    public Booking checkIn(Long bookingId) {

        // 1. Find booking
        Booking booking =
                bookingRepository.findById(bookingId)

                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Booking not found."
                                )
                        );


        // 2. Check booking status
        // Only RESERVED or CONFIRMED bookings
        // can be checked in

        if (!"RESERVED".equalsIgnoreCase(
                booking.getStatus())

                &&

                !"CONFIRMED".equalsIgnoreCase(
                        booking.getStatus())) {

            throw new IllegalArgumentException(
                    "Only RESERVED or CONFIRMED bookings "
                            + "can be checked in."
            );
        }


        // 3. Find room
        Room room =
                roomRepository.findById(
                        booking.getRoomId()
                )

                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Room not found."
                        )
                );


        // 4. Check whether room is already occupied

        if ("OCCUPIED".equalsIgnoreCase(
                room.getStatus())) {

            throw new IllegalArgumentException(
                    "Room "
                            + room.getRoomNumber()
                            + " is already occupied."
            );
        }


        // 5. Change booking status

        booking.setStatus("CHECKED_IN");


        // 6. Change room status

        room.setStatus("OCCUPIED");


        // 7. Save room

        roomRepository.save(room);


        // 8. Save booking

        return bookingRepository.save(booking);
    }


    
    // CHECK-OUT BOOKING


    public Booking checkOut(Long bookingId) {

        // 1. Find booking
        Booking booking =
                bookingRepository.findById(bookingId)

                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Booking not found."
                                )
                        );


        // 2. Only CHECKED_IN bookings
        // can be checked out

        if (!"CHECKED_IN".equalsIgnoreCase(
                booking.getStatus())) {

            throw new IllegalArgumentException(
                    "Only CHECKED_IN bookings "
                            + "can be checked out."
            );
        }


        // 3. Find room
        Room room =
                roomRepository.findById(
                        booking.getRoomId()
                )

                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Room not found."
                        )
                );


        // 4. Change booking status

        booking.setStatus("CHECKED_OUT");


        // 5. Change room status
        // Room needs cleaning after checkout

        room.setStatus("CLEANING");


        // 6. Save room

        roomRepository.save(room);


        // 7. Save booking

        return bookingRepository.save(booking);
    }
}