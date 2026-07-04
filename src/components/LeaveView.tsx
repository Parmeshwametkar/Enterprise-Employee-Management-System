import React, { useState, useMemo } from 'react';
import { Calendar, Plus, CheckCircle, XCircle, Clock, FileText, Send, User, ChevronRight } from 'lucide-react';
import { LeaveRequest, LeaveBalance, UserSession } from '../types';

interface LeaveViewProps {
  leaves: LeaveRequest[];
  balances: LeaveBalance[];
  session: UserSession;
  onApplyLeave: (request: LeaveRequest) => void;
  onApproveLeave: (id: string) => void;
  onRejectLeave: (id: string, reason: string) => void;
}

export default function LeaveView({
  leaves,
  balances,
  session,
  onApplyLeave,
  onApproveLeave,
  onRejectLeave,
}: LeaveViewProps) {
  const isEmployee = session.role === 'EMPLOYEE';

  // Personal leave balance
  const personalBalance = useMemo(() => {
    return balances.find((b) => b.employeeId === session.id) || {
      employeeId: session.id, annual: 15, sick: 10, casual: 10, unpaidUsed: 0
    };
  }, [balances, session.id]);

  // Personal history
  const personalLeaves = useMemo(() => {
    return leaves.filter((l) => l.employeeId === session.id);
  }, [leaves, session.id]);

  // Form states
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [leaveType, setLeaveType] = useState<'Annual' | 'Sick' | 'Maternity' | 'Paternity' | 'Casual' | 'Unpaid'>('Annual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { [key: string]: string } = {};
    if (!startDate) errors.startDate = 'Start date is mandatory';
    if (!endDate) errors.endDate = 'End date is mandatory';
    if (!reason) errors.reason = 'Please provide a valid business reason';

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      errors.endDate = 'End date cannot precede the start date';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const newRequest: LeaveRequest = {
      id: `LRQ${2000 + leaves.length + 1}`,
      employeeId: session.id,
      employeeName: `${session.firstName} ${session.lastName}`,
      department: session.department || 'Engineering',
      leaveType,
      startDate,
      endDate,
      reason,
      status: 'Pending',
      appliedDate: new Date().toISOString().split('T')[0]
    };

    onApplyLeave(newRequest);
    setShowApplyForm(false);
    setReason('');
    setStartDate('');
    setEndDate('');
    setFormErrors({});
    alert('Leave application submitted to HR. Tracking ID: ' + newRequest.id);
  };

  return (
    <div id="leave_view_module" className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Leave Workplace Manager</h2>
          <p className="text-xs text-slate-500">Balance tracking, policy requests, and HR operations</p>
        </div>
        {isEmployee && !showApplyForm && (
          <button
            onClick={() => setShowApplyForm(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Apply for Leave
          </button>
        )}
      </div>

      {/* Balance Grid Card */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 shadow-sm p-6 space-y-4">
        <h3 className="text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-widest font-mono">
          {isEmployee ? 'My Remaining Leave Balances' : 'Core Roster Leave Policies'}
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-gray-50 dark:bg-slate-900/40 rounded-xl border border-gray-100 dark:border-slate-850 space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Annual Leave</span>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 font-mono">{personalBalance.annual} days</p>
            <span className="text-[9px] text-gray-400">Rest & recreation quota</span>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-slate-900/40 rounded-xl border border-gray-100 dark:border-slate-850 space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Sick Leave</span>
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 font-mono">{personalBalance.sick} days</p>
            <span className="text-[9px] text-gray-400">Medical emergency quota</span>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-slate-900/40 rounded-xl border border-gray-100 dark:border-slate-850 space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Casual / Personal</span>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 font-mono">{personalBalance.casual} days</p>
            <span className="text-[9px] text-gray-400">Short-notice family needs</span>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-slate-900/40 rounded-xl border border-gray-100 dark:border-slate-850 space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Unpaid Used</span>
            <p className="text-2xl font-bold text-slate-500 dark:text-slate-400 font-mono">{personalBalance.unpaidUsed} days</p>
            <span className="text-[9px] text-gray-400">Deducted from base payroll</span>
          </div>
        </div>
      </div>

      {/* Main split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Apply form (Shown when active) */}
        {showApplyForm && isEmployee && (
          <div className="lg:col-span-1 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-700 pb-2">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white">Apply for Time Off</h4>
              <button onClick={() => setShowApplyForm(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleApply} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Leave Category *</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:outline-none"
                >
                  <option value="Annual">Annual (Recreation)</option>
                  <option value="Sick">Sick (Medical)</option>
                  <option value="Casual">Casual / Emergency</option>
                  <option value="Maternity">Maternity Leave</option>
                  <option value="Paternity">Paternity Leave</option>
                  <option value="Unpaid">Unpaid Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Start Date *</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-xs focus:outline-none"
                  />
                  {formErrors.startDate && <p className="text-[9px] text-red-500 mt-0.5">{formErrors.startDate}</p>}
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">End Date *</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-xs focus:outline-none"
                  />
                  {formErrors.endDate && <p className="text-[9px] text-red-500 mt-0.5">{formErrors.endDate}</p>}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Reason / Justification *</label>
                <textarea
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe your request..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:outline-none"
                />
                {formErrors.reason && <p className="text-[9px] text-red-500 mt-0.5">{formErrors.reason}</p>}
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition shadow-sm cursor-pointer"
              >
                <Send className="h-4 w-4" /> Submit Application
              </button>
            </form>
          </div>
        )}

        {/* Leave Requests Table */}
        <div className={`${showApplyForm && isEmployee ? 'lg:col-span-2' : 'lg:col-span-3'} bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 p-6 shadow-sm space-y-4`}>
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
              {isEmployee ? 'My Leave Activity History' : 'Enterprise Global Leave Activity'}
            </h3>
            <p className="text-xs text-slate-500">Record logs of past and pending time off requests</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 text-gray-400 font-semibold uppercase tracking-wider">
                  <th className="p-3">Req ID</th>
                  {!isEmployee && <th className="p-3">Employee</th>}
                  <th className="p-3">Type</th>
                  <th className="p-3">Start Date</th>
                  <th className="p-3">End Date</th>
                  <th className="p-3">Reason</th>
                  <th className="p-3 text-center">Status</th>
                  {!isEmployee && <th className="p-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-sm">
                {(isEmployee ? personalLeaves : leaves).length === 0 ? (
                  <tr>
                    <td colSpan={isEmployee ? 7 : 8} className="p-6 text-center text-gray-400 text-xs">
                      No leave history records found.
                    </td>
                  </tr>
                ) : (
                  (isEmployee ? personalLeaves : leaves).map((req) => (
                    <tr key={req.id} className="hover:bg-gray-50/40 dark:hover:bg-slate-900/30 transition text-xs">
                      <td className="p-3 font-mono font-bold text-gray-500">{req.id}</td>
                      {!isEmployee && (
                        <td className="p-3">
                          <p className="font-semibold text-gray-900 dark:text-slate-200">{req.employeeName}</p>
                          <span className="text-[9px] text-blue-500 uppercase font-bold">{req.department}</span>
                        </td>
                      )}
                      <td className="p-3 font-semibold text-blue-600 dark:text-blue-400">{req.leaveType}</td>
                      <td className="p-3 font-mono text-slate-500">{req.startDate}</td>
                      <td className="p-3 font-mono text-slate-500">{req.endDate}</td>
                      <td className="p-3 text-slate-500 italic max-w-xs truncate" title={req.reason}>
                        "{req.reason}"
                      </td>
                      <td className="p-3 text-center">
                        <span className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full text-[10px] ${
                          req.status === 'Approved'
                            ? 'bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400'
                            : req.status === 'Rejected'
                            ? 'bg-red-100 text-red-700 dark:bg-red-950/20 dark:text-red-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                        }`}>
                          {req.status}
                        </span>
                      </td>
                      {!isEmployee && (
                        <td className="p-3 text-right">
                          {req.status === 'Pending' ? (
                            <div className="flex gap-1 justify-end">
                              <button
                                onClick={() => onApproveLeave(req.id)}
                                className="p-1 bg-green-500 hover:bg-green-600 text-white rounded cursor-pointer transition"
                                title="Approve Request"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  const r = prompt('Reason for rejection:');
                                  if (r !== null) {
                                    onRejectLeave(req.id, r || 'Inadequate roster coverage');
                                  }
                                }}
                                className="p-1 bg-red-500 hover:bg-red-600 text-white rounded cursor-pointer transition"
                                title="Reject Request"
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-gray-400 italic">Closed</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
