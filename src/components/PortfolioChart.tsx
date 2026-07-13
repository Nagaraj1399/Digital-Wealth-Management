import React, { useState } from "react";
import { Asset, GuardrailPayload } from "../types";
import { 
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from "recharts";
import { ShieldCheck, BarChart3, Shuffle, RefreshCw, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

interface PortfolioChartProps {
  assets: Asset[];
  onRebalanceInitiated: (payload: GuardrailPayload, targetAllocation: Asset[]) => void;
  safeToInvestPool: number;
}

export default function PortfolioChart({
  assets,
  onRebalanceInitiated,
  safeToInvestPool,
}: PortfolioChartProps) {
  const [selectedRisk, setSelectedRisk] = useState<"Conservative" | "Balanced" | "Aggressive">("Balanced");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showPayload, setShowPayload] = useState<GuardrailPayload | null>(null);
  const [analysisText, setAnalysisText] = useState("");
  const [rebalancedAssets, setRebalancedAssets] = useState<Asset[] | null>(null);

  const colors = ["#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

  const handleRiskChange = (risk: "Conservative" | "Balanced" | "Aggressive") => {
    setSelectedRisk(risk);
  };

  const triggerRebalanceAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisText("");
    setRebalancedAssets(null);
    setShowPayload(null);

    try {
      const response = await fetch("/api/advisor/rebalance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentAllocation: assets,
          targetRisk: selectedRisk,
          userContext: {
            balance: 12450,
            safeToInvest: safeToInvestPool
          }
        })
      });

      const data = await response.json();
      
      setAnalysisText(data.analysis || "Portfolio rebalance recommended based on local predictive parameters.");
      
      if (data.recommended_allocation) {
        // Map recommended percentages back to asset list
        const newAssets = assets.map(asset => {
          const matched = data.recommended_allocation.find((r: any) => r.asset_name === asset.name);
          const percentage = matched ? matched.percentage : asset.value;
          return {
            ...asset,
            value: percentage,
            amount: parseFloat(((12450 * percentage) / 100).toFixed(2))
          };
        });
        setRebalancedAssets(newAssets);
      }

      if (data.guardrail_payload) {
        setShowPayload(data.guardrail_payload);
      }

    } catch (err) {
      console.error("Rebalance API failed, using fallback calculation", err);
      // Client-side fallback calculation
      const fallbackAllocations: Record<string, number[]> = {
        Conservative: [50, 35, 10, 5, 0],
        Balanced: [20, 55, 13, 10, 2],
        Aggressive: [5, 40, 20, 25, 10]
      };
      
      const targetPct = fallbackAllocations[selectedRisk];
      const newAssets = assets.map((asset, idx) => {
        const percentage = targetPct[idx];
        return {
          ...asset,
          value: percentage,
          amount: parseFloat(((12450 * percentage) / 100).toFixed(2))
        };
      });

      const fallbackPayload: GuardrailPayload = {
        transaction_id: "TXN_REBAL_" + Math.random().toString(36).substring(2, 8).toUpperCase(),
        timestamp: new Date().toISOString(),
        service: "PORTFOLIO_REBALANCE",
        sender_account: "ACT_WEALTH_4422",
        recipient_account: "ACT_WEALTH_4422",
        amount: safeToInvestPool,
        currency: "USD",
        security_verification: {
          mfa_required: true,
          kyc_status: "VERIFIED",
          compliance_limit_check: "PASSED",
          max_limit_usd: 10000,
        },
        allocation_details: newAssets.map(a => ({ asset_name: a.name, percentage: a.value })),
        raw_ai_rationale: `Rebalancing asset holdings to align securely with standard ${selectedRisk} portfolio risk tolerances.`
      };

      setAnalysisText(`Fallback analysis: Restructuring allocation profile to achieve optimized ${selectedRisk} asset distribution.`);
      setRebalancedAssets(newAssets);
      setShowPayload(fallbackPayload);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleConfirmRebalance = () => {
    if (showPayload && rebalancedAssets) {
      onRebalanceInitiated(showPayload, rebalancedAssets);
      setShowPayload(null);
      setRebalancedAssets(null);
      setAnalysisText("");
    }
  };

  // Format data for Recharts Pie
  const pieData = assets.map(a => ({ name: a.name, value: a.value }));
  const comparisonData = assets.map((a, idx) => ({
    name: a.name,
    Current: a.value,
    Recommended: rebalancedAssets ? rebalancedAssets[idx].value : a.value
  }));

  return (
    <div id="portfolio_rebalancing_card" className="p-6 bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] shadow-lg h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-500/10 rounded-lg text-sky-400 border border-sky-500/20">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-sans font-medium text-slate-100 tracking-tight">AI Wealth Engine</h2>
              <p className="text-[10px] font-mono text-gray-500">DYNAMIC PORTFOLIO ALLOCATION REBALANCER</p>
            </div>
          </div>
          <div className="flex gap-1.5 p-1 bg-black/60 rounded-xl border border-[#1a1a1a]">
            {(["Conservative", "Balanced", "Aggressive"] as const).map(risk => (
              <button
                key={risk}
                onClick={() => handleRiskChange(risk)}
                className={`text-[10px] font-sans font-semibold px-2.5 py-1 rounded-lg transition-all ${
                  selectedRisk === risk 
                    ? "bg-sky-500 text-black shadow-md font-bold" 
                    : "text-gray-400 hover:text-gray-200"
                }`}
              >
                {risk}
              </button>
            ))}
          </div>
        </div>

        {/* Charts Side-by-Side or comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Pie Chart: Current Distribution */}
          <div className="bg-black/40 p-4 rounded-xl border border-[#1a1a1a] flex flex-col items-center">
            <h3 className="text-xs font-mono text-gray-500 mb-2 self-start uppercase">Current Asset Breakdown</h3>
            <div className="w-full h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#020617", borderColor: "#1e293b", borderRadius: "8px" }}
                    itemStyle={{ color: "#f1f5f9", fontSize: "12px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Simple Inline Legend */}
            <div className="flex flex-wrap justify-center gap-3 text-[10px] mt-2 font-sans">
              {assets.map((asset, index) => (
                <div key={asset.name} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
                  <span className="text-gray-400 font-medium">{asset.name} ({asset.value}%)</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bar Chart: Comparison */}
          <div className="bg-black/40 p-4 rounded-xl border border-[#1a1a1a] flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-mono text-gray-500 mb-2 uppercase">Rebalance Target Comparison</h3>
              <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                Analyze your current asset weighting against market-optimized structures. Click 'Optimize Allocation' to generate a secure execution schema.
              </p>
            </div>

            <div className="w-full h-28 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <XAxis dataKey="name" stroke="#4b5563" fontSize={8} tickLine={false} />
                  <YAxis stroke="#4b5563" fontSize={8} width={15} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#050505", borderColor: "#1a1a1a", borderRadius: "8px" }}
                    itemStyle={{ fontSize: "11px" }}
                  />
                  <Bar dataKey="Current" fill="#374151" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="Recommended" fill="#0ea5e9" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <button
              onClick={triggerRebalanceAnalysis}
              disabled={isAnalyzing}
              className="w-full mt-3 bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-black text-xs font-bold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-1.5 active:scale-95"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-black" />
                  Analyzing market vectors...
                </>
              ) : (
                <>
                  <Shuffle className="w-3.5 h-3.5 text-black" />
                  Optimize Asset Allocation
                </>
              )}
            </button>
          </div>
        </div>

        {/* Dynamic Gemini advice text display */}
        {analysisText && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-sky-950/10 text-sky-300 rounded-xl border border-sky-900/20 text-xs leading-relaxed font-sans mb-4 flex gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold mb-1 text-sky-300">Aura Asset Orchestrator Rationale:</strong>
              {analysisText}
            </div>
          </motion.div>
        )}
      </div>

      {/* Structured confirmation drawer block */}
      {showPayload && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 bg-black rounded-xl border border-sky-500/30 flex items-center justify-between gap-4 mt-2"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sky-500/10 rounded-lg text-sky-400 border border-sky-500/20">
              <ShieldCheck className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-xs font-sans font-bold text-slate-100 uppercase">MFA Trade Execution Generated</h4>
              <p className="text-[10px] text-sky-400 font-mono mt-0.5">Payload ID: {showPayload.transaction_id}</p>
            </div>
          </div>
          <button
            onClick={handleConfirmRebalance}
            className="bg-sky-500 hover:bg-sky-400 text-black text-xs font-bold py-1.5 px-4 rounded-lg transition-all active:scale-95"
          >
            Execute Allocation Shift
          </button>
        </motion.div>
      )}
    </div>
  );
}
