# 🐾 Pawfolio

A one-stop pet care & documentation app (Expo / React Native, Android-first). All data stays on the phone.

## Features
- **Smart scan (center button)** — on-device text reading (Google ML Kit, free & offline, no AI fees):
  - **Vet cards** → vaccines with given/next-due dates, deworming, flea/tick, weight
  - **Lab results** → blood work values + test kits (Ehrlichia, heartworm, parvo, FIV/FeLV…), then a plain-language report: normal/high/low, range bars, patterns (e.g. anemia + low platelets → tick disease), questions to ask the vet
  - **Prescriptions** → medicines, dose, SID/BID/TID schedule, duration → reminders; built-in medicine guide (50+ vet drugs) and Rx abbreviation decoder
  - Everything is shown on a review screen first so the owner can fix OCR mistakes
- **Free vs Pro** (`src/pro.js`): free = 2 pets + 3 smart scans/month; Pro = unlimited + lab history trends. Billing is stubbed for RevenueCat.
- **Onboarding**, raised Scan button, app icon, adaptive icon, splash, Play Store icon + feature graphic (`store-assets/`)
- **Multiple pets** — photo, breed, birthday (age + "human years"), microchip, registration, allergies, conditions, diet, insurance
- **Document vault** — scan vet cards (camera, gallery or PDF), lab results, X-rays, registration, receipts; multi-page, zoomable, shareable; photos attached to vaccines/visits/meds/expenses show up here too
- **Vaccinations** — PH presets (5-in-1, 6-in-1, Anti-Rabies, 4-in-1 for cats…), next-due dates with quick +3wks/+1mo/+1yr, reminders 7 days / 1 day / day-of, "record new dose" flow
- **Meds & preventives** — daily meds with dose times + "Given" checklist; deworming / flea & tick / heartworm on weekly–yearly cycles that auto-advance
- **Vet visits** — reason, diagnosis, treatment, cost, follow-up reminders, attached results
- **Weight tracker** with chart and trend
- **Daily care log** — one-tap Fed / Water / Walk / Potty / Meds / Play / Bath / Grooming / Vomit / Symptom / Treat / Note
- **Reminders** — one-off or daily / weekly / monthly / yearly (grooming, nail trims, buy food…)
- **Upcoming** — every due date across all pets, grouped Overdue / Today / This week / Later, plus birthdays 🎂
- **Spending** — expenses + vet costs in ₱ by month, category and pet, 6-month trend
- **Emergency** — 24/7 vets near me (Google Maps), one-tap call, medical summary per pet, warning signs, first aid
- **Food checker** — toxic / caution / safe foods
- **Care guides** — puppy & kitten vaccine timelines, deworming, heat safety, first-aid kit, typhoon prep
- **Pet ID share** & **Lost pet alert** text
- **Backup / restore** to a single JSON file (includes all document photos)

## Run locally
```bash
npm install
npx expo install --fix
npx expo start          # scan with Expo Go
```
Note: Smart scan needs the built APK — text recognition is a native module and does not run in Expo Go.

## Build the APK on GitHub
1. Push this folder to a GitHub repo (branch `main`).
2. The **Build Android APK** workflow runs automatically (or start it from the Actions tab).
3. Download the APK from the run's artifacts or the auto-created **Release**.

The release APK is signed with the default debug key, fine for personal installs. Make your own keystore before publishing to the Play Store.

## Structure
```
App.js                  navigation (tab bar + stack, Android back button)
src/store.js            data store (AsyncStorage) + notification sync
src/schemas.js          form definitions for every record type
src/screens/FormScreen  one generic add/edit form driven by schemas
src/notifications.js    reminder scheduling
src/agenda.js           due-date engine, vault & spending aggregation
src/screens/*           Home, Pets, Pet detail, Vault, Doc viewer, Care, More, Upcoming, Spending, Emergency, Food checker, Contacts, Guides, Settings
```

## Before publishing to Google Play
- Remove the "Unlock Pro (testing)" switch in Settings and connect RevenueCat (`react-native-purchases`) in `src/pro.js`.
- Create your own upload keystore (or use EAS Build) — the GitHub workflow signs with the debug key.
- Build an `.aab` instead of an `.apk` for Play (`./gradlew bundleRelease`).
- Privacy policy URL is required. Data safety: all data stays on the device; camera/photos used only for documents.
- Keep the "education only — not a diagnosis" wording on lab and medicine screens.
