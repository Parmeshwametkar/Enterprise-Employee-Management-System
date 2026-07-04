import React, { useState } from 'react';
import { Code2, Folder, FileCode, Check, Copy, Download, Layers, ShieldCheck, Database, HardDrive, Cpu } from 'lucide-react';
import { sourceFiles } from '../data/sourceCode';
import { SourceFile } from '../types';

export default function ArchitectView() {
  const [selectedFile, setSelectedFile] = useState<SourceFile>(sourceFiles[0]);
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadAll = () => {
    // Generate a single master blueprint ZIP or aggregated setup package text download.
    const aggregatedContent = sourceFiles.map(file => {
      return `==================================================\nFILE: ${file.path}\n==================================================\n\n${file.content}\n\n`;
    }).join('\n');

    const element = document.createElement("a");
    const file = new Blob([aggregatedContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = "Spring_Boot_MySQL_Docker_Source_Bundle.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    alert('Enterprise Java Stack source bundle generated! Click OK to save Spring_Boot_MySQL_Docker_Source_Bundle.txt which includes all 10 layered files.');
  };

  const getLanguageColor = (lang: string) => {
    switch (lang) {
      case 'java': return 'text-amber-500';
      case 'sql': return 'text-sky-400';
      case 'dockerfile': return 'text-blue-500';
      case 'yaml': return 'text-emerald-500';
      case 'xml': return 'text-indigo-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div id="architect_workspace" className="space-y-6">
      {/* Workspace Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-amber-500" />
            <h2 className="text-xl font-bold font-sans tracking-tight">Enterprise Architect Workspace</h2>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
            Inspect, audit, and copy the production-ready Java 21 & Spring Boot 3 enterprise code package designed for this HRMS workstation.
          </p>
        </div>
        <button
          onClick={handleDownloadAll}
          className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 rounded-lg text-xs font-bold transition shadow-md cursor-pointer shrink-0"
        >
          <Download className="h-4 w-4" /> Download All Source Codes
        </button>
      </div>

      {/* Layered Architectural Blueprint Map */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Layer 1: Security/Controller */}
        <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 shadow-xs flex items-center gap-3">
          <div className="h-10 w-10 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-lg flex items-center justify-center shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-mono text-slate-400">Security Gate</span>
            <p className="text-xs font-bold text-gray-900 dark:text-white leading-tight">Spring Security & JWT</p>
            <p className="text-[9px] text-slate-500">BCrypt / Auth Filter</p>
          </div>
        </div>

        {/* Layer 2: API Endpoints */}
        <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 shadow-xs flex items-center gap-3">
          <div className="h-10 w-10 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center shrink-0">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-mono text-slate-400">Controller Layer</span>
            <p className="text-xs font-bold text-gray-900 dark:text-white leading-tight">Spring MVC Rest API</p>
            <p className="text-[9px] text-slate-500">JSON DTO Payload Mappings</p>
          </div>
        </div>

        {/* Layer 3: Services */}
        <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 shadow-xs flex items-center gap-3">
          <div className="h-10 w-10 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg flex items-center justify-center shrink-0">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-mono text-slate-400">Business Logic</span>
            <p className="text-xs font-bold text-gray-900 dark:text-white leading-tight">Service Layer (SL)</p>
            <p className="text-[9px] text-slate-500">Transaction Management</p>
          </div>
        </div>

        {/* Layer 4: Databases */}
        <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 shadow-xs flex items-center gap-3">
          <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center shrink-0">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-mono text-slate-400">ORM & Database</span>
            <p className="text-xs font-bold text-gray-900 dark:text-white leading-tight">Spring Data JPA / MySQL 8</p>
            <p className="text-[9px] text-slate-500">Hibernate Entity / Indexes</p>
          </div>
        </div>
      </div>

      {/* Main interactive IDE Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Side: Tree Files Explorer */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col h-[600px] overflow-y-auto">
          <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
            <Folder className="h-4 w-4 text-slate-500" />
            <span>Filesystem Tree</span>
          </div>

          <div className="space-y-4 flex-1">
            {/* Root Structure Folder */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-600 uppercase font-bold tracking-wider block font-mono">WORKSPACE ROOT</span>
              {sourceFiles.map((file) => {
                const isSelected = selectedFile.path === file.path;
                return (
                  <button
                    key={file.path}
                    onClick={() => setSelectedFile(file)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded text-[11px] font-mono leading-tight cursor-pointer transition ${
                      isSelected
                        ? 'bg-slate-800 text-amber-400 border-l-2 border-amber-500'
                        : 'text-slate-400 hover:bg-slate-850 hover:text-slate-200'
                    }`}
                  >
                    <FileCode className={`h-4 w-4 shrink-0 ${getLanguageColor(file.language)}`} />
                    <span className="truncate text-left">{file.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: High-fidelity Code Viewer with Copy options */}
        <div className="lg:col-span-3 bg-slate-950 border border-slate-800 rounded-xl flex flex-col h-[600px] overflow-hidden">
          {/* Header Controls */}
          <div className="bg-slate-900 border-b border-slate-800 px-5 py-3 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400 font-bold truncate">PATH: <span className="text-slate-500">{selectedFile.path}</span></span>
            
            <div className="flex gap-2 shrink-0">
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded text-[11px] transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-green-500" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy Code
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Syntax Highlighted Code Viewer Body */}
          <div className="flex-1 overflow-auto p-5 font-mono text-xs text-slate-300 leading-relaxed select-text">
            <pre className="whitespace-pre">
              <code>{selectedFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
