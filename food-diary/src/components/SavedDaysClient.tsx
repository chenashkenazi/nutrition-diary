'use client';

import { useState } from 'react';
import { SavedDay, FoodItem } from '@/types';
import { deleteSavedDay } from '@/lib/storage';
import { calculateNutrition } from '@/lib/calculations';

interface SavedDaysClientProps {
  initialSavedDays: SavedDay[];
  initialFoods: FoodItem[];
}

export default function SavedDaysClient({ initialSavedDays, initialFoods }: SavedDaysClientProps) {
  const [savedDays, setSavedDays] = useState<SavedDay[]>(initialSavedDays);
  const foodDatabase = initialFoods;
  const [expandedDayId, setExpandedDayId] = useState<string | null>(null);

  const handleDelete = async (day: SavedDay) => {
    if (confirm(`האם אתה בטוח שברצונך למחוק את היום מתאריך ${formatDate(day.date)}?`)) {
      await deleteSavedDay(day.id);
      setSavedDays(prev => prev.filter(d => d.id !== day.id));
    }
  };

  const toggleExpand = (dayId: string) => {
    setExpandedDayId(expandedDayId === dayId ? null : dayId);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="max-w-2xl mx-auto p-5">
      {/* Header */}
      <h1 className="text-2xl font-bold mb-6 text-gray-800">ימים שמורים</h1>

      {/* Saved Days List */}
      {savedDays.length === 0 ? (
        <div className="text-center text-gray-300 py-16">
          <div className="text-4xl mb-3">📅</div>
          אין ימים שמורים
          <p className="text-sm mt-2 text-gray-300">שמור ימים מהעמוד "היום שלי" כדי לעקוב אחרי ההתקדמות שלך</p>
        </div>
      ) : (
        <div className="space-y-3">
          {savedDays.map((day) => {
            const isExpanded = expandedDayId === day.id;
            return (
              <div key={day.id} className="bg-white rounded-3xl shadow-sm shadow-black/5 overflow-hidden border border-gray-50 transition-all">
                {/* Day Summary */}
                <div
                  onClick={() => toggleExpand(day.id)}
                  className="p-5 cursor-pointer hover:bg-gray-50/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-base text-gray-800">{formatDate(day.date)}</h3>
                      {day.label && <p className="text-sm text-gray-400 mt-0.5">{day.label}</p>}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(day);
                      }}
                      className="text-gray-300 hover:text-red-400 hover:bg-red-50 px-3 py-1 rounded-xl text-sm transition-colors"
                    >
                      מחק
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="bg-gray-100 px-3 py-1.5 rounded-xl">
                      <span className="font-bold text-gray-600">{Math.round(day.totalCalories)}</span>
                      <span className="text-gray-400 text-xs mr-1">קלוריות</span>
                    </div>
                    <div className="text-xs text-gray-400">
                      ח: {Math.round(day.totalProtein)}g  •  ש: {Math.round(day.totalFat)}g  •  פ:{' '}
                      {Math.round(day.totalCarbs)}g
                    </div>
                  </div>

                  <div className="text-[11px] text-gray-300 mt-3">
                    {isExpanded ? '▼ הסתר פרטים' : '▶ הצג פרטים'}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-gray-100 bg-gray-50/50 p-4">
                    <h4 className="font-medium text-gray-500 mb-3 text-sm">מאכלים שנצרכו:</h4>
                    <div className="space-y-2">
                      {day.entries.map((entry) => {
                        const food = foodDatabase.find((f) => f.id === entry.foodId);
                        if (!food) {
                          return (
                            <div key={entry.id} className="text-sm text-gray-300 italic">
                              מאכל לא נמצא במאגר
                            </div>
                          );
                        }

                        const nutrition = calculateNutrition(food, entry);
                        const amountText =
                          entry.amountType === 'grams'
                            ? `${entry.amount} גרם`
                            : `${entry.amount} ${food.servingLabel || 'מנות'}`;

                        return (
                          <div
                            key={entry.id}
                            className="flex items-center justify-between bg-white p-3 rounded-2xl border border-gray-100"
                          >
                            <div className="flex-1">
                              <div className="font-medium text-gray-700 text-sm">{food.name}</div>
                              <div className="text-xs text-gray-400">{amountText}</div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-gray-600 text-sm">{Math.round(nutrition.calories)}</div>
                              <div className="text-[10px] text-gray-400">קלוריות</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
