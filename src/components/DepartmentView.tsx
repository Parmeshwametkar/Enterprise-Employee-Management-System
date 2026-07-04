import React, { useState } from 'react';
import { Plus, Trash2, Edit3, Building, Users, User, Info, X } from 'lucide-react';
import { Department, Employee, UserSession } from '../types';

interface DepartmentViewProps {
  departments: Department[];
  employees: Employee[];
  session: UserSession;
  onAddDept: (dept: Department) => void;
  onUpdateDept: (id: string, updatedDept: Department) => void;
  onDeleteDept: (id: string) => void;
}

export default function DepartmentView({
  departments,
  employees,
  session,
  onAddDept,
  onUpdateDept,
  onDeleteDept,
}: DepartmentViewProps) {
  const isEmployee = session.role === 'EMPLOYEE';

  // Modals
  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [head, setHead] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleOpenAdd = () => {
    setName('');
    setHead(employees[0] ? `${employees[0].firstName} ${employees[0].lastName}` : '');
    setDescription('');
    setSelectedDept(null);
    setErrors({});
    setShowFormModal(true);
  };

  const handleOpenEdit = (dept: Department) => {
    setSelectedDept(dept);
    setName(dept.name);
    setHead(dept.head);
    setDescription(dept.description);
    setErrors({});
    setShowFormModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};
    if (!name) newErrors.name = 'Department Name is mandatory';
    if (!description) newErrors.description = 'Description is mandatory';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (selectedDept) {
      // Update
      onUpdateDept(selectedDept.id, {
        ...selectedDept,
        name,
        head,
        description
      });
    } else {
      // Create
      const generatedId = `DEPT0${departments.length + 1}`;
      onAddDept({
        id: generatedId,
        name,
        head,
        employeeCount: 0,
        description
      });
    }

    setShowFormModal(false);
  };

  // Get headcount dynamically
  const getHeadcount = (deptName: string) => {
    return employees.filter((e) => e.department === deptName).length;
  };

  return (
    <div id="department_module_container" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Organization Matrix</h2>
          <p className="text-xs text-slate-500">Corporate functional sectors and reporting lines</p>
        </div>
        {!isEmployee && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Department
          </button>
        )}
      </div>

      {/* Grid of Department Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {departments.map((dept) => {
          const currentCount = getHeadcount(dept.name);
          return (
            <div key={dept.id} className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 shadow-sm p-5 flex flex-col justify-between hover:shadow-md transition">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="h-10 w-10 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center">
                    <Building className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-[10px] bg-slate-100 dark:bg-slate-700 text-gray-500 dark:text-gray-300 px-1.5 py-0.5 rounded uppercase font-bold">
                    {dept.id}
                  </span>
                </div>

                <div>
                  <h3 className="font-sans font-bold text-gray-900 dark:text-white text-base leading-snug">{dept.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {dept.description}
                  </p>
                </div>

                <div className="border-t border-gray-100 dark:border-slate-700/60 pt-3 space-y-2">
                  {/* Head of Department */}
                  <div className="flex items-center gap-2 text-xs">
                    <User className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-500">Director:</span>
                    <span className="font-semibold text-gray-900 dark:text-slate-200">{dept.head || 'Vacant'}</span>
                  </div>

                  {/* Headcount */}
                  <div className="flex items-center gap-2 text-xs">
                    <Users className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-500">Headcount:</span>
                    <span className="font-bold text-blue-600 dark:text-blue-400 font-mono text-xs">{currentCount} {currentCount === 1 ? 'staff member' : 'staff members'}</span>
                  </div>
                </div>
              </div>

              {!isEmployee && (
                <div className="flex justify-end gap-1.5 border-t border-gray-100 dark:border-slate-700/60 pt-3 mt-4">
                  <button
                    onClick={() => handleOpenEdit(dept)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-500 hover:text-green-600 dark:hover:text-green-400 cursor-pointer"
                    title="Edit Information"
                  >
                    <Edit3 className="h-4.5 w-4.5" />
                  </button>
                  {session.role === 'ADMIN' && (
                    <button
                      onClick={() => {
                        if (currentCount > 0) {
                          alert(`Forbidden: Cannot delete ${dept.name} because it currently holds ${currentCount} active employee records. Re-assign employees before dropping this database foreign-key entity.`);
                          return;
                        }
                        if (confirm(`Are you sure you want to delete the Department ${dept.name}?`)) {
                          onDeleteDept(dept.id);
                        }
                      }}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-500 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                      title="Delete Matrix Node"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Info Notice */}
      <div className="p-4 bg-blue-50 dark:bg-blue-950/10 rounded-xl border border-blue-100 dark:border-blue-900/30 flex gap-3 text-xs leading-relaxed text-blue-700 dark:text-blue-400">
        <Info className="h-5 w-5 shrink-0" />
        <div>
          <span className="font-bold">Enterprise Architectural Notice:</span> In Spring Boot JPA layers, Departments act as the parent relationship node. Employee deletions operate via cascade rules, but active department deletions are strictly guarded unless child nodes are first migrated or set to NULL.
        </div>
      </div>

      {/* Add / Edit Modal Overlay */}
      {showFormModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-md w-full p-6 border border-gray-100 dark:border-slate-700 space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-700 pb-3">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                {selectedDept ? `Edit Department: ${selectedDept.name}` : 'Establish New Department'}
              </h3>
              <button onClick={() => setShowFormModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Department Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Cybersecurity Division"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:outline-none"
                />
                {errors.name && <span className="text-[10px] text-red-500 font-medium">{errors.name}</span>}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Department Head / Director</label>
                <select
                  value={head}
                  onChange={(e) => setHead(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:outline-none"
                >
                  <option value="">Vacant (Unassigned)</option>
                  {employees.map((e) => (
                    <option key={e.id} value={`${e.firstName} ${e.lastName}`}>
                      {e.firstName} {e.lastName} ({e.designation})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Scope / Functional Description *</label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detail organizational responsibilities and business functions..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:outline-none"
                />
                {errors.description && <span className="text-[10px] text-red-500 font-medium">{errors.description}</span>}
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 dark:border-slate-700 pt-3">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-600 text-slate-500 rounded text-sm font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-sm transition"
                >
                  Commit changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
