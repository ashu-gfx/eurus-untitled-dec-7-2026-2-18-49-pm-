import { Box, Leaf, Star } from 'lucide-react';
import type { CurrencyCode, Product } from '../types/store';
import { formatPrice } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  currency: CurrencyCode;
  layout?: 'grid' | 'list';
  onQuickAdd: (product: Product) => void;
  onSelect: (product: Product, startIn3D?: boolean) => void;
}

export function ProductCard({
  product,
  currency,
  layout = 'grid',
  onQuickAdd,
  onSelect,
}: ProductCardProps) {
  const fullStars = Math.round(product.rating);

  if (layout === 'list') {
    return (
      <article className="group flex flex-col sm:flex-row gap-6 p-4 border-b border-[var(--border-hairline)] items-start sm:items-center">
        <button
          type="button"
          onClick={() => onSelect(product, false)}
          className="relative w-full sm:w-44 aspect-[4/4.3] rounded-md overflow-hidden bg-[var(--bg-surface)] shrink-0 cursor-pointer text-left"
        >
          <ProductVisual product={product} />
          {product.bestSeller && (
            <span className="absolute top-2.5 left-2.5 bg-[#111111] text-white text-[10px] font-semibold tracking-wider px-2 py-0.5">
              BEST SELLER
            </span>
          )}
        </button>

        <div className="flex-1 min-w-0">
          {product.crueltyFree && (
            <div className="inline-flex items-center gap-1.5 text-[11px] text-[var(--accent-leaf)] mb-1">
              <Leaf className="w-3 h-3" aria-hidden="true" />
              <span>Cruelty-free</span>
            </div>
          )}
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            <button
              type="button"
              onClick={() => onSelect(product, false)}
              className="hover:underline text-left cursor-pointer"
            >
              {product.name}
            </button>
          </h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-2 max-w-2xl">
            {product.description}
          </p>
          <div className="flex items-center gap-3 mt-2 text-xs text-[var(--text-muted)]">
            <span>{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{product.texture}</span>
            <span aria-hidden="true">·</span>
            <span>{product.sizes.join(' / ')}</span>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 shrink-0">
          <div className="text-right tabular-nums">
            <span className="text-base font-semibold text-[var(--text-primary)]">
              {formatPrice(product.price, currency)}
            </span>
            {product.compareAtPrice && (
              <span className="ml-2 text-sm text-[var(--text-muted)] line-through">
                {formatPrice(product.compareAtPrice, currency)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelect(product, true)}
              className="px-3 py-2 text-xs font-medium border border-[var(--border-hairline)] rounded-full hover:bg-[var(--bg-surface)] transition-colors cursor-pointer whitespace-nowrap"
            >
              3D View
            </button>
            <button
              type="button"
              onClick={() => onQuickAdd(product)}
              className="px-4 py-2 text-xs font-medium rounded-full bg-[var(--accent-olive)] hover:bg-[var(--accent-olive-hover)] text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Add to cart
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-md bg-[var(--bg-surface)]">
        <button
          type="button"
          onClick={() => onSelect(product, false)}
          aria-label={`View ${product.name}`}
          className="block w-full h-full cursor-pointer"
        >
          <ProductVisual product={product} />
        </button>

        {product.bestSeller && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 bg-[#111111] text-white text-[10px] font-semibold tracking-wider px-2 py-0.5">
            BEST SELLER
          </span>
        )}
        {!product.bestSeller && product.compareAtPrice && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 bg-[#4e6b52] text-white text-[10px] font-semibold tracking-wider px-2 py-0.5">
            SAVE {Math.round((1 - product.price / product.compareAtPrice) * 100)}%
          </span>
        )}

        <button
          type="button"
          onClick={() => onSelect(product, true)}
          aria-label={`Inspect ${product.name} in 3D`}
          title="Inspect in 3D"
          className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/90 text-[#1a1a1a] text-[10px] font-medium shadow-xs opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 hover:bg-white cursor-pointer"
        >
          <Box className="w-3 h-3" aria-hidden="true" />
          <span>3D</span>
        </button>

        {/* Eurus signature olive-taupe hover Add to cart pill */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 transition-all duration-200 ease-out">
          <button
            type="button"
            onClick={() => onQuickAdd(product)}
            className="w-full py-2.5 px-4 rounded-full bg-[var(--accent-olive)] hover:bg-[var(--accent-olive-hover)] text-white text-xs font-medium tracking-wide shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            Add to cart
          </button>
        </div>
      </div>

      <div className="pt-3.5 text-center flex flex-col items-center gap-1">
        {product.crueltyFree && (
          <div className="inline-flex items-center gap-1 text-[11px] text-[var(--accent-leaf)]">
            <Leaf className="w-3 h-3" aria-hidden="true" />
            <span>Cruelty-free</span>
          </div>
        )}

        <h3 className="text-[13.5px] font-medium text-[var(--text-primary)] leading-snug line-clamp-2 px-1">
          <button
            type="button"
            onClick={() => onSelect(product, false)}
            className="hover:underline cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        <div className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]" aria-label={`Rated ${product.rating} out of 5`}>
          <span className="inline-flex items-center">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={`w-3 h-3 ${
                  i <= fullStars ? 'fill-[#9b9683] text-[#9b9683]' : 'text-[#d4d1c8]'
                }`}
                aria-hidden="true"
              />
            ))}
          </span>
          <span className="tabular-nums">({product.reviewCount})</span>
        </div>

        <div className="text-[13px] font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
          {product.compareAtPrice ? (
            <>
              <span className="text-[var(--text-primary)]">{formatPrice(product.price, currency)}</span>
              <span className="ml-1.5 text-[var(--text-muted)] line-through text-xs">
                {formatPrice(product.compareAtPrice, currency)}
              </span>
            </>
          ) : (
            <span>
              {product.sizes.length > 1 ? 'From ' : ''}
              {formatPrice(product.price, currency)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
