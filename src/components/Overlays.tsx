import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Box,
  Check,
  Image as ImageIcon,
  Leaf,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { PRODUCTS, VOUCHERS } from '../data/catalog';
import type {
  CartItem,
  CheckoutForm,
  CurrencyCode,
  PresetTheme,
  Product,
  Voucher,
} from '../types/store';
import {
  calculateCartTotals,
  formatPrice,
  FREE_SHIPPING_THRESHOLD_USD,
  validateCheckoutForm,
} from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';
import { SkincareBottle3D } from './SkincareBottle3D';

/* ─── Product Detail Modal (Photo + Live 3D View) ─── */

interface ProductDetailModalProps {
  product: Product | null;
  initial3D?: boolean;
  currency: CurrencyCode;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, qty: number) => void;
}

export function ProductDetailModal({
  product,
  initial3D = false,
  currency,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [viewMode, setViewMode] = useState<'photo' | '3d'>(initial3D ? '3d' : 'photo');
  const [size, setSize] = useState(product?.sizes[0] ?? '30ml');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    setViewMode(initial3D ? '3d' : 'photo');
    setSize(product.sizes[0]);
    setQty(1);
  }, [product, initial3D]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-2xl grid grid-cols-1 md:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3.5 right-3.5 z-20 p-2 rounded-full bg-[var(--bg-canvas)]/90 border border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Sticky Gallery (Photo or Interactive Three.js 3D) */}
        <div className="md:col-span-6 bg-[var(--bg-surface)] flex flex-col">
          <div className="relative h-[340px] sm:h-[440px] md:h-full md:min-h-[480px]">
            {viewMode === '3d' ? (
              <SkincareBottle3D config={product.bottle3d} />
            ) : (
              <ProductVisual product={product} />
            )}

            <div className="absolute top-3.5 left-3.5 flex items-center gap-1 bg-white/95 text-[#141414] border border-black/10 rounded-full p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  viewMode === 'photo' ? 'bg-[#1a1a1a] text-white' : 'hover:bg-black/5'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Photo</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  viewMode === '3d' ? 'bg-[#1a1a1a] text-white' : 'hover:bg-black/5'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>3D View</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="uppercase tracking-wider">{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              {product.crueltyFree && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[var(--accent-leaf)]">
                    <Leaf className="w-3 h-3" />
                    Cruelty-free
                  </span>
                </>
              )}
            </div>

            <div>
              <h2 id="pdp-title" className="text-2xl font-semibold leading-tight">
                {product.name}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1">{product.subtitle}</p>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="text-xl font-semibold tabular-nums">
                <span>{formatPrice(product.price, currency)}</span>
                {product.compareAtPrice && (
                  <span className="ml-2 text-sm text-[var(--text-muted)] line-through">
                    {formatPrice(product.compareAtPrice, currency)}
                  </span>
                )}
              </div>
              <div className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                <Star className="w-3.5 h-3.5 fill-[#9b9683] text-[#9b9683]" />
                <span className="font-medium text-[var(--text-primary)] tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewCount} reviews)</span>
              </div>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {product.description}
            </p>

            {/* Size selector */}
            <div className="space-y-2 pt-1">
              <div className="text-xs font-medium text-[var(--text-primary)]">
                Size: <span className="text-[var(--text-muted)]">{size}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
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

            {/* Qty + Add to Cart */}
            <div className="flex items-center gap-3 pt-2">
              <div className="inline-flex items-center border border-[var(--border-hairline)] rounded-full">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 hover:bg-[var(--bg-surface)] rounded-l-full cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-medium tabular-nums">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => q + 1)}
                  className="p-2.5 hover:bg-[var(--bg-surface)] rounded-r-full cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, size, qty);
                  onClose();
                }}
                className="flex-1 py-3 px-6 rounded-full bg-[var(--accent-olive)] hover:bg-[var(--accent-olive-hover)] text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Add to cart · {formatPrice(product.price * qty, currency)}
              </button>
            </div>

            {/* Key Ingredients & Ritual */}
            <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5 text-xs">
              <div>
                <span className="font-semibold text-[var(--text-primary)]">Key ingredients: </span>
                <span className="text-[var(--text-secondary)]">
                  {product.keyIngredients.join(' · ')}
                </span>
              </div>
              <div>
                <span className="font-semibold text-[var(--text-primary)]">How to use: </span>
                <span className="text-[var(--text-secondary)]">{product.howToUse}</span>
              </div>
              <div>
                <span className="font-semibold text-[var(--text-primary)]">Best for: </span>
                <span className="text-[var(--text-secondary)]">{product.skinTypes.join(', ')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Slide-Over Cart & Checkout Drawer ─── */

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  voucher: Voucher | null;
  currency: CurrencyCode;
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemove: (productId: string, size: string) => void;
  onApplyVoucherCode: (code: string) => { ok: boolean; message: string };
  onClearVoucher: () => void;
  onClearCart: () => void;
}

