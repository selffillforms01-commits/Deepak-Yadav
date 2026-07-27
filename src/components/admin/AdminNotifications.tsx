import React, { useState } from 'react';
import {
  Bell,
  Plus,
  Search,
  Send,
  Calendar,
  Trash2,
  Edit3,
  Users,
  AlertTriangle,
  X,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';
import { adminStore } from './adminStore';
import { AdminNotificationRecord } from './AdminTypes';

interface AdminNotificationsProps {
  darkMode: boolean;
}

export const AdminNotifications: React.FC<AdminNotificationsProps> = ({ darkMode }) => {
  const [search, setSearch] = useState('');
  const [modalNotif, setModalNotif] = useState<Partial<AdminNotificationRecord> | null>(null);

  const notifications = adminStore.getNotifications();

  const filteredNotifs = notifications.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.message.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this notification broadcast?')) {
      adminStore.deleteNotification(id);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalNotif?.title || !modalNotif.message) return;

    const record: AdminNotificationRecord = {
      id: modalNotif.id || `NTF-${Date.now().toString().slice(-4)}`,
      title: modalNotif.title,
      message: modalNotif.message,
      targetAudience: modalNotif.targetAudience || 'All Users',
      priority: modalNotif.priority || 'Medium',
      scheduledDate: modalNotif.scheduledDate,
      sentDate: new Date().toISOString().split('T')[0],
      status: modalNotif.scheduledDate ? 'Scheduled' : 'Sent',
      createdBy: 'Super Admin',
    };

    adminStore.saveNotification(record);
    setModalNotif(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-100 flex items-center gap-2">
            <Bell className="w-6 h-6 text-amber-400" />
            <span>Broadcast Notifications</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Dispatch announcements, system updates, and SMS/Email alerts to registered citizens.
          </p>
        </div>

        <button
          onClick={() =>
            setModalNotif({
              title: '',
              message: '',
              targetAudience: 'All Users',
              priority: 'High',
            })
          }
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Send className="w-4 h-4" />
          <span>Create Notification</span>
        </button>
      </div>

      {/* Search Bar */}
      <div
        className={`p-4 rounded-2xl border flex items-center gap-3 ${
          darkMode ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search notifications by title or message..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`w-full text-xs outline-none bg-transparent font-medium ${
            darkMode ? 'text-slate-100 placeholder:text-slate-500' : 'text-slate-800 placeholder:text-slate-400'
          }`}
        />
      </div>

      {/* List / Empty State */}
      {filteredNotifs.length === 0 ? (
        <div
          className={`p-12 text-center rounded-2xl border ${
            darkMode ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <Bell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-200">No Notifications Sent</h3>
          <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto mb-4">
            You haven't broadcasted any notification alerts yet. Click below to compose an alert for portal users.
          </p>
          <button
            onClick={() =>
              setModalNotif({
                title: 'Aadhaar Verification Required',
                message: 'All portal users are advised to verify their Aadhaar identity proof in Profile settings before applying.',
                targetAudience: 'All Users',
                priority: 'High',
              })
            }
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl cursor-pointer"
          >
            + Create Sample Broadcast Alert
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifs.map((n) => (
            <div
              key={n.id}
              className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-amber-500/40 ${
                darkMode ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 text-[10px] font-black rounded-full ${
                      n.priority === 'High'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {n.priority} Priority
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-500/20 text-blue-300 rounded-full">
                    {n.targetAudience}
                  </span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {n.sentDate}
                  </span>
                </div>

                <h3 className="font-black text-sm text-slate-100">{n.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{n.message}</p>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => setModalNotif(n)}
                  className="p-2 text-amber-400 hover:bg-amber-500/10 rounded-xl cursor-pointer"
                  title="Edit Notification"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(n.id)}
                  className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-xl cursor-pointer"
                  title="Delete Notification"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalNotif && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className={`w-full max-w-lg rounded-2xl border p-6 space-y-4 shadow-2xl ${
              darkMode ? 'bg-[#0B132B] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-amber-400 flex items-center gap-2">
                <Send className="w-4 h-4" /> Compose Broadcast Alert
              </h3>
              <button
                type="button"
                onClick={() => setModalNotif(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Notification Title</label>
                <input
                  type="text"
                  placeholder="e.g. Server Maintenance Notice or Application Approval Alert"
                  value={modalNotif.title || ''}
                  onChange={(e) => setModalNotif({ ...modalNotif, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] outline-none text-slate-100 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Message Content</label>
                <textarea
                  rows={4}
                  placeholder="Type official notification message to be sent via portal & email..."
                  value={modalNotif.message || ''}
                  onChange={(e) => setModalNotif({ ...modalNotif, message: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] outline-none text-slate-100 font-medium resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Target Audience</label>
                  <select
                    value={modalNotif.targetAudience || 'All Users'}
                    onChange={(e) => setModalNotif({ ...modalNotif, targetAudience: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] outline-none text-slate-100 font-medium cursor-pointer"
                  >
                    <option value="All Users">All Registered Users</option>
                    <option value="Selected Users">Selected Users</option>
                    <option value="Admins Only">Admins Only</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Priority</label>
                  <select
                    value={modalNotif.priority || 'Medium'}
                    onChange={(e) => setModalNotif({ ...modalNotif, priority: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] outline-none text-slate-100 font-medium cursor-pointer"
                  >
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low Priority</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalNotif(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold text-xs cursor-pointer flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Broadcast Now
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
