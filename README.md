# Charm RVA 🍀

An app that helps young adults in Richmond find events that match their interests.
CMSC 355, Group 06: Julia Nguyen, Kinza Nasar, Madhuri Murali, Danvi Bui, Niati Kottury, Mitha Rachamadugu.

Built with **Expo (React Native)**, so one codebase runs on **iPhone, Android, and the web**, and you can work on it from **Mac, Windows, or Linux**. No Xcode needed.

**Current milestone:** sign up / sign in flow (UC01) that leads to a welcome page.

---

## Running the app

### One-time setup

1. Install **Node.js LTS** from [nodejs.org](https://nodejs.org).
2. Install **VS Code** (or any editor).
3. Optional: install **Expo Go** on your phone ([iPhone](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)).

### Every time

Open a terminal in the project folder (in VS Code: **Terminal → New Terminal**), then:

```bash
npm install      # first time, and whenever package.json changes
npm start
```

A QR code and a menu appear in the terminal:

| To run it on… | Do this |
|---|---|
| **A web browser** (fastest) | Press **w** |
| **Your iPhone** | Open the Camera app and scan the QR code (opens in Expo Go) |
| **Your Android phone** | Open Expo Go and scan the QR code |

Your phone and computer need to be on the **same Wi-Fi**. On campus Wi-Fi that blocks this, run `npx expo start --tunnel` instead.

When you save a file, the app reloads by itself.

### Checking your code

```bash
npm run typecheck   # TypeScript errors
npm run lint        # code style
```

## What works right now

| Screen | Spec reference |
|---|---|
| Welcome screen with Sign Up / Sign In | UC01 PRO01 |
| Account type picker (User or Vendor) | UC01 step 2, PRO01 |
| User registration form (name, username, birthday, phone **or** email, password) | UC01 steps 4–6, PRO02 |
| Vendor organization form (org name, contact person, address, category, website) | UC01 A01, PRO03 |
| 6-digit verification code screen with resend + expiry timer | UC01 steps 7–9, A02, PRO02 |
| Sign in with username, email, or phone + password | — |
| Welcome page after sign up / sign in (vendors see "Unverified" status) | UC01 step 9, BR05 |

Rules that are enforced:

- **BR01** one account per phone number / email (and per username)
- **BR02** codes expire after 10 minutes
- **BR03** passwords need 8+ characters, a letter, a number, and a special character
- **BR04** minimum age is set to 13 for now in `src/lib/validator.ts` (`MINIMUM_AGE`). The team still needs to decide.
- **E01** invalid fields are highlighted with a message
- **E02** duplicate phone/email offers "Sign in instead"
- **E03** 5 wrong codes locks verification for 15 minutes

## Demo mode (important)

There's no backend or SMS/email service yet, so:

- The verification code is **shown on the screen** (and printed in the terminal / browser console).
- Accounts are saved **only on that device or browser**. Passwords are salted and hashed.
- A demo account already exists so test case TC-04 works:
  - username `rvagirl123`, password `Charm123!`
- On the first screen there's a **Reset demo data** link (development only) that wipes all accounts.

When we add a real backend (Firebase, Supabase, etc.), only `src/lib/auth.tsx` needs to change. The screens just call `beginSignup`, `resendCode`, `verify`, `signIn`, and `signOut`.

## Project layout

```
src/
├── app/                   Every file here is a screen (Expo Router)
│   ├── _layout.tsx        Navigation + which screens need you signed in
│   ├── index.tsx          Welcome screen (Sign Up / Sign In)
│   ├── account-type.tsx   User or Vendor
│   ├── signup.tsx         Registration form (both types)
│   ├── verify.tsx         6-digit code
│   ├── sign-in.tsx        Sign in
│   └── welcome.tsx        Page after signing in
├── components/
│   ├── CloverLogo.tsx     Four-leaf clover (SVG)
│   └── ui.tsx             Buttons, text fields, cards, banners
└── lib/
    ├── theme.ts           Sage green colors (change them here)
    ├── validator.ts       Input rules from UC01
    └── auth.tsx           Sign up, verification, sign in (demo/local)
assets/                    App icon, splash, favicon
```

To add a new screen, add a file to `src/app/`. For example, `src/app/survey.tsx` becomes the `/survey` route.

## Building a real app later

When it's time to put it on a phone without Expo Go, or submit to the App Store, use **EAS Build**. It builds in the cloud, so you still don't need a Mac:

```bash
npx eas-cli@latest build --platform ios       # or android
```

---

## Working as a team

Each teammate, once:

```bash
git clone https://github.com/julianguyen230/CharmRVA.git
cd CharmRVA
npm install
```

Or in GitHub Desktop: **File → Clone Repository** and pick `julianguyen230/CharmRVA`.

Every time you work on something, use a branch so you don't overwrite each other:

```bash
git checkout main
git pull                              # get everyone's latest work
git checkout -b filter-events         # name it after your task
# ...make your changes...
git add .
git commit -m "Add filter panel"
git push -u origin filter-events
```

Then open GitHub, click **Compare & pull request**, and have someone review it before merging into `main`.

In GitHub Desktop, do the same with **Current Branch → New Branch**, then **Commit**, **Publish branch**, and **Create Pull Request**.

`node_modules/` is in `.gitignore` on purpose. Never commit it. Everyone runs `npm install` instead.
