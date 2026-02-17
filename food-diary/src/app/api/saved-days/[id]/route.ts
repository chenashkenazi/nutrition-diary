import { NextResponse } from 'next/server';
import { db } from '@/db';
import { savedDays } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // savedDayEntries will be cascade-deleted
  await db.delete(savedDays).where(eq(savedDays.id, id));
  return NextResponse.json({ success: true });
}
