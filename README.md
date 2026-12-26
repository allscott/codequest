# Code Quest

A game that teaches Python, level by level: 96 levels across 9 worlds, from `print("Hello, World!")` to a first-person 3D maze game written from scratch.

- Worlds 1–5: core Python (variables, if/else, loops, functions, lists, dictionaries) with Pixel on a grid
- World 6 on: real **Pygame Zero**. The same code runs outside the browser with `pgzrun game.py`
- World 7: classes and objects · World 8: advanced 2D (states, tile maps, animation, AI, camera, particles) · World 9: 3D (perspective, rotation, raycasting)
- Every new idea gets a try-it-first warm-up, a MakeCode-vs-Python comparison, practice and a challenge; each world ends in a boss level
- 💾 Download any game as a zip (code + images + sounds) to play on your own computer
- 🎮 Every level says what it's for ("You're building..."), and text levels play out on a game screen driven by the player's real code
- 🕹️ A mini-game after every boss that runs on the player's own level code, which they can tweak
- Player profiles, XP, stars, badges; PIN-protected parent view with plain-English progress and real-world rewards
- 📶 Works offline: open it once with wifi, wait for "Works without wifi" on the start screen, then play anywhere

Everything the game needs is in this repo (Python itself is in `vendor/pyodide`). `sw.js` saves it in the browser. For a release, bump the version in `index.html` and `js/app.js`; add any new file to the list in `sw.js`.

Play: https://allscott.github.io/codequest/
