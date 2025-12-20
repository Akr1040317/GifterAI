#!/usr/bin/env python3
"""
Amazon Bestsellers Scraper using Selenium
More reliable but requires ChromeDriver
"""

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
from selenium.common.exceptions import TimeoutException, NoSuchElementException
import json
import time
import re
from pathlib import Path

# Configuration
AMAZON_URL = "https://www.amazon.com/gp/bestsellers/toys-and-games/ref=zg_bs_toys-and-games_sm"
OUTPUT_FILE = "scraped_products_selenium.json"
NUM_PRODUCTS = 50

def extract_price(price_text):
    """Extract price in cents from price text."""
    if not price_text:
        return None
    
    price_match = re.search(r'[\d,]+\.?\d*', price_text.replace(',', ''))
    if price_match:
        price_str = price_match.group(0).replace(',', '')
        try:
            price_float = float(price_str)
            return int(price_float * 100)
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
    
    review_match = re.search(r'([\d,]+)', review_text.replace(',', ''))
    if review_match:
        try:
            count_str = review_match.group(1).replace(',', '')
            if 'k' in review_text.lower():
                return int(float(count_str) * 1000)
            elif 'm' in review_text.lower():
                return int(float(count_str) * 1000000)
            return int(count_str)
        except ValueError:
            return None
    return None

def scrape_with_selenium():
    """Scrape using Selenium WebDriver."""
    print(f"Starting Selenium scraper for {NUM_PRODUCTS} products...")
    print(f"URL: {AMAZON_URL}\n")
    
    # Setup Chrome options
    chrome_options = Options()
    chrome_options.add_argument('--headless')  # Run in background
    chrome_options.add_argument('--no-sandbox')
    chrome_options.add_argument('--disable-dev-shm-usage')
    chrome_options.add_argument('--disable-blink-features=AutomationControlled')
    chrome_options.add_experimental_option("excludeSwitches", ["enable-automation"])
    chrome_options.add_experimental_option('useAutomationExtension', False)
    chrome_options.add_argument('user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
    
    products = []
    
    try:
        # Initialize driver
        print("Initializing Chrome driver...")
        driver = webdriver.Chrome(options=chrome_options)
        driver.execute_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})")
        
        print("Loading Amazon page...")
        driver.get(AMAZON_URL)
        
        # Wait for page to load
        time.sleep(3)
        
        # Scroll to load more products
        print("Scrolling to load products...")
        for i in range(3):
            driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
            time.sleep(1)
        
        # Find product items
        print("Finding products...")
        wait = WebDriverWait(driver, 10)
        
        # Try multiple selectors
        product_selectors = [
            "div[id^='zg-item-']",
            "li.zg-item-immersion",
            "div[class*='zg-item']"
        ]
        
        product_elements = []
        for selector in product_selectors:
            try:
                elements = driver.find_elements(By.CSS_SELECTOR, selector)
                if elements:
                    product_elements = elements
                    print(f"Found {len(elements)} products using selector: {selector}")
                    break
            except:
                continue
        
        if not product_elements:
            print("Could not find products. Saving page source for debugging...")
            with open('debug_page_selenium.html', 'w', encoding='utf-8') as f:
                f.write(driver.page_source)
            driver.quit()
            return []
        
        # Scrape each product
        for idx, element in enumerate(product_elements[:NUM_PRODUCTS], 1):
            try:
                print(f"\n[{idx}/{NUM_PRODUCTS}] Scraping product...")
                
                product = {}
                
                # Scroll element into view
                driver.execute_script("arguments[0].scrollIntoView(true);", element)
                time.sleep(0.3)
                
                # Extract product URL
                try:
                    link = element.find_element(By.CSS_SELECTOR, "a[href*='/dp/']")
                    product_url = link.get_attribute('href')
                    product['productUrl'] = product_url
                    
                    # Extract ASIN
                    asin_match = re.search(r'/dp/([A-Z0-9]{10})', product_url)
                    if asin_match:
                        asin = asin_match.group(1)
                        product['id'] = f'amazon:{asin}'
                        product['retailerProductId'] = asin
                    else:
                        product['id'] = f'amazon:unknown_{idx}'
                        product['retailerProductId'] = f'unknown_{idx}'
                except NoSuchElementException:
                    print(f"  Skipping: No product URL found")
                    continue
                
                # Extract title
                try:
                    title = element.find_element(By.CSS_SELECTOR, "span.a-size-medium, div.p13n-sc-truncate, a.a-link-normal")
                    product['title'] = title.text.strip()
                except NoSuchElementException:
                    product['title'] = f"Product {idx}"
                
                # Extract image
                try:
                    img = element.find_element(By.CSS_SELECTOR, "img")
                    img_url = img.get_attribute('src') or img.get_attribute('data-src')
                    if img_url:
                        img_url = img_url.replace('._AC_UL160_', '._AC_UL900_SR900,600_.')
                    product['imageUrl'] = img_url or ''
                except NoSuchElementException:
                    product['imageUrl'] = ''
                
                # Extract price
                try:
                    price_elem = element.find_element(By.CSS_SELECTOR, "span.p13n-sc-price, span.a-price")
                    price_text = price_elem.text
                    price_cents = extract_price(price_text)
                    product['price'] = {
                        'amountCents': price_cents or 0,
                        'currency': 'USD'
                    }
                except NoSuchElementException:
                    product['price'] = {'amountCents': 0, 'currency': 'USD'}
                
                # Extract rating
                try:
                    rating_elem = element.find_element(By.CSS_SELECTOR, "span.a-icon-alt")
                    rating_text = rating_elem.get_attribute('textContent') or rating_elem.text
                    product['rating'] = extract_rating(rating_text)
                except NoSuchElementException:
                    product['rating'] = None
                
                # Extract review count
                try:
                    review_elem = element.find_element(By.CSS_SELECTOR, "a.a-size-small")
                    review_text = review_elem.text
                    product['reviewCount'] = extract_review_count(review_text)
                except NoSuchElementException:
                    product['reviewCount'] = None
                
                # Set defaults
                product['retailer'] = 'amazon'
                product['brand'] = None
                product['availability'] = 'in_stock'
                product['tags'] = []
                
                products.append(product)
                print(f"  ✓ {product['title'][:50]}...")
                print(f"    Price: ${product['price']['amountCents']/100:.2f}")
                if product.get('rating'):
                    print(f"    Rating: {product['rating']} ({product.get('reviewCount', 0)} reviews)")
                
            except Exception as e:
                print(f"  Error scraping product {idx}: {e}")
                continue
        
        driver.quit()
        
        print(f"\n\nSuccessfully scraped {len(products)} products!")
        
        # Save to JSON
        output_path = Path(OUTPUT_FILE)
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(products, f, indent=2, ensure_ascii=False)
        
        print(f"Saved products to {OUTPUT_FILE}")
        
        return products
        
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        try:
            driver.quit()
        except:
            pass
        return []

if __name__ == "__main__":
    try:
        from selenium import webdriver
    except ImportError:
        print("Error: Selenium not installed.")
        print("Install with: pip install selenium")
        print("Also download ChromeDriver from: https://chromedriver.chromium.org/")
        exit(1)
    
    products = scrape_with_selenium()
    
    if products:
        print(f"\n✓ Scraping complete! Found {len(products)} products.")
    else:
        print("\n✗ Scraping failed. See errors above.")
