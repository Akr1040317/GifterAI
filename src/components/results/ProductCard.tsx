'use client';

import { NormalizedProduct } from '@/lib/types/product';
import { useOnboardingStore } from '@/lib/store/onboardingStore';

interface ProductCardProps {
  product: NormalizedProduct;
  recipientId: string;
  onAddToCart?: () => void;
}

const retailerColors: Record<string, { bg: string; text: string }> = {
  bestbuy: { bg: 'bg-blue-100', text: 'text-blue-700' },
  amazon: { bg: 'bg-orange-100', text: 'text-orange-700' },
  walmart: { bg: 'bg-blue-100', text: 'text-blue-700' },
  target: { bg: 'bg-red-100', text: 'text-red-700' },
  dicks: { bg: 'bg-green-100', text: 'text-green-700' },
};

const retailerNames: Record<string, string> = {
  bestbuy: 'Best Buy',
  amazon: 'Amazon',
  walmart: 'Walmart',
  target: 'Target',
  dicks: "Dick's",
};

export function ProductCard({ product, recipientId, onAddToCart }: ProductCardProps) {
  const { addToCart, feedback, setFeedback, clearFeedback } = useOnboardingStore();
  
  const productFeedback = feedback[product.id];
  const colors = retailerColors[product.retailer] || { bg: 'bg-gray-100', text: 'text-gray-700' };
  
  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  const formatDelivery = () => {
    if (!product.delivery?.estimatedDeliveryDate) {
      return 'Delivery estimate varies';
    }
    const date = new Date(product.delivery.estimatedDeliveryDate);
    return `Arrives by ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  };

  const handleAddToCart = () => {
    addToCart(recipientId, product.id);
    onAddToCart?.();
  };

  const handleFeedback = (type: 'up' | 'down') => {
    if (productFeedback === type) {
      clearFeedback(product.id);
    } else {
      setFeedback(product.id, type);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden flex flex-col">
      {/* Image */}
      <div className="relative aspect-square bg-[var(--gray-50)] p-4">
        <img
          src={product.imageUrl}
          alt={product.title}
          className="w-full h-full object-contain"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300?text=No+Image';
          }}
        />
        
        {/* Retailer badge */}
        <span className={`absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
          {retailerNames[product.retailer]}
        </span>
        
        {/* Thumbs feedback */}
        <div className="absolute top-3 right-3 flex gap-1">
          <button
            onClick={() => handleFeedback('up')}
            className={`
              p-1.5 rounded-full transition-all
              ${productFeedback === 'up' 
                ? 'bg-[var(--success)] text-white' 
                : 'bg-white/90 text-[var(--gray-500)] hover:bg-[var(--success)] hover:text-white'}
            `}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
            </svg>
          </button>
          <button
            onClick={() => handleFeedback('down')}
            className={`
              p-1.5 rounded-full transition-all
              ${productFeedback === 'down' 
                ? 'bg-[var(--error)] text-white' 
                : 'bg-white/90 text-[var(--gray-500)] hover:bg-[var(--error)] hover:text-white'}
            `}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M18 9.5a1.5 1.5 0 11-3 0v-6a1.5 1.5 0 013 0v6zM14 9.667v-5.43a2 2 0 00-1.105-1.79l-.05-.025A4 4 0 0011.055 2H5.64a2 2 0 00-1.962 1.608l-1.2 6A2 2 0 004.44 12H8v4a2 2 0 002 2 1 1 0 001-1v-.667a4 4 0 01.8-2.4l1.4-1.866a4 4 0 00.8-2.4z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Brand */}
        {product.brand && (
          <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide mb-1">
            {product.brand}
          </p>
        )}
        
        {/* Title */}
        <h3 className="font-medium text-[var(--navy-900)] line-clamp-2 mb-2">
          {product.title}
        </h3>

        {/* Price */}
        <p className="text-xl font-bold text-[var(--navy-900)] mb-2">
          {formatPrice(product.price.amountCents)}
        </p>

        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-1 mb-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  className={`w-4 h-4 ${star <= Math.round(product.rating!) ? 'text-[var(--gold-400)]' : 'text-[var(--gray-200)]'}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-sm text-[var(--gray-500)]">
              {product.rating.toFixed(1)}
              {product.reviewCount && (
                <span className="ml-1">({product.reviewCount.toLocaleString()})</span>
              )}
            </span>
          </div>
        )}

        {/* Delivery */}
        <div className="flex items-center gap-1 text-sm text-[var(--gray-600)] mb-3">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
          </svg>
          <span>{formatDelivery()}</span>
        </div>

        {/* Why this fits */}
        <p className="text-sm text-[var(--navy-600)] italic mb-4 flex-1">
          "{product.whyThisFits}"
        </p>

        {/* Actions */}
        <div className="flex gap-2 mt-auto">
          <button
            onClick={handleAddToCart}
            className="
              flex-1 px-4 py-2.5
              bg-[var(--coral-500)] text-white
              rounded-xl font-medium
              hover:bg-[var(--coral-600)]
              transition-colors
              flex items-center justify-center gap-2
            "
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Add to Cart
          </button>
          <a
            href={product.productUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="
              px-3 py-2.5
              border border-[var(--gray-300)]
              rounded-xl
              hover:bg-[var(--gray-50)]
              transition-colors
              flex items-center justify-center
            "
            title="View on retailer site"
          >
            <svg className="w-5 h-5 text-[var(--gray-600)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;

