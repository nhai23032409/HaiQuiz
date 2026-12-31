import { useEffect, useState } from 'react';
import { HomePage } from './pages/HomePage';
import { ImportPreviewPage } from './pages/ImportPreviewPage';
import { QuizPage } from './pages/QuizPage';
import { ResultPage } from './pages/ResultPage';
import type { ParseResult } from './services/parser/parserTypes';
import { parseQuestionsFromTxt } from './services/parser/questionParser';
import {
  clearAllQuizSessions,
  deleteQuizSession,
  listQuizSessions,
  saveQuizSession,
} from './services/storage/quizRepository';
import type { QuizSession } from './types/quiz';

type AppView = 'home' | 'preview' | 'quiz' | 'result';

export function App() {
  const [view, setView] = useState<AppView>('home');
  const [sessions, setSessions] = useState<QuizSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Preview state
  const [pendingFileName, setPendingFileName] = useState('');
  const [pendingParseResult, setPendingParseResult] = useState<ParseResult | null>(null);

  // Active quiz session
  const [activeSession, setActiveSession] = useState<QuizSession | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('quiznote_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('quiznote_theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  useEffect(() => {
    let mounted = true;
    listQuizSessions()
      .then((data) => {
        if (mounted) {
          setSessions(data);
        }
      })
      .catch((err: unknown) => {
        if (mounted) {
          setErrorMessage(
            err instanceof Error ? err.message : 'Không thể tải dữ liệu cục bộ.'
          );
        }
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const refreshSessions = async () => {
    try {
      const data = await listQuizSessions();
      setSessions(data);
    } catch {
      // Ignore refresh error if already handled
    }
  };

  const handleTextSubmitted = (rawText: string, title: string) => {
    setErrorMessage(null);
    const result = parseQuestionsFromTxt(rawText);
    setPendingFileName(title);
    setPendingParseResult(result);
    setView('preview');
  };

  const handleStartQuizFromPreview = async () => {
    if (!pendingParseResult || pendingParseResult.hasFatalErrors) return;

    const now = Date.now();
    const title = pendingFileName.replace(/\.txt$/i, '');
    const newSession: QuizSession = {
      id: `quiz-${now}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      fileName: pendingFileName,
      questions: pendingParseResult.questions,
      answers: {},
      notes: {},
      currentQuestionIndex: 0,
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await saveQuizSession(newSession);
      setActiveSession(newSession);
      await refreshSessions();
      setView('quiz');
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Không thể lưu bộ đề mới.'
      );
      setView('home');
    }
  };

  const updateActiveSession = async (updater: (prev: QuizSession) => QuizSession) => {
    if (!activeSession) return;
    const updated = updater(activeSession);
    setActiveSession(updated);
    try {
      await saveQuizSession(updated);
      setSessions((prev) =>
        prev
          .map((s) => (s.id === updated.id ? updated : s))
          .sort((a, b) => b.updatedAt - a.updatedAt)
      );
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Lỗi khi tự động lưu tiến độ.'
      );
    }
  };

  const handleSelectAnswer = (questionId: string, optionLabel: string) => {
    void updateActiveSession((prev) => ({
      ...prev,
      answers: { ...prev.answers, [questionId]: optionLabel },
      updatedAt: Date.now(),
    }));
  };

  const handleToggleNote = (questionId: string) => {
    void updateActiveSession((prev) => ({
      ...prev,
      notes: { ...prev.notes, [questionId]: !prev.notes[questionId] },
      updatedAt: Date.now(),
    }));
  };

  const handleNavigateQuestion = (index: number) => {
    void updateActiveSession((prev) => ({
      ...prev,
      currentQuestionIndex: index,
      updatedAt: Date.now(),
    }));
  };

  const handleFinishQuiz = () => {
    void updateActiveSession((prev) => ({
      ...prev,
      isCompleted: true,
      updatedAt: Date.now(),
    }));
    setView('result');
  };

  const handleResumeSession = (session: QuizSession) => {
    setErrorMessage(null);
    setActiveSession(session);
    setView(session.isCompleted ? 'result' : 'quiz');
  };

  const handleDeleteSession = async (id: string) => {
    if (!window.confirm('Bạn có chắc muốn xóa bộ đề này khỏi thiết bị?')) return;
    try {
      await deleteQuizSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Không thể xóa bộ đề.'
      );
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Xóa toàn bộ bộ đề và kết quả đã lưu trên thiết bị này?')) {
      return;
    }
    try {
      await clearAllQuizSessions();
      setSessions([]);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Không thể xóa toàn bộ dữ liệu.'
      );
    }
  };

  if (view === 'preview' && pendingParseResult) {
    return (
      <ImportPreviewPage
        fileName={pendingFileName}
        parseResult={pendingParseResult}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onCancel={() => setView('home')}
        onStartQuiz={() => void handleStartQuizFromPreview()}
      />
    );
  }

  if (view === 'quiz' && activeSession) {
    return (
      <QuizPage
        session={activeSession}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onSelectAnswer={handleSelectAnswer}
        onToggleNote={handleToggleNote}
        onNavigateQuestion={handleNavigateQuestion}
        onFinishQuiz={handleFinishQuiz}
        onExitToHome={() => {
          void refreshSessions();
          setView('home');
        }}
      />
    );
  }

  if (view === 'result' && activeSession) {
    return (
      <ResultPage
        session={activeSession}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onBackToQuiz={() => setView('quiz')}
        onBackToHome={() => {
          void refreshSessions();
          setView('home');
        }}
      />
    );
  }

  return (
    <HomePage
      sessions={sessions}
      isLoading={isLoading}
      isDark={isDark}
      onToggleTheme={toggleTheme}
      onTextSubmitted={handleTextSubmitted}
      onResumeSession={handleResumeSession}
      onDeleteSession={(id) => void handleDeleteSession(id)}
      onClearAll={() => void handleClearAll()}
      errorMessage={errorMessage}
    />
  );
}

export default App;
