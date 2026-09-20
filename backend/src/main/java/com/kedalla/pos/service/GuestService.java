package com.kedalla.pos.service;

import com.kedalla.pos.entity.Guest;
import com.kedalla.pos.repository.GuestRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class GuestService {

    private final GuestRepository guestRepository;

    public GuestService(GuestRepository guestRepository) {
        this.guestRepository = guestRepository;
    }

    // Get all guests
    public List<Guest> getAllGuests() {
        return guestRepository.findAll();
    }

    // Get guest by ID
    public Optional<Guest> getGuestById(Long id) {
        return guestRepository.findById(id);
    }

    // Create guest
    public Guest createGuest(Guest guest) {
        return guestRepository.save(guest);
    }

    // Update guest
    public Optional<Guest> updateGuest(Long id, Guest updatedGuest) {

        return guestRepository.findById(id).map(guest -> {

            guest.setName(updatedGuest.getName());
            guest.setNic(updatedGuest.getNic());
            guest.setAddress(updatedGuest.getAddress());
            guest.setTelephone(updatedGuest.getTelephone());
            guest.setCompanyName(updatedGuest.getCompanyName());
            guest.setVehicleNo(updatedGuest.getVehicleNo());

            return guestRepository.save(guest);
        });
    }

    // Delete guest
    public boolean deleteGuest(Long id) {

        if (!guestRepository.existsById(id)) {
            return false;
        }

        guestRepository.deleteById(id);

        return true;
    }

    // Search by name
    public List<Guest> searchByName(String name) {
        return guestRepository.findByNameContainingIgnoreCase(name);
    }

    // Search by telephone
    public List<Guest> searchByTelephone(String telephone) {
        return guestRepository.findByTelephoneContaining(telephone);
    }

    // Search by vehicle
    public List<Guest> searchByVehicle(String vehicleNo) {
        return guestRepository.findByVehicleNoContainingIgnoreCase(vehicleNo);
    }

    // Search by NIC
    public Optional<Guest> searchByNic(String nic) {
        return guestRepository.findByNic(nic);
    }
}