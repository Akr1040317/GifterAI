#!/usr/bin/env python3
"""
Fetch Amazon products using RapidAPI Real-Time Amazon Data API
Gets bestsellers from Toys & Games category
"""

import requests
import json
import os
from pathlib import Path
import time
from typing import List, Dict, Optional

# Configuration
# Get API key from environment variable or update here
RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY", "b0b1d5c3ddmsh27658ba61b30c6ap1dbd0djsn53407b162b4c")
RAPIDAPI_HOST = "real-time-amazon-data.p.rapidapi.com"
OUTPUT_FILE = "amazon_products.json"
IMAGES_DIR = "product_images"
NUM_PRODUCTS = 50

# Headers for RapidAPI
HEADERS = {
    "X-RapidAPI-Key": RAPIDAPI_KEY,
    "X-RapidAPI-Host": RAPIDAPI_HOST,
}

def download_image(image_url: str, product_id: str) -> str:
    """Download product image and return local path."""
    try:
        os.makedirs(IMAGES_DIR, exist_ok=True)
        
        # Clean product ID for filename
        safe_id = product_id.replace(':', '_').replace('/', '_')
        file_extension = '.jpg'
        
        # Try to get extension from URL
        if '.jpg' in image_url.lower() or 'jpg' in image_url.lower():
            file_extension = '.jpg'
        elif '.png' in image_url.lower():
            file_extension = '.png'
        elif '.webp' in image_url.lower():
            file_extension = '.webp'
        
        filename = f"{safe_id}{file_extension}"
        filepath = os.path.join(IMAGES_DIR, filename)
        
        # Download image
        img_response = requests.get(image_url, timeout=10)
        if img_response.status_code == 200:
            with open(filepath, 'wb') as f:
                f.write(img_response.content)
            return f"/{IMAGES_DIR}/{filename}"
        
        return image_url  # Return original URL if download fails
    except Exception as e:
        print(f"  Warning: Could not download image for {product_id}: {e}")
        return image_url

def extract_price_cents(price_str: str) -> Optional[int]:
    """Extract price in cents from price string like '$39.88'."""
    if not price_str:
        return None
    
    # Remove currency symbols and extract numbers
    import re
    price_match = re.search(r'[\d,]+\.?\d*', price_str.replace(',', ''))
    if price_match:
        try:
            price_float = float(price_match.group(0))
            return int(price_float * 100)  # Convert to cents
        except ValueError:
            return None
    return None

def get_best_sellers(category: str = "toys-and-games", num_products: int = 50) -> List[Dict]:
    """Fetch best sellers from Amazon using RapidAPI."""
    print(f"Fetching {num_products} bestsellers from {category} category...")
    
    products = []
    page = 1
    
    while len(products) < num_products:
        try:
            url = f"https://{RAPIDAPI_HOST}/best-sellers"
            params = {
                "category": category,
                "type": "BEST_SELLERS",
                "page": page,
                "country": "US",
            }
            
            print(f"\nFetching page {page}...")
            response = requests.get(url, headers=HEADERS, params=params, timeout=15)
            
            if response.status_code != 200:
                print(f"Error: Received status code {response.status_code}")
                print(f"Response: {response.text}")
                break
            
            data = response.json()
            
            if data.get("status") != "OK":
                print(f"API Error: {data.get('error', {}).get('message', 'Unknown error')}")
                break
            
            best_sellers = data.get("data", {}).get("best_sellers", [])
            
            if not best_sellers:
                print("No more products found.")
                break
            
            print(f"Found {len(best_sellers)} products on this page")
            
            # Process each product
            for item in best_sellers:
                if len(products) >= num_products:
                    break
                
                try:
                    product = {
                        "id": f"amazon:{item.get('asin', '')}",
                        "retailer": "amazon",
                        "retailerProductId": item.get("asin", ""),
                        "title": item.get("product_title", ""),
                        "brand": None,  # Will try to get from product details
                        "imageUrl": item.get("product_photo", ""),
                        "price": {
                            "amountCents": extract_price_cents(item.get("product_price", "")) or 0,
                            "currency": "USD"
                        },
                        "rating": float(item.get("product_star_rating", 0)) if item.get("product_star_rating") else None,
                        "reviewCount": item.get("product_num_ratings", 0) if item.get("product_num_ratings") else None,
                        "availability": "in_stock",  # Assume in stock for bestsellers
                        "productUrl": item.get("product_url", ""),
                        # These will need to be set manually:
                        "category": "toys",  # TODO: Determine from product
                        "priceRange": "under25",  # TODO: Calculate from price
                        "recipientTypes": ["kids"],  # TODO: Set appropriately
                        "occasions": ["christmas", "birthday"],  # TODO: Set appropriately
                        "interests": [],  # TODO: Add based on product
                        "vibes": [],  # TODO: Add based on product
                        "whyThisFits": "Great gift that matches their interests and preferences.",
                    }
                    
                    products.append(product)
                    print(f"  [{len(products)}/{num_products}] {product['title'][:50]}...")
                    
                except Exception as e:
                    print(f"  Error processing product: {e}")
                    continue
            
            # Rate limiting - be respectful
            time.sleep(0.5)
            page += 1
            
        except requests.exceptions.RequestException as e:
            print(f"Network error: {e}")
            break
        except Exception as e:
            print(f"Unexpected error: {e}")
            import traceback
            traceback.print_exc()
            break
    
    return products[:num_products]

