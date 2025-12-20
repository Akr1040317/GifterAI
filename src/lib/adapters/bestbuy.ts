import { RetailerAdapter } from './interface';
import { NormalizedProduct, ProductFilters } from '@/lib/types/product';

/**
 * Best Buy API Adapter
 * 
 * When configured with a real API key, this will query the Best Buy Products API.
 * For development, it returns mock data.
 * 
 * To get an API key: https://developer.bestbuy.com/
 */
export class BestBuyAdapter implements RetailerAdapter {
  retailer = 'bestbuy' as const;
  private apiKey: string | undefined;

  constructor() {
    this.apiKey = process.env.BESTBUY_API_KEY;
  }

  isConfigured(): boolean {
    return !!this.apiKey;
  }

  async searchProducts(
    query: string,
    filters?: ProductFilters
  ): Promise<NormalizedProduct[]> {
    // If API key is configured, use real API
    if (this.isConfigured()) {
      return this.searchProductsReal(query, filters);
    }
    
    // Otherwise, return mock data
    return this.searchProductsMock(query, filters);
  }

  async getProduct(productId: string): Promise<NormalizedProduct | null> {
    if (this.isConfigured()) {
      return this.getProductReal(productId);
    }
    return this.getProductMock(productId);
  }

  // Real API implementation (requires API key)
  private async searchProductsReal(
    query: string,
    filters?: ProductFilters
  ): Promise<NormalizedProduct[]> {
    try {
      // Build Best Buy API query
      // API docs: https://developer.bestbuy.com/documentation/products-api
      const params = new URLSearchParams({
        apiKey: this.apiKey!,
        format: 'json',
        show: 'sku,name,manufacturer,regularPrice,salePrice,image,customerReviewAverage,customerReviewCount,url,shippingCost,inStoreAvailability,onlineAvailability',
        pageSize: '20',
      });

      // Add price filters
      if (filters?.maxPriceCents) {
        params.append('regularPrice', `<=${filters.maxPriceCents / 100}`);
      }
      if (filters?.minPriceCents) {
        params.append('regularPrice', `>=${filters.minPriceCents / 100}`);
      }

      const searchQuery = encodeURIComponent(query);
      const url = `https://api.bestbuy.com/v1/products((search=${searchQuery}))?${params.toString()}`;

      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Best Buy API error: ${response.status}`);
      }

      const data = await response.json();

      return data.products.map((product: BestBuyProduct) => 
        this.normalizeProduct(product)
      );
    } catch (error) {
      console.error('Best Buy API error:', error);
      return this.searchProductsMock(query, filters);
    }
  }

  private async getProductReal(productId: string): Promise<NormalizedProduct | null> {
    try {
      const params = new URLSearchParams({
        apiKey: this.apiKey!,
        format: 'json',
        show: 'sku,name,manufacturer,regularPrice,salePrice,image,customerReviewAverage,customerReviewCount,url,shippingCost,inStoreAvailability,onlineAvailability',
      });

      const url = `https://api.bestbuy.com/v1/products/${productId}.json?${params.toString()}`;
      const response = await fetch(url);

      if (!response.ok) {
        return null;
      }

      const product = await response.json();
      return this.normalizeProduct(product);
    } catch (error) {
      console.error('Best Buy API error:', error);
      return null;
    }
  }

  // Normalize Best Buy product to our format
  private normalizeProduct(product: BestBuyProduct): NormalizedProduct {
    const price = product.salePrice || product.regularPrice;
    
    return {
      id: `bestbuy:${product.sku}`,
      retailer: 'bestbuy',
      retailerProductId: product.sku.toString(),
      title: product.name,
      brand: product.manufacturer,
      imageUrl: product.image || 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/placeholder.jpg',
      price: {
        amountCents: Math.round(price * 100),
        currency: 'USD',
      },
      rating: product.customerReviewAverage || undefined,
      reviewCount: product.customerReviewCount || undefined,
      availability: product.onlineAvailability 
        ? 'in_stock' 
        : product.inStoreAvailability 
          ? 'limited' 
          : 'out_of_stock',
      delivery: {
        confidence: 'medium',
        shippingMethod: 'standard',
      },
      productUrl: product.url,
      whyThisFits: this.generateWhyThisFits(product),
      tags: this.extractTags(product),
    };
  }

  private generateWhyThisFits(product: BestBuyProduct): string {
    const reasons: string[] = [];
    
    if (product.customerReviewAverage && product.customerReviewAverage >= 4.5) {
      reasons.push('highly rated');
    }
    if (product.customerReviewCount && product.customerReviewCount >= 1000) {
      reasons.push('popular choice');
    }
    if (product.salePrice && product.salePrice < product.regularPrice) {
      const discount = Math.round((1 - product.salePrice / product.regularPrice) * 100);
      reasons.push(`${discount}% off`);
    }
    
    if (reasons.length === 0) {
      return 'Great option from Best Buy with reliable delivery.';
    }
    
    return `${reasons.join(', ').charAt(0).toUpperCase() + reasons.join(', ').slice(1)} - ships from Best Buy.`;
  }

