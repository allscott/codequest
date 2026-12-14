// Code Quest: worlds and levels.
// Level fields: id (stable slug), world, title, type (code | fix | predict | translate), mode (console | grid | game),
// boss, story, learn (HTML), bridge {blocks, py} (MakeCode next to Python), warmup {text, code} (try-it-first step),
// task (HTML), setup (Python, grid levels), inject (variables the "game" sets), starter, check (Python, defines check()),
// hints (3, each more helpful). Predict levels have choices + answer + explain instead of a check.

window.CQ_WORLDS = [
  { n: 1, name: "Boot Camp", icon: "🚀", color: "#3ddc84",
    parent: "The very basics: printing messages, giving the computer step-by-step commands, storing information in variables, and doing math.",
    skill: "Python basics" },
  { n: 2, name: "Decision Dungeon", icon: "🗝️", color: "#ffc83d",
    parent: "Making decisions with if / else: the program checks something and picks what to do, like a game deciding if you have enough coins to open a door.",
    skill: "Decisions (if/else)" },
  { n: 3, name: "Loop Lagoon", icon: "🌀", color: "#3d8bff",
    parent: "Loops: making code repeat. Instead of writing the same line 10 times, you tell the computer 'do this 10 times' or 'keep going until...'.",
    skill: "Loops (repeat)" },
  { n: 4, name: "Function Forge", icon: "🔨", color: "#ff9f1c",
    parent: "Functions: building your own reusable commands. Like making a custom block in MakeCode, then using it over and over.",
    skill: "Functions (custom commands)" },
  { n: 5, name: "Data Caves", icon: "💎", color: "#a66cff",
    parent: "Lists and dictionaries: storing lots of information together, like an inventory of items, a scoreboard, or a player's stats.",
    skill: "Lists & data" },
  { n: 6, name: "Game Builder Galaxy", icon: "🎮", color: "#ff4d4d",
    parent: "Building real games with Pygame Zero, the same game library used by real coders and the DK book: pictures (actors), the game loop, arrow keys, jumping, collisions and shooting. Everything from here on also runs on the ThinkPad with the Download button.",
    skill: "Real games (Pygame Zero)" },
  { n: 7, name: "Object Outpost", icon: "🧱", color: "#1ec8b8",
    parent: "Classes and objects: the way real games organize players, enemies and bullets. One 'blueprint' (class) makes as many things (objects) as you want, each with its own position, speed and health.",
    skill: "Objects & classes" },
  { n: 8, name: "Pro Studio", icon: "🕹️", color: "#ff7ac6",
    parent: "Advanced 2D game techniques: title and game-over screens, platforms, levels designed as text maps, walls, animation, enemy AI, timers, a scrolling camera and particle effects. The boss is designing and building a complete game from scratch.",
    skill: "Advanced 2D games" },
  { n: 9, name: "3D Dimension", icon: "🧊", color: "#ffc83d",
    parent: "How 3D graphics actually work, built from scratch: angles with sine and cosine, perspective (far things look smaller), a spinning 3D cube, and a raycaster, the technique behind the first 3D shooter games. The final boss is a first-person 3D maze game.",
    skill: "3D graphics" },
];

