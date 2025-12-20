# Amazon Product Data Fetcher

## 🚀 RECOMMENDED: Using RapidAPI (Fastest & Most Reliable)

You've subscribed to RapidAPI for $25/month. Use this method for best results!

1. **Update your API key:**
   - Open `fetch_amazon_api.py`
   - Replace `RAPIDAPI_KEY` with your actual key from RapidAPI dashboard
   - Your key should look like: `b0b1d5c3ddmsh27658ba61b30c6ap1dbd0djsn53407b162b4c`

2. **Install dependencies:**
   ```bash
   pip install requests
   ```

3. **Run the API fetcher:**
   ```bash
   python fetch_amazon_api.py
   ```

4. **Convert to TypeScript:**
   ```bash
   python convert_to_typescript.py amazon_products.json
   ```

5. **Review and update:**
   - Open the generated `.ts` file
   - Fill in TODO items (category, interests, vibes, etc.)
   - Copy products into `giftDatabase.ts`

**What you get:**
- ✅ 50 products from Toys & Games bestsellers
- ✅ All product details (title, price, rating, reviews, images)
- ✅ Product images (URLs included)
- ✅ Ready-to-use JSON format

---

## Alternative: Web Scraping (Free but Less Reliable)

### Basic Scraper

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the scraper:**
   ```bash
   python scrape_amazon.py
   ```

3. **Review the output:**
   - Products will be saved to `scraped_products.json`
   - Images will be downloaded to `product_images/` directory

### Using Selenium (More Reliable)

If the basic scraper doesn't work (Amazon blocks it), use the Selenium version:

1. **Install Selenium:**
   ```bash
   pip install selenium
   ```

2. **Download ChromeDriver** from https://chromedriver.chromium.org/

3. **Run the Selenium scraper:**
   ```bash
   python scrape_amazon_selenium.py
   ```

## Other API Options

### 1. **RapidAPI - Real-Time Amazon Data API** ⭐ (You're using this!)
- URL: https://rapidapi.com/openwebninja/api/real-time-amazon-data
- Cost: $25/month (your current plan)
- Pros: Reliable, fast, no scraping needed, includes images
- Cons: Monthly cost
- **Script**: `fetch_amazon_api.py` (already configured!)

### 2. **ScraperAPI**
- URL: https://www.scraperapi.com/
- Cost: Free tier (1000 requests/month)
- Pros: Handles anti-bot measures
- Cons: Limited free tier

### 3. **Manual Data Entry**
- Use Amazon's "Share" feature to get product links
- Use browser extensions to extract product data
- Pros: Most reliable
- Cons: Time-consuming

### 4. **Amazon Associates API (Product Advertising API)**
- You mentioned this takes 7-10 days
- This is the official way but requires approval
- Worth applying anyway for future use

## Troubleshooting

### Amazon is blocking requests
- Use a VPN
- Use Selenium with real browser
- Add more delays between requests
- Rotate User-Agent strings

### Products not found
- Amazon's HTML structure changes frequently
- Check `debug_page.html` to see what the scraper sees
- Update selectors in the script

### Images not downloading
- Check internet connection
- Some images may be blocked
- Script will fall back to original URLs

## Output Format

The scraper outputs JSON in this format:
```json
{
  "id": "amazon:B0DMSVXBDV",
  "retailer": "amazon",
  "retailerProductId": "B0DMSVXBDV",
  "title": "Product Name",
  "brand": "Brand Name",
  "imageUrl": "https://...",
  "price": {
    "amountCents": 2276,
    "currency": "USD"
  },
  "rating": 4.4,
  "reviewCount": 3104,
  "availability": "in_stock",
  "productUrl": "https://www.amazon.com/dp/B0DMSVXBDV"
}
```

You'll need to manually add:
- `category`
- `priceRange`
- `recipientTypes`
- `occasions`
- `interests`
- `vibes`
- `whyThisFits`

## Legal Note

⚠️ **Important**: Web scraping may violate Amazon's Terms of Service. Use responsibly:
- Don't scrape too aggressively (respect rate limits)
- Consider using official APIs when possible
- This is for personal/educational use only
