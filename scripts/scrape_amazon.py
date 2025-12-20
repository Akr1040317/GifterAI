#!/usr/bin/env python3
"""
Amazon Bestsellers Scraper
Scrapes product information from Amazon bestsellers pages.
"""

import requests
from bs4 import BeautifulSoup
import json
import time
import re
from urllib.parse import urljoin, urlparse
import os
from pathlib import Path

# Configuration
AMAZON_URL = "https://www.amazon.com/gp/bestsellers/toys-and-games/ref=zg_bs_toys-and-games_sm"
OUTPUT_FILE = "scraped_products.json"
IMAGES_DIR = "product_images"
NUM_PRODUCTS = 50

# Headers to mimic a real browser
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.5',
    'Accept-Encoding': 'gzip, deflate',
    'Connection': 'keep-alive',
    'Upgrade-Insecure-Requests': '1',
}

def download_image(image_url, product_id):
    """Download product image and return local path."""
    try:
        os.makedirs(IMAGES_DIR, exist_ok=True)
        
        # Clean product ID for filename
        safe_id = re.sub(r'[^\w\-_]', '_', product_id)
        file_extension = '.jpg'
        
        # Try to get extension from URL
        parsed = urlparse(image_url)
        if parsed.path.endswith(('.jpg', '.jpeg', '.png', '.webp')):
            file_extension = os.path.splitext(parsed.path)[1]
        
        filename = f"{safe_id}{file_extension}"
        filepath = os.path.join(IMAGES_DIR, filename)
        
        # Download image
        img_response = requests.get(image_url, headers=HEADERS, timeout=10)
        if img_response.status_code == 200:
            with open(filepath, 'wb') as f:
                f.write(img_response.content)
            return f"/{IMAGES_DIR}/{filename}"
        
        return image_url  # Return original URL if download fails
    except Exception as e:
        print(f"  Warning: Could not download image for {product_id}: {e}")
        return image_url

def extract_price(price_text):
    """Extract price in cents from price text."""
    if not price_text:
        return None
    
    # Remove currency symbols and extract numbers
    price_match = re.search(r'[\d,]+\.?\d*', price_text.replace(',', ''))
    if price_match:
        price_str = price_match.group(0).replace(',', '')
        try:
            price_float = float(price_str)
            return int(price_float * 100)  # Convert to cents
        except ValueError:
            return None
    return None

def extract_rating(rating_text):
    """Extract rating from text."""
    if not rating_text:
        return None
    
    rating_match = re.search(r'(\d+\.?\d*)', rating_text)
    if rating_match:
        try:
            return float(rating_match.group(1))
        except ValueError:
            return None
    return None

def extract_review_count(review_text):
    """Extract review count from text."""
    if not review_text:
        return None
    
    # Look for patterns like "1,234" or "1.2K" or "1.2M"
    review_match = re.search(r'([\d,]+)', review_text.replace(',', ''))
    if review_match:
        try:
            count_str = review_match.group(1).replace(',', '')
            # Handle K and M suffixes
            if 'k' in review_text.lower():
                return int(float(count_str) * 1000)
            elif 'm' in review_text.lower():
                return int(float(count_str) * 1000000)
            return int(count_str)
        except ValueError:
            return None
    return None

def scrape_product_details(product_url, session):
    """Scrape detailed product information from product page."""
    try:
        time.sleep(1)  # Be respectful with delays
        response = session.get(product_url, headers=HEADERS, timeout=10)
        if response.status_code != 200:
            return None
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        details = {}
        
        # Extract ASIN from URL
        asin_match = re.search(r'/dp/([A-Z0-9]{10})', product_url)
        if asin_match:
            details['asin'] = asin_match.group(1)
        
        # Extract brand
        brand_elem = soup.find('a', {'id': 'brand'})
        if not brand_elem:
            brand_elem = soup.find('span', {'class': 'a-size-base'})
        if brand_elem:
            details['brand'] = brand_elem.get_text(strip=True)
        
        # Extract description/key features
        features = []
        feature_list = soup.find('div', {'id': 'feature-bullets'})
        if feature_list:
            for li in feature_list.find_all('li', {'class': 'a-spacing-mini'}):
                text = li.get_text(strip=True)
                if text and not text.startswith('Make sure'):
                    features.append(text)
        details['features'] = features[:5]  # Limit to 5 features
        
        return details
    except Exception as e:
        print(f"  Warning: Could not scrape details for {product_url}: {e}")
        return None

