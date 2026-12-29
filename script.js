/**
 * ============================================================================
 * NeuroFlip Arena — Main Application Script (script.js)
 * Pure Vanilla JavaScript (ES6+) | Zero external libraries or network calls
 *
 * Modules inside this file:
 *   1. Configuration & Constants
 *   2. Original Inline SVG Icon Library (3 Theme Packs × 12 Icons = 36 SVGs)
 *   3. Safe DOM Helpers & Fisher–Yates Shuffle
 *   4. Persistent Storage Module (localStorage with sanitization)
 *   5. Procedural Web Audio API Sound Engine
 *   6. Pure HTML5 Canvas Confetti Engine
 *   7. Input Validation Module (Real-time & Submit-time)
 *   8. Application State & DOM Element Cache
 *   9. Theme, Sound, Screen & Modal Controllers
 *  10. Core Gameplay, Timer, Scoring & Result Logic
 *  11. Leaderboard Rendering & Inline Clear Confirmation
 *  12. Event Listeners, Keyboard Accessibility & Initialization
 * ============================================================================
 */

'use strict';

/* ==========================================================================
   1. CONFIGURATION & CONSTANTS
   ========================================================================== */

const STORAGE_KEYS = Object.freeze({
  PREFS: 'neuroflip_prefs_v1',
  LEADERBOARD: 'neuroflip_leaderboard_v1',
});

const DIFFICULTIES = Object.freeze({
  easy: {
    id: 'easy',
    label: 'Easy',
    gridLabel: '4 × 3',
    cols: 4,
    rows: 3,
    pairs: 6,
    defaultTime: 45,
    parTime: 42,
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    gridLabel: '4 × 4',
    cols: 4,
    rows: 4,
    pairs: 8,
    defaultTime: 60,
    parTime: 56,
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    gridLabel: '6 × 4',
    cols: 6,
    rows: 4,
    pairs: 12,
    defaultTime: 90,
    parTime: 84,
  },
});

const SCORING = Object.freeze({
  MATCH_BASE: 100,
  MAX_COMBO: 5,
  MISMATCH_PENALTY: 10,
  HINT_COST: 50,
  TIME_ATTACK_BONUS_PER_SEC: 5,
  MAX_HINTS: 2,
  MISMATCH_DELAY_MS: 750,
  PEEK_DURATION_MS: 1500,
  WIN_MODAL_DELAY_MS: 480,
  MAX_LEADERBOARD_ENTRIES: 5,
});

const VALIDATION = Object.freeze({
  NAME_MIN: 2,
  NAME_MAX: 20,
  NAME_REGEX: /^[a-zA-Z0-9]+( [a-zA-Z0-9]+)*$/,
  TIME_MIN: 30,
  TIME_MAX: 300,
  INT_REGEX: /^-?\d+$/,
});

/* ==========================================================================
   2. ORIGINAL INLINE SVG ICON LIBRARY (3 Theme Packs × 12 Icons)
   Each icon uses a 64×64 viewBox, balanced high-contrast colors suited for
   both Dark & Light modes, and crisp strokes with subtle translucent fills.
   ========================================================================== */

