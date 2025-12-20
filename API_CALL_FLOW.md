# API Call Flow & Console Logging Guide

## Overview
This document explains when and how ChatGPT and RapidAPI calls are made, plus how to use console logging for debugging.

---

## 🔄 API Call Flow

### 1. **RapidAPI Calls** (Amazon Product Data)

#### When RapidAPI is Called:
- **Primary Call**: When user clicks "Get Recommendations" after completing onboarding
- **Verification Call**: When user clicks "Add to Cart" on any Amazon product

#### What RapidAPI Does:
1. **Search Products** (`searchProducts`)
   - Searches Amazon for products matching recipient preferences
   - Filters by budget, category, interests, occasion
   - Returns up to 50 products
   - **Location**: `src/lib/api/rapidapi.ts`

2. **Get Product Details** (`getProductDetails`)
   - Verifies current price, availability, and delivery info
   - Called before adding to cart to ensure accuracy
   - **Location**: `src/lib/api/rapidapi.ts`

#### Console Logs:
All RapidAPI calls are prefixed with `[RapidAPI]`:
```
[RapidAPI] ========================================
[RapidAPI] searchProducts: STARTING
[RapidAPI] Recipient: John
[RapidAPI] Budget: $50.00
[RapidAPI] User is Prime: true
[RapidAPI] ========================================
```

---

### 2. **ChatGPT Calls** (AI Filtering & Scoring)

#### When ChatGPT is Called:
- **After RapidAPI Search**: Once we have 50 products from Amazon
- **Purpose**: Intelligently score, filter, and organize products

#### What ChatGPT Does:
1. **Filter & Score Products** (`filterAndScoreProducts`)
   - Analyzes each product against recipient profile
   - Assigns scores (0-100) based on fit
   - Organizes into lanes: safe, personalized, unique
   - Generates personalized "whyThisFits" explanations
   - **Location**: `src/lib/api/chatgpt.ts`

#### Console Logs:
All ChatGPT calls are prefixed with `[ChatGPT]`:
```
[ChatGPT] ========================================
[ChatGPT] filterAndScoreProducts: STARTING
[ChatGPT] Products to filter: 50
[ChatGPT] Recipient: John
[ChatGPT] ========================================
```

---

## 📊 Complete Flow Diagram

```
User Completes Onboarding
         ↓
User Clicks "Get Recommendations"
         ↓
┌─────────────────────────────────────┐
│  API Route: /api/recommendations/   │
│  generate                           │
│  [API] logs start                   │
└─────────────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│  Step 1: RapidAPI Search            │
│  - searchProducts()                 │
│  - Gets 50 products from Amazon     │
│  [RapidAPI] logs all details       │
└─────────────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│  Step 2: ChatGPT Filtering         │
│  - filterAndScoreProducts()        │
│  - Scores & filters to top 18      │
│  - Assigns to lanes                │
│  [ChatGPT] logs scoring details    │
└─────────────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│  Step 3: Organize into Lanes       │
│  - safe, personalized, unique      │
│  [API] logs lane distribution      │
└─────────────────────────────────────┘
         ↓
Return Recommendations to Frontend
```

---

## 🛒 Product Verification Flow

```
User Clicks "Add to Cart"
         ↓
┌─────────────────────────────────────┐
│  API Route: /api/products/verify   │
│  [API] logs verification start     │
└─────────────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│  RapidAPI: getProductDetails()     │
│  - Gets latest price                │
│  - Gets latest availability         │
│  - Gets delivery estimate           │
│  [RapidAPI] logs verification      │
└─────────────────────────────────────┘
         ↓
Check for Price Changes (>10%)
         ↓
Add to Cart or Show Warning
```

---

## 🔍 Console Logging Guide

### Log Prefixes:
- `[API]` - Main API route handlers
- `[RapidAPI]` - Amazon product data calls
- `[ChatGPT]` - AI filtering and scoring

### How to View Logs:

#### In Development:
1. Open browser DevTools (F12)
2. Go to Console tab
3. Filter by prefix: `[RapidAPI]` or `[ChatGPT]`

#### In Production (Vercel):
1. Go to Vercel Dashboard
2. Select your project
3. Click "Functions" tab
4. View function logs

### Example Log Output:

