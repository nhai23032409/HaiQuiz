# QUIZNOTE – COMPLETE APPLICATION DEVELOPMENT SPECIFICATION

You are a senior frontend engineer, software architect, and professional UI/UX designer.

Your task is to design and build a complete, production-ready personal quiz application called **QuizNote**.

Do not create just a mockup or prototype. Build a fully functional application with working features, persistent data, responsive layouts, and offline support.

---

# 1. PRODUCT OVERVIEW

QuizNote is a lightweight personal multiple-choice quiz application.

The main purpose is to allow a single user to import a TXT file containing multiple-choice questions, answer those questions, mark questions with a Note indicator, and export the selected answers as plain text.

Example input:

Câu 1: Nội dung câu hỏi thứ nhất?
A. Đáp án A
B. Đáp án B
C. Đáp án C
D. Đáp án D

Câu 2: Nội dung câu hỏi thứ hai?
A. Đáp án A
B. Đáp án B
C. Đáp án C
D. Đáp án D

Example output:

1A 2B*

The asterisk (*) indicates that the corresponding question has been marked with Note.

## Product philosophy

Keep the application:
- Simple.
- Fast.
- Lightweight.
- Reliable.
- Private.
- Easy to use.
- Focused on its core purpose.

This is a personal utility, NOT a commercial SaaS product.

Do not implement:
- User registration.
- Authentication.
- Subscription systems.
- Payment systems.
- Social features.
- Cloud synchronization.
- Unnecessary dashboards.
- AI features.
- Online databases.
- Unnecessary backend services.

---

# 2. TECHNOLOGY STACK

Use the following technologies:

- React
- TypeScript
- Vite
- Tailwind CSS
- IndexedDB for local persistent storage.
- PWA using a service worker.
- Lucide icons.
- Vitest for unit testing.

Use stable, compatible dependencies and keep the dependency count minimal.

Use a clean and modular architecture.

The application must be deployable as a static website on Cloudflare Pages Free.

Do not introduce a backend unless absolutely necessary.

---

# 3. UI/UX DESIGN – VERY IMPORTANT

I do NOT want an AI-generated-looking interface.

Design QuizNote as a professional, understated utility application.

The visual style should resemble well-designed desktop productivity software, not a generic AI SaaS dashboard.

## Design direction: Minimal Utility

Visual characteristics:

- White or very light gray background.
- Dark charcoal typography.
- Muted blue as the primary accent color.
- Thin, subtle borders.
- Minimal or no shadows.
- Compact and information-dense layouts.
- Moderate corner radius: approximately 6–10px.
- Consistent spacing.
- Clear typography.
- Simple Lucide icons.
- Subtle hover and focus states.

Font:
- Inter or system font.
- Readable Vietnamese text.
- Consistent font sizes and weights.

## Strictly avoid

- Purple-blue gradients.
- Glowing effects.
- Glassmorphism.
- Excessive rounded cards.
- Oversized headings.
- Decorative illustrations.
- Floating decorative elements.
- Excessive animations.
- Excessive empty space.
- AI-style landing pages.
- Generic SaaS dashboard layouts.
- Unnecessary statistics cards.
- Decorative visual elements that do not improve usability.

Do not overdesign.

The interface should look like a real software product intentionally designed by an experienced product designer.

Functionality and usability always take priority over decoration.

## Language

The entire user interface must be in Vietnamese.

Use natural Vietnamese terminology.

Do not expose technical English terminology to ordinary users unless necessary.

---

# 4. RESPONSIVE DESIGN

The application must work properly on:

- Android phones.
- iPhones.
- Android tablets.
- iPads.
- Windows computers.
- macOS computers.

Use a mobile-first responsive approach.

## Desktop layout

- Compact top navigation.
- Main question content on the left.
- Question navigation panel on the right.
- Clear answer selection states.
- Keyboard navigation support.

## Tablet layout

- Balanced question area.
- Compact question navigation.
- Comfortable touch targets.

## Mobile layout

- Single-column layout.
- Full-width question content.
- Large touch-friendly answer options.
- Compact progress indicator.
- Collapsible question navigation.
- Sticky bottom navigation with Previous and Next buttons.
- Easy-to-access Note button.
- No horizontal scrolling.
- Avoid unnecessary visual elements.

