# TraceForge

A modern platform for managing, organizing, and fine-tuning LLM conversation traces. Built with Next.js 15, TypeScript, Tailwind CSS, and shadcn/ui.

## Features

- **Authentication**: JSON-based auth with NextAuth.js (no database required)
- **Projects**: Organize your LLM traces into fine-tuning projects
- **Marketplace**: Browse and discover high-quality conversation traces
- **Linear-inspired UI**: Clean, modern interface inspired by Linear's design
- **Local JSON Storage**: All data stored in local JSON files for easy debugging

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Seed demo data:
```bash
npm run seed
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Demo Credentials

```
Email: demo@traceforge.com
Password: demo123
```

## Project Structure

```
traceforge/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── login/             # Login page
│   ├── signup/            # Signup page
│   ├── projects/          # Projects pages
│   ├── marketplace/       # Marketplace page
│   └── your-space/        # User space page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── navigation.tsx    # Top navigation
│   └── app-layout.tsx    # Layout wrapper
├── lib/                   # Utilities and storage
│   ├── storage/          # JSON storage helpers
│   │   ├── json-db.ts   # Base JSON operations
│   │   ├── users.ts     # User storage
│   │   ├── projects.ts  # Project storage
│   │   └── traces.ts    # Trace storage
│   ├── types.ts          # TypeScript types
│   └── seed-data.ts      # Demo data generator
├── data/                  # JSON data files (auto-generated)
│   ├── users.json
│   ├── projects.json
│   └── traces.json
└── auth.ts                # NextAuth configuration
```

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Authentication**: NextAuth.js v5
- **Storage**: Local JSON files
- **Password Hashing**: bcryptjs

## Key Features Implemented

### Phase 1 - MVP ✅
- [x] User authentication (login/signup)
- [x] Create and view projects
- [x] Browse marketplace traces
- [x] Linear-inspired navigation
- [x] JSON-based data storage
- [x] Demo seed data

### Phase 2 - Coming Soon
- [ ] Add traces to projects from marketplace
- [ ] Delete projects and traces
- [ ] Upload custom traces
- [ ] AI evaluation of traces
- [ ] Fine-tune & serve functionality

## Storage

All data is stored in local JSON files in the `data/` directory:
- `users.json` - User accounts
- `projects.json` - User projects
- `traces.json` - LLM conversation traces

This approach makes debugging easy and keeps the MVP simple. You can migrate to a database later.

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run seed` - Seed demo data
- `npm run lint` - Run ESLint

### Environment Variables

Create a `.env.local` file:

```env
AUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000
```

## Architecture Decisions

### Why JSON files?
- **MVP Speed**: No database setup, migrations, or connection issues
- **Easy Debugging**: Inspect data files directly
- **Version Control**: Track data changes in git if needed
- **Migration Path**: Easy to migrate to Prisma/Drizzle later

### Why NextAuth v5?
- Built-in session management
- Easy to extend with providers
- Supports custom credentials provider

### Why shadcn/ui?
- Copy-paste components (no npm package bloat)
- Full control over component code
- Excellent TypeScript support
- Beautiful defaults

## Contributing

This is an MVP. Future improvements:
1. Implement "Add to Project" from marketplace
2. Add trace upload functionality
3. Implement fine-tuning prompt generation
4. Add API key generation and model serving
5. Migrate to database (Prisma + PostgreSQL)

## License

MIT
