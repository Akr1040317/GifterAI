import { NextRequest, NextResponse } from 'next/server';
import { trackEvent, type EventName } from '@/lib/firebase/firestore';

// Valid event names
const validEventNames: EventName[] = [
  'onboarding_step_viewed',
  'onboarding_step_completed',
  'results_viewed',
  'signup_prompt_shown',
  'signup_completed',
  'product_clicked',
  'cart_item_added',
];

interface TrackEventRequest {
  eventName: string;
  payload: Record<string, unknown>;
  userId?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: TrackEventRequest = await request.json();
    const { eventName, payload, userId } = body;

    if (!eventName) {
      return NextResponse.json(
        { error: 'eventName is required' },
        { status: 400 }
      );
    }

    // Validate event name
    if (!validEventNames.includes(eventName as EventName)) {
      return NextResponse.json(
        { error: 'Invalid eventName' },
        { status: 400 }
      );
    }

    await trackEvent(eventName as EventName, payload || {}, userId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error tracking event:', error);
    return NextResponse.json(
      { error: 'Failed to track event' },
      { status: 500 }
    );
  }
}

