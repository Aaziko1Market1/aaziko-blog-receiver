const mongoose = require("mongoose");

const FaqSchema = new mongoose.Schema(
  { question: { type: String, required: true }, answer: { type: String, required: true } },
  { _id: false }
);

const CitationSchema = new mongoose.Schema(
  { title: String, url: String, snippet: String },
  { _id: false }
);

const BlogSchema = new mongoose.Schema(
  {
    siteId: { type: String, default: "" },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    excerpt: { type: String, default: "" },
    contentMarkdown: { type: String, default: "" },
    contentHtml: { type: String, default: "" },
    coverImageUrl: { type: String, default: "" },
    keywords: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    category: { type: String, default: "" },

    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    canonicalUrl: { type: String, default: "" },
    ogImage: { type: String, default: "" },

    aiSummary: { type: String, default: "" },
    keyTakeaways: { type: [String], default: [] },
    faq: { type: [FaqSchema], default: [] },
    citations: { type: [CitationSchema], default: [] },
    entities: { type: [String], default: [] },

    schemaJsonLd: { type: mongoose.Schema.Types.Mixed, default: null },

    publishedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Blog || mongoose.model("Blog", BlogSchema);
