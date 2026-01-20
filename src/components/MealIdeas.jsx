import React, { useState, useEffect, useCallback } from 'react';
import foodsData from '../data/foods.json';
import { calculateMacros } from '../utils/calculations';
import AllergySelector from './AllergySelector';
import DisclaimerBanner from './DisclaimerBanner';

export default function MealIdeas({ tdeeResults }) {
  console.log('MealIdeas component rendered with tdeeResults:', tdeeResults);
  
  const [selectedAllergies, setSelectedAllergies] = useState([]);
  const [meals, setMeals] = useState([]);
  const [numberOfMeals, setNumberOfMeals] = useState(3); // 3, 4, 5, or 6
  const [selectedMealPlan, setSelectedMealPlan] = useState(1); // Which meal plan to display (1-12)
  const [calorieGoal, setCalorieGoal] = useState('moderate'); // 'maintain', 'moderate', or 'aggressive'

  // Calculate target calories based on selected goal
  const targetCalories = tdeeResults 
    ? calorieGoal === 'maintain' 
      ? tdeeResults.tdee 
      : calorieGoal === 'aggressive'
        ? (tdeeResults.deficit?.aggressive || null)
        : (tdeeResults.deficit?.moderate || null)
    : null;
  
  console.log('Calculated targetCalories:', targetCalories, 'for calorieGoal:', calorieGoal);

  // Define helper functions BEFORE generateMeals so they're available when needed
  const getMealName = (index) => {
    const names = ['Breakfast', 'Lunch', 'Dinner'];
    return names[index] || `Meal ${index + 1}`;
  };

  const buildMeal = (availableFoods, targetCalories, targetMacros, targetProtein, mealName, usedProteins = []) => {
    // Ensure usedProteins is always an array
    const safeUsedProteins = Array.isArray(usedProteins) ? usedProteins : [];
    
    const mealFoods = [];
    let currentCalories = 0;
    let currentCarbs = 0;
    let currentProtein = 0;
    let currentFat = 0;
    let hasEggs = false;
    let hasNonEggProtein = false;
    
    // Filter foods based on meal time appropriateness
    // Breakfast foods (oatmeal, eggs, yogurt, bread) only for breakfast or snacks
    // Lunch/Dinner foods (rice, quinoa, sweet potato) not for breakfast
    const isBreakfast = mealName === 'Breakfast';
    const isSnack = mealName.startsWith('Snack');
    
    const filterByMealTime = (food) => {
      // If food has mealTime property, check it
      if (food.mealTime) {
        if (food.mealTime === 'breakfast') {
          // Breakfast foods can only be in breakfast or snacks
          return isBreakfast || isSnack;
        }
        // Other mealTime restrictions can be added here
      }
      // Foods without mealTime restriction can be used anywhere
      // But exclude breakfast foods from lunch/dinner
      const breakfastFoods = ['oatmeal', 'eggs', 'greek yogurt', 'cottage cheese', 'whole wheat bread'];
      const isBreakfastFood = breakfastFoods.some(bf => food.name.toLowerCase().includes(bf));
      if (isBreakfastFood && !isBreakfast && !isSnack) {
        return false;
      }
      return true;
    };
    
    const availableFoodsFiltered = availableFoods.filter(filterByMealTime);
    
    // For breakfast, enforce 550 calorie limit strictly
    const breakfastCalorieLimit = mealName === 'Breakfast' ? 550 : Infinity;

    // Helper function to normalize protein names for comparison
    const normalizeProteinName = (name) => {
      const lowerName = name.toLowerCase();
      // Extract main protein type (e.g., "grilled chicken breast" -> "chicken", "salmon fillet" -> "salmon")
      if (lowerName.includes('chicken')) return 'chicken';
      if (lowerName.includes('salmon')) return 'salmon';
      if (lowerName.includes('beef')) return 'beef';
      if (lowerName.includes('pork')) return 'pork';
      if (lowerName.includes('turkey')) return 'turkey';
      if (lowerName.includes('fish') && !lowerName.includes('salmon')) return 'fish';
      if (lowerName.includes('tofu')) return 'tofu';
      if (lowerName.includes('bean')) return 'bean';
      if (lowerName.includes('egg')) return 'egg';
      if (lowerName.includes('yogurt')) return 'yogurt';
      if (lowerName.includes('cheese')) return 'cheese';
      return lowerName;
    };

    // Check if a protein was already used
    // Exclude eggs and protein bars/shakes from this check (they can be used multiple times)
    const isProteinUsed = (proteinName, foodItem) => {
      // Always allow eggs and protein bars/shakes
      const lowerName = foodItem ? foodItem.name.toLowerCase() : proteinName.toLowerCase();
      if (lowerName.includes('egg') || lowerName.includes('protein bar') || lowerName.includes('protein shake')) {
        return false;
      }
      
      const normalized = normalizeProteinName(proteinName);
      return safeUsedProteins.some(used => {
        const normalizedUsed = normalizeProteinName(used);
        return normalized === normalizedUsed || 
               (normalized.includes('chicken') && normalizedUsed.includes('chicken')) ||
               (normalized.includes('salmon') && normalizedUsed.includes('salmon')) ||
               (normalized.includes('beef') && normalizedUsed.includes('beef')) ||
               (normalized.includes('pork') && normalizedUsed.includes('pork')) ||
               (normalized.includes('turkey') && normalizedUsed.includes('turkey')) ||
               (normalized.includes('bean') && normalizedUsed.includes('bean')) ||
               (normalized.includes('tofu') && normalizedUsed.includes('tofu'));
      });
    };

    // Get all proteins and separate eggs (using filtered foods)
    const allProteins = availableFoodsFiltered.filter(f => f.mealType === 'protein');
    const eggs = allProteins.filter(f => f.name.toLowerCase().includes('egg'));
    const nonEggProteins = allProteins.filter(f => !f.name.toLowerCase().includes('egg'));
    
    // For lunch and dinner, filter out proteins already used in previous meals
    // Also filter by meal time appropriateness
    // Eggs and protein bars/shakes are excluded from the used check
    let availableProteins = (mealName === 'Lunch' || mealName === 'Dinner' || mealName.startsWith('Snack')) 
      ? allProteins.filter(p => !isProteinUsed(p.name, p) && filterByMealTime(p))
      : allProteins.filter(p => filterByMealTime(p));
    
    // If no proteins available after filtering, allow all filtered proteins (safety fallback)
    // This prevents meal generation from failing completely
    if (availableProteins.length === 0 && mealName !== 'Breakfast') {
      availableProteins = allProteins.filter(p => filterByMealTime(p));
    }
    
    // Eggs are always available (they can be used multiple times)
    const availableEggs = eggs;
    
    // For lunch/dinner/snacks, filter out non-egg proteins that were already used
    let availableNonEggProteins = (mealName === 'Lunch' || mealName === 'Dinner' || mealName.startsWith('Snack'))
      ? nonEggProteins.filter(p => !isProteinUsed(p.name, p))
      : nonEggProteins;
    
    // If no non-egg proteins available after filtering, fall back to all non-egg proteins
    if (availableNonEggProteins.length === 0 && mealName !== 'Breakfast') {
      availableNonEggProteins = nonEggProteins.filter(p => filterByMealTime(p));
    }
    
    // If still no proteins available, use all proteins as last resort
    const proteinsToUseForMain = availableNonEggProteins.length > 0
      ? availableNonEggProteins
      : nonEggProteins;

    // For breakfast, prioritize eggs and enforce 550 calorie limit
    if (mealName === 'Breakfast' && eggs.length > 0) {
      const egg = eggs[Math.floor(Math.random() * eggs.length)];
      if (currentCalories + egg.calories <= Math.min(targetCalories * 0.9, breakfastCalorieLimit)) {
        mealFoods.push(egg);
        currentCalories += egg.calories;
        currentCarbs += egg.carbs;
        currentProtein += egg.protein;
        currentFat += egg.fat;
        hasEggs = true;
      }
    }

    // Prioritize protein to meet target (30% distributed across meals)
    if (currentProtein < targetProtein * 0.8) {
      // For lunch/dinner: if we already have eggs, we need another protein source
      // For breakfast: we can add more protein if needed
      // For lunch/dinner: avoid proteins already used in previous meals
      const proteinsToUse = (mealName === 'Lunch' || mealName === 'Dinner') && hasEggs 
        ? proteinsToUseForMain
        : (mealName === 'Lunch' || mealName === 'Dinner')
          ? availableProteins.filter(p => !p.name.toLowerCase().includes('egg'))
          : allProteins;

      if (proteinsToUse.length > 0) {
        // Try to find a protein source that helps reach target
        const shuffledProteins = [...proteinsToUse].sort(() => Math.random() - 0.5);
        for (const protein of shuffledProteins) {
        if (currentProtein + protein.protein <= targetProtein * 1.2 && 
            currentCalories + protein.calories <= Math.min(targetCalories * 0.9, breakfastCalorieLimit)) {
            mealFoods.push(protein);
            currentCalories += protein.calories;
            currentCarbs += protein.carbs;
            currentProtein += protein.protein;
            currentFat += protein.fat;
            if (!protein.name.toLowerCase().includes('egg')) {
              hasNonEggProtein = true;
            }
            break;
          }
        }
        
        // If no single protein worked and we need more protein
        if (mealFoods.length === 0 || (currentProtein < targetProtein * 0.6 && !hasNonEggProtein && (mealName === 'Lunch' || mealName === 'Dinner'))) {
          const fallbackProteins = (mealName === 'Lunch' || mealName === 'Dinner') && hasEggs 
            ? proteinsToUseForMain.filter(p => !mealFoods.includes(p))
            : allProteins.filter(p => !mealFoods.includes(p));
          
          if (fallbackProteins.length > 0) {
            const protein = fallbackProteins[Math.floor(Math.random() * fallbackProteins.length)];
            if (currentCalories + protein.calories <= Math.min(targetCalories * 1.1, breakfastCalorieLimit)) {
      mealFoods.push(protein);
      currentCalories += protein.calories;
      currentCarbs += protein.carbs;
      currentProtein += protein.protein;
      currentFat += protein.fat;
              if (!protein.name.toLowerCase().includes('egg')) {
                hasNonEggProtein = true;
              }
            }
          }
        }
      }
    }

    // For lunch/dinner, ensure eggs are not the only protein (add another if needed)
    // Make sure we don't use a protein that was already used in a previous meal
    if ((mealName === 'Lunch' || mealName === 'Dinner') && hasEggs && !hasNonEggProtein && proteinsToUseForMain.length > 0) {
      const additionalProtein = proteinsToUseForMain[Math.floor(Math.random() * proteinsToUseForMain.length)];
      if (currentCalories + additionalProtein.calories <= Math.min(targetCalories * 1.1, breakfastCalorieLimit)) {
        mealFoods.push(additionalProtein);
        currentCalories += additionalProtein.calories;
        currentCarbs += additionalProtein.carbs;
        currentProtein += additionalProtein.protein;
        currentFat += additionalProtein.fat;
        hasNonEggProtein = true;
      }
    }

    // Keep adding foods until we're close to target calories (within 10% or reach limit)
    // This is especially important when dietary restrictions limit available foods
    const maxIterations = 20; // Prevent infinite loops
    let iterations = 0;
    let previousCalories = currentCalories;
    
    while (iterations < maxIterations && 
           currentCalories < targetCalories * 0.95 && 
           currentCalories < breakfastCalorieLimit * 0.95) {
      
      previousCalories = currentCalories;
      let addedSomething = false;
      
      // Get a carb source (using filtered foods)
      const carbs = availableFoodsFiltered.filter(f => f.mealType === 'carb');
      if (carbs.length > 0 && currentCalories < targetCalories * 0.95) {
        const shuffledCarbs = [...carbs].sort(() => Math.random() - 0.5);
        for (const carb of shuffledCarbs) {
          if (currentCalories + carb.calories <= Math.min(targetCalories * 1.1, breakfastCalorieLimit)) {
            // Avoid duplicates
            if (!mealFoods.some(f => f.id === carb.id)) {
              mealFoods.push(carb);
              currentCalories += carb.calories;
              currentCarbs += carb.carbs;
              currentProtein += carb.protein;
              currentFat += carb.fat;
              addedSomething = true;
              break;
            }
          }
        }
      }

      // Get a fat source (using filtered foods)
      const fats = availableFoodsFiltered.filter(f => f.mealType === 'fat');
      if (fats.length > 0 && currentCalories < targetCalories * 0.95 && !addedSomething) {
        const shuffledFats = [...fats].sort(() => Math.random() - 0.5);
        for (const fat of shuffledFats) {
          if (currentCalories + fat.calories <= Math.min(targetCalories * 1.1, breakfastCalorieLimit)) {
            // Avoid duplicates
            if (!mealFoods.some(f => f.id === fat.id)) {
              mealFoods.push(fat);
              currentCalories += fat.calories;
              currentCarbs += fat.carbs;
              currentProtein += fat.protein;
              currentFat += fat.fat;
              addedSomething = true;
              break;
            }
          }
        }
      }

      // Add more protein if needed (except for breakfast to avoid exceeding 550)
      if (mealName !== 'Breakfast' && currentProtein < targetProtein * 1.1 && !addedSomething) {
        const availableProteinsForExtra = proteinsToUseForMain.filter(p => 
          !mealFoods.some(f => f.id === p.id) &&
          currentCalories + p.calories <= Math.min(targetCalories * 1.1, breakfastCalorieLimit)
        );
        if (availableProteinsForExtra.length > 0) {
          const extraProtein = availableProteinsForExtra[Math.floor(Math.random() * availableProteinsForExtra.length)];
          mealFoods.push(extraProtein);
          currentCalories += extraProtein.calories;
          currentCarbs += extraProtein.carbs;
          currentProtein += extraProtein.protein;
          currentFat += extraProtein.fat;
          addedSomething = true;
        }
      }

      // Add vegetables if space allows (using filtered foods)
      const vegetables = availableFoodsFiltered.filter(f => f.mealType === 'vegetable');
      if (vegetables.length > 0 && currentCalories < targetCalories * 0.95 && !addedSomething) {
        const shuffledVegs = [...vegetables].sort(() => Math.random() - 0.5);
        for (const veg of shuffledVegs) {
          if (currentCalories + veg.calories <= Math.min(targetCalories * 1.1, breakfastCalorieLimit)) {
            // Avoid duplicates
            if (!mealFoods.some(f => f.id === veg.id)) {
              mealFoods.push(veg);
              currentCalories += veg.calories;
              currentCarbs += veg.carbs;
              currentProtein += veg.protein;
              currentFat += veg.fat;
              addedSomething = true;
              break;
            }
          }
        }
      }

      // If we didn't add anything, break to avoid infinite loop
      if (!addedSomething || previousCalories === currentCalories) {
        break;
      }
      
      iterations++;
    }

    return {
      foods: mealFoods,
      totals: {
        calories: Math.round(currentCalories),
        carbs: Math.round(currentCarbs),
        protein: Math.round(currentProtein),
        fat: Math.round(currentFat)
      }
    };
  };

  const buildSnack = (availableFoods, targetCalories, targetProtein, usedProteins = []) => {
    // Ensure usedProteins is always an array
    const safeUsedProteins = Array.isArray(usedProteins) ? usedProteins : [];
    
    const snackFoods = [];
    let currentCalories = 0;
    let currentCarbs = 0;
    let currentProtein = 0;
    let currentFat = 0;

    // Helper function to normalize protein names (same as in buildMeal)
    const normalizeProteinName = (name) => {
      const lowerName = name.toLowerCase();
      if (lowerName.includes('chicken')) return 'chicken';
      if (lowerName.includes('salmon')) return 'salmon';
      if (lowerName.includes('beef')) return 'beef';
      if (lowerName.includes('pork')) return 'pork';
      if (lowerName.includes('turkey')) return 'turkey';
      if (lowerName.includes('fish') && !lowerName.includes('salmon')) return 'fish';
      if (lowerName.includes('tofu')) return 'tofu';
      if (lowerName.includes('bean')) return 'bean';
      if (lowerName.includes('egg')) return 'egg';
      if (lowerName.includes('yogurt')) return 'yogurt';
      if (lowerName.includes('cheese')) return 'cheese';
      return lowerName;
    };
    
    // Check if a protein was already used (exclude eggs and protein bars/shakes)
    const isProteinUsed = (proteinName, foodItem) => {
      const lowerName = foodItem ? foodItem.name.toLowerCase() : proteinName.toLowerCase();
      if (lowerName.includes('egg') || lowerName.includes('protein bar') || lowerName.includes('protein shake')) {
        return false; // Always allow eggs and protein bars/shakes
      }
      
      const normalized = normalizeProteinName(proteinName);
      return safeUsedProteins.some(used => {
        const normalizedUsed = normalizeProteinName(used);
        return normalized === normalizedUsed || 
               (normalized.includes('chicken') && normalizedUsed.includes('chicken')) ||
               (normalized.includes('salmon') && normalizedUsed.includes('salmon')) ||
               (normalized.includes('beef') && normalizedUsed.includes('beef')) ||
               (normalized.includes('pork') && normalizedUsed.includes('pork')) ||
               (normalized.includes('turkey') && normalizedUsed.includes('turkey')) ||
               (normalized.includes('bean') && normalizedUsed.includes('bean')) ||
               (normalized.includes('tofu') && normalizedUsed.includes('tofu'));
      });
    };
    
    // Prioritize snacks with protein
    const snacks = availableFoods.filter(f => f.mealType === 'snack');
    // Filter proteins to exclude ones already used (except eggs and protein bars/shakes)
    const proteins = availableFoods
      .filter(f => f.mealType === 'protein')
      .filter(p => !isProteinUsed(p.name, p));
    const fruits = availableFoods.filter(f => f.mealType === 'fruit');

    // Try snack items first (protein bars, shakes, etc.)
    if (snacks.length > 0) {
      const snack = snacks[Math.floor(Math.random() * snacks.length)];
      if (snack.calories <= targetCalories * 1.2) {
        snackFoods.push(snack);
        currentCalories += snack.calories;
        currentCarbs += snack.carbs;
        currentProtein += snack.protein;
        currentFat += snack.fat;
      }
    }

    // If we need more protein, add a protein source
    if (currentProtein < targetProtein * 0.6 && proteins.length > 0) {
      const smallProteins = proteins.filter(p => p.calories <= targetCalories * 0.7);
      if (smallProteins.length > 0) {
        const protein = smallProteins[Math.floor(Math.random() * smallProteins.length)];
        if (currentCalories + protein.calories <= targetCalories * 1.3) {
          snackFoods.push(protein);
          currentCalories += protein.calories;
          currentCarbs += protein.carbs;
          currentProtein += protein.protein;
          currentFat += protein.fat;
        }
      }
    }

    // If no snack was added, create one from available foods
    if (snackFoods.length === 0) {
      // Try protein + fruit combination
      if (proteins.length > 0 && fruits.length > 0) {
        const protein = proteins[Math.floor(Math.random() * proteins.length)];
        const fruit = fruits[Math.floor(Math.random() * fruits.length)];
        if (protein.calories + fruit.calories <= targetCalories * 1.3) {
          snackFoods.push(protein);
          snackFoods.push(fruit);
          currentCalories += protein.calories + fruit.calories;
          currentCarbs += protein.carbs + fruit.carbs;
          currentProtein += protein.protein + fruit.protein;
          currentFat += protein.fat + fruit.fat;
        }
      }
    }

    // Fallback: just add a protein source if still empty
    if (snackFoods.length === 0 && proteins.length > 0) {
      const protein = proteins[Math.floor(Math.random() * proteins.length)];
      snackFoods.push(protein);
      currentCalories += protein.calories;
      currentCarbs += protein.carbs;
      currentProtein += protein.protein;
      currentFat += protein.fat;
    }

    return {
      foods: snackFoods,
      totals: {
        calories: Math.round(currentCalories),
        carbs: Math.round(currentCarbs),
        protein: Math.round(currentProtein),
        fat: Math.round(currentFat)
      }
    };
  };

  const generateMeals = useCallback(() => {
    // Recalculate targetCalories inside the callback to ensure we have the latest value
    const currentTargetCalories = tdeeResults 
      ? calorieGoal === 'maintain' 
        ? tdeeResults.tdee 
        : calorieGoal === 'aggressive'
          ? (tdeeResults.deficit?.aggressive || null)
          : (tdeeResults.deficit?.moderate || null)
      : null;
    
    if (!currentTargetCalories) {
      console.log('No target calories - tdeeResults:', tdeeResults, 'calorieGoal:', calorieGoal);
      setMeals([]);
      return;
    }

    console.log('Generating meals with target calories:', currentTargetCalories);

    try {
    const macros = calculateMacros(currentTargetCalories);
      const targetProteinGrams = macros.protein; // 30% of calories as protein
    
    // Filter out foods with selected allergies
    const availableFoods = foodsData.filter(food => 
      !food.allergens.some(allergen => selectedAllergies.includes(allergen))
    );

      // Generate 7 complete daily meal plans
      const generatedMealPlans = [];
      const numberOfPlans = 7;
      
      // Calculate calories per meal/snack (main meals get more, snacks get less)
      const numSnacks = numberOfMeals - 3;
      // Breakfast capped at 550 calories, distribute remaining across lunch/dinner
      const breakfastCalories = 550;
      const remainingCalories = currentTargetCalories - breakfastCalories;
      
      // When there are no snacks, distribute ALL remaining calories to lunch/dinner
      // When there are snacks, use 75% for meals and 25% for snacks
      const caloriesPerMainMeal = numSnacks === 0 
        ? Math.round(remainingCalories / 2) // Split remaining calories between lunch and dinner
        : Math.round(currentTargetCalories * 0.75 / 3); // Used for non-breakfast meals when snacks exist
      const caloriesPerSnack = numSnacks > 0 ? Math.round(currentTargetCalories * 0.25 / numSnacks) : 0;
      const proteinPerMeal = Math.round(targetProteinGrams / numberOfMeals); // Distribute protein evenly

    console.log('Starting to generate', numberOfPlans, 'meal plans');
    
    for (let planNum = 0; planNum < numberOfPlans; planNum++) {
      let bestPlan = null;
      let bestScore = Infinity;
      
      console.log(`Generating meal plan ${planNum + 1}/${numberOfPlans}`);
      
      // Try multiple iterations to find the best meal plan - more attempts for variety
      for (let attempt = 0; attempt < 30; attempt++) {
        try {
          const dayMeals = [];
          const usedProteins = []; // Track protein names used in previous meals
          
          // Generate 3 main meals (breakfast, lunch, dinner)
          for (let i = 0; i < 3; i++) {
            const mealName = getMealName(i);
            // Use breakfast calorie limit for breakfast (550), otherwise use standard meal calories
            const mealCalories = mealName === 'Breakfast' ? 550 : caloriesPerMainMeal;
            const meal = buildMeal(availableFoods, mealCalories, macros, proteinPerMeal, mealName, usedProteins);
            
            if (!meal || !meal.foods || meal.foods.length === 0) {
              console.warn(`Empty meal generated for ${mealName} on attempt ${attempt}`);
              break; // Skip this attempt if meal generation failed
            }
            
            dayMeals.push({
              mealNumber: i + 1,
              name: mealName,
              foods: meal.foods,
              totals: meal.totals
            });
            
            // Track protein sources used in this meal (for lunch/dinner/snack diversity)
            // Exclude eggs and protein bars/shakes from tracking (they can be used multiple times)
            const proteinFoods = meal.foods.filter(f => f.mealType === 'protein');
            proteinFoods.forEach(protein => {
              const proteinName = protein.name.toLowerCase();
              // Skip eggs and protein bars/shakes - they can be used multiple times
              if (proteinName.includes('egg') || 
                  proteinName.includes('protein bar') || 
                  proteinName.includes('protein shake')) {
                return; // Don't track these, allow them to be used again
              }
              
              // Normalize protein names (e.g., "grilled chicken breast" -> "chicken")
              // Use the normalizeProteinName function from buildMeal scope
              // For now, we'll define a helper here since we're in a different scope
              const normalizeProteinName = (name) => {
                const lowerName = name.toLowerCase();
                if (lowerName.includes('chicken')) return 'chicken';
                if (lowerName.includes('salmon')) return 'salmon';
                if (lowerName.includes('beef')) return 'beef';
                if (lowerName.includes('pork')) return 'pork';
                if (lowerName.includes('turkey')) return 'turkey';
                if (lowerName.includes('fish') && !lowerName.includes('salmon')) return 'fish';
                if (lowerName.includes('tofu')) return 'tofu';
                if (lowerName.includes('bean')) return 'bean';
                return lowerName;
              };
              
              const normalized = normalizeProteinName(protein.name);
              // Check if this normalized protein type is already in usedProteins
              if (!usedProteins.some(used => normalizeProteinName(used) === normalized)) {
                usedProteins.push(protein.name); // Store the actual name for reference
              }
            });
          }
          
          // Only proceed if we have 3 meals
          if (dayMeals.length < 3) {
            if (attempt === 0) {
              console.error(`Failed to generate 3 meals on first attempt. Only got ${dayMeals.length}`);
            }
            continue; // Skip to next attempt
          }
          
        // Generate snacks (1-3 snacks depending on numberOfMeals)
        // Pass usedProteins to buildSnack so it can avoid duplicates
        for (let i = 0; i < numSnacks; i++) {
          const snack = buildSnack(availableFoods, caloriesPerSnack, proteinPerMeal, `Snack ${i + 1}`, usedProteins);
          
          if (!snack || !snack.foods || snack.foods.length === 0) {
            console.warn(`Empty snack generated for Snack ${i + 1} on attempt ${attempt}`);
          } else {
            dayMeals.push({
              mealNumber: 4 + i,
              name: `Snack ${i + 1}`,
              foods: snack.foods,
              totals: snack.totals
            });
            
            // Track protein sources used in snacks (except eggs and protein bars/shakes)
            const proteinFoods = snack.foods.filter(f => f.mealType === 'protein');
            proteinFoods.forEach(protein => {
              const proteinName = protein.name.toLowerCase();
              // Skip eggs and protein bars/shakes - they can be used multiple times
              if (proteinName.includes('egg') || 
                  proteinName.includes('protein bar') || 
                  proteinName.includes('protein shake')) {
                return; // Don't track these
              }
              
              // Normalize and track the protein
              const normalizeProteinName = (name) => {
                const lowerName = name.toLowerCase();
                if (lowerName.includes('chicken')) return 'chicken';
                if (lowerName.includes('salmon')) return 'salmon';
                if (lowerName.includes('beef')) return 'beef';
                if (lowerName.includes('pork')) return 'pork';
                if (lowerName.includes('turkey')) return 'turkey';
                if (lowerName.includes('fish') && !lowerName.includes('salmon')) return 'fish';
                if (lowerName.includes('tofu')) return 'tofu';
                if (lowerName.includes('bean')) return 'bean';
                return lowerName;
              };
              
              const normalized = normalizeProteinName(protein.name);
              if (!usedProteins.some(used => normalizeProteinName(used) === normalized)) {
                usedProteins.push(protein.name);
              }
            });
          }
        }
        
        // Calculate daily totals
        const dailyTotals = dayMeals.reduce((acc, meal) => ({
          calories: acc.calories + meal.totals.calories,
          carbs: acc.carbs + meal.totals.carbs,
          protein: acc.protein + meal.totals.protein,
          fat: acc.fat + meal.totals.fat
        }), { calories: 0, carbs: 0, protein: 0, fat: 0 });

        const roundedTotals = {
          calories: Math.round(dailyTotals.calories),
          carbs: Math.round(dailyTotals.carbs),
          protein: Math.round(dailyTotals.protein),
          fat: Math.round(dailyTotals.fat)
        };

        // Calculate score based on how close we are to targets
        // Lower score is better (within +/- 120 calories and +/- 15g macros)
        const calorieDiff = Math.abs(roundedTotals.calories - currentTargetCalories);
        const carbDiff = Math.abs(roundedTotals.carbs - macros.carbs);
        const proteinDiff = Math.abs(roundedTotals.protein - macros.protein);
        const fatDiff = Math.abs(roundedTotals.fat - macros.fat);
        
        // Penalize if outside acceptable range
        const caloriePenalty = calorieDiff > 120 ? (calorieDiff - 120) * 5 : 0;
        const carbPenalty = carbDiff > 15 ? (carbDiff - 15) * 10 : 0;
        const proteinPenalty = proteinDiff > 15 ? (proteinDiff - 15) * 10 : 0;
        const fatPenalty = fatDiff > 15 ? (fatDiff - 15) * 10 : 0;
        
        const score = calorieDiff + carbDiff + proteinDiff + fatDiff + caloriePenalty + carbPenalty + proteinPenalty + fatPenalty;
        
        if (score < bestScore) {
          bestScore = score;
          bestPlan = {
            planNumber: planNum + 1,
            meals: dayMeals,
            dailyTotals: roundedTotals
          };
        }
        
        // If we found a good match (within acceptable range), use it immediately
        if (calorieDiff <= 120 && carbDiff <= 15 && proteinDiff <= 15 && fatDiff <= 15) {
          bestPlan = {
            planNumber: planNum + 1,
            meals: dayMeals,
            dailyTotals: roundedTotals
          };
          break;
        }
        } catch (error) {
          console.error(`Error in attempt ${attempt} for plan ${planNum + 1}:`, error);
          continue; // Skip to next attempt
        }
      }
      
      if (bestPlan) {
        // Fine-tune the meal plan to get closer to targets - CRITICAL that it stays within +/-120 cal and +/-15g macros
        const adjustedPlan = fineTuneMealPlan(bestPlan, currentTargetCalories, macros, availableFoods);
        
        // Double-check the adjusted plan is within acceptable range
        const finalCalorieDiff = Math.abs(adjustedPlan.dailyTotals.calories - currentTargetCalories);
        const finalCarbDiff = Math.abs(adjustedPlan.dailyTotals.carbs - macros.carbs);
        const finalProteinDiff = Math.abs(adjustedPlan.dailyTotals.protein - macros.protein);
        const finalFatDiff = Math.abs(adjustedPlan.dailyTotals.fat - macros.fat);
        
        // Ensure planNumber is unique based on array length (prevents duplicates)
        const uniquePlanNumber = generatedMealPlans.length + 1;
        
        // Accept if within acceptable range (slightly more lenient to ensure we get 7 plans)
        if (finalCalorieDiff <= 120 && finalCarbDiff <= 15 && finalProteinDiff <= 15 && finalFatDiff <= 15) {
          generatedMealPlans.push({
            ...adjustedPlan,
            planNumber: uniquePlanNumber
          });
        } else {
          // If fine-tuning failed, use the original best plan if it's reasonable
          const originalCalorieDiff = Math.abs(bestPlan.dailyTotals.calories - currentTargetCalories);
          const originalCarbDiff = Math.abs(bestPlan.dailyTotals.carbs - macros.carbs);
          const originalProteinDiff = Math.abs(bestPlan.dailyTotals.protein - macros.protein);
          const originalFatDiff = Math.abs(bestPlan.dailyTotals.fat - macros.fat);
          
          // Accept original if it's within slightly wider range (to ensure we get plans)
          if (originalCalorieDiff <= 150 && originalCarbDiff <= 20 && originalProteinDiff <= 20 && originalFatDiff <= 20) {
            generatedMealPlans.push({
              ...bestPlan,
              planNumber: uniquePlanNumber
            });
          } else {
            // Use adjusted plan anyway (better than nothing)
            generatedMealPlans.push({
              ...adjustedPlan,
              planNumber: uniquePlanNumber
            });
          }
        }
      } else {
        // If no bestPlan found, create a placeholder to ensure we get 7 plans
        // But actually, this shouldn't happen if the generation works
        console.warn(`No best plan found for plan number ${planNum + 1}`);
      }
    }

      console.log('Generated', generatedMealPlans.length, 'meal plans');
      setMeals(generatedMealPlans);
    } catch (error) {
      console.error('Error generating meals:', error);
      setMeals([]);
    }
  }, [tdeeResults, selectedAllergies, numberOfMeals, calorieGoal]);

  useEffect(() => {
    console.log('useEffect triggered - tdeeResults:', tdeeResults, 'calorieGoal:', calorieGoal);
    
    // Recalculate targetCalories to check if we should generate meals
    const currentTargetCalories = tdeeResults 
      ? calorieGoal === 'maintain' 
        ? tdeeResults.tdee 
        : calorieGoal === 'aggressive'
          ? (tdeeResults.deficit?.aggressive || null)
          : (tdeeResults.deficit?.moderate || null)
      : null;
      
    console.log('useEffect - calculated currentTargetCalories:', currentTargetCalories);
      
    if (currentTargetCalories) {
      console.log('useEffect - calling generateMeals with target:', currentTargetCalories);
      generateMeals();
      setSelectedMealPlan(1); // Reset to first meal plan when meals are regenerated
    } else {
      console.log('useEffect - NO TARGET CALORIES - tdeeResults:', tdeeResults, 'calorieGoal:', calorieGoal);
      setMeals([]); // Clear meals if no target calories
    }
  }, [tdeeResults, calorieGoal, generateMeals]);

  // Fine-tune meal plan to get closer to target values - CRITICAL: must stay within +/-120 cal and +/-15g macros
  const fineTuneMealPlan = (mealPlan, targetCalories, targetMacros, availableFoods) => {
    const currentTotals = mealPlan.dailyTotals;
    let calorieDiff = targetCalories - currentTotals.calories;
    let carbDiff = targetMacros.carbs - currentTotals.carbs;
    let proteinDiff = targetMacros.protein - currentTotals.protein;
    let fatDiff = targetMacros.fat - currentTotals.fat;
    
    // If we're within acceptable range, return as is
    if (Math.abs(calorieDiff) <= 120 && Math.abs(carbDiff) <= 15 && 
        Math.abs(proteinDiff) <= 15 && Math.abs(fatDiff) <= 15) {
      return mealPlan;
    }
    
    // Create a copy to adjust
    const adjustedMeals = mealPlan.meals.map(meal => ({
      ...meal,
      foods: [...meal.foods],
      totals: { ...meal.totals }
    }));
    
    let adjustedTotals = { ...currentTotals };
    let calorieDiffNow = calorieDiff;
    let carbDiffNow = carbDiff;
    let proteinDiffNow = proteinDiff;
    let fatDiffNow = fatDiff;
    
    // If we're OVER target (most critical case), reduce calories
    // Also check if breakfast exceeds 550 calories
    const breakfastMeal = adjustedMeals.find(m => m.name === 'Breakfast');
    const breakfastOverLimit = breakfastMeal && breakfastMeal.totals.calories > 550;
    
    if (calorieDiffNow < -120 || Math.abs(carbDiffNow) > 15 || Math.abs(proteinDiffNow) > 15 || Math.abs(fatDiffNow) > 15 || breakfastOverLimit) {
      // Try to remove or replace high-calorie foods with lower-calorie alternatives
      let iterations = 0;
      const maxIterations = 50; // Safety limit to prevent infinite loops
      for (let i = 0; i < adjustedMeals.length && iterations < maxIterations && (calorieDiffNow < -50 || Math.abs(carbDiffNow) > 15 || Math.abs(proteinDiffNow) > 15 || Math.abs(fatDiffNow) > 15 || breakfastOverLimit); i++) {
        const meal = adjustedMeals[i];
        
        // Check breakfast limit dynamically
        const isBreakfastOverLimit = meal.name === 'Breakfast' && meal.totals.calories > 550;
        
        // Find foods to potentially remove (if breakfast, prioritize getting under 550)
        let foodsToCheck = meal.foods.filter(f => f.mealType !== 'protein' || meal.foods.filter(p => p.mealType === 'protein').length > 1);
        if (isBreakfastOverLimit) {
          // For breakfast, remove foods until under 550 calories, but keep at least 300 calories
          foodsToCheck = meal.foods.filter(f => 
            (f.mealType !== 'protein' || meal.foods.filter(p => p.mealType === 'protein').length > 1) &&
            (meal.totals.calories - f.calories) >= 300 // Keep at least 300 calories for breakfast
          );
        }
        foodsToCheck.sort((a, b) => b.calories - a.calories);
        
        let foodRemoved = false;
        for (const foodToRemove of foodsToCheck) {
          // Calculate what removing this food would do
          const newCalories = adjustedTotals.calories - foodToRemove.calories;
          const newCarbs = adjustedTotals.carbs - foodToRemove.carbs;
          const newProtein = adjustedTotals.protein - foodToRemove.protein;
          const newFat = adjustedTotals.fat - foodToRemove.fat;
          
          const newCalorieDiff = targetCalories - newCalories;
          const newCarbDiff = targetMacros.carbs - newCarbs;
          const newProteinDiff = targetMacros.protein - newProtein;
          const newFatDiff = targetMacros.fat - newFat;
          
          // Special handling for breakfast - must get under 550 calories
          const isBreakfastReduction = meal.name === 'Breakfast' && meal.totals.calories > 550 && newCalories <= 550;
          
          // If removing this food gets us closer to target, remove it
          // OR if it's breakfast and this gets us under 550 calories
          if (isBreakfastReduction || 
              (Math.abs(newCalorieDiff) < Math.abs(calorieDiffNow) && 
              Math.abs(newCarbDiff) <= Math.max(15, Math.abs(carbDiffNow)) &&
              Math.abs(newProteinDiff) <= Math.max(15, Math.abs(proteinDiffNow)) &&
              Math.abs(newFatDiff) <= Math.max(15, Math.abs(fatDiffNow)))) {
            const foodIndex = meal.foods.indexOf(foodToRemove);
            if (foodIndex > -1) {
              meal.foods.splice(foodIndex, 1);
              meal.totals.calories -= foodToRemove.calories;
              meal.totals.carbs -= foodToRemove.carbs;
              meal.totals.protein -= foodToRemove.protein;
              meal.totals.fat -= foodToRemove.fat;
              adjustedTotals.calories = newCalories;
              adjustedTotals.carbs = newCarbs;
              adjustedTotals.protein = newProtein;
              adjustedTotals.fat = newFat;
              calorieDiffNow = newCalorieDiff;
              carbDiffNow = newCarbDiff;
              proteinDiffNow = newProteinDiff;
              fatDiffNow = newFatDiff;
              
              foodRemoved = true;
              
              // If we're now within range, stop
              // Also check breakfast calorie limit
              const breakfastStillOver = meal.name === 'Breakfast' ? meal.totals.calories <= 550 : true;
              if (Math.abs(calorieDiffNow) <= 120 && Math.abs(carbDiffNow) <= 15 && 
                  Math.abs(proteinDiffNow) <= 15 && Math.abs(fatDiffNow) <= 15 && breakfastStillOver) {
                break;
              }
              
              // If breakfast is now under 550, we can stop this iteration
              if (isBreakfastReduction && meal.totals.calories <= 550) {
                break;
              }
            }
          }
          
          if (foodRemoved) {
            break; // Exit inner loop if we removed a food
          }
        }
        
        iterations++;
        
        // Update breakfast over limit check
        const updatedBreakfastMeal = adjustedMeals.find(m => m.name === 'Breakfast');
        if (updatedBreakfastMeal && updatedBreakfastMeal.totals.calories <= 550) {
          // If breakfast is now under limit, remove it from the condition
          if (!(calorieDiffNow < -50 || Math.abs(carbDiffNow) > 15 || Math.abs(proteinDiffNow) > 15 || Math.abs(fatDiffNow) > 15)) {
            break;
          }
        }
      }
    }
    
    // If we're UNDER target, carefully add small foods
    // BUT: Never add to breakfast if it would exceed 550 calories
    if (calorieDiffNow > 50 || proteinDiffNow > 5) {
      const proteins = availableFoods.filter(f => f.mealType === 'protein' && f.calories <= 100);
      for (let i = 0; i < adjustedMeals.length && (calorieDiffNow > 50 || proteinDiffNow > 5); i++) {
        const meal = adjustedMeals[i];
        // Skip breakfast if it's already at or near 550 calories
        if (meal.name === 'Breakfast' && meal.totals.calories >= 520) {
          continue;
        }
        if (proteins.length > 0) {
          const smallProtein = proteins
            .filter(p => p.protein >= 10 && 
              (adjustedTotals.calories + p.calories) <= (targetCalories + 120) &&
              (adjustedTotals.protein + p.protein) <= (targetMacros.protein + 15) &&
              (meal.name === 'Breakfast' ? (meal.totals.calories + p.calories) <= 550 : true))
            .sort(() => Math.random() - 0.5)[0];
          if (smallProtein) {
            meal.foods.push(smallProtein);
            meal.totals.calories += smallProtein.calories;
            meal.totals.carbs += smallProtein.carbs;
            meal.totals.protein += smallProtein.protein;
            meal.totals.fat += smallProtein.fat;
            adjustedTotals.calories += smallProtein.calories;
            adjustedTotals.carbs += smallProtein.carbs;
            adjustedTotals.protein += smallProtein.protein;
            adjustedTotals.fat += smallProtein.fat;
            calorieDiffNow = targetCalories - adjustedTotals.calories;
            proteinDiffNow = targetMacros.protein - adjustedTotals.protein;
          }
        }
      }
    }
    
    if (carbDiffNow > 5) {
      const carbs = availableFoods.filter(f => f.mealType === 'carb' && f.calories <= 150);
      for (let i = 0; i < adjustedMeals.length && carbDiffNow > 5; i++) {
        const meal = adjustedMeals[i];
        // Skip breakfast if it's already at or near 550 calories
        if (meal.name === 'Breakfast' && meal.totals.calories >= 520) {
          continue;
        }
        if (carbs.length > 0) {
          const smallCarb = carbs
            .filter(c => c.carbs >= 15 && 
              (adjustedTotals.calories + c.calories) <= (targetCalories + 120) &&
              (adjustedTotals.carbs + c.carbs) <= (targetMacros.carbs + 15) &&
              (meal.name === 'Breakfast' ? (meal.totals.calories + c.calories) <= 550 : true))
            .sort(() => Math.random() - 0.5)[0];
          if (smallCarb) {
            meal.foods.push(smallCarb);
            meal.totals.calories += smallCarb.calories;
            meal.totals.carbs += smallCarb.carbs;
            meal.totals.protein += smallCarb.protein;
            meal.totals.fat += smallCarb.fat;
            adjustedTotals.calories += smallCarb.calories;
            adjustedTotals.carbs += smallCarb.carbs;
            adjustedTotals.protein += smallCarb.protein;
            adjustedTotals.fat += smallCarb.fat;
            calorieDiffNow = targetCalories - adjustedTotals.calories;
            carbDiffNow = targetMacros.carbs - adjustedTotals.carbs;
          }
        }
      }
    }
    
    // Final check - if still outside range, try one more aggressive pass
    calorieDiffNow = targetCalories - adjustedTotals.calories;
    if (calorieDiffNow < -120 && adjustedMeals.length > 0) {
      // Remove largest non-essential foods until within range
      for (let i = 0; i < adjustedMeals.length && calorieDiffNow < -50; i++) {
        const meal = adjustedMeals[i];
        const nonEssentialFoods = meal.foods.filter(f => 
          f.mealType === 'fat' || f.mealType === 'vegetable' || 
          (f.mealType === 'carb' && meal.foods.filter(c => c.mealType === 'carb').length > 1)
        );
        if (nonEssentialFoods.length > 0) {
          const largestFood = nonEssentialFoods.sort((a, b) => b.calories - a.calories)[0];
          const foodIndex = meal.foods.indexOf(largestFood);
          if (foodIndex > -1) {
            meal.foods.splice(foodIndex, 1);
            meal.totals.calories -= largestFood.calories;
            meal.totals.carbs -= largestFood.carbs;
            meal.totals.protein -= largestFood.protein;
            meal.totals.fat -= largestFood.fat;
            adjustedTotals.calories -= largestFood.calories;
            adjustedTotals.carbs -= largestFood.carbs;
            adjustedTotals.protein -= largestFood.protein;
            adjustedTotals.fat -= largestFood.fat;
            calorieDiffNow = targetCalories - adjustedTotals.calories;
            carbDiffNow = targetMacros.carbs - adjustedTotals.carbs;
            proteinDiffNow = targetMacros.protein - adjustedTotals.protein;
            fatDiffNow = targetMacros.fat - adjustedTotals.fat;
            
            if (Math.abs(calorieDiffNow) <= 120 && Math.abs(carbDiffNow) <= 15 && 
                Math.abs(proteinDiffNow) <= 15 && Math.abs(fatDiffNow) <= 15) {
              break;
            }
          }
        }
      }
    }
    
    // Round totals
    return {
      ...mealPlan,
      meals: adjustedMeals.map(meal => ({
        ...meal,
        totals: {
          calories: Math.round(meal.totals.calories),
          carbs: Math.round(meal.totals.carbs),
          protein: Math.round(meal.totals.protein),
          fat: Math.round(meal.totals.fat)
        }
      })),
      dailyTotals: {
        calories: Math.round(adjustedTotals.calories),
        carbs: Math.round(adjustedTotals.carbs),
        protein: Math.round(adjustedTotals.protein),
        fat: Math.round(adjustedTotals.fat)
      }
    };
  };

  if (!tdeeResults) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Meal Ideas Generator</h2>
        <p className="text-gray-600">Calculate your TDEE first to see example meal ideas.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Meal Ideas Generator</h2>
      
      <DisclaimerBanner />

      <div className="mb-6">
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xl font-bold text-gray-800 mb-2">Target:</p>
          {targetCalories ? (
            <div className="grid grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Calories:</span>
                <span className="font-bold ml-1 text-gray-800">{targetCalories}</span>
              </div>
              <div>
                <span className="text-gray-600">Carbs:</span>
                <span className="font-bold ml-1 text-gray-800">{calculateMacros(targetCalories).carbs}g</span>
              </div>
              <div>
                <span className="text-gray-600">Protein:</span>
                <span className="font-bold ml-1 text-gray-800">{calculateMacros(targetCalories).protein}g</span>
              </div>
              <div>
                <span className="text-gray-600">Fat:</span>
                <span className="font-bold ml-1 text-gray-800">{calculateMacros(targetCalories).fat}g</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Calories:</span>
                <span className="font-bold ml-1 text-gray-800">---</span>
              </div>
              <div>
                <span className="text-gray-600">Carbs:</span>
                <span className="font-bold ml-1 text-gray-800">---</span>
              </div>
              <div>
                <span className="text-gray-600">Protein:</span>
                <span className="font-bold ml-1 text-gray-800">---</span>
              </div>
              <div>
                <span className="text-gray-600">Fat:</span>
                <span className="font-bold ml-1 text-gray-800">---</span>
              </div>
            </div>
          )}
        </div>
        
        {/* Daily Totals - shown for selected meal plan */}
        {meals.length > 0 && meals.find(plan => plan.planNumber === selectedMealPlan) && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xl font-bold text-gray-800 mb-2">Daily Totals:</p>
            {(() => {
              const selectedPlan = meals.find(plan => plan.planNumber === selectedMealPlan);
              return selectedPlan ? (
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Calories:</span>
                    <span className="font-bold ml-1 text-gray-800">{selectedPlan.dailyTotals.calories}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Carbs:</span>
                    <span className="font-bold ml-1 text-gray-800">{selectedPlan.dailyTotals.carbs}g</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Protein:</span>
                    <span className="font-bold ml-1 text-gray-800">{selectedPlan.dailyTotals.protein}g</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Fat:</span>
                    <span className="font-bold ml-1 text-gray-800">{selectedPlan.dailyTotals.fat}g</span>
                  </div>
                </div>
              ) : null;
            })()}
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Calorie Goal
            </label>
            <select
              value={calorieGoal}
              onChange={(e) => setCalorieGoal(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="maintain">Maintain Weight (TDEE)</option>
              <option value="moderate">Moderate Weight Loss</option>
              <option value="aggressive">Aggressive Weight Loss</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of Meals/Snacks
            </label>
            <select
              value={numberOfMeals}
              onChange={(e) => setNumberOfMeals(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={3}>3 Meals</option>
              <option value={4}>3 Meals + 1 Snack</option>
              <option value={5}>3 Meals + 2 Snacks</option>
              <option value={6}>3 Meals + 3 Snacks</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meal Plan Option
            </label>
            <select
              value={selectedMealPlan}
              onChange={(e) => setSelectedMealPlan(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {meals && meals.length > 0 ? (
                meals
                  .filter((plan, index, self) => 
                    index === self.findIndex(p => p.planNumber === plan.planNumber)
                  )
                  .map((plan) => (
                    <option key={plan.planNumber} value={plan.planNumber}>
                      Meal Plan Option {plan.planNumber}
                    </option>
                  ))
              ) : (
                <option value={1}>No meal plans available</option>
              )}
            </select>
          </div>
        </div>
      </div>

      <AllergySelector 
        selectedAllergies={selectedAllergies}
        onAllergyChange={setSelectedAllergies}
      />

      <div className="space-y-8">
        {meals && meals.length > 0 ? (
          meals
            .filter((mealPlan) => mealPlan.planNumber === selectedMealPlan)
            .map((mealPlan) => (
              <div key={mealPlan.planNumber} className="border border-gray-300 rounded-lg p-6 bg-gray-50">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  Meal Plan Option {mealPlan.planNumber}
                </h3>
                
                <div className="space-y-4 mb-4">
                  {mealPlan.meals.map((meal) => (
                    <div key={meal.mealNumber} className="border border-gray-200 rounded-lg p-4 bg-white">
                      <h4 className="text-xl font-bold text-gray-800 mb-3">{meal.name}</h4>
            
            <div className="mb-3">
              <p className="text-sm font-medium text-gray-700 mb-2">Foods:</p>
              <ul className="list-disc list-inside space-y-1">
                {meal.foods.map((food, idx) => (
                  <li key={idx} className="text-gray-600">
                    {food.name} ({food.calories} cal)
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gray-50 p-3 rounded-md">
              <p className="text-sm font-medium text-gray-700 mb-1">Meal Totals:</p>
              <div className="grid grid-cols-4 gap-2 text-sm">
                <div>
                  <span className="text-gray-600">Calories:</span>
                  <span className="font-bold ml-1">{meal.totals.calories}</span>
                </div>
                <div>
                  <span className="text-gray-600">Carbs:</span>
                  <span className="font-bold ml-1">{meal.totals.carbs}g</span>
                </div>
                <div>
                  <span className="text-gray-600">Protein:</span>
                  <span className="font-bold ml-1">{meal.totals.protein}g</span>
                </div>
                <div>
                  <span className="text-gray-600">Fat:</span>
                  <span className="font-bold ml-1">{meal.totals.fat}g</span>
                </div>
              </div>
            </div>
          </div>
        ))}
                </div>
              </div>
            ))
        ) : (
          <div className="text-center p-8 text-gray-600">
            <p>Generating meal plans...</p>
          </div>
        )}
      </div>

      <p className="mt-6 text-xs text-gray-500">
        These are example meals only. Adjust portions and foods based on your preferences and consult a registered dietitian for personalized meal planning.
      </p>
    </div>
  );
}
