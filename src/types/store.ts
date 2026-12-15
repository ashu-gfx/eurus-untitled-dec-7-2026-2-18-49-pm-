export type PageRoute =
  | 'home'
  | 'collection'
  | 'product'
  | 'new-arrivals'
  | 'promo'
  | 'large-inventory';

export type CollectionSlug =
  | 'black-friday'
  | 'lipstick'
  | 'make-up'
  | 'dullness'
  | 'organic-products'
  | 'puff-official'
  | 'serum-boosters'
  | 'sensitive-skin';

export interface CollectionDefinition {
  slug: CollectionSlug;
  title: string;
  headline: string;
  description: string;
  heroImage: string;
  heroPosition?: string;
  showCategoryTiles?: boolean;
  defaultFilter?: Partial<FilterState>;
  productIds?: string[];
  badge?: string;
}

export type PresetTheme = 'eurus' | 'placid' | 'mystique';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP';

export type VesselShape = 'dropper' | 'jar' | 'pump' | 'tube' | 'mist' | 'flacon';

export interface Bottle3DConfig {
  shape: VesselShape;
  bodyColor: string;
  capColor: string;
  labelBg: string;
  labelInk: string;
  labelTitle: string;
  labelSubtitle: string;
  glassy: boolean;
  metalCap: boolean;
  roughness: number;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  brand: string;
  category:
    | 'Skin care'
    | 'Moisturizing'
    | 'Body'
    | 'White skin'
    | 'Make up'
    | 'Lipstick'
    | 'Hair & Fragrance'
    | 'Organic';
  collections?: CollectionSlug[];
  skinTypes: ('Dry skin' | 'Oily skin' | 'Sensitive skin' | 'All skin')[];
  texture: 'Serum' | 'Cream' | 'Oil' | 'Lotion' | 'Mist' | 'Foam' | 'Gel' | 'Balm' | 'Lip';
  ingredient: 'Argan' | 'Hyaluronic' | 'Shea Butter' | 'Botanical' | 'Baobab' | 'Vitamin C' | 'Niacinamide';
  sizes: string[];
  shades?: Array<{ name: string; hex: string }>;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  bestSeller?: boolean;
  isNew?: boolean;
  crueltyFree: boolean;
  description: string;
  howToUse: string;
  keyIngredients: string[];
  image?: string;
  imagePosition?: string;
  bottle3d: Bottle3DConfig;
}

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export interface FilterState {
  category: string;
  availability: 'all' | 'in-stock' | 'on-sale';
  priceRange: 'all' | 'under-50' | '50-80' | 'over-80';
  brand: string;
  skinType: string;
  size: string;
  texture: string;
  ingredient: string;
  searchQuery: string;
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc' | 'newest';

export interface Voucher {
  code: string;
  title: string;
  description: string;
  type: 'percent' | 'fixed' | 'shipping';
  value: number;
  minSpend: number;
  badge: string;
}

export interface CheckoutForm {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  postalCode: string;
  paymentMethod: 'card' | 'cod';
}
