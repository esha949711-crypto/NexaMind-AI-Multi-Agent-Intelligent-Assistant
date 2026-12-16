🌌 NexaMind AI – Multi-Agent Intelligent Assistant

**One Intelligence. Multiple Possibilities.**

NexaMind AI is a modern multi-agent intelligent assistant interface designed to demonstrate how specialized AI agents can work through a unified workspace. It provides a professional dashboard where users can explore different agent roles, interact with a conversational workspace, manage conversations, and understand a multi-agent system architecture.

The project features a premium **Quantum Purple** design system with a responsive interface and organized navigation.

## ✨ Key Features

- **Multi-Agent Workspace:** A unified interface for accessing specialized assistant agents.
- **Five Specialist Agents:** Dedicated sections for research, coding, writing, mathematics, and general assistance.
- **Agent Routing Lab:** Demonstrates automatic agent routing and manual agent selection.
- **Interactive Dashboard:** Organized overview and workspace sections.
- **Conversation Management:** Search, resume, and organize conversation threads.
- **Capabilities Showcase:** Displays 10 core platform capabilities.
- **System Architecture:** Visual representation of a seven-node architecture.
- **Settings & Security:** Workspace preferences and responsible AI governance concepts.
- **Responsive Design:** Designed for desktop, tablet, and mobile screens.

## 🤖 Specialist AI Agents

| Agent | Primary Responsibility |
|---|---|
| Research Agent | Research outlines, literature synthesis, and comparative analysis |
| Coding Agent | Programming assistance, code writing, and debugging |
| Writing Agent | Writing support and content development |
| Mathematics Agent | Mathematical problem-solving and calculations |
| General Assistant | General-purpose assistance and everyday tasks |

## 🧠 Platform Modules

1. Overview Dashboard
2. AI Conversational Workspace
3. Specialist Agents Directory
4. Advanced AI Capabilities
5. Conversation Management
6. System Architecture
7. Settings & Security
8. About NexaMind AI

## 🎨 Design System – Quantum Purple

NexaMind AI uses a sophisticated dark interface with a purple and lavender visual identity.

| Design Element | Color |
|---|---|
| Midnight Background | `#090611` |
| Sidebar Background | `#120D21` |
| Primary Violet | `#8B5CF6` |
| Accent Violet | `#A855F7` |
| Lavender | `#C4B5FD` |
| Highlight | `#DDD6FE` |
| Primary Text | `#F8F5FF` |

The design focuses on readability, visual consistency, modern dashboard components, and a professional SaaS-style experience.

## 🛠️ Technologies Used

- HTML5 – Application structure
- CSS3 – Custom styling and animations
- JavaScript – Interactive functionality
- Tailwind CSS – Utility-based styling
- Lucide Icons – Interface icons
- Marked.js – Markdown rendering
- Google Fonts – Inter and JetBrains Mono typography
- Vercel Serverless Functions – Secure server-side Gemini API proxy
- Gemini 3.5 Flash – Language model inference through the Gemini Interactions API

## 📁 Project Structure

```text
NexaMind-AI/
│
├── index.html
├── api/
│   └── chat.js
└── README.md
```

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the Project Folder

```bash
cd NexaMind-AI
```

### 3. Run and Deploy

For the complete AI chat functionality, deploy the repository to Vercel. Vercel serves `index.html` and the serverless endpoint in `api/chat.js`. Keep both files in the same deployment and deploy the repository root.

1. Import this GitHub repository into Vercel.
2. In **Project Settings → Environment Variables**, add `GEMINI_API_KEY` with your Gemini API key.
3. Enable the variable for the deployment environment you use.
4. Redeploy the project after saving the variable.
5. Open the deployed site and test a new question, a follow-up, and a different-topic question.

Opening `index.html` directly or through a static-only host will display the interface, but the `/api/chat` endpoint requires Vercel Functions.

## ⚙️ Application Architecture

The interface demonstrates a multi-agent workflow through the following conceptual stages:

1. User submits a task.
2. The routing interface selects or allows the user to choose a specialist agent.
3. The selected agent represents the relevant task domain.
4. The workspace provides the conversational interface.
5. Conversation management organizes session threads.

**AI implementation:** The chat interface calls the server-side Vercel Function at `/api/chat`. The function sends requests to Gemini 3.5 Flash through the Gemini Interactions API and keeps the API key on the server. Requests use stateless (`store: false`) structured Interactions API steps; the server preserves each user and assistant turn so follow-up questions retain their conversational context. Single-agent and multi-agent chat use explicit accuracy and latest-question instructions. Conversation history is supplied for genuine follow-ups, while self-contained new questions are prioritized.

**Deployment requirement:** Set `GEMINI_API_KEY` in Vercel → Project Settings → Environment Variables for the Production (and Preview, if needed) environment, then redeploy. Never place the key in `index.html` or commit it to GitHub. Without this environment variable, chat requests return a configuration error instead of a fabricated fallback answer. If chat still fails after redeployment, open Vercel → Deployments → latest deployment → Functions → `api/chat` → Logs to view the exact server-side error. Do not paste your API key into GitHub, chat messages, or frontend code.

Conversation data currently lives in browser memory for the active page session; persistent cross-device chat storage and user accounts are not included.

## 🔐 Security & Responsible AI

The project includes a Settings & Security section that presents workspace preferences and responsible AI governance concepts.

For a production deployment, additional implementation is required, including:

- Secure API key management
- Backend authentication
- Input validation
- Data privacy controls
- Secure session management
- Appropriate error handling

Never expose private API keys in frontend JavaScript or public repositories.

## 🔮 Future Enhancements

- OpenAI API integration
- Real multi-agent orchestration
- Backend development with Python
- Persistent conversation history
- User authentication and authorization
- Document upload and analysis
- Advanced agent collaboration
- Deployment as a production-ready AI application

## 🎯 Project Objectives

- Demonstrate a multi-agent assistant interface.
- Organize AI capabilities into specialized agent roles.
- Explore agent routing and task coordination concepts.
- Present system architecture through a visual dashboard.
- Create a modern, responsive, and professional user experience.

## 👩‍💻 Developer

**Esha Khurram,Ayesha waheed,Amna Imran**

Project: NexaMind AI – Multi-Agent Intelligent Assistant

Design Theme: Quantum Purple

## 📄 License

This project is developed for educational, demonstration, and development purposes. Add an appropriate open-source license before distributing it publicly.

---

**NexaMind AI – One Intelligence. Multiple Possibilities.**
