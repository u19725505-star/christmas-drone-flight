# MOONLIT VORTEX RUN
### A Christmas Drone-Flight Arcade Experience

![Moonlit Vortex Run — animated neon tunnel and drone hero](assets/moonlit-hero.svg)

<p align="center">
  <strong>THE CHRISTMAS DRONE-FLIGHT ARCADE · NEON TUNNEL RUN · ONE-TOUCH GAMEPLAY</strong><br/>
  <em>Navigate the winter. Collect the light. Complete the flight.</em>
</p>

<p align="center">
  <a href="https://u19725505-star.github.io/christmas-drone-flight/"><img src="https://img.shields.io/badge/PLAY_NOW-LIVE_ARCADE-00B8D9?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Play Moonlit Vortex Run live" /></a>
  <a href="https://github.com/u19725505-star/christmas-drone-flight"><img src="https://img.shields.io/badge/EXPLORE-SOURCE_REPOSITORY-2563EB?style=for-the-badge&logo=github&logoColor=white" alt="Explore source repository" /></a>
  <a href="https://github.com/u19725505-star/christmas-drone-flight#table-of-contents"><img src="https://img.shields.io/badge/READ-PROJECT_DOCUMENTATION-7C3AED?style=for-the-badge&logo=readthedocs&logoColor=white" alt="Read project documentation" /></a>
  <a href="https://github.com/u19725505-star/christmas-drone-flight/blob/main/LICENSE"><img src="https://img.shields.io/badge/VIEW-COPYRIGHT_NOTICE-B91C1C?style=for-the-badge&logo=creativecommons&logoColor=white" alt="View copyright and permissions" /></a>
</p>

---

## Table of Contents

