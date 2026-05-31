# Ollama Deployment Guide for Vercel

Since Vercel runs serverless functions that can't access `localhost`, you need to deploy Ollama to a publicly accessible endpoint.

## Options for Remote Ollama

### Option 1: Deploy Ollama on a VPS (Recommended)

Deploy Ollama on a cloud server (DigitalOcean, AWS EC2, Hetzner, etc.)

#### Step 1: Set up a VPS

Choose a provider:
- **DigitalOcean** — $6/month droplet (2GB RAM minimum)
- **Hetzner** — €4.51/month (2GB RAM)
- **AWS EC2** — t3.medium or larger
- **Linode** — $12/month (4GB RAM)

**Recommended specs**:
- 4GB RAM minimum (8GB+ for larger models)
- 20GB+ storage
- Ubuntu 22.04 LTS

#### Step 2: Install Ollama on VPS

SSH into your VPS:

```bash
ssh root@your-server-ip
```

Install Ollama:

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

Configure Ollama to accept external connections:

```bash
# Create systemd override directory
sudo mkdir -p /etc/systemd/system/ollama.service.d

# Create override file
sudo tee /etc/systemd/system/ollama.service.d/override.conf > /dev/null <<EOF
[Service]
Environment="OLLAMA_HOST=0.0.0.0:11434"
EOF

# Reload and restart
sudo systemctl daemon-reload
sudo systemctl restart ollama
```

Pull your models:

```bash
ollama pull llama3.2
ollama pull llama3.1
ollama pull mistral
ollama pull gemma3
ollama pull phi4
```

#### Step 3: Set up Nginx reverse proxy (Optional but recommended)

Install Nginx:

```bash
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx -y
```

Configure Nginx:

```bash
sudo tee /etc/nginx/sites-available/ollama > /dev/null <<EOF
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:11434;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;

        # Increase timeouts for long-running requests
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/ollama /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

Get SSL certificate:

```bash
sudo certbot --nginx -d your-domain.com
```

#### Step 4: Configure Vercel Environment Variable

In your Vercel project:

1. Go to **Settings** → **Environment Variables**
2. Add:
   - **Key**: `OLLAMA_BASE_URL`
   - **Value**: `https://your-domain.com/api` (or `http://your-server-ip:11434/api`)
3. Redeploy your app

---

### Option 2: Use Ollama via Cloudflare Tunnel (Free)

Expose your local Ollama through Cloudflare Tunnel (no VPS needed).

#### Step 1: Install Cloudflare Tunnel

```bash
# Windows (PowerShell as Admin)
winget install --id Cloudflare.cloudflared

# Or download from: https://github.com/cloudflare/cloudflared/releases
```

#### Step 2: Authenticate

```bash
cloudflared tunnel login
```

#### Step 3: Create Tunnel

```bash
cloudflared tunnel create holycraft-ollama
```

#### Step 4: Configure Tunnel

Create `config.yml`:

```yaml
tunnel: <your-tunnel-id>
credentials-file: C:\Users\<username>\.cloudflared\<tunnel-id>.json

ingress:
  - hostname: ollama.yourdomain.com
    service: http://localhost:11434
  - service: http_status:404
```

#### Step 5: Add DNS Record

```bash
cloudflared tunnel route dns holycraft-ollama ollama.yourdomain.com
```

#### Step 6: Run Tunnel

```bash
cloudflared tunnel run holycraft-ollama
```

#### Step 7: Configure Vercel

Add environment variable:
- **Key**: `OLLAMA_BASE_URL`
- **Value**: `https://ollama.yourdomain.com/api`

---

### Option 3: Use Modal.com (Serverless GPU)

Deploy Ollama on Modal with GPU support.

#### Step 1: Install Modal

```bash
pip install modal
modal setup
```

#### Step 2: Create `ollama_modal.py`

```python
import modal

app = modal.App("holycraft-ollama")

image = (
    modal.Image.debian_slim()
    .apt_install("curl")
    .run_commands("curl -fsSL https://ollama.com/install.sh | sh")
    .run_commands("ollama pull llama3.2")
)

@app.function(
    image=image,
    gpu="T4",
    timeout=600,
    allow_concurrent_inputs=10,
)
@modal.web_endpoint(method="POST")
def generate(item: dict):
    import subprocess
    import json

    # Start ollama serve in background
    subprocess.Popen(["ollama", "serve"])

    # Wait for server to start
    import time
    time.sleep(2)

    # Make request
    result = subprocess.run(
        ["ollama", "run", item.get("model", "llama3.2"), item.get("prompt", "")],
        capture_output=True,
        text=True
    )

    return {"response": result.stdout}
```

#### Step 3: Deploy

```bash
modal deploy ollama_modal.py
```

