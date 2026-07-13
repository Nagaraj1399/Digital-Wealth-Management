import React from "react";
import { UpcomingBill } from "../types";
import { Calendar, CheckCircle, AlertTriangle, Cpu, TrendingDown } from "lucide-react";
import { motion } from "motion/react";

interface BillPredictorProps {
  bills: UpcomingBill[];
  totalBalance: number;
}

export default function BillPredictor({ bills, totalBalance }: BillPredictorProps) {
  const totalPredictedOutflow = bills.reduce((sum, b) => sum + b.amount, 0);
  const safetyBuffer = 1000; // Reserved baseline
  const safeToInvest = Math.max(0, totalBalance - totalPredictedOutflow - safetyBuffer);

  return (
    <div id="predictive_billing_card" className="p-6 bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] shadow-lg flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-500/10 rounded-lg text-sky-400">
              <Cpu className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-sans font-medium text-slate-100 tracking-tight">Predictive Cash Engine</h2>
              <p className="text-[10px] font-mono text-gray-500">XGBOOST / SCIKIT-LEARN CASH-FLOW ANALYSIS</p>
            </div>
          </div>
          <span className="text-xs bg-sky-900/30 text-sky-400 px-2.5 py-0.5 rounded-full border border-sky-800/50 font-mono">
            ACTIVE FORECAST
          </span>
        </div>

        {/* Math explanation stack */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="bg-black/40 p-3 rounded-xl border border-[#1a1a1a]">
            <span className="text-[10px] text-gray-500 block font-mono">LIQUID CASH</span>
            <span className="text-lg font-sans font-bold text-slate-100">${totalBalance.toLocaleString()}</span>
          </div>
          <div className="bg-black/40 p-3 rounded-xl border border-[#1a1a1a]">
            <span className="text-[10px] text-gray-500 block font-mono flex items-center gap-1">
              FORECAST BILLS
              <TrendingDown className="w-3 h-3 text-red-500" />
            </span>
            <span className="text-lg font-sans font-bold text-red-500">-${totalPredictedOutflow.toLocaleString()}</span>
          </div>
          <div className="bg-green-950/10 p-3 rounded-xl border border-green-900/20">
            <span className="text-[10px] text-green-500 block font-mono">SAFE TO INVEST</span>
            <span className="text-lg font-sans font-bold text-green-500">${safeToInvest.toLocaleString()}</span>
          </div>
        </div>

        {/* Bill forecasts list */}
        <h3 className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-2.5">
          Predicted Outflows (Next 14 Days)
        </h3>
        
        <div className="space-y-2">
          {bills.map((bill) => (
            <motion.div
              key={bill.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between p-3 bg-black/50 rounded-xl border border-[#1a1a1a] hover:border-[#222] transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-[#0a0a0a] rounded-lg text-slate-400 border border-[#1a1a1a]">
                  <Calendar className="w-4 h-4 text-sky-400" />
                </div>
                <div>
                  <h4 className="text-xs font-sans font-medium text-slate-200">{bill.name}</h4>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[10px] text-gray-500 font-mono">Due {bill.dueDate}</span>
                    <span className="text-[9px] bg-[#111] text-gray-400 border border-[#222] px-1 py-0.2 rounded uppercase font-mono">
                      {bill.category}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-sans font-semibold text-slate-100 block">${bill.amount.toFixed(2)}</span>
                <span className="text-[9px] font-mono text-sky-400 flex items-center justify-end gap-1">
                  <CheckCircle className="w-2.5 h-2.5 text-sky-400" />
                  {Math.round(bill.confidence * 100)}% Match
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Warning/Guardrail disclaimer */}
      <div className="mt-4 p-3 bg-sky-950/10 rounded-xl border border-sky-900/20 flex gap-2">
        <AlertTriangle className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <p className="text-[10px] text-sky-300 font-sans leading-relaxed">
          <strong className="font-semibold block">Accidental Overdraft Protection</strong>
          Our Scikit-Learn engine blocks these upcoming obligations from your discretionary investment budget, protecting you from core-banking account deficits.
        </p>
      </div>
    </div>
  );
}
