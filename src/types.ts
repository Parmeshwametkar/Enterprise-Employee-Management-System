export type Role = 'ADMIN' | 'HR' | 'EMPLOYEE';

export interface UserSession {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  avatarUrl?: string;
  department?: string;
  designation?: string;
}

export interface Employee {
  id: string; // Auto-generated e.g. EMP1001
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: string;
  address: string;
  city: string;
  state: string;
  country: string;
  department: string;
  designation: string;
  salary: number;
  joiningDate: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Contract' | 'Intern';
  status: 'Active' | 'Inactive' | 'On Leave';
  emergencyContactName: string;
  emergencyContactPhone: string;
  photoUrl?: string;
}

export interface Department {
  id: string; // e.g. DEPT01
  name: string;
  head: string; // Employee Name
  employeeCount: number;
  description: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  status: 'Present' | 'Absent' | 'Late' | 'Half-Day';
  workHours?: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: 'Annual' | 'Sick' | 'Maternity' | 'Paternity' | 'Casual' | 'Unpaid';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedDate: string;
  approvedBy?: string;
  rejectionReason?: string;
}

export interface LeaveBalance {
  employeeId: string;
  annual: number;
  sick: number;
  casual: number;
  unpaidUsed: number;
}

export interface PayrollRecord {
  id: string; // PYR1001
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  month: string; // e.g. "June 2026"
  baseSalary: number;
  bonus: number;
  deductions: number;
  netSalary: number;
  status: 'Paid' | 'Processing' | 'On Hold';
  paymentDate?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
  category: 'employee' | 'leave' | 'attendance' | 'payroll' | 'department' | 'system';
}

export interface SourceFile {
  name: string;
  path: string;
  language: 'java' | 'xml' | 'sql' | 'dockerfile' | 'yaml' | 'json';
  content: string;
}
