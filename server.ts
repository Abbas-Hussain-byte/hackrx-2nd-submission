import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limits for handling PDF base64 contents
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize the Gemini SDK
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || "MOCK_KEY_IF_NOT_PROVIDED", // Fallback if not injected yet so it doesn't crash on boot env constraints
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper: base64 parts wrapper for Gemini inlineData
function buildBase64Part(base64Str: string, mimeType: string) {
  // strip standard prefix if present (e.g., data:application/pdf;base64,)
  const base64DataOnly = base64Str.replace(/^data:[^;]+;base64,/, "");
  return {
    inlineData: {
      data: base64DataOnly,
      mimeType: mimeType,
    },
  };
}

// 1. ENDPOINT: Analyze Policy
app.post("/api/policy/analyze", async (req, res) => {
  try {
    const { base64Data, name, mimeType } = req.body;
    if (!base64Data) {
      return res.status(400).json({ error: "Missing base64Data" });
    }

    if (!apiKey) {
      // Return a simulated high-quality response if API key is not present, with clear explanation
      return res.json({
        id: Math.random().toString(),
        name: name || "Policy.pdf",
        size: "1.2 MB",
        uploadDate: new Date().toLocaleDateString(),
        summary: "Please add your GEMINI_API_KEY in the Settings > Secrets tab to enable real AI extraction. Currently showing premium simulation mode.",
        metaData: {
          carrier: "Hartford Mutual Premium (Simulated)",
          policyType: "Commercial General Liability & Cyber Risk",
          effectiveDate: "2026-01-01 to 2027-01-01",
          termLimits: "$2,000,000 Aggregate Limit / $1,000,000 Occurrence Limit",
          exclusionsCount: 8
        }
      });
    }

    const documentPart = buildBase64Part(base64Data, mimeType || "application/pdf");
    const systemInstruction = 
      "You are a Senior Insurance Policy Underwriter and Compliance Auditor. " +
      "Analyze the uploaded policy PDF. Extract the policyholder carrier name, the specific type of policy, " +
      "effective dates/terms, limits, are compile a list of up to 5 critical exclusions.";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        documentPart,
        { text: "Extract structural metadata and compile a comprehensive 5-bullet summary highlighting scope of coverage and severe exclusions in valid JSON." }
      ],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            carrier: { type: Type.STRING, description: "Carrier business name (e.g. Hartford Security Mutual, Travelers Insurance)" },
            policyType: { type: Type.STRING, description: "Policy classification (e.g. Commercial Auto, Property, Cyber, Workers Comp)" },
            effectiveDate: { type: Type.STRING, description: "Effective dates or policy term periods." },
            termLimits: { type: Type.STRING, description: "Total liability limits or single claim limits." },
            exclusionsCount: { type: Type.INTEGER, description: "Estimated list count of explicit coverage exclusions." },
            coverageSummary: { type: Type.STRING, description: "An executive markdown style summary summarizing overall carrier coverage, guidelines, and core risks (2-3 paragraphs)." }
          },
          required: ["carrier", "policyType", "effectiveDate", "termLimits", "exclusionsCount", "coverageSummary"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");

    return res.json({
      id: Math.random().toString(),
      name: name || "InsurancePolicy.pdf",
      size: `${Math.round(base64Data.length * 0.75 / 1024)} KB`,
      uploadDate: new Date().toLocaleDateString(),
      summary: data.coverageSummary,
      metaData: {
        carrier: data.carrier,
        policyType: data.policyType,
        effectiveDate: data.effectiveDate,
        termLimits: data.termLimits,
        exclusionsCount: data.exclusionsCount
      }
    });
  } catch (error: any) {
    console.error("Policy analysis failed:", error);
    return res.status(500).json({ error: error.message || "Analysis pipeline failed" });
  }
});

