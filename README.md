# 🧠 Code Visualizer

A full-featured, interactive **Code Visualizer** web application supporting **60+ programming languages** with in-browser JavaScript execution, remote Judge0 compilation, dynamic D3.js timeline animations, Monaco Editor with yellow line execution tracking, and Google Gemini 2.0 Flash AI tutoring.

---

## 🌟 Key Features

- **🎨 Multi-Structure D3.js Visualization Engine**:
  - **1D Arrays**: Animated bar charts with animated transitions, pointer indicators (`i`, `j`, `mid`, `left`, `right`, `pivot`), and yellow highlighted active indices.
  - **2D Matrices / Grids**: Dynamic Programming tables and 2D arrays with coordinate highlighting (`r`, `c`).
  - **Custom Objects & State**: Formatted JSON scope viewer.
- **⚡ In-Browser Execution & 60+ Languages via Judge0**:
  - Zero-latency client-side JavaScript AST stepping sandbox.
  - Remote compiler support for Python (with `sys.settrace` step telemetry), C++, Java, Rust, Go, TypeScript, C#, Ruby, and 50+ more languages via Judge0 CE.
  - Intelligent language auto-detection by pattern scoring.
- **💻 Monaco Code Editor**:
  - Dynamic language syntax highlighting.
  - Yellow execution line highlight (`exec-line`) synced to the current timeline snapshot.
  - Clickable gutter breakpoints and read-only protection during execution.
- **⏱️ Playback Control Bar**:
  - Step Forward (⏭), Step Backward (⏮), Play/Pause (▶ / ⏸), Restart (↺).
  - Adjustable speed slider (`1x` – `8x`), step counter (`3/47`), and Dark/Light theme toggle (☀️ / 🌙).
- **🤖 Google Gemini 2.0 Flash AI Tutor**:
  - Instant step-by-step narration explaining loop invariants, pointer movements, and complexity.
  - Interactive Q&A chat for real-time algorithm queries.
- **📊 Trace & Call Stack Inspectors**:
  - Variables panel with monospace blue text and mutation tracking.
  - Clean console output panel (stripping internal `TRACE:` markers, displaying stderr in red).
  - Call stack inspector showing active functions and recursion depth.

---

## 🛠️ Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables (Optional)
Create a `.env` file from `.env.example`:
```bash
cp .env.example .env
```

Add your API keys:
```env
GEMINI_API_KEY=your_gemini_api_key_here
JUDGE0_API_KEY=your_rapidapi_judge0_key_here
JUDGE0_URL=https://judge0-ce.p.rapidapi.com
```

### 3. Start Local Development Server
To run the full-stack app with Vercel serverless functions locally:
```bash
npx vercel dev
```
Or run the Vite frontend development server:
```bash
npm run dev
```

---

## 🔑 How to Obtain Free API Keys

### 1. Google Gemini 2.0 Flash API Key (Free)
1. Go to [Google AI Studio](https://aistudio.google.com/apikey).
2. Sign in with your Google account.
3. Click **Create API Key**.
4. Copy the generated key into your `.env` as `GEMINI_API_KEY`.

### 2. RapidAPI Judge0 CE API Key (Free)
1. Visit [RapidAPI Judge0 CE](https://rapidapi.com/hermanad/api/judge0-ce).
2. Create or log in to your RapidAPI account.
3. Click **Subscribe to Test** and select the **Basic (Free)** plan.
4. Copy your `X-RapidAPI-Key` from the dashboard and set it as `JUDGE0_API_KEY` in `.env`.

> **Note**: JavaScript code runs 100% locally in the browser with zero network latency and does not require any API keys.

---

## 🚀 Vercel Deployment

Deploy the project directly to Vercel:

### 1. Link or Initialize Project
```bash
npx vercel
```

### 2. Add Environment Variables
Run the following commands in your terminal to set all 3 environment variables in Vercel:
```bash
vercel env add GEMINI_API_KEY
vercel env add JUDGE0_API_KEY
vercel env add JUDGE0_URL
```

When prompted, enter:
- `GEMINI_API_KEY`: Your Google AI Studio API key
- `JUDGE0_API_KEY`: Your RapidAPI Judge0 key
- `JUDGE0_URL`: `https://judge0-ce.p.rapidapi.com`

### 3. Deploy to Production
```bash
vercel --prod
```

---

## ❓ Troubleshooting Table

| Issue | Cause | Solution |
| :--- | :--- | :--- |
| **Judge0 API 429 Rate Limit** | RapidAPI free tier quota exceeded | Switch to JavaScript for zero-latency local execution or input a custom RapidAPI key in Settings. |
| **"Gemini API key missing"** | `GEMINI_API_KEY` is not set in `.env` or Vercel | The AI Tutor falls back to the smart offline local tutor. To enable live Gemini 2.0 Flash, get a free key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey). |
| **Monaco Editor not loading** | Network blocking CDN assets | Check internet connection or refresh. Monaco loads via `@monaco-editor/react`. |
| **Non-JS execution output missing** | Remote compiler returned no stdout | Ensure the code contains print/stdout statements and valid syntax. |
| **Syntax Error on Execute** | Typo in user source code | Inspect the Console Output panel for standard error details and correct syntax. |
| **CORS issue on local development** | Running frontend without backend proxy | Use `npx vercel dev` to run both the frontend and `/api/` serverless functions. |

---

## 📄 License
MIT License. Built with React, Vite, Tailwind CSS, Monaco Editor, D3.js, and Google Gemini AI.
