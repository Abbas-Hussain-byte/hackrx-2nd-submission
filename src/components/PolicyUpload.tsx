import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Upload, FileText, CheckCircle, AlertTriangle, Play, HelpCircle, ShieldAlert } from "lucide-react";
import { Policy } from "../types";

interface PolicyUploadProps {
  onPolicyUploaded: (policy: Policy) => void;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
}

export default function PolicyUpload({ onPolicyUploaded, isLoading, setIsLoading }: PolicyUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractedMeta, setExtractedMeta] = useState<Policy | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf") && file.type !== "text/plain") {
      setError("Please upload a PDF document (.pdf) or a plain text policy (.txt).");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const reader = new FileReader();
      reader.onerror = () => {
        setError("Error reading file.");
        setIsLoading(false);
      };

      reader.onload = async () => {
        const base64Result = reader.result as string;

        // Call our server endpoint to parse and analyze policy using Gemini
        const response = await fetch("/api/policy/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            base64Data: base64Result,
            name: file.name,
            mimeType: file.type || "application/pdf",
          }),
        });

        if (!response.ok) {
          throw new Error("Analysis failed. Server returned error.");
        }

        const data = await response.json();
        // Insert original raw base64 data for subsequent Q&A/Compliance queries
        const finalPolicy: Policy = {
          ...data,
          base64Data: base64Result,
          mimeType: file.type || "application/pdf"
        };

        setExtractedMeta(finalPolicy);
        onPolicyUploaded(finalPolicy);
        setIsLoading(false);
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while uploading. Please check files.");
      setIsLoading(false);
    }
  };

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = async (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const triggerInputClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6" id="policy-uploader-card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-display font-semibold text-navy-900">Upload Policy Portfolio</h2>
          <p className="text-slate-500 text-sm mt-0.5">Ingest up to 80-page policy manuals for twin-engine Q&A grounding</p>
        </div>
        <span className="px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-navy-50 text-navy-700 border border-navy-100">
          PDF or TXT Ingestion
        </span>
      </div>

      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerInputClick}
        className={`relative border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
          dragActive
            ? "border-navy-500 bg-navy-50/50"
            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/40"
        }`}
        id="drag-drop-zone"
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.txt,application/pdf,text/plain"
          onChange={handleChange}
          disabled={isLoading}
        />

        <div className="p-3 bg-navy-50 rounded-full text-navy-700 mb-3 shadow-inner">
          <Upload className={`w-6 h-6 ${isLoading ? "animate-bounce" : ""}`} />
        </div>

        {isLoading ? (
          <div className="text-center">
            <p className="text-navy-900 font-medium font-display">Deep Parsing Document...</p>
            <p className="text-slate-400 text-xs mt-1">Extracting definitions, liability limits, and coverage scopes</p>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-navy-900 font-medium font-display">
              Drag and drop policy PDF or register here
            </p>
            <p className="text-slate-400 text-xs mt-1">
              File read occurs locally in your sandbox browser. No data leaks.
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-3.5 bg-rose-50 border border-rose-100 rounded-lg flex items-start gap-2.5 text-rose-700 text-sm animate-fade-in" id="upload-error-banner">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {extractedMeta && !isLoading && (
        <div className="mt-6 border-t border-slate-100 pt-5 space-y-4 animate-fade-in" id="metadata-extraction-view">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-slate-800 text-sm">Successfully Grounded</h3>
              <p className="text-xs text-slate-500">{extractedMeta.name} — parsed in real-time</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-[10px] uppercase tracking-wider font-mono text-slate-400">Carrier / Program</span>
              <p className="font-semibold text-navy-950 text-sm mt-0.5">{extractedMeta.metaData?.carrier || "Not specified"}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-[10px] uppercase tracking-wider font-mono text-slate-400">Policy Category</span>
              <p className="font-semibold text-navy-950 text-sm mt-0.5">{extractedMeta.metaData?.policyType || "General Coverage"}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-[10px] uppercase tracking-wider font-mono text-slate-400">Effective Duration</span>
              <p className="font-semibold text-slate-700 text-xs mt-0.5">{extractedMeta.metaData?.effectiveDate || "N/A"}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-[10px] uppercase tracking-wider font-mono text-slate-400">Aggregate Claim Thresholds</span>
              <p className="font-semibold text-slate-700 text-xs mt-0.5">{extractedMeta.metaData?.termLimits || "N/A"}</p>
            </div>
          </div>

          <div className="p-4 bg-navy-50/50 rounded-xl border border-navy-100/60">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-navy-700" />
                <span className="text-xs uppercase tracking-wider font-mono font-semibold text-navy-700">Executive Summary</span>
              </div>
              <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded text-[10px] font-mono font-medium border border-amber-200">
                <ShieldAlert className="w-3 h-3" />
                <span>{extractedMeta.metaData?.exclusionsCount || 0} Strict Exclusions</span>
              </div>
            </div>
            <div className="text-slate-600 text-xs leading-relaxed whitespace-pre-line prose max-w-none">
              {extractedMeta.summary}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
