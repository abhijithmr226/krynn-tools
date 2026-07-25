
export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="mb-8 text-3xl sm:text-4xl font-extrabold text-[var(--color-foreground)]">About Krynn Tools</h1>
      <div className="prose max-w-none text-[var(--color-muted-foreground)] space-y-6 leading-relaxed">
        <p className="text-lg font-medium text-[var(--color-foreground)]">
          Krynn Tools is an all-in-one suite of 140+ browser-native digital utilities built to empower students, software engineers, designers, remote workers, and businesses worldwide.
        </p>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">Our Story & Mission</h2>
        <p>
          Founded with a vision to eliminate paywalls, intrusive downloads, and server file collection, Krynn Tools was engineered to provide instant, professional-grade online utilities accessible to everyone without friction.
        </p>
        <p>
          We believe that everyday software tasks—such as compressing a PDF for a job application, formatting JSON code, resizing an image, or generating secure passwords—should never require credit cards, email subscriptions, or uploading personal documents to unknown remote servers.
        </p>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">Our Technology Architecture</h2>
        <p>
          Krynn Tools is built on modern Web APIs, JavaScript WebAssembly (WASM), and client-side processing pipelines. When you use our PDF, image, text, developer, or calculation tools:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-sm">
          <li><strong>100% In-Browser Execution:</strong> Your files are read and processed locally by your device&apos;s Web browser engine.</li>
          <li><strong>Zero Cloud Uploads:</strong> Sensitive financial records, medical documents, tax forms, or personal photos remain isolated on your local hard drive.</li>
          <li><strong>Blazing Fast Performance:</strong> Processing speed is governed by local CPU/GPU capability rather than slow network upload queues.</li>
        </ul>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">Our Tool Suite</h2>
        <p>We actively maintain over 140 free tools spanning 10 core categories:</p>
        <div className="grid gap-3 sm:grid-cols-2 text-sm my-4">
          <div className="p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
            <strong className="text-[var(--color-foreground)]">PDF Utilities:</strong> Compress, merge, split, convert to Word/JPG, rotate, watermark, protect, and sign PDFs.
          </div>
          <div className="p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
            <strong className="text-[var(--color-foreground)]">Image Tools:</strong> Compress JPEG/PNG/WebP, remove backgrounds, upscale, crop, convert HEIC, and resize.
          </div>
          <div className="p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
            <strong className="text-[var(--color-foreground)]">Developer Utilities:</strong> Format JSON, encode/decode Base64, generate UUIDs, format SQL, test Regex, and calculate hashes.
          </div>
          <div className="p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
            <strong className="text-[var(--color-foreground)]">Security & Privacy:</strong> High-entropy password generator, password strength analyzer, and custom QR code generator.
          </div>
        </div>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">Quality & Editorial Standards</h2>
        <p>
          Every tool, calculator, and article published on Krynn Tools undergoes rigorous testing across browser engines (Chromium, Firefox, Safari) and mobile operating systems (iOS, Android). We adhere to Webmaster Quality Guidelines to guarantee high usability, accessibility, fast load times, and structured Schema metadata.
        </p>

        <h2 className="text-xl font-bold text-[var(--color-foreground)]">Contact & Feedback</h2>
        <p>
          We welcome feedback, feature suggestions, bug reports, and partnership inquiries from our global community.
        </p>
        <ul className="list-disc pl-6 space-y-1 text-sm">
          <li><strong>Email:</strong> <a href="mailto:contact@krynntools.online" className="text-[var(--color-primary)] underline">contact@krynntools.online</a></li>
          <li><strong>Trustpilot Reviews:</strong> <a href="https://www.trustpilot.com/review/krynntools.online" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] underline">Review us on Trustpilot</a></li>
          <li><strong>Contact Form:</strong> <a href="/contact" className="text-[var(--color-primary)] underline">Send a message online</a></li>
        </ul>
      </div>
    </div>
  );
}

