import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Leaf,
  MoveHorizontal,
  Play,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  HOME_FAQS,
  HOME_TESTIMONIALS,
  MEDIA,
  PRODUCTS,
} from '../data/catalog';
import type {
  CollectionSlug,
  CurrencyCode,
  FilterState,
  PageRoute,
  Product,
} from '../types/store';
import { formatPrice } from '../utils/storeLogic';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';
import { SkincareBottle3D } from './SkincareBottle3D';

export interface HomePageProps {
  currency: CurrencyCode;
  onNavigate: (
    route: PageRoute,
    options?: { collection?: CollectionSlug; filterPatch?: Partial<FilterState> },
  ) => void;
  onQuickAdd: (product: Product) => void;
  onAddBundle: (products: Product[], discountLabel: string) => void;
  onSelectProduct: (product: Product, startIn3D?: boolean) => void;
  onOpenBooking: () => void;
}

const HERO_SLIDES = [
  {
    id: 'smooth',
    image: MEDIA.heroFloral,
    alt: 'Woman with glowing dewy skin surrounded by blush and peach garden roses',
    line1: 'Smooth skin.',
    line2: 'Effortlessly.',
    primaryCta: { label: 'Shop All', route: 'collection' as PageRoute, collection: 'black-friday' as CollectionSlug },
    secondaryCta: { label: 'New Arrival', route: 'new-arrivals' as PageRoute },
  },
  {
    id: 'glowing',
    image: MEDIA.heroMastering,
    alt: 'Sculptural amber vase with minimalist skincare tube on travertine stone',
    line1: 'Your skin.',
    line2: 'Glowing.',
    primaryCta: { label: 'Explore Puff Official', route: 'collection' as PageRoute, collection: 'puff-official' as CollectionSlug },
    secondaryCta: { label: 'Organic Products', route: 'collection' as PageRoute, collection: 'organic-products' as CollectionSlug },
  },
];

const FAVORITE_TABS: Array<{ id: string; label: string; slug: CollectionSlug; ids: string[] }> = [
  {
    id: 'puff',
    label: 'Puff Official',
    slug: 'puff-official',
    ids: [
      'anti-aging-renewal-serum',
      'daily-hydration-cream',
      'enchanting-elegance-perfume',
      'natural-deodorant-trio',
    ],
  },
  {
    id: 'new',
    label: 'New Arrivals',
    slug: 'make-up',
    ids: [
      'fwee-bestie-moment',
      'cheek-stain-for-a-natural-flush',
      'moisturisers-day-night',
      'spectrum-serum',
    ],
  },
  {
    id: 'sensitive',
    label: 'Sensitive skin',
    slug: 'sensitive-skin',
    ids: [
      'serum-sensitive-cica',
      'whipped-argan-oil',
      'mineral-sunscreen-spectrum',
      'facial-treatment-cleanser',
    ],
  },
  {
    id: 'organic',
    label: 'Organic Products',
    slug: 'organic-products',
    ids: [
      'organics-multi-purpose-balm',
      'organics-granita-body-scrub',
      'organics-radiance-mask',
      'biological-peel-tea',
    ],
  },
];

const QUIZ_STEPS = [
  {
    question: 'What best describes your skin type?',
    options: ['Dry & Dehydrated', 'Sensitive & Reactive', 'Oily / Combination', 'Balanced & Normal'],
  },
  {
    question: 'What is your primary skincare goal?',
    options: ['Fine Lines & Firmness', 'Deep Barrier Hydration', 'Brightening Dullness', 'Calm Redness'],
  },
  {
    question: 'Preferred texture for daily wear?',
    options: ['Silky Serum Drops', 'Whipped Velvet Cream', 'Botanical Dry Oil', 'Featherlight Gel'],
  },
];

