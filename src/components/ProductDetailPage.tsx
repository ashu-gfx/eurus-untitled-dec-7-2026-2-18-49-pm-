import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  ChevronDown,
  Image as ImageIcon,
  Leaf,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { COLLECTION_DEFINITIONS, PRODUCTS } from '../data/catalog';
import type { CollectionSlug, CurrencyCode, PageRoute, Product } from '../types/store';
import { formatPrice } from '../utils/storeLogic';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';
import { SkincareBottle3D } from './SkincareBottle3D';

interface ProductDetailPageProps {
  product: Product;
  initial3D?: boolean;
  currency: CurrencyCode;
  onNavigate: (route: PageRoute, options?: { collection?: CollectionSlug }) => void;
  onAddToCart: (product: Product, size: string, qty: number, openCheckout?: boolean) => void;
  onSelectProduct: (product: Product, startIn3D?: boolean) => void;
}

export function ProductDetailPage({
  product,
  initial3D = false,
  currency,
  onNavigate,
  onAddToCart,
  onSelectProduct,
}: ProductDetailPageProps) {
  const [viewMode, setViewMode] = useState<'photo' | '3d'>(initial3D ? '3d' : 'photo');
  const [size, setSize] = useState(product.sizes[0]);
  const [shade, setShade] = useState(product.shades?.[0]?.name ?? '');
  const [qty, setQty] = useState(1);
  const [openTab, setOpenTab] = useState<string>('description');

  useEffect(() => {
    setViewMode(initial3D ? '3d' : 'photo');
    setSize(product.sizes[0]);
    setShade(product.shades?.[0]?.name ?? '');
    setQty(1);
  }, [product, initial3D]);

  const primaryCollectionSlug: CollectionSlug =
    product.collections?.[0] ?? 'black-friday';
  const primaryCollection = COLLECTION_DEFINITIONS[primaryCollectionSlug];

  const related = useMemo(
    () =>
      PRODUCTS.filter(
        (p) =>
          p.id !== product.id &&
          (p.category === product.category ||
            p.collections?.some((c) => product.collections?.includes(c))),
      ).slice(0, 4),
    [product],
  );

  const selectedLabel = shade ? `${shade} / ${size}` : size;
  const fullStars = Math.round(product.rating);

  return (
    <div className="pt-26 pb-16">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="border-b border-[var(--border-hairline)] py-3 px-5 sm:px-8 text-xs text-[var(--text-muted)]"
      >
        <div className="max-w-[1440px] mx-auto flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-[var(--text-primary)] cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true">›</span>
          <button
            type="button"
            onClick={() => onNavigate('collection', { collection: primaryCollectionSlug })}
            className="hover:text-[var(--text-primary)] cursor-pointer"
          >
            {primaryCollection.title}
          </button>
          <span aria-hidden="true">›</span>
          <span className="text-[var(--text-primary)] font-medium">{product.name}</span>
        </div>
      </nav>

      {/* Main Split PDP */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Sticky Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-4">
            <div className="relative aspect-[4/4.2] w-full rounded-xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
              {viewMode === '3d' ? (
                <SkincareBottle3D config={product.bottle3d} />
              ) : (
                <ProductVisual product={product} />
              )}

              <div className="absolute top-4 left-4 flex items-center gap-1 bg-white/95 text-[#141414] border border-black/10 rounded-full p-1 shadow-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                    viewMode === 'photo' ? 'bg-[#1a1a1a] text-white' : 'hover:bg-black/5'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Studio Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                    viewMode === '3d' ? 'bg-[#1a1a1a] text-white' : 'hover:bg-black/5'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>Interactive 3D</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`aspect-[4/3] rounded-lg overflow-hidden bg-[var(--bg-surface)] border-2 cursor-pointer ${
                  viewMode === 'photo'
                    ? 'border-[var(--text-primary)]'
                    : 'border-transparent hover:border-[var(--border-hairline)]'
                }`}
              >
                <ProductVisual product={product} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`aspect-[4/3] rounded-lg bg-[var(--bg-surface)] border-2 flex flex-col items-center justify-center gap-1 text-xs font-medium cursor-pointer ${
                  viewMode === '3d'
                    ? 'border-[var(--text-primary)]'
                    : 'border-transparent hover:border-[var(--border-hairline)]'
                }`}
              >
                <Box className="w-5 h-5 text-[var(--accent-olive)]" />
                <span>360° 3D Vessel</span>
              </button>
              <div className="aspect-[4/3] rounded-lg bg-[var(--bg-surface)] p-3 flex flex-col justify-center items-center text-center text-[11px] text-[var(--text-secondary)]">
                <Leaf className="w-4 h-4 text-[var(--accent-leaf)] mb-1" />
                <span className="font-semibold text-[var(--text-primary)]">99.9% Natural</span>
                <span>Cruelty-Free</span>
              </div>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span className="uppercase tracking-wider font-medium">{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{product.category}</span>
                {product.crueltyFree && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[var(--accent-leaf)] inline-flex items-center gap-1">
                      <Leaf className="w-3 h-3" /> Cruelty-free
                    </span>
                  </>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
                {product.name}
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">{product.subtitle}</p>

              <div className="flex items-center gap-2 pt-1 text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i <= fullStars ? 'fill-[#9b9683] text-[#9b9683]' : 'text-[#d4d1c8]'
                      }`}
                    />
                  ))}
                </span>
                <span className="font-medium text-[var(--text-primary)] tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewCount} verified reviews)</span>
              </div>
            </div>

            <div className="flex items-baseline gap-3 tabular-nums pb-4 border-b border-[var(--border-hairline)]">
              <span className="text-2xl font-semibold text-[var(--text-primary)]">
                {formatPrice(product.price, currency)}
              </span>
              {product.compareAtPrice && (
                <>
                  <span className="text-base text-[var(--text-muted)] line-through">
                    {formatPrice(product.compareAtPrice, currency)}
                  </span>
                  <span className="text-xs font-semibold text-[var(--accent-leaf)]">
                    Save {Math.round((1 - product.price / product.compareAtPrice) * 100)}%
                  </span>
                </>
              )}
              <span className="ml-auto text-xs text-[var(--accent-leaf)] font-medium">
                {product.inStock ? 'In stock' : 'Sold out'}
              </span>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {product.description}
            </p>

            {/* Shade selector (for Makeup / Lipstick SKUs) */}
            {product.shades && product.shades.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-medium">
                  Shade: <span className="text-[var(--text-muted)]">{shade}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  {product.shades.map((s) => (
                    <button
                      key={s.name}
                      type="button"
                      title={s.name}
                      aria-label={`Select shade ${s.name}`}
                      onClick={() => setShade(s.name)}
                      className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                        shade === s.name
                          ? 'border-[var(--text-primary)] scale-110'
                          : 'border-white ring-1 ring-black/15'
                      }`}
                      style={{ backgroundColor: s.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size selector */}
            <div className="space-y-2.5">
              <div className="text-xs font-medium">
                Size: <span className="text-[var(--text-muted)]">{size}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`px-5 py-2.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      size === s
                        ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] border-transparent'
                        : 'border-[var(--border-hairline)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Primary CTAs */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[var(--border-hairline)] rounded-full">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-3 hover:bg-[var(--bg-surface)] rounded-l-full cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-medium tabular-nums">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => q + 1)}
                    className="p-3 hover:bg-[var(--bg-surface)] rounded-r-full cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToCart(product, selectedLabel, qty)}
                  className="flex-1 py-3.5 px-6 rounded-full bg-[var(--accent-olive)] hover:bg-[var(--accent-olive-hover)] text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Add to cart · {formatPrice(product.price * qty, currency)}
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAddToCart(product, selectedLabel, qty, true)}
                className="w-full py-3.5 px-6 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
              >
                Buy it now
              </button>
            </div>

            {/* Trust highlights */}
            <div className="grid grid-cols-3 gap-3 py-4 border-y border-[var(--border-hairline)] text-center text-[11px] text-[var(--text-secondary)]">
              <div className="flex flex-col items-center gap-1">
                <Truck className="w-4 h-4 text-[var(--text-primary)] stroke-[1.4]" />
                <span>Free over $75</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-[var(--text-primary)] stroke-[1.4]" />
                <span>Dermatologist tested</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <RotateCcw className="w-4 h-4 text-[var(--text-primary)] stroke-[1.4]" />
                <span>30-day returns</span>
              </div>
            </div>

            {/* Collapsible Accordions */}
            <div className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
              {[
                {
                  id: 'description',
                  label: 'Description & Skin Types',
                  body: `${product.description} Recommended for ${product.skinTypes.join(', ')}. Texture: ${product.texture}.`,
                },
                {
                  id: 'ingredients',
                  label: 'Key Ingredients',
                  body: product.keyIngredients.join(' · '),
                },
                {
                  id: 'usage',
                  label: 'How to Use',
                  body: product.howToUse,
                },
                {
                  id: 'shipping',
                  label: 'Shipping & Returns',
                  body: 'Dispatched within 24 hours in FSC-certified recyclable packaging. Complimentary express shipping on orders over $75 USD and hassle-free 30-day returns.',
                },
              ].map((acc) => {
                const isOpen = openTab === acc.id;
                return (
                  <div key={acc.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenTab(isOpen ? '' : acc.id)}
                      className="w-full py-4 flex items-center justify-between text-sm font-medium cursor-pointer text-left"
                    >
                      <span>{acc.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                        {acc.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-8 border-t border-[var(--border-hairline)]">
        <h2 className="text-center text-2xl sm:text-3xl font-medium mb-10">
          <span className="font-serif-editorial italic font-normal text-[1.12em]">You may</span>{' '}
          also like.
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
          {related.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              currency={currency}
              onQuickAdd={(prod) => onAddToCart(prod, prod.sizes[0], 1)}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
