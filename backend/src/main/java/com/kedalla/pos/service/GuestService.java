package com.kedalla.pos.service;

import com.kedalla.pos.entity.BookingGuest;
import com.kedalla.pos.entity.Guest;
import com.kedalla.pos.repository.BookingGuestRepository;
import com.kedalla.pos.repository.BookingRepository;
import com.kedalla.pos.repository.GuestRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class GuestService {

    private final GuestRepository guestRepository;
    private final BookingGuestRepository bookingGuestRepository;
    private final BookingRepository bookingRepository;

    public GuestService(
            GuestRepository guestRepository,
            BookingGuestRepository bookingGuestRepository,
            BookingRepository bookingRepository) {
        this.guestRepository = guestRepository;
        this.bookingGuestRepository = bookingGuestRepository;
        this.bookingRepository = bookingRepository;
    }

    public List<Guest> getAllGuests() {
        return guestRepository.findAll();
    }

    public Optional<Guest> getGuestById(Long id) {
        return guestRepository.findById(id);
    }

    public Guest createGuest(Guest guest) {
        if (guest.getName() == null || guest.getName().isBlank()) {
            throw new IllegalArgumentException("Guest name is required.");
        }

        guest.setName(guest.getName().trim());

        String cleanNic = cleanOptional(guest.getNic());
        if (cleanNic != null && guestRepository.existsByNic(cleanNic)) {
            throw new IllegalArgumentException("A guest with this NIC already exists.");
        }
        guest.setNic(cleanNic);
        guest.setTelephone(cleanOptional(guest.getTelephone()));
        guest.setVehicleNo(cleanOptional(guest.getVehicleNo()));
        guest.setCompanyName(cleanOptional(guest.getCompanyName()));
        guest.setAddress(cleanOptional(guest.getAddress()));

        return guestRepository.save(guest);
    }

    public Optional<Guest> updateGuest(Long id, Guest updatedGuest) {
        return guestRepository.findById(id).map(guest -> {
            if (updatedGuest.getName() == null || updatedGuest.getName().isBlank()) {
                throw new IllegalArgumentException("Guest name is required.");
            }

            String newNic = cleanOptional(updatedGuest.getNic());
            if (newNic != null) {
                if (!newNic.equalsIgnoreCase(guest.getNic() == null ? "" : guest.getNic())
                        && guestRepository.existsByNic(newNic)) {
                    throw new IllegalArgumentException("Another guest already uses this NIC.");
                }
            }
            guest.setNic(newNic);
            guest.setName(updatedGuest.getName().trim());
            guest.setAddress(cleanOptional(updatedGuest.getAddress()));
            guest.setTelephone(cleanOptional(updatedGuest.getTelephone()));
            guest.setCompanyName(cleanOptional(updatedGuest.getCompanyName()));
            guest.setVehicleNo(cleanOptional(updatedGuest.getVehicleNo()));
            guest.setGuestDate(updatedGuest.getGuestDate());

            return guestRepository.save(guest);
        });
    }

    public boolean deleteGuest(Long id) {
        if (!guestRepository.existsById(id)) {
            return false;
        }

        List<BookingGuest> guestLinks = bookingGuestRepository.findByGuestId(id);
        boolean hasActiveBooking = guestLinks.stream()
                .map(BookingGuest::getBookingId)
                .map(bookingRepository::findById)
                .filter(Optional::isPresent)
                .map(Optional::get)
                .anyMatch(b -> !"CHECKED_OUT".equalsIgnoreCase(b.getStatus())
                        && !"CANCELLED".equalsIgnoreCase(b.getStatus()));

        if (hasActiveBooking) {
            throw new IllegalArgumentException(
                    "Cannot delete guest with active or upcoming reservations."
            );
        }

        if (!guestLinks.isEmpty()) {
            bookingGuestRepository.deleteAll(guestLinks);
        }

        guestRepository.deleteById(id);
        return true;
    }

    public List<Guest> searchByName(String name) {
        if (name == null || name.isBlank()) {
            return List.of();
        }
        return guestRepository.findByNameContainingIgnoreCase(name.trim());
    }

    public List<Guest> searchByTelephone(String telephone) {
        if (telephone == null || telephone.isBlank()) {
            return List.of();
        }
        return guestRepository.findByTelephoneContaining(telephone.trim());
    }

    public List<Guest> searchByVehicle(String vehicleNo) {
        if (vehicleNo == null || vehicleNo.isBlank()) {
            return List.of();
        }
        return guestRepository.findByVehicleNoContainingIgnoreCase(vehicleNo.trim());
    }

    public Optional<Guest> searchByNic(String nic) {
        if (nic == null || nic.isBlank()) {
            return Optional.empty();
        }
        return guestRepository.findByNic(nic.trim());
    }

    private String cleanOptional(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
