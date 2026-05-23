import { useState, FormEvent } from "react";
import { Send, Globe, ShieldCheck, ShieldAlert, Sparkles, AlertTriangle, BookOpen, Clock, Activity, ArrowRight, HelpCircle } from "lucide-react";
import { Message, Policy } from "../types";

interface ChatSectionProps {
  activePolicy: Policy | null;
  messages: Message[];
  onSendMessage: (text: string, language: string) => Promise<void>;
  isLoading: boolean;
}

const LANGUAGES = [
  { value: "English", label: "English (Neutral)" },
  { value: "Spanish", label: "Español (Spanish)" },
  { value: "French", label: "Français (French)" },
  { value: "German", label: "Deutsch (German)" },
  { value: "Mandarin", label: "中文 (Mandarin)" },
  { value: "Hindi", label: "हिन्दी (Hindi)" },
  { value: "Japanese", label: "日本語 (Japanese)" }
];

export default function ChatSection({ activePolicy, messages, onSendMessage, isLoading }: ChatSectionProps) {
  const [inputText, setInputText] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [activeCitation, setActiveCitation] = useState<number | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading || !activePolicy) return;
    onSendMessage(inputText, selectedLanguage);
    setInputText("");
  };

  const handlePredefinedQuery = (q: string) => {
    if (isLoading || !activePolicy) return;
    onSendMessage(q, selectedLanguage);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-[650px] flex flex-col overflow-hidden" id="verified-chat-card">
      {/* Chat Header */}
      <div className="px-5 py-4 border-b border-slate-150 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-navy-100 text-navy-800 rounded-lg">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-slate-800 text-sm">Twin-Engine Verified Advisory</h2>
            <p className="text-xs text-slate-500">Pipeline A Answer Gen + Pipeline B Audit Validation</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg py-1 px-2.5 focus:outline-none focus:ring-1 focus:ring-navy-500 cursor-pointer"
            id="chat-language-select"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Messages viewport */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6" id="messages-stream">
        {!activePolicy ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="p-4 bg-navy-50 text-navy-600 rounded-full mb-4.5 border border-navy-100 animate-bounce">
              <BookOpen className="w-8 h-8" />
            </div>
            <h3 className="font-display font-semibold text-navy-950 text-base">Register a Policy First</h3>
            <p className="text-slate-400 text-xs max-w-sm mt-1 leading-relaxed">
              Upload a standard insurance terms document locally to start performing verified Q&A, coverage limits queries, or deductible extraction.
            </p>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col justify-center max-w-xl mx-auto space-y-5">
            <div className="text-center space-y-1">
              <h3 className="font-display font-semibold text-slate-800 text-base">Query Prompt Helpers</h3>
              <p className="text-slate-500 text-xs">Standard high-risk coverage items you can probe instantly:</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="sample-questions-grid">
              <button
                onClick={() => handlePredefinedQuery("What occurs to the deductible for a ransomware cryptolocking incident?")}
                className="p-3 text-left bg-slate-50 border border-slate-150 rounded-lg hover:border-navy-300 hover:bg-navy-50 text-xs text-slate-700 transition duration-150 font-medium flex items-center justify-between group"
              >
                <span>Ransomware deductible policies?</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-navy-600 transition" />
              </button>
              <button
                onClick={() => handlePredefinedQuery("Is there coverage/payout limits for loss from system hardware failures?")}
                className="p-3 text-left bg-slate-50 border border-slate-150 rounded-lg hover:border-navy-300 hover:bg-navy-50 text-xs text-slate-700 transition duration-150 font-medium flex items-center justify-between group"
              >
                <span>Hardware breakdown coverage?</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-navy-600 transition" />
              </button>
              <button
                onClick={() => handlePredefinedQuery("Does coverage apply if we experience a security failure due to bypassed MFA?")}
                className="p-3 text-left bg-slate-50 border border-slate-150 rounded-lg hover:border-navy-300 hover:bg-navy-50 text-xs text-slate-700 transition duration-150 font-medium flex items-center justify-between group"
              >
                <span>Security failure & bypassed MFA?</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-navy-600 transition" />
              </button>
              <button
                onClick={() => handlePredefinedQuery("List all specific exclusions on electronic file restoration cost payments.")}
                className="p-3 text-left bg-slate-50 border border-slate-150 rounded-lg hover:border-navy-300 hover:bg-navy-50 text-xs text-slate-700 transition duration-150 font-medium flex items-center justify-between group"
              >
                <span>Data restoration restrictions?</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-navy-600 transition" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((msg, idx) => (
              <div
                key={msg.id}
                className={`flex gap-3.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl p-4 shadow-sm border ${
                    msg.role === "user"
                      ? "bg-navy-800 border-navy-900 text-white"
                      : "bg-white border-slate-150 text-slate-800"
                  }`}
                  id={`message-bubble-${idx}`}
                >
                  {/* Speaker identification */}
                  <div className="flex items-center gap-1.5 mb-1.5">
                    {msg.role === "user" ? (
                      <span className="text-[10px] tracking-wider uppercase font-mono font-bold text-navy-200">User Analyst</span>
                    ) : (
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] tracking-wider uppercase font-mono font-bold text-navy-700">Verified Platform Auditor</span>
                        {msg.verification?.verified ? (
                          <span className="flex items-center gap-0.5 bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded text-[9px] font-mono font-medium border border-emerald-200">
                            <ShieldCheck className="w-2.5 h-2.5" />
                            Grounded
                          </span>
                        ) : (
                          <span className="flex items-center gap-0.5 bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded text-[9px] font-mono font-medium border border-amber-200">
                            <ShieldAlert className="w-2.5 h-2.5 animate-pulse" />
                            Audit warning
                          </span>
                        )}
                      </div>
                    )}
                    <span className="text-[9px] text-slate-400 font-mono ml-auto">
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Body Text */}
                  <div className="text-sm leading-relaxed whitespace-pre-line prose prose-slate">
                    {msg.text}
                  </div>

                  {/* Grounded Citations Viewer */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-4 border-t border-slate-100 pt-3" id={`citations-container-${msg.id}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] tracking-wider uppercase font-mono font-semibold text-slate-400 block">
                          Verified Clause Citations ({msg.citations.length})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {msg.citations.map((cite, cIdx) => (
                          <div key={cIdx} className="w-full">
                            <button
                              onClick={() => setActiveCitation(activeCitation === cIdx ? null : cIdx)}
                              className={`w-full text-left p-2 rounded-lg border text-xs transition flex items-center justify-between ${
                                activeCitation === cIdx
                                  ? "border-navy-500 bg-navy-50 text-navy-950"
                                  : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
                              }`}
                            >
                              <div className="flex items-center gap-2 font-medium">
                                <BookOpen className="w-3.5 h-3.5 text-navy-600 shrink-0" />
                                <span>{cite.sectionTitle}</span>
                                {cite.pageNumber && (
                                  <span className="px-1.5 py-0.5 text-[9px] bg-slate-200/60 rounded text-slate-600 font-mono">
                                    Ref: {cite.pageNumber}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-emerald-600 font-bold shrink-0 ml-2">
                                {cite.matchConfidence}% confidence
                              </span>
                            </button>

                            {/* Expanded exact clause matching */}
                            {activeCitation === cIdx && (
                              <div className="p-3 bg-white border-x border-b border-navy-100 rounded-b-lg text-xs leading-relaxed text-slate-600 font-mono scale-95 origin-top transition shadow-sm whitespace-pre-line border-t-0">
                                <span className="text-[9px] font-semibold text-navy-700 block uppercase tracking-wider mb-1">
                                  Exact Policy text match:
                                </span>
                                &quot;{cite.clauseText}&quot;
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dual verification & audit indicators */}
                  {msg.role === "assistant" && msg.verification && (
                    <div className="mt-4 bg-slate-50/70 border border-slate-150 p-3.5 rounded-lg space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                        <div className="flex items-center gap-1.5">
                          <Activity className="w-4 h-4 text-navy-500" />
                          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-500">
                            Internal Compliance Stats
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-mono font-bold text-navy-950">
                            {msg.verification.confidenceScore}% Trust Cap
                          </span>
                        </div>
                      </div>

                      {/* Bar indicator */}
                      <div className="w-full bg-slate-200 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            msg.verification.confidenceScore > 85
                              ? "bg-emerald-500"
                              : msg.verification.confidenceScore > 60
                              ? "bg-amber-500"
                              : "bg-rose-500"
                          }`}
                          style={{ width: `${msg.verification.confidenceScore}%` }}
                        ></div>
                      </div>

                      {/* Exclusions warnings */}
                      {msg.verification.exclusionDetails && (
                        <div className="p-2.5 bg-rose-50 border border-rose-100 rounded text-xs text-rose-700 flex items-start gap-2">
                          <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
                          <div>
                            <span className="font-semibold block text-[10px] uppercase tracking-wider">Applicable Policy Exclusion Limit:</span>
                            {msg.verification.exclusionDetails}
                          </div>
                        </div>
                      )}

                      {/* Ambiguity alerts */}
                      {msg.verification.ambiguitiesFound && (
                        <div className="p-2.5 bg-amber-50 border border-amber-100 rounded text-xs text-amber-700 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                          <div>
                            <span className="font-semibold block text-[10px] uppercase tracking-wider">Legal Vagueness Warning:</span>
                            {msg.verification.ambiguityDetails}
                          </div>
                        </div>
                      )}

                      {/* Step Audit Status blocks */}
                      <div className="grid grid-cols-2 gap-2 pt-1" id="audit-steps-grid">
                        {msg.verification.auditSteps?.map((stepData, sIdx) => (
                          <div key={sIdx} className="p-2 bg-white rounded border border-slate-100 flex items-center justify-between text-slate-600 text-[11px]">
                            <span className="font-medium truncate mr-1">{stepData.step}</span>
                            <span
                              className={`px-1 rounded text-[9px] font-mono uppercase font-bold shrink-0 ${
                                stepData.status === "passed"
                                  ? "bg-emerald-50 text-emerald-600"
                                  : stepData.status === "warning"
                                  ? "bg-amber-50 text-amber-600"
                                  : "bg-rose-50 text-rose-600"
                              }`}
                            >
                              {stepData.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Claims filing Checklist */}
                  {msg.role === "assistant" && msg.claimRequirements && msg.claimRequirements.length > 0 && (
                    <div className="mt-3.5 bg-navy-50/50 border border-navy-100 p-3.5 rounded-lg">
                      <div className="flex items-center gap-1.5 mb-2 border-b border-navy-100/60 pb-1.5">
                        <Clock className="w-4 h-4 text-navy-800" />
                        <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-navy-800">
                          Timeline & Claims Deadline Requirements
                        </span>
                      </div>
                      <ol className="space-y-1.5 text-xs text-slate-700 list-decimal pl-4 leading-relaxed">
                        {msg.claimRequirements.map((reqText, rIdx) => (
                          <li key={rIdx}>{reqText}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Eligibility box indicator */}
                  {msg.role === "assistant" && msg.eligibilityCheck && (
                    <div className="mt-3 bg-slate-50 border border-slate-150 p-3.5 rounded-lg flex items-start gap-3">
                      <div
                        className={`p-2 rounded-lg text-white font-bold text-xs uppercase shrink-0 px-2.5 py-1 ${
                          msg.eligibilityCheck.eligible === "yes"
                            ? "bg-emerald-600"
                            : msg.eligibilityCheck.eligible === "no"
                            ? "bg-rose-600"
                            : msg.eligibilityCheck.eligible === "conditional"
                            ? "bg-amber-600"
                            : "bg-slate-400"
                        }`}
                      >
                        Eligible: {msg.eligibilityCheck.eligible}
                      </div>
                      <div className="text-xs text-slate-600">
                        <p className="font-semibold text-slate-700 block">Grounding Logic:</p>
                        <p className="mt-0.5 leading-relaxed">{msg.eligibilityCheck.reason}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Loading overlay indicator inside chats */}
        {isLoading && (
          <div className="flex gap-3 justify-start" id="chat-loading-placeholder animate-pulse">
            <div className="max-w-[70%] rounded-xl p-4 bg-slate-50 border border-slate-150">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-2.5 h-2.5 bg-navy-600 rounded-full animate-bounce"></span>
                <span className="w-2.5 h-2.5 bg-navy-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2.5 h-2.5 bg-navy-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                <span className="text-xs font-mono font-medium text-slate-400 ml-1.5">Consulting double auditors...</span>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-slate-200/80 rounded w-[250px]"></div>
                <div className="h-3 bg-slate-200/80 rounded w-[200px]"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Query input controls */}
      <form onSubmit={handleSubmit} className="p-4 bg-slate-50 border-t border-slate-200 flex gap-3 items-center">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={
            !activePolicy
              ? "Inactive — upload a policy above..."
              : "Ask about cyber incident deductible caps, limits, or notification guidelines..."
          }
          className="flex-1 bg-white border border-slate-200 rounded-lg py-2.5 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-navy-500 focus:border-navy-500"
          value-test-id="chat-input"
          disabled={isLoading || !activePolicy}
        />
        <button
          type="submit"
          className={`p-2.5 font-display font-medium rounded-lg text-white text-sm transition duration-150 flex items-center justify-center gap-1.5 bg-navy-800 hover:bg-navy-900 shadow-sm ${
            isLoading || !inputText.trim() || !activePolicy ? "opacity-55 cursor-not-allowed" : "cursor-pointer"
          }`}
          id="chat-submit-button"
          disabled={isLoading || !inputText.trim() || !activePolicy}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