Never simply shrink the desktop layout. Design a proper mobile experience.

---

# 5. MAIN SCREEN

Create a simple home screen.

Include:

1. Application name: QuizNote.
2. TXT file upload area.
3. Browse file button.
4. Drag-and-drop support on desktop.
5. Recent imported question sets.
6. Number of questions in each set.
7. Continue button for unfinished quizzes.
8. Delete button for imported question sets.

Do not create a complicated dashboard.

The upload area should be prominent and immediately understandable.

Support:
- TXT files.
- UTF-8 Vietnamese text.
- CRLF and LF line endings.

The application should display a preview after importing a file and before starting the quiz.

---

# 6. TXT QUESTION PARSER

This is one of the most important parts of the application.

Build a robust question parser.

## Supported input format

Format A:

Câu 1: Nội dung câu hỏi?
A. Đáp án A
B. Đáp án B
C. Đáp án C
D. Đáp án D

Câu 2: Nội dung câu hỏi?
A. Đáp án A
B. Đáp án B
C. Đáp án C
D. Đáp án D

Also support:

Format B:

1. Nội dung câu hỏi?
A. Đáp án A
B. Đáp án B
C. Đáp án C
D. Đáp án D

Format C:

1) Nội dung câu hỏi?
A. Đáp án A
B. Đáp án B
C. Đáp án C
D. Đáp án D

Format D:

Question 1: Question content?
A. Option A
B. Option B
C. Option C
D. Option D

## Parser requirements

- Detect question numbers.
- Detect answer options A, B, C, D, E and additional options if present.
- Support multi-line question content.
- Support multi-line answer content where reasonable.
- Support blank lines between questions.
- Preserve Vietnamese characters.
- Preserve original question text.
- Preserve original answer text.
- Preserve original question numbering.
- Handle different line endings.
- Avoid confusing numbered content inside a question with a new question.
- Detect duplicate question numbers.
- Detect missing answer options.
- Detect malformed questions.

Never silently discard unrecognized content.

If parsing fails:
- Show a clear Vietnamese error message.
- Identify the relevant line number where possible.
- Allow the user to review the parsed content.

Create a preview screen that displays:
- Parsed question count.
- Question content.
- Answer options.
- Parsing warnings.

Do not start the quiz automatically if the parser detects serious errors.

---

# 7. QUIZ SCREEN

Create a clean and compact quiz interface.

Each question must display:

- Original question number.
- Question content.
- Answer options.
- Note button.
- Previous button.
- Next button.

The user can select one answer per question.

Supported options:
- A
- B
- C
- D
- E
- Additional options when present in the TXT file.

## Answer selection

When an option is selected:
- Highlight the selected option.
- Save the selection immediately.
- Allow the user to change their answer.
- Maintain the selected answer when navigating between questions.

Do not require a separate save button.

---

# 8. NOTE FEATURE

Implement a Note marker for every question.

This feature is very important.

## Behavior

Each question has a Note toggle button.

When the user enables Note:
- Display a recognizable star or bookmark icon.
- Highlight the question in the navigation panel.
- Save the Note state immediately.

When the user disables Note:
- Remove the marker.
- Restore the normal visual state.

Note is a simple marker only.

Do NOT implement text notes, comments, or complicated annotation systems.

## Question navigation states

Use these states:

- Gray: Unanswered.
- Blue: Answered.
- Yellow: Marked with Note.
- Distinct border: Currently selected question.

When a question is both answered and marked with Note, prioritize the Note visual indicator while retaining a subtle indication that it has been answered.

## Navigation filters

Provide simple filters:

- All questions.
- Unanswered.
- Answered.
- Noted.

Allow clicking a question number to navigate directly to it.

---

# 9. QUIZ PROGRESS AND COMPLETION

Display:

- Current question number.
- Total number of questions.
- Answered question count.
- Unanswered question count.
- Noted question count.
- Progress bar.

When the user clicks Finish:
- Display a confirmation dialog.
- Show a brief summary.
- Allow the user to review unanswered questions.
- Allow the user to return to the quiz.
- Allow the user to finish and view the result.

