import { LayoutDashboard, Users, Building2, Clock, CalendarRange, CreditCard, Code2, User, Settings, LogOut, Shield } from 'lucide-react';
import { UserSession } from '../types';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  session: UserSession;
  onLogout: () => void;
}

export default function Sidebar({ currentView, onNavigate, session, onLogout }: SidebarProps) {
  const isEmployee = session.role === 'EMPLOYEE';

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { id: 'employees', label: 'Employees', icon: Users, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { id: 'departments', label: 'Departments', icon: Building2, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { id: 'attendance', label: 'Attendance', icon: Clock, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { id: 'leaves', label: 'Leave Manager', icon: CalendarRange, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { id: 'payroll', label: 'Payroll Engine', icon: CreditCard, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { id: 'architect', label: 'Architect Workspace', icon: Code2, roles: ['ADMIN', 'HR', 'EMPLOYEE'], highlight: true },
    { id: 'profile', label: 'My Profile', icon: User, roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { id: 'settings', label: 'System Settings', icon: Settings, roles: ['ADMIN', 'HR'] },
  ];

  const visibleItems = navItems.filter(item => item.roles.includes(session.role));

  return (
    <aside id="app_sidebar" className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 transition-all duration-300">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="h-9 w-9 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold tracking-wider font-sans">
          HR
        </div>
        <div>
          <h1 className="text-sm font-bold text-white tracking-tight leading-tight">ENTERPRISE</h1>
          <p className="text-[10px] text-slate-500 font-mono tracking-wider">HRMS STACK V3.2</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav id="sidebar_nav" className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {visibleItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-lg text-sm font-medium transition duration-150 cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20'
                  : item.highlight
                  ? 'bg-slate-800/60 hover:bg-slate-800 text-amber-400 border border-amber-900/30'
                  : 'hover:bg-slate-800/80 hover:text-slate-100 text-slate-400'
              }`}
            >
              <IconComponent className={`h-5 w-5 shrink-0 ${isActive ? 'text-white' : item.highlight ? 'text-amber-400' : 'text-slate-400'}`} />
              <span className="truncate">{item.label}</span>
              {item.highlight && !isActive && (
                <span className="ml-auto text-[8px] tracking-wider uppercase bg-amber-900/50 text-amber-300 font-mono px-1.5 py-0.5 rounded border border-amber-800/40">
                  Java
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Session Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-3 mb-3">
          <img
            src={session.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100&h=100'}
            alt="User"
            className="h-10 w-10 rounded-full border border-slate-700 object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate leading-tight">
              {session.firstName} {session.lastName}
            </p>
            <div className="flex items-center gap-1 mt-0.5">
              <Shield className="h-3 w-3 text-blue-500" />
              <p className="text-[10px] text-slate-500 font-medium tracking-wide uppercase truncate">
                {session.role}
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-slate-800 hover:border-red-900/40 text-slate-400 hover:text-red-400 rounded-lg text-xs font-medium bg-slate-900 hover:bg-red-950/10 transition cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out Session
        </button>
      </div>
    </aside>
  );
}
