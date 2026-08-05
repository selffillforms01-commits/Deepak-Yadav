import React, { useState, useEffect } from 'react';
import {
  Key,
  ArrowLeft,
  Shield,
  Sparkles,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Save,
  CreditCard,
  ExternalLink,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { adminStore } from './adminStore';

interface AdminMyKeysProps {
  onBack: () => void;
  darkMode?: boolean;
}

export const AdminMyKeys: React.FC<AdminMyKeysProps> = ({ onBack }) => {
  const currentSettings = adminStore.getSettings();

  const [razorpayEnabled, setRazorpayEnabled] = useState<boolean>(
    currentSettings.razorpayEnabled ?? true
  );
  const [razorpayMode, setRazorpayMode] = useState<'test' | 'live'>(
    currentSettings.razorpayMode || 'test'
  );
  const [razorpayKeyId, setRazorpayKeyId] = useState<string>(
    currentSettings.razorpayKeyId || ''
  );
  const [razorpayKeySecret, setRazorpayKeySecret] = useState<string>(
    currentSettings.razorpayKeySecret || ''
  );
  const [razorpayWebhookSecret, setRazorpayWebhookSecret] = useState<string>(
    currentSettings.razorpayWebhookSecret || ''
  );

  const [showSecret, setShowSecret] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<string>('');
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  // Sync state if adminStore changes
  useEffect(() => {
    const handleStoreChange = () => {
      const updated = adminStore.getSettings();
      setRazorpayEnabled(updated.razorpayEnabled ?? true);
      setRazorpayMode(updated.razorpayMode || 'test');
      setRazorpayKeyId(updated.razorpayKeyId || '');
      setRazorpayKeySecret(updated.razorpayKeySecret || '');
      setRazorpayWebhookSecret(updated.razorpayWebhookSecret || '');
    };
    return adminStore.subscribe(handleStoreChange);
  }, []);

  // Save Razorpay Keys to Admin Store and Server API
  const handleSaveKeys = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess('');
    setTestResult(null);
    setIsSaving(true);

    const cleanKeyId = razorpayKeyId.trim();
    const cleanKeySecret = razorpayKeySecret.trim();
    const cleanWebhook = razorpayWebhookSecret.trim();

    // 1. Save locally to adminStore & Firestore
    adminStore.updateSettings({
      razorpayEnabled,
      razorpayMode,
      razorpayKeyId: cleanKeyId,
      razorpayKeySecret: cleanKeySecret,
      razorpayWebhookSecret: cleanWebhook,
    });

    adminStore.addLog(
      'System',
      `Updated Razorpay API Keys in Admin Settings [Mode: ${razorpayMode.toUpperCase()}, Key ID: ${cleanKeyId ? cleanKeyId.substring(0, 8) + '...' : 'Empty'}]`
    );

    // 2. Sync to Backend Server API
    try {
      const res = await fetch('/api/admin/razorpay-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpayEnabled,
          razorpayMode,
          razorpayKeyId: cleanKeyId,
          razorpayKeySecret: cleanKeySecret,
          razorpayWebhookSecret: cleanWebhook,
        }),
      });

      if (res.ok) {
        setSaveSuccess('Razorpay Account credentials saved successfully! All payment requests across SFF will now use these keys instantly.');
      } else {
        setSaveSuccess('Saved to Firestore & Admin Store successfully.');
      }
    } catch {
      setSaveSuccess('Saved to Admin Store & Firestore database.');
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveSuccess(''), 6000);
    }
  };

  // Test Razorpay Credentials with Razorpay API
  const handleTestKeys = async () => {
    setTestResult(null);
    setSaveSuccess('');

    if (!razorpayKeyId.trim() || !razorpayKeySecret.trim()) {
      setTestResult({
        success: false,
        message: 'Please enter both Razorpay Key ID and Key Secret before testing the connection.',
      });
      return;
    }

    setIsTesting(true);

    try {
      const res = await fetch('/api/admin/razorpay/test-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpayKeyId: razorpayKeyId.trim(),
          razorpayKeySecret: razorpayKeySecret.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setTestResult({
          success: true,
          message: data.message || 'Razorpay Key ID and Secret verified successfully!',
        });
      } else {
        setTestResult({
          success: false,
          message: data.error || 'Razorpay authentication failed. Please check your Key ID and Key Secret.',
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: 'Unable to connect to backend test endpoint. Please ensure your keys are saved.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Header with Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-xl transition-all cursor-pointer border border-slate-700 flex items-center justify-center"
              title="Return to System Settings"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-400">
              <Key className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-100 flex items-center gap-2">
                <span>My Keys</span>
                <span className="text-[10px] uppercase font-mono tracking-widest px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full">
                  Payment Gateway Credentials
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Configure your official Razorpay Key ID and Secret. The entire application will automatically use these keys for all payments without touching source code.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onBack}
          className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 flex items-center gap-2 cursor-pointer transition-all self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4 text-amber-400" />
          <span>Back to Settings</span>
        </button>
      </div>

      {/* Main Razorpay Credentials Form Card */}
      <form onSubmit={handleSaveKeys} className="space-y-6">
        <div className="p-6 sm:p-8 rounded-3xl border bg-[#0B132B] border-amber-500/30 shadow-2xl space-y-6">
          {/* Card Header & Status Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-black text-xl">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-slate-100">Razorpay Account Credentials</h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                      razorpayEnabled && razorpayKeyId
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {razorpayEnabled && razorpayKeyId ? 'Active & Ready' : 'Keys Needed'}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Enter your official Razorpay Key ID and Key Secret from Razorpay Dashboard
                </p>
              </div>
            </div>

            {/* Enable Gateway Toggle */}
            <div className="flex items-center gap-3 bg-[#1C2541]/80 p-3 rounded-2xl border border-slate-800 self-start md:self-auto">
              <label className="text-xs font-bold text-slate-300 cursor-pointer select-none">
                Enable Razorpay Gateway:
              </label>
              <button
                type="button"
                onClick={() => setRazorpayEnabled(!razorpayEnabled)}
                className={`w-12 h-6 rounded-full transition-colors relative p-1 cursor-pointer ${
                  razorpayEnabled ? 'bg-amber-500' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                    razorpayEnabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Feedback Banners */}
          {saveSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-3 animate-fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{saveSuccess}</span>
            </div>
          )}

          {testResult && (
            <div
              className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-3 animate-fade-in ${
                testResult.success
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
              }`}
            >
              {testResult.success ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          {/* Environment Mode Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              1. Select Razorpay Environment Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
              <button
                type="button"
                onClick={() => setRazorpayMode('test')}
                className={`p-4 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all ${
                  razorpayMode === 'test'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className={`p-2 rounded-xl ${razorpayMode === 'test' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                  🧪
                </div>
                <div>
                  <div className="text-xs font-black">Test Mode (Sandbox)</div>
                  <div className="text-[10px] text-slate-400">Use rzp_test_... Key ID for testing transactions</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRazorpayMode('live')}
                className={`p-4 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all ${
                  razorpayMode === 'live'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className={`p-2 rounded-xl ${razorpayMode === 'live' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                  🚀
                </div>
                <div>
                  <div className="text-xs font-black">Live Mode (Production)</div>
                  <div className="text-[10px] text-slate-400">Use rzp_live_... Key ID for real payments</div>
                </div>
              </button>
            </div>
          </div>

          {/* Razorpay Key ID Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-200">
                2. Razorpay Key ID <span className="text-amber-400">*</span>
              </label>
              <a
                href="https://dashboard.razorpay.com/#/app/keys"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
              >
                <span>Get Keys from Razorpay Dashboard</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <input
              type="text"
              value={razorpayKeyId}
              onChange={(e) => setRazorpayKeyId(e.target.value)}
              placeholder={razorpayMode === 'live' ? 'rzp_live_xxxxxxxxxxxxxx' : 'rzp_test_xxxxxxxxxxxxxx'}
              className="w-full p-3.5 bg-slate-900/90 border border-slate-700 rounded-2xl text-slate-100 font-mono text-xs focus:outline-none focus:border-amber-500 transition-colors"
              required
            />
            <p className="text-[11px] text-slate-400">
              Starts with <code className="text-amber-300 font-bold">rzp_test_</code> or <code className="text-emerald-300 font-bold">rzp_live_</code>
            </p>
          </div>

          {/* Razorpay Key Secret Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-200">
              3. Razorpay Key Secret <span className="text-amber-400">*</span>
            </label>
            <div className="relative">
              <input
                type={showSecret ? 'text' : 'password'}
                value={razorpayKeySecret}
                onChange={(e) => setRazorpayKeySecret(e.target.value)}
                placeholder="Enter your Razorpay Key Secret"
                className="w-full p-3.5 pr-12 bg-slate-900/90 border border-slate-700 rounded-2xl text-slate-100 font-mono text-xs focus:outline-none focus:border-amber-500 transition-colors"
                required
              />
              <button
                type="button"
                onClick={() => setShowSecret(!showSecret)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1 cursor-pointer"
                title={showSecret ? 'Hide Secret' : 'Show Secret'}
              >
                {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              Stored securely in system database & used only for backend order creation & signature verification.
            </p>
          </div>

          {/* Webhook Secret Input (Optional) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-200">
              4. Webhook Secret <span className="text-slate-500">(Optional)</span>
            </label>
            <input
              type="text"
              value={razorpayWebhookSecret}
              onChange={(e) => setRazorpayWebhookSecret(e.target.value)}
              placeholder="Optional Razorpay Webhook Secret"
              className="w-full p-3.5 bg-slate-900/90 border border-slate-700 rounded-2xl text-slate-100 font-mono text-xs focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
            <button
              type="button"
              disabled={isTesting || !razorpayKeyId || !razorpayKeySecret}
              onClick={handleTestKeys}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isTesting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
                  <span>Authenticating with Razorpay...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Test Connection with Razorpay</span>
                </>
              )}
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Saving Keys...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Razorpay Keys & Settings</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Information Guarantee Card */}
      <div className="p-6 rounded-3xl bg-[#1C2541]/80 border border-slate-800 space-y-3 max-w-4xl mx-auto">
        <div className="flex items-center gap-3 text-amber-400 font-bold text-xs uppercase tracking-wider">
          <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
          <span>Zero Source Code Touch Guarantee</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Whenever you change your Razorpay account in the future, simply enter your new Key ID and Key Secret on this page and click <strong className="text-amber-300">Save</strong>. All citizen payments, form fee collections, and application submissions across the entire portal will automatically use your new Razorpay account immediately. You will never need to open or edit any source files or environment variables.
        </p>
      </div>
    </div>
  );
};
