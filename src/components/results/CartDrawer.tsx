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

  // Group items by recipient
  const itemsByRecipient = cart.items.reduce((acc, item) => {
    if (!acc[item.recipientId]) {
      acc[item.recipientId] = [];
    }
    acc[item.recipientId].push(item);
    return acc;
  }, {} as Record<string, typeof cart.items>);

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`
          fixed top-0 right-0 bottom-0 w-full max-w-md
          bg-white shadow-2xl z-50
          transform transition-transform duration-300 ease-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-[var(--gray-200)]">
            <div>
              <h2 className="text-lg font-bold text-[var(--navy-900)]">Your Cart</h2>
              <p className="text-sm text-[var(--gray-500)]">
                {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-[var(--gray-100)] rounded-lg transition-colors"
            >
              <svg className="w-6 h-6 text-[var(--gray-500)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-4">
            {cart.items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 rounded-full bg-[var(--gray-100)] flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-[var(--gray-400)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <p className="text-[var(--navy-600)] font-medium mb-1">Your cart is empty</p>
                <p className="text-sm text-[var(--gray-500)]">
                  Add items from the recommendations to get started
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(itemsByRecipient).map(([recipientId, items]) => (
                  <div key={recipientId}>
                    {/* Recipient header */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-6 h-6 rounded-full bg-[var(--coral-100)] text-[var(--coral-600)] flex items-center justify-center text-xs font-medium">
                        {getRecipientName(recipientId)[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium text-[var(--navy-700)]">
                        For {getRecipientName(recipientId)}
                      </span>
                    </div>

                    {/* Items */}
                    <div className="space-y-3">
                      {items.map((item) => (
                        <div
                          key={item.id}
                          className="flex gap-3 p-3 bg-[var(--gray-50)] rounded-xl"
                        >
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.title}
                            className="w-16 h-16 object-contain bg-white rounded-lg"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-[var(--navy-900)] text-sm line-clamp-2">
                              {item.product.title}
                            </p>
                            <p className="text-[var(--coral-600)] font-semibold mt-1">
                              {formatPrice(item.product.price.amountCents)}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <button
                                onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                                className="w-6 h-6 flex items-center justify-center rounded bg-white border border-[var(--gray-300)] text-[var(--gray-600)] hover:bg-[var(--gray-100)]"
                              >
                                -
                              </button>
                              <span className="text-sm font-medium w-6 text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
                                className="w-6 h-6 flex items-center justify-center rounded bg-white border border-[var(--gray-300)] text-[var(--gray-600)] hover:bg-[var(--gray-100)]"
                              >
                                +
                              </button>
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="ml-auto text-[var(--error)] text-sm hover:underline"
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
            )}
          </div>

          {/* Footer */}
          {cart.items.length > 0 && (
            <div className="border-t border-[var(--gray-200)] p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[var(--navy-600)]">Subtotal</span>
                <span className="text-xl font-bold text-[var(--navy-900)]">
                  {formatPrice(cart.totalCents)}
                </span>
              </div>
              <p className="text-xs text-[var(--gray-500)]">
                You&apos;ll checkout directly with each retailer
              </p>
              <Button fullWidth onClick={onCheckout}>
                Proceed to Checkout
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default CartDrawer;

