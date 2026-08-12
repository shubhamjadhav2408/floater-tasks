import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Copy, Download, Upload, Check, FileText } from 'lucide-react';
import { Task } from '../types';
import { copyTasksAsPlainText } from '../utils/taskUtils';

interface ExportImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  onImportTasks: (importedTasks: Task[]) => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  isOpen,
  onClose,
  tasks,
  onImportTasks,
}) => {
  const [copied, setCopied] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);

  if (!isOpen) return null;

  const handleCopyText = () => {
    const text = copyTasksAsPlainText(tasks);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(tasks, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `floater_tasks_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImport = () => {
    setImportError('');
    setImportSuccess(false);
    try {
      if (!importJson.trim()) return;
      const parsed = JSON.parse(importJson);
      if (!Array.isArray(parsed)) {
        setImportError('Invalid JSON format: expected an array of tasks.');
        return;
      }
      onImportTasks(parsed);
      setImportSuccess(true);
      setImportJson('');
      setTimeout(() => {
        setImportSuccess(false);
        onClose();
      }, 1500);
    } catch {
      setImportError('Failed to parse JSON string. Please check the content.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-blue-500" />
            <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-base">
              Export & Backup Tasks
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* Export Actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={handleCopyText}
              className="flex items-center justify-center gap-2 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 rounded-xl font-semibold text-slate-700 dark:text-slate-200 transition-all"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4 text-blue-500" />}
              {copied ? 'Copied Text!' : 'Copy Plain Text'}
            </button>

            <button
              onClick={handleDownloadJson}
              className="flex items-center justify-center gap-2 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 rounded-xl font-semibold text-slate-700 dark:text-slate-200 transition-all"
            >
              <Download className="h-4 w-4 text-emerald-500" />
              Download JSON
            </button>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
            <span className="flex-shrink mx-3 text-slate-400 font-medium text-[10px] uppercase">
              Restore / Import
            </span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
          </div>

          {/* Import Area */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Paste JSON Data to Import
            </label>
            <textarea
              rows={3}
              placeholder='Paste exported JSON tasks array here...'
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              className="w-full p-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {importError && <p className="text-red-500 text-[11px] mt-1 font-medium">{importError}</p>}
            {importSuccess && (
              <p className="text-emerald-500 text-[11px] mt-1 font-medium flex items-center gap-1">
                <Check className="h-3.5 w-3.5" /> Successfully restored tasks!
              </p>
            )}

            <button
              onClick={handleImport}
              disabled={!importJson.trim()}
              className="mt-2.5 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl disabled:opacity-40 transition-colors flex items-center justify-center gap-1.5"
            >
              <Upload className="h-4 w-4" /> Import Tasks
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