const THEME_PACKS = Object.freeze({
  tech: {
    label: 'Tech & Code',
    previewIds: ['chip', 'terminal', 'rocket'],
    icons: [
      {
        id: 'chip',
        name: 'Microchip',
        color: '#06b6d4',
        glow: 'rgba(6, 182, 212, 0.32)',
        markup:
          '<rect x="18" y="18" width="28" height="28" rx="5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="3"/>' +
          '<rect x="26" y="26" width="12" height="12" rx="2" fill="currentColor"/>' +
          '<path d="M25 10v8M32 10v8M39 10v8M25 46v8M32 46v8M39 46v8M10 25h8M10 32h8M10 39h8M46 25h8M46 32h8M46 39h8" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
      },
      {
        id: 'bug',
        name: 'Debug Bug',
        color: '#f43f5e',
        glow: 'rgba(244, 63, 94, 0.3)',
        markup:
          '<ellipse cx="32" cy="36" rx="12" ry="15" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="3"/>' +
          '<path d="M24 22c0-4.5 3.6-8 8-8s8 3.5 8 8" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="3"/>' +
          '<path d="M32 22v29M26 14l-5-5M38 14l5-5M11 29l9 2M53 29l-9 2M10 38h10M44 38h10M13 47l8-4M51 47l-8-4" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
      },
      {
        id: 'terminal',
        name: 'Terminal',
        color: '#10b981',
        glow: 'rgba(16, 185, 129, 0.32)',
        markup:
          '<rect x="9" y="13" width="46" height="38" rx="7" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="3"/>' +
          '<path d="M18 27l8 6-8 6M30 39h13" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="17" cy="20" r="1.8" fill="currentColor"/><circle cx="23" cy="20" r="1.8" fill="currentColor"/>',
      },
      {
        id: 'lock',
        name: 'Padlock',
        color: '#f59e0b',
        glow: 'rgba(245, 158, 11, 0.32)',
        markup:
          '<path d="M21 28v-6a11 11 0 0 1 22 0v6" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
          '<rect x="14" y="28" width="36" height="26" rx="6" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="3"/>' +
          '<circle cx="32" cy="39" r="3.6" fill="currentColor"/><path d="M32 42v5" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
      },
      {
        id: 'database',
        name: 'Database',
        color: '#3b82f6',
        glow: 'rgba(59, 130, 246, 0.32)',
        markup:
          '<ellipse cx="32" cy="17" rx="18" ry="7" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="3"/>' +
          '<path d="M14 17v30c0 3.9 8.1 7 18 7s18-3.1 18-7V17" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="3"/>' +
          '<path d="M14 27c0 3.9 8.1 7 18 7s18-3.1 18-7M14 37c0 3.9 8.1 7 18 7s18-3.1 18-7" stroke="currentColor" stroke-width="3"/>',
      },
      {
        id: 'wifi',
        name: 'Wi-Fi Signal',
        color: '#8b5cf6',
        glow: 'rgba(139, 92, 246, 0.32)',
        markup:
          '<path d="M8 24a34 34 0 0 1 48 0" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>' +
          '<path d="M15 33a24 24 0 0 1 34 0" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>' +
          '<path d="M23 42a13 13 0 0 1 18 0" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>' +
          '<circle cx="32" cy="49" r="4" fill="currentColor"/>',
      },
      {
        id: 'lightning',
        name: 'Lightning',
        color: '#eab308',
        glow: 'rgba(234, 179, 8, 0.32)',
        markup:
          '<path d="M36 8L15 36h15l-4 20 23-29H34L36 8z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
      },
      {
        id: 'bracket',
        name: 'Code Braces',
        color: '#ec4899',
        glow: 'rgba(236, 72, 153, 0.3)',
        markup:
          '<path d="M23 13h-4a5 5 0 0 0-5 5v9c0 2.5-2 5-5 5 3 0 5 2.5 5 5v9a5 5 0 0 0 5 5h4" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M41 13h4a5 5 0 0 1 5 5v9c0 2.5 2 5 5 5-3 0-5 2.5-5 5v9a5 5 0 0 1-5 5h-4" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="32" cy="32" r="3" fill="currentColor"/>',
      },
      {
        id: 'shield',
        name: 'Cyber Shield',
        color: '#14b8a6',
        glow: 'rgba(20, 184, 166, 0.32)',
        markup:
          '<path d="M32 9l19 7v15c0 12.2-8.2 21-19 24-10.8-3-19-11.8-19-24V16l19-7z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M23 32l6.2 6.2L41.5 26" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
      },
      {
        id: 'satellite',
        name: 'Satellite',
        color: '#6366f1',
        glow: 'rgba(99, 102, 241, 0.32)',
        markup:
          '<path d="M24 24l16 16-8 8-16-16 8-8z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<rect x="9" y="13" width="13" height="10" rx="2" transform="rotate(-45 15.5 18)" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="2.6"/>' +
          '<rect x="40" y="39" width="13" height="10" rx="2" transform="rotate(-45 46.5 44)" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="2.6"/>' +
          '<path d="M20 44l-6 6M41 13a10 10 0 0 1 10 10M37 19a5 5 0 0 1 5 5" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
      },
      {
        id: 'gear',
        name: 'Gear',
        color: '#84cc16',
        glow: 'rgba(132, 204, 22, 0.3)',
        markup:
          '<path d="M32 9v9M32 46v9M9 32h9M46 32h9M15.7 15.7l6.4 6.4M41.9 41.9l6.4 6.4M48.3 15.7l-6.4 6.4M22.1 41.9l-6.4 6.4" stroke="currentColor" stroke-width="6.5" stroke-linecap="round"/>' +
          '<circle cx="32" cy="32" r="14.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="3.4"/>' +
          '<circle cx="32" cy="32" r="6.5" fill="var(--surface-strong)" stroke="currentColor" stroke-width="3.2"/>',
      },
      {
        id: 'rocket',
        name: 'Rocket',
        color: '#f97316',
        glow: 'rgba(249, 115, 22, 0.32)',
        markup:
          '<path d="M32 9c8 8 11 19 10 29H22c-1-10 2-21 10-29z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<circle cx="32" cy="25" r="4.5" fill="var(--surface-strong)" stroke="currentColor" stroke-width="2.8"/>' +
          '<path d="M22 31l-9 7 4 9 7-5M42 31l9 7-4 9-7-5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<path d="M27 38l5 16 5-16" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>',
      },
    ],
  },

  space: {
    label: 'Space Odyssey',
    previewIds: ['planet', 'ufo', 'galaxy'],
    icons: [
      {
        id: 'planet',
        name: 'Ringed Planet',
        color: '#f59e0b',
        glow: 'rgba(245, 158, 11, 0.32)',
        markup:
          '<circle cx="32" cy="32" r="14" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="3"/>' +
          '<ellipse cx="32" cy="32" rx="26" ry="8.5" transform="rotate(-22 32 32)" stroke="currentColor" stroke-width="3.2"/>' +
          '<circle cx="27" cy="27" r="2.2" fill="currentColor"/>',
      },
      {
        id: 'comet',
        name: 'Comet',
        color: '#06b6d4',
        glow: 'rgba(6, 182, 212, 0.32)',
        markup:
          '<circle cx="22" cy="42" r="10" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="3"/>' +
          '<path d="M24 31l26-19M30 37l24-12M31 45l21-7" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
          '<circle cx="19" cy="40" r="2.6" fill="currentColor"/>',
      },
      {
        id: 'moon',
        name: 'Crescent Moon',
        color: '#6366f1',
        glow: 'rgba(99, 102, 241, 0.32)',
        markup:
          '<path d="M44 41.5A17 17 0 1 1 25.5 13a13.5 13.5 0 1 0 18.5 28.5z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<circle cx="44" cy="18" r="2.5" fill="currentColor"/><circle cx="50" cy="27" r="1.8" fill="currentColor"/>',
      },
      {
        id: 'star',
        name: 'Polar Star',
        color: '#eab308',
        glow: 'rgba(234, 179, 8, 0.34)',
        markup:
          '<path d="M32 9l6.7 14.3L54 25.4 42.8 36.2 45.6 52 32 44.3 18.4 52l2.8-15.8L10 25.4l15.3-2.1L32 9z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
      },
      {
        id: 'telescope',
        name: 'Telescope',
        color: '#14b8a6',
        glow: 'rgba(20, 184, 166, 0.32)',
        markup:
          '<path d="M12 31l32-16 6 12-32 16-6-12z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M44 15l7-3M30 33l-9 21M30 33l10 21M30 33v16" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
      },
      {
        id: 'ufo',
        name: 'UFO',
        color: '#10b981',
        glow: 'rgba(16, 185, 129, 0.32)',
        markup:
          '<path d="M21 28a11 11 0 0 1 22 0" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="3"/>' +
          '<ellipse cx="32" cy="31" rx="22" ry="7.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="3"/>' +
          '<path d="M25 38l-6 14M39 38l6 14M32 38v15" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 4"/>' +
          '<circle cx="20" cy="31" r="2" fill="currentColor"/><circle cx="32" cy="32" r="2" fill="currentColor"/><circle cx="44" cy="31" r="2" fill="currentColor"/>',
      },
      {
        id: 'helmet',
        name: 'Astronaut Helmet',
        color: '#0ea5e9',
        glow: 'rgba(14, 165, 233, 0.32)',
        markup:
          '<circle cx="32" cy="30" r="17" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="3"/>' +
          '<rect x="19" y="21" width="26" height="16" rx="8" fill="currentColor" fill-opacity="0.32" stroke="currentColor" stroke-width="2.8"/>' +
          '<path d="M25 25l4 1M17 45c4 5 26 5 30 0" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M12 29h3M49 29h3" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>',
      },
      {
        id: 'nebula',
        name: 'Nebula',
        color: '#ec4899',
        glow: 'rgba(236, 72, 153, 0.32)',
        markup:
          '<path d="M19 42h27a9 9 0 0 0 1-17.9A13 13 0 0 0 22 21a10 10 0 0 0-3 21z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M14 14l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4zM50 44l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5 1.5-3z" fill="currentColor"/>',
      },
      {
        id: 'orbit',
        name: 'Orbit System',
        color: '#3b82f6',
        glow: 'rgba(59, 130, 246, 0.32)',
        markup:
          '<circle cx="32" cy="32" r="7" fill="currentColor" fill-opacity="0.38" stroke="currentColor" stroke-width="2.8"/>' +
          '<ellipse cx="32" cy="32" rx="24" ry="10" transform="rotate(-30 32 32)" stroke="currentColor" stroke-width="2.6"/>' +
          '<ellipse cx="32" cy="32" rx="24" ry="10" transform="rotate(30 32 32)" stroke="currentColor" stroke-width="2.6"/>' +
          '<circle cx="49" cy="22" r="3.4" fill="currentColor"/>',
      },
      {
        id: 'eclipse',
        name: 'Solar Eclipse',
        color: '#f97316',
        glow: 'rgba(249, 115, 22, 0.32)',
        markup:
          '<circle cx="32" cy="32" r="15" stroke="currentColor" stroke-width="3.2" fill="currentColor" fill-opacity="0.16"/>' +
          '<circle cx="36" cy="30" r="12" fill="var(--surface-strong)" stroke="currentColor" stroke-width="2.5"/>' +
          '<path d="M32 8v5M32 51v5M8 32h5M51 32h5M15 15l3.5 3.5M45.5 45.5L49 49M49 15l-3.5 3.5M18.5 45.5L15 49" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
      },
      {
        id: 'crystal',
        name: 'Space Crystal',
        color: '#8b5cf6',
        glow: 'rgba(139, 92, 246, 0.34)',
        markup:
          '<polygon points="32,8 49,21 44,48 32,56 20,48 15,21" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M32 8v48M15 21l17 9 17-9M20 48l12-18 12 18" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" opacity="0.85"/>',
      },
      {
        id: 'galaxy',
        name: 'Spiral Galaxy',
        color: '#f43f5e',
        glow: 'rgba(244, 63, 94, 0.32)',
        markup:
          '<circle cx="32" cy="32" r="5" fill="currentColor"/>' +
          '<path d="M32 27c8 0 14 5 14 13s-8 14-18 12" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path d="M32 37c-8 0-14-5-14-13s8-14 18-12" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
          '<circle cx="48" cy="18" r="2.2" fill="currentColor"/><circle cx="15" cy="46" r="2.2" fill="currentColor"/>',
      },
    ],
  },

  arcade: {
    label: 'Retro Arcade',
    previewIds: ['joystick', 'crown', 'ghost'],
    icons: [
      {
        id: 'joystick',
        name: 'Joystick',
        color: '#f43f5e',
        glow: 'rgba(244, 63, 94, 0.32)',
        markup:
          '<rect x="11" y="38" width="42" height="16" rx="5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="3"/>' +
          '<path d="M32 22v16" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' +
          '<circle cx="32" cy="16" r="8" fill="currentColor" fill-opacity="0.34" stroke="currentColor" stroke-width="3"/>' +
          '<circle cx="44" cy="46" r="2.6" fill="currentColor"/><path d="M18 46h6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
      },
      {
        id: 'sword',
        name: 'Arcade Sword',
        color: '#06b6d4',
        glow: 'rgba(6, 182, 212, 0.32)',
        markup:
          '<path d="M46 10l8 8-24 24-8-8 24-24z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M18 30l16 16M23 41l-9 9M12 46l6 6" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>',
      },
      {
        id: 'potion',
        name: 'Health Potion',
        color: '#10b981',
        glow: 'rgba(16, 185, 129, 0.32)',
        markup:
          '<path d="M26 12h12v9l12 20a9 9 0 0 1-7.8 13H21.8A9 9 0 0 1 14 41l12-20v-9z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M17 39c6-4 14 4 30-1l2 4a8 8 0 0 1-7 11H22a8 8 0 0 1-7-11l2-3z" fill="currentColor" fill-opacity="0.36"/>' +
          '<path d="M23 12h18" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>' +
          '<circle cx="28" cy="43" r="2.2" fill="currentColor"/><circle cx="37" cy="47" r="1.8" fill="currentColor"/>',
      },
      {
        id: 'crown',
        name: 'Royal Crown',
        color: '#eab308',
        glow: 'rgba(234, 179, 8, 0.34)',
        markup:
          '<path d="M11 43L13 19l11 10 8-14 8 14 11-10 2 24H11z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<rect x="11" y="45" width="42" height="7" rx="3" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="2.6"/>',
      },
      {
        id: 'diamond',
        name: 'Gem Diamond',
        color: '#3b82f6',
        glow: 'rgba(59, 130, 246, 0.34)',
        markup:
          '<polygon points="18,14 46,14 55,27 32,53 9,27" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M9 27h46M18 14l6 13 8 26 8-26 6-13" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>',
      },
      {
        id: 'dice',
        name: 'Lucky Die',
        color: '#8b5cf6',
        glow: 'rgba(139, 92, 246, 0.32)',
        markup:
          '<rect x="12" y="12" width="40" height="40" rx="8" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="3"/>' +
          '<circle cx="23" cy="23" r="3.4" fill="currentColor"/><circle cx="41" cy="23" r="3.4" fill="currentColor"/>' +
          '<circle cx="32" cy="32" r="3.4" fill="currentColor"/>' +
          '<circle cx="23" cy="41" r="3.4" fill="currentColor"/><circle cx="41" cy="41" r="3.4" fill="currentColor"/>',
      },
      {
        id: 'heart',
        name: 'Extra Life Heart',
        color: '#ec4899',
        glow: 'rgba(236, 72, 153, 0.34)',
        markup:
          '<path d="M32 52S11 38.5 11 23.5C11 16.5 16.5 11 23 11c3.8 0 7.1 1.9 9 4.8C33.9 12.9 37.2 11 41 11c6.5 0 12 5.5 12 12.5C53 38.5 32 52 32 52z" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M19 22a4 4 0 0 1 4-4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
      },
      {
        id: 'bomb',
        name: 'Retro Bomb',
        color: '#6366f1',
        glow: 'rgba(99, 102, 241, 0.32)',
        markup:
          '<circle cx="29" cy="36" r="17" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="3"/>' +
          '<path d="M39 22l4-5c3-3 7-3 10 0" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path d="M51 11v4M47 15h8M49 12l5 5" stroke="#f59e0b" stroke-width="2.8" stroke-linecap="round"/>' +
          '<path d="M21 31a8 8 0 0 1 6-6" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
      },
      {
        id: 'key',
        name: 'Dungeon Key',
        color: '#f59e0b',
        glow: 'rgba(245, 158, 11, 0.32)',
        markup:
          '<circle cx="21" cy="32" r="11" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="3.2"/>' +
          '<circle cx="21" cy="32" r="3.5" fill="var(--surface-strong)" stroke="currentColor" stroke-width="2.4"/>' +
          '<path d="M32 32h23M44 32v9M52 32v7" stroke="currentColor" stroke-width="3.8" stroke-linecap="round"/>',
      },
      {
        id: 'trophy',
        name: 'Champion Trophy',
        color: '#14b8a6',
        glow: 'rgba(20, 184, 166, 0.32)',
        markup:
          '<path d="M18 12h28v13c0 8.5-6.3 14.5-14 14.5S18 33.5 18 25V12z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M18 16h-7v5a8 8 0 0 0 7 8M46 16h7v5a8 8 0 0 1-7 8M32 39.5V49M22 52h20" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
      },
      {
        id: 'flame',
        name: 'Power Flame',
        color: '#f97316',
        glow: 'rgba(249, 115, 22, 0.34)',
        markup:
          '<path d="M33 9c2 9-5 12-5 18 0 3 2 5 4 5 5 0 6-7 6-10 7 6 12 13 12 20 0 7.7-8 13-18 13S14 49.7 14 42c0-11 9-18 12-23 2-3 4-7 7-10z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M32 51c-5 0-8-3-8-7 0-4 4-7 8-12 4 5 8 8 8 12 0 4-3 7-8 7z" fill="currentColor" fill-opacity="0.45"/>',
      },
      {
        id: 'ghost',
        name: 'Pixel Ghost',
        color: '#84cc16',
        glow: 'rgba(132, 204, 22, 0.32)',
        markup:
          '<path d="M14 52V28a18 18 0 0 1 36 0v24l-6-5-6 5-6-5-6 5-6-5-6 5z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>' +
          '<circle cx="25" cy="28" r="3.4" fill="currentColor"/><circle cx="39" cy="28" r="3.4" fill="currentColor"/>' +
          '<path d="M26 37c3 2.5 9 2.5 12 0" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
      },
    ],
  },
});

const UI_SVG_MARKUP = Object.freeze({
  trophy:
    '<path d="M16 10h32v14c0 9.5-7 16-16 16S16 33.5 16 24V10z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round"/>' +
    '<path d="M16 15H8v6c0 5 3.5 9 8 9M48 15h8v6c0 5-3.5 9-8 9M32 40v12M20 54h24" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>',
  hourglass:
    '<path d="M16 10h32M16 54h32M20 10c0 12 12 15 12 22s-12 10-12 22M44 10c0 12-12 15-12 22s12 10 12 22" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M26 48h12l-6-8-6 8z" fill="currentColor"/>',
});

