import React, { useState } from 'react';
import { BackgroundCurves } from './components/BackgroundCurves';
import { LoginPage } from './components/LoginPage';
import { AdminLoginPlaceholder } from './components/AdminLoginPlaceholder';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { AdminLayout } from './components/admin/AdminLayout';
import { PortalRoute, DashboardTab, UserProfile } from './types';

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<PortalRoute>('citizen-login');
  const [currentTab, setCurrentTab] = useState<DashboardTab>('home');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string>('/sff-logo.svg');

  const [user, setUser] = useState<UserProfile>({
    name: '',
    email: '',
    mobile: '',
    aadhaarLast4: '',
    address: '',
    district: '',
    state: '',
    pincode: ''
  });

  const handleLoginSuccess = (username: string) => {
    if (username) {
      setUser((prev) => ({
        ...prev,
        email: username.includes('@') ? username : `${username}@citizen.gov.in`,
        name: username.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || 'Citizen User'
      }));
    }
    setIsLoggedIn(true);
    setCurrentRoute('dashboard');
    setCurrentTab('home'); // Default page after login is Home
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentRoute('citizen-login');
    setCurrentTab('home');
  };

  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900 font-sans antialiased overflow-x-hidden selection:bg-[#0B3B8C] selection:text-white">
      {/* Background abstract curves & light blue gradient for non-dashboard views */}
      {!isLoggedIn && currentRoute !== 'admin-dashboard' && <BackgroundCurves />}

      {/* Dynamic View Routing */}
      {currentRoute === 'admin-dashboard' ? (
        <AdminLayout
          onLogout={handleLogout}
          logoUrl={logoUrl}
          onLogoChange={(newUrl) => setLogoUrl(newUrl)}
        />
      ) : isLoggedIn && currentRoute === 'dashboard' ? (
        <DashboardLayout
          user={user}
          currentTab={currentTab}
          onTabChange={setCurrentTab}
          onLogout={handleLogout}
          onUpdateUser={(updated) => setUser(updated)}
          logoUrl={logoUrl}
        />
      ) : currentRoute === 'citizen-login' ? (
        <LoginPage
          onNavigate={(route) => setCurrentRoute(route)}
          onLoginSuccess={handleLoginSuccess}
          logoUrl={logoUrl}
          onLogoChange={(newUrl) => setLogoUrl(newUrl)}
        />
      ) : (
        <AdminLoginPlaceholder
          route={currentRoute as 'admin-login' | 'maintenance-login'}
          onBack={() => setCurrentRoute('citizen-login')}
          onEnterAdmin={() => setCurrentRoute('admin-dashboard')}
          logoUrl={logoUrl}
        />
      )}
    </div>
  );
}

