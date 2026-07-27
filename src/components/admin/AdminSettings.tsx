import React, { useState } from 'react';
import {
  Settings,
  Shield,
  Mail,
  Bell,
  Database,
  Lock,
  Terminal,
  Save,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Power,
  Image as ImageIcon
} from 'lucide-react';
import { adminStore } from './adminStore';
import { AdminSystemSettings } from './AdminTypes';

interface AdminSettingsProps {
  darkMode: boolean;
  onLogoChange?: (url: string) => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ darkMode, onLogoChange }) => {
  const settings = adminStore.getSettings();
  const [formData, setFormData] = useState<AdminSystemSettings>(settings);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [backupTriggered, setBackupTriggered] = useState(false);

  const logs = adminStore.getLogs();

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    adminStore.updateSettings(formData);
    if (onLogoChange && formData.appLogoUrl) {
      onLogoChange(formData.appLogoUrl);
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleTriggerBackup = () => {
    setBackupTriggered(true);
    adminStore.addLog('System', 'Triggered automated full system database backup');
    adminStore.updateSettings({ lastBackupTimestamp: new Date().toISOString() });
    setTimeout(() => setBackupTriggered(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-100 flex items-center gap-2">
            <Settings className="w-6 h-6 text-blue-400" />
            <span>Portal Settings & System Configurations</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure application branding, SMTP mailer credentials, security parameters, database backups, and maintenance mode.
          </p>
        </div>

        <button
          onClick={handleSaveSettings}
          className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>Save System Settings</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" /> System configurations saved successfully!
        </div>
      )}

      {/* Main Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Application Settings */}
        <div className="p-6 rounded-2xl border bg-[#0B132B] border-slate-800 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800 text-amber-400 font-bold text-sm">
            <ImageIcon className="w-4 h-4" /> General Application Settings
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Application Name</label>
              <input
                type="text"
                value={formData.appName}
                onChange={(e) => setFormData({ ...formData, appName: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] text-slate-100 font-bold outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Official Portal Logo URL</label>
              <input
                type="text"
                value={formData.appLogoUrl}
                onChange={(e) => setFormData({ ...formData, appLogoUrl: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] text-slate-100 font-bold outline-none"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Logo asset displayed on login screens, headers, and official PDF form printouts.
              </p>
            </div>
          </div>
        </div>

        {/* Maintenance Mode & Database Backup */}
        <div className="p-6 rounded-2xl border bg-[#0B132B] border-slate-800 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800 text-rose-400 font-bold text-sm">
            <Power className="w-4 h-4" /> Maintenance & Database Operations
          </div>

          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-200">Maintenance Mode</p>
                <p className="text-[10px] text-slate-400">Restrict citizen portal access during system patches.</p>
              </div>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, maintenanceMode: !formData.maintenanceMode })}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  formData.maintenanceMode
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {formData.maintenanceMode ? 'Maintenance ON' : 'Maintenance OFF'}
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-200">Instant Database Snapshot</p>
                <p className="text-[10px] text-slate-400">
                  Last Backup: {formData.lastBackupTimestamp ? new Date(formData.lastBackupTimestamp).toLocaleString() : 'Never'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleTriggerBackup}
                disabled={backupTriggered}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1.5"
              >
                <Database className="w-3.5 h-3.5" />
                {backupTriggered ? 'Backing up...' : 'Backup Now'}
              </button>
            </div>
          </div>
        </div>

        {/* SMTP Email Server Configuration */}
        <div className="p-6 rounded-2xl border bg-[#0B132B] border-slate-800 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800 text-blue-400 font-bold text-sm">
            <Mail className="w-4 h-4" /> SMTP Email Server Configurations
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-300 mb-1">SMTP Host</label>
                <input
                  type="text"
                  value={formData.smtpHost}
                  onChange={(e) => setFormData({ ...formData, smtpHost: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] text-slate-100 font-medium outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1">Port</label>
                <input
                  type="text"
                  value={formData.smtpPort}
                  onChange={(e) => setFormData({ ...formData, smtpPort: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] text-slate-100 font-medium outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">System Notification Email</label>
              <input
                type="email"
                value={formData.smtpEmail}
                onChange={(e) => setFormData({ ...formData, smtpEmail: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] text-slate-100 font-medium outline-none"
              />
            </div>
          </div>
        </div>

        {/* System Logs */}
        <div className="p-6 rounded-2xl border bg-[#0B132B] border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-emerald-400 font-bold text-sm">
            <span className="flex items-center gap-2">
              <Terminal className="w-4 h-4" /> Audit Logs & Security Telemetry
            </span>
            <button
              onClick={() => adminStore.clearLogs()}
              className="text-[10px] text-slate-400 hover:text-rose-400 font-bold cursor-pointer"
            >
              Clear Logs
            </button>
          </div>

          <div className="h-44 overflow-y-auto space-y-2 pr-1 font-mono text-[11px]">
            {logs.length === 0 ? (
              <p className="text-slate-500 py-6 text-center">No audit logs recorded yet.</p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="p-2 rounded-lg bg-[#1C2541]/70 border border-slate-800/80 text-slate-300">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                    <span className="text-amber-400 font-bold">[{log.category}]</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-slate-200">{log.details}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
