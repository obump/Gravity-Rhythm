# Gravity Rhythm

Gravity Rhythm is a React and Three.js rhythm action game where the player runs through 3D courses and turns on beat. The game includes stage progression, coins, stars, cosmetics, themes, items, and an endless mode.

## Features

- 3D rhythm runner gameplay powered by Three.js
- 20 regular stages plus endless mode
- Stage-specific BPM, speed, course patterns, and mechanics
- Coin collection, star ratings, and best-score persistence
- Shop system with skins, themes, and consumable items
- Background music, sound effects, and volume control
- Capacitor Android project support
- AdMob service integration structure

## Tech Stack

- React 19
- Vite 7
- Three.js
- Capacitor 8
- @capacitor-community/admob

## Getting Started

### Install dependencies

```bash
npm install
```

### Run the development server

```bash
npm run dev
```

Open the local URL printed by Vite in your terminal.

### Build for production

```bash
npm run build
```

The production build is generated in the `dist` directory.

### Preview the production build

```bash
npm run preview
```

## Android

Build the web app and sync it into the Capacitor Android project:

```bash
npm run android:build
```

Open the Android project in Android Studio:

```bash
npm run cap:android
```

Capacitor app settings are defined in `capacitor.config.json`.

## Project Structure

```text
src/
  App.jsx                 App state, navigation, storage, and monetization flow
  main.jsx                React entry point
  components/             Menu, stage select, shop, tutorial, and game UI
  game/                   Game scene, player, stages, input, and rhythm judging
  services/               Ad service integration
  styles/                 Global styles
  backgrand/              Background and item image assets
  bgm/                    Music and sound effects
  skin/                   Player skin image assets
android/                  Capacitor Android project
dist/                     Web build output
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production web app |
| `npm run preview` | Preview the production build |
| `npm run cap:sync` | Sync web assets with Capacitor |
| `npm run cap:android` | Open the Android project |
| `npm run android:build` | Build web assets and sync Android |

## License

No license has been specified yet.
