import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ShieldAlert, Wrench, Terminal, Lock, KeyRound, LogIn } from 'lucide-react';
import { PortalRoute } from '../types';

interface AdminLoginPlaceholderProps {
  route: Extract<PortalRoute, 'admin-login' | 'maintenance-login'>;
  onBack: () => void;
  onEnterAdmin: () => void;
  logoUrl: string;
}

export const AdminLoginPlaceholder: React.FC<AdminLoginPlaceholderProps> = ({
  route,
  onBack,
  onEnterAdmin,
  logoUrl
}) => {
  const isAdmin = route === 'admin-login';
  const [username, setUsername] = useState('admin@sff.gov.in');
  const [password, setPassword] = useState('••••••••••••');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onEnterAdmin();
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 z-10">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -15 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-xl bg-slate-900/95 text-slate-100 backdrop-blur-md rounded-[20px] shadow-2xl border border-slate-800 p-6 sm:p-8 space-y-6"
      >
        {/* Top bar back button */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-xs font-bold text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 px-3.5 py-2 rounded-xl transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Citizen Login</span>
          </button>
          
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 rounded-full text-xs font-mono font-semibold text-slate-300 border border-slate-700">
            <Terminal className="w-3.5 h-3.5 text-amber-400" />
            <span>Route: /{route}</span>
          </div>
        </div>

        {/* Logo Header */}
        <div className="text-center space-y-3">
          <div className="inline-block p-2 bg-slate-800/80 rounded-2xl border border-slate-700 shadow-md">
            <img
              src={logoUrl}
              alt="SELF FILL FORMS Official Logo"
              className="h-20 w-auto object-contain mx-auto"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="flex items-center justify-center gap-2">
            <div
              className={`p-1.5 rounded-lg text-slate-950 font-bold ${
                isAdmin ? 'bg-amber-400' : 'bg-blue-400'
              }`}
            >
              {isAdmin ? <ShieldAlert className="w-5 h-5" /> : <Wrench className="w-5 h-5" />}
            </div>
            <h2 className="text-2xl font-black text-slate-100 tracking-tight">
              {isAdmin ? 'Administrator Authentication Portal' : 'System Maintenance Portal'}
            </h2>
          </div>

          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Authorized Administrator Gateway for Government Service Portal Control & User Management
          </p>
        </div>

        {/* Admin Login Credentials Form */}
        <form onSubmit={handleSubmit} className="bg-[#1C2541]/80 border border-slate-800 rounded-[18px] p-6 space-y-4 shadow-inner">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
            <Lock className="w-4 h-4 text-amber-400" />
            <span>Privileged Admin Access Gateway</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Admin Username / Email</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-700 bg-slate-900 text-slate-100 font-medium outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Security Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-700 bg-slate-900 text-slate-100 font-medium outline-none focus:border-amber-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer mt-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In to Admin Panel</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
};