/* ==========================================================================
   3. SAFE DOM HELPERS & FISHER–YATES SHUFFLE
   ========================================================================== */

const svgParser = new DOMParser();

/**
 * Creates a safe inline SVG DOM element from static, trusted internal markup.
 * User-supplied strings are NEVER passed here (prevents XSS).
 * @param {string} markup - Trusted internal SVG inner elements.
 * @param {string} [className] - Optional CSS class name.
 * @param {string} [viewBox='0 0 64 64'] - SVG viewBox coordinate space.
 * @returns {SVGElement}
 */
function createSafeSvg(markup, className = '', viewBox = '0 0 64 64') {
  const doc = svgParser.parseFromString(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none" aria-hidden="true">${markup}</svg>`,
    'image/svg+xml'
  );
  const svgNode = document.importNode(doc.documentElement, true);
  if (className) {
    svgNode.setAttribute('class', className);
  }
  return svgNode;
}

/**
 * Randomly shuffles an array using the unbiased Fisher–Yates algorithm.
 * Returns a shallow shuffled copy without mutating the original array.
 * @template T
 * @param {T[]} sourceArray - Array to shuffle.
 * @returns {T[]} New shuffled array.
 */
function fisherYatesShuffle(sourceArray) {
  const result = sourceArray.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

/**
 * Formats seconds as MM:SS string.
 * @param {number} totalSeconds
 * @returns {string}
 */
function formatTime(totalSeconds) {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(clamped / 60)).padStart(2, '0');
  const secs = String(clamped % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

/**
 * Formats accuracy percentage cleanly without redundant ".0" decimals.
 * @param {number} pairs - Matched pairs count.
 * @param {number} moves - Total moves made.
 * @returns {number} Rounded to 1 decimal place.
 */
function calculateAccuracy(pairs, moves) {
  if (moves <= 0) return 0;
  return Math.min(100, Math.round((pairs / moves) * 1000) / 10);
}

/**
 * Generates a unique lightweight ID for saved leaderboard records.
 * @returns {string}
 */
function createEntryId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/* ==========================================================================
   4. PERSISTENT STORAGE MODULE (localStorage)
   ========================================================================== */

const Storage = {
  /**
   * Loads saved theme & sound mute preferences safely.
   * @returns {{ theme: 'dark'|'light', muted: boolean }}
   */
  loadPreferences() {
    const defaults = { theme: 'dark', muted: false };
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PREFS);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        muted: Boolean(parsed.muted),
      };
    } catch {
      return defaults;
    }
  },

  /**
   * Saves theme & sound mute preferences.
   * @param {{ theme: 'dark'|'light', muted: boolean }} prefs
   */
  savePreferences(prefs) {
    try {
      localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota or private-mode restrictions gracefully
    }
  },

  /**
   * Returns a clean empty leaderboard object.
   * @returns {{ easy: Array, medium: Array, hard: Array }}
   */
  createEmptyLeaderboard() {
    return { easy: [], medium: [], hard: [] };
  },

  /**
   * Loads and sanitizes the leaderboard from localStorage.
   * @returns {{ easy: Array, medium: Array, hard: Array }}
   */
  loadLeaderboard() {
    const empty = this.createEmptyLeaderboard();
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.LEADERBOARD);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return empty;

      ['easy', 'medium', 'hard'].forEach((diff) => {
        if (!Array.isArray(parsed[diff])) return;
        empty[diff] = parsed[diff]
          .filter((item) => item && typeof item.name === 'string' && Number.isFinite(item.score))
          .map((item) => ({
            id: typeof item.id === 'string' ? item.id : createEntryId(),
            name: item.name.slice(0, VALIDATION.NAME_MAX),
            mode: item.mode === 'Time Attack' ? 'Time Attack' : 'Classic',
            score: Math.max(0, Math.round(item.score)),
            accuracy: Number.isFinite(item.accuracy) ? Math.min(100, Math.max(0, item.accuracy)) : 0,
            timeSeconds: Number.isFinite(item.timeSeconds) ? Math.max(0, Math.floor(item.timeSeconds)) : 0,
            timeLabel: typeof item.timeLabel === 'string' ? item.timeLabel : '00:00',
            createdAt: Number.isFinite(item.createdAt) ? item.createdAt : 0,
          }))
          .sort(compareLeaderboardEntries)
          .slice(0, SCORING.MAX_LEADERBOARD_ENTRIES);
      });
      return empty;
    } catch {
      return empty;
    }
  },

  /**
   * Persists the full leaderboard object.
   * @param {{ easy: Array, medium: Array, hard: Array }} board
   */
  saveLeaderboard(board) {
    try {
      localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(board));
    } catch {
      // Fail silently if storage is disabled
    }
  },

  /**
   * Clears all saved leaderboard entries.
   */
  clearLeaderboard() {
    try {
      localStorage.removeItem(STORAGE_KEYS.LEADERBOARD);
    } catch {
      // Ignore restrictions
    }
  },
};

/**
 * Comparator for ranking leaderboard scores (Top 5 per difficulty).
 * Priority: higher score -> higher accuracy -> faster Classic / more remaining Time Attack -> newer.
 */
function compareLeaderboardEntries(a, b) {
  if (b.score !== a.score) return b.score - a.score;
  if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
  if (a.mode === b.mode) {
    if (a.mode === 'Classic' && a.timeSeconds !== b.timeSeconds) {
      return a.timeSeconds - b.timeSeconds;
    }
    if (a.mode === 'Time Attack' && b.timeSeconds !== a.timeSeconds) {
      return b.timeSeconds - a.timeSeconds;
    }
  }
  return (b.createdAt || 0) - (a.createdAt || 0);
}

/* ==========================================================================
   5. WEB AUDIO API SOUND ENGINE (100% Procedural — Zero MP3 Files)
   ========================================================================== */

const AudioEngine = {
  ctx: null,
  muted: false,

  /**
   * Lazily initializes or resumes AudioContext after a user interaction.
   * @returns {AudioContext|null}
   */
  getContext() {
    if (this.muted) return null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  },

  /**
   * Schedules a single envelope-shaped oscillator tone.
   */
  playTone({ freq, endFreq = null, duration = 0.12, type = 'sine', gain = 0.08, delay = 0 }) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      vol.gain.setValueAtTime(0.0001, now);
      vol.gain.exponentialRampToValueAtTime(gain, now + 0.015);
      vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(vol);
      vol.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors on restricted environments
    }
  },

  playClick() {
    this.playTone({ freq: 520, endFreq: 380, duration: 0.055, type: 'triangle', gain: 0.05 });
  },

  playFlip() {
    this.playTone({ freq: 310, endFreq: 620, duration: 0.085, type: 'sine', gain: 0.065 });
  },

  /**
   * Rising harmonic chime whose pitch escalates with the active combo streak.
   * @param {number} streakMultiplier - Current multiplier (1 to 5).
   */
  playMatch(streakMultiplier) {
    const semitoneBoost = Math.pow(2, (Math.min(5, Math.max(1, streakMultiplier)) - 1) * 2 / 12);
    const base = 440 * semitoneBoost;
    this.playTone({ freq: base, duration: 0.14, type: 'triangle', gain: 0.085, delay: 0 });
    this.playTone({ freq: base * 1.25, duration: 0.16, type: 'triangle', gain: 0.08, delay: 0.06 });
    this.playTone({ freq: base * 1.5, duration: 0.24, type: 'sine', gain: 0.075, delay: 0.12 });
  },

  playMismatch() {
    this.playTone({ freq: 210, endFreq: 145, duration: 0.18, type: 'sawtooth', gain: 0.045, delay: 0 });
    this.playTone({ freq: 165, endFreq: 120, duration: 0.2, type: 'triangle', gain: 0.055, delay: 0.08 });
  },

  playHint() {
    const notes = [440, 587.33, 783.99, 1046.5, 783.99];
    notes.forEach((n, idx) => {
      this.playTone({ freq: n, duration: 0.14, type: 'sine', gain: 0.055, delay: idx * 0.045 });
    });
  },

  playError() {
    this.playTone({ freq: 240, endFreq: 170, duration: 0.14, type: 'square', gain: 0.03 });
  },

  playVictory() {
    const melody = [523.25, 659.25, 783.99, 1046.5];
    melody.forEach((freq, idx) => {
      this.playTone({
        freq,
        duration: idx === melody.length - 1 ? 0.5 : 0.18,
        type: 'triangle',
        gain: 0.09,
        delay: idx * 0.095,
      });
    });
  },

  playTimeUp() {
    const notes = [392, 349.23, 293.66, 220];
    notes.forEach((freq, idx) => {
      this.playTone({
        freq,
        duration: 0.24,
        type: 'sawtooth',
        gain: 0.04,
        delay: idx * 0.11,
      });
    });
  },
};

/* ==========================================================================
   6. PURE HTML5 CANVAS CONFETTI ENGINE
   ========================================================================== */

const ConfettiEngine = {
  canvas: null,
  ctx: null,
  particles: [],
  rafId: null,
  width: 0,
  height: 0,
  colors: ['#22d3ee', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#f472b6', '#38bdf8'],

  init(canvasEl) {
    this.canvas = canvasEl;
    this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  },

  resize() {
    if (!this.canvas || !this.ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  },

  /**
   * Launches a celebratory burst of canvas confetti particles.
   */
  burst() {
    if (!this.ctx) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const origins = [
      { x: this.width * 0.22, y: this.height * 0.28, angleBase: -Math.PI / 3 },
      { x: this.width * 0.5, y: this.height * 0.22, angleBase: -Math.PI / 2 },
      { x: this.width * 0.78, y: this.height * 0.28, angleBase: (-2 * Math.PI) / 3 },
    ];

    origins.forEach((origin) => {
      for (let i = 0; i < 48; i += 1) {
        const angle = origin.angleBase + (Math.random() - 0.5) * 1.15;
        const speed = 4.5 + Math.random() * 9;
        this.particles.push({
          x: origin.x + (Math.random() - 0.5) * 24,
          y: origin.y + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: 6 + Math.random() * 6,
          heightRatio: 0.45 + Math.random() * 0.55,
          color: this.colors[Math.floor(Math.random() * this.colors.length)],
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.24,
          gravity: 0.16 + Math.random() * 0.08,
          drag: 0.985,
          alpha: 1,
          shape: Math.random() > 0.28 ? 'rect' : 'circle',
        });
      }
    });

    if (!this.rafId) {
      this.loop();
    }
  },

  clear() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.particles = [];
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  },

  loop() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;

      if (p.y > this.height * 0.72) {
        p.alpha -= 0.018;
      }

      if (p.alpha <= 0 || p.y > this.height + 40) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.alpha);
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);
      this.ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        this.ctx.fillRect(-p.size / 2, (-p.size * p.heightRatio) / 2, p.size, p.size * p.heightRatio);
      } else {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();
    }

    if (this.particles.length > 0) {
      this.rafId = requestAnimationFrame(() => this.loop());
    } else {
      this.rafId = null;
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  },
};

