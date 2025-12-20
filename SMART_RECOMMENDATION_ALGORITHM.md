# Smart Recommendation Algorithm

## Problem Solved

Previous recommendations were too keyword-focused, leading to:
- Irrelevant products (e.g., PopSockets for woodworking interest)
- Age-inappropriate items (kids toys for bosses)
- Relationship-inappropriate gifts (toys for coworkers)
- Too narrow results (only Christmas backdrops for photography interest)

## New Algorithm Flow

```
1. ChatGPT Query Generation
   ↓
2. Smart Search (Multiple Queries)
   ↓
3. Relevance Pre-Filtering
   ↓
4. Bestseller Fetching (Filtered)
   ↓
5. Combine & Deduplicate
   ↓
6. ChatGPT Scoring (Strict Filtering)
   ↓
7. Hybrid Scoring
   ↓
8. Lane Assignment
```

## Key Improvements

### 1. ChatGPT-Powered Query Generation

**Location**: `src/lib/api/recommendations/queryGenerator.ts`

**What it does**:
- Analyzes full recipient profile (interests, relationship, age, occasion, preferences)
- Generates 3-5 intelligent search queries
- Combines interests intelligently (e.g., "professional camera accessories" not just "photography")

**Example**:
- Input: Boss, Coding/Golf/Woodworking interests
- Output: 
  - "golf accessories premium"
  - "woodworking tools professional"
  - "tech gadgets office"

### 2. Relevance Pre-Filtering

**Function**: `isProductRelevant()`

**Filters out**:
- Products that don't match any interests
- Age-inappropriate items (kids toys for adults)
- Relationship-inappropriate items (toys for bosses/coworkers)

**Before combining products**, we filter to ensure only relevant items are considered.

### 3. Smart Category Selection

**Improvement**: Categories based on **interests first**, relationship second

**Before**: Boss → Electronics (too generic)
**After**: Boss + Golf interest → Sporting Goods

**Categories mapped from interests**:
- Coding/Gadgets → Electronics
- Golf/Sports → Sporting Goods
- Woodworking → Tools
- Cooking → Kitchen
- Photography → Electronics
- etc.

### 4. Enhanced ChatGPT Filtering

**Stricter Prompts**:
- Rejects products with score < 40 (irrelevant)
- Must explain WHY product fits
- Considers relationship context
- Filters out obviously wrong products

**Scoring**:
- Relevance: 50% (most important)
- Popularity: 25%
- Quality: 20%
- Price Fit: 10%

### 5. Bestseller Filtering

**Before**: Included all bestsellers from category
**After**: 
- Only includes bestsellers that match recipient interests
- Filters for age/relationship appropriateness
- Categories selected based on interests, not just relationship

### 6. Prioritization

**Search Results > Bestsellers**:
- Personalized search results added first
- Bestsellers fill gaps only if relevant
- Ensures recommendations are tailored, not generic

## Example: How It Works

### Input
- Recipient: Boss
- Interests: Coding, Golf, Woodworking
- Budget: $60
- Occasion: Just Because

### Step 1: Query Generation
ChatGPT generates:
1. "golf accessories premium"
2. "woodworking tools professional"  
3. "tech gadgets office"

### Step 2: Search
- Searches with each query
- Gets products matching interests

### Step 3: Pre-Filter
- Removes kids toys
- Removes irrelevant items
- Keeps only golf/woodworking/tech products

### Step 4: Bestsellers
- Fetches from Sporting Goods (golf)
- Fetches from Tools (woodworking)
- Filters for relevance

### Step 5: Combine
- Search results prioritized
- Relevant bestsellers fill gaps

### Step 6: ChatGPT Scoring
- Scores each product 0-100
- Rejects products < 40 score
- Assigns to lanes

### Step 7: Final Output
- Top 18 relevant products
- Balanced across safe/personalized/unique lanes
- All match recipient profile

## Benefits

1. **More Relevant**: Products actually match interests
2. **Age Appropriate**: Filters out kids toys for adults
3. **Relationship Appropriate**: Professional gifts for bosses
4. **Diverse**: Multiple queries ensure variety
5. **Quality**: Still prioritizes high-review products
6. **Balanced**: Combines personalization + popularity

## Configuration

### ChatGPT Query Generation
- Model: `gpt-4o-mini`
- Temperature: 0.7
- Max tokens: 500
- Generates 3-5 queries per recipient

### Relevance Thresholds
- Minimum ChatGPT score: 40 (rejects below)
- Interest match required: At least one interest keyword
- Age check: Filters based on age range
- Relationship check: Filters inappropriate items

## Testing

To verify the algorithm is working:

1. Check console logs for:
   - `[QueryGenerator] Generated queries:`
   - `[API] Step 2 Complete: Got X products, Y relevant`
   - `[API] Step 3 Complete: Combined to Z unique products`

2. Verify products:
   - Match recipient interests
   - Appropriate for age/relationship
   - Within budget range
   - Have good ratings/reviews

3. Check ChatGPT scores:
   - All products should have score >= 40
   - Explanations should mention specific interests

## Future Improvements

1. **Query Expansion**: Use multiple queries per interest
2. **Category Refinement**: More specific categories
3. **Feedback Loop**: Learn from user selections
4. **A/B Testing**: Compare query strategies
5. **Cache Queries**: Cache generated queries for similar profiles