def enrich_product_details(product: Dict) -> Dict:
    """Get additional product details using product-details endpoint."""
    asin = product.get("retailerProductId")
    if not asin:
        return product
    
    try:
        url = f"https://{RAPIDAPI_HOST}/product-details"
        params = {
            "asin": asin,
            "country": "US",
        }
        
        response = requests.get(url, headers=HEADERS, params=params, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if data.get("status") == "OK":
                details = data.get("data", {})
                
                # Extract brand
                product_details = details.get("product_details", {})
                if product_details:
                    product["brand"] = product_details.get("Brand")
                
                # Get better image URL
                product_photos = details.get("product_photos", [])
                if product_photos:
                    product["imageUrl"] = product_photos[0]
                
                # Extract interests/tags from product information
                about_product = details.get("about_product", [])
                if about_product:
                    # You can parse these to extract interests
                    pass
        
        time.sleep(0.3)  # Rate limiting
    except Exception as e:
        print(f"  Warning: Could not enrich details for {asin}: {e}")
    
    return product

def main():
    """Main function to fetch and save products."""
    print("=" * 60)
    print("Amazon Bestsellers Fetcher")
    print("=" * 60)
    print(f"API Key: {RAPIDAPI_KEY[:20]}...")
    print(f"Target: {NUM_PRODUCTS} products from Toys & Games\n")
    
    # Fetch bestsellers
    products = get_best_sellers(category="toys-and-games", num_products=NUM_PRODUCTS)
    
    if not products:
        print("\nNo products fetched. Check your API key and network connection.")
        return
    
    print(f"\n\nFetched {len(products)} products!")
    print("\nEnriching product details (this may take a while)...")
    
    # Optionally enrich with detailed product info (slower but more complete)
    # Uncomment if you want more details (brand, etc.)
    # for i, product in enumerate(products, 1):
    #     print(f"Enriching {i}/{len(products)}...")
    #     products[i-1] = enrich_product_details(product)
    
    # Save to JSON
    output_path = Path(OUTPUT_FILE)
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(products, f, indent=2, ensure_ascii=False)
    
    print(f"\n✓ Saved {len(products)} products to {OUTPUT_FILE}")
    print(f"\nNext steps:")
    print(f"1. Review the data in {OUTPUT_FILE}")
    print(f"2. Run: python convert_to_typescript.py {OUTPUT_FILE}")
    print(f"3. Manually add categories, interests, vibes, and occasions")
    print(f"4. Import into your giftDatabase.ts file")
    
    # Show sample
    if products:
        print(f"\nSample product:")
        sample = products[0]
        print(f"  Title: {sample['title']}")
        print(f"  Price: ${sample['price']['amountCents']/100:.2f}")
        print(f"  Rating: {sample.get('rating', 'N/A')}")
        print(f"  Reviews: {sample.get('reviewCount', 'N/A')}")

if __name__ == "__main__":
    # Check if required packages are installed
    try:
        import requests
    except ImportError:
        print("Error: Missing required package 'requests'.")
        print("Install with: pip install requests")
        exit(1)
    
    main()
