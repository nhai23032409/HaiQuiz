import React from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, Play, XCircle } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import type { ParseResult } from '../services/parser/parserTypes';

interface ImportPreviewPageProps {
  fileName: string;
  parseResult: ParseResult;
  isDark: boolean;
  onToggleTheme: () => void;
  onCancel: () => void;
  onStartQuiz: () => void;
}

export const ImportPreviewPage: React.FC<ImportPreviewPageProps> = ({
  fileName,
  parseResult,
  isDark,
  onToggleTheme,
  onCancel,
  onStartQuiz,
}) => {
  const { questions, issues, hasFatalErrors } = parseResult;
  const errors = issues.filter((i) => i.type === 'error');
  const warnings = issues.filter((i) => i.type === 'warning');

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onCancel}
            className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại
          </button>
          <h1 className="truncate text-lg font-semibold text-slate-900 dark:text-slate-100">
            Xem trước: {fileName}
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Đã nhận diện <span className="font-semibold text-slate-900 dark:text-slate-100">{questions.length}</span> câu hỏi
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          <button
            type="button"
            disabled={hasFatalErrors}
            onClick={onStartQuiz}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
          >
            <Play className="h-4 w-4" />
            Bắt đầu làm bài
          </button>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-800">
            <XCircle className="h-4 w-4 text-red-600" />
            Lỗi nghiêm trọng ({errors.length})
          </div>
          <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-red-700">
            {errors.map((err, idx) => (
              <li key={idx}>{err.message}</li>
            ))}
          </ul>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-800">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            Cảnh báo ({warnings.length})
          </div>
          <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-amber-800">
            {warnings.map((warn, idx) => (
              <li key={idx}>{warn.message}</li>
            ))}
          </ul>
        </div>
      )}

      {!hasFatalErrors && issues.length === 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Tệp hợp lệ, không phát hiện lỗi định dạng.
        </div>
      )}

      <div className="space-y-3">
        {questions.map((q) => (
          <div
            key={q.id}
            className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="whitespace-pre-line text-sm font-medium text-slate-900 dark:text-slate-100">
              <span className="mr-1.5 font-semibold text-blue-700 dark:text-blue-400">
                Câu {q.questionNumber}:
              </span>
              {q.content}
            </p>
            <div className="mt-2.5 space-y-1.5 pl-1">
              {q.options.map((opt) => (
                <div
                  key={opt.label}
                  className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                >
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{opt.label}.</span>
                  <span className="whitespace-pre-line">{opt.text}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
