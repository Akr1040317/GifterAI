'use client';

import { NormalizedProduct } from '@/lib/types/product';
import { ProductCard } from './ProductCard';

interface LaneSectionProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  products: NormalizedProduct[];
  recipientId: string;
  color: 'safe' | 'personalized' | 'unique';
  onAddToCart?: () => void;
}

const colorStyles = {
  safe: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    icon: 'bg-green-100 text-green-600',
    badge: 'bg-green-100 text-green-700',
  },
  personalized: {
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    icon: 'bg-purple-100 text-purple-600',
    badge: 'bg-purple-100 text-purple-700',
  },
  unique: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    icon: 'bg-amber-100 text-amber-600',
    badge: 'bg-amber-100 text-amber-700',
  },
};

export function LaneSection({
  title,
  description,
  icon,
  products,
  recipientId,
  color,
  onAddToCart,
}: LaneSectionProps) {
  const styles = colorStyles[color];

  if (products.length === 0) {
    return null;
  }

  return (
    <section className={`rounded-2xl ${styles.bg} border ${styles.border} p-6 mb-8`}>
      {/* Header */}
      <div className="flex items-start gap-4 mb-6">
        <div className={`p-3 rounded-xl ${styles.icon}`}>
          {icon}
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl font-bold text-[var(--navy-900)]">{title}</h2>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles.badge}`}>
              {products.length} {products.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          <p className="text-sm text-[var(--navy-600)]">{description}</p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            recipientId={recipientId}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </section>
  );
}

export default LaneSection;

