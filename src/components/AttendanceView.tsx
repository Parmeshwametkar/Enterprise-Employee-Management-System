import React, { useState, useMemo } from 'react';
import { Play, Square, CheckCircle, Clock, Search, ShieldAlert, Calendar, FileDown } from 'lucide-react';
import { AttendanceRecord, UserSession, Employee } from '../types';

interface AttendanceViewProps {
  attendance: AttendanceRecord[];
  session: UserSession;
  employees: Employee[];
  onCheckIn: (record: AttendanceRecord) => void;
  onCheckOut: (id: string, checkOutTime: string, workHours: number) => void;
}

export default function AttendanceView({
  attendance,
  session,
  employees,
  onCheckIn,
  onCheckOut,
}: AttendanceViewProps) {
  const isEmployee = session.role === 'EMPLOYEE';
  const currentDateStr = '2026-07-03';

  // Search/Filter states (For HR and Admins to view everyone)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Verify if current user is already checked in today
  const currentUserRecord = useMemo(() => {
    return attendance.find((r) => r.employeeId === session.id && r.date === currentDateStr);
  }, [attendance, session.id]);

  const isCheckedIn = currentUserRecord && currentUserRecord.checkIn && !currentUserRecord.checkOut;
  const isCheckedOut = currentUserRecord && currentUserRecord.checkIn && currentUserRecord.checkOut;

  // Handle personal check-in
  const handleCheckInClick = () => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;

    // Calculate late status (late if after 09:00 AM)
    let status: 'Present' | 'Late' = 'Present';
    if (now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 0)) {
      status = 'Late';
    }

    const newRecord: AttendanceRecord = {
      id: `ATT${3000 + attendance.length + 1}`,
      employeeId: session.id,
      employeeName: `${session.firstName} ${session.lastName}`,
      department: session.department || 'Engineering',
      date: currentDateStr,
      checkIn: timeStr,
      status: status,
      workHours: 0
    };

    onCheckIn(newRecord);
    alert(`Clock-in successful! Timestamp recorded: ${timeStr} (${status})`);
  };

  // Handle personal check-out
  const handleCheckOutClick = () => {
    if (!currentUserRecord) return;

    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const checkOutTimeStr = `${hours}:${minutes}`;

    // Calculate work hours
    const [inH, inM] = currentUserRecord.checkIn.split(':').map(Number);
    const [outH, outM] = checkOutTimeStr.split(':').map(Number);
    const totalMinutes = (outH * 60 + outM) - (inH * 60 + inM);
    const calculatedHours = Number((Math.max(totalMinutes, 0) / 60).toFixed(2)) || 8.0; // Fallback to 8h if time mismatch

    onCheckOut(currentUserRecord.id, checkOutTimeStr, calculatedHours);
    alert(`Clock-out recorded at ${checkOutTimeStr}. Total billable hours calculated: ${calculatedHours} hrs.`);
  };

  // Filtered list for HR/Admin workspace
  const filteredRecords = useMemo(() => {
    return attendance.filter((rec) => {
      // If logged in as an Employee, only display their own historical records
      if (isEmployee && rec.employeeId !== session.id) {
        return false;
      }

      const matchSearch = rec.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          rec.department.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = selectedStatus === 'All' || rec.status === selectedStatus;

      return matchSearch && matchStatus;
    });
  }, [attendance, searchQuery, selectedStatus, isEmployee, session.id]);

  // Aggregate stats
  const stats = useMemo(() => {
    const records = attendance.filter((r) => r.date === currentDateStr);
    const present = records.filter((r) => r.status === 'Present').length;
    const late = records.filter((r) => r.status === 'Late').length;
    const halfDay = records.filter((r) => r.status === 'Half-Day').length;
    const totalStaff = employees.length;
    const absent = Math.max(totalStaff - (present + late + halfDay), 0);

    return { present, late, halfDay, absent };
  }, [attendance, employees]);

  // Export Daily Attendance Log to CSV
  const handleExportAttendance = () => {
    const headers = ['Record ID', 'Employee Name', 'Department', 'Date', 'Check In', 'Check Out', 'Status', 'Work Hours'];
    const rows = filteredRecords.map((r) => [
      r.id, r.employeeName, r.department, r.date, r.checkIn, r.checkOut || 'N/A', r.status, r.workHours || 0
    ]);

    const csvContent = "data:text/csv;charset=utf-8,"
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Attendance_Log_${currentDateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="attendance_view_container" className="space-y-6">
      {/* Upper Grid Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Punch Terminal Box (Current User Section) */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 p-6 shadow-sm flex flex-col justify-between h-full">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 block mb-1">Interactive terminal</span>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">Daily Punch Station</h3>
            
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-800 text-center space-y-3 mb-6">
              <Clock className="h-10 w-10 text-blue-600 dark:text-blue-400 mx-auto animate-pulse" />
              <div>
                <p className="text-lg font-bold text-gray-900 dark:text-white font-mono">09:00 AM</p>
                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wide">SHIFT REQUIREMENT</p>
              </div>
            </div>

            {/* Current Terminal Status Badge */}
            <div className="text-center text-xs text-slate-500 mb-6">
              {isCheckedIn ? (
                <p className="text-amber-600 dark:text-amber-400 font-semibold">
                  🔴 ACTIVE SESSION: Clocked in today at <span className="font-mono">{currentUserRecord?.checkIn}</span>
                </p>
              ) : isCheckedOut ? (
                <p className="text-green-600 dark:text-green-400 font-bold">
                  ✓ SHIFT CLOSED: Logged out at <span className="font-mono">{currentUserRecord?.checkOut}</span> ({currentUserRecord?.workHours} hrs)
                </p>
              ) : (
                <p className="text-gray-400">
                  ⚠️ Workstation open. Terminal waiting for Check-In authorization.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            {!currentUserRecord && (
              <button
                onClick={handleCheckInClick}
                className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition shadow-sm cursor-pointer"
              >
                <Play className="h-4 w-4" /> Punch Check-In
              </button>
            )}

            {isCheckedIn && (
              <button
                onClick={handleCheckOutClick}
                className="w-full flex items-center justify-center gap-2 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold transition shadow-sm cursor-pointer"
              >
                <Square className="h-4 w-4" /> Punch Check-Out
              </button>
            )}

            {isCheckedOut && (
              <div className="p-3 text-center rounded bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 text-xs font-semibold flex items-center justify-center gap-1.5">
                <CheckCircle className="h-4 w-4" /> Shift completed for 2026-07-03.
              </div>
            )}
          </div>
        </div>

        {/* Attendance Statistics (All staffs - Hidden for simple employees) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 block mb-1">Roster Metrics</span>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">Roster Pulse: {currentDateStr}</h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-800 text-center space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase">On-Time (Present)</span>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400 font-mono">{stats.present}</p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-800 text-center space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase">Late Arrivals</span>
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 font-mono">{stats.late}</p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-800 text-center space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase">Half Day Sessions</span>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 font-mono">{stats.halfDay}</p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-800 text-center space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase">Unexcused Absences</span>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400 font-mono">{stats.absent}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed border border-slate-100 dark:border-slate-800">
            <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-700 dark:text-slate-300">Active Directory Policy Notice:</span> Arrivals clocked after 09:00 AM are programmatically recorded as <span className="font-semibold text-amber-600">Late</span> by the Spring Boot Security context filter. Double punches within a 5-minute interval are automatically ignored.
            </div>
          </div>
        </div>
      </div>

      {/* Historical Ledger */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
              {isEmployee ? 'My Personal Attendance Ledger' : 'Global Attendance Ledger'}
            </h3>
            <p className="text-xs text-slate-500">Chronological list of all punch activities</p>
          </div>
          
          <div className="flex gap-2 w-full sm:w-auto shrink-0">
            {!isEmployee && (
              <>
                <input
                  type="text"
                  placeholder="Filter by Name/Dept..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 sm:flex-none px-3 py-1.5 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-xs"
                />
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded text-xs text-gray-700"
                >
                  <option value="All">All Statuses</option>
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Half-Day">Half-Day</option>
                  <option value="Absent">Absent</option>
                </select>
              </>
            )}
            <button
              onClick={handleExportAttendance}
              className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-xs font-semibold rounded text-gray-700 dark:text-gray-300 transition cursor-pointer"
            >
              <FileDown className="h-4 w-4" /> Export CSV
            </button>
          </div>
        </div>

        {/* Attendance Log Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 text-gray-400 font-semibold uppercase tracking-wider">
                <th className="p-3">Record ID</th>
                <th className="p-3">Employee</th>
                <th className="p-3">Department</th>
                <th className="p-3">Date</th>
                <th className="p-3 font-mono">Check-In</th>
                <th className="p-3 font-mono">Check-Out</th>
                <th className="p-3 font-mono text-center">Work Hours</th>
                <th className="p-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-sm">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-gray-400 text-xs">
                    No punch records found for the selection criteria.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-gray-50/40 dark:hover:bg-slate-900/30 transition text-xs">
                    <td className="p-3 font-mono font-bold text-gray-500">{rec.id}</td>
                    <td className="p-3 font-semibold text-gray-900 dark:text-slate-200">{rec.employeeName}</td>
                    <td className="p-3 text-slate-500">{rec.department}</td>
                    <td className="p-3 font-mono text-slate-500">{rec.date}</td>
                    <td className="p-3 font-mono font-semibold text-green-600 dark:text-green-400">{rec.checkIn}</td>
                    <td className="p-3 font-mono text-slate-500">{rec.checkOut || '--:--'}</td>
                    <td className="p-3 font-mono text-center text-slate-600 dark:text-slate-300 font-bold">
                      {rec.workHours ? `${rec.workHours} hrs` : 'In progress'}
                    </td>
                    <td className="p-3 text-right">
                      <span className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full text-[10px] ${
                        rec.status === 'Present'
                          ? 'bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400'
                          : rec.status === 'Late'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                          : 'bg-purple-100 text-purple-700 dark:bg-purple-950/20 dark:text-purple-400'
                      }`}>
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