def scrape_amazon_bestsellers():
    """Main scraping function."""
    print(f"Starting to scrape {NUM_PRODUCTS} products from Amazon...")
    print(f"URL: {AMAZON_URL}\n")
    
    session = requests.Session()
    products = []
    
    try:
        # Fetch the bestsellers page
        print("Fetching bestsellers page...")
        response = session.get(AMAZON_URL, headers=HEADERS, timeout=15)
        
        if response.status_code != 200:
            print(f"Error: Received status code {response.status_code}")
            print("Note: Amazon may be blocking the request. Try:")
            print("1. Using a VPN")
            print("2. Running the script from a different network")
            print("3. Using Selenium with a real browser (see alternative script)")
            return []
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Find all product items
        # Amazon uses different structures, try multiple selectors
        product_items = soup.find_all('div', {'id': re.compile(r'^zg-item-')})
        
        if not product_items:
            # Try alternative selector
            product_items = soup.find_all('li', {'class': 'zg-item-immersion'})
        
        if not product_items:
            # Try another alternative
            product_items = soup.find_all('div', {'class': re.compile(r'.*zg-item.*')})
        
        print(f"Found {len(product_items)} product items on page")
        
        if not product_items:
            print("\nCould not find products. The page structure may have changed.")
            print("Saving HTML for debugging...")
            with open('debug_page.html', 'w', encoding='utf-8') as f:
                f.write(soup.prettify())
            print("Saved to debug_page.html")
            return []
        
        # Scrape each product
        for idx, item in enumerate(product_items[:NUM_PRODUCTS], 1):
            try:
                print(f"\n[{idx}/{NUM_PRODUCTS}] Scraping product...")
                
                product = {}
                
                # Extract product URL
                link_elem = item.find('a', {'class': re.compile(r'.*a-link-normal.*')})
                if not link_elem:
                    link_elem = item.find('a', href=re.compile(r'/dp/'))
                
                if link_elem and link_elem.get('href'):
                    product_url = link_elem['href']
                    if not product_url.startswith('http'):
                        product_url = urljoin('https://www.amazon.com', product_url)
                    product['productUrl'] = product_url
                    
                    # Extract ASIN from URL
                    asin_match = re.search(r'/dp/([A-Z0-9]{10})', product_url)
                    if asin_match:
                        asin = asin_match.group(1)
                        product['id'] = f'amazon:{asin}'
                        product['retailerProductId'] = asin
                    else:
                        product['id'] = f'amazon:unknown_{idx}'
                        product['retailerProductId'] = f'unknown_{idx}'
                else:
                    print(f"  Skipping: No product URL found")
                    continue
                
                # Extract title
                title_elem = item.find('span', {'class': re.compile(r'.*a-size-medium.*')})
                if not title_elem:
                    title_elem = item.find('div', {'class': re.compile(r'.*p13n-sc-truncate.*')})
                if not title_elem:
                    title_elem = item.find('a', {'class': re.compile(r'.*a-link-normal.*')})
                
                if title_elem:
                    product['title'] = title_elem.get_text(strip=True)
                else:
                    print(f"  Warning: No title found, using placeholder")
                    product['title'] = f"Product {idx}"
                
                # Extract image URL
                img_elem = item.find('img', {'class': re.compile(r'.*a-dynamic-image.*')})
                if not img_elem:
                    img_elem = item.find('img')
                
                if img_elem:
                    img_url = img_elem.get('src') or img_elem.get('data-src')
                    if img_url:
                        # Use high-res image if available
                        img_url = img_url.replace('._AC_UL160_', '._AC_UL900_SR900,600_.')
                        product['imageUrl'] = img_url
                    else:
                        product['imageUrl'] = ''
                else:
                    product['imageUrl'] = ''
                
                # Extract price
                price_elem = item.find('span', {'class': re.compile(r'.*p13n-sc-price.*')})
                if not price_elem:
                    price_elem = item.find('span', {'class': re.compile(r'.*a-price.*')})
                
                if price_elem:
                    price_text = price_elem.get_text(strip=True)
                    price_cents = extract_price(price_text)
                    if price_cents:
                        product['price'] = {
                            'amountCents': price_cents,
                            'currency': 'USD'
                        }
                    else:
                        product['price'] = {
                            'amountCents': 0,
                            'currency': 'USD'
                        }
                else:
                    product['price'] = {
                        'amountCents': 0,
                        'currency': 'USD'
                    }
                
                # Extract rating
                rating_elem = item.find('span', {'class': re.compile(r'.*a-icon-alt.*')})
                if rating_elem:
                    rating_text = rating_elem.get_text(strip=True)
                    rating = extract_rating(rating_text)
                    product['rating'] = rating
                else:
                    product['rating'] = None
                
                # Extract review count
                review_elem = item.find('a', {'class': re.compile(r'.*a-size-small.*')})
                if review_elem:
                    review_text = review_elem.get_text(strip=True)
                    review_count = extract_review_count(review_text)
                    product['reviewCount'] = review_count
                else:
                    product['reviewCount'] = None
                
                # Set defaults
                product['retailer'] = 'amazon'
                product['brand'] = None
                product['availability'] = 'in_stock'
                product['tags'] = []
                
                # Try to get more details from product page (optional, slower)
                # Uncomment if you want more detailed info
                # details = scrape_product_details(product_url, session)
                # if details:
                #     if 'brand' in details:
                #         product['brand'] = details['brand']
                #     if 'features' in details:
                #         product['tags'] = details['features']
                
                products.append(product)
                print(f"  ✓ {product['title'][:50]}...")
                print(f"    Price: ${product['price']['amountCents']/100:.2f}")
                if product.get('rating'):
                    print(f"    Rating: {product['rating']} ({product.get('reviewCount', 0)} reviews)")
                
                # Be respectful - add delay between requests
                time.sleep(0.5)
                
            except Exception as e:
                print(f"  Error scraping product {idx}: {e}")
                continue
        
        print(f"\n\nSuccessfully scraped {len(products)} products!")
        
        # Save to JSON file
        output_path = Path(OUTPUT_FILE)
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(products, f, indent=2, ensure_ascii=False)
        
        print(f"Saved products to {OUTPUT_FILE}")
        print(f"\nNext steps:")
        print(f"1. Review the data in {OUTPUT_FILE}")
        print(f"2. Manually add categories, interests, vibes, and occasions")
        print(f"3. Import into your giftDatabase.ts file")
        
        return products
        
    except requests.exceptions.RequestException as e:
        print(f"Network error: {e}")
        print("\nTroubleshooting:")
        print("- Check your internet connection")
        print("- Amazon may be blocking requests")
        print("- Try using a VPN or different network")
        return []
    except Exception as e:
        print(f"Unexpected error: {e}")
        import traceback
        traceback.print_exc()
        return []

if __name__ == "__main__":
    # Check if required packages are installed
    try:
        import requests
        from bs4 import BeautifulSoup
    except ImportError:
        print("Error: Missing required packages.")
        print("Install them with: pip install requests beautifulsoup4")
        exit(1)
    
    products = scrape_amazon_bestsellers()
    
    if products:
        print(f"\n✓ Scraping complete! Found {len(products)} products.")
    else:
        print("\n✗ Scraping failed. See errors above.")
