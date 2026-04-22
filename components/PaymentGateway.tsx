
import React, { useState, useEffect } from 'react';
import { PaymentMethod } from '../types';
import { CreditCard, Smartphone, Wallet, CheckCircle, Lock, Loader2, Apple, Globe, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';

interface PaymentGatewayProps {
  amount: number;
  onComplete: () => void;
  onCancel: () => void;
  context?: string; // e.g. 'Booking Expert' or 'Buying Product'
}

interface PaymentOption {
  id: PaymentMethod;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  regions?: string[]; // ISO country codes or region identifiers
}

const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: 'applepay',
    name: 'Apple Pay',
    description: 'Secure one-touch payment',
    icon: <Apple size={20} />,
    color: 'bg-surface-on text-surface',
    regions: ['US', 'GB', 'CA', 'AU', 'EU']
  },
  {
    id: 'googlepay',
    name: 'Google Pay',
    description: 'Fast checkout with Google',
    icon: <Globe size={20} />,
    color: 'bg-white text-gray-900',
    regions: ['US', 'GB', 'CA', 'AU', 'EU', 'IN']
  },
  {
    id: 'mpesa',
    name: 'M-Pesa',
    description: 'Direct Mobile Money',
    icon: <Smartphone size={20} />,
    color: 'bg-green-100 text-green-600',
    regions: ['KE', 'TZ', 'UG', 'GH', 'ZA', 'AFRICA']
  },
  {
    id: 'card',
    name: 'Credit / Debit Card',
    description: 'Visa, Mastercard, Amex',
    icon: <CreditCard size={20} />,
    color: 'bg-blue-100 text-blue-600'
  },
  {
    id: 'paypal',
    name: 'PayPal',
    description: 'Safe digital wallet',
    icon: <Wallet size={20} />,
    color: 'bg-blue-50 text-blue-700'
  },
  {
    id: 'skrill',
    name: 'Skrill',
    description: 'International transfer',
    icon: <Wallet size={20} />,
    color: 'bg-purple-100 text-purple-700'
  }
];

