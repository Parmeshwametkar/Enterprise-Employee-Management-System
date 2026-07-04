# Enterprise Employee Management System (HRMS Workstation)

An enterprise-grade Employee Management System featuring a high-fidelity visual workstation portal and a complete production-ready **Java 21 / Spring Boot 3 / Hibernate / MySQL 8 / Security (JWT) / Docker** backend architecture.

---

## Technical Stack Architecture

### 1. Workstation Workspace Portal (Frontend Live Preview)
- **Vite + React 19 + TypeScript**
- **Tailwind CSS v4** for clean, modern interfaces
- **Lucide React** for enterprise iconography
- **State Engine**: Client-side reactive persistence utilizing `localStorage` to simulate database transaction records (persists across tab refreshes!)
- **Print Engine**: Fully-styled, printable PDF payslip designs

### 2. Architectural Codebase (Backend & MySQL - Inspectable in Visual Workspace)
- **Java 21 / Spring Boot 3.2+**
- **Spring MVC** for restful controller endpoints
- **Spring Data JPA & Hibernate** ORM mapping
- **Spring Security** utilizing stateless **JSON Web Token (JWT)** filters & BCrypt passwords
- **MySQL 8.0** normalized database with custom constraints, foreign keys, and indices
- **Maven & Docker Support** (complete Dockerfiles & compose files)
- **Global Exception Handlers** & bean validation models

---

## Master Workspace Features

### 💻 Architect Code Explorer
Accessible directly from the left navigation sidebar!
- Inspect the complete 10-file Spring Boot system with visual syntax structure highlight.
- Easily Copy individual files to your clipboard.
- Click **"Download All Source Codes"** to compile and download all files (Java, SQL, Docker, Maven) in a single integrated source bundle document!

### 📊 KPI Workstation Dashboard
- **Headcount Cards**: Interactive stats showing total roster staff, active staff, department subdivisions, and today's clocked-in rate.
- **SVG Trend Plots**: Real-time render of employees per department, fully responsive.
- **Pending Actions**: Review, approve, or reject employee leave applications dynamically.
- **Live Audit timeline**: Pushes security, payroll, and roster logs dynamically upon any workstation transaction!

### 👥 Personnel Registry (CRUD)
- Advanced filter grids (search by Name, Email, or Title; filter by Job Type, Division, or Active state).
- Fully simulated **CSV Import Roster Wizard** (drag-drop/upload files!).
- Fully simulated **CSV Export** (generates real comma-separated roster sheets).
- Detailed personnel dossiers with contact, emergency protocols, and performance salaries.

### ⏱️ Daily Clock Terminal
- Real-time Check-In and Check-Out punching.
- Automated **Late Arrivals** verification (shift clock triggers "Late" tag if punching past 09:00 AM).
- Live daily hours calculator with chronometer records.

### 💳 Payroll Ledger & Slip Generator
- Performance bonuses and deduction adjustments (restricted to Admin/HR roles).
- **Print-Ready Pay Slip Generator**: Compiles beautiful corporate slips containing company seals, base earnings, taxes, and final payouts.

---

## Local Production Startup Guide

To build and launch the complete compiled Spring Boot and MySQL microservices locally on your development system, follow these simple steps:

### Prerequisites
- [Docker & Docker Compose](https://www.docker.com/) installed.
- (Optional) JDK 21 and Maven if running outside containers.

### Step-by-Step Launch
1. **Export the Project**: Use AI Studio's settings menu to export the applet as a `.zip` file, or click **"Download All Source Codes"** in the **Architect Workspace** to save the backend bundle.
2. **Launch with Docker Compose**:
   Open a shell terminal in the project root directory and run:
   ```bash
   docker-compose up --build -d
   ```
3. **Database Migrations**:
   The `docker-compose.yml` automatically provisions:
   - A MySQL 8 container binding to port `3306`.
   - Mounts and executes the structural `/mysql/schema.sql` database node.
   - Automatically seeds the system with a default administrator (`admin@enterprise.com` / `admin123`).
4. **Backend REST API**:
   The Java server compiles inside the Maven build layer and boots up on port `8080`.
   - Access Swagger API documentation at: `http://localhost:8080/swagger-ui/index.html`
   - Access live Actuator health endpoints at: `http://localhost:8080/actuator/health`

---

## Default Station Credentials
Use the following simulated accounts to explore the workstation features:
- **Administrator Role**: `admin@enterprise.com` / `admin123` (Full CRUD, Matrix nodes, Payroll and Leave controls)
- **HR Director Role**: `hr@enterprise.com` / `hr123` (Full CRUD, Matrix nodes, Adjustments controls)
- **Employee Role**: `employee@enterprise.com` / `emp123` (Check-in, personal slip tracking, personal balances)
