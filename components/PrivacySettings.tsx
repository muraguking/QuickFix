
import React, { useState } from 'react';
import { ArrowLeft, Shield, EyeOff, MapPin, Trash2, Fingerprint, Lock, ShieldCheck, CheckCircle } from 'lucide-react';

interface PrivacySettingsProps {
  onBack: () => void;
}

const PrivacySettings: React.FC<PrivacySettingsProps> = ({ onBack }) => {
  const [settings, setSettings] = useState({
    aiTraining: true,
    publicProfile: false,
    locationPrivacy: true,
    biometricLock: true,
  });

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleClearHistory = () => {
    setShowConfirmModal(true);
  };

  const confirmClearHistory = () => {
    setShowConfirmModal(false);
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 3000);
  };

  const Toggle = ({ active, onClick }: { active: boolean; onClick: () => void }) => (
    <button 
      onClick={onClick}
      className={`w-12 h-6 rounded-m3-full transition-all relative ${active ? 'bg-secondary' : 'bg-surface-variant'}`}
    >
      <div className={`absolute top-1 w-4 h-4 ${active ? 'bg-secondary-on' : 'bg-white'} rounded-m3-full transition-all ${active ? 'left-7' : 'left-1 shadow-sm'}`} />
    </button>
  );

  return (
    <div className="min-h-screen bg-surface p-6 pb-24 font-sans animate-fade-in">
      {/* Custom Confirm Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-[100] bg-surface-on/40 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-surface w-full max-w-sm rounded-m3-xl p-8 shadow-2xl animate-scale-up border border-outline/10">
            <div className="w-16 h-16 bg-error-container text-error-onContainer rounded-m3-lg flex items-center justify-center mb-6 mx-auto">
              <Trash2 size={32} />
            </div>
            <h3 className="text-2xl font-black text-surface-on text-center mb-2 tracking-tight">Clear History?</h3>
            <p className="text-surface-onVariant text-sm text-center mb-8 leading-relaxed font-medium">
              This will permanently delete your entire scan history. This action cannot be undone.
            </p>
            <div className="space-y-3">
              <button onClick={confirmClearHistory} className="w-full bg-error text-error-on py-4 rounded-m3-full font-bold shadow-lg shadow-error/20 active:scale-95 transition-all">
                Delete Everything
              </button>
              <button onClick={() => setShowConfirmModal(false)} className="w-full py-4 text-surface-onVariant font-bold text-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Alert Toast */}
      {showAlert && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] bg-primary text-primary-on px-6 py-3 rounded-m3-full shadow-2xl flex items-center gap-3 animate-slide-in-bottom">
          <CheckCircle size={18} className="text-primary-on" />
          <span className="text-sm font-bold">History cleared successfully</span>
        </div>
      )}

      <div className="flex items-center gap-4 mb-10 pt-4">
        <button onClick={onBack} className="p-3 bg-surface rounded-m3-full shadow-sm border border-outline/10 text-surface-onVariant hover:text-surface-on transition-all active:scale-90">
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-black text-surface-on tracking-tighter">Privacy Center</h2>
      </div>

      <div className="space-y-6">
        {/* Security Overview */}
        <div className="bg-primary rounded-m3-xl p-6 text-primary-on shadow-md shadow-primary/20 flex items-center gap-5 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-m3-full blur-3xl -mr-10 -mt-10"></div>
           <div className="bg-white/20 p-4 rounded-m3-lg relative z-10">
              <ShieldCheck size={28} />
           </div>
           <div className="relative z-10">
              <h3 className="font-bold text-lg leading-tight">Your data is safe.</h3>
              <p className="text-primary-on/80 text-[10px] font-black uppercase tracking-widest mt-1">End-to-End Encrypted</p>
           </div>
        </div>

        {/* Data Usage Section */}
        <div className="bg-surface rounded-m3-xl p-6 shadow-sm border border-outline/10">
           <h3 className="text-[10px] font-black text-surface-onVariant uppercase tracking-widest mb-6 ml-1">Data & Intelligence</h3>
           
           <div className="space-y-6">
              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary-container text-primary-onContainer rounded-m3-md"><Shield size={20}/></div>
                    <div>
                       <p className="text-sm font-bold text-surface-on">AI Model Training</p>
                       <p className="text-[10px] text-surface-onVariant font-medium">Allow anonymous data to improve AI</p>
                    </div>
                 </div>
                 <Toggle active={settings.aiTraining} onClick={() => toggleSetting('aiTraining')} />
              </div>

              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-surface-variant text-surface-onVariant rounded-m3-md"><EyeOff size={20}/></div>
                    <div>
                       <p className="text-sm font-bold text-surface-on">Incognito Browsing</p>
                       <p className="text-[10px] text-surface-onVariant font-medium">Hide activity from local history</p>
                    </div>
                 </div>
                 <Toggle active={settings.publicProfile} onClick={() => toggleSetting('publicProfile')} />
              </div>
           </div>
        </div>

        {/* Access Section */}
        <div className="bg-surface rounded-m3-xl p-6 shadow-sm border border-outline/10">
           <h3 className="text-[10px] font-black text-surface-onVariant uppercase tracking-widest mb-6 ml-1">Permissions</h3>
           
           <div className="space-y-6">
              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-secondary-container text-secondary-onContainer rounded-m3-md"><MapPin size={20}/></div>
                    <div>
                       <p className="text-sm font-bold text-surface-on">Smart Location</p>
                       <p className="text-[10px] text-surface-onVariant font-medium">Share only during active service</p>
                    </div>
                 </div>
                 <Toggle active={settings.locationPrivacy} onClick={() => toggleSetting('locationPrivacy')} />
              </div>

              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-tertiary-container text-tertiary-onContainer rounded-m3-md"><Fingerprint size={20}/></div>
                    <div>
                       <p className="text-sm font-bold text-surface-on">Biometric Vault</p>
                       <p className="text-[10px] text-surface-onVariant font-medium">Face/Fingerprint for checkout</p>
                    </div>
                 </div>
                 <Toggle active={settings.biometricLock} onClick={() => toggleSetting('biometricLock')} />
              </div>
           </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-error-container rounded-m3-xl p-6 border border-error/10">
           <h3 className="text-[10px] font-black text-error uppercase tracking-widest mb-4 ml-1">Storage Management</h3>
           <button 
             onClick={handleClearHistory}
             className="w-full bg-surface text-error p-4 rounded-m3-lg flex items-center justify-between hover:bg-error hover:text-error-on transition-all group border border-error/5"
           >
              <div className="flex items-center gap-3">
                 <Trash2 size={18} />
                 <span className="text-sm font-bold">Clear All Scan History</span>
              </div>
              <Lock size={14} className="opacity-40 group-hover:opacity-100" />
           </button>
        </div>

        <p className="text-center text-[10px] text-surface-onVariant font-black uppercase tracking-[0.2em] px-10 leading-relaxed">
          Your privacy is governed by the Quick Fix Foundation Protocol. No data is ever sold to third parties.
        </p>
      </div>
    </div>
  );
};

export default PrivacySettings;
