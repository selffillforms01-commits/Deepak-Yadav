import React, { useState, useEffect } from 'react';
import { Monitor, ArrowLeft, ShieldAlert, Laptop } from 'lucide-react';

interface DesktopGuardProps {
  children: React.ReactNode;
  portalName?: string;
  onReturnToUser?: () => void;
}

export const DesktopGuard: React.FC<DesktopGuardProps> = ({
  children,
  portalName = 'Admin / Maintenance',
  onReturnToUser
}) => {
  const [isMobileScreen, setIsMobileScreen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobileScreen(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (isMobileScreen) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center select-none font-sans z-50 relative">
        <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl space-y-6">
          <div className="relative inline-block">
            <div className="w-20 h-20 bg-amber-500/10 rounded-2xl border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
              <Laptop className="w-10 h-10" />
            </div>
            <div className="absolute -bottom-1 -right-1 bg-amber-500 text-slate-950 rounded-full p-1 shadow-md">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 bg-amber-500/15 text-amber-400 border border-amber-500/30 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider">
              Desktop Required
            </span>
            <h2 className="text-xl font-black text-slate-100 pt-1 tracking-tight">
              {portalName} Portal Access Restricted
            </h2>
            <p className="text-sm font-semibold text-amber-300 leading-relaxed bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 mt-2">
              "Please use a Desktop or Laptop to access the Admin/Maintenance Panel."
            </p>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            The {portalName} system is designed strictly for wide-screen desktop workstations to provide multi-column data tables, staff controls, and document processing workflows.
          </p>

          {onReturnToUser && (
            <button
              onClick={onReturnToUser}
              className="w-full py-3.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Mobile User Portal</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
