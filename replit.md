# FrontLine Benefits - Comprehensive Resource App for Veterans & First Responders

## Overview
FrontLine Benefits is a comprehensive React Native/Expo mobile application to help U.S. military veterans AND first responders (firefighters, EMT, paramedics, law enforcement, dispatchers) find resources, access benefits, and connect with their communities. The app features a dark theme with black (#000000) background and deep blue-to-red gradient headers (#001F3F→#7f1d1d), user authentication with persistent accounts via PostgreSQL backend, dual identity support (users can be Veterans, First Responders, or both), a database of 1,080+ veteran facilities, 200+ benefits, community forum, biometric authentication (Face ID/Fingerprint), and First Responder-specific features.

**App Tagline:** Find help. Faster.

## Recent Changes
- **October 28, 2025 - CRITICAL BUG FIX**: Fixed Dispatch tab showing empty
  - Converted TypeScript files (storage.ts, schema.ts) to JavaScript (storage.js, schema.js) for compatibility
  - Backend was loading outdated .js files that didn't have new tables/functions
  - Now all 14 First Responder resources display correctly in Dispatch tab
  - API endpoint `/api/resources` working correctly
  - Database filtering properly handles nationwide resources (null eligibleStates)
  
- **October 28, 2025**: First Responder expansion complete
  - Added 5 new screens: Dispatch, Beacon, Locker, Run Cards, Family Base
  - Quick access cards in Dispatch for easy navigation to all FR features
  - Seeded database with 14 First Responder resources covering all roles and categories
  - Fixed drizzle.config.ts and successfully pushed schema creating all missing tables
  - Restructured navigation to 6 tabs: Find, Dispatch, Map, Benefits, Community, Profile
  - Restored original veteran facility search (Find tab with ResourcesStack) and Map tab
  - Dispatch shows all resources by default, filters when profile exists

- **October 24, 2025**: Initial project setup
  - Created React Native Expo app with authentication
  - Set up PostgreSQL backend with Drizzle ORM
  - Implemented user authentication with JWT
  - Created dark theme UI with gradient headers

## Project Architecture

### Tech Stack
- **Frontend**: React Native with Expo (JavaScript/JSX)
- **Navigation**: React Navigation (Bottom Tabs + Native Stack)
- **UI Library**: React Native Paper
- **Backend**: Node.js/Express
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT tokens with biometric support
- **Maps**: React Native Maps with Expo Location

### Project Structure
```
OneVeteran/
├── App.js                      # Main entry with navigation setup
├── screens/
│   ├── SignInScreen.js         # Authentication
│   ├── SignUpScreen.js
│   ├── ProfileScreen.js        # Dual identity profile (Veteran + First Responder)
│   ├── FindScreen.js           # Veteran facility search
│   ├── ResourcesScreen.js      # Facility search results
│   ├── ResultsScreen.js        # Filtered facility list
│   ├── DispatchScreen.js       # First Responder resources feed
│   ├── BeaconScreen.js         # Crisis support for First Responders
│   ├── LockerScreen.js         # Incident documentation
│   ├── RunCardsScreen.js       # Application tracking
│   ├── FamilyBaseScreen.js     # Family resources
│   ├── MapScreen.js            # Interactive map
│   ├── BenefitsScreen.js       # Benefits information
│   └── CommunityScreen.js      # Community forum
├── context/
│   └── AuthContext.js          # Authentication state management
├── data/
│   └── facilities.json         # 1080+ veteran facilities
└── server/
    ├── index.js                # Express API server
    ├── storage.js              # Database operations (JavaScript)
    ├── storage.ts              # Database operations (TypeScript source)
    └── seed-resources.ts       # First Responder resource seeder
shared/
├── schema.js                   # Drizzle ORM schema (JavaScript)
└── schema.ts                   # Drizzle ORM schema (TypeScript source)
```

### Core Features
1. **Dual Identity Support**: Users can be Veterans, First Responders, or both
2. **Veteran Resources**: 1,080+ facilities searchable by location, state, type
3. **First Responder Resources**: 14 resources filtered by role, state, family eligibility
4. **Dispatch Feed**: Personalized resource feed with quick access to all FR features
5. **Beacon**: Crisis support system for First Responders
6. **Locker**: Document and track exposure incidents
7. **Run Cards**: Track benefit/resource applications step-by-step
8. **Family Base**: Resources for First Responder families
9. **Interactive Map**: Shows facilities with markers
10. **Community Forum**: Connect with other veterans and first responders
11. **Biometric Auth**: Face ID/Fingerprint support
12. **Benefits Database**: 200+ veteran benefits

### Navigation Structure (6 Tabs)
1. **Find Tab** → Veteran facility search (ResourcesStack: FindScreen → ResourcesScreen → ResultsScreen)
2. **Dispatch Tab** → First Responder feed (DispatchStack: DispatchMain → Beacon, Locker, Run Cards, Family Base)
3. **Map Tab** → Interactive map
4. **Benefits Tab** → Benefits information
5. **Community Tab** → Forum
6. **Profile Tab** → User profile with dual identity

### Database Schema
- **users**: Authentication and basic user info
- **profiles**: Dual identity (veteran + first responder info)
- **resources**: First Responder resources with role/state filtering
- **run_cards**: Application tracking
- **locker_entries**: Incident documentation
- **chat_messages**: Community forum

### Design System
- **Background**: Black (#000000)
- **Gradient Headers**: Deep Blue (#001F3F) to Red (#7f1d1d)
- **Text on Black**: White (#FFFFFF)
- **Cards**: Dark gray (#0D0D0D) with subtle borders (#1A1A1A)
- **Accent**: Red (#DC2626)
- **Typography**: White text for maximum readability on black backgrounds

### API Endpoints
- POST `/api/signup` - User registration
- POST `/api/signin` - User login
- GET `/api/profile` - Get user profile
- PUT `/api/profile` - Update profile
- GET `/api/resources` - Search First Responder resources (filters: roles, states, familyEligible)
- GET `/api/run-cards` - Get user's run cards
- POST `/api/run-cards` - Create run card
- PUT `/api/run-cards/:id` - Update run card
- GET `/api/locker` - Get locker entries
- POST `/api/locker` - Create locker entry

### Key Dependencies
- @react-navigation/native, @react-navigation/bottom-tabs, @react-navigation/native-stack
- react-native-paper
- react-native-maps
- expo-local-authentication (biometric auth)
- express, cors, jsonwebtoken, bcryptjs
- drizzle-orm, @neondatabase/serverless
- pg, drizzle-kit

## User Preferences
- Dark theme (black background, white text)
- Deep blue-to-red gradient headers for visual impact
- Card-style sections with subtle borders
- Focus on ease of use for veterans and first responders
- Quick access to crisis support
- Comprehensive resource coverage for both audiences

## Development Notes
- **IMPORTANT**: Backend uses JavaScript (.js files), not TypeScript
- storage.js and schema.js are the active files (storage.ts and schema.ts are TypeScript sources)
- Database migrations via `npm run db:push` (use --force if data loss warnings)
- API server runs on port 3001
- Expo web server runs on port 5000
- Resources filter by role (Firefighter, EMT, Paramedic, Law Enforcement, Dispatcher)
- Nationwide resources have null eligibleStates (handled by filter logic)
- Smart filtering: shows all resources if no profile, filters when profile exists

## Recent Bug Fixes
1. **Dispatch Tab Empty Issue (Oct 28)**: Converted TypeScript files to JavaScript. Backend was loading old .js files missing new functions/tables. Fixed by properly converting storage.ts→storage.js and schema.ts→schema.js.
2. **Database Filtering**: Fixed nationwide resource handling with `eligibleStates IS NULL OR eligibleStates && states` logic
3. **Column Naming**: Database uses snake_case, schema uses camelCase with proper column mapping
