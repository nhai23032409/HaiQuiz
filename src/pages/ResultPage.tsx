import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, Home } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { exportAnswersToText } from '../services/export/answerExporter';
import type { QuizSession } from '../types/quiz';

interface ResultPageProps {
  session: QuizSession;
  isDark: boolean;
  onToggleTheme: () => void;
  onBackToQuiz: () => void;
  onBackToHome: () => void;
}

export const ResultPage: React.FC<ResultPageProps> = ({
  session,
  isDark,
  onToggleTheme,
  onBackToQuiz,
  onBackToHome,
}) => {
  const [includeUnanswered, setIncludeUnanswered] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  const exportedText = useMemo(
    () =>
      exportAnswersToText(session.questions, session.answers, session.notes, {
        includeUnanswered,
      }),
    [session.questions, session.answers, session.notes, includeUnanswered]
  );

  const answeredCount = Object.keys(session.answers).length;
  const notedCount = Object.values(session.notes).filter(Boolean).length;

  const handleCopy = async () => {
    setCopyError(null);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(exportedText);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = exportedText;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (ok) {
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        } else {
          setCopyError('Không thể tự động sao chép. Vui lòng chọn và sao chép thủ công.');
        }
      } catch {
        setCopyError('Không thể tự động sao chép. Vui lòng chọn và sao chép thủ công.');
      }
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([exportedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const baseName = session.fileName.replace(/\.txt$/i, '');
    a.download = `${baseName}-ket-qua.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <div className="mb-6 flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Kết quả bài làm
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{session.title}</p>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          <button
            type="button"
            onClick={onBackToQuiz}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Làm tiếp
          </button>
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Home className="h-3.5 w-3.5" />
            Trang chủ
          </button>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Tổng số câu</p>
          <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
            {session.questions.length}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Đã trả lời</p>
          <p className="mt-1 text-lg font-semibold text-blue-700 dark:text-blue-400">
            {answeredCount}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Đánh dấu (*)</p>
          <p className="mt-1 text-lg font-semibold text-amber-700 dark:text-amber-400">
            {notedCount}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Chuỗi đáp án xuất ra (Plain Text)
          </h2>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={includeUnanswered}
              onChange={(e) => setIncludeUnanswered(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Bao gồm câu chưa làm (dạng 3-)
          </label>
        </div>

        <textarea
          readOnly
          value={exportedText || '(Chưa có đáp án nào được chọn)'}
          rows={4}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-sm text-slate-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />

        {copyError && (
          <p className="mt-2 text-xs text-red-600">{copyError}</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={!exportedText}
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Đã sao chép
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Sao chép kết quả
              </>
            )}
          </button>

          <button
            type="button"
            disabled={!exportedText}
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Tải tệp TXT
          </button>
        </div>
      </div>
    </div>
  );
};
