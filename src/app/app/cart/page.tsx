'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useOnboardingStore } from '@/lib/store/onboardingStore';
import { useAuthStore } from '@/lib/firebase/auth';
import { Button } from '@/components/ui/Button';
import { SignupModal } from '@/components/results/SignupModal';
import { Retailer } from '@/lib/types/product';

const retailerNames: Record<string, string> = {
  bestbuy: 'Best Buy',
  amazon: 'Amazon',
  walmart: 'Walmart',
  target: 'Target',
  dicks: "Dick's Sporting Goods",
};

export default function CartPage() {
  const { cart, recipients, removeFromCart, updateCartItemQuantity, clearCart } = useOnboardingStore();
  const { user } = useAuthStore();
  const [checkingOut, setCheckingOut] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  const getRecipientName = (recipientId: string) => {
    const recipient = recipients.find((r) => r.id === recipientId);
    return recipient?.name || 'Unknown';
  };

  // Group items by retailer for checkout
  const itemsByRetailer = cart.items.reduce((acc, item) => {
    const retailer = item.product.retailer;
    if (!acc[retailer]) {
      acc[retailer] = [];
    }
    acc[retailer].push(item);
    return acc;
  }, {} as Record<Retailer, typeof cart.items>);

  // Group items by recipient
  const itemsByRecipient = cart.items.reduce((acc, item) => {
    if (!acc[item.recipientId]) {
      acc[item.recipientId] = [];
    }
    acc[item.recipientId].push(item);
    return acc;
  }, {} as Record<string, typeof cart.items>);

  const handleCheckout = () => {
    setCheckingOut(true);
    
    // Open retailer sites in new tabs
    Object.entries(itemsByRetailer).forEach(([retailer, items], index) => {
      // Stagger tab opening to avoid popup blockers
      setTimeout(() => {
        // For now, just open the first product URL from each retailer
        // In production, you'd use affiliate cart-building APIs
        const firstItem = items[0];
        if (firstItem) {
          window.open(firstItem.product.productUrl, '_blank');
        }
      }, index * 500);
    });

    setTimeout(() => {
      setCheckingOut(false);
    }, Object.keys(itemsByRetailer).length * 500 + 1000);
  };

  if (cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-md mx-auto text-center">
          <div className="w-24 h-24 rounded-full bg-[var(--gray-100)] flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-[var(--gray-400)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-[var(--navy-900)] mb-3 heading-display">
            Your cart is empty
          </h1>
          <p className="text-[var(--navy-600)] mb-6">
            Add items from your gift recommendations to get started
          </p>
          <Link href="/results">
            <Button>Browse Recommendations</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleSignupPrompt = () => {
    if (!user) {
      setIsSignupModalOpen(true);
    }
  };

  const handleSignupSuccess = () => {
    setIsSignupModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Signup Banner */}
      {!user && cart.items.length > 0 && (
        <div className="bg-gradient-to-r from-[var(--coral-500)] to-[var(--purple-500)] p-4 rounded-xl mb-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-white">
                  Save your cart for later
                </p>
                <p className="text-sm text-white/80">
                  Sign up to keep your items across devices and sessions
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleSignupPrompt}
              className="whitespace-nowrap bg-white text-[var(--coral-600)] hover:bg-[var(--gray-100)]"
            >
              Sign up free
            </Button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[var(--navy-900)] heading-display mb-2">
            Your Cart
          </h1>
          <p className="text-[var(--navy-600)]">
            {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'} from{' '}
            {Object.keys(itemsByRetailer).length}{' '}
            {Object.keys(itemsByRetailer).length === 1 ? 'retailer' : 'retailers'}
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-sm text-[var(--error)] hover:underline"
        >
          Clear cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          {Object.entries(itemsByRecipient).map(([recipientId, items]) => (
            <div key={recipientId} className="bg-white rounded-2xl border border-[var(--gray-200)] overflow-hidden">
              {/* Recipient Header */}
              <div className="px-6 py-4 bg-[var(--gray-50)] border-b border-[var(--gray-200)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--coral-100)] flex items-center justify-center">
                    <span className="text-[var(--coral-600)] font-semibold">
                      {getRecipientName(recipientId)[0]?.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--navy-900)]">
                      Gifts for {getRecipientName(recipientId)}
                    </h2>
                    <p className="text-sm text-[var(--gray-500)]">
                      {items.length} {items.length === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="divide-y divide-[var(--gray-200)]">
                {items.map((item) => (
                  <div key={item.id} className="p-6 flex gap-4">
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.title}
                      className="w-24 h-24 object-contain bg-[var(--gray-50)] rounded-xl"
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide mb-1">
                            {retailerNames[item.product.retailer]}
                          </p>
                          <h3 className="font-medium text-[var(--navy-900)] line-clamp-2">
                            {item.product.title}
                          </h3>
                        </div>
                        <p className="text-lg font-bold text-[var(--navy-900)]">
                          {formatPrice(item.product.price.amountCents * item.quantity)}
                        </p>
                      </div>
                      
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--gray-300)] text-[var(--gray-600)] hover:bg-[var(--gray-100)]"
                          >
                            -
                          </button>
                          <span className="font-medium w-8 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--gray-300)] text-[var(--gray-600)] hover:bg-[var(--gray-100)]"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-sm text-[var(--error)] hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-[var(--gray-200)] p-6 sticky top-24">
            <h2 className="text-lg font-bold text-[var(--navy-900)] mb-4">
              Order Summary
            </h2>

            {/* Retailer breakdown */}
            <div className="space-y-3 mb-6">
              {Object.entries(itemsByRetailer).map(([retailer, items]) => {
                const retailerTotal = items.reduce(
                  (sum, item) => sum + item.product.price.amountCents * item.quantity,
                  0
                );
                return (
                  <div key={retailer} className="flex justify-between text-sm">
                    <span className="text-[var(--navy-600)]">
                      {retailerNames[retailer]} ({items.length})
                    </span>
                    <span className="font-medium text-[var(--navy-900)]">
                      {formatPrice(retailerTotal)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[var(--gray-200)] pt-4 mb-6">
              <div className="flex justify-between">
                <span className="text-[var(--navy-600)]">Subtotal</span>
                <span className="text-xl font-bold text-[var(--navy-900)]">
                  {formatPrice(cart.totalCents)}
                </span>
              </div>
              <p className="text-xs text-[var(--gray-500)] mt-2">
                Shipping and taxes calculated at checkout
              </p>
            </div>

            {!user ? (
              <div className="space-y-3">
                <Button
                  fullWidth
                  onClick={handleSignupPrompt}
                  variant="secondary"
                >
                  Sign up to checkout
                </Button>
                <Button
                  fullWidth
                  onClick={handleCheckout}
                  isLoading={checkingOut}
                  variant="outline"
                >
                  Continue without account ({Object.keys(itemsByRetailer).length} retailers)
                </Button>
              </div>
            ) : (
              <Button
                fullWidth
                onClick={handleCheckout}
                isLoading={checkingOut}
              >
                Checkout ({Object.keys(itemsByRetailer).length} retailers)
              </Button>
            )}

            <p className="text-xs text-[var(--gray-500)] text-center mt-4">
              You&apos;ll complete your purchase directly on each retailer&apos;s website
            </p>

            {/* Retailer links */}
            <div className="mt-6 pt-6 border-t border-[var(--gray-200)]">
              <p className="text-sm font-medium text-[var(--navy-700)] mb-3">
                Or visit retailers directly:
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(itemsByRetailer).map(([retailer, items]) => (
                  <a
                    key={retailer}
                    href={items[0]?.product.productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      px-3 py-1.5 text-xs font-medium
                      bg-[var(--gray-100)] text-[var(--navy-600)]
                      rounded-lg hover:bg-[var(--gray-200)]
                      transition-colors
                    "
                  >
                    {retailerNames[retailer]}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Signup Modal */}
      <SignupModal
        isOpen={isSignupModalOpen}
        onClose={() => setIsSignupModalOpen(false)}
        onSuccess={handleSignupSuccess}
        trigger="save_cart"
      />
    </div>
  );
}