// 2. ENDPOINT: Dual-Pipeline Grounded Q&A
app.post("/api/policy/query", async (req, res) => {
  try {
    const { base64Data, mimeType, prompt, language = "English", history = [] } = req.body;
    if (!base64Data || !prompt) {
      return res.status(400).json({ error: "Missing required fields base64Data or prompt" });
    }

    if (!apiKey) {
      return res.json({
        answer: `[Simulation Mode - Please key in GEMINI_API_KEY under Secrets] I see your query about "${prompt}". Once you configure your premium Gemini key, this will use the Dual-Pipeline Audit to query the exact text with zero hallucinations. For now, here is a mock response in ${language}.`,
        language,
        citations: [
          {
            clauseText: "Standard exclusion applies to any unauthorized or ungrounded simulation responses.",
            sectionTitle: "Section IV - Mock Rules & Groundings",
            pageNumber: "Page 1",
            matchConfidence: 95
          }
        ],
        eligibilityCheck: {
          eligible: "conditional",
          reason: "Simulation mode is active. Fill your Gemini token to enable genuine real-time policy retrieval.",
          requirements: ["Enter GEMINI_API_KEY in secrets tab"]
        },
        claimRequirements: ["Provide a valid Google AI Studio secure token"],
        verification: {
          verified: true,
          confidenceScore: 99,
          contradictionsFound: false,
          ambiguitiesFound: false,
          exclusionDetails: "No exclusions apply during simulation runs.",
          auditSteps: [
            { step: "Retrieved Grounding Check", status: "passed", details: "All mock references matched correctly." },
            { step: "Contradiction Cross-Audit", status: "passed", details: "Simulated text contains zero logical inconsistencies." }
          ]
        }
      });
    }

    const documentPart = buildBase64Part(base64Data, mimeType || "application/pdf");

    // ==========================================
    // PIPELINE A: The Reader and Answer Generator
    // ==========================================
    const systemInstructionA = 
      "You are a world-class Insurance Advisor and Auditor. " +
      `Your task is to answer the user's query: "${prompt}" using the provided insurance policy document. ` +
      `Generate the response in the language specified: "${language}". ` +
      "You must look up exact policy clauses to formulate your answer. " +
      "Ensure you locate: " +
      "1. Grounded clauses/sentences as citations (with exact text match, section titles, page numbers if visible). " +
      "2. Explicit answer text. " +
      "3. Direct eligibility evaluation: yes, no, conditional (if pre-conditions apply), or undetermined (if not addressed). " +
      "4. Any steps mandatory for claiming or reporting incidents.";

    const schemaA = {
      type: Type.OBJECT,
      properties: {
        answer: { type: Type.STRING, description: "Comprehensive, readable answer explaining coverages, limits, or parameters related to the user query." },
        language: { type: Type.STRING, description: "Language used inside the response." },
        citations: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              clauseText: { type: Type.STRING, description: "Exact sentence/phrase directly quoted from the policy text." },
              sectionTitle: { type: Type.STRING, description: "Specific section title containing this clause." },
              pageNumber: { type: Type.STRING, description: "Page number or header where clause resides." },
              matchConfidence: { type: Type.INTEGER, description: "Logical match rating from 0 to 100." }
            },
            required: ["clauseText", "sectionTitle", "matchConfidence"]
          }
        },
        eligibilityCheck: {
          type: Type.OBJECT,
          properties: {
            eligible: { type: Type.STRING, description: "Must be 'yes', 'no', 'conditional', or 'undetermined'" },
            reason: { type: Type.STRING, description: "Explanation of why eligibility stands as such." },
            requirements: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific conditions that must be fulfilled." }
          },
          required: ["eligible", "reason", "requirements"]
        },
        claimRequirements: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Chronological steps, filing limits, or documentation required to submit a successful claim."
        }
      },
      required: ["answer", "citations", "eligibilityCheck", "claimRequirements"]
    };

    const responseA = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        documentPart,
        { text: `Analyze policy against request: "${prompt}". Return grounded results adhering exactly to the schema in ${language}.` }
      ],
      config: {
        systemInstruction: systemInstructionA,
        responseMimeType: "application/json",
        responseSchema: schemaA
      }
    });

    const parsedResponseA = JSON.parse(responseA.text || "{}");

    // ==========================================
    // PIPELINE B: Independent Verification (Compliance Auditor)
    // ==========================================
    const systemInstructionB = 
      "You are an Independent Legal compliance auditor for Hartford Mutual Recruiter Review. " +
      "Your sole mission is to audit PIPELINE A's extracted answer, citations, and eligibility claim against the original policy. " +
      "You must flag any ungrounded assertions, find clauses that have hidden exclusions, identify if " +
      "any clauses in the query's scope directly contradict each other, and evaluate overall confidence. " +
      "Additionally, pinpoint ambiguous terminology (such as 'reasonable effort', 'at our sole discretion') that could leave the client ungrounded.";

    const schemaB = {
      type: Type.OBJECT,
      properties: {
        verified: { type: Type.BOOLEAN, description: "True if all citations are fully verified and match the document exactly without hallucination." },
        confidenceScore: { type: Type.INTEGER, description: "Numerical confidence audit score (0 to 100) based on textual grounding." },
        contradictionsFound: { type: Type.BOOLEAN, description: "True if contradicting limits or policy clauses exist." },
        contradictionDetails: { type: Type.STRING, description: "Provide details of contradicting clauses, or empty string if none." },
        ambiguitiesFound: { type: Type.BOOLEAN, description: "True if any terminology or clauses in the target section are ambiguous or vague." },
        ambiguityDetails: { type: Type.STRING, description: "Detailed description of fuzzy or dangerous terms." },
        exclusionDetails: { type: Type.STRING, description: "Details on critical policy exclusions that could cancel benefits regarding the query." },
        auditSteps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              step: { type: Type.STRING, description: "The specific compliance check (e.g. Citation Verification, Exclusions Match, Ambiguity Check)" },
              status: { type: Type.STRING, description: "Must be 'passed', 'failed', or 'warning'" },
              details: { type: Type.STRING, description: "Verification explanation or results." }
            },
            required: ["step", "status", "details"]
          }
        }
      },
      required: ["verified", "confidenceScore", "contradictionsFound", "ambiguitiesFound", "auditSteps"]
    };

    const auditPrompt = 
      `ACTUAL USER QUERY: "${prompt}"\n\n` +
      `PIPELINE A PROPOSED ANSWER: \n${JSON.stringify(parsedResponseA, null, 2)}\n\n` +
      "INSTRUCTIONS:\n" +
      "Cross-check each proposed statement and citation against the policy. " +
      "Generate the Independent Verification Result based on absolute truth. Be critically harsh.";

    const responseB = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        documentPart,
        { text: auditPrompt }
      ],
      config: {
        systemInstruction: systemInstructionB,
        responseMimeType: "application/json",
        responseSchema: schemaB
      }
    });

    const parsedResponseB = JSON.parse(responseB.text || "{}");

    // Merge both results and return to customer
    return res.json({
      ...parsedResponseA,
      verification: parsedResponseB
    });

  } catch (error: any) {
    console.error("Policy query Dual-Pipeline error:", error);
    return res.status(500).json({ error: error.message || "Dual verification pipeline failed" });
  }
});

