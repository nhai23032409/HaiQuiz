import type { ParsedQuestion } from '../services/parser/parserTypes';

export interface QuizSession {
  id: string;
  title: string;
  fileName: string;
  questions: ParsedQuestion[];
  answers: Record<string, string>; // questionId -> option label ('A', 'B', ...)
  notes: Record<string, boolean>; // questionId -> isNoted
  currentQuestionIndex: number;
  isCompleted: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ExportOptions {
  includeUnanswered?: boolean;
}
