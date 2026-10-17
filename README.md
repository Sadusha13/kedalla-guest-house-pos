# Kedalla Guest House & POS Management System

A comprehensive guest house management and front-desk POS system built for **Kedalla Family Resort / Guest House**.

---

## Features

- **Front Desk Operations**:
  - Live reservations calendar and booking engine with conflict-prevention algorithms.
  - Streamlined check-in desk for arriving guests with room status updates.
  - Fast check-out processing and key retrieval.
- **Housekeeping & Room Inventory**:
  - Real-time room status monitoring (`AVAILABLE`, `RESERVED`, `OCCUPIED`, `CLEANING`, `MAINTENANCE`).
  - Room pricing, categories, and occupancy capacity management.
  - Housekeeping release workflows (Cleaning -> Available).
- **Guest CRM & Directory**:
  - Centralized guest profiles with National Identity Card (NIC), phone, address, and vehicle registration numbers.
  - Multi-field debounce search (by name, telephone, vehicle, or NIC).
  - Guest stay history and loyalty records.
- **Reports & Financial Analytics (Owner Only)**:
  - Real-time operational dashboards (arrivals, departures, occupancy rates).
  - Financial revenue metrics and average length of stay analytics.
  - Excel (.xlsx) export capabilities for bookings, guest registries, and check-ins.
- **Security & User Access Control**:
  - Role-Based Access Control (**OWNER** and **STAFF**).
  - JWT (JSON Web Token) authentication with secure BCrypt password hashing.
  - User management portal with active status toggling and protected super-admin guardrails.

---

## Default Login Credentials

| Role | Username | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Owner (Admin)** | `owner` | `owner123` | Full system access (Financials, Users, Settings, Reports, Rooms) |
| **Staff (Reception)** | `staff` | `Staff@123` | Front desk operations (Rooms view, Guests, Bookings, Check-In, Check-Out) |

> **Note**: Default accounts are automatically provisioned on the first system launch. Passwords and staff users can be managed in the **User Management** section.

---

## Quick Start (One-Click Launch)

On Windows, double-click:
```bat
run-system.bat
```
This script will:
1. Start the Spring Boot backend server on port 8080.
2. Wait for database and backend initialization.
3. Start the Vite React frontend on port 5173.
4. Launch your web browser automatically to `http://localhost:5173`.

---

## Manual Startup

### Prerequisites
- **Java**: JDK 21+ installed
- **Node.js**: v18+ installed
- **PostgreSQL**: Version 14+ installed and running

### 1. Database Setup
Create a PostgreSQL database named `kedalla_pos`:
```sql
CREATE DATABASE kedalla_pos;
```
Configure your connection in `backend/src/main/resources/application.properties` or via environment variables:
- `DB_HOST` (default: `localhost`)
- `DB_PORT` (default: `5433` - change to `5432` if using standard PostgreSQL port)
- `DB_NAME` (default: `kedalla_pos`)
- `DB_USER` (default: `postgres`)
- `DB_PASSWORD` (default: `13133@B`)

### 2. Start Backend
```bash
cd backend
./mvnw spring-boot:run
```
Backend API will be accessible at `http://localhost:8080`.
Health check: `http://localhost:8080/api/health`.

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend web interface will be accessible at `http://localhost:5173`.

### 4. Production Frontend Build
```bash
cd frontend
npm run build
```
The compiled, production-optimized assets will be generated in `frontend/dist`.

---

## Technology Stack

- **Backend**: Java 21, Spring Boot 4.1.1, Spring Data JPA, Hibernate 7, Spring Security 7, JJWT 0.12.6, PostgreSQL Driver.
- **Frontend**: React 19, Vite 8, TailwindCSS 4, React Router 7, Axios, Lucide Icons, SheetJS (XLSX).
- **Database**: PostgreSQL with connection pooling (HikariCP).