  private extractTags(product: BestBuyProduct): string[] {
    const tags: string[] = ['electronics'];
    
    const nameLower = product.name.toLowerCase();
    if (nameLower.includes('headphone') || nameLower.includes('earbuds')) tags.push('audio');
    if (nameLower.includes('tv') || nameLower.includes('television')) tags.push('tv');
    if (nameLower.includes('laptop') || nameLower.includes('computer')) tags.push('computer');
    if (nameLower.includes('game') || nameLower.includes('playstation') || nameLower.includes('xbox')) tags.push('gaming');
    if (nameLower.includes('camera')) tags.push('photography');
    if (nameLower.includes('watch')) tags.push('wearable');
    if (nameLower.includes('phone') || nameLower.includes('iphone')) tags.push('phone');
    
    return tags;
  }

  // Mock data for development
  private async searchProductsMock(
    query: string,
    filters?: ProductFilters
  ): Promise<NormalizedProduct[]> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    const mockProducts = this.getMockProducts();
    
    // Filter by query (simple keyword matching)
    let filtered = mockProducts.filter((p) =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.tags?.some((tag) => tag.toLowerCase().includes(query.toLowerCase()))
    );

    // If no matches, return some products anyway for demo
    if (filtered.length === 0) {
      filtered = mockProducts.slice(0, 5);
    }

    // Apply price filters
    if (filters?.maxPriceCents) {
      filtered = filtered.filter((p) => p.price.amountCents <= filters.maxPriceCents!);
    }
    if (filters?.minPriceCents) {
      filtered = filtered.filter((p) => p.price.amountCents >= filters.minPriceCents!);
    }

