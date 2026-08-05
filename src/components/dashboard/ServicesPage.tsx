import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  GraduationCap,
  Award,
  FileCheck,
  Briefcase,
  ArrowLeft,
  Lock,
  ShieldAlert,
  UserCheck,
  ArrowRight,
  X,
  User,
  Users,
  CreditCard,
  QrCode,
  CheckCircle2,
  Clock,
  Sparkles,
  Search,
  Building2,
  MapPin,
  Filter,
  Check,
  Plus,
  Trash2,
  Building,
  CheckSquare,
  Info,
  PhoneCall
} from 'lucide-react';
import { DashboardTab, UserProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { calculateOverallProfileCompletion } from '../../utils/profileChecker';
import { adminStore } from '../admin/adminStore';
import { processRazorpayPayment } from '../../lib/razorpayService';

export type ServicesMainView =
  | 'main'
  | 'admission'
  | 'scholarship'
  | 'certificates'
  | 'jobs';
  

interface ServicesPageProps {
  user?: UserProfile;
  currentView?: ServicesMainView;
  onViewChange?: (view: ServicesMainView) => void;
  onBack?: () => void;
  onNavigateTab?: (tab: DashboardTab) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ 
  user, 
  currentView, 
  onViewChange,
  onBack,
  onNavigateTab
}) => {
  const { t } = useLanguage();
  const [internalView, setInternalView] = useState<ServicesMainView>('main');
  const [showLockModal, setShowLockModal] = useState(false);
  const [adminServices, setAdminServices] = useState(() => adminStore.getServices());

  useEffect(() => {
    const updateServices = () => {
      setAdminServices(adminStore.getServices());
    };
    updateServices();
    const unsubscribe = adminStore.subscribe(updateServices);
    return () => unsubscribe();
  }, []);

  // Modal State for Admission Flow (+2 & +3 Admission)
  const [admissionModal, setAdmissionModal] = useState<{
    isOpen: boolean;
    title: '+2 Admission' | '+3 Admission' | '';
    fee: number;
    step: 'select_applicant' | 'declaration' | 'payment_self' | 'coming_soon_other' | 'payment_success';
    applicantType?: 'Self' | 'Other';
    otherApplicantName?: string;
    otherApplicantMobile?: string;
    isSelfDeclared?: boolean;
    utrNumber?: string;
    isPaying?: boolean;
  }>({
    isOpen: false,
    title: '',
    fee: 0,
    step: 'select_applicant',
    applicantType: 'Self',
    otherApplicantName: '',
    otherApplicantMobile: '',
    isSelfDeclared: false,
    utrNumber: '',
    isPaying: false,
  });

  // Modal State for 30 Min SFF Team Callback Message (Nursing, Computer Courses, ITI, Certificates, Jobs, etc)
  const [jobCategory, setJobCategory] = useState<'govt' | 'private'>('govt');

  const [sffCallModal, setSffCallModal] = useState<{
    isOpen: boolean;
    serviceName: string;
    amount?: number;
    step: 'select_applicant' | 'declaration' | 'payment' | 'success';
    applicantType?: 'Self' | 'Other';
    otherApplicantName?: string;
    otherApplicantMobile?: string;
    isSelfDeclared?: boolean;
    utrNumber?: string;
    isPaying?: boolean;
  }>({
    isOpen: false,
    serviceName: '',
    amount: 30,
    step: 'select_applicant',
    applicantType: 'Self',
    otherApplicantName: '',
    otherApplicantMobile: '',
    isSelfDeclared: false,
    utrNumber: '',
    isPaying: false,
  });

  const profileCompletion = calculateOverallProfileCompletion(user);
  const isUnlocked = profileCompletion.isServicesUnlocked;
  const completionPercentage = profileCompletion.totalPercentage;

  const activeView = currentView !== undefined ? currentView : internalView;

  const changeView = (v: ServicesMainView) => {
    if (onViewChange) {
      onViewChange(v);
    } else {
      setInternalView(v);
    }
  };

  const handleBackAction = () => {
    if (onBack) {
      onBack();
    } else {
      changeView('main');
    }
  };

  // CATEGORY CLICK HANDLER
  const handleCategoryClick = (catId: string) => {
    if (catId === 'admission') {
      changeView('admission');
    } else if (catId === 'scholarship') {
      changeView('scholarship');
    } else if (catId === 'certificates') {
      changeView('certificates');
    } else if (catId === 'jobs') {
      changeView('jobs');
    }
  };

  const goToProfile = () => {
    setShowLockModal(false);
    if (onNavigateTab) {
      onNavigateTab('profile');
    }
  };

  return (
    <div className="space-y-6 pb-20 w-full max-w-4xl mx-auto">
      {/* SERVICE ACCESS & PROFILE COMPLETION ADVISORY BANNER (NON-BLOCKING) */}
      {completionPercentage < 80 ? (
        <div className="bg-gradient-to-r from-amber-500/10 via-indigo-500/5 to-amber-500/10 border border-amber-400/80 dark:border-amber-500/50 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <UserCheck className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black uppercase tracking-wider text-amber-900 dark:text-amber-300">
                  Profile Recommendation ({completionPercentage}% / 80% Target)
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-200/90 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 text-[10px] font-black border border-amber-300 dark:border-amber-700">
                  Services Active & Unlocked
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                Please complete 80%+ of your profile for faster auto-fill and instant document verification. You can still access and use all services anytime!
              </p>
            </div>
          </div>
          <button
            onClick={goToProfile}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-extrabold text-xs rounded-xl shadow-xs transition-transform active:scale-95 flex items-center gap-2 shrink-0 cursor-pointer self-stretch sm:self-auto justify-center"
          >
            <span>Complete Profile</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl p-4 px-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-emerald-900 dark:text-emerald-200 text-xs font-bold shadow-xs">
          <div className="flex items-center gap-3">
            <UserCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <span className="font-extrabold text-sm block">Profile Ready & All Services Active</span>
              <span className="text-[11px] text-emerald-800 dark:text-emerald-300 font-normal">
                Profile is {completionPercentage}% complete! Auto-fill and instant service application work seamlessly.
              </span>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 text-[11px] font-black border border-emerald-300 dark:border-emerald-700 shrink-0">
            100% READY
          </span>
        </div>
      )}

      {/* SUB-VIEW HEADER TITLE */}
      {activeView !== 'main' && (
        <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl p-3.5 sm:p-4 shadow-2xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">📋</span>
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-slate-100 capitalize">
                {t(`services.${activeView}`, activeView)}
              </h2>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {t('services.listSubtitle', 'List of available services')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MAIN VIEW: EXACTLY 5 CATEGORIES IN SPECIFIED 3-ROW LAYOUT    */}
      {/* ------------------------------------------------------------- */}
      {activeView === 'main' && (
        <div className="space-y-4 sm:space-y-6 pt-2">
          {/* ROW 1: [ Admission ] [ Scholarship ] */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {/* 1. Admission */}
            <motion.button
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleCategoryClick('admission')}
              className="bg-white border border-slate-200 hover:border-[#0B3B8C] rounded-2xl p-6 text-left transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-md flex flex-col justify-between h-44 group relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center group-hover:bg-[#0B3B8C] group-hover:text-white transition-colors">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <span className="text-2xl">🎓</span>
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 group-hover:text-[#0B3B8C] transition-colors">
                  {t('services.admission', 'Admission')}
                </h3>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  {t('services.admissionSub', 'School & College Admission')}
                </p>
              </div>
            </motion.button>

            {/* 2. Scholarship */}
            <motion.button
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleCategoryClick('scholarship')}
              className="bg-white border border-slate-200 hover:border-[#0B3B8C] rounded-2xl p-6 text-left transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-md flex flex-col justify-between h-44 group relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
                  <Award className="w-6 h-6" />
                </div>
                <span className="text-2xl">💰</span>
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 group-hover:text-amber-700 transition-colors">
                  {t('services.scholarship', 'Scholarship')}
                </h3>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  {t('services.scholarshipSub', 'Scholarship & Stipend Portal')}
                </p>
              </div>
            </motion.button>
          </div>

          {/* ROW 2: [ Certificates ] [ Jobs ] */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {/* 3. Certificates */}
            <motion.button
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleCategoryClick('certificates')}
              className="bg-white border border-slate-200 hover:border-[#0B3B8C] rounded-2xl p-6 text-left transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-md flex flex-col justify-between h-44 group relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <FileCheck className="w-6 h-6" />
                </div>
                <span className="text-2xl">📄</span>
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {t('services.certificates', 'Certificates')}
                </h3>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  {t('services.certificatesSub', 'Income, Caste, Residence & Birth')}
                </p>
              </div>
            </motion.button>

            {/* 4. Jobs */}
            <motion.button
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleCategoryClick('jobs')}
              className="bg-white border border-slate-200 hover:border-[#0B3B8C] rounded-2xl p-6 text-left transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-md flex flex-col justify-between h-44 group relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  <Briefcase className="w-6 h-6" />
                </div>
                <span className="text-2xl">💼</span>
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 group-hover:text-purple-700 transition-colors">
                  {t('services.jobs', 'Jobs')}
                </h3>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  {t('services.jobsSub', 'Govt & Private Recruitment')}
                </p>
              </div>
            </motion.button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* CERTIFICATES SUB-PAGE: DYNAMIC SERVICES MANAGED BY ADMIN      */}
      {/* ------------------------------------------------------------- */}
      {activeView === 'certificates' && (
        <div className="space-y-6 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {adminServices
              .filter((s) => s.enabled !== false)
              .map((service, index) => {
                const numMatch = service.fee ? service.fee.match(/\d+/) : null;
                const numericAmount = numMatch ? parseInt(numMatch[0], 10) : 30;
                const displayFee = service.fee
                  ? service.fee.startsWith('₹')
                    ? service.fee
                    : `₹${service.fee}`
                  : '₹30';

                // Pick friendly emoji icon based on title/category
                let icon = '📄';
                const lowerTitle = service.title.toLowerCase();
                if (lowerTitle.includes('pan')) icon = '💳';
                else if (lowerTitle.includes('driving') || lowerTitle.includes('license')) icon = '🚗';
                else if (lowerTitle.includes('character') || lowerTitle.includes('police')) icon = '📜';
                else if (lowerTitle.includes('employment') || lowerTitle.includes('job')) icon = '💼';
                else if (lowerTitle.includes('birth') || lowerTitle.includes('baby')) icon = '👶';
                else if (lowerTitle.includes('passport')) icon = '🌐';
                else if (lowerTitle.includes('labour') || lowerTitle.includes('worker')) icon = '👷';
                else if (lowerTitle.includes('ews') || lowerTitle.includes('caste')) icon = '🎖️';

                return (
                  <motion.div
                    key={service.id || index}
                    whileHover={{ y: -2 }}
                    onClick={() =>
                      setSffCallModal({
                        isOpen: true,
                        serviceName: service.title,
                        amount: numericAmount,
                        step: 'select_applicant',
                        applicantType: 'Self',
                        otherApplicantName: '',
                        otherApplicantMobile: '',
                        isSelfDeclared: false,
                        utrNumber: '',
                        isPaying: false,
                      })
                    }
                    className="bg-white border border-slate-200 hover:border-emerald-600 rounded-xl p-3.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                        {icon}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-black text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                          {service.title}
                        </h3>
                        <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                          Processing Charge: {displayFee}/-
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-extrabold text-[10px] border border-emerald-200 shrink-0">
                      Pay {displayFee}
                    </span>
                  </motion.div>
                );
              })}
          </div>
        </div>
      )}
      {/* ------------------------------------------------------------- */}
      {/* ADMISSION SUB-PAGE: EXACTLY THREE ADMISSION OPTIONS      */}
      {/* ------------------------------------------------------------- */}
      {activeView === 'admission' && (
        <div className="space-y-6 pt-2">
          {/* EXACTLY 5 admission */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Option 1: +2 Admission */}
            <motion.div
              whileHover={{ y: -2 }}
              onClick={() => setAdmissionModal({ isOpen: true, title: '+2 Admission', fee: 230, step: 'select_applicant', applicantType: 'Self', otherApplicantName: '', otherApplicantMobile: '', isSelfDeclared: false, utrNumber: '', isPaying: false })}
              className="bg-white border border-slate-200 hover:border-emerald-600 rounded-xl p-3.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-sm shrink-0">
                  📄
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                    +2 Admission
                  </h3>
                  <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                    Fee: ₹230/-
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-extrabold text-[10px] border border-amber-200 shrink-0">
                Apply ₹230
              </span>
            </motion.div>

            {/* Option 2: +3 Admission */}
            <motion.div
              whileHover={{ y: -2 }}
              onClick={() => setAdmissionModal({ isOpen: true, title: '+3 Admission', fee: 330, step: 'select_applicant', applicantType: 'Self', otherApplicantName: '', otherApplicantMobile: '', isSelfDeclared: false, utrNumber: '', isPaying: false })}
              className="bg-white border border-slate-200 hover:border-emerald-600 rounded-xl p-3.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                  📄
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                    +3 Admission
                  </h3>
                  <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                    Fee: ₹330/-
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 font-extrabold text-[10px] border border-blue-200 shrink-0">
                Apply ₹330
              </span>
            </motion.div>

            {/* Option 3: Nursing Admission */}
            <motion.div
              whileHover={{ y: -2 }}
              onClick={() => setSffCallModal({ isOpen: true, serviceName: 'Nursing Admission', amount: 30, step: 'select_applicant', applicantType: 'Self', otherApplicantName: '', otherApplicantMobile: '', isSelfDeclared: false, utrNumber: '', isPaying: false })}
              className="bg-white border border-slate-200 hover:border-emerald-600 rounded-xl p-3.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                  🩺
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                    Nursing Admission
                  </h3>
                  <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                    Processing Charge: ₹30/-
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-extrabold text-[10px] border border-emerald-200 shrink-0">
                Pay ₹30
              </span>
            </motion.div>

            {/* Option 4: Computer Cources */}
            <motion.div
              whileHover={{ y: -2 }}
              onClick={() => setSffCallModal({ isOpen: true, serviceName: 'Computer Courses', amount: 30, step: 'select_applicant', applicantType: 'Self', otherApplicantName: '', otherApplicantMobile: '', isSelfDeclared: false, utrNumber: '', isPaying: false })}
              className="bg-white border border-slate-200 hover:border-emerald-600 rounded-xl p-3.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                  💻
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                    Computer Cources
                  </h3>
                  <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                    Processing Charge: ₹30/-
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-extrabold text-[10px] border border-emerald-200 shrink-0">
                Pay ₹30
              </span>
            </motion.div>

            {/* Option 5: ITI  */}
            <motion.div
              whileHover={{ y: -2 }}
              onClick={() => setSffCallModal({ isOpen: true, serviceName: 'ITI', amount: 30, step: 'select_applicant', applicantType: 'Self', otherApplicantName: '', otherApplicantMobile: '', isSelfDeclared: false, utrNumber: '', isPaying: false })}
              className="bg-white border border-slate-200 hover:border-emerald-600 rounded-xl p-3.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-sm shrink-0">
                  ⚙️
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                    ITI
                  </h3>
                  <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                    Processing Charge: ₹30/-
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-extrabold text-[10px] border border-emerald-200 shrink-0">
                Pay ₹30
              </span>
            </motion.div>
          </div>
        </div>
      )}
      {/* ------------------------------------------------------------- */}
      {/* SCHOARSHIP SUB-PAGE: EXACTLY ONE SCHOLARSHIP OPTIONS      */}
      {/* ------------------------------------------------------------- */}
      {activeView === 'scholarship' && (
        <div className="space-y-6 pt-2">
          {/* EXACTLY 1 scholarship */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Option 1: Scholarship */}
            <motion.div
              whileHover={{ y: -2 }}
              onClick={() => setSffCallModal({ isOpen: true, serviceName: 'Scholarship', amount: 30, step: 'select_applicant', applicantType: 'Self', otherApplicantName: '', otherApplicantMobile: '', isSelfDeclared: false, utrNumber: '', isPaying: false })}
              className="bg-white border border-slate-200 hover:border-emerald-600 rounded-xl p-3.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                  🎓
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                    Scholarship
                  </h3>
                  <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                    Processing Charge: ₹30/-
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-extrabold text-[10px] border border-emerald-200 shrink-0">
                Pay ₹30
              </span>
            </motion.div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* JOB & RECRUITMENT SUB-PAGE: GOVT & PRIVATE JOBS             */}
      {/* ------------------------------------------------------------- */}
      {activeView === 'jobs' && (
        <div className="space-y-5 pt-2">
          {/* Top 2 Category Switcher: Govt Jobs & Private Jobs */}
          <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setJobCategory('govt')}
              className={`py-3 px-4 rounded-xl font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                jobCategory === 'govt'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>🏛️</span>
              <span>Govt Jobs (सरकारी नौकरियां)</span>
            </button>

            <button
              onClick={() => setJobCategory('private')}
              className={`py-3 px-4 rounded-xl font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                jobCategory === 'private'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>💼</span>
              <span>Private Jobs (प्राइवेट नौकरियां)</span>
            </button>
          </div>

          {/* GOVT JOBS SECTION */}
          {jobCategory === 'govt' && (
            <div className="space-y-6">
              {/* Fee Notice Badge */}
              <div className="p-3 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-xl flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">⚡</span>
                  <p className="text-xs font-bold text-purple-900 dark:text-purple-200">
                    All Govt Job Application Service Charge: <strong className="text-purple-700 dark:text-purple-300 font-mono text-sm">₹40/-</strong>
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-purple-600 text-white rounded-lg text-[10px] font-extrabold uppercase shrink-0">
                  Fixed Rate
                </span>
              </div>

              {/* SECTION 1: ODISHA JOBS */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
                  <span className="text-lg">🏛️</span>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                    Odisha Jobs (ओडिशा सरकारी नौकरियां)
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { name: 'OPSC', desc: 'Odisha Public Service Commission' },
                    { name: 'OSSC', desc: 'Odisha Staff Selection Commission' },
                    { name: 'OSSSC', desc: 'Odisha Sub-Ordinate Staff Selection' },
                    { name: 'Odisha Police', desc: 'Police Recruitment' },
                    { name: 'Forest Department', desc: 'Forest & Environment' },
                    { name: 'Health Department', desc: 'Medical & Nursing Jobs' },
                    { name: 'Education Department', desc: 'Teacher & Staff Jobs' },
                    { name: 'Panchayati Raj', desc: 'Gram Panchayat Posts' },
                  ].map((job) => (
                    <motion.div
                      key={job.name}
                      whileHover={{ y: -2 }}
                      onClick={() => setSffCallModal({ isOpen: true, serviceName: `${job.name} Job Application`, amount: 40, step: 'select_applicant', applicantType: 'Self', otherApplicantName: '', otherApplicantMobile: '', isSelfDeclared: false, utrNumber: '', isPaying: false })}
                      className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-purple-500 dark:hover:border-purple-500 rounded-xl p-3.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <div className="min-w-0 pr-2">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors truncate">
                          {job.name}
                        </h4>
                        <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                          {job.desc}
                        </p>
                        <p className="text-[10px] font-extrabold text-purple-600 dark:text-purple-400 mt-0.5">
                          Charge: ₹40/-
                        </p>
                      </div>
                      <span className="px-2 py-1 bg-purple-50 dark:bg-purple-950 text-purple-800 dark:text-purple-300 font-black text-[10px] rounded-lg border border-purple-200 dark:border-purple-800 shrink-0">
                        Apply ₹40
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* SECTION 2: CENTRAL GOVERNMENT JOBS */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
                  <span className="text-lg">🇮🇳</span>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                    Central Government Jobs (केंद्र सरकार नौकरियां)
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    { name: 'SSC', desc: 'Staff Selection Commission' },
                    { name: 'UPSC', desc: 'Union Public Service Commission' },
                    { name: 'Railway', desc: 'RRB & Indian Railways' },
                    { name: 'Banking', desc: 'IBPS, SBI, RBI' },
                    { name: 'Defence', desc: 'Army, Navy, Air Force' },
                    { name: 'India Post', desc: 'GDS & Postal Jobs' },
                  ].map((job) => (
                    <motion.div
                      key={job.name}
                      whileHover={{ y: -2 }}
                      onClick={() => setSffCallModal({ isOpen: true, serviceName: `${job.name} Govt Job Application`, amount: 40, step: 'select_applicant', applicantType: 'Self', otherApplicantName: '', otherApplicantMobile: '', isSelfDeclared: false, utrNumber: '', isPaying: false })}
                      className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-purple-500 dark:hover:border-purple-500 rounded-xl p-3.5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <div className="min-w-0 pr-2">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors truncate">
                          {job.name}
                        </h4>
                        <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                          {job.desc}
                        </p>
                        <p className="text-[10px] font-extrabold text-purple-600 dark:text-purple-400 mt-0.5">
                          Charge: ₹40/-
                        </p>
                      </div>
                      <span className="px-2 py-1 bg-purple-50 dark:bg-purple-950 text-purple-800 dark:text-purple-300 font-black text-[10px] rounded-lg border border-purple-200 dark:border-purple-800 shrink-0">
                        Apply ₹40
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PRIVATE JOBS SECTION */}
          {jobCategory === 'private' && (
            <div className="space-y-4">
              {/* Admin Notice Banner */}
              <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-2xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 flex items-center justify-center shrink-0 font-bold">
                  🛡️
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-amber-950 dark:text-amber-200">
                    Private Jobs Managed Manually by Admin
                  </h4>
                  <p className="text-xs text-amber-900 dark:text-amber-300 leading-relaxed font-medium">
                    प्राइवेट नौकरियां एडमिन द्वारा मैन्युअल रूप से जोड़ी और अपडेट की जाती हैं। 
                  </p>
                </div>
              </div>

              {/* Clean Empty / Admin Pending State */}
              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-8 text-center space-y-4 shadow-2xs">
                <div className="w-16 h-16 rounded-full bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center mx-auto text-2xl font-bold border border-purple-200 dark:border-purple-800">
                  💼
                </div>

                <div className="space-y-1.5 max-w-sm mx-auto">
                  <h4 className="text-base font-black text-slate-900 dark:text-white">
                    No Private Jobs Listed Currently
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                    प्राइवेट जॉब की नई भर्तियां एडमिन द्वारा जल्द ही अपडेट की जाएंगी। अधिक जानकारी या प्राइवेट जॉब इंक्वायरी के लिए आप टीम से संपर्क कर सकते हैं।
                  </p>
                </div>

                <button
                  onClick={() => setSffCallModal({ isOpen: true, serviceName: 'Private Job Enquiry', amount: 40, step: 'select_applicant', applicantType: 'Self', otherApplicantName: '', otherApplicantMobile: '', isSelfDeclared: false, utrNumber: '', isPaying: false })}
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Enquire for Private Jobs (₹40 Service Charge)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* LOCK MODAL DIALOG */}
      <AnimatePresence>
        {showLockModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 shadow-2xl text-slate-900 dark:text-white space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base">Service Access Locked</h3>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">80% Profile Completion Required</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowLockModal(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="font-bold block text-amber-900 dark:text-amber-200 text-xs">Current Completion Status</span>
                    <span className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                      Completed: {profileCompletion.completedSectionsCount} / 5 Sections ({completionPercentage}%)
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-500 text-slate-900 font-mono font-black text-xs">
                    {completionPercentage}%
                  </span>
                </div>

                <p>
                  To prevent incomplete government application submissions, Self Fill Forms requires at least <strong>80% profile completion</strong> (4 out of 5 profile sections: Personal, Address, Education, Bank, Other Details) before services become accessible.
                </p>

                {/* 5-Section Checklist Status */}
                <div className="space-y-1.5 pt-1">
                  <div className="font-bold text-slate-800 dark:text-slate-200 text-[11px] uppercase tracking-wider">Required Sections Progress:</div>
                  <div className="grid grid-cols-1 gap-1 text-[11px]">
                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                      <span>1. Personal Information (20%)</span>
                      <span>{profileCompletion.sections.personal.isComplete ? '✅ Done' : '❌ Missing'}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                      <span>2. Address Information (20%)</span>
                      <span>{profileCompletion.sections.address.isComplete ? '✅ Done' : '❌ Missing'}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                      <span>3. Education Details (20%)</span>
                      <span>{profileCompletion.sections.education.isComplete ? '✅ Done' : '❌ Missing'}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                      <span>4. Bank Details (20%)</span>
                      <span>{profileCompletion.sections.bank.isComplete ? '✅ Done' : '❌ Missing'}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                      <span>5. Other Details (20%)</span>
                      <span>{profileCompletion.sections.certificates.isComplete ? '✅ Done' : '❌ Missing'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setShowLockModal(false)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={goToProfile}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#0B3B8C] hover:bg-blue-800 text-white font-extrabold text-xs shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Complete Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* ADMISSION APPLICATION DIALOGUE & PAYMENT MODAL (+2 & +3 ADMISSION) */}
      <AnimatePresence>
        {admissionModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs select-none overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md my-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 sm:p-6 shadow-2xl text-slate-900 dark:text-white space-y-5 max-h-[88vh] overflow-y-auto"
            >
              {/* MODAL HEADER */}
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#0B3B8C] text-white flex items-center justify-center font-bold text-lg shadow-sm">
                    🎓
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                      {admissionModal.title} Portal
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Application Fee: <span className="text-emerald-600 dark:text-emerald-400 font-bold">₹{admissionModal.fee}/-</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setAdmissionModal(prev => ({ ...prev, isOpen: false }))}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* STEP 1: APPLICANT TYPE SELECTION (Self / Other) */}
              {admissionModal.step === 'select_applicant' && (
                <div className="space-y-4">
                  <div className="space-y-1 text-center">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-[#0B3B8C] dark:text-blue-300 font-extrabold text-[10px] uppercase tracking-wider">
                      Step 1/3: Select Applicant
                    </span>
                    <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 pt-1">
                      Choose Applicant Category
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Whose admission form would you like to apply today?
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 pt-1">
                    {/* OPTION 1: SELF */}
                    <button
                      onClick={() => setAdmissionModal(prev => ({ ...prev, applicantType: 'Self', isSelfDeclared: false, step: 'declaration' }))}
                      className="w-full p-4 rounded-2xl border-2 border-slate-200 hover:border-[#0B3B8C] dark:border-slate-700 dark:hover:border-blue-500 bg-slate-50 hover:bg-blue-50/50 dark:bg-slate-700/50 dark:hover:bg-blue-950/30 transition-all text-left flex items-center justify-between group cursor-pointer shadow-2xs"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/60 text-[#0B3B8C] dark:text-blue-300 flex items-center justify-center font-bold shrink-0 group-hover:bg-[#0B3B8C] group-hover:text-white transition-colors">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-black text-sm text-slate-900 dark:text-white group-hover:text-[#0B3B8C] dark:group-hover:text-blue-400 transition-colors">
                            1. Self
                          </div>
                          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            Apply using stored profile. Fee: <strong className="text-emerald-600 dark:text-emerald-400">₹{admissionModal.fee}/-</strong>
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-[#0B3B8C] text-white font-extrabold text-xs shadow-xs shrink-0">
                        Select →
                      </span>
                    </button>

                    {/* OPTION 2: OTHER */}
                    <button
                      onClick={() => setAdmissionModal(prev => ({ ...prev, applicantType: 'Other', isSelfDeclared: false, step: 'declaration' }))}
                      className="w-full p-4 rounded-2xl border-2 border-slate-200 hover:border-amber-500 dark:border-slate-700 dark:hover:border-amber-500 bg-slate-50 hover:bg-amber-50/50 dark:bg-slate-700/50 dark:hover:bg-amber-950/30 transition-all text-left flex items-center justify-between group cursor-pointer shadow-2xs"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 flex items-center justify-center font-bold shrink-0 group-hover:bg-amber-500 group-hover:text-slate-900 transition-colors">
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-black text-sm text-slate-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                            2. Other Candidate
                          </div>
                          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            Apply for family, friend or other candidate
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 font-extrabold text-xs border border-amber-300 dark:border-amber-700 shrink-0">
                        Select →
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: DECLARATION CHECKBOX */}
              {admissionModal.step === 'declaration' && (
                <div className="space-y-4">
                  <div className="space-y-1 text-center">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-extrabold text-[10px] uppercase tracking-wider border border-amber-300 dark:border-amber-800">
                      Step 2/3: Self Declaration
                    </span>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white pt-1">
                      Self Declaration Checkbox
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Please accept the declaration before proceeding
                    </p>
                  </div>

                  {/* IF SELF APPLICANT */}
                  {admissionModal.applicantType === 'Self' ? (
                    <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-700/80 rounded-2xl space-y-3 shadow-2xs">
                      <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-extrabold text-xs uppercase tracking-wider">
                        <FileCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <span>Applicant Declaration (Self)</span>
                      </div>
                      <label className="flex items-start gap-3 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={admissionModal.isSelfDeclared || false}
                          onChange={(e) => setAdmissionModal(prev => ({ ...prev, isSelfDeclared: e.target.checked }))}
                          className="w-5 h-5 mt-0.5 rounded-lg text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0"
                        />
                        <span className="text-xs font-black text-slate-900 dark:text-slate-100 leading-relaxed">
                          "I am voluntarily getting my online form filled through SFF (Self Fill Forms)."
                        </span>
                      </label>
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 border-t border-amber-200 dark:border-amber-800/80 pt-2">
                        💡 This {admissionModal.title} form will be filled using your stored profile details.
                      </p>
                    </div>
                  ) : (
                    /* IF OTHER APPLICANT */
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-extrabold text-slate-800 dark:text-slate-200 mb-1">
                          Candidate Full Name *
                        </label>
                        <input
                          type="text"
                          placeholder="Enter candidate's full name"
                          value={admissionModal.otherApplicantName || ''}
                          onChange={(e) => setAdmissionModal(prev => ({ ...prev, otherApplicantName: e.target.value }))}
                          className="w-full px-3.5 py-2.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3B8C] font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-extrabold text-slate-800 dark:text-slate-200 mb-1">
                          Candidate Mobile Number
                        </label>
                        <input
                          type="text"
                          placeholder="10-digit mobile number"
                          value={admissionModal.otherApplicantMobile || ''}
                          onChange={(e) => setAdmissionModal(prev => ({ ...prev, otherApplicantMobile: e.target.value }))}
                          className="w-full px-3.5 py-2.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3B8C] font-semibold"
                        />
                      </div>
                      <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-700/80 rounded-2xl space-y-2">
                        <label className="flex items-start gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={admissionModal.isSelfDeclared || false}
                            onChange={(e) => setAdmissionModal(prev => ({ ...prev, isSelfDeclared: e.target.checked }))}
                            className="w-5 h-5 mt-0.5 rounded-lg text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0"
                          />
                          <span className="text-xs font-black text-slate-900 dark:text-slate-100 leading-relaxed">
                            "I declare that I am getting this online form filled through SFF (Self Fill Forms) with the permission and consent of the candidate."
                          </span>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* NAVIGATION BUTTONS */}
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={() => setAdmissionModal(prev => ({ ...prev, step: 'select_applicant' }))}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      disabled={!admissionModal.isSelfDeclared || (admissionModal.applicantType === 'Other' && !admissionModal.otherApplicantName?.trim())}
                      onClick={() => setAdmissionModal(prev => ({ ...prev, step: 'payment_self' }))}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>Proceed to Payment</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: PAYMENT MODAL */}
              {admissionModal.step === 'payment_self' && (
                <div className="space-y-4">
                  {/* APPLICANT TYPE BADGE */}
                  <div className="flex items-center justify-between p-2.5 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span>Applicant Category:</span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#0B3B8C] text-white font-extrabold text-[11px]">
                      {admissionModal.applicantType === 'Self' ? 'Self' : `Other (${admissionModal.otherApplicantName})`}
                    </span>
                  </div>

                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-emerald-800 dark:text-emerald-300">
                        {admissionModal.title} Fee Breakdown
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-200 font-mono font-black text-xs">
                        ₹{admissionModal.fee}/-
                      </span>
                    </div>
                    <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1 border-t border-emerald-200/80 dark:border-emerald-800/80 pt-2 font-medium">
                      <div className="flex justify-between">
                        <span>Admission Form Charge ({admissionModal.title}):</span>
                        <span className="font-bold">₹{admissionModal.fee - 30}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Service & Auto-Fill Processing:</span>
                        <span className="font-bold">₹30</span>
                      </div>
                      <div className="flex justify-between font-black text-slate-900 dark:text-white pt-1 border-t border-emerald-200 dark:border-emerald-800 text-sm">
                        <span>Total Payable Amount:</span>
                        <span className="text-emerald-700 dark:text-emerald-400">₹{admissionModal.fee}/-</span>
                      </div>
                    </div>
                  </div>

                  {/* 💳 OFFICIAL RAZORPAY ONLINE PAYMENT OPTION FOR ADMISSION */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-amber-500/5 border border-amber-500/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-amber-500" />
                        <span className="text-xs font-black text-slate-900 dark:text-slate-100">
                          Instant Razorpay Online Payment
                        </span>
                      </div>
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-600 dark:text-amber-300 font-mono text-[10px] font-bold rounded-full border border-amber-500/30">
                        Cards / UPI / NetBanking
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      Pay directly via Cards, UPI, NetBanking, or Wallets using the active Razorpay Gateway.
                    </p>

                    <button
                      type="button"
                      disabled={admissionModal.isPaying}
                      onClick={async () => {
                        setAdmissionModal(prev => ({ ...prev, isPaying: true }));

                        const userRecord = user || JSON.parse(localStorage.getItem('sff_user') || '{}');
                        const uId = userRecord.id || userRecord.userId || 'SFF-USER';
                        const uName = admissionModal.applicantType === 'Other' && admissionModal.otherApplicantName
                          ? admissionModal.otherApplicantName
                          : (userRecord.fullName || userRecord.name || 'SFF User');
                        const uEmail = userRecord.email || 'user@selffillforms.in';
                        const uMobile = admissionModal.applicantType === 'Other' && admissionModal.otherApplicantMobile
                          ? admissionModal.otherApplicantMobile
                          : (userRecord.mobileNumber || userRecord.phone || userRecord.mobile || '');
                        const sTitle = admissionModal.title || 'College Admission (+2/+3)';
                        const amt = admissionModal.fee || 30;

                        const fbUid = userRecord.uid || user?.uid || '';
                        const sffUid = userRecord.sffUserId || userRecord.userId || uId || '';

                        const razorpayResult = await processRazorpayPayment({
                          amount: amt,
                          title: sTitle,
                          description: `Admission Fee for ${sTitle}`,
                          applicantName: uName,
                          applicantEmail: uEmail,
                          applicantMobile: uMobile,
                          firebaseUid: fbUid,
                          sffUserId: sffUid,
                        });

                        if (razorpayResult.success) {
                          const payId = razorpayResult.paymentId || `pay_${Date.now()}`;

                          adminStore.saveForm({
                            id: `FORM-${Date.now()}`,
                            formNumber: `SFF-${Math.floor(100000 + Math.random() * 900000)}`,
                            serviceId: 'admission-01',
                            serviceTitle: sTitle,
                            applicantId: uId,
                            applicantName: uName,
                            applicantEmail: uEmail,
                            applicantMobile: uMobile,
                            submissionDate: new Date().toISOString(),
                            status: 'Pending',
                            remarks: `Paid Online via Razorpay Gateway (Payment ID: ${payId}). Category: ${admissionModal.applicantType}.`,
                            formData: { applicantType: admissionModal.applicantType, otherName: admissionModal.otherApplicantName, feePaid: amt, razorpayPaymentId: payId, isSelfDeclared: true },
                          });

                          adminStore.saveNotification({
                            id: `NOTIF-${Date.now()}`,
                            title: `🚨 Razorpay Payment Received: ${sTitle}`,
                            message: `User: ${uName} (${uMobile}) paid ₹${amt}/- online via Razorpay. Payment ID: ${payId}. Service: ${sTitle}`,
                            targetAudience: 'Admins Only',
                            priority: 'High',
                            sentDate: new Date().toISOString(),
                            status: 'Sent',
                            createdBy: 'Razorpay Auto-Verify',
                          });

                          adminStore.saveTransaction({
                            id: `TXN-${Date.now()}`,
                            type: 'Credit',
                            amount: Number(amt),
                            category: 'Admission Fee',
                            description: `Razorpay Online Payment for "${sTitle}" from ${uName} (${uId})`,
                            applicantId: uId,
                            applicantName: uName,
                            applicantMobile: uMobile,
                            paymentMethod: 'Card',
                            utrNumber: payId,
                            date: new Date().toISOString(),
                            status: 'Completed',
                            remarks: `Razorpay Online Payment Verified. Payment ID: ${payId}`,
                          });

                          adminStore.addLog('Form', `Razorpay Online Payment ₹${amt} received for ${sTitle} (Payment ID: ${payId})`);

                          setAdmissionModal(prev => ({ ...prev, isPaying: false, step: 'payment_success' }));
                        } else {
                          setAdmissionModal(prev => ({ ...prev, isPaying: false }));
                          alert(razorpayResult.error || 'Razorpay Payment could not be processed.');
                        }
                      }}
                      className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                    >
                      {admissionModal.isPaying ? (
                        <span>Processing Razorpay Checkout...</span>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>Pay ₹{admissionModal.fee}/- Online with Razorpay</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      onClick={() => setAdmissionModal(prev => ({ ...prev, step: 'declaration' }))}
                      className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      ← Back
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2B: SERVICE COMING SOON FOR OTHER */}
              {admissionModal.step === 'coming_soon_other' && (
                <div className="space-y-4 text-center py-2">
                  <div className="w-16 h-16 rounded-3xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto shadow-inner">
                    <Sparkles className="w-8 h-8 animate-bounce" />
                  </div>

                  <div className="space-y-1">
                    <span className="px-3 py-1 bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 rounded-full text-[11px] font-black uppercase tracking-wider inline-block">
                      Coming Soon
                    </span>
                    <h4 className="text-lg font-black text-slate-900 dark:text-white pt-1">
                      Service Coming Soon
                    </h4>
                    <p className="text-sm font-bold text-amber-700 dark:text-amber-400">
                      यह सेवा जल्द ही उपलब्ध होगी
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-600 rounded-2xl text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    Applying for other candidates (+2 / +3 Admission) is currently under development. Please select the <strong>'Self (खुद के लिए)'</strong> option to complete your own admission application.
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={() => setAdmissionModal(prev => ({ ...prev, step: 'select_applicant' }))}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#0B3B8C] hover:bg-blue-800 text-white font-extrabold text-xs shadow-md transition-transform active:scale-95 cursor-pointer"
                    >
                      Back to Selection (खुद के लिए)
                    </button>
                    <button
                      onClick={() => setAdmissionModal(prev => ({ ...prev, isOpen: false }))}
                      className="py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2C: PAYMENT SUCCESSFUL */}
              {admissionModal.step === 'payment_success' && (
                <div className="space-y-4 text-center py-2">
                  <div className="w-16 h-16 rounded-3xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-xl font-black text-slate-900 dark:text-white">
                      Payment Successful!
                    </h4>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                      ₹{admissionModal.fee}/- Payment Received for {admissionModal.title}
                    </p>
                  </div>

                  <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs text-slate-700 dark:text-slate-300 font-medium">
                    Your application request for <strong>{admissionModal.title}</strong> has been successfully registered. The automated form submission engine will process your details automatically.
                  </div>

                  <button
                    onClick={() => setAdmissionModal(prev => ({ ...prev, isOpen: false }))}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition-transform active:scale-95 cursor-pointer"
                  >
                    Done & Close
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SFF TEAM 30 MIN CALLBACK NOTIFICATION MODAL (For All Services & Enquiries) */}
      <AnimatePresence>
        {sffCallModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/75 backdrop-blur-xs select-none overflow-y-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md my-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 sm:p-6 shadow-2xl text-slate-900 dark:text-white space-y-4 relative max-h-[88vh] overflow-y-auto text-center"
            >
              {/* Close Button */}
              <button
                onClick={() => setSffCallModal({ isOpen: false, serviceName: '', amount: 30, step: 'select_applicant', applicantType: 'Self', isSelfDeclared: false, utrNumber: '', isPaying: false })}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* STEP 1: APPLICANT SELECTION (1. Self, 2. Other) */}
              {sffCallModal.step === 'select_applicant' && (
                <div className="space-y-4 text-left pt-1">
                  <div className="text-center space-y-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-extrabold text-[10px] uppercase tracking-wider">
                      Step 1/3: Choose Applicant
                    </span>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white pt-1">
                      {sffCallModal.serviceName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Whose form are you filling today?
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 pt-1">
                    {/* OPTION 1: SELF */}
                    <button
                      onClick={() => setSffCallModal(prev => ({ ...prev, applicantType: 'Self', isSelfDeclared: false, step: 'declaration' }))}
                      className="w-full p-4 rounded-2xl border-2 border-slate-200 hover:border-emerald-600 dark:border-slate-700 dark:hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/50 dark:bg-slate-700/50 dark:hover:bg-emerald-950/30 transition-all text-left flex items-center justify-between group cursor-pointer shadow-2xs"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-black text-sm text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                            1. Self
                          </div>
                          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            Apply for yourself using stored profile
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white font-extrabold text-xs shadow-xs shrink-0">
                        Select →
                      </span>
                    </button>

                    {/* OPTION 2: OTHER */}
                    <button
                      onClick={() => setSffCallModal(prev => ({ ...prev, applicantType: 'Other', isSelfDeclared: false, step: 'declaration' }))}
                      className="w-full p-4 rounded-2xl border-2 border-slate-200 hover:border-amber-500 dark:border-slate-700 dark:hover:border-amber-500 bg-slate-50 hover:bg-amber-50/50 dark:bg-slate-700/50 dark:hover:bg-amber-950/30 transition-all text-left flex items-center justify-between group cursor-pointer shadow-2xs"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 flex items-center justify-center font-bold shrink-0 group-hover:bg-amber-500 group-hover:text-slate-900 transition-colors">
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-black text-sm text-slate-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                            2. Other Candidate
                          </div>
                          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            Apply for family, friend or other candidate
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 font-extrabold text-xs border border-amber-300 dark:border-amber-700 shrink-0">
                        Select →
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: DECLARATION CHECKBOX */}
              {sffCallModal.step === 'declaration' && (
                <div className="space-y-4 text-left pt-1">
                  <div className="text-center space-y-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-extrabold text-[10px] uppercase tracking-wider border border-amber-300 dark:border-amber-800">
                      Step 2/3: Self Declaration
                    </span>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white pt-1">
                      {sffCallModal.serviceName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Please accept the declaration before proceeding
                    </p>
                  </div>

                  {/* IF SELF APPLICANT */}
                  {sffCallModal.applicantType === 'Self' ? (
                    <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-700/80 rounded-2xl space-y-3 shadow-2xs">
                      <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-extrabold text-xs uppercase tracking-wider">
                        <FileCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <span>Self Declaration</span>
                      </div>
                      <label className="flex items-start gap-3 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={sffCallModal.isSelfDeclared || false}
                          onChange={(e) => setSffCallModal(prev => ({ ...prev, isSelfDeclared: e.target.checked }))}
                          className="w-5 h-5 mt-0.5 rounded-lg text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0"
                        />
                        <span className="text-xs font-black text-slate-900 dark:text-slate-100 leading-relaxed">
                          "I am voluntarily getting my online form filled through SFF (Self Fill Forms)."
                        </span>
                      </label>
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 border-t border-amber-200 dark:border-amber-800/80 pt-2">
                        💡 This form will be auto-filled using your stored profile details.
                      </p>
                    </div>
                  ) : (
                    /* IF OTHER APPLICANT */
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-extrabold text-slate-800 dark:text-slate-200 mb-1">
                          Candidate Full Name *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Ramesh Kumar Sahoo"
                          value={sffCallModal.otherApplicantName || ''}
                          onChange={(e) => setSffCallModal(prev => ({ ...prev, otherApplicantName: e.target.value }))}
                          className="w-full px-3.5 py-2.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-extrabold text-slate-800 dark:text-slate-200 mb-1">
                          Candidate Mobile Number
                        </label>
                        <input
                          type="text"
                          placeholder="10-digit mobile number"
                          value={sffCallModal.otherApplicantMobile || ''}
                          onChange={(e) => setSffCallModal(prev => ({ ...prev, otherApplicantMobile: e.target.value }))}
                          className="w-full px-3.5 py-2.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                        />
                      </div>
                      <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-700/80 rounded-2xl space-y-2">
                        <label className="flex items-start gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={sffCallModal.isSelfDeclared || false}
                            onChange={(e) => setSffCallModal(prev => ({ ...prev, isSelfDeclared: e.target.checked }))}
                            className="w-5 h-5 mt-0.5 rounded-lg text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0"
                          />
                          <span className="text-xs font-black text-slate-900 dark:text-slate-100 leading-relaxed">
                            "I declare that I am getting this online form filled through SFF (Self Fill Forms) with the permission and consent of the candidate."
                          </span>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* NAVIGATION BUTTONS */}
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={() => setSffCallModal(prev => ({ ...prev, step: 'select_applicant' }))}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      disabled={!sffCallModal.isSelfDeclared || (sffCallModal.applicantType === 'Other' && !sffCallModal.otherApplicantName?.trim())}
                      onClick={() => setSffCallModal(prev => ({ ...prev, step: 'payment' }))}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span>Proceed to Payment</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: PAYMENT (PAYMENT CHARGE) */}
              {sffCallModal.step === 'payment' && (
                <div className="space-y-4 text-left pt-1">
                  {/* APPLICANT TYPE BADGE */}
                  <div className="flex items-center justify-between p-2.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span>Applicant Category:</span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white font-extrabold text-[11px]">
                      {sffCallModal.applicantType === 'Self' ? 'Self' : `Other (${sffCallModal.otherApplicantName})`}
                    </span>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto text-xl font-bold">
                      💳
                    </div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">
                      {sffCallModal.serviceName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Pay ₹{sffCallModal.amount || 30}/- processing charge for instant form submission & 30-min callback
                    </p>
                  </div>

                  {/* Fee Breakdown Card */}
                  <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                      <span>Service Charge Fee:</span>
                      <span className="font-mono text-slate-900 dark:text-white">₹{sffCallModal.amount || 30}/-</span>
                    </div>
                    <div className="flex items-center justify-between font-black text-emerald-900 dark:text-emerald-300 text-sm border-t border-emerald-200 dark:border-emerald-800/80 pt-1.5">
                      <span>Total Payable:</span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-mono">₹{sffCallModal.amount || 30}/-</span>
                    </div>
                  </div>

                  {/* 💳 OFFICIAL RAZORPAY ONLINE PAYMENT OPTION */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-amber-500/5 border border-amber-500/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-amber-500" />
                        <span className="text-xs font-black text-slate-900 dark:text-slate-100">
                          Instant Razorpay Online Payment
                        </span>
                      </div>
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-600 dark:text-amber-300 font-mono text-[10px] font-bold rounded-full border border-amber-500/30">
                        Cards / UPI / NetBanking
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      Pay directly via Cards, UPI, NetBanking, or Wallets using the active Razorpay Gateway.
                    </p>

                    <button
                      type="button"
                      disabled={sffCallModal.isPaying}
                      onClick={async () => {
                        setSffCallModal(prev => ({ ...prev, isPaying: true }));

                        const userRecord = user || JSON.parse(localStorage.getItem('sff_user') || '{}');
                        const uId = userRecord.id || userRecord.userId || 'SFF-USER';
                        const uName = sffCallModal.applicantType === 'Other' && sffCallModal.otherApplicantName
                          ? sffCallModal.otherApplicantName
                          : (userRecord.fullName || userRecord.name || 'SFF User');
                        const uEmail = userRecord.email || 'user@selffillforms.in';
                        const uMobile = sffCallModal.applicantType === 'Other' && sffCallModal.otherApplicantMobile
                          ? sffCallModal.otherApplicantMobile
                          : (userRecord.mobileNumber || userRecord.phone || userRecord.mobile || '');
                        const sTitle = sffCallModal.serviceName || 'Service Request';
                        const amt = sffCallModal.amount || 30;

                        const fbUid = userRecord.uid || user?.uid || '';
                        const sffUid = userRecord.sffUserId || userRecord.userId || uId || '';

                        const razorpayResult = await processRazorpayPayment({
                          amount: amt,
                          title: sTitle,
                          description: `SFF Service Fee for ${sTitle}`,
                          applicantName: uName,
                          applicantEmail: uEmail,
                          applicantMobile: uMobile,
                          firebaseUid: fbUid,
                          sffUserId: sffUid,
                        });

                        if (razorpayResult.success) {
                          const payId = razorpayResult.paymentId || `pay_${Date.now()}`;

                          adminStore.saveForm({
                            id: `FORM-${Date.now()}`,
                            formNumber: `SFF-${Math.floor(100000 + Math.random() * 900000)}`,
                            serviceId: 'srv-req',
                            serviceTitle: sTitle,
                            applicantId: uId,
                            applicantName: uName,
                            applicantEmail: uEmail,
                            applicantMobile: uMobile,
                            submissionDate: new Date().toISOString(),
                            status: 'Pending',
                            remarks: `Paid Online via Razorpay Gateway (Payment ID: ${payId}). Category: ${sffCallModal.applicantType}.`,
                            formData: { serviceName: sTitle, applicantType: sffCallModal.applicantType, otherName: sffCallModal.otherApplicantName, feePaid: amt, razorpayPaymentId: payId, isSelfDeclared: true },
                          });

                          adminStore.saveNotification({
                            id: `NOTIF-${Date.now()}`,
                            title: `🚨 Razorpay Payment Received: ${sTitle}`,
                            message: `User: ${uName} (${uMobile}) paid ₹${amt}/- online via Razorpay. Payment ID: ${payId}. Service: ${sTitle}`,
                            targetAudience: 'Admins Only',
                            priority: 'High',
                            sentDate: new Date().toISOString(),
                            status: 'Sent',
                            createdBy: 'Razorpay Auto-Verify',
                          });

                          adminStore.saveTransaction({
                            id: `TXN-${Date.now()}`,
                            type: 'Credit',
                            amount: Number(amt),
                            category: sTitle.toLowerCase().includes('job') ? 'Govt Job Application' : 'Service Fee',
                            description: `Razorpay Online Payment for "${sTitle}" from ${uName} (${uId})`,
                            applicantId: uId,
                            applicantName: uName,
                            applicantMobile: uMobile,
                            paymentMethod: 'Card',
                            utrNumber: payId,
                            date: new Date().toISOString(),
                            status: 'Completed',
                            remarks: `Razorpay Online Payment Verified. Payment ID: ${payId}`,
                          });

                          adminStore.addLog('Form', `Razorpay Online Payment ₹${amt} received for ${sTitle} (Payment ID: ${payId})`);

                          setSffCallModal(prev => ({ ...prev, isPaying: false, step: 'success' }));
                        } else {
                          setSffCallModal(prev => ({ ...prev, isPaying: false }));
                          alert(razorpayResult.error || 'Razorpay Payment could not be processed.');
                        }
                      }}
                      className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                    >
                      {sffCallModal.isPaying ? (
                        <span>Processing Razorpay Checkout...</span>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>Pay ₹{sffCallModal.amount || 30}/- Online with Razorpay</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      onClick={() => setSffCallModal(prev => ({ ...prev, step: 'declaration' }))}
                      className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      ← Back
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: SUCCESS MESSAGE */}
              {sffCallModal.step === 'success' && (
                <div className="space-y-4 pt-1">
                  {/* Pulsing Call Icon */}
                  <div className="relative w-20 h-20 mx-auto flex items-center justify-center pt-2">
                    <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" />
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 relative z-10">
                      <PhoneCall className="w-8 h-8 animate-bounce" />
                    </div>
                  </div>

                  {/* Title & Badge */}
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-xs font-black border border-emerald-300 dark:border-emerald-700">
                      <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      30 MIN CALLBACK ASSURED
                    </span>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white">
                      {sffCallModal.serviceName}
                    </h3>
                    <div className="inline-block px-3 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 font-extrabold text-[11px] border border-emerald-200 dark:border-emerald-800">
                      ₹{sffCallModal.amount || 30}/- Processing Charge Paid ✅
                    </div>
                  </div>

                  {/* Highlighting Message */}
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-400 dark:border-emerald-700 rounded-2xl space-y-2">
                    <p className="text-base sm:text-lg font-black text-emerald-950 dark:text-emerald-200 leading-snug">
                      For more information, you will receive a call from the SFF team within 30 minutes.
                    </p>
                  </div>

                  {/* Info Details */}
                  <div className="p-3.5 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-200 dark:border-slate-600 text-left text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                    <div className="flex justify-between font-medium">
                      <span>Service Name:</span>
                      <strong className="text-slate-900 dark:text-white font-extrabold">{sffCallModal.serviceName}</strong>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>Category:</span>
                      <strong className="text-slate-900 dark:text-white font-extrabold">{sffCallModal.applicantType === 'Self' ? 'Self' : `Other (${sffCallModal.otherApplicantName})`}</strong>
                    </div>
                    {user?.personalDetails?.fullName && (
                      <div className="flex justify-between font-medium">
                        <span>User Account:</span>
                        <strong className="text-slate-900 dark:text-white font-bold">{user.personalDetails.fullName}</strong>
                      </div>
                    )}
                    <div className="flex justify-between font-medium">
                      <span>Payment Status:</span>
                      <strong className="text-emerald-600 dark:text-emerald-400 font-extrabold">₹{sffCallModal.amount || 30}/- Received</strong>
                    </div>
                  </div>

                  <button
                    onClick={() => setSffCallModal({ isOpen: false, serviceName: '', amount: 30, step: 'select_applicant', applicantType: 'Self', isSelfDeclared: false, utrNumber: '', isPaying: false })}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-md transition-transform active:scale-95 cursor-pointer"
                  >
                    OK, Got It
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
