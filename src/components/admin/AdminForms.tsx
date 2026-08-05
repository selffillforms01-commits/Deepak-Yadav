import React, { useState } from 'react';
import {
  ClipboardList,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Printer,
  Download,
  X,
  FileCheck2,
  AlertCircle,
  User,
  ShieldCheck,
  Building,
  Calendar,
  Wrench
} from 'lucide-react';
import { adminStore } from './adminStore';
import { AdminFormRecord, FormStatus } from './AdminTypes';

interface AdminFormsProps {
  darkMode: boolean;
}

export const AdminForms: React.FC<AdminFormsProps> = ({ darkMode }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedForm, setSelectedForm] = useState<AdminFormRecord | null>(null);
  const [reviewModalForm, setReviewModalForm] = useState<AdminFormRecord | null>(null);
  const [reviewAction, setReviewAction] = useState<'Approve' | 'Reject'>('Approve');
  const [remarks, setRemarks] = useState('');

  const forms = adminStore.getForms();

  const filteredForms = forms
    .filter((f) => {
      const matchesSearch =
        f.formNumber.toLowerCase().includes(search.toLowerCase()) ||
        f.applicantName.toLowerCase().includes(search.toLowerCase()) ||
        f.serviceTitle.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'All' || f.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const timeA = new Date(a.submissionDate).getTime() || 0;
      const timeB = new Date(b.submissionDate).getTime() || 0;
      return timeB - timeA;
    });

  const handleProcessReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewModalForm) return;

    const newStatus: FormStatus = reviewAction === 'Approve' ? 'Approved' : 'Rejected';
    adminStore.updateFormStatus(reviewModalForm.id, newStatus, remarks, 'Super Admin');

    setReviewModalForm(null);
    setRemarks('');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-100 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-cyan-400" />
            <span>Submitted Form Applications</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review citizen application submissions, verify attached proof documents, approve or reject with remarks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-bold rounded-xl">
            Total Submissions: {forms.length}
          </span>
        </div>
      </div>

      {/* Filter & Search */}
      <div
        className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
          darkMode ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search Application #, Applicant or Service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 text-xs rounded-xl border outline-none font-medium ${
              darkMode
                ? 'bg-[#1C2541] border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-amber-500'
                : 'bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-blue-600'
            }`}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-400">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`px-3 py-2 text-xs rounded-xl border outline-none font-bold cursor-pointer ${
              darkMode ? 'bg-[#1C2541] border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            <option value="All">All Applications</option>
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Applications Table / Empty State */}
      {filteredForms.length === 0 ? (
        <div
          className={`p-12 text-center rounded-2xl border ${
            darkMode ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <ClipboardList className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-200">No Forms Submitted</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {search || statusFilter !== 'All'
              ? 'No application forms match your current search or status filter.'
              : 'There are no active form application submissions in the system.'}
          </p>
        </div>
      ) : (
        <div
          className={`rounded-2xl border overflow-hidden shadow-sm ${
            darkMode ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  className={`border-b uppercase tracking-wider font-bold text-[10px] ${
                    darkMode ? 'bg-[#1C2541] border-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <th className="p-3.5 pl-5">App Number</th>
                  <th className="p-3.5">Service Title</th>
                  <th className="p-3.5">Applicant Name</th>
                  <th className="p-3.5">Submission Date</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {filteredForms.map((f) => (
                  <tr
                    key={f.id}
                    className={`transition-colors ${
                      darkMode ? 'hover:bg-[#1C2541]/50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="p-3.5 pl-5 font-bold font-mono text-amber-400">{f.formNumber}</td>
                    <td className="p-3.5 font-bold text-slate-200">{f.serviceTitle}</td>
                    <td className="p-3.5 font-medium text-slate-300">
                      <div>
                        <p className="font-bold text-slate-100">{f.applicantName}</p>
                        <p className="text-[11px] text-slate-400">{f.applicantEmail}</p>
                      </div>
                    </td>
                    <td className="p-3.5 text-slate-400 text-[11px]">{f.submissionDate}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded-full ${
                          f.status === 'Approved'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : f.status === 'Rejected'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : f.status === 'Under Review'
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {f.status}
                      </span>
                    </td>
                    <td className="p-3.5 pr-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedForm(f)}
                          title="View Application Details"
                          className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => {
                            const staffList = adminStore.getMaintenanceStaff();
                            if (staffList.length === 0) {
                              alert('No Maintenance Staff account found! Please create a Maintenance Staff member in Admin Control Panel first.');
                              return;
                            }
                            const primaryStaff = staffList[0];
                            adminStore.bulkAssignMaintenanceTasks(
                              [`TASK-F-${f.id}`],
                              primaryStaff.id,
                              primaryStaff.name,
                              'Sent to Maintenance from Forms Queue'
                            );
                            alert(`Form #${f.formNumber} assigned to ${primaryStaff.name} with remark "Sent to Maintenance"!`);
                          }}
                          title="Send to Maintenance (Assign to Staff)"
                          className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 cursor-pointer"
                        >
                          <Wrench className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => {
                            setReviewModalForm(f);
                            setReviewAction('Approve');
                          }}
                          title="Approve Application"
                          className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => {
                            setReviewModalForm(f);
                            setReviewAction('Reject');
                          }}
                          title="Reject Application"
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Details View Modal */}
      {selectedForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div
            className={`w-full max-w-2xl rounded-2xl border p-6 space-y-5 shadow-2xl ${
              darkMode ? 'bg-[#0B132B] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-sm text-amber-400 flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5" /> Official Application #{selectedForm.formNumber}
                </h3>
                <p className="text-xs text-slate-400">Service: {selectedForm.serviceTitle}</p>
              </div>
              <button onClick={() => setSelectedForm(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800">
                  <span className="text-slate-400 font-bold block mb-1">Applicant Name</span>
                  <p className="font-bold text-slate-100 text-sm">{selectedForm.applicantName}</p>
                  <p className="text-slate-400 text-[11px]">{selectedForm.applicantEmail}</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800">
                  <span className="text-slate-400 font-bold block mb-1">Application Status</span>
                  <span
                    className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full ${
                      selectedForm.status === 'Approved'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : selectedForm.status === 'Rejected'
                        ? 'bg-rose-500/20 text-rose-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {selectedForm.status}
                  </span>
                  <p className="text-[10px] text-slate-400 mt-1">Submitted: {selectedForm.submissionDate}</p>
                </div>
              </div>

              {selectedForm.remarks && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300">
                  <span className="font-bold block mb-1">Review Remarks</span>
                  <p>{selectedForm.remarks}</p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={handlePrint}
                className="px-3.5 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print Application
              </button>

              <button
                onClick={() => setSelectedForm(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approve / Reject Modal */}
      {reviewModalForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleProcessReview}
            className={`w-full max-w-md rounded-2xl border p-6 space-y-4 shadow-2xl ${
              darkMode ? 'bg-[#0B132B] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-slate-100">
                {reviewAction === 'Approve' ? 'Approve Application' : 'Reject Application'} #{reviewModalForm.formNumber}
              </h3>
              <button
                type="button"
                onClick={() => setReviewModalForm(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-400">
                Applying review decision for applicant <strong className="text-slate-200">{reviewModalForm.applicantName}</strong> ({reviewModalForm.serviceTitle}).
              </p>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Official Remarks / Reason {reviewAction === 'Reject' && <span className="text-rose-400">*</span>}
                </label>
                <textarea
                  rows={3}
                  placeholder={
                    reviewAction === 'Approve'
                      ? 'Verified proof documents and applicant eligibility. Approved.'
                      : 'Provide explicit rejection reason (e.g. illegible signature or invalid Aadhaar proof).'
                  }
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] outline-none text-slate-100 font-medium resize-none"
                  required={reviewAction === 'Reject'}
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewModalForm(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-4 py-2 font-bold text-xs rounded-xl cursor-pointer ${
                  reviewAction === 'Approve'
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-slate-950'
                    : 'bg-rose-500 hover:bg-rose-600 text-white'
                }`}
              >
                Confirm {reviewAction}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
