import { describe, expect, it } from 'vitest';
import type { ParsedQuestion } from '../parser/parserTypes';
import { exportAnswersToText } from './answerExporter';

const sampleQuestions: ParsedQuestion[] = [
  { id: 'q1', questionNumber: 1, content: 'Q1', options: [], lineNumber: 1 },
  { id: 'q2', questionNumber: 2, content: 'Q2', options: [], lineNumber: 6 },
  { id: 'q3', questionNumber: 3, content: 'Q3', options: [], lineNumber: 11 },
  { id: 'q4', questionNumber: 4, content: 'Q4', options: [], lineNumber: 16 },
];

describe('exportAnswersToText', () => {
  it('matches mandatory export test: 1A 2B* 3C 4D*', () => {
    const answers = { q1: 'A', q2: 'B', q3: 'C', q4: 'D' };
    const notes = { q1: false, q2: true, q3: false, q4: true };

    const result = exportAnswersToText(sampleQuestions, answers, notes);
    expect(result).toBe('1A 2B* 3C 4D*');
  });

  it('omits unanswered questions by default', () => {
    const answers = { q1: 'A', q3: 'C' };
    const notes = { q2: true, q3: true };

    const result = exportAnswersToText(sampleQuestions, answers, notes);
    expect(result).toBe('1A 3C*');
  });

  it('includes unanswered questions as <num>- when includeUnanswered is true', () => {
    const answers = { q1: 'A', q2: 'B', q4: 'D' };
    const notes = { q2: true };

    const result = exportAnswersToText(sampleQuestions, answers, notes, {
      includeUnanswered: true,
    });
    expect(result).toBe('1A 2B* 3- 4D');
  });
});
