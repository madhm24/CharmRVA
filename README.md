# Charm RVA 🍀

An app that helps young adults in Richmond find events that match their interests.
CMSC 355, Group 06: Julia Nguyen, Kinza Nasar, Madhuri Murali, Danvi Bui, Niati Kottury, Mitha Rachamadugu.

Built with **Expo (React Native)**, so one codebase runs on **iPhone, Android, and the web**, and you can work on it from **Mac, Windows, or Linux**. No Xcode needed.

**Current milestone:** Instagram-style main app with an Explore feed, bottom tab bar, event pages, and a working "Post an Event" flow (Sprint 2 UC01, test cases TC-01 to TC-04).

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
| After signing in you land on **Explore** (see below) | — |

### Main app (Sprint 2)

Bottom tab bar, Instagram-style:

| Tab | Icon | What it does |
|---|---|---|
| **Explore** (home) | 🍀 clover | Upcoming public events as cards, 2 per row. Search bar + category filters. Tap a card to open the full event page. |
| **Upcoming** | 🎟 ticket | Events you tapped **Attend** on. |
| **Create/Host** | ➕ big middle button | Host dashboard: **Post an Event** + your drafts. Only verified vendors can post (BR01). |
| **Your Events** | ⭐ star | Events you host (Published / Draft) and events you starred. |
| **Profile** | 👤 person | Account info, sign out, reset demo data. |

Event page: picture, title, location, date, start/end time, ticket price, capacity (spots left), image name, description, category, plus **Attend** and a ⭐ save button.

**Post an Event (Sprint 2 UC01 Vendor Posts an Event):**

| Step | What happens |
|---|---|
| 1–2 | Create/Host tab → **Post an Event** opens the form (PRO01) |
| 3–4 | Title, description, category, date, start/end time, location, price, capacity, optional image |
| 5–6 | **Preview** validates everything, then shows the listing exactly as customers will see it (PRO02) |
| 7 | **Publish Event**, or **Edit** to go back with everything kept (A02) |
| 8–9 | Saved as **Published**, linked to the host, confirmation screen with a link to the listing + confirmation email (printed to the console, no email service yet) |
| A01 | **Save as Draft** saves without full validation. Drafts show on the dashboard with **Continue** |
| E01 | Every bad field is outlined in red, with a list of all errors above the buttons |
| E02 | Images must be JPG or PNG, max 5 MB (BR04), otherwise an error explains why |

Rules enforced on the form (`validateEvent` in `src/lib/events.tsx`):

- **BR02** date + start time must be in the future; end time must be after start time; length 30 minutes to 100 hours
- **BR03** title, description, category, date, times, location, capacity required; blank price = free
- **BR05 / TC-04** a host can't publish the same title on the same date twice. The message says to contact the team (`SUPPORT_EMAIL` in `src/lib/events.tsx`, replace it with the real address)
- **TC-02** location must be a street address like `500 E Broad St, Richmond, VA 23219` (number, street, city, 2-letter state, ZIP)
- Data description limits: title 100, description 2000, location 150, price up to $999.99, capacity up to 99999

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
- Events, RSVPs, and drafts are also saved only on that device or browser.
- Two demo accounts already exist (password for both: `Charm123!`):
  - `rvahost`: **verified host (vendor)**. Owns the 4 mock events (Hackathon, Wine Tasting, Swapmeet RVA, Farmers Market). Use this for the event test cases.
  - `rvagirl123`: regular user (sign-up test case: username already taken).
- New vendor accounts start **Unverified**. Since there's no admin screen yet, the Create/Host tab has a **Verify my account (demo)** button.
- **Reset demo data** (Profile tab, or the first screen in development) wipes everything and restores the demo accounts and mock events.

### Demoing the Sprint 2 test cases

Sign in as `rvahost` / `Charm123!`, tap the big **+**, then **Post an Event**. Sample images for the uploads are in `demo-images/`.

| Test | Enter | Expected |
|---|---|---|
| TC-01 | Richmond Flea Market values, image `flea_market.jpg` → Preview → Publish Event | "Event published!" screen; event shows in Explore search and Your Events |
| TC-02 | Location `asdf123!!` → Preview | "Please enter a valid location" |
| TC-03 | Start `11:00 AM`, end `8:00 AM` → Preview | "Please enter a valid time" |
| TC-04 | Hackathon, 03/06/2027 → Preview | "This event already exists… contact the Charm RVA team" |
| E02 | Upload `demo-images/not_supported.gif` or `too_big_photo.png` | Image rejected with the allowed formats and size |

Note: TC-02's sample date (02/14/2026) is already in the past, so the app also shows a date error next to the location error. Change it to 02/14/2027 to see only the location error.

When we add a real backend (Firebase, Supabase, etc.), only `src/lib/auth.tsx` and `src/lib/events.tsx` need to change. The screens just call functions like `signIn`, `saveDraft`, `publish`, and `toggleRsvp`.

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
│   ├── (tabs)/            The bottom tab bar (signed in)
│   │   ├── _layout.tsx    Tab bar with the big + button
│   │   ├── explore.tsx    Home feed: event cards, search, filters
│   │   ├── attending.tsx  Upcoming (events you're attending)
│   │   ├── host.tsx       Host dashboard: Post an Event + drafts
│   │   ├── my-events.tsx  Your Events (hosting + saved)
│   │   └── profile.tsx    Profile / settings
│   ├── event/[id].tsx     Full event page (tap a card)
│   ├── post-event.tsx     Event form + Preview (UC01)
│   └── published/[id].tsx Confirmation after publishing
├── components/
│   ├── CloverLogo.tsx     Four-leaf clover (SVG)
│   ├── icons.tsx          Tab bar icons (clover, ticket, plus, star, person)
│   ├── events.tsx         Event card, 2-column grid, event details card
│   └── ui.tsx             Buttons, text fields, cards, banners
└── lib/
    ├── theme.ts           Sage green colors (change them here)
    ├── validator.ts       Input rules from sign-up UC01
    ├── auth.tsx           Sign up, verification, sign in (demo/local)
    └── events.tsx         Events, mock events, validation, RSVPs (demo/local)
assets/                    App icon, splash, favicon, events/ (mock event pictures)
demo-images/               Sample files to upload during the test-case demo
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
