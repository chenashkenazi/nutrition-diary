export interface FoodItem {
  id: string;
  name: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  fatPer100g: number;
  carbsPer100g: number;
  servingSize?: number;
  servingLabel?: string;
}

export interface DailyEntry {
  id: string;
  foodId: string;
  amountType: 'grams' | 'servings';
  amount: number;
  timestamp: number;
}

export interface SavedDay {
  id: string;
  date: string;
  label?: string;
  entries: DailyEntry[];
  totalCalories: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
}
