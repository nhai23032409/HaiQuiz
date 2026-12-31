import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Flag,
  Grid,
  Star,
  X,
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import type { QuizSession } from '../types/quiz';

type NavFilter = 'all' | 'unanswered' | 'answered' | 'noted';

interface QuizPageProps {
  session: QuizSession;
  isDark: boolean;
  onToggleTheme: () => void;
  onSelectAnswer: (questionId: string, optionLabel: string) => void;
  onToggleNote: (questionId: string) => void;
  onNavigateQuestion: (index: number) => void;
  onFinishQuiz: () => void;
  onExitToHome: () => void;
}

export const QuizPage: React.FC<QuizPageProps> = ({
  session,
  isDark,
  onToggleTheme,
  onSelectAnswer,
  onToggleNote,
  onNavigateQuestion,
  onFinishQuiz,
  onExitToHome,
}) => {
  const [filter, setFilter] = useState<NavFilter>('all');
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [showFinishDialog, setShowFinishDialog] = useState(false);

  const questions = session.questions;
  const currentIndex = Math.min(
    Math.max(0, session.currentQuestionIndex),
    Math.max(0, questions.length - 1)
  );
  const currentQuestion = questions[currentIndex];

  const stats = useMemo(() => {
    let answered = 0;
    let noted = 0;
    for (const q of questions) {
      if (session.answers[q.id]) answered++;
      if (session.notes[q.id]) noted++;
    }
    return {
      total: questions.length,
      answered,
      unanswered: questions.length - answered,
      noted,
    };
  }, [questions, session.answers, session.notes]);

  const filteredQuestions = useMemo(() => {
    return questions
      .map((q, idx) => ({ question: q, index: idx }))
      .filter(({ question }) => {
        const isAnswered = Boolean(session.answers[question.id]);
        const isNoted = Boolean(session.notes[question.id]);
        if (filter === 'unanswered') return !isAnswered;
        if (filter === 'answered') return isAnswered;
        if (filter === 'noted') return isNoted;
        return true;
      });
  }, [questions, session.answers, session.notes, filter]);

  // Keyboard shortcuts for desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (showFinishDialog || showMobileNav) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (currentIndex > 0) onNavigateQuestion(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentIndex < questions.length - 1) {
          onNavigateQuestion(currentIndex + 1);
        }
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        if (currentQuestion) onToggleNote(currentQuestion.id);
      } else {
        const upper = e.key.toUpperCase();
        if (currentQuestion?.options.some((opt) => opt.label === upper)) {
          e.preventDefault();
          onSelectAnswer(currentQuestion.id, upper);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentIndex,
    currentQuestion,
    questions.length,
    showFinishDialog,
    showMobileNav,
    onNavigateQuestion,
    onSelectAnswer,
    onToggleNote,
  ]);

  if (!currentQuestion) return null;

  const selectedAnswer = session.answers[currentQuestion.id];
  const isNoted = Boolean(session.notes[currentQuestion.id]);
  const progressPercent =
    stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0;

  const jumpToFirstUnanswered = () => {
    const idx = questions.findIndex((q) => !session.answers[q.id]);
    if (idx !== -1) {
      onNavigateQuestion(idx);
    }
    setShowFinishDialog(false);
  };

  const renderNavGrid = (onSelect?: () => void) => (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { key: 'all', label: `Tất cả (${stats.total})` },
            { key: 'unanswered', label: `Chưa làm (${stats.unanswered})` },
            { key: 'answered', label: `Đã làm (${stats.answered})` },
            { key: 'noted', label: `Ghi chú (${stats.noted})` },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
              filter === item.key
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-6 lg:grid-cols-5">
        {filteredQuestions.map(({ question, index }) => {
          const answered = Boolean(session.answers[question.id]);
          const noted = Boolean(session.notes[question.id]);
          const isCurrent = index === currentIndex;

          let colorClass = 'bg-slate-100 text-slate-700 hover:bg-slate-200';
          if (noted) {
            colorClass = 'bg-amber-100 text-amber-900 hover:bg-amber-200';
          } else if (answered) {
            colorClass = 'bg-blue-100 text-blue-800 hover:bg-blue-200';
          }

          return (
            <button
              key={question.id}
              type="button"
              onClick={() => {
                onNavigateQuestion(index);
                onSelect?.();
              }}
              className={`relative flex h-9 items-center justify-center rounded-md text-xs font-semibold transition-colors ${colorClass} ${
                isCurrent ? 'ring-2 ring-slate-900 ring-offset-1' : ''
              }`}
            >
              {question.questionNumber}
              {noted && answered && (
                <span
                  className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-blue-600"
                  title="Đã trả lời"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-1 flex flex-wrap gap-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-200" /> Chưa làm
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm bg-blue-200" /> Đã làm
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-200" /> Ghi chú (*)
        </span>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col pb-20 lg:pb-6">
      {/* Compact Top Navigation */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onExitToHome}
              title="Về trang chủ"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {session.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Câu {currentQuestion.questionNumber} ({currentIndex + 1}/{stats.total}) · Đã làm {stats.answered}/{stats.total}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={() => setShowMobileNav(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 lg:hidden"
            >
              <Grid className="h-3.5 w-3.5" />
              Danh sách
            </button>
            <button
              type="button"
              onClick={() => setShowFinishDialog(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            >
              <Flag className="h-3.5 w-3.5" />
              Hoàn thành
            </button>
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-1 w-full bg-slate-100">
          <div
            className="h-full bg-blue-600 transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-6 px-4 py-5 lg:grid-cols-12">
        {/* Left: Question Card */}
        <section className="lg:col-span-8">
          <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <span className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                Câu {currentQuestion.questionNumber}
              </span>
              <button
                type="button"
                onClick={() => onToggleNote(currentQuestion.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  isNoted
                    ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${
                    isNoted ? 'fill-amber-500 text-amber-500' : 'text-slate-400'
                  }`}
                />
                {isNoted ? 'Đã đánh dấu (*)' : 'Đánh dấu'}
              </button>
            </div>

            <p className="whitespace-pre-line text-base leading-relaxed text-slate-900 dark:text-slate-100">
              {currentQuestion.content}
            </p>

            <div className="mt-5 space-y-2.5">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedAnswer === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => onSelectAnswer(currentQuestion.id, opt.label)}
                    className={`flex w-full items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 text-slate-900 dark:border-blue-500 dark:bg-blue-950/50 dark:text-slate-100'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </span>
                    <span className="whitespace-pre-line pt-0.5 text-sm leading-relaxed">
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Desktop Prev / Next */}
            <div className="mt-6 hidden items-center justify-between border-t border-slate-100 pt-4 lg:flex">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => onNavigateQuestion(currentIndex - 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Câu trước
              </button>
              <span className="text-xs text-slate-400">
                Phím tắt: ← / → chuyển câu · A–E chọn đáp án · N đánh dấu
              </span>
              <button
                type="button"
                disabled={currentIndex === questions.length - 1}
                onClick={() => onNavigateQuestion(currentIndex + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Câu tiếp
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Right: Desktop Navigation Panel */}
        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-16 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
              Danh sách câu hỏi
            </h2>
            {renderNavGrid()}
          </div>
        </aside>
      </main>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900 lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => onNavigateQuestion(currentIndex - 1)}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white py-2.5 text-sm font-medium text-slate-700 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Trước
          </button>
          <button
            type="button"
            onClick={() => onToggleNote(currentQuestion.id)}
            className={`inline-flex items-center justify-center gap-1 rounded-lg border px-4 py-2.5 text-sm font-medium ${
              isNoted
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            <Star
              className={`h-4 w-4 ${
                isNoted ? 'fill-amber-500 text-amber-500' : 'text-slate-400'
              }`}
            />
            *
          </button>
          <button
            type="button"
            disabled={currentIndex === questions.length - 1}
            onClick={() => onNavigateQuestion(currentIndex + 1)}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white py-2.5 text-sm font-medium text-slate-700 disabled:opacity-40"
          >
            Tiếp
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {showMobileNav && (
        <div className="fixed inset-0 z-30 flex flex-col justify-end bg-slate-900/40 lg:hidden">
          <div className="max-h-[80vh] overflow-y-auto rounded-t-xl bg-white p-4">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="text-sm font-semibold text-slate-900">
                Danh sách câu hỏi
              </h2>
              <button
                type="button"
                onClick={() => setShowMobileNav(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavGrid(() => setShowMobileNav(false))}
          </div>
        </div>
      )}

      {/* Finish Confirmation Dialog */}
      {showFinishDialog && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Hoàn thành bài làm?
            </h2>
            <div className="mt-3 space-y-1.5 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
              <p>Tổng số câu hỏi: <span className="font-semibold">{stats.total}</span></p>
              <p>Đã trả lời: <span className="font-semibold text-blue-700">{stats.answered}</span></p>
              <p>Chưa trả lời: <span className="font-semibold text-slate-900">{stats.unanswered}</span></p>
              <p>Đánh dấu ghi chú (*): <span className="font-semibold text-amber-700">{stats.noted}</span></p>
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              {stats.unanswered > 0 && (
                <button
                  type="button"
                  onClick={jumpToFirstUnanswered}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Xem câu chưa làm
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowFinishDialog(false)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Quay lại làm bài
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowFinishDialog(false);
                  onFinishQuiz();
                }}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
              >
                Xem kết quả
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
