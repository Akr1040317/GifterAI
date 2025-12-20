'use client';

import { useOnboardingStore } from '@/lib/store/onboardingStore';
import { Button } from '@/components/ui/Button';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export function CartDrawer({ isOpen, onClose, onCheckout }: CartDrawerProps) {
  const { cart, recipients, removeFromCart, updateCartItemQuantity } = useOnboardingStore();

  const getRecipientName = (recipientId: string) => {
    const recipient = recipients.find((r) => r.id === recipientId);
    return recipient?.name || 'Unknown';
  };

  const formatPrice = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-[var(--dark-900)] shadow-2xl z-50 flex flex-col border-l border-[var(--dark-700)]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--dark-700)]">
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 text-[var(--coral-400)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h2 className="text-lg font-semibold text-white">
              Your Cart ({cart.itemCount})
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[var(--dark-700)] text-[var(--dark-400)] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {cart.items.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--dark-800)] flex items-center justify-center">
                <svg className="w-8 h-8 text-[var(--dark-500)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <p className="text-[var(--dark-400)]">Your cart is empty</p>
              <p className="text-sm text-[var(--dark-500)] mt-1">
                Add items from the recommendations to get started
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-3 bg-[var(--dark-800)] rounded-xl border border-[var(--dark-700)]"
                >
                  {/* Product Image */}
                  <div className="w-20 h-20 rounded-lg bg-[var(--dark-700)] overflow-hidden flex-shrink-0">
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[var(--coral-400)] mb-1">
                      For {getRecipientName(item.recipientId)}
                    </p>
                    <h4 className="font-medium text-white text-sm line-clamp-2 mb-1">
                      {item.product.title}
                    </h4>
                    <p className="font-bold text-white">
                      {formatPrice(item.product.price.amountCents)}
                    </p>

                    {/* Quantity & Remove */}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            updateCartItemQuantity(item.id, item.quantity - 1)
                          }
                          className="w-7 h-7 rounded-lg bg-[var(--dark-700)] text-[var(--dark-300)] hover:bg-[var(--dark-600)] transition-colors flex items-center justify-center"
                        >
                          -
                        </button>
                        <span className="text-sm font-medium text-white w-8 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateCartItemQuantity(item.id, item.quantity + 1)
                          }
                          className="w-7 h-7 rounded-lg bg-[var(--dark-700)] text-[var(--dark-300)] hover:bg-[var(--dark-600)] transition-colors flex items-center justify-center"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-400 hover:text-red-300 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer with Total and Checkout */}
        {cart.items.length > 0 && (
          <div className="p-4 border-t border-[var(--dark-700)] bg-[var(--dark-900)]">
            {/* Summary by recipient */}
            <div className="space-y-2 mb-4">
              {Object.entries(
                cart.items.reduce((acc, item) => {
                  const name = getRecipientName(item.recipientId);
                  acc[name] = (acc[name] || 0) + item.product.price.amountCents * item.quantity;
                  return acc;
                }, {} as Record<string, number>)
              ).map(([name, total]) => (
                <div key={name} className="flex justify-between text-sm">
                  <span className="text-[var(--dark-400)]">{name}</span>
                  <span className="text-white">{formatPrice(total)}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center mb-4 pt-4 border-t border-[var(--dark-700)]">
              <span className="font-semibold text-white">Total</span>
              <span className="text-xl font-bold text-white">{formatPrice(cart.totalCents)}</span>
            </div>

            <Button fullWidth onClick={onCheckout}>
              Proceed to Checkout
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Button>

            <p className="text-xs text-[var(--dark-500)] text-center mt-3">
              You&apos;ll checkout directly with each retailer
            </p>
          </div>
        )}
      </div>
    </>
  );
}

export default CartDrawer;
