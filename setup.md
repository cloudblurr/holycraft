# HolyCraft Setup Guide

## Step 1: Generate AUTH_SECRET

Run one of these commands to generate a secure secret:

### Option 1: Using Node.js
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Option 2: Using OpenSSL (if available)
```bash
openssl rand -base64 32
```

### Option 3: Using PowerShell
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

Copy the output and use it as your `AUTH_SECRET` in `.env.local`

## Step 2: Set Up PostgreSQL

### Option A: Install PostgreSQL Locally

1. **Download PostgreSQL**: https://www.postgresql.org/download/windows/
2. **Install** with default settings (remember the password you set)
3. **Create database**:
   ```bash
   # Open psql or pgAdmin
   CREATE DATABASE holycraft;
   ```
4. **Update .env.local**:
   ```env
   POSTGRES_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/holycraft
   ```

### Option B: Use Vercel Postgres (Free Tier)

1. Go to https://vercel.com/dashboard
2. Create a new project or select existing
3. Go to Storage → Create Database → Postgres
4. Copy the `POSTGRES_URL` connection string
5. Paste it into `.env.local`

### Option C: Use Neon (Free Tier)

1. Go to https://neon.tech
2. Sign up and create a new project
3. Copy the connection string
4. Paste it into `.env.local`

### Option D: Use Docker (Quick Setup)

```bash
# Start PostgreSQL in Docker
docker run --name holycraft-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=holycraft -p 5432:5432 -d postgres:16

# Connection string:
# POSTGRES_URL=postgresql://postgres:postgres@localhost:5432/holycraft
```

## Step 3: Update .env.local

Edit `c:\Users\domo\Documents\GitHub\holycraft\.env.local`:

```env
# Replace with your generated secret
AUTH_SECRET=YOUR_GENERATED_SECRET_HERE

# Replace with your PostgreSQL connection string
POSTGRES_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/holycraft

# Keep this as is (Ollama default)
OLLAMA_BASE_URL=http://localhost:11434/api
```

## Step 4: Install Ollama

### Windows
1. Download from https://ollama.com/download/windows
2. Run the installer
3. Ollama will start automatically

### Verify Ollama is running
```bash
ollama list
```

### Pull the default model
```bash
ollama pull llama3.2
```

## Step 5: Run Database Migrations

```bash
pnpm db:migrate
```

This will create all necessary tables in your database.

## Step 6: Start the App

```bash
pnpm dev
```

Open http://localhost:3000

## Troubleshooting

### "Invalid URL" Error
- Make sure `POSTGRES_URL` is set correctly in `.env.local`
- Check that PostgreSQL is running
- Verify the connection string format: `postgresql://user:password@host:port/database`

### "Cannot connect to Ollama"
- Make sure Ollama is running: `ollama serve`
- Check that port 11434 is not blocked
- Verify `OLLAMA_BASE_URL` in `.env.local`

### "Model not found"
```bash
ollama pull llama3.2
```

### Database Connection Failed
```bash
# Test PostgreSQL connection
psql "postgresql://postgres:password@localhost:5432/holycraft"
```

## Quick Start (Minimal Setup)

If you just want to test the app quickly:

1. **Generate AUTH_SECRET**:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

2. **Use Docker for PostgreSQL**:
   ```bash
   docker run --name holycraft-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=holycraft -p 5432:5432 -d postgres:16
   ```

3. **Update .env.local**:
   ```env
   AUTH_SECRET=<your-generated-secret>
   POSTGRES_URL=postgresql://postgres:postgres@localhost:5432/holycraft
   OLLAMA_BASE_URL=http://localhost:11434/api
   ```

4. **Install Ollama** and pull model:
   ```bash
   ollama pull llama3.2
   ```

5. **Run migrations and start**:
   ```bash
   pnpm db:migrate
   pnpm dev
   ```

## Environment Variables Reference

### Required
- `AUTH_SECRET` — Session encryption key (generate with crypto)
- `POSTGRES_URL` — PostgreSQL connection string
- `OLLAMA_BASE_URL` — Ollama API endpoint (default: http://localhost:11434/api)

### Optional
- `REDIS_URL` — Redis for stream resumption (not required)
- `BLOB_READ_WRITE_TOKEN` — Vercel Blob for file storage (not required)
- `AI_GATEWAY_API_KEY` — AI Gateway key (not required with Ollama)

## Next Steps

Once the app is running:

1. **Create an account** — Register at http://localhost:3000
2. **Start a story arc** — Type your first message to Jesus
3. **Explore features**:
   - Character Dashboard
   - Gallery
   - Lorebook
4. **Customize** — Edit `lib/character.ts` to modify Jesus's profile

---

**Need help?** Check the documentation:
- [QUICKSTART.md](./QUICKSTART.md)
- [HOLYCRAFT_GUIDE.md](./HOLYCRAFT_GUIDE.md)