/* ==========================================================================
   7. INPUT VALIDATION MODULE (Real-time & Submit-time)
   ========================================================================== */

/**
 * Validates the Player Name field against assignment security & format rules.
 * @param {string} rawValue - Current input text.
 * @returns {{ valid: boolean, cleaned: string, message: string }}
 */
function validatePlayerName(rawValue) {
  const cleaned = String(rawValue ?? '').trim();

  if (cleaned.length === 0) {
    return {
      valid: false,
      cleaned,
      message: 'Player name is required and cannot be blank or spaces only.',
    };
  }
  if (cleaned.length < VALIDATION.NAME_MIN) {
    return {
      valid: false,
      cleaned,
      message: `Player name must be at least ${VALIDATION.NAME_MIN} characters long.`,
    };
  }
  if (cleaned.length > VALIDATION.NAME_MAX) {
    return {
      valid: false,
      cleaned,
      message: `Player name must be ${VALIDATION.NAME_MAX} characters or fewer.`,
    };
  }
  if (!VALIDATION.NAME_REGEX.test(cleaned)) {
    if (/\s{2,}/.test(cleaned)) {
      return {
        valid: false,
        cleaned,
        message: 'Use only single spaces between words (no consecutive spaces).',
      };
    }
    return {
      valid: false,
      cleaned,
      message: 'Only letters, numbers, and single spaces are allowed (no symbols or HTML tags).',
    };
  }

  return { valid: true, cleaned, message: '' };
}

/**
 * Validates the custom Time Limit input (used only in Time Attack mode).
 * @param {string} rawValue - Raw string value from input.
 * @param {boolean} isBadInput - Native validity.badInput flag (catches non-numeric text).
 * @returns {{ valid: boolean, value: number|null, message: string }}
 */
function validateTimeLimit(rawValue, isBadInput = false) {
  if (isBadInput) {
    return {
      valid: false,
      value: null,
      message: 'Enter a valid whole number between 30 and 300 seconds (no letters or symbols).',
    };
  }

  const trimmed = String(rawValue ?? '').trim();

  if (trimmed === '') {
    return {
      valid: false,
      value: null,
      message: 'Time limit is required in Time Attack mode.',
    };
  }

  if (trimmed.includes('.') || /[eE]/.test(trimmed) || !VALIDATION.INT_REGEX.test(trimmed)) {
    return {
      valid: false,
      value: null,
      message: 'Time limit must be a whole integer (no decimals or text).',
    };
  }

  const seconds = Number(trimmed);
  if (seconds < 0) {
    return {
      valid: false,
      value: null,
      message: `Negative numbers are not allowed. Enter ${VALIDATION.TIME_MIN}–${VALIDATION.TIME_MAX} seconds.`,
    };
  }
  if (seconds < VALIDATION.TIME_MIN) {
    return {
      valid: false,
      value: null,
      message: `Minimum time limit is ${VALIDATION.TIME_MIN} seconds.`,
    };
  }
  if (seconds > VALIDATION.TIME_MAX) {
    return {
      valid: false,
      value: null,
      message: `Maximum time limit is ${VALIDATION.TIME_MAX} seconds.`,
    };
  }

  return { valid: true, value: seconds, message: '' };
}

/**
 * Applies inline error feedback (border, ARIA state, message & optional shake).
 */
function setFieldError(inputEl, errorEl, message, shouldShake = false) {
  const isInvalid = Boolean(message);
  inputEl.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
  errorEl.textContent = message;

  if (isInvalid && shouldShake) {
    inputEl.classList.remove('is-shaking');
    // Force reflow so rapid re-submissions replay the shake animation
    void inputEl.offsetWidth;
    inputEl.classList.add('is-shaking');
  } else if (!isInvalid) {
    inputEl.classList.remove('is-shaking');
  }
}

/* ==========================================================================
   8. APPLICATION STATE & DOM ELEMENT CACHE
   ========================================================================== */

const state = {
  prefs: Storage.loadPreferences(),
  screen: 'setup', // 'setup' | 'game'
  config: {
    playerName: '',
    difficulty: 'medium',
    themePack: 'tech',
    gameMode: 'classic',
    timeLimit: 60,
  },
  deck: [],
  flippedCards: [],
  moves: 0,
  matchedPairs: 0,
  totalPairs: 8,
  score: 0,
  streak: 0,
  comboMultiplier: 1,
  maxCombo: 1,
  hintsLeft: SCORING.MAX_HINTS,
  elapsedSeconds: 0,
  timeRemaining: 60,

  // Guard flags for robust edge-case handling
  isBoardLocked: false,
  isPeeking: false,
  isPaused: false,
  isGameOver: false,
  hasTimerStarted: false,

  // Active timers
  timerIntervalId: null,
  mismatchTimerId: null,
  mismatchStartedAt: 0,
  mismatchRemainingMs: 0,
  peekTimerId: null,
  resultDelayTimerId: null,

  // UI/Modal state
  activeLeaderboardTab: 'medium',
  pendingConfirmAction: null,
  modalStack: [],
  lastFocusedElement: null,
};

const el = {
  html: document.documentElement,
  confettiCanvas: document.getElementById('confetti-canvas'),

  // Header controls
  btnOpenLeaderboard: document.getElementById('btn-open-leaderboard'),
  btnOpenRules: document.getElementById('btn-open-rules'),
  btnToggleSound: document.getElementById('btn-toggle-sound'),
  btnToggleTheme: document.getElementById('btn-toggle-theme'),

  // Screens
  setupScreen: document.getElementById('setup-screen'),
  gameScreen: document.getElementById('game-screen'),

  // Setup Form
  setupForm: document.getElementById('setup-form'),
  playerNameInput: document.getElementById('player-name'),
  playerNameCount: document.getElementById('player-name-count'),
  playerNameError: document.getElementById('player-name-error'),
  timeLimitGroup: document.getElementById('time-limit-group'),
  timeLimitInput: document.getElementById('time-limit'),
  timeLimitError: document.getElementById('time-limit-error'),
  btnPreviewLeaderboard: document.getElementById('btn-preview-leaderboard'),

  // HUD
  hudPlayer: document.getElementById('hud-player'),
  hudConfigTag: document.getElementById('hud-config-tag'),
  hudScore: document.getElementById('hud-score'),
  hudScoreDelta: document.getElementById('hud-score-delta'),
  hudCombo: document.getElementById('hud-combo'),
  hudMoves: document.getElementById('hud-moves'),
  hudPairs: document.getElementById('hud-pairs'),
  hudTimerLabel: document.getElementById('hud-timer-label'),
  hudTimer: document.getElementById('hud-timer'),
  timerProgressTrack: document.getElementById('timer-progress-track'),
  timerProgressFill: document.getElementById('timer-progress-fill'),

  // Action Bar & Board
  btnHint: document.getElementById('btn-hint'),
  hintCharges: document.getElementById('hint-charges'),
  btnPause: document.getElementById('btn-pause'),
  pauseLabel: document.getElementById('pause-label'),
  gameStatusBanner: document.getElementById('game-status-banner'),
  btnRestart: document.getElementById('btn-restart'),
  btnNewSetup: document.getElementById('btn-new-setup'),
  cardGrid: document.getElementById('card-grid'),
  pauseOverlay: document.getElementById('pause-overlay'),
  btnResumeOverlay: document.getElementById('btn-resume-overlay'),

  // Result Modal
  resultModal: document.getElementById('result-modal'),
  resultEmblem: document.getElementById('result-emblem'),
  personalBestBadge: document.getElementById('personal-best-badge'),
  resultTitle: document.getElementById('result-title'),
  resultSubtitle: document.getElementById('result-subtitle'),
  resultStars: document.getElementById('result-stars'),
  resScore: document.getElementById('res-score'),
  resBonusNote: document.getElementById('res-bonus-note'),
  resMoves: document.getElementById('res-moves'),
  resAccuracy: document.getElementById('res-accuracy'),
  resTimeLabel: document.getElementById('res-time-label'),
  resTime: document.getElementById('res-time'),
  resMaxCombo: document.getElementById('res-max-combo'),
  resPairs: document.getElementById('res-pairs'),
  btnPlayAgain: document.getElementById('btn-play-again'),
  btnResultLeaderboard: document.getElementById('btn-result-leaderboard'),
  btnChangeSettings: document.getElementById('btn-change-settings'),

  // Leaderboard Modal
  leaderboardModal: document.getElementById('leaderboard-modal'),
  leaderboardTabs: Array.from(document.querySelectorAll('#leaderboard-modal [role="tab"]')),
  leaderboardPanel: document.getElementById('leaderboard-panel'),
  leaderboardTable: document.getElementById('leaderboard-table'),
  leaderboardTbody: document.getElementById('leaderboard-tbody'),
  leaderboardEmpty: document.getElementById('leaderboard-empty'),
  leaderboardFeedback: document.getElementById('leaderboard-feedback'),
  btnClearLeaderboard: document.getElementById('btn-clear-leaderboard'),
  clearConfirmBar: document.getElementById('clear-confirm-bar'),
  btnConfirmClear: document.getElementById('btn-confirm-clear'),
  btnCancelClear: document.getElementById('btn-cancel-clear'),

  // Rules & Confirm Modals
  rulesModal: document.getElementById('rules-modal'),
  confirmModal: document.getElementById('confirm-modal'),
  confirmTitle: document.getElementById('confirm-title'),
  confirmMessage: document.getElementById('confirm-message'),
  btnConfirmCancel: document.getElementById('btn-confirm-cancel'),
  btnConfirmAccept: document.getElementById('btn-confirm-accept'),
};

/* ==========================================================================
   9. THEME, SOUND, SCREEN & MODAL CONTROLLERS
   ========================================================================== */

/**
 * Applies the selected visual theme ('dark' or 'light') and persists it.
 */
function applyTheme(theme) {
  const normalized = theme === 'light' ? 'light' : 'dark';
  state.prefs.theme = normalized;
  el.html.setAttribute('data-theme', normalized);
  const isLight = normalized === 'light';
  el.btnToggleTheme.setAttribute('aria-pressed', String(isLight));
  el.btnToggleTheme.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isLight ? '#f1f5f9' : '#070b14');
  }
  Storage.savePreferences(state.prefs);
}

/**
 * Applies audio mute state and persists it.
 */
function applyMuteState(muted) {
  state.prefs.muted = Boolean(muted);
  AudioEngine.muted = state.prefs.muted;
  el.btnToggleSound.setAttribute('aria-pressed', String(state.prefs.muted));
  el.btnToggleSound.setAttribute(
    'aria-label',
    state.prefs.muted ? 'Unmute sound effects' : 'Mute sound effects'
  );
  Storage.savePreferences(state.prefs);
}

/**
 * Renders the 3 miniature icon previews inside each Theme Pack selector card.
 */
