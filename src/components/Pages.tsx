import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Award,
  Check,
  Clock,
  HeartHandshake,
  LayoutGrid,
  Leaf,
  List,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  CATEGORY_TILES,
  COLLECTION_DEFINITIONS,
  INITIAL_FILTERS,
  MEDIA,
  PRODUCTS,
  RELATED_COLLECTIONS,
  VOUCHERS,
} from '../data/catalog';
import type {
  CollectionSlug,
  CurrencyCode,
  FilterState,
  PageRoute,
  Product,
  SortOption,
  Voucher,
} from '../types/store';
import {
  countActiveFilters,
  filterAndSortProducts,
} from '../utils/storeLogic';
import { ProductCard } from './ProductCard';

function findProduct(id: string): Product {
  return PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];
}

export interface NavigateOptions {
  collection?: CollectionSlug;
  filterPatch?: Partial<FilterState>;
}

interface SharedPageProps {
  currency: CurrencyCode;
  onNavigate: (route: PageRoute, options?: NavigateOptions) => void;
  onQuickAdd: (product: Product) => void;
  onSelectProduct: (product: Product, startIn3D?: boolean) => void;
  onOpenBooking: () => void;
  onApplyVoucher: (voucher: Voucher) => void;
  appliedVoucherCode?: string | null;
}

function useGsapEntrance(triggerKey: string) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-hero-stagger',
        { y: 18, opacity: 0.01 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' },
      );
    }, el);
    return () => ctx.revert();
  }, [triggerKey]);
  return ref;
}

/* ─── Shared Editorial Sections (matching 00:09–00:13) ─── */

