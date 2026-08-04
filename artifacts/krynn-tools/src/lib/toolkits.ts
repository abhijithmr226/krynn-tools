export interface Toolkit {
  slug: string;
  name: string;
  seoTitle: string;
  seoDescription: string;
  description: string;
  icon: string;
  badge: string;
  toolSlugs: string[];
}

export const toolkits: Toolkit[] = [
  {
    slug: "best-ai-tools",
    name: "Best AI Tools & Prompt Generators",
    seoTitle: "Best Free AI Tools 2026 — Prompt Generators for ChatGPT, Claude & Midjourney",
    seoDescription: "Curated collection of the best free AI tools and prompt generators for ChatGPT, Claude 3.5, Midjourney V6, and Gemini. 100% free with zero signup.",
    description: "Supercharge your AI workflows with optimized prompt engineering tools for ChatGPT, Claude, Midjourney, and Gemini.",
    icon: "Sparkles",
    badge: "AI & Automation",
    toolSlugs: [
      "chatgpt-prompt-generator",
      "midjourney-prompt-generator",
      "claude-prompt-generator",
      "ai-essay-writer",
      "ai-paragraph-writer",
      "ai-summarizer",
      "ai-rephraser",
    ],
  },
  {
    slug: "developer-toolkit",
    name: "Developer Toolkit — Formatting & Encoders",
    seoTitle: "Best Free Developer Tools 2026 — JSON, JWT, Regex, cURL, UUID",
    seoDescription: "The ultimate browser-based developer toolkit. Format JSON, decode JWTs, test Regex, convert cURL commands, and generate UUIDs locally.",
    description: "Essential utilities for software engineers, backend developers, and web architects with 100% client-side execution.",
    icon: "Code",
    badge: "Engineering",
    toolSlugs: [
      "json-formatter",
      "jwt-decoder",
      "curl-converter",
      "regex-tester",
      "uuid-generator",
      "json-to-typescript",
      "url-encoder-decoder",
      "base64-encoder",
      "hash-generator",
    ],
  },
  {
    slug: "best-pdf-tools",
    name: "Best PDF Tools Suite",
    seoTitle: "Best Free PDF Tools 2026 — Compress, Merge, Convert & Number PDFs",
    seoDescription: "Top rated free PDF utilities. Compress PDF files, convert PDF to Word, merge documents, and stamp page numbers with zero file uploads.",
    description: "Private PDF document utilities processed 100% inside your web browser. No watermarks, no file size caps.",
    icon: "FileText",
    badge: "Document Suite",
    toolSlugs: [
      "compress-pdf",
      "pdf-to-word",
      "add-page-numbers",
      "ocr-pdf",
      "pdf-to-jpg",
      "unlock-pdf",
      "organize-pdf-pages",
    ],
  },
  {
    slug: "best-seo-tools",
    name: "Best SEO & Webmaster Tools",
    seoTitle: "Best Free SEO Tools 2026 — Meta Tag, Schema & Robots.txt Generators",
    seoDescription: "Essential SEO generators for webmasters and digital marketers. Build Meta Tags, JSON-LD Schema markup, and robots.txt files with live previews.",
    description: "Optimize web pages for Google Search and AI answer engines like Perplexity, ChatGPT, and Gemini.",
    icon: "MagnifyingGlass",
    badge: "Search Engine Optimization",
    toolSlugs: [
      "meta-tag-generator",
      "schema-generator",
      "robots-txt-generator",
      "sitemap-generator",
      "open-graph-generator",
      "keyword-density-checker",
    ],
  },
  {
    slug: "designer-toolkit",
    name: "Designer Toolkit — CSS & Color Utilities",
    seoTitle: "Best Free Web Design Tools 2026 — CSS Gradients, Glassmorphism, Shapes",
    seoDescription: "UI/UX design generators for web designers. Build CSS linear/radial gradients, Glassmorphism frosted cards, border-radius shapes, and palettes.",
    description: "Generate cross-browser modern CSS code and vibrant color palettes with live interactive previews.",
    icon: "Palette",
    badge: "UI/UX Design",
    toolSlugs: [
      "gradient-generator",
      "glassmorphism-generator",
      "border-radius-generator",
      "color-palette",
      "box-shadow",
      "svg-optimizer",
    ],
  },
  {
    slug: "content-creator-toolkit",
    name: "Content Creator Toolkit",
    seoTitle: "Best Content Creator Tools 2026 — Image Compressor, Captions, Hashtags",
    seoDescription: "Must-have tools for content creators and social media managers. Compress images, generate Instagram captions, hashtags, and resize photos.",
    description: "Speed up content creation for YouTube, Instagram, TikTok, LinkedIn, and blogs with fast web utilities.",
    icon: "ShareNetwork",
    badge: "Social & Content",
    toolSlugs: [
      "compress-image",
      "instagram-caption",
      "hashtag-generator",
      "word-counter",
      "image-resizer",
      "qr-code",
    ],
  },
];
