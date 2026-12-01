import { NextRequest, NextResponse } from 'next/server';

/**
 * Legacy Stripe Webhook Endpoint for coins.
 * Primary production webhook is handled at: https://pay.zevapp.com/api/v1/webhook/stripe
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const sigHeader = req.headers.get('stripe-signature');

    if (!rawBody || rawBody.trim() === '') {
      return NextResponse.json({ received: true, note: 'Empty payload acknowledged' });
    }

    // Forward payload to pay.zevapp.com if needed
    try {
      await fetch('https://pay.zevapp.com/api/v1/webhook/stripe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(sigHeader ? { 'stripe-signature': sigHeader } : {}),
        },
        body: rawBody,
      });
    } catch (_) {}

    return NextResponse.json({ received: true, forwardedTo: 'pay.zevapp.com' });
  } catch (err: any) {
    console.warn('[Legacy Stripe Webhook Notice]', err?.message);
    return NextResponse.json({ received: true });
  }
}

export async function GET() {
  return NextResponse.json({ status: 'active', service: 'ZEV Pay Webhook (Legacy Relay)' });
}
