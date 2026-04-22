
import React, { useState, useMemo } from 'react';
import { InventoryItem } from '../types';
import { Archive, AlertCircle, Plus, ArrowLeft, Search, X, Save, Camera, Sparkles } from 'lucide-react';

interface InventoryViewProps {
  onBack: () => void;
  items: InventoryItem[];
  onScan: () => void;
  onUpdateItems: (items: InventoryItem[]) => void;
}

const InventoryView: React.FC<InventoryViewProps> = ({ onBack, items, onScan, onUpdateItems }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', category: '', quantity: 1 });

  const filteredItems = useMemo(() => {
    return items.filter(item => 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [items, searchQuery]);

  const stats = useMemo(() => {
    return {
      expired: items.filter(i => i.status === 'expired').length,
      low: items.filter(i => i.status === 'low').length,
    };
  }, [items]);

  const handleAddItem = () => {
    if (!newItem.name) return;
    
    const item: InventoryItem = {
      id: Date.now().toString(),
      name: newItem.name,
      category: newItem.category || 'General',
      quantity: newItem.quantity,
      status: 'ok'
    };
    
    onUpdateItems([item, ...items]);
    setShowAddModal(false);
    setNewItem({ name: '', category: '', quantity: 1 });
  };

  const incrementQty = (id: string) => {
    onUpdateItems(items.map(i => i.id === id ? { ...i, quantity: i.quantity + 1, status: i.quantity + 1 > 2 ? 'ok' : i.status } : i));
  };

  return (
    <div className="min-h-screen bg-surface p-6 pb-24 relative font-sans">
      <div className="flex justify-between items-center mb-8 pt-4">
        <div className="flex items-center gap-4">
           <button onClick={onBack} className="bg-surface-variant p-2 rounded-m3-full border border-outline/10 text-surface-onVariant hover:text-surface-on transition-all shadow-sm">
              <ArrowLeft size={24} />
           </button>
           <h2 className="text-3xl font-black text-surface-on tracking-tighter">Inventory</h2>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-primary text-primary-on p-3 rounded-m3-lg shadow-md active:scale-95 transition-all"
        >
           <Plus size={24} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <button 
          onClick={onScan}
          className="col-span-2 bg-primary p-8 rounded-m3-xl shadow-lg flex items-center justify-between text-primary-on active:scale-[0.98] transition-all group overflow-hidden relative"
        >
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-m3-full blur-2xl -mr-10 -mt-10 group-hover:scale-125 transition-transform duration-700"></div>
           <div className="relative z-10 text-left">
              <h3 className="text-xl font-black tracking-tight mb-1">AI Smart Scanner</h3>
              <p className="opacity-80 text-[11px] font-bold uppercase tracking-widest">Identify & Stock items</p>
           </div>
           <div className="bg-primary-on/20 p-4 rounded-m3-lg backdrop-blur-md relative z-10 group-hover:rotate-12 transition-transform">
              <Camera size={28} />
           </div>
        </button>
      </div>

      <div className="relative mb-8">
         <input 
            type="text" 
            placeholder="Search your workshop..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full p-4 pl-12 rounded-m3-lg border border-outline/10 bg-surface-variant focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all font-medium shadow-sm text-surface-on" 
         />
         <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-onVariant" size={20} />
      </div>

      <div className="flex gap-4 mb-8 overflow-x-auto pb-2 no-scrollbar">
         {stats.expired > 0 && (
            <div className="bg-error-container border border-error/20 rounded-m3-xl p-5 flex items-center gap-4 min-w-[240px] shrink-0">
               <div className="bg-surface p-3 rounded-m3-lg shadow-sm text-error"><AlertCircle size={24} /></div>
               <div>
                  <div className="font-black text-error-onContainer tracking-tight">{stats.expired} Expired Items</div>
                  <div className="text-[11px] text-error font-bold uppercase tracking-widest mt-0.5">Replacement suggested</div>
               </div>
            </div>
         )}
         {stats.low > 0 && (
            <div className="bg-tertiary-container border border-tertiary/20 rounded-m3-xl p-5 flex items-center gap-4 min-w-[240px] shrink-0">
               <div className="bg-surface p-3 rounded-m3-lg shadow-sm text-tertiary"><Archive size={24} /></div>
               <div>
                  <div className="font-black text-tertiary-onContainer tracking-tight">{stats.low} Low Stock Items</div>
                  <div className="text-[11px] text-tertiary font-bold uppercase tracking-widest mt-0.5">Order parts soon</div>
               </div>
            </div>
         )}
         {stats.expired === 0 && stats.low === 0 && (
            <div className="bg-primary-container border border-primary/20 rounded-m3-xl p-5 flex items-center gap-4 min-w-[240px] shrink-0">
               <div className="bg-surface p-3 rounded-m3-lg shadow-sm text-primary"><Sparkles size={24} /></div>
               <div>
                  <div className="font-black text-primary-onContainer tracking-tight">Everything Ready</div>
                  <div className="text-[11px] text-primary font-bold uppercase tracking-widest mt-0.5">All stocks healthy</div>
               </div>
            </div>
         )}
      </div>

      <h3 className="font-bold text-[11px] text-surface-onVariant uppercase tracking-[0.2em] mb-4 ml-1">Asset Registry</h3>
      <div className="grid grid-cols-2 gap-4">
         {filteredItems.map(item => (
            <div key={item.id} className="bg-surface-variant p-5 rounded-m3-xl border border-outline/10 shadow-sm flex flex-col justify-between hover:shadow-md transition-all group">
               <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-surface rounded-m3-lg flex items-center justify-center text-surface-onVariant group-hover:text-primary transition-colors">
                     <Archive size={20} />
                  </div>
                  {item.status !== 'ok' && (
                     <span className={`text-[10px] font-bold px-2 py-1 rounded-m3-sm uppercase tracking-wider ${item.status === 'expired' ? 'bg-error-container text-error' : 'bg-tertiary-container text-tertiary'}`}>
                        {item.status}
                     </span>
                  )}
               </div>
               <div>
                  <h4 className="font-bold text-surface-on text-sm mb-1 leading-tight">{item.name}</h4>
                  <p className="text-[11px] text-surface-onVariant font-bold uppercase tracking-widest mb-4">{item.category}</p>
                  <div className="flex justify-between items-center">
                     <span className="text-xs font-bold text-primary">QTY: {item.quantity}</span>
                     <button 
                        onClick={() => incrementQty(item.id)}
                        className="bg-surface hover:bg-primary-container text-surface-onVariant hover:text-primary w-8 h-8 flex items-center justify-center rounded-m3-md transition-all font-bold text-lg shadow-sm"
                     >+</button>
                  </div>
               </div>
            </div>
         ))}
         {filteredItems.length === 0 && (
            <div className="col-span-2 text-center py-16 bg-surface-variant rounded-m3-xl border border-dashed border-outline/20">
              <Archive size={40} className="mx-auto text-surface-onVariant/20 mb-4" />
              <p className="text-sm font-medium text-surface-onVariant">No items found matching "{searchQuery}"</p>
            </div>
         )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-surface-on/40 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 transition-all">
          <div className="bg-surface w-full max-w-md rounded-t-m3-xl sm:rounded-m3-xl p-8 animate-slide-in-bottom shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-primary"></div>
            
            <div className="flex items-center gap-4 mb-8">
              <button 
                onClick={() => setShowAddModal(false)} 
                className="p-3 bg-surface-variant rounded-m3-full text-surface-onVariant hover:text-surface-on transition-all active:scale-90"
              >
                <ArrowLeft size={22} />
              </button>
              <h3 className="text-2xl font-black text-surface-on tracking-tight">Register Item</h3>
            </div>
            
            <div className="bg-surface-variant p-6 rounded-m3-xl border border-outline/10 space-y-6">
              <div>
                <label className="block text-[11px] font-bold text-surface-onVariant uppercase tracking-widest mb-2 ml-1">Asset Name</label>
                <input 
                  autoFocus
                  type="text" 
                  value={newItem.name}
                  onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                  className="w-full p-4 bg-surface border border-outline/10 rounded-m3-lg focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-medium text-surface-on shadow-sm"
                  placeholder="e.g. Electrical Tape"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-surface-onVariant uppercase tracking-widest mb-2 ml-1">Category</label>
                  <div className="relative">
                    <select 
                      value={newItem.category}
                      onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                      className="w-full p-4 bg-surface border border-outline/10 rounded-m3-lg focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-medium appearance-none text-surface-on shadow-sm"
                    >
                      <option value="">Select...</option>
                      <option value="Tools">Tools</option>
                      <option value="Home">Home</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Safety">Safety</option>
                      <option value="Food">Food</option>
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-surface-onVariant">
                      <Plus size={14} className="rotate-45" />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-surface-onVariant uppercase tracking-widest mb-2 ml-1">Initial Quantity</label>
                  <input 
                    type="number" 
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({...newItem, quantity: parseInt(e.target.value)})}
                    className="w-full p-4 bg-surface border border-outline/10 rounded-m3-lg focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-medium text-surface-on shadow-sm"
                    min="1"
                  />
                </div>
              </div>
              
              <button 
                onClick={handleAddItem}
                className="w-full bg-primary text-primary-on py-5 rounded-m3-lg font-bold text-sm uppercase tracking-widest shadow-md flex items-center justify-center gap-3 active:scale-95 transition-all"
              >
                <Save size={18} /> Register & Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryView;
