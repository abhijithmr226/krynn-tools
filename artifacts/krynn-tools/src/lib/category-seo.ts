export interface CategorySeoSection {
  heading: string;
  content: string;
}

export interface CategorySeoFaq {
  question: string;
  answer: string;
}

export interface CategorySeoEntry {
  guideTitle: string;
  sections: CategorySeoSection[];
  faqs: CategorySeoFaq[];
}

export const categorySeoData: Record<string, CategorySeoEntry> = {
  pdf: {
    guideTitle: "Complete Guide to Free In-Browser PDF Tools",
    sections: [
      {
        heading: "Why Edit PDFs Directly in Your Browser?",
        content:
          "Traditional online PDF editors upload sensitive contracts, invoices, tax returns, and resumes to remote cloud servers before processing them. Krynn Tools executes PDF compression, merging, splitting, rotation, watermarking, and conversion right inside your local browser memory using WebAssembly and pdf-lib, so your files never leave your device.",
      },
      {
        heading: "Choosing the Right PDF Optimization Workflow",
        content:
          "For email attachments and portal uploads, start with Compress PDF and pick a balanced preset that shrinks file size while keeping text crisp. Use Merge PDF to combine scanned pages or statements into a single ordered packet, and add page numbers or protect sensitive PDFs before distributing them.",
      },
    ],
    faqs: [
      {
        question: "Are my PDF files uploaded to a server when I use Krynn Tools?",
        answer:
          "No. PDF compression, merging, splitting, and page editing run locally inside your browser so your private documents stay on your device.",
      },
      {
        question: "Is there a daily file limit or watermark on free PDF tools?",
        answer:
          "No. You can process PDFs as many times as you need with zero watermarks, zero daily quotas, and no account registration.",
      },
      {
        question: "Can I use these PDF tools on iPhone, Android, and desktop?",
        answer:
          "Yes. Every PDF workspace runs in modern mobile and desktop browsers including Chrome, Safari, Firefox, and Edge without installing software.",
      },
    ],
  },
  image: {
    guideTitle: "Optimize, Resize & Convert Images Without Uploading",
    sections: [
      {
        heading: "Faster Web Pages With Smart Image Compression",
        content:
          "Uncompressed images are the single biggest cause of slow page loads and poor Core Web Vitals scores. Compressing JPG, PNG, and WebP assets locally before publishing cuts payload sizes dramatically while preserving visual sharpness for hero banners, product cards, and social graphics.",
      },
      {
        heading: "Modern Formats & Aspect-Ratio Resizing",
        content:
          "Use Resize Image with social media or retina presets to eliminate oversized downloads, and convert iPhone HEIC photos or bulky PNGs to WebP or JPG for universal browser compatibility—all without sending personal photos to remote servers.",
      },
    ],
    faqs: [
      {
        question: "Does compressing an image reduce its dimensions?",
        answer:
          "Compression reduces file size by optimizing encoding quality while keeping pixel dimensions unchanged unless you explicitly resize or set a max width.",
      },
      {
        question: "Which format is best for websites: WebP, JPG, or PNG?",
        answer:
          "WebP usually delivers the smallest file size with great quality. Use JPG for broad compatibility with photographs and PNG for sharp graphics that need transparency.",
      },
      {
        question: "Can I convert iPhone HEIC photos privately?",
        answer:
          "Yes. HEIC conversion runs locally inside your browser so personal camera roll images are never sent to an external server.",
      },
    ],
  },
  text: {
    guideTitle: "Everyday Writing & Text Processing Utilities",
    sections: [
      {
        heading: "Clean, Format & Analyze Copy Faster",
        content:
          "Whether you are trimming meta descriptions to fit search snippet limits, converting headline casing, sorting lists, or stripping duplicate lines, instant text tools save repetitive manual edits across documents, spreadsheets, and CMS editors.",
      },
      {
        heading: "Live Metrics for SEO & Editorial Teams",
        content:
          "Track exact word counts, character counts, reading times, and sentence density in real time so every blog post, landing page, email subject line, and social caption hits target length guidelines on the first pass.",
      },
    ],
    faqs: [
      {
        question: "Is my pasted text saved anywhere online?",
        answer:
          "No. Text analysis, sorting, case conversion, and cleanup happen immediately in browser memory and are never stored on a remote database.",
      },
      {
        question: "How accurate are word and reading-time counters?",
        answer:
          "Word counts match standard whitespace tokenization, and reading time uses the editorial benchmark of roughly 200 to 230 words per minute.",
      },
      {
        question: "Can I undo formatting changes or keep presets?",
        answer:
          "Yes. Most text workspaces support instant reset, one-click clipboard copy, and local preset shortcuts for repeated workflows.",
      },
    ],
  },
  dev: {
    guideTitle: "Private Browser-Based Utilities for Developers",
    sections: [
      {
        heading: "Inspect Payloads, Tokens & Patterns Safely",
        content:
          "Never paste production JWT tokens, API responses, or SQL queries into sketchy ad-filled web tools. Krynn Tools formats JSON, validates syntax, decodes JWT claims, tests regular expressions, encodes Base64, and formats SQL completely inside your browser tab.",
      },
      {
        heading: "Built for Repeat Power-User Workflows",
        content:
          "Pin your go-to developer utilities to the workbench, save reusable presets, switch between related tools from the workspace bar, and trigger primary actions with keyboard shortcuts like Cmd/Ctrl+Enter and Focus Mode (F).",
      },
    ],
    faqs: [
      {
        question: "Is it safe to decode JWT tokens or format production JSON here?",
        answer:
          "Yes. Decoding, validation, formatting, and regex matching run strictly client-side with zero network requests carrying your payloads.",
      },
      {
        question: "Does the JSON formatter highlight syntax errors and metrics?",
        answer:
          "Yes. It validates JSON immediately, pinpoints invalid syntax, supports custom indentation or minification, and reports payload size, keys, and nesting depth.",
      },
      {
        question: "Can I save custom regex patterns or formatting settings?",
        answer:
          "Yes. Use the built-in preset bar to save and reload recurring configurations locally in browser storage.",
      },
    ],
  },
  design: {
    guideTitle: "Interactive CSS, Color & Visual Design Generators",
    sections: [
      {
        heading: "Go From Idea to Clean CSS in Seconds",
        content:
          "Design polished interfaces faster by previewing gradients, shadows, glassmorphism surfaces, border radii, and color palettes live in the browser. Copy production-ready CSS directly into your stylesheet or Tailwind theme without hand-calculating RGBA stops.",
      },
      {
        heading: "Consistent Contrast & Accessible Palettes",
        content:
          "Verify readable text contrast and generate harmonious color ramps for dark obsidian and light surfaces so buttons, links, and cards stay accessible on every screen.",
      },
    ],
    faqs: [
      {
        question: "Are the generated CSS snippets compatible with modern browsers?",
        answer:
          "Yes. Generators output clean, standards-compliant CSS supported across Chrome, Safari, Firefox, and Edge with zero proprietary dependencies.",
      },
      {
        question: "Can I use generated styles in commercial client projects?",
        answer:
          "Yes. Every gradient, shadow, palette, and layout snippet you generate is free to use in both personal and commercial projects.",
      },
      {
        question: "Do the design tools work in dark and light mode?",
        answer:
          "Yes. Toggle between obsidian dark mode and crisp light mode from the header or Settings page at any time.",
      },
    ],
  },
  calculators: {
    guideTitle: "Fast, Accurate Online Calculators & Converters",
    sections: [
      {
        heading: "Instant Answers Without Spreadsheet Setup",
        content:
          "Quickly compute loan EMIs, percentages, discounts, BMI, age differences, reading times, and unit conversions using transparent formulas and instant numeric readouts tailored for desktop and mobile screens.",
      },
      {
        heading: "Transparent Math for Planning & Verification",
        content:
          "Adjust inputs live to compare scenarios—such as interest rate shifts, monthly payments, or percentage markups—so you can make informed financial, fitness, and study decisions with clear breakdowns.",
      },
    ],
    faqs: [
      {
        question: "Do calculators update automatically as I type?",
        answer:
          "Yes. Calculations run locally on each input change for instant side-by-side comparison.",
      },
      {
        question: "Are financial and health calculator results professional advice?",
        answer:
          "No. Calculators provide accurate mathematical estimates for planning and educational purposes—consult a qualified professional for formal financial or medical advice.",
      },
      {
        question: "Can I use unit converters offline after the page loads?",
        answer:
          "Yes. All conversion formulas run directly in JavaScript on your device without needing server calls.",
      },
    ],
  },
  security: {
    guideTitle: "Practical Security, Password & Verification Utilities",
    sections: [
      {
        heading: "Generate High-Entropy Credentials Locally",
        content:
          "Strong passwords and cryptographic hashes should always be generated on your own device using the browser's Web Crypto API. Never rely on remote servers that could log generated secrets or transmit them over the wire.",
      },
      {
        heading: "Verify File Integrity & Share Clean QR Codes",
        content:
          "Check file checksums, evaluate password strength entropy, and generate high-contrast static QR codes for Wi-Fi networks, URLs, and contact cards without tracking redirects or expiring links.",
      },
    ],
    faqs: [
      {
        question: "Are generated passwords transmitted over the internet?",
        answer:
          "No. Passwords are created locally inside your browser tab and are never sent to Krynn Tools or any third party.",
      },
      {
        question: "Do static QR codes created here expire?",
        answer:
          "No. Static QR codes encode your URL or text directly inside the image matrix, so they continue working permanently with no tracking fees.",
      },
      {
        question: "Why should I check password entropy?",
        answer:
          "Longer passwords with mixed character sets resist brute-force cracking exponentially better than short words with simple substitutions.",
      },
    ],
  },
  misc: {
    guideTitle: "Handy Everyday Digital Utilities & Generators",
    sections: [
      {
        heading: "Quick Tools for Decisions, Labels & Daily Tasks",
        content:
          "From random number generators, coin flips, and board-game dice rollers to barcode generators and quick converters, these lightweight utilities load instantly without clutter, popups, or mobile app installs.",
      },
      {
        heading: "Accessible Anywhere on Phone or Desktop",
        content:
          "Bookmark or pin the tools you reach for weekly so they appear right at the top of your personal workbench and inside the Cmd/Ctrl+K command palette.",
      },
    ],
    faqs: [
      {
        question: "Are random number, dice, and coin tools fairly randomized?",
        answer:
          "Yes. Results are generated freshly in your browser using modern JavaScript randomization for unbiased quick picks.",
      },
      {
        question: "Can I download generated barcodes for printing?",
        answer:
          "Yes. Supported barcode generators let you export clean vector or high-resolution image assets ready for labels and packaging.",
      },
      {
        question: "Do I need to install an extension or app?",
        answer:
          "No. Every utility works directly in any modern web browser with zero downloads.",
      },
    ],
  },
  "social-media": {
    guideTitle: "Social Media Sizing, Counters & Creator Utilities",
    sections: [
      {
        heading: "Hit Platform Limits & Aspect Ratios Every Time",
        content:
          "Each social platform enforces its own caption limits, bio character counts, hashtag conventions, and image dimensions. Prepare clean posts once using accurate counters and aspect-ratio resizers built for Instagram, X, LinkedIn, YouTube, and TikTok.",
      },
      {
        heading: "Publish Crisper Thumbnails & Graphics",
        content:
          "Combine social resizers with local image compression to keep thumbnails sharp while staying comfortably below platform upload size caps.",
      },
    ],
    faqs: [
      {
        question: "Are character limits kept up to date for major platforms?",
        answer:
          "Yes. Our counters include standard limits for X/Twitter, Instagram captions, LinkedIn posts, YouTube titles/descriptions, and meta descriptions.",
      },
      {
        question: "Will resizing images for Instagram or LinkedIn add watermarks?",
        answer:
          "Never. Exported images remain 100% clean, full resolution, and free of any branding.",
      },
      {
        question: "Can I switch directly between social image and text tools?",
        answer:
          "Yes. Every tool page includes a quick-switch bar along the top to jump straight to related utilities.",
      },
    ],
  },
  "ai-writing": {
    guideTitle: "Free Writing Assistants & Prompt Engineering Tools",
    sections: [
      {
        heading: "Draft, Polish & Improve Content Faster",
        content:
          "Jumpstart blog outlines, email drafts, product descriptions, social captions, and clearer rewrites with focused writing utilities designed for fast editing without bloated dashboards or mandatory subscriptions.",
      },
      {
        heading: "Clear Prompts Produce Better Results",
        content:
          "Combine structured prompt templates with tone controls, grammar checks, and word counters so your final copy stays concise, original, and tailored to your audience.",
      },
    ],
    faqs: [
      {
        question: "Do I need an account to use the AI writing utilities?",
        answer:
          "No signup is required to access the writing tools, prompt builders, and text polishers on Krynn Tools.",
      },
      {
        question: "Should I review and edit generated drafts before publishing?",
        answer:
          "Yes. Always review generated text for factual accuracy, brand voice, and originality before publishing.",
      },
      {
        question: "Can I pair writing tools with SEO and social counters?",
        answer:
          "Yes. Use the quick-switch bar or Cmd/Ctrl+K search to move seamlessly from drafting to word counting and meta-length checks.",
      },
    ],
  },
};
