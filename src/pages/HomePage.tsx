import React, { useState } from 'react';
import { AlertCircle, ArrowRight, Play, Trash2 } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import type { QuizSession } from '../types/quiz';

interface HomePageProps {
  sessions: QuizSession[];
  isLoading: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onTextSubmitted: (rawText: string, title: string) => void;
  onResumeSession: (session: QuizSession) => void;
  onDeleteSession: (id: string) => void;
  onClearAll: () => void;
  errorMessage: string | null;
}

export const HomePage: React.FC<HomePageProps> = ({
  sessions,
  isLoading,
  isDark,
  onToggleTheme,
  onTextSubmitted,
  onResumeSession,
  onDeleteSession,
  onClearAll,
  errorMessage,
}) => {
  const [title, setTitle] = useState('');
  const [rawText, setRawText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim()) return;
    const now = new Date();
    const defaultTitle = `Bộ đề ${now.toLocaleDateString('vi-VN')} ${now.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    onTextSubmitted(rawText, title.trim() || defaultTitle);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <header className="mb-6 flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            QuizNote
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Dán nội dung câu hỏi trắc nghiệm, làm bài, đánh dấu ghi chú (*) và xuất đáp án.
          </p>
        </div>
        <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
      </header>

      {errorMessage && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5"
      >
        <div className="mb-3">
          <label
            htmlFor="quiz-title"
            className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Tên bộ đề (không bắt buộc)
          </label>
          <input
            id="quiz-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Ôn tập Chương 1"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div>
          <label
            htmlFor="quiz-content"
            className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Nội dung câu hỏi
          </label>
          <textarea
            id="quiz-content"
            rows={8}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={`Dán câu hỏi vào đây, ví dụ:\n\nCâu 1: Nội dung câu hỏi?\nA. Đáp án A\nB. Đáp án B\nC. Đáp án C\nD. Đáp án D`}
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 p-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setRawText('');
              setTitle('');
            }}
            disabled={!rawText && !title}
            className="rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            Xóa nội dung
          </button>

          <button
            type="submit"
            disabled={!rawText.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Xem trước & Làm bài
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Bộ đề đã lưu gần đây
          </h2>
          {sessions.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400"
            >
              Xóa tất cả
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Đang tải dữ liệu...
          </div>
        ) : sessions.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Chưa có bộ đề nào được lưu trên thiết bị này.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {sessions.map((session) => {
              const answeredCount = Object.keys(session.answers).length;
              const total = session.questions.length;
              return (
                <li
                  key={session.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {session.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {total} câu hỏi · Đã làm {answeredCount}/{total}
                      {session.isCompleted ? ' · Đã hoàn thành' : ' · Đang làm dở'}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onResumeSession(session)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <Play className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                      {session.isCompleted ? 'Xem lại' : 'Tiếp tục'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSession(session.id)}
                      aria-label={`Xóa ${session.title}`}
                      className="inline-flex items-center rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-red-900 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