function RelatedCollectionsSection({
  onNavigate,
}: {
  onNavigate: SharedPageProps['onNavigate'];
}) {
  return (
    <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16">
      <h2 className="text-center text-3xl sm:text-4xl font-medium mb-10 text-[var(--text-primary)]">
        <span className="font-serif-editorial italic font-normal text-[1.12em]">Related</span>{' '}
        Collections.
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {RELATED_COLLECTIONS.map((col) => (
          <button
            key={col.title}
            type="button"
            onClick={() => onNavigate('collection', { collection: col.slug })}
            className="group text-center cursor-pointer"
          >
            <div className="aspect-[4/4.6] rounded-lg overflow-hidden bg-[var(--bg-surface)] mb-3 relative">
              <img
                src={col.image}
                alt={col.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />
            </div>
            <div className="text-[15px] font-medium text-[var(--text-primary)] group-hover:underline">
              {col.title}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">{col.items}</div>
          </button>
        ))}
      </div>
    </section>
  );
}

function ExclusivelyForYouSection({
  currency,
  onQuickAdd,
  onSelectProduct,
}: Pick<SharedPageProps, 'currency' | 'onQuickAdd' | 'onSelectProduct'>) {
  const curated = useMemo(
    () => [
      findProduct('anti-aging-renewal-serum'),
      findProduct('daily-hydration-cream'),
      findProduct('hydrating-milk-and-honey-body-lotion'),
      findProduct('organics-granita-body-scrub'),
    ],
    [],
  );

  return (
    <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16">
      <div className="text-center max-w-xl mx-auto mb-12">
        <h2 className="text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
          <span className="font-serif-editorial italic font-normal text-[1.12em]">
            Exclusively
          </span>{' '}
          for you.
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mt-2.5">
          Four travel-sized remedies for jet lag, season shifts, dry skin, and summer stress.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 relative rounded-lg overflow-hidden bg-[var(--bg-surface)] min-h-[380px]">
          <img
            src={MEDIA.botanicalGreen}
            alt="Botanical green glass toner bottles on dewy monstera leaves"
            referrerPolicy="no-referrer"
            loading="lazy"
            className="w-full h-full lg:h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent flex items-end p-8">
            <div className="text-white max-w-sm">
              <p className="text-xs tracking-wider uppercase text-white/80 mb-1.5">
                Botanical PHA Ritual
              </p>
              <p className="text-2xl font-serif-editorial italic leading-snug">
                Calm, clarify, and replenish every skin barrier naturally.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-5 sm:gap-6">
          {curated.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              currency={currency}
              onQuickAdd={onQuickAdd}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function TrustStripSection() {
  const pillars = [
    {
      icon: Leaf,
      title: 'Safe to use',
      desc: 'EWG VERIFIED, made with 99.9%+ natural origin ingredients including phytoglycogen.',
    },
    {
      icon: ShieldCheck,
      title: 'Non-allergen',
      desc: 'Dermatologically verified to recognize products meeting the highest standards of skin safety.',
    },
    {
      icon: HeartHandshake,
      title: 'Confidence by trust',
      desc: 'Ethical cold-pressed sourcing and customer-centric transparency for long-term radiance.',
    },
  ];

  return (
    <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-8">
      <div className="bg-[var(--bg-surface)] rounded-lg px-6 sm:px-12 py-12 grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex flex-col items-center gap-3 max-w-xs mx-auto">
              <Icon className="w-7 h-7 text-[var(--text-primary)] stroke-[1.35]" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[var(--text-primary)]">{item.title}</h3>
              <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function CommunityMosaicSection({
  onSelectProduct,
}: {
  onSelectProduct: SharedPageProps['onSelectProduct'];
}) {
  const tiles = [
    { image: MEDIA.botanicalGreen, label: 'Sage Botanical Toner', prod: findProduct('serum-sensitive-cica') },
    { image: MEDIA.creamJar, label: 'Daily Hydration Cream', prod: findProduct('daily-hydration-cream') },
    { image: MEDIA.heroBottles, label: 'Morning Shelfie', prod: findProduct('hydrating-milk-and-honey-body-lotion') },
    { image: MEDIA.amberSerum, label: 'Golden Hour Drops', prod: findProduct('anti-aging-renewal-serum') },
    { image: MEDIA.heroFloral, label: 'Effortless Glow', prod: findProduct('fwee-bestie-moment') },
  ];

  return (
    <section className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-10 pb-16">
      <p className="text-center text-xs text-[var(--text-muted)] mb-5">
        Community rituals · @eurus.botanical
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {tiles.map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={() => onSelectProduct(t.prod)}
            className="group relative aspect-square rounded-md overflow-hidden bg-[var(--bg-surface)] cursor-pointer"
          >
            <img
              src={t.image}
              alt={t.label}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-end p-3">
              <span className="text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity">
                {t.label}
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ─── Dynamic Collection Page (supports all 8 uploaded collections) ─── */

interface CollectionPageProps extends SharedPageProps {
  collectionSlug: CollectionSlug;
  filters: FilterState;
  sort: SortOption;
  onChangeFilters: (next: FilterState) => void;
  onChangeSort: (next: SortOption) => void;
}

export function CollectionPage({
  collectionSlug,
  currency,
  filters,
  sort,
  onChangeFilters,
  onChangeSort,
  onNavigate,
  onQuickAdd,
  onSelectProduct,
}: CollectionPageProps) {
  const def = COLLECTION_DEFINITIONS[collectionSlug] ?? COLLECTION_DEFINITIONS['black-friday'];
  const containerRef = useGsapEntrance(`collection-${collectionSlug}`);
  const [showFilters, setShowFilters] = useState(true);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => {
    setVisibleCount(12);
  }, [collectionSlug]);

  const baseProducts = useMemo(() => {
    if (!def.productIds || def.productIds.length === 0) return PRODUCTS;
    return def.productIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [def]);

  const filtered = useMemo(
    () => filterAndSortProducts(baseProducts, filters, sort),
    [baseProducts, filters, sort],
  );
  const activeCount = countActiveFilters(filters);
  const visibleProducts = filtered.slice(0, visibleCount);

  const setField = <K extends keyof FilterState>(key: K, val: FilterState[K]) => {
    setVisibleCount(12);
    onChangeFilters({ ...filters, [key]: val });
  };

  return (
    <div ref={containerRef}>
      {/* Hero Banner */}
      <section className="relative h-[46vh] min-h-[340px] max-h-[460px] w-full overflow-hidden bg-[#2e2924]">
        <img
          src={def.heroImage}
          alt={def.title}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover ${def.heroPosition ?? 'object-center'}`}
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 h-full flex flex-col items-center justify-end pb-14 px-6 text-center">
          {def.badge && (
            <span className="gsap-hero-stagger mb-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/90">
              {def.badge}
            </span>
          )}
          <h1 className="gsap-hero-stagger text-3xl sm:text-5xl font-semibold text-white tracking-tight">
            {def.title}
          </h1>
        </div>
      </section>

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="border-b border-[var(--border-hairline)] py-3 text-center text-xs text-[var(--text-muted)]"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="hover:text-[var(--text-primary)] cursor-pointer"
        >
          Home
        </button>
        <span className="mx-2" aria-hidden="true">
          ›
        </span>
        <span className="text-[var(--text-primary)] font-medium">{def.title}</span>
      </nav>

      {/* Intro copy */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-8 pb-6">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">{def.headline}</h2>
        <p className="text-[13.5px] text-[var(--text-secondary)] mt-2 max-w-5xl leading-relaxed">
          {def.description}
        </p>

        {/* 4 Category Cards (shown on Black Friday Bonanza) */}
        {def.showCategoryTiles && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-8">
            {CATEGORY_TILES.map((tile) => {
              const active = filters.category === tile.name;
              return (
                <button
                  key={tile.name}
                  type="button"
                  onClick={() => setField('category', active ? 'all' : tile.name)}
                  className={`group relative aspect-[4/3.5] rounded-lg overflow-hidden bg-[var(--bg-surface)] cursor-pointer border-2 transition-colors ${
                    active ? 'border-[var(--accent-olive)]' : 'border-transparent'
                  }`}
                >
                  <img
                    src={tile.image}
                    alt={tile.name}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover ${tile.position} group-hover:scale-105 transition-transform duration-500`}
                  />
                  <div className="absolute inset-0 bg-black/15 group-hover:bg-black/25 transition-colors flex items-end justify-center pb-5">
                    <span
                      className={`px-5 py-2 rounded-full text-xs sm:text-sm font-medium shadow-sm transition-colors ${
                        active
                          ? 'bg-[#1a1a1a] text-white'
                          : 'bg-white/95 text-[#141414] group-hover:bg-white'
                      }`}
                    >
                      {tile.name}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Filter & Sort Toolbar (exact 00:06–00:07 match) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-6 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-[var(--border-hairline)]">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[var(--border-hairline)] text-xs font-medium hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{showFilters ? 'Hide filter' : 'Show filter'}</span>
            </button>
            <span data-testid="product-count" className="text-xs text-[var(--text-muted)] tabular-nums">
              {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
            </span>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={() => onChangeFilters(INITIAL_FILTERS)}
                className="text-xs font-medium text-[var(--accent-olive)] hover:underline cursor-pointer"
              >
                Reset ({activeCount})
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center border border-[var(--border-hairline)] rounded-md p-0.5">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setLayout('grid')}
                className={`p-1.5 rounded cursor-pointer ${
                  layout === 'grid' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setLayout('list')}
                className={`p-1.5 rounded cursor-pointer ${
                  layout === 'list' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span>Sort by:</span>
              <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => onChangeSort(e.target.value as SortOption)}
                className="border border-[var(--border-hairline)] rounded-md px-3 py-2 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-canvas)] cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Top Rated</option>
                <option value="newest">Newest</option>
              </select>
            </label>
          </div>
        </div>

        {/* Collapsible Horizontal Filter Dropdown Row */}
        {showFilters && (
          <div className="flex flex-wrap items-center gap-2.5 py-4 border-b border-[var(--border-hairline)]">
            <select
              aria-label="Filter by availability"
              value={filters.availability}
              onChange={(e) =>
                setField('availability', e.target.value as FilterState['availability'])
              }
              className="px-3.5 py-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-medium cursor-pointer"
            >
              <option value="all">Availability</option>
              <option value="in-stock">In stock</option>
              <option value="on-sale">On sale</option>
            </select>

            <select
              aria-label="Filter by price"
              value={filters.priceRange}
              onChange={(e) =>
                setField('priceRange', e.target.value as FilterState['priceRange'])
              }
              className="px-3.5 py-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-medium cursor-pointer"
            >
              <option value="all">Price</option>
              <option value="under-50">Under $50</option>
              <option value="50-80">$50 – $80</option>
              <option value="over-80">Over $80</option>
            </select>

            <select
              aria-label="Filter by brand"
              value={filters.brand}
              onChange={(e) => setField('brand', e.target.value)}
              className="px-3.5 py-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-medium cursor-pointer"
            >
              <option value="all">Brand</option>
              <option value="Eurus Lab">Eurus Lab</option>
              <option value="Luna Atelier">Luna Atelier</option>
              <option value="Puff Official">Puff Official</option>
              <option value="New">New</option>
            </select>

            <select
              aria-label="Filter by skin type"
              value={filters.skinType}
              onChange={(e) => setField('skinType', e.target.value)}
              className="px-3.5 py-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-medium cursor-pointer"
            >
              <option value="all">Skin type</option>
              <option value="Dry skin">Dry skin</option>
              <option value="Oily skin">Oily skin</option>
              <option value="Sensitive skin">Sensitive skin</option>
              <option value="All skin">All skin</option>
            </select>

            <select
              aria-label="Filter by texture"
              value={filters.texture}
              onChange={(e) => setField('texture', e.target.value)}
              className="px-3.5 py-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-medium cursor-pointer"
            >
              <option value="all">Texture</option>
              {['Serum', 'Cream', 'Oil', 'Lotion', 'Mist', 'Foam', 'Gel', 'Lip', 'Balm', 'Scrub'].map(
                (t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ),
              )}
            </select>

            <select
              aria-label="Filter by ingredient"
              value={filters.ingredient}
              onChange={(e) => setField('ingredient', e.target.value)}
              className="px-3.5 py-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-medium cursor-pointer"
            >
              <option value="all">Ingredient</option>
              {[
                'Argan',
                'Hyaluronic',
                'Shea Butter',
                'Botanical',
                'Baobab',
                'Vitamin C',
                'Niacinamide',
                'Honey',
              ].map((ing) => (
                <option key={ing} value={ing}>
                  {ing}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Product Grid or List */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="text-lg font-medium text-[var(--text-primary)]">
              No products match those filters.
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              Try clearing one or more filters to explore our full botanical catalog.
            </p>
            <button
              type="button"
              onClick={() => onChangeFilters(INITIAL_FILTERS)}
              className="px-6 py-2.5 rounded-full bg-[var(--accent-olive)] text-white text-xs font-medium cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        ) : layout === 'list' ? (
          <div className="mt-4">
            {visibleProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                currency={currency}
                layout="list"
                onQuickAdd={onQuickAdd}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-5 gap-y-10 mt-8">
            {visibleProducts.slice(0, 5).map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                currency={currency}
                onQuickAdd={onQuickAdd}
                onSelect={onSelectProduct}
              />
            ))}

            {/* Inline 2-column Body care editorial promo card (exact 00:08 match) */}
            {visibleProducts.length >= 5 && activeCount === 0 && (
              <div className="col-span-2 relative rounded-lg overflow-hidden bg-[#2b2a25] min-h-[300px] flex items-end p-7 text-white">
                <img
                  src={MEDIA.botanicalGreen}
                  alt="Body care founder story"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/15" />
                <div className="relative z-10 max-w-sm">
                  <h3 className="text-2xl font-semibold">Body care</h3>
                  <p className="text-xs sm:text-sm text-white/85 mt-1.5 leading-relaxed">
                    Meet our founder and discover why Eurus was formulated for deeply sensitive
                    skin.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('collection', { collection: 'dullness' })}
                    className="mt-4 px-5 py-2 rounded-full bg-white text-[#141414] text-xs font-semibold hover:bg-white/90 transition-colors cursor-pointer"
                  >
                    Shop now
                  </button>
                </div>
              </div>
            )}

            {visibleProducts.slice(5).map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                currency={currency}
                onQuickAdd={onQuickAdd}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        )}

        {/* Load more indicator (00:08) */}
        {filtered.length > 0 && (
          <div className="mt-12 text-center space-y-3">
            <p className="text-xs text-[var(--text-muted)] tabular-nums">
              Showing {visibleProducts.length}/{filtered.length}
            </p>
            <div className="w-40 h-0.5 bg-[var(--border-hairline)] mx-auto rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--text-primary)] transition-all duration-300"
                style={{ width: `${(visibleProducts.length / filtered.length) * 100}%` }}
              />
            </div>
            {visibleProducts.length < filtered.length && (
              <button
                type="button"
                onClick={() => setVisibleCount(filtered.length)}
                className="mt-2 px-7 py-2.5 rounded-full border border-[var(--border-hairline)] text-xs font-medium hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
              >
                Load more
              </button>
            )}
          </div>
        )}
      </section>

      <RelatedCollectionsSection onNavigate={onNavigate} />
      <ExclusivelyForYouSection
        currency={currency}
        onQuickAdd={onQuickAdd}
        onSelectProduct={onSelectProduct}
      />
      <TrustStripSection />
      <CommunityMosaicSection onSelectProduct={onSelectProduct} />
    </div>
  );
}

/* ─── 3. New Arrivals Page (00:21–00:23) ─── */

export function NewArrivalsPage({
  currency,
  onNavigate,
  onQuickAdd,
  onSelectProduct,
}: SharedPageProps) {
  const containerRef = useGsapEntrance('new-arrivals');
  const newItems = useMemo(
    () => PRODUCTS.filter((p) => p.isNew || p.bestSeller),
    [],
  );

  return (
    <div ref={containerRef} className="pt-28">
      <div className="bg-[var(--bg-surface)] py-12 text-center px-6 border-b border-[var(--border-hairline)]">
        <h1 className="gsap-hero-stagger text-3xl sm:text-5xl font-medium text-[var(--text-primary)]">
          New Arrivals
        </h1>
        <div className="mt-3 text-xs text-[var(--text-muted)]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-[var(--text-primary)] cursor-pointer"
          >
            Home
          </button>
          <span className="mx-2">›</span>
          <span className="text-[var(--text-primary)]">New Arrivals</span>
        </div>
      </div>

      {/* 2-up featured split banners (exact 00:22 match) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            type="button"
            onClick={() => onSelectProduct(findProduct('serum-sensitive-cica'), true)}
            className="group relative aspect-[16/11] rounded-xl overflow-hidden bg-[var(--bg-surface)] text-left cursor-pointer"
          >
            <img
              src={MEDIA.botanicalGreen}
              alt="Serum Sensitive"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/68 via-black/15 to-transparent p-8 flex flex-col justify-end text-white">
              <h2 className="text-2xl sm:text-3xl font-semibold">Serum Sensitive</h2>
              <p className="text-sm text-white/85 mt-1">
                Calming 78% centella ampoule · Inspect in 3D
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectProduct(findProduct('facial-treatment-cleanser'), false)}
            className="group relative aspect-[16/11] rounded-xl overflow-hidden bg-[var(--bg-surface)] text-left cursor-pointer"
          >
            <img
              src={MEDIA.heroBottles}
              alt="Cleanser Oily"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/68 via-black/15 to-transparent p-8 flex flex-col justify-end text-white">
              <h2 className="text-2xl sm:text-3xl font-semibold">Cleanser Oily</h2>
              <p className="text-sm text-white/85 mt-1">Made for oily &amp; combination skin</p>
            </div>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10 mt-14">
          {newItems.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              currency={currency}
              onQuickAdd={onQuickAdd}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      </section>

      <TrustStripSection />
    </div>
  );
}

/* ─── 4. Promotional Landing Page Template (00:36–00:39) ─── */

export function PromoLandingPage({
  currency,
  onNavigate,
  onQuickAdd,
  onSelectProduct,
  onApplyVoucher,
  appliedVoucherCode,
}: SharedPageProps) {
  const containerRef = useGsapEntrance('promo');
  const [secondsLeft, setSecondsLeft] = useState(2 * 86400 + 9 * 3600 + 21 * 60 + 18);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const saleProducts = useMemo(() => PRODUCTS.slice(0, 4), []);

  return (
    <div ref={containerRef}>
      {/* Flash Sale 70% Off Hero (00:36) */}
      <section className="relative h-[82vh] min-h-[540px] max-h-[760px] w-full overflow-hidden bg-[#3a3228]">
        <img
          src={MEDIA.heroMastering}
          alt="Summer Lookbook Flash Sale"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/62 via-black/38 to-black/15" />

        <div className="relative z-10 max-w-[1440px] mx-auto h-full px-6 sm:px-12 flex flex-col justify-center">
          <div className="max-w-xl text-white">
            <p className="gsap-hero-stagger text-xs uppercase tracking-[0.18em] text-white/85 mb-3">
              Summer Lookbook
            </p>
            <h1 className="gsap-hero-stagger text-[clamp(2.4rem,5vw,4.2rem)] font-semibold leading-[1.06] tracking-tight">
              Flash Sale 70% Off
            </h1>
            <p className="gsap-hero-stagger text-sm sm:text-base text-white/85 mt-3.5 leading-relaxed">
              Get ready to shine this summer with our exclusive beauty formulas on sale now—enjoy
              up to 70% off your favorite skincare, makeup, and botanical oils.
            </p>

            {/* Clean countdown grid */}
            <div className="gsap-hero-stagger grid grid-cols-4 gap-3 max-w-md mt-7 tabular-nums">
              {[
                { label: 'Days', value: days },
                { label: 'Hours', value: hours },
                { label: 'Minutes', value: minutes },
                { label: 'Seconds', value: seconds },
              ].map((u) => (
                <div
                  key={u.label}
                  className="rounded-lg bg-black/45 border border-white/20 py-3.5 text-center"
                >
                  <div className="text-2xl sm:text-3xl font-semibold">
                    {String(u.value).padStart(2, '0')}
                  </div>
                  <div className="text-[11px] text-white/75 mt-0.5">{u.label}</div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                onNavigate('collection', {
                  collection: 'black-friday',
                  filterPatch: { availability: 'on-sale' },
                })
              }
              className="gsap-hero-stagger mt-7 px-8 py-3 rounded-full bg-white text-[#141414] text-sm font-medium hover:bg-[#f2efe8] transition-colors cursor-pointer"
            >
              Discover now
            </button>
          </div>
        </div>
      </section>

      {/* Vouchers Section (exact 00:37–00:38 match) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16">
        <h2 className="text-center text-3xl font-medium text-[var(--text-primary)] mb-10">
          Vouchers
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {VOUCHERS.map((v) => {
            const isApplied = appliedVoucherCode === v.code;
            return (
              <div key={v.code} className="flex flex-col gap-3">
                <div className="flex-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 flex flex-col justify-between min-h-[175px]">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span className="font-mono font-semibold tracking-wider text-[var(--text-primary)]">
                        {v.code}
                      </span>
                      <span>{v.badge}</span>
                    </div>
                    <h3 className="text-xl font-semibold text-[var(--text-primary)] mt-3">
                      {v.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
                      {v.description}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onApplyVoucher(v)}
                  className={`w-full py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                    isApplied
                      ? 'bg-[var(--accent-leaf)] text-white'
                      : 'bg-[#1a1a1a] hover:bg-[#333333] text-white'
                  }`}
                >
                  {isApplied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Applied ({v.code})</span>
                    </>
                  ) : (
                    <span>Apply</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why choose Eurus split (exact 00:38 match) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden bg-[var(--bg-surface)] items-stretch">
          <div className="lg:col-span-6 min-h-[360px]">
            <img
              src={MEDIA.heroBottles}
              alt="Eurus laboratory-crafted bottles"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-14 flex flex-col justify-center">
            <h2 className="text-3xl font-medium text-[var(--text-primary)]">
              Why choose <span className="underline decoration-[#9b9683] underline-offset-8">Eurus</span>
            </h2>
            <ul className="mt-6 space-y-3 text-sm text-[var(--text-secondary)] list-disc pl-5 leading-relaxed">
              <li>
                Expertly curated botanical formulas selected by dermatologists to support unique
                skin barriers.
              </li>
              <li>
                Personalized hydration regimens tailored to dry, oily, and reactive complexions.
              </li>
              <li>
                Uncompromising commitment to clean, EWG-verified, cruelty-free natural ingredients.
              </li>
              <li>
                Dedicated esthetician guidance and seamless 30-day return confidence on every
                order.
              </li>
            </ul>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mt-9 pt-8 border-t border-[var(--border-hairline)] text-center">
              {[
                { icon: Award, label: 'Expert Curated' },
                { icon: UserCheck, label: 'Personal Approach' },
                { icon: Sparkles, label: 'Commit to Clean' },
                { icon: Clock, label: '24/7 Support' },
              ].map((p) => {
                const Icon = p.icon;
                return (
                  <div key={p.label} className="flex flex-col items-center gap-2">
                    <Icon className="w-5 h-5 text-[var(--text-primary)] stroke-[1.4]" />
                    <span className="text-xs font-medium text-[var(--text-primary)]">
                      {p.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Flash Picks */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-14">
        <h2 className="text-2xl font-medium mb-8 text-[var(--text-primary)]">
          Featured Flash Sale Picks
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {saleProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              currency={currency}
              onQuickAdd={onQuickAdd}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

/* ─── 5. Large Inventory Landing Page Template (00:44–00:48) ─── */

export function LargeInventoryPage({
  currency,
  onNavigate,
  onQuickAdd,
  onSelectProduct,
  onOpenBooking,
}: SharedPageProps) {
  const containerRef = useGsapEntrance('large-inventory');
  const rowProducts = useMemo(
    () => [
      findProduct('anti-aging-renewal-serum'),
      findProduct('moisturisers-day-night'),
      findProduct('enchanting-elegance-perfume'),
      findProduct('lightly-fragranced-body-mist'),
    ],
    [],
  );

  return (
    <div ref={containerRef}>
      {/* Hero matching 00:44 */}
      <section className="relative h-[82vh] min-h-[540px] max-h-[760px] w-full overflow-hidden bg-[#5a4a35]">
        <img
          src={MEDIA.heroMastering}
          alt="Sculptural amber vase with minimalist skincare tube and ivory box"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/52 via-black/22 to-transparent" />
        <div className="relative z-10 max-w-[1440px] mx-auto h-full px-6 sm:px-14 flex flex-col justify-center">
          <div className="max-w-xl text-white">
            <p className="gsap-hero-stagger text-xs uppercase tracking-[0.2em] text-white/90 mb-3">
              UP TO 30% OFF
            </p>
            <h1 className="gsap-hero-stagger text-[clamp(2.25rem,4.6vw,3.9rem)] font-medium leading-[1.08] tracking-tight">
              MASTERING THE ART OF SKIN CARE
            </h1>
            <div className="gsap-hero-stagger mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('new-arrivals')}
                className="px-7 py-3 rounded-full bg-white text-[#141414] text-sm font-medium hover:bg-white/90 transition-colors cursor-pointer"
              >
                New Arrival
              </button>
              <button
                type="button"
                onClick={() => onNavigate('collection')}
                className="px-7 py-3 rounded-full bg-white/90 text-[#141414] text-sm font-medium hover:bg-white transition-colors cursor-pointer"
              >
                Shop All
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Product Row with hover olive Add to cart (00:45) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {rowProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              currency={currency}
              onQuickAdd={onQuickAdd}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      </section>

      {/* 3-Tile Editorial Bento (exact 00:46 match) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <button
            type="button"
            onClick={() =>
              onNavigate('collection', {
                collection: 'black-friday',
                filterPatch: { category: 'Moisturizing' },
              })
            }
            className="lg:col-span-6 group relative rounded-xl overflow-hidden min-h-[440px] text-left cursor-pointer"
          >
            <img
              src={MEDIA.heroBottles}
              alt="Skin Restoration"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-transparent p-8 text-white">
              <h2 className="text-2xl sm:text-3xl font-medium">Skin Restoration</h2>
              <p className="text-sm text-white/90 mt-1">A Puffer Jacket For Your Skin</p>
            </div>
          </button>

          <div className="lg:col-span-6 flex flex-col gap-5">
            <button
              type="button"
              onClick={() => onSelectProduct(findProduct('mineral-sunscreen-spectrum'), true)}
              className="group relative rounded-xl overflow-hidden flex-1 min-h-[210px] text-left cursor-pointer"
            >
              <img
                src={MEDIA.heroMastering}
                alt="Daily Sunscreen"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover object-right group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/15 to-transparent p-8 text-white">
                <h2 className="text-2xl font-medium">Daily Sunscreen</h2>
                <p className="text-sm text-white/90 mt-1">Lightweight and Undetectable</p>
              </div>
            </button>

            <div className="rounded-xl bg-[#b9b8b4] dark:bg-[#2a282c] p-8 flex-1 min-h-[210px] flex flex-col justify-between text-white">
              <div>
                <h2 className="text-2xl font-medium">Skin Treatments</h2>
                <p className="text-sm text-white/90 mt-1">Healing And Relaxing</p>
              </div>
              <button
                type="button"
                onClick={onOpenBooking}
                className="self-start px-5 py-2.5 rounded-full bg-white text-[#141414] text-xs font-semibold hover:bg-[#f2efe8] transition-colors cursor-pointer"
              >
                Book an appointment
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Benefits Strip (exact 00:47 match) */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-10 border-y border-[var(--border-hairline)]">
          {[
            {
              title: 'SKINCARE BENEFITS',
              text: 'EWG VERIFIED, made with 99.9%+ natural origin ingredients including phytoglycogen.',
            },
            {
              title: 'PLASTIC-FREE MAKEUP',
              text: 'Eco-innovative refillable glass and FSC-certified biodegradable outer cartons.',
            },
            {
              title: 'NATURAL GLOWY LOOK',
              text: 'Balanced hydration complexes that brighten dullness without heavy silicones.',
            },
            {
              title: 'SWIPE, BLEND, GO',
              text: 'Effortless multi-use formulas that melt naturally across all skin tones.',
            },
          ].map((b) => (
            <div key={b.title} className="space-y-2.5">
              <Leaf className="w-5 h-5 text-[var(--text-primary)] stroke-[1.4]" />
              <h3 className="text-sm font-semibold tracking-wide text-[var(--text-primary)]">
                {b.title}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Collections (00:48) */}
      <RelatedCollectionsSection onNavigate={onNavigate} />
    </div>
  );
}
