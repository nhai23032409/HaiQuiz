import React, { useRef, useState } from 'react';
import { FileText, Upload, Play, Trash2, AlertCircle } from 'lucide-react';
import type { QuizSession } from '../types/quiz';

interface HomePageProps {
  sessions: QuizSession[];
  isLoading: boolean;
  onFileSelected: (file: File) => void;
  onResumeSession: (session: QuizSession) => void;
  onDeleteSession: (id: string) => void;
  onClearAll: () => void;
  errorMessage: string | null;
}

export const HomePage: React.FC<HomePageProps> = ({
  sessions,
  isLoading,
  onFileSelected,
  onResumeSession,
  onDeleteSession,
  onClearAll,
  errorMessage,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    onFileSelected(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <header className="mb-6 border-b border-slate-200 pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          QuizNote
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Nhập tệp TXT câu hỏi trắc nghiệm, làm bài, đánh dấu ghi chú (*) và xuất đáp án.
        </p>
      </header>

      {errorMessage && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      <section
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-lg border-2 border-dashed p-6 text-center transition-colors sm:p-8 ${
          isDragging
            ? 'border-blue-500 bg-blue-50/50'
            : 'border-slate-300 bg-white hover:border-slate-400'
        }`}
      >
        <Upload className="mx-auto h-8 w-8 text-slate-400" />
        <p className="mt-3 text-sm font-medium text-slate-900">
          Kéo và thả tệp TXT vào đây
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Hỗ trợ tệp .txt mã hóa UTF-8 (tiếng Việt)
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,text/plain"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
        >
          <FileText className="h-4 w-4" />
          Chọn tệp TXT
        </button>
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">
            Bộ đề đã nhập gần đây
          </h2>
          {sessions.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-medium text-slate-500 hover:text-red-600"
            >
              Xóa tất cả
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            Đang tải dữ liệu...
          </div>
        ) : sessions.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            Chưa có bộ đề nào được lưu trên thiết bị này.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {sessions.map((session) => {
              const answeredCount = Object.keys(session.answers).length;
              const total = session.questions.length;
              return (
                <li
                  key={session.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {session.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {total} câu hỏi · Đã làm {answeredCount}/{total}
                      {session.isCompleted ? ' · Đã hoàn thành' : ' · Đang làm dở'}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onResumeSession(session)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                    >
                      <Play className="h-3.5 w-3.5 text-blue-600" />
                      {session.isCompleted ? 'Xem lại' : 'Tiếp tục'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSession(session.id)}
                      aria-label={`Xóa ${session.title}`}
                      className="inline-flex items-center rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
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