```javascript
[API] ========================================
[API] /api/recommendations/generate: REQUEST RECEIVED
[API] ========================================
[API] Request body: {
  recipientCount: 1,
  occasion: 'birthday',
  isPrimeMember: true
}

[RapidAPI] ========================================
[RapidAPI] searchProducts: STARTING
[RapidAPI] Recipient: John
[RapidAPI] Occasion: birthday
[RapidAPI] Budget: $50.00
[RapidAPI] User is Prime: true
[RapidAPI] ========================================
[RapidAPI] buildSearchParams: Final params: {
  country: 'US',
  min_price: 30,
  max_price: 60,
  is_prime: true,
  ...
}
[RapidAPI] Page 1: Found 50 products
[RapidAPI] parsePriceToCents: "$39.88" -> $39.88 (3988 cents)
[RapidAPI] parseDelivery: Estimated Prime delivery: 2024-01-15T...
[RapidAPI] ========================================
[RapidAPI] searchProducts: COMPLETE - Returning 50 products

[ChatGPT] ========================================
[ChatGPT] filterAndScoreProducts: STARTING
[ChatGPT] Products to filter: 50
[ChatGPT] Recipient: John
[ChatGPT] ========================================
[ChatGPT] Response received: {
  model: 'gpt-4o-mini',
  tokens: 15234,
  productsReturned: 18
}
[ChatGPT] filterAndScoreProducts: COMPLETE
[ChatGPT] ========================================

[API] Step 3 Complete: Lane distribution: {
  safe: 6,
  personalized: 6,
  unique: 6,
  total: 18
}
[API] ========================================
[API] Recommendations generated successfully
[API] ========================================
```

---

## 💰 Pricing Accuracy

### How Pricing is Parsed:
1. **Input**: Price string from RapidAPI (e.g., "$39.88", "$1,299.99")
2. **Process**: 
   - Removes currency symbols and commas
   - Parses decimal number
   - Converts to cents (multiply by 100)
3. **Logging**: Every price parse is logged with before/after values

### Example:
```javascript
[RapidAPI] parsePriceToCents: "$39.88" -> $39.88 (3988 cents)
[RapidAPI] parsePriceToCents: "$1,299.99" -> $1299.99 (129999 cents)
```

---

## 📅 Delivery Date Estimation

### How Delivery Dates Work:

1. **If RapidAPI provides delivery string**:
   - Parses date from string (e.g., "Mon, Jun 9")
   - Extracts shipping method (Prime, 2-day, standard)
   - High confidence

2. **If no delivery string but product is Prime**:
   - Estimates 2-day delivery
   - Medium confidence

3. **If no delivery string and not Prime**:
   - Estimates 6-day standard delivery
   - Low confidence

4. **User Prime Status**:
   - If user is Prime member, estimates faster delivery
   - Shown in onboarding Step 2

### Example Logs:
```javascript
[RapidAPI] parseDelivery: {
  deliveryStr: "Mon, Jun 9",
  isPrime: true,
  userIsPrime: true
}
[RapidAPI] parseDelivery: Parsed date: Mon, Jun 9 -> 2024-06-09T...
[RapidAPI] parseDelivery: Result: {
  estimatedDeliveryDate: "2024-06-09T...",
  shippingMethod: "2-day",
  confidence: "high"
}
```

---

## 🎯 Prime Membership Integration

### Where Prime Status is Used:

1. **Onboarding Step 2**: User selects Prime status
2. **RapidAPI Search**: Filters for Prime products if user is Prime
3. **Delivery Estimation**: Faster delivery estimates for Prime users
4. **Product Verification**: More accurate delivery dates

### Flow:
```
User selects "Yes, I'm Prime" in Step 2
         ↓
Stored in onboardingStore.isPrimeMember
         ↓
Passed to API: /api/recommendations/generate
         ↓
Used in RapidAPI search (filters Prime products)
         ↓
Used in delivery estimation (faster dates)
         ↓
Used in product verification (accurate dates)
```

---

## 🐛 Debugging Tips

### Common Issues:

1. **No products returned**:
   - Check `[RapidAPI]` logs for API errors
   - Verify RAPIDAPI_KEY is set
   - Check search parameters

2. **Pricing seems wrong**:
   - Check `[RapidAPI] parsePriceToCents` logs
   - Verify price string format from API
   - Check if price changed between search and verification

3. **Delivery dates missing**:
   - Check `[RapidAPI] parseDelivery` logs
   - Verify Prime status is being passed
   - Check if delivery string is in expected format

4. **ChatGPT not filtering**:
   - Check `[ChatGPT]` logs for errors
   - Verify OPENAI_API_KEY is set
   - Check if fallback scoring is being used

---

## 📝 Summary

- **RapidAPI**: Called for product search and verification
- **ChatGPT**: Called for intelligent filtering and scoring
- **Console Logs**: All API calls are logged with clear prefixes
- **Prime Status**: Collected in Step 2, used throughout flow
- **Pricing**: Parsed accurately with logging
- **Delivery**: Estimated based on Prime status and product data
