import React from 'react';
import { Settings, ShieldCheck, Database, Sliders, Bell, HardDrive, Info } from 'lucide-react';

interface SettingsViewProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function SettingsView({ darkMode, onToggleDarkMode }: SettingsViewProps) {
  return (
    <div id="settings_view_container" className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white font-sans">System Workstation Settings</h2>
        <p className="text-xs text-slate-500 font-mono">Workstation metadata configurations, backup node setups, and UI profiles</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core preferences */}
        <div className="md:col-span-2 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 p-6 shadow-sm space-y-6">
          {/* Section Title */}
          <div className="flex items-center gap-2 border-b border-gray-100 dark:border-slate-700 pb-3">
            <Sliders className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">Workspace Interface</h3>
          </div>

          <div className="space-y-5 text-xs">
            {/* Dark Mode toggle */}
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold text-gray-900 dark:text-slate-100 text-sm">Contrast Theme Toggle</p>
                <p className="text-slate-400 text-[10px]">Switch between clean high-contrast light and deep night modes.</p>
              </div>
              <button
                onClick={onToggleDarkMode}
                className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none bg-blue-600 dark:bg-slate-700"
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    darkMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Simulated Email notification preferences */}
            <div className="flex justify-between items-center border-t border-gray-100 dark:border-slate-700 pt-4">
              <div>
                <p className="font-semibold text-gray-900 dark:text-slate-100 text-sm">Active SMTP Logs</p>
                <p className="text-slate-400 text-[10px]">Email workers broadcast clock and leave updates automatically.</p>
              </div>
              <div className="text-xs font-mono uppercase bg-green-500/15 text-green-600 font-bold px-2 py-0.5 rounded border border-green-500/20">
                Active
              </div>
            </div>

            {/* Spring Boot actuator diagnostics */}
            <div className="flex justify-between items-center border-t border-gray-100 dark:border-slate-700 pt-4">
              <div>
                <p className="font-semibold text-gray-900 dark:text-slate-100 text-sm">System Actuator Diagnostics</p>
                <p className="text-slate-400 text-[10px]">Expose Prometheus metrics for server health monitoring (/actuator/prometheus).</p>
              </div>
              <div className="text-xs font-mono uppercase bg-blue-500/15 text-blue-600 font-bold px-2 py-0.5 rounded border border-blue-500/20">
                Exposed
              </div>
            </div>
          </div>
        </div>

        {/* Database metadata on right */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-slate-300 border border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 text-slate-400">
              <Database className="h-5 w-5 text-amber-500" />
              <h4 className="text-xs font-bold uppercase tracking-wider font-mono">Data Engine Node</h4>
            </div>

            <div className="space-y-3.5 text-[11px] font-mono leading-relaxed">
              <div className="flex justify-between">
                <span className="text-slate-500">ENGINE TARGET</span>
                <span className="text-white font-bold">MySQL v8.0.32</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">POOL POOLSIZE</span>
                <span className="text-emerald-400">30 active threads</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ORM HYDRATOR</span>
                <span className="text-blue-400">Hibernate 6.2</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">JWT SIGNATURE</span>
                <span className="text-amber-400">HMAC-SHA256</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">DOCKER NETWORK</span>
                <span className="text-slate-400">hrms_bridge</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-amber-50 dark:bg-amber-950/15 border border-amber-100 dark:border-amber-900/30 rounded-xl flex gap-3 text-xs leading-relaxed text-amber-800 dark:text-amber-400">
            <Info className="h-5 w-5 shrink-0 mt-0.5 text-amber-500" />
            <div>
              <span className="font-bold">Architect Guidelines Note:</span> Database pool configurations, transaction limits, and logging behaviors should be adjusted inside <code className="bg-amber-100/50 dark:bg-slate-900 font-mono px-1 rounded text-[10px]">application.yml</code>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
