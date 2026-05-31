<div align="center">
  <img alt="HolyCraft" src="public/logo.jpg" width="120" height="120" style="border-radius: 16px;">
  <h1>HolyCraft</h1>
  <p><strong>Roleplay Engine for Story Arcs with Jesus of Nazareth</strong></p>
</div>

<p align="center">
    HolyCraft is an immersive roleplay engine that lets you create story arcs with Jesus of Nazareth, powered by Ollama for local AI inference. Each conversation is a separate narrative chapter enriched with historical context from an integrated lorebook.
</p>

<p align="center">
  <a href="./QUICKSTART.md"><strong>Quick Start</strong></a> ·
  <a href="./HOLYCRAFT_GUIDE.md"><strong>Full Guide</strong></a> ·
  <a href="#features"><strong>Features</strong></a> ·
  <a href="#tech-stack"><strong>Tech Stack</strong></a> ·
  <a href="#setup"><strong>Setup</strong></a>
</p>
<br/>

## Features

### 🎭 Character System
- **Jesus of Nazareth Profile**: Historically accurate character with biography, traits, and stats
- **Character Dashboard**: View profile, attributes, and roleplay instructions
- **Dynamic Stats**: Wisdom (98), Compassion (100), Courage (95), Patience (90), Conviction (97), Humility (99)
- **Multilingual**: Aramaic, Hebrew, Greek, Latin (basic)

### 📖 Lorebook Integration
- **Historical Context**: Roman occupation, Second Temple Judaism, cultural background
- **Theological Entries**: Sermon on the Mount, miracles, Last Supper, parables
- **Personal Entries**: The Twelve Apostles, relationships, ministry events
- **Active Context Injection**: Enabled entries automatically enhance AI responses
- **Categories & Tags**: Organize entries by Historical, Theological, Cultural, Personal
- **Toggle System**: Enable/disable entries to control AI knowledge

### 🖼️ Gallery
- **Media Management**: Upload and organize images and videos
- **Lightbox View**: Full-screen media viewing with metadata
- **Filtering**: Filter by media type (images/videos)
- **Descriptions**: Add titles and descriptions to media items

### 💬 Story Arcs
- **Separate Narratives**: Each conversation is a distinct story arc
- **Persistent Memory**: All conversations saved and resumable
- **Auto-Titling**: Automatic story arc titles based on opening message
- **Context-Aware**: AI uses active lorebook entries for accurate responses

### 🎨 Splash Screen
- **Glitch Effect**: Cyberpunk-style glitch animation on logo
- **Pulse Animation**: Radial pulse rings with smooth transitions
- **Session-Based**: Shows once per browser session

