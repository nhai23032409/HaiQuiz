import type { ParsedQuestion } from '../parser/parserTypes';
import type { ExportOptions } from '../../types/quiz';

/**
 * Generates plain-text answer export string, e.g. "1A 2B* 3C 4D*".
 * - Question number followed immediately by selected answer.
 * - Asterisk (*) immediately after answer if Note is enabled.
 * - Unanswered questions are omitted by default, or exported as "<num>-" if includeUnanswered is true.
 */
export function exportAnswersToText(
  questions: ParsedQuestion[],
  answers: Record<string, string>,
  notes: Record<string, boolean>,
  options: ExportOptions = {}
): string {
  const { includeUnanswered = false } = options;
  const parts: string[] = [];

  for (const q of questions) {
    const selected = answers[q.id];
    const isNoted = Boolean(notes[q.id]);

    if (selected) {
      parts.push(`${q.questionNumber}${selected}${isNoted ? '*' : ''}`);
    } else if (includeUnanswered) {
      parts.push(`${q.questionNumber}-${isNoted ? '*' : ''}`);
    }
  }

  return parts.join(' ');
}
