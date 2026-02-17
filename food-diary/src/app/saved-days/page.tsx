import { getAllSavedDays, getAllFoods } from '@/lib/data';
import SavedDaysClient from '@/components/SavedDaysClient';

export const dynamic = 'force-dynamic';

export default async function SavedDaysPage() {
  const [savedDays, foods] = await Promise.all([getAllSavedDays(), getAllFoods()]);
  return <SavedDaysClient initialSavedDays={savedDays} initialFoods={foods} />;
}