### 🤖 Ollama Integration
- **Local AI**: Runs entirely on your machine (no API costs)
- **Multiple Models**: Llama 3.2, Llama 3.1, Mistral, Gemma 3, Phi-4
- **Model Switching**: Change models per conversation
- **Configurable**: Set custom Ollama base URL

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) with App Router
- **AI SDK**: [Vercel AI SDK v6](https://ai-sdk.dev/docs/introduction)
- **AI Provider**: [Ollama](https://ollama.com) for local inference
- **Database**: PostgreSQL with [Drizzle ORM](https://orm.drizzle.team)
- **Auth**: [NextAuth v5](https://authjs.dev)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com)
- **UI Components**: [Radix UI](https://radix-ui.com)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Code Quality**: [Biome](https://biomejs.dev) (linter/formatter)

## Setup

### Prerequisites

1. **Node.js** (v18 or higher)
2. **pnpm** (package manager)
3. **Ollama** (for local AI)
4. **PostgreSQL** (for database)

### Quick Start

```bash
# 1. Install Ollama
curl -fsSL https://ollama.com/install.sh | sh

# 2. Pull AI model
ollama pull llama3.2

# 3. Start Ollama
ollama serve

# 4. Install dependencies
pnpm install

# 5. Setup environment
cp .env.example .env
# Edit .env and set AUTH_SECRET, POSTGRES_URL

# 6. Setup database
pnpm db:migrate

# 7. Run development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

See [QUICKSTART.md](./QUICKSTART.md) for detailed instructions.

## Configuration

### Character Customization

Edit `lib/character.ts` to modify:
- Character profile and biography
- Traits and stats
- Roleplay instructions
- System prompt
- Default lorebook entries
- Gallery items

### AI Models

Edit `lib/ai/models.ts` to add/remove models:

```typescript
export const chatModels: ChatModel[] = [
  {
    id: "ollama/llama3.2",
    name: "Llama 3.2",
    provider: "ollama",
    description: "Local Llama 3.2 via Ollama",
  },
  // Add your models here
];
```

### Ollama Configuration

Set custom Ollama URL in `.env`:

```env
OLLAMA_BASE_URL=http://localhost:11434/api
```

## Project Structure

```
holycraft/
├── app/
│   ├── (auth)/              # Authentication routes
│   ├── (chat)/              # Main app routes
│   │   ├── character/       # Character dashboard
│   │   ├── gallery/         # Media gallery
│   │   ├── lorebook/        # Lorebook management
│   │   └── chat/[id]/       # Individual story arcs
│   └── layout.tsx           # Root layout with splash screen
├── components/
│   ├── character/           # Character dashboard components
│   ├── gallery/             # Gallery components
│   ├── lorebook/            # Lorebook components
│   ├── chat/                # Chat UI components
│   ├── splash-screen.tsx    # Splash screen with glitch effect
│   └── splash-provider.tsx  # Splash screen provider
├── lib/
│   ├── ai/                  # AI configuration
│   │   ├── models.ts        # Model definitions
│   │   ├── providers.ts     # Ollama integration
│   │   └── prompts.ts       # System prompts
│   ├── character.ts         # Jesus profile (EDIT THIS)
│   └── db/                  # Database queries
└── public/
    └── logo.jpg             # HolyCraft logo
```

## Usage

### Creating Story Arcs

1. Click **"New story arc"** in sidebar
2. Type your opening message
3. AI responds in character as Jesus
4. Continue the conversation

### Managing Lorebook

1. Navigate to **Lorebook** in sidebar
2. Toggle entries on/off to control AI context
3. Add new entries with **"Add Entry"** button
4. Search and filter by category

### Uploading Media

1. Navigate to **Gallery** in sidebar
2. Click **"Add Media"** button
3. Select images or videos
4. View in lightbox by clicking thumbnails

### Viewing Character

1. Navigate to **Character** in sidebar
2. View profile, traits, and stats
3. Read roleplay instructions
4. See system prompt

## Example Conversations

Try these opening messages:

- "Tell me about the Sermon on the Mount"
- "What was it like in Galilee during your ministry?"
- "Can you explain the parable of the Good Samaritan?"
- "How did you choose your disciples?"
- "What happened in the Garden of Gethsemane?"

## Deployment

### Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/holycraft)

**Note**: Ollama must run on a server accessible to your deployment. Consider:
- Running Ollama on a separate server
- Using a remote Ollama instance
- Switching to cloud AI providers

### Self-Hosted

```bash
pnpm build
pnpm start
```

Ensure Ollama is running and accessible.

## Documentation

- [Quick Start Guide](./QUICKSTART.md) — Get started in 5 minutes
- [Full Guide](./HOLYCRAFT_GUIDE.md) — Complete documentation
- [Vercel AI SDK Docs](https://ai-sdk.dev/docs/introduction)
- [Ollama Documentation](https://ollama.com/docs)

## Troubleshooting

### Ollama Connection Issues

```bash
# Verify Ollama is running
ollama list

# Test connection
curl http://localhost:11434/api/tags
```

### Model Not Found

```bash
ollama pull llama3.2
```

### Database Errors

```bash
# Run migrations
pnpm db:migrate

# Check PostgreSQL connection
psql $POSTGRES_URL
```

## Contributing

This is a personal project, but feel free to fork and customize for your own use cases.

## License

MIT

## Credits

- **AI**: Powered by [Ollama](https://ollama.com) and open-source LLMs
- **UI**: Built with [Radix UI](https://radix-ui.com) and [Tailwind CSS](https://tailwindcss.com)
- **Framework**: [Next.js](https://nextjs.org) and [Vercel AI SDK](https://ai-sdk.dev)
- **Character**: Based on historical and biblical sources

---

**HolyCraft** — Where history meets AI-powered storytelling. 🙏
