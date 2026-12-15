import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import {
  ANNOUNCEMENTS,
  COLLECTIONS_MEGA_TABS,
  CURRENCY_RATES,
  MEDIA,
  PRESET_GALLERY,
  PRODUCTS,
} from '../data/catalog';
import type {
  CollectionSlug,
  CurrencyCode,
  FilterState,
  PageRoute,
  PresetTheme,
  Product,
} from '../types/store';
import { formatPrice } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

type OpenMenu = 'best-sellers' | 'collections' | 'templates' | 'presets' | null;

interface HeaderProps {
  route: PageRoute;
  currency: CurrencyCode;
  preset: PresetTheme;
  cartCount: number;
  onNavigate: (
    route: PageRoute,
    options?: { collection?: CollectionSlug; filterPatch?: Partial<FilterState> },
  ) => void;
  onSelectCurrency: (currency: CurrencyCode) => void;
  onSelectPreset: (preset: PresetTheme, label?: string) => void;
  onSelectProduct: (product: Product, startIn3D?: boolean) => void;
  onOpenSearch: () => void;
  onOpenAccount: () => void;
  onOpenCart: () => void;
  onOpenB2B: () => void;
}

export function Header({
  route,
  currency,
  preset,
  cartCount,
  onNavigate,
  onSelectCurrency,
  onSelectPreset,
  onSelectProduct,
  onOpenSearch,
  onOpenAccount,
  onOpenCart,
  onOpenB2B,
}: HeaderProps) {
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [activeCollectionTab, setActiveCollectionTab] = useState<string>('skin-types');
  const [activeTemplateSub, setActiveTemplateSub] = useState<'home' | 'product' | 'collection'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const hasDarkHero = route !== 'new-arrivals' && route !== 'product';
  const solid = !hasDarkHero || scrolled || hovered || openMenu !== null || mobileMenuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setAnnouncementIdx((i) => (i + 1) % ANNOUNCEMENTS.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const scheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
      setHovered(false);
    }, 160);
  };

  const cancelClose = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleOpen = (menu: OpenMenu) => {
    cancelClose();
    setHovered(true);
    setOpenMenu(menu);
  };

  const currentAnnouncement = ANNOUNCEMENTS[announcementIdx];
  const currentColTab =
    COLLECTIONS_MEGA_TABS.find((t) => t.id === activeCollectionTab) ?? COLLECTIONS_MEGA_TABS[0];

  const navAndClose = (
    target: PageRoute,
    options?: { collection?: CollectionSlug; filterPatch?: Partial<FilterState> },
  ) => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
    onNavigate(target, options);
  };

  const openProductById = (id: string, startIn3D = false) => {
    const found = PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];
    setOpenMenu(null);
    setMobileMenuOpen(false);
    onSelectProduct(found, startIn3D);
  };

  return (
    <div
      className="fixed top-0 inset-x-0 z-40"
      onMouseEnter={cancelClose}
      onMouseLeave={scheduleClose}
    >
      {/* Slim dark announcement carousel bar */}
      <div className="bg-[#1b1b1b] text-white h-9 px-3 sm:px-6 flex items-center justify-between text-[11px] tracking-wide border-b border-white/10">
        <div className="hidden lg:flex items-center gap-3 w-48 text-white/70">
          <button
            type="button"
            onClick={() => navAndClose('home')}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Botanical Apothecary
          </button>
        </div>

        <div className="flex items-center justify-center gap-2 sm:gap-4 flex-1 min-w-0">
          <button
            type="button"
            aria-label="Previous announcement"
            onClick={() =>
              setAnnouncementIdx((i) => (i - 1 + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length)
            }
            className="p-1 text-white/70 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <span className="truncate font-medium">{currentAnnouncement.text}</span>
            <button
              type="button"
              onClick={() => navAndClose(currentAnnouncement.route)}
              className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full bg-white text-[#141414] text-[10px] font-semibold tracking-wider hover:bg-white/90 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {currentAnnouncement.cta}
            </button>
          </div>

          <button
            type="button"
            aria-label="Next announcement"
            onClick={() => setAnnouncementIdx((i) => (i + 1) % ANNOUNCEMENTS.length)}
            className="p-1 text-white/70 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="hidden lg:flex items-center justify-end gap-3 w-48">
          <label className="sr-only" htmlFor="header-currency">
            Currency
          </label>
          <select
            id="header-currency"
            value={currency}
            onChange={(e) => onSelectCurrency(e.target.value as CurrencyCode)}
            className="bg-transparent text-white/90 text-[11px] font-medium cursor-pointer border-none focus:outline-none"
          >
            {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map((code) => (
              <option key={code} value={code} className="bg-[#1b1b1b] text-white">
                {CURRENCY_RATES[code].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary 3-zone sticky header */}
      <header
        className={`transition-colors duration-200 border-b ${
          solid
            ? 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-hairline)] shadow-xs'
            : 'bg-gradient-to-b from-black/45 to-transparent text-white border-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Mobile menu trigger + Single Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 -ml-2 rounded-md cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => navAndClose('home')}
              className="text-[26px] font-bold tracking-tight leading-none whitespace-nowrap shrink-0 cursor-pointer"
            >
              eurus<span className="text-[#9b9683]">.</span>
            </button>
          </div>

          {/* Zone 2: 5 Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-[13.5px] font-medium"
          >
            <button
              type="button"
              aria-expanded={openMenu === 'best-sellers'}
              onMouseEnter={() => handleOpen('best-sellers')}
              onClick={() => navAndClose('collection')}
              className="inline-flex items-center gap-1 py-5 border-b-2 border-transparent hover:border-current transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Best Sellers</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-expanded={openMenu === 'collections'}
              onMouseEnter={() => handleOpen('collections')}
              onClick={() =>
                setOpenMenu((m) => (m === 'collections' ? null : 'collections'))
              }
              className="inline-flex items-center gap-1 py-5 border-b-2 border-transparent hover:border-current transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Collections</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-expanded={openMenu === 'templates'}
              onMouseEnter={() => handleOpen('templates')}
              onClick={() =>
                setOpenMenu((m) => (m === 'templates' ? null : 'templates'))
              }
              className="inline-flex items-center gap-1 py-5 border-b-2 border-transparent hover:border-current transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Templates</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-expanded={openMenu === 'presets'}
              onMouseEnter={() => handleOpen('presets')}
              onClick={() => setOpenMenu((m) => (m === 'presets' ? null : 'presets'))}
              className="inline-flex items-center gap-1 py-5 border-b-2 border-transparent hover:border-current transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Presets</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
            </button>

            <button
              type="button"
              onMouseEnter={() => setOpenMenu(null)}
              onClick={() => {
                setOpenMenu(null);
                onOpenB2B();
              }}
              className="py-5 border-b-2 border-transparent hover:border-current transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              B2B features
            </button>
          </nav>

          {/* Zone 3: Search, Account & Bag */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search products"
              className="p-2.5 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Account"
              className="hidden sm:inline-flex p-2.5 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
            >
              <User className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="relative p-2.5 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {cartCount > 0 && (
                <span
                  data-testid="cart-badge"
                  className="absolute top-1 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#9b9683] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums"
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mega Menu: Best Sellers */}
        {openMenu === 'best-sellers' && (
          <div className="hidden lg:block bg-[var(--bg-canvas)] text-[var(--text-primary)] border-t border-[var(--border-hairline)] shadow-lg">
            <div className="max-w-[1440px] mx-auto px-8 py-8 grid grid-cols-12 gap-8">
              <div className="col-span-3 space-y-4">
                <button
                  type="button"
                  onClick={() => navAndClose('new-arrivals')}
                  className="group block w-full text-left cursor-pointer"
                >
                  <div className="aspect-[16/10] rounded-md overflow-hidden bg-[var(--bg-surface)] mb-2.5">
                    <img
                      src={MEDIA.heroFloral}
                      alt="New Arrivals"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <span className="text-sm font-semibold group-hover:underline">New Arrivals</span>
                </button>
                <div className="space-y-2.5 pt-1 text-sm text-[var(--text-secondary)]">
                  <button
                    type="button"
                    onClick={() => navAndClose('collection', { collection: 'lipstick' })}
                    className="flex items-center gap-3 hover:text-[var(--text-primary)] cursor-pointer w-full text-left"
                  >
                    <img
                      src={MEDIA.heroFloral}
                      alt=""
                      className="w-8 h-8 rounded object-cover bg-[var(--bg-surface)]"
                    />
                    <span>Lipstick</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navAndClose('collection', { collection: 'make-up' })}
                    className="flex items-center gap-3 hover:text-[var(--text-primary)] cursor-pointer w-full text-left"
                  >
                    <img
                      src={MEDIA.creamJar}
                      alt=""
                      className="w-8 h-8 rounded object-cover bg-[var(--bg-surface)]"
                    />
                    <span>Make up</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navAndClose('collection', { collection: 'black-friday' })}
                    className="flex items-center gap-3 hover:text-[var(--text-primary)] cursor-pointer w-full text-left"
                  >
                    <img
                      src={MEDIA.amberSerum}
                      alt=""
                      className="w-8 h-8 rounded object-cover bg-[var(--bg-surface)]"
                    />
                    <span>Black Friday Bonanza</span>
                  </button>
                </div>
              </div>

              <div className="col-span-3 space-y-4">
                <button
                  type="button"
                  onClick={() => navAndClose('collection', { collection: 'dullness' })}
                  className="group block w-full text-left cursor-pointer"
                >
                  <div className="aspect-[16/10] rounded-md overflow-hidden bg-[var(--bg-surface)] mb-2.5">
                    <img
                      src={MEDIA.heroBottles}
                      alt="Body care"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <span className="text-sm font-semibold group-hover:underline">Body care</span>
                </button>
                <div className="space-y-2 text-sm text-[var(--text-secondary)]">
                  <button
                    type="button"
                    onClick={() => openProductById('hydrating-milk-and-honey-body-lotion')}
                    className="block hover:text-[var(--text-primary)] hover:underline cursor-pointer text-left"
                  >
                    Hydrating Milk and Honey Body Lotion
                  </button>
                  <button
                    type="button"
                    onClick={() => openProductById('lightly-fragranced-body-mist')}
                    className="block hover:text-[var(--text-primary)] hover:underline cursor-pointer text-left"
                  >
                    Lightly Fragranced Body Mist
                  </button>
                  <button
                    type="button"
                    onClick={() => openProductById('organics-granita-body-scrub')}
                    className="block hover:text-[var(--text-primary)] hover:underline cursor-pointer text-left"
                  >
                    Organics - Granita Body Scrub
                  </button>
                </div>
              </div>

              <div className="col-span-3">
                <button
                  type="button"
                  onClick={() => navAndClose('collection', { collection: 'sensitive-skin' })}
                  className="group block w-full text-center cursor-pointer"
                >
                  <div className="aspect-[3/4] rounded-md overflow-hidden bg-[var(--bg-surface)] mb-2.5">
                    <img
                      src={MEDIA.heroMastering}
                      alt="Skin collection"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-right group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <span className="text-base font-medium">Skin</span>
                </button>
              </div>

              <div className="col-span-3">
                <button
                  type="button"
                  onClick={() => navAndClose('collection', { collection: 'organic-products' })}
                  className="group block w-full text-center cursor-pointer"
                >
                  <div className="aspect-[3/4] rounded-md overflow-hidden bg-[var(--bg-surface)] mb-2.5">
                    <img
                      src={MEDIA.botanicalGreen}
                      alt="Natural botanical collection"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <span className="text-base font-medium">Natural</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mega Menu: Collections with 4-Tab Switcher (matches 00:27–00:31) */}
        {openMenu === 'collections' && (
          <div className="hidden lg:block bg-[var(--bg-canvas)] text-[var(--text-primary)] border-t border-[var(--border-hairline)] shadow-lg">
            <div className="max-w-[1440px] mx-auto px-8 py-8 grid grid-cols-12 gap-8">
              <div className="col-span-3 border-r border-[var(--border-hairline)] pr-6 space-y-1">
                {COLLECTIONS_MEGA_TABS.map((tab) => {
                  const active = tab.id === activeCollectionTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onMouseEnter={() => setActiveCollectionTab(tab.id)}
                      onClick={() => setActiveCollectionTab(tab.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm transition-colors cursor-pointer text-left ${
                        active
                          ? 'bg-[var(--bg-surface)] font-semibold text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  );
                })}
                <div className="pt-4 mt-3 border-t border-[var(--border-hairline)]">
                  <button
                    type="button"
                    onClick={() => navAndClose('collection')}
                    className="px-3 text-xs font-semibold uppercase tracking-wider text-[var(--accent-olive)] hover:underline cursor-pointer"
                  >
                    View all products →
                  </button>
                </div>
              </div>

              <div className="col-span-9">
                {'columns' in currentColTab ? (
                  <div
                    className={`grid gap-6 ${
                      currentColTab.columns.length === 2
                        ? 'grid-cols-2 max-w-3xl'
                        : 'grid-cols-3'
                    }`}
                  >
                    {currentColTab.columns.map((col) => {
                      const colFilter =
                        'filter' in col ? (col.filter as Partial<FilterState>) : undefined;
                      return (
                        <div key={col.title} className="space-y-3">
                          <button
                            type="button"
                            onClick={() =>
                              navAndClose('collection', {
                                collection: col.slug,
                                filterPatch: colFilter,
                              })
                            }
                            className="group block w-full text-left cursor-pointer"
                          >
                            <div className="text-sm font-semibold mb-2 group-hover:underline">
                              {col.title}
                            </div>
                            <div className="aspect-[16/10] rounded-md overflow-hidden bg-[var(--bg-surface)]">
                              <img
                                src={col.image}
                                alt={col.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                          </button>
                          <ul className="space-y-1.5 text-[13px] text-[var(--text-secondary)]">
                            {col.links.map((label) => {
                              const match = PRODUCTS.find((p) => p.name === label);
                              return (
                                <li key={label}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenu(null);
                                      if (match) {
                                        onSelectProduct(match);
                                      } else {
                                        navAndClose('collection', {
                                          collection: col.slug,
                                          filterPatch: colFilter,
                                        });
                                      }
                                    }}
                                    className="hover:text-[var(--text-primary)] hover:underline cursor-pointer text-left"
                                  >
                                    {label}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-5 max-h-[65vh] overflow-y-auto pr-1">
                    {currentColTab.featuredIds.map((id) => {
                      const prod = PRODUCTS.find((p) => p.id === id);
                      if (!prod) return null;
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            onSelectProduct(prod);
                          }}
                          className="group text-left cursor-pointer"
                        >
                          <div className="text-[13px] font-medium mb-2 line-clamp-1 group-hover:underline">
                            {prod.name}
                          </div>
                          <div className="aspect-square rounded-md overflow-hidden bg-[var(--bg-surface)]">
                            <ProductVisual product={prod} />
                          </div>
                          <div className="text-xs text-[var(--text-muted)] mt-2 tabular-nums">
                            {formatPrice(prod.price, currency)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Cascading Dropdown: Templates (matches 00:33–00:34, 00:41–00:42) */}
        {openMenu === 'templates' && (
          <div className="hidden lg:block relative max-w-[1440px] mx-auto">
            <div className="absolute left-1/2 -translate-x-12 top-0 bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-hairline)] shadow-xl rounded-b-md flex min-w-[460px] overflow-hidden">
              <div className="w-48 py-2 border-r border-[var(--border-hairline)]">
                {[
                  { id: 'home' as const, label: 'Home page' },
                  { id: 'product' as const, label: 'Product page' },
                  { id: 'collection' as const, label: 'Collection page' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveTemplateSub(item.id)}
                    onClick={() => setActiveTemplateSub(item.id)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-sm cursor-pointer transition-colors ${
                      activeTemplateSub === item.id
                        ? 'bg-[var(--bg-surface)] font-medium'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </button>
                ))}
              </div>
              <div className="flex-1 py-2">
                {activeTemplateSub === 'home' && (
                  <>
                    <button
                      type="button"
                      onClick={() => navAndClose('home')}
                      className="w-full text-left px-5 py-2.5 text-sm hover:bg-[var(--bg-surface)] cursor-pointer"
                    >
                      Editorial floral homepage
                    </button>
                    <button
                      type="button"
                      onClick={() => navAndClose('promo')}
                      className="w-full text-left px-5 py-2.5 text-sm hover:bg-[var(--bg-surface)] cursor-pointer"
                    >
                      Promotional landing page
                    </button>
                    <button
                      type="button"
                      onClick={() => navAndClose('large-inventory')}
                      className="w-full text-left px-5 py-2.5 text-sm hover:bg-[var(--bg-surface)] cursor-pointer"
                    >
                      Large inventory landing page
                    </button>
                  </>
                )}
                {activeTemplateSub === 'product' && (
                  <>
                    <button
                      type="button"
                      onClick={() => openProductById('anti-aging-renewal-serum', false)}
                      className="w-full text-left px-5 py-2.5 text-sm hover:bg-[var(--bg-surface)] cursor-pointer"
                    >
                      Anti-Aging Renewal Serum
                    </button>
                    <button
                      type="button"
                      onClick={() => openProductById('anti-aging-renewal-serum', true)}
                      className="w-full text-left px-5 py-2.5 text-sm hover:bg-[var(--bg-surface)] cursor-pointer"
                    >
                      Interactive 3D Bottle PDP
                    </button>
                    <button
                      type="button"
                      onClick={() => openProductById('daily-hydration-cream', false)}
                      className="w-full text-left px-5 py-2.5 text-sm hover:bg-[var(--bg-surface)] cursor-pointer"
                    >
                      Daily Hydration Cream
                    </button>
                    <button
                      type="button"
                      onClick={() => openProductById('hydrating-milk-and-honey-body-lotion', false)}
                      className="w-full text-left px-5 py-2.5 text-sm hover:bg-[var(--bg-surface)] cursor-pointer"
                    >
                      Hydrating Milk and Honey Body Lotion
                    </button>
                    <button
                      type="button"
                      onClick={() => openProductById('fwee-bestie-moment', false)}
                      className="w-full text-left px-5 py-2.5 text-sm hover:bg-[var(--bg-surface)] cursor-pointer"
                    >
                      FWEE Bestie Moment
                    </button>
                  </>
                )}
                {activeTemplateSub === 'collection' && (
                  <div className="max-h-[340px] overflow-y-auto">
                    {(
                      [
                        { label: 'Black Friday Bonanza', slug: 'black-friday' },
                        { label: 'Lipstick', slug: 'lipstick' },
                        { label: 'Make up', slug: 'make-up' },
                        { label: 'Dullness (Body care)', slug: 'dullness' },
                        { label: 'Organic Products', slug: 'organic-products' },
                        { label: 'Puff Official', slug: 'puff-official' },
                        { label: 'Serum & Boosters', slug: 'serum-boosters' },
                        { label: 'Sensitive skin', slug: 'sensitive-skin' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => navAndClose('collection', { collection: item.slug })}
                        className="w-full text-left px-5 py-2 text-sm hover:bg-[var(--bg-surface)] cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => navAndClose('new-arrivals')}
                      className="w-full text-left px-5 py-2 text-sm hover:bg-[var(--bg-surface)] cursor-pointer"
                    >
                      New Arrivals
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Mega Menu: Presets 5-Column Gallery (matches 00:50) */}
        {openMenu === 'presets' && (
          <div className="hidden lg:block bg-[var(--bg-canvas)] text-[var(--text-primary)] border-t border-[var(--border-hairline)] shadow-lg">
            <div className="max-w-[1440px] mx-auto px-8 py-8 grid grid-cols-5 gap-6">
              {PRESET_GALLERY.map((item) => {
                const isSelected = preset === item.id && item.name.toLowerCase() === preset;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      onSelectPreset(item.id, item.name);
                      setOpenMenu(null);
                    }}
                    className="group text-center cursor-pointer"
                  >
                    <div
                      className={`aspect-[4/4.2] rounded-md overflow-hidden bg-[var(--bg-surface)] mb-3 border-2 transition-colors ${
                        isSelected ? 'border-[var(--accent-olive)]' : 'border-transparent group-hover:border-[var(--border-hairline)]'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={`${item.name} preset`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="text-lg font-medium">{item.name}</div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">{item.subtitle}</div>
                    <div className="flex items-center justify-center gap-1.5 mt-2">
                      {item.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-3 h-3 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] border-t border-[var(--border-hairline)] px-5 py-6 space-y-4 max-h-[75vh] overflow-y-auto shadow-xl">
            <div className="space-y-1">
              {[
                { label: 'Home', action: () => navAndClose('home') },
                {
                  label: 'Best Sellers (BFCM)',
                  action: () => navAndClose('collection', { collection: 'black-friday' }),
                },
                { label: 'New Arrivals', action: () => navAndClose('new-arrivals') },
                {
                  label: 'Lipstick',
                  action: () => navAndClose('collection', { collection: 'lipstick' }),
                },
                {
                  label: 'Make up',
                  action: () => navAndClose('collection', { collection: 'make-up' }),
                },
                {
                  label: 'Body care (Dullness)',
                  action: () => navAndClose('collection', { collection: 'dullness' }),
                },
                {
                  label: 'Organic Products',
                  action: () => navAndClose('collection', { collection: 'organic-products' }),
                },
                {
                  label: 'Puff Official',
                  action: () => navAndClose('collection', { collection: 'puff-official' }),
                },
                {
                  label: 'Serum & Boosters',
                  action: () => navAndClose('collection', { collection: 'serum-boosters' }),
                },
                {
                  label: 'Sensitive skin',
                  action: () => navAndClose('collection', { collection: 'sensitive-skin' }),
                },
                { label: 'Promotional Landing Page', action: () => navAndClose('promo') },
                { label: 'Large Inventory Landing', action: () => navAndClose('large-inventory') },
                {
                  label: 'B2B Quick Order',
                  action: () => {
                    setMobileMenuOpen(false);
                    onOpenB2B();
                  },
                },
              ].map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={link.action}
                  className="w-full text-left py-3 text-base font-medium border-b border-[var(--border-hairline)] cursor-pointer flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {(['eurus', 'placid', 'mystique'] as PresetTheme[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onSelectPreset(p)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize border cursor-pointer ${
                      preset === p
                        ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)] border-transparent'
                        : 'border-[var(--border-hairline)]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <select
                aria-label="Mobile currency selector"
                value={currency}
                onChange={(e) => onSelectCurrency(e.target.value as CurrencyCode)}
                className="text-xs border border-[var(--border-hairline)] rounded-md px-2 py-1.5 bg-[var(--bg-surface)]"
              >
                <option value="USD">USD $</option>
                <option value="EUR">EUR €</option>
                <option value="GBP">GBP £</option>
              </select>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
