import { useState, useMemo } from 'react';
import { Link } from 'wouter';
import { tools, categories } from '@/lib/tools';
import KrynnIcon from '@/components/common/KrynnIcon';
import { Fire, Flame, Sparkle, CaretRight, Heart } from '@phosphor-icons/react';
import { toggleFavorite, isFavorite } from '@/lib/favorites';

export function TrendingToolsSection() {
  const [activeTab, setActiveTab] = useState<'most-used' | 'trending' | 'new-releases'>('most-used');
  const [, setFavUpdate] = useState(0);

  const displayedTools = useMemo(() => {
    if (activeTab === 'most-used') {
      return tools.filter(t => t.popular).slice(0, 6);
    }
    if (activeTab === 'trending') {
      return tools.slice(6, 12);
    }
    // new-releases
    return tools.slice(0, 6);
  }, [activeTab]);

  return (
    <section className="container-app py-8 space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
            <Fire size={20} weight="fill" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-foreground">Trending & Most Used Tools</h2>
            <p className="text-xs text-muted-foreground">Discover the most popular client-side tools processed today</p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 bg-muted p-1 rounded-xl border border-border self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('most-used')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'most-used' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <Flame size={14} className="text-amber-500" />
            Most Used Today
          </button>
          <button
            onClick={() => setActiveTab('trending')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'trending' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <Fire size={14} className="text-rose-500" />
            Trending This Week
          </button>
          <button
            onClick={() => setActiveTab('new-releases')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'new-releases' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <Sparkle size={14} className="text-indigo-500" />
            New Releases
          </button>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {displayedTools.map((t) => {
          const cat = categories.find((c) => c.slug === t.categorySlug);
          const color = cat?.color ?? "var(--color-primary)";
          const fav = isFavorite(t.slug);

          return (
            <div
              key={t.slug}
              className="group relative flex flex-col justify-between p-5 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all duration-200"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform" style={{ background: `${color}18` }}>
                    <KrynnIcon name={t.icon} size={20} weight="duotone" color={color} />
                  </div>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      toggleFavorite(t.slug);
                      setFavUpdate(v => v + 1);
                    }}
                    className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-rose-500 transition-colors"
                    title={fav ? "Remove from Favorites" : "Save to Favorites"}
                  >
                    <Heart size={16} weight={fav ? "fill" : "regular"} className={fav ? "text-rose-500" : ""} />
                  </button>
                </div>
                <div>
                  <Link href={`/${t.categorySlug}/${t.slug}`} className="font-bold text-base text-foreground group-hover:text-primary transition-colors block">
                    {t.name}
                  </Link>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                    {t.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                <span className="text-[10px] font-semibold text-muted-foreground px-2 py-0.5 rounded bg-muted">
                  {cat?.name || t.categorySlug}
                </span>
                <Link
                  href={`/${t.categorySlug}/${t.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <span>Open Tool</span>
                  <CaretRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