1. [Project Abstract](#project-abstract)
2. [Concept and Design Objectives](#concept-and-design-objectives)
3. [Gameplay Overview](#gameplay-overview)
4. [Scoring Model](#scoring-model)
5. [Controls and Player Interaction](#controls-and-player-interaction)
6. [Visual and Audio Systems](#visual-and-audio-systems)
7. [Technical Architecture](#technical-architecture)
8. [Run Structure and Player Progression](#run-structure-and-player-progression)
9. [Leaderboard and Data Persistence](#leaderboard-and-data-persistence)
10. [Installation and Local Execution](#installation-and-local-execution)
11. [Deployment with GitHub Pages](#deployment-with-github-pages)
12. [Optional Shared Leaderboard Configuration](#optional-shared-leaderboard-configuration)
13. [Compatibility and Implementation Notes](#compatibility-and-implementation-notes)
14. [Project Scope and Future Development](#project-scope-and-future-development)
15. [Copyright and Permissions](#copyright-and-permissions)
16. [Author](#author)

---

## Project Abstract

**Moonlit Vortex Run** is a browser-based Christmas-themed drone-flight arcade game built around a deliberately simple interaction model: the player pilots a drone through a rapidly approaching sequence of presents, barriers, and illuminated winter scenery using a single primary touch action.

The experience combines lane-based navigation, progressively increasing flight intensity, score-bearing collectibles, collision penalties, synthesized audio feedback, and a concluding landing sequence. Its visual presentation uses HTML5 Canvas rendering to create depth cues, a receding tunnel, curved flight paths, and a high-speed sense of motion without requiring a heavyweight 3D engine or external game framework.

The project is implemented with standard web technologies and is designed to run as a static website. Its development emphasizes low-cost accessibility, responsive interaction, immediate feedback, and a self-contained arcade experience suitable for desktop browsers and touch-enabled devices.

## Concept and Design Objectives

The central design problem is to make an arcade flight experience understandable almost immediately while retaining enough visual and scoring complexity to reward repeated play.

The project follows five guiding objectives:

1. **Low interaction overhead.** A single primary touch gesture supports lane changes, reducing the learning curve on mobile devices.
2. **Legible feedback.** Collectibles, hazards, score changes, and collision events use distinct visual and audio signals.
3. **Perceived depth and velocity.** Perspective scaling, tunnel geometry, environmental motion, and a curved track create a roller-coaster-like visual impression.
4. **Progression with a defined endpoint.** Flight intensity increases during a run, which culminates in a landing sequence rather than an indefinitely continuing session.
5. **Accessible distribution.** The game uses a static web stack and can be hosted through GitHub Pages without a paid runtime or build service.

![Animated flight tunnel section header](assets/moonlit-flight.svg)

## Gameplay Overview

The player pilots a drone through a winter environment with three flight lanes. Objects approach the player, requiring timely lane selection and hazard avoidance.

| Element | Gameplay role |
|---|---|
| Green present | Positive-score collectible |
| Gold present | Higher-value collectible |
| Red cursed present | Negative-score hazard |
| Closed fence lane | Collision penalty |
| Open fence lane | Safe passage and score reward |
| Winter environment | Atmospheric setting and visual depth |

A completed run proceeds into a Christmas landing scene. The player can then review the result and begin another run.

## Scoring Model

The scoring system rewards collection and successful navigation while penalizing hazardous choices.

| Event | Score change |
|---|---:|
| Collect a green present | **+500** |
| Collect a gold present | **+200** |
| Hit a red cursed present | **−200** |
| Hit a closed fence lane | **−200** |
| Pass through an open fence lane | **+100** |

The score is presented during play, with additional feedback when a scoring event occurs. The game also tracks the player's best result locally.

## Controls and Player Interaction

### Touch and iPad

- Tap the playfield to change flight lanes.
- The on-screen **DODGE** control provides the primary visible action.
- Enter a pilot name before beginning a run.

### Keyboard

- **Left Arrow / A:** move left.
- **Right Arrow / D / Space:** move to the next lane.

The game is designed around short, direct inputs. On touch devices, begin the experience with a user gesture; this also allows supported browsers to unlock audio playback under their media-interaction policies.

## Visual and Audio Systems

### Perspective rendering

The flight scene is drawn with the **HTML5 Canvas 2D API**. Perspective is suggested through expanding tunnel ribs, curved track rails, scaling, environmental streaks, and camera-banking effects. These techniques create a pseudo-3D presentation; the current renderer is not a WebGL or polygon-based 3D engine.

### Winter environment

The visual direction combines an illuminated tunnel, evergreen scenery, snowfall, a moonlit sky, and festive roadside details. The landing sequence provides a contrasting destination after the high-speed flight.

### Audio feedback

The game uses browser audio synthesis to provide event-driven sound effects, including startup and flight feedback, collectible cues, lane movement, collisions, gate passage, and landing. Actual playback behavior can vary by browser and device, particularly where audio must be initiated by a user gesture.

![Animated engineering section header](assets/moonlit-engineering.svg)

## Technical Architecture

The application is intentionally lightweight and client-side.

| Layer | Technology | Responsibility |
|---|---|---|
| Document structure | HTML5 | Game interface, panels, and controls |
| Presentation | CSS | Layout, responsive styling, and visual treatment |
| Rendering | HTML5 Canvas 2D | Flight scene, objects, effects, and perspective |
| Game logic | Vanilla JavaScript | State, movement, collisions, scoring, and progression |
| Audio | Web Audio API | Synthesized sound feedback |
| Local persistence | Web Storage (`localStorage`) | Best score and local leaderboard |
| Optional remote data | Supabase REST | Shared leaderboard integration, when configured |
| Hosting | GitHub Pages | Static website delivery |

### Design characteristics

- No framework or package installation is required for the static game.
- No compilation or bundling step is required.
- Core gameplay runs in the browser.
- Local score persistence does not require an account or remote database.
- Optional remote leaderboard support is separate from the default local experience.

## Run Structure and Player Progression

A typical session follows this sequence:

1. **Pilot identification:** the player enters a name.
2. **Flight briefing:** the player reviews the objective and controls.
3. **Flight:** the player collects presents and navigates hazards.
4. **Progression:** the challenge intensifies as the run advances.
5. **Landing:** the completed flight transitions to the Christmas landing sequence.
6. **Result and replay:** the score is recorded locally and the player may begin again.

The current run is designed around a timed flight followed by a landing sequence. Replay returns the interface to its opening flow; locally stored leaderboard results are retained by the browser.

## Leaderboard and Data Persistence

The default leaderboard is **device-local**. Scores are stored in the browser's local storage, so they remain associated with that browser profile and device.

This means:

- Scores can persist between visits on the same browser when local storage remains available.
- Clearing browser data or using a different browser/device may remove or omit those results.
- The default configuration does not synchronize scores between different players or devices.

A shared leaderboard requires a separately configured backend. The project includes an optional Supabase integration path, but it is not active merely by cloning or deploying the repository.

## Installation and Local Execution

The project is a static website.

1. Clone or download this repository.
2. Open the project directory.
3. Open `index.html` in a modern browser.

For a local development server, use any static-file server of your choice. No dependency installation or build command is required by the current project.

## Deployment with GitHub Pages

The game is intended to be served from the root of the repository's `main` branch using GitHub Pages.

1. Open the repository's **Settings** page.
2. Select **Pages**.
3. Under the build and deployment settings, choose deployment from a branch.
4. Select the `main` branch and the root (`/`) directory.
5. Save the configuration and allow GitHub Pages to publish the site.

**Published game:**  
https://u19725505-star.github.io/christmas-drone-flight/

**Repository:**  
https://github.com/u19725505-star/christmas-drone-flight

A GitHub Actions workflow may be used to publish the site. Deployment status should be verified in the repository's Actions tab rather than inferred from a successful source-code commit.

## Optional Shared Leaderboard Configuration

The optional remote leaderboard path uses Supabase. To enable it, create a Supabase project, configure a table and row-level security policies, and provide the public project URL and anon/publishable key in the game's expected configuration fields.

A starting table definition is:

```sql
create table public.scores (
  id bigint generated by default as identity primary key,
  player_name text not null
    check (char_length(player_name) between 1 and 16),
  score integer not null
    check (score >= 0),
  created_at timestamptz not null default now()
);

alter table public.scores enable row level security;

create policy "scores are readable by everyone"
on public.scores
for select to anon
using (true);

create policy "players can submit scores"
on public.scores
for insert to anon
with check (
  score >= 0
  and char_length(player_name) between 1 and 16
);
```

Configure the public project URL and anon/publishable key in the integration settings in `game.js`. The exact configuration must match the current code.

**Security note:** never place a Supabase service-role key, database password, or other privileged secret in browser-delivered JavaScript. Public client keys must be paired with appropriately restrictive row-level security policies. Client-submitted scores should not be treated as tamper-proof; a production competitive leaderboard would need server-side validation and abuse controls.

Until this configuration is completed and tested, the local leaderboard remains the operative leaderboard.

## Compatibility and Implementation Notes

- Use a modern browser with HTML5 Canvas and Web Audio support.
- Touch input is intended for phones and tablets; keyboard input is available on desktop.
- Audio may remain muted until the player interacts with the page, depending on browser policy.
- Local leaderboard persistence depends on browser storage being available.
- Performance and audio behavior may differ across devices and browsers.
- The visual tunnel is a Canvas-based perspective effect, not a full 3D simulation.

![Animated landing and release section header](assets/moonlit-landing.svg)

## Project Scope and Future Development

The current release establishes the core arcade loop, three-lane navigation, collectible and hazard scoring, a winter visual environment, synthesized audio feedback, local score persistence, and a landing/replay flow.

Potential future engineering directions include:

- A validated cross-device leaderboard with server-side score verification.
- More varied obstacle patterns and difficulty profiles.
- Expanded accessibility options, including adjustable motion and audio controls.
- Performance profiling on a wider range of mobile hardware.
- A dedicated WebGL or 3D engine implementation if fully modeled three-dimensional flight becomes a project requirement.

These are possible extensions, not claims about features already delivered in the current release.

## Copyright and Permissions

**Copyright (c) 2026 Umar Tabbsum. All rights reserved.**

Moonlit Vortex Run and its original project materials—including original source code, game logic, visual design, graphics, text, synthesized audio, and branding—are proprietary. No permission is granted to copy, reproduce, modify, distribute, sublicense, sell, or create derivative works from this project or any substantial part of it without prior written permission, except where applicable law permits.

See the repository's [LICENSE](LICENSE) for the full notice. Third-party services, platform tools, browser APIs, and separately identified third-party materials remain subject to their respective owners' terms and licenses.

Copyright protection generally arises automatically for original work fixed in a tangible medium. This repository notice is not a formal copyright registration. Registration with the U.S. Copyright Office is a separate process and can provide important enforcement benefits.

## Author

**Umar Tabbsum**  
Creator and developer of Moonlit Vortex Run.

---

<p align="center">
  <strong>MOONLIT VORTEX RUN</strong><br>
  <em>Navigate the winter. Collect the light. Complete the flight.</em><br><br>
  © 2026 Umar Tabbsum · All rights reserved.
</p>
