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

    // ==========================================
    // GET ALL GUESTS
    // ==========================================

    public List<Guest> getAllGuests() {
        return guestRepository.findAll();
    }

    // ==========================================
    // GET GUEST BY ID
    // ==========================================

    public Optional<Guest> getGuestById(Long id) {
        return guestRepository.findById(id);
    }

    // ==========================================
    // CREATE GUEST
    // ==========================================

    public Guest createGuest(Guest guest) {

        // Name is required
        if (guest.getName() == null ||
                guest.getName().isBlank()) {

            throw new IllegalArgumentException(
                    "Guest name is required."
            );
        }

        // Check duplicate NIC only when NIC is provided
        if (guest.getNic() != null &&
                !guest.getNic().isBlank()) {

            String nic = guest.getNic().trim();

            if (guestRepository.existsByNic(nic)) {
                throw new IllegalArgumentException(
                        "A guest with this NIC already exists."
                );
            }

            guest.setNic(nic);
        }

        // Clean telephone number
        if (guest.getTelephone() != null) {
            guest.setTelephone(
                    guest.getTelephone().trim()
            );
        }

        // Clean vehicle number
        if (guest.getVehicleNo() != null) {
            guest.setVehicleNo(
                    guest.getVehicleNo().trim()
            );
        }

        return guestRepository.save(guest);
    }

    // ==========================================
    // UPDATE GUEST
    // ==========================================

    public Optional<Guest> updateGuest(
            Long id,
            Guest updatedGuest) {

        return guestRepository.findById(id)
                .map(guest -> {

                    // Name validation
                    if (updatedGuest.getName() == null ||
                            updatedGuest.getName().isBlank()) {

                        throw new IllegalArgumentException(
                                "Guest name is required."
                        );
                    }

                    // Check NIC
                    if (updatedGuest.getNic() != null &&
                            !updatedGuest.getNic().isBlank()) {

                        String newNic =
                                updatedGuest.getNic().trim();

                        // If NIC changed, make sure another
                        // guest does not already have it
                        if (!newNic.equalsIgnoreCase(
                                guest.getNic() == null
                                        ? ""
                                        : guest.getNic()
                                )
                                && guestRepository.existsByNic(newNic)) {

                            throw new IllegalArgumentException(
                                    "Another guest already uses this NIC."
                            );
                        }

                        guest.setNic(newNic);

                    } else {
                        guest.setNic(null);
                    }

                    guest.setName(
                            updatedGuest.getName().trim()
                    );

                    guest.setAddress(
                            updatedGuest.getAddress()
                    );

                    guest.setTelephone(
                            updatedGuest.getTelephone()
                    );

                    guest.setCompanyName(
                            updatedGuest.getCompanyName()
                    );

                    guest.setVehicleNo(
                            updatedGuest.getVehicleNo()
                    );

                    return guestRepository.save(guest);
                });
    }

    // ==========================================
    // DELETE GUEST
    // ==========================================

    public boolean deleteGuest(Long id) {

        if (!guestRepository.existsById(id)) {
            return false;
        }

        guestRepository.deleteById(id);

        return true;
    }

    // ==========================================
    // SEARCH BY NAME
    // ==========================================

    public List<Guest> searchByName(String name) {

        return guestRepository
                .findByNameContainingIgnoreCase(
                        name.trim()
                );
    }

    // ==========================================
    // SEARCH BY TELEPHONE
    // ==========================================

    public List<Guest> searchByTelephone(
            String telephone) {

        return guestRepository
                .findByTelephoneContaining(
                        telephone.trim()
                );
    }

    // ==========================================
    // SEARCH BY VEHICLE
    // ==========================================

    public List<Guest> searchByVehicle(
            String vehicleNo) {

        return guestRepository
                .findByVehicleNoContainingIgnoreCase(
                        vehicleNo.trim()
                );
    }

    // ==========================================
    // SEARCH BY NIC
    // ==========================================

    public Optional<Guest> searchByNic(String nic) {

        return guestRepository.findByNic(
                nic.trim()
        );
    }
}