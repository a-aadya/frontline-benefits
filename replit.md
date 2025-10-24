# OneVeteran - Mobile App for Veterans

## Overview
OneVeteran is a React Native mobile application built with Expo that helps U.S. military veterans quickly find and connect to verified resources, benefits, and services. The app provides a clean, accessible interface for veterans to discover healthcare, housing, job training, education, financial assistance, and mental health programs.

**App Tagline:** Find help. Faster.

## Recent Changes
- **October 24, 2025**: Initial project setup
  - Created React Native Expo app with blank template
  - Installed all required dependencies (React Navigation, React Native Paper, AsyncStorage, Maps)
  - Created comprehensive resources.json with 50 veteran resources across all U.S. states
  - Built all screens: QuestionnaireScreen, ResultsScreen, MapScreen, BookmarksScreen
  - Created ResourceCard and CrisisButton components
  - Set up navigation with bottom tabs (Home, Map, Saved)
  - Applied navy blue (#1E3A8A) and red (#B91C1C) color scheme

## Project Architecture

### Tech Stack
- **Framework**: React Native with Expo
- **Navigation**: React Navigation (Bottom Tabs + Native Stack)
- **UI Library**: React Native Paper
- **Storage**: AsyncStorage for bookmarks
- **Maps**: React Native Maps with Expo Location

### Project Structure
```
OneVeteran/
├── App.js                  # Main entry with navigation setup
├── data/
│   └── resources.json      # 50 veteran resources across all categories
├── screens/
│   ├── QuestionnaireScreen.js   # Onboarding/intake form
│   ├── ResultsScreen.js         # Filtered resource list
│   ├── MapScreen.js             # Google Maps with facilities
│   └── BookmarksScreen.js       # Saved resources
├── components/
│   ├── ResourceCard.js          # Resource display card
│   └── CrisisButton.js          # Crisis line FAB
└── assets/                 # App icons and images
```

### Core Features
1. **Onboarding Questionnaire**: Collects name, location, and areas of need (healthcare, housing, job training, education, mental health, financial support)
2. **Resource Matching**: Filters and displays resources based on user selections and location
3. **Interactive Map**: Shows VA clinics and veteran centers across U.S. with Google Maps integration
4. **Bookmarks**: Save favorite resources with AsyncStorage persistence
5. **Crisis Help Button**: Floating action button on all screens for quick access to Veterans Crisis Line (988)
6. **Click-to-Call & Website Links**: Direct phone dialer and browser integration

### Data Structure
The resources.json file contains 50 resources with:
- Categories: healthcare, housing, job_training, education, mental_health, financial
- Coverage: National programs + facilities from all U.S. states
- Fields: id, name, phone, website, location, description, address (optional), latitude/longitude (for map)

### Design System
- **Primary Color**: Navy Blue (#1E3A8A)
- **Secondary Color**: Red (#B91C1C)
- **Background**: Light Gray (#F5F5F5)
- **Surface**: White (#FFFFFF)
- **Typography**: Large, legible sans-serif fonts
- **Accessibility**: Large tap targets, high contrast, rounded buttons

### Navigation Flow
1. Home Tab → Questionnaire → Results (with back navigation)
2. Map Tab → Interactive map with facility markers
3. Saved Tab → Bookmarked resources

### Key Dependencies
- @react-navigation/native
- @react-navigation/bottom-tabs
- @react-navigation/native-stack
- react-native-paper
- react-native-maps
- @react-native-async-storage/async-storage
- expo-linking
- expo-location

## User Preferences
- Clean, modern, accessible design
- Navy blue and red color scheme for patriotic feel
- Focus on ease of use for veterans
- Quick access to crisis support
- Comprehensive resource coverage across all states

## Development Notes
- Built to run in Expo Go without errors
- Uses static local JSON data (no backend required)
- Click-to-call functionality opens native dialer
- Website links open in device browser
- Crisis button appears on all main screens
- AsyncStorage provides offline bookmark persistence
