import type { AnswerOption, ParsedQuestion, ParseIssue, ParseResult } from './parserTypes';

const EXPLICIT_QUESTION_REGEX = /^(?:Câu|Question)\s+(\d+)\s*[:.)-]?[ \t]*(.*)$/i;
const NUMBERED_QUESTION_REGEX = /^(\d+)\s*[.)]\s+(.+)$/;
const OPTION_REGEX = /^([A-Z])\s*[.)]\s+(.*)$/;

interface QuestionHeaderMatch {
  questionNumber: number;
  content: string;
  isExplicit: boolean;
}

function matchQuestionHeader(line: string): QuestionHeaderMatch | null {
  const explicit = line.match(EXPLICIT_QUESTION_REGEX);
  if (explicit) {
    return {
      questionNumber: parseInt(explicit[1], 10),
      content: explicit[2].trim(),
      isExplicit: true,
    };
  }

  const numbered = line.match(NUMBERED_QUESTION_REGEX);
  if (numbered) {
    return {
      questionNumber: parseInt(numbered[1], 10),
      content: numbered[2].trim(),
      isExplicit: false,
    };
  }

  return null;
}

export function parseQuestionsFromTxt(rawText: string): ParseResult {
  const issues: ParseIssue[] = [];

  if (!rawText || !rawText.trim()) {
    return {
      questions: [],
      issues: [
        {
          type: 'error',
          message: 'Tệp TXT trống hoặc không có nội dung.',
        },
      ],
      hasFatalErrors: true,
    };
  }

  // Strip UTF-8 BOM if present and normalize line endings
  const cleanText = rawText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  if (cleanText.includes('\uFFFD')) {
    issues.push({
      type: 'warning',
      message: 'Phát hiện ký tự lỗi mã hóa (encoding). Vui lòng đảm bảo tệp được lưu ở định dạng UTF-8.',
    });
  }

  const lines = cleanText.split('\n');
  const questions: ParsedQuestion[] = [];
  let currentQuestion: ParsedQuestion | null = null;
  let currentOption: AnswerOption | null = null;

  const finalizeCurrentQuestion = () => {
    if (!currentQuestion) return;

    currentQuestion.content = currentQuestion.content.trim();
    currentQuestion.options = currentQuestion.options.map((opt) => ({
      ...opt,
      text: opt.text.trim(),
    }));

    if (currentQuestion.options.length === 0) {
      issues.push({
        type: 'error',
        lineNumber: currentQuestion.lineNumber,
        message: `Câu ${currentQuestion.questionNumber} (dòng ${currentQuestion.lineNumber}) không có đáp án nào.`,
      });
    } else if (currentQuestion.options.length < 2) {
      issues.push({
        type: 'warning',
        lineNumber: currentQuestion.lineNumber,
        message: `Câu ${currentQuestion.questionNumber} (dòng ${currentQuestion.lineNumber}) chỉ có ${currentQuestion.options.length} đáp án.`,
      });
    }

    questions.push(currentQuestion);
    currentQuestion = null;
    currentOption = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const lineNumber = i + 1;
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      continue;
    }

    const headerMatch = matchQuestionHeader(trimmed);
    const isNewQuestion =
      headerMatch !== null &&
      (headerMatch.isExplicit ||
        currentQuestion === null ||
        currentQuestion.options.length > 0);

    if (isNewQuestion && headerMatch) {
      finalizeCurrentQuestion();
      currentQuestion = {
        id: `q-${headerMatch.questionNumber}-${lineNumber}`,
        questionNumber: headerMatch.questionNumber,
        content: headerMatch.content,
        options: [],
        lineNumber,
      };
      continue;
    }

    const optionMatch = trimmed.match(OPTION_REGEX);
    if (optionMatch && currentQuestion) {
      currentOption = {
        label: optionMatch[1],
        text: optionMatch[2].trim(),
      };
      currentQuestion.options.push(currentOption);
      continue;
    }

    // Continuation line
    if (currentOption) {
      currentOption.text = currentOption.text
        ? `${currentOption.text}\n${trimmed}`
        : trimmed;
    } else if (currentQuestion) {
      currentQuestion.content = currentQuestion.content
        ? `${currentQuestion.content}\n${trimmed}`
        : trimmed;
    } else {
      issues.push({
        type: 'warning',
        lineNumber,
        message: `Dòng ${lineNumber} không thuộc câu hỏi nào: "${trimmed.slice(0, 60)}${trimmed.length > 60 ? '...' : ''}"`,
      });
    }
  }

  finalizeCurrentQuestion();

  // Check for duplicate question numbers
  const seenNumbers = new Map<number, number>();
  for (const q of questions) {
    const firstLine = seenNumbers.get(q.questionNumber);
    if (firstLine !== undefined) {
      issues.push({
        type: 'warning',
        lineNumber: q.lineNumber,
        message: `Trùng số thứ tự câu ${q.questionNumber} (xuất hiện ở dòng ${firstLine} và dòng ${q.lineNumber}).`,
      });
    } else {
      seenNumbers.set(q.questionNumber, q.lineNumber);
    }
  }

  if (questions.length === 0) {
    issues.push({
      type: 'error',
      message: 'Không tìm thấy câu hỏi hợp lệ nào trong tệp TXT.',
    });
  }

  const hasFatalErrors =
    questions.length === 0 || issues.some((issue) => issue.type === 'error');

  return {
    questions,
    issues,
    hasFatalErrors,
  };
}