function renderThemePackPreviews() {
  Object.entries(THEME_PACKS).forEach(([packId, pack]) => {
    const container = document.getElementById(`preview-${packId}`);
    if (!container) return;
    container.textContent = '';
    pack.previewIds.forEach((iconId) => {
      const iconData = pack.icons.find((ic) => ic.id === iconId);
      if (!iconData) return;
      const svg = createSafeSvg(iconData.markup, '');
      svg.style.color = iconData.color;
      container.appendChild(svg);
    });
  });
}

/**
 * Updates visibility of the custom Time Limit field based on selected Game Mode.
 */
function syncTimeLimitVisibility() {
  const modeRadio = el.setupForm.querySelector('input[name="gameMode"]:checked');
  const isTimeAttack = modeRadio && modeRadio.value === 'time-attack';
  el.timeLimitGroup.hidden = !isTimeAttack;

  if (!isTimeAttack) {
    setFieldError(el.timeLimitInput, el.timeLimitError, '', false);
  }
}

/**
 * Switches between the Setup screen and Active Gameplay screen.
 */
function showSetupScreen() {
  clearAllTimers();
  ConfettiEngine.clear();
  closeAllModals();
  state.screen = 'setup';
  state.isPaused = false;
  state.isGameOver = false;
  state.isBoardLocked = false;
  state.isPeeking = false;
  el.gameScreen.hidden = true;
  el.setupScreen.hidden = false;
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  el.playerNameInput.focus({ preventScroll: true });
}

/**
 * Opens an accessible modal dialog and manages focus + stack ordering.
 */
function openModal(modalEl, initialFocusEl = null) {
  if (!modalEl) return;

  // Auto-pause active game when player opens Leaderboard or Rules mid-round
  if (
    state.screen === 'game' &&
    state.hasTimerStarted &&
    !state.isGameOver &&
    !state.isPaused &&
    !state.isPeeking &&
    (modalEl === el.leaderboardModal || modalEl === el.rulesModal)
  ) {
    setPaused(true);
  }

  if (state.modalStack.length === 0) {
    state.lastFocusedElement = document.activeElement;
  }

  if (!state.modalStack.includes(modalEl)) {
    state.modalStack.push(modalEl);
  }

  modalEl.hidden = false;

  requestAnimationFrame(() => {
    if (initialFocusEl && typeof initialFocusEl.focus === 'function') {
      initialFocusEl.focus();
    } else {
      const firstFocusable = getFocusableElements(modalEl)[0];
      if (firstFocusable) firstFocusable.focus();
    }
  });
}

/**
 * Closes a specific modal dialog and restores focus if none remain open.
 */
function closeModal(modalEl) {
  if (!modalEl || modalEl.hidden) return;
  modalEl.hidden = true;
  state.modalStack = state.modalStack.filter((m) => m !== modalEl);

  if (modalEl === el.leaderboardModal) {
    hideClearConfirmBar();
    el.leaderboardFeedback.hidden = true;
  }

  if (modalEl === el.confirmModal) {
    state.pendingConfirmAction = null;
  }

  if (state.modalStack.length === 0 && state.lastFocusedElement) {
    if (document.body.contains(state.lastFocusedElement)) {
      state.lastFocusedElement.focus();
    }
    state.lastFocusedElement = null;
  }
}

function closeAllModals() {
  state.modalStack.slice().forEach((modalEl) => closeModal(modalEl));
}

/**
 * Opens the styled in-app confirmation modal (never native browser confirm()).
 */
function openConfirmDialog({ title, message, acceptLabel, onAccept }) {
  el.confirmTitle.textContent = title;
  el.confirmMessage.textContent = message;
  el.btnConfirmAccept.textContent = acceptLabel;
  state.pendingConfirmAction = onAccept;
  openModal(el.confirmModal, el.btnConfirmCancel);
}

/**
 * Returns visible focusable elements inside a container (used for modal focus trap).
 */
function getFocusableElements(container) {
  return Array.from(
    container.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
    )
  ).filter((node) => node.offsetParent !== null);
}

/* ==========================================================================
   10. CORE GAMEPLAY, TIMER, SCORING & RESULT LOGIC
   ========================================================================== */

/**
 * Clears all active intervals and timeouts to prevent leaks across rounds.
 */
function clearAllTimers() {
  if (state.timerIntervalId !== null) {
    clearInterval(state.timerIntervalId);
    state.timerIntervalId = null;
  }
  if (state.mismatchTimerId !== null) {
    clearTimeout(state.mismatchTimerId);
    state.mismatchTimerId = null;
  }
  if (state.peekTimerId !== null) {
    clearTimeout(state.peekTimerId);
    state.peekTimerId = null;
  }
  if (state.resultDelayTimerId !== null) {
    clearTimeout(state.resultDelayTimerId);
    state.resultDelayTimerId = null;
  }
  state.mismatchRemainingMs = 0;
  state.mismatchStartedAt = 0;
}

/**
 * Validates setup form inputs; starts gameplay if valid, otherwise focuses first error.
 */
function handleSetupSubmit(event) {
  event.preventDefault();

  const nameResult = validatePlayerName(el.playerNameInput.value);
  // Auto-trim leading/trailing whitespace right in the field
  if (nameResult.cleaned !== el.playerNameInput.value) {
    el.playerNameInput.value = nameResult.cleaned;
    updatePlayerCharCount();
  }
  setFieldError(el.playerNameInput, el.playerNameError, nameResult.message, !nameResult.valid);

  const selectedDifficulty =
    el.setupForm.querySelector('input[name="difficulty"]:checked')?.value || 'medium';
  const selectedTheme =
    el.setupForm.querySelector('input[name="themePack"]:checked')?.value || 'tech';
  const selectedMode =
    el.setupForm.querySelector('input[name="gameMode"]:checked')?.value || 'classic';

  let timeResult = { valid: true, value: DIFFICULTIES[selectedDifficulty].defaultTime, message: '' };
  if (selectedMode === 'time-attack') {
    timeResult = validateTimeLimit(
      el.timeLimitInput.value,
      Boolean(el.timeLimitInput.validity && el.timeLimitInput.validity.badInput)
    );
    setFieldError(el.timeLimitInput, el.timeLimitError, timeResult.message, !timeResult.valid);
  }

  if (!nameResult.valid || !timeResult.valid) {
    AudioEngine.playError();
    if (!nameResult.valid) {
      el.playerNameInput.focus();
    } else {
      el.timeLimitInput.focus();
    }
    return;
  }

  AudioEngine.playClick();
  state.config = {
    playerName: nameResult.cleaned,
    difficulty: selectedDifficulty,
    themePack: selectedTheme,
    gameMode: selectedMode,
    timeLimit: timeResult.value,
  };

  startNewRound();
}

/**
 * Builds a fresh shuffled deck and resets HUD, timers, and board state.
 */
function startNewRound() {
  clearAllTimers();
  ConfettiEngine.clear();
  closeAllModals();

  const diff = DIFFICULTIES[state.config.difficulty];
  const pack = THEME_PACKS[state.config.themePack];

  state.screen = 'game';
  state.totalPairs = diff.pairs;
  state.flippedCards = [];
  state.moves = 0;
  state.matchedPairs = 0;
  state.score = 0;
  state.streak = 0;
  state.comboMultiplier = 1;
  state.maxCombo = 1;
  state.hintsLeft = SCORING.MAX_HINTS;
  state.elapsedSeconds = 0;
  state.timeRemaining = state.config.timeLimit;
  state.isBoardLocked = false;
  state.isPeeking = false;
  state.isPaused = false;
  state.isGameOver = false;
  state.hasTimerStarted = false;

  // Pick random subset of icons for Easy/Medium (all 12 for Hard), duplicate, and shuffle
  const chosenIcons = fisherYatesShuffle(pack.icons).slice(0, diff.pairs);
  const rawDeck = [];
  chosenIcons.forEach((icon, pairIdx) => {
    for (let copy = 0; copy < 2; copy += 1) {
      rawDeck.push({
        pairId: pairIdx,
        iconId: icon.id,
        name: icon.name,
        color: icon.color,
        glow: icon.glow,
        markup: icon.markup,
        matched: false,
      });
    }
  });
  state.deck = fisherYatesShuffle(rawDeck).map((card, index) => ({ ...card, index }));

  // Reveal game screen
  el.setupScreen.hidden = true;
  el.gameScreen.hidden = false;

  // Render fresh grid & HUD
  renderCardGrid(diff);
  el.hudPlayer.textContent = state.config.playerName;
  const modeLabel = state.config.gameMode === 'time-attack' ? 'Time Attack' : 'Classic';
  el.hudConfigTag.textContent = `${diff.label} (${diff.gridLabel}) • ${modeLabel}`;
  el.hudTimerLabel.textContent =
    state.config.gameMode === 'time-attack' ? 'Time Left' : 'Elapsed';
  el.timerProgressTrack.hidden = state.config.gameMode !== 'time-attack';
  el.pauseOverlay.hidden = true;
  el.cardGrid.classList.remove('is-paused', 'is-locked');

  updateHud();
  updateTimerDisplay();
  setStatusBanner('Flip any card to start the timer!', 'normal');
  updateActionButtons();

  // Start scrolled cleanly at top (instant bypasses CSS scroll-behavior: smooth)
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  const firstCard = el.cardGrid.querySelector('.card');
  if (firstCard) firstCard.focus({ preventScroll: true });
}

/**
 * Generates the interactive 3D card grid inside #card-grid.
 */
function renderCardGrid(diff) {
  el.cardGrid.setAttribute('data-difficulty', diff.id);
  el.cardGrid.textContent = '';

  const fragment = document.createDocumentFragment();

  state.deck.forEach((cardData, idx) => {
    const slot = document.createElement('div');
    slot.className = 'card-slot';
    slot.setAttribute('role', 'gridcell');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'card';
    btn.dataset.index = String(idx);
    btn.dataset.number = String(idx + 1);
    btn.setAttribute('aria-label', `Card ${idx + 1}, face-down`);
    btn.setAttribute('aria-pressed', 'false');

    // Back face (geometric cyber pattern + neon center emblem)
    const backFace = document.createElement('span');
    backFace.className = 'card-face card-back';
    backFace.setAttribute('aria-hidden', 'true');
    const emblem = document.createElement('span');
    emblem.className = 'card-back-emblem';
    backFace.appendChild(emblem);

    // Front face (crisp original inline SVG icon)
    const frontFace = document.createElement('span');
    frontFace.className = 'card-face card-front';
    frontFace.setAttribute('aria-hidden', 'true');
    frontFace.style.setProperty('--icon-color', cardData.color);
    frontFace.style.setProperty('--icon-glow', cardData.glow);
    frontFace.appendChild(createSafeSvg(cardData.markup, 'card-icon'));

    btn.appendChild(backFace);
    btn.appendChild(frontFace);
    slot.appendChild(btn);
    fragment.appendChild(slot);
  });

  el.cardGrid.appendChild(fragment);
}

/**
 * Updates a card's accessible label to avoid spoiling hidden icons.
 */
