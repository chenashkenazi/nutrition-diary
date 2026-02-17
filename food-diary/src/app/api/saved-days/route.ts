import { NextResponse } from 'next/server';
import { db } from '@/db';
import { savedDays, savedDayEntries } from '@/db/schema';

export async function GET() {
  const days = await db.select().from(savedDays);
  const entries = await db.select().from(savedDayEntries);

  // Reconstruct the nested structure the frontend expects
  const result = days.map(day => ({
    ...day,
    entries: entries
      .filter(e => e.savedDayId === day.id)
      .map(({ savedDayId, ...rest }) => rest),
  }));

  // Sort newest first
  result.sort((a, b) => b.date.localeCompare(a.date));

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const body = await request.json();

  // Insert the saved day
  const [day] = await db.insert(savedDays).values({
    id: body.id,
    date: body.date,
    label: body.label ?? null,
    totalCalories: body.totalCalories,
    totalProtein: body.totalProtein,
    totalFat: body.totalFat,
    totalCarbs: body.totalCarbs,
  }).returning();

  // Insert entries for this day
  if (body.entries && body.entries.length > 0) {
    await db.insert(savedDayEntries).values(
      body.entries.map((entry: { id: string; foodId: string; amountType: string; amount: number; timestamp: number }) => ({
        id: entry.id,
        savedDayId: day.id,
        foodId: entry.foodId,
        amountType: entry.amountType,
        amount: entry.amount,
        timestamp: entry.timestamp,
      }))
    );
  }

  return NextResponse.json({ ...day, entries: body.entries });
}
