# Charm RVA 🍀

An iOS app that helps young adults in Richmond find events that match their interests.
CMSC 355, Group 06: Julia Nguyen, Kinza Nasar, Madhuri Murali, Danvi Bui, Niati Kottury, Mitha Rachamadugu.

**Current milestone:** sign up / sign in flow (UC01) that leads to a welcome page.

---

## Running the app

You need a Mac with **Xcode 16 or newer** (free on the Mac App Store).

1. Open `CharmRVA.xcodeproj` (double-click it).
2. At the top of Xcode, pick a simulator, like **iPhone 16**.
3. Press **⌘R** (or the ▶ button).

To run on your own iPhone: select the **CharmRVA** target → **Signing & Capabilities** → pick your Apple ID under **Team**. If Xcode says the bundle ID is taken, change `edu.vcu.cmsc355.charmrva` to something unique like `edu.vcu.cmsc355.charmrva.yourname`.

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
- **BR04** minimum age is set to 13 for now in `Validator.minimumAge` (team still needs to decide)
- **E01** invalid fields are highlighted with a message
- **E02** duplicate phone/email offers "Sign in instead"
- **E03** 5 wrong codes locks verification for 15 minutes

## Demo mode (important)

There's no backend or SMS/email service yet, so:

- The verification code is **shown on the screen** (and printed in Xcode's console).
- Accounts are saved **only on that device/simulator** (in UserDefaults). Passwords are salted and hashed.
- A demo account already exists so test case TC-04 works:
  - username `rvagirl123`, password `Charm123!`
- On the first screen there's a **Reset demo data** button (debug builds only) that wipes all accounts.

When we add a real backend (Firebase, Supabase, etc.), only `Services/AuthService.swift` needs to change. The screens just call `beginSignup`, `resendCode`, `verify`, `signIn`, and `signOut`.

## Project layout

```
CharmRVA/
├── CharmRVAApp.swift        App entry, navigation routes, RootView
├── Design/
│   ├── Theme.swift          Sage green colors (change them here)
│   ├── CloverLogo.swift     Four-leaf clover drawn in code
│   └── Components.swift     Text fields, buttons, cards, banners
├── Models/Account.swift     Account, Organization, SignupDraft
├── Services/
│   ├── Validator.swift      Input rules from UC01
│   └── AuthService.swift    Sign up, verification, sign in (demo/local)
├── Views/                   One file per screen
└── Assets.xcassets          App icon + accent color
```

Any new `.swift` file you drop into the `CharmRVA` folder shows up in Xcode automatically.

---

## Putting this on GitHub (first time, one person does this)

### Option A: Terminal

1. Go to [github.com/new](https://github.com/new).
   - Name it `CharmRVA`.
   - **Don't** check "Add a README" or ".gitignore" (we already have them).
   - Click **Create repository** and copy the URL it shows (looks like `https://github.com/YOUR-USERNAME/CharmRVA.git`).
2. Open Terminal and go into this folder (the one with this README):
   ```bash
   cd path/to/CharmRVA
   ```
   Tip: type `cd ` and drag the folder into the Terminal window.
3. Run these one at a time:
   ```bash
   git init
   git add .
   git commit -m "Sign up / sign in flow with welcome page"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/CharmRVA.git
   git push -u origin main
   ```
4. If it asks for a password, GitHub wants a **personal access token**, not your normal password. The easiest fix is to install the GitHub CLI and log in once:
   ```bash
   brew install gh
   gh auth login
   ```
   Then run `git push -u origin main` again.

### Option B: GitHub Desktop (no terminal)

1. Install [GitHub Desktop](https://desktop.github.com) and sign in.
2. **File → Add Local Repository…** → choose this folder. When it says it's not a repository, click **create a repository**.
3. Write a summary like "Sign up / sign in flow" and click **Commit to main**.
4. Click **Publish repository**. Uncheck "Keep this code private" if the class needs it public.

### Add your teammates

On GitHub: repo → **Settings → Collaborators → Add people**, then enter each person's GitHub username.

## Working as a team

Each teammate, once:

```bash
git clone https://github.com/YOUR-USERNAME/CharmRVA.git
cd CharmRVA
open CharmRVA.xcodeproj
```

Every time you work on something, use a branch so you don't overwrite each other:

```bash
git checkout main
git pull                              # get everyone's latest work
git checkout -b filter-events         # name it after your task
# ...make your changes in Xcode...
git add .
git commit -m "Add filter panel"
git push -u origin filter-events
```

Then open GitHub, click **Compare & pull request**, and have someone review it before merging into `main`.

Tip: try not to have two people editing the same file at once. Xcode project files are the most likely to cause merge conflicts, and since this project uses folder syncing, adding new files won't touch `project.pbxproj`.
