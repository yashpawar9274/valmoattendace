

# DOT Transport (Valmo) - Attendance & Salary Management System

## 🎯 Project Overview
A comprehensive web-based staff attendance and salary management system for DOT Transport with role-based access, real-time tracking, and automated payroll calculations.

---

## 📱 Phase 1: Foundation & Authentication (MVP Core)

### 1.1 Authentication System
- Secure login/signup with email
- Role-based access control (Admin, Supervisor, Staff)
- Password reset functionality
- Session management

### 1.2 User Roles & Permissions
- **Admin**: Full system access
- **Supervisor**: View attendance, generate reports
- **Staff**: View own attendance & salary only

### 1.3 Basic Dashboard Layout
- Responsive sidebar navigation
- Role-based menu items
- Clean, professional blue theme
- Bilingual support (Hindi + English toggle)

---

## 📱 Phase 2: Staff Management

### 2.1 Staff Directory
- Add new staff with complete profile
  - Name, Employee ID, Contact
  - Role (Driver, Helper, Office Staff)
  - Salary type (Daily/Monthly)
  - Assigned shift
- Edit/Update staff details
- Activate/Deactivate staff accounts
- Staff search and filters

### 2.2 Shift Management
- Create shifts (Morning, Night, Custom)
- Define shift timings
- Assign shifts to staff members
- Late entry threshold rules

---

## 📱 Phase 3: Attendance System

### 3.1 Staff Attendance (Self-Service)
- Simple Check-In / Check-Out buttons
- Auto-record date, time, status
- View personal attendance history
- Monthly calendar view

### 3.2 Admin Attendance Dashboard
- Real-time attendance overview
- Filter by date, staff, role, shift
- Bulk attendance view
- Manual correction with reason logging

### 3.3 Attendance Status Logic
- **Present**: On-time check-in
- **Late**: After shift start + threshold
- **Half Day**: Less than required hours
- **Absent**: No check-in recorded

---

## 📱 Phase 4: Leave Management

### 4.1 Leave Application
- Staff can apply for leave
- Select leave type & dates
- Add reason/notes

### 4.2 Leave Approval
- Admin receives leave requests
- Approve/Reject with comments
- Approved leaves marked separately
- Leave history & balance tracking

---

## 📱 Phase 5: Salary & Payroll

### 5.1 Salary Configuration
- Set base salary per staff
- Define overtime rates
- Set penalty rules (late/absence deductions)

### 5.2 Auto Salary Calculation
- Calculate based on:
  - Present days × daily rate
  - Absent day deductions
  - Half-day adjustments
  - Overtime additions
  - Penalty deductions

### 5.3 Salary Management
- Monthly salary generation
- Salary breakdown view
- Mark as Paid/Pending
- Staff can view own salary slips

---

## 📱 Phase 6: Route Assignment (Transport Specific)

### 6.1 Route Management
- Create and manage routes
- Route details (start, end, distance)

### 6.2 Route Assignment
- Assign drivers/helpers to routes
- Daily route scheduling
- Route-wise attendance linking

---

## 📱 Phase 7: Reports & Analytics

### 7.1 Admin Dashboard Widgets
- Total staff count
- Today's attendance summary
- Late arrivals count
- Pending salary summary
- Monthly attendance chart

### 7.2 Reports Generation
- Monthly attendance report
- Salary report
- Route-wise attendance
- Individual staff reports
- Export to PDF/Excel

---

## 📱 Phase 8: Notifications & Alerts

### 8.1 In-App Notifications
- Absent staff alerts for admin
- Late arrival notifications
- Salary generated alerts for staff
- Leave approval/rejection updates

---

## 🗄️ Database Structure (Supabase)

**Tables to be created:**
- `profiles` - User profile details
- `user_roles` - Role assignments (Admin/Supervisor/Staff)
- `staff` - Employee information
- `shifts` - Shift definitions
- `attendance` - Daily attendance records
- `leaves` - Leave applications
- `routes` - Transport routes
- `route_assignments` - Staff-route mapping
- `salary_config` - Salary rules
- `salary_records` - Monthly salary data
- `notifications` - System notifications

---

## 🎨 Design & UI

- **Theme**: Professional Blue with Transport Green accents
- **Layout**: Sidebar navigation, responsive design
- **Language**: Bilingual (Hindi/English toggle)
- **Charts**: Recharts for attendance graphs
- **Mobile-First**: Works on all devices

---

## 🔒 Security Features

- Row-Level Security (RLS) policies
- Role-based data access
- Attendance edit audit logs
- Secure authentication via Supabase Auth

---

## 🚀 Tech Stack

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Supabase (Auth, Database, Edge Functions)
- **Database**: PostgreSQL
- **Charts**: Recharts (already installed)
- **UI Components**: Radix UI (already installed)
---

## 🐱‍👤 Contact Developer

- **Whatsapp**: +917276692134
- **Calls**: +917385066631
- **Email**: yash92pawar74@gmail.com
