package com.kedalla.pos.repository;

import com.kedalla.pos.entity.Guest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GuestRepository extends JpaRepository<Guest, Long> {

    Optional<Guest> findByNic(String nic);

    boolean existsByNic(String nic);

    List<Guest> findByNameContainingIgnoreCase(String name);

    List<Guest> findByTelephoneContaining(String telephone);

    List<Guest> findByVehicleNoContainingIgnoreCase(String vehicleNo);

}