    return filtered;
  }

  private async getProductMock(productId: string): Promise<NormalizedProduct | null> {
    const products = this.getMockProducts();
    return products.find((p) => p.id === productId) || null;
  }

  private getMockProducts(): NormalizedProduct[] {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5);
    const deliveryDate = futureDate.toISOString().split('T')[0];

    return [
      {
        id: 'bestbuy:6505727',
        retailer: 'bestbuy',
        retailerProductId: '6505727',
        title: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones',
        brand: 'Sony',
        imageUrl: 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6505/6505727_sd.jpg',
        price: { amountCents: 34999, currency: 'USD' },
        rating: 4.7,
        reviewCount: 2847,
        availability: 'in_stock',
        delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'high' },
        productUrl: 'https://www.bestbuy.com/site/sony-wh-1000xm5/6505727.p',
        whyThisFits: 'Highly rated premium headphones, perfect for music lovers and commuters.',
        tags: ['audio', 'headphones', 'wireless', 'noise-canceling', 'tech'],
      },
      {
        id: 'bestbuy:6494330',
        retailer: 'bestbuy',
        retailerProductId: '6494330',
        title: 'Apple AirPods Pro (2nd Generation) with MagSafe Case',
        brand: 'Apple',
        imageUrl: 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6494/6494330_sd.jpg',
        price: { amountCents: 24999, currency: 'USD' },
        rating: 4.8,
        reviewCount: 15423,
        availability: 'in_stock',
        delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: '2-day', confidence: 'high' },
        productUrl: 'https://www.bestbuy.com/site/apple-airpods-pro-2nd-generation/6494330.p',
        whyThisFits: 'Best-selling earbuds with excellent reviews - a crowd-pleaser gift.',
        tags: ['audio', 'earbuds', 'wireless', 'apple', 'tech'],
      },
      {
        id: 'bestbuy:6487277',
        retailer: 'bestbuy',
        retailerProductId: '6487277',
        title: 'Kindle Paperwhite (16GB) - 2024 Edition',
        brand: 'Amazon',
        imageUrl: 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6487/6487277_sd.jpg',
        price: { amountCents: 14999, currency: 'USD' },
        rating: 4.6,
        reviewCount: 8921,
        availability: 'in_stock',
        delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'high' },
        productUrl: 'https://www.bestbuy.com/site/amazon-kindle-paperwhite-16gb/6487277.p',
        whyThisFits: 'Perfect for book lovers - glare-free reading anywhere.',
        tags: ['reading', 'ebook', 'kindle', 'books', 'bookworm'],
      },
      {
        id: 'bestbuy:6525420',
        retailer: 'bestbuy',
        retailerProductId: '6525420',
        title: 'Nintendo Switch OLED Model',
        brand: 'Nintendo',
        imageUrl: 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6525/6525420_sd.jpg',
        price: { amountCents: 34999, currency: 'USD' },
        rating: 4.9,
        reviewCount: 5632,
        availability: 'in_stock',
        delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'high' },
        productUrl: 'https://www.bestbuy.com/site/nintendo-switch-oled/6525420.p',
        whyThisFits: 'The ultimate gaming gift - fun for all ages.',
        tags: ['gaming', 'nintendo', 'console', 'video games', 'gamer'],
      },
      {
        id: 'bestbuy:6501598',
        retailer: 'bestbuy',
        retailerProductId: '6501598',
        title: 'Fitbit Charge 6 Advanced Fitness Tracker',
        brand: 'Fitbit',
        imageUrl: 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6501/6501598_sd.jpg',
        price: { amountCents: 15999, currency: 'USD' },
        rating: 4.4,
        reviewCount: 1876,
        availability: 'in_stock',
        delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'high' },
        productUrl: 'https://www.bestbuy.com/site/fitbit-charge-6/6501598.p',
        whyThisFits: 'Great for fitness enthusiasts - tracks workouts and health metrics.',
        tags: ['fitness', 'wearable', 'health', 'sporty', 'tracker'],
      },
      {
        id: 'bestbuy:6516912',
        retailer: 'bestbuy',
        retailerProductId: '6516912',
        title: 'Instant Pot Duo Plus 6-Quart Multi-Cooker',
        brand: 'Instant Pot',
        imageUrl: 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6516/6516912_sd.jpg',
        price: { amountCents: 8999, currency: 'USD' },
        rating: 4.7,
        reviewCount: 12543,
        availability: 'in_stock',
        delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'high' },
        productUrl: 'https://www.bestbuy.com/site/instant-pot-duo-plus/6516912.p',
        whyThisFits: 'Kitchen essential loved by home cooks - makes meal prep a breeze.',
        tags: ['kitchen', 'cooking', 'appliance', 'foodie', 'home'],
      },
      {
        id: 'bestbuy:6508148',
        retailer: 'bestbuy',
        retailerProductId: '6508148',
        title: 'Bose SoundLink Flex Portable Bluetooth Speaker',
        brand: 'Bose',
        imageUrl: 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6508/6508148_sd.jpg',
        price: { amountCents: 14900, currency: 'USD' },
        rating: 4.6,
        reviewCount: 3421,
        availability: 'in_stock',
        delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'high' },
        productUrl: 'https://www.bestbuy.com/site/bose-soundlink-flex/6508148.p',
        whyThisFits: 'Waterproof speaker with premium sound - great for outdoor adventures.',
        tags: ['audio', 'speaker', 'bluetooth', 'portable', 'outdoors'],
      },
      {
        id: 'bestbuy:6502274',
        retailer: 'bestbuy',
        retailerProductId: '6502274',
        title: 'GoPro HERO12 Black Action Camera',
        brand: 'GoPro',
        imageUrl: 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6502/6502274_sd.jpg',
        price: { amountCents: 39999, currency: 'USD' },
        rating: 4.5,
        reviewCount: 876,
        availability: 'in_stock',
        delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'high' },
        productUrl: 'https://www.bestbuy.com/site/gopro-hero12-black/6502274.p',
        whyThisFits: 'Capture adventures in stunning detail - perfect for the active lifestyle.',
        tags: ['camera', 'photography', 'action', 'adventure', 'outdoors'],
      },
      {
        id: 'bestbuy:6501451',
        retailer: 'bestbuy',
        retailerProductId: '6501451',
        title: 'Theragun Mini 2.0 Portable Massage Gun',
        brand: 'Therabody',
        imageUrl: 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6501/6501451_sd.jpg',
        price: { amountCents: 19999, currency: 'USD' },
        rating: 4.6,
        reviewCount: 2134,
        availability: 'in_stock',
        delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'high' },
        productUrl: 'https://www.bestbuy.com/site/theragun-mini/6501451.p',
        whyThisFits: 'Relief for sore muscles - great for athletes and desk workers alike.',
        tags: ['wellness', 'fitness', 'massage', 'recovery', 'health'],
      },
      {
        id: 'bestbuy:6519765',
        retailer: 'bestbuy',
        retailerProductId: '6519765',
        title: 'Ember Temperature Control Smart Mug 2',
        brand: 'Ember',
        imageUrl: 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6519/6519765_sd.jpg',
        price: { amountCents: 14995, currency: 'USD' },
        rating: 4.3,
        reviewCount: 1567,
        availability: 'in_stock',
        delivery: { estimatedDeliveryDate: deliveryDate, shippingMethod: 'standard', confidence: 'high' },
        productUrl: 'https://www.bestbuy.com/site/ember-temperature-control-mug/6519765.p',
        whyThisFits: 'Perfect for coffee lovers - keeps drinks at the perfect temperature.',
        tags: ['coffee', 'mug', 'smart', 'tech', 'home', 'office'],
      },
    ];
  }
}

// Type for Best Buy API response
interface BestBuyProduct {
  sku: number;
  name: string;
  manufacturer?: string;
  regularPrice: number;
  salePrice?: number;
  image?: string;
  customerReviewAverage?: number;
  customerReviewCount?: number;
  url: string;
  shippingCost?: number;
  inStoreAvailability: boolean;
  onlineAvailability: boolean;
}




