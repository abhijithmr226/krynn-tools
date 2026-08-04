import { Suspense, lazy, ComponentType, ReactNode, useEffect } from 'react';
import { Switch, Route, useParams, Router as WouterRouter, useLocation } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/lib/theme-provider';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CookieConsent from '@/components/CookieConsent';
import ErrorBoundary from '@/components/ErrorBoundary';
import { categories, tools } from '@/lib/tools';
import { blogPosts } from '@/lib/blog-data';
import KrynnIcon from '@/components/common/KrynnIcon';
import { Lightning } from '@phosphor-icons/react';

import HomePageComponent from './app/page';

const queryClient = new QueryClient();

const _BlogPage         = lazy(() => import('./app/blog/page'));
const _AboutPage        = lazy(() => import('./app/about/page'));
const _ContactPage      = lazy(() => import('./app/contact/page'));
const _PrivacyPage      = lazy(() => import('./app/privacy-policy/page'));
const _TermsPage        = lazy(() => import('./app/terms-of-service/page'));
const _CookiePolicyPage = lazy(() => import('./app/cookie-policy/page'));
const _DisclaimerPage   = lazy(() => import('./app/disclaimer/page'));
const _SearchPage       = lazy(() => import('./app/search/page'));
const _SettingsPage     = lazy(() => import('./app/settings/page'));
const _SlugPage         = lazy(() => import('./app/[slug]/page'));
const _TrendingNewsPage = lazy(() => import('./app/trending-news/page'));
const _NewsArticlePage = lazy(() => import('./app/trending-news/[slug]/page'));
const _ToolkitPage      = lazy(() => import('./app/toolkit/[slug]/page'));
const _BlogPostTemplate = lazy(() => import('./app/blog/BlogPostTemplate'));
const _ComparisonPage   = lazy(() => import('./app/comparison/ComparisonPage'));
const _ProgrammaticHubPage = lazy(() => import('./app/programmatic/ProgrammaticHubPage'));

const toolModules = import.meta.glob('./app/*/*/page.tsx') as Record<string, () => Promise<{ default: ComponentType<unknown> }>>;
const blogModules = import.meta.glob('./app/blog/*/page.tsx') as Record<string, () => Promise<{ default: ComponentType<unknown> }>>;
const newsModules = import.meta.glob('./app/trending-news/*/page.tsx') as Record<string, () => Promise<{ default: ComponentType<unknown> }>>;
const categoryModules = import.meta.glob('./app/*/page.tsx') as Record<string, () => Promise<{ default: ComponentType<unknown> }>>;

const lazyCache = new Map<string, ComponentType<unknown>>();

function getOrCreateLazy(key: string, modules: Record<string, () => Promise<{ default: ComponentType<unknown> }>>): ComponentType<unknown> | null {
  if (lazyCache.has(key)) return lazyCache.get(key)!;
  const loader = modules[key];
  if (!loader) return null;
  const C = lazy(loader);
  lazyCache.set(key, C);
  return C;
}

const PageSpinner = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="spinner" />
  </div>
);

const NotFoundPage = () => {
  useEffect(() => {
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, follow');
  }, []);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center px-6">
      <h1 className="text-6xl font-extrabold text-primary">404</h1>
      <p className="text-muted-foreground text-lg">Page not found</p>
      <a href="/" className="btn-primary mt-2">← Back to Home</a>
    </div>
  );
};

function LazyPage({ Page }: { Page: ComponentType<unknown> | null }) {
  if (!Page) return <NotFoundPage />;
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageSpinner />}>
        <Page />
      </Suspense>
    </ErrorBoundary>
  );
}

