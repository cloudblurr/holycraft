# HolyCraft — Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Ollama

**macOS/Linux:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

**Windows:**
Download from [ollama.com](https://ollama.com)

### Step 2: Pull AI Model

```bash
ollama pull llama3.2
```

### Step 3: Start Ollama

```bash
ollama serve
```

Keep this terminal open!

### Step 4: Setup HolyCraft

```bash
# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env

# Generate auth secret
openssl rand -base64 32
# Copy the output and paste it as AUTH_SECRET in .env

# Setup database (you need PostgreSQL running)
pnpm db:migrate
```

### Step 5: Run the App

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

## ✨ First Steps

1. **Watch the Splash Screen** — Enjoy the glitch effect!
2. **Create an Account** — Register or login
3. **Start a Story Arc** — Type your first message to Jesus
4. **Explore the Character** — Click "Character" in sidebar
5. **Browse the Lorebook** — Click "Lorebook" to see historical context
6. **Add Media** — Click "Gallery" to upload images/videos

## 🎯 Example Conversations

Try these opening messages:

- "Tell me about the Sermon on the Mount"
- "What was it like in Galilee during your ministry?"
- "Can you explain the parable of the Good Samaritan?"
- "How did you choose your disciples?"
- "What happened in the Garden of Gethsemane?"

## 📖 Key Features

### Story Arcs
Each conversation is a separate story arc. Start a new one anytime!

### Lorebook
Historical and theological entries that guide the AI's responses. Toggle entries on/off in the Lorebook section.

### Character Dashboard
View Jesus's profile, stats, traits, and roleplay instructions.

### Gallery
Upload and organize images and videos related to your story arcs.

## 🔧 Troubleshooting

### "Cannot connect to Ollama"
- Make sure `ollama serve` is running
- Check that port 11434 is not blocked

### "Model not found"
```bash
ollama pull llama3.2
```

### "Database error"
- Ensure PostgreSQL is running
- Check `POSTGRES_URL` in `.env`
- Run `pnpm db:migrate`

## 📚 Learn More

See [HOLYCRAFT_GUIDE.md](./HOLYCRAFT_GUIDE.md) for complete documentation.

## 🎨 Customization

Want to change the character? Edit `lib/character.ts`

Want different models? Edit `lib/ai/models.ts`

Want to modify the splash screen? Edit `components/splash-screen.tsx`

---

**Enjoy your journey through history with HolyCraft!** 🙏
