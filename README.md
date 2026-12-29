# NeuroFlip Arena

> **IWT Assignment–2** — Interactive Browser Memory Card Matching Game  
> Built with **pure HTML5, CSS3, and Vanilla ES6+ JavaScript** (zero frameworks, zero CDNs, 100% offline-ready).

---

## 1. Concept & Objective

**NeuroFlip Arena** is a modern, glassmorphic cyber-arcade memory matching game designed to sharpen short-term visual recall, pattern recognition, and reaction speed. Players flip two cards per turn to uncover matching pairs of custom vector icons, build consecutive **streak combo multipliers (`x1` to `x5`)**, earn **1–3 star ratings**, and compete for the **Top 5 local leaderboard** across three difficulty tiers—either at a relaxed pace in **Classic Mode** or against a ticking countdown clock in **Time Attack Mode**.

Every asset—36 distinct inline SVG icons, procedural Web Audio API sound effects, geometric card backs, CSS animations, and the HTML5 `<canvas>` confetti engine—is generated locally in the browser with **no external links or dependencies**.

---

## 2. Folder Structure

```text
.
├── index.html   # Semantic HTML5 markup, ARIA labels, screens & accessible modals
├── style.css    # CSS custom properties, dark/light themes, 3D card flip & responsive grid
├── script.js    # Modular ES6+ engine (SVGs, Fisher–Yates, validation, audio, canvas, storage)
└── README.md    # Assignment documentation, rules, checklist & deployment instructions
```

---

## 3. Feature List

### Screens & User Flow
- **Header Bar:** Logo, tagline, Leaderboard modal trigger, Rules/How to Play modal trigger, Sound Mute/Unmute toggle, and Dark/Light Theme toggle (theme & mute persist in `localStorage`).
- **Setup & Configuration View:** Player Name input, Difficulty/Grid Size selector (`4×3` Easy, `4×4` Medium, `6×4` Hard), Theme Pack selector with miniature previews, Game Mode selector (Classic / Time Attack), dynamic Time Limit input, **Start Game** CTA, and **View High Scores** preview button.
- **Active Gameplay Screen:**
  - Live HUD displaying Player Name, Score (with pop animation & floating `+`/`-` delta), Combo badge (`x1`–`x5`), Moves, Pairs (`X / Y`), and Timer (turns **amber** under 30% remaining time and **pulsing red** under 10s in Time Attack, accompanied by a progress bar).
  - Action Bar with **Peek / Hint** (2 charges/round, reveals unmatched cards for 1.5s at `-50` pts), **Pause / Resume** (freezes timer and blurs grid to prevent cheating), **Restart** (inline in-app confirmation if mid-game), and **New Setup**.
- **Result Modal:** Outcome icon & title, **1–3 Star Rating**, Final Score (with Time Attack bonus note), Moves, Accuracy %, Time Elapsed/Remaining, Max Combo Streak, Pairs Matched, **"New Personal Best!"** badge, and pure HTML5 `<canvas>` confetti burst on victory.
- **Leaderboard Modal (`localStorage`):** Filterable tabs by Difficulty (`Easy`, `Medium`, `Hard`) showing the Top 5 scores per difficulty with Rank, Player Name, Mode, Score, Accuracy %, and Time. Includes an **in-app inline confirmation bar** for Clear Leaderboard (zero native `alert()`, `confirm()`, or `prompt()` popups).

### Visual Icon Packs (36 Original Inline SVGs)
- **Tech & Code:** Microchip, Debug Bug, Terminal, Padlock, Database, Wi-Fi Signal, Lightning, Code Braces, Cyber Shield, Satellite, Gear, Rocket.
- **Space Odyssey:** Ringed Planet, Comet, Crescent Moon, Polar Star, Telescope, UFO, Astronaut Helmet, Nebula, Orbit System, Solar Eclipse, Space Crystal, Spiral Galaxy.
- **Retro Arcade:** Joystick, Arcade Sword, Health Potion, Royal Crown, Gem Diamond, Lucky Die, Extra Life Heart, Retro Bomb, Dungeon Key, Champion Trophy, Power Flame, Pixel Ghost.

### Technical Highlights (Great for Viva Discussion)
- **Fisher–Yates Shuffle** (`fisherYatesShuffle()`): unbiased $O(n)$ randomization for both icon selection and full deck ordering every round.
- **Robust State Locking:** `isBoardLocked`, `isPeeking`, `isPaused`, `isGameOver`, and `hasTimerStarted` prevent rapid-click glitches, double-clicking the same open card, clicking matched cards, or racing the timeout on the winning flip.
- **Scoring Formula:**
  - Base match reward: **`+100`** points
  - Combo multiplier: consecutive matches increment streak up to **`x5`** (`+100` → `+500`); mismatch resets streak to `0` (`x1`)
  - Mismatch penalty: **`-10`** points (floored at `0`)
  - Peek / Hint cost: **`-50`** points (floored at `0`)
  - Time Attack win bonus: **`+5`** points per remaining second
- **Star Rating Criteria (On Win):**
  - **3 Stars:** Accuracy ≥ 65% with fast pace (≤ par time in Classic or ≥ 25% time left in Time Attack), or accuracy ≥ 80% (Classic) / ≥ 75% (Time Attack).
  - **2 Stars:** Accuracy ≥ 45% or steady pace within the bonus window.
  - **1 Star:** Any other completed win.
