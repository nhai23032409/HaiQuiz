import { describe, expect, it } from 'vitest';
import { parseQuestionsFromTxt } from './questionParser';

describe('parseQuestionsFromTxt', () => {
  it('parses Format A (Câu 1:) with Vietnamese characters and CRLF', () => {
    const input =
      '\uFEFFCâu 1: Thủ đô của Việt Nam là gì?\r\n' +
      'A. Hà Nội\r\n' +
      'B. TP. Hồ Chí Minh\r\n' +
      'C. Đà Nẵng\r\n' +
      'D. Huế\r\n\r\n' +
      'Câu 2: Sông nào dài nhất?\r\n' +
      'A. Sông Hồng\r\n' +
      'B. Sông Mê Kông\r\n';

    const result = parseQuestionsFromTxt(input);
    expect(result.hasFatalErrors).toBe(false);
    expect(result.issues).toHaveLength(0);
    expect(result.questions).toHaveLength(2);
    expect(result.questions[0].questionNumber).toBe(1);
    expect(result.questions[0].content).toBe('Thủ đô của Việt Nam là gì?');
    expect(result.questions[0].options).toHaveLength(4);
    expect(result.questions[0].options[0]).toEqual({ label: 'A', text: 'Hà Nội' });
    expect(result.questions[1].questionNumber).toBe(2);
    expect(result.questions[1].options).toHaveLength(2);
  });

  it('parses Format B (1.) and Format C (1)) and Format D (Question 1:)', () => {
    const input = `
1. Câu hỏi dạng số chấm?
A. Đúng
B. Sai

2) Câu hỏi dạng số ngoặc?
A. Có
B. Không

Question 3: What is TypeScript?
A. A language
B. A database
C. An OS
D. A browser
E. None of the above
`;
    const result = parseQuestionsFromTxt(input);
    expect(result.hasFatalErrors).toBe(false);
    expect(result.questions).toHaveLength(3);
    expect(result.questions[0].questionNumber).toBe(1);
    expect(result.questions[1].questionNumber).toBe(2);
    expect(result.questions[2].questionNumber).toBe(3);
    expect(result.questions[2].options).toHaveLength(5);
    expect(result.questions[2].options[4]).toEqual({
      label: 'E',
      text: 'None of the above',
    });
  });

  it('supports multi-line questions and multi-line options without confusing numbered lists inside a question', () => {
    const input = `
Câu 1: Cho các bước sau:
1. Khởi tạo biến
2. Gán giá trị
Hỏi bước nào đúng?
A. Bước 1
chi tiết thêm cho A
B. Bước 2
`;
    const result = parseQuestionsFromTxt(input);
    expect(result.hasFatalErrors).toBe(false);
    expect(result.questions).toHaveLength(1);
    expect(result.questions[0].content).toContain('1. Khởi tạo biến');
    expect(result.questions[0].content).toContain('Hỏi bước nào đúng?');
    expect(result.questions[0].options[0].text).toBe('Bước 1\nchi tiết thêm cho A');
  });

  it('detects duplicate question numbers as a warning', () => {
    const input = `
Câu 1: Câu thứ nhất?
A. A1
B. B1

Câu 1: Câu bị trùng số?
A. A2
B. B2
`;
    const result = parseQuestionsFromTxt(input);
    expect(result.questions).toHaveLength(2);
    expect(result.issues.some((i) => i.type === 'warning' && i.message.includes('Trùng số thứ tự câu 1'))).toBe(true);
  });

  it('detects missing answer options as an error', () => {
    const input = `
Câu 1: Câu hỏi không có đáp án?
Câu 2: Câu hỏi hợp lệ?
A. Đúng
B. Sai
`;
    const result = parseQuestionsFromTxt(input);
    expect(result.hasFatalErrors).toBe(true);
    expect(result.issues.some((i) => i.type === 'error' && i.message.includes('không có đáp án'))).toBe(true);
  });

  it('returns fatal error for empty input', () => {
    const result = parseQuestionsFromTxt('   \n  ');
    expect(result.hasFatalErrors).toBe(true);
    expect(result.questions).toHaveLength(0);
    expect(result.issues[0].type).toBe('error');
  });
});