const PaymentGateway: React.FC<PaymentGatewayProps> = ({ amount, onComplete, onCancel, context }) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [userRegion, setUserRegion] = useState<string>('US');
  const [orderedOptions, setOrderedOptions] = useState<PaymentOption[]>(PAYMENT_OPTIONS);

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      let region = 'US';
      if (tz.includes('Nairobi') || tz.includes('Lagos') || tz.includes('Johannesburg') || tz.includes('Africa')) {
        region = 'AFRICA';
      } else if (tz.includes('London') || tz.includes('Paris') || tz.includes('Berlin')) {
        region = 'EU';
      } else if (tz.includes('Calcutta') || tz.includes('Asia')) {
        region = 'IN';
      }
      setUserRegion(region);

      const prioritized = [...PAYMENT_OPTIONS].sort((a, b) => {
        const aMatch = a.regions?.includes(region) ? 1 : 0;
        const bMatch = b.regions?.includes(region) ? 1 : 0;
        return bMatch - aMatch;
      });
      setOrderedOptions(prioritized);
    } catch (e) {
      console.error("Region detection failed", e);
    }
  }, []);

  const handlePayment = () => {
    if (!selectedMethod) return;
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);
      setTimeout(onComplete, 1800);
    }, 3000);
  };

  const platformFee = (amount * 0.02).toFixed(2);
  const total = (amount + parseFloat(platformFee)).toFixed(2);

  if (success) {
    return (
      <div className="fixed inset-0 z-[70] bg-surface flex flex-col items-center justify-center p-6 text-center animate-fade-in font-sans">
         <div className="w-24 h-24 bg-primary-container text-primary-onContainer rounded-m3-full flex items-center justify-center mb-6 shadow-lg shadow-primary/10 animate-bounce-short">
            <CheckCircle size={48} className="text-primary" />
         </div>
         <h3 className="text-3xl font-black text-surface-on tracking-tight">Verified</h3>
         <p className="text-surface-onVariant mt-2 font-medium">Transaction complete via {selectedMethod?.toUpperCase()}</p>
         <div className="mt-8 flex items-center gap-2 text-[10px] font-black text-surface-onVariant uppercase tracking-widest">
            <ShieldCheck size={14} /> Encrypted Record
         </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] bg-surface-on/30 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 transition-all duration-300 font-sans">
      <div className="bg-surface w-full max-w-md rounded-t-m3-xl sm:rounded-m3-xl p-8 animate-slide-in-bottom max-h-[95vh] overflow-y-auto border border-outline/10 shadow-2xl relative">
        
        <div className="flex items-center justify-between mb-8">
           <button 
             onClick={onCancel} 
             className="p-2 -ml-2 text-surface-onVariant hover:text-surface-on transition-colors bg-surface-variant rounded-m3-full"
           >
              <ArrowLeft size={24} />
           </button>
           <div className="bg-primary-container p-2 rounded-m3-md text-primary-onContainer">
              <Lock size={18} />
           </div>
        </div>

        <div className="text-center mb-8">
          <h3 className="text-2xl font-black text-surface-on tracking-tight">{context || 'Secure Checkout'}</h3>
          <p className="text-xs text-surface-onVariant font-black uppercase tracking-[0.2em] mt-1">Authorized Gateway</p>
        </div>

        <div className="bg-surface-variant p-6 rounded-m3-xl mb-8 border border-outline/10 shadow-inner">
           <div className="space-y-3">
              <div className="flex justify-between text-xs font-black text-surface-onVariant uppercase tracking-widest">
                <span>Subtotal</span>
                <span className="text-surface-on">${amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs font-black text-surface-onVariant uppercase tracking-widest">
                <span>Security Fee (2%)</span>
                <span className="text-surface-on">${platformFee}</span>
              </div>
              <div className="pt-4 mt-2 border-t border-outline/10 flex justify-between items-center">
                <span className="text-sm font-black text-surface-on uppercase">Total Due</span>
                <span className="text-3xl font-black text-primary tracking-tighter">${total}</span>
              </div>
           </div>
        </div>

        <div className="flex justify-between items-center mb-4 px-1">
          <h4 className="font-black text-[10px] text-surface-onVariant uppercase tracking-[0.2em]">Select Provider</h4>
          {userRegion && (
            <span className="text-[10px] font-black bg-secondary-container text-secondary-onContainer px-2 py-1 rounded-m3-sm">
              {userRegion}
            </span>
          )}
        </div>

        <div className="grid gap-3 mb-8">
           {orderedOptions.map((opt) => {
             const isRecommended = opt.regions?.includes(userRegion);
             const isSelected = selectedMethod === opt.id;
             
             return (
               <button 
                 key={opt.id}
                 onClick={() => setSelectedMethod(opt.id)}
                 className={`group w-full flex items-center justify-between p-4 rounded-m3-lg border-2 transition-all duration-200 relative overflow-hidden ${
                   isSelected 
                     ? 'border-primary bg-primary-container/30' 
                     : 'border-outline/5 hover:border-outline/10 bg-surface'
                 }`}
               >
                  <div className="flex items-center gap-4 relative z-10">
                     <div className={`p-3 rounded-m3-md transition-colors ${isSelected ? 'bg-primary text-primary-on' : opt.color}`}>
                        {opt.icon}
                     </div>
                     <div className="text-left">
                        <div className="font-bold text-surface-on text-sm flex items-center gap-2 leading-none">
                           {opt.name}
                           {isRecommended && !isSelected && (
                             <span className="text-[8px] font-black bg-secondary-container text-secondary-onContainer px-1.5 py-0.5 rounded-m3-sm leading-none uppercase">Local</span>
                           )}
                        </div>
                        <div className="text-[10px] text-surface-onVariant font-bold mt-1 uppercase tracking-wider">{opt.description}</div>
                     </div>
                  </div>
                  <div className={`w-5 h-5 rounded-m3-full border-2 flex items-center justify-center transition-all ${isSelected ? 'border-primary bg-primary' : 'border-outline/20'}`}>
                     {isSelected && <div className="w-1.5 h-1.5 bg-primary-on rounded-m3-full" />}
                  </div>
               </button>
             );
           })}
        </div>

        <div className="space-y-4">
          <button 
            onClick={handlePayment}
            disabled={!selectedMethod || processing}
            className="w-full bg-primary text-primary-on py-5 rounded-m3-full font-bold text-lg shadow-xl shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-50 active:scale-[0.98] transition-all relative overflow-hidden group"
          >
             {processing ? (
               <>
                 <Loader2 className="animate-spin" size={24} /> 
                 <span className="tracking-tight uppercase text-xs font-black">Authorizing...</span>
               </>
             ) : (
               <>
                 <span className="uppercase text-sm font-black tracking-widest">Pay Securely</span>
                 <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
               </>
             )}
             {!processing && (
               <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-[1.5s] ease-in-out bg-gradient-to-r from-transparent via-primary-on/10 to-transparent skew-x-12 pointer-events-none"></div>
             )}
          </button>
          
          <button 
            onClick={onCancel}
            disabled={processing}
            className="w-full text-surface-onVariant py-2 font-black text-[10px] uppercase tracking-widest hover:text-surface-on transition-colors"
          >
             Discard Order
          </button>
        </div>

        <div className="mt-8 flex justify-center items-center gap-6 opacity-30 grayscale pointer-events-none">
           <div className="flex items-center gap-1 font-black text-[9px] text-surface-onVariant">
             <ShieldCheck size={12} /> PCI COMPLIANT
           </div>
           <div className="flex items-center gap-1 font-black text-[9px] text-surface-onVariant">
             <Lock size={12} /> SSL 256-BIT
           </div>
        </div>

      </div>
    </div>
  );
};

export default PaymentGateway;
