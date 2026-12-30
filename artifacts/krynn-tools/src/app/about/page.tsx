import { tools, categories } from "@/lib/tools";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
      <p className="mb-3 text-xs font-medium uppercase tracking-widest text-[var(--color-primary)]">About</p>
      <h1 className="mb-8 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--color-foreground)]">About Krynn Tools</h1>
      <div className="space-y-6 leading-relaxed text-[var(--color-muted-foreground)]">
        <p className="text-lg font-medium text-[var(--color-foreground)] leading-relaxed">
          Krynn Tools is an all-in-one suite of <span className="tabular-nums">{tools.length}</span> browser-native digital utilities built to empower students, software engineers, designers, remote workers, and businesses worldwide.
        </p>

        <h2 className="pt-2 text-xl font-semibold tracking-tight text-[var(--color-foreground)]">Our Story &amp; Mission</h2>
        <p>
          Founded with a vision to eliminate paywalls, intrusive downloads, and server file collection, Krynn Tools was engineered to provide instant, professional-grade online utilities accessible to everyone without friction.
        </p>
        <p>
          We believe that everyday software tasks—such as compressing a PDF for a job application, formatting JSON code, resizing an image, or generating secure passwords—should never require credit cards, email subscriptions, or uploading personal documents to unknown remote servers.
        </p>

        <h2 className="pt-2 text-xl font-semibold tracking-tight text-[var(--color-foreground)]">Our Technology Architecture</h2>
        <p>
          Krynn Tools is built on modern Web APIs, JavaScript WebAssembly (WASM), and client-side processing pipelines. When you use our PDF, image, text, developer, or calculation tools:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-sm">
          <li><strong className="text-[var(--color-foreground)]">In-Browser Execution:</strong> Your files are read and processed locally by your device&apos;s web browser engine.</li>
          <li><strong className="text-[var(--color-foreground)]">Zero Cloud Uploads:</strong> Sensitive financial records, medical documents, tax forms, or personal photos remain on your device.</li>
          <li><strong className="text-[var(--color-foreground)]">Fast Local Performance:</strong> Processing speed runs on your local CPU/GPU rather than network upload queues.</li>
        </ul>

        <h2 className="pt-2 text-xl font-semibold tracking-tight text-[var(--color-foreground)]">Our Tool Suite</h2>
        <p>We actively maintain <span className="tabular-nums">{tools.length}</span> free tools spanning <span className="tabular-nums">{categories.length}</span> core categories:</p>
        <div className="grid gap-3 sm:grid-cols-2 text-sm my-4">
          <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
            <strong className="text-[var(--color-foreground)]">PDF Utilities:</strong> Compress, merge, split, convert to Word/JPG, rotate, watermark, protect, and sign PDFs.
          </div>
          <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
            <strong className="text-[var(--color-foreground)]">Image Tools:</strong> Compress JPEG/PNG/WebP, remove backgrounds, upscale, crop, convert HEIC, and resize.
          </div>
          <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
            <strong className="text-[var(--color-foreground)]">Developer Utilities:</strong> Format JSON, encode/decode Base64, generate UUIDs, format SQL, test Regex, and calculate hashes.
          </div>
          <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
            <strong className="text-[var(--color-foreground)]">Security &amp; Privacy:</strong> High-entropy password generator, password strength analyzer, and custom QR code generator.
          </div>
        </div>

        <h2 className="pt-2 text-xl font-semibold tracking-tight text-[var(--color-foreground)]">Quality &amp; Editorial Standards</h2>
        <p>
          Every tool, calculator, and article published on Krynn Tools undergoes testing across modern browser engines (Chromium, Firefox, Safari) and mobile operating systems (iOS, Android) to guarantee usability, accessibility, fast load times, and structured metadata.
        </p>

        <h2 className="pt-2 text-xl font-semibold tracking-tight text-[var(--color-foreground)]">Contact &amp; Feedback</h2>
        <p>
          We welcome feedback, feature suggestions, bug reports, and partnership inquiries from our global community.
        </p>
        <ul className="list-disc pl-6 space-y-1 text-sm">
          <li><strong className="text-[var(--color-foreground)]">Email:</strong> <a href="mailto:contact@krynntools.online" className="text-[var(--color-primary)] hover:underline">contact@krynntools.online</a></li>
          <li><strong className="text-[var(--color-foreground)]">Trustpilot Reviews:</strong> <a href="https://www.trustpilot.com/review/krynntools.online" target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] hover:underline">Review us on Trustpilot</a></li>
          <li><strong className="text-[var(--color-foreground)]">Contact Form:</strong> <a href="/contact" className="text-[var(--color-primary)] hover:underline">Send a message online</a></li>
        </ul>
      </div>
    </div>
  );
}

