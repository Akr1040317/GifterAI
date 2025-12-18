import { NextRequest, NextResponse } from 'next/server';
import { trackEvent } from '@/lib/firebase/firestore';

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

    await trackEvent(eventName, payload || {}, userId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error tracking event:', error);
    return NextResponse.json(
      { error: 'Failed to track event' },
      { status: 500 }
    );
  }
}

