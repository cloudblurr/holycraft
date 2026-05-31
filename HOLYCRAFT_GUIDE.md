# HolyCraft — Roleplay Engine Guide

## Overview

**HolyCraft** is an immersive roleplay engine for creating story arcs with Jesus of Nazareth, powered by Ollama for local AI inference. Each conversation represents a separate story arc that can be compiled into a summarized memory for the character.

## Features

### 🎭 Character System
- **Jesus of Nazareth Profile**: Fully configured character with historical accuracy
- **Character Dashboard**: View profile, traits, stats, and roleplay instructions
- **Dynamic Stats**: Wisdom, Compassion, Courage, Patience, Conviction, Humility
- **Multilingual**: Aramaic, Hebrew, Greek, Latin (basic)

### 📖 Lorebook Integration
- **Historical Entries**: Roman occupation, Second Temple Judaism, cultural context
- **Theological Entries**: Sermon on the Mount, miracles, Last Supper
- **Personal Entries**: The Twelve Apostles, relationships, ministry
- **Active Context**: Enabled lorebook entries are automatically injected into AI prompts
- **Categories**: Historical, Theological, Cultural, Personal
- **Tagging System**: Organize entries with searchable tags
- **Toggle Entries**: Enable/disable entries to control what the AI knows

### 🖼️ Gallery
- **Media Management**: Upload and organize images and videos
- **Lightbox View**: Full-screen media viewing
- **Filtering**: Filter by media type (images/videos)
- **Metadata**: Add titles and descriptions to media items

### 💬 Story Arcs (Conversations)
- **Separate Narratives**: Each conversation is a distinct story arc
- **Persistent Memory**: All conversations are saved and can be revisited
- **Title Generation**: Automatic story arc titles based on opening message
- **Context-Aware**: AI uses active lorebook entries for historically accurate responses

### 🎨 Splash Screen
- **Glitch Effect**: Cyberpunk-style glitch animation on logo
- **Pulse Animation**: Radial pulse rings around the logo
- **Smooth Transitions**: Fade in/out with motion effects
- **Session-Based**: Shows once per browser session

### 🤖 Ollama Integration
- **Local AI**: Runs entirely on your machine (no API costs)
- **Multiple Models**: Llama 3.2, Llama 3.1, Mistral, Gemma 3, Phi-4
- **Model Switching**: Change models per conversation
- **Configurable**: Set custom Ollama base URL

## Setup Instructions

### Prerequisites

1. **Node.js** (v18 or higher)
2. **pnpm** (package manager)
3. **Ollama** (for local AI inference)
4. **PostgreSQL** (for database)
5. **Redis** (optional, for stream resumption)

### Installation

1. **Install Ollama**
   ```bash
   # Visit https://ollama.com and download for your OS
   # Or use package manager:
   # macOS: brew install ollama
   # Linux: curl -fsSL https://ollama.com/install.sh | sh
   ```

2. **Pull AI Models**
   ```bash
   ollama pull llama3.2
   ollama pull llama3.1
   ollama pull mistral
   ollama pull gemma3
   ollama pull phi4
   ```

3. **Start Ollama Server**
   ```bash
   ollama serve
   # Should run on http://localhost:11434
   ```

4. **Clone and Install Dependencies**
   ```bash
   cd holycraft
   pnpm install
   ```

5. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env and set:
   # - AUTH_SECRET (generate with: openssl rand -base64 32)
   # - POSTGRES_URL (your PostgreSQL connection string)
   # - OLLAMA_BASE_URL (default: http://localhost:11434/api)
   # - REDIS_URL (optional)
   ```

6. **Setup Database**
   ```bash
   pnpm db:generate
   pnpm db:migrate
   ```

7. **Run Development Server**
   ```bash
   pnpm dev
   ```

8. **Open Browser**
   ```
   http://localhost:3000
   ```

## Character Configuration

The Jesus of Nazareth character is defined in `lib/character.ts`. This JSON-like object is the single source of truth for:

- **Profile Information**: Name, era, origin, biography
- **Character Traits**: Disposition, speech style, core values
- **Stats**: Numerical attributes (0-100 scale)
- **Roleplay Instructions**: Guidelines for AI behavior
- **System Prompt**: Core prompt injected into every conversation
- **Lorebook Entries**: Default historical/theological context
- **Gallery Items**: Default media

### Customizing the Character

Edit `lib/character.ts` to modify:

```typescript
export const jesusProfile: CharacterProfile = {
  id: "jesus-of-nazareth",
  name: "Jesus",
  fullName: "Jesus of Nazareth",
  tagline: "Teacher. Healer. Son of Man.",
  // ... modify any field
  systemPrompt: `Your custom system prompt here...`,
  lore: [
    {
      id: "custom-entry",
      title: "Your Custom Entry",
      category: "historical",
      content: "Your content here...",
      tags: ["custom", "tag"],
      enabled: true,
    },
  ],
};
```

## How Lorebook Works

### Active Context Injection

When you chat with Jesus, the AI receives:

1. **System Prompt**: Character personality and roleplay instructions
2. **Active Lorebook Entries**: All enabled entries are formatted and injected
3. **Conversation History**: Previous messages in the story arc
4. **User Message**: Your current message

### Example Prompt Structure

```
System: You are Jesus of Nazareth, the Jewish teacher...

## Active Lorebook Entries

### The Sermon on the Mount
Delivered on a hillside in Galilee...

### Roman Occupation of Judea
Judea was under Roman rule during Jesus's lifetime...

[User]: Tell me about the Beatitudes.
```

### Managing Lorebook Entries

1. **Navigate to Lorebook** (sidebar)
2. **Toggle Entries**: Click the toggle icon to enable/disable
3. **Add New Entry**: Click "Add Entry" button
4. **Search & Filter**: Use search bar and category filters
5. **Edit/Delete**: Expand entries to view full content

### Best Practices

- **Enable Relevant Entries**: Only enable entries relevant to your story arc
- **Use Tags**: Tag entries for easy searching (e.g., "galilee", "miracles")
- **Categories**: Organize by Historical, Theological, Cultural, Personal
- **Concise Content**: Keep entries focused and informative

## Story Arc Workflow

### Creating a New Story Arc

1. Click **"New story arc"** in sidebar
2. Type your opening message
3. AI responds in character as Jesus
4. Continue the conversation

### Story Arc Features

- **Auto-Titling**: First message generates a story arc title
- **Persistent**: All story arcs are saved to database
- **Resumable**: Click any story arc in sidebar to continue
- **Deletable**: Delete individual arcs or all at once

### Example Story Arcs

- "The Sermon on the Mount" — Discuss the Beatitudes
- "Night in Gethsemane" — Explore the final hours
- "Among the Disciples" — Conversations with the Twelve
- "Healing in Galilee" — Witness miracles and teachings

## Gallery Usage

### Adding Media

1. Navigate to **Gallery** (sidebar)
2. Click **"Add Media"** button
3. Select images or videos
4. Media appears in grid

### Viewing Media

- Click any thumbnail to open lightbox
- View full-screen with metadata
- Close with X button or click outside

### Filtering

- **All**: Show all media
- **Image**: Show only images
- **Video**: Show only videos

## Model Selection

### Available Models

| Model | Size | Best For |
|-------|------|----------|
| **Llama 3.2** | ~2GB | Default, balanced performance |
| **Llama 3.1** | ~4GB | Better reasoning, slower |
| **Mistral** | ~4GB | Creative responses |
| **Gemma 3** | ~2GB | Fast, efficient |
| **Phi-4** | ~3GB | Microsoft's compact model |

### Switching Models

1. Open model selector (top of chat)
2. Choose from dropdown
3. New messages use selected model
4. Previous messages remain unchanged

### Performance Tips

- **Llama 3.2**: Best balance of speed and quality
- **Larger Models**: Better for complex theological discussions
- **Smaller Models**: Faster responses, good for casual conversation

## Technical Architecture

### Tech Stack

- **Framework**: Next.js 16 (App Router)
- **AI SDK**: Vercel AI SDK v6
- **AI Provider**: Ollama (local inference)
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: NextAuth v5
- **Styling**: Tailwind CSS v4
- **Animations**: Framer Motion
- **UI Components**: Radix UI
- **Code Quality**: Biome (linter/formatter)

### Project Structure

```
holycraft/
├── app/
│   ├── (auth)/          # Authentication routes
│   ├── (chat)/          # Main app routes
│   │   ├── character/   # Character dashboard
│   │   ├── gallery/     # Media gallery
│   │   ├── lorebook/    # Lorebook management
│   │   └── chat/[id]/   # Individual story arcs
│   └── layout.tsx       # Root layout with splash
├── components/
│   ├── character/       # Character dashboard components
│   ├── gallery/         # Gallery components
│   ├── lorebook/        # Lorebook components
│   ├── chat/            # Chat UI components
│   ├── splash-screen.tsx
│   └── splash-provider.tsx
├── lib/
│   ├── ai/              # AI configuration
│   │   ├── models.ts    # Model definitions
│   │   ├── providers.ts # Ollama integration
│   │   └── prompts.ts   # System prompts
│   ├── character.ts     # Jesus profile (EDIT THIS)
│   └── db/              # Database queries
└── public/
    └── logo.jpg         # HolyCraft logo
