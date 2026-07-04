import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, ShieldAlert, Sparkles, AlertCircle } from 'lucide-react';
import { UserSession, Employee } from '../types';

interface ProfileViewProps {
  session: UserSession;
  employees: Employee[];
  onUpdateEmployee: (id: string, updatedEmployee: Employee) => void;
}

export default function ProfileView({ session, employees, onUpdateEmployee }: ProfileViewProps) {
  // Find employee profile corresponding to the session ID
  const employeeProfile = employees.find((e) => e.id === session.id);

  const [phone, setPhone] = useState(employeeProfile?.phone || '+1 (555) 123-4567');
  const [address, setAddress] = useState(employeeProfile?.address || '100 Main St');
  const [city, setCity] = useState(employeeProfile?.city || 'Silicon Valley');
  const [state, setState] = useState(employeeProfile?.state || 'California');
  const [emergencyName, setEmergencyName] = useState(employeeProfile?.emergencyContactName || 'Faustina');
  const [emergencyPhone, setEmergencyPhone] = useState(employeeProfile?.emergencyContactPhone || '+1 (555) 000-1111');

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeProfile) return;

    onUpdateEmployee(session.id, {
      ...employeeProfile,
      phone,
      address,
      city,
      state,
      emergencyContactName: emergencyName,
      emergencyContactPhone: emergencyPhone
    });

    alert('Your profile contact information has been updated in the workstation records.');
  };

  if (!employeeProfile) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 shadow-sm text-gray-500">
        <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-2" />
        No corresponding employee database record found for session ID {session.id}.
      </div>
    );
  }

  return (
    <div id="profile_view_container" className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">My Workstation Profile</h2>
        <p className="text-xs text-slate-500">Inspect personal parameters and modify secure contact details</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Avatar & Fixed Parameters */}
        <div className="md:col-span-1 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 p-6 shadow-sm text-center space-y-4">
          <div className="relative inline-block">
            <img
              src={employeeProfile.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150&h=150'}
              alt={session.firstName}
              className="h-32 w-32 rounded-xl object-cover border-2 border-white dark:border-slate-800 shadow mx-auto"
            />
          </div>

          <div className="space-y-1">
            <h3 className="font-sans font-bold text-gray-900 dark:text-white text-base leading-snug">{session.firstName} {session.lastName}</h3>
            <span className="text-[10px] uppercase font-mono font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400 px-2.5 py-0.5 rounded border border-blue-100 dark:border-blue-900/20">
              {session.role}
            </span>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{employeeProfile.designation}</p>
            <p className="text-[11px] text-blue-500 dark:text-blue-400 font-bold uppercase tracking-wider">{employeeProfile.department}</p>
          </div>

          <div className="border-t border-gray-100 dark:border-slate-700/60 pt-4 space-y-2 text-xs text-left">
            <div className="flex justify-between">
              <span className="text-gray-400 font-mono text-[10px]">EMPLOYEE ID</span>
              <span className="font-bold text-gray-900 dark:text-white font-mono">{employeeProfile.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 font-mono text-[10px]">JOB TYPE</span>
              <span className="font-bold text-gray-900 dark:text-white">{employeeProfile.employmentType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 font-mono text-[10px]">JOINING DATE</span>
              <span className="font-bold text-gray-900 dark:text-white font-mono">{employeeProfile.joiningDate}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Editable Profile Fields */}
        <div className="md:col-span-2 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 p-6 shadow-sm">
          <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-5">Contact Details & Emergency Protocol</h4>
          
          <form onSubmit={handleUpdate} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Corporate Email (Read Only)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    disabled
                    value={employeeProfile.email}
                    className="w-full pl-9 pr-3 py-2 bg-gray-50 dark:bg-slate-900 text-gray-400 border border-gray-200 dark:border-slate-800 rounded cursor-not-allowed text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Personal Contact Phone *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Phone className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Residential Street Address *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">State / Province</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-xs focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 border-t border-gray-100 dark:border-slate-700/60 pt-4 mt-2">
                <h5 className="font-bold text-gray-800 dark:text-gray-300 text-xs flex items-center gap-1.5 mb-3">
                  <ShieldAlert className="h-4 w-4 text-amber-500" />
                  Emergency Protocol Contact
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Primary Guardian Name</label>
                    <input
                      type="text"
                      value={emergencyName}
                      onChange={(e) => setEmergencyName(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Primary Contact Phone</label>
                    <input
                      type="text"
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="submit"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition shadow"
              >
                Save Contact Information
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
