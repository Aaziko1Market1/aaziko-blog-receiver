# aaziko-blog-receiver

A tiny Node.js service that receives blog posts pushed from the SEO+GEO dashboard
and stores them in your existing MongoDB. Public read endpoints expose the blogs
to your React frontend (Newsroom page on aaziko.com).

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET`  | `/` | none | service ping |
| `GET`  | `/health` | none | DB health |
| `POST` | `/api/blogs` | Bearer | receive a blog from the dashboard (upserts by slug) |
| `GET`  | `/api/blogs` | none | list latest 50 (for your Newsroom) |
| `GET`  | `/api/blogs/:slug` | none | get one blog |

## Required env vars

```
MONGO_URI=mongodb://root:<password>@10.0.1.47:27017/aaziko_blog?authSource=admin
SITE_BLOG_API_KEY=4f07d495cbd7f1198dca5918a4d65255e439e6129b01c8092a9e6bb7496cc1e4
PUBLIC_SITE_URL=https://aaziko.com
PORT=3000
```

---

## Deploy via Coolify (recommended)

1. **Push this folder to a git repo** (private GitHub/GitLab is fine):

   ```bash
   cd "/home/aaziko/Documents/1tb-hd/seo-geo bloging site/blog-receiver"
   git init && git add . && git commit -m "blog-receiver"
   git remote add origin git@github.com:<your-username>/aaziko-blog-receiver.git
   git push -u origin main
   ```

2. **In Coolify**:
   - Go to your project → **+ New Resource** → **Application** → **Public Repository** (or Private, if your repo is private).
   - Repository: paste the URL.
   - Build pack: **Dockerfile**.
   - Branch: `main`.
   - **Domains**: `https://blog-api.aaziko.com`
   - **Environment Variables** (mark `MONGO_URI` and `SITE_BLOG_API_KEY` as secret):
     ```
     MONGO_URI=mongodb://root:EKfRRvqkdFzV7Dr3a5gcCG2UwH9KQQmnj7Bkr7J5taXbZPlZaH64lyENSK0p6v4s@<mongo-container-name>:27017/aaziko_blog?authSource=admin
     SITE_BLOG_API_KEY=4f07d495cbd7f1198dca5918a4d65255e439e6129b01c8092a9e6bb7496cc1e4
     PUBLIC_SITE_URL=https://aaziko.com
     PORT=3000
     ```
   - **Networks**: attach to the same network as your Mongo container (likely `coolify`).
   - **Port exposed**: `3000`.
   - Click **Deploy**.

3. **DNS**: in your DNS panel (Cloudflare/Route53/etc.), add an A record for
   `blog-api.aaziko.com` → your VPS IP (`43.249.231.93`). Coolify's Traefik will
   issue an SSL cert automatically.

4. **Verify** from your laptop once deployed:
   ```bash
   curl -X POST https://blog-api.aaziko.com/api/blogs \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer 4f07d495cbd7f1198dca5918a4d65255e439e6129b01c8092a9e6bb7496cc1e4" \
     -d '{"ping":true}'
   # → {"ok":true}
   ```

5. **In the dashboard**, the site is already configured to push to this endpoint
   once it's live. Go to **Sites** in the dashboard and click **Test** — it should
   turn green.

---

## Alternative: deploy without git (Coolify "Docker Compose")

If you don't want to use git, Coolify also supports pasting a `docker-compose.yml`
directly:

1. In Coolify → **+ New Resource** → **Service** → **Docker Compose Empty**.
2. Paste the contents of `docker-compose.yml` from this folder.
3. **Build**: Coolify will need the Dockerfile too — easiest is to scp this whole
   folder to the VPS and let Coolify build from the local path. (Git is simpler.)

---

## Manual deploy (no Coolify, for testing)

```bash
# On the VPS
mkdir -p ~/aaziko-blog-receiver && cd ~/aaziko-blog-receiver
# scp the files here from your laptop
docker build -t aaziko-blog-receiver:latest .
docker run -d --name aaziko-blog-receiver \
  --network coolify \
  -e MONGO_URI='mongodb://root:<password>@10.0.1.47:27017/aaziko_blog?authSource=admin' \
  -e SITE_BLOG_API_KEY='4f07d495cbd7f1198dca5918a4d65255e439e6129b01c8092a9e6bb7496cc1e4' \
  -e PUBLIC_SITE_URL=https://aaziko.com \
  -p 9999:3000 \
  aaziko-blog-receiver:latest
```
