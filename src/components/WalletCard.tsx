import React from 'react';
import { motion } from 'motion/react';
import { Wallet, Plus, ArrowUpRight, History } from 'lucide-react';

export const WalletCard: React.FC = () => {
  return (
    <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-brand-accent/10 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-brand-accent" />
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">GoPay Balance</div>
          <div className="text-lg font-bold text-slate-900">৳ 2,450.00</div>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <button className="flex flex-col items-center gap-1 group">
          <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-colors">
            <Plus className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold text-slate-500">Top Up</span>
        </button>
        
        <button className="flex flex-col items-center gap-1 group">
          <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-colors">
            <ArrowUpRight className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold text-slate-500">Pay</span>
        </button>
        
        <button className="flex flex-col items-center gap-1 group">
          <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-colors">
            <History className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold text-slate-500">History</span>
        </button>
      </div>
    </div>
  );
};
