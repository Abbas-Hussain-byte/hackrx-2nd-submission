import { useState } from "react";
import { Play, Clipboard, CheckCircle2, AlertTriangle, FileCheck, Shield, BookOpen, Layers } from "lucide-react";
import { Policy, BatchItem, Citation } from "../types";

interface EnterpriseBatchProps {
  policies: Policy[];
  activePolicy: Policy | null;
  onBatchQuery: (question: string) => Promise<{
    answer: string;
    citations: Citation[];
    verification: { verified: boolean; confidenceScore: number; ambiguitiesFound: boolean; contradictionsFound: boolean };
  }>;
}

const DEFAULT_BATCH_QUESTIONS = [
  { id: "q1", question: "What is the single-occurrence liability limit for data breaches?", category: "Limits & Liability" },
  { id: "q2", question: "Does the policy provide coverage for losses originating from social engineering fraud?", category: "Social Engineering" },
  { id: "q3", question: "Are we insured for business interruption losses due to a digital extortion threat?", category: "Business Interruption" },
  { id: "q4", question: "Does coverage apply if we fail to maintain multi-factor authentication (MFA) across our servers?", category: "MFA Compliance" },
  { id: "q5", question: "What is the specific notice period window for reporting a security incident to the carrier?", category: "Procedure & Filing" }
];

export default function EnterpriseBatch({ policies, activePolicy, onBatchQuery }: EnterpriseBatchProps) {
  const [items, setItems] = useState<BatchItem[]>(
    DEFAULT_BATCH_QUESTIONS.map((q) => ({
      ...q,
      status: "idle"
    }))
  );
  const [isRunning, setIsRunning] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(activePolicy);

  // Keep selectedPolicy in sync with parent activePolicy
  if (activePolicy && (!selectedPolicy || selectedPolicy.id !== activePolicy.id)) {
    setSelectedPolicy(activePolicy);
  }

  const runSingleBatchItem = async (index: number, policy: Policy) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], status: "running" };
      return copy;
    });

    try {
      // Call parent endpoint runner
      const result = await onBatchQuery(items[index].question);

      setItems((prev) => {
        const copy = [...prev];
        copy[index] = {
          ...copy[index],
          status: "completed",
          answer: result.answer,
          citations: result.citations,
          verified: result.verification?.verified,
          confidence: result.verification?.confidenceScore || 0
        };
        return copy;
      });
    } catch {
      setItems((prev) => {
        const copy = [...prev];
        copy[index] = { ...copy[index], status: "error", answer: "Pipeline error during verification check." };
        return copy;
      });
    }
  };

  const handleRunAll = async () => {
    const targetPolicy = selectedPolicy || policies[0];
    if (!targetPolicy) return;

    setIsRunning(true);
    for (let i = 0; i < items.length; i++) {
      await runSingleBatchItem(i, targetPolicy);
    }
    setIsRunning(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6" id="enterprise-batch-card">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-display font-semibold text-navy-900">Enterprise Compliance Batching</h2>
          <p className="text-slate-500 text-sm mt-0.5">Automate portfolio risk checks by running standardized standard security questions</p>
        </div>
        <span className="p-2.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100">
          <Layers className="w-5 h-5 animate-pulse" />
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between bg-slate-50 p-4 rounded-xl border border-slate-150">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 block">Active Target Document</span>
          {policies.length === 0 ? (
            <span className="text-xs text-amber-700 font-semibold font-sans">No policies available. Upload a policy to verify compliance questions.</span>
          ) : (
            <select
              value={selectedPolicy?.id || ""}
              onChange={(e) => setSelectedPolicy(policies.find((p) => p.id === e.target.value) || null)}
              className="text-xs font-semibold text-slate-700 bg-white border border-slate-250 rounded-lg py-1.5 px-3 focus:outline-none cursor-pointer"
            >
              {policies.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          )}
        </div>

        <button
          onClick={handleRunAll}
          disabled={isRunning || policies.length === 0}
          className={`px-5 py-2.5 font-display font-semibold rounded-lg text-white text-xs transition flex items-center gap-2 bg-navy-800 hover:bg-navy-900 shadow-sm ${
            isRunning || policies.length === 0 ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
          }`}
          id="trigger-batch-btn"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Execute Risk Compliance Checks</span>
        </button>
      </div>

      <div className="space-y-3" id="batch-questions-list">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition bg-white"
          >
            {/* Question Header */}
            <div className="p-4 flex items-center justify-between gap-4 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="p-1 px-2 text-[10px] font-mono font-medium rounded-full bg-navy-100 text-navy-800 border border-navy-150 shrink-0">
                  {item.category}
                </div>
                <h3 className="font-display font-semibold text-slate-800 text-xs sm:text-sm">{item.question}</h3>
              </div>

              <div>
                {item.status === "idle" && (
                  <span className="text-xs text-slate-400 font-mono">Idle</span>
                )}
                {item.status === "running" && (
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 border-2 border-navy-600 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs text-navy-600 font-mono">Running ...</span>
                  </div>
                )}
                {item.status === "completed" && (
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
                    <span className="text-xs text-emerald-700 font-mono font-bold">{item.confidence}% Grounded</span>
                  </div>
                )}
                {item.status === "error" && (
                  <span className="text-xs text-rose-600 font-mono">Error</span>
                )}
              </div>
            </div>

            {/* Answer detail when executed */}
            {item.status === "completed" && (
              <div className="p-4 border-t border-slate-150 space-y-3 animate-fade-in text-xs bg-white">
                <div className="text-slate-700 leading-relaxed leading-6 whitespace-pre-line">
                  {item.answer}
                </div>

                {/* Grounding cites if any */}
                {item.citations && item.citations.length > 0 && (
                  <div className="pt-2.5 border-t border-slate-100">
                    <span className="text-[10px] uppercase font-mono font-semibold text-slate-400 block mb-1.5">Verified policy grounding clause</span>
                    <div className="space-y-1.5">
                      {item.citations.slice(0, 1).map((cite, cIdx) => (
                        <div key={cIdx} className="p-2.5 bg-slate-50 rounded-lg border border-slate-150 font-mono text-[11px] text-slate-600 leading-relaxed">
                          &quot;{cite.clauseText}&quot; 
                          {cite.pageNumber && (
                            <span className="ml-1.5 font-bold text-navy-700">({cite.sectionTitle} - {cite.pageNumber})</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
