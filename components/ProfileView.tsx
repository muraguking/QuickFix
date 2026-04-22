
import React, { useState } from 'react';
import { SubscriptionTier, SubscriptionTierId } from '../types';
import { Check, User, Wrench, ShieldCheck, ScanFace, CheckCircle, Zap, ChevronRight, Crown, Camera, Image as ImageIcon, Sliders, Shield } from 'lucide-react';
import BiometricVerification from './BiometricVerification';

const TIERS: SubscriptionTier[] = [
  {
    id: 'free',
    name: 'Quick Fix Free',
    price: '$0',
    features: ['5 Free Scans/mo', 'Basic Diagnosis', 'Community Support'],
    color: 'bg-surface-variant border-outline/10'
  },
  {
    id: 'plus',
    name: 'Quick Fix+',
    price: '$4.99',
    features: ['Unlimited Scans', 'AR Guidance', 'No Ads', 'Priority Support'],
    color: 'bg-secondary-container border-secondary/20 ring-1 ring-secondary'
  },
  {
    id: 'pro',
    name: 'Quick Fix Pro',
    price: '$9.99',
    features: ['Everything in Plus', 'Offline Mode', 'Video Expert Discount', 'Unlimited Audio Diagnostics'],
    color: 'bg-primary text-primary-on border-primary/10'
  }
];

