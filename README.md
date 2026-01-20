# TDEE & Lifestyle Guide

A web application that helps users understand their caloric needs and provides example-based guidance for nutrition and exercise.

## Features

- **TDEE Calculator**: Calculate Total Daily Energy Expenditure using the Mifflin-St Jeor formula
- **Meal Ideas Generator**: Get example meal suggestions based on your caloric needs and dietary restrictions
- **Exercise Suggestions**: Find appropriate cardiovascular exercises with calorie burn estimates

## Tech Stack

- React + Vite
- Tailwind CSS
- Client-side calculations (no backend required)

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

## Project Structure

```
/src
  /components
    TDEECalculator.jsx      # TDEE calculation component
    MealIdeas.jsx           # Meal suggestions generator
    ExerciseSuggestions.jsx # Exercise recommendations
    AllergySelector.jsx     # Dietary restriction selector
    DisclaimerBanner.jsx    # Required disclaimer component
  /data
    foods.json              # Food database with macros and allergens
    exercises.json          # Exercise database with MET values
  /utils
    calculations.js         # TDEE, macro, and calorie burn formulas
  App.jsx                   # Main application component
```

## Formula Sources

- **TDEE**: Mifflin-St Jeor Equation (Mifflin et al., 1990)
- **Calorie Burn**: MET values from Compendium of Physical Activities (Ainsworth et al., 2011)

## Disclaimer

These are examples only—not official meal plans, medical advice, or exercise prescriptions. Consult a healthcare provider or registered dietitian before making changes to your diet or exercise routine.

## License

MIT