// ── SEO: Update document title, meta tags, and canonical tags on route change ──
function SeoUpdater() {
  const [pathname] = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const cleanPath = pathname.replace(/\/$/, '');
    const sanitizedPath = cleanPath === '' ? '/' : cleanPath;
    const canonicalUrl = `https://www.krynntools.online${sanitizedPath === '/' ? '' : sanitizedPath}`;
    
    const tool = tools.find(t => {
      const toolPath = `/${t.categorySlug}/${t.slug}`;
      return cleanPath === toolPath;
    });

    const blogPost = blogPosts.find(p => cleanPath === `/blog/${p.slug}`);

    const staticPageMap: Record<string, { title: string; desc: string }> = {
      '/': { title: 'Free Online Tools — PDF, Image, AI, Developer & More | Krynn Tools', desc: 'Krynn Tools — 140+ free online tools for PDF, image editing, AI writing, developer utilities, and more. No signup, no file upload, 100% private.' },
      '/blog': { title: 'Blog & Tutorials — Krynn Tools', desc: 'Tips, guides, and tutorials for getting the most out of free online tools.' },
      '/about': { title: 'About — Krynn Tools', desc: 'Learn about Krynn Tools — our mission to provide free, private, browser-based tools for everyone.' },
      '/contact': { title: 'Contact Us — Krynn Tools', desc: 'Get in touch with the Krynn Tools team.' },
      '/trending-news': { title: 'Trending Tech News — Krynn Tools', desc: 'Stay updated with the latest technology, AI, cybersecurity, and open source news. Updated every 6 hours.' },
      '/privacy-policy': { title: 'Privacy Policy — Krynn Tools', desc: 'Krynn Tools privacy policy: how we handle your data.' },
      '/terms-of-service': { title: 'Terms of Service — Krynn Tools', desc: 'Krynn Tools terms of service.' },
      '/cookie-policy': { title: 'Cookie Policy — Krynn Tools', desc: 'Understand how we use cookies and caching to speed up your local browser utility executions.' },
      '/disclaimer': { title: 'Disclaimer — Krynn Tools', desc: 'Disclaimer terms regarding calculations, conversions, and output files from Krynn Tools.' },
      '/ilovepdf-alternative': { title: 'Best Free iLovePDF Alternative 2026 — Krynn Tools', desc: 'Krynn Tools is the best free iLovePDF alternative. 20+ PDF tools, no file uploads, no sign-up, no rate limits. 100% private browser processing.' },
      '/smallpdf-alternative': { title: 'Best Free Smallpdf Alternative 2026 — Krynn Tools', desc: 'Tired of Smallpdf\'s 2-task/day limit? Krynn Tools offers unlimited free PDF tools with no uploads, no sign-up, and 100% privacy.' },
      '/grammarly-alternative': { title: 'Best Free Grammarly Alternative 2026 — Krynn Tools', desc: 'Looking for a free Grammarly alternative? Krynn Tools offers free AI grammar checking, paragraph writing, and rephrasing with zero sign-up.' },
      '/iloveimg-alternative': { title: 'Best Free iLoveIMG Alternative 2026 — Krynn Tools', desc: 'Krynn Tools is the best free iLoveIMG alternative. Compress PNG/JPG, remove backgrounds, and resize images 100% inside your browser.' },
      '/ezgif-alternative': { title: 'Best Free Ezgif Alternative 2026 — Krynn Tools', desc: 'The modern, ad-free Ezgif alternative. Convert image formats, crop graphics, and optimize WebP/PNG files locally without popups.' },
      '/pdf-candy-alternative': { title: 'Best Free PDF Candy Alternative 2026 — Krynn Tools', desc: 'Free PDF Candy alternative with 20+ PDF tools. Convert PDF to Word, compress, merge, and OCR PDF documents with zero task limits.' },
    };

    const staticPage = staticPageMap[cleanPath];
    const category = categories.find(c => cleanPath === `/${c.slug}`);

    // Blog post lookup (not duplicated from line 85)
    const resolvedBlogPost = blogPost ?? (() => {
      if (cleanPath.startsWith('/blog/')) {
        const slug = cleanPath.replace('/blog/', '');
        return blogPosts.find(p => p.slug === slug) ?? null;
      }
      return null;
    })()

    let title = 'Krynn Tools — 140+ Free Online Tools | PDF, Image, AI, Converter';
    let desc = '140+ free online tools — Compress PDF, Remove Background, Image Upscaler, Resume Builder, QR Code Generator, AI Writing Tools, and more. No signup required. Runs in your browser.';

    if (cleanPath.startsWith('/trending-news/')) {
      const slug = cleanPath.replace('/trending-news/', '');
      title = `${slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} — Trending News | Krynn Tools`;
      desc = `Read the latest trending tech news story. Stay updated with technology, AI, and cybersecurity news from trusted sources.`;
    } else if (resolvedBlogPost) {
      title = resolvedBlogPost.title;
      desc = resolvedBlogPost.description;
    } else if (staticPage) {
      title = staticPage.title;
      desc = staticPage.desc;
    } else if (tool) {
      title = tool.seoTitle || `${tool.name} Online Free — No Signup | Krynn Tools`;
      desc = tool.seoDescription || `${tool.description} Free, fast, and private — runs entirely in your browser. No signup, no watermark, no file size limits. Try it now!`;
    } else if (category) {
      title = `${category.name} Online Free — No Signup Required | Krynn Tools`;
      desc = `Free online ${category.name.toLowerCase()} — ${category.description} 100% free, no signup, no watermark. All tools run in your browser for instant & private results.`;
    }

    // Update document title
    document.title = title;

    // Update standard meta description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);

    // Reset robots meta if not 404
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta && robotsMeta.getAttribute('content') === 'noindex, follow') {
      robotsMeta.setAttribute('content', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
    }

    // Update OpenGraph meta tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', desc);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);

    const ogImage = document.querySelector('meta[property="og:image"]');
    if (ogImage) ogImage.setAttribute('content', `https://www.krynntools.online/logo.png`);

    // Update Twitter meta tags
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', title);

    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', desc);

    const twImage = document.querySelector('meta[name="twitter:image"]');
    if (twImage) twImage.setAttribute('content', `https://www.krynntools.online/logo.png`);

    // Dynamically insert/update Canonical link tag with sanitized clean URL
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // Update hreflang
    let hrefLang = document.querySelector('link[rel="alternate"][hreflang="en"]');
    if (!hrefLang) {
      hrefLang = document.createElement('link');
      hrefLang.setAttribute('rel', 'alternate');
      hrefLang.setAttribute('hreflang', 'en');
      document.head.appendChild(hrefLang);
    }
    hrefLang.setAttribute('href', canonicalUrl);

    // Update hreflang x-default
    let hrefLangDefault = document.querySelector('link[rel="alternate"][hreflang="x-default"]');
    if (!hrefLangDefault) {
      hrefLangDefault = document.createElement('link');
      hrefLangDefault.setAttribute('rel', 'alternate');
      hrefLangDefault.setAttribute('hreflang', 'x-default');
      document.head.appendChild(hrefLangDefault);
    }
    hrefLangDefault.setAttribute('href', canonicalUrl);
  }, [pathname]);

  return null;
}