```

### Key Files to Customize

1. **`lib/character.ts`** — Character profile, lorebook, gallery
2. **`lib/ai/prompts.ts`** — System prompts and instructions
3. **`lib/ai/models.ts`** — Available AI models
4. **`public/logo.jpg`** — App logo (used in splash screen)

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import to Vercel
3. Set environment variables
4. Deploy

**Note**: Ollama must run on a server accessible to your deployment. For Vercel, consider:
- Running Ollama on a separate server
- Using Vercel's Edge Functions with a remote Ollama instance
- Switching to cloud AI providers (OpenAI, Anthropic, etc.)

### Self-Hosted

1. Build the app:
   ```bash
   pnpm build
   ```

2. Start production server:
   ```bash
   pnpm start
   ```

3. Ensure Ollama is running and accessible

## Troubleshooting

### Ollama Connection Issues

**Problem**: "Failed to connect to Ollama"

**Solutions**:
1. Verify Ollama is running: `ollama list`
2. Check base URL in `.env`: `OLLAMA_BASE_URL=http://localhost:11434/api`
3. Test connection: `curl http://localhost:11434/api/tags`

### Model Not Found

**Problem**: "Model 'llama3.2' not found"

**Solution**: Pull the model:
```bash
ollama pull llama3.2
```

### Slow Responses

**Problem**: AI responses are very slow

**Solutions**:
1. Use a smaller model (Gemma 3, Phi-4)
2. Reduce active lorebook entries
3. Upgrade hardware (more RAM/GPU)
4. Use quantized models

### Database Errors

**Problem**: "Database connection failed"

**Solutions**:
1. Verify PostgreSQL is running
2. Check `POSTGRES_URL` in `.env`
3. Run migrations: `pnpm db:migrate`

## Advanced Configuration

### Custom Ollama Host

If Ollama runs on a different machine:

```env
OLLAMA_BASE_URL=http://192.168.1.100:11434/api
```

### Adding New Models

Edit `lib/ai/models.ts`:

```typescript
export const chatModels: ChatModel[] = [
  // ... existing models
  {
    id: "ollama/your-model",
    name: "Your Model",
    provider: "ollama",
    description: "Your custom model",
  },
];
```

Then pull the model:
```bash
ollama pull your-model
```

### Custom Lorebook Categories

Edit `lib/character.ts` types:

```typescript
export type LoreEntry = {
  // ...
  category: "historical" | "theological" | "cultural" | "personal" | "custom";
};
```

Update UI in `components/lorebook/lorebook-view.tsx`.

## Contributing

This is a personal project, but feel free to fork and customize for your own use cases.

## License

[Your License Here]

## Credits

- **AI**: Powered by Ollama and open-source LLMs
- **UI**: Built with Radix UI and Tailwind CSS
- **Framework**: Next.js and Vercel AI SDK
- **Character**: Based on historical and biblical sources

---

**HolyCraft** — Where history meets AI-powered storytelling.
