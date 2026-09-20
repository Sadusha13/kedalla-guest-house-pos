package com.kedalla.pos.repository;

import com.kedalla.pos.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository
        extends JpaRepository<Booking, Long> {

    Optional<Booking> findByBookingNo(String bookingNo);

    @Query("""
        SELECT b
        FROM Booking b
        WHERE b.roomId = :roomId
        AND b.status NOT IN ('CANCELLED', 'CHECKED_OUT')
        AND b.checkIn < :checkOut
        AND (b.checkOut IS NULL OR b.checkOut > :checkIn)
        """)
    List<Booking> findOverlappingBookings(
            @Param("roomId") Long roomId,
            @Param("checkIn") LocalDateTime checkIn,
            @Param("checkOut") LocalDateTime checkOut
    );
}