export function CartDrawer({
  open,
  items,
  voucher,
  currency,
  onClose,
  onUpdateQty,
  onRemove,
  onApplyVoucherCode,
  onClearVoucher,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [codeInput, setCodeInput] = useState('');
  const [codeFeedback, setCodeFeedback] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState('');
  const [lastTotal, setLastTotal] = useState(0);
  const [form, setForm] = useState<CheckoutForm>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    postalCode: '',
    paymentMethod: 'card',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const totals = useMemo(
    () => calculateCartTotals(items, PRODUCTS, voucher),
    [items, voucher],
  );

  if (!open) return null;

  const progress = Math.min(100, (totals.subtotal / FREE_SHIPPING_THRESHOLD_USD) * 100);

  const handleApplyCode = (e: FormEvent) => {
    e.preventDefault();
    const res = onApplyVoucherCode(codeInput);
    setCodeFeedback(res.message);
    if (res.ok) setCodeInput('');
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validateCheckoutForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const code = `EU-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderNumber(code);
    setLastTotal(totals.total);
    onClearCart();
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col shadow-2xl"
      >
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4" />
            <h2 className="text-base font-semibold">
              {step === 'cart'
                ? `Your Bag (${totals.itemCount})`
                : step === 'checkout'
                  ? 'Checkout'
                  : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              if (step === 'confirmed') setStep('cart');
              onClose();
            }}
            aria-label="Close shopping bag"
            className="p-2 rounded-full hover:bg-[var(--bg-surface)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 'confirmed' ? (
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[var(--accent-leaf)] text-white flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold">Order #{orderNumber} Confirmed</h3>
            <p className="text-sm text-[var(--text-secondary)] max-w-xs leading-relaxed">
              Preparing shipment for <strong>{form.fullName}</strong>. A receipt has been noted for{' '}
              {form.email}.
            </p>
            <div className="w-full rounded-lg bg-[var(--bg-surface)] p-4 text-xs space-y-1.5 text-left">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Payment</span>
                <span className="font-medium">
                  {form.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Destination</span>
                <span className="font-medium truncate max-w-[180px]">{form.address}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[var(--border-hairline)]">
                <span className="font-semibold">Total</span>
                <span className="font-semibold tabular-nums">
                  {formatPrice(lastTotal, currency)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setStep('cart');
                onClose();
              }}
              className="mt-2 px-7 py-2.5 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
            >
              Continue shopping
            </button>
          </div>
        ) : step === 'checkout' ? (
          <form onSubmit={handleCheckoutSubmit} noValidate className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                ← Back to bag
              </button>

              {[
                { key: 'fullName' as const, label: 'Full Name', type: 'text', placeholder: 'Maya Lin' },
                { key: 'email' as const, label: 'Email', type: 'email', placeholder: 'maya@example.com' },
                { key: 'phone' as const, label: 'Phone', type: 'tel', placeholder: '+1 (555) 019-2834' },
                { key: 'address' as const, label: 'Street Address', type: 'text', placeholder: '420 Botanical Ave' },
                { key: 'postalCode' as const, label: 'Postal Code', type: 'text', placeholder: '94107' },
              ].map((field) => (
                <div key={field.key} className="space-y-1">
                  <label htmlFor={`co-${field.key}`} className="block text-xs font-medium">
                    {field.label}
                  </label>
                  <input
                    id={`co-${field.key}`}
                    type={field.type}
                    value={form[field.key]}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm"
                  />
                  {errors[field.key] && (
                    <p className="text-xs text-red-600">{errors[field.key]}</p>
                  )}
                </div>
              ))}

              <div className="space-y-2 pt-2">
                <div className="text-xs font-medium">Payment method</div>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: 'card' as const, label: 'Credit / Debit Card' },
                    { id: 'cod' as const, label: 'Cash on Delivery' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setForm({ ...form, paymentMethod: pm.id })}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        form.paymentMethod === pm.id
                          ? 'border-[var(--text-primary)] bg-[var(--bg-surface)]'
                          : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-[var(--border-hairline)] space-y-3 bg-[var(--bg-surface)]">
              <div className="flex justify-between text-sm font-semibold tabular-nums">
                <span>Total due</span>
                <span>{formatPrice(totals.total, currency)}</span>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[var(--accent-olive)] hover:bg-[var(--accent-olive-hover)] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Place order
              </button>
            </div>
          </form>
        ) : items.length === 0 ? (
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center gap-3">
            <ShoppingBag className="w-10 h-10 text-[var(--text-muted)] stroke-[1.2]" />
            <p className="text-base font-medium">Your bag is empty</p>
            <p className="text-xs text-[var(--text-secondary)] max-w-xs">
              Explore our botanical serums, barrier creams, and seasonal bundles to get started.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-6 py-2.5 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] text-xs font-medium cursor-pointer"
            >
              Browse catalog
            </button>
          </div>
        ) : (
          <>
            {/* Free shipping bar */}
            <div className="px-6 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
              <p className="text-xs text-[var(--text-secondary)] mb-1.5">
                {totals.freeShippingRemaining === 0
                  ? 'You unlocked complimentary express shipping!'
                  : `Add ${formatPrice(totals.freeShippingRemaining, currency)} more for free shipping`}
              </p>
              <div className="h-1.5 rounded-full bg-black/10 overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-olive)] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Line items */}
            <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)] px-6">
              {items.map((item) => {
                const product = PRODUCTS.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <div key={`${item.productId}-${item.size}`} className="py-4 flex gap-4">
                    <div className="w-20 h-24 rounded-md overflow-hidden bg-[var(--bg-surface)] shrink-0">
                      <ProductVisual product={product} />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-medium leading-snug line-clamp-2">
                            {product.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemove(item.productId, item.size)}
                            aria-label={`Remove ${product.name}`}
                            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">{item.size}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center border border-[var(--border-hairline)] rounded-full">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${product.name}`}
                            onClick={() => onUpdateQty(item.productId, item.size, -1)}
                            className="p-1.5 hover:bg-[var(--bg-surface)] rounded-l-full cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${product.name}`}
                            onClick={() => onUpdateQty(item.productId, item.size, 1)}
                            className="p-1.5 hover:bg-[var(--bg-surface)] rounded-r-full cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold tabular-nums">
                          {formatPrice(product.price * item.quantity, currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Promo voucher + totals */}
            <div className="p-6 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-4">
              <form onSubmit={handleApplyCode} className="flex gap-2">
                <label htmlFor="voucher-code-input" className="sr-only">
                  Promo code
                </label>
                <input
                  id="voucher-code-input"
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Promo code (e.g. EURUS15)"
                  className="flex-1 px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[var(--text-primary)] text-[var(--bg-canvas)] text-xs font-medium cursor-pointer"
                >
                  Apply
                </button>
              </form>

              {(totals.voucherMessage || codeFeedback) && (
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={
                      totals.voucherApplied ? 'text-[var(--accent-leaf)] font-medium' : 'text-[var(--text-secondary)]'
                    }
                  >
                    {totals.voucherMessage ?? codeFeedback}
                  </span>
                  {voucher && (
                    <button
                      type="button"
                      onClick={() => {
                        onClearVoucher();
                        setCodeFeedback(null);
                      }}
                      className="underline text-[var(--text-muted)] cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              )}

              <div className="space-y-1.5 text-xs tabular-nums">
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Subtotal</span>
                  <span>{formatPrice(totals.subtotal, currency)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-[var(--accent-leaf)]">
                    <span>Discount ({voucher?.code})</span>
                    <span>-{formatPrice(totals.discount, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Shipping</span>
                  <span>
                    {totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-semibold pt-2 border-t border-[var(--border-hairline)]">
                  <span>Total</span>
                  <span data-testid="cart-total">{formatPrice(totals.total, currency)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 rounded-full bg-[var(--accent-olive)] hover:bg-[var(--accent-olive-hover)] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Proceed to checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ─── Search Overlay ─── */

export function SearchOverlay({
  open,
  currency,
  onClose,
  onSelectProduct,
}: {
  open: boolean;
  currency: CurrencyCode;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter((p) =>
      `${p.name} ${p.subtitle} ${p.brand} ${p.category} ${p.ingredient}`
        .toLowerCase()
        .includes(q),
    ).slice(0, 8);
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search catalog"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-xl bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border-hairline)]">
          <Search className="w-4 h-4 text-[var(--text-muted)]" />
          <label htmlFor="global-search" className="sr-only">
            Search skincare products
          </label>
          <input
            id="global-search"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search serums, argan oil, sunscreen, cleansers..."
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-full hover:bg-[var(--bg-surface)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[62vh] overflow-y-auto">
          <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-3">
            {query.trim() ? `${matches.length} results` : 'Popular searches'}
          </p>
          {matches.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)] py-6 text-center">
              No formulas found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matches.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSelectProduct(p);
                    onClose();
                  }}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--bg-surface)] transition-colors text-left cursor-pointer"
                >
                  <div className="w-14 h-16 rounded overflow-hidden bg-[var(--bg-surface)] shrink-0">
                    <ProductVisual product={p} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{p.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{p.category}</div>
                    <div className="text-xs font-semibold tabular-nums mt-0.5">
                      {formatPrice(p.price, currency)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Appointment Booking / B2B Quick Order / Account Modals ─── */

export function BookingModal({
  open,
  onClose,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [name, setName] = useState('');
  const [date, setDate] = useState('2026-12-14');
  const [treatment, setTreatment] = useState('Botanical Barrier Facial (60 min)');
  const [err, setErr] = useState('');

  if (!open) return null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setErr('Please enter your name.');
      return;
    }
    setErr('');
    onNotify(`Appointment reserved: ${treatment} on ${date}.`);
    setName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Book a skin treatment"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-[var(--bg-canvas)] text-[var(--text-primary)] p-6 sm:p-8 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Book a Treatment</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="p-1.5 rounded-full hover:bg-[var(--bg-surface)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Schedule a complimentary skin barrier analysis or soothing studio treatment.
        </p>
        <div className="space-y-1">
          <label htmlFor="bk-name" className="text-xs font-medium">
            Your Name
          </label>
          <input
            id="bk-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Elena Vance"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm"
          />
          {err && <p className="text-xs text-red-600">{err}</p>}
        </div>
        <div className="space-y-1">
          <label htmlFor="bk-treatment" className="text-xs font-medium">
            Treatment
          </label>
          <select
            id="bk-treatment"
            value={treatment}
            onChange={(e) => setTreatment(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm"
          >
            <option>Botanical Barrier Facial (60 min)</option>
            <option>Argan Radiance Sculpting (75 min)</option>
            <option>Sensitive Cica Calm Ritual (45 min)</option>
            <option>Virtual Skincare Consultation (20 min)</option>
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="bk-date" className="text-xs font-medium">
            Preferred Date
          </label>
          <input
            id="bk-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full py-3 rounded-full bg-[var(--accent-olive)] hover:bg-[var(--accent-olive-hover)] text-white text-sm font-medium cursor-pointer"
        >
          Confirm reservation
        </button>
      </form>
    </div>
  );
}

export function B2BModal({
  open,
  currency,
  onClose,
  onBulkAdd,
}: {
  open: boolean;
  currency: CurrencyCode;
  onClose: () => void;
  onBulkAdd: (entries: Array<{ product: Product; qty: number }>) => void;
}) {
  const wholesaleRows = useMemo(() => PRODUCTS.slice(0, 6), []);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  if (!open) return null;

  const totalUnits = Object.values(quantities).reduce((a, b) => a + b, 0);
  const subtotal = wholesaleRows.reduce(
    (sum, p) => sum + p.price * 0.7 * (quantities[p.id] ?? 0),
    0,
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="B2B Wholesale Quick Order"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-xl bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">B2B Wholesale Quick Order</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Tiered spa &amp; boutique pricing (30% wholesale reference discount)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close B2B quick order"
            className="p-2 rounded-full hover:bg-[var(--bg-surface)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)] px-6">
          {wholesaleRows.map((p) => {
            const q = quantities[p.id] ?? 0;
            return (
              <div key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-14 rounded overflow-hidden bg-[var(--bg-surface)] shrink-0">
                    <ProductVisual product={p} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{p.name}</div>
                    <div className="text-xs text-[var(--text-muted)] tabular-nums">
                      SKU: {p.id.toUpperCase()} · MSRP {formatPrice(p.price, currency)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-xs font-semibold tabular-nums text-[var(--accent-leaf)]">
                    {formatPrice(p.price * 0.7, currency)}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    aria-label={`Wholesale units for ${p.name}`}
                    value={q}
                    onChange={(e) =>
                      setQuantities({
                        ...quantities,
                        [p.id]: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-16 px-2 py-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-center text-xs tabular-nums"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-6 py-4 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between gap-4">
          <div className="text-xs tabular-nums">
            <span className="text-[var(--text-muted)]">{totalUnits} units · Est. </span>
            <span className="font-semibold text-sm">{formatPrice(subtotal, currency)}</span>
          </div>
          <button
            type="button"
            disabled={totalUnits === 0}
            onClick={() => {
              const entries = wholesaleRows
                .filter((p) => (quantities[p.id] ?? 0) > 0)
                .map((p) => ({ product: p, qty: quantities[p.id] }));
              onBulkAdd(entries);
              setQuantities({});
              onClose();
            }}
            className="px-6 py-2.5 rounded-full bg-[var(--accent-olive)] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
          >
            Add batch to bag
          </button>
        </div>
      </div>
    </div>
  );
}

export function AccountModal({
  open,
  onClose,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Member sign in"
      onClick={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!email.includes('@') || password.length < 4) return;
          onNotify(`Signed in as ${email}. Active code: ${VOUCHERS[0].code}`);
          onClose();
        }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl bg-[var(--bg-canvas)] text-[var(--text-primary)] p-7 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Member Account</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-1.5 rounded-full hover:bg-[var(--bg-surface)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-1">
          <label htmlFor="acc-email" className="text-xs font-medium">
            Email
          </label>
          <input
            id="acc-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="acc-pass" className="text-xs font-medium">
            Password
          </label>
          <input
            id="acc-pass"
            type="password"
            required
            minLength={4}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full py-3 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] text-sm font-medium cursor-pointer"
        >
          Sign in
        </button>
      </form>
    </div>
  );
}

/* ─── Store Colors Floating Swatch Pill (matching bottom-left in video) ─── */

export function StoreColorSwitcher({
  preset,
  onSelect,
}: {
  preset: PresetTheme;
  onSelect: (p: PresetTheme) => void;
}) {
  const options: Array<{ id: PresetTheme; label: string; color: string }> = [
    { id: 'eurus', label: 'Eurus Botanical', color: '#9b9683' },
    { id: 'placid', label: 'Placid Mist', color: '#687c8a' },
    { id: 'mystique', label: 'Mystique Dark', color: '#1b171d' },
  ];

  return (
    <div
      className="fixed bottom-4 right-4 z-30 hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-[var(--bg-canvas)]/95 text-[var(--text-primary)] border border-[var(--border-hairline)] shadow-md"
      aria-label="Store colors"
    >
      <div className="flex items-center -space-x-1">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-label={`Switch theme to ${opt.label}`}
            title={opt.label}
            onClick={() => onSelect(opt.id)}
            className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
              preset === opt.id
                ? 'border-[var(--text-primary)] scale-110 z-10'
                : 'border-white hover:scale-105'
            }`}
            style={{ backgroundColor: opt.color }}
          />
        ))}
      </div>
      <span className="text-[10px] font-semibold tracking-wider uppercase text-[var(--text-secondary)] pr-1">
        Store Colors
      </span>
    </div>
  );
}
