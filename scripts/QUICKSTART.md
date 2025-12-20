# Quick Start Guide - Fetching Amazon Products

## 🎯 You're using RapidAPI ($25/month plan)

### Step 1: Set Your API Key

Your API key is already in the script, but for security, you can also set it as an environment variable:

```bash
export RAPIDAPI_KEY="b0b1d5c3ddmsh27658ba61b30c6ap1dbd0djsn53407b162b4c"
```

Or just edit `fetch_amazon_api.py` and update the `RAPIDAPI_KEY` variable.

### Step 2: Install Dependencies

```bash
cd scripts
pip install requests
```

### Step 3: Fetch Products

```bash
python fetch_amazon_api.py
```

This will:
- Fetch 50 bestsellers from Toys & Games
- Save to `amazon_products.json`
- Show progress as it fetches

### Step 4: Convert to TypeScript

```bash
python convert_to_typescript.py amazon_products.json
```

This creates `amazon_products.ts` with products ready to add to your database.

### Step 5: Add to Your Database

1. Open `amazon_products.ts`
2. Review each product
3. Fill in the TODO items:
   - `category`: Set to appropriate category (toys, tech, etc.)
   - `priceRange`: Calculate from price (under25, 25-50, 50-100, etc.)
   - `recipientTypes`: Set who this is for (kids, teens, adults, etc.)
   - `occasions`: Set when it's appropriate (christmas, birthday, etc.)
   - `interests`: Add relevant interests (puzzles, stem, gaming, etc.)
   - `vibes`: Add personality tags (creative, tech_savvy, etc.)
   - `whyThisFits`: Write a personalized explanation

4. Copy products into `src/lib/data/giftDatabase.ts`

## Example Product Structure

```typescript
{
  id: 'amazon:B0DMSVXBDV',
  retailer: 'amazon',
  retailerProductId: 'B0DMSVXBDV',
  title: 'LEGO Star Wars Set',
  brand: 'LEGO',
  imageUrl: 'https://...',
  price: { amountCents: 3999, currency: 'USD' },
  rating: 4.5,
  reviewCount: 1234,
  availability: 'in_stock',
  productUrl: 'https://www.amazon.com/dp/B0DMSVXBDV',
  category: 'toys',
  priceRange: '25-50',
  recipientTypes: ['kids', 'teens'],
  occasions: ['christmas', 'birthday'],
  interests: ['star_wars', 'building'],
  vibes: ['creative', 'trendy'],
  whyThisFits: 'Perfect for Star Wars fans who love building and creative play.',
}
```

## Troubleshooting

### "Authentication failed" error
- Check your API key is correct
- Make sure your RapidAPI subscription is active
- Verify you're using the correct endpoint

### "Rate limit exceeded"
- The script includes delays to respect rate limits
- If you hit limits, wait a few minutes and try again
- Consider upgrading your plan if you need more requests

### Products missing fields
- Some products may not have all fields (brand, rating, etc.)
- The script handles missing data gracefully
- You can manually add missing information later

## Need Help?

- Check `README_SCRAPING.md` for more details
- Review the API docs: https://rapidapi.com/openwebninja/api/real-time-amazon-data
- The script includes error handling and progress indicators