function MarqueeStrip({
  items,
  dark = false,
}: {
  items: string[];
  dark?: boolean;
}) {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div
      className={`w-full overflow-hidden py-4 border-y border-[var(--border-hairline)] select-none ${
        dark ? 'bg-[#1b1b1b] text-white border-white/10' : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
      }`}
    >
      <div className="animate-eurus-marquee items-center gap-10">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="inline-flex items-center gap-10 shrink-0">
            <span className="text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase whitespace-nowrap">
              {label}
            </span>
            <span className="text-[#9b9683] text-xs" aria-hidden="true">
              ✦
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ExactHomePage({
  currency,
  onNavigate,
  onQuickAdd,
  onAddBundle,
  onSelectProduct,
  onOpenBooking,
}: HomePageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);

  // 0. Hero slideshow
  const [slideIdx, setSlideIdx] = useState(0);
  const currentSlide = HERO_SLIDES[slideIdx];

  // 2. Our favorite tabs
  const [favTab, setFavTab] = useState(FAVORITE_TABS[0].id);
  const activeFavTab = FAVORITE_TABS.find((t) => t.id === favTab) ?? FAVORITE_TABS[0];

  // 3. Skin analysis quiz
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<string[]>([]);

  // 5. Story modal inline toggle
  const [storyExpanded, setStoryExpanded] = useState(false);

  // 6. Build your own bundle (pick 3 -> 15% off)
  const bundlePool = useMemo(
    () =>
      [
        'facial-treatment-cleanser',
        'anti-aging-renewal-serum',
        'daily-hydration-cream',
        'hydrating-milk-and-honey-body-lotion',
        'organics-granita-body-scrub',
        'mineral-sunscreen-spectrum',
      ]
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [],
  );
  const [bundleIds, setBundleIds] = useState<string[]>([
    'facial-treatment-cleanser',
    'daily-hydration-cream',
  ]);

  // 8. Mega Deal countdown
  const [secondsLeft, setSecondsLeft] = useState(3 * 86400 + 11 * 3600 + 42 * 60 + 19);

  // 10. 3D Vessel Atelier
  const atelierProducts = useMemo(
    () =>
      [
        'spectrum-serum',
        'anti-aging-renewal-serum',
        'daily-hydration-cream',
        'enchanting-elegance-perfume',
      ]
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [],
  );
  const [atelierId, setAtelierId] = useState(atelierProducts[0]?.id ?? 'spectrum-serum');
  const activeAtelier = atelierProducts.find((p) => p.id === atelierId) ?? atelierProducts[0];

  // 11. Before/After comparison slider
  const [comparePos, setComparePos] = useState(52);

  // 13. Shop the look hotspot
  const [activePin, setActivePin] = useState<'peel' | 'serum' | 'cream'>('peel');

  // 18. Testimonials carousel
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  // 20. FAQ accordion
  const [openFaq, setOpenFaq] = useState<number>(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-home-hero',
        { y: 18, opacity: 0.01 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' },
      );
    }, el);
    return () => ctx.revert();
  }, [slideIdx]);

  const byId = useMemo(() => new Map(PRODUCTS.map((p) => [p.id, p])), []);

  // Quiz matched products
  const quizMatches = useMemo(() => {
    const first = quizAnswers[0] ?? '';
    const second = quizAnswers[1] ?? '';
    if (first.includes('Sensitive') || second.includes('Calm')) {
      return ['serum-sensitive-cica', 'daily-hydration-cream', 'mineral-sunscreen-spectrum']
        .map((id) => byId.get(id)!)
        .filter(Boolean);
    }
    if (second.includes('Fine Lines')) {
      return ['anti-aging-renewal-serum', 'moisturisers-day-night', 'revitalizing-youth-serum']
        .map((id) => byId.get(id)!)
        .filter(Boolean);
    }
    if (second.includes('Brightening')) {
      return ['biological-peel-tea', 'radiance-vit-c-toner', 'beautifying-oil-face']
        .map((id) => byId.get(id)!)
        .filter(Boolean);
    }
    return ['spectrum-serum', 'whipped-argan-oil', 'hydrating-milk-and-honey-body-lotion']
      .map((id) => byId.get(id)!)
      .filter(Boolean);
  }, [quizAnswers, byId]);

  const toggleBundleItem = (id: string) => {
    setBundleIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const selectedBundleProducts = bundleIds
    .map((id) => byId.get(id))
    .filter((p): p is Product => Boolean(p));
  const bundleRawTotal = selectedBundleProducts.reduce((sum, p) => sum + p.price, 0);
  const bundleUnlocked = selectedBundleProducts.length === 3;
  const bundleFinalTotal = bundleUnlocked ? bundleRawTotal * 0.85 : bundleRawTotal;

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const collageProducts = ['argan-milk-serum', 'anti-aging-renewal-serum', 'daily-hydration-cream', 'spectrum-serum']
    .map((id) => byId.get(id)!)
    .filter(Boolean);

  const compareTableProducts = [
    'daily-hydration-cream',
    'anti-aging-renewal-serum',
    'moisturisers-day-night',
    'biological-peel-tea',
  ]
    .map((id) => byId.get(id)!)
    .filter(Boolean);

  const videoCards = [
    {
      title: 'Glass-skin morning prep',
      views: '14.2k views',
      image: MEDIA.creamJar,
      product: byId.get('daily-hydration-cream')!,
    },
    {
      title: 'Anti-aging peptide ritual',
      views: '19.8k views',
      image: MEDIA.amberSerum,
      product: byId.get('anti-aging-renewal-serum')!,
    },
    {
      title: 'Juicy FWEE lip & cheek',
      views: '28.4k views',
      image: MEDIA.heroFloral,
      product: byId.get('fwee-bestie-moment')!,
    },
    {
      title: 'Zero white-cast SPF 50',
      views: '11.6k views',
      image: MEDIA.heroMastering,
      product: byId.get('mineral-sunscreen-spectrum')!,
    },
  ];

  const hotspotProduct =
    activePin === 'peel'
      ? byId.get('biological-peel-tea')!
      : activePin === 'serum'
        ? byId.get('spectrum-serum')!
        : byId.get('daily-hydration-cream')!;

  const currentTestimonial = HOME_TESTIMONIALS[testimonialIdx];
  const testimonialProduct = byId.get(currentTestimonial.productId) ?? PRODUCTS[0];

  return (
    <div ref={pageRef}>
      {/* ─── [0] Hero Slideshow (Smooth skin. Effortlessly. / Your skin. Glowing.) ─── */}
      <section className="relative h-[88vh] min-h-[580px] max-h-[860px] w-full overflow-hidden bg-[#2b221e]">
        <img
          key={currentSlide.id}
          src={currentSlide.image}
          alt={currentSlide.alt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/68 via-black/20 to-black/32" />

        <div className="relative z-10 h-full flex flex-col items-center justify-end pb-16 sm:pb-20 text-center px-6 text-white">
          <h1 className="gsap-home-hero text-[clamp(2.7rem,5.6vw,4.7rem)] leading-[1.03] tracking-tight font-medium">
            {currentSlide.line1}
            <br />
            <span className="font-serif-editorial italic font-normal text-[1.12em]">
              {currentSlide.line2}
            </span>
          </h1>
          <div className="gsap-home-hero mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() =>
                onNavigate(currentSlide.secondaryCta.route, {
                  collection: 'collection' in currentSlide.secondaryCta ? currentSlide.secondaryCta.collection : undefined,
                })
              }
              className="px-7 py-3 rounded-full bg-black/45 hover:bg-black/65 border border-white/60 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              {currentSlide.secondaryCta.label}
            </button>
            <button
              type="button"
              onClick={() =>
                onNavigate(currentSlide.primaryCta.route, {
                  collection: currentSlide.primaryCta.collection,
                })
              }
              className="px-7 py-3 rounded-full bg-white hover:bg-[#f4f2ec] text-[#141414] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              {currentSlide.primaryCta.label}
            </button>
          </div>

          {/* Slide pagination */}
          <div className="mt-7 flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous hero slide"
              onClick={() => setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              className="p-1.5 rounded-full bg-white/15 hover:bg-white/30 text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setSlideIdx(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? 'w-7 bg-white' : 'w-2 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next hero slide"
              onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
              className="p-1.5 rounded-full bg-white/15 hover:bg-white/30 text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ─── [1] Highlight Text with Inline Image Pills ("Own your Glow.") ─── */}
      <section className="max-w-5xl mx-auto px-6 py-16 sm:py-20 text-center">
        <p className="text-[clamp(1.7rem,3.4vw,2.85rem)] leading-[1.32] font-normal text-[var(--text-primary)] tracking-tight">
          Own your{' '}
          <span className="font-serif-editorial italic text-[1.15em]">Glow</span>
          <img
            src={MEDIA.heroFloral}
            alt=""
            className="inline-block w-14 sm:w-20 h-9 sm:h-11 object-cover rounded-full mx-2.5 align-middle border border-[var(--border-hairline)]"
          />
          . Feeling confident in the{' '}
          <img
            src={MEDIA.botanicalGreen}
            alt=""
            className="inline-block w-14 sm:w-20 h-9 sm:h-11 object-cover rounded-full mx-2 align-middle border border-[var(--border-hairline)]"
          />{' '}
          skin you&apos;re in.
        </p>
        <p className="text-sm text-[var(--text-secondary)] mt-4 max-w-xl mx-auto">
          Clean, dermatologically verified formulas crafted in refillable UV-amber and frosted
          botanical glass.
        </p>
      </section>

      {/* ─── [2] Our favorite. (Tabbed Featured Collection) ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 pb-16">
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
            <span className="font-serif-editorial italic font-normal text-[1.12em]">Our</span>{' '}
            favorite.
          </h2>

          <div
            role="tablist"
            aria-label="Favorite collections"
            className="mt-5 inline-flex flex-wrap items-center justify-center gap-1.5 p-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
          >
            {FAVORITE_TABS.map((t) => {
              const active = t.id === activeFavTab.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFavTab(t.id)}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
          {activeFavTab.ids
            .map((id) => byId.get(id))
            .filter((p): p is Product => Boolean(p))
            .map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                currency={currency}
                onQuickAdd={onQuickAdd}
                onSelect={onSelectProduct}
              />
            ))}
        </div>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => onNavigate('collection', { collection: activeFavTab.slug })}
            className="px-7 py-2.5 rounded-full border border-[var(--border-hairline)] text-xs font-semibold hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
          >
            View all {activeFavTab.label}
          </button>
        </div>
      </section>

      {/* ─── [3] Skin analysis. (Interactive Multi-Step Quiz) ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-6">
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-6 sm:px-14 py-12 sm:py-16 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-leaf)] font-medium mb-2">
            Personalized Ritual Finder
          </p>
          <h2 className="text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
            <span className="font-serif-editorial italic font-normal text-[1.12em]">Skin</span>{' '}
            analysis.
          </h2>

          {!quizStarted ? (
            <div className="mt-4 max-w-lg mx-auto space-y-6">
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Answer three quick questions about your skin type, barrier goals, and preferred
                texture to unlock a custom 3-step botanical routine.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuizStarted(true);
                  setQuizStep(0);
                  setQuizAnswers([]);
                }}
                className="px-8 py-3 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
              >
                Start skin quiz
              </button>
            </div>
          ) : quizStep < QUIZ_STEPS.length ? (
            <div className="mt-6 max-w-2xl mx-auto space-y-6">
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                Step {quizStep + 1} of {QUIZ_STEPS.length}
              </p>
              <h3 className="text-xl font-medium text-[var(--text-primary)]">
                {QUIZ_STEPS[quizStep].question}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {QUIZ_STEPS[quizStep].options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      const next = [...quizAnswers, opt];
                      setQuizAnswers(next);
                      setQuizStep((s) => s + 1);
                    }}
                    className="py-3.5 px-5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] hover:border-[var(--text-primary)] text-sm font-medium transition-colors cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setQuizStarted(false)}
                className="text-xs text-[var(--text-muted)] hover:underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="mt-6 max-w-4xl mx-auto space-y-6">
              <p className="text-sm text-[var(--text-secondary)]">
                Curated for <strong>{quizAnswers[0]}</strong> · Focus:{' '}
                <strong>{quizAnswers[1]}</strong>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-left">
                {quizMatches.map((p, i) => (
                  <div
                    key={p.id}
                    className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 flex flex-col gap-3"
                  >
                    <span className="text-[11px] font-semibold text-[var(--accent-olive)] uppercase tracking-wider">
                      Step 0{i + 1} · {p.texture}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(p)}
                      className="aspect-[4/3.6] rounded-lg overflow-hidden bg-[var(--bg-surface)] cursor-pointer"
                    >
                      <ProductVisual product={p} />
                    </button>
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold">{p.name}</h4>
                      <p className="text-xs text-[var(--text-muted)] tabular-nums mt-0.5">
                        {formatPrice(p.price, currency)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(p)}
                      className="w-full py-2 rounded-full bg-[var(--accent-olive)] hover:bg-[var(--accent-olive-hover)] text-white text-xs font-medium cursor-pointer"
                    >
                      Add to bag
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onAddBundle(quizMatches, 'Custom Quiz Routine')}
                  className="px-6 py-2.5 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
                >
                  Add full 3-step routine
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuizStep(0);
                    setQuizAnswers([]);
                  }}
                  className="px-5 py-2.5 rounded-full border border-[var(--border-hairline)] text-xs font-medium cursor-pointer"
                >
                  Retake quiz
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ─── [4] Scrolling Marquee Banner 1 ─── */}
      <div className="mt-10">
        <MarqueeStrip
          items={[
            'CLEAN BEAUTY',
            'DERMATOLOGIST TESTED',
            'REFILLABLE UV-AMBER GLASS',
            'EWG VERIFIED',
            '99.9% NATURAL ORIGIN',
          ]}
        />
      </div>

      {/* ─── [5] EURUS STORY ("Because beauty is personal.") ─── */}
      <section className="relative min-h-[480px] sm:min-h-[560px] w-full overflow-hidden bg-[#1e1c18] flex items-center justify-center text-center text-white px-6">
        <img
          src={MEDIA.heroBottles}
          alt="Eurus botanical skincare apothecary vessels"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/48" />
        <div className="relative z-10 max-w-2xl space-y-5">
          <p className="text-xs uppercase tracking-[0.26em] text-white/80">EURUS STORY</p>
          <h2 className="text-[clamp(2.2rem,4.5vw,3.8rem)] font-medium leading-[1.08]">
            Because beauty is{' '}
            <span className="font-serif-editorial italic font-normal text-[1.12em]">
              personal.
            </span>
          </h2>
          {storyExpanded && (
            <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl mx-auto">
              Founded in small-batch botanical labs, Eurus pairs cold-pressed Moroccan argan,
              organic birch sap, and clinical niacinamide so every ritual feels serene, honest,
              and deeply restorative on sensitive skin.
            </p>
          )}
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setStoryExpanded((v) => !v)}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white text-[#141414] text-sm font-medium hover:bg-[#f2efe8] transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{storyExpanded ? 'Hide story' : 'See the story'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ─── [6] Build Your Own Bundle ("Unbeatable prices with bundle.") ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
            Unbeatable prices{' '}
            <span className="font-serif-editorial italic font-normal text-[1.12em]">
              with bundle.
            </span>
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            Create your personalized skincare ritual — select any 3 items to unlock{' '}
            <strong>15% off</strong> automatically.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
            {bundlePool.map((p) => {
              const picked = bundleIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className={`rounded-xl border p-3 flex flex-col gap-2.5 transition-colors bg-[var(--bg-canvas)] ${
                    picked ? 'border-[var(--accent-olive)] ring-1 ring-[var(--accent-olive)]' : 'border-[var(--border-hairline)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(p)}
                    className="aspect-[4/4.2] rounded-lg overflow-hidden bg-[var(--bg-surface)] cursor-pointer"
                  >
                    <ProductVisual product={p} />
                  </button>
                  <div className="text-center">
                    <h3 className="text-xs font-semibold line-clamp-1">{p.name}</h3>
                    <p className="text-xs text-[var(--text-muted)] tabular-nums mt-0.5">
                      {formatPrice(p.price, currency)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBundleItem(p.id)}
                    className={`w-full py-2 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      picked
                        ? 'bg-[var(--accent-leaf)] text-white'
                        : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-alt)] text-[var(--text-primary)]'
                    }`}
                  >
                    {picked ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Selected</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to bundle</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Live Bundle Summary Box */}
          <div className="lg:col-span-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-5 lg:sticky lg:top-28">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Your Custom Trio</span>
                <span className="tabular-nums text-[var(--accent-olive)]">
                  {selectedBundleProducts.length} / 3 selected
                </span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-black/10 overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-olive)] transition-all duration-300"
                  style={{ width: `${(selectedBundleProducts.length / 3) * 100}%` }}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {[0, 1, 2].map((slot) => {
                const item = selectedBundleProducts[slot];
                return (
                  <div
                    key={slot}
                    className="h-16 rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 flex items-center justify-between gap-3"
                  >
                    {item ? (
                      <>
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-11 rounded overflow-hidden bg-[var(--bg-surface)] shrink-0">
                            <ProductVisual product={item} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-medium truncate">{item.name}</div>
                            <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                              {formatPrice(item.price, currency)}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleBundleItem(item.id)}
                          className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] underline cursor-pointer shrink-0"
                        >
                          Remove
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">
                        Slot {slot + 1} — pick any formula
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[var(--border-hairline)] space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Bundle savings</span>
                <span className="text-[var(--accent-leaf)] font-medium">
                  {bundleUnlocked
                    ? `-${formatPrice(bundleRawTotal - bundleFinalTotal, currency)} (15%)`
                    : 'Pick 3 to unlock 15% off'}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold pt-1">
                <span>Total</span>
                <span>{formatPrice(bundleFinalTotal, currency)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={selectedBundleProducts.length === 0}
              onClick={() =>
                onAddBundle(
                  selectedBundleProducts,
                  bundleUnlocked ? 'EURUS15' : 'Custom Bundle',
                )
              }
              className="w-full py-3 rounded-full bg-[var(--accent-olive)] hover:bg-[var(--accent-olive-hover)] disabled:opacity-45 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {bundleUnlocked ? 'Add 3-piece bundle (15% off)' : 'Add selected to bag'}
            </button>
          </div>
        </div>
      </section>

      {/* ─── [7] Scrolling Marquee Banner 2 (exact reference labels) ─── */}
      <MarqueeStrip
        dark
        items={['AWARD-WINNING', 'PLANT-POWERED', 'CRUELTY-FREE', 'ORGANIC']}
      />

      {/* ─── [8] Promotion Banner ("Mega Deal 70% OFF") ─── */}
      <section className="relative py-20 sm:py-24 overflow-hidden bg-[#2f2820] text-white">
        <img
          src={MEDIA.heroMastering}
          alt="Mega Deal 70% OFF"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/58" />
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center space-y-5">
          <p className="text-xs uppercase tracking-[0.22em] text-white/80">Limited Time Offer</p>
          <h2 className="text-[clamp(2.2rem,4.6vw,3.9rem)] font-semibold tracking-tight leading-none">
            Mega Deal 70% OFF
          </h2>
          <p className="text-sm sm:text-base text-white/85">
            Going fast! Secure your order now before seasonal botanical batches sell out.
          </p>
          <div className="inline-grid grid-cols-4 gap-3 sm:gap-4 pt-2 tabular-nums">
            {[
              { label: 'Days', v: days },
              { label: 'Hours', v: hours },
              { label: 'Mins', v: minutes },
              { label: 'Secs', v: seconds },
            ].map((u) => (
              <div
                key={u.label}
                className="w-16 sm:w-20 py-3 rounded-lg bg-black/45 border border-white/20"
              >
                <div className="text-xl sm:text-2xl font-semibold">
                  {String(u.v).padStart(2, '0')}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-white/75 mt-0.5">
                  {u.label}
                </div>
              </div>
            ))}
          </div>
          <div className="pt-3">
            <button
              type="button"
              onClick={() => onNavigate('promo')}
              className="px-8 py-3 rounded-full bg-white text-[#141414] text-sm font-medium hover:bg-[#f2efe8] transition-colors cursor-pointer"
            >
              Claim vouchers &amp; shop
            </button>
          </div>
        </div>
      </section>

      {/* ─── [9] Collage ("Your Skin. Your Confidence.") ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
            <span className="font-serif-editorial italic font-normal text-[1.12em]">
              Your Skin.
            </span>{' '}
            Your Confidence.
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            Six daily essentials, one perfect routine for balanced luminosity.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 relative rounded-xl overflow-hidden bg-[var(--bg-surface)] min-h-[380px]">
            <img
              src={MEDIA.botanicalGreen}
              alt="Daily botanical routine"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-8 text-white">
              <div className="max-w-sm">
                <p className="text-xs uppercase tracking-wider text-white/80 mb-1">
                  Serum &amp; Boosters
                </p>
                <p className="text-2xl font-serif-editorial italic leading-snug">
                  Targeted actives layered in pure botanical water.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('collection', { collection: 'serum-boosters' })}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4 cursor-pointer"
                >
                  Shop Serum &amp; Boosters <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-5">
            {collageProducts.map((p) => (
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

      {/* ─── [10] Interactive Three.js 3D Packaging Atelier ─── */}
      {activeAtelier && (
        <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-hairline)] items-stretch">
            <div className="lg:col-span-7 h-[390px] sm:h-[470px] lg:h-[520px] relative">
              <SkincareBottle3D config={activeAtelier.bottle3d} />
            </div>

            <div className="lg:col-span-5 p-7 sm:p-11 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs text-[var(--accent-leaf)] font-medium tracking-wider uppercase mb-2">
                  Interactive 3D Packaging
                </p>
                <h2 className="text-3xl font-medium text-[var(--text-primary)] leading-tight">
                  Crafted in{' '}
                  <span className="font-serif-editorial italic font-normal text-[1.12em]">
                    UV-amber
                  </span>{' '}
                  &amp; frosted glass.
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-3 leading-relaxed">
                  Drag to inspect our refillable vessels, switch angles, or open the cap to preview
                  glass pipettes and airtight barrier seals.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {atelierProducts.map((item) => {
                  const active = item.id === activeAtelier.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAtelierId(item.id)}
                      className={`px-3.5 py-2.5 rounded-lg text-left border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--bg-canvas)] border-[var(--text-primary)] text-[var(--text-primary)]'
                          : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]/60'
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">{item.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                        {formatPrice(item.price, currency)}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onQuickAdd(activeAtelier)}
                  className="px-6 py-3 rounded-full bg-[var(--accent-olive)] hover:bg-[var(--accent-olive-hover)] text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Add to cart · {formatPrice(activeAtelier.price, currency)}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProduct(activeAtelier, false)}
                  className="px-5 py-3 rounded-full border border-[var(--border-hairline)] hover:bg-[var(--bg-canvas)] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  View page
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── [11] Before & After Draggable Image Comparison Slider ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Clinical Results · 28 Days
            </p>
            <h2 className="text-3xl font-medium text-[var(--text-primary)] leading-tight">
              Visible{' '}
              <span className="font-serif-editorial italic font-normal text-[1.12em]">
                radiance
              </span>{' '}
              you can measure.
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Slide to compare texture, tone evenness, and dewy barrier luminosity after four weeks
              of twice-daily Anti-Aging Renewal Serum and Daily Hydration Cream.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[var(--border-hairline)] tabular-nums">
              <div>
                <div className="text-2xl font-semibold">96%</div>
                <div className="text-xs text-[var(--text-muted)]">Felt calmer skin in 7 days</div>
              </div>
              <div>
                <div className="text-2xl font-semibold">+48%</div>
                <div className="text-xs text-[var(--text-muted)]">Moisture retention at 24h</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[var(--bg-surface)] select-none">
              {/* After layer (full) */}
              <img
                src={MEDIA.heroFloral}
                alt="After 28 days of Eurus ritual"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* Before layer (clipped, subtle desaturated muted tone) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - comparePos}% 0 0)` }}
              >
                <img
                  src={MEDIA.heroFloral}
                  alt="Before starting Eurus ritual"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover grayscale-[45%] contrast-[0.9] brightness-[0.92]"
                />
              </div>

              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/55 text-white text-[11px] font-medium">
                Before
              </span>
              <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white/90 text-[#141414] text-[11px] font-medium">
                After
              </span>

              {/* Divider Line & Handle */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-white shadow-md pointer-events-none"
                style={{ left: `${comparePos}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white text-[#141414] shadow-lg flex items-center justify-center">
                  <MoveHorizontal className="w-4 h-4" />
                </div>
              </div>

              <input
                type="range"
                min={5}
                max={95}
                value={comparePos}
                aria-label="Compare before and after skincare results"
                onChange={(e) => setComparePos(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── [12 & 13] Product star of this season + Shop the Look (Biological Peel Tea) ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-12">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)] mb-1">
            Shop The Look
          </p>
          <h2 className="text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
            Product{' '}
            <span className="font-serif-editorial italic font-normal text-[1.12em]">star</span> of
            this season.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 relative aspect-[16/11] rounded-2xl overflow-hidden bg-[var(--bg-surface)]">
            <img
              src={MEDIA.heroBottles}
              alt="Shop the look shelfie with clickable hotspots"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover"
            />
            {[
              { id: 'peel' as const, x: '34%', y: '56%', label: 'Biological Peel Tea' },
              { id: 'cream' as const, x: '50%', y: '58%', label: 'Daily Hydration Cream' },
              { id: 'serum' as const, x: '66%', y: '62%', label: 'Spectrum Serum' },
            ].map((pin) => (
              <button
                key={pin.id}
                type="button"
                aria-label={`Highlight ${pin.label}`}
                onClick={() => setActivePin(pin.id)}
                style={{ left: pin.x, top: pin.y }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center transition-transform cursor-pointer ${
                  activePin === pin.id
                    ? 'bg-[#1a1a1a] text-white scale-115'
                    : 'bg-white/90 text-[#1a1a1a] hover:scale-105'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>

          <div className="lg:col-span-5 max-w-sm mx-auto w-full space-y-4">
            <div className="text-xs font-medium text-[var(--accent-leaf)] uppercase tracking-wider text-center">
              Featured Hotspot
            </div>
            <ProductCard
              product={hotspotProduct}
              currency={currency}
              onQuickAdd={onQuickAdd}
              onSelect={onSelectProduct}
            />
          </div>
        </div>
      </section>

      {/* ─── [14] Product Attribute Comparison Table ("Find your perfect match!") ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)] mb-1">
            A side-by-side look at our face care essentials
          </p>
          <h2 className="text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
            Find your{' '}
            <span className="font-serif-editorial italic font-normal text-[1.12em]">
              perfect match!
            </span>
          </h2>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)]">
          <table className="w-full min-w-[720px] text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
                <th className="p-4 text-xs font-semibold text-[var(--text-muted)] w-44">
                  Attribute
                </th>
                {compareTableProducts.map((p) => (
                  <th key={p.id} className="p-4 text-center align-bottom">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(p)}
                      className="mx-auto block w-20 h-22 rounded-md overflow-hidden bg-[var(--bg-canvas)] mb-2 cursor-pointer"
                    >
                      <ProductVisual product={p} />
                    </button>
                    <div className="text-xs font-semibold text-[var(--text-primary)] line-clamp-2">
                      {p.name}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs">
              <tr>
                <td className="p-4 font-medium text-[var(--text-muted)]">Price</td>
                {compareTableProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center font-semibold tabular-nums">
                    {formatPrice(p.price, currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--text-muted)]">Key Active</td>
                {compareTableProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center text-[var(--text-secondary)]">
                    {p.keyIngredients[0]}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--text-muted)]">Texture</td>
                {compareTableProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center text-[var(--text-secondary)]">
                    {p.texture}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--text-muted)]">Best For</td>
                {compareTableProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center text-[var(--text-secondary)]">
                    {p.skinTypes.slice(0, 2).join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--text-muted)]">Cruelty-Free</td>
                {compareTableProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center text-[var(--accent-leaf)] font-medium">
                    Yes
                  </td>
                ))}
              </tr>
              <tr className="bg-[var(--bg-surface)]/60">
                <td className="p-4 font-semibold text-[var(--text-primary)]">Conclusion:</td>
                {compareTableProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center">
                    <button
                      type="button"
                      onClick={() => onQuickAdd(p)}
                      className="px-4 py-1.5 rounded-full bg-[var(--accent-olive)] hover:bg-[var(--accent-olive-hover)] text-white text-[11px] font-medium cursor-pointer whitespace-nowrap"
                    >
                      Add to cart
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ─── [15] 3-Column Editorial Media Gallery ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: 'The ultimate',
              italic: 'body care.',
              cta: 'Shop body care',
              slug: 'dullness' as CollectionSlug,
              image: MEDIA.heroBottles,
            },
            {
              title: 'The ultimate',
              italic: 'skin retouch.',
              cta: 'Shop skin retouch',
              slug: 'make-up' as CollectionSlug,
              image: MEDIA.heroFloral,
            },
            {
              title: 'Serum for',
              italic: 'sensitive.',
              cta: 'Shop serum',
              slug: 'sensitive-skin' as CollectionSlug,
              image: MEDIA.botanicalGreen,
            },
          ].map((card) => (
            <button
              key={card.cta}
              type="button"
              onClick={() => onNavigate('collection', { collection: card.slug })}
              className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-[var(--bg-surface)] text-left cursor-pointer"
            >
              <img
                src={card.image}
                alt={`${card.title} ${card.italic}`}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent p-7 flex flex-col justify-end text-white">
                <h3 className="text-2xl sm:text-3xl font-medium leading-tight">
                  {card.title}{' '}
                  <span className="font-serif-editorial italic font-normal text-[1.12em]">
                    {card.italic}
                  </span>
                </h3>
                <span className="mt-3 text-xs font-semibold underline underline-offset-4 inline-flex items-center gap-1">
                  {card.cta} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ─── [16] Video Shopping Row ("Shop premium for pennies.") ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
            Shop{' '}
            <span className="font-serif-editorial italic font-normal text-[1.12em]">premium</span>{' '}
            for pennies.
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            Tap any ritual card to inspect texture notes or add straight to bag.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {videoCards.map((vc) => (
            <div
              key={vc.title}
              className="group relative aspect-[9/14] rounded-xl overflow-hidden bg-[#22201d]"
            >
              <img
                src={vc.image}
                alt={vc.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />

              <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-white text-[11px]">
                <span className="px-2.5 py-0.5 rounded-full bg-black/45">{vc.views}</span>
                <button
                  type="button"
                  aria-label={`Open ${vc.product.name} page`}
                  onClick={() => onSelectProduct(vc.product, true)}
                  className="w-7 h-7 rounded-full bg-white/90 text-[#141414] flex items-center justify-center cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                </button>
              </div>

              <div className="absolute inset-x-3 bottom-3 space-y-2">
                <p className="text-white text-xs font-medium px-1">{vc.title}</p>
                <div className="rounded-lg bg-white text-[#141414] p-2.5 flex items-center justify-between gap-2 shadow-lg">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(vc.product)}
                    className="min-w-0 text-left cursor-pointer"
                  >
                    <div className="text-[11px] font-semibold truncate">{vc.product.name}</div>
                    <div className="text-[11px] text-[#585651] tabular-nums">
                      {formatPrice(vc.product.price, currency)}
                    </div>
                  </button>
                  <button
                    type="button"
                    aria-label={`Quick add ${vc.product.name}`}
                    onClick={() => onQuickAdd(vc.product)}
                    className="w-7 h-7 rounded-full bg-[var(--accent-olive)] text-white flex items-center justify-center shrink-0 hover:bg-[var(--accent-olive-hover)] cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── [17] Sticky Ritual Story ("A Ritual Worth Embracing.") ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden min-h-[420px]">
            <img
              src={MEDIA.heroMastering}
              alt="A Ritual Worth Embracing"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center gap-7 lg:pl-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-leaf)] mb-2">
                Beauty, in all natural.
              </p>
              <h2 className="text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
                A Ritual Worth{' '}
                <span className="font-serif-editorial italic font-normal text-[1.12em]">
                  Embracing.
                </span>
              </h2>
            </div>

            {[
              {
                num: '01.',
                title: 'Cleanse with calm botanicals',
                copy: 'Amino-acid and PHA gels lift daily pollution and SPF while preserving natural skin lipids.',
              },
              {
                num: '02.',
                title: 'Treat with concentrated drops',
                copy: 'Cold-pressed argan, vitamin C, and bakuchiol peptides replenish deep barrier resilience.',
              },
              {
                num: '03.',
                title: 'Seal & protect all day',
                copy: 'Whipped ceramide creams and sheer zinc SPF 50 finish with zero heaviness or white cast.',
              },
            ].map((step) => (
              <div key={step.num} className="pt-5 border-t border-[var(--border-hairline)]">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  <span className="text-[var(--accent-olive)] mr-2 tabular-nums">{step.num}</span>
                  {step.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                  {step.copy}
                </p>
              </div>
            ))}

            <div>
              <button
                type="button"
                onClick={onOpenBooking}
                className="px-6 py-2.5 rounded-full border border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] text-xs font-semibold cursor-pointer"
              >
                Book an esthetician consultation
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── [18] Testimonials with Product Card ("Customers love us.") ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16">
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-7 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Customers love us.
            </p>
            <div className="inline-flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-4 h-4 fill-[#9b9683] text-[#9b9683]" />
              ))}
            </div>
            <h2 className="text-2xl sm:text-4xl font-medium leading-tight">
              &ldquo;{currentTestimonial.quoteTitle}&rdquo;
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
              {currentTestimonial.quote}
            </p>
            <div className="text-xs">
              <div className="font-semibold text-[var(--text-primary)]">
                {currentTestimonial.author}
              </div>
              <div className="text-[var(--text-muted)]">{currentTestimonial.role}</div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={() =>
                  setTestimonialIdx(
                    (i) => (i - 1 + HOME_TESTIMONIALS.length) % HOME_TESTIMONIALS.length,
                  )
                }
                className="p-2.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-alt)] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                {testimonialIdx + 1} / {HOME_TESTIMONIALS.length}
              </span>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={() => setTestimonialIdx((i) => (i + 1) % HOME_TESTIMONIALS.length)}
                className="p-2.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-alt)] cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 max-w-xs mx-auto w-full bg-[var(--bg-canvas)] rounded-xl p-4 border border-[var(--border-hairline)]">
            <ProductCard
              product={testimonialProduct}
              currency={currency}
              onQuickAdd={onQuickAdd}
              onSelect={onSelectProduct}
            />
          </div>
        </div>
      </section>

      {/* ─── [19 & 20] Question & Beauty. (FAQ Accordion) ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
            <span className="font-serif-editorial italic font-normal text-[1.12em]">Question</span>{' '}
            &amp; Beauty.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 rounded-xl overflow-hidden bg-[var(--bg-surface)] aspect-[4/3.6]">
            <img
              src={MEDIA.amberSerum}
              alt="Eurus botanical apothecary dropper"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 space-y-2.5">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-sm font-medium cursor-pointer hover:bg-[var(--bg-surface)]/60 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── [21] As seen on the GRAM. ─── */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-10 pb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
            As seen on the{' '}
            <span className="font-serif-editorial italic font-normal text-[1.12em]">GRAM.</span>
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-1 inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> @eurus.botanical · Share your glow
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {[
            { image: MEDIA.botanicalGreen, label: 'Biological Peel Tea', id: 'biological-peel-tea' },
            { image: MEDIA.creamJar, label: 'Daily Hydration Cream', id: 'daily-hydration-cream' },
            { image: MEDIA.heroBottles, label: 'Milk & Honey Lotion', id: 'hydrating-milk-and-honey-body-lotion' },
            { image: MEDIA.amberSerum, label: 'Anti-Aging Serum', id: 'anti-aging-renewal-serum' },
            { image: MEDIA.heroFloral, label: 'FWEE Bestie Moment', id: 'fwee-bestie-moment' },
          ].map((tile) => {
            const prod = byId.get(tile.id) ?? PRODUCTS[0];
            return (
              <button
                key={tile.label}
                type="button"
                onClick={() => onSelectProduct(prod)}
                className="group relative aspect-square rounded-lg overflow-hidden bg-[var(--bg-surface)] cursor-pointer"
              >
                <img
                  src={tile.image}
                  alt={tile.label}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-end p-3">
                  <span className="text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                    <Leaf className="w-3 h-3" /> {tile.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
