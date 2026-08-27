export interface RelatoEntry {
  id: string;
  texto: string;
  escala: number; // 1 to 10
  timestamp: any;
  data?: string;
  tags?: string[];
  criadoEm?: string; // Formatted date string
}

export interface GrammarMatch {
  message: string;
  shortMessage?: string;
  offset: number;
  length: number;
  replacements: Array<{ value: string }>;
  rule?: {
    id: string;
    description: string;
    issueType: string;
  };
}

export interface GrammarCheckResult {
  hasIssues: boolean;
  correctedText: string;
  matches: GrammarMatch[];
}
