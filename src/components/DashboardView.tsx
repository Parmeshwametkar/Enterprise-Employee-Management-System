import { Users, UserCheck, Building, Clock, ArrowUpRight, CheckCircle, Calendar, MessageSquare, AlertCircle } from 'lucide-react';
import { Employee, Department, AttendanceRecord, LeaveRequest, ActivityLog, UserSession } from '../types';

interface DashboardViewProps {
  employees: Employee[];
  departments: Department[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  activityLogs: ActivityLog[];
  session: UserSession;
  onNavigate: (view: string) => void;
  onApproveLeave: (id: string) => void;
  onRejectLeave: (id: string, reason: string) => void;
}

export default function DashboardView({
  employees,
  departments,
  attendance,
  leaves,
  activityLogs,
  session,
  onNavigate,
  onApproveLeave,
  onRejectLeave,
}: DashboardViewProps) {
  // Compute metrics
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter((e) => e.status === 'Active').length;
  const totalDepartments = departments.length;

  // Today's date check for attendance (simulation targets 2026-07-03)
  const todayStr = '2026-07-03';
  const todayAttendance = attendance.filter((a) => a.date === todayStr);
  const presentCount = todayAttendance.filter((a) => a.status === 'Present' || a.status === 'Late' || a.status === 'Half-Day').length;
  const attendanceRate = totalEmployees > 0 ? Math.round((presentCount / totalEmployees) * 100) : 0;

  // New employees this year (e.g. 2026)
  const newEmployeesThisYear = employees.filter((e) => e.joiningDate.startsWith('2026') || e.joiningDate.startsWith('2024')).length;

  // Pending Leave Requests
  const pendingLeaves = leaves.filter((l) => l.status === 'Pending');

  // Chart data calculation
  // 1. Employees per department
  const deptCounts: { [key: string]: number } = {};
  departments.forEach((d) => { deptCounts[d.name] = 0; });
  employees.forEach((e) => {
    if (deptCounts[e.department] !== undefined) {
      deptCounts[e.department]++;
    } else {
      deptCounts[e.department] = 1;
    }
  });

  const deptChartData = Object.entries(deptCounts).map(([name, count]) => ({ name, count }));
  const maxDeptCount = Math.max(...deptChartData.map((d) => d.count), 1);

  // Recent 5 activity logs
  const displayLogs = activityLogs.slice(0, 5);

  return (
    <div id="dashboard_view" className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 rounded-2xl p-6 md:p-8 text-white shadow-lg shadow-blue-900/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-sans font-bold tracking-tight">
            Workstation Dashboard
          </h2>
          <p className="text-blue-100 mt-1 text-sm md:text-base">
            System running optimally. Connected to <span className="font-mono font-semibold bg-blue-900/40 px-2 py-0.5 rounded text-xs text-amber-300">MySQL 8.0 Master</span>
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl text-xs md:text-sm font-mono border border-white/10">
          <Clock className="h-4 w-4 text-blue-300" />
          <span>STATION DATE: 2026-07-03</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div id="dashboard_kpis" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Employees */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/60 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-400 uppercase tracking-wider">Total Headcount</span>
            <p className="text-3xl font-bold text-gray-900 dark:text-white font-mono">{totalEmployees}</p>
            <div className="flex items-center gap-1 text-[11px] text-green-600 dark:text-green-400 font-medium">
              <ArrowUpRight className="h-3 w-3" />
              <span>+{newEmployeesThisYear} new recruits</span>
            </div>
          </div>
          <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Users className="h-6 w-6" />
          </div>
        </div>

        {/* Active Employees */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/60 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-400 uppercase tracking-wider">Active Staff</span>
            <p className="text-3xl font-bold text-gray-900 dark:text-white font-mono">{activeEmployees}</p>
            <div className="flex items-center gap-1 text-[11px] text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span>
              <span>On-duty terminals</span>
            </div>
          </div>
          <div className="h-12 w-12 rounded-xl bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 flex items-center justify-center">
            <UserCheck className="h-6 w-6" />
          </div>
        </div>

        {/* Departments */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/60 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-400 uppercase tracking-wider">Active Departments</span>
            <p className="text-3xl font-bold text-gray-900 dark:text-white font-mono">{totalDepartments}</p>
            <div className="flex items-center gap-1 text-[11px] text-slate-500">
              <span>Full organizational matrix</span>
            </div>
          </div>
          <div className="h-12 w-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Building className="h-6 w-6" />
          </div>
        </div>

        {/* Today's Attendance */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/60 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 dark:text-gray-400 uppercase tracking-wider">Daily Attendance</span>
            <p className="text-3xl font-bold text-gray-900 dark:text-white font-mono">{attendanceRate}%</p>
            <div className="flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 font-medium">
              <span>{presentCount} clocked-in today</span>
            </div>
          </div>
          <div className="h-12 w-12 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Content Splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Charts & Pending actions (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart Card */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/60">
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-5 flex items-center justify-between">
              <span>Departmental Headcount Breakdown</span>
              <span className="text-xs font-mono font-normal text-slate-400 uppercase tracking-widest">Database Sync</span>
            </h3>

            {/* Pure SVG Bar Chart (Interactive, responsive, beautiful) */}
            <div className="space-y-4">
              {deptChartData.map((dept) => {
                const pct = (dept.count / maxDeptCount) * 100;
                return (
                  <div key={dept.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-gray-700 dark:text-gray-300">{dept.name}</span>
                      <span className="text-gray-900 dark:text-white font-mono font-bold">{dept.count} {dept.count === 1 ? 'Employee' : 'Employees'}</span>
                    </div>
                    <div className="h-2.5 w-full bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-1000"
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pending Leave Requests Module (HR and Admin only) */}
          {session.role !== 'EMPLOYEE' && (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/60">
              <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4 flex items-center justify-between">
                <span>Pending Leave Approvals</span>
                <span className="text-xs bg-amber-500/10 text-amber-600 dark:text-amber-400 font-mono px-2 py-0.5 rounded font-bold">
                  {pendingLeaves.length} Action Needed
                </span>
              </h3>

              {pendingLeaves.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-gray-200 dark:border-slate-700 rounded-xl">
                  <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">All caught up!</p>
                  <p className="text-xs text-gray-500">No pending leave requests require action.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingLeaves.map((leave) => (
                    <div key={leave.id} className="p-4 rounded-xl border border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-gray-900 dark:text-white">{leave.employeeName}</span>
                          <span className="text-xs text-slate-400 font-mono">({leave.department})</span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          Type: <strong className="text-blue-600 dark:text-blue-400">{leave.leaveType} Leave</strong> | Schedule: <strong>{leave.startDate}</strong> to <strong>{leave.endDate}</strong>
                        </p>
                        <p className="text-xs italic text-gray-500 mt-1.5">
                          "{leave.reason}"
                        </p>
                      </div>
                      <div className="flex gap-2 w-full md:w-auto shrink-0">
                        <button
                          onClick={() => onApproveLeave(leave.id)}
                          className="flex-1 md:flex-none px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => {
                            const reason = prompt('Reason for leave rejection:');
                            if (reason !== null) {
                              onRejectLeave(leave.id, reason || 'Inadequate staffing/business exigency');
                            }
                          }}
                          className="flex-1 md:flex-none px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right column: Recent Activities & Quick Tasks */}
        <div className="space-y-6">
          {/* Recent Activity Log */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/60 flex flex-col h-full">
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <span>Audit Log Timeline</span>
            </h3>

            <div className="relative border-l border-gray-200 dark:border-slate-700 ml-3 space-y-5 pb-4 flex-1">
              {displayLogs.map((log) => {
                const getIconColor = (cat: string) => {
                  switch (cat) {
                    case 'employee': return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
                    case 'leave': return 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400';
                    case 'attendance': return 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400';
                    case 'payroll': return 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400';
                    default: return 'bg-slate-100 text-slate-600 dark:bg-slate-900/30 dark:text-slate-400';
                  }
                };

                return (
                  <div key={log.id} className="relative pl-6">
                    {/* Circle marker */}
                    <span className={`absolute -left-[11px] top-0.5 rounded-full p-0.5 border-4 border-white dark:border-slate-800 h-5 w-5 ${getIconColor(log.category)}`}></span>
                    
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <p className="text-xs font-semibold text-gray-900 dark:text-white">
                        {log.action}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {log.details}
                      </p>
                      <span className="text-[9px] text-blue-500 dark:text-blue-400 font-medium">
                        By {log.user}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => onNavigate('architect')}
              className="mt-4 w-full flex items-center justify-center gap-1 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-medium rounded-lg text-slate-500 dark:text-slate-400 transition"
            >
              Inspect Java JPA Logging Schema
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
