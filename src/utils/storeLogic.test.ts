import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_FILTERS, PRODUCTS, VOUCHERS } from '../data/catalog';
import {
  calculateCartTotals,
  countActiveFilters,
  filterAndSortProducts,
  formatPrice,
  validateCheckoutForm,
} from './storeLogic';

test('filterAndSortProducts filters by category and skin type', () => {
  const moisturizing = filterAndSortProducts(PRODUCTS, {
    ...INITIAL_FILTERS,
    category: 'Moisturizing',
  });
  assert.ok(moisturizing.length >= 2);
  assert.ok(moisturizing.every((p) => p.category === 'Moisturizing'));

  const sensitive = filterAndSortProducts(PRODUCTS, {
    ...INITIAL_FILTERS,
    skinType: 'Sensitive skin',
  });
  assert.ok(sensitive.every((p) => p.skinTypes.includes('Sensitive skin')));
});

test('filterAndSortProducts sorts by price ascending and descending', () => {
  const asc = filterAndSortProducts(PRODUCTS, INITIAL_FILTERS, 'price-asc');
  for (let i = 1; i < asc.length; i++) {
    assert.ok(asc[i].price >= asc[i - 1].price);
  }

  const desc = filterAndSortProducts(PRODUCTS, INITIAL_FILTERS, 'price-desc');
  for (let i = 1; i < desc.length; i++) {
    assert.ok(desc[i].price <= desc[i - 1].price);
  }
});

test('calculateCartTotals applies percentage voucher and free shipping thresholds', () => {
  const pctVoucher = VOUCHERS.find((v) => v.code === 'EURUS15')!;
  const items = [{ productId: 'spectrum-serum', size: '30ml', quantity: 1 }]; // $68
  const totals = calculateCartTotals(items, PRODUCTS, pctVoucher);

  assert.equal(totals.itemCount, 1);
  assert.equal(totals.subtotal, 68);
  assert.equal(totals.discount, 10.2);
  assert.equal(totals.shipping, 12); // below $75
  assert.equal(totals.total, 69.8);
  assert.equal(totals.voucherApplied, true);

  // Free shipping unlocked above $75
  const larger = calculateCartTotals(
    [{ productId: 'spectrum-serum', size: '30ml', quantity: 2 }], // $136
    PRODUCTS,
    pctVoucher,
  );
  assert.equal(larger.shipping, 0);
  assert.equal(larger.freeShippingRemaining, 0);
});

test('calculateCartTotals enforces minimum spend for voucher', () => {
  const bundleVoucher = VOUCHERS.find((v) => v.code === 'SUMMER25')!; // min $120
  const totals = calculateCartTotals(
    [{ productId: 'baobab-repair-oil', size: '30ml', quantity: 1 }], // $45
    PRODUCTS,
    bundleVoucher,
  );
  assert.equal(totals.voucherApplied, false);
  assert.equal(totals.discount, 0);
  assert.ok(totals.voucherMessage?.includes('SUMMER25'));
});

test('formatPrice converts currency cleanly', () => {
  assert.equal(formatPrice(100, 'USD'), '$100.00');
  assert.equal(formatPrice(100, 'EUR'), '€92.00');
  assert.equal(formatPrice(100, 'GBP'), '£79.00');
});

test('countActiveFilters and validateCheckoutForm handle invalid inputs', () => {
  assert.equal(countActiveFilters(INITIAL_FILTERS), 0);
  assert.equal(
    countActiveFilters({ ...INITIAL_FILTERS, category: 'Body', priceRange: 'under-50' }),
    2,
  );

  const errors = validateCheckoutForm({
    fullName: 'A',
    email: 'not-an-email',
    phone: '123',
    address: 'Hi',
    postalCode: '',
    paymentMethod: 'cod',
  });
  assert.equal(Object.keys(errors).length, 5);

  const valid = validateCheckoutForm({
    fullName: 'Maya Lin',
    email: 'maya@example.com',
    phone: '555-019-2834',
    address: '420 Botanical Ave, Suite 4',
    postalCode: '94107',
    paymentMethod: 'card',
  });
  assert.equal(Object.keys(valid).length, 0);
});
