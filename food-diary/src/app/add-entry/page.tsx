import { getAllFoods } from '@/lib/data';
import AddEntryClient from './AddEntryClient';

export const dynamic = 'force-dynamic';

export default async function AddEntryPage() {
  const foods = await getAllFoods();
  return <AddEntryClient initialFoods={foods} />;
}
