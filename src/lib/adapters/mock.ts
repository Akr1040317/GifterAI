import { RetailerAdapter } from './interface';
import { NormalizedProduct, ProductFilters, Retailer } from '@/lib/types/product';

/**
 * Mock adapter for retailers without API integration
 * Used for Amazon, Walmart, Target, Dick's during development
 */
export class MockRetailerAdapter implements RetailerAdapter {
  retailer: Retailer;

  constructor(retailer: Retailer) {
    this.retailer = retailer;
  }

  isConfigured(): boolean {
    return true; // Mock is always "configured"
  }

  async searchProducts(
    query: string,
    filters?: ProductFilters
  ): Promise<NormalizedProduct[]> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 300));

    let products = this.getMockProducts(query);

    // Apply filters
    if (filters?.maxPriceCents) {
      products = products.filter((p) => p.price.amountCents <= filters.maxPriceCents!);
    }
    if (filters?.minPriceCents) {
      products = products.filter((p) => p.price.amountCents >= filters.minPriceCents!);
    }

    return products;
  }

  async getProduct(productId: string): Promise<NormalizedProduct | null> {
    const products = this.getMockProducts('');
    return products.find((p) => p.id === productId) || null;
  }

  private getMockProducts(query: string): NormalizedProduct[] {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + Math.floor(3 + Math.random() * 5));
    const deliveryDate = futureDate.toISOString().split('T')[0];

    const productsByRetailer: Record<Retailer, NormalizedProduct[]> = {
      amazon: [
        {
          id: 'amazon:B09V3KXJPB',
          retailer: 'amazon',
          retailerProductId: 'B09V3KXJPB',
          title: 'Echo Dot (5th Gen) Smart Speaker with Alexa',
          brand: 'Amazon',
          imageUrl: 'https://m.media-amazon.com/images/I/71xoR4A6q-L._AC_SL1000_.jpg',
          price: { amountCents: 4999, currency: 'USD' },
          rating: 4.7,
          reviewCount: 125432,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: '2-day', confidence: 'high' },
          productUrl: 'https://www.amazon.com/dp/B09V3KXJPB',
          whyThisFits: 'Best-selling smart speaker at an affordable price point.',
          tags: ['smart home', 'speaker', 'alexa', 'tech'],
        },
        {
          id: 'amazon:B0C4TKR8F8',
          retailer: 'amazon',
          retailerProductId: 'B0C4TKR8F8',
          title: 'Stanley Quencher H2.0 FlowState Tumbler 40oz',
          brand: 'Stanley',
          imageUrl: 'https://m.media-amazon.com/images/I/71zn7i-AWSL._AC_SL1500_.jpg',
          price: { amountCents: 4500, currency: 'USD' },
          rating: 4.6,
          reviewCount: 45678,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'high' },
          productUrl: 'https://www.amazon.com/dp/B0C4TKR8F8',
          whyThisFits: 'Viral tumbler loved by everyone - keeps drinks cold all day.',
          tags: ['drinkware', 'tumbler', 'trendy', 'fitness'],
        },
        {
          id: 'amazon:B0BFK56N83',
          retailer: 'amazon',
          retailerProductId: 'B0BFK56N83',
          title: 'Carhartt Men\'s Knit Cuffed Beanie',
          brand: 'Carhartt',
          imageUrl: 'https://m.media-amazon.com/images/I/71TCy3XQJFL._AC_SL1500_.jpg',
          price: { amountCents: 1999, currency: 'USD' },
          rating: 4.8,
          reviewCount: 89234,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'high' },
          productUrl: 'https://www.amazon.com/dp/B0BFK56N83',
          whyThisFits: 'Classic beanie - warm, durable, and universally flattering.',
          tags: ['clothing', 'accessories', 'winter', 'cozy'],
        },
        {
          id: 'amazon:B08N5WRWNW',
          retailer: 'amazon',
          retailerProductId: 'B08N5WRWNW',
          title: 'Apple AirTag 4-Pack',
          brand: 'Apple',
          imageUrl: 'https://m.media-amazon.com/images/I/71gY9E+cTaS._AC_SL1500_.jpg',
          price: { amountCents: 9900, currency: 'USD' },
          rating: 4.7,
          reviewCount: 67543,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: '2-day', confidence: 'high' },
          productUrl: 'https://www.amazon.com/dp/B08N5WRWNW',
          whyThisFits: 'Never lose keys or bags again - practical gift everyone needs.',
          tags: ['tech', 'apple', 'tracker', 'practical'],
        },
      ],
      walmart: [
        {
          id: 'walmart:123456789',
          retailer: 'walmart',
          retailerProductId: '123456789',
          title: 'Ninja Foodi 6-in-1 Air Fryer',
          brand: 'Ninja',
          imageUrl: 'https://i5.walmartimages.com/asr/ninja-foodi-air-fryer.jpg',
          price: { amountCents: 12988, currency: 'USD' },
          rating: 4.5,
          reviewCount: 8765,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'medium' },
          productUrl: 'https://www.walmart.com/ip/123456789',
          whyThisFits: 'Versatile air fryer that does it all - great for home cooks.',
          tags: ['kitchen', 'cooking', 'appliance', 'foodie'],
        },
        {
          id: 'walmart:234567890',
          retailer: 'walmart',
          retailerProductId: '234567890',
          title: 'Keurig K-Mini Coffee Maker',
          brand: 'Keurig',
          imageUrl: 'https://i5.walmartimages.com/asr/keurig-k-mini.jpg',
          price: { amountCents: 7999, currency: 'USD' },
          rating: 4.4,
          reviewCount: 15432,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'medium' },
          productUrl: 'https://www.walmart.com/ip/234567890',
          whyThisFits: 'Compact coffee maker perfect for small spaces and coffee lovers.',
          tags: ['kitchen', 'coffee', 'appliance', 'practical'],
        },
        {
          id: 'walmart:345678901',
          retailer: 'walmart',
          retailerProductId: '345678901',
          title: 'LEGO Creator 3-in-1 Space Shuttle',
          brand: 'LEGO',
          imageUrl: 'https://i5.walmartimages.com/asr/lego-space-shuttle.jpg',
          price: { amountCents: 3497, currency: 'USD' },
          rating: 4.9,
          reviewCount: 3456,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'high' },
          productUrl: 'https://www.walmart.com/ip/345678901',
          whyThisFits: 'Fun LEGO set for builders of all ages - 3 builds in one.',
          tags: ['toys', 'lego', 'building', 'creative'],
        },
      ],
      target: [
        {
          id: 'target:A-12345678',
          retailer: 'target',
          retailerProductId: 'A-12345678',
          title: 'Threshold Faux Fur Throw Blanket',
          brand: 'Threshold',
          imageUrl: 'https://target.scene7.com/is/image/Target/throw-blanket',
          price: { amountCents: 2500, currency: 'USD' },
          rating: 4.5,
          reviewCount: 2345,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'medium' },
          productUrl: 'https://www.target.com/p/-/A-12345678',
          whyThisFits: 'Cozy throw blanket - perfect for the homebody on your list.',
          tags: ['home', 'blanket', 'cozy', 'decor'],
        },
        {
          id: 'target:A-23456789',
          retailer: 'target',
          retailerProductId: 'A-23456789',
          title: 'Hearth & Hand Soy Candle Set',
          brand: 'Hearth & Hand',
          imageUrl: 'https://target.scene7.com/is/image/Target/candle-set',
          price: { amountCents: 1999, currency: 'USD' },
          rating: 4.7,
          reviewCount: 5678,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'medium' },
          productUrl: 'https://www.target.com/p/-/A-23456789',
          whyThisFits: 'Beautiful candle set for creating a cozy atmosphere at home.',
          tags: ['home', 'candle', 'decor', 'cozy'],
        },
        {
          id: 'target:A-34567890',
          retailer: 'target',
          retailerProductId: 'A-34567890',
          title: 'Brightroom Storage Basket Set',
          brand: 'Brightroom',
          imageUrl: 'https://target.scene7.com/is/image/Target/storage-basket',
          price: { amountCents: 2499, currency: 'USD' },
          rating: 4.3,
          reviewCount: 1234,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'medium' },
          productUrl: 'https://www.target.com/p/-/A-34567890',
          whyThisFits: 'Stylish storage solution - practical gift for the organized.',
          tags: ['home', 'storage', 'organization', 'practical'],
        },
      ],
      dicks: [
        {
          id: 'dicks:20123456',
          retailer: 'dicks',
          retailerProductId: '20123456',
          title: 'YETI Rambler 20oz Tumbler',
          brand: 'YETI',
          imageUrl: 'https://dks.scene7.com/is/image/dks/yeti-rambler',
          price: { amountCents: 3500, currency: 'USD' },
          rating: 4.8,
          reviewCount: 9876,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'medium' },
          productUrl: 'https://www.dickssportinggoods.com/p/20123456',
          whyThisFits: 'Premium tumbler that keeps drinks ice-cold - outdoor enthusiast favorite.',
          tags: ['drinkware', 'outdoor', 'yeti', 'adventure'],
        },
        {
          id: 'dicks:20234567',
          retailer: 'dicks',
          retailerProductId: '20234567',
          title: 'Nike Dri-FIT Training T-Shirt',
          brand: 'Nike',
          imageUrl: 'https://dks.scene7.com/is/image/dks/nike-dri-fit',
          price: { amountCents: 2999, currency: 'USD' },
          rating: 4.6,
          reviewCount: 4567,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'medium' },
          productUrl: 'https://www.dickssportinggoods.com/p/20234567',
          whyThisFits: 'High-performance workout shirt - great for the fitness enthusiast.',
          tags: ['fitness', 'clothing', 'nike', 'sporty'],
        },
        {
          id: 'dicks:20345678',
          retailer: 'dicks',
          retailerProductId: '20345678',
          title: 'Hydro Flask 32oz Wide Mouth',
          brand: 'Hydro Flask',
          imageUrl: 'https://dks.scene7.com/is/image/dks/hydro-flask',
          price: { amountCents: 4495, currency: 'USD' },
          rating: 4.7,
          reviewCount: 6543,
          availability: 'in_stock',
          delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'medium' },
          productUrl: 'https://www.dickssportinggoods.com/p/20345678',
          whyThisFits: 'Insulated water bottle for all-day hydration - perfect for active lifestyles.',
          tags: ['drinkware', 'fitness', 'outdoor', 'hydration'],
        },
      ],
      bestbuy: [], // Handled by BestBuyAdapter
    };

    let products = productsByRetailer[this.retailer] || [];

    // Filter by query if provided
    if (query) {
      const queryLower = query.toLowerCase();
      products = products.filter(
        (p) =>
          p.title.toLowerCase().includes(queryLower) ||
          p.tags?.some((tag) => tag.toLowerCase().includes(queryLower)) ||
          p.brand?.toLowerCase().includes(queryLower)
      );

      // If no matches, return all products for this retailer
      if (products.length === 0) {
        products = productsByRetailer[this.retailer] || [];
      }
    }

    return products;
  }
}

// Create instances for each retailer
export const amazonAdapter = new MockRetailerAdapter('amazon');
export const walmartAdapter = new MockRetailerAdapter('walmart');
export const targetAdapter = new MockRetailerAdapter('target');
export const dicksAdapter = new MockRetailerAdapter('dicks');




