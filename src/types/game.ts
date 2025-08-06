export interface Rule {
  id: number;
  text: string;
  passed: boolean;
  validateFunction?: string; // Dynamic validation function for AI-generated rules
  explanation?: string; // Optional explanation for the rule
  isGenerated?: boolean; // Flag to distinguish AI-generated from predefined rules
}

export interface ValidationResult {
  success: boolean;
  allPassed: boolean;
  failedRules: number[];
  message: string;
}