
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Moon, Sun, Monitor, Bell, Sliders, Globe, Ruler, Volume2, Sparkles } from 'lucide-react';

interface AppPreferencesProps {
  onBack: () => void;
}

const AppPreferences: React.FC<AppPreferencesProps> = ({ onBack }) => {
  const [theme, setThemeState] = useState<'light' | 'dark' | 'system'>((localStorage.getItem('theme') as any) || 'system');
  const [notifications, setNotifications] = useState(true);
  const [units, setUnits] = useState<'metric' | 'imperial'>('metric');
  const [language, setLanguage] = useState('English');

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
    if ((window as any).applyTheme) {
      (window as any).applyTheme(newTheme);
    }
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
      <div className="flex items-center gap-4 mb-10 pt-4">
        <button onClick={onBack} className="p-3 bg-surface rounded-m3-full shadow-sm border border-outline/10 text-surface-onVariant hover:text-surface-on transition-all active:scale-90">
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-black text-surface-on tracking-tighter">App Settings</h2>
      </div>

      <div className="space-y-6">
        {/* Theme Picker */}
        <div className="bg-surface-variant rounded-m3-xl p-8 shadow-sm border border-outline/10">
           <h3 className="text-[10px] font-black text-surface-onVariant uppercase tracking-widest mb-6 ml-1 flex items-center gap-2">
              <Sparkles size={12} className="text-primary" /> Interface Theme
           </h3>
           <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'system', label: 'System', icon: Monitor }
              ].map(opt => (
                <button 
                  key={opt.id}
                  onClick={() => handleThemeChange(opt.id as any)}
                  className={`flex flex-col items-center justify-center p-4 rounded-m3-xl border-2 transition-all ${
                    theme === opt.id 
                      ? 'bg-primary border-primary text-primary-on shadow-md' 
                      : 'bg-surface border-transparent text-surface-onVariant hover:bg-surface-variant'
                  }`}
                >
                   <opt.icon size={24} className="mb-2" />
                   <span className="text-[10px] font-black uppercase tracking-widest">{opt.label}</span>
                </button>
              ))}
           </div>
        </div>

        {/* App Behaviors */}
        <div className="bg-surface-variant rounded-m3-xl p-8 shadow-sm border border-outline/10">
           <h3 className="text-[10px] font-black text-surface-onVariant uppercase tracking-widest mb-6 ml-1">Daily Experience</h3>
           
           <div className="space-y-8">
              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-secondary-container text-secondary-onContainer rounded-m3-lg"><Bell size={20}/></div>
                    <div>
                       <p className="text-sm font-bold text-surface-on">Push Notifications</p>
                       <p className="text-[10px] text-surface-onVariant font-medium">Alerts for repairs & maintenance</p>
                    </div>
                 </div>
                 <Toggle active={notifications} onClick={() => setNotifications(!notifications)} />
              </div>

              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-tertiary-container text-tertiary-onContainer rounded-m3-lg"><Volume2 size={20}/></div>
                    <div>
                       <p className="text-sm font-bold text-surface-on">Audio Feedback</p>
                       <p className="text-[10px] text-surface-onVariant font-medium">Voice confirmation after scans</p>
                    </div>
                 </div>
                 <Toggle active={true} onClick={() => {}} />
              </div>
           </div>
        </div>

        {/* Region & Localization */}
        <div className="bg-surface-variant rounded-m3-xl p-8 shadow-sm border border-outline/10">
           <h3 className="text-[10px] font-black text-surface-onVariant uppercase tracking-widest mb-6 ml-1">Localization</h3>
           
           <div className="space-y-6">
              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary-container text-primary-onContainer rounded-m3-lg"><Ruler size={20}/></div>
                    <p className="text-sm font-bold text-surface-on">Measurement System</p>
                 </div>
                 <select 
                    value={units}
                    onChange={(e) => setUnits(e.target.value as any)}
                    className="bg-surface p-2 rounded-m3-lg text-[10px] font-black uppercase outline-none text-surface-on border border-outline/10"
                 >
                    <option value="metric">Metric (mm/kg)</option>
                    <option value="imperial">Imperial (in/lb)</option>
                 </select>
              </div>

              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-secondary-container text-secondary-onContainer rounded-m3-lg"><Globe size={20}/></div>
                    <p className="text-sm font-bold text-surface-on">Language</p>
                 </div>
                 <button className="flex items-center gap-2 text-[10px] font-black uppercase text-primary">
                    {language} <Sliders size={12} />
                 </button>
              </div>
           </div>
        </div>

        <button 
           onClick={onBack}
           className="w-full bg-secondary text-secondary-on py-5 rounded-m3-xl font-black text-sm uppercase tracking-widest shadow-lg shadow-secondary/20 active:scale-95 transition-all"
        >
           Save All Changes
        </button>
      </div>
    </div>
  );
};

export default AppPreferences;
