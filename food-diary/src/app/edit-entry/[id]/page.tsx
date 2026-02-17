import { getEntryById, getFoodById } from '@/lib/data';
import { redirect } from 'next/navigation';
import EditEntryClient from './EditEntryClient';

export const dynamic = 'force-dynamic';

export default async function EditEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const entry = await getEntryById(id);
  if (!entry) redirect('/');
  const food = await getFoodById(entry.foodId);
  if (!food) redirect('/');
  return <EditEntryClient entry={entry} food={food} />;
}
