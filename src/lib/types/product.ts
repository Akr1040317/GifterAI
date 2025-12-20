export type Retailer = 'amazon' | 'walmart' | 'bestbuy' | 'target' | 'dicks';

export type Availability = 'in_stock' | 'limited' | 'out_of_stock' | 'unknown';

export type DeliveryConfidence = 'high' | 'medium' | 'low';

export interface ProductDelivery {
  estimatedDeliveryDate?: string; // ISO date string
  shippingMethod?: 'standard' | '2-day' | 'next-day' | 'pickup';
  confidence: DeliveryConfidence;
}

export interface ProductPrice {
  amountCents: number;
  currency: 'USD';
}

export interface NormalizedProduct {
  id: string; // Format: `${retailer}:${retailerProductId}`
  retailer: Retailer;
  retailerProductId: string;
  
  title: string;
  brand?: string;
  imageUrl: string;
  
  price: ProductPrice;
  
  rating?: number; // 0-5
  reviewCount?: number;
  
  availability: Availability;
  
  delivery?: ProductDelivery;
  
  productUrl: string; // Affiliate/deep link
  whyThisFits: string; // AI explanation, 1-2 sentences
  
  tags?: string[]; // Internal tags for categorization
}

export interface LanedRecommendations {
  recipientId: string;
  generatedAt: string; // ISO date
  items: NormalizedProduct[];
  lanes: {
    safe: string[]; // item ids - higher quality, broad appeal
    personalized: string[]; // item ids - strong interest match
    unique: string[]; // item ids - higher novelty
  };
}

export type RecommendationsByRecipient = Record<string, LanedRecommendations>;

export interface ProductFilters {
  maxPriceCents?: number;
  minPriceCents?: number;
  deliverBy?: string; // ISO date
  category?: string;
  retailers?: Retailer[];
}

export interface CartItem {
  id: string;
  recipientId: string;
  product: NormalizedProduct;
  quantity: number;
  addedAt: string; // ISO date
}

export interface Cart {
  items: CartItem[];
  totalCents: number;
  itemCount: number;
}