Do not automatically grade answers unless a valid answer key is explicitly provided in the input file.

The default purpose is to collect answers, not to grade them.

---

# 10. RESULT EXPORT

This is another core feature.

The primary result must be plain text.

## Export format

Example:

1A 2B* 3C 4D*

Rules:

- Question number followed immediately by the selected answer.
- No separator between question number and answer.
- Separate answers using exactly one space.
- Add an asterisk (*) immediately after the answer if Note is enabled.
- Preserve original question numbering.
- Do not add Markdown.
- Do not add unnecessary text.
- Do not include unanswered questions by default.

Example:

Question 1: A, Note disabled.
Question 2: B, Note enabled.
Question 3: C, Note disabled.
Question 4: D, Note enabled.

Expected output:

1A 2B* 3C 4D*

## Optional export setting

Allow including unanswered questions as:

3-

This setting must be disabled by default.

## Export actions

Provide:

1. Copy result.
2. Download TXT.
3. View result before copying.

The copy button must use the Clipboard API where available.

Provide a fallback method if clipboard permissions are unavailable.

Show a small Vietnamese confirmation message after copying successfully.

Make sure copying works on both desktop and mobile browsers.

---

# 11. LOCAL DATA STORAGE

Use IndexedDB.

Do not use cloud databases.

Persist:

- Imported question sets.
- Parsed question data.
- Selected answers.
- Note markers.
- Current question position.
- Quiz progress.
- Quiz completion status.
- Basic user preferences.

## Requirements

- Automatically save after every answer change.
- Automatically save after every Note change.
- Automatically save current question position.
- Restore unfinished quizzes after reloading.
- Allow resuming previous quizzes.
- Allow deleting individual question sets.
- Allow clearing all local data with confirmation.

Do not lose user progress when the page is accidentally refreshed.

Use appropriate error handling for unavailable or full browser storage.

All imported question content and answers must remain on the user's device.

Never transmit these files or answers to an external server.

---

# 12. PWA AND OFFLINE SUPPORT

Build a proper Progressive Web App.

Requirements:

- Web app manifest.
- Application name: QuizNote.
- Appropriate application icons.
- Theme color.
- Service worker.
- Cache static assets.
- Installable on Android.
- Installable on supported desktop browsers.
- Add-to-home-screen support on iOS Safari where available.
- Offline application shell.
- Offline question parsing.
- Offline answering.
- Offline data persistence.
- Offline result export.

The application must work after its first successful online load and cache installation.

Show a simple offline/online status indicator when useful.

Do not promise offline availability before required assets have been cached.

Do not require internet access for normal quiz operations after installation.

---

# 13. KEYBOARD SHORTCUTS

Desktop users should be able to use:

- Arrow Left: Previous question.
- Arrow Right: Next question.
- A/B/C/D/E: Select the corresponding answer when appropriate.
- N: Toggle Note.

Do not trigger keyboard shortcuts while the user is typing in an input field or editing text.

---

# 14. ERROR HANDLING

Handle these situations:

- Empty TXT files.
- Unsupported file formats.
- Invalid question structure.
- Duplicate question numbers.
- Missing answer options.
- Questions without options.
- Invalid text encoding where detectable.
- Large TXT files.
- Corrupted IndexedDB data.
- Browser storage limitations.
- Clipboard permission failures.
- Service worker installation failures.

Provide clear Vietnamese error messages.

Never silently discard user data.

---

# 15. APPLICATION ARCHITECTURE

Use a maintainable structure.

Suggested architecture:

src/
  components/
    FileUploader/
    QuestionCard/
    AnswerOption/
    QuestionNavigation/
    NoteButton/
    ProgressIndicator/
    ConfirmDialog/
    ResultPanel/

  pages/
    HomePage/
    ImportPreviewPage/
    QuizPage/
    ResultPage/

  services/
    parser/
      questionParser.ts
      parserTypes.ts

    storage/
      indexedDB.ts
      quizRepository.ts

    export/
      answerExporter.ts

  hooks/
  types/
  utils/
  styles/

  App.tsx
  main.tsx

public/
  icons/
  manifest.json

Separate business logic from UI components.

