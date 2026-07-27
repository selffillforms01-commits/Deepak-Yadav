import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  FileText, 
  Wrench, 
  Bell, 
  User, 
  ShieldCheck, 
  LogOut, 
  Sparkles,
  Search
} from 'lucide-react';
import { DashboardTab, UserProfile } from '../../types';
import { HomePage } from './HomePage';
import { DocumentsPage } from './DocumentsPage';
import { ServicesPage } from './ServicesPage';
import { NotificationsPage } from './NotificationsPage';
import { ProfilePage } from './ProfilePage';

interface DashboardLayoutProps {
  user: UserProfile;
  currentTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  onLogout: () => void;
  onUpdateUser: (updated: UserProfile) => void;
  logoUrl: string;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  user,
  currentTab,
  onTabChange,
  onLogout,
  onUpdateUser,
  logoUrl,
}) => {

  const navItems: { id: DashboardTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'documents', label: 'My Documents', icon: FileText },
    { id: 'services', label: 'Services', icon: Wrench },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 font-sans selection:bg-[#0B3B8C] selection:text-white pb-24 w-full max-w-full overflow-x-hidden">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs px-3 sm:px-8 py-3 w-full max-w-full">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          {/* Logo & Brand Title */}
          <div className="flex items-center gap-2.5 cursor-pointer min-w-0" onClick={() => onTabChange('home')}>
            <img
              src={logoUrl}
              alt="SFF Logo"
              className="h-8 sm:h-9 w-auto object-contain shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="hidden sm:block truncate">
              <div className="text-xs font-bold text-[#0B3B8C] tracking-tight">Self Fill Forms Portal</div>
              <div className="text-[10px] text-slate-500 font-medium">Citizen Smart Assistant</div>
            </div>
          </div>

          {/* User Profile Pill & Quick Logout */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={() => onTabChange('profile')}
              className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200/80 rounded-full text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full bg-[#0B3B8C] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <span className="hidden md:inline max-w-[120px] truncate">{user.name}</span>
            </button>

            <button
              onClick={onLogout}
              className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 pt-4 sm:pt-6 overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {currentTab === 'home' && (
              <HomePage user={user} userName={user.name} onNavigateTab={onTabChange} logoUrl={logoUrl} />
            )}
            {currentTab === 'documents' && <DocumentsPage />}
            {currentTab === 'services' && <ServicesPage />}
            {currentTab === 'notifications' && <NotificationsPage />}
            {currentTab === 'profile' && (
              <ProfilePage user={user} onLogout={onLogout} onUpdateUser={onUpdateUser} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Fixed Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-2 sm:px-6 py-2">
        <div className="max-w-md sm:max-w-2xl mx-auto flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`relative flex flex-col items-center justify-center py-1 px-2 sm:px-4 rounded-2xl transition-all duration-200 group ${
                  isActive
                    ? 'text-[#0B3B8C]'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {/* Active Pill Background Highlight */}
                {isActive && (
                  <motion.div
                    layoutId="activeTabBackground"
                    className="absolute inset-0 bg-blue-50/80 rounded-2xl border border-blue-100"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}

                <div className="relative z-10 flex flex-col items-center gap-0.5">
                  <div className="relative">
                    <Icon
                      className={`w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-200 ${
                        isActive ? 'scale-110 text-[#0B3B8C]' : 'group-hover:scale-105'
                      }`}
                    />
                    {item.id === 'notifications' && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#E5A100] ring-2 ring-white" />
                    )}
                  </div>

                  <span
                    className={`text-[10px] sm:text-xs font-bold tracking-tight transition-colors ${
                      isActive ? 'text-[#0B3B8C]' : 'text-slate-500'
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