function updateCardAria(cardEl, cardData, isRevealed) {
  const num = cardEl.dataset.number;
  if (cardData.matched) {
    cardEl.setAttribute('aria-label', `Card ${num}, ${cardData.name}, matched`);
    cardEl.setAttribute('aria-pressed', 'true');
  } else if (isRevealed) {
    cardEl.setAttribute('aria-label', `Card ${num}, ${cardData.name}`);
    cardEl.setAttribute('aria-pressed', 'true');
  } else {
    cardEl.setAttribute('aria-label', `Card ${num}, face-down`);
    cardEl.setAttribute('aria-pressed', 'false');
  }
}

/**
 * Starts the game timer cleanly on the first card flip.
 */
function startTimer() {
  if (state.hasTimerStarted || state.isGameOver) return;
  state.hasTimerStarted = true;
  setStatusBanner('Match pairs consecutively to climb to x5 combo!', 'normal');
  resumeTimerInterval();
}

function resumeTimerInterval() {
  if (state.timerIntervalId !== null || state.isGameOver) return;

  state.timerIntervalId = setInterval(() => {
    if (state.isPaused || state.isGameOver) return;

    if (state.config.gameMode === 'time-attack') {
      state.timeRemaining = Math.max(0, state.timeRemaining - 1);
      updateTimerDisplay();
      if (state.timeRemaining === 0) {
        handleTimeUp();
      }
    } else {
      state.elapsedSeconds += 1;
      updateTimerDisplay();
    }
  }, 1000);
}

function stopTimerInterval() {
  if (state.timerIntervalId !== null) {
    clearInterval(state.timerIntervalId);
    state.timerIntervalId = null;
  }
}

/**
 * Handles flipping a card with strict locking and edge-case guards.
 * @param {HTMLButtonElement} cardEl
 */
function handleCardFlip(cardEl) {
  if (state.isBoardLocked || state.isPaused || state.isGameOver || state.isPeeking) return;
  if (state.flippedCards.length >= 2) return;

  const index = Number(cardEl.dataset.index);
  const cardData = state.deck[index];
  if (!cardData || cardData.matched) return;

  // Ignore double-clicking the exact same open card
  if (state.flippedCards.some((item) => item.index === index)) return;

  // Begin timer cleanly on the very first card flip
  if (!state.hasTimerStarted) {
    startTimer();
  }

  AudioEngine.playFlip();
  cardEl.classList.add('is-flipped');
  updateCardAria(cardEl, cardData, true);

  const slotEl = cardEl.closest('.card-slot');
  state.flippedCards.push({ index, pairId: cardData.pairId, cardEl, slotEl, data: cardData });

  if (state.flippedCards.length === 2) {
    // Lock immediately and synchronously so rapid clicks cannot flip a 3rd/4th card
    state.isBoardLocked = true;
    el.cardGrid.classList.add('is-locked');
    state.moves += 1;
    updateActionButtons();
    evaluateFlippedPair();
  }
}

/**
 * Compares the two currently flipped cards for a match or mismatch.
 */
function evaluateFlippedPair() {
  const [first, second] = state.flippedCards;

  if (first.pairId === second.pairId) {
    // ---- MATCH! ----
    first.data.matched = true;
    second.data.matched = true;
    first.cardEl.classList.add('is-matched');
    second.cardEl.classList.add('is-matched');
    first.cardEl.classList.remove('is-flipped');
    second.cardEl.classList.remove('is-flipped');
    updateCardAria(first.cardEl, first.data, true);
    updateCardAria(second.cardEl, second.data, true);

    state.streak += 1;
    state.comboMultiplier = Math.min(SCORING.MAX_COMBO, state.streak);
    state.maxCombo = Math.max(state.maxCombo, state.comboMultiplier);

    const pointsEarned = SCORING.MATCH_BASE * state.comboMultiplier;
    state.score += pointsEarned;
    state.matchedPairs += 1;

    AudioEngine.playMatch(state.comboMultiplier);
    showScoreDelta(`+${pointsEarned}`, true);
    setStatusBanner(
      state.comboMultiplier > 1
        ? `Match! ${first.data.name} • ${state.comboMultiplier}× combo (+${pointsEarned} pts)`
        : `Match found! ${first.data.name} (+${pointsEarned} pts)`,
      'highlight'
    );

    state.flippedCards = [];
    updateHud();

    if (state.matchedPairs === state.totalPairs) {
      // Stop the clock immediately on final winning match so timeout cannot race a win
      stopTimerInterval();
      state.isGameOver = true;
      updateActionButtons();
      state.resultDelayTimerId = setTimeout(() => {
        state.resultDelayTimerId = null;
        handleVictory();
      }, SCORING.WIN_MODAL_DELAY_MS);
    } else {
      state.isBoardLocked = false;
      el.cardGrid.classList.remove('is-locked');
      updateActionButtons();
    }
  } else {
    // ---- MISMATCH! ----
    state.streak = 0;
    state.comboMultiplier = 1;
    const prevScore = state.score;
    state.score = Math.max(0, state.score - SCORING.MISMATCH_PENALTY);
    const actualDelta = state.score - prevScore;

    AudioEngine.playMismatch();
    if (actualDelta < 0) {
      showScoreDelta(`${actualDelta}`, false);
    }
    setStatusBanner('Mismatch! Combo reset to x1.', 'error');

    first.slotEl.classList.add('is-mismatch');
    second.slotEl.classList.add('is-mismatch');
    updateHud();

    scheduleMismatchFlipBack(SCORING.MISMATCH_DELAY_MS);
  }
}

/**
 * Schedules mismatched cards to flip back after the delay (pause-aware).
 */
function scheduleMismatchFlipBack(delayMs) {
  state.mismatchStartedAt = Date.now();
  state.mismatchRemainingMs = delayMs;

  state.mismatchTimerId = setTimeout(() => {
    state.mismatchTimerId = null;
    state.mismatchRemainingMs = 0;

    state.flippedCards.forEach(({ cardEl, slotEl, data }) => {
      slotEl.classList.remove('is-mismatch');
      cardEl.classList.remove('is-flipped');
      updateCardAria(cardEl, data, false);
    });

    state.flippedCards = [];
    state.isBoardLocked = false;
    el.cardGrid.classList.remove('is-locked');
    updateActionButtons();
  }, delayMs);
}

/**
 * Peek / Hint: reveals all unmatched face-down cards for 1.5s (-50 pts, score floor 0).
 */
function handleHint() {
  if (
    state.screen !== 'game' ||
    state.isGameOver ||
    state.isPaused ||
    state.isBoardLocked ||
    state.isPeeking ||
    state.hintsLeft <= 0 ||
    state.matchedPairs >= state.totalPairs
  ) {
    return;
  }

  state.hintsLeft -= 1;
  const prevScore = state.score;
  state.score = Math.max(0, state.score - SCORING.HINT_COST);
  const actualDelta = state.score - prevScore;

  state.isPeeking = true;
  state.isBoardLocked = true;
  el.cardGrid.classList.add('is-locked');

  AudioEngine.playHint();
  if (actualDelta < 0) {
    showScoreDelta(`${actualDelta}`, false);
  }
  setStatusBanner(
    actualDelta < 0
      ? `Peek active! Memorize the board (${actualDelta} pts)`
      : 'Peek active! Memorize the board...',
    'warning'
  );

  // Only peek cards that are not matched and not currently selected in flippedCards
  const activeIndices = new Set(state.flippedCards.map((item) => item.index));
  const peekedCards = [];

  el.cardGrid.querySelectorAll('.card').forEach((cardEl) => {
    const idx = Number(cardEl.dataset.index);
    const data = state.deck[idx];
    if (!data.matched && !activeIndices.has(idx)) {
      cardEl.classList.add('is-peeking');
      updateCardAria(cardEl, data, true);
      peekedCards.push({ cardEl, data });
    }
  });

  updateHud();
  updateActionButtons();

  state.peekTimerId = setTimeout(() => {
    state.peekTimerId = null;
    peekedCards.forEach(({ cardEl, data }) => {
      cardEl.classList.remove('is-peeking');
      updateCardAria(cardEl, data, false);
    });
    state.isPeeking = false;
    state.isBoardLocked = false;
    el.cardGrid.classList.remove('is-locked');
    if (!state.isGameOver && !state.isPaused) {
      setStatusBanner(
        state.hasTimerStarted
          ? `${state.hintsLeft} hint charge${state.hintsLeft === 1 ? '' : 's'} remaining.`
          : 'Flip any card to start the timer!',
        'normal'
      );
    }
    updateActionButtons();
  }, SCORING.PEEK_DURATION_MS);
}

/**
 * Toggles pause/resume state cleanly (freezes timers and blurs board).
 */
function setPaused(paused) {
  if (state.screen !== 'game' || state.isGameOver || state.isPeeking) return;
  if (state.isPaused === paused) return;

  state.isPaused = paused;

  if (paused) {
    stopTimerInterval();
    // Pause any active mismatch flip-back timer accurately
    if (state.mismatchTimerId !== null) {
      clearTimeout(state.mismatchTimerId);
      state.mismatchTimerId = null;
      const elapsed = Date.now() - state.mismatchStartedAt;
      state.mismatchRemainingMs = Math.max(80, state.mismatchRemainingMs - elapsed);
    }
    el.cardGrid.classList.add('is-paused');
    el.pauseOverlay.hidden = false;
    el.btnPause.setAttribute('aria-pressed', 'true');
    el.pauseLabel.textContent = 'Resume';
    setStatusBanner('Game paused — timer frozen.', 'warning');
    updateActionButtons();
    requestAnimationFrame(() => el.btnResumeOverlay.focus());
  } else {
    el.cardGrid.classList.remove('is-paused');
    el.pauseOverlay.hidden = true;
    el.btnPause.setAttribute('aria-pressed', 'false');
    el.pauseLabel.textContent = 'Pause';
    setStatusBanner('Resumed! Stay focused.', 'normal');
    if (state.hasTimerStarted) {
      resumeTimerInterval();
    }
    if (state.mismatchRemainingMs > 0) {
      scheduleMismatchFlipBack(state.mismatchRemainingMs);
    }
    updateActionButtons();
  }
}

/**
 * Requests a restart (asks confirmation via in-app modal only if mid-game).
 */
function requestRestart() {
  if (state.screen !== 'game') return;
  if (state.hasTimerStarted && !state.isGameOver) {
    openConfirmDialog({
      title: 'Restart Current Game?',
      message: 'Your current score, moves, and timer will reset with a freshly shuffled deck.',
      acceptLabel: 'Restart Game',
      onAccept: () => startNewRound(),
    });
  } else {
    AudioEngine.playClick();
    startNewRound();
  }
}

/**
 * Requests returning to the configuration setup screen (confirms if mid-game).
 */
function requestNewSetup() {
  if (state.hasTimerStarted && !state.isGameOver) {
    openConfirmDialog({
      title: 'Return to Setup?',
      message: 'Your current game progress will be lost. Are you sure you want to leave?',
      acceptLabel: 'Leave Game',
      onAccept: () => showSetupScreen(),
    });
  } else {
    AudioEngine.playClick();
    showSetupScreen();
  }
}

