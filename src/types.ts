export interface Citation {
  clauseText: string;
  sectionTitle: string;
  pageNumber?: number | string;
  matchConfidence: number; // 0 to 100
}

export interface VerificationResult {
  verified: boolean;
  confidenceScore: number; // 0 to 100
  contradictionsFound: boolean;
  contradictionDetails?: string;
  ambiguitiesFound: boolean;
  ambiguityDetails?: string;
  exclusionDetails?: string;
  auditSteps: Array<{
    step: string;
    status: 'passed' | 'failed' | 'warning';
    details: string;
  }>;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  citations?: Citation[];
  verification?: VerificationResult;
  language?: string;
  claimRequirements?: string[];
  eligibilityCheck?: {
    eligible: 'yes' | 'no' | 'conditional' | 'undetermined';
    reason: string;
    requirements: string[];
  };
}

export interface Policy {
  id: string;
  name: string;
  size: string;
  uploadDate: string;
  base64Data: string; // Base64 PDF or Text
  mimeType: string;
  summary?: string;
  metaData?: {
    carrier?: string;
    policyType?: string;
    effectiveDate?: string;
    termLimits?: string;
    exclusionsCount?: number;
  };
}

export interface ComparisonResult {
  queries: string[];
  comparisonMatrix: Array<{
    feature: string;
    policies: Record<string, {
      coverage: string;
      limit: string;
      exclusion: string;
      groundingDetails: string;
    }>;
  }>;
  overallRecommendation: string;
}

export interface BatchItem {
  id: string;
  question: string;
  category: string;
  answer?: string;
  citations?: Citation[];
  verified?: boolean;
  confidence?: number;
  status: 'idle' | 'running' | 'completed' | 'error';
}
