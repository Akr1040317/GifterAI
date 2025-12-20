/**
 * Product Verification Endpoint
 * Verifies pricing, availability, and delivery when user selects a product
 */

import { NextRequest, NextResponse } from 'next/server';
import { getProductDetails } from '@/lib/api/rapidapi';
import { NormalizedProduct } from '@/lib/types/product';

interface VerifyRequest {
  productId: string; // Format: "amazon:B0XXX"
  isPrimeMember?: boolean;
}

export async function POST(request: NextRequest) {
  console.log('[API] ========================================');
  console.log('[API] /api/products/verify: REQUEST RECEIVED');
  console.log('[API] ========================================');
  
  try {
    const body: VerifyRequest = await request.json();
    const { productId, isPrimeMember } = body;
    
    console.log('[API] Verifying product:', { productId, isPrimeMember });

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // Extract ASIN from product ID
    const asin = productId.split(':')[1];
    if (!asin) {
      return NextResponse.json(
        { error: 'Invalid product ID format' },
        { status: 400 }
      );
    }

    // Fetch current product details
    const verifiedProduct = await getProductDetails(asin, isPrimeMember);

    if (!verifiedProduct) {
      console.error('[API] Product not found:', asin);
      return NextResponse.json(
        { error: 'Product not found or unavailable' },
        { status: 404 }
      );
    }

    console.log('[API] Product verified successfully:', {
      id: verifiedProduct.id,
      price: `$${(verifiedProduct.price.amountCents / 100).toFixed(2)}`,
      delivery: verifiedProduct.delivery?.estimatedDeliveryDate,
    });
    console.log('[API] ========================================');
    
    return NextResponse.json({
      product: verifiedProduct,
      verifiedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[API] ERROR verifying product:', error);
    return NextResponse.json(
      { error: 'Failed to verify product' },
      { status: 500 }
    );
  }
}