/**
 * Computes 1–3 star rating on Win based on accuracy and speed.
 */
function computeStarRating(accuracy) {
  if (state.config.gameMode === 'time-attack') {
    const timeRatio = state.config.timeLimit > 0 ? state.timeRemaining / state.config.timeLimit : 0;
    if ((accuracy >= 65 && timeRatio >= 0.25) || accuracy >= 75) return 3;
    if (accuracy >= 45 || timeRatio >= 0.15) return 2;
    return 1;
  }

  const parTime = DIFFICULTIES[state.config.difficulty].parTime;
  if ((accuracy >= 65 && state.elapsedSeconds <= parTime) || accuracy >= 80) return 3;
  if (accuracy >= 45 || state.elapsedSeconds <= parTime * 1.6) return 2;
  return 1;
}

/**
 * Finalizes a winning round, awards Time Attack bonus, saves score, and launches confetti.
 */
function handleVictory() {
  const isTimeAttack = state.config.gameMode === 'time-attack';
  const timeBonus = isTimeAttack ? state.timeRemaining * SCORING.TIME_ATTACK_BONUS_PER_SEC : 0;
  state.score += timeBonus;
  updateHud();

  const accuracy = calculateAccuracy(state.matchedPairs, state.moves);
  const stars = computeStarRating(accuracy);
  const timeSeconds = isTimeAttack ? state.timeRemaining : state.elapsedSeconds;
  const timeLabel = isTimeAttack ? `${formatTime(state.timeRemaining)} left` : formatTime(state.elapsedSeconds);

  // Check New Personal Best BEFORE saving current score
  const board = Storage.loadLeaderboard();
  const diffEntries = board[state.config.difficulty];
  const playerKey = state.config.playerName.toLowerCase();
  const playerPreviousBest = diffEntries
    .filter((entry) => entry.name.toLowerCase() === playerKey)
    .reduce((best, entry) => (entry.score > best ? entry.score : best), -1);

  const isPersonalBest =
    playerPreviousBest === -1 || state.score > playerPreviousBest;

  // Save to localStorage (keep Top 5 per difficulty)
  const newEntry = {
    id: createEntryId(),
    name: state.config.playerName,
    mode: isTimeAttack ? 'Time Attack' : 'Classic',
    score: state.score,
    accuracy,
    timeSeconds,
    timeLabel,
    createdAt: Date.now(),
  };

  board[state.config.difficulty] = diffEntries
    .concat(newEntry)
    .sort(compareLeaderboardEntries)
    .slice(0, SCORING.MAX_LEADERBOARD_ENTRIES);
  Storage.saveLeaderboard(board);

  state.activeLeaderboardTab = state.config.difficulty;

  AudioEngine.playVictory();
  ConfettiEngine.burst();
  setStatusBanner('Board cleared! Great memory run.', 'highlight');

  showResultModal({
    won: true,
    stars,
    accuracy,
    timeBonus,
    isPersonalBest,
    timeLabelText: isTimeAttack ? 'Time Remaining' : 'Time Elapsed',
    timeDisplay: formatTime(timeSeconds),
  });
}

/**
 * Handles countdown reaching 0 in Time Attack mode.
 */
function handleTimeUp() {
  clearAllTimers();
  state.isGameOver = true;
  state.isBoardLocked = true;
  state.isPeeking = false;
  el.cardGrid.classList.add('is-locked');
  updateActionButtons();

  // Reveal all remaining cards softly so player sees the unmatched layout
  el.cardGrid.querySelectorAll('.card').forEach((cardEl) => {
    const idx = Number(cardEl.dataset.index);
    const data = state.deck[idx];
    if (!data.matched) {
      cardEl.classList.add('is-peeking');
      updateCardAria(cardEl, data, true);
    }
  });

  AudioEngine.playTimeUp();
  setStatusBanner("Time's up! Give it another shot.", 'error');

  const accuracy = calculateAccuracy(state.matchedPairs, state.moves);
  showResultModal({
    won: false,
    stars: 0,
    accuracy,
    timeBonus: 0,
    isPersonalBest: false,
    timeLabelText: 'Time Remaining',
    timeDisplay: '00:00',
  });
}

/**
 * Populates and displays the Result Modal (Win or Time's Up).
 */
function showResultModal({ won, stars, accuracy, timeBonus, isPersonalBest, timeLabelText, timeDisplay }) {
  el.resultEmblem.textContent = '';
  el.resultEmblem.className = `result-emblem ${won ? 'emblem-win' : 'emblem-lose'}`;
  el.resultEmblem.appendChild(
    createSafeSvg(won ? UI_SVG_MARKUP.trophy : UI_SVG_MARKUP.hourglass)
  );

  el.personalBestBadge.hidden = !isPersonalBest;
  el.resultTitle.textContent = won ? 'Victory!' : "Time's Up!";
  el.resultSubtitle.textContent = won
    ? `Sharp recall, ${state.config.playerName}! You conquered ${DIFFICULTIES[state.config.difficulty].label} mode.`
    : `So close, ${state.config.playerName}! You found ${state.matchedPairs} of ${state.totalPairs} pairs.`;

  // Star rating display
  const starNodes = el.resultStars.querySelectorAll('.star-icon');
  starNodes.forEach((star, i) => {
    star.classList.remove('is-earned');
    if (i < stars) {
      // Force reflow so staggered pop replays cleanly every match
      void star.getBoundingClientRect();
      star.classList.add('is-earned');
    }
  });
  el.resultStars.setAttribute('aria-label', `${stars} out of 3 stars`);

  el.resScore.textContent = state.score.toLocaleString();
  if (timeBonus > 0) {
    el.resBonusNote.textContent = `Includes +${timeBonus} time bonus`;
    el.resBonusNote.hidden = false;
  } else {
    el.resBonusNote.hidden = true;
  }
  el.resMoves.textContent = String(state.moves);
  el.resAccuracy.textContent = `${accuracy}%`;
  el.resTimeLabel.textContent = timeLabelText;
  el.resTime.textContent = timeDisplay;
  el.resMaxCombo.textContent = `x${state.maxCombo}`;
  el.resPairs.textContent = `${state.matchedPairs} / ${state.totalPairs}`;

  openModal(el.resultModal, el.btnPlayAgain);
}

/**
 * Refreshes live HUD counters and combo multiplier badge styling.
 */
function updateHud() {
  el.hudScore.textContent = state.score.toLocaleString();
  el.hudMoves.textContent = String(state.moves);
  el.hudPairs.textContent = `${state.matchedPairs} / ${state.totalPairs}`;

  el.hudCombo.textContent = `x${state.comboMultiplier}`;
  el.hudCombo.className = `combo-badge combo-x${state.comboMultiplier}`;

  el.hintCharges.textContent = String(state.hintsLeft);
  el.hintCharges.setAttribute(
    'aria-label',
    `${state.hintsLeft} charge${state.hintsLeft === 1 ? '' : 's'} remaining`
  );
}

/**
 * Animates a brief floating score delta (+200 / -10 / -50) beside the HUD score.
 */
function showScoreDelta(text, isPositive) {
  el.hudScoreDelta.textContent = text;
  el.hudScoreDelta.classList.remove('show-positive', 'show-negative');
  void el.hudScoreDelta.offsetWidth;
  el.hudScoreDelta.classList.add(isPositive ? 'show-positive' : 'show-negative');

  if (isPositive) {
    el.hudScore.classList.remove('score-bump');
    void el.hudScore.offsetWidth;
    el.hudScore.classList.add('score-bump');
  }
}

/**
 * Updates the timer text, urgency classes (amber <30%, red pulsing <10s), and progress bar.
 */
function updateTimerDisplay() {
  if (state.config.gameMode === 'time-attack') {
    const remaining = state.timeRemaining;
    const limit = Math.max(1, state.config.timeLimit);
    const ratio = remaining / limit;

    el.hudTimer.textContent = formatTime(remaining);
    el.hudTimer.classList.remove('timer-normal', 'timer-warning', 'timer-critical');
    el.timerProgressFill.classList.remove('is-warning', 'is-critical');
    el.timerProgressFill.style.width = `${Math.max(0, Math.min(100, ratio * 100))}%`;

    if (remaining < 10) {
      el.hudTimer.classList.add('timer-critical');
      el.timerProgressFill.classList.add('is-critical');
    } else if (ratio < 0.3) {
      el.hudTimer.classList.add('timer-warning');
      el.timerProgressFill.classList.add('is-warning');
    } else {
      el.hudTimer.classList.add('timer-normal');
    }
  } else {
    el.hudTimer.textContent = formatTime(state.elapsedSeconds);
    el.hudTimer.className = 'hud-value tabular-nums timer-normal';
  }
}

/**
 * Updates the status pill message inside the action bar.
 */
function setStatusBanner(message, tone = 'normal') {
  el.gameStatusBanner.textContent = message;
  el.gameStatusBanner.className = 'game-status-banner';
  if (tone === 'highlight') el.gameStatusBanner.classList.add('is-highlight');
  if (tone === 'warning') el.gameStatusBanner.classList.add('is-warning');
  if (tone === 'error') el.gameStatusBanner.classList.add('is-error');
}

/**
 * Synchronizes disabled states for Peek / Hint and Pause buttons.
 */
function updateActionButtons() {
  el.btnHint.disabled =
    state.hintsLeft <= 0 ||
    state.isBoardLocked ||
    state.isPeeking ||
    state.isPaused ||
    state.isGameOver ||
    state.matchedPairs >= state.totalPairs;

  el.btnPause.disabled = state.isGameOver || state.isPeeking;
}

/* ==========================================================================
   11. LEADERBOARD RENDERING & INLINE CLEAR CONFIRMATION
   ========================================================================== */

/**
 * Switches active Leaderboard tab and renders Top 5 scores for that difficulty.
 */
function openLeaderboard(defaultDifficulty = null) {
  if (defaultDifficulty && DIFFICULTIES[defaultDifficulty]) {
    state.activeLeaderboardTab = defaultDifficulty;
  } else if (state.screen === 'game') {
    state.activeLeaderboardTab = state.config.difficulty;
  }
  hideClearConfirmBar();
  el.leaderboardFeedback.hidden = true;
  renderLeaderboardTab(state.activeLeaderboardTab);
  openModal(el.leaderboardModal, document.getElementById(`tab-${state.activeLeaderboardTab}`));
}

/**
 * Safely renders Leaderboard rows using DOM methods and textContent (XSS-safe).
 */