interface ProfileViewProps {
  userName: string;
  userAvatar: string | null;
  userTier: SubscriptionTierId;
  onUpgrade: () => void;
  onTriggerCamera: () => void;
  onOpenSettings: (mode: 'privacy-settings' | 'app-preferences') => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ 
  userName, 
  userAvatar, 
  userTier, 
  onUpgrade,
  onTriggerCamera,
  onOpenSettings
}) => {
  const [showVerification, setShowVerification] = useState(false);
  const [isUserVerified, setIsUserVerified] = useState(false);

  const handleVerificationSuccess = () => {
    setShowVerification(false);
    setIsUserVerified(true);
  };

  if (showVerification) {
     return <BiometricVerification onVerified={handleVerificationSuccess} onCancel={() => setShowVerification(false)} />;
  }

  return (
    <div className="p-6 pb-32 min-h-screen bg-surface font-sans animate-fade-in">
      <h2 className="text-3xl font-black text-surface-on tracking-tighter mb-8 pt-4 italic">Settings</h2>

      {/* User Info & Avatar */}
      <div className="flex flex-col items-center mb-10">
         <div className="relative group">
            <div className="w-28 h-28 rounded-m3-xl bg-surface shadow-sm border border-outline/10 overflow-hidden flex items-center justify-center transition-transform active:scale-95">
               {userAvatar ? (
                  <img src={userAvatar} alt="Profile" className="w-full h-full object-cover" />
               ) : (
                  <div className="text-surface-onVariant">
                     <User size={56} />
                  </div>
               )}
            </div>
            <button 
              onClick={onTriggerCamera}
              className="absolute -bottom-2 -right-2 bg-primary text-primary-on p-3 rounded-m3-lg shadow-lg shadow-primary/10 border-4 border-surface hover:bg-primary/90 transition-colors active:rotate-12"
            >
               <Camera size={18} />
            </button>
         </div>
         <h3 className="mt-4 text-xl font-black text-surface-on tracking-tight">{userName}</h3>
         <p className="text-[10px] text-surface-onVariant font-black uppercase tracking-widest mt-1">Standard Account</p>
      </div>

      {/* Subscription Card */}
      <div className="bg-surface-variant rounded-m3-xl p-6 shadow-sm border border-outline/10 mb-8">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-xs font-black text-surface-onVariant uppercase tracking-widest">Active Subscription</h3>
           <button onClick={onUpgrade} className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline">Manage</button>
        </div>
        <div className="flex items-center gap-4">
           <div className={`w-14 h-14 rounded-m3-lg flex items-center justify-center ${
              userTier === 'pro' ? 'bg-primary text-primary-on' : userTier === 'plus' ? 'bg-primary-container text-primary' : 'bg-surface text-surface-onVariant'
           }`}>
              {userTier === 'pro' ? <Crown size={32} /> : userTier === 'plus' ? <Zap size={32} /> : <ShieldCheck size={32} />}
           </div>
           <div>
              <h4 className="font-black text-lg text-surface-on tracking-tight">{TIERS.find(t => t.id === userTier)?.name}</h4>
              <p className="text-xs text-surface-onVariant font-bold uppercase tracking-widest">
                 {userTier === 'free' ? 'Basic AI Diagnostics' : 'Premium Access Enabled'}
              </p>
           </div>
        </div>
        {userTier === 'free' && (
           <button 
             onClick={onUpgrade}
             className="w-full mt-6 bg-primary text-primary-on py-4 rounded-m3-lg font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/10 active:scale-95 transition-all"
           >
              Upgrade for Pro Tools
           </button>
        )}
      </div>

      {/* Identity Verification Card */}
      <div className={`mb-8 p-6 rounded-m3-xl border-2 shadow-sm flex items-center justify-between transition-all ${isUserVerified ? 'bg-surface border-primary/10' : 'bg-surface border-tertiary/10'}`}>
           <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-m3-lg flex items-center justify-center ${isUserVerified ? 'bg-primary-container text-primary' : 'bg-tertiary-container text-tertiary'}`}>
                 {isUserVerified ? <CheckCircle size={24}/> : <ScanFace size={24}/>}
              </div>
              <div>
                 <h3 className="font-black text-surface-on tracking-tight">
                    {isUserVerified ? 'Identity Verified' : 'Unverified Identity'}
                 </h3>
                 <p className="text-[10px] text-surface-onVariant font-black uppercase tracking-widest mt-0.5">
                    {isUserVerified ? 'Authorized for Market' : 'Required for checkout'}
                 </p>
              </div>
           </div>
           {!isUserVerified && (
             <button 
                onClick={() => setShowVerification(true)}
                className="p-2 bg-tertiary-container text-tertiary rounded-m3-md hover:bg-tertiary hover:text-tertiary-on transition-all"
             >
                <ChevronRight size={20} />
             </button>
           )}
        </div>

      <div className="bg-surface-variant rounded-m3-xl p-6 shadow-sm border border-outline/10">
         <h3 className="text-xs font-black text-surface-onVariant uppercase tracking-widest mb-4 ml-1">Configuration</h3>
         <div className="space-y-2">
            <button 
               onClick={() => onOpenSettings('privacy-settings')}
               className="w-full text-left p-4 hover:bg-surface rounded-m3-lg font-bold text-surface-on text-sm flex items-center justify-between group transition-all"
            >
               <div className="flex items-center gap-3">
                  <Shield size={18} className="text-surface-onVariant" />
                  <span>Privacy Settings</span>
               </div>
               <ChevronRight size={16} className="text-surface-onVariant group-hover:text-surface-on" />
            </button>
            <button 
               onClick={() => onOpenSettings('app-preferences')}
               className="w-full text-left p-4 hover:bg-surface rounded-m3-lg font-bold text-surface-on text-sm flex items-center justify-between group transition-all"
            >
               <div className="flex items-center gap-3">
                  <Sliders size={18} className="text-surface-onVariant" />
                  <span>App Preferences</span>
               </div>
               <ChevronRight size={16} className="text-surface-onVariant group-hover:text-surface-on" />
            </button>
            <button className="w-full text-left p-4 hover:bg-error-container rounded-m3-lg font-bold text-error text-sm flex items-center justify-between group transition-all mt-4 border-t border-outline/10 pt-6">
               <span className="font-black uppercase tracking-widest text-xs">Sign Out</span>
               <ChevronRight size={16} className="text-error/30 group-hover:text-error" />
            </button>
         </div>
      </div>
    </div>
  );
};

export default ProfileView;
