---
name: react-bits
description: Reference patterns inspired by DavidHDev/react-bits adapted for PayoffX's precision dark-mode fintech UI (SpotlightCard, CountUp, FloatingDock).
---

# React Bits UI Patterns (PayoffX Edition)

Adapted from [`DavidHDev/react-bits`](https://github.com/DavidHDev/react-bits) for React + TypeScript + Tailwind CSS v4 + `motion/react`.

## Design Tokens & Surface Discipline
- **Canvas:** `#09090B` (deep obsidian)
- **Elevated Surface:** `#121215` (translucent slate with `backdrop-blur`)
- **Hairline Border:** `rgba(255, 255, 255, 0.08)` (`border-white/[0.08]`)
- **Ambient Glows:** Low-opacity radial gradients (`indigo-500/10`, `emerald-500/8`) pinned behind layout chrome.
- **Typography:** Clean geometric sans for labels/headings; `tabular-nums` monospace for every currency figure and percentage.
- **Strict Zero-Mock Rule:** Always render structural empty states (`₹0`, `0%`, dashed empty containers) when data arrays are empty. Never invent sample banks, card names, or amounts.

## Core Component Patterns

### 1. `SpotlightCard`
- Tracks pointer position relative to the card bounding rect and updates CSS variables `--mx` and `--my`.
- Uses a subtle radial-gradient overlay (`pointer-events-none`) that fades in smoothly on hover (`opacity-0 -> opacity-100`).
- Also supports an optional subtle edge glow matching the card's semantic accent (`indigo`, `amber`, `emerald`, `rose`, or `neutral`).
- Respects `prefers-reduced-motion` and stays GPU-composited (`opacity`, `transform`).

### 2. `CountUp`
- Smoothly interpolates numeric values from previous value to target value over `450ms–600ms` using cubic ease-out (`1 - (1 - t)^3`).
- Formats every frame using Indian currency formatting (`₹X,XX,XXX`) or percentage formatting with `tabular-nums` so digits never jitter horizontally.
- Jumps immediately to target when `prefers-reduced-motion: reduce` is active.

### 3. `FloatingDock` (View Switcher)
- Pill-shaped horizontal navigation bar (`rounded-full`, `bg-[#121215]/85`, `border border-white/[0.08]`, `backdrop-blur-xl`).
- Active tab indicator uses `motion.div` with `layoutId="activeDockPill"` and crisp spring physics (`stiffness: 420, damping: 34, mass: 0.7`)—zero sluggish bounce.

### 4. Motion Choreography Rules
- **No sluggish springs or cartoon bounces:** Keep UI transitions in the `250ms–600ms` range.
- **Animate compositor properties only:** `transform`, `opacity`, `clip-path`.
- **Keyboard & accessibility:** Modals support `Escape` dismissal, never rely on native `alert()` or `confirm()`, and include clear focus-visible outlines.