window.CQ_LEVELS = [
// ======================================================================= WORLD 1: BOOT CAMP
{
  id: "hello", world: 1, title: "Hello, World!", type: "code", mode: "console",
  story: "Every coder's first mission: make the computer say hello. Welcome to Code Quest, recruit!",
  learn: `<p>In MakeCode you dragged blocks. In Python you <b>type</b> them. <code>print()</code> shows a message.</p>
<p>Words go inside quotes, and the quotes go inside the ( ).</p>`,
  bridge: { blocks: [{ c: "say", t: 'splash "Hi!"' }], py: 'print("Hi!")' },
  warmup: { text: "Press <b>▶ RUN</b> and watch the output box. Then change <code>Pixel</code> to your name and run it again!", code: 'print("Hi, I am Pixel!")\n' },
  task: `Print the message <code>Hello, World!</code>`,
  starter: `# Lines starting with # are notes. Python skips them.\n`,
  check: `
def check():
    if not lines:
        return False, 'Nothing printed yet. Use print("Hello, World!")'
    if any("hello, world" in l.lower() for l in lines):
        return True, "You just wrote your first line of Python!"
    return False, "You printed something, but not Hello, World! Check the spelling and the comma."
`,
  hints: ["Use print with your message inside it.", 'Your message needs quotes: "Hello, World!"', 'Type exactly: print("Hello, World!")'],
},
{
  id: "title", world: 1, title: "Title Screen", type: "code", mode: "console",
  story: "Every game needs a title screen. Make one for YOUR game!",
  learn: `<p>Each <code>print()</code> makes a new line. Python runs your lines <b>top to bottom</b>.</p>
<pre>print("Line one")
print("Line two")</pre>`,
  task: `Print 3 lines:<br>1. your game's name<br>2. <code>Press START</code><br>3. <code>Made by</code> and your name`,
  starter: `print("SPACE DUCKS")\n`,
  check: `
def check():
    if len(lines) < 3:
        return False, f"You printed {len(lines)} line(s). You need 3. Use 3 print lines."
    if not any("press start" in l.lower() for l in lines):
        return False, "One line should say Press START"
    if not any("made by" in l.lower() for l in lines):
        return False, "One line should say Made by, then your name"
    return True, "Awesome title screen! One print per line."
`,
  hints: ["Add two more print lines under the first one.", 'print("Press START")', 'print("Made by Kael")'],
},
{
  id: "move", world: 1, title: "Make a Move", type: "code", mode: "grid",
  story: "Meet Pixel! Pixel needs to reach the flag, but only moves when you give commands.",
  learn: `<p><code>move_right(2)</code> walks Pixel 2 squares right. The number in the ( ) is how far.</p>
<p>There's also <code>move_left()</code>, <code>move_up()</code> and <code>move_down()</code>.</p>`,
  bridge: { blocks: [{ c: "move", t: "move right 2" }], py: "move_right(2)" },
  warmup: { text: "Press <b>▶ RUN</b> and watch Pixel walk. Then change the <code>2</code> to a <code>4</code> and run it again.", code: "move_right(2)\n" },
  task: `Get Pixel to the flag 🏁. Count the squares!`,
  setup: `_level(hero=(2,6), goal=(7,6))`,
  starter: `move_right(1)\n`,
  check: `
def check():
    if tuple(state["hero"]) == state["goal"]:
        return True, "Pixel made it! You gave the computer exact instructions. That's coding."
    return False, "Not on the flag yet. Count how many squares away it is."
`,
  hints: ["Pixel only needs to go right. How many squares?", "Change the 1 to a bigger number.", "move_right(5)"],
},
{
  id: "detour", world: 1, title: "Detour", type: "code", mode: "grid",
  story: "A wall is in the way! Pixel needs more than one command.",
  learn: `<p>Put each command on its <b>own line</b>. Pixel does them in order, top to bottom.</p>
<pre>move_down(1)
move_right(3)</pre>`,
  task: `Go around the wall to reach the flag.`,
  setup: `_level(hero=(2,3), goal=(8,6), walls=[(5,y) for y in range(0,6)])`,
  starter: `# Write your code here\n`,
  check: `
def check():
    if tuple(state["hero"]) == state["goal"]:
        return True, "Around the wall! Breaking a path into steps is called an algorithm."
    if state["bumps"]:
        return False, "BONK! Pixel hit the wall. Go down first, then right."
    return False, "Not on the flag yet. Go down to the flag's row, then right."
`,
  hints: ["The wall goes all the way to the top. Go down first.", "Down 3 squares gets Pixel below the wall.", "move_down(3)\nmove_right(6)"],
},
{
  id: "blocks1", world: 1, title: "Blocks to Python", type: "translate", mode: "grid",
  story: "Here's a block program. Rewrite it in Python. Each block becomes one line!",
  learn: `<p><code>say("Hi!")</code> makes Pixel talk in a speech bubble.</p>`,
  task: `Turn these blocks into Python:`,
  blocks: [{ c: "event", t: "on start", kids: [{ c: "move", t: "move right 3" }, { c: "move", t: "move down 2" }, { c: "say", t: 'say "Made it!"' }] }],
  setup: `_level(hero=(3,3), goal=(6,5))`,
  starter: `# on start:\n`,
  check: `
def check():
    if tuple(state["hero"]) != state["goal"]:
        return False, "Pixel didn't end on the flag. Right 3, then down 2."
    if not any("made it" in s.lower() for s in state["said_all"]):
        return False, 'Pixel made it, but didn\\'t say "Made it!". Use say().'
    return True, "Perfect translation! Blocks and Python are the same ideas, just typed."
`,
  hints: ["Three blocks = three lines.", "Use move_right(), move_down() and say().", 'move_right(3)\nmove_down(2)\nsay("Made it!")'],
},
{
  id: "vars", world: 1, title: "Variables", type: "code", mode: "console",
  story: "Games remember things: your name, your lives, your score. They keep them in variables.",
  learn: `<p>A <b>variable</b> is a labeled box. <code>=</code> puts something in it.</p>
<p>Words need quotes. Numbers don't. Commas in <code>print()</code> add spaces.</p>`,
  bridge: { blocks: [{ c: "var", t: "set lives to 3" }], py: "lives = 3" },
  warmup: { text: "Run it. Then change <code>lives</code> to <code>9</code> and run it again. The print line uses whatever is in the box!", code: 'player = "Pixel"\nlives = 3\nprint(player, "has", lives, "lives")\n' },
  task: `Make <code>player</code> with your name and <code>lives</code> set to <code>3</code>. Print them like the warm-up did.`,
  starter: `player = \nlives = \n`,
  check: `
def check():
    p, l = ns.get("player"), ns.get("lives")
    if not isinstance(p, str) or not p.strip():
        return False, 'player should be a name in quotes, like player = "Max"'
    if l != 3 or not isinstance(l, int):
        return False, "lives should be the number 3 (no quotes)."
    if not any(p in x and "3" in x for x in lines):
        return False, 'Now print them: print(player, "has", lives, "lives")'
    return True, "Variables stored! Every game you've made used these."
`,
  hints: ["Words need quotes. Numbers don't.", 'player = "Kai" and lives = 3', 'Last line: print(player, "has", lives, "lives")'],
},
{
  id: "vars-change", world: 1, title: "Cha-Ching!", type: "code", mode: "console",
  story: "You found 3 treasure chests with 10 coins each! Update your coins after each one.",
  learn: `<p>To change a variable, take what's in it, add to it, and put it back:</p>
<pre>coins = coins + 10</pre>`,
  bridge: { blocks: [{ c: "var", t: "change coins by 10" }], py: "coins = coins + 10" },
  task: `Keep <code>coins = 0</code> at the top. That's your starting amount. Below it, add 10 to <code>coins</code> three times (one line per chest). Then print <code>coins</code> (no quotes!).`,
  starter: `coins = 0\n`,
  check: `
def check():
    if ns.get("coins") != 30:
        return False, f"coins should end at 30, but it's {ns.get('coins')}."
    if "30" in code or code.count("+") < 3:
        return False, "Use coins = coins + 10 three times, instead of typing 30."
    if "coins" in [l.lower() for l in lines]:
        return False, 'You printed the WORD coins. Quotes mean "show these exact letters." Take the quotes away to show what is inside the variable: print(coins)'
    if not lines or lines[-1] != "30":
        return False, "Print coins at the end."
    return True, "30 coins! That's exactly like 'change coins by 10'."
`,
  hints: ["Each chest is one line: coins = coins + 10", "Write that line three times.", "coins = coins + 10\ncoins = coins + 10\ncoins = coins + 10\nprint(coins)"],
},
{
  id: "score-math", world: 1, title: "Score Math", type: "code", mode: "console",
  story: "7 coins worth 10 points each, plus a 25 point bonus. What's the final score?",
  learn: `<p>Python does math: <code>+</code> <code>-</code> <code>*</code> (times) <code>/</code> (divide).</p>
<pre>total = apples * 2 + 1</pre>`,
  task: `Finish line 3: make <code>score</code> out of the words <code>coins</code> and <code>bonus</code>, so Python does the math (don't type the answer!). Then print it.`,
  starter: `coins = 7\nbonus = 25\nscore = \nprint(score)\n`,
  check: `
def check():
    if ns.get("score") != 95:
        return False, "score should come out to 95. Coins are worth 10 each, then add the bonus."
    if not uses("coins", "bonus") or "95" in code:
        return False, "Right answer! Now make Python do the math: on the score line, use the words coins and bonus instead of 95, like the apples example (each coin is worth 10, and * means times)."
    if "score" in [l.lower() for l in lines]:
        return False, 'You printed the WORD score. Quotes mean "show these exact letters." Take the quotes away: print(score)'
    if "95" not in lines:
        return False, "Print the score at the end: print(score)"
    return True, "95 points! Using variables means the math still works if the coins change."
`,
  hints: ["Each coin is worth 10, so multiply coins by 10.", "Then add the bonus.", "score = coins * 10 + bonus"],
},
{
  id: "bug-score", world: 1, title: "Bug Hunt", type: "fix", mode: "console",
  story: "🐛 Bugs got into this code! Fixing bugs is a coder superpower.",
  learn: `<p>Press <b>RUN</b> first and read the red message. It tells you the line.</p>
<p>Look for missing quotes, missing commas, and Capital letters (<code>Print</code> isn't <code>print</code>).</p>`,
  task: `Fix it so it prints <code>Final score: 120</code> and <code>Game over!</code>`,
  starter: `score = 120\nprint("Final score:" score)\nPrint("Game over!)\n`,
  check: `
def check():
    if not any("final score: 120" in l.lower() for l in lines):
        return False, "The first line should print Final score: 120"
    if not any("game over!" in l.lower() for l in lines):
        return False, "The second message should print Game over!"
    return True, "Bugs squashed! 🐛💥"
`,
  hints: ["Run it and read the error. Fix one line at a time.", "Line 2 needs a comma between the words and score.", 'Line 3: lowercase print, and close the quote: print("Game over!")'],
},
{
  id: "brain-vars", world: 1, title: "Brain Scan", type: "predict", mode: "console",
  story: "Pros can read code and know what it'll do. Use your brain, not the RUN button!",
  learn: `<p>When a variable changes, the new value replaces the old one. Go line by line.</p>`,
  task: `What will this print?`,
  starter: `x = 4\nx = x + 3\nx = x * 2\nprint(x)\n`,
  choices: ["7", "14", "11", "8"], answer: 1,
  explain: "x starts at 4, then 4 + 3 = 7, then 7 × 2 = 14.",
  hints: ["Keep track of x one line at a time.", "After line 2, x is 7.", "Line 3 doubles it."],
},
{
  id: "boss1", world: 1, title: "BOSS: Boot Camp Final", type: "code", mode: "grid", boss: true,
  story: "👾 BOOT CAMP BOSS! Use everything you learned: variables, math, moving and talking.",
  learn: `<p>You can put a variable inside a command: <code>move_up(rise)</code> moves however many squares are in <code>rise</code>.</p>`,
  task: `1. Make <code>across = 6</code> and <code>rise = 5</code><br>2. Move Pixel right <code>across</code> and up <code>rise</code> (use the variables!)<br>3. Print the total steps using math (<code>across + rise</code>)<br>4. Make Pixel say a victory line`,
  setup: `_level(hero=(1,9), goal=(7,4), coins=[(4,9),(7,6)])`,
  starter: `# 👾 Boss time! Write your code here\n`,
  check: `
def check():
    import re
    if ns.get("across") != 6 or ns.get("rise") != 5:
        return False, "Make the variables: across = 6 and rise = 5"
    if not re.search(r"move_right\\(\\s*across\\s*\\)", code) or not re.search(r"move_up\\(\\s*rise\\s*\\)", code):
        return False, "Move with the variables: move_right(across) and move_up(rise)"
    if tuple(state["hero"]) != state["goal"]:
        return False, "Pixel didn't reach the flag. Right first, then up."
    if "11" not in lines or "11" in code:
        return False, "Print the total with math: print(across + rise)"
    if not state["said_all"]:
        return False, "Last step: make Pixel say something with say()"
    return True, "👾 BOSS DEFEATED! You finished Boot Camp!"
`,
  hints: ["Start with the two variables, one per line.", "move_right(across) then move_up(rise), then print(across + rise)", 'across = 6\nrise = 5\nmove_right(across)\nmove_up(rise)\nprint(across + rise)\nsay("Boss down!")'],
},
// ======================================================================= WORLD 2: DECISION DUNGEON
{
  id: "if", world: 2, title: "If This, Then That", type: "translate", mode: "console",
  story: "The game has a variable called health. When it gets low, warn the player!",
  learn: `<p><code>if</code> runs code <b>only when something is true</b>. The colon <code>:</code> and the indent (4 spaces) show what's inside, like blocks nested inside an if block.</p>
<p>Compare with <code>&lt;</code> less than, <code>&gt;</code> greater than, <code>==</code> equal.</p>
<p><b>⚠️ = or ==?</b> One <code>=</code> <b>stores</b> a value: <code>health = 10</code> means "health becomes 10". Two <code>==</code> <b>ask a question</b>: <code>health == 10</code> means "is health equal to 10?" Inside an <code>if</code>, you're always asking, so never use a single <code>=</code> there.</p>`,
  bridge: { blocks: [{ c: "logic", t: "if health < 30 then", kids: [{ c: "say", t: 'splash "Low health!"' }] }], py: 'if health < 30:\n    print("Low health!")' },
  warmup: { text: "Run it. Then change <code>health = 10</code> to <code>health = 80</code> and run again. Why did nothing print?", code: 'health = 10\nif health < 30:\n    print("Low health!")\n' },
  task: `Now write the if yourself. The game already sets <code>health</code> for you, so don't make it.`,
  blocks: [{ c: "logic", t: "if health < 30 then", kids: [{ c: "say", t: 'print "Low health!"' }] }],
  starter: `# health is set by the game. Write your if below.\n`,
  inject: { health: 25 },
  check: `
def check():
    import re
    if re.search(r"^\\s*health\\s*=", code, re.M):
        return False, "Don't set health yourself. The game sets it. Just write the if."
    low, high, edge = rerun(inject={"health": 12}), rerun(inject={"health": 80}), rerun(inject={"health": 30})
    for t in (low, high, edge):
        if t.error:
            return False, t.error
    if not any("low health" in l.lower() for l in low.lines):
        return False, "When health is 12, it should print Low health!"
    if high.lines:
        return False, "When health is 80, nothing should print. Is your print indented under the if?"
    if edge.lines:
        return False, "When health is exactly 30, it shouldn't warn. Use < 30."
    return True, "I tested health 12, 30 and 80. Your if worked every time!"
`,
  hints: ["Start with: if health < 30:", "The print goes on the next line, indented 4 spaces (press Tab).", 'if health < 30:\n    print("Low health!")'],
},
{
  id: "speed", world: 2, title: "Speed Trap", type: "code", mode: "console",
  story: "Your kart game needs a speed warning. The game sets speed.",
  learn: `<p>Same pattern as before: <code>if</code>, the check, a colon, then an indented line.</p><p>Comparing numbers, just like the MakeCode compare blocks:</p><table class="cmp-table">
<tr><td><code>speed &gt; 100</code></td><td>more than 100</td></tr>
<tr><td><code>speed &lt; 100</code></td><td>less than 100</td></tr>
<tr><td><code>speed &gt;= 100</code></td><td>100 or more</td></tr>
<tr><td><code>speed == 100</code></td><td>EXACTLY 100, only that one number</td></tr></table>`,
  task: `If <code>speed</code> is more than 100, print <code>Too fast!</code><br>Your code has to work for <b>any</b> speed, not just one number.`,
  starter: `# speed is set by the game\n`,
  inject: { speed: 120 },
  check: `
def check():
    for s, should in ((120, True), (150, True), (101, True), (100, False), (40, False)):
        t = rerun(inject={"speed": s})
        if t.error:
            return False, t.error
        said = any("too fast" in l.lower() for l in t.lines)
        if said != should:
            tip = cmp_tip("speed", ">", 100)
            base = f"I tested speed = {s}: it {'should' if should else 'should NOT'} print Too fast!"
            return False, base + (" 💡 " + tip if tip else " I test lots of speeds, so the check must work for every number over 100.")
    return True, "Speed trap works! 🏎️"
`,
  hints: ["More than means >", "if speed > 100:", 'if speed > 100:\n    print("Too fast!")'],
},
{
  id: "else", world: 2, title: "Otherwise...", type: "code", mode: "console",
  story: "Now tell the player when they're doing fine, too.",
  learn: `<p><code>else</code> runs when the if was <b>false</b>. It lines up with the <code>if</code>.</p>`,
  bridge: { blocks: [{ c: "logic", t: "if coins >= 5 then", kids: [{ c: "say", t: 'splash "Buy it"' }] }, { c: "logic", t: "else", kids: [{ c: "say", t: 'splash "Keep saving"' }] }], py: 'if coins >= 5:\n    print("Buy it")\nelse:\n    print("Keep saving")' },
  task: `If <code>health</code> is less than 30, print <code>Low health!</code>. Otherwise print <code>You're fine!</code>`,
  starter: `if health < 30:\n    print("Low health!")\n`,
  inject: { health: 25 },
  check: `
def check():
    for h, want in ((10, "low health"), (29, "low health"), (30, "fine"), (95, "fine")):
        t = rerun(inject={"health": h})
        if t.error:
            return False, t.error
        if len(t.lines) != 1 or want not in t.lines[0].lower():
            msg = "Low health!" if "low" in want else "You're fine!"
            tip = cmp_tip("health", "<", 30)
            return False, f"I tested health = {h}: it should print just: {msg}" + (" 💡 " + tip if tip else "")
    return True, "If/else mastered. Your code picks one path, never both."
`,
  hints: ["Add an else: line.", "else: lines up with if (no spaces in front). Its print is indented.", 'else:\n    print("You\'re fine!")'],
},
{
  id: "elif", world: 2, title: "Medal Ceremony", type: "code", mode: "console",
  story: "Players earn a medal. The game gives you their score.",
  learn: `<p>More than two choices? Use <code>elif</code> ("else if"). Python checks in order and runs the <b>first</b> true one.</p>
<pre>if temp > 90:
    print("Hot")
elif temp > 60:
    print("Nice")
else:
    print("Cold")</pre>`,
  task: `Print the medal:<br>• 100 or more → <code>Gold</code><br>• 50 or more → <code>Silver</code><br>• anything else → <code>Bronze</code>`,
  starter: `# score is set by the game\n`,
  inject: { score: 75 },
  check: `
def check():
    for s, want in ((150, "gold"), (100, "gold"), (99, "silver"), (50, "silver"), (49, "bronze"), (0, "bronze")):
        t = rerun(inject={"score": s})
        if t.error:
            return False, t.error
        if len(t.lines) != 1 or t.lines[0].lower() != want:
            got = ', '.join(t.lines) or 'nothing'
            msg = f"I tested score = {s}. It should print just {want.title()}. Yours printed: {got}."
            if want == "gold" and t.lines and t.lines[0].lower() == "silver":
                msg += f" Python stops at the FIRST question that's Yes. {s} >= 50 is Yes, so it printed Silver and never asked about Gold. Ask the biggest question (100) first."
            elif len(t.lines) > 1:
                msg += " Only one medal should print. Use elif and else (not three separate ifs), so Python stops after the first Yes."
            return False, msg
    return True, "Tested 6 scores. Every medal was right. 🥇🥈🥉"
`,
  hints: [">= means 'or more'. Check Gold first.", "if score >= 100: ... elif score >= 50: ... else: ...", 'if score >= 100:\n    print("Gold")\nelif score >= 50:\n    print("Silver")\nelse:\n    print("Bronze")'],
},
{
  id: "smart-hero", world: 2, title: "Smart Hero", type: "code", mode: "grid",
  story: "Sometimes a wall blocks the path, sometimes not. Pixel needs code that works BOTH ways!",
  learn: `<p><code>path_clear("right")</code> is <code>True</code> or <code>False</code>. Perfect for an if! Your code gets tested on two maps.</p>`,
  task: `If the path right is clear: go right 3, then up 1.<br>Otherwise: go up 1, then right 3.`,
  setup: `_level(hero=(2,6), goal=(5,5), walls=[(3,6)])`,
  starter: `if path_clear("right"):\n    \n`,
  check: `
def check():
    a = rerun(setup='_level(hero=(2,6), goal=(5,5), walls=[(3,6)])')
    b = rerun(setup='_level(hero=(2,6), goal=(5,5))')
    for t, name in ((a, "the map WITH the wall"), (b, "the map WITHOUT the wall")):
        if t.error:
            return False, t.error
        if tuple(t.state["hero"]) != t.state["goal"]:
            return False, f"On {name}, Pixel didn't reach the flag."
    if not uses("if", "else"):
        return False, "Use if and else so it works on both maps."
    return True, "Works on both maps! That's real game AI."
`,
  hints: ["Inside the if: move_right(3) then move_up(1).", "Add else: with the moves in the other order.", 'if path_clear("right"):\n    move_right(3)\n    move_up(1)\nelse:\n    move_up(1)\n    move_right(3)'],
},
{
  id: "and", world: 2, title: "The Locked Door", type: "code", mode: "console",
  story: "The door opens only if you have the key AND at least 10 coins.",
  learn: `<p><code>and</code>: both must be true. <code>or</code>: at least one is true.</p>
<p><code>True</code> and <code>False</code> start with capital letters.</p>`,
  task: `The game sets <code>has_key</code> and <code>coins</code>. Print <code>Door opens!</code> if they have the key and 10+ coins. Otherwise <code>Locked</code>.`,
  starter: `# has_key and coins are set by the game\n`,
  inject: { has_key: true, coins: 12 },
  check: `
def check():
    for k, c, want in ((True, 12, "door opens"), (True, 10, "door opens"), (True, 9, "locked"), (False, 50, "locked"), (False, 0, "locked")):
        t = rerun(inject={"has_key": k, "coins": c})
        if t.error:
            return False, t.error
        if len(t.lines) != 1 or want not in t.lines[0].lower():
            return False, f"has_key={k}, coins={c} should print {'Door opens!' if want == 'door opens' else 'Locked'}"
    return True, "Tested 5 situations. The door is unbreakable. 🔐"
`,
  hints: ["One if with two checks joined by and.", "if has_key and coins >= 10:", 'if has_key and coins >= 10:\n    print("Door opens!")\nelse:\n    print("Locked")'],
},
{
  id: "weekend", world: 2, title: "Weekend Mode", type: "code", mode: "console",
  story: "Your game gives bonus XP on weekends! The game sets day.",
  learn: `<p>You can compare words with <code>==</code>: <code>if day == "Saturday":</code></p>
<p>Use <code>or</code> when either one counts.</p>`,
  task: `If <code>day</code> is <code>"Saturday"</code> or <code>"Sunday"</code>, print <code>Bonus XP!</code>. Otherwise print <code>Normal day</code>.`,
  starter: `# day is set by the game\n`,
  inject: { day: "Saturday" },
  check: `
def check():
    for d, want in (("Saturday", "bonus"), ("Sunday", "bonus"), ("Monday", "normal"), ("Friday", "normal")):
        t = rerun(inject={"day": d})
        if t.error:
            return False, t.error
        if len(t.lines) != 1 or want not in t.lines[0].lower():
            return False, f"When day is {d}, print {'Bonus XP!' if want == 'bonus' else 'Normal day'}"
    if not uses("or"):
        return False, "Works! Now try it with one if using or."
    return True, "Weekend bonus unlocked! 🎉"
`,
  hints: ['Each side of or needs its own ==: day == "Saturday" or day == "Sunday"', 'if day == "Saturday" or day == "Sunday":', 'if day == "Saturday" or day == "Sunday":\n    print("Bonus XP!")\nelse:\n    print("Normal day")'],
},
{
  id: "bug-password", world: 2, title: "Bug Hunt: Password", type: "fix", mode: "console",
  story: "🐛 The password checker is broken! Three bugs are hiding in here.",
  learn: `<p>Remember: <code>=</code> stores, <code>==</code> compares. if/else lines end with <code>:</code>. Lines inside an if are indented.</p>`,
  task: `Fix it so it prints <code>Access granted</code>.`,
  starter: `password = "duck"\nif password = "duck"\nprint("Access granted")\nelse:\n    print("Access denied")\n`,
  check: `
def check():
    if not any("access granted" in l.lower() for l in lines):
        return False, "It should print Access granted."
    if "==" not in code:
        return False, "Use == to compare."
    return True, "Password checker fixed! All three bugs found."
`,
  hints: ["Run it and read the error.", "Line 2 needs == and a colon at the end.", "Line 3 needs 4 spaces in front so it's inside the if."],
},
{
  id: "brain-choices", world: 2, title: "Brain Scan: Choices", type: "predict", mode: "console",
  story: "Read carefully. Only ONE message prints.",
  learn: `<p>With if / elif / else, Python stops at the first true one.</p>`,
  task: `What does this print?`,
  starter: `lives = 0\ncoins = 12\nif lives > 0 and coins > 10:\n    print("Keep playing")\nelif coins > 10:\n    print("Buy a life")\nelse:\n    print("Game over")\n`,
  choices: ["Keep playing", "Buy a life", "Game over", "Buy a life and Game over"], answer: 1,
  explain: "lives > 0 is False, so the first check fails (and needs both). coins > 10 is True, so it prints Buy a life and skips the else.",
  hints: ["Is lives > 0 true?", "With and, BOTH must be true.", "First check fails. What about the elif?"],
},
{
  id: "boss2", world: 2, title: "BOSS: Three Doors", type: "code", mode: "grid", boss: true,
  story: "👾 DUNGEON BOSS! Three different maps. One program must beat them all.",
  learn: `<p>Use <code>if</code>, <code>elif</code> and <code>else</code> with <code>path_clear()</code> to pick the open path.</p>`,
  task: `If right is clear, go right 3.<br>Otherwise, if up is clear, go up 3.<br>Otherwise, go down 3.<br>(Tested on 3 maps!)`,
  setup: `_level(hero=(3,6), goal=(3,3), walls=[(4,6)])`,
  starter: `# 👾 Boss time!\n`,
  check: `
def check():
    maps = [("_level(hero=(3,6), goal=(6,6))", "the open map"),
            ("_level(hero=(3,6), goal=(3,3), walls=[(4,6)])", "the map with a wall on the right"),
            ("_level(hero=(3,6), goal=(3,9), walls=[(4,6),(3,5)])", "the map with walls right AND up")]
    for setup, name in maps:
        t = rerun(setup=setup)
        if t.error:
            return False, t.error
        if tuple(t.state["hero"]) != t.state["goal"]:
            return False, f"On {name}, Pixel didn't reach the flag."
    if not uses("elif"):
        return False, "Use if / elif / else."
    return True, "👾 BOSS DEFEATED! Your code beat all three doors!"
`,
  hints: ["Three choices = if, elif, else.", 'if path_clear("right"): ... elif path_clear("up"): ... else: ...', 'if path_clear("right"):\n    move_right(3)\nelif path_clear("up"):\n    move_up(3)\nelse:\n    move_down(3)'],
},
// ======================================================================= WORLD 3: LOOP LAGOON
{
  id: "for", world: 3, title: "Repeat Block", type: "translate", mode: "console",
  story: "Remember the repeat block? In Python it's a for loop.",
  learn: `<p>This repeats the indented lines 3 times. The colon and indent work just like if.</p>`,
  bridge: { blocks: [{ c: "loop", t: "repeat 3 times", kids: [{ c: "say", t: 'splash "Hop!"' }] }], py: 'for i in range(3):\n    print("Hop!")' },
  warmup: { text: "Run it. Then change the <code>3</code> to <code>10</code>. Same code, 10 hops!", code: 'for i in range(3):\n    print("Hop!")\n' },
  task: `Rewrite these blocks in Python. Use a loop!`,
  blocks: [{ c: "loop", t: "repeat 5 times", kids: [{ c: "say", t: 'print "Jump!"' }] }, { c: "say", t: 'print "Landed"' }],
  starter: `# Write your code here\n`,
  check: `
def check():
    if not uses("for"):
        return False, "Use a for loop instead of copying the line 5 times."
    if [l.lower() for l in lines] != ["jump!"] * 5 + ["landed"]:
        return False, "Print Jump! five times, then Landed once. Landed should NOT be indented."
    return True, "Loop power! Even 1,000 jumps would still be 2 lines."
`,
  hints: ["for i in range(5): repeats 5 times.", 'print("Landed") has no spaces in front, so it runs after the loop.', 'for i in range(5):\n    print("Jump!")\nprint("Landed")'],
},
{
  id: "count", world: 3, title: "Count It Up", type: "code", mode: "console",
  story: "Every loop has a counter called i. Let's see it!",
  learn: `<p><code>i</code> holds the current number each time around. <code>range(1, 4)</code> counts 1, 2, 3. The last number is <b>not</b> included!</p>`,
  bridge: { blocks: [{ c: "loop", t: "for index from 1 to 3", kids: [{ c: "say", t: "splash index" }] }], py: "for i in range(1, 4):\n    print(i)" },
  task: `Print the numbers 1 to 10, one per line, using a loop.`,
  starter: `# Write your code here\n`,
  check: `
def check():
    if not uses("for"):
        return False, "Use a for loop."
    if "i" in lines:
        return False, "You printed the letter i. Take the quotes away to show the number inside i: print(i)"
    if lines != [str(n) for n in range(1, 11)]:
        got = ", ".join(lines[:12]) or "nothing"
        return False, f"It should print 1 up to 10. Yours: {got}. Remember the stop number isn't included!"
    return True, "1 to 10! You controlled the counter."
`,
  hints: ["range(start, stop): stop is NOT included.", "To end at 10, stop at 11: range(1, 11)", "for i in range(1, 11):\n    print(i)"],
},
{
  id: "paint-trail", world: 3, title: "Paint Trail", type: "code", mode: "grid",
  story: "Pixel found magic paint! Paint a red line.",
  learn: `<p><code>paint("red")</code> paints the square Pixel stands on. Loops can repeat more than one line:</p>
<pre>for i in range(3):
    paint("blue")
    move_down(1)</pre>`,
  task: `Use a loop to paint the 8 outlined squares red, going right.`,
  setup: `_level(hero=(4,6), ghost=[(4+i, 6, "red") for i in range(8)])`,
  starter: `for i in range(8):\n    \n`,
  check: `
def check():
    reds = [k for k, v in state["paint"].items() if v == COLORS["red"]]
    if not uses("for"):
        return False, "Use a loop!"
    if len(reds) != 8 or len(set(y for x, y in reds)) != 1:
        extra = " Did Pixel move after each paint?" if len(reds) == 1 else ""
        return False, f"You painted {len(reds)} red square{'s' if len(reds) != 1 else ''}. Need 8 in one row.{extra}"
    return True, "Beautiful line! Each loop painted AND moved."
`,
  hints: ["Two indented lines inside the loop: paint, then move.", 'paint("red") then move_right(1)', 'for i in range(8):\n    paint("red")\n    move_right(1)'],
},
{
  id: "bug-countdown", world: 3, title: "Bug Hunt: Countdown", type: "fix", mode: "console",
  story: "🐛 The rocket countdown is broken! It should count 10 down to 1, then blast off.",
  learn: `<p><code>range(start, stop, step)</code>: a step of <code>-1</code> counts down. <code>range(5, 0, -1)</code> gives 5, 4, 3, 2, 1.</p>`,
  task: `Fix it to print 10 down to 1, then <code>Liftoff!</code> once at the end.`,
  starter: `for i in range(10, 0):\n    print(i)\n    print("Liftoff!")\n`,
  check: `
def check():
    if "i" in lines:
        return False, "You printed the letter i. Take the quotes away to show the number inside i: print(i)"
    want = [str(n) for n in range(10, 0, -1)] + ["liftoff!"]
    if [l.lower() for l in lines] != want:
        return False, f"Print 10 down to 1, then Liftoff! once. Yours: {', '.join(lines[:12]) or 'nothing'}"
    return True, "3... 2... 1... 🚀"
`,
  hints: ["Two bugs: the range, and where Liftoff! is.", "Count down with a step of -1: range(10, 0, -1)", 'Remove the spaces before print("Liftoff!") so it runs after the loop.'],
},
{
  id: "stairs", world: 3, title: "Coin Staircase", type: "code", mode: "grid",
  story: "Coins are stacked up a staircase. Grab them all!",
  learn: `<p>See a <b>pattern</b> that repeats? That's a loop waiting to happen. What moves make one stair step?</p>`,
  task: `Collect all 6 coins with a loop. Your loop only needs 2 lines inside!`,
  setup: `_level(hero=(2,9), coins=[(3,8),(4,7),(5,6),(6,5),(7,4),(8,3)], goal=(8,3))`,
  starter: `# Write your code here\n`,
  check: `
def check():
    if state["collected"] < 6:
        return False, f"You got {state['collected']} of 6 coins."
    if not uses("for"):
        return False, "Got them all! Now do it with a loop."
    if len([l for l in code.splitlines() if l.strip() and not l.strip().startswith("#")]) > 5:
        return False, "Got them! Can you do it in just 3 lines with a loop?"
    return True, "6 coins, one tiny loop. 💰"
`,
  hints: ["One step = right 1, then up 1.", "6 steps, so repeat 6 times.", "for i in range(6):\n    move_right(1)\n    move_up(1)"],
},
{
  id: "while", world: 3, title: "While Loops", type: "code", mode: "console",
  story: "Your jetpack has 100 fuel. Each jump burns 15. How many jumps until it's empty?",
  learn: `<p>A <code>while</code> loop keeps going <b>as long as</b> something is true. Something inside must change, or it never stops!</p>`,
  bridge: { blocks: [{ c: "loop", t: "while fuel > 0", kids: [{ c: "var", t: "change fuel by -15" }] }], py: "while fuel > 0:\n    fuel = fuel - 15" },
  warmup: { text: "Run this countdown. Then change <code>n = 3</code> to <code>n = 6</code>. The loop stops when <code>n > 0</code> becomes False.", code: 'n = 3\nwhile n > 0:\n    print(n)\n    n = n - 1\nprint("Done!")\n' },
  task: `While <code>fuel</code> is more than 0: subtract 15 from fuel and add 1 to <code>jumps</code>. Then print <code>jumps</code>.`,
  starter: `fuel = 100\njumps = 0\n\n`,
  check: `
def check():
    if not uses("while"):
        return False, "Use a while loop."
    if ns.get("jumps") != 7:
        tip = cmp_tip("fuel", ">", 0)
        return False, f"jumps should end at 7, but it's {ns.get('jumps')}. " + (tip if tip else "Each time around: fuel goes down 15, jumps goes up 1.")
    if "jumps" in [l.lower() for l in lines]:
        return False, 'You printed the WORD jumps. Quotes mean "show these exact letters." Take the quotes away to show what is inside the variable: print(jumps)'
    if not lines or lines[-1] != "7":
        return False, "Print jumps after the loop (no spaces in front)."
    return True, "7 jumps! The loop figured it out for you."
`,
  hints: ["while fuel > 0:", "Inside: fuel = fuel - 15 and jumps = jumps + 1", "while fuel > 0:\n    fuel = fuel - 15\n    jumps = jumps + 1\nprint(jumps)"],
},
{
  id: "piggy", world: 3, title: "Piggy Bank", type: "code", mode: "console",
  story: "You save 7 coins a week. How many weeks to save at least 50?",
  learn: `<p>Same idea: loop <b>while</b> you haven't reached the goal yet, and count each time around.</p>`,
  task: `While <code>savings</code> is less than 50: add 7 to savings and 1 to <code>weeks</code>. Print <code>weeks</code> at the end.`,
  starter: `savings = 0\nweeks = 0\n\n`,
  check: `
def check():
    if not uses("while"):
        return False, "Use a while loop."
    if ns.get("weeks") == 1:
        return False, "weeks only went up once. Is weeks = weeks + 1 indented inside the loop?"
    if ns.get("weeks") != 8 or ns.get("savings") != 56:
        tip = cmp_tip("savings", "<", 50)
        if tip: return False, tip
        return False, f"weeks should end at 8 (savings 56). Yours: weeks={ns.get('weeks')}, savings={ns.get('savings')}"
    if "weeks" in [l.lower() for l in lines]:
        return False, 'You printed the WORD weeks. Quotes mean "show these exact letters." Take the quotes away to show what is inside the variable: print(weeks)'
    if not lines or lines[-1] != "8":
        return False, "Print weeks after the loop."
    return True, "8 weeks! You'd have 56 coins. 🐷"
`,
  hints: ["while savings < 50:", "Inside: savings = savings + 7 and weeks = weeks + 1", "while savings < 50:\n    savings = savings + 7\n    weeks = weeks + 1\nprint(weeks)"],
},
{
  id: "wall-walk", world: 3, title: "Walk Till the Wall", type: "code", mode: "grid",
  story: "Pixel walks right until a wall, but the wall moves every time! Tested on 3 maps.",
  learn: `<pre>while path_clear("down"):
    move_down(1)</pre>`,
  task: `Walk right until the wall. The flag is always right before the wall.`,
  setup: `_level(hero=(1,6), goal=(9,6), walls=[(10,6)])`,
  starter: `# Write your code here\n`,
  check: `
def check():
    for wx in (10, 5, 14):
        t = rerun(setup=f"_level(hero=(1,6), goal=({wx-1},6), walls=[({wx},6)])")
        if t.error:
            return False, t.error
        if tuple(t.state["hero"]) != t.state["goal"]:
            return False, f"With the wall at column {wx}, Pixel didn't stop at the flag."
    if not uses("while"):
        return False, "Use a while loop so it works wherever the wall is."
    return True, "Works on every map! That's how enemies patrol."
`,
  hints: ["While the path right is clear, keep moving.", 'while path_clear("right"):', 'while path_clear("right"):\n    move_right(1)'],
},
{
  id: "nested", world: 3, title: "Loop Inside a Loop", type: "code", mode: "grid",
  story: "Build a 4×4 blue block. That's 16 squares!",
  learn: `<p>A loop can go <b>inside</b> another loop. The inner loop runs all the way every time the outer one runs once.</p>
<pre>for row in range(2):
    for col in range(3):
        paint("green")
        move_right(1)
    move_left(3)
    move_down(1)</pre>`,
  task: `Paint the outlined 4×4 square blue using nested loops.`,
  setup: `_level(hero=(5,3), ghost=[(5+c, 3+r, "blue") for r in range(4) for c in range(4)])`,
  starter: `# Write your code here\n`,
  check: `
def check():
    blues = sorted(k for k, v in state["paint"].items() if v == COLORS["blue"])
    if len(blues) != 16:
        return False, f"You painted {len(blues)} blue squares. 4×4 needs 16."
    if len(set(x for x, y in blues)) != 4 or len(set(y for x, y in blues)) != 4:
        return False, "16 squares, but not a 4×4 square."
    if code.count("for") < 2:
        return False, "Right shape! Now use a loop inside a loop."
    return True, "Nested loops unlocked. 🧱 This is how games draw tile maps!"
`,
  hints: ["Copy the example and change the numbers to 4.", "After each row: back left 4, down 1.", 'for row in range(4):\n    for col in range(4):\n        paint("blue")\n        move_right(1)\n    move_left(4)\n    move_down(1)'],
},
{
  id: "brain-loops", world: 3, title: "Brain Scan: Loops", type: "predict", mode: "console",
  story: "Track the total as the loop runs. Careful: where does range start?",
  learn: `<p><code>range(4)</code> gives 0, 1, 2, 3. It starts at 0!</p>`,
  task: `What does this print?`,
  starter: `total = 0\nfor i in range(4):\n    total = total + i\nprint(total)\n`,
  choices: ["10", "4", "6", "3"], answer: 2,
  explain: "i is 0, then 1, then 2, then 3. 0 + 1 + 2 + 3 = 6.",
  hints: ["List the values of i.", "range(4) is 0, 1, 2, 3.", "Add them up."],
},
{
  id: "boss3", world: 3, title: "BOSS: Lagoon Run", type: "code", mode: "grid", boss: true,
  story: "👾 LAGOON BOSS! Zigzag for coins, run to the wall (it moves!), then shout your coin count.",
  learn: `<p><code>coins_collected()</code> gives how many coins Pixel has. Try <code>say(coins_collected())</code>.</p>`,
  task: `1. Use a <b>for</b> loop to zigzag 3 times: right 1, up 1, right 1, down 1<br>2. Use a <b>while</b> loop to walk right until the wall<br>3. Make Pixel say how many coins it has`,
  setup: `_level(hero=(1,6), coins=[(2,5),(3,5),(4,5),(5,5),(6,5),(7,5)], goal=(11,6), walls=[(12,6)])`,
  starter: `# 👾 Boss time!\n`,
  check: `
def check():
    for wx in (12, 10):
        t = rerun(setup=f"_level(hero=(1,6), coins=[(2,5),(3,5),(4,5),(5,5),(6,5),(7,5)], goal=({wx-1},6), walls=[({wx},6)])")
        if t.error:
            return False, t.error
        if t.state["collected"] < 6:
            return False, f"Pixel got {t.state['collected']} of 6 coins. Zigzag: right, up, right, down."
        if tuple(t.state["hero"]) != t.state["goal"]:
            return False, "Pixel didn't stop at the flag. Walk right while the path is clear."
        if "6" not in t.state["said_all"]:
            return False, "Make Pixel say the coin count: say(coins_collected())"
    if not uses("for") or not uses("while"):
        return False, "Use a for loop for the zigzag AND a while loop for the run."
    return True, "👾 BOSS DEFEATED! For loops AND while loops in one program!"
`,
  hints: ["for i in range(3): with 4 moves inside.", 'Then: while path_clear("right"): move_right(1)', 'for i in range(3):\n    move_right(1)\n    move_up(1)\n    move_right(1)\n    move_down(1)\nwhile path_clear("right"):\n    move_right(1)\nsay(coins_collected())'],
},
];
window.CQ_LEVELS.push(
// ======================================================================= WORLD 4: FUNCTION FORGE
{
  id: "def", world: 4, title: "Your Own Command", type: "code", mode: "console",
  story: "Remember making your own function blocks in MakeCode? In Python you use def.",
  learn: `<p><code>def</code> creates a new command. The code inside only runs when you <b>call</b> it, by writing its name with <code>()</code>.</p>`,
  bridge: { blocks: [{ c: "func", t: "function roar", kids: [{ c: "say", t: 'splash "RAWR!"' }] }, { c: "func", t: "call roar" }], py: 'def roar():\n    print("RAWR!")\n\nroar()' },
  warmup: { text: "Run it. Then add another <code>roar()</code> line at the bottom and run again. One command, used twice!", code: 'def roar():\n    print("RAWR!")\n\nroar()\n' },
  task: `Make a function <code>cheer</code> that prints <code>Go team!</code>. Call it 3 times.`,
  starter: `def cheer():\n    \n`,
  check: `
def check():
    if not callable(ns.get("cheer")):
        return False, "Make a function with def cheer():"
    v, o, e = call(r, "cheer")
    if e:
        return False, e
    if "go team" not in o.lower():
        return False, "cheer() should print Go team!"
    if [l.lower() for l in lines] != ["go team!"] * 3:
        if not lines and "cheer\\n" in code + "\\n":
            return False, "To call a function you need the ( ) too: cheer() not just cheer"
        return False, f"Call cheer() 3 times (no spaces in front, below the function). It printed {len(lines)} lines."
    return True, "You made your own Python command! 📣"
`,
  hints: ['Inside the function (indented): print("Go team!")', "Calling it = cheer() on its own line, not indented.", 'def cheer():\n    print("Go team!")\n\ncheer()\ncheer()\ncheer()'],
},
{
  id: "dance", world: 4, title: "Dance Move", type: "code", mode: "grid",
  story: "Pixel learned a hop: up, right, down. Turn it into a command and hop to the flag!",
  learn: `<p>A function can hold <b>many</b> lines. Call it, and they all run.</p>`,
  task: `Make <code>hop()</code> that moves up 1, right 1, down 1. Call it enough times to grab the coins and reach the flag.`,
  setup: `_level(hero=(2,6), goal=(6,6), coins=[(2,5),(3,5),(4,5),(5,5),(6,5)])`,
  starter: `def hop():\n    \n`,
  check: `
def check():
    if not callable(ns.get("hop")):
        return False, "Make the function: def hop():"
    if state["collected"] >= 5 and state["hero"][0] > state["goal"][0]:
        return False, "Too many hops! Pixel went past the flag. The flag is 4 squares away, so hop 4 times."
    if tuple(state["hero"]) != state["goal"] or state["collected"] < 5:
        return False, f"Pixel got {state['collected']} of 5 coins. Hop more times! (Each hop moves 1 square right.)"
    return True, "Hop, hop, hop! One command, used again and again. 🕺"
`,
  hints: ["Three indented lines: move_up(1), move_right(1), move_down(1).", "The flag is 4 squares away. Call hop() 4 times (or use a loop!).", "def hop():\n    move_up(1)\n    move_right(1)\n    move_down(1)\n\nfor i in range(4):\n    hop()"],
},
{
  id: "params", world: 4, title: "Inputs (Parameters)", type: "code", mode: "console",
  story: "A welcome screen should greet each player by name. One function, any name.",
  learn: `<p>A function can take an <b>input</b>, called a parameter. Inside, it works like a variable.</p>
<p>Glue words together with <code>+</code>: <code>"Hi " + name</code></p>`,
  bridge: { blocks: [{ c: "func", t: "function power_up (item)", kids: [{ c: "say", t: 'splash join "You got the " item' }] }], py: 'def power_up(item):\n    print("You got the " + item)\n\npower_up("sword")' },
  task: `Make <code>greet(name)</code> that prints <code>Welcome, NAME!</code>. Call it with two different names.`,
  starter: `def greet(name):\n    \n`,
  check: `
def check():
    if not callable(ns.get("greet")):
        return False, "Make the function with def greet(name):"
    v, o, e = call(r, "greet", "Zed")
    if e:
        return False, e
    if "welcome, name" in o.lower():
        return False, 'It printed the word name instead of their name! Variables go OUTSIDE the quotes: "Welcome, " + name + "!"'
    if "welcome" not in o.lower() or "zed" not in o.lower():
        return False, 'When I ran greet("Zed") it should print Welcome, Zed!'
    if "Welcome, Zed!" not in o:
        return False, 'Close! It needs to be exactly Welcome, Zed! Try "Welcome, " + name + "!"'
    if len(lines) < 2:
        return False, "Now call greet() twice with two different names."
    return True, "I tested it with the name Zed. Your function works for anyone!"
`,
  hints: ['Glue strings with +: "Welcome, " + name + "!"', 'print("Welcome, " + name + "!")', 'def greet(name):\n    print("Welcome, " + name + "!")\n\ngreet("Kai")\ngreet("Leo")'],
},
{
  id: "stripes", world: 4, title: "Flag Painter", type: "code", mode: "grid",
  story: "Paint a striped flag! One stripe function, many colors.",
  learn: `<p>Parameters can be colors too. The same function paints a different color each time you call it.</p>`,
  task: `Finish <code>stripe(color)</code>: paint 4 squares going right, then go back left 4 and down 1. Then paint red, white, red, white.`,
  setup: `_level(hero=(6,3), ghost=[(6+c, 3+r, ["red","white","red","white"][r]) for r in range(4) for c in range(4)])`,
  starter: `def stripe(color):\n    for i in range(4):\n        paint(color)\n        move_right(1)\n    # go back to the start of the next row here\n\n\nstripe("red")\n`,
  check: `
def check():
    p = state["paint"]
    for r, c in enumerate(["red", "white", "red", "white"]):
        for x in range(6, 10):
            if p.get((x, 3 + r)) != COLORS[c]:
                return False, f"Row {r+1} should be {c}. After each stripe, move_left(4) and move_down(1). Then call stripe 4 times."
    return True, "What a flag! 🏁 Same function, different colors."
`,
  hints: ["At the end of stripe (inside the def, not the loop): move_left(4) then move_down(1).", 'Those two lines need 4 spaces in front (inside def, but not inside the for).', 'Add at the bottom:\nstripe("white")\nstripe("red")\nstripe("white")'],
},
{
  id: "return", world: 4, title: "Giving Back", type: "code", mode: "console",
  story: "Double-points mode! A function that calculates the doubled points and hands them back.",
  learn: `<p><code>return</code> sends a value <b>back</b> so your code can store it. print shows it. return hands it back. Different jobs!</p>`,
  bridge: { blocks: [{ c: "func", t: "function add_tax (price)", kids: [{ c: "func", t: "return price + 2" }] }], py: "def add_tax(price):\n    return price + 2\n\ntotal = add_tax(10)" },
  warmup: { text: "Run it. Then change <code>add_tax(10)</code> to <code>add_tax(50)</code>. The function returns the answer into <code>total</code>.", code: "def add_tax(price):\n    return price + 2\n\ntotal = add_tax(10)\nprint(total)\n" },
  task: `Make <code>double_points(points)</code> that <b>returns</b> points times 2.`,
  starter: `def double_points(points):\n    \n\nscore = double_points(50)\nprint(score)\n`,
  check: `
def check():
    if not callable(ns.get("double_points")):
        return False, "Make the function double_points(points)."
    for p in (50, 7, 0, 123):
        v, o, e = call(r, "double_points", p)
        if e:
            return False, e
        if v != p * 2:
            if v is None:
                return False, "Your function didn't return anything. Use return, not print."
            return False, f"double_points({p}) returned {v}. It should be {p*2}."
    return True, "Returns the right answer every time!"
`,
  hints: ["Use the word return, then the math.", "points * 2 doubles it.", "    return points * 2"],
},
{
  id: "bigger", world: 4, title: "Who Wins?", type: "code", mode: "console",
  story: "Two players, two scores. Make a function that returns the winning score.",
  learn: `<p>Functions can use <code>if</code> too, and <code>return</code> from inside it.</p>
<pre>def is_rich(coins):
    if coins > 100:
        return True
    return False</pre>`,
  task: `Make <code>bigger(a, b)</code> that returns whichever number is bigger. (No max()!)`,
  starter: `def bigger(a, b):\n    \n\nprint(bigger(3, 9))\n`,
  check: `
def check():
    if uses("max"):
        return False, "No max() this time! Use an if."
    for a, b in ((3, 9), (10, 2), (5, 5), (-1, -8)):
        v, o, e = call(r, "bigger", a, b)
        if e:
            return False, e
        if v is None:
            return False, "bigger() didn't give anything back. Use return a (not print)."
        if v != max(a, b):
            return False, f"bigger({a}, {b}) returned {v}. It should be {max(a, b)}."
    return True, "Winner picker works! 🏆"
`,
  hints: ["if a > b: return a", "Otherwise return b.", "def bigger(a, b):\n    if a > b:\n        return a\n    return b"],
},
{
  id: "block-builder", world: 4, title: "Block Builder", type: "code", mode: "grid",
  story: "Make a function that builds a 2×2 block, then build three in a row!",
  learn: `<p>Functions are great for drawing things you repeat. Watch where Pixel <b>ends</b>, so the next block starts in the right spot.</p>`,
  task: `Finish <code>block(color)</code>: paint a 2×2 square, then end 3 squares right of where it started. Build red, green and blue.`,
  setup: `_level(hero=(3,5), ghost=[(3+3*i+dx, 5+dy, c) for i, c in enumerate(["red", "green", "blue"]) for dx in (0, 1) for dy in (0, 1)])`,
  starter: `def block(color):\n    paint(color)\n    move_right(1)\n    paint(color)\n    # finish the bottom row, then move to the next spot\n\n\nblock("red")\n`,
  check: `
def check():
    p = state["paint"]
    if code.count("block(") < 4:
        return False, "Call block() three times: red, green, blue."
    for i, c in enumerate(("red", "green", "blue")):
        for dx in (0, 1):
            for dy in (0, 1):
                if p.get((3 + 3*i + dx, 5 + dy)) != COLORS[c]:
                    return False, "Not quite. Match the outlines. Watch where Pixel ends after each block."
    return True, "Three perfect blocks from one function! 🧱🧱🧱"
`,
  hints: ["After the top row: move down 1, paint, move left 1, paint.", "Then move up 1 and right 3 to reach the next start.", 'Add: move_down(1), paint(color), move_left(1), paint(color), move_up(1), move_right(3). Then block("green") and block("blue").'],
},
{
  id: "bug-area", world: 4, title: "Bug Hunt: Area", type: "fix", mode: "console",
  story: "🐛 This should calculate room size (width × height) for a level editor.",
  learn: `<p>Common function bugs: no colon after <code>def</code>, and forgetting to <code>return</code>. Without return, you get <code>None</code> (nothing).</p>`,
  task: `Fix <code>area()</code> so it prints <code>20</code>.`,
  starter: `def area(width, height)\n    width * height\n\nprint(area(4, 5))\n`,
  check: `
def check():
    for w, h in ((4, 5), (3, 7), (10, 10)):
        v, o, e = call(r, "area", w, h)
        if e:
            return False, e
        if v != w * h:
            return False, f"area({w}, {h}) gave back {v}. It should return {w*h}."
    if "20" not in lines:
        return False, "It should print 20."
    return True, "Fixed! None is gone."
`,
  hints: ["Two bugs. Run it to find the first.", "The def line needs a colon.", "The answer must be returned: return width * height"],
},
{
  id: "brain-func", world: 4, title: "Brain Scan: Functions", type: "predict", mode: "console",
  story: "A function inside a function call! Take it one step at a time.",
  learn: `<p>Work from the inside out. Figure out <code>x</code> first.</p>`,
  task: `What does this print?`,
  starter: `def boost(n):\n    return n * 2 + 1\n\nx = boost(3)\nprint(boost(x))\n`,
  choices: ["7", "13", "15", "14"], answer: 2,
  explain: "boost(3) = 3 × 2 + 1 = 7. Then boost(7) = 7 × 2 + 1 = 15.",
  hints: ["What is boost(3)?", "x is 7.", "Now boost(7)."],
},
{
  id: "take-hit", world: 4, title: "Taking Damage", type: "translate", mode: "console",
  story: "Every game needs a damage function. Health can't go below zero!",
  learn: `<p>Functions can use everything: variables, math, and ifs.</p>`,
  task: `Rewrite this function in Python as <code>take_hit</code>.`,
  blocks: [{ c: "func", t: "function take_hit(hp, damage)", kids: [{ c: "var", t: "set hp to hp - damage" }, { c: "logic", t: "if hp < 0 then", kids: [{ c: "var", t: "set hp to 0" }] }, { c: "func", t: "return hp" }] }],
  starter: `# Write your code here\n`,
  check: `
def check():
    if not callable(ns.get("take_hit")):
        return False, "Make def take_hit(hp, damage):"
    for hp, d, want in ((100, 30, 70), (20, 50, 0), (10, 10, 0), (5, 0, 5)):
        v, o, e = call(r, "take_hit", hp, d)
        if e:
            return False, e
        if v != want:
            return False, f"take_hit({hp}, {d}) should return {want}, but gave {v!r}." + (" (That's words in quotes, not a number!)" if isinstance(v, str) else "")
    return True, "Health system complete! 💪"
`,
  hints: ['"set hp to" is just hp = ...', "The if goes inside the function, and its line is indented again.", "def take_hit(hp, damage):\n    hp = hp - damage\n    if hp < 0:\n        hp = 0\n    return hp"],
},
{
  id: "boss4", world: 4, title: "BOSS: Forge Master", type: "code", mode: "grid", boss: true,
  story: "👾 FORGE BOSS! Build ONE function that paints a square of ANY color and ANY size.",
  learn: `<p>Use two parameters, nested loops, and make sure Pixel ends back where it started.</p>`,
  task: `Make <code>square(color, size)</code> that paints a filled size×size square and ends where it started. Then match the outlines:<br><code>square("red", 3)</code>, move right 4, <code>square("blue", 2)</code>, move right 3, <code>square("gold", 4)</code>`,
  setup: `_level(hero=(1,1), ghost=[(1+c,1+r,"red") for r in range(3) for c in range(3)] + [(5+c,1+r,"blue") for r in range(2) for c in range(2)] + [(8+c,1+r,"gold") for r in range(4) for c in range(4)])`,
  starter: `def square(color, size):\n    # 👾 Boss time!\n    \n`,
  check: `
def check():
    want = {}
    for (x0, c, s) in ((1, "red", 3), (5, "blue", 2), (8, "gold", 4)):
        for r in range(s):
            for cc in range(s):
                want[(x0 + cc, 1 + r)] = COLORS[c]
    p = state["paint"]
    if not callable(ns.get("square")):
        return False, "Make def square(color, size):"
    if code.count("for") < 2:
        return False, "Use nested loops inside square()."
    wrong = [k for k in want if p.get(k) != want[k]]
    extra = [k for k in p if k not in want]
    if wrong or extra:
        return False, "The squares don't match the outlines yet. Does square() end exactly where it started? (After the rows, move_up(size).)"
    return True, "👾 BOSS DEFEATED! One function, any color, any size. That's real programming!"
`,
  hints: ["Copy the nested loop from Loop Inside a Loop, but use size instead of 4.", "After the outer loop, move_up(size) to get back to the start.", 'def square(color, size):\n    for row in range(size):\n        for col in range(size):\n            paint(color)\n            move_right(1)\n        move_left(size)\n        move_down(1)\n    move_up(size)\n\nsquare("red", 3)\nmove_right(4)\nsquare("blue", 2)\nmove_right(3)\nsquare("gold", 4)'],
},
// ======================================================================= WORLD 5: DATA CAVES
{
  id: "lists", world: 5, title: "Inventory", type: "code", mode: "console",
  story: "Your backpack holds lots of items. A list keeps them together.",
  learn: `<p>A <b>list</b> holds many values in <code>[ ]</code>. Get one with its position. <b>Counting starts at 0!</b> <code>len()</code> counts the items.</p>`,
  bridge: { blocks: [{ c: "var", t: 'set snacks to array of "chips" "apple"' }, { c: "say", t: "splash snacks get value at 0" }], py: 'snacks = ["chips", "apple"]\nprint(snacks[0])' },
  warmup: { text: "Run it. Then change <code>snacks[0]</code> to <code>snacks[2]</code>. Which snack is number 2?", code: 'snacks = ["chips", "apple", "cookie"]\nprint(snacks[0])\nprint(len(snacks))\n' },
  task: `Make <code>inventory</code> with <code>"sword"</code>, <code>"shield"</code>, <code>"potion"</code>. Print the first item, then how many items there are.`,
  starter: `inventory = \n`,
  check: `
def check():
    if ns.get("inventory") != ["sword", "shield", "potion"]:
        return False, 'inventory should be ["sword", "shield", "potion"] in that order.'
    if len(lines) < 2 or lines[0] != "sword" or lines[1] != "3":
        return False, "Print inventory[0] (the first item is number 0!), then len(inventory)."
    return True, "Backpack packed! 🎒"
`,
  hints: ["Items go in [ ] with commas.", "inventory[0] is first. len(inventory) counts.", 'inventory = ["sword", "shield", "potion"]\nprint(inventory[0])\nprint(len(inventory))'],
},
{
  id: "upgrade", world: 5, title: "Upgrade!", type: "code", mode: "console",
  story: "The blacksmith upgraded your shield! Swap it in your inventory.",
  learn: `<p>Change one item by its position: <code>snacks[1] = "pizza"</code></p>`,
  task: `Replace the shield (position 1) with <code>"golden shield"</code>. Then print the inventory.`,
  starter: `inventory = ["sword", "shield", "potion"]\n`,
  check: `
def check():
    import re
    if ns.get("inventory") != ["sword", "golden shield", "potion"]:
        return False, 'inventory should become ["sword", "golden shield", "potion"]. The shield is at position 1.'
    if not re.search(r"inventory\\[\\s*1\\s*\\]\\s*=", code):
        return False, 'Change it with inventory[1] = "golden shield" (don\\'t rewrite the whole list).'
    if not lines:
        return False, "Print the inventory: print(inventory)"
    return True, "✨ Golden shield equipped!"
`,
  hints: ["The shield is item number 1 (sword is 0).", 'inventory[1] = "golden shield"', 'inventory[1] = "golden shield"\nprint(inventory)'],
},
{
  id: "loot", world: 5, title: "Loot!", type: "code", mode: "console",
  story: "You found a map! Add it, then list everything you're carrying.",
  learn: `<p><code>.append()</code> adds to the end. A for loop can go through each item:</p>`,
  bridge: { blocks: [{ c: "loop", t: "for element pet of pets", kids: [{ c: "say", t: "splash pet" }] }], py: "for pet in pets:\n    print(pet)" },
  task: `Append <code>"map"</code>. Then loop and print <code>You have a ITEM</code> for each item.`,
  starter: `inventory = ["sword", "shield", "potion"]\n`,
  check: `
def check():
    if ns.get("inventory") != ["sword", "shield", "potion", "map"]:
        return False, 'Use inventory.append("map")'
    if not uses("for"):
        return False, "Use a for loop to print each item."
    if [l.lower() for l in lines] != ["you have a " + x for x in ("sword", "shield", "potion", "map")]:
        return False, "Print You have a sword, You have a shield... one line each, including the map."
    return True, "Loop + list = unstoppable. 🗺️"
`,
  hints: ['inventory.append("map") first.', "for item in inventory:", 'inventory.append("map")\nfor item in inventory:\n    print("You have a", item)'],
},
{
  id: "rainbow", world: 5, title: "Rainbow Road", type: "code", mode: "grid",
  story: "Paint a rainbow path! The colors are in a list.",
  learn: `<p>Looping over a list gives you each item in order. Use it anywhere, like in <code>paint()</code>.</p>`,
  task: `Loop through <code>colors</code>: paint each one and move right.`,
  setup: `_level(hero=(5,6), ghost=[(5+i, 6, c) for i, c in enumerate(["red", "orange", "yellow", "green", "blue", "purple"])])`,
  starter: `colors = ["red", "orange", "yellow", "green", "blue", "purple"]\n`,
  check: `
def check():
    order = ["red", "orange", "yellow", "green", "blue", "purple"]
    if [state["paint"].get((5 + i, 6)) for i in range(6)] != [COLORS[c] for c in order]:
        return False, "Paint each color in order, moving right 1 after each."
    if not uses("for"):
        return False, "Use a for loop over the list."
    return True, "🌈 Rainbow road complete!"
`,
  hints: ["for c in colors:", "Inside: paint(c), then move_right(1).", "for c in colors:\n    paint(c)\n    move_right(1)"],
},
{
  id: "coin-count", world: 5, title: "Coin Count", type: "code", mode: "console",
  story: "You opened some coin bags. The game gives you a list of how many coins were in each. Add them up!",
  learn: `<p>Start a total at 0, then add each item in a loop:</p>
<pre>total = 0
for n in nums:
    total = total + n</pre>`,
  task: `<code>bags</code> is set by the game. Add up all the coins with a loop into <code>total</code> and print it. (No sum()!)`,
  starter: `# bags is set by the game\n`,
  inject: { bags: [5, 12, 3] },
  check: `
def check():
    if uses("sum"):
        return False, "No sum() this time! Use a loop."
    for b in ([5, 12, 3], [100], [], [1, 2, 3, 4]):
        t = rerun(inject={"bags": list(b)})
        if t.error:
            return False, t.error
        if t.ns.get("total") != sum(b):
            if t.ns.get("total") is None:
                return False, "Make a variable called total: start it at 0 before the loop (total = 0), then add each bag to it inside the loop."
            return False, f"With bags {b}, total should be {sum(b)} but it was {t.ns.get('total')!r}. Each time, ADD to the total: total = total + b"
    return True, "Tested 4 sets of bags. Your total was right every time! 💰"
`,
  hints: ["total = 0 before the loop.", "for b in bags: total = total + b", "total = 0\nfor b in bags:\n    total = total + b\nprint(total)"],
},
{
  id: "high-score", world: 5, title: "High Score", type: "code", mode: "console",
  story: "Find the highest score in the list. Do it yourself with a loop, no shortcuts!",
  learn: `<p>Keep a <b>best so far</b>. Check every item. If one is bigger, it's the new best.</p>`,
  task: `<code>scores</code> is set by the game. Find the highest with a loop, store it in <code>best</code>, print it. (No max()!)`,
  starter: `# scores is set by the game\n`,
  inject: { scores: [40, 95, 12, 77] },
  check: `
def check():
    if uses("max"):
        return False, "No max() this time! Use a loop and an if."
    for sc in ([40, 95, 12, 77], [5], [3, 9, 9, 1], [100, 2, 50]):
        t = rerun(inject={"scores": list(sc)})
        if t.error:
            return False, t.error
        if t.ns.get("best") != max(sc):
            if t.ns.get("best") is None:
                return False, "Make a variable called best: start it as the first score (best = scores[0]), then check every score with a loop."
            return False, f"With scores {sc}, best should be {max(sc)} but it was {t.ns.get('best')!r}."
    return True, "Tested 4 scoreboards. You found the high score every time! 🏆"
`,
  hints: ["Start with best = scores[0].", "for s in scores: and if s > best: best = s", "best = scores[0]\nfor s in scores:\n    if s > best:\n        best = s\nprint(best)"],
},
{
  id: "brain-lists", world: 5, title: "Brain Scan: Lists", type: "predict", mode: "console",
  story: "Tricky one! Remember how list positions are numbered.",
  learn: `<p>Position 0 is first. <code>[-1]</code> is the <b>last</b> item.</p>`,
  task: `What does this print?`,
  starter: `team = ["Kai", "Max", "Leo"]\nteam.append("Sam")\nprint(team[1], team[-1])\n`,
  choices: ["Kai Leo", "Max Leo", "Max Sam", "Kai Sam"], answer: 2,
  explain: "team[1] is the second item (Max). After append, the last item [-1] is Sam.",
  hints: ["team[0] is Kai.", "append adds to the END.", "What's last after Sam is added?"],
},
{
  id: "dicts", world: 5, title: "Character Stats", type: "code", mode: "console",
  story: "Your character levels up! Stats are kept in a dictionary.",
  learn: `<p>A <b>dictionary</b> stores values by name (a <b>key</b>) instead of by position: <code>pet["name"]</code></p>`,
  warmup: { text: "Run it. Then change <code>pet[\"name\"]</code> to <code>pet[\"age\"]</code>.", code: 'pet = {"name": "Rex", "age": 3}\nprint(pet["name"])\n' },
  task: `Level up: add 1 to <code>"level"</code> and 10 to <code>"hp"</code>. Then print the new level.`,
  starter: `player = {"name": "Pixel", "level": 3, "hp": 50}\n`,
  check: `
def check():
    p = ns.get("player")
    if not isinstance(p, dict):
        return False, "Keep the player dictionary."
    if '"level": 4' in code or "'level': 4" in code:
        return False, "Don't change the first line. Update the dictionary with code below it."
    if p.get("level") != 4:
        return False, 'player["level"] should go up to 4.'
    if p.get("hp") != 60:
        return False, 'player["hp"] should go up to 60.'
    if "4" not in lines:
        return False, 'Print the new level: print(player["level"])'
    return True, "LEVEL UP! ⬆️"
`,
  hints: ['player["level"] gets the level.', 'player["level"] = player["level"] + 1', 'player["level"] += 1\nplayer["hp"] += 10\nprint(player["level"])'],
},
{
  id: "cart", world: 5, title: "Shop Cart", type: "code", mode: "console",
  story: "The shop has prices in a dictionary. Add up what's in the cart!",
  learn: `<p>Mix them! Loop through a list, and look each item up in a dictionary: <code>prices[item]</code></p>`,
  task: `<code>cart</code> is set by the game. Add up the price of every item into <code>total</code>, then print it.`,
  starter: `prices = {"sword": 50, "potion": 10, "shield": 30}\n# cart is set by the game\n`,
  inject: { cart: ["potion", "potion", "sword"] },
  check: `
def check():
    pr = {"sword": 50, "potion": 10, "shield": 30}
    for c in (["potion", "potion", "sword"], ["shield"], [], ["sword", "shield", "potion"]):
        t = rerun(inject={"cart": list(c)})
        if t.error:
            return False, t.error
        want = sum(pr[i] for i in c)
        if t.ns.get("total") != want:
            if t.ns.get("total") is None:
                return False, "Make a variable called total: start it at 0 before the loop, then add each item's price inside the loop."
            return False, f"With cart {c}, total should be {want} but it was {t.ns.get('total')!r}. Inside the loop: total = total + prices[item]"
    return True, "Cha-ching! Lists + dictionaries together. 🛒"
`,
  hints: ["total = 0, then for item in cart:", "Inside: total = total + prices[item]", "total = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)"],
},
{
  id: "bug-worlds", world: 5, title: "Bug Hunt: Worlds", type: "fix", mode: "console",
  story: "🐛 This should list all 4 worlds, but it crashes!",
  learn: `<p><b>IndexError</b> = you asked for a spot that doesn't exist. 4 items means spots 0 to 3. <code>len()</code> keeps you safe.</p>`,
  task: `Fix it so all 4 worlds print with no error.`,
  starter: `levels = ["Grass", "Desert", "Ice", "Lava"]\nfor i in range(5):\n    print("World", i + 1, "is", levels[i])\n`,
  check: `
def check():
    want = [f"world {i+1} is {n}" for i, n in enumerate(["grass", "desert", "ice", "lava"])]
    if [l.lower() for l in lines] != want:
        return False, "It should print exactly 4 lines, World 1 is Grass to World 4 is Lava."
    return True, "Crash fixed! Off-by-one is the most common bug in coding."
`,
  hints: ["How many items? How many times does the loop run?", "range(5) runs 5 times, but there are only 4.", "Use range(len(levels)) or range(4)."],
},
{
  id: "boss5", world: 5, title: "BOSS: Treasure Map", type: "code", mode: "grid", boss: true,
  story: "👾 CAVE BOSS! The game hands you a treasure map: a list of directions. Follow it to the treasure!",
  learn: `<p>Loop through the list, and use <code>if</code> / <code>elif</code> to pick the right move for each word.</p>`,
  task: `<code>path</code> is a list like <code>["right", "up", ...]</code>, set by the game. For each step, move 1 that way. (Tested on 2 maps!)`,
  setup: `_level(hero=(2,8), goal=(5,5))`,
  inject: { path: ["right", "right", "up", "up", "up", "right"] },
  starter: `# 👾 Boss time! path is set by the game\n`,
  check: `
def check():
    tests = [(["right", "right", "up", "up", "up", "right"], (5, 5)),
             (["up", "up", "right", "right", "right", "right", "down", "left"], (5, 7))]
    for p, g in tests:
        t = rerun(setup=f"_level(hero=(2,8), goal={g})", inject={"path": list(p)})
        if t.error:
            return False, t.error
        if tuple(t.state["hero"]) != t.state["goal"]:
            return False, f"On the map {p}, Pixel didn't reach the treasure."
    if not uses("for"):
        return False, "Loop through the path."
    return True, "👾 BOSS DEFEATED! 💎 You followed a map made of data!"
`,
  hints: ["for step in path:", 'if step == "right": move_right(1), then elif for the other 3 directions.', 'for step in path:\n    if step == "right":\n        move_right(1)\n    elif step == "left":\n        move_left(1)\n    elif step == "up":\n        move_up(1)\n    elif step == "down":\n        move_down(1)'],
},
);
window.CQ_LEVELS.push(
// ======================================================================= WORLD 6: GAME BUILDER GALAXY (Pygame Zero)
{
  id: "pz-hello", world: 6, title: "Real Game Code", type: "code", mode: "game",
  story: "From here on you write REAL Pygame Zero, the same game library pros and the DK book use. Every game you make can be downloaded and played on your own computer!",
  learn: `<p><code>WIDTH</code> and <code>HEIGHT</code> set the window size. Pygame Zero calls your <code>draw()</code> function to paint the screen.</p>
<p><code>screen.draw.text("Hi", (x, y), fontsize=40)</code> writes text. <code>center=(320, 240)</code> puts it in the middle.</p>`,
  bridge: { blocks: [{ c: "event", t: "on start", kids: [{ c: "var", t: "set background color to sky blue" }] }], py: 'def draw():\n    screen.fill("skyblue")' },
  warmup: { text: "Press RUN. Then change <code>\"skyblue\"</code> to <code>\"navy\"</code> and the <code>60</code> to <code>120</code>.", code: 'WIDTH = 640\nHEIGHT = 480\n\ndef draw():\n    screen.fill("skyblue")\n    screen.draw.text("Hello!", (20, 20), fontsize=60)\n' },
  task: `Make a title screen: fill the screen with a color, draw your game's name with <code>fontsize=60</code>, and the words <code>Press SPACE</code> lower down.`,
  starter: `WIDTH = 640\nHEIGHT = 480\n\ndef draw():\n    \n`,
  check: `
def check():
    if not callable(ns.get("draw")):
        return False, "You need def draw():"
    f, err = sim(r, 1)
    if err: return False, err
    cmds = f[-1]
    if not count(cmds, "fill"):
        return False, 'Fill the screen first: screen.fill("navy")'
    t = [c for c in cmds if c[0] == "text"]
    if not any(c[5] >= 50 for c in t):
        return False, "Draw your game's name big: screen.draw.text(\\"MY GAME\\", (20, 20), fontsize=60)"
    if not any("press space" in c[1].lower() for c in t):
        return False, "Add the words Press SPACE lower down."
    return True, "A real Pygame Zero title screen! This exact code runs on your ThinkPad. 🎮"
`,
  hints: ['First line inside draw: screen.fill("navy")', 'screen.draw.text("SPACE DUCKS", (20, 20), fontsize=60)', '    screen.fill("navy")\n    screen.draw.text("SPACE DUCKS", (20, 20), fontsize=60)\n    screen.draw.text("Press SPACE", center=(320, 400), fontsize=40)'],
},
{
  id: "pz-shapes", world: 6, title: "Paint the Scene", type: "code", mode: "game",
  story: "Every game needs a world. Paint one with shapes!",
  learn: `<p><code>Rect(x, y, width, height)</code> is a rectangle. x and y are its top-left corner.</p>
<pre>screen.draw.filled_rect(Rect(0, 400, 640, 80), "forestgreen")
screen.draw.filled_circle((540, 90), 50, "gold")   # center, radius</pre>
<p><b>📏 Line getting long?</b> Real programmers keep lines short. Inside <code>( )</code> or <code>[ ]</code>, you can press Enter after a comma and keep going on the next line. Line it up under the first thing in the brackets:</p>
<pre>screen.draw.text("GAME OVER", center=(320, 240),
                 fontsize=80, color="red")</pre>`,
  task: `Paint: sky, green ground (filled_rect), a sun (filled_circle), and a cloud made of at least 3 <code>"white"</code> circles.`,
  starter: `WIDTH = 640\nHEIGHT = 480\n\ndef draw():\n    screen.fill("skyblue")\n    \n`,
  check: `
def check():
    f, err = sim(r, 1)
    if err: return False, err
    cmds = f[-1]
    if not count(cmds, "frect"):
        return False, 'Add ground: screen.draw.filled_rect(Rect(0, 400, 640, 80), "forestgreen")'
    circles = [c for c in cmds if c[0] == "fcircle"]
    whites = [c for c in circles if c[4] == "rgb(255,255,255)"]
    if len(circles) - len(whites) < 1:
        return False, 'Add a sun: screen.draw.filled_circle((540, 90), 50, "gold")'
    if len(whites) < 3:
        return False, f"Your cloud has {len(whites)} white circle(s). Overlap at least 3 to make a fluffy cloud."
    return True, "Beautiful world! 🌤️"
`,
  hints: ["Each shape is one line inside draw().", 'A cloud = 3 white circles next to each other: (150, 100), (180, 90), (210, 100)', '    screen.draw.filled_rect(Rect(0, 400, 640, 80), "forestgreen")\n    screen.draw.filled_circle((540, 90), 50, "gold")\n    screen.draw.filled_circle((150, 100), 30, "white")\n    screen.draw.filled_circle((185, 90), 35, "white")\n    screen.draw.filled_circle((220, 100), 30, "white")'],
},
{
  id: "pz-actor", world: 6, title: "Actors", type: "code", mode: "game",
  story: "Time for sprites! In Pygame Zero they're called Actors.",
  learn: `<p>An <b>Actor</b> is a picture with a position. Make it at the top, draw it in <code>draw()</code>. The position is the actor's <b>center</b>.</p>
<p>Pictures you can use: hero, coin, gem, heart, slime, bat, rock, ship, alien, laser, star, block, flag, door, spike (open 📖 Commands for all).</p>`,
  bridge: { blocks: [{ c: "var", t: "set mySprite to sprite [hero] of kind Player" }, { c: "move", t: "set mySprite position to x 80 y 60" }], py: 'hero = Actor("hero", (80, 60))' },
  warmup: { text: "Run it. Change <code>(320, 240)</code> to <code>(50, 50)</code>. Then try <code>Actor(\"slime\", ...)</code>!", code: 'WIDTH = 640\nHEIGHT = 480\nhero = Actor("hero", (320, 240))\n\ndef draw():\n    screen.fill("navy")\n    hero.draw()\n' },
  task: `Put a coin in each corner of the screen, and the hero in the middle. A coin is 24 × 24, so its center sits 12 pixels in from the edges: <code>(12, 12)</code>, <code>(628, 12)</code>...`,
  starter: `WIDTH = 640\nHEIGHT = 480\nhero = Actor("hero", (320, 240))\ncoin1 = Actor("coin", (12, 12))\n\ndef draw():\n    screen.fill("navy")\n    hero.draw()\n    coin1.draw()\n`,
  check: `
def check():
    f, err = sim(r, 1)
    if err: return False, err
    coins = imgs(f[-1], "coin")
    corners = {"top-left": (12, 12), "top-right": (628, 12), "bottom-left": (12, 468), "bottom-right": (628, 468)}
    missing = [n for n, (cx, cy) in corners.items() if not any(abs(x - cx) <= 14 and abs(y - cy) <= 14 for x, y in coins)]
    if missing:
        return False, "Still need a coin in the " + ", ".join(missing) + " corner. (Remember to draw each one!)"
    if not any(abs(x - 320) < 40 and abs(y - 240) < 40 for x, y in imgs(f[-1], "hero")):
        return False, "Keep the hero in the middle."
    return True, "Nailed every corner! You know x and y now. 🎯"
`,
  hints: ["Make coin2, coin3, coin4 the same way as coin1, then draw each one.", "Right side x = 628. Bottom y = 468.", 'coin2 = Actor("coin", (628, 12))\ncoin3 = Actor("coin", (12, 468))\ncoin4 = Actor("coin", (628, 468))\n(and coin2.draw(), coin3.draw(), coin4.draw() inside draw)'],
},
{
  id: "pz-update", world: 6, title: "The Game Loop", type: "code", mode: "game",
  story: "Games are alive because of the game loop. Pygame Zero runs update() then draw(), 60 times every second!",
  learn: `<p>Change things in <code>update()</code>. Show them in <code>draw()</code>.</p>
<p>Actors know their edges: <code>hero.left</code>, <code>hero.right</code>, <code>hero.top</code>, <code>hero.bottom</code>.</p>`,
  bridge: { blocks: [{ c: "event", t: "on game update", kids: [{ c: "move", t: "change mySprite x by 2" }] }], py: "def update():\n    hero.x += 2" },
  warmup: { text: "Run it and watch Pixel walk. Change <code>2</code> to <code>8</code>. Zoom!", code: 'WIDTH = 640\nHEIGHT = 480\nhero = Actor("hero", (100, 240))\n\ndef update():\n    hero.x += 2\n\ndef draw():\n    screen.fill("navy")\n    hero.draw()\n' },
  task: `Pixel walks right forever. When <code>hero.left</code> goes past <code>WIDTH</code>, send Pixel back to the left side by setting <code>hero.right = 0</code>.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nhero = Actor("hero", (100, 400))\n\ndef update():\n    hero.x += 3\n\ndef draw():\n    screen.fill("skyblue")\n    hero.draw()\n`,
  check: `
def check():
    f, err = sim(r, 400)
    if err: return False, err
    xs = [imgs(c, "hero")[0][0] for c in f if imgs(c, "hero")]
    if len(xs) < 300:
        return False, "Keep drawing the hero in draw()."
    if max(xs) > 700:
        return False, "Pixel walked off screen and never came back! In update(): if hero.left > WIDTH: hero.right = 0"
    if not any(xs[i + 1] < xs[i] for i in range(len(xs) - 1)):
        return False, "Pixel should wrap back to the left side."
    return True, "Pixel walks forever! update() changes, draw() shows. That's every game ever."
`,
  hints: ["Add an if inside update().", "if hero.left > WIDTH:", "    if hero.left > WIDTH:\n        hero.right = 0"],
},
{
  id: "pz-keys", world: 6, title: "Controls", type: "code", mode: "game",
  story: "Put the player in charge!",
  learn: `<p><code>keyboard.left</code> is True while the left arrow is held. Also <code>keyboard.right</code>, <code>.up</code>, <code>.down</code>, <code>.space</code>, and letters like <code>keyboard.a</code>.</p>
<p>Click the game screen first, then use the arrows.</p>`,
  bridge: { blocks: [{ c: "event", t: "on game update", kids: [{ c: "logic", t: "if is left button pressed then", kids: [{ c: "move", t: "change mySprite x by -5" }] }] }], py: "def update():\n    if keyboard.left:\n        hero.x -= 5" },
  task: `Move left and right with the arrows (speed 5). Keep Pixel on screen: if <code>hero.left &lt; 0</code>, set <code>hero.left = 0</code>. Same for the right side with <code>WIDTH</code>.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nhero = Actor("hero", (320, 400))\n\ndef update():\n    pass   # arrow keys go here\n\ndef draw():\n    screen.fill("skyblue")\n    hero.draw()\n`,
  check: `
def check():
    def hx(cmds):
        h = imgs(cmds, "hero")
        return h[0][0] if h else None
    f, err = sim(r, 10, lambda i: ["right"])
    if err: return False, err
    if hx(f[0]) is None: return False, "Keep hero.draw() in draw()."
    if not hx(f[-1]) > hx(f[0]): return False, "Holding right should move Pixel right."
    if abs((hx(f[-1]) - hx(f[0])) / 9 - 5) > 0.01: return False, "Use a speed of 5."
    f, err = sim(r, 10, lambda i: ["left"])
    if err: return False, err
    if not hx(f[-1]) < hx(f[0]): return False, "Holding left should move Pixel left."
    f, err = sim(r, 200, lambda i: ["left"])
    if hx(f[-1]) < 16: return False, "Pixel went off the left edge! if hero.left < 0: hero.left = 0"
    f, err = sim(r, 200, lambda i: ["right"])
    if hx(f[-1]) > 624: return False, "Pixel went off the right edge! if hero.right > WIDTH: hero.right = WIDTH"
    return True, "You built game controls! 🕹️ Click the screen and try them."
`,
  hints: ["if keyboard.right: hero.x += 5 (and the same idea for left)", "Then two more ifs for the edges.", "    if keyboard.left:\n        hero.x -= 5\n    if keyboard.right:\n        hero.x += 5\n    if hero.left < 0:\n        hero.left = 0\n    if hero.right > WIDTH:\n        hero.right = WIDTH"],
},
{
  id: "pz-jump", world: 6, title: "Jump!", type: "code", mode: "game",
  story: "Platformers need jumping! Gravity is already built in. You add the jump.",
  learn: `<p><code>vy</code> is Pixel's up/down speed. Gravity adds to it every frame. A <b>negative</b> vy moves up!</p>
<p>Only jump when standing on the ground, or Pixel could fly. <code>sounds.jump.play()</code> plays a sound.</p>`,
  task: `When the up arrow is pressed <b>and</b> <code>hero.bottom == GROUND</code>: set <code>vy = -12</code> and play the jump sound.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nGROUND = 440\nhero = Actor("hero", (320, 424))\nvy = 0\n\ndef update():\n    global vy\n    if keyboard.left:\n        hero.x -= 4\n    if keyboard.right:\n        hero.x += 4\n    # jump goes here!\n\n    vy = vy + 0.5          # gravity\n    hero.y = hero.y + vy\n    if hero.bottom > GROUND:   # landed\n        hero.bottom = GROUND\n        vy = 0\n\ndef draw():\n    screen.fill("skyblue")\n    screen.draw.filled_rect(Rect(0, GROUND, WIDTH, HEIGHT - GROUND),\n                            "forestgreen")\n    hero.draw()\n`,
  check: `
def check():
    def top(cmds):
        h = [c for c in cmds if c[0] == "img" and c[1].startswith("hero")]
        return h[0][3] if h else None
    f, err = sim(r, 10)
    if err: return False, err
    if abs(top(f[-1]) - 408) > 1: return False, "Pixel should stand on the ground when nothing is pressed."
    f, err = sim(r, 8, lambda i: ["up"])
    if err: return False, err
    if min(top(c) for c in f) > 370: return False, "Pressing up should make Pixel jump: if keyboard.up and hero.bottom == GROUND: vy = -12"
    f, err = sim(r, 120)
    if abs(top(f[-1]) - 408) > 1: return False, "Pixel should land back on the ground."
    ns["hero"].bottom = 300; ns["vy"] = 0
    f, err = sim(r, 2, lambda i: ["up"])
    if top(f[-1]) < 268: return False, "Pixel jumped in mid-air! Only jump when hero.bottom == GROUND."
    return True, "Boing! 🦘 Gravity + jumping = platformer."
`,
  hints: ["Two checks joined with and: the key AND the ground.", "if keyboard.up and hero.bottom == GROUND:", "    if keyboard.up and hero.bottom == GROUND:\n        vy = -12\n        sounds.jump.play()"],
},
{
  id: "pz-collide", world: 6, title: "Coin Catcher", type: "code", mode: "game",
  story: "Coins rain from the sky. Catch them!",
  learn: `<p><code>hero.colliderect(coin)</code> is True when the two pictures overlap. That's <b>collision detection</b>.</p>
<p><code>random.randint(20, 620)</code> picks a random number.</p>`,
  bridge: { blocks: [{ c: "event", t: "on sprite of kind Player overlaps Food", kids: [{ c: "var", t: "change score by 1" }] }], py: "if hero.colliderect(coin):\n    score += 1" },
  task: `When Pixel touches the coin: add 1 to <code>score</code>, play <code>sounds.coin</code>, and send the coin back to the top at a random x. Show <code>Score: N</code> on screen.`,
  starter: `import random\nWIDTH = 640\nHEIGHT = 480\nhero = Actor("hero", (320, 424))\ncoin = Actor("coin", (320, 0))\nscore = 0\n\ndef update():\n    global score\n    if keyboard.left:\n        hero.x -= 6\n    if keyboard.right:\n        hero.x += 6\n    coin.y += 4\n    if coin.top > HEIGHT:\n        coin.y = 0\n        coin.x = random.randint(20, 620)\n    # catch the coin here!\n\ndef draw():\n    screen.fill("skyblue")\n    hero.draw()\n    coin.draw()\n`,
  check: `
def check():
    ns["coin"].pos = ns["hero"].pos
    ns["score"] = 0
    f, err = sim(r, 3)
    if err: return False, err
    if ns["score"] < 1:
        return False, "I put the coin right on Pixel, but score didn't go up. Use if hero.colliderect(coin):"
    if ns["score"] > 1:
        return False, "Score went up more than once for one coin! Send the coin back to the top when caught."
    if ns["coin"].y > 60:
        return False, "After catching, send the coin to the top: coin.y = 0"
    if not any("score" in t for t in texts(f[-1])):
        return False, 'Show the score: screen.draw.text("Score: " + str(score), (10, 10))'
    return True, "Collision detection works! 💰 How high can you score?"
`,
  hints: ["if hero.colliderect(coin):", "Inside: score += 1, sounds.coin.play(), coin.y = 0, coin.x = random.randint(20, 620)", 'In draw(): screen.draw.text("Score: " + str(score), (10, 10))'],
},
{
  id: "pz-lists", world: 6, title: "Dodge the Rocks", type: "code", mode: "game",
  story: "Rocks are falling! A list of Actors lets you have as many as you want.",
  learn: `<p>A list can hold Actors. Loop through it to move and draw each one. <code>return</code> leaves update() early, which is an easy way to freeze the game.</p>`,
  task: `Inside the rock loop: if a rock hits Pixel, set <code>game_over = True</code> and play <code>sounds.hit</code>. In draw(), show <code>GAME OVER</code> when it's over.`,
  starter: `import random\nWIDTH = 640\nHEIGHT = 480\nhero = Actor("hero", (320, 424))\nrocks = []\nfor i in range(4):\n    rocks.append(Actor("rock", (random.randint(20, 620), -i * 150)))\ngame_over = False\n\ndef update():\n    global game_over\n    if game_over:\n        return\n    if keyboard.left:\n        hero.x -= 6\n    if keyboard.right:\n        hero.x += 6\n    for rock in rocks:\n        rock.y += 5\n        if rock.top > HEIGHT:\n            rock.y = -20\n            rock.x = random.randint(20, 620)\n        # did this rock hit the hero?\n\ndef draw():\n    screen.fill("midnightblue")\n    hero.draw()\n    for rock in rocks:\n        rock.draw()\n    # show GAME OVER when the game is over\n`,
  check: `
def check():
    ns["rocks"][:] = [Actor("rock", ns["hero"].pos)]
    ns["game_over"] = False
    f, err = sim(r, 2)
    if err: return False, err
    if ns["game_over"] is not True:
        return False, "I dropped a rock right on Pixel, but game_over didn't become True. Use if hero.colliderect(rock):"
    if not any("game over" in t for t in texts(f[-1])):
        return False, 'When game_over is True, draw GAME OVER: if game_over: screen.draw.text(...)'
    ns["rocks"][:] = [Actor("rock", (40, 40))]
    ns["hero"].pos = (600, 424)
    ns["game_over"] = False
    f, err = sim(r, 10)
    if ns["game_over"]:
        return False, "Game over happened when the rock was far away!"
    return True, "A real dodge game! ☄️ How long can you survive?"
`,
  hints: ["Inside the for loop (indented with the rock lines): if hero.colliderect(rock):", "In that if: game_over = True and sounds.hit.play()", '    if game_over:\n        screen.draw.text("GAME OVER", center=(320, 240), fontsize=80,\n                         color="red")'],
},
{
  id: "pz-keydown", world: 6, title: "Pew Pew!", type: "code", mode: "game",
  story: "Your ship needs lasers!",
  learn: `<p><code>on_key_down(key)</code> runs <b>once</b> each time a key is pressed. (keyboard.space stays True the whole time it's held.) Check which key with <code>key == keys.SPACE</code>.</p>
<p><code>lasers[:]</code> makes a copy of the list, so it's safe to remove items while looping.</p>`,
  task: `1. When SPACE is pressed: add <code>Actor("laser", ship.pos)</code> to <code>lasers</code> and play <code>sounds.laser</code>.<br>2. In update, remove a laser once its bottom goes above the top of the screen (<code>laser.bottom &lt; 0</code>).`,
  starter: `WIDTH = 640\nHEIGHT = 480\nship = Actor("ship", (320, 440))\nlasers = []\n\ndef on_key_down(key):\n    pass   # fire a laser when key == keys.SPACE\n\ndef update():\n    if keyboard.left:\n        ship.x -= 6\n    if keyboard.right:\n        ship.x += 6\n    for laser in lasers[:]:\n        laser.y -= 10\n        # remove the laser when it goes off the top\n\ndef draw():\n    screen.fill("black")\n    ship.draw()\n    for laser in lasers:\n        laser.draw()\n`,
  check: `
def check():
    f, err = sim(r, 1, presses=lambda i: ["space"])
    if err: return False, err
    if len(ns["lasers"]) != 1:
        return False, "Pressing SPACE should add one laser: if key == keys.SPACE: lasers.append(Actor(\\"laser\\", ship.pos))"
    y0 = ns["lasers"][0].y
    f, err = sim(r, 5)
    if ns["lasers"] and ns["lasers"][0].y >= y0:
        return False, "Lasers should fly up."
    f, err = sim(r, 80)
    if err: return False, err
    if ns["lasers"]:
        return False, "Lasers that leave the screen should be removed: if laser.bottom < 0: lasers.remove(laser)"
    return True, "Pew pew! 🚀 Hold an arrow and tap SPACE."
`,
  hints: ["Inside on_key_down: if key == keys.SPACE:", 'lasers.append(Actor("laser", ship.pos)) and sounds.laser.play()', "        if laser.bottom < 0:\n            lasers.remove(laser)"],
},
{
  id: "brain-game", world: 6, title: "Brain Scan: Game Loop", type: "predict", mode: "console",
  story: "Pretend you're Pygame Zero calling update() 4 times.",
  learn: `<p>Track <code>x</code> after each update. Watch out for the if!</p>`,
  task: `What does this print?`,
  starter: `x = 0\n\ndef update():\n    global x\n    x = x + 5\n    if x > 12:\n        x = 0\n\nfor i in range(4):\n    update()\nprint(x)\n`,
  choices: ["20", "0", "5", "15"], answer: 2,
  explain: "After each update: 5, 10, 15 → more than 12 so back to 0, then 5.",
  hints: ["Write x down after each update.", "5, then 10, then...", "15 is more than 12, so x becomes 0. One more update."],
},
{
  id: "boss6", world: 6, title: "BOSS: Space Defender", type: "code", mode: "game", boss: true,
  story: "👾 GALAXY BOSS! Aliens are invading. Build a full shooter game!",
  learn: `<p><code>random.randint(1, 40) == 1</code> is True about once every 40 frames. Perfect for spawning aliens now and then!</p>
<p>To check every laser against every alien, put a loop inside a loop.</p>`,
  task: `Your ship and lasers already work. Add:<br>1. Spawn aliens at the top every so often (add to <code>aliens</code>), falling 2 per frame<br>2. Laser hits alien: remove both, <code>score += 10</code>, play <code>sounds.explode</code><br>3. Alien touches the ship or reaches the bottom: <code>game_over = True</code><br>4. Draw the score, and GAME OVER when it's over`,
  starter: `import random\nWIDTH = 640\nHEIGHT = 480\nship = Actor("ship", (320, 440))\nlasers = []\naliens = []\nscore = 0\ngame_over = False\n\ndef on_key_down(key):\n    if key == keys.SPACE and not game_over:\n        lasers.append(Actor("laser", ship.pos))\n        sounds.laser.play()\n\ndef update():\n    global score, game_over\n    if game_over:\n        return\n    if keyboard.left:\n        ship.x -= 6\n    if keyboard.right:\n        ship.x += 6\n    for laser in lasers[:]:\n        laser.y -= 10\n        if laser.bottom < 0:\n            lasers.remove(laser)\n    # 👾 aliens: spawn, move, collide\n\ndef draw():\n    screen.fill("black")\n    ship.draw()\n    for laser in lasers:\n        laser.draw()\n    for alien in aliens:\n        alien.draw()\n`,
  check: `
def check():
    f, err = sim(r, 400)
    if err: return False, "Your game crashed: " + err
    if not any(imgs(c, "alien") for c in f):
        return False, "No aliens showed up! Spawn some: if random.randint(1, 40) == 1: aliens.append(Actor(\\"alien\\", (random.randint(20, 620), 0)))"
    if not any(any("score" in t for t in texts(c)) for c in f):
        return False, 'Draw the score: screen.draw.text("Score: " + str(score), (10, 10))'
    ns["game_over"] = False; ns["score"] = 0
    ns["aliens"][:] = [Actor("alien", (320, 200))]
    ns["lasers"][:] = [Actor("laser", (320, 214))]
    ns["ship"].pos = (60, 440)
    f, err = sim(r, 2)
    if err: return False, err
    if ns["score"] < 10:
        return False, "I put a laser right on an alien, but score didn't go up by 10. Loop over aliens, and inside, over lasers: if laser.colliderect(alien):"
    if any(abs(a.x - 320) < 2 and a.y < 210 for a in ns["aliens"]):
        return False, "The alien that got hit should be removed: aliens.remove(alien)"
    ns["game_over"] = False
    ns["aliens"][:] = [Actor("alien", ns["ship"].pos)]
    ns["lasers"][:] = []
    f, err = sim(r, 2)
    if not ns["game_over"]:
        return False, "An alien touched the ship, but game_over didn't become True."
    f, err = sim(r, 2)
    if not any("game over" in t for t in texts(f[-1])):
        return False, "Show GAME OVER when the game is over."
    return True, "👾 BOSS DEFEATED! You built a complete space shooter in real Python! Download it for your ThinkPad! 💾"
`,
  hints: ["Spawn: if random.randint(1, 40) == 1: aliens.append(Actor(\"alien\", (random.randint(20, 620), 0)))", "Loop aliens[:] → move it (alien.y += 2) → check ship/bottom → loop lasers[:] → if laser.colliderect(alien): remove both, add score.", '    for alien in aliens[:]:\n        alien.y += 2\n        if alien.colliderect(ship) or alien.bottom > HEIGHT:\n            game_over = True\n            sounds.lose.play()\n        for laser in lasers[:]:\n            if laser.colliderect(alien):\n                lasers.remove(laser)\n                if alien in aliens:\n                    aliens.remove(alien)\n                score += 10\n                sounds.explode.play()'],
},
// ======================================================================= WORLD 7: OBJECT OUTPOST
{
  id: "cls-intro", world: 7, title: "Blueprints", type: "code", mode: "console",
  story: "Big games have hundreds of enemies. Pros don't write each one. They make a blueprint called a class.",
  learn: `<p>A <b>class</b> is a blueprint. <b>Objects</b> are things built from it. <code>__init__</code> runs when you make one. <code>self</code> means "this object".</p>`,
  bridge: { blocks: [{ c: "var", t: "set enemy1 to sprite of kind Enemy" }, { c: "var", t: "set enemy2 to sprite of kind Enemy" }], py: 'enemy1 = Enemy("Zog")\nenemy2 = Enemy("Blip")' },
  warmup: { text: "Run it. Then add <code>bob = Pet(\"Bob\")</code> and <code>bob.speak()</code>. Two pets from one blueprint!", code: 'class Pet:\n    def __init__(self, name):\n        self.name = name\n\n    def speak(self):\n        print(self.name + " says hi!")\n\nrex = Pet("Rex")\nrex.speak()\n' },
  task: `Make <code>class Monster</code>: <code>__init__(self, name, hp)</code> stores both, and <code>roar(self)</code> prints <code>NAME roars!</code>. Make two monsters and make both roar.`,
  starter: `class Monster:\n    def __init__(self, name, hp):\n        \n`,
  check: `
def check():
    M = ns.get("Monster")
    if not isinstance(M, type):
        return False, "Make class Monster:"
    m, o, e = capture(M, "Zog", 30)
    if e: return False, e
    if getattr(m, "name", None) != "Zog" or getattr(m, "hp", None) != 30:
        return False, "__init__ should store both: self.name = name and self.hp = hp"
    v, o, e = capture(getattr(m, "roar", None) or (lambda: None))
    if e: return False, e
    if "zog roars" not in o.lower():
        return False, 'roar() should print the name + " roars!" Use self.name inside roar.'
    if sum("roars" in l.lower() for l in lines) < 2:
        return False, "Make two monsters and call roar() on both."
    return True, "Your first class! One blueprint, as many monsters as you want. 🧱"
`,
  hints: ["In __init__: self.name = name and self.hp = hp", 'def roar(self):\n    print(self.name + " roars!")', 'Below the class:\na = Monster("Zog", 30)\nb = Monster("Blip", 10)\na.roar()\nb.roar()'],
},
{
  id: "cls-methods", world: 7, title: "Monster Health", type: "code", mode: "console",
  story: "Monsters need to take damage. Teach the blueprint how!",
  learn: `<p>A <b>method</b> is a function inside a class. It can read and change the object's own data with <code>self</code>.</p>`,
  task: `Add two methods:<br>• <code>hit(self, amount)</code>: subtract from hp, but never go below 0<br>• <code>is_alive(self)</code>: return True if hp is more than 0`,
  starter: `class Monster:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp\n\n    def roar(self):\n        print(self.name + " roars!")\n\n    # add hit and is_alive here\n`,
  check: `
def check():
    M = ns.get("Monster")
    if not isinstance(M, type): return False, "Keep class Monster."
    m = M("A", 10)
    for name in ("hit", "is_alive"):
        if not callable(getattr(m, name, None)):
            return False, f"Add the method {name} inside the class (indented like roar)."
    v, o, e = capture(m.hit, 3)
    if e: return False, e
    if isinstance(m.hp, str): return False, "hp is words in quotes, not a number. Numbers don't need quotes."
    if m.hp != 7: return False, f"After hit(3), hp should be 7 but it's {m.hp!r}."
    capture(m.hit, 20)
    if isinstance(m.hp, str): return False, "hp is words in quotes, not a number. Numbers don't need quotes."
    if m.hp != 0: return False, f"hp should never go below 0. After a big hit it's {m.hp!r}."
    v, o, e = capture(m.is_alive)
    if v is not False: return False, "is_alive() should return False when hp is 0."
    v, o, e = capture(M("B", 5).is_alive)
    if v is not True: return False, "is_alive() should return True when hp is more than 0."
    return True, "Monsters can take damage now! 💥"
`,
  hints: ["def hit(self, amount): self.hp = self.hp - amount", "Then: if self.hp < 0: self.hp = 0. And def is_alive(self): return self.hp > 0", "    def hit(self, amount):\n        self.hp = self.hp - amount\n        if self.hp < 0:\n            self.hp = 0\n\n    def is_alive(self):\n        return self.hp > 0"],
},
{
  id: "brain-objects", world: 7, title: "Brain Scan: Objects", type: "predict", mode: "console",
  story: "Two objects from the same class. Do they share their numbers?",
  learn: `<p>Every object keeps its <b>own</b> copy of its data.</p>`,
  task: `What does this print?`,
  starter: `class Counter:\n    def __init__(self):\n        self.n = 0\n\n    def add(self, amount):\n        self.n = self.n + amount\n\na = Counter()\nb = Counter()\na.add(5)\nb.add(2)\na.add(1)\nprint(a.n, b.n)\n`,
  choices: ["8 8", "6 2", "6 8", "5 2"], answer: 1,
  explain: "a and b each have their own n. a gets 5 + 1 = 6. b gets 2.",
  hints: ["Track a.n and b.n separately.", "a.add is called twice.", "b.add is called once."],
},
{
  id: "cls-player", world: 7, title: "Player Class", type: "code", mode: "game",
  story: "Pros put each game character in its own class. Start with the player!",
  learn: `<p>Put the Actor <b>inside</b> the object: <code>self.actor = Actor(...)</code>. The object's own <code>update()</code> and <code>draw()</code> take care of it. The main game just calls them.</p>`,
  task: `Finish <code>Player.update</code>: the arrow keys move <code>self.actor.x</code> by <code>self.speed</code> (left and right).`,
  starter: `WIDTH = 640\nHEIGHT = 480\n\nclass Player:\n    def __init__(self):\n        self.actor = Actor("hero", (320, 400))\n        self.speed = 5\n\n    def update(self):\n        pass   # move self.actor with the arrow keys\n\n    def draw(self):\n        self.actor.draw()\n\nplayer = Player()\n\ndef update():\n    player.update()\n\ndef draw():\n    screen.fill("skyblue")\n    player.draw()\n`,
  check: `
def check():
    p = ns.get("player")
    if p is None: return False, "Keep player = Player()"
    if not hasattr(p, "actor"): return False, "The Player needs  self.actor = Actor(...)  inside __init__ (with self. in front)."
    x0 = p.actor.x
    f, err = sim(r, 10, lambda i: ["right"])
    if err: return False, err
    if abs(p.actor.x - x0 - 50) > 0.01: return False, "Holding right 10 frames should move 50 pixels (speed 5). Use self.actor.x += self.speed"
    x0 = p.actor.x
    f, err = sim(r, 10, lambda i: ["left"])
    if abs(x0 - p.actor.x - 50) > 0.01: return False, "Holding left should move left at self.speed."
    return True, "Your player lives in its own class now. Clean code! 🧹"
`,
  hints: ["Inside update(self): if keyboard.right: ...", "Use self.actor.x and self.speed (with self.!).", "        if keyboard.left:\n            self.actor.x -= self.speed\n        if keyboard.right:\n            self.actor.x += self.speed"],
},
{
  id: "cls-enemies", world: 7, title: "Enemy Army", type: "code", mode: "game",
  story: "One Enemy class. Five enemies. Each one remembers its own speed!",
  learn: `<p>Make lots of objects with a loop and keep them in a list. <code>random.randint(2, 6)</code> gives each one a different speed.</p>`,
  task: `1. In <code>Enemy.update</code>: bounce. If the actor's left goes below 0 or its right goes past WIDTH, flip the speed: <code>self.speed = -self.speed</code><br>2. Use a loop to make 5 enemies at y = 60, 140, 220, 300, 380 (that's <code>60 + i * 80</code>), random x, random speed 2 to 6.`,
  starter: `import random\nWIDTH = 640\nHEIGHT = 480\n\nclass Enemy:\n    def __init__(self, x, y, speed):\n        self.actor = Actor("slime", (x, y))\n        self.speed = speed\n\n    def update(self):\n        self.actor.x += self.speed\n        # bounce off the walls!\n\n    def draw(self):\n        self.actor.draw()\n\nenemies = []\n# make 5 enemies here with a loop\n\ndef update():\n    for e in enemies:\n        e.update()\n\ndef draw():\n    screen.fill("darkslategray")\n    for e in enemies:\n        e.draw()\n`,
  check: `
def check():
    es = ns.get("enemies", [])
    E = ns.get("Enemy")
    if es and not hasattr(es[0], "actor"):
        return False, 'Each Enemy needs  self.actor = Actor("slime", (x, y))  in __init__ (with self. in front).'
    if len(es) < 5 or not all(isinstance(e, E) for e in es):
        return False, f"Make 5 Enemy objects in a loop and append them to enemies. You have {len(es)}."
    ys = sorted(round(e.actor.y) for e in es)
    if ys[:5] != [60, 140, 220, 300, 380]:
        return False, "Put them at y = 60 + i * 80 (60, 140, 220, 300, 380)."
    f, err = sim(r, 400)
    if err: return False, err
    xs = [x for c in f for (x, y) in imgs(c, "slime")]
    if min(xs) < -20 or max(xs) > 660:
        return False, "Enemies are leaving the screen! In update: if self.actor.left < 0 or self.actor.right > WIDTH: self.speed = -self.speed"
    return True, "An army from one blueprint! 🟢🟢🟢🟢🟢"
`,
  hints: ["Bounce: if self.actor.left < 0 or self.actor.right > WIDTH:", "Make them: for i in range(5): enemies.append(Enemy(random.randint(50, 590), 60 + i * 80, random.randint(2, 6)))", "        if self.actor.left < 0 or self.actor.right > WIDTH:\n            self.speed = -self.speed"],
},
{
  id: "cls-bug", world: 7, title: "Bug Hunt: Self", type: "fix", mode: "console",
  story: "🐛 The spaceship class is full of bugs. Most are about self!",
  learn: `<p>Inside a class, the object's data is always <code>self.something</code>. Without <code>self.</code> it's just a temporary variable that disappears. And calling a method needs <code>()</code>.</p>`,
  task: `Fix it so it prints <code>Falcon has 90 fuel</code> then <code>Falcon has 80 fuel</code>.`,
  starter: `class Ship:\n    def __init__(self, name):\n        name = name\n        self.fuel = 100\n\n    def fly(self):\n        fuel = self.fuel - 10\n        print(self.name, "has", self.fuel, "fuel")\n\ns = Ship("Falcon")\ns.fly\ns.fly()\n`,
  check: `
def check():
    if lines != ["Falcon has 90 fuel", "Falcon has 80 fuel"]:
        return False, "It should print Falcon has 90 fuel, then Falcon has 80 fuel. Yours: " + (", ".join(lines) or "nothing")
    return True, "All self bugs squashed! 🐛"
`,
  hints: ["Three bugs. Run it and read the error first.", "In __init__: self.name = name. In fly: self.fuel = self.fuel - 10", "s.fly needs () to actually run: s.fly()"],
},
{
  id: "cls-inherit", world: 7, title: "Boss Enemy", type: "code", mode: "console",
  story: "A boss is an enemy... but tougher. Don't copy the Enemy class. Build on it!",
  learn: `<p><code>class Boss(Enemy):</code> means a Boss <b>is an</b> Enemy. It gets all of Enemy's methods for free, and can add or replace some. <code>super().__init__(...)</code> runs Enemy's own __init__.</p>`,
  task: `Make <code>class Boss(Enemy)</code>:<br>• <code>__init__(self, name)</code> calls <code>super().__init__(name, 500)</code> and sets <code>self.shield = 100</code><br>• <code>hit(self, amount)</code>: if shield is more than 0, damage the shield instead (never below 0). Otherwise call <code>super().hit(amount)</code>.<br>Then make a Boss and describe it.`,
  starter: `class Enemy:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp\n\n    def hit(self, amount):\n        self.hp = max(0, self.hp - amount)\n\n    def describe(self):\n        print(self.name, "has", self.hp, "hp")\n\n# make class Boss here\n`,
  check: `
def check():
    E, B = ns.get("Enemy"), ns.get("Boss")
    if not isinstance(B, type) or not issubclass(B, E):
        return False, "Make class Boss(Enemy):"
    b, o, e = capture(B, "Dragon")
    if e: return False, e
    if getattr(b, "hp", None) != 500 or getattr(b, "shield", None) != 100:
        return False, "A new Boss should have hp 500 and shield 100. Use super().__init__(name, 500) and self.shield = 100"
    capture(b.hit, 60)
    if b.shield != 40 or b.hp != 500: return False, f"After hit(60): shield should be 40, hp 500. Yours: shield {b.shield}, hp {b.hp}"
    capture(b.hit, 60)
    if b.shield != 0 or b.hp != 500: return False, f"The shield should stop at 0 (not negative). Yours: shield {b.shield}, hp {b.hp}"
    capture(b.hit, 50)
    if b.hp != 450: return False, "Once the shield is gone, hits should hurt hp. Call super().hit(amount)"
    if not any("has" in l for l in lines):
        return False, "Make a Boss and call describe() on it."
    return True, "Inheritance unlocked! Boss got describe() for free from Enemy. 🐉"
`,
  hints: ["class Boss(Enemy): then def __init__(self, name): with super().__init__(name, 500)", "In hit: if self.shield > 0: self.shield = max(0, self.shield - amount) else: super().hit(amount)", 'class Boss(Enemy):\n    def __init__(self, name):\n        super().__init__(name, 500)\n        self.shield = 100\n\n    def hit(self, amount):\n        if self.shield > 0:\n            self.shield = max(0, self.shield - amount)\n        else:\n            super().hit(amount)\n\nb = Boss("Dragon")\nb.describe()'],
},
{
  id: "cls-bullets", world: 7, title: "Bullet Cleanup", type: "code", mode: "game",
  story: "Bullets that fly off screen still use memory. Real games clean them up!",
  learn: `<p>Give each bullet a <code>dead</code> flag. Then rebuild the list with a <b>list comprehension</b>:</p>
<pre>bullets = [b for b in bullets if not b.dead]</pre>
<p>Read it as: "keep every b in bullets, if it's not dead."</p>`,
  task: `1. In <code>Bullet.update</code>: when the actor's bottom goes above 0, set <code>self.dead = True</code><br>2. In the main update: remove dead bullets with a list comprehension.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nship = Actor("ship", (320, 440))\n\nclass Bullet:\n    def __init__(self, x, y):\n        self.actor = Actor("laser", (x, y))\n        self.dead = False\n\n    def update(self):\n        self.actor.y -= 8\n        # when it goes off the top, set self.dead = True\n\n    def draw(self):\n        self.actor.draw()\n\nbullets = []\n\ndef on_key_down(key):\n    if key == keys.SPACE:\n        bullets.append(Bullet(ship.x, ship.top))\n\ndef update():\n    global bullets\n    if keyboard.left:\n        ship.x -= 6\n    if keyboard.right:\n        ship.x += 6\n    for b in bullets:\n        b.update()\n    # remove dead bullets with a list comprehension here\n\ndef draw():\n    screen.fill("black")\n    ship.draw()\n    for b in bullets:\n        b.draw()\n`,
  check: `
def check():
    import re
    f, err = sim(r, 1, presses=lambda i: ["space"])
    if err: return False, err
    if len(ns["bullets"]) != 1: return False, "Pressing SPACE should still fire one bullet."
    f, err = sim(r, 70)
    if err: return False, err
    if ns["bullets"]:
        if getattr(ns["bullets"][0], "dead", False):
            return False, "The bullet is marked dead, but still in the list. Add: bullets = [b for b in bullets if not b.dead]"
        return False, "The bullet left the screen but isn't marked dead: if self.actor.bottom < 0: self.dead = True"
    if not re.search(r"bullets\\s*=\\s*\\[.+\\bfor\\b.+\\bin\\s+bullets", code):
        return False, "Use a list comprehension: bullets = [b for b in bullets if not b.dead]"
    return True, "Clean code, clean memory! ♻️"
`,
  hints: ["In Bullet.update: if self.actor.bottom < 0:", "self.dead = True", "    bullets = [b for b in bullets if not b.dead]"],
},
{
  id: "boss7", world: 7, title: "BOSS: Monster Arena", type: "code", mode: "game", boss: true,
  story: "👾 OUTPOST BOSS! Build an arena game with your own classes. Grab gems, dodge the chasing slimes!",
  learn: `<p>To chase: if the chaser is left of the player, move right; if it's right, move left. Same for up and down.</p>`,
  task: `Build it with these names (the checker uses them):<br>• <code>class Player</code> with <code>self.actor</code>, moved by all 4 arrows<br>• <code>class Chaser</code> made with <code>Chaser(x, y)</code>, has <code>self.actor</code> (a slime) and chases the player at speed 1.5<br>• <code>player</code>, a list <code>chasers</code>, a <code>gem</code> Actor, <code>score</code> and <code>lives</code><br>• Gem touched: score + 1, move the gem to a random spot<br>• Chaser touches player: lives − 1, move that chaser to a corner<br>• Draw score and lives`,
  starter: `import random\nWIDTH = 640\nHEIGHT = 480\nscore = 0\nlives = 3\n\n# 👾 Boss time! Build Player and Chaser classes.\n\n`,
  check: `
def check():
    P_, C_ = ns.get("Player"), ns.get("Chaser")
    if not isinstance(P_, type) or not isinstance(C_, type):
        return False, "Make class Player and class Chaser."
    p = ns.get("player")
    if not isinstance(p, P_):
        return False, "Make the player object: player = Player()"
    if not hasattr(p, "actor"):
        return False, 'The Player needs  self.actor = Actor("hero", ...)  inside __init__ (with self. in front).'
    if not isinstance(ns.get("chasers"), list) or not hasattr(ns.get("gem"), "colliderect"):
        return False, "You need a list called chasers and a gem Actor."
    f, err = sim(r, 2)
    if err: return False, "Your game crashed: " + err
    p.actor.pos = (500, 400)
    c, o, e = capture(C_, 100, 100)
    if e: return False, "Chaser(100, 100) didn't work: " + e
    ns["chasers"][:] = [c]
    ns["gem"].pos = (40, 440)
    d0 = c.actor.distance_to(p.actor)
    f, err = sim(r, 30)
    if err: return False, err
    if d0 - c.actor.distance_to(p.actor) < 30:
        return False, "The chaser should move toward the player (1.5 pixels each way per frame)."
    s0 = ns["score"]
    ns["chasers"][:] = []
    ns["gem"].pos = p.actor.pos
    f, err = sim(r, 1)
    if ns["score"] != s0 + 1:
        return False, "Touching the gem should add 1 to score."
    if ns["gem"].distance_to(p.actor) < 20:
        return False, "Move the gem somewhere new after it's collected."
    l0 = ns["lives"]
    c2, o, e = capture(C_, p.actor.x, p.actor.y)
    ns["chasers"][:] = [c2]
    f, err = sim(r, 1)
    if ns["lives"] != l0 - 1:
        return False, "A chaser touching the player should take away 1 life (just once, then move the chaser away)."
    t = " ".join(texts(f[-1]))
    if "score" not in t or "lives" not in t:
        return False, "Draw both the score and the lives on screen."
    return True, "👾 BOSS DEFEATED! A whole game built from your own classes. That's how real games are made!"
`,
  hints: ["Start with class Player (like the Player Class level, but add up/down). Then class Chaser(x, y) with an update(self) that takes the player.", "Chaser update: if self.actor.x < player.actor.x: self.actor.x += 1.5 (and the other 3 directions).", 'In the main update: player.update(), then for c in chasers: c.update(); if c.actor.colliderect(player.actor): lives -= 1; c.actor.pos = (20, 20). Then: if player.actor.colliderect(gem): score += 1; gem.pos = (random.randint(20, 620), random.randint(20, 460))'],
},
);
window.CQ_LEVELS.push(
// ======================================================================= WORLD 8: PRO STUDIO
{
  id: "states", world: 8, title: "Game States", type: "code", mode: "game",
  story: "Real games have screens: a menu, the game itself, and GAME OVER. A state variable keeps track of which one you're on.",
  learn: `<p><code>state</code> holds words like <code>"menu"</code>, <code>"play"</code> or <code>"over"</code>. update() and draw() check it with if/elif.</p>`,
  task: `1. In <code>on_key_down</code>: on the menu, SPACE starts the game (<code>state = "play"</code>, <code>score = 0</code>). On the game-over screen, SPACE goes back to the menu.<br>2. In <code>draw</code>: on "play", show the score. On "over", show <code>GAME OVER</code>.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nstate = "menu"\nscore = 0\n\ndef on_key_down(key):\n    global state, score\n    # menu + SPACE: start playing\n    # over + SPACE: back to the menu\n\ndef update():\n    global state, score\n    if state == "play":\n        score += 1\n        if score >= 300:\n            state = "over"\n\ndef draw():\n    screen.fill("black")\n    if state == "menu":\n        screen.draw.text("PRESS SPACE", center=(320, 240), fontsize=48)\n    # draw the "play" screen and the "over" screen\n`,
  check: `
def check():
    f, err = sim(r, 1)
    if err: return False, err
    if ns["state"] != "menu" or not any("press space" in t for t in texts(f[-1])):
        return False, "The game should start on the menu."
    f, err = sim(r, 2, presses=lambda i: ["space"] if i == 0 else [])
    if err: return False, err
    if ns["state"] != "play":
        return False, 'On the menu, SPACE should switch to playing: if state == "menu" and key == keys.SPACE: state = "play"'
    if not any(str(ns["score"]) in t for t in texts(f[-1])):
        return False, 'While playing, draw the score: screen.draw.text("Score: " + str(score), (10, 10))'
    ns["state"] = "over"
    f, err = sim(r, 1)
    if not any("game over" in t for t in texts(f[-1])):
        return False, 'Draw GAME OVER when state == "over"'
    f, err = sim(r, 1, presses=lambda i: ["space"])
    if ns["state"] != "menu":
        return False, "On the game-over screen, SPACE should go back to the menu."
    return True, "Menu → play → game over → menu. That's a real game flow! 🔁"
`,
  hints: ['if state == "menu" and key == keys.SPACE: state = "play" and score = 0', 'elif state == "over" and key == keys.SPACE: state = "menu"', '    elif state == "play":\n        screen.draw.text("Score: " + str(score), (10, 10))\n    elif state == "over":\n        screen.draw.text("GAME OVER", center=(320, 240), fontsize=64,\n                         color="red")'],
},
{
  id: "platforms", world: 8, title: "Platforms", type: "code", mode: "game",
  story: "Time for a real platformer! Land on platforms instead of falling through.",
  learn: `<p>A list of <code>Rect</code>s makes platforms. If Pixel is <b>falling</b> (<code>vy &gt; 0</code>) and touches a platform, put Pixel on top: <code>hero.bottom = p.top</code>.</p>`,
  task: `In the platform loop: if <code>hero.colliderect(p)</code> and <code>vy &gt; 0</code>, then set <code>hero.bottom = p.top</code>, <code>vy = 0</code> and <code>on_ground = True</code>.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nhero = Actor("hero", (50, 400))\nvy = 0\non_ground = False\nplatforms = [Rect(0, 440, 640, 40),\n             Rect(100, 340, 160, 20),\n             Rect(360, 260, 160, 20),\n             Rect(180, 170, 120, 20)]\n\ndef update():\n    global vy, on_ground\n    if keyboard.left:\n        hero.x -= 4\n    if keyboard.right:\n        hero.x += 4\n    if keyboard.up and on_ground:\n        vy = -11\n        sounds.jump.play()\n    vy += 0.5\n    hero.y += vy\n    on_ground = False\n    for p in platforms:\n        pass   # land on p if falling onto it\n\ndef draw():\n    screen.fill("skyblue")\n    for p in platforms:\n        screen.draw.filled_rect(p, "saddlebrown")\n    hero.draw()\n`,
  check: `
def check():
    ns["hero"].midbottom = (180, 300); ns["vy"] = 0
    f, err = sim(r, 60)
    if err: return False, err
    if abs(ns["hero"].bottom - 340) > 1:
        return False, f"I dropped Pixel above a platform but it didn't land on it. Pixel's bottom is at {ns['hero'].bottom:.0f}, the platform top is 340."
    ns["hero"].midbottom = (560, 380); ns["vy"] = 0
    f, err = sim(r, 60)
    if abs(ns["hero"].bottom - 440) > 1:
        return False, "Pixel should land on the ground platform too."
    f, err = sim(r, 10, lambda i: ["up"])
    if ns["hero"].bottom > 420:
        return False, "Pixel should be able to jump off a platform (set on_ground = True when landing)."
    return True, "Platforms work! Climb to the top one! 🧗"
`,
  hints: ["if hero.colliderect(p) and vy > 0:", "Inside: hero.bottom = p.top, vy = 0, on_ground = True", "        if hero.colliderect(p) and vy > 0:\n            hero.bottom = p.top\n            vy = 0\n            on_ground = True"],
},
{
  id: "tilemap", world: 8, title: "Tile Maps", type: "code", mode: "game",
  story: "Pros design levels as TEXT. Each letter becomes a tile. Change the text, get a new level!",
  learn: `<p>Each tile is 32 × 32. A letter at row <code>r</code>, column <code>c</code> goes at <code>x = c * 32</code>, <code>y = r * 32</code>.</p>
<p><code>enumerate</code> gives you the number <b>and</b> the item: <code>for row, line in enumerate(LEVEL):</code></p>`,
  task: `Build the level: for every <code>"#"</code> add <code>Actor("block", topleft=(c * 32, r * 32))</code> to <code>blocks</code>. For every <code>"o"</code> add a coin centered in its tile: <code>Actor("coin", center=(c * 32 + 16, r * 32 + 16))</code>.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nLEVEL = [\n    "####################",\n    "#..................#",\n    "#..o.......o.......#",\n    "#.....####.....o...#",\n    "#..................#",\n    "#...o.........####.#",\n    "#.....######.......#",\n    "#..................#",\n    "#.o..........o.....#",\n    "#.......####.......#",\n    "#..................#",\n    "#..........o.......#",\n    "#..................#",\n    "#..................#",\n    "####################",\n]\nblocks = []\ncoins = []\n# build the level here\n\ndef draw():\n    screen.fill("skyblue")\n    for b in blocks:\n        b.draw()\n    for c in coins:\n        c.draw()\n`,
  check: `
def check():
    L = ns["LEVEL"]
    walls = [(c * 32, r * 32) for r, line in enumerate(L) for c, ch in enumerate(line) if ch == "#"]
    cs = [(c * 32 + 16, r * 32 + 16) for r, line in enumerate(L) for c, ch in enumerate(line) if ch == "o"]
    got_b = sorted((round(b.left), round(b.top)) for b in ns["blocks"])
    got_c = sorted((round(c.x), round(c.y)) for c in ns["coins"])
    if got_b != sorted(walls):
        return False, f"blocks should have {len(walls)} blocks in the right spots (you have {len(got_b)}). Loop over rows AND columns."
    if got_c != sorted(cs):
        return False, f"coins should have {len(cs)} coins centered in their tiles (you have {len(got_c)})."
    return True, "Level built from text! Try drawing your own map in LEVEL. 🗺️"
`,
  hints: ["for row, line in enumerate(LEVEL):\n    for col, ch in enumerate(line):", 'if ch == "#": blocks.append(Actor("block", topleft=(col * 32, row * 32)))', 'for row, line in enumerate(LEVEL):\n    for col, ch in enumerate(line):\n        if ch == "#":\n            blocks.append(Actor("block", topleft=(col * 32, row * 32)))\n        elif ch == "o":\n            coins.append(Actor("coin",\n                               center=(col * 32 + 16, row * 32 + 16)))'],
},
{
  id: "walls", world: 8, title: "Solid Walls", type: "code", mode: "game",
  story: "A maze! Pixel must not walk through walls. Find the gem.",
  learn: `<p>The trick: move, then check. If you hit a wall, move back. Do left/right and up/down <b>separately</b>, so Pixel can slide along walls.</p>`,
  task: `1. Finish <code>hits_wall()</code>: return True if the hero touches any wall in <code>walls</code>, otherwise False.<br>2. After each move in update, undo it if <code>hits_wall()</code>.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nTILE = 40\nLEVEL = [\n    "################",\n    "#......#.......#",\n    "#.####.#.#####.#",\n    "#.#..........#.#",\n    "#.#.######.#.#.#",\n    "#......#...#...#",\n    "####.#.#.###.###",\n    "#....#.......#.#",\n    "#.####.#####.#.#",\n    "#.#....#.....#.#",\n    "#...##...#.....#",\n    "################",\n]\nwalls = []\nfor row, line in enumerate(LEVEL):\n    for col, ch in enumerate(line):\n        if ch == "#":\n            walls.append(Rect(col * TILE, row * TILE, TILE, TILE))\nhero = Actor("hero", (60, 60))\ngem = Actor("gem", (580, 420))\nfound = False\n\ndef hits_wall():\n    pass   # return True if the hero touches any wall\n\ndef update():\n    global found\n    dx = 0\n    dy = 0\n    if keyboard.left:\n        dx = -3\n    if keyboard.right:\n        dx = 3\n    if keyboard.up:\n        dy = -3\n    if keyboard.down:\n        dy = 3\n    hero.x += dx\n    # undo the x move if we hit a wall\n    hero.y += dy\n    # undo the y move if we hit a wall\n    if hero.colliderect(gem):\n        found = True\n\ndef draw():\n    screen.fill("black")\n    for w in walls:\n        screen.draw.filled_rect(w, "saddlebrown")\n    gem.draw()\n    hero.draw()\n    if found:\n        screen.draw.text("FOUND IT!", center=(320, 240), fontsize=64,\n                         color="gold")\n`,
  check: `
def check():
    def overlapping():
        return any(ns["hero"].colliderect(w) for w in ns["walls"])
    ns["hero"].pos = (60, 60)
    v, o, e = capture(ns["hits_wall"])
    if e: return False, e
    if v is not False:
        return False, "hits_wall() should return False when the hero isn't touching a wall."
    ns["hero"].pos = (20, 60)
    v, o, e = capture(ns["hits_wall"])
    if v is not True:
        return False, "hits_wall() should return True when the hero is touching a wall."
    for key in ("up", "left", "down"):
        ns["hero"].pos = (60, 60)
        f, err = sim(r, 30, lambda i: [key])
        if err: return False, err
        if overlapping():
            return False, f"Holding {key}, Pixel walked into a wall! After moving, if hits_wall(): undo the move."
    ns["hero"].pos = (60, 60)
    f, err = sim(r, 30, lambda i: ["right"])
    if ns["hero"].x < 100:
        return False, "Pixel should still be able to walk in the open."
    return True, "Solid walls! Now find the gem. 💎"
`,
  hints: ["def hits_wall():\n    for w in walls:\n        if hero.colliderect(w):\n            return True\n    return False", "After hero.x += dx:  if hits_wall(): hero.x -= dx", "Same after hero.y += dy:  if hits_wall(): hero.y -= dy"],
},
{
  id: "anim", world: 8, title: "Animation", type: "code", mode: "game",
  story: "Pixel slides around like a statue. Make those legs move!",
  learn: `<p>Animation = switching pictures. <code>%</code> gives the remainder after dividing: <code>(frame // 8) % 2</code> flips between 0 and 1 every 8 frames.</p>
<p>Change an actor's picture with <code>hero.image = "hero_walk"</code>.</p>`,
  task: `When moving: switch between <code>"hero"</code> and <code>"hero_walk"</code> every 8 frames. When standing still: use <code>"hero"</code>.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nhero = Actor("hero", (320, 424))\nframe = 0\n\ndef update():\n    global frame\n    frame += 1\n    moving = False\n    if keyboard.left:\n        hero.x -= 3\n        moving = True\n    if keyboard.right:\n        hero.x += 3\n        moving = True\n    # animate here!\n\ndef draw():\n    screen.fill("skyblue")\n    screen.draw.filled_rect(Rect(0, 440, 640, 40), "forestgreen")\n    hero.draw()\n`,
  check: `
def check():
    f, err = sim(r, 48, lambda i: ["right"])
    if err: return False, err
    names = [c[1] for fr in f for c in fr if c[0] == "img"]
    if "hero_walk" not in names or "hero" not in names:
        return False, 'While walking, switch between "hero" and "hero_walk".'
    changes = sum(1 for i in range(len(names) - 1) if names[i] != names[i + 1])
    if changes < 3 or changes > 10:
        return False, f"The picture switched {changes} times in 48 frames. Switch every 8 frames: (frame // 8) % 2"
    f, err = sim(r, 20)
    if [c[1] for c in f[-1] if c[0] == "img"] != ["hero"]:
        return False, 'When standing still, use hero.image = "hero"'
    return True, "Pixel is walking! 🚶 Animation is just switching pictures."
`,
  hints: ["if moving: ... else: hero.image = \"hero\"", 'if (frame // 8) % 2 == 0: hero.image = "hero_walk" else: hero.image = "hero"', '    if moving:\n        if (frame // 8) % 2 == 0:\n            hero.image = "hero_walk"\n        else:\n            hero.image = "hero"\n    else:\n        hero.image = "hero"'],
},
{
  id: "ai", world: 8, title: "Enemy AI", type: "code", mode: "game",
  story: "A bat is hunting Pixel! Give it a brain.",
  learn: `<p>The simplest game AI: compare positions and step toward the target. If the bat is left of Pixel, move right...</p>`,
  task: `Make the bat chase the hero at speed 2: move its x toward <code>hero.x</code> and its y toward <code>hero.y</code>. If it catches Pixel, play <code>sounds.hit</code> and set <code>caught = True</code>.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nhero = Actor("hero", (100, 400))\nbat = Actor("bat", (600, 60))\ncaught = False\n\ndef update():\n    global caught\n    if keyboard.left:\n        hero.x -= 4\n    if keyboard.right:\n        hero.x += 4\n    if keyboard.up:\n        hero.y -= 4\n    if keyboard.down:\n        hero.y += 4\n    # bat brain goes here\n\ndef draw():\n    screen.fill("midnightblue")\n    hero.draw()\n    bat.draw()\n    if caught:\n        screen.draw.text("CAUGHT!", center=(320, 240), fontsize=64,\n                         color="red")\n`,
  check: `
def check():
    ns["hero"].pos = (100, 400); ns["bat"].pos = (600, 60)
    d0 = ns["bat"].distance_to(ns["hero"])
    f, err = sim(r, 60)
    if err: return False, err
    d1 = ns["bat"].distance_to(ns["hero"])
    if d0 - d1 < 150:
        return False, "The bat should move toward Pixel (2 pixels left/right AND up/down each frame)."
    if d0 - d1 > 260:
        return False, "The bat is too fast! Use a speed of 2."
    ns["bat"].pos = ns["hero"].pos; ns["caught"] = False
    f, err = sim(r, 1)
    if not ns["caught"]:
        return False, "When the bat touches Pixel, set caught = True."
    return True, "Spooky smart bat! 🦇 Can you dodge it?"
`,
  hints: ["if bat.x < hero.x: bat.x += 2", "Do the same for the other 3 directions, then check bat.colliderect(hero).", "    if bat.x < hero.x:\n        bat.x += 2\n    if bat.x > hero.x:\n        bat.x -= 2\n    if bat.y < hero.y:\n        bat.y += 2\n    if bat.y > hero.y:\n        bat.y -= 2\n    if bat.colliderect(hero):\n        caught = True\n        sounds.hit.play()"],
},
{
  id: "timers", world: 8, title: "Timers & Waves", type: "code", mode: "game",
  story: "Slimes appear every second, and you only have 30 seconds!",
  learn: `<p><code>clock.schedule_interval(spawn, 1.0)</code> calls <code>spawn()</code> every 1 second. <code>clock.schedule(func, 3)</code> calls it once, after 3 seconds.</p>`,
  task: `1. Finish <code>spawn()</code>: add a slime at a random x and y = 0 to <code>slimes</code><br>2. Finish <code>tick()</code>: subtract 1 from <code>time_left</code><br>3. Schedule both to run every 1 second<br>4. Draw <code>Time: N</code>`,
  starter: `import random\nWIDTH = 640\nHEIGHT = 480\nslimes = []\ntime_left = 30\n\ndef spawn():\n    pass   # add a slime at the top\n\ndef tick():\n    pass   # one less second\n\n# schedule spawn and tick here\n\ndef update():\n    for s in slimes:\n        s.y += 1\n\ndef draw():\n    screen.fill("darkslategray")\n    for s in slimes:\n        s.draw()\n`,
  check: `
def check():
    f, err = sim(r, 185)
    if err: return False, err
    if len(ns["slimes"]) < 3:
        return False, f"After 3 seconds there should be 3 slimes, but there are {len(ns['slimes'])}. Use clock.schedule_interval(spawn, 1.0)"
    if ns["time_left"] != 27:
        return False, f"After 3 seconds time_left should be 27, but it's {ns['time_left']}. Schedule tick every 1 second too (and use global time_left)."
    if not any("time" in t and "27" in t for t in texts(f[-1])):
        return False, 'Draw the time: screen.draw.text("Time: " + str(time_left), (10, 10))'
    return True, "⏱️ Timers running! Waves of slimes incoming."
`,
  hints: ['def spawn():\n    slimes.append(Actor("slime", (random.randint(20, 620), 0)))', "def tick():\n    global time_left\n    time_left -= 1", "clock.schedule_interval(spawn, 1.0)\nclock.schedule_interval(tick, 1.0)"],
},
{
  id: "camera", world: 8, title: "Scrolling Camera", type: "code", mode: "game",
  story: "This world is 3000 pixels wide, much bigger than the screen! The camera has to follow Pixel.",
  learn: `<p>Keep things in <b>world</b> positions. Draw them at <code>world_x - camera_x</code>. To keep Pixel in the middle: <code>camera_x = hero_x - WIDTH / 2</code>.</p>
<p>Don't let the camera go past the edges of the world: between 0 and <code>WORLD_WIDTH - WIDTH</code>.</p>`,
  task: `In update: make the camera follow the hero, and keep <code>camera_x</code> between 0 and <code>WORLD_WIDTH - WIDTH</code>.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nWORLD_WIDTH = 3000\nhero = Actor("hero")\nhero_x = 100\ncamera_x = 0\ntrees = [i * 250 + 120 for i in range(12)]\n\ndef update():\n    global hero_x, camera_x\n    if keyboard.left:\n        hero_x -= 6\n    if keyboard.right:\n        hero_x += 6\n    hero_x = max(16, min(WORLD_WIDTH - 16, hero_x))\n    # camera follows the hero here\n\ndef draw():\n    screen.fill("skyblue")\n    screen.draw.filled_rect(Rect(0, 440, WIDTH, 40), "forestgreen")\n    for tx in trees:\n        screen.draw.filled_rect(Rect(tx - camera_x, 360, 20, 80),\n                                "saddlebrown")\n        screen.draw.filled_circle((tx - camera_x + 10, 350), 40,\n                                  "darkgreen")\n    hero.midbottom = (hero_x - camera_x, 440)\n    hero.draw()\n`,
  check: `
def check():
    f, err = sim(r, 300, lambda i: ["right"])
    if err: return False, err
    x = imgs(f[-1], "hero")[0][0]
    if abs(x - 320) > 10:
        return False, f"After walking right, Pixel should stay in the middle of the screen (x = 320), but is at {x:.0f}. camera_x = hero_x - WIDTH / 2"
    f, err = sim(r, 400, lambda i: ["left"])
    if ns["camera_x"] < 0:
        return False, "The camera went past the left edge. Keep camera_x at least 0."
    f, err = sim(r, 600, lambda i: ["right"])
    if ns["camera_x"] > ns["WORLD_WIDTH"] - ns["WIDTH"]:
        return False, "The camera went past the right edge. Keep camera_x at most WORLD_WIDTH - WIDTH."
    return True, "The camera follows Pixel through a huge world! 🎥"
`,
  hints: ["camera_x = hero_x - WIDTH / 2", "Then: if camera_x < 0: camera_x = 0", "    camera_x = hero_x - WIDTH / 2\n    if camera_x < 0:\n        camera_x = 0\n    if camera_x > WORLD_WIDTH - WIDTH:\n        camera_x = WORLD_WIDTH - WIDTH"],
},
{
  id: "particles", world: 8, title: "Particles & Juice", type: "code", mode: "game",
  story: "Pros call it 'juice': little effects that make a game feel awesome. Make an explosion!",
  learn: `<p>A particle is a tiny dot with its own speed and a <code>life</code> that counts down. Lots of them = an explosion. <code>random.uniform(-4, 4)</code> gives a random decimal number.</p>`,
  task: `1. Finish <code>explode(x, y)</code>: add 30 Particles at x, y<br>2. In update: update every particle, then remove dead ones (<code>life &lt;= 0</code>) with a list comprehension<br>(SPACE explodes in the middle. Bonus: clicking explodes where you click!)`,
  starter: `import random\nWIDTH = 640\nHEIGHT = 480\n\nclass Particle:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n        self.vx = random.uniform(-4, 4)\n        self.vy = random.uniform(-6, 2)\n        self.life = 40\n\n    def update(self):\n        self.x += self.vx\n        self.y += self.vy\n        self.vy += 0.2\n        self.life -= 1\n\n    def draw(self):\n        screen.draw.filled_circle((self.x, self.y), self.life / 8,\n                                  "orange")\n\nparticles = []\n\ndef explode(x, y):\n    sounds.explode.play()\n    # add 30 particles here\n\ndef on_key_down(key):\n    if key == keys.SPACE:\n        explode(320, 240)\n\ndef on_mouse_down(pos):\n    explode(pos[0], pos[1])\n\ndef update():\n    global particles\n    # update each particle, then remove the dead ones\n\ndef draw():\n    screen.fill("black")\n    for p in particles:\n        p.draw()\n`,
  check: `
def check():
    f, err = sim(r, 1, presses=lambda i: ["space"])
    if err: return False, err
    if len(ns["particles"]) < 30:
        return False, f"SPACE should make 30 particles, but there are {len(ns['particles'])}. Loop 30 times: particles.append(Particle(x, y))"
    if count(f[-1], "fcircle") < 30:
        return False, "Draw the particles."
    x0 = ns["particles"][0].x
    f, err = sim(r, 5)
    if ns["particles"] and ns["particles"][0].x == x0 and ns["particles"][0].vx != 0:
        return False, "Particles should move: call p.update() for each one in update()."
    f, err = sim(r, 60)
    if ns["particles"]:
        return False, "Dead particles should be removed: particles = [p for p in particles if p.life > 0]"
    return True, "💥 BOOM! That's juice. Try clicking the screen!"
`,
  hints: ["for i in range(30):\n        particles.append(Particle(x, y))", "for p in particles:\n        p.update()", "    particles = [p for p in particles if p.life > 0]"],
},
{
  id: "brain-states", world: 8, title: "Brain Scan: States", type: "predict", mode: "console",
  story: "A state that flips every 10 frames. What happens after 25?",
  learn: `<p><code>frame % 10 == 0</code> is True when frame is 10, 20, 30... <code>%</code> is the remainder.</p>`,
  task: `What does this print?`,
  starter: `frame = 0\nstate = "menu"\nfor i in range(25):\n    frame += 1\n    if frame % 10 == 0:\n        if state == "menu":\n            state = "play"\n        else:\n            state = "menu"\nprint(state, frame % 10)\n`,
  choices: ["play 5", "menu 5", "menu 0", "play 25"], answer: 1,
  explain: "The state flips at frame 10 (to play) and frame 20 (back to menu). At the end frame is 25, and 25 % 10 = 5.",
  hints: ["When is frame % 10 == 0?", "Two flips: at 10 and at 20.", "25 divided by 10 leaves a remainder of 5."],
},
{
  id: "platformer", world: 8, title: "Platformer Project", type: "code", mode: "game",
  story: "Put it all together: a 2-level platformer with coins and a door to the next level!",
  learn: `<p>The moving, jumping and wall code is done. You build the levels and the goals. <code>load_level(n)</code> reads a text map and builds everything for that level.</p>`,
  task: `1. Finish <code>load_level(n)</code>: read <code>LEVELS[n]</code>. <code>#</code> → a <code>Rect</code> in <code>walls</code>, <code>o</code> → a coin Actor (centered in its tile) in <code>coins</code>, <code>D</code> → move <code>door</code> there, <code>P</code> → move <code>hero</code> there.<br>2. Coins: touching one adds 1 to score and removes it.<br>3. Door: go to the next level (<code>level_num += 1</code> then <code>load_level(level_num)</code>). After the last level, set <code>won = True</code>.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nTILE = 32\nLEVELS = [\n    ["####################",\n     "#..................#",\n     "#..................#",\n     "#..............o..D#",\n     "#.............######",\n     "#..........o.......#",\n     "#.......#####......#",\n     "#..o...............#",\n     "#.#####............#",\n     "#.........o........#",\n     "#.......#######....#",\n     "#..................#",\n     "#P....o......o.....#",\n     "####################",\n     "####################"],\n    ["####################",\n     "#D.................#",\n     "###................#",\n     "#....o.............#",\n     "#..#####...........#",\n     "#..........o.......#",\n     "#........######....#",\n     "#..o...............#",\n     "#.....######.......#",\n     "#...............o..#",\n     "#..........#####...#",\n     "#..................#",\n     "#.....o.........o.P#",\n     "####################",\n     "####################"],\n]\nlevel_num = 0\nwalls = []\ncoins = []\ndoor = Actor("door")\nhero = Actor("hero")\nvy = 0\non_ground = False\nscore = 0\nwon = False\n\ndef load_level(n):\n    global walls, coins\n    walls = []\n    coins = []\n    # read LEVELS[n] here\n\nload_level(0)\n\ndef update():\n    global vy, on_ground, score, level_num, won\n    if won:\n        return\n    dx = 0\n    if keyboard.left:\n        dx = -4\n    if keyboard.right:\n        dx = 4\n    hero.x += dx\n    for w in walls:\n        if hero.colliderect(w):\n            hero.x -= dx\n            break\n    if keyboard.up and on_ground:\n        vy = -11\n        sounds.jump.play()\n    vy = min(vy + 0.5, 12)\n    hero.y += vy\n    on_ground = False\n    for w in walls:\n        if hero.colliderect(w):\n            if vy > 0:\n                hero.bottom = w.top\n                on_ground = True\n            else:\n                hero.top = w.bottom\n            vy = 0\n            break\n    # collect coins here\n    # door: next level, or won = True after the last one\n\ndef draw():\n    screen.fill("skyblue")\n    for w in walls:\n        screen.blit("block", w.topleft)\n    for c in coins:\n        c.draw()\n    door.draw()\n    hero.draw()\n    screen.draw.text("Score: " + str(score), (40, 40))\n    if won:\n        screen.draw.text("YOU WIN!", center=(320, 240), fontsize=80,\n                         color="gold")\n`,
  check: `
def check():
    def tiles(n, ch):
        return [(c, r) for r, line in enumerate(ns["LEVELS"][n]) for c, x in enumerate(line) if x == ch]
    v, o, e = capture(ns["load_level"], 0)
    if e: return False, e
    if len(ns["walls"]) != len(tiles(0, "#")):
        return False, f"Level 1 should have {len(tiles(0, '#'))} walls, you made {len(ns['walls'])}. Add Rect(col * TILE, row * TILE, TILE, TILE) for each #"
    if len(ns["coins"]) != len(tiles(0, "o")):
        return False, f"Level 1 should have {len(tiles(0, 'o'))} coins, you made {len(ns['coins'])}."
    pc, pr = tiles(0, "P")[0]; dc, dr = tiles(0, "D")[0]
    if ns["hero"].distance_to((pc * 32 + 16, pr * 32 + 16)) > 2:
        return False, "Put the hero at the P tile: hero.pos = (col * TILE + 16, row * TILE + 16)"
    if ns["door"].distance_to((dc * 32 + 16, dr * 32 + 16)) > 2:
        return False, "Put the door at the D tile."
    s0, n0 = ns["score"], len(ns["coins"])
    ns["hero"].pos = ns["coins"][0].pos; ns["vy"] = 0
    f, err = sim(r, 1)
    if err: return False, err
    if ns["score"] != s0 + 1 or len(ns["coins"]) != n0 - 1:
        return False, "Touching a coin should add 1 to score and remove the coin (loop over coins[:])."
    ns["level_num"] = 0
    ns["hero"].pos = ns["door"].pos; ns["vy"] = 0
    f, err = sim(r, 1)
    if err: return False, err
    if ns["level_num"] != 1 or len(ns["coins"]) != len(tiles(1, "o")):
        return False, "Touching the door should go to the next level: level_num += 1, then load_level(level_num)"
    ns["hero"].pos = ns["door"].pos; ns["vy"] = 0
    f, err = sim(r, 1)
    if not ns["won"]:
        return False, "Touching the door on the LAST level should set won = True (check: if level_num == len(LEVELS) - 1)."
    return True, "A real 2-level platformer! Design a 3rd level in LEVELS! 🏆"
`,
  hints: ['In load_level: for row, line in enumerate(LEVELS[n]): for col, ch in enumerate(line): then if ch == "#": walls.append(Rect(col * TILE, row * TILE, TILE, TILE)), and so on.', 'Coins: for c in coins[:]: if hero.colliderect(c): coins.remove(c); score += 1; sounds.coin.play()', 'Door:\n    if hero.colliderect(door):\n        if level_num < len(LEVELS) - 1:\n            level_num += 1\n            load_level(level_num)\n        else:\n            won = True\n            sounds.win.play()'],
},
{
  id: "boss8", world: 8, title: "BOSS: Your Own Game", type: "code", mode: "game", boss: true,
  story: "👾 STUDIO BOSS! No starter code. Design and build your own game from scratch, like a real game developer.",
  learn: `<p>Your game must have:</p><ul><li>✅ <code>draw()</code> and <code>update()</code></li><li>✅ controls (keyboard or on_key_down)</li><li>✅ at least one <code>class</code></li><li>✅ a list of things</li><li>✅ collisions (<code>colliderect</code>)</li><li>✅ a <code>score</code> that changes</li><li>✅ a way to win or lose, with text on screen</li></ul>
<p>Plan it first! What does the player do? What's the goal? What's the danger?</p>`,
  task: `Build your own game. Press RUN and the checker will play it for 30 seconds.`,
  starter: `# 👾 Your game. Your rules.\n# 1. What does the player control?\n# 2. How do you score?\n# 3. How do you win or lose?\n\nWIDTH = 640\nHEIGHT = 480\n\n`,
  check: `
def check():
    missing = []
    if not callable(ns.get("draw")): missing.append("def draw()")
    if not callable(ns.get("update")): missing.append("def update()")
    if not (uses("keyboard") or uses("on_key_down")): missing.append("controls (keyboard or on_key_down)")
    if not uses("class"): missing.append("a class")
    if not (uses("append") or "[" in code): missing.append("a list")
    if not uses("colliderect"): missing.append("collisions (colliderect)")
    if not uses("score"): missing.append("a score")
    if missing:
        return False, "Your game still needs: " + ", ".join(missing)
    keys_ = ["left", "right", "up", "down", "space"]
    start = ns.get("score")
    f, err = sim(r, 1800, lambda i: [keys_[(i // 20) % 5]], lambda i: ["space"] if i % 30 == 0 else [])
    if err: return False, "Your game crashed while I played it: " + err
    if not any(f): return False, "draw() doesn't draw anything."
    if ns.get("score") == start:
        f, err = sim(r, 1800, lambda i: [random.choice(keys_)], lambda i: ["space"] if random.random() < 0.05 else [])
        if err: return False, "Your game crashed while I played it: " + err
        if ns.get("score") == start:
            return False, "I played your game for a minute, but score never changed. Make score change when something happens (and use global score)."
    return True, "👾 BOSS DEFEATED! You designed and built a complete game from scratch. You're a game developer now. 🎮 Download it!"
`,
  hints: ["Start small! Get a player moving first, then add one thing at a time and RUN often.", "Reuse ideas: a class for enemies (World 7), a list of coins, colliderect for catching, a state variable for game over.", "Idea: 'Gem Rush'. class Gem falls from the top, the player catches gems (score += 1), slimes fall too (touch one = game over), state = \"over\" shows GAME OVER and the score."],
},
// ======================================================================= WORLD 9: 3D DIMENSION
{
  id: "trig", world: 9, title: "Circles with Sin & Cos", type: "code", mode: "game",
  story: "Welcome to the 3D Dimension! First, a secret weapon of game math: sine and cosine.",
  learn: `<p><code>math.cos(angle)</code> and <code>math.sin(angle)</code> turn an angle into a direction. A point on a circle:</p>
<pre>x = cx + radius * math.cos(angle)
y = cy + radius * math.sin(angle)</pre>
<p>Angles are in <b>radians</b>: a full circle is <code>2 * math.pi</code> (about 6.28).</p>`,
  warmup: { text: "Run it: the coin orbits! Change <code>150</code> to <code>50</code>, then <code>0.05</code> to <code>0.2</code>.", code: 'import math\nWIDTH = 640\nHEIGHT = 480\nangle = 0\ncoin = Actor("coin")\n\ndef update():\n    global angle\n    angle += 0.05\n\ndef draw():\n    screen.fill("black")\n    coin.x = 320 + 150 * math.cos(angle)\n    coin.y = 240 + 150 * math.sin(angle)\n    coin.draw()\n' },
  task: `Draw 12 gems evenly around a circle of radius 180, centered at (320, 240). The angle for gem number i is <code>i * 2 * math.pi / 12</code>.`,
  starter: `import math\nWIDTH = 640\nHEIGHT = 480\ngem = Actor("gem")\n\ndef draw():\n    screen.fill("black")\n    # loop 12 times: move the gem to its spot on the circle and draw it\n`,
  check: `
def check():
    f, err = sim(r, 1)
    if err: return False, err
    g = imgs(f[-1], "gem")
    if len(g) != 12:
        return False, f"Draw 12 gems (you drew {len(g)}). Loop 12 times, moving gem and calling gem.draw() each time."
    ds = [math.hypot(x - 320, y - 240) for x, y in g]
    if any(abs(d - 180) > 3 for d in ds):
        return False, "Every gem should be 180 pixels from the center: x = 320 + 180 * math.cos(angle)"
    angs = sorted(math.degrees(math.atan2(y - 240, x - 320)) % 360 for x, y in g)
    gaps = [(angs[(i + 1) % 12] - angs[i]) % 360 for i in range(12)]
    if any(abs(gp - 30) > 2 for gp in gaps):
        return False, "Space them evenly: angle = i * 2 * math.pi / 12"
    return True, "A perfect circle of gems! 💎 Sin and cos power ALL 3D graphics."
`,
  hints: ["for i in range(12):", "angle = i * 2 * math.pi / 12, then set gem.x and gem.y with cos and sin.", "    for i in range(12):\n        angle = i * 2 * math.pi / 12\n        gem.x = 320 + 180 * math.cos(angle)\n        gem.y = 240 + 180 * math.sin(angle)\n        gem.draw()"],
},
{
  id: "orbit", world: 9, title: "Solar System", type: "code", mode: "game",
  story: "A planet orbits the sun. A moon orbits the planet!",
  learn: `<p>The moon's circle is centered on the <b>planet</b>, not the sun. Work out the planet's x and y first, then use them for the moon.</p>`,
  task: `Draw a <code>"dodgerblue"</code> planet (radius 15) orbiting 150 away from the sun at <code>planet_angle</code>, and a <code>"lightgray"</code> moon (radius 6) orbiting 40 away from the planet at <code>moon_angle</code>.`,
  starter: `import math\nWIDTH = 640\nHEIGHT = 480\nplanet_angle = 0\nmoon_angle = 0\n\ndef update():\n    global planet_angle, moon_angle\n    planet_angle += 0.02\n    moon_angle += 0.1\n\ndef draw():\n    screen.fill("black")\n    screen.draw.filled_circle((320, 240), 40, "gold")\n    # planet: 150 away from the sun\n    # moon: 40 away from the planet\n`,
  check: `
def check():
    f, err = sim(r, 60)
    if err: return False, err
    pts = []
    for c in (f[0], f[30], f[59]):
        pl = [x for x in c if x[0] == "fcircle" and x[4] == "rgb(30,144,255)"]
        mo = [x for x in c if x[0] == "fcircle" and x[4] == "rgb(211,211,211)"]
        if not pl: return False, 'Draw the planet: screen.draw.filled_circle((px, py), 15, "dodgerblue")'
        if not mo: return False, 'Draw the moon in "lightgray".'
        px, py, mx, my = pl[0][1], pl[0][2], mo[0][1], mo[0][2]
        if abs(math.hypot(px - 320, py - 240) - 150) > 2: return False, "The planet should be 150 from the sun: px = 320 + 150 * math.cos(planet_angle)"
        if abs(math.hypot(mx - px, my - py) - 40) > 2: return False, "The moon should be 40 from the PLANET: mx = px + 40 * math.cos(moon_angle)"
        pts.append((px, py))
    if math.hypot(pts[0][0] - pts[2][0], pts[0][1] - pts[2][1]) < 5:
        return False, "The planet should move around the sun."
    return True, "A working solar system! 🪐 Circles inside circles."
`,
  hints: ["px = 320 + 150 * math.cos(planet_angle) and py = 240 + 150 * math.sin(planet_angle)", "mx = px + 40 * math.cos(moon_angle) (same idea for my)", '    px = 320 + 150 * math.cos(planet_angle)\n    py = 240 + 150 * math.sin(planet_angle)\n    screen.draw.filled_circle((px, py), 15, "dodgerblue")\n    mx = px + 40 * math.cos(moon_angle)\n    my = py + 40 * math.sin(moon_angle)\n    screen.draw.filled_circle((mx, my), 6, "lightgray")'],
},
{
  id: "project", world: 9, title: "Into 3D: Perspective", type: "code", mode: "game",
  story: "How do you draw 3D on a flat screen? Far things look smaller, and closer to the middle!",
  learn: `<p>A 3D point has x, y and <b>z</b> (how far away). To put it on screen, divide by z:</p>
<pre>sx = 320 + x * FOV / z
sy = 240 + y * FOV / z</pre>
<p>Double the distance and it's half as far from the middle. That's perspective!</p>`,
  task: `Write <code>project(x, y, z)</code> that <b>returns</b> the screen position <code>(sx, sy)</code>. Then watch the starfield fly at you!`,
  starter: `import random\nWIDTH = 640\nHEIGHT = 480\nFOV = 300\n\ndef project(x, y, z):\n    pass   # return the screen position (sx, sy)\n\nstars = []\nfor i in range(150):\n    stars.append([random.uniform(-400, 400), random.uniform(-300, 300),\n                  random.uniform(1, 600)])\n\ndef update():\n    for s in stars:\n        s[2] -= 4\n        if s[2] < 1:\n            s[2] = 600\n\ndef draw():\n    screen.fill("black")\n    for s in stars:\n        sx, sy = project(s[0], s[1], s[2])\n        size = min(6, max(1, 600 / s[2]))\n        screen.draw.filled_circle((sx, sy), size, "white")\n`,
  check: `
def check():
    fn = ns.get("project")
    tests = [((0, 0, 100), (320, 240)), ((100, 50, 300), (420, 290)), ((-60, 0, 150), (200, 240)), ((200, -100, 600), (420, 190))]
    for args, want in tests:
        v, o, e = capture(fn, *args)
        if e: return False, e
        if v is None: return False, "project() needs to return (sx, sy)."
        try:
            sx, sy = v
        except Exception:
            return False, "Return two numbers: return sx, sy"
        if abs(sx - want[0]) > 0.5 or abs(sy - want[1]) > 0.5:
            return False, f"project{args} should give {want}, but gave ({sx:.0f}, {sy:.0f}). sx = 320 + x * FOV / z"
    f, err = sim(r, 2)
    if err: return False, err
    return True, "Warp speed! ✨ You just did real 3D math."
`,
  hints: ["sx = 320 + x * FOV / z", "sy = 240 + y * FOV / z, then return sx, sy", "    sx = 320 + x * FOV / z\n    sy = 240 + y * FOV / z\n    return sx, sy"],
},
{
  id: "cube", world: 9, title: "Wireframe Cube", type: "code", mode: "game",
  story: "Your first 3D object: a cube made of lines!",
  learn: `<p>A cube has 8 corners (<code>POINTS</code>) and 12 edges. Each edge is a pair of corner numbers, like <code>(0, 1)</code>. Project every corner, then draw a line for every edge.</p>`,
  task: `In draw(): make a list <code>screen_points</code> of all 8 projected corners. Then for each <code>(a, b)</code> in <code>EDGES</code>, draw a <code>"limegreen"</code> line from point a to point b.`,
  starter: `WIDTH = 640\nHEIGHT = 480\nFOV = 300\nDIST = 400\n\nPOINTS = [(-100, -100, -100), (100, -100, -100),\n          (100, 100, -100), (-100, 100, -100),\n          (-100, -100, 100), (100, -100, 100),\n          (100, 100, 100), (-100, 100, 100)]\nEDGES = [(0, 1), (1, 2), (2, 3), (3, 0),   # front square\n         (4, 5), (5, 6), (6, 7), (7, 4),   # back square\n         (0, 4), (1, 5), (2, 6), (3, 7)]   # lines joining them\n\ndef project(x, y, z):\n    z = z + DIST\n    return 320 + x * FOV / z, 240 + y * FOV / z\n\ndef draw():\n    screen.fill("black")\n    screen_points = []\n    # project each point, then draw each edge\n`,
  check: `
def check():
    f, err = sim(r, 1)
    if err: return False, err
    ls = [c for c in f[-1] if c[0] == "line"]
    if len(ls) != 12:
        return False, f"Draw 12 lines, one per edge (you drew {len(ls)})."
    def pr(p):
        z = p[2] + 400
        return (320 + p[0] * 300 / z, 240 + p[1] * 300 / z)
    want = sorted(tuple(sorted([tuple(round(v) for v in pr(ns["POINTS"][a])), tuple(round(v) for v in pr(ns["POINTS"][b]))])) for a, b in ns["EDGES"])
    got = sorted(tuple(sorted([(round(c[1]), round(c[2])), (round(c[3]), round(c[4]))])) for c in ls)
    if got != want:
        return False, "The lines don't match the edges. Use screen_points[a] and screen_points[b] for each (a, b) in EDGES."
    return True, "A 3D cube! 🧊 It looks 3D because the back is smaller than the front."
`,
  hints: ["for p in POINTS:\n        screen_points.append(project(p[0], p[1], p[2]))", 'for a, b in EDGES:\n        screen.draw.line(screen_points[a], screen_points[b], "limegreen")', '    for p in POINTS:\n        screen_points.append(project(p[0], p[1], p[2]))\n    for a, b in EDGES:\n        screen.draw.line(screen_points[a], screen_points[b], "limegreen")'],
},
{
  id: "rotate", world: 9, title: "Spin It!", type: "code", mode: "game",
  story: "Make the cube spin!",
  learn: `<p>To turn a point around the up-down axis (y) by an angle:</p>
<pre>new_x = x * math.cos(a) - z * math.sin(a)
new_z = x * math.sin(a) + z * math.cos(a)</pre>
<p>y doesn't change. Turn every corner, then project it.</p>`,
  task: `Write <code>rotate_y(x, y, z, a)</code> that returns the turned point <code>(new_x, y, new_z)</code>. The cube already uses it and <code>angle</code> grows every frame.`,
  starter: `import math\nWIDTH = 640\nHEIGHT = 480\nFOV = 300\nDIST = 400\nangle = 0\n\nPOINTS = [(-100, -100, -100), (100, -100, -100),\n          (100, 100, -100), (-100, 100, -100),\n          (-100, -100, 100), (100, -100, 100),\n          (100, 100, 100), (-100, 100, 100)]\nEDGES = [(0, 1), (1, 2), (2, 3), (3, 0),   # front square\n         (4, 5), (5, 6), (6, 7), (7, 4),   # back square\n         (0, 4), (1, 5), (2, 6), (3, 7)]   # lines joining them\n\ndef rotate_y(x, y, z, a):\n    return x, y, z   # turn the point here!\n\ndef project(x, y, z):\n    z = z + DIST\n    return 320 + x * FOV / z, 240 + y * FOV / z\n\ndef update():\n    global angle\n    angle += 0.02\n\ndef draw():\n    screen.fill("black")\n    pts = []\n    for p in POINTS:\n        x, y, z = rotate_y(p[0], p[1], p[2], angle)\n        pts.append(project(x, y, z))\n    for a, b in EDGES:\n        screen.draw.line(pts[a], pts[b], "limegreen")\n`,
  check: `
def check():
    fn = ns.get("rotate_y")
    tests = [((100, 5, 0, math.pi / 2), (0, 5, 100)), ((0, 0, 100, math.pi / 2), (-100, 0, 0)), ((50, -7, 20, 0), (50, -7, 20)), ((100, 0, 0, math.pi), (-100, 0, 0))]
    for args, want in tests:
        v, o, e = capture(fn, *args)
        if e: return False, e
        try:
            x, y, z = v
        except Exception:
            return False, "rotate_y should return three numbers: return new_x, y, new_z"
        if abs(x - want[0]) > 0.01 or abs(y - want[1]) > 0.01 or abs(z - want[2]) > 0.01:
            return False, f"rotate_y{tuple(round(a, 2) for a in args)} should be about {want}, but gave ({x:.1f}, {y:.1f}, {z:.1f})."
    f, err = sim(r, 30)
    if err: return False, err
    return True, "It spins! 🌀 You built a 3D engine from scratch."
`,
  hints: ["new_x = x * math.cos(a) - z * math.sin(a)", "new_z = x * math.sin(a) + z * math.cos(a), then return new_x, y, new_z", "    new_x = x * math.cos(a) - z * math.sin(a)\n    new_z = x * math.sin(a) + z * math.cos(a)\n    return new_x, y, new_z"],
},
{
  id: "brain-3d", world: 9, title: "Brain Scan: Perspective", type: "predict", mode: "console",
  story: "Two things, same x, different distance. Where does each show up?",
  learn: `<p>Bigger z = farther away = closer to the middle (320).</p>`,
  task: `What does this print?`,
  starter: `FOV = 300\n\ndef project(x, z):\n    return 320 + x * FOV / z\n\nprint(project(100, 300), project(100, 600))\n`,
  choices: ["420.0 370.0", "420.0 470.0", "370.0 420.0", "420.0 420.0"], answer: 0,
  explain: "100 × 300 / 300 = 100, so 420. 100 × 300 / 600 = 50, so 370. Twice as far = half as far from the middle.",
  hints: ["Work out 100 * 300 / 300 first.", "Then 100 * 300 / 600.", "Add each to 320."],
},
{
  id: "ray-cast", world: 9, title: "Raycasting 1: Rays", type: "code", mode: "game",
  story: "In 1992, Wolfenstein 3D used a trick called raycasting to fake 3D. You're going to build it!",
  learn: `<p>The world is a 2D map. To see how far a wall is in some direction, walk a tiny step at a time until you're inside a wall:</p>
<pre>x = x + math.cos(angle) * 0.02
y = y + math.sin(angle) * 0.02</pre>
<p><code>MAP[int(y)][int(x)]</code> tells you which tile you're on.</p>`,
  task: `Write <code>cast(angle)</code>: start at <code>(px, py)</code>, step 0.02 at a time in that direction until you reach a <code>"#"</code>, and return how far you went.`,
  starter: `import math\nWIDTH = 640\nHEIGHT = 480\nMAP = [\n    "##########",\n    "#........#",\n    "#..##....#",\n    "#........#",\n    "#....#...#",\n    "#....#...#",\n    "#........#",\n    "#.##.....#",\n    "#........#",\n    "##########",\n]\npx, py = 1.5, 1.5\nangle = 0.6\n\ndef cast(angle):\n    x, y = px, py\n    dist = 0\n    # step until you hit a wall, then return dist\n    return dist\n\ndef update():\n    global angle\n    angle += 0.01\n\ndef draw():\n    screen.fill("black")\n    for r, line in enumerate(MAP):\n        for c, ch in enumerate(line):\n            if ch == "#":\n                box = Rect(120 + c * 40, 40 + r * 40, 39, 39)\n                screen.draw.filled_rect(box, "steelblue")\n    for i in range(40):\n        a = angle - 0.5 + i / 40\n        d = cast(a)\n        end = (120 + (px + math.cos(a) * d) * 40,\n               40 + (py + math.sin(a) * d) * 40)\n        screen.draw.line((120 + px * 40, 40 + py * 40), end, "gold")\n    screen.draw.filled_circle((120 + px * 40, 40 + py * 40), 6, "red")\n`,
  check: `
def check():
    def truth(a, x0, y0):
        x, y, d = x0, y0, 0
        while ns["MAP"][int(y)][int(x)] != "#":
            x += math.cos(a) * 0.005; y += math.sin(a) * 0.005; d += 0.005
        return d
    for (x0, y0, a) in ((1.5, 1.5, 0), (1.5, 1.5, math.pi / 2), (1.5, 1.5, 0.6), (6.5, 6.5, 3.5), (8.5, 8.5, 4.0)):
        ns["px"], ns["py"] = x0, y0
        v, o, e = capture(ns["cast"], a)
        if e: return False, e
        if not isinstance(v, (int, float)):
            return False, "cast() should return the distance (a number)."
        t = truth(a, x0, y0)
        if abs(v - t) > 0.1:
            return False, f"From ({x0}, {y0}) at angle {a:.2f}, the wall is about {t:.2f} away, but cast returned {v:.2f}. Use a while loop that stops at '#'."
    ns["px"], ns["py"] = 1.5, 1.5
    f, err = sim(r, 2)
    if err: return False, err
    return True, "Rays! 🔦 Each gold line is a ray finding a wall. Next: turn them into 3D."
`,
  hints: ['while MAP[int(y)][int(x)] != "#":', "Inside: x += math.cos(angle) * 0.02, y += math.sin(angle) * 0.02, dist += 0.02", '    while MAP[int(y)][int(x)] != "#":\n        x += math.cos(angle) * 0.02\n        y += math.sin(angle) * 0.02\n        dist += 0.02'],
},
{
  id: "ray-walls", world: 9, title: "Raycasting 2: 3D Walls", type: "code", mode: "game",
  story: "Now the magic: turn rays into 3D walls!",
  learn: `<p>For every column of the screen, cast a ray. Close walls are tall, far walls are short: <code>height = 300 / distance</code>.</p>
<p>Multiply the distance by <code>math.cos(ray - angle)</code> to stop the "fish-eye" bend. Make far walls darker for a 3D look.</p>`,
  task: `In draw(), for every <code>col</code> from 0 to WIDTH in steps of 4:<br>1. <code>ray = angle - FOV / 2 + FOV * col / WIDTH</code><br>2. <code>d = cast(ray) * math.cos(ray - angle)</code><br>3. <code>h = min(HEIGHT, 300 / d)</code><br>4. Draw a 4-wide wall slice, centered up and down: <code>Rect(col, 240 - h / 2, 4, h)</code>, darker when far.`,
  starter: `import math\nWIDTH = 640\nHEIGHT = 480\nFOV = 1.0\nMAP = [\n    "##########",\n    "#........#",\n    "#..##....#",\n    "#........#",\n    "#....#...#",\n    "#....#...#",\n    "#........#",\n    "#.##.....#",\n    "#........#",\n    "##########",\n]\npx, py = 1.5, 1.5\nangle = 0.6\n\ndef cast(angle):\n    x, y = px, py\n    dist = 0\n    while MAP[int(y)][int(x)] != "#":\n        x += math.cos(angle) * 0.02\n        y += math.sin(angle) * 0.02\n        dist += 0.02\n    return max(dist, 0.01)\n\ndef update():\n    global angle\n    angle += 0.005\n\ndef draw():\n    screen.fill("black")\n    screen.draw.filled_rect(Rect(0, 0, WIDTH, HEIGHT // 2),\n                            "midnightblue")\n    screen.draw.filled_rect(Rect(0, HEIGHT // 2, WIDTH, HEIGHT // 2),\n                            "darkslategray")\n    # cast a ray for every column and draw a wall slice\n`,
  check: `
def check():
    f, err = sim(r, 1)
    if err: return False, err
    slices = [c for c in f[-1] if c[0] == "frect" and c[3] == 4]
    if len(slices) < 150:
        return False, f"Draw a 4-pixel-wide slice for every column ({len(slices)} so far). for col in range(0, WIDTH, 4):"
    def mid_h():
        f, err = sim(r, 1)
        s = [c for c in f[-1] if c[0] == "frect" and c[3] == 4 and 300 <= c[1] <= 340]
        return s[0][4] if s else 0
    ns["px"], ns["py"], ns["angle"] = 1.5, 1.5, math.pi
    near = mid_h()
    ns["px"], ns["py"], ns["angle"] = 1.5, 8.5, 0.0
    far = mid_h()
    if near < 300:
        return False, "Facing a wall up close, the middle slice should be very tall. h = min(HEIGHT, 300 / d)"
    if far > 100:
        return False, "Looking down a long hall, the middle slice should be short."
    return True, "IT'S 3D!!! 🤯 That's exactly how Wolfenstein 3D worked."
`,
  hints: ["for col in range(0, WIDTH, 4):", "Shade: s = max(40, int(255 - d * 30)), color (s, s // 2, s // 3)", "    for col in range(0, WIDTH, 4):\n        ray = angle - FOV / 2 + FOV * col / WIDTH\n        d = cast(ray) * math.cos(ray - angle)\n        h = min(HEIGHT, 300 / d)\n        s = max(40, int(255 - d * 30))\n        screen.draw.filled_rect(Rect(col, 240 - h / 2, 4, h),\n                                (s, s // 2, s // 3))"],
},
{
  id: "ray-move", world: 9, title: "Raycasting 3: Walk Around", type: "code", mode: "game",
  story: "You're inside the maze. Now walk around in it!",
  learn: `<p>Left/right arrows turn (change <code>angle</code>). Up moves forward in the direction you face. Only move if the new spot isn't a wall.</p>`,
  task: `In update: left/right turn by 0.05. Up moves forward 0.05: work out <code>nx = px + math.cos(angle) * 0.05</code> and <code>ny</code> the same way, and only move there if <code>MAP[int(ny)][int(nx)] != "#"</code>. (Bonus: down walks backward.)`,
  starter: `import math\nWIDTH = 640\nHEIGHT = 480\nFOV = 1.0\nMAP = [\n    "##########",\n    "#........#",\n    "#..##....#",\n    "#........#",\n    "#....#...#",\n    "#....#...#",\n    "#........#",\n    "#.##.....#",\n    "#........#",\n    "##########",\n]\npx, py = 1.5, 1.5\nangle = 0.6\n\ndef cast(angle):\n    x, y = px, py\n    dist = 0\n    while MAP[int(y)][int(x)] != "#":\n        x += math.cos(angle) * 0.02\n        y += math.sin(angle) * 0.02\n        dist += 0.02\n    return max(dist, 0.01)\n\ndef update():\n    global px, py, angle\n    # turn and walk here\n\ndef draw():\n    screen.fill("black")\n    screen.draw.filled_rect(Rect(0, 0, WIDTH, HEIGHT // 2),\n                            "midnightblue")\n    screen.draw.filled_rect(Rect(0, HEIGHT // 2, WIDTH, HEIGHT // 2),\n                            "darkslategray")\n    for col in range(0, WIDTH, 4):\n        ray = angle - FOV / 2 + FOV * col / WIDTH\n        d = cast(ray) * math.cos(ray - angle)\n        h = min(HEIGHT, 300 / d)\n        s = max(40, int(255 - d * 30))\n        screen.draw.filled_rect(Rect(col, 240 - h / 2, 4, h),\n                                (s, s // 2, s // 3))\n`,
  check: `
def check():
    ns["px"], ns["py"], ns["angle"] = 1.5, 1.5, 0.0
    f, err = sim(r, 10, lambda i: ["left"])
    if err: return False, err
    if abs(ns["angle"] + 0.5) > 0.01:
        return False, "Holding left 10 frames should turn angle by -0.5 (0.05 each frame)."
    f, err = sim(r, 10, lambda i: ["right"])
    if abs(ns["angle"]) > 0.01:
        return False, "Right should turn the other way."
    f, err = sim(r, 20, lambda i: ["up"])
    if abs(ns["px"] - 2.5) > 0.05:
        return False, "Holding up 20 frames facing right should move forward 1 tile (0.05 per frame)."
    f, err = sim(r, 300, lambda i: ["up"])
    if ns["MAP"][int(ns["py"])][int(ns["px"])] == "#":
        return False, "You walked into a wall! Only move if MAP[int(ny)][int(nx)] != '#'."
    if ns["px"] < 8:
        return False, "Keep walking forward until you reach the wall."
    return True, "You're walking around inside your own 3D world! 🕶️"
`,
  hints: ["if keyboard.left: angle -= 0.05 (and += for right)", "if keyboard.up: nx = px + math.cos(angle) * 0.05, ny = py + math.sin(angle) * 0.05", '    if keyboard.left:\n        angle -= 0.05\n    if keyboard.right:\n        angle += 0.05\n    if keyboard.up:\n        nx = px + math.cos(angle) * 0.05\n        ny = py + math.sin(angle) * 0.05\n        if MAP[int(ny)][int(nx)] != "#":\n            px, py = nx, ny'],
},
{
  id: "final-boss", world: 9, title: "👑 FINAL BOSS: 3D Maze Escape", type: "code", mode: "game", boss: true,
  story: "The final challenge. Build a complete first-person 3D maze game, from scratch. Design your own maze with an exit. Make it look awesome. Escape!",
  learn: `<p>Your game must have:</p><ul><li>✅ <code>MAP</code>: your own maze, with an exit tile <code>"E"</code> (it blocks rays like a wall, but walking into it wins!)</li><li>✅ <code>px</code>, <code>py</code>, <code>angle</code> and a raycaster that draws the walls, with the exit in its own color</li><li>✅ turning and walking with the arrow keys, blocked by walls</li><li>✅ <code>won = True</code> when you walk into the E, with <code>sounds.win</code> and a YOU ESCAPED message</li></ul>
<p>Extras for pros: a timer, a mini-map, coins to collect, a different color for each wall type.</p>`,
  task: `Build your 3D maze game! The checker will walk up to your exit to make sure you can escape.`,
  starter: `# 👑 FINAL BOSS: 3D Maze Escape\nimport math\nWIDTH = 640\nHEIGHT = 480\n\n`,
  check: `
def check():
    M = ns.get("MAP")
    if not isinstance(M, list) or not all(isinstance(l, str) for l in M):
        return False, "Make MAP, a list of strings."
    ex = [(c, r) for r, l in enumerate(M) for c, ch in enumerate(l) if ch == "E"]
    if not ex:
        return False, "Your MAP needs an exit tile: E"
    for name in ("px", "py", "angle", "won"):
        if name not in ns:
            return False, f"You need a variable called {name}."
    if not callable(ns.get("draw")) or not callable(ns.get("update")):
        return False, "You need def draw() and def update()."
    f, err = sim(r, 1)
    if err: return False, "Your game crashed: " + err
    if sum(1 for c in f[-1] if c[0] == "frect") < 60:
        return False, "Draw the 3D walls with one slice per column (like Raycasting 2)."
    ec, er = ex[0]
    spot = None
    for dc, dr in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        c, r_ = ec + dc, er + dr
        if 0 <= r_ < len(M) and 0 <= c < len(M[r_]) and M[r_][c] not in "#E":
            spot = (c, r_); break
    if not spot:
        return False, "The exit E needs an open tile next to it so the player can reach it."
    ns["px"], ns["py"] = spot[0] + 0.5, spot[1] + 0.5
    ns["angle"] = math.atan2(er - spot[1], ec - spot[0])
    ns["won"] = False
    f, err = sim(r, 60, lambda i: ["up"])
    if err: return False, "Your game crashed: " + err
    if not ns["won"]:
        return False, "I stood next to the exit and walked into it, but won didn't become True. When the tile in front is E, set won = True."
    if not any(("escape" in t or "win" in t) for t in texts(f[-1])):
        return False, "Show a YOU ESCAPED! message when won is True."
    return True, "👑 YOU BEAT CODE QUEST! You built a 3D game engine from scratch in real Python. Not many grown-ups can do that. You're a real game developer. Download it and show everyone! 🎉"
`,
  hints: ["Start from Raycasting 3. Change MAP to your own maze and add an E on an outside wall.", 'Make cast stop at "#" OR "E", and return the tile it hit too: return dist, tile. Color E slices gold.', 'When walking: tile = MAP[int(ny)][int(nx)]. If tile == "E": won = True and sounds.win.play(). elif tile != "#": px, py = nx, ny'],
},
);
