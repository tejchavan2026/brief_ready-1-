# BriefReady – AI Project Brief Generator

BriefReady is an AI-powered project analysis platform for freelancers, developers, designers, agencies, and small teams. It converts unclear client project requests into structured, accurate, and actionable project briefs powered by the Google Gemini API.

## Key Features

- **Strict 3-Way Requirement Classification**: Separates **Confirmed** requirements (with supporting client phrases), **Unclear** requirements, and **Missing** project information.
- **Zero-Assumption AI Rules**: Never invents requirements or fills missing gaps silently—unresolved items are explicitly marked `"To be confirmed"`.
- **Vague Term Detection**: Flags subjective words (`modern`, `simple`, `professional`, `user-friendly`, `ASAP`, `high-quality`, `fast`) with explanations of what needs clarification.
- **Interactive Deliverables Checklist**: Built strictly from confirmed requirements, with persistent check/uncheck states.
- **Prioritised Client Questions**: Generates concise questions ordered by High/Medium/Low priority without repeating already-answered details.
- **Live Updates & Brief Editing**: Add new client clarifications, re-run AI analysis, and edit Final Project Brief sections inline.
- **Multi-Format Exports**: Copy Project Brief, Copy Client Questions, Download PDF (`jsPDF`), Download TXT, and Print View.
- **LocalStorage Persistence**: Automatically stores saved briefs and project history in the browser.
- **Secure Backend Proxy**: Keeps your `GEMINI_API_KEY` safely on the Node.js/Express server.

## Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Lucide React
- **Backend**: Node.js, Express.js, `@google/genai`
- **Exports**: `jspdf`, Web Clipboard API, Print CSS
- **Storage**: Browser `localStorage`

## Setup & Installation

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and add your Gemini API key:

```bash
cp .env.example .env
```

Edit `.env`:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=5000
```

> **Security Note:** Never put your Gemini API key in frontend code or `VITE_` variables. BriefReady reads `GEMINI_API_KEY` exclusively in the Express backend.

### 4. Run in Development

Start both the Express API server (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`):

```bash
npm run dev
```

### 5. Build for Production

```bash
npm run build
npm start
```

## Project Structure

```text
├── server/
│   ├── index.js          # Express server & /api routes
│   ├── geminiService.js  # Gemini API integration & strict prompts
│   └── validator.js      # Runtime JSON schema validator
├── src/
│   ├── components/       # Reusable UI & report components
│   ├── utils/            # LocalStorage, API client, PDF/TXT export
│   ├── App.jsx           # Application state & routing
│   ├── index.css         # Tailwind styles & print layout
│   └── main.jsx          # React entry point
├── .env.example
├── package.json
├── tailwind.config.js
└── vite.config.js
```
