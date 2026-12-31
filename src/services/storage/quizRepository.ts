import type { QuizSession } from '../../types/quiz';
import { openDatabase, SESSIONS_STORE } from './indexedDB';

export async function saveQuizSession(session: QuizSession): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SESSIONS_STORE, 'readwrite');
    const store = tx.objectStore(SESSIONS_STORE);
    const request = store.put({ ...session, updatedAt: Date.now() });

    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(new Error('Không thể lưu dữ liệu bài làm. Bộ nhớ trình duyệt có thể đã đầy.'));
  });
}

export async function getQuizSession(id: string): Promise<QuizSession | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SESSIONS_STORE, 'readonly');
    const store = tx.objectStore(SESSIONS_STORE);
    const request = store.get(id);

    request.onsuccess = () => resolve((request.result as QuizSession) ?? null);
    request.onerror = () => reject(new Error('Không thể đọc dữ liệu bài làm.'));
  });
}

export async function listQuizSessions(): Promise<QuizSession[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SESSIONS_STORE, 'readonly');
    const store = tx.objectStore(SESSIONS_STORE);
    const request = store.getAll();

    request.onsuccess = () => {
      const items = (request.result as QuizSession[]) ?? [];
      items.sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(items);
    };
    request.onerror = () => reject(new Error('Không thể tải danh sách bộ đề đã lưu.'));
  });
}

export async function deleteQuizSession(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SESSIONS_STORE, 'readwrite');
    const store = tx.objectStore(SESSIONS_STORE);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(new Error('Không thể xóa bộ đề.'));
  });
}

export async function clearAllQuizSessions(): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SESSIONS_STORE, 'readwrite');
    const store = tx.objectStore(SESSIONS_STORE);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(new Error('Không thể xóa toàn bộ dữ liệu cục bộ.'));
  });
}
