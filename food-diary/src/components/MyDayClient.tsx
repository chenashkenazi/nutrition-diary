'use client';

import { useState } from 'react';
import { nanoid } from 'nanoid';
import { FoodItem, DailyEntry, SavedDay } from '@/types';
import {
  deleteTodayEntry,
  clearTodayEntries,
  addSavedDay,
} from '@/lib/storage';
import { calculateNutrition, calculateDailyTotals, calculateMacroPercentages } from '@/lib/calculations';
import Link from 'next/link';

interface MyDayClientProps {
  initialEntries: DailyEntry[];
  initialFoods: FoodItem[];
}

export default function MyDayClient({ initialEntries, initialFoods }: MyDayClientProps) {
  const [entries, setEntries] = useState<DailyEntry[]>(initialEntries);
  const foodDatabase = initialFoods;

  const totals = calculateDailyTotals(entries, foodDatabase);
  const macroPercentages = calculateMacroPercentages(totals.protein, totals.fat, totals.carbs);

  const handleDeleteEntry = async (entryId: string) => {
    await deleteTodayEntry(entryId);
    setEntries(prev => prev.filter(e => e.id !== entryId));
  };

  const handleSaveDay = async () => {
    if (entries.length === 0) {
      alert('אין מאכלים להוסיף');
      return;
    }

    const label = prompt('הוסף תווית ליום (אופציונלי):');
    const today = new Date().toISOString().split('T')[0];

    const savedDay: SavedDay = {
      id: nanoid(),
      date: today,
      label: label || undefined,
      entries: [...entries],
      totalCalories: totals.calories,
      totalProtein: totals.protein,
      totalFat: totals.fat,
      totalCarbs: totals.carbs,
    };

    await addSavedDay(savedDay);
    alert('היום נשמר בהצלחה!');
  };

  const handleNewDay = async () => {
    if (entries.length === 0) return;

    if (confirm('האם אתה בטוח שברצונך למחוק את כל המאכלים של היום?')) {
      await clearTodayEntries();
      setEntries([]);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-5">
      {/* Header */}
      <h1 className="text-l font-bold mb-3 text-gray-800">
        {new Date().toLocaleDateString('he-IL', { weekday: 'long' })} {new Date().getDate()}/{new Date().getMonth() + 1}
      </h1>

      {/* Daily Summary */}
      <div className="bg-white rounded-3xl shadow-sm shadow-black/5 p-6 mb-5">
        <div className="text-center mb-5">
          <div className="text-5xl font-bold text-gray-700">{Math.round(totals.calories)}</div>
          <div className="text-gray-400 text-sm mt-1">קלוריות</div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-blue-50 rounded-2xl p-3 text-center">
            <div className="text-xl font-bold text-blue-500">{Math.round(totals.protein)}</div>
            <div className="text-[11px] text-blue-400 mt-0.5">חלבון (גרם)</div>
          </div>
          <div className="bg-rose-50 rounded-2xl p-3 text-center">
            <div className="text-xl font-bold text-rose-400">{Math.round(totals.fat)}</div>
            <div className="text-[11px] text-rose-300 mt-0.5">שומן (גרם)</div>
          </div>
          <div className="bg-amber-50 rounded-2xl p-3 text-center">
            <div className="text-xl font-bold text-amber-500">{Math.round(totals.carbs)}</div>
            <div className="text-[11px] text-amber-400 mt-0.5">פחמימות (גרם)</div>
          </div>
        </div>

        {/* Macro percentage bar */}
        {totals.calories > 0 && (
          <div className="mt-4">
            <div className="flex h-3 rounded-full overflow-hidden bg-gray-100" dir="ltr">
              <div
                className="bg-amber-400"
                style={{ width: `${macroPercentages.carbs}%` }}
              ></div>
              <div
                className="bg-rose-400"
                style={{ width: `${macroPercentages.fat}%` }}
              ></div>
              <div
                className="bg-blue-400"
                style={{ width: `${macroPercentages.protein}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[11px] text-gray-400 mt-2">
              <span>חלבון {Math.round(macroPercentages.protein)}%</span>
              <span>שומן {Math.round(macroPercentages.fat)}%</span>
              <span>פחמימות {Math.round(macroPercentages.carbs)}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Add Food Button */}
      <Link
        href="/add-entry"
        className="w-full bg-primary-green hover:bg-dark-green text-white font-semibold py-4 rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-gray-400/20 mb-5"
      >
        <span className="text-lg">+</span>
        הוסף מאכל
      </Link>

      {/* Today's Food List */}
      <div className="bg-white rounded-3xl shadow-sm shadow-black/5 mb-5 overflow-hidden">
        <h2 className="text-base font-semibold px-5 pt-5 pb-3 text-gray-700">מה אכלתי היום</h2>
        {entries.length === 0 ? (
          <div className="px-5 pb-6 text-center text-gray-300">לא נוספו מאכלים עדיין</div>
        ) : (
          <div className="px-3 pb-3 space-y-1.5">
            {entries.map((entry) => {
              const food = foodDatabase.find((f) => f.id === entry.foodId);
              if (!food) return null;

              const nutrition = calculateNutrition(food, entry);

              return (
                <div key={entry.id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                  <div className="flex-1">
                    <div className="font-medium text-gray-700 text-sm">{food.name}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right ml-1">
                      <div className="font-semibold text-gray-700 text-sm">{Math.round(nutrition.calories)}</div>
                      <div className="text-[10px] text-gray-400">קלוריות</div>
                    </div>
                    <Link
                      href={`/edit-entry/${entry.id}`}
                      className="text-gray-300 hover:text-gray-300 w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
                        <path d="m15 5 4 4"/>
                      </svg>
                    </Link>
                    <button
                      onClick={() => handleDeleteEntry(entry.id)}
                      className="text-gray-300 hover:text-red-400 text-lg w-7 h-7 flex items-center justify-center rounded-full hover:bg-red-50 transition-colors"
                    >
                      ×
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleSaveDay}
            disabled={entries.length === 0}
            className="bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed text-gray-800 font-semibold py-3.5 rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-sm shadow-black/5 border border-gray-100"
          >
            שמור את היום
          </button>

          <button
            onClick={handleNewDay}
            disabled={entries.length === 0}
            className="bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed text-gray-500 font-semibold py-3.5 rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-sm shadow-black/5 border border-gray-100"
          >
            יום חדש
          </button>
        </div>
      </div>
    </div>
  );
}
