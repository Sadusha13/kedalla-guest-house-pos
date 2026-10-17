package com.kedalla.pos.entity;

import jakarta.persistence.*;
import java.time.LocalTime;

@Entity
@Table(name = "system_settings")
public class SystemSettings {

    @Id
    private Long id = 1L;

    @Column(name = "resort_name", nullable = false)
    private String resortName;

    private String address;

    private String telephone;

    private String email;

    @Column(name = "whatsapp")
    private String whatsapp;

    @Column(name = "check_in_time", nullable = false)
    private LocalTime checkInTime;

    @Column(name = "check_out_time", nullable = false)
    private LocalTime checkOutTime;

    @Column(name = "max_guests", nullable = false)
    private Integer maxGuests;

    @Column(name = "booking_prefix", nullable = false)
    private String bookingPrefix;

    @Column(name = "system_name", nullable = false)
    private String systemName;

    @Column(name = "system_active", nullable = false)
    private Boolean systemActive = true;

    public SystemSettings() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getResortName() {
        return resortName;
    }

    public void setResortName(String resortName) {
        this.resortName = resortName;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getTelephone() {
        return telephone;
    }

    public void setTelephone(String telephone) {
        this.telephone = telephone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getWhatsapp() {
        return whatsapp;
    }

    public void setWhatsapp(String whatsapp) {
        this.whatsapp = whatsapp;
    }

    public LocalTime getCheckInTime() {
        return checkInTime;
    }

    public void setCheckInTime(LocalTime checkInTime) {
        this.checkInTime = checkInTime;
    }

    public LocalTime getCheckOutTime() {
        return checkOutTime;
    }

    public void setCheckOutTime(LocalTime checkOutTime) {
        this.checkOutTime = checkOutTime;
    }

    public Integer getMaxGuests() {
        return maxGuests;
    }

    public void setMaxGuests(Integer maxGuests) {
        this.maxGuests = maxGuests;
    }

    public String getBookingPrefix() {
        return bookingPrefix;
    }

    public void setBookingPrefix(String bookingPrefix) {
        this.bookingPrefix = bookingPrefix;
    }

    public String getSystemName() {
        return systemName;
    }

    public void setSystemName(String systemName) {
        this.systemName = systemName;
    }

    public Boolean getSystemActive() {
        return systemActive;
    }

    public void setSystemActive(Boolean systemActive) {
        this.systemActive = systemActive;
    }
}