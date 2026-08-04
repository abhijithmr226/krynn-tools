import { Link } from "wouter";
import KrynnLogo from "../common/KrynnLogo";
import TrustpilotBadge from "../TrustpilotBadge";
import { categories } from "@/lib/tools";

export default function Footer() {
  return (
    <footer className="footer-band pb-[calc(64px+env(safe-area-inset-bottom,0px))] md:pb-0">
      <div className="container-app py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2">
              <KrynnLogo height={30} />
            </Link>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-xs">
              100+ free online tools. PDF, Image, Text, Dev, Design, Calculators & More. Everything runs in your browser.
            </p>
            <div className="mt-4">
              <TrustpilotBadge height={20} />
            </div>
          </div>

          {/* Tools */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">Categories</h3>
            <ul className="space-y-2.5">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/${cat.slug}`} className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/#categories" className="text-xs font-semibold text-primary hover:underline">
                  View All Categories →
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">Company</h3>
            <ul className="space-y-2.5">
              <li><Link href="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">About Us</Link></li>
              <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Contact</Link></li>
              <li><Link href="/blog" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Blog</Link></li>
              <li><Link href="/trending-news" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Trending News</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">Legal</h3>
            <ul className="space-y-2.5">
              <li><Link href="/privacy-policy" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Privacy Policy</Link></li>
              <li><Link href="/terms-of-service" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Terms of Service</Link></li>
              <li><Link href="/cookie-policy" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Cookie Policy</Link></li>
              <li><Link href="/disclaimer" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Disclaimer</Link></li>
            </ul>
          </div>

          {/* Toolkits */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">Curated Toolkits</h3>
            <ul className="space-y-2.5">
              <li><Link href="/toolkit/best-ai-tools" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Best AI Tools</Link></li>
              <li><Link href="/toolkit/developer-toolkit" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Developer Toolkit</Link></li>
              <li><Link href="/toolkit/best-pdf-tools" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Best PDF Tools</Link></li>
              <li><Link href="/toolkit/best-seo-tools" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Best SEO Tools</Link></li>
              <li><Link href="/toolkit/designer-toolkit" className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200">Designer Toolkit</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 border-t border-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Krynn Tools. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="https://www.trustpilot.com/evaluate/krynntools.online" target="_blank" rel="noopener noreferrer" className="hover:text-[#00b67a] transition-colors">Trustpilot Reviews</a>
            <a href="https://linkedin.com/in/abhijithmr226" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">LinkedIn</a>
            <a href="https://instagram.com/krynnlabs" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">Instagram</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
