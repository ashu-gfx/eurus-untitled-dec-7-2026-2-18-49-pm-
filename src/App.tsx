import { useCallback, useEffect, useState } from 'react';
import { COLLECTION_DEFINITIONS, INITIAL_FILTERS, PRODUCTS, VOUCHERS } from './data/catalog';
import type {
  CartItem,
  CollectionSlug,
  CurrencyCode,
  FilterState,
  PageRoute,
  PresetTheme,
  Product,
  SortOption,
  Voucher,
} from './types/store';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ExactHomePage } from './components/HomeSections';
import { ProductDetailPage } from './components/ProductDetailPage';
import {
  CollectionPage,
  LargeInventoryPage,
  NewArrivalsPage,
  PromoLandingPage,
} from './components/Pages';
import {
  AccountModal,
  B2BModal,
  BookingModal,
  CartDrawer,
  SearchOverlay,
  StoreColorSwitcher,
} from './components/Overlays';

const CART_STORAGE_KEY = 'eurus_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [activeCollection, setActiveCollection] = useState<CollectionSlug>('black-friday');
  const [activeProductId, setActiveProductId] = useState<string>('anti-aging-renewal-serum');
  const [pdpStart3D, setPdpStart3D] = useState(false);

  const [preset, setPreset] = useState<PresetTheme>('eurus');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [sort, setSort] = useState<SortOption>('featured');
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [voucher, setVoucher] = useState<Voucher | null>(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [b2bOpen, setB2bOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Sync theme attribute and Tailwind .dark class
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.preset = preset;
    if (preset === 'mystique') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [preset]);

  // Persist cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const handleNavigate = useCallback(
    (
      nextRoute: PageRoute,
      options?: { collection?: CollectionSlug; filterPatch?: Partial<FilterState> },
    ) => {
      setRoute(nextRoute);
      if (options?.collection) {
        setActiveCollection(options.collection);
      } else if (nextRoute === 'collection' && !options?.filterPatch) {
        setActiveCollection('black-friday');
      }
      if (options?.filterPatch) {
        setFilters({ ...INITIAL_FILTERS, ...options.filterPatch });
      } else if (nextRoute === 'collection') {
        setFilters(INITIAL_FILTERS);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const handleAddToCart = useCallback(
    (product: Product, size: string, qty = 1, openCheckout = false) => {
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.productId === product.id && i.size === size);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + qty };
          return copy;
        }
        return [...prev, { productId: product.id, size, quantity: qty }];
      });
      setCartOpen(true);
      notify(
        openCheckout
          ? `Ready to check out with ${product.name} (${size}).`
          : `Added ${product.name} (${size}) to bag.`,
      );
    },
    [notify],
  );

  const handleQuickAdd = useCallback(
    (product: Product) => {
      handleAddToCart(product, product.sizes[0], 1);
    },
    [handleAddToCart],
  );

  const handleAddBundle = useCallback(
    (bundleProducts: Product[], discountLabel: string) => {
      setCart((prev) => {
        const next = [...prev];
        for (const product of bundleProducts) {
          const size = product.sizes[0];
          const idx = next.findIndex((i) => i.productId === product.id && i.size === size);
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          } else {
            next.push({ productId: product.id, size, quantity: 1 });
          }
        }
        return next;
      });
      if (discountLabel === 'EURUS15') {
        const found = VOUCHERS.find((v) => v.code === 'EURUS15');
        if (found) setVoucher(found);
      }
      setCartOpen(true);
      notify(`Added ${bundleProducts.length}-piece custom bundle (${discountLabel} applied).`);
    },
    [notify],
  );

  const handleUpdateQty = useCallback((productId: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.productId === productId && i.size === size
            ? { ...i, quantity: i.quantity + delta }
            : i,
        )
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const handleRemove = useCallback((productId: string, size: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
  }, []);

  const handleApplyVoucher = useCallback(
    (v: Voucher) => {
      setVoucher(v);
      notify(`Voucher ${v.code} saved — ${v.title}.`);
    },
    [notify],
  );

  const handleApplyVoucherCode = useCallback((rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    const found = VOUCHERS.find((v) => v.code === clean);
    if (!found) {
      return { ok: false, message: 'Code not recognized. Try EURUS15, SUMMER25, or FREESHIP.' };
    }
    setVoucher(found);
    return { ok: true, message: `${found.code} applied!` };
  }, []);

  const handleSelectProduct = useCallback((product: Product, startIn3D = false) => {
    setActiveProductId(product.id);
    setPdpStart3D(Boolean(startIn3D));
    setRoute('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectPreset = useCallback(
    (next: PresetTheme, label?: string) => {
      setPreset(next);
      notify(`Switched store theme to ${label ?? next}.`);
    },
    [notify],
  );

  const handleBulkAdd = useCallback(
    (entries: Array<{ product: Product; qty: number }>) => {
      setCart((prev) => {
        const next = [...prev];
        for (const { product, qty } of entries) {
          const size = product.sizes[0];
          const idx = next.findIndex((i) => i.productId === product.id && i.size === size);
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
          } else {
            next.push({ productId: product.id, size, quantity: qty });
          }
        }
        return next;
      });
      setCartOpen(true);
      notify('Wholesale batch added to your bag.');
    },
    [notify],
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Support deep-linking via query params (?page=..., ?collection=..., ?product=..., ?pdp=3d)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const colParam = params.get('collection');
    if (colParam && colParam in COLLECTION_DEFINITIONS) {
      setActiveCollection(colParam as CollectionSlug);
      setRoute('collection');
    }

    const prodParam = params.get('product');
    if (prodParam) {
      const match = PRODUCTS.find((item) => item.id === prodParam);
      if (match) {
        setActiveProductId(match.id);
        setPdpStart3D(params.get('pdp') === '3d');
        setRoute('product');
        return;
      }
    }

    const p = params.get('page');
    if (
      p === 'home' ||
      p === 'collection' ||
      p === 'new-arrivals' ||
      p === 'promo' ||
      p === 'large-inventory' ||
      p === 'product'
    ) {
      setRoute(p);
    }

    if (params.get('pdp') === '3d') {
      setActiveProductId(PRODUCTS[0].id);
      setPdpStart3D(true);
      setRoute('product');
    }
  }, []);

  const activeProduct =
    PRODUCTS.find((p) => p.id === activeProductId) ?? PRODUCTS[0];

  const sharedProps = {
    currency,
    onNavigate: handleNavigate,
    onQuickAdd: handleQuickAdd,
    onSelectProduct: handleSelectProduct,
    onOpenBooking: () => setBookingOpen(true),
    onApplyVoucher: handleApplyVoucher,
    appliedVoucherCode: voucher?.code ?? null,
  };

  return (
    <div
      data-route={route}
      className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip"
    >
      <Header
        route={route}
        currency={currency}
        preset={preset}
        cartCount={cartCount}
        onNavigate={handleNavigate}
        onSelectCurrency={setCurrency}
        onSelectPreset={handleSelectPreset}
        onSelectProduct={handleSelectProduct}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenB2B={() => setB2bOpen(true)}
      />

      <main className="flex-1">
        {route === 'home' && (
          <ExactHomePage
            currency={currency}
            onNavigate={handleNavigate}
            onQuickAdd={handleQuickAdd}
            onAddBundle={handleAddBundle}
            onSelectProduct={handleSelectProduct}
            onOpenBooking={() => setBookingOpen(true)}
          />
        )}
        {route === 'collection' && (
          <CollectionPage
            {...sharedProps}
            collectionSlug={activeCollection}
            filters={filters}
            sort={sort}
            onChangeFilters={setFilters}
            onChangeSort={setSort}
          />
        )}
        {route === 'product' && (
          <ProductDetailPage
            product={activeProduct}
            initial3D={pdpStart3D}
            currency={currency}
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onSelectProduct={handleSelectProduct}
          />
        )}
        {route === 'new-arrivals' && <NewArrivalsPage {...sharedProps} />}
        {route === 'promo' && <PromoLandingPage {...sharedProps} />}
        {route === 'large-inventory' && <LargeInventoryPage {...sharedProps} />}
      </main>

      <Footer
        onNavigate={(r) => handleNavigate(r)}
        onOpenBooking={() => setBookingOpen(true)}
        onNotify={notify}
      />

      <StoreColorSwitcher preset={preset} onSelect={(p) => handleSelectPreset(p)} />

      {/* Live Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 right-4 z-50 max-w-sm px-4 py-3 rounded-lg bg-[#1b1b1b] text-white text-xs font-medium shadow-xl border border-white/10"
        >
          {toast}
        </div>
      )}

      <CartDrawer
        open={cartOpen}
        items={cart}
        voucher={voucher}
        currency={currency}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onApplyVoucherCode={handleApplyVoucherCode}
        onClearVoucher={() => setVoucher(null)}
        onClearCart={() => {
          setCart([]);
          setVoucher(null);
        }}
      />

      <SearchOverlay
        open={searchOpen}
        currency={currency}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => handleSelectProduct(p, false)}
      />

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        onNotify={notify}
      />

      <B2BModal
        open={b2bOpen}
        currency={currency}
        onClose={() => setB2bOpen(false)}
        onBulkAdd={handleBulkAdd}
      />

      <AccountModal
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        onNotify={notify}
      />
    </div>
  );
}
