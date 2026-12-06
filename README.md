# DevSync — Real-Time Collaborative Cloud IDE

DevSync is a collaborative web-based code editor and execution workspace built with **Next.js 14**, **TypeScript**, **Monaco Editor**, **Yjs (CRDTs)**, and **WebSockets**.

## Key Features

- **Conflict-Free Real-Time Collaboration:** Powered by Yjs Conflict-Free Replicated Data Types (CRDTs) and WebSockets for multi-cursor editing, live presence awareness, and synchronized language selection across room participants.
- **Monaco IntelliSense & Static Diagnostics:** Configured with syntax and semantic diagnostics for JavaScript and TypeScript, parameter hints, auto-formatting, and custom snippet autocompletion for Python.
- **Zero-Dependency Multi-Language Code Execution:**
  - **Python 3 (WebAssembly / Pyodide):** Runs Python 3 code directly in an isolated browser WebAssembly sandbox with `stdout`/`stderr` capture—no local Python installation or system PATH configuration required.
  - **JavaScript & TypeScript (`/api/execute`):** Transpiled via TypeScript Compiler API and executed in a sandboxed Node.js `vm` context with timeout protection.
  - **JSON, HTML & CSS:** Instant syntax and structural validation.
- **Integrated Execution Console:** Split-pane console displaying `stdout`, `stderr`, exit codes, and execution duration.
- **Room Presence & Discussion Sidebar:** Live collaborator list and Yjs-synchronized room chat.

## Project Structure

```text
collaborative-code-editor/
├── app/
│   ├── api/execute/route.ts      # Sandboxed JS/TS/JSON/HTML/CSS execution endpoint
│   ├── room/[roomId]/page.tsx    # Collaborative IDE workspace
│   ├── globals.css               # Tailwind CSS base styles
│   ├── layout.tsx                # Root layout and metadata
│   └── page.tsx                  # Landing page and room creation/join flow
├── components/
│   ├── Avatars.tsx               # Active collaborator badges
│   ├── ChatSidebar.tsx           # Room chat and presence drawer
│   ├── Editor.tsx                # Monaco Editor with Yjs sync and diagnostics bar
│   ├── TerminalPanel.tsx         # Execution console output panel
│   └── Toolbar.tsx               # Room controls, language switcher, Snippet & Run buttons
├── hooks/
│   └── useRoomSync.ts            # Yjs document, WebSocket provider & metadata hook
├── lib/
│   ├── monacoConfig.ts           # IntelliSense setup, Python snippets & starter templates
│   └── pythonRunner.ts           # Browser-based Pyodide WebAssembly Python 3 runtime
├── server/
│   └── websocket-server.ts       # WebSocket relay server for Yjs sync
├── types/
│   └── index.ts                  # Shared TypeScript interfaces
├── declarations.d.ts             # Module declarations
├── next-env.d.ts                 # Next.js TypeScript definitions
├── next.config.js                # Next.js and Webpack configuration
├── package.json
├── tsconfig.json
└── README.md
```

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the WebSocket relay server:**
   ```bash
   npm run server
   ```

3. **Start the Next.js application:**
   ```bash
   npm run dev
   ```

4. **Open the workspace:**
   Visit [http://localhost:3000](http://localhost:3000), create or join a room, insert starter code with **Snippet**, and execute JavaScript, TypeScript, or Python with **Run Code**.
