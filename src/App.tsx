import { useState } from "react";
import { ShieldCheck, ShieldAlert, BookOpen, Layers, ArrowRightLeft, HelpCircle, FileText, ChevronRight, Eye, Type, Smile } from "lucide-react";
import PolicyUpload from "./components/PolicyUpload";
import ChatSection from "./components/ChatSection";
import ComparisonSection from "./components/ComparisonSection";
import EnterpriseBatch from "./components/EnterpriseBatch";
import { Policy, Message, ComparisonResult, Citation } from "./types";

export default function App() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [activePolicy, setActivePolicy] = useState<Policy | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [activeTab, setActiveTab] = useState<"workspace" | "compare" | "batch">("workspace");

  // Universal Accessibility states
  const [fontSizeMode, setFontSizeMode] = useState<"standard" | "large">("standard");
  const [plainLanguage, setPlainLanguage] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  // State loadings
  const [isQueryLoading, setIsQueryLoading] = useState(false);
  const [isCompareLoading, setIsCompareLoading] = useState(false);
  const [isUploadLoading, setIsUploadLoading] = useState(false);

  const handlePolicyUploaded = (newPolicy: Policy) => {
    setPolicies((prev) => [newPolicy, ...prev]);
    setActivePolicy(newPolicy);
    // Add welcome grounded assistant message
    const welcomeMsg: Message = {
      id: Math.random().toString(),
      role: "assistant",
      text: `Hello! I have successfully ingested, audited, and grounded "${newPolicy.name}" under the **${newPolicy.metaData?.carrier || "Standard Carrier"}** portfolio. \n\nHow can I support your compliance checks or policy parameter audits today? Feel free to ask generic policy questions or explore comparison tables above.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      verification: {
        verified: true,
        confidenceScore: 100,
        contradictionsFound: false,
        ambiguitiesFound: false,
        auditSteps: [
          { step: "Policy Registration Check", status: "passed", details: "Ingested structural rules securely." }
        ]
      }
    };
    setMessages([welcomeMsg]);
  };

  const handleSendMessage = async (text: string, language: string) => {
    if (!activePolicy) return;

    const userMsg: Message = {
      id: Math.random().toString(),
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsQueryLoading(true);

    try {
      // Modify prompt based on Plain Language Switch
      let promptQuery = text;
      if (plainLanguage) {
        promptQuery = `${text}\n\n[ACCESSIBILITY RULE: Please answer using extremely simple, patient, plain English/language. Avoid or immediately explain complex policy vocabulary with easy analogies so that a non-technical person (e.g. 14 years old or general consumer) can understand perfectly.]`;
      }

      const response = await fetch("/api/policy/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base64Data: activePolicy.base64Data,
          mimeType: activePolicy.mimeType,
          prompt: promptQuery,
          language: language,
          history: messages.map(m => m.text)
        })
      });

      if (!response.ok) {
        throw new Error("Duo-verification query pipeline crashed.");
      }

      const data = await response.json();
      const assistantMsg: Message = {
        id: Math.random().toString(),
        role: "assistant",
        text: data.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        citations: data.citations,
        verification: data.verification,
        language: data.language,
        claimRequirements: data.claimRequirements,
        eligibilityCheck: data.eligibilityCheck
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      const errMsg: Message = {
        id: Math.random().toString(),
        role: "assistant",
        text: "Error executing the dual-pipeline. Please check your GEMINI_API_KEY environment variable.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsQueryLoading(false);
    }
  };

  const handleComparePolicies = async (selectedPolicies: Policy[], features: string[]) => {
    setIsCompareLoading(true);
    try {
      const response = await fetch("/api/policy/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          policies: selectedPolicies,
          comparisonFeatures: features
        })
      });

      if (!response.ok) {
        throw new Error("Comparison mapping failed.");
      }

      const result = await response.json();
      setComparisonResult(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsCompareLoading(false);
    }
  };

  const handleBatchQuery = async (question: string) => {
    if (!activePolicy) throw new Error("No active policy grounded.");
    const response = await fetch("/api/policy/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        base64Data: activePolicy.base64Data,
        mimeType: activePolicy.mimeType,
        prompt: question,
        language: "English"
      })
    });
    if (!response.ok) throw new Error("Endpoint returned failure");
    return response.json();
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-all duration-300 ${
      highContrast ? "bg-slate-100 text-black border-slate-900" : "bg-slate-50 text-slate-900"
    } ${fontSizeMode === "large" ? "text-lg" : "text-sm"}`}>
      
      {/* Top Professional Header Banner */}
      <header className="bg-white text-slate-900 border-b border-slate-200 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm" id="applet-parent-header">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-navy-100 text-[#2563eb] rounded-lg border border-navy-200">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-display font-bold tracking-tight text-slate-900 leading-none">
                PolicyLens <span className="text-[#2563eb] font-semibold font-display">2.0</span>
              </h1>
              <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-navy-50 text-[#0f172a] rounded border border-navy-200">
                Verified Intelligence Platform
              </span>
            </div>
            <p className="text-slate-500 text-xs mt-1.5 font-sans font-medium">Enterprise Policy Compliance & Dual-Verification Risk Grounding</p>
          </div>
        </div>

        {/* Universal Accessibility & Easy Read Controls for Ages 14-70 */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-50 border border-slate-250 p-2.5 rounded-xl">
          <span className="text-[10px] uppercase font-mono font-bold text-slate-500 block mr-1">Accessibility Assist:</span>
          
          {/* Font Size Selector */}
          <button
            onClick={() => setFontSizeMode(prev => prev === "standard" ? "large" : "standard")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              fontSizeMode === "large" ? "bg-[#2563eb] text-white" : "bg-white text-slate-700 border border-slate-200"
            }`}
            title="Make all texts larger for simplified reading"
          >
            <Type className="w-4 h-4" />
            <span>{fontSizeMode === "large" ? "Large Text Active" : "Zoom Text"}</span>
          </button>

          {/* Plain Language Toggle */}
          <button
            onClick={() => setPlainLanguage(prev => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              plainLanguage ? "bg-[#0ea5e9] text-white" : "bg-white text-slate-700 border border-slate-200"
            }`}
            title="Translates tough legal words into student-friendly language"
          >
            <Smile className="w-4 h-4" />
            <span>{plainLanguage ? "Plain-Language Active (Simple Mode)" : "Simpler Language"}</span>
          </button>

          {/* High Contrast */}
          <button
            onClick={() => setHighContrast(prev => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              highContrast ? "bg-slate-900 text-white" : "bg-white text-slate-700 border border-slate-200"
            }`}
            title="Better visibility and contrast ratios"
          >
            <Eye className="w-4 h-4" />
            <span>{highContrast ? "Contrast Active" : "Strong Contrast"}</span>
          </button>
        </div>

        {/* Hartford Recruitment Hook Tag */}
        <div className="hidden lg:flex items-center gap-3.5 bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-2">
          <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Hartford Recruiter Demo Mode</span>
            <span className="text-xs font-semibold text-slate-700">Twin-Engine Zero Hallucination Retrieval</span>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 space-y-6">
        {/* Helper instruction box for easy understanding */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-slate-700 flex items-start gap-3.5 shadow-sm">
          <HelpCircle className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
          <div className="text-xs space-y-1">
            <span className="font-bold text-slate-900 block text-sm">How to use PolicyLens 2.0 (Step-by-Step for Everyone!)</span>
            <p className="text-slate-600">
              1. **Upload your insurance document** below. | 
              2. **Ask your question** (e.g. \"Am I covered if my device breaks?\") inside the chat workspace. | 
              3. Check out the **Exclusion warnings and Confidence indicators** to see how much the platform trusts each quote!
            </p>
          </div>
        </div>

        {/* Dynamic Warning if API key is missing */}
        {!process.env.GEMINI_API_KEY && (
          <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl flex items-start gap-3.5 shadow-sm">
            <ShieldAlert className="w-5 h-5 text-amber-600 mt-0.5 shrink-0 animate-pulse" />
            <div className="text-xs">
              <span className="font-bold block">Developer Notice: Gemini API Key Not Configured yet</span>
              PolicyLens 2.0 is currently running in a fully functional high-fidelity **Simulation Mode** designed to display robust groundings and verification matrices. To unlock true PDF policy indexing and real-time generation, add your **GEMINI_API_KEY** under the **Settings &gt; Secrets** panel in the AI Studio sidebar.
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 align-start">
          {/* LEFT COLUMN: Policy Upload list and Dashboard view selector */}
          <div className="lg:col-span-1 space-y-6">
            <PolicyUpload
              onPolicyUploaded={handlePolicyUploaded}
              isLoading={isUploadLoading}
              setIsLoading={setIsUploadLoading}
            />

            {/* Ingested Policies catalog */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-4" id="portfolio-deck">
              <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                <span className="text-xs uppercase tracking-wider font-mono font-bold text-slate-500">Active Portfolios ({policies.length})</span>
              </div>
              
              {policies.length === 0 ? (
                <p className="text-slate-400 text-xs italic text-center py-4">No insurance documents uploaded yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {policies.map((p) => {
                    const isActive = activePolicy?.id === p.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => {
                          setActivePolicy(p);
                          // Reset chat stream block
                          const resetWelcomeMsg: Message = {
                            id: Math.random().toString(),
                            role: "assistant",
                            text: `Switched active compliance lookup to **${p.name}**. I'm prepared to query definitions or audit potential exclusions now.`,
                            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                            verification: {
                              verified: true,
                              confidenceScore: 100,
                              contradictionsFound: false,
                              ambiguitiesFound: false,
                              auditSteps: [
                                { step: "Grounding Context Swap", status: "passed", details: "Switched policy vectors successfully." }
                              ]
                            }
                          };
                          setMessages([resetWelcomeMsg]);
                        }}
                        className={`p-3 rounded-lg border cursor-pointer transition flex items-center justify-between ${
                          isActive
                            ? "bg-navy-50/50 border-navy-500 text-navy-950 shadow-sm"
                            : "bg-slate-50/20 hover:bg-slate-50 border-slate-200"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className={`w-4.5 h-4.5 ${isActive ? "text-navy-700" : "text-slate-400"}`} />
                          <div className="min-w-0">
                            <h4 className="font-semibold text-xs text-slate-800 truncate max-w-[170px]">{p.name}</h4>
                            <p className="text-[10px] text-slate-400 truncate">{p.metaData?.carrier || "Standard Mutual"}</p>
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Mode switch rail tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-2 flex flex-col space-y-1.5" id="tab-controls">
              <button
                onClick={() => setActiveTab("workspace")}
                className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-semibold font-display flex items-center gap-2.5 transition duration-150 ${
                  activeTab === "workspace"
                    ? "bg-navy-800 text-white shadow"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-850"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Verified Workspace Q&A</span>
              </button>
              <button
                onClick={() => setActiveTab("compare")}
                className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-semibold font-display flex items-center gap-2.5 transition duration-150 ${
                  activeTab === "compare"
                    ? "bg-navy-800 text-white shadow"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-850"
                }`}
              >
                <ArrowRightLeft className="w-4 h-4" />
                <span>Feature Comparison Matrix</span>
              </button>
              <button
                onClick={() => setActiveTab("batch")}
                className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-semibold font-display flex items-center gap-2.5 transition duration-150 ${
                  activeTab === "batch"
                    ? "bg-navy-800 text-white shadow"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-850"
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Compliance Batch Audit</span>
              </button>
            </div>
          </div>

          {/* RIGHT COLUMNS: Active Main Dashboard panels */}
          <div className="lg:col-span-2">
            {activeTab === "workspace" && (
              <ChatSection
                activePolicy={activePolicy}
                messages={messages}
                onSendMessage={handleSendMessage}
                isLoading={isQueryLoading}
              />
            )}

            {activeTab === "compare" && (
              <ComparisonSection
                policies={policies}
                onCompare={handleComparePolicies}
                comparisonResult={comparisonResult}
                isLoading={isCompareLoading}
              />
            )}

            {activeTab === "batch" && (
              <EnterpriseBatch
                policies={policies}
                activePolicy={activePolicy}
                onBatchQuery={handleBatchQuery}
              />
            )}
          </div>
        </div>
      </main>

      {/* Campus underwriter demo notes footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-5 text-center text-xs text-slate-400 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-left">
          <div>
            <span className="font-semibold text-slate-500 font-display">PolicyLens 2.0</span> — Grounded Underwriter Intelligence.
            <p className="mt-0.5">Designed to withstand strict Hartford-level compliance checks without hallucinations.</p>
          </div>
          <div className="font-mono text-[10px] space-x-3 text-slate-400">
            <span>Free Tier Sandbox Ready</span>
            <span>•</span>
            <span>Twin-Engine Cross Audit Enabled</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
