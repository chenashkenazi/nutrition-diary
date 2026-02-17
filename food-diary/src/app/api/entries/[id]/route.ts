import { NextResponse } from 'next/server';
import { db } from '@/db';
import { dailyEntries } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const [entry] = await db.update(dailyEntries)
    .set({
      amountType: body.amountType,
      amount: body.amount,
    })
    .where(eq(dailyEntries.id, id))
    .returning();
  return NextResponse.json(entry);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.delete(dailyEntries).where(eq(dailyEntries.id, id));
  return NextResponse.json({ success: true });
}
