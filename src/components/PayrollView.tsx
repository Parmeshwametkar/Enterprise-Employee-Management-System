import React, { useState, useMemo } from 'react';
import { DollarSign, FileText, Download, Printer, Plus, CheckCircle, Calculator, User, AlertCircle, Sparkles } from 'lucide-react';
import { PayrollRecord, Employee, UserSession } from '../types';

interface PayrollViewProps {
  payroll: PayrollRecord[];
  employees: Employee[];
  session: UserSession;
  onUpdatePayroll: (id: string, updatedRecord: PayrollRecord) => void;
  onAddPayroll: (record: PayrollRecord) => void;
}

export default function PayrollView({
  payroll,
  employees,
  session,
  onUpdatePayroll,
  onAddPayroll,
}: PayrollViewProps) {
  const isEmployee = session.role === 'EMPLOYEE';

  // State for active payslip model
  const [activePayslip, setActivePayslip] = useState<PayrollRecord | null>(null);

  // States for HR bonus/deduction modal
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<PayrollRecord | null>(null);
  const [bonus, setBonus] = useState(0);
  const [deductions, setDeductions] = useState(0);
  const [payrollStatus, setPayrollStatus] = useState<'Paid' | 'Processing' | 'On Hold'>('Paid');

  // Filtered payroll lists (If employee, show only theirs; otherwise show all)
  const filteredPayroll = useMemo(() => {
    if (isEmployee) {
      return payroll.filter((p) => p.employeeId === session.id);
    }
    return payroll;
  }, [payroll, isEmployee, session.id]);

  // Aggregate stats
  const aggregateStats = useMemo(() => {
    const paidRecords = payroll.filter((p) => p.status === 'Paid');
    const totalOutflow = paidRecords.reduce((sum, p) => sum + p.netSalary, 0);
    const pendingCount = payroll.filter((p) => p.status === 'Processing').length;
    return { totalOutflow, pendingCount };
  }, [payroll]);

  // Configure record click (Admins/HR only)
  const handleOpenConfig = (record: PayrollRecord) => {
    setSelectedRecord(record);
    setBonus(record.bonus);
    setDeductions(record.deductions);
    setPayrollStatus(record.status);
    setShowConfigModal(true);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;

    const netSalary = Number((selectedRecord.baseSalary + Number(bonus) - Number(deductions)).toFixed(2));
    onUpdatePayroll(selectedRecord.id, {
      ...selectedRecord,
      bonus: Number(bonus),
      deductions: Number(deductions),
      netSalary,
      status: payrollStatus,
      paymentDate: payrollStatus === 'Paid' ? new Date().toISOString().split('T')[0] : undefined
    });

    setShowConfigModal(false);
    setSelectedRecord(null);
    alert('Payroll item updated successfully in the transaction database.');
  };

  // Printable Payslip CSS generator
  const triggerPrintPayslip = () => {
    window.print();
  };

  return (
    <div id="payroll_view_module" className="space-y-6">
      {/* Metrics Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white font-sans">Corporate Payroll Engine</h2>
          <p className="text-xs text-slate-500">Automated ledger processing and instant pay slips</p>
        </div>
      </div>

      {!isEmployee && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-5 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 rounded-xl flex items-center justify-center shrink-0">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total Monthly Disbursement</span>
              <p className="text-2xl font-bold text-gray-900 dark:text-white font-mono">${aggregateStats.totalOutflow.toLocaleString([], { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              <span className="text-[10px] text-gray-400">Paid out for June 2026 cycle</span>
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center shrink-0">
              <Calculator className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Pending Computations</span>
              <p className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{aggregateStats.pendingCount} cycles</p>
              <span className="text-[10px] text-gray-400">Awaiting HR compensation review</span>
            </div>
          </div>
        </div>
      )}

      {/* Main split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ledger Table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white">
            {isEmployee ? 'My Compensation History' : 'Enterprise Global Payroll Registry'}
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 text-gray-400 font-semibold uppercase tracking-wider">
                  <th className="p-3">ID</th>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Month</th>
                  <th className="p-3 text-right">Base Salary</th>
                  <th className="p-3 text-right">Net Salary</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-sm">
                {filteredPayroll.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-400 text-xs">
                      No compensation records found.
                    </td>
                  </tr>
                ) : (
                  filteredPayroll.map((rec) => (
                    <tr key={rec.id} className="hover:bg-gray-50/40 dark:hover:bg-slate-900/30 transition text-xs">
                      <td className="p-3 font-mono font-bold text-gray-500">{rec.id}</td>
                      <td className="p-3">
                        <p className="font-semibold text-gray-900 dark:text-slate-200">{rec.employeeName}</p>
                        <span className="text-[9px] text-blue-500 uppercase font-bold">{rec.department}</span>
                      </td>
                      <td className="p-3 font-semibold text-slate-500">{rec.month}</td>
                      <td className="p-3 text-right font-mono font-medium text-gray-600 dark:text-slate-400">
                        ${rec.baseSalary.toLocaleString([], { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-green-600 dark:text-green-400">
                        ${rec.netSalary.toLocaleString([], { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-3 text-center">
                        <span className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full text-[10px] ${
                          rec.status === 'Paid'
                            ? 'bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400'
                            : rec.status === 'On Hold'
                            ? 'bg-red-100 text-red-700 dark:bg-red-950/20 dark:text-red-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                        }`}>
                          {rec.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => setActivePayslip(rec)}
                            className="p-1 border border-slate-200 dark:border-slate-700 rounded text-slate-500 hover:text-blue-600 hover:bg-slate-50 cursor-pointer"
                            title="Generate/View Pay Slip"
                          >
                            <FileText className="h-4.5 w-4.5" />
                          </button>
                          {!isEmployee && (
                            <button
                              onClick={() => handleOpenConfig(rec)}
                              className="p-1 border border-slate-200 dark:border-slate-700 rounded text-slate-500 hover:text-green-600 hover:bg-slate-50 cursor-pointer text-[10px] font-bold px-1.5"
                              title="Edit Adjustments"
                            >
                              Config
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dynamic Interactive Payslip Panel on Right */}
        <div className="lg:col-span-1">
          {activePayslip ? (
            <div id="payslip_billboard" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-md space-y-4 relative overflow-hidden">
              {/* Decorative Stamp */}
              <div className="absolute right-4 top-14 h-16 w-16 border-2 border-green-600/30 rounded-full flex items-center justify-center text-green-600/30 text-[9px] font-bold uppercase rotate-12 select-none pointer-events-none">
                PAID SECURE
              </div>

              {/* Header */}
              <div className="text-center border-b border-gray-100 dark:border-slate-800 pb-4 space-y-1">
                <span className="text-[10px] uppercase font-mono tracking-widest text-blue-600 dark:text-blue-400 font-bold block">Workstation Pay Slip</span>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white leading-tight">ENTERPRISE CORPORATION</h4>
                <p className="text-[9px] text-gray-400">100 Technology Parkway, Cyber City, CA</p>
              </div>

              {/* Personnel Metadata */}
              <div className="grid grid-cols-2 gap-3 text-[10px] border-b border-gray-100 dark:border-slate-800 pb-4">
                <div>
                  <span className="text-gray-400 font-mono">STAFF MEMBER</span>
                  <p className="font-bold text-gray-900 dark:text-white leading-tight">{activePayslip.employeeName}</p>
                  <p className="text-slate-400 mt-0.5">{activePayslip.designation}</p>
                </div>
                <div className="text-right">
                  <span className="text-gray-400 font-mono">CYCLE PERIOD</span>
                  <p className="font-bold text-gray-900 dark:text-white">{activePayslip.month}</p>
                  <p className="text-blue-500 font-mono mt-0.5">SLIP: {activePayslip.id}</p>
                </div>
              </div>

              {/* Breakdown */}
              <div className="space-y-3.5 text-xs">
                {/* Base Salary */}
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300">Basic Base Salary</span>
                  <span className="font-mono text-gray-900 dark:text-white font-bold">${activePayslip.baseSalary.toLocaleString([], { minimumFractionDigits: 2 })}</span>
                </div>

                {/* Allowance/Bonus */}
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300">Performance Allowance / Bonus</span>
                  <span className="font-mono text-green-600 font-bold">+${activePayslip.bonus.toLocaleString([], { minimumFractionDigits: 2 })}</span>
                </div>

                {/* Deductions */}
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300">Tax & Policy Deductions</span>
                  <span className="font-mono text-red-600 font-bold">-${activePayslip.deductions.toLocaleString([], { minimumFractionDigits: 2 })}</span>
                </div>

                {/* Provident Fund Simulated */}
                <div className="flex justify-between items-center border-t border-dashed border-gray-100 dark:border-slate-800 pt-3 text-[10px] text-slate-400">
                  <span>EPF / Professional Tax (Simulated)</span>
                  <span className="font-mono">-$150.00</span>
                </div>

                {/* Net Salary */}
                <div className="flex justify-between items-center border-t border-gray-200 dark:border-slate-800 pt-4">
                  <span className="font-sans font-bold text-gray-900 dark:text-white">Total Net Paid Salary</span>
                  <span className="font-mono text-base font-bold text-green-600 dark:text-green-400">${(activePayslip.netSalary - 150).toLocaleString([], { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 border-t border-gray-100 dark:border-slate-800 pt-4">
                <button
                  onClick={triggerPrintPayslip}
                  className="flex-1 flex items-center justify-center gap-1 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-850 text-white rounded text-xs font-semibold cursor-pointer"
                >
                  <Printer className="h-4 w-4" /> Print Document
                </button>
                <button
                  onClick={() => setActivePayslip(null)}
                  className="px-3 py-2 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-gray-600 rounded text-xs"
                >
                  Close View
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center py-16 px-6 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700/60 text-center space-y-3">
              <FileText className="h-10 w-10 text-slate-300" />
              <div>
                <h4 className="text-xs font-bold text-gray-700 dark:text-slate-300">No active payslip compiled</h4>
                <p className="text-[10px] text-gray-400 mt-1">Select the pay slip icon in the registry column to generate a print-ready payslip sheet instantly.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Adjustments Config Modal (HR/Admin only) */}
      {showConfigModal && selectedRecord && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-sm w-full p-6 border border-gray-100 dark:border-slate-700 space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-700 pb-3">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">Adjust Compensation</h3>
              <button onClick={() => setShowConfigModal(false)} className="text-gray-400 hover:text-gray-600">
                <Printer className="h-5 w-5 rotate-45" /> {/* Closing icon proxy */}
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="space-y-4 text-xs">
              <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-100 dark:border-slate-800 space-y-1">
                <span className="text-[9px] text-slate-400">Personnel Node</span>
                <p className="font-semibold text-gray-900 dark:text-white">{selectedRecord.employeeName}</p>
                <p className="text-[10px] text-slate-500">Base salary: <strong>${selectedRecord.baseSalary.toLocaleString()}</strong></p>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Disbursement Bonus ($)</label>
                <input
                  type="number"
                  value={bonus}
                  onChange={(e) => setBonus(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Deductions ($)</label>
                <input
                  type="number"
                  value={deductions}
                  onChange={(e) => setDeductions(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Payment Status</label>
                <select
                  value={payrollStatus}
                  onChange={(e) => setPayrollStatus(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:outline-none"
                >
                  <option value="Paid">Paid</option>
                  <option value="Processing">Processing</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 dark:border-slate-700 pt-3">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-600 text-slate-500 rounded text-sm font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-sm transition"
                >
                  Commit adjustments
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
