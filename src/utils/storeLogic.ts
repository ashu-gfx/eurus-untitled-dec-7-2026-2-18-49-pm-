import { CURRENCY_RATES } from '../data/catalog';
import type {
  CartItem,
  CheckoutForm,
  CurrencyCode,
  FilterState,
  Product,
  SortOption,
  Voucher,
} from '../types/store';

export const FREE_SHIPPING_THRESHOLD_USD = 75;
export const STANDARD_SHIPPING_USD = 12;

export function formatPrice(amountUsd: number, currency: CurrencyCode = 'USD'): string {
  const cfg = CURRENCY_RATES[currency];
  const converted = amountUsd * cfg.rate;
  return `${cfg.symbol}${converted.toFixed(2)}`;
}

export function filterAndSortProducts(
  products: Product[],
  filters: FilterState,
  sort: SortOption = 'featured',
): Product[] {
  const q = filters.searchQuery.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (filters.category !== 'all' && p.category !== filters.category) return false;
    if (filters.availability === 'in-stock' && !p.inStock) return false;
    if (filters.availability === 'on-sale' && !p.compareAtPrice) return false;

    if (filters.priceRange === 'under-50' && p.price >= 50) return false;
    if (filters.priceRange === '50-80' && (p.price < 50 || p.price > 80)) return false;
    if (filters.priceRange === 'over-80' && p.price <= 80) return false;

    if (filters.brand !== 'all' && p.brand !== filters.brand) return false;
    if (filters.skinType !== 'all' && !p.skinTypes.includes(filters.skinType as Product['skinTypes'][number])) {
      return false;
    }
    if (filters.size !== 'all' && !p.sizes.includes(filters.size)) return false;
    if (filters.texture !== 'all' && p.texture !== filters.texture) return false;
    if (filters.ingredient !== 'all' && p.ingredient !== filters.ingredient) return false;

    if (q) {
      const hay = `${p.name} ${p.subtitle} ${p.brand} ${p.category} ${p.ingredient} ${p.texture}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating-desc':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'newest':
      sorted.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
      break;
    case 'featured':
    default:
      sorted.sort(
        (a, b) =>
          Number(Boolean(b.bestSeller)) - Number(Boolean(a.bestSeller)) ||
          b.reviewCount - a.reviewCount,
      );
      break;
  }

  return sorted;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  freeShippingRemaining: number;
  voucherApplied: boolean;
  voucherMessage: string | null;
}

export function calculateCartTotals(
  items: CartItem[],
  products: Product[],
  voucher: Voucher | null,
): CartTotals {
  const byId = new Map(products.map((p) => [p.id, p]));
  let itemCount = 0;
  let subtotal = 0;

  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product || item.quantity <= 0) continue;
    itemCount += item.quantity;
    subtotal += product.price * item.quantity;
  }

  let discount = 0;
  let voucherApplied = false;
  let voucherMessage: string | null = null;
  let shipping = itemCount === 0 || subtotal >= FREE_SHIPPING_THRESHOLD_USD ? 0 : STANDARD_SHIPPING_USD;

  if (voucher && itemCount > 0) {
    if (subtotal < voucher.minSpend) {
      voucherMessage = `Add $${(voucher.minSpend - subtotal).toFixed(2)} more to unlock ${voucher.code}.`;
    } else {
      voucherApplied = true;
      if (voucher.type === 'percent') {
        discount = Math.round(subtotal * (voucher.value / 100) * 100) / 100;
        voucherMessage = `${voucher.code} applied (${voucher.value}% off)`;
      } else if (voucher.type === 'fixed') {
        discount = Math.min(subtotal, voucher.value);
        voucherMessage = `${voucher.code} applied ($${voucher.value} off)`;
      } else if (voucher.type === 'shipping') {
        shipping = 0;
        voucherMessage = `${voucher.code} applied (Free express shipping)`;
      }
    }
  }

  const total = Math.max(0, Math.round((subtotal - discount + shipping) * 100) / 100);
  const freeShippingRemaining = Math.max(0, Math.round((FREE_SHIPPING_THRESHOLD_USD - subtotal) * 100) / 100);

  return {
    itemCount,
    subtotal: Math.round(subtotal * 100) / 100,
    discount,
    shipping,
    total,
    freeShippingRemaining,
    voucherApplied,
    voucherMessage,
  };
}

export function countActiveFilters(filters: FilterState): number {
  let count = 0;
  if (filters.category !== 'all') count++;
  if (filters.availability !== 'all') count++;
  if (filters.priceRange !== 'all') count++;
  if (filters.brand !== 'all') count++;
  if (filters.skinType !== 'all') count++;
  if (filters.size !== 'all') count++;
  if (filters.texture !== 'all') count++;
  if (filters.ingredient !== 'all') count++;
  if (filters.searchQuery.trim() !== '') count++;
  return count;
}

export function validateCheckoutForm(form: CheckoutForm): Record<string, string> {
  const errors: Record<string, string> = {};
  if (form.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (form.phone.replace(/\D/g, '').length < 7) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (form.address.trim().length < 5) {
    errors.address = 'Please enter your delivery address.';
  }
  if (form.postalCode.trim().length < 3) {
    errors.postalCode = 'Please enter a valid postal code.';
  }
  return errors;
}
