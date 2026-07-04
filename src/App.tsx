import { useState, useEffect } from 'react';
import { Employee, Department, AttendanceRecord, LeaveRequest, LeaveBalance, PayrollRecord, ActivityLog, UserSession } from './types';
import { initialEmployees, initialDepartments, initialAttendanceRecords, initialLeaveRequests, initialLeaveBalances, initialPayrollRecords, initialActivityLogs } from './data/mockData';

// Component imports
import LoginView from './components/LoginView';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import EmployeeView from './components/EmployeeView';
import DepartmentView from './components/DepartmentView';
import AttendanceView from './components/AttendanceView';
import LeaveView from './components/LeaveView';
import PayrollView from './components/PayrollView';
import ArchitectView from './components/ArchitectView';
import ProfileView from './components/ProfileView';
import SettingsView from './components/SettingsView';

export default function App() {
  // Session authentication states
  const [session, setSession] = useState<UserSession | null>(() => {
    const cached = localStorage.getItem('hrms_session');
    return cached ? JSON.parse(cached) : null;
  });

  // Database core states
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const cached = localStorage.getItem('hrms_employees');
    return cached ? JSON.parse(cached) : initialEmployees;
  });

  const [departments, setDepartments] = useState<Department[]>(() => {
    const cached = localStorage.getItem('hrms_departments');
    return cached ? JSON.parse(cached) : initialDepartments;
  });

  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    const cached = localStorage.getItem('hrms_attendance');
    return cached ? JSON.parse(cached) : initialAttendanceRecords;
  });

  const [leaves, setLeaves] = useState<LeaveRequest[]>(() => {
    const cached = localStorage.getItem('hrms_leaves');
    return cached ? JSON.parse(cached) : initialLeaveRequests;
  });

  const [balances, setBalances] = useState<LeaveBalance[]>(() => {
    const cached = localStorage.getItem('hrms_balances');
    return cached ? JSON.parse(cached) : initialLeaveBalances;
  });

  const [payroll, setPayroll] = useState<PayrollRecord[]>(() => {
    const cached = localStorage.getItem('hrms_payroll');
    return cached ? JSON.parse(cached) : initialPayrollRecords;
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const cached = localStorage.getItem('hrms_activity_logs');
    return cached ? JSON.parse(cached) : initialActivityLogs;
  });

  // UI state managers
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const cached = localStorage.getItem('hrms_dark_mode');
    return cached === 'true';
  });

  // Sync state mutations back to localStorage
  useEffect(() => {
    localStorage.setItem('hrms_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('hrms_departments', JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem('hrms_attendance', JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem('hrms_leaves', JSON.stringify(leaves));
  }, [leaves]);

  useEffect(() => {
    localStorage.setItem('hrms_balances', JSON.stringify(balances));
  }, [balances]);

  useEffect(() => {
    localStorage.setItem('hrms_payroll', JSON.stringify(payroll));
  }, [payroll]);

  useEffect(() => {
    localStorage.setItem('hrms_activity_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    localStorage.setItem('hrms_dark_mode', String(darkMode));
    const rootClassList = document.documentElement.classList;
    if (darkMode) {
      rootClassList.add('dark');
    } else {
      rootClassList.remove('dark');
    }
  }, [darkMode]);

  const handleLogin = (newSession: UserSession) => {
    setSession(newSession);
    localStorage.setItem('hrms_session', JSON.stringify(newSession));
    
    // Push audit logs
    pushAuditLog(
      newSession.firstName + ' ' + newSession.lastName,
      'Identity Verification (JWT)',
      `Logged into workstation console securely from IP: 127.0.0.1. Issued Bearer JWT key.`,
      'system'
    );
  };

  const handleLogout = () => {
    if (session) {
      pushAuditLog(
        session.firstName + ' ' + session.lastName,
        'Logout',
        `Securely terminated corporate console workspace and deleted local JWT security session.`,
        'system'
      );
    }
    setSession(null);
    localStorage.removeItem('hrms_session');
    setCurrentView('dashboard');
  };

  // Logging engine helper
  const pushAuditLog = (user: string, action: string, details: string, category: ActivityLog['category']) => {
    const newLog: ActivityLog = {
      id: `LOG${5000 + activityLogs.length + 1}`,
      timestamp: new Date().toISOString(),
      user,
      action,
      details,
      category
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  // Core Mutation Handlers (These mimic REST operations mapping Hibernate JPA cascades)
  const handleAddEmployee = (newEmp: Employee) => {
    setEmployees(prev => [...prev, newEmp]);
    
    // Automatically initialize related matrices: leave balances, payroll ledger
    const newBalance: LeaveBalance = { employeeId: newEmp.id, annual: 20, sick: 10, casual: 12, unpaidUsed: 0 };
    setBalances(prev => [...prev, newBalance]);

    const newPay: PayrollRecord = {
      id: `PAY${4000 + payroll.length + 1}`,
      employeeId: newEmp.id,
      employeeName: `${newEmp.firstName} ${newEmp.lastName}`,
      department: newEmp.department,
      designation: newEmp.designation,
      month: 'July 2026',
      baseSalary: Number((newEmp.salary / 12).toFixed(2)),
      bonus: 0,
      deductions: 0,
      netSalary: Number((newEmp.salary / 12).toFixed(2)),
      status: 'Processing'
    };
    setPayroll(prev => [...prev, newPay]);

    pushAuditLog(
      session ? `${session.firstName} ${session.lastName}` : 'SYSTEM',
      'Create Employee Profile',
      `Established personal, payroll, and leave dossiers for Employee ${newEmp.firstName} ${newEmp.lastName} (${newEmp.id}).`,
      'employee'
    );
  };

  const handleUpdateEmployee = (id: string, updatedEmp: Employee) => {
    setEmployees(prev => prev.map(e => e.id === id ? updatedEmp : e));
    
    // Sync names or departments to related payroll tables
    setPayroll(prev => prev.map(p => p.employeeId === id ? {
      ...p,
      employeeName: `${updatedEmp.firstName} ${updatedEmp.lastName}`,
      department: updatedEmp.department,
      designation: updatedEmp.designation
    } : p));

    pushAuditLog(
      session ? `${session.firstName} ${session.lastName}` : 'SYSTEM',
      'Update Employee Record',
      `Modified master parameter metrics for Employee ${updatedEmp.firstName} ${updatedEmp.lastName} (${id}).`,
      'employee'
    );
  };

  const handleDeleteEmployee = (id: string) => {
    const target = employees.find(e => e.id === id);
    if (!target) return;

    setEmployees(prev => prev.filter(e => e.id !== id));
    setBalances(prev => prev.filter(b => b.employeeId !== id));
    setPayroll(prev => prev.filter(p => p.employeeId !== id));
    setAttendance(prev => prev.filter(a => a.employeeId !== id));
    setLeaves(prev => prev.filter(l => l.employeeId !== id));

    pushAuditLog(
      session ? `${session.firstName} ${session.lastName}` : 'SYSTEM',
      'Delete Employee Dossier',
      `Triggered cascade deletion of Employee record ${target.firstName} ${target.lastName} (${id}). Removed all associations from payroll, leaves, and attendance databases.`,
      'employee'
    );
  };

  // Departments
  const handleAddDept = (newDept: Department) => {
    setDepartments(prev => [...prev, newDept]);
    pushAuditLog(
      session ? `${session.firstName} ${session.lastName}` : 'SYSTEM',
      'Establish Department Nodes',
      `Authorized and set up new functional business division: ${newDept.name} (${newDept.id}).`,
      'department'
    );
  };

  const handleUpdateDept = (id: string, updatedDept: Department) => {
    setDepartments(prev => prev.map(d => d.id === id ? updatedDept : d));
    pushAuditLog(
      session ? `${session.firstName} ${session.lastName}` : 'SYSTEM',
      'Modify Department Head/Scope',
      `Altered reporting director or operational mandate for division: ${updatedDept.name} (${id}).`,
      'department'
    );
  };

  const handleDeleteDept = (id: string) => {
    const target = departments.find(d => d.id === id);
    if (!target) return;

    setDepartments(prev => prev.filter(d => d.id !== id));
    pushAuditLog(
      session ? `${session.firstName} ${session.lastName}` : 'SYSTEM',
      'Remove Department Node',
      `Dismantled organizational node division: ${target.name} (${id}).`,
      'department'
    );
  };

  // Attendance Check-in
  const handleCheckIn = (newRecord: AttendanceRecord) => {
    setAttendance(prev => [newRecord, ...prev]);
    pushAuditLog(
      newRecord.employeeName,
      'Punch Check-In',
      `Clocked into terminal shift today at ${newRecord.checkIn} with status ${newRecord.status}.`,
      'attendance'
    );
  };

  const handleCheckOut = (id: string, checkOutTime: string, hours: number) => {
    setAttendance(prev => prev.map(rec => rec.id === id ? {
      ...rec,
      checkOut: checkOutTime,
      workHours: hours
    } : rec));

    const target = attendance.find(r => r.id === id);
    if (target) {
      pushAuditLog(
        target.employeeName,
        'Punch Check-Out',
        `Logged out of shift terminal at ${checkOutTime}. Recorded total duration: ${hours} hrs.`,
        'attendance'
      );
    }
  };

  // Leaves
  const handleApplyLeave = (newLeave: LeaveRequest) => {
    setLeaves(prev => [newLeave, ...prev]);
    pushAuditLog(
      newLeave.employeeName,
      'Submit Leave Request',
      `Applied for ${newLeave.leaveType} leave starting ${newLeave.startDate} to ${newLeave.endDate}. Reason: "${newLeave.reason}".`,
      'leave'
    );
  };

  const handleApproveLeave = (id: string) => {
    setLeaves(prev => prev.map(l => l.id === id ? {
      ...l,
      status: 'Approved',
      approvedBy: session ? `${session.firstName} ${session.lastName}` : 'SYSTEM'
    } : l));

    const target = leaves.find(l => l.id === id);
    if (target) {
      // Calculate leave duration
      const diffTime = Math.abs(new Date(target.endDate).getTime() - new Date(target.startDate).getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

      // Deduct from appropriate leave balance
      setBalances(prev => prev.map(b => {
        if (b.employeeId === target.employeeId) {
          const typeKey = target.leaveType.toLowerCase() as 'annual' | 'sick' | 'casual' | 'unpaidUsed';
          if (typeKey === 'unpaidUsed') {
            return { ...b, unpaidUsed: b.unpaidUsed + diffDays };
          } else {
            return { ...b, [typeKey]: Math.max(b[typeKey] - diffDays, 0) };
          }
        }
        return b;
      }));

      // Set employee status to "On Leave" in master roster
      setEmployees(prev => prev.map(e => e.id === target.employeeId ? { ...e, status: 'On Leave' } : e));

      pushAuditLog(
        session ? `${session.firstName} ${session.lastName}` : 'SYSTEM',
        'Approve Leave Request',
        `Granted authorization for ${target.employeeName}'s ${target.leaveType} leave (${diffDays} days). Deducted from balance.`,
        'leave'
      );
    }
  };

  const handleRejectLeave = (id: string, reason: string) => {
    setLeaves(prev => prev.map(l => l.id === id ? {
      ...l,
      status: 'Rejected',
      rejectionReason: reason
    } : l));

    const target = leaves.find(l => l.id === id);
    if (target) {
      pushAuditLog(
        session ? `${session.firstName} ${session.lastName}` : 'SYSTEM',
        'Reject Leave Request',
        `Denied time-off request for ${target.employeeName} (${target.leaveType}). Reason: "${reason}".`,
        'leave'
      );
    }
  };

  // Payroll
  const handleUpdatePayroll = (id: string, updatedPay: PayrollRecord) => {
    setPayroll(prev => prev.map(p => p.id === id ? updatedPay : p));
    pushAuditLog(
      session ? `${session.firstName} ${session.lastName}` : 'SYSTEM',
      'Configure Compensation Ledger',
      `Updated allowances, deductions, and payout parameters for payroll entry ${id} (${updatedPay.employeeName}). Status changed to ${updatedPay.status}.`,
      'payroll'
    );
  };

  const handleAddPayroll = (record: PayrollRecord) => {
    setPayroll(prev => [record, ...prev]);
  };

  // Render sub-view dynamically
  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <DashboardView
            employees={employees}
            departments={departments}
            attendance={attendance}
            leaves={leaves}
            activityLogs={activityLogs}
            session={session!}
            onNavigate={setCurrentView}
            onApproveLeave={handleApproveLeave}
            onRejectLeave={handleRejectLeave}
          />
        );
      case 'employees':
        return (
          <EmployeeView
            employees={employees}
            departments={departments}
            session={session!}
            onAddEmployee={handleAddEmployee}
            onUpdateEmployee={handleUpdateEmployee}
            onDeleteEmployee={handleDeleteEmployee}
          />
        );
      case 'departments':
        return (
          <DepartmentView
            departments={departments}
            employees={employees}
            session={session!}
            onAddDept={handleAddDept}
            onUpdateDept={handleUpdateDept}
            onDeleteDept={handleDeleteDept}
          />
        );
      case 'attendance':
        return (
          <AttendanceView
            attendance={attendance}
            session={session!}
            employees={employees}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
          />
        );
      case 'leaves':
        return (
          <LeaveView
            leaves={leaves}
            balances={balances}
            session={session!}
            onApplyLeave={handleApplyLeave}
            onApproveLeave={handleApproveLeave}
            onRejectLeave={handleRejectLeave}
          />
        );
      case 'payroll':
        return (
          <PayrollView
            payroll={payroll}
            employees={employees}
            session={session!}
            onUpdatePayroll={handleUpdatePayroll}
            onAddPayroll={handleAddPayroll}
          />
        );
      case 'architect':
        return <ArchitectView />;
      case 'profile':
        return (
          <ProfileView
            session={session!}
            employees={employees}
            onUpdateEmployee={handleUpdateEmployee}
          />
        );
      case 'settings':
        return (
          <SettingsView
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode(!darkMode)}
          />
        );
      default:
        return (
          <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-gray-200 dark:border-slate-700/60">
            <h3 className="text-lg font-bold text-gray-700 dark:text-white">Workspace Node Not Found (404)</h3>
            <p className="text-xs text-gray-400 mt-2">The requested view has not been mapped inside the routing index.</p>
          </div>
        );
    }
  };

  // Auth gate check
  if (!session) {
    return <LoginView onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-900 text-gray-800 dark:text-slate-200 transition-colors duration-300 overflow-hidden font-sans">
      {/* Side navigation control rail */}
      <Sidebar
        currentView={currentView}
        onNavigate={setCurrentView}
        session={session}
        onLogout={handleLogout}
      />

      {/* Main content hub */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="h-16 border-b border-gray-100 dark:border-slate-800/80 bg-white dark:bg-slate-950 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-[10px] font-mono tracking-widest text-slate-400 font-bold uppercase uppercase">
              WORKSTATION ACTIVE
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-400 font-mono px-2 py-0.5 rounded">
              ROLE: {session.role}
            </span>
            <span className="text-slate-400">|</span>
            <span className="text-gray-500 dark:text-slate-400">
              Welcome, <strong className="text-slate-800 dark:text-white">{session.firstName}</strong>
            </span>
          </div>
        </header>

        <div className="p-6 md:p-8 flex-1">
          {renderCurrentView()}
        </div>
      </main>
    </div>
  );
}
