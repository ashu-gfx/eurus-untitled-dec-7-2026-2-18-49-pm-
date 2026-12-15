import { useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { PageRoute } from '../types/store';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  onOpenBooking: () => void;
  onNotify: (msg: string) => void;
}

export function Footer({ onNavigate, onOpenBooking, onNotify }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubscribed(true);
    setEmail('');
    onNotify('Welcome! Use code EURUS15 at checkout for savings.');
  };

  return (
    <footer className="bg-[var(--bg-dark)] text-white pt-16 pb-10">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-3xl font-bold tracking-tight cursor-pointer"
            >
              eurus<span className="text-[#9b9683]">.</span>
            </button>
            <p className="text-sm text-white/70 max-w-xs leading-relaxed">
              At Eurus, we believe in the transformative power of clean botanical beauty and
              mindful daily rituals.
            </p>
          </div>

          {/* Customer Care */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white">Customer Care</h3>
            <ul className="space-y-2.5 text-[13px] text-white/65">
              {[
                'Shipping Policy',
                'Privacy Policy',
                'Return & Refund',
                'Terms & Conditions',
                'FAQs',
              ].map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => onNotify(`${item}: Complimentary 30-day studio returns & tracked express shipping.`)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white">Company</h3>
            <ul className="space-y-2.5 text-[13px] text-white/65">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Book a Treatment
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('promo')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Promotion programs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('large-inventory')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Our Promises
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-sm font-semibold text-white">Subscribe to get 10% off.</h3>
            {subscribed ? (
              <div className="flex items-center gap-2 text-sm text-[#a8c5ac] py-2">
                <Check className="w-4 h-4" />
                <span>You&apos;re subscribed. Thank you for joining Eurus.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-2">
                <div className="flex items-center border-b border-white/30 focus-within:border-white transition-colors pb-2">
                  <label htmlFor="footer-newsletter" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-newsletter"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className="w-full bg-transparent text-sm text-white placeholder:text-white/45 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to newsletter"
                    className="p-1.5 text-white/75 hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                {error && <p className="text-xs text-[#e89f9a]">{error}</p>}
              </form>
            )}
            <p className="text-xs text-white/55 leading-relaxed">
              Be the first to know about new collections, seasonal botanical releases, and
              exclusive offers.
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© 2026, Eurus Botanical Beauty. All rights reserved.</p>
          <div className="flex items-center gap-2 text-[10px] font-semibold tracking-wider text-white/70">
            {['VISA', 'MASTERCARD', 'AMEX', 'APPLE PAY', 'SHOP PAY'].map((card) => (
              <span
                key={card}
                className="px-2 py-1 rounded bg-white/10 border border-white/10"
              >
                {card}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
