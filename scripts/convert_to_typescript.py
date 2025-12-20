#!/usr/bin/env python3
"""
Convert scraped JSON products to TypeScript format for giftDatabase.ts
"""

import json
import sys
from pathlib import Path

def convert_to_typescript(json_file):
    """Convert JSON products to TypeScript object format."""
    
    # Load products
    with open(json_file, 'r', encoding='utf-8') as f:
        products = json.load(f)
    
    print(f"Converting {len(products)} products to TypeScript format...\n")
    
    ts_output = []
    
    for product in products:
        # Start product object
        ts_product = "  {\n"
        
        # Required fields
        ts_product += f"    id: '{product['id']}',\n"
        ts_product += f"    retailer: '{product['retailer']}',\n"
        ts_product += f"    retailerProductId: '{product['retailerProductId']}',\n"
        ts_product += f"    title: {json.dumps(product['title'])},\n"
        
        # Optional fields
        if product.get('brand'):
            ts_product += f"    brand: {json.dumps(product['brand'])},\n"
        else:
            ts_product += f"    brand: undefined,\n"
        
        ts_product += f"    imageUrl: '{product.get('imageUrl', '')}',\n"
        
        # Price
        ts_product += f"    price: {{ amountCents: {product['price']['amountCents']}, currency: '{product['price']['currency']}' }},\n"
        
        # Rating
        if product.get('rating'):
            ts_product += f"    rating: {product['rating']},\n"
        else:
            ts_product += f"    rating: undefined,\n"
        
        # Review count
        if product.get('reviewCount'):
            ts_product += f"    reviewCount: {product['reviewCount']},\n"
        else:
            ts_product += f"    reviewCount: undefined,\n"
        
        ts_product += f"    availability: '{product.get('availability', 'in_stock')}',\n"
        ts_product += f"    productUrl: '{product['productUrl']}',\n"
        
        # You'll need to manually add these:
        ts_product += f"    category: 'toys', // TODO: Set appropriate category\n"
        ts_product += f"    priceRange: 'under25', // TODO: Calculate from price\n"
        ts_product += f"    recipientTypes: ['kids'], // TODO: Set appropriate types\n"
        ts_product += f"    occasions: ['christmas', 'birthday'], // TODO: Set appropriate occasions\n"
        ts_product += f"    interests: [], // TODO: Add relevant interests\n"
        ts_product += f"    vibes: [], // TODO: Add relevant vibes\n"
        ts_product += f"    whyThisFits: 'Great gift that matches their interests and preferences.',\n"
        
        # Close object
        ts_product += "  },"
        
        ts_output.append(ts_product)
    
    # Combine all products
    full_output = "const scrapedProducts: CuratedGift[] = [\n"
    full_output += ",\n".join(ts_output)
    full_output += "\n];"
    
    # Save to file
    output_file = Path(json_file).with_suffix('.ts')
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(full_output)
    
    print(f"✓ Converted to TypeScript format!")
    print(f"✓ Saved to: {output_file}")
    print(f"\nNext steps:")
    print(f"1. Open {output_file}")
    print(f"2. Review and update TODO items:")
    print(f"   - Set correct categories")
    print(f"   - Calculate priceRange from price")
    print(f"   - Set recipientTypes based on product")
    print(f"   - Set occasions")
    print(f"   - Add interests based on product type")
    print(f"   - Add vibes based on product characteristics")
    print(f"   - Customize whyThisFits messages")
    print(f"3. Copy products into your giftDatabase.ts file")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python convert_to_typescript.py <scraped_products.json>")
        print("\nExample:")
        print("  python convert_to_typescript.py scraped_products.json")
        sys.exit(1)
    
    json_file = sys.argv[1]
    
    if not Path(json_file).exists():
        print(f"Error: File not found: {json_file}")
        sys.exit(1)
    
    convert_to_typescript(json_file)
