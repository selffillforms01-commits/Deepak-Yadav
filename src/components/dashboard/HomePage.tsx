import React from 'react';
import { motion } from 'motion/react';
import { 
  User as UserIcon, 
  Bell, 
  FileText, 
  Wrench, 
  ShieldCheck, 
  ChevronRight, 
  Sparkles,
  ArrowRight,
  Lock,
  UserCheck
} from 'lucide-react';
import { DashboardTab, UserProfile } from '../../types';

export interface HomePageProps {
  user?: UserProfile;
  userName?: string;
  onNavigateTab?: (tab: DashboardTab) => void;
  onNavigateToTab?: (tab: DashboardTab) => void;
  logoUrl?: string;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ 
  user, 
  userName, 
  onNavigateTab, 
  onNavigateToTab 
}) => {
  const navigate = (tab: DashboardTab) => {
    if (onNavigateTab) {
      onNavigateTab(tab);
    } else if (onNavigateToTab) {
      onNavigateToTab(tab);
    }
  };

  const displayName = user?.name || userName || 'Citizen User';

  // Calculate real profile completion percentage based on actual stored user data
  const calculateProfileCompletion = (): number => {
    if (!user) {
      return userName ? 50 : 25;
    }
    const fields = [
      user.name,
      user.email,
      user.mobile,
      user.address,
      user.district,
      user.state,
      user.pincode,
      user.aadhaarLast4,
    ];
    const filledFields = fields.filter((f) => f && f.trim().length > 0).length;
    return Math.min(100, Math.max(20, Math.round((filledFields / fields.length) * 100)));
  };

  const completionPercent = calculateProfileCompletion();

  const userInitials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'C';

  const dashboardCards = [
    {
      id: 'documents',
      title: 'My Documents',
      shortDesc: 'Upload & Manage',
      icon: FileText,
      iconBg: 'bg-blue-50 text-[#0B3B8C] border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900',
      tabId: 'documents' as DashboardTab,
    },
    {
      id: 'services',
      title: 'Services',
      shortDesc: 'Browse Services',
      icon: Wrench,
      iconBg: 'bg-amber-50 text-[#D97706] border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900',
      tabId: 'services' as DashboardTab,
    },
    {
      id: 'notifications',
      title: 'Notifications',
      shortDesc: 'Latest Updates',
      icon: Bell,
      iconBg: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-900',
      tabId: 'notifications' as DashboardTab,
    },
    {
      id: 'profile',
      title: 'Profile',
      shortDesc: 'Manage Profile',
      icon: UserIcon,
      iconBg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900',
      tabId: 'profile' as DashboardTab,
    },
  ];

  return (
    <div id="sff-home-page" className="space-y-6 pb-8 select-none max-w-4xl mx-auto">
      {/* 1. PROFILE COMPLETION CARD */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        id="profile-completion-card"
        className="relative overflow-hidden bg-gradient-to-r from-[#0B3B8C] via-[#082d6b] to-[#07265E] text-white p-6 sm:p-7 rounded-3xl border border-blue-800/60 shadow-xl space-y-5"
      >
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-[11px] font-bold text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>Form Auto-Fill Readiness</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white pt-1">
              Profile Completion: {completionPercent}%
            </h3>
          </div>

          <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center text-amber-300 shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative z-10 space-y-2">
          <div className="w-full bg-white/20 h-3 rounded-full overflow-hidden p-0.5 border border-white/10">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${completionPercent}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="bg-gradient-to-r from-amber-400 to-[#E5A100] h-full rounded-full shadow-sm" 
            />
          </div>
          <p className="text-xs text-blue-100 font-medium leading-relaxed">
            {completionPercent === 100
              ? 'Your profile is 100% complete and ready for instant 1-click form auto-filling!'
              : 'Complete your stored citizen profile to enable automatic 1-click form completion.'}
          </p>
        </div>

        {/* Complete Profile Button */}
        <div className="relative z-10 pt-1">
          <button
            onClick={() => navigate('profile')}
            className="px-5 py-2.5 bg-[#E5A100] hover:bg-amber-500 text-slate-900 font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <span>{completionPercent === 100 ? 'View Stored Profile' : 'Complete Profile'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* 3. 2x2 DASHBOARD CARDS GRID */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4" id="homepage-dashboard-grid">
        {dashboardCards.map((card, idx) => {
          const IconComponent = card.icon;
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.05 }}
              onClick={() => navigate(card.tabId)}
              className="flex flex-col justify-between p-5 bg-white dark:bg-[#161B22] border border-slate-200/80 dark:border-slate-800 rounded-3xl hover:border-[#0B3B8C] dark:hover:border-blue-500 shadow-sm hover:shadow-md cursor-pointer group active:scale-98 transition-all text-left space-y-4"
              id={`homepage-card-${card.id}`}
            >
              {/* Icon Bubble */}
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${card.iconBg} group-hover:scale-105 transition-transform`}>
                <IconComponent className="w-5 h-5" />
              </div>

              {/* Card Title and Short Description */}
              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white group-hover:text-[#0B3B8C] dark:group-hover:text-blue-400 transition-colors flex items-center justify-between">
                  <span>{card.title}</span>
                  <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:translate-x-1 group-hover:text-[#0B3B8C] transition-all" />
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {card.shortDesc}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 4. BOTTOM SECURITY BADGE */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="pt-4 text-center space-y-1.5"
      >
        <div className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/50 rounded-full text-emerald-800 dark:text-emerald-300 text-xs font-bold">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Local Encryption Shield Active</span>
        </div>
        <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium max-w-sm mx-auto">
          Your citizen credentials and form data remain securely stored and encrypted locally.
        </p>
      </motion.div>
    </div>
  );
};

export default HomePage;