function HomePage()         { return <HomePageComponent />; }
function BlogPage()         { return <LazyPage Page={_BlogPage} />; }
function AboutPage()        { return <LazyPage Page={_AboutPage} />; }
function ContactPage()      { return <LazyPage Page={_ContactPage} />; }
function PrivacyPage()      { return <LazyPage Page={_PrivacyPage} />; }
function TermsPage()        { return <LazyPage Page={_TermsPage} />; }
function CookiePolicyPage() { return <LazyPage Page={_CookiePolicyPage} />; }
function DisclaimerPage()   { return <LazyPage Page={_DisclaimerPage} />; }
function SettingsPage()    { return <LazyPage Page={_SettingsPage} />; }
function SearchPage()     { return <LazyPage Page={_SearchPage} />; }
function TrendingNewsPage(){ return <LazyPage Page={_TrendingNewsPage} />; }

function NewsArticleRoute() {
  const { slug } = useParams<{ slug: string }>();
  const Page = getOrCreateLazy(`./app/trending-news/${slug}/page.tsx`, newsModules);
  return <LazyPage Page={Page ?? _NewsArticlePage} />;
}

function BlogPostRoute() {
  const { slug } = useParams<{ slug: string }>();
  const Page = getOrCreateLazy(`./app/blog/${slug}/page.tsx`, blogModules);
  return <LazyPage Page={Page ?? _BlogPostTemplate} />;
}

