'use client';

import { ReactNode } from 'react';
import { NormalizedProduct } from '@/lib/types/product';
import { ProductCard } from './ProductCard';

interface LaneSectionProps {
  title: string;
  description: string;
  icon: ReactNode;
  products: NormalizedProduct[];
  recipientId: string;
  recommendationId?: string;
  color: 'safe' | 'personalized' | 'unique';
  onAddToCart: () => void;
}

const colorStyles = {
  safe: {
    badge: 'bg-green-500/20 text-green-400',
    border: 'border-green-500/30',
    icon: 'text-green-400',
  },
  personalized: {
    badge: 'bg-pink-500/20 text-pink-400',
    border: 'border-pink-500/30',
    icon: 'text-pink-400',
  },
  unique: {
    badge: 'bg-purple-500/20 text-purple-400',
    border: 'border-purple-500/30',
    icon: 'text-purple-400',
  },
};

export function LaneSection({
  title,
  description,
  icon,
  products,
  recipientId,
  recommendationId,
  color,
  onAddToCart,
}: LaneSectionProps) {
  const styles = colorStyles[color];

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mb-12">
      {/* Lane Header */}
      <div className="flex items-start gap-4 mb-6">
        <div className={`p-3 rounded-xl ${styles.badge}`}>
          <span className={styles.icon}>{icon}</span>
        </div>
        <div>
          <h2 className="text-xl font-bold text-white heading-display">
            {title}
          </h2>
          <p className="text-[var(--dark-400)] text-sm mt-1">
            {description}
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            recipientId={recipientId}
            recommendationId={recommendationId}
            lane={color}
            position={index}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </section>
  );
}

export default LaneSection;
