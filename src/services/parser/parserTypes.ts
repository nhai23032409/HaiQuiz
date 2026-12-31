export interface AnswerOption {
  label: string; // e.g., 'A', 'B', 'C', 'D', 'E'
  text: string;
}

export interface ParsedQuestion {
  id: string;
  questionNumber: number;
  content: string;
  options: AnswerOption[];
  lineNumber: number;
}

export interface ParseIssue {
  type: 'error' | 'warning';
  message: string;
  lineNumber?: number;
}

export interface ParseResult {
  questions: ParsedQuestion[];
  issues: ParseIssue[];
  hasFatalErrors: boolean;
}
