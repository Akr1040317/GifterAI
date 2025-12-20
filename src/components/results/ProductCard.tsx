'use client';

import { useState, useEffect, useRef } from 'react';
import { NormalizedProduct } from '@/lib/types/product';
import { useOnboardingStore } from '@/lib/store/onboardingStore';
import { useAuthStore } from '@/lib/firebase/auth';
import { Button } from '@/components/ui/Button';
import { trackProductView, trackProductClick, trackProductFeedback, trackCartAction } from '@/lib/analytics/tracking';

interface ProductCardProps {
  product: NormalizedProduct;
  recipientId: string;
  recommendationId?: string;
  lane: 'safe' | 'personalized' | 'unique';
  position: number; // Position in lane (0-indexed)
  onAddToCart?: () => void;
}

const retailerBadgeColors = {
  amazon: 'bg-orange-500/20 text-orange-400',
  walmart: 'bg-blue-500/20 text-blue-400',
  bestbuy: 'bg-yellow-500/20 text-yellow-300',
  target: 'bg-red-500/20 text-red-400',
  dicks: 'bg-green-500/20 text-green-400',
};

// Best Buy logo URL for compliance with their API Terms of Service
const BEST_BUY_LOGO_URL = 'https://developer.bestbuy.com/images/bestbuy-logo.png';

// Amazon affiliate tag
const AFFILIATE_TAG = 'giftcartai-20';

// Generate Amazon Associates image widget URL from ASIN (more reliable than static CDN URLs)
const getAmazonImageUrl = (asin: string, size: number = 500) => {
  return `https://ws-na.amazon-adsystem.com/widgets/q?_encoding=UTF8&ASIN=${asin}&Format=_SL${size}_&ID=AsinImage&MarketPlace=US&ServiceVersion=20070822&WS=1&tag=${AFFILIATE_TAG}`;
};

// Generic fallback image
const FALLBACK_IMAGE = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"%3E%3Crect fill="%231a1a2e" width="400" height="400"/%3E%3Ctext fill="%234a4a5a" font-family="Arial" font-size="48" text-anchor="middle" x="200" y="200"%3E🎁%3C/text%3E%3Ctext fill="%234a4a5a" font-family="Arial" font-size="16" text-anchor="middle" x="200" y="240"%3EImage unavailable%3C/text%3E%3C/svg%3E';

