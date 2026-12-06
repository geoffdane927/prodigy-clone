# Mathbound — Elemental Wilds RPG

A browser-based top-down exploration RPG prototype built with HTML, CSS and JavaScript.

## Run it
Open `index.html` in a modern browser, or enable GitHub Pages (Settings → Pages → Deploy from branch → main → /(root)).

## Controls
- Walk with **WASD** or the **arrow keys**. Mobile players can use the on-screen direction pad.
- Explore the forest. Walking through tall grass has a chance to trigger a wild encounter.

## Elemental survival challenges
- **Fire — Rising Lava Parkour:** move between platforms and jump with Space. Lava rises over time. Your achieved height reduces damage if you fall; reaching the summit avoids damage entirely.
- **Air — Storm Raid:** dodge incoming projectiles with movement. Space fires counter-shots.
- **Water — Current Run:** steer through currents, avoid whirlpools and ride favorable flows to reach the exit.
- **Earth — Quake Shelter:** avoid falling boulders and ground hazards. Space activates a temporary protective stone shield.

Success damages the creature. Getting hit costs health; each element has distinct ways to avoid or reduce damage.

## Progression
- Earn 2 coins per elapsed minute, including offline time on this browser save.
- Victories award XP and levels.
- At levels 20, 40, 60… progress pauses until you evolve your pet for 20 coins.
- Progress is stored in browser localStorage.

This is a playable prototype foundation, not a finished multiplayer game.