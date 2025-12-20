#!/usr/bin/env python3
"""
Fetch Amazon products using Direct API (OpenWeb Ninja)
Alternative to RapidAPI - uses direct API endpoint
"""

import requests
import json
import os
from pathlib import Path
import time
from typing import List, Dict, Optional

# Configuration - UPDATE THIS WITH YOUR API KEY
API_KEY = "YOUR_API_KEY_HERE"  # Get from https://rapidapi.com/openwebninja/api/real-time-amazon-data
BASE_URL = "https://api.openwebninja.com/realtime-amazon-data"
OUTPUT_FILE = "amazon_products_direct.json"
NUM_PRODUCTS = 50

# Headers for direct API
HEADERS = {
    "x-api-key": API_KEY,
}

def extract_price_cents(price_str: str) -> Optional[int]:
    """Extract price in cents from price string like '$39.88'."""
    if not price_str:
        return None
    
    import re
    price_match = re.search(r'[\d,]+\.?\d*', price_str.replace(',', ''))
    if price_match:
        try:
            price_float = float(price_match.group(0))
            return int(price_float * 100)
        except ValueError:
            return None
    return None

def get_best_sellers_direct(category: str = "toys-and-games", num_products: int = 50) -> List[Dict]:
    """Fetch best sellers using direct API endpoint."""
    print(f"Fetching {num_products} bestsellers from {category} category...")
    
    products = []
    page = 1
    
    while len(products) < num_products:
        try:
            url = f"{BASE_URL}/best-sellers"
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
                if response.status_code == 403:
                    print("\n⚠️  Authentication failed. Check your API key!")
                break
            
            data = response.json()
            
            if data.get("status") != "OK":
                error_msg = data.get("error", {}).get("message", "Unknown error")
                print(f"API Error: {error_msg}")
                break
            
            best_sellers = data.get("data", {}).get("best_sellers", [])
            
            if not best_sellers:
                print("No more products found.")
                break
            
            print(f"Found {len(best_sellers)} products on this page")
            
            for item in best_sellers:
                if len(products) >= num_products:
                    break
                
                try:
                    product = {
                        "id": f"amazon:{item.get('asin', '')}",
                        "retailer": "amazon",
                        "retailerProductId": item.get("asin", ""),
                        "title": item.get("product_title", ""),
                        "brand": None,
                        "imageUrl": item.get("product_photo", ""),
                        "price": {
                            "amountCents": extract_price_cents(item.get("product_price", "")) or 0,
                            "currency": "USD"
                        },
                        "rating": float(item.get("product_star_rating", 0)) if item.get("product_star_rating") else None,
                        "reviewCount": item.get("product_num_ratings", 0) if item.get("product_num_ratings") else None,
                        "availability": "in_stock",
                        "productUrl": item.get("product_url", ""),
                        "category": "toys",
                        "priceRange": "under25",
                        "recipientTypes": ["kids"],
                        "occasions": ["christmas", "birthday"],
                        "interests": [],
                        "vibes": [],
                        "whyThisFits": "Great gift that matches their interests and preferences.",
                    }
                    
                    products.append(product)
                    print(f"  [{len(products)}/{num_products}] {product['title'][:50]}...")
                    
                except Exception as e:
                    print(f"  Error processing product: {e}")
                    continue
            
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

def main():
    """Main function."""
    if API_KEY == "YOUR_API_KEY_HERE":
        print("⚠️  ERROR: Please update API_KEY in the script!")
        print("\nTo get your API key:")
        print("1. Go to https://rapidapi.com/openwebninja/api/real-time-amazon-data")
        print("2. Subscribe to a plan")
        print("3. Copy your API key from the 'Code Snippets' section")
        print("4. Update the API_KEY variable in this script")
        return
    
    print("=" * 60)
    print("Amazon Bestsellers Fetcher (Direct API)")
    print("=" * 60)
    print(f"Target: {NUM_PRODUCTS} products from Toys & Games\n")
    
    products = get_best_sellers_direct(category="toys-and-games", num_products=NUM_PRODUCTS)
    
    if not products:
        print("\nNo products fetched.")
        return
    
    output_path = Path(OUTPUT_FILE)
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(products, f, indent=2, ensure_ascii=False)
    
    print(f"\n✓ Saved {len(products)} products to {OUTPUT_FILE}")
    print(f"\nRun: python convert_to_typescript.py {OUTPUT_FILE}")

if __name__ == "__main__":
    try:
        import requests
    except ImportError:
        print("Error: Install requests with: pip install requests")
        exit(1)
    
    main()
