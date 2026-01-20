
---

# TDEE & Lifestyle Guide Web Application

## Environment
- **AI Agent**: Claude Code (via Cursor IDE)
- **Workflow**: Agentic coding with Claude handling implementation

## Project Overview

Build a web application that helps users understand their caloric needs and provides **example-based guidance** (not prescriptive protocols) for nutrition and exercise.

## Tech Stack (Recommended)

```
Frontend: React + Vite + Tailwind CSS
Backend: Node.js + Express (or serverless functions)
Database: SQLite (local) or JSON files for MVP
Deployment: Vercel or Netlify
```

*Adjust based on your preferences—let Claude know if you want a different stack.*

## Core Features

### 1. TDEE Calculator
- Mifflin-St Jeor formula (more accurate for modern populations)
- Inputs: age, weight (lbs/kg toggle), height (in/cm toggle), biological sex, activity level (sedentary → very active)
- Outputs: 
  - Maintenance calories
  - Suggested deficit for weight loss (250-500 cal/day)

### 2. Example Meal Ideas Generator
- **Macro split**: 40C / 30P / 30F
- Filter by user-provided allergies (nuts, dairy, gluten, shellfish, eggs, soy, etc.)
- Display 3-5 example meals per day that hit macro/calorie targets
- Show macro breakdown per meal

### 3. Cardiovascular Exercise Suggestions
- Input: age + fitness level (beginner/intermediate/advanced)
- Output: appropriate exercise types with estimated calorie burn
- Use MET values for calculations

## File Structure

```
/src
  /components
    TDEECalculator.jsx
    MealIdeas.jsx
    ExerciseSuggestions.jsx
    AllergySelector.jsx
    DisclaimerBanner.jsx
  /data
    foods.json          # food items with macros + allergen tags
    exercises.json      # exercise types with MET values
  /utils
    calculations.js     # TDEE, macro, calorie burn formulas
  App.jsx
  index.css
```

## Disclaimers (Required)

Display prominently on all result screens:

> "These are examples only—not official meal plans, medical advice, or exercise prescriptions. Consult a healthcare provider or registered dietitian before making changes to your diet or exercise routine."

## Implementation Notes

- No authentication needed (stateless)
- Mobile-responsive design
- All calculations client-side for MVP
- Cite formula sources in a footer or info modal

## Commands for Claude Code

Start with:
```
Create the project structure and install dependencies for a React + Vite + Tailwind application
```

Then:
```
Implement the TDEE calculator component using Mifflin-St Jeor formula
```

Then:
```
Create the food database JSON with common foods, macros, and allergen tags
```

Continue feature by feature.

---

**Copy this entire markdown into a new file (e.g., `PROJECT_SPEC.md`) in your project root, then reference it when prompting Claude Code in Cursor.**