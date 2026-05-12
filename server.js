const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Blog = require("./models/Blog");

const {
  MONGO_URI,
  SITE_BLOG_API_KEY,
  PUBLIC_SITE_URL = "https://aaziko.com",
  PORT = 3000,
} = process.env;

if (!MONGO_URI) {
  console.error("MONGO_URI is required");
  process.exit(1);
}
if (!SITE_BLOG_API_KEY) {
  console.error("SITE_BLOG_API_KEY is required");
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/", (_req, res) => {
  res.json({ service: "aaziko-blog-receiver", ok: true });
});

app.get("/health", async (_req, res) => {
  const dbOk = mongoose.connection.readyState === 1;
  res.status(dbOk ? 200 : 503).json({ ok: dbOk, db: dbOk ? "connected" : "down" });
});

function authenticate(req, res, next) {
  const header = req.get("authorization") || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || token !== SITE_BLOG_API_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

app.post("/api/blogs", authenticate, async (req, res) => {
  if (req.body && req.body.ping === true) return res.json({ ok: true });
  const { title, slug } = req.body || {};
  if (!title || !slug) return res.status(400).json({ error: "title and slug required" });

  try {
    const doc = await Blog.findOneAndUpdate(
      { slug },
      { $set: { ...req.body, publishedAt: new Date() } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    const url = `${PUBLIC_SITE_URL.replace(/\/$/, "")}/blog/${doc.slug}`;
    res.json({ id: doc._id.toString(), slug: doc.slug, url });
  } catch (err) {
    console.error("[blog]", err);
    res.status(500).json({ error: err.message });
  }
});

// Public read endpoints — your React frontend can fetch from these.
app.get("/api/blogs", async (_req, res) => {
  const blogs = await Blog.find({})
    .select("title slug excerpt category tags coverImageUrl publishedAt updatedAt")
    .sort({ publishedAt: -1 })
    .limit(50)
    .lean();
  res.json({ blogs });
});

app.get("/api/blogs/:slug", async (req, res) => {
  const blog = await Blog.findOne({ slug: req.params.slug }).lean();
  if (!blog) return res.status(404).json({ error: "Not found" });
  res.json({ blog });
});

async function main() {
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10_000 });
  console.log("[mongo] connected");
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[blog-receiver] listening on ${PORT}`);
  });
}

main().catch((e) => {
  console.error("[fatal]", e);
  process.exit(1);
});
