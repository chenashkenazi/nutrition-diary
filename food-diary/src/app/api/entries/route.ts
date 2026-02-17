import { NextResponse } from 'next/server';
import { db } from '@/db';
import { dailyEntries } from '@/db/schema';

export async function GET() {
  const entries = await db.select().from(dailyEntries);
  return NextResponse.json(entries);
}

export async function POST(request: Request) {
  const body = await request.json();
  const [entry] = await db.insert(dailyEntries).values({
    foodId: body.foodId,
    amountType: body.amountType,
    amount: body.amount,
    timestamp: body.timestamp,
  }).returning();
  return NextResponse.json(entry);
}

export async function DELETE() {
  await db.delete(dailyEntries);
  return NextResponse.json({ success: true });
}
