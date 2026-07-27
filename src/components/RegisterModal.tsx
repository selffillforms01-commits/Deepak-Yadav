import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Mail, Phone, Lock, Eye, EyeOff, UserPlus, CheckCircle2, ShieldCheck, ArrowRight, MapPin, Globe, Copy, Check } from 'lucide-react';
import { adminStore } from './admin/adminStore';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  logoUrl: string;
}

export const RegisterModal: React.FC<RegisterModalProps> = ({ isOpen, onClose, logoUrl }) => {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    // Address Details
    addressAt: '',
    gramPanchayat: '',
    postOffice: '',
    policeStation: '',
    block: '',
    district: '',
    state: '',
    pincode: '',
    country: 'India',
    // Passwords
    password: '',
    confirmPassword: '',
    agreeTerms: true
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.fullName.trim()) {
      setError('Please enter your Full Name');
      return;
    }
    if (!form.mobile.trim() || form.mobile.length < 10) {
      setError('Please enter a valid 10-digit Mobile Number');
      return;
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      setError('Please enter a valid Email ID');
      return;
    }
    if (!form.addressAt.trim()) {
      setError('Please enter At / Village / Ward');
      return;
    }
    if (!form.district.trim()) {
      setError('Please enter District');
      return;
    }
    if (!form.state.trim()) {
      setError('Please enter State');
      return;
    }
    if (!form.pincode.trim() || form.pincode.length < 6) {
      setError('Please enter a valid 6-digit Pincode');
      return;
    }
    if (!form.password || form.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Password and Confirm Password do not match');
      return;
    }
    if (!form.agreeTerms) {
      setError('You must accept the terms & government portal guidelines');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 900);
  };

  const handleDone = () => {
    setSubmitted(false);
    setForm({
      fullName: '',
      email: '',
      mobile: '',
      addressAt: '',
      gramPanchayat: '',
      postOffice: '',
      policeStation: '',
      block: '',
      district: '',
      state: '',
      pincode: '',
      country: 'India',
      password: '',
      confirmPassword: '',
      agreeTerms: true
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl bg-white rounded-[24px] shadow-2xl border border-slate-200 overflow-hidden my-4 max-h-[92vh] flex flex-col"
        >
          {/* Close Button Top Right */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Logo Banner */}
                <div className="text-center py-2.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center gap-3 px-4">
                  <img
                    src={logoUrl}
                    alt="SFF Logo"
                    className="h-11 w-auto object-contain"
                    referrerPolicy="no-referrer"
                  />
                  <div className="text-left">
                    <div className="text-xs font-bold text-[#0B3B8C]">Self Fill Forms Registration</div>
                    <div className="text-[10px] text-slate-500">Smart Form Assistant | Citizen Service Helper</div>
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
                    {error}
                  </div>
                )}

                {/* Section 1: Personal Information */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
                    <User className="w-4 h-4 text-[#0B3B8C]" />
                    <h4 className="text-xs font-bold text-[#0B3B8C] uppercase tracking-wider">
                      1. Personal & Contact Details
                    </h4>
                  </div>

                  {/* Full Name */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                      />
                    </div>
                  </div>

                  {/* Mobile & Email Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Mobile No. <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="tel"
                          required
                          value={form.mobile}
                          onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Email ID <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2: Address Details */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
                    <MapPin className="w-4 h-4 text-[#0B3B8C]" />
                    <h4 className="text-xs font-bold text-[#0B3B8C] uppercase tracking-wider">
                      2. Address Details (पता विवरण)
                    </h4>
                  </div>

                  {/* At (Village / Ward / House No.) */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      At (Village / Ward / House No.) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={form.addressAt}
                      onChange={(e) => setForm({ ...form, addressAt: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                    />
                  </div>

                  {/* Gram Panchayat & Post Office */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Gram Panchayat
                      </label>
                      <input
                        type="text"
                        value={form.gramPanchayat}
                        onChange={(e) => setForm({ ...form, gramPanchayat: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Post Office
                      </label>
                      <input
                        type="text"
                        value={form.postOffice}
                        onChange={(e) => setForm({ ...form, postOffice: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                      />
                    </div>
                  </div>

                  {/* Police Station & Block */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Police Station
                      </label>
                      <input
                        type="text"
                        value={form.policeStation}
                        onChange={(e) => setForm({ ...form, policeStation: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Block
                      </label>
                      <input
                        type="text"
                        value={form.block}
                        onChange={(e) => setForm({ ...form, block: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                      />
                    </div>
                  </div>

                  {/* District & State */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        District <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={form.district}
                        onChange={(e) => setForm({ ...form, district: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        State <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={form.state}
                        onChange={(e) => setForm({ ...form, state: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                      />
                    </div>
                  </div>

                  {/* Pincode & Country */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Pincode <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={form.pincode}
                        onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Country <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={form.country}
                          onChange={(e) => setForm({ ...form, country: e.target.value })}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 3: Password Security */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
                    <Lock className="w-4 h-4 text-[#0B3B8C]" />
                    <h4 className="text-xs font-bold text-[#0B3B8C] uppercase tracking-wider">
                      3. Account Password
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Password <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={form.password}
                          onChange={(e) => setForm({ ...form, password: e.target.value })}
                          className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Confirm Password <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          value={form.confirmPassword}
                          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                          className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0B3B8C]/20 focus:bg-white focus:border-[#0B3B8C] transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Terms Agreement */}
                <label className="flex items-start gap-2 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.agreeTerms}
                    onChange={(e) => setForm({ ...form, agreeTerms: e.target.checked })}
                    className="mt-0.5 rounded text-[#0B3B8C] focus:ring-[#0B3B8C]"
                  />
                  <span className="text-[11px] text-slate-600 leading-tight">
                    I agree to the <strong className="text-slate-800">Self Fill Forms Portal Terms & Conditions</strong> for citizen auto-fill service.
                  </span>
                </label>

                {/* Action Buttons */}
                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-3 px-4 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 px-4 bg-[#0B3B8C] hover:bg-[#082d6b] text-white rounded-xl text-xs font-bold shadow-md shadow-blue-900/15 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Register Citizen Account</span>
                        <ArrowRight className="w-4 h-4 text-[#E5A100]" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-6 space-y-4"
              >
                <div className="w-14 h-14 mx-auto bg-green-100 text-green-600 rounded-full flex items-center justify-center shadow-md">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-bold text-slate-900">Registration Successful!</h4>
                  <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                    Citizen Account registered for <strong className="text-slate-800">{form.fullName}</strong> (<span className="text-[#0B3B8C] font-semibold">{form.email}</span>).
                  </p>
                </div>

                <div className="p-4 bg-blue-50/80 border border-blue-100 rounded-xl text-xs text-slate-600 text-left space-y-2">
                  <div className="font-bold text-[#0B3B8C] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#E5A100]" />
                    <span>Registered Address Details</span>
                  </div>
                  <div className="text-[11px] text-slate-600 leading-relaxed font-mono bg-white p-2.5 rounded-lg border border-slate-200/80">
                    <div><strong>At:</strong> {form.addressAt}</div>
                    {form.gramPanchayat && <div><strong>Panchayat:</strong> {form.gramPanchayat}</div>}
                    {form.postOffice && <div><strong>P.O.:</strong> {form.postOffice}</div>}
                    {form.policeStation && <div><strong>P.S.:</strong> {form.policeStation}</div>}
                    {form.block && <div><strong>Block:</strong> {form.block}</div>}
                    <div><strong>District & State:</strong> {form.district}, {form.state} - {form.pincode}</div>
                    <div><strong>Country:</strong> {form.country}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDone}
                  className="w-full py-3 bg-[#0B3B8C] hover:bg-[#082d6b] text-white font-bold text-xs rounded-xl shadow transition-all"
                >
                  Proceed to Login
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
