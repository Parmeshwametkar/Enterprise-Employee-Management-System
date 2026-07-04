import React, { useState, useMemo } from 'react';
import { Search, Plus, Trash2, Edit3, Eye, Download, Upload, Filter, ArrowUpDown, ChevronLeft, ChevronRight, X, AlertTriangle, FileText } from 'lucide-react';
import { Employee, Department, UserSession } from '../types';

interface EmployeeViewProps {
  employees: Employee[];
  departments: Department[];
  session: UserSession;
  onAddEmployee: (employee: Employee) => void;
  onUpdateEmployee: (id: string, updatedEmployee: Employee) => void;
  onDeleteEmployee: (id: string) => void;
}

export default function EmployeeView({
  employees,
  departments,
  session,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
}: EmployeeViewProps) {
  const isEmployeeRole = session.role === 'EMPLOYEE';

  // Search & Filtering State
  const [searchTerm, setSearchTerm] = useState('');
  const [searchField, setSearchField] = useState<'all' | 'name' | 'email' | 'department' | 'designation'>('all');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedEmpType, setSelectedEmpType] = useState('All');

  // Sorting State
  const [sortField, setSortField] = useState<keyof Employee>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Modals & Form State
  const [activeModal, setActiveModal] = useState<'none' | 'add' | 'edit' | 'view'>('none');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Employee>>({
    firstName: '', lastName: '', email: '', phone: '', gender: 'Male',
    dateOfBirth: '', address: '', city: '', state: '', country: 'United States',
    department: 'Engineering', designation: '', salary: 80000,
    joiningDate: new Date().toISOString().split('T')[0],
    employmentType: 'Full-Time', status: 'Active',
    emergencyContactName: '', emergencyContactPhone: '', photoUrl: ''
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Parse CSV Import Wizard State
  const [showImportWizard, setShowImportWizard] = useState(false);
  const [csvPreview, setCsvPreview] = useState<string[][]>([]);

  // Filtering Logic
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      // 1. Search filter
      const fullText = `${emp.firstName} ${emp.lastName} ${emp.email} ${emp.department} ${emp.designation} ${emp.status}`.toLowerCase();
      let matchSearch = false;

      if (searchField === 'all') {
        matchSearch = fullText.includes(searchTerm.toLowerCase());
      } else if (searchField === 'name') {
        matchSearch = `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase());
      } else {
        matchSearch = String(emp[searchField as keyof Employee] || '').toLowerCase().includes(searchTerm.toLowerCase());
      }

      // 2. Department filter
      const matchDept = selectedDept === 'All' || emp.department === selectedDept;

      // 3. Status filter
      const matchStatus = selectedStatus === 'All' || emp.status === selectedStatus;

      // 4. Employment Type filter
      const matchEmpType = selectedEmpType === 'All' || emp.employmentType === selectedEmpType;

      return matchSearch && matchDept && matchStatus && matchEmpType;
    });
  }, [employees, searchTerm, searchField, selectedDept, selectedStatus, selectedEmpType]);

  // Sorting Logic
  const sortedEmployees = useMemo(() => {
    const sorted = [...filteredEmployees];
    sorted.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      valA = String(valA).toLowerCase();
      valB = String(valB).toLowerCase();

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredEmployees, sortField, sortDirection]);

  // Pagination Logic
  const paginatedEmployees = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedEmployees.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedEmployees, currentPage]);

  const totalPages = Math.max(Math.ceil(sortedEmployees.length / itemsPerPage), 1);

  const handleSort = (field: keyof Employee) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['Employee ID', 'First Name', 'Last Name', 'Email', 'Phone', 'Department', 'Designation', 'Employment Type', 'Salary', 'Joining Date', 'Status'];
    const rows = employees.map((emp) => [
      emp.id, emp.firstName, emp.lastName, emp.email, emp.phone, emp.department, emp.designation, emp.employmentType, emp.salary, emp.joiningDate, emp.status
    ]);

    const csvContent = "data:text/csv;charset=utf-8,"
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Enterprise_Roster_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Simulated CSV Import
  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').map(line => line.split(',').map(cell => cell.replace(/"/g, '').trim()));
      
      // Basic validation
      if (lines.length > 1) {
        setCsvPreview(lines.slice(0, 5)); // Preview first 5 lines
      }
    };
    reader.readAsText(file);
  };

  const executeImport = () => {
    if (csvPreview.length <= 1) return;
    
    // We import starting from index 1 (skip header)
    csvPreview.slice(1).forEach((row, idx) => {
      if (row.length >= 6) {
        const uniqueId = `EMP${1000 + employees.length + idx + 1}`;
        onAddEmployee({
          id: uniqueId,
          firstName: row[0] || 'Unknown',
          lastName: row[1] || 'Imported',
          email: row[2] || `imported.${uniqueId.toLowerCase()}@enterprise.com`,
          phone: row[3] || '+1 (555) 000-0000',
          gender: 'Male',
          dateOfBirth: '1990-01-01',
          address: 'Imported Road',
          city: 'Enterprise City',
          state: 'State',
          country: 'US',
          department: row[4] || 'Engineering',
          designation: row[5] || 'Specialist',
          salary: Number(row[6]) || 75000,
          joiningDate: new Date().toISOString().split('T')[0],
          employmentType: 'Full-Time',
          status: 'Active',
          emergencyContactName: 'HR Office',
          emergencyContactPhone: '+1 (555) 999-9999'
        });
      }
    });

    setCsvPreview([]);
    setShowImportWizard(false);
    alert('Roster imported successfully! Simulation database updated.');
  };

  // Form Validation & Submission
  const validateForm = (): boolean => {
    const errors: { [key: string]: string } = {};
    if (!formData.firstName) errors.firstName = 'First Name is mandatory';
    if (!formData.lastName) errors.lastName = 'Last Name is mandatory';
    if (!formData.email) {
      errors.email = 'Email is mandatory';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email structure';
    }
    if (!formData.phone) errors.phone = 'Phone number is mandatory';
    if (!formData.designation) errors.designation = 'Designation/Title is mandatory';
    if (!formData.salary || Number(formData.salary) <= 0) errors.salary = 'Must be a positive salary';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (activeModal === 'add') {
      const generatedId = `EMP${1000 + employees.length + 1}`;
      onAddEmployee({
        ...(formData as Employee),
        id: generatedId,
        salary: Number(formData.salary)
      });
    } else if (activeModal === 'edit' && selectedEmployee) {
      onUpdateEmployee(selectedEmployee.id, {
        ...(formData as Employee),
        salary: Number(formData.salary)
      });
    }

    setActiveModal('none');
    setSelectedEmployee(null);
  };

  const openAddModal = () => {
    setFormData({
      firstName: '', lastName: '', email: '', phone: '', gender: 'Male',
      dateOfBirth: '1992-01-01', address: '1 Enterprise Way', city: 'Silicon Valley', state: 'California', country: 'United States',
      department: 'Engineering', designation: '', salary: 85000,
      joiningDate: new Date().toISOString().split('T')[0],
      employmentType: 'Full-Time', status: 'Active',
      emergencyContactName: 'John Doe', emergencyContactPhone: '+1 (555) 111-2222', photoUrl: ''
    });
    setFormErrors({});
    setActiveModal('add');
  };

  const openEditModal = (emp: Employee) => {
    setSelectedEmployee(emp);
    setFormData({ ...emp });
    setFormErrors({});
    setActiveModal('edit');
  };

  const openViewModal = (emp: Employee) => {
    setSelectedEmployee(emp);
    setActiveModal('view');
  };

  return (
    <div id="employee_view_module" className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Employee Registry</h2>
          <p className="text-xs text-slate-500">Corporate personnel master directory ({filteredEmployees.length} records found)</p>
        </div>
        {!isEmployeeRole && (
          <div className="flex gap-2 w-full sm:w-auto shrink-0">
            <button
              onClick={() => setShowImportWizard(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-300 transition cursor-pointer"
            >
              <Upload className="h-4 w-4" /> Import CSV
            </button>
            <button
              onClick={handleExportCSV}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-300 transition cursor-pointer"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <button
              onClick={openAddModal}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Employee
            </button>
          </div>
        )}
      </div>

      {/* CSV Import Wizard Popover */}
      {showImportWizard && (
        <div className="p-5 bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700 rounded-xl space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold text-amber-900 dark:text-amber-300">Roster Import Utility</h4>
            <button onClick={() => { setShowImportWizard(false); setCsvPreview([]); }} className="text-gray-400 hover:text-gray-600">
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-xs text-amber-800 dark:text-slate-400 leading-relaxed">
            Upload an HR roster as a standard comma-separated document. Column sequence expectation: <br />
            <code className="bg-white/70 dark:bg-slate-950 px-1 rounded text-[10px] font-mono">FirstName, LastName, Email, Phone, Department, Designation, Salary</code>
          </p>
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <input
              type="file"
              accept=".csv"
              onChange={handleCsvFileChange}
              className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-slate-700 dark:file:text-slate-200"
            />
            {csvPreview.length > 0 && (
              <button
                onClick={executeImport}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition"
              >
                Execute Import ({csvPreview.length - 1} rows)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Search, Filter, Sort Controls */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-100 dark:border-slate-700/60 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Main search input with targeted category selection */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="Search directory records..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {/* Search target selector */}
            <select
              value={searchField}
              onChange={(e) => setSearchField(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-lg text-xs text-gray-700 dark:text-gray-300 focus:outline-none"
            >
              <option value="all">Search All Fields</option>
              <option value="name">Name Only</option>
              <option value="email">Email Only</option>
              <option value="designation">Designation Only</option>
            </select>

            {/* Department Filter */}
            <select
              value={selectedDept}
              onChange={(e) => { setSelectedDept(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-lg text-xs text-gray-700 dark:text-gray-300 focus:outline-none"
            >
              <option value="All">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-lg text-xs text-gray-700 dark:text-gray-300 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="On Leave">On Leave</option>
            </select>

            {/* Employment Type Filter */}
            <select
              value={selectedEmpType}
              onChange={(e) => { setSelectedEmpType(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-lg text-xs text-gray-700 dark:text-gray-300 focus:outline-none"
            >
              <option value="All">All Job Types</option>
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
              <option value="Contract">Contract</option>
              <option value="Intern">Intern</option>
            </select>
          </div>
        </div>
      </div>

      {/* Roster Data Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                <th onClick={() => handleSort('id')} className="p-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800 select-none">
                  <div className="flex items-center gap-1">ID <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th onClick={() => handleSort('lastName')} className="p-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800 select-none">
                  <div className="flex items-center gap-1">Name <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th className="p-4">Contact</th>
                <th className="p-4">Department & Designation</th>
                <th onClick={() => handleSort('status')} className="p-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800 select-none">
                  <div className="flex items-center gap-1">Status <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th onClick={() => handleSort('joiningDate')} className="p-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800 select-none">
                  <div className="flex items-center gap-1">Joined <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-sm">
              {paginatedEmployees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    No employee records match the filter query.
                  </td>
                </tr>
              ) : (
                paginatedEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-900/40 transition">
                    <td className="p-4 font-mono font-bold text-xs text-blue-600 dark:text-blue-400">
                      {emp.id}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={emp.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100&h=100'}
                          alt={emp.firstName}
                          className="h-9 w-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                        />
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white leading-tight">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <span className="text-[10px] bg-slate-100 dark:bg-slate-700/80 text-gray-600 dark:text-gray-300 px-1.5 py-0.5 rounded font-medium mt-1 inline-block">
                            {emp.employmentType}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="text-xs text-gray-800 dark:text-gray-300 font-medium">{emp.email}</p>
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5">{emp.phone}</p>
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-gray-900 dark:text-white text-xs">{emp.designation}</p>
                      <p className="text-[10px] text-blue-500 dark:text-blue-400 uppercase font-bold tracking-wide mt-0.5">{emp.department}</p>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        emp.status === 'Active'
                          ? 'bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400'
                          : emp.status === 'On Leave'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                          : 'bg-red-100 text-red-700 dark:bg-red-950/20 dark:text-red-400'
                      }`}>
                        <span className={`h-1 w-1 rounded-full ${emp.status === 'Active' ? 'bg-green-500' : emp.status === 'On Leave' ? 'bg-amber-500' : 'bg-red-500'}`}></span>
                        {emp.status}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-xs text-gray-500 dark:text-gray-400">
                      {emp.joiningDate}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex gap-1 justify-end">
                        <button
                          onClick={() => openViewModal(emp)}
                          className="p-1.5 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                          title="View Profile Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {!isEmployeeRole && (
                          <>
                            <button
                              onClick={() => openEditModal(emp)}
                              className="p-1.5 text-gray-500 hover:text-green-600 dark:hover:text-green-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                              title="Edit Record"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            {session.role === 'ADMIN' && (
                              <button
                                onClick={() => {
                                  if (confirm(`Are you sure you want to permanently delete Employee ${emp.firstName} ${emp.lastName}? This operation will trigger Hibernate Cascade deletions in the simulated database.`)) {
                                    onDeleteEmployee(emp.id);
                                  }
                                }}
                                className="p-1.5 text-gray-500 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                                title="Delete Record"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        <div className="p-4 bg-gray-50 dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 flex justify-between items-center text-xs font-medium text-gray-500">
          <span>Page {currentPage} of {totalPages} ({filteredEmployees.length} total rows)</span>
          <div className="flex gap-1">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="p-1.5 border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 rounded disabled:opacity-45 transition cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="p-1.5 border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 rounded disabled:opacity-45 transition cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal Overlay */}
      {(activeModal === 'add' || activeModal === 'edit') && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full p-6 border border-gray-100 dark:border-slate-700 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-700 pb-3">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                {activeModal === 'add' ? 'Create New Employee Profile' : `Modify Profile of ${selectedEmployee?.firstName}`}
              </h3>
              <button onClick={() => setActiveModal('none')} className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-300">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* First Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">First Name *</label>
                <input
                  type="text"
                  value={formData.firstName || ''}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                />
                {formErrors.firstName && <span className="text-[10px] text-red-500 font-medium">{formErrors.firstName}</span>}
              </div>

              {/* Last Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Last Name *</label>
                <input
                  type="text"
                  value={formData.lastName || ''}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                />
                {formErrors.lastName && <span className="text-[10px] text-red-500 font-medium">{formErrors.lastName}</span>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Corporate Email *</label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                />
                {formErrors.email && <span className="text-[10px] text-red-500 font-medium">{formErrors.email}</span>}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Corporate Phone *</label>
                <input
                  type="text"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                />
                {formErrors.phone && <span className="text-[10px] text-red-500 font-medium">{formErrors.phone}</span>}
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Department *</label>
                <select
                  value={formData.department || 'Engineering'}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>

              {/* Designation */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Designation/Title *</label>
                <input
                  type="text"
                  value={formData.designation || ''}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  placeholder="e.g. Senior Java Engineer"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                />
                {formErrors.designation && <span className="text-[10px] text-red-500 font-medium">{formErrors.designation}</span>}
              </div>

              {/* Salary */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Annual Salary ($) *</label>
                <input
                  type="number"
                  value={formData.salary || 0}
                  onChange={(e) => setFormData({ ...formData, salary: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                />
                {formErrors.salary && <span className="text-[10px] text-red-500 font-medium">{formErrors.salary}</span>}
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Employment Status *</label>
                <select
                  value={formData.status || 'Active'}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>

              {/* Employment Type */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Employment Type *</label>
                <select
                  value={formData.employmentType || 'Full-Time'}
                  onChange={(e) => setFormData({ ...formData, employmentType: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Contract">Contract</option>
                  <option value="Intern">Intern</option>
                </select>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dateOfBirth || ''}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                />
              </div>

              {/* Photo Upload (Simulated URL picker or drag-drop) */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Avatar Photo Url (or Drag-Drop Simulation)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.photoUrl || ''}
                    onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, photoUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=200&h=200' })}
                    className="px-3 py-2 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 text-xs text-gray-700 dark:text-gray-200 rounded"
                  >
                    Simulate Upload
                  </button>
                </div>
              </div>

              {/* Address */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Primary Address</label>
                <input
                  type="text"
                  value={formData.address || ''}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                />
              </div>

              {/* City, State, Country */}
              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city || ''}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">State</label>
                  <input
                    type="text"
                    value={formData.state || ''}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Country</label>
                  <input
                    type="text"
                    value={formData.country || ''}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                  />
                </div>
              </div>

              {/* Emergency Contact */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Emergency Contact Name</label>
                <input
                  type="text"
                  value={formData.emergencyContactName || ''}
                  onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Emergency Contact Phone</label>
                <input
                  type="text"
                  value={formData.emergencyContactPhone || ''}
                  onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                />
              </div>

              {/* Buttons */}
              <div className="sm:col-span-2 flex justify-end gap-2 border-t border-gray-100 dark:border-slate-700 pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => setActiveModal('none')}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-600 text-slate-500 rounded text-sm font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-sm transition"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Profile Modal Overlay */}
      {activeModal === 'view' && selectedEmployee && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-xl w-full p-6 border border-gray-100 dark:border-slate-700 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-700 pb-3">
              <span className="text-[10px] uppercase font-mono bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded font-bold">
                Profile Worksheet ID: {selectedEmployee.id}
              </span>
              <button onClick={() => setActiveModal('none')} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Profile Avatar Card */}
            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-800">
              <img
                src={selectedEmployee.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100&h=100'}
                alt={selectedEmployee.firstName}
                className="h-20 w-20 rounded-xl object-cover border-2 border-white dark:border-slate-800 shadow"
              />
              <div className="text-center sm:text-left space-y-1">
                <h4 className="text-lg font-bold text-gray-900 dark:text-white">{selectedEmployee.firstName} {selectedEmployee.lastName}</h4>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wider">{selectedEmployee.department} — {selectedEmployee.designation}</p>
                <div className="flex justify-center sm:justify-start gap-1.5 mt-2">
                  <span className="text-[10px] font-mono bg-white dark:bg-slate-700 text-gray-500 dark:text-gray-300 border border-slate-200 dark:border-slate-600 px-1.5 py-0.5 rounded uppercase">
                    {selectedEmployee.employmentType}
                  </span>
                  <span className="text-[10px] font-mono bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/30 px-1.5 py-0.5 rounded uppercase">
                    {selectedEmployee.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Structured details list */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-900">
                <span className="text-[10px] font-mono uppercase text-slate-400">Email Address</span>
                <p className="font-semibold text-gray-900 dark:text-white truncate">{selectedEmployee.email}</p>
              </div>

              <div className="space-y-1 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-900">
                <span className="text-[10px] font-mono uppercase text-slate-400">Phone Connection</span>
                <p className="font-semibold text-gray-900 dark:text-white">{selectedEmployee.phone}</p>
              </div>

              <div className="space-y-1 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-900">
                <span className="text-[10px] font-mono uppercase text-slate-400">Date of Birth</span>
                <p className="font-semibold text-gray-900 dark:text-white">{selectedEmployee.dateOfBirth}</p>
              </div>

              <div className="space-y-1 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-900">
                <span className="text-[10px] font-mono uppercase text-slate-400">Joining Date</span>
                <p className="font-semibold text-gray-900 dark:text-white">{selectedEmployee.joiningDate}</p>
              </div>

              <div className="space-y-1 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-900">
                <span className="text-[10px] font-mono uppercase text-slate-400">Base Salary (Annual)</span>
                <p className="font-semibold text-green-600 font-mono text-sm">${selectedEmployee.salary.toLocaleString()}</p>
              </div>

              <div className="space-y-1 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-900">
                <span className="text-[10px] font-mono uppercase text-slate-400">Work Location</span>
                <p className="font-semibold text-gray-900 dark:text-white">{selectedEmployee.city}, {selectedEmployee.state}</p>
              </div>

              <div className="col-span-2 space-y-1 p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-900">
                <span className="text-[10px] font-mono uppercase text-slate-400">Emergency Protocol Contact</span>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {selectedEmployee.emergencyContactName} | <span className="font-mono text-[11px] text-gray-500">{selectedEmployee.emergencyContactPhone}</span>
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-gray-100 dark:border-slate-700 pt-3">
              <button
                onClick={() => setActiveModal('none')}
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-850 text-white rounded text-xs font-semibold"
              >
                Close worksheet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