#### Step 4: Configure Vercel

Use the Modal endpoint URL in your Vercel environment variables.

---

### Option 4: Use Replicate API (Easiest, Paid)

Use Replicate's hosted Llama models instead of self-hosting Ollama.

#### Step 1: Get Replicate API Key

1. Sign up at https://replicate.com
2. Get your API key from https://replicate.com/account/api-tokens

#### Step 2: Update Code

Edit `lib/ai/providers.ts`:

```typescript
import { createReplicate } from "@ai-sdk/replicate";

const replicate = createReplicate({
  apiKey: process.env.REPLICATE_API_KEY,
});

export function getLanguageModel(modelId: string): LanguageModel {
  if (isTestEnvironment && myProvider) {
    return myProvider.languageModel("chat-model");
  }

  if (isOllamaModel(modelId)) {
    // Map Ollama models to Replicate equivalents
    const replicateModels: Record<string, string> = {
      "llama3.2": "meta/llama-3.2-3b-instruct",
      "llama3.1": "meta/llama-3.1-8b-instruct",
      "mistral": "mistralai/mistral-7b-instruct-v0.2",
    };

    const modelName = getOllamaModelName(modelId);
    const replicateModel = replicateModels[modelName];

    if (replicateModel) {
      return replicate(replicateModel);
    }
  }

  return gateway.languageModel(modelId);
}
```

#### Step 3: Install Replicate SDK

```bash
pnpm add @ai-sdk/replicate
```

#### Step 4: Configure Vercel

Add environment variable:
- **Key**: `REPLICATE_API_KEY`
- **Value**: Your Replicate API key

---

## Recommended Setup for Production

**For HolyCraft in production, I recommend:**

1. **VPS with Ollama** (Option 1) — Best performance, full control, ~$6-12/month
2. **Cloudflare Tunnel** (Option 2) — Free, but requires keeping your local machine running
3. **Replicate API** (Option 4) — Easiest, pay-per-use, no infrastructure management

## Security Considerations

### If using public Ollama endpoint:

1. **Add authentication** to your Ollama endpoint
2. **Use HTTPS** (SSL certificate via Let's Encrypt)
3. **Rate limiting** to prevent abuse
4. **Firewall rules** to restrict access

### Example: Add Basic Auth to Nginx

```nginx
server {
    listen 443 ssl;
    server_name ollama.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/ollama.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ollama.yourdomain.com/privkey.pem;

    auth_basic "Ollama API";
    auth_basic_user_file /etc/nginx/.htpasswd;

    location / {
        proxy_pass http://localhost:11434;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 300s;
    }
}
```

Create password file:

```bash
sudo apt install apache2-utils
sudo htpasswd -c /etc/nginx/.htpasswd holycraft
```

Update `OLLAMA_BASE_URL`:

```
https://username:password@ollama.yourdomain.com/api
```

## Testing Your Setup

Test your Ollama endpoint:

```bash
# Test connection
curl https://your-ollama-endpoint/api/tags

# Test generation
curl https://your-ollama-endpoint/api/generate -d '{
  "model": "llama3.2",
  "prompt": "Hello, world!",
  "stream": false
}'
```

## Vercel Configuration

Once your Ollama endpoint is ready:

1. Go to Vercel Dashboard → Your Project
2. **Settings** → **Environment Variables**
3. Add/Update:
   ```
   OLLAMA_BASE_URL=https://your-ollama-endpoint/api
   ```
4. **Redeploy** your application

## Cost Comparison

| Option | Setup Time | Monthly Cost | Performance |
|--------|------------|--------------|-------------|
| VPS (DigitalOcean) | 30 min | $6-12 | Excellent |
| Cloudflare Tunnel | 15 min | Free | Good (local) |
| Modal.com | 20 min | Pay-per-use | Excellent (GPU) |
| Replicate API | 5 min | Pay-per-use | Good |

## Monitoring

Monitor your Ollama endpoint:

```bash
# Check Ollama status
curl https://your-ollama-endpoint/api/tags

# Check system resources
htop

# Check Ollama logs
sudo journalctl -u ollama -f
```

## Troubleshooting

### Connection Timeout

- Increase `proxy_read_timeout` in Nginx
- Check firewall rules
- Verify Ollama is running: `sudo systemctl status ollama`

### Model Not Found

```bash
# SSH into VPS
ollama list
ollama pull llama3.2
```

### High Memory Usage

- Use smaller models (gemma3, phi4)
- Increase VPS RAM
- Limit concurrent requests

---

**Need help?** Check the main documentation:
- [HOLYCRAFT_GUIDE.md](./HOLYCRAFT_GUIDE.md)
- [QUICKSTART.md](./QUICKSTART.md)
