export interface CategorySEO {
  guideTitle: string;
  sections: Array<{
    heading: string;
    content: string;
  }>;
  faqs: Array<{
    question: string;
    answer: string;
  }>;
}

export const categorySeoData: Record<string, CategorySEO> = {
  pdf: {
    guideTitle: "Free Online PDF Tools — No Upload, No Signup, No Limits",
    sections: [
      {
        heading: "Compress, Merge, Split, and Convert PDFs Without Uploading",
        content: "Krynn Tools offers 20+ free PDF tools that run entirely in your browser. Compress PDF without uploading to a server, merge PDF files online with no watermark, split PDF pages without sending your document anywhere, and convert PDF to JPG without email required. Your files never leave your device — unlike Smallpdf, iLovePDF, or Adobe Acrobat online which process everything on remote servers."
      },
      {
        heading: "How to Compress PDF Without Losing Quality — Free & Private",
        content: "Need to reduce PDF file size for an email attachment but worried about quality? Our PDF compressor runs client-side using pdf-lib. Choose your compression level — low preserves near-original quality, medium is ideal for attachments, and high maximizes space savings. Unlike Smallpdf which limits free users to 2 compressions per day, Krynn Tools offers unlimited compression with no file size caps."
      },
      {
        heading: "Merge PDF Files Without Watermark — Best Free Alternative",
        content: "Tired of PDF mergers that plaster watermarks on your documents until you pay? Our merge PDF tool combines multiple files into one with zero branding added. Arrange pages in any order, merge as many files as you need, and download a clean unmarked document. It works as a free alternative to iLovePDF, Smallpdf, and Adobe Acrobat — with the added benefit of no server uploads."
      },
      {
        heading: "Convert PDF to Word, JPG, and Excel for Free",
        content: "Extract content from PDFs without losing formatting. Our PDF to Word converter preserves layout, tables, and images for editing in Microsoft Word. Convert PDF to JPG to extract each page as a high-resolution image. For data-heavy documents, use the PDF to Excel converter to turn tables into editable spreadsheets. All conversions happen in-browser."
      },
      {
        heading: "Protect PDF with Password — AES-256 Encryption, No Upload",
        content: "Add password protection to sensitive PDF documents using AES-256 encryption — the same standard used by banks. Set permissions to restrict printing, copying, or editing. Unlike online tools that require uploading your document to decrypt later, Krynn Tools encrypts and decrypts everything locally. Your password and file never leave your browser."
      }
    ],
    faqs: [
      {
        question: "Is it safe to compress PDF online?",
        answer: "Only if the tool processes files client-side. Most online compressors upload to a server, creating a copy of your document. Krynn Tools compresses everything in your browser using pdf-lib — your file never leaves your device."
      },
      {
        question: "Do you add a watermark to merged PDFs?",
        answer: "No. Unlike many free PDF mergers that add a 'Powered by' watermark or force a Pro upgrade, our tool outputs a clean, unmarked document every time."
      },
      {
        question: "How is this different from Smallpdf or iLovePDF?",
        answer: "Smallpdf limits free users to 2 compressions per day with file size caps, and both services upload your files to their servers. Krynn Tools has no daily limits, no file size caps (browser RAM permitting), and your documents never leave your computer."
      },
      {
        question: "Can I sign a PDF online without paying for Adobe Acrobat?",
        answer: "Absolutely. Our Sign PDF tool lets you draw, type, or upload a signature, position it on any page, and download the signed PDF. Legally valid under ESIGN and eIDAS regulations."
      },
      {
        question: "What is the best free alternative to Adobe Acrobat for PDF editing?",
        answer: "Krynn Tools is a strong free alternative to Adobe Acrobat for common PDF tasks: compressing, merging, splitting, rotating, protecting, unlocking, signing, and converting between formats. All tools are free, require no signup, and process files locally in your browser."
      }
    ]
  },
  image: {
    guideTitle: "Free Online Image Tools — Compress, Convert, Resize in Browser",
    sections: [
      {
        heading: "Compress Images Without Uploading to a Server",
        content: "Heavy images slow down websites and clog email attachments. Our image compressor shrinks JPEG, PNG, and WebP files using your browser's Canvas API — no server upload needed. Unlike TinyPNG, Compressor.io, or Canva which process files on remote servers, Krynn Tools keeps your photos on your device. Choose lossy compression for maximum size reduction or lossless optimization to preserve every pixel."
      },
      {
        heading: "Convert HEIC to JPG on Windows Without Buying Software",
        content: "Windows doesn't natively support Apple's HEIC photo format unless you purchase the HEIF Image Extensions. Krynn Tools converts HEIC to JPG entirely in your browser using the built-in HEIC decoding capabilities of modern browsers. Batch convert multiple iPhone photos at once, preserve EXIF data (date, GPS, camera settings), and download JPG or PNG versions that work everywhere."
      },
      {
        heading: "Resize Images for LinkedIn, Instagram, and Etsy — Free Presets",
        content: "Every social platform has its own ideal image dimensions. LinkedIn banners need 1584x396 px, Instagram Stories require 1080x1920 px, and Etsy product photos have specific ratio requirements. Our image resizer includes social media presets so you don't need to look up dimensions. The aspect ratio lock prevents distortion, and since everything is client-side, your product photos and designs stay private."
      },
      {
        heading: "Remove Background from Photos Free — No Watermark",
        content: "Extract subjects from photos with AI-powered background removal. Get transparent PNG cutouts ready for design projects, product listings, or profile pictures. Unlike Remove.bg which charges for high-resolution exports and adds watermarks on free tier, our tool outputs clean transparent images with no branding. Processing happens locally — your photos are never uploaded."
      },
      {
        heading: "Convert WebP, SVG, AVIF, and PSD Files for Free",
        content: "Modern image formats like WebP and AVIF offer better compression but aren't universally supported. Convert WebP to PNG or JPG for compatibility, rasterize SVG vector graphics to PNG at any resolution, and open Photoshop PSD files without owning Photoshop. All format conversions run client-side with no file size limits."
      }
    ],
    faqs: [
      {
        question: "Is my photo uploaded during compression or conversion?",
        answer: "No. All image processing — compression, conversion, resizing, background removal — runs in your browser using the HTML5 Canvas API. Your photos never leave your device."
      },
      {
        question: "How do I open HEIC files on Windows without paying?",
        answer: "Use our HEIC Converter. Drag your iPhone photos into the tool, choose JPG or PNG output, and download converted files. No Microsoft Store purchase needed — everything runs in your browser."
      },
      {
        question: "What size should a LinkedIn banner be in 2026?",
        answer: "LinkedIn banner/cover images should be 1584 x 396 pixels, with a maximum file size of 8MB. The safe zone for text and logos is the center 1152 x 288 area."
      },
      {
        question: "Does Krynn Tools add a watermark to background removal?",
        answer: "No. Unlike Remove.bg which adds watermarks on free exports, our background remover outputs clean transparent PNG files with no branding or watermarks."
      },
      {
        question: "Can I resize images in bulk?",
        answer: "Yes, you can batch process multiple images at once. Each image is resized individually in your browser, maintaining privacy since nothing is uploaded."
      }
    ]
  },
  dev: {
    guideTitle: "Free Developer Tools — JSON, Base64, Regex, Hash, All Client-Side",
    sections: [
      {
        heading: "JSON Formatter and Validator — No Server Upload Required",
        content: "Working with API payloads, configuration files, or JWTs? Our JSON formatter prettifies minified JSON with customizable indentation and catches syntax errors with line-number precision. Unlike JSONLint.com or JSONFormatter.org which send your data to servers, this tool processes entirely in your browser. Format sensitive payloads containing API keys or credentials without privacy concerns."
      },
      {
        heading: "Base64 Encode/Decode, URL Encode, and HTML Entities — Free Tools",
        content: "Encode binary data to Base64 strings for data URIs, decode Base64 to inspect payloads, URL-encode query parameters for HTTP requests, and convert HTML special characters to entities. All operations are instant and client-side — no tracking, no logging, no server calls."
      },
      {
        heading: "Hash Generator: MD5, SHA-256, Bcrypt, HMAC — Client-Side",
        content: "Generate cryptographic hashes for data integrity verification, password storage, or API authentication. Our SHA-256 generator, MD5 generator, Bcrypt hash generator, and HMAC generator all run in your browser using the Web Crypto API. No data is sent to any server — critical when hashing sensitive strings or testing authentication flows."
      },
      {
        heading: "Regex Tester, JWT Decoder, and UUID Generator for Developers",
        content: "Debug regular expressions with real-time matching and capture group highlighting. Decode JSON Web Tokens to inspect header, payload, and signature claims without sending tokens to third-party services. Generate v4 UUIDs using cryptographically secure random number generation for database keys and API identifiers."
      },
      {
        heading: "SQL Formatter, YAML to JSON, and XML Tools for API Work",
        content: "Format raw SQL statements for readability, convert YAML configuration files to JSON for programmatic use, or transform XML documents to JSON for API testing. All transformations happen client-side with instant results, making them ideal for quick debugging sessions."
      }
    ],
    faqs: [
      {
        question: "Is it safe to paste API keys into an online JSON formatter?",
        answer: "Only if the tool processes client-side. This JSON formatter runs entirely in your browser — your data is never transmitted, stored, or logged. You can safely format payloads containing secrets."
      },
      {
        question: "How do I minify JavaScript for production?",
        answer: "Use our JS Minifier tool. Paste your JavaScript code, click Minify, and get a compressed version with comments and whitespace removed. All processing is local — no upload needed."
      },
      {
        question: "What is the difference between SHA-256 and MD5?",
        answer: "SHA-256 produces a 256-bit hash and is cryptographically secure for modern use. MD5 produces a 128-bit hash but has known collision vulnerabilities — it should not be used for security-sensitive applications."
      },
      {
        question: "Can I decode a JWT without sending it to a server?",
        answer: "Yes. Our JWT Decoder decodes the header and payload locally in your browser using JavaScript. The token never leaves your device, making it safe for debugging authentication tokens."
      },
      {
        question: "How do I format JSON in VS Code vs a browser tool?",
        answer: "VS Code can format JSON with built-in tools or extensions, but sometimes you need a quick check on another machine or want to share formatted output. Our browser-based formatter works anywhere without setup."
      }
    ]
  },
  text: {
    guideTitle: "Free Online Text Tools — Word Counter, Case Converter, Diff Checker",
    sections: [
      {
        heading: "Word Counter Without Leaving Your Browser",
        content: "Track word counts for essays, articles, social media posts, or meta descriptions. Our word counter calculates total words, characters, sentences, paragraphs, and estimated reading time in real-time. Unlike online word counters that require pasting into a form that phones home, everything runs client-side with no data transmission."
      },
      {
        heading: "Remove Duplicate Lines, Sort Text, and Clean Up Lists",
        content: "Clean up messy data exports by removing duplicate lines, sorting alphabetically or numerically, and stripping extra whitespace. These tools are essential for preparing mailing lists, cleaning CSV exports, and normalizing text for data processing."
      },
      {
        heading: "Case Converter for Developers and Writers — Free No Signup",
        content: "Convert text between uppercase, lowercase, title case, sentence case, and camelCase instantly. Particularly useful for developers converting database field names to API response formats, or writers reformatting headlines for different platforms."
      }
    ],
    faqs: [
      {
        question: "How do I count words in a PDF online?",
        answer: "Use our Word Counter tool. Paste the text extracted from your PDF, or use our PDF to Text converter first, then paste the result into the word counter. All processing is client-side."
      },
      {
        question: "What is the character limit for a Google meta description?",
        answer: "Google typically displays 150-160 characters for meta descriptions. Our Character Counter tool can help you stay within limits."
      }
    ]
  },
  security: {
    guideTitle: "Free Security Tools — Password Generator, Hash Generator, SSL Checker",
    sections: [
      {
        heading: "Generate Secure Passwords Without a Server — Client-Side Only",
        content: "Create cryptographically strong passwords with custom length, character types (uppercase, lowercase, numbers, symbols), and exclusion rules. Unlike online password generators that may send your generated passwords over the network, Krynn Tools uses the browser's Crypto API to generate everything locally. Your passwords are never transmitted, logged, or stored."
      },
      {
        heading: "Password Strength Checker with Entropy Analysis",
        content: "Test password strength with real-time feedback on entropy, character diversity, common pattern detection, and estimated crack time. The analysis runs entirely in your browser — even your test password never leaves your device. Useful for developers evaluating password policies or users checking their own credentials."
      },
      {
        heading: "Hash Generator: MD5, SHA-256, Bcrypt — All Client-Side",
        content: "Generate cryptographic hashes for data integrity verification, password hashing, or API authentication. Our hash tools use the Web Crypto API and run entirely in your browser — no server calls, no data logging, complete privacy."
      }
    ],
    faqs: [
      {
        question: "Is it safe to generate passwords online?",
        answer: "On Krynn Tools, yes. The password generator operates entirely client-side using the browser's crypto.getRandomValues() API. No data is sent to any server."
      },
      {
        question: "How is password strength calculated?",
        answer: "Password strength is calculated based on entropy (bits of uncertainty), length, character diversity, and common pattern detection. Higher entropy means harder to crack."
      },
      {
        question: "What is the strongest password length?",
        answer: "For most purposes, a 12-16 character password with a mix of uppercase, lowercase, numbers, and symbols provides strong security. Our generator defaults to 16 characters."
      }
    ]
  },
  design: {
    guideTitle: "Free Web Design Tools — CSS Gradient, Box Shadow, Color Palette Generators",
    sections: [
      {
        heading: "CSS Gradient Generator — Copy-Paste Ready Code",
        content: "Create beautiful linear, radial, and conic CSS gradients with our visual editor. Pick colors, adjust stops, rotate angles, and copy the cross-browser CSS code instantly. Unlike other gradient generators that clutter your workflow with ads and signups, this tool is clean, free, and requires no account."
      },
      {
        heading: "Box Shadow Generator for Modern UI Design",
        content: "Design custom box shadows with real-time preview. Control X/Y offsets, blur radius, spread radius, color, and opacity. Copy the CSS code ready for your project. Perfect for creating elevation layers, cards, and buttons without trial-and-error coding."
      },
      {
        heading: "Color Palette Generator from Images",
        content: "Upload any image and extract its dominant colors into a harmonious palette. Get HEX, RGB, and HSL values for each color. Useful for building brand color schemes from inspiration images, photographs, or existing designs."
      },
      {
        heading: "Glassmorphism Generator, Contrast Checker, and More",
        content: "Design modern UI with our glassmorphism generator (frosted glass effect with backdrop-filter CSS), check contrast ratios for WCAG compliance, generate border-radius values for buttons and cards, and create SVG placeholders for lazy-loading images."
      }
    ],
    faqs: [
      {
        question: "How do I create a gradient background in CSS?",
        answer: "Use the CSS Gradient Generator to pick colors and angle visually, then copy the generated code. The syntax is: background: linear-gradient(direction, color1 stop%, color2 stop%)."
      },
      {
        question: "What is glassmorphism in CSS?",
        answer: "Glassmorphism is a design trend that creates a frosted glass effect using background blur, transparency, and layered shadows. Use our generator to get the right CSS combination."
      },
      {
        question: "How do I center a div with CSS?",
        answer: "The modern way is using Flexbox: set display: flex; justify-content: center; align-items: center; on the parent container. Our CSS centering guide provides all the patterns."
      }
    ]
  },
  calculators: {
    guideTitle: "Free Online Calculators — BMI, Percentage, Date, Tip, Salary Tools",
    sections: [
      {
        heading: "Hourly Paycheck Calculator for Freelancers",
        content: "Calculate your true hourly take-home pay as a freelancer. Our calculator factors in self-employment tax (~15.3%), income tax brackets, deductions, and billable hours to show what actually hits your bank account. Unlike payroll calculators designed for W-2 employees, this one handles Schedule C, quarterly estimated taxes, and business expense deductions."
      },
      {
        heading: "Date Calculator, Age Calculator, and Time Duration Tools",
        content: "Calculate the exact difference between two dates in years, months, and days. Determine your precise age down to the day. Find the duration between two times for project planning, billing, or scheduling."
      },
      {
        heading: "Percentage Calculator, Discount Calculator, and Tip Splitter",
        content: "Quick percentage calculations for discounts, tips, and markups. Our tip calculator splits the bill between any number of people. The discount calculator shows both the dollar savings and final price after any percentage off."
      }
    ],
    faqs: [
      {
        question: "How do I calculate my hourly rate as a freelancer?",
        answer: "Take your desired annual salary, add self-employment tax (15.3%), add income tax, and divide by billable hours per year (typically 1,500-2,000). Our hourly paycheck calculator does this automatically."
      },
      {
        question: "How is BMI calculated?",
        answer: "Body Mass Index is calculated by dividing weight in kilograms by the square of height in meters. The result categorizes body weight as underweight, normal, overweight, or obese."
      }
    ]
  },
  "social-media": {
    guideTitle: "Free Social Media Tools — Image Resizer, Hashtag Generator, Formatter",
    sections: [
      {
        heading: "Social Media Image Sizes 2026 — LinkedIn, Instagram, TikTok, Twitter",
        content: "Every platform updates its image dimensions regularly. Our image resizer includes up-to-date presets for LinkedIn banners (1584x396), Instagram posts (1080x1080), Instagram Stories (1080x1920), TikTok videos (1080x1920), Twitter/X headers (1500x500), and Facebook covers (851x315). Resize any image to the exact dimensions without looking up sizes."
      },
      {
        heading: "LinkedIn Post Formatter with Bullet Points and Bold Text",
        content: "LinkedIn's editor doesn't support rich formatting. Our post formatter lets you compose LinkedIn posts with bullet points, numbered lists, bold text, and line breaks, then copy the formatted version ready to paste into LinkedIn. No more manually adding emojis as bullet points."
      },
      {
        heading: "Character Counter for Twitter, Instagram, and LinkedIn",
        content: "Each platform has different character limits. Our social media character counter tracks length for Twitter (280), Instagram captions (2,200), LinkedIn posts (3,000), and Facebook (63,206). See real-time countdown to avoid truncation."
      }
    ],
    faqs: [
      {
        question: "What size should a LinkedIn banner be?",
        answer: "LinkedIn banner images should be 1584 x 396 pixels (2:1 aspect ratio). The safe text area is the center 1152 x 288 pixel region to avoid being cut off on mobile."
      },
      {
        question: "How do I add bullet points to a LinkedIn post?",
        answer: "Use our LinkedIn Post Formatter. Type your content, add bullet points and formatting, then copy the formatted text and paste it into LinkedIn's composer."
      }
    ]
  },
  "ai-writing": {
    guideTitle: "Free AI Writing Tools — Paraphrase, Summarize, Generate Content",
    sections: [
      {
        heading: "Free Alternative to Jasper AI and Copy.ai for Blog Posts",
        content: "Need AI writing assistance without paying $39+/month for Jasper or Copy.ai? Our free AI writing tools generate blog post outlines, introductions, product descriptions, and social media captions. Unlike paid alternatives, there are no credit limits, no signup requirements, and no paywalls. Generate as much content as you need."
      },
      {
        heading: "Paragraph Rewriter and Sentence Expander — No Signup",
        content: "Rewrite paragraphs to change tone, improve clarity, or avoid plagiarism without changing meaning. Our sentence expander takes a short statement and develops it into a full paragraph. Both tools work without an account — useful for students, bloggers, and content creators who need quick rewrites."
      },
      {
        heading: "Text Summarizer for Long Articles and Research Papers",
        content: "Summarize long articles, research papers, or news stories into concise bullet points or short paragraphs. Extract the key information without reading the entire document. All processing happens in your browser when possible, keeping your reading material private."
      },
      {
        heading: "QuillBot Alternative Without Signup for Paraphrasing",
        content: "Looking for a QuillBot alternative that doesn't require creating an account? Our paraphrasing tool lets you rewrite text immediately without any registration. Choose between standard and fluent modes, and copy the rewritten version directly."
      }
    ],
    faqs: [
      {
        question: "How is this different from Jasper AI or Copy.ai?",
        answer: "Jasper AI and Copy.ai charge monthly fees ($39-49+) and limit word counts. Krynn Tools provides free AI writing assistance with no signup, no credit system, and no paywalls."
      },
      {
        question: "Can I paraphrase text without changing the meaning?",
        answer: "Yes. Our paraphrasing tool preserves the original meaning while changing sentence structure, word choice, and phrasing. Choose 'Standard' mode for balanced rewriting or 'Fluent' for more natural output."
      },
      {
        question: "Is there a limit on how much text I can summarize?",
        answer: "No. You can summarize articles, documents, or any text content without limits. There are no daily caps or character restrictions."
      }
    ]
  },
  misc: {
    guideTitle: "Free Utility Tools — QR Code, Barcode, Random Number, Timestamp",
    sections: [
      {
        heading: "Generate QR Codes and Barcodes Free — No Expiration",
        content: "Create static QR codes for URLs, contact information, WiFi credentials, or plain text. Unlike many QR generators that add tracking or expiration dates, our codes are permanent, self-contained, and free. Also generate EAN-13, Code 128, and other barcode formats."
      },
      {
        heading: "Random Number Generator for Giveaways, Games, and Testing",
        content: "Generate cryptographically secure random numbers within custom ranges. Perfect for contest winners, game mechanics, statistical sampling, or lottery-style draws. Use the crypto.getRandomValues() API for true randomness."
      }
    ],
    faqs: [
      {
        question: "Do your QR codes expire?",
        answer: "No. Our QR Code Generator creates static QR codes that contain your URL or text directly in the code. They work forever with no expiration or tracking."
      }
    ]
  }
};
