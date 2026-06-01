# TaskFlow
A full-stack task management app built on the [Internet Computer](https://internetcomputer.org/) using Motoko (backend) and React + TypeScript + Tailwind CSS (frontend). Users log in with Internet Identity, and all task data is stored on-chain.


## Features
- Dashboard with task totals, completed count, and overdue tasks
- Create and manage tasks with title, notes, priority, due date, and category
- Custom categories with sidebar filter shortcuts (All, Today, Overdue, Completed)
- Search, filter, and sort by priority, status, or due date
- One-click complete toggle, edit, and delete with confirmation
- Secure login via Internet Identity — tasks are private to each user
- Responsive layout with collapsible sidebar on mobile

## Tech Stack
| Layer     | Technology                        |
|-----------|-----------------------------------|
| Backend   | Motoko (Internet Computer canister) |
| Frontend  | React + TypeScript + Tailwind CSS |
| Auth      | Internet Identity                 |
| Hosting   | Internet Computer                 |

## Prerequisites
Make sure you have the following installed:

- [Node.js](https://nodejs.org/) v18 or higher
- [DFX SDK](https://internetcomputer.org/docs/current/developer-docs/setup/install/) (the Internet Computer CLI)

Install DFX:
```bash
sh -ci "$(curl -fsSL https://internetcomputer.org/install.sh)"
```

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/Nishtha-agarwal/taskflow.git
cd taskflow
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the local Internet Computer replica
```bash
dfx start --background --clean
```

### 4. Deploy canisters locally
```bash
dfx deploy
```

This will:
- Compile the Motoko backend to WebAssembly
- Build the React frontend
- Deploy both canisters to your local replica
- Print the local URLs for the frontend and Candid UI

### 5. Open the app
Once deployment is complete, open the URL shown in the terminal output, typically:
```
http://localhost:4943?canisterId=<frontend_canister_id>
```

## Development Workflow
To run the frontend dev server with hot reload:
```bash
npm start
```
This starts a Vite development server (usually at `http://localhost:3000`) that proxies canister calls to the local replica.

## Deploying to the Internet Computer (Mainnet)
```bash
dfx deploy --network ic
```
You will need ICP cycles in your wallet to pay for canister deployment. See [how to get cycles](https://internetcomputer.org/docs/current/developer-docs/setup/cycles/).

## Project Structure
```
taskflow/
├── src/
│   ├── backend/          # Motoko canister source
│   │   └── main.mo
│   └── frontend/         # React + TypeScript app
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   └── main.tsx
│       └── index.html
├── dfx.json              # DFX project configuration
├── package.json
└── README.md
```

## Authentication
This app uses [Internet Identity](https://identity.ic0.app/) for authentication. Each user's tasks are stored privately against their unique Internet Identity principal. No passwords or email addresses are required.
- Project structure, tech stack, and auth explanation

If you'd like me to update the live URL once the platform agent finishes, or tailor any section (e.g., add contributing guidelines, environment variables, or screenshots), just let me know.
