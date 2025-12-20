export type Occasion = 
  | 'christmas'
  | 'birthday'
  | 'anniversary'
  | 'wedding'
  | 'graduation'
  | 'baby_shower'
  | 'housewarming'
  | 'valentines'
  | 'mothers_day'
  | 'fathers_day'
  | 'thank_you'
  | 'just_because'
  | 'other';

export type AcquisitionSource =
  | 'google_search'
  | 'social_media'
  | 'friend_referral'
  | 'app_store'
  | 'advertisement'
  | 'blog_article'
  | 'other';

export type RecipientCount = '1' | '2-3' | '4-6' | '7+';

export type Relationship =
  | 'parent'
  | 'sibling'
  | 'spouse'
  | 'partner'
  | 'child'
  | 'grandparent'
  | 'friend'
  | 'coworker'
  | 'boss'
  | 'teacher'
  | 'neighbor'
  | 'in_law'
  | 'other';

export type AgeRange =
  | 'under_12'
  | '13_17'
  | '18_24'
  | '25_34'
  | '35_44'
  | '45_54'
  | '55_64'
  | '65_plus';

export type VibeTag =
  | 'minimalist'
  | 'maximalist'
  | 'outdoorsy'
  | 'homebody'
  | 'tech_savvy'
  | 'traditional'
  | 'trendy'
  | 'classic'
  | 'creative'
  | 'practical'
  | 'luxurious'
  | 'eco_conscious'
  | 'adventurous'
  | 'cozy'
  | 'sporty'
  | 'bookworm'
  | 'foodie'
  | 'gamer';

export type AvoidConstraint =
  | 'no_fragrance'
  | 'no_food'
  | 'no_alcohol'
  | 'no_clothing'
  | 'no_jewelry'
  | 'no_electronics'
  | 'no_experiences'
  | 'no_home_decor'
  | 'vegan'
  | 'gluten_free'
  | 'allergen_aware';

export interface PreferenceSliders {
  practicalSentimental: number; // 0 = practical, 100 = sentimental
  safeUnique: number; // 0 = safe, 100 = unique
  budgetPremium: number; // 0 = budget-friendly, 100 = premium feel
}

export interface Recipient {
  id: string;
  name: string;
  relationship: Relationship | '';
  ageRange?: AgeRange;
  vibeTags: VibeTag[];
  interests: string[]; // Free-form interests
  avoidConstraints: AvoidConstraint[];
  sliders: PreferenceSliders;
  budgetCents: number;
  needByDate: string; // ISO date string
}

export interface OnboardingState {
  // Step 2
  occasion: Occasion | '';
  acquisitionSource: AcquisitionSource | '';
  isPrimeMember: boolean | null; // null = not asked yet
  
  // Step 3
  recipientCount: RecipientCount | '';
  
  // Steps 4-7: Recipients with all their data
  recipients: Recipient[];
  currentRecipientIndex: number;
  
  // Progress tracking
  completedSteps: number[];
  currentStep: number;
  
  // Metadata
  startedAt: string | null;
  lastUpdatedAt: string | null;
}

// Helper for creating a new recipient
export function createRecipient(id: string): Recipient {
  return {
    id,
    name: '',
    relationship: '',
    ageRange: undefined,
    vibeTags: [],
    interests: [],
    avoidConstraints: [],
    sliders: {
      practicalSentimental: 50,
      safeUnique: 50,
      budgetPremium: 50,
    },
    budgetCents: 5000, // $50 default
    needByDate: '',
  };
}

// Helper to get recipient count as number
export function getRecipientCountNumber(count: RecipientCount): number {
  switch (count) {
    case '1': return 1;
    case '2-3': return 3;
    case '4-6': return 6;
    case '7+': return 7;
    default: return 1;
  }
}

// Display labels
export const OCCASION_LABELS: Record<Occasion, string> = {
  christmas: 'Christmas',
  birthday: 'Birthday',
  anniversary: 'Anniversary',
  wedding: 'Wedding',
  graduation: 'Graduation',
  baby_shower: 'Baby Shower',
  housewarming: 'Housewarming',
  valentines: "Valentine's Day",
  mothers_day: "Mother's Day",
  fathers_day: "Father's Day",
  thank_you: 'Thank You',
  just_because: 'Just Because',
  other: 'Other',
};

export const RELATIONSHIP_LABELS: Record<Relationship, string> = {
  parent: 'Parent',
  sibling: 'Sibling',
  spouse: 'Spouse',
  partner: 'Partner',
  child: 'Child',
  grandparent: 'Grandparent',
  friend: 'Friend',
  coworker: 'Coworker',
  boss: 'Boss',
  teacher: 'Teacher',
  neighbor: 'Neighbor',
  in_law: 'In-Law',
  other: 'Other',
};

export const AGE_RANGE_LABELS: Record<AgeRange, string> = {
  under_12: 'Under 12',
  '13_17': '13-17',
  '18_24': '18-24',
  '25_34': '25-34',
  '35_44': '35-44',
  '45_54': '45-54',
  '55_64': '55-64',
  '65_plus': '65+',
};

export const VIBE_TAG_LABELS: Record<VibeTag, string> = {
  minimalist: 'Minimalist',
  maximalist: 'Maximalist',
  outdoorsy: 'Outdoorsy',
  homebody: 'Homebody',
  tech_savvy: 'Tech Savvy',
  traditional: 'Traditional',
  trendy: 'Trendy',
  classic: 'Classic',
  creative: 'Creative',
  practical: 'Practical',
  luxurious: 'Luxurious',
  eco_conscious: 'Eco-Conscious',
  adventurous: 'Adventurous',
  cozy: 'Cozy',
  sporty: 'Sporty',
  bookworm: 'Bookworm',
  foodie: 'Foodie',
  gamer: 'Gamer',
};

export const AVOID_CONSTRAINT_LABELS: Record<AvoidConstraint, string> = {
  no_fragrance: 'No Fragrance',
  no_food: 'No Food',
  no_alcohol: 'No Alcohol',
  no_clothing: 'No Clothing',
  no_jewelry: 'No Jewelry',
  no_electronics: 'No Electronics',
  no_experiences: 'No Experiences',
  no_home_decor: 'No Home Decor',
  vegan: 'Vegan',
  gluten_free: 'Gluten-Free',
  allergen_aware: 'Allergen Aware',
};

// Common interests for suggestions
export const COMMON_INTERESTS = [
  'Cooking',
  'Reading',
  'Fitness',
  'Travel',
  'Photography',
  'Music',
  'Gaming',
  'Gardening',
  'Art',
  'Fashion',
  'Sports',
  'Technology',
  'Movies',
  'Yoga',
  'Coffee',
  'Wine',
  'Crafts',
  'Outdoors',
  'Pets',
  'Home Decor',
];




