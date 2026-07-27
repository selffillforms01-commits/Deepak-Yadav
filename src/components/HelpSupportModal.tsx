import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, HelpCircle, PhoneCall, Mail, Clock, Send, CheckCircle2, Headphones } from 'lucide-react';
import { SupportTicketForm } from '../types';

interface HelpSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpSupportModal: React.FC<HelpSupportModalProps> = ({ isOpen, onClose }) => {
  const [form, setForm] = useState<SupportTicketForm>({
    name: '',
    email: '',
    issueType: 'login-issue',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 700);
  };

  const handleDone = () => {
    setSubmitted(false);
    setForm({ name: '', email: '', issueType: 'login-issue', message: '' });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-lg bg-white rounded-[16px] shadow-2xl border border-slate-100 overflow-hidden my-8"
        >
          {/* Header */}
          <div className="px-6 py-5 bg-gradient-to-r from-[#0B3B8C] to-[#07265E] text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-xl">
                <Headphones className="w-5 h-5 text-[#E5A100]" />
              </div>
              <div>
                <h3 className="text-base font-bold">Helpdesk & Portal Support</h3>
                <p className="text-xs text-blue-100">Self Fill Forms Administrator Assistance</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Direct Contact Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3.5 bg-blue-50/60 border border-blue-100 rounded-xl flex items-start gap-3">
                <div className="p-2 bg-[#0B3B8C] text-white rounded-lg shrink-0">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Toll-Free Helpline</div>
                  <div className="text-xs font-bold text-[#0B3B8C]">1800-111-SFF (733)</div>
                </div>
              </div>

              <div className="p-3.5 bg-amber-50/60 border border-amber-100 rounded-xl flex items-start gap-3">
                <div className="p-2 bg-[#E5A100] text-slate-900 rounded-lg shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Admin Support Email</div>
                  <div className="text-xs font-bold text-slate-800">admin@selffillforms.gov.in</div>
                </div>
              </div>
            </div>

            {/* Operating Hours Banner */}
            <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 px-3.5 py-2.5 rounded-lg border border-slate-200">
              <Clock className="w-4 h-4 text-[#0B3B8C] shrink-0" />
              <span>
                <strong>Working Hours:</strong> Monday to Saturday, 9:00 AM – 6:00 PM IST
              </span>
            </div>

            {/* Support Ticket Form */}
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-3.5 pt-1">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-[#0B3B8C]" />
                  Send Quick Inquiry to Administrator
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#0B3B8C] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Contact Email / Phone</label>
                    <input
                      type="text"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#0B3B8C] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Issue Category</label>
                  <select
                    value={form.issueType}
                    onChange={(e) => setForm({ ...form, issueType: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#0B3B8C] focus:bg-white focus:outline-none"
                  >
                    <option value="login-issue">Cannot Login / Invalid Credentials</option>
                    <option value="form-assistant">Smart Form Assistant Query</option>
                    <option value="account-locked">Account Lockout / Password Reset</option>
                    <option value="other">General Portal Query</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Describe Issue</label>
                  <textarea
                    rows={3}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#0B3B8C] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2 bg-[#0B3B8C] hover:bg-[#082d6b] text-white rounded-lg text-xs font-bold shadow flex items-center gap-1.5 transition-all disabled:opacity-60"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit Ticket</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-6 space-y-3 bg-green-50/50 rounded-xl border border-green-100 p-4">
                <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto" />
                <h4 className="text-sm font-bold text-slate-800">Support Ticket Submitted</h4>
                <p className="text-xs text-slate-600">
                  Ticket Reference <strong>#SFF-{Math.floor(100000 + Math.random() * 900000)}</strong> generated. An administrator will respond to your email shortly.
                </p>
                <button
                  onClick={handleDone}
                  className="px-6 py-2 bg-[#0B3B8C] text-white text-xs font-bold rounded-lg hover:bg-[#082d6b]"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