function ToolkitRoute() {
  return <LazyPage Page={_ToolkitPage} />;
}

function ProgrammaticRoute() {
  return <LazyPage Page={_ProgrammaticHubPage} />;
}

function ToolRoute() {
  const { category, tool } = useParams<{ category: string; tool: string }>();
  const Page = getOrCreateLazy(`./app/${category}/${tool}/page.tsx`, toolModules);
  return <LazyPage Page={Page} />;
}

const comparisonSlugs = new Set([
  "ilovepdf-alternative", "smallpdf-alternative", "pdf24-alternative",
  "tinypng-alternative", "removebg-alternative", "heic-converter-alternative",
  "grammarly-alternative", "iloveimg-alternative", "ezgif-alternative", "pdf-candy-alternative"
]);

function CategoryOrSlugRoute() {
  const params = useParams<{ slug?: string }>();
  const slug = params?.slug;
  if (slug && comparisonSlugs.has(slug)) {
    return <LazyPage Page={_ComparisonPage} />;
  }
  const specificKey = `./app/${slug}/page.tsx`;
  const specificPage = getOrCreateLazy(specificKey, categoryModules);
  return <LazyPage Page={specificPage ?? _SlugPage} />;
}

function AppLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <SeoUpdater />
      <Header />
      <main className="min-h-[calc(100vh-4rem)] pb-[calc(72px+env(safe-area-inset-bottom,0px))] md:pb-0">
        {children}
      </main>
      <Footer />
      <CookieConsent />
    </ThemeProvider>
  );
}

function AppRouter() {
  return (
    <AppLayout>
      <ErrorBoundary>
        <Switch>
          <Route path="/"                 component={HomePage} />
          <Route path="/blog"             component={BlogPage} />
          <Route path="/blog/:slug"       component={BlogPostRoute} />
          <Route path="/toolkit/:slug"    component={ToolkitRoute} />
          <Route path="/convert/:slug"    component={ProgrammaticRoute} />
          <Route path="/generators/:slug" component={ProgrammaticRoute} />
          <Route path="/calculators/:slug" component={ProgrammaticRoute} />
          <Route path="/css/:slug"        component={ProgrammaticRoute} />
          <Route path="/prompts/:slug"    component={ProgrammaticRoute} />
          <Route path="/about"            component={AboutPage} />
          <Route path="/contact"          component={ContactPage} />
          <Route path="/privacy-policy"   component={PrivacyPage} />
          <Route path="/terms-of-service" component={TermsPage} />
          <Route path="/cookie-policy"    component={CookiePolicyPage} />
          <Route path="/disclaimer"       component={DisclaimerPage} />
          <Route path="/settings"         component={SettingsPage} />
          <Route path="/search"          component={SearchPage} />
          <Route path="/trending-news"   component={TrendingNewsPage} />
          <Route path="/trending-news/:slug" component={NewsArticleRoute} />
          <Route path="/:category/:tool"  component={ToolRoute} />
          <Route path="/:slug"            component={CategoryOrSlugRoute} />
          <Route component={NotFoundPage} />
        </Switch>
      </ErrorBoundary>
    </AppLayout>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <AppRouter />
      </WouterRouter>
    </QueryClientProvider>
  );
}
