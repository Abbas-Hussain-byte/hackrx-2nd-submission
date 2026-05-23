import { useState, FormEvent } from "react";
import { Copy, Plus, Sparkles, Check, HelpCircle, ArrowRightLeft, BookOpen, AlertCircle } from "lucide-react";
import { Policy, ComparisonResult } from "../types";

interface ComparisonSectionProps {
  policies: Policy[];
  onCompare: (comparisonPolicies: Policy[], features: string[]) => Promise<void>;
  comparisonResult: ComparisonResult | null;
  isLoading: boolean;
}

const DEFAULT_COMPARE_FEATURES = [
  "Ransomware & Cryptolocking limits",
  "Standard Deductibles",
  "Retroactive Coverage limits",
  "Claims reporting timelines",
  "Hardware Failure restoration exclusions"
];

export default function ComparisonSection({ policies, onCompare, comparisonResult, isLoading }: ComparisonSectionProps) {
  const [selectedPolicyIds, setSelectedPolicyIds] = useState<string[]>([]);
  const [customFeature, setCustomFeature] = useState("");
  const [features, setFeatures] = useState<string[]>(DEFAULT_COMPARE_FEATURES);

  const togglePolicySelection = (id: string) => {
    setSelectedPolicyIds((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  };

  const handleAddFeature = (e: FormEvent) => {
    e.preventDefault();
    if (!customFeature.trim()) return;
    setFeatures((prev) => [...prev, customFeature.trim()]);
    setCustomFeature("");
  };

  const handleLaunchComparison = () => {
    const selectedPolicies = policies.filter((p) => selectedPolicyIds.includes(p.id));
    if (selectedPolicies.length < 2) return;
    onCompare(selectedPolicies, features);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6" id="comparison-card">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-display font-semibold text-navy-900">Compare Policy Portfolios</h2>
          <p className="text-slate-500 text-sm mt-0.5">Generate granular feature matrices cross-analyzing separate insurance terms</p>
        </div>
        <div className="p-2.5 bg-navy-50 text-navy-700 rounded-full border border-navy-100">
          <ArrowRightLeft className="w-5 h-5 animate-pulse" />
        </div>
      </div>

      {/* Select Policies controls */}
      <div>
        <h3 className="font-display font-semibold text-slate-700 text-sm mb-3">
          Step 1: Choose at least 2 Policies to compare ({selectedPolicyIds.length} chosen)
        </h3>
        
        {policies.length < 2 ? (
          <div className="p-4 bg-amber-50 border border-amber-100 rounded-lg text-amber-800 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4.5 h-4.5 text-amber-600 shrink-0" />
            <span>Please upload at least 2 separate policy documents above to unlock matrix comparison capabilities. Currently showing simulated data.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3" id="policy-selection-deck">
            {policies.map((p) => {
              const selected = selectedPolicyIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  onClick={() => togglePolicySelection(p.id)}
                  className={`p-3.5 rounded-xl border-2 cursor-pointer transition flex flex-col justify-between h-[110px] ${
                    selected
                      ? "border-navy-600 bg-navy-50/40 shadow-inner"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div>
                    <h4 className="font-display font-bold text-slate-800 text-xs truncate max-w-[180px]">{p.name}</h4>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">{p.metaData?.carrier || "Standard Carrier"}</p>
                  </div>
                  <div className="flex items-center justify-between mt-2.5">
                    <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded font-mono truncate max-w-[120px]">
                      {p.metaData?.policyType || "General C.L."}
                    </span>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition ${
                      selected ? "bg-navy-800 border-navy-900 text-white" : "border-slate-300"
                    }`}>
                      {selected && <Check className="w-2.5 h-2.5" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Feature Attributes tags */}
      <div>
        <h3 className="font-display font-semibold text-slate-700 text-sm mb-2.5">
          Step 2: Declare Specific Comparison Parameters
        </h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {features.map((feat, idx) => (
            <span
              key={idx}
              className="text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-full px-3 py-1.5 flex items-center gap-1.5"
            >
              <span>{feat}</span>
              <button
                onClick={() => setFeatures((prev) => prev.filter((_, fIdx) => fIdx !== idx))}
                className="hover:text-rose-600 text-slate-400 font-bold ml-1 transition"
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <form onSubmit={handleAddFeature} className="flex gap-2.5 max-w-md">
          <input
            type="text"
            value={customFeature}
            onChange={(e) => setCustomFeature(e.target.value)}
            placeholder="Add custom policy parameter (e.g., Ransomware payment caps)..."
            className="flex-1 bg-white border border-slate-200 rounded-lg py-1.5 px-3.5 text-xs focus:outline-none focus:ring-1 focus:ring-navy-500"
            id="custom-feature-input"
          />
          <button
            type="submit"
            className="px-3.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 text-xs hover:bg-slate-100 font-medium transition"
          >
            Add Param
          </button>
        </form>
      </div>

      {/* Run comparison button */}
      <div className="pt-2">
        <button
          onClick={handleLaunchComparison}
          disabled={isLoading || (policies.length >= 2 && selectedPolicyIds.length < 2)}
          className={`w-full font-display font-medium rounded-xl text-white py-3 transition shadow flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-900 ${
            isLoading || (policies.length >= 2 && selectedPolicyIds.length < 2) ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
          }`}
          id="trigger-compare-btn"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Formulating Comparison Matrix...</span>
            </>
          ) : (
            <>
              <ArrowRightLeft className="w-4.5 h-4.5" />
              <span>Cross-Analyze Selected Policies</span>
            </>
          )}
        </button>
      </div>

      {/* Comparison Results Area */}
      {comparisonResult && !isLoading && (
        <div className="border border-slate-150 rounded-xl overflow-hidden animate-fade-in" id="comparison-matrix-result">
          <div className="bg-navy-50/50 border-b border-slate-150 p-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-navy-800 animate-pulse" />
            <span className="font-display font-bold text-navy-950 text-sm">Underwriter Dual-Matrix Result</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-150">
                  <th className="py-3 px-4 text-xs uppercase font-mono text-slate-400 font-semibold w-[220px]">Comparison Param</th>
                  {Object.keys(comparisonResult.comparisonMatrix[0]?.policies || {}).map((policyName) => (
                    <th key={policyName} className="py-3 px-4 text-xs font-display font-bold text-navy-900 border-l border-slate-150">
                      {policyName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {comparisonResult.comparisonMatrix.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/40">
                    <td className="py-3.5 px-4 font-display font-semibold text-slate-800 bg-slate-50/30">{row.feature}</td>
                    {Object.entries(row.policies).map(([policyName, details]) => (
                      <td key={policyName} className="py-3.5 px-4 space-y-2 border-l border-slate-150 vertical-top">
                        <div className="font-sans text-slate-800 font-medium leading-relaxed">
                          <span className="font-bold text-navy-700 block text-[9px] uppercase tracking-wider mb-0.5">Standard Coverage:</span>
                          {details.coverage}
                        </div>
                        <div className="text-slate-600">
                          <span className="font-bold text-slate-500 block text-[9px] uppercase tracking-wider mb-0.5">Parameters & Limits:</span>
                          {details.limit}
                        </div>
                        <div className="text-amber-700 bg-amber-50/50 p-1.5 rounded border border-amber-100 text-[10px]">
                          <span className="font-bold text-amber-800 block text-[8px] uppercase tracking-wider mb-0.5">Critical Exclusions found:</span>
                          {details.exclusion}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono italic">
                          Cites: {details.groundingDetails}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Underwriter recommendation box */}
          <div className="bg-emerald-50/40 border-t border-slate-150 p-4.5 text-slate-700 leading-relaxed">
            <div className="flex items-center gap-2 mb-1.5 text-emerald-800 font-semibold font-display text-sm">
              <BookOpen className="w-4.5 h-4.5" />
              <span>Advisory Underwriter Recommendation</span>
            </div>
            <p className="text-xs leading-relaxed whitespace-pre-line text-slate-650 font-sans">
              {comparisonResult.overallRecommendation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
