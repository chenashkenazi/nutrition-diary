'use client';

import { useEffect, useState } from 'react';
import { nanoid } from 'nanoid';
import { FoodItem, DailyEntry, SavedDay } from '@/types';
import {
  getTodayEntries,
  saveTodayEntries,
  deleteTodayEntry,
  clearTodayEntries,
  getFoodDatabase,
  addSavedDay,
} from '@/lib/storage';
import { calculateNutrition, calculateDailyTotals, calculateMacroPercentages } from '@/lib/calculations';
import AddFoodModal from './AddFoodModal';

export default function MyDayClient() {
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [foodDatabase, setFoodDatabase] = useState<FoodItem[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setEntries(getTodayEntries());
    setFoodDatabase(getFoodDatabase());
  }, []);

  const totals = calculateDailyTotals(entries, foodDatabase);
  const macroPercentages = calculateMacroPercentages(totals.protein, totals.fat, totals.carbs);

  const handleDeleteEntry = (entryId: string) => {
    deleteTodayEntry(entryId);
    setEntries(getTodayEntries());
  };

  const handleSaveDay = () => {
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

    addSavedDay(savedDay);
    alert('היום נשמר בהצלחה!');
  };

  const handleNewDay = () => {
    if (entries.length === 0) return;

    if (confirm('האם אתה בטוח שברצונך למחוק את כל המאכלים של היום?')) {
      clearTodayEntries();
      setEntries([]);
    }
  };

  const handleAddFood = () => {
    setIsAddModalOpen(true);
  };

  const handleFoodAdded = () => {
    setEntries(getTodayEntries());
    setIsAddModalOpen(false);
  };

  if (!mounted) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-32 bg-gray-200 rounded mb-4"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-2xl mx-auto p-4 pb-4">
        {/* Header */}
        <h1 className="text-2xl font-bold mb-6 text-gray-800">היום שלי</h1>

        {/* Daily Summary */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="text-center mb-4">
            <div className="text-5xl font-bold text-green-600">{Math.round(totals.calories)}</div>
            <div className="text-gray-500 text-sm mt-1">קלוריות</div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-semibold text-blue-600">{Math.round(totals.protein)}</div>
              <div className="text-xs text-gray-500">חלבון (גרם)</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-semibold text-red-600">{Math.round(totals.fat)}</div>
              <div className="text-xs text-gray-500">שומן (גרם)</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-semibold text-yellow-600">{Math.round(totals.carbs)}</div>
              <div className="text-xs text-gray-500">פחמימות (גרם)</div>
            </div>
          </div>

          {/* Macro percentage bar */}
          {totals.calories > 0 && (
            <div className="mt-4">
              <div className="flex h-4 rounded-full overflow-hidden">
                <div
                  className="bg-blue-500"
                  style={{ width: `${macroPercentages.protein}%` }}
                  title={`חלבון ${Math.round(macroPercentages.protein)}%`}
                ></div>
                <div
                  className="bg-red-500"
                  style={{ width: `${macroPercentages.fat}%` }}
                  title={`שומן ${Math.round(macroPercentages.fat)}%`}
                ></div>
                <div
                  className="bg-yellow-500"
                  style={{ width: `${macroPercentages.carbs}%` }}
                  title={`פחמימות ${Math.round(macroPercentages.carbs)}%`}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>חלבון {Math.round(macroPercentages.protein)}%</span>
                <span>שומן {Math.round(macroPercentages.fat)}%</span>
                <span>פחמימות {Math.round(macroPercentages.carbs)}%</span>
              </div>
            </div>
          )}
        </div>

        {/* Today's Food List */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <h2 className="text-lg font-semibold p-4 border-b">מה אכלתי היום</h2>
          {entries.length === 0 ? (
            <div className="p-8 text-center text-gray-400">לא נוספו מאכלים עדיין</div>
          ) : (
            <div className="divide-y">
              {entries.map((entry) => {
                const food = foodDatabase.find((f) => f.id === entry.foodId);
                if (!food) return null;

                const nutrition = calculateNutrition(food, entry);
                const amountText =
                  entry.amountType === 'grams'
                    ? `${entry.amount} גרם`
                    : `${entry.amount} ${food.servingLabel || 'מנות'}`;

                return (
                  <div key={entry.id} className="flex items-center justify-between p-4 hover:bg-gray-50">
                    <div className="flex-1">
                      <div className="font-medium text-gray-800">{food.name}</div>
                      <div className="text-sm text-gray-500">{amountText}</div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-semibold text-green-600">{Math.round(nutrition.calories)}</div>
                        <div className="text-xs text-gray-500">קלוריות</div>
                      </div>
                      <button
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="text-red-500 hover:text-red-700 text-xl w-8 h-8 flex items-center justify-center"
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
          <button
            onClick={handleAddFood}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-4 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <span className="text-xl">➕</span>
            הוסף מאכל
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleSaveDay}
              disabled={entries.length === 0}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <span>💾</span>
              שמור את היום
            </button>

            <button
              onClick={handleNewDay}
              disabled={entries.length === 0}
              className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <span>🗑️</span>
              יום חדש
            </button>
          </div>
        </div>
      </div>

      <AddFoodModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onFoodAdded={handleFoodAdded}
      />
    </>
  );
}
