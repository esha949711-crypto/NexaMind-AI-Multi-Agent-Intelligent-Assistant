# NexaMind AI – Multi-Agent Intelligent Assistant

**One Intelligence. Multiple Possibilities.**

NexaMind AI is a responsive AI assistant workspace with specialist roles, automatic/manual routing, a sequential multi-specialist workflow, conversation management, and a Quantum Purple interface.

## Features

- Eight dashboard sections: Overview, Workspace, Agents, Capabilities, Conversations, Architecture, Settings, and About.
- Five specialist roles: Research, Coding, Writing, Mathematics, and General.
- Automatic routing and manual specialist selection.
- Sequential multi-agent workflow with specialist hand-offs and a final synthesis.
- Conversation search, resume, delete, and new-thread controls.
- Local browser persistence for conversations and workspace preferences.
- Balanced, Precise, and Creative response profiles.
- Responsive desktop and mobile navigation.
- Markdown and MathJax rendering for assistant responses.

## Technology

- HTML5, CSS3, and JavaScript
- Tailwind CSS, Lucide icons, and Marked.js
- MathJax for mathematical notation
- Vercel Serverless Functions
- Google Gemini API using the `gemini-3.8-flash` model by default

## Project Structure

```text
NexaMind-AI/
├── index.html
├── api/
│   └── chat.js
└── README.md
```

## Deploy on Vercel

1. Import this repository into Vercel.
2. Set the project root to the repository root.
3. Open **Project Settings → Environment Variables**.
4. Add `GEMINI_API_KEY` with your Google AI Studio API key. Do not put this key in frontend code or commit it to GitHub.
5. Optionally set `GEMINI_MODEL` if you need to use a different model available to your API key. The default is `gemini-3.8-flash`.
6. Enable the variables for Production (and Preview if you use preview deployments), save, and redeploy.
7. Test a fresh chat, a contextual follow-up, a new unrelated question, manual agent selection, and the multi-agent workflow.

The chat interface sends requests to the same-origin `/api/chat` Vercel Function. Opening `index.html` directly or hosting it on a static-only service will not provide the AI endpoint.

## Conversation Storage

Conversation history and workspace settings are saved in the browser's `localStorage`. The current implementation keeps up to 40 conversations and up to 80 recent messages per conversation. This storage is local to the browser and device; it is not cloud synchronization and does not provide user accounts or cross-device history. Clearing browser site data can remove saved conversations.

## How the AI Workflow Operates

For a normal chat, the frontend selects a specialist role and sends the relevant user/assistant text turns plus a system instruction to `/api/chat`. The Vercel Function validates the request and calls Gemini's `generateContent` endpoint. The API key remains server-side.

For multi-agent mode, the application makes sequential specialist requests, passes earlier findings to later specialists, and asks a final synthesis step to combine the results. This is an application-level orchestration workflow; it is not a set of independently deployed agent services.

## Security and Production Notes

- Keep `GEMINI_API_KEY` only in Vercel Environment Variables.
- The current project does not implement user authentication, account-based access control, or cross-device cloud conversation storage.
- Do not use this demonstration app to store sensitive personal or confidential information.
- Review Vercel function logs for server-side API failures. Never share your API key in screenshots, chat messages, or issue reports.

## Design Theme

**Quantum Purple** — midnight black, deep purple, violet, and lavender.

| Design token | Color |
|---|---|
| Main background | `#090611` |
| Sidebar | `#120D21` |
| Primary violet | `#8B5CF6` |
| Accent violet | `#A855F7` |
| Lavender | `#C4B5FD` |
| Main text | `#F8F5FF` |

## Developer

NexaMind AI – Multi-Agent Intelligent Assistant  
Design theme: Quantum Purple

