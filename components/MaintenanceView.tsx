
import React, { useState } from 'react';
import { MaintenanceItem } from '../types';
import { Bell, Calendar, CheckCircle, Plus, ArrowLeft } from 'lucide-react';

interface MaintenanceViewProps {
  onBack: () => void;
}

const MOCK_REMINDERS: MaintenanceItem[] = [
  { id: '1', name: 'Change Engine Oil', category: 'car', dueDate: '2024-11-15', interval: 'Every 6 months' },
  { id: '2', name: 'Clean AC Filters', category: 'home', dueDate: '2024-10-01', interval: 'Monthly', lastServiced: '2024-09-01' },
  { id: '3', name: 'Descaling Coffee Machine', category: 'appliance', dueDate: '2024-10-20', interval: 'Every 3 months' },
];

const MaintenanceView: React.FC<MaintenanceViewProps> = ({ onBack }) => {
  const [items, setItems] = useState(MOCK_REMINDERS);

  return (
    <div className="min-h-screen bg-surface p-6 pb-24">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
           <button onClick={onBack} className="bg-surface-variant p-2 rounded-full border border-outline/10 text-surface-on">
              <ArrowLeft size={20} />
           </button>
           <h2 className="text-2xl font-bold text-surface-on">Maintenance</h2>
        </div>
        <button className="bg-primary text-primary-on p-2 rounded-full shadow-sm hover:shadow-md transition-shadow">
           <Plus size={24} />
        </button>
      </div>

      <div className="bg-primary-container rounded-m3-xl p-6 text-primary-onContainer mb-8 relative overflow-hidden">
         <div className="relative z-10">
            <h3 className="font-bold text-lg mb-1">You're on track!</h3>
            <p className="opacity-80 text-sm mb-4">Next task due in 5 days.</p>
            <div className="flex gap-4">
               <div className="bg-primary-onContainer/10 p-2 rounded-m3-md text-center min-w-[60px]">
                  <div className="text-xl font-bold">3</div>
                  <div className="text-[10px] uppercase opacity-80">Upcoming</div>
               </div>
               <div className="bg-primary-onContainer/10 p-2 rounded-m3-md text-center min-w-[60px]">
                  <div className="text-xl font-bold">12</div>
                  <div className="text-[10px] uppercase opacity-80">Done</div>
               </div>
            </div>
         </div>
         <Bell className="absolute -bottom-4 -right-4 text-primary opacity-20" size={120} />
      </div>

      <h3 className="font-bold text-surface-on mb-4">Upcoming Tasks</h3>
      <div className="space-y-3">
         {items.map(item => (
            <div key={item.id} className="bg-surface-variant p-4 rounded-m3-lg border border-outline/10 shadow-sm flex items-center justify-between">
               <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                     item.category === 'car' ? 'bg-primary/10 text-primary' : 
                     item.category === 'home' ? 'bg-tertiary/10 text-tertiary' : 'bg-secondary/10 text-secondary'
                  }`}>
                     <Calendar size={20} />
                  </div>
                  <div>
                     <h4 className="font-bold text-surface-on">{item.name}</h4>
                     <p className="text-xs text-surface-onVariant">Due: {item.dueDate} • {item.interval}</p>
                  </div>
               </div>
               <button className="text-outline hover:text-primary transition-colors">
                  <CheckCircle size={24} />
               </button>
            </div>
         ))}
      </div>
      
      <div className="mt-6 text-center text-xs text-surface-onVariant opacity-60">
         Scan an item with the main camera to auto-add reminders.
      </div>
    </div>
  );
};

export default MaintenanceView;
