import { FoodItem, DailyEntry } from '@/types';

export interface NutritionValues {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export function calculateNutrition(
  food: FoodItem,
  entry: DailyEntry
): NutritionValues {
  let grams: number;

  if (entry.amountType === 'grams') {
    grams = entry.amount;
  } else {
    // servings
    grams = entry.amount * (food.servingSize || 0);
  }

  const multiplier = grams / 100;

  return {
    calories: food.caloriesPer100g * multiplier,
    protein: food.proteinPer100g * multiplier,
    fat: food.fatPer100g * multiplier,
    carbs: food.carbsPer100g * multiplier,
  };
}

export function calculateDailyTotals(
  entries: DailyEntry[],
  foodDatabase: FoodItem[]
): NutritionValues {
  const totals: NutritionValues = {
    calories: 0,
    protein: 0,
    fat: 0,
    carbs: 0,
  };

  entries.forEach(entry => {
    const food = foodDatabase.find(f => f.id === entry.foodId);
    if (food) {
      const nutrition = calculateNutrition(food, entry);
      totals.calories += nutrition.calories;
      totals.protein += nutrition.protein;
      totals.fat += nutrition.fat;
      totals.carbs += nutrition.carbs;
    }
  });

  return totals;
}

export interface MacroPercentages {
  protein: number;
  fat: number;
  carbs: number;
}

export function calculateMacroPercentages(
  protein: number,
  fat: number,
  carbs: number
): MacroPercentages {
  const proteinCals = protein * 4;
  const carbsCals = carbs * 4;
  const fatCals = fat * 9;
  const total = proteinCals + carbsCals + fatCals;

  if (total === 0) {
    return { protein: 0, fat: 0, carbs: 0 };
  }

  return {
    protein: (proteinCals / total) * 100,
    fat: (fatCals / total) * 100,
    carbs: (carbsCals / total) * 100,
  };
}