- **Web Audio API Synthesizer:** Generates click, flip, streak-scaled rising match chime, mismatch buzz, hint arpeggio, validation error, victory fanfare, and time-up tones procedurally with safe `AudioContext` guards.
- **Full Keyboard Accessibility & Focus Management:** `Tab` navigation, `Enter` / `Space` to flip focused card, `P` to pause/resume, `R` to restart, `Escape` to close modals, modal focus trapping, high-contrast `:focus-visible` outlines, and dynamic `aria-label` updates that never spoil face-down card icons.
- **Responsive Design:** Adapts cleanly across desktop (`1280px+`, including compact `720p` laptop heights), tablet (`768px`), and mobile (`360px+`) using CSS Grid and `aspect-ratio` with zero horizontal overflow.

---

## 4. Strict Input Validation & Security Rules

Validation runs both in **real time** (`input` / `blur`) and on **form submission**, showing inline error alerts (`role="alert"`), setting `aria-invalid="true"`, highlighting the input border in rose red, replaying a shake animation, and focusing the first invalid field while blocking game start.

| Field | Rule | Behavior on Invalid Input |
| :--- | :--- | :--- |
| **Player Name** | Required; cannot be empty or whitespace-only. | Inline error; blocks start. |
| **Player Name** | Automatically trims leading/trailing spaces on `blur` and `submit`. | Normalized value shown cleanly in input. |
| **Player Name** | Length must be **2 to 20 characters**. | Specific min/max length error message. |
| **Player Name** | Matches `/^[a-zA-Z0-9]+( [a-zA-Z0-9]+)*$/` (letters, numbers, single spaces only). | Rejects special symbols, double spaces, and HTML tags (e.g. `<script>`). |
| **XSS Prevention** | Player names are always written with `textContent` (never `innerHTML`). | Safely neutralizes script/markup injection everywhere. |
| **Time Limit** *(Time Attack only)* | Whole integer only (`/^-?\d+$/`, plus `validity.badInput` check). | Rejects decimals (`45.5`), letters, scientific notation (`1e2`), blanks, and negatives. |
| **Time Limit** *(Time Attack only)* | Range: **`30` to `300` seconds**. | Auto-presets `45` (Easy), `60` (Medium), `90` (Hard) when difficulty changes. |

---

## 5. Run Locally

No build tools, package managers, or internet connection are required:

1. Download or clone the folder containing `index.html`, `style.css`, `script.js`, and `README.md`.
2. Double-click **`index.html`** to open it directly in any modern browser (Chrome, Edge, Firefox, Safari).
3. *(Optional)* Serve via VS Code **Live Server** or Python:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.

---

## 6. Screenshot Checklist (For Assignment Report)

Capture these screenshots for a complete IWT Assignment–2 submission:

- [ ] **Landing / Setup Screen (Dark Mode):** Showing Player Name, Difficulty, Theme Pack previews, and Game Mode cards.
- [ ] **Landing Screen (Light Mode):** Showing frosted porcelain theme contrast after clicking the theme toggle.
- [ ] **Validation Error States:**
  - [ ] Empty name, 1-char name, and `<script>` symbol input showing red border & inline `role="alert"` message.
  - [ ] Time Attack mode rejecting invalid values (`10`, `500`, `45.5`, blank).
- [ ] **Active Gameplay (`4×4` Medium & `6×4` Hard):** Cards mid-flip, emerald matched pair, amber/violet combo badge (`x2`–`x5`), and live HUD.
- [ ] **Time Attack Urgency State:** Timer pulsing red under `10s` with slim progress bar.
- [ ] **Paused State:** Blurred card grid with frosted overlay & Resume button.
- [ ] **Victory Result Modal:** Showing Stars, Final Score, Accuracy %, Max Combo, **"New Personal Best!"** badge, and canvas confetti burst.
- [ ] **Leaderboard Modal:** Populated Top 5 entries across tabs + inline Clear Leaderboard confirmation bar.
- [ ] **Mobile Responsive View (~375px width):** Showing clean card proportions with zero horizontal scrollbar.

---

## 7. Live Deployment Guide

### Option A: GitHub Pages (Free & Permanent)
1. Create a new public repository on GitHub named `neuroflip-arena`.
2. Upload **`index.html`**, **`style.css`**, **`script.js`**, and **`README.md`** to the root of the `main` branch (via web upload or `git push`).
3. Open **Settings → Pages** in your repository.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**.
5. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. Wait ~30–60 seconds and open your live URL:  
   `https://<your-username>.github.io/neuroflip-arena/`

### Option B: Netlify Drop (Fastest — Zero Git Required)
1. Create a clean folder containing only `index.html`, `style.css`, `script.js`, and `README.md`.
2. Visit [https://app.netlify.com/drop](https://app.netlify.com/drop) and sign in (free account).
3. Drag and drop your project folder directly onto the upload zone.
4. Netlify deploys instantaneously and gives you a live HTTPS URL (e.g., `https://neuroflip-arena.netlify.app`, customizable under **Site configuration → Change site name**).

---

## 8. Browser Verification Checklist

1. Empty name, 1-character name, double spaces, and `<script>` input trigger inline errors and block start.
2. Time Attack rejects `10`, `500`, `45.5`, `-30`, and blank values; switching difficulty updates default (`45` / `60` / `90`).
3. Rapidly clicking 4 cards never flips more than 2 cards or corrupts `flippedCards`.
4. Double-clicking an open card or clicking a matched card is ignored cleanly.
5. Pausing freezes timer and blurs grid; resuming restores both seamlessly (including mid-mismatch delay).
6. Winning saves score to `localStorage`, persists across reload, displays stars + Personal Best badge, and bursts canvas confetti.
7. Clearing leaderboard opens an inline confirmation prompt (no native browser popup) and updates immediately.
8. Zero console errors, zero external requests, and zero horizontal overflow from `360px` to `1440px+`.