function renderLeaderboardTab(difficulty) {
  state.activeLeaderboardTab = difficulty;

  el.leaderboardTabs.forEach((tab) => {
    const isActive = tab.dataset.difficulty === difficulty;
    tab.classList.toggle('is-active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });
  el.leaderboardPanel.setAttribute('aria-labelledby', `tab-${difficulty}`);

  const board = Storage.loadLeaderboard();
  const entries = board[difficulty] || [];
  const totalSavedAll = board.easy.length + board.medium.length + board.hard.length;

  el.btnClearLeaderboard.disabled = totalSavedAll === 0;
  el.leaderboardTbody.textContent = '';

  if (entries.length === 0) {
    el.leaderboardTable.hidden = true;
    el.leaderboardEmpty.hidden = false;
    return;
  }

  el.leaderboardTable.hidden = false;
  el.leaderboardEmpty.hidden = true;

  const fragment = document.createDocumentFragment();
  entries.forEach((entry, idx) => {
    const tr = document.createElement('tr');

    // Rank column
    const tdRank = document.createElement('td');
    const rankPill = document.createElement('span');
    rankPill.className = `rank-pill ${idx < 3 ? `rank-${idx + 1}` : ''}`;
    rankPill.textContent = `#${idx + 1}`;
    tdRank.appendChild(rankPill);

    // Player Name column (strictly textContent to prevent XSS)
    const tdName = document.createElement('td');
    tdName.className = 'td-name';
    tdName.textContent = entry.name;
    tdName.title = entry.name;

    // Mode column
    const tdMode = document.createElement('td');
    const modeChip = document.createElement('span');
    modeChip.className = `mode-chip ${
      entry.mode === 'Time Attack' ? 'mode-chip-time' : 'mode-chip-classic'
    }`;
    modeChip.textContent = entry.mode;
    tdMode.appendChild(modeChip);

    // Score column
    const tdScore = document.createElement('td');
    tdScore.className = 'td-score';
    tdScore.textContent = entry.score.toLocaleString();

    // Accuracy column
    const tdAccuracy = document.createElement('td');
    tdAccuracy.className = 'td-mono';
    tdAccuracy.textContent = `${entry.accuracy}%`;

    // Time column
    const tdTime = document.createElement('td');
    tdTime.className = 'td-mono';
    tdTime.textContent = entry.timeLabel;

    tr.append(tdRank, tdName, tdMode, tdScore, tdAccuracy, tdTime);
    fragment.appendChild(tr);
  });

  el.leaderboardTbody.appendChild(fragment);
}

function showClearConfirmBar() {
  el.btnClearLeaderboard.hidden = true;
  el.clearConfirmBar.hidden = false;
  el.btnCancelClear.focus();
}

function hideClearConfirmBar() {
  el.clearConfirmBar.hidden = true;
  el.btnClearLeaderboard.hidden = false;
}

function updatePlayerCharCount() {
  const len = el.playerNameInput.value.length;
  el.playerNameCount.textContent = `${len} / ${VALIDATION.NAME_MAX}`;
}

/* ==========================================================================
   12. EVENT LISTENERS, KEYBOARD ACCESSIBILITY & INITIALIZATION
   ========================================================================== */

function bindEvents() {
  // Header Utility Buttons
  el.btnToggleTheme.addEventListener('click', () => {
    AudioEngine.playClick();
    applyTheme(state.prefs.theme === 'dark' ? 'light' : 'dark');
  });

  el.btnToggleSound.addEventListener('click', () => {
    const nextMuted = !state.prefs.muted;
    applyMuteState(nextMuted);
    if (!nextMuted) AudioEngine.playClick();
  });

  el.btnOpenLeaderboard.addEventListener('click', () => {
    AudioEngine.playClick();
    openLeaderboard();
  });

  el.btnOpenRules.addEventListener('click', () => {
    AudioEngine.playClick();
    openModal(el.rulesModal);
  });

  // Setup Form Real-time Validation
  el.playerNameInput.addEventListener('input', () => {
    updatePlayerCharCount();
    const res = validatePlayerName(el.playerNameInput.value);
    setFieldError(el.playerNameInput, el.playerNameError, res.message, false);
  });

  el.playerNameInput.addEventListener('blur', () => {
    const trimmed = el.playerNameInput.value.trim();
    if (trimmed !== el.playerNameInput.value) {
      el.playerNameInput.value = trimmed;
      updatePlayerCharCount();
    }
    const res = validatePlayerName(el.playerNameInput.value);
    setFieldError(el.playerNameInput, el.playerNameError, res.message, false);
  });

  el.timeLimitInput.addEventListener('input', () => {
    if (el.timeLimitGroup.hidden) return;
    const res = validateTimeLimit(
      el.timeLimitInput.value,
      Boolean(el.timeLimitInput.validity && el.timeLimitInput.validity.badInput)
    );
    setFieldError(el.timeLimitInput, el.timeLimitError, res.message, false);
  });

  el.timeLimitInput.addEventListener('blur', () => {
    if (el.timeLimitGroup.hidden) return;
    const res = validateTimeLimit(
      el.timeLimitInput.value,
      Boolean(el.timeLimitInput.validity && el.timeLimitInput.validity.badInput)
    );
    setFieldError(el.timeLimitInput, el.timeLimitError, res.message, false);
  });

  // Pre-fill recommended Time Attack limit when switching difficulty
  el.setupForm.querySelectorAll('input[name="difficulty"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      AudioEngine.playClick();
      const diff = DIFFICULTIES[radio.value];
      if (diff) {
        el.timeLimitInput.value = String(diff.defaultTime);
        if (!el.timeLimitGroup.hidden) {
          setFieldError(el.timeLimitInput, el.timeLimitError, '', false);
        }
      }
    });
  });

  el.setupForm.querySelectorAll('input[name="themePack"]').forEach((radio) => {
    radio.addEventListener('change', () => AudioEngine.playClick());
  });

  el.setupForm.querySelectorAll('input[name="gameMode"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      AudioEngine.playClick();
      syncTimeLimitVisibility();
      if (!el.timeLimitGroup.hidden) {
        const diffId =
          el.setupForm.querySelector('input[name="difficulty"]:checked')?.value || 'medium';
        if (el.timeLimitInput.value.trim() === '' && !el.timeLimitInput.validity.badInput) {
          el.timeLimitInput.value = String(DIFFICULTIES[diffId].defaultTime);
        }
        const res = validateTimeLimit(
          el.timeLimitInput.value,
          Boolean(el.timeLimitInput.validity && el.timeLimitInput.validity.badInput)
        );
        setFieldError(el.timeLimitInput, el.timeLimitError, res.message, false);
      }
    });
  });

  el.setupForm.addEventListener('submit', handleSetupSubmit);

  el.btnPreviewLeaderboard.addEventListener('click', () => {
    AudioEngine.playClick();
    const diffId =
      el.setupForm.querySelector('input[name="difficulty"]:checked')?.value || 'medium';
    openLeaderboard(diffId);
  });

  // Card Grid Click Delegation (works cleanly for mouse, touch, and native button Enter/Space)
  el.cardGrid.addEventListener('click', (event) => {
    const cardBtn = event.target.closest('.card');
    if (!cardBtn || !el.cardGrid.contains(cardBtn)) return;
    handleCardFlip(cardBtn);
  });

  // Gameplay Action Bar Buttons
  el.btnHint.addEventListener('click', handleHint);
  el.btnPause.addEventListener('click', () => {
    AudioEngine.playClick();
    setPaused(!state.isPaused);
  });
  el.btnResumeOverlay.addEventListener('click', () => {
    AudioEngine.playClick();
    setPaused(false);
  });
  el.btnRestart.addEventListener('click', requestRestart);
  el.btnNewSetup.addEventListener('click', requestNewSetup);

  // Result Modal Buttons
  el.btnPlayAgain.addEventListener('click', () => {
    AudioEngine.playClick();
    startNewRound();
  });
  el.btnResultLeaderboard.addEventListener('click', () => {
    AudioEngine.playClick();
    closeModal(el.resultModal);
    openLeaderboard(state.config.difficulty);
  });
  el.btnChangeSettings.addEventListener('click', () => {
    AudioEngine.playClick();
    showSetupScreen();
  });

  // Leaderboard Tabs & Inline Clear Confirmation
  el.leaderboardTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      AudioEngine.playClick();
      hideClearConfirmBar();
      el.leaderboardFeedback.hidden = true;
      renderLeaderboardTab(tab.dataset.difficulty);
    });
  });

  el.btnClearLeaderboard.addEventListener('click', () => {
    AudioEngine.playClick();
    el.leaderboardFeedback.hidden = true;
    showClearConfirmBar();
  });

  el.btnCancelClear.addEventListener('click', () => {
    AudioEngine.playClick();
    hideClearConfirmBar();
    el.btnClearLeaderboard.focus();
  });

  el.btnConfirmClear.addEventListener('click', () => {
    Storage.clearLeaderboard();
    hideClearConfirmBar();
    AudioEngine.playClick();
    renderLeaderboardTab(state.activeLeaderboardTab);
    el.leaderboardFeedback.textContent = 'All saved leaderboard scores have been cleared.';
    el.leaderboardFeedback.hidden = false;
  });

  // Confirmation Modal Buttons
  el.btnConfirmCancel.addEventListener('click', () => {
    AudioEngine.playClick();
    closeModal(el.confirmModal);
  });

  el.btnConfirmAccept.addEventListener('click', () => {
    const action = state.pendingConfirmAction;
    AudioEngine.playClick();
    closeModal(el.confirmModal);
    if (typeof action === 'function') {
      action();
    }
  });

  // Modal Close Triggers & Backdrop Click
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      AudioEngine.playClick();
      const targetId = btn.getAttribute('data-close-modal');
      closeModal(document.getElementById(targetId));
    });
  });

  [el.resultModal, el.leaderboardModal, el.rulesModal, el.confirmModal].forEach((modalEl) => {
    modalEl.addEventListener('click', (event) => {
      if (event.target === modalEl) {
        AudioEngine.playClick();
        closeModal(modalEl);
      }
    });
  });

  // Global Keyboard Shortcuts & Modal Focus Trap
  document.addEventListener('keydown', (event) => {
    const topModal = state.modalStack[state.modalStack.length - 1] || null;

    // 1. Escape closes topmost modal (or cancels inline clear prompt first)
    if (event.key === 'Escape') {
      if (topModal === el.leaderboardModal && !el.clearConfirmBar.hidden) {
        event.preventDefault();
        hideClearConfirmBar();
        el.btnClearLeaderboard.focus();
        return;
      }
      if (topModal) {
        event.preventDefault();
        closeModal(topModal);
      }
      return;
    }

    // 2. Keep Tab focus trapped cleanly inside open modal
    if (event.key === 'Tab' && topModal) {
      const focusables = getFocusableElements(topModal);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }

    // 3. Gameplay shortcuts (ignored when modal is open or user is typing in an input)
    if (topModal || state.screen !== 'game') return;
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const lowerKey = event.key.toLowerCase();
    if (lowerKey === 'p' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      if (!state.isGameOver && !state.isPeeking) {
        AudioEngine.playClick();
        setPaused(!state.isPaused);
      }
    } else if (lowerKey === 'r' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      requestRestart();
    }
  });
}

/**
 * Bootstraps NeuroFlip Arena once the DOM is ready.
 */
function init() {
  applyTheme(state.prefs.theme);
  applyMuteState(state.prefs.muted);
  renderThemePackPreviews();
  syncTimeLimitVisibility();
  updatePlayerCharCount();
  ConfettiEngine.init(el.confettiCanvas);
  bindEvents();
}

document.addEventListener('DOMContentLoaded', init);