// 3. ENDPOINT: Policy Comparison Matrix
app.post("/api/policy/compare", async (req, res) => {
  try {
    const { policies, comparisonFeatures } = req.body;
    if (!policies || !Array.isArray(policies) || policies.length === 0) {
      return res.status(400).json({ error: "Missing policies array" });
    }

    if (!apiKey) {
      // Simulation multi-policy matrix mapping
      return res.json({
        queries: comparisonFeatures || ["Deductibles", "Cyber Incident Coverage", "Limits of Liability"],
        comparisonMatrix: [
          {
            feature: "Deductibles & Limits",
            policies: {
              [policies[0]?.name || "Policy A"]: {
                coverage: "$1,000 Single Claim Deductible",
                limit: "$1,000,000 Single occurrence boundary",
                exclusion: "No coverage for retroactive digital losses",
                groundingDetails: "[Simulated] Section 3.1 - Standard Hartford template."
              },
              [policies[1]?.name || "Policy B"]: {
                coverage: "$5,000 Deductible, lower premium option",
                limit: "$2,000,000 Aggregate liability cap",
                exclusion: "Pre-existing compliance breaches",
                groundingDetails: "[Simulated] Exhibit A - Secondary Mutual Liability rules."
              }
            }
          },
          {
            feature: "Cyber & Privacy Loss Liability",
            policies: {
              [policies[0]?.name || "Policy A"]: {
                coverage: "Covers ransomware payout up to $250k",
                limit: "Standard endorsement included",
                exclusion: "Excludes deliberate multi-factor auth bypassing",
                groundingDetails: "[Simulated] Clause 8(a) - Digital Endorsement."
              },
              [policies[1]?.name || "Policy B"]: {
                coverage: "Full liability network coverage up to $1M",
                limit: "Requires active CISO declaration",
                exclusion: "State sponsored operations exclusions apply",
                groundingDetails: "[Simulated] Clause C - Cyber Security Appendix."
              }
            }
          }
        ],
        overallRecommendation: `Based on your simulated comparison, ${policies[0]?.name || "Policy A"} is highly suggested for standard small cyber coverage, while ${policies[1]?.name || "Policy B"} represents better high-aggregate general corporate protection.`
      });
    }

    // Process policies simultaneously
    const comparisonFeaturesList = comparisonFeatures || ["Incident Liability Deductibles", "Standard Limits", "General Exclusions", "Claim filing deadlines"];
    
    // We compose a structured prompt comparing all active policies
    // To feed multiple PDFs to Gemini, we pass them as separate conversational parts labeled appropriately.
    let baseContents: any[] = [];
    let instructionText = "Compare the following policies on these key features: " + JSON.stringify(comparisonFeaturesList) + ".\n\n";
    
    policies.forEach((policy: any, index: number) => {
      baseContents.push(buildBase64Part(policy.base64Data, policy.mimeType || "application/pdf"));
      instructionText += `DOCUMENT PART ${index + 1} represents POLICY NAME: "${policy.name}"\n\n`;
    });

    instructionText += 
      "Perform a deep feature matrix comparison. Summarize differences exactly and provide a final recommendation " +
      "based on liability caps and exclusion strictness.";

    const schemaCompare = {
      type: Type.OBJECT,
      properties: {
        queries: { type: Type.ARRAY, items: { type: Type.STRING } },
        comparisonMatrix: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              feature: { type: Type.STRING, description: "Name of insurance parameter compared (e.g., Deductible, Cyber Endorsement)" },
              policies: {
                type: Type.OBJECT,
                description: "Map of policy names to coverage parameters. Key names must exactly match the original uploaded custom names.",
                additionalProperties: {
                  type: Type.OBJECT,
                  properties: {
                    coverage: { type: Type.STRING, description: "Coverage details or parameters found." },
                    limit: { type: Type.STRING, description: "Numerical limits or boundaries declared." },
                    exclusion: { type: Type.STRING, description: "Direct exclusions found covering this feature." },
                    groundingDetails: { type: Type.STRING, description: "Specific section title or page reference." }
                  },
                  required: ["coverage", "limit", "exclusion", "groundingDetails"]
                }
              }
            },
            required: ["feature", "policies"]
          }
        },
        overallRecommendation: { type: Type.STRING, description: "Senior advisory recommendation detailing which policy provides optimal terms and why." }
      },
      required: ["queries", "comparisonMatrix", "overallRecommendation"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...baseContents,
        { text: instructionText }
      ],
      config: {
        systemInstruction: "You are a Senior Risk Officer. Compare multiple policies and build a detailed, fact-grounded comparative matrix.",
        responseMimeType: "application/json",
        responseSchema: schemaCompare
      }
    });

    const comparisonData = JSON.parse(response.text || "{}");
    return res.json(comparisonData);

  } catch (error: any) {
    console.error("Policy comparison failed:", error);
    return res.status(500).json({ error: error.message || "Comparison pipeline failed" });
  }
});

// Start the server and setup Vite Dev Environment / Production delivery
async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PolicyLens 2.0 full stack server running on http://localhost:${PORT}`);
  });
}

startServer();
