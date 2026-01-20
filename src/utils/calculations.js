/**
 * TDEE & Lifestyle Guide - Calculation Utilities
 * Formulas based on scientific research
 */

/**
 * Calculate TDEE using Mifflin-St Jeor Equation
 * More accurate for modern populations than Harris-Benedict
 * 
 * @param {number} age - Age in years
 * @param {number} weight - Weight in kg
 * @param {number} height - Height in cm
 * @param {string} sex - 'male' or 'female'
 * @param {string} activityLevel - Activity level multiplier
 * @returns {number} TDEE in calories per day
 */
export function calculateTDEE(age, weight, height, sex, activityLevel) {
  // BMR calculation (Mifflin-St Jeor)
  let bmr;
  if (sex === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  // Activity multipliers
  const activityMultipliers = {
    sedentary: 1.2,        // Little to no exercise
    light: 1.375,          // Light exercise 1-3 days/week
    moderate: 1.55,        // Moderate exercise 3-5 days/week
    active: 1.725,         // Hard exercise 6-7 days/week
    veryActive: 1.9        // Very hard exercise, physical job
  };

  const multiplier = activityMultipliers[activityLevel] || 1.2;
  return Math.round(bmr * multiplier);
}

/**
 * Calculate macro distribution (40C / 30P / 30F)
 * 
 * @param {number} calories - Total calories
 * @returns {Object} Macro breakdown in grams
 */
export function calculateMacros(calories) {
  // 40% carbs, 30% protein, 30% fat
  const carbsGrams = Math.round((calories * 0.40) / 4);  // 4 cal/g
  const proteinGrams = Math.round((calories * 0.30) / 4); // 4 cal/g
  const fatGrams = Math.round((calories * 0.30) / 9);     // 9 cal/g

  return {
    carbs: carbsGrams,
    protein: proteinGrams,
    fat: fatGrams,
    calories: calories
  };
}

/**
 * Calculate calories burned during exercise using MET values
 * MET (Metabolic Equivalent of Task) values
 * 
 * @param {number} weightKg - Weight in kg
 * @param {number} metValue - MET value for the exercise
 * @param {number} durationMinutes - Duration in minutes
 * @returns {number} Calories burned
 */
export function calculateCalorieBurn(weightKg, metValue, durationMinutes) {
  // Formula: METs × weight (kg) × time (hours)
  const hours = durationMinutes / 60;
  return Math.round(metValue * weightKg * hours);
}

/**
 * Convert pounds to kilograms
 */
export function lbsToKg(lbs) {
  return lbs / 2.20462;
}

/**
 * Convert kilograms to pounds
 */
export function kgToLbs(kg) {
  return kg * 2.20462;
}

/**
 * Convert inches to centimeters
 */
export function inchesToCm(inches) {
  return inches * 2.54;
}

/**
 * Convert centimeters to inches
 */
export function cmToInches(cm) {
  return cm / 2.54;
}

/**
 * Calculate weight loss deficit (250-500 calories)
 * 
 * @param {number} tdee - Total Daily Energy Expenditure
 * @returns {Object} Deficit options
 */
export function calculateDeficit(tdee) {
  return {
    moderate: Math.round(tdee - 250),  // 0.5 lb/week
    aggressive: Math.round(tdee - 500) // 1 lb/week
  };
}