export function ProductCard({ product, recipientId, recommendationId, lane, position, onAddToCart }: ProductCardProps) {
  const { addToCart, setFeedback, feedback, isPrimeMember } = useOnboardingStore();
  const { user } = useAuthStore();
  const productFeedback = feedback[`${product.id}-${recipientId}`];
  const [imageError, setImageError] = useState(false);
  const [usingWidgetFallback, setUsingWidgetFallback] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const hasTrackedView = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Track product view when it comes into viewport
  useEffect(() => {
    if (!user || !recommendationId || hasTrackedView.current) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasTrackedView.current) {
          hasTrackedView.current = true;
          trackProductView(user.uid, {
            recommendationId,
            recipientId,
            productId: product.id,
            asin: product.retailerProductId,
            productTitle: product.title,
            lane,
            position,
            viewedAt: new Date(),
          }).catch(console.error);
        }
      },
      { threshold: 0.5 }
    );
    
    if (cardRef.current) {
      observer.observe(cardRef.current);
    }
    
    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, [user, recommendationId, recipientId, product.id, product.retailerProductId, product.title, lane, position]);

  // Get the best image URL for the product
  const getImageUrl = () => {
    // If we've already tried and failed both sources, use fallback
    if (imageError && usingWidgetFallback) {
      return FALLBACK_IMAGE;
    }
    
    // If the static image failed, try Amazon's widget URL for Amazon products
    if (imageError && product.retailer === 'amazon' && !usingWidgetFallback) {
      return getAmazonImageUrl(product.retailerProductId);
    }
    
    // Use the product's imageUrl
    return product.imageUrl || FALLBACK_IMAGE;
  };

  const handleImageError = () => {
    if (!imageError) {
      // First failure - try the widget URL for Amazon products
      setImageError(true);
      if (product.retailer === 'amazon') {
        setUsingWidgetFallback(true);
      }
    } else {
      // Both failed - give up
      setUsingWidgetFallback(true);
    }
  };

  const handleAddToCart = async () => {
    // Verify product before adding to cart (only for Amazon products)
    if (product.retailer === 'amazon') {
      setIsVerifying(true);
      setVerificationError(null);
      
      try {
        const response = await fetch('/api/products/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            productId: product.id,
            isPrimeMember: isPrimeMember ?? undefined,
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to verify product');
        }

        const { product: verifiedProduct } = await response.json();
        
        // Check for significant price changes (>10%)
        const priceDiff = Math.abs(
          (verifiedProduct.price.amountCents - product.price.amountCents) / product.price.amountCents
        );
        
        if (priceDiff > 0.1) {
          const priceChange = verifiedProduct.price.amountCents > product.price.amountCents ? 'increased' : 'decreased';
          setVerificationError(
            `Price ${priceChange} to $${(verifiedProduct.price.amountCents / 100).toFixed(2)}. Still add to cart?`
          );
          setIsVerifying(false);
          return;
        }

        // Use verified product data
        addToCart(recipientId, verifiedProduct.id);
        
        // Track cart action
        if (user && recommendationId) {
          trackCartAction(user.uid, {
            recommendationId,
            recipientId,
            productId: product.id,
            asin: product.retailerProductId,
            productTitle: product.title,
            lane,
            action: 'add',
            quantity: 1,
            actionAt: new Date(),
          }).catch(console.error);
        }
        
        // Track click
        if (user && recommendationId) {
          trackProductClick(user.uid, {
            recommendationId,
            recipientId,
            productId: product.id,
            asin: product.retailerProductId,
            productTitle: product.title,
            lane,
            position,
            clickType: 'add_to_cart',
            clickedAt: new Date(),
          }).catch(console.error);
        }
        
        onAddToCart?.();
      } catch (error) {
        console.error('Verification error:', error);
        setVerificationError('Could not verify product. Add anyway?');
        setIsVerifying(false);
        return;
      } finally {
        setIsVerifying(false);
      }
    } else {
      // For non-Amazon products, add directly
      addToCart(recipientId, product.id);
      
      // Track cart action
      if (user && recommendationId) {
        trackCartAction(user.uid, {
          recommendationId,
          recipientId,
          productId: product.id,
          asin: product.retailerProductId,
          productTitle: product.title,
          lane,
          action: 'add',
          quantity: 1,
          actionAt: new Date(),
        }).catch(console.error);
        
        trackProductClick(user.uid, {
          recommendationId,
          recipientId,
          productId: product.id,
          asin: product.retailerProductId,
          productTitle: product.title,
          lane,
          position,
          clickType: 'add_to_cart',
          clickedAt: new Date(),
        }).catch(console.error);
      }
      
      onAddToCart?.();
    }
  };

  const handleAddAnyway = () => {
    setVerificationError(null);
    addToCart(recipientId, product.id);
    
    // Track cart action
    if (user && recommendationId) {
      trackCartAction(user.uid, {
        recommendationId,
        recipientId,
        productId: product.id,
        asin: product.retailerProductId,
        productTitle: product.title,
        lane,
        action: 'add',
        quantity: 1,
        actionAt: new Date(),
      }).catch(console.error);
    }
    
    onAddToCart?.();
  };

  const handleThumb = (thumb: 'up' | 'down') => {
    const feedbackKey = `${product.id}-${recipientId}`;
    const currentFeedback = feedback[feedbackKey];
    if (currentFeedback === thumb) {
      // Clear feedback by setting it to the same value (toggle off)
      const newFeedback = { ...feedback };
      delete newFeedback[feedbackKey];
      // We'll just use setFeedback to toggle
    }
    setFeedback(feedbackKey, thumb);
    
    // Track feedback
    if (user && recommendationId) {
      trackProductFeedback(user.uid, {
        recommendationId,
        recipientId,
        productId: product.id,
        asin: product.retailerProductId,
        productTitle: product.title,
        lane,
        feedback: thumb,
        feedbackAt: new Date(),
      }).catch(console.error);
    }
  };
  
  const handleCardClick = () => {
    if (user && recommendationId) {
      trackProductClick(user.uid, {
        recommendationId,
        recipientId,
        productId: product.id,
        asin: product.retailerProductId,
        productTitle: product.title,
        lane,
        position,
        clickType: 'card',
        clickedAt: new Date(),
      }).catch(console.error);
    }
  };
  
  const handleAmazonLinkClick = () => {
    if (user && recommendationId) {
      trackProductClick(user.uid, {
        recommendationId,
        recipientId,
        productId: product.id,
        asin: product.retailerProductId,
        productTitle: product.title,
        lane,
        position,
        clickType: 'amazon_link',
        clickedAt: new Date(),
      }).catch(console.error);
    }
  };

  const formatPrice = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  return (
    <div 
      ref={cardRef}
      onClick={handleCardClick}
      className="bg-[var(--dark-800)] border border-[var(--dark-700)] rounded-xl overflow-hidden transition-all duration-200 hover:border-[var(--dark-600)] hover:shadow-xl group cursor-pointer"
    >
      {/* Product Image */}
      <div className="relative aspect-square bg-[var(--dark-700)] overflow-hidden">
        <img
          src={getImageUrl()}
          alt={product.title}
          onError={handleImageError}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Retailer badge - Best Buy requires logo display per API ToS */}
        {product.retailer === 'bestbuy' ? (
          <a 
            href="https://developer.bestbuy.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="absolute top-3 left-3 bg-yellow-400 px-2 py-1 rounded-md"
          >
            <img 
              src={BEST_BUY_LOGO_URL} 
              alt="Best Buy" 
              className="h-4 w-auto"
            />
          </a>
        ) : (
          <div className={`absolute top-3 left-3 px-2 py-1 rounded-md text-xs font-medium capitalize ${retailerBadgeColors[product.retailer]}`}>
            {product.retailer}
          </div>
        )}

        {/* Quick add button */}
        <button
          onClick={handleAddToCart}
          className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[var(--coral-500)] text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-[var(--coral-400)]"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Product Info */}
      <div className="p-4">
        {/* Brand */}
        {product.brand && (
          <p className="text-xs text-[var(--dark-400)] uppercase tracking-wide mb-1">
            {product.brand}
          </p>
        )}

        {/* Title */}
        <h3 className="font-medium text-white line-clamp-2 mb-2 group-hover:text-[var(--coral-400)] transition-colors">
          {product.title}
        </h3>

        {/* Price */}
        <p className="text-xl font-bold text-white mb-2">
          {formatPrice(product.price.amountCents)}
        </p>

        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  className={`w-4 h-4 ${star <= Math.round(product.rating!) ? 'text-yellow-400' : 'text-[var(--dark-600)]'}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-sm text-[var(--dark-400)]">
              {product.rating.toFixed(1)}
              {product.reviewCount && ` (${product.reviewCount.toLocaleString()})`}
            </span>
          </div>
        )}

        {/* Delivery info */}
        {product.delivery?.estimatedDeliveryDate && (
          <p className="text-sm text-[var(--success)] mb-3 flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Arrives by {new Date(product.delivery.estimatedDeliveryDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
        )}

        {/* Why this fits */}
        {product.whyThisFits && (
          <p className="text-sm text-[var(--dark-300)] mb-4 line-clamp-2">
            💡 {product.whyThisFits}
          </p>
        )}

        {/* Verification Error */}
        {verificationError && (
          <div className="mb-3 p-3 bg-yellow-500/20 border border-yellow-500/50 rounded-lg">
            <p className="text-sm text-yellow-400 mb-2">{verificationError}</p>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAddAnyway} className="bg-yellow-500 hover:bg-yellow-400">
                Add Anyway
              </Button>
              <Button size="sm" onClick={() => setVerificationError(null)} variant="outline">
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button 
            size="sm" 
            fullWidth 
            onClick={handleAddToCart}
            disabled={isVerifying}
          >
            {isVerifying ? 'Verifying...' : 'Add to Cart'}
          </Button>
          
          <a
            href={product.productUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleAmazonLinkClick}
            className="px-3 py-2 rounded-xl border border-[var(--dark-600)] text-[var(--dark-300)] hover:border-[var(--dark-500)] hover:text-white transition-colors flex items-center gap-1"
            title={`View on ${product.retailer === 'bestbuy' ? 'BestBuy.com' : product.retailer}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>

        {/* Retailer Attribution - Required for API compliance */}
        {product.retailer === 'bestbuy' && (
          <p className="text-[10px] text-[var(--dark-500)] mt-2 text-center">
            Product data from Best Buy
          </p>
        )}

        {/* Thumbs feedback */}
        <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-[var(--dark-700)]">
          <button
            onClick={() => handleThumb('up')}
            className={`p-2 rounded-lg transition-all ${
              productFeedback === 'up'
                ? 'bg-[var(--success)]/20 text-[var(--success)]'
                : 'text-[var(--dark-400)] hover:text-[var(--success)] hover:bg-[var(--dark-700)]'
            }`}
          >
            <svg className="w-5 h-5" fill={productFeedback === 'up' ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
            </svg>
          </button>
          <button
            onClick={() => handleThumb('down')}
            className={`p-2 rounded-lg transition-all ${
              productFeedback === 'down'
                ? 'bg-red-500/20 text-red-400'
                : 'text-[var(--dark-400)] hover:text-red-400 hover:bg-[var(--dark-700)]'
            }`}
          >
            <svg className="w-5 h-5" fill={productFeedback === 'down' ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