Keep the parser, storage, and export modules independent and testable.

Do not create unnecessary abstractions.

---

# 16. TESTING

Use Vitest.

Create unit tests for:

- TXT parsing.
- Vietnamese characters.
- Multi-line questions.
- Multi-line answer options.
- Different question numbering formats.
- Different numbers of answer options.
- Duplicate question numbers.
- Invalid question structures.
- Answer selection.
- Answer changes.
- Note toggling.
- Export formatting.
- Unanswered question handling.
- IndexedDB persistence.
- Quiz restoration.

## Mandatory export test

Input:

Question 1 = A, Note disabled.
Question 2 = B, Note enabled.
Question 3 = C, Note disabled.
Question 4 = D, Note enabled.

Expected exact output:

1A 2B* 3C 4D*

Compare the output exactly, including spaces and asterisks.

Run a production build and resolve TypeScript errors and test failures.

Also test the actual application in a mobile viewport and desktop viewport.

---

# 17. CLOUDFLARE PAGES DEPLOYMENT

Prepare the application for Cloudflare Pages Free.

Requirements:

- Vite static production build.
- Build command: npm run build.
- Output directory: dist.
- Proper SPA fallback configuration if needed.
- HTTPS compatibility.
- PWA compatibility.
- No paid services.
- No external database.
- No required backend.
- No environment secrets.

The application should be deployable through Cloudflare Pages Direct Upload or Git integration.

Do not deploy automatically.

Do not ask for Cloudflare credentials.

Provide clear manual deployment instructions after development is complete.

---

# 18. DEVELOPMENT WORKFLOW

Follow this development sequence.

## Phase 1 – Project analysis

- Inspect the current project.
- Propose architecture.
- Identify implementation risks.
- Confirm the parser strategy.

## Phase 2 – UI implementation

- Build the home screen.
- Build TXT import.
- Build preview.
- Build quiz screen.
- Build navigation.
- Implement responsive design.

## Phase 3 – Core functionality

- Implement the parser.
- Implement answer selection.
- Implement Note.
- Implement progress tracking.
- Implement result generation.

## Phase 4 – Local persistence

- Implement IndexedDB.
- Implement automatic saving.
- Implement quiz restoration.
- Implement local deletion.

## Phase 5 – Export

- Implement plain text generation.
- Implement clipboard functionality.
- Implement TXT download.

## Phase 6 – PWA

- Implement manifest.
- Implement service worker.
- Implement offline support.
- Verify installation behavior.

## Phase 7 – Quality assurance

- Run unit tests.
- Test parser edge cases.
- Test mobile and desktop layouts.
- Test offline behavior.
- Test application persistence.
- Fix all identified issues.

## Phase 8 – Production readiness

- Run npm run build.
- Resolve all errors.
- Verify Cloudflare Pages compatibility.
- Write a concise README with installation and deployment instructions.

Do not skip phases.

Do not stop after producing a visual mockup.

Do not leave fake buttons or incomplete features.

Do not claim features work unless they have been implemented and tested.

---

# 19. FINAL PRODUCT ACCEPTANCE CRITERIA

The application is considered complete only when:

1. The user can import a TXT file.
2. Vietnamese question content is parsed correctly.
3. The user can preview questions before starting.
4. The user can select and change answers.
5. The user can toggle Note on individual questions.
6. The navigation grid reflects answer and Note states.
7. Progress is saved automatically.
8. The user can reload and resume the quiz.
9. The application can export exact plain text.
10. Note questions receive an asterisk.
11. The user can copy results.
12. The user can download a TXT result file.
13. The application works on mobile and desktop.
14. The application can be installed as a PWA.
15. Offline operation works after successful initial caching.
16. No account or login is required.
17. No quiz data is sent to external servers.
18. Production build succeeds.

## FINAL INSTRUCTION

Build QuizNote as a small, polished, dependable personal utility.

Keep the interface simple and professional.

Avoid AI-generated SaaS aesthetics.

Do not add features that are not requested.

Focus on excellent TXT parsing, reliable local persistence, easy Note marking, accurate answer export, and a great mobile experience.

Start by inspecting the project and presenting a short implementation plan. Then proceed with development phase by phase.