import { Suspense, lazy, ComponentType, ReactNode, useEffect } from 'react';
import { Switch, Route, useParams, Router as WouterRouter, useLocation } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/lib/theme-provider';
import { WorkspaceProvider, useWorkspace } from '@/lib/workspace-store';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CookieConsent from '@/components/CookieConsent';
import { OfflineIndicator } from '@/components/common/OfflineIndicator';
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

function setMetaTag(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLinkTag(selector: string, rel: string, href: string, extra?: Record<string, string>) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (extra) {
      Object.entries(extra).forEach(([k, v]) => el!.setAttribute(k, v));
    }
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

// ── SEO: Update document title, meta tags, social cards, robots, and canonical on route change ──
function SeoUpdater() {
  const [pathname] = useLocation();
  const { recordVisit, setFocusMode } = useWorkspace();

  useEffect(() => {
    window.scrollTo(0, 0);
    setFocusMode(false);
    const cleanPath = pathname.replace(/\/$/, '');
    const sanitizedPath = cleanPath === '' ? '/' : cleanPath;
    const canonicalUrl = `https://www.krynntools.online${sanitizedPath === '/' ? '' : sanitizedPath}`;
    const hasSearchQuery = sanitizedPath === '/search' && typeof window !== 'undefined' && window.location.search.includes('q=');

    const tool = tools.find(t => cleanPath === `/${t.categorySlug}/${t.slug}`);
    if (tool) {
      recordVisit(tool.categorySlug, tool.slug);
    }

    const blogPost = cleanPath.startsWith('/blog/')
      ? blogPosts.find(p => cleanPath === `/blog/${p.slug}`) ?? null
      : null;

    const staticPageMap: Record<string, { title: string; desc: string; keywords?: string; noindex?: boolean }> = {
      '/': {
        title: `Krynn Tools — ${tools.length} Free Online PDF, Image & Dev Tools`,
        desc: `Use ${tools.length} free online tools for PDF, image editing, JSON, regex, calculators, and AI writing. Private in-browser processing with no signup or limits.`,
        keywords: 'free online tools, PDF compressor, merge PDF, image compressor, remove background, JSON formatter, regex tester, JWT decoder, QR code generator',
      },
      '/search': {
        title: `Browse All ${tools.length} Free Online Tools — Krynn Tools`,
        desc: `Search and filter ${tools.length} free browser-based PDF, image, developer, text, design, calculator, security, and AI writing tools with zero signup.`,
        keywords: 'search online tools, all web utilities, free browser tools directory',
      },
      '/settings': {
        title: 'Workspace Settings — Krynn Tools',
        desc: 'Manage appearance preferences and locally stored favorites, presets, and history in Krynn Tools.',
        noindex: true,
      },
      '/blog': {
        title: 'Blog, Guides & Tutorials — Krynn Tools',
        desc: 'Practical guides on PDF compression, image optimization, password security, developer workflows, and private browser-based tools.',
        keywords: 'PDF tutorials, image optimization guides, developer tool tips, web privacy blog',
      },
      '/about': {
        title: 'About Krynn Tools — Free, Private Browser Utilities',
        desc: `Learn how Krynn Tools delivers ${tools.length} fast, free, and private browser-based utilities with zero uploads and no signup required.`,
      },
      '/contact': {
        title: 'Contact Us — Krynn Tools Support & Feedback',
        desc: 'Get in touch with the Krynn Tools team for bug reports, feature requests, partnerships, or general support.',
      },
      '/trending-news': {
        title: 'Trending Tech, AI & Security News — Krynn Tools',
        desc: 'Stay updated with curated technology, AI, cybersecurity, and open-source engineering stories from trusted sources.',
      },
      '/privacy-policy': {
        title: 'Privacy Policy — Krynn Tools',
        desc: 'Read the Krynn Tools privacy policy. Core file and developer utilities process data locally in your browser with zero server storage.',
      },
      '/privacy-explainer': {
        title: 'How Local In-Browser Privacy Works — Krynn Tools',
        desc: 'Understand how WebAssembly and modern browser APIs let Krynn Tools process PDFs, images, and code directly on your device.',
      },
      '/terms-of-service': {
        title: 'Terms of Service — Krynn Tools',
        desc: 'Review the terms and conditions for using Krynn Tools free online utilities.',
      },
      '/cookie-policy': {
        title: 'Cookie Policy — Krynn Tools',
        desc: 'Learn how Krynn Tools uses browser storage and cookies for preferences, local workbench state, and performance.',
      },
      '/disclaimer': {
        title: 'Disclaimer — Krynn Tools',
        desc: 'Important disclaimer terms regarding calculations, conversions, and outputs generated by Krynn Tools utilities.',
      },
      '/ilovepdf-alternative': {
        title: 'Best Free iLovePDF Alternative — Krynn Tools',
        desc: 'A free, private iLovePDF alternative with local in-browser PDF tools, zero file uploads, no task quotas, and no account required.',
      },
      '/smallpdf-alternative': {
        title: 'Best Free Smallpdf Alternative — Krynn Tools',
        desc: 'Skip Smallpdf daily task limits with unlimited free browser-based PDF compression, merging, splitting, and conversion.',
      },
      '/pdf24-alternative': {
        title: 'Best Free PDF24 Alternative — Krynn Tools',
        desc: 'Run fast PDF utilities right in your browser on macOS, Windows, iOS, and Android with no desktop installation needed.',
      },
      '/tinypng-alternative': {
        title: 'Best Free TinyPNG Alternative — Krynn Tools',
        desc: 'Compress PNG, JPG, and WebP images privately in your browser with no 5MB upload limit or batch credit walls.',
      },
      '/removebg-alternative': {
        title: 'Best Free Remove.bg Alternative — Krynn Tools',
        desc: 'Remove photo backgrounds right inside your browser with high-resolution downloads, no watermarks, and no signup.',
      },
      '/heic-converter-alternative': {
        title: 'Best Free HEIC Converter Alternative — Krynn Tools',
        desc: 'Convert iPhone HEIC photos to JPG or PNG locally in your browser without uploading personal images to third-party servers.',
      },
      '/grammarly-alternative': {
        title: 'Best Free Grammarly Alternative — Krynn Tools',
        desc: 'Fix grammar, rewrite text, and count words instantly with zero account signup and clean browser-based writing tools.',
      },
      '/iloveimg-alternative': {
        title: 'Best Free iLoveIMG Alternative — Krynn Tools',
        desc: 'Compress, resize, crop, and convert images locally with fast in-browser tools and zero server uploads.',
      },
      '/ezgif-alternative': {
        title: 'Best Free Ezgif Alternative — Krynn Tools',
        desc: 'A modern, clean Ezgif alternative to optimize, crop, resize, and convert web images locally without clutter.',
      },
      '/pdf-candy-alternative': {
        title: 'Best Free PDF Candy Alternative — Krynn Tools',
        desc: 'Free PDF Candy alternative with unlimited PDF compression, conversion, merging, and page organization in your browser.',
      },
    };

    const staticPage = staticPageMap[cleanPath];
    const category = categories.find(c => cleanPath === `/${c.slug}`);

    let title = `Krynn Tools — ${tools.length} Free Online PDF, Image & Dev Tools`;
    let desc = `Use ${tools.length} free online tools for PDF, image editing, JSON, regex, calculators, and AI writing. Private in-browser processing with no signup or limits.`;
    let keywords = 'free online tools, PDF tools, image compressor, developer tools, calculators, AI writing tools, Krynn Tools';
    let ogType = 'website';
    let ogImageUrl = 'https://www.krynntools.online/logo.png';
    let robots = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
    let publishedIso: string | null = null;

    if (cleanPath.startsWith('/trending-news/')) {
      const slug = cleanPath.replace('/trending-news/', '');
      const headline = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      title = `${headline} — Tech News | Krynn Tools`;
      desc = `Read ${headline} on Krynn Tools Trending News covering technology, AI, cybersecurity, and open-source developments.`;
      ogType = 'article';
      keywords = `${headline.toLowerCase()}, tech news, AI news, cybersecurity news`;
    } else if (blogPost) {
      title = `${blogPost.title} | Krynn Tools`;
      desc = blogPost.description;
      ogType = 'article';
      if (blogPost.image) {
        ogImageUrl = blogPost.image.startsWith('http')
          ? blogPost.image
          : `https://www.krynntools.online${blogPost.image}`;
      }
      const parsed = new Date(blogPost.date);
      if (!Number.isNaN(parsed.getTime())) {
        publishedIso = parsed.toISOString().split('T')[0];
      }
      keywords = `${blogPost.category.toLowerCase()} guide, ${blogPost.slug.replace(/-/g, ' ')}, Krynn Tools`;
    } else if (cleanPath.startsWith('/toolkit/')) {
      const slug = cleanPath.replace('/toolkit/', '');
      const label = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      title = `${label} — Curated Free Online Tools | Krynn Tools`;
      desc = `Explore the curated ${label} collection featuring free, private browser-based utilities with no signup or limits.`;
      keywords = `${label.toLowerCase()}, curated online tools, free toolkit`;
    } else if (/^\/(convert|generators|calculators|css|prompts)\//.test(cleanPath)) {
      const slug = cleanPath.split('/').pop() || '';
      const label = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      title = `${label} Free Online Tools | Krynn Tools`;
      desc = `Discover free browser-based ${label.toLowerCase()} utilities. Fast, private, and instant with no account required.`;
      keywords = `${label.toLowerCase()}, free online ${label.toLowerCase()}, browser tools`;
    } else if (staticPage) {
      title = staticPage.title;
      desc = staticPage.desc;
      if (staticPage.keywords) keywords = staticPage.keywords;
      if (staticPage.noindex) robots = 'noindex, follow';
    } else if (tool) {
      title = tool.seoTitle || `${tool.name} Online Free — Private | Krynn Tools`;
      desc = tool.seoDescription || `${tool.description} Free, fast, and private — runs in your browser with no signup or watermarks.`;
      keywords = [tool.name, `${tool.name} online`, `free ${tool.name}`, tool.category, ...(tool.keywords || [])].join(', ');
    } else if (category) {
      title = `${category.name} Online Free — No Signup | Krynn Tools`;
      desc = `Free online ${category.name.toLowerCase()} — ${category.description} Fast, private in-browser tools with zero signup.`;
      keywords = `${category.name.toLowerCase()}, free ${category.name.toLowerCase()}, online ${category.slug} utilities`;
    }

    if (hasSearchQuery) {
      robots = 'noindex, follow';
    }

    document.title = title;
    setMetaTag('meta[name="description"]', 'name', 'description', desc);
    setMetaTag('meta[name="keywords"]', 'name', 'keywords', keywords);
    setMetaTag('meta[name="robots"]', 'name', 'robots', robots);

    setMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', desc);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
    setMetaTag('meta[property="og:image:secure_url"]', 'property', 'og:image:secure_url', ogImageUrl);
    setMetaTag('meta[property="og:image:alt"]', 'property', 'og:image:alt', title);

    const existingPub = document.querySelector('meta[property="article:published_time"]');
    if (publishedIso) {
      setMetaTag('meta[property="article:published_time"]', 'property', 'article:published_time', publishedIso);
    } else if (existingPub) {
      existingPub.remove();
    }

    setMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', canonicalUrl);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', desc);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);
    setMetaTag('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', title);

    setLinkTag('link[rel="canonical"]', 'canonical', canonicalUrl);
    setLinkTag('link[rel="alternate"][hreflang="en"]', 'alternate', canonicalUrl, { hreflang: 'en' });
    setLinkTag('link[rel="alternate"][hreflang="x-default"]', 'alternate', canonicalUrl, { hreflang: 'x-default' });
  }, [pathname, recordVisit, setFocusMode]);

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

function AppLayoutInner({ children }: { children: ReactNode }) {
  const { focusMode } = useWorkspace();
  return (
    <>
      <SeoUpdater />
      {!focusMode && <Header />}
      <main
        className={
          focusMode
            ? 'min-h-screen bg-[var(--color-background)]'
            : 'min-h-[calc(100vh-4rem)] pb-[calc(56px+env(safe-area-inset-bottom,0px))] md:pb-0'
        }
      >
        {children}
      </main>
      {!focusMode && <Footer />}
      {!focusMode && <CookieConsent />}
      <OfflineIndicator />
    </>
  );
}

function AppLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <WorkspaceProvider>
        <AppLayoutInner>{children}</AppLayoutInner>
      </WorkspaceProvider>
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
