'use client';

import { useEffect, useState } from 'react';
import { SavedDay, FoodItem } from '@/types';
import { getSavedDays, deleteSavedDay, getFoodDatabase } from '@/lib/storage';
import { calculateNutrition } from '@/lib/calculations';

export default function SavedDaysClient() {
  const [savedDays, setSavedDays] = useState<SavedDay[]>([]);
  const [foodDatabase, setFoodDatabase] = useState<FoodItem[]>([]);
  const [expandedDayId, setExpandedDayId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    loadData();
  }, []);

  const loadData = () => {
    const days = getSavedDays();
    // Sort by date, newest first
    days.sort((a, b) => b.date.localeCompare(a.date));
    setSavedDays(days);
    setFoodDatabase(getFoodDatabase());
  };

  const handleDelete = (day: SavedDay) => {
    if (confirm(`האם אתה בטוח שברצונך למחוק את היום מתאריך ${formatDate(day.date)}?`)) {
      deleteSavedDay(day.id);
      loadData();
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
    <div className="max-w-2xl mx-auto p-4">
      {/* Header */}
      <h1 className="text-2xl font-bold mb-6 text-gray-800">ימים שמורים</h1>

      {/* Saved Days List */}
      {savedDays.length === 0 ? (
        <div className="text-center text-gray-400 py-12">
          אין ימים שמורים
          <p className="text-sm mt-2">שמור ימים מהעמוד "היום שלי" כדי לעקוב אחרי ההתקדמות שלך</p>
        </div>
      ) : (
        <div className="space-y-3">
          {savedDays.map((day) => {
            const isExpanded = expandedDayId === day.id;
            return (
              <div key={day.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                {/* Day Summary */}
                <div
                  onClick={() => toggleExpand(day.id)}
                  className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-gray-800">{formatDate(day.date)}</h3>
                      {day.label && <p className="text-sm text-gray-500 mt-1">{day.label}</p>}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(day);
                      }}
                      className="text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50"
                    >
                      מחק
                    </button>
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-green-600">{Math.round(day.totalCalories)}</span>
                      <span className="text-gray-500">קלוריות</span>
                    </div>
                    <div className="text-gray-400">•</div>
                    <div className="text-gray-600">
                      ח: {Math.round(day.totalProtein)}g • ש: {Math.round(day.totalFat)}g • פ:{' '}
                      {Math.round(day.totalCarbs)}g
                    </div>
                  </div>

                  <div className="text-xs text-gray-400 mt-2">
                    {isExpanded ? '▼ הסתר פרטים' : '▶ הצג פרטים'}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t bg-gray-50 p-4">
                    <h4 className="font-medium text-gray-700 mb-3">מאכלים שנצרכו:</h4>
                    <div className="space-y-2">
                      {day.entries.map((entry) => {
                        const food = foodDatabase.find((f) => f.id === entry.foodId);
                        if (!food) {
                          return (
                            <div key={entry.id} className="text-sm text-gray-400 italic">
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
                            className="flex items-center justify-between bg-white p-3 rounded border border-gray-200"
                          >
                            <div className="flex-1">
                              <div className="font-medium text-gray-800">{food.name}</div>
                              <div className="text-xs text-gray-500">{amountText}</div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-green-600">{Math.round(nutrition.calories)}</div>
                              <div className="text-xs text-gray-500">קלוריות</div>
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
