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
    parent: "Putting it all together to build real games: drawing on the screen, moving with arrow keys, jumping, collisions, scoring and game over. The final boss is building a whole game from scratch.",
    skill: "Building games" },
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
  task: `Add 10 to <code>coins</code> three times (one line per chest). Then print <code>coins</code>.`,
  starter: `coins = 0\n`,
  check: `
def check():
    if ns.get("coins") != 30:
        return False, f"coins should end at 30, but it's {ns.get('coins')}."
    if "30" in code or code.count("+") < 3:
        return False, "Use coins = coins + 10 three times, instead of typing 30."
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
  task: `Make <code>score</code> using the <code>coins</code> and <code>bonus</code> variables (don't type the answer!). Then print it.`,
  starter: `coins = 7\nbonus = 25\nscore = \nprint(score)\n`,
  check: `
def check():
    if ns.get("score") != 95:
        return False, "score should come out to 95. Coins are worth 10 each, then add the bonus."
    if not uses("coins", "bonus") or "95" in code:
        return False, "Right answer! But use the variables coins and bonus instead of typing 95."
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
<p>Compare with <code>&lt;</code> less than, <code>&gt;</code> greater than, <code>==</code> equal.</p>`,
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
  learn: `<p>Same pattern as before: <code>if</code>, the check, a colon, then an indented line.</p>`,
  task: `If <code>speed</code> is more than 100, print <code>Too fast!</code>`,
  starter: `# speed is set by the game\n`,
  inject: { speed: 120 },
  check: `
def check():
    for s, should in ((150, True), (101, True), (100, False), (40, False)):
        t = rerun(inject={"speed": s})
        if t.error:
            return False, t.error
        said = any("too fast" in l.lower() for l in t.lines)
        if said != should:
            return False, f"When speed is {s}, it {'should' if should else 'should NOT'} print Too fast!"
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
            return False, f"When health is {h}, it should print just: {msg}"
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
            return False, f"Score {s} should print just {want.title()}. Yours: {', '.join(t.lines) or 'nothing'}"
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
        return False, f"jumps should end at 7, but it's {ns.get('jumps')}. Each time around: fuel goes down 15, jumps goes up 1."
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
        return False, f"weeks should end at 8 (savings 56). Yours: weeks={ns.get('weeks')}, savings={ns.get('savings')}"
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
            return False, f"take_hit({hp}, {d}) should return {want}, but gave {v}."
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
            return False, f"With bags {b}, total should be {sum(b)} but it was {t.ns.get('total')}. Each time, ADD to the total: total = total + b"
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
            return False, f"With scores {sc}, best should be {max(sc)} but it was {t.ns.get('best')}."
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
            return False, f"With cart {c}, total should be {want} but it was {t.ns.get('total')}."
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
// ======================================================================= WORLD 6: GAME BUILDER GALAXY
{
  id: "pixels", world: 6, title: "Pixels, Not Squares", type: "code", mode: "game",
  story: "Welcome to Game Builder Galaxy! The grid is gone. Now you place things on a 320 × 240 pixel screen, just like MakeCode Arcade.",
  learn: `<p><b>x</b> goes left → right (0 to 320). <b>y</b> goes top → bottom (0 to 240). <code>(0, 0)</code> is the top-left corner.</p>
<p>The code inside <code>def update():</code> draws the screen.</p>`,
  bridge: { blocks: [{ c: "move", t: "set mySprite position to x 80 y 60" }], py: "draw_hero(80, 60)" },
  warmup: { text: "Press RUN. Then change the hero's numbers to <code>draw_hero(250, 30)</code>. Which way did it move?", code: 'def update():\n    clear("navy")\n    draw_hero(80, 60)\n' },
  task: `Draw a coin in all 4 corners of the screen. A coin is 12 pixels wide, so the right side is x = 308 and the bottom is y = 228.`,
  starter: `def update():\n    clear("navy")\n    draw_coin(0, 0)\n`,
  check: `
def check():
    if not callable(ns.get("update")):
        return False, "Keep def update():"
    frames, err = sim(r, 2)
    if err:
        return False, err
    coins = [(c[1], c[2]) for c in frames[-1] if c[0] == "coin"]
    corners = {"top-left": (0, 0), "top-right": (308, 0), "bottom-left": (0, 228), "bottom-right": (308, 228)}
    missing = [n for n, (cx, cy) in corners.items() if not any(abs(x - cx) <= 12 and abs(y - cy) <= 12 for x, y in coins)]
    if missing:
        return False, "Still need a coin in the " + ", ".join(missing) + " corner."
    return True, "All 4 corners! You know your x and y now. 🎯"
`,
  hints: ["Top-right: big x, small y.", "Bottom-left: small x, big y.", "    draw_coin(308, 0)\n    draw_coin(0, 228)\n    draw_coin(308, 228)"],
},
{
  id: "paint-screen", world: 6, title: "Paint the Screen", type: "code", mode: "game",
  story: "Build your first game scene: sky, ground, sun and a title.",
  learn: `<pre>clear("sky")                          # fill
draw_rect(0, 200, 320, 40, "green")   # x, y, width, height
draw_circle(260, 50, 25, "yellow")    # x, y, radius
draw_text("Hi!", 10, 10, "white")     # text, x, y</pre>`,
  task: `In update(): clear the screen, draw ground with draw_rect, a sun or moon with draw_circle, and your game's title with draw_text.`,
  starter: `def update():\n    clear("navy")\n    \n`,
  check: `
def check():
    frames, err = sim(r, 3)
    if err:
        return False, err
    kinds = set(c[0] for c in frames[-1])
    need = {"clear": "clear()", "rect": "draw_rect()", "circle": "draw_circle()", "text": "draw_text()"}
    missing = [v for k, v in need.items() if k not in kinds]
    if missing:
        return False, "Still need: " + ", ".join(missing)
    return True, "Your first game scene! 🎨"
`,
  hints: ["Each draw is its own indented line inside update().", 'draw_rect(0, 200, 320, 40, "green")', 'def update():\n    clear("navy")\n    draw_rect(0, 200, 320, 40, "green")\n    draw_circle(260, 50, 20, "white")\n    draw_text("My Game", 10, 10)'],
},
{
  id: "game-loop", world: 6, title: "The Game Loop", type: "code", mode: "game",
  story: "Games run in a loop: update() runs 30 times every second, forever. Let's count it!",
  learn: `<p>A variable made <b>outside</b> update() needs <code>global</code> inside it so update() can change it.</p>
<p>To show a number in text, use <code>str()</code>: <code>"Time: " + str(frames)</code></p>`,
  bridge: { blocks: [{ c: "event", t: "on game update", kids: [{ c: "var", t: "change frames by 1" }] }], py: "def update():\n    global frames\n    frames = frames + 1" },
  warmup: { text: "Run it and watch the number fly! Then change <code>+ 1</code> to <code>+ 10</code>.", code: 'frames = 0\n\ndef update():\n    global frames\n    frames = frames + 1\n    clear("navy")\n    draw_text(str(frames), 140, 110, "white", 24)\n' },
  task: `Add 1 to <code>frames</code> every update, and draw the text <code>Time: </code> plus the number.`,
  starter: `frames = 0\n\ndef update():\n    global frames\n    clear("navy")\n`,
  check: `
def check():
    frames_, err = sim(r, 10)
    if err:
        return False, err
    if ns.get("frames") != 10:
        return False, f"After 10 updates, frames should be 10, but it's {ns.get('frames')}. Add frames = frames + 1"
    texts = [c[1] for c in frames_[-1] if c[0] == "text"]
    if not any("time" in t.lower() and "10" in t for t in texts):
        return False, 'Draw the time: draw_text("Time: " + str(frames), 10, 10)'
    return True, "Tick, tick, tick! That's the heartbeat of every game. ⏱️"
`,
  hints: ["frames = frames + 1 inside update()", 'draw_text("Time: " + str(frames), 10, 10)', 'def update():\n    global frames\n    frames = frames + 1\n    clear("navy")\n    draw_text("Time: " + str(frames), 10, 10)'],
},
{
  id: "alive", world: 6, title: "It's Alive!", type: "code", mode: "game",
  story: "Make Pixel walk across the screen on their own, and wrap around at the edge.",
  learn: `<p>To move something, change its position a little every frame.</p>`,
  bridge: { blocks: [{ c: "event", t: "on game update", kids: [{ c: "var", t: "change x by 2" }] }], py: "def update():\n    global x\n    x = x + 2" },
  task: `Pixel already walks right. When <code>x</code> goes past 320, send it back to 0.`,
  starter: `x = 0\n\ndef update():\n    global x\n    x = x + 2\n    clear("sky")\n    draw_hero(x, 180)\n`,
  check: `
def check():
    frames, err = sim(r, 200)
    if err:
        return False, err
    xs = [c[1] for f in frames for c in f if c[0] == "hero"]
    if len(xs) < 150:
        return False, "Draw the hero every frame with draw_hero()."
    if max(xs) > 340:
        return False, "Pixel walked off the screen and never came back! Add: if x > 320: x = 0"
    if min(xs[100:]) > 50:
        return False, "Pixel should wrap back to the left side."
    return True, "Pixel walks forever! Moving = changing a variable every frame."
`,
  hints: ["Add an if inside update(), after x changes.", "if x > 320:", "    if x > 320:\n        x = 0"],
},
{
  id: "controls", world: 6, title: "Controls", type: "code", mode: "game",
  story: "Now the player is in charge. Move Pixel with the arrow keys!",
  learn: `<p><code>key_down("left")</code> is True while the left arrow is held. Also "right", "up", "down", "space".</p>
<p>Click the game screen first, then use the arrows.</p>`,
  bridge: { blocks: [{ c: "event", t: "on game update", kids: [{ c: "logic", t: "if is left button pressed then", kids: [{ c: "var", t: "change x by -4" }] }] }], py: 'def update():\n    global x\n    if key_down("left"):\n        x = x - 4' },
  task: `Move Pixel left and right with the arrows (speed 4). Keep Pixel on screen: x stays between 0 and 304.`,
  starter: `x = 150\n\ndef update():\n    global x\n    \n    clear("sky")\n    draw_rect(0, 196, 320, 44, "green")\n    draw_hero(x, 180)\n`,
  check: `
def check():
    def hx(cmds):
        h = [c for c in cmds if c[0] == "hero"]
        return h[-1][1] if h else None
    f, err = sim(r, 10, lambda i: ["right"])
    if err: return False, err
    if hx(f[0]) is None: return False, "Keep draw_hero(x, 180) in update()."
    if not hx(f[-1]) > hx(f[0]): return False, "Holding right should move Pixel right."
    f2, err = sim(r, 10, lambda i: ["left"])
    if err: return False, err
    if not hx(f2[-1]) < hx(f2[0]): return False, "Holding left should move Pixel left."
    f3, err = sim(r, 200, lambda i: ["left"])
    if err: return False, err
    if hx(f3[-1]) < 0: return False, "Pixel went off the left edge! Add: if x < 0: x = 0"
    f4, err = sim(r, 300, lambda i: ["right"])
    if err: return False, err
    if hx(f4[-1]) > 304: return False, "Pixel went off the right edge! Add: if x > 304: x = 304"
    if not any(abs(hx(f[i+1]) - hx(f[i])) == 4 for i in range(5)):
        return False, "Use a speed of 4."
    return True, "You built game controls! 🕹️ Click the screen and try the arrows."
`,
  hints: ['if key_down("right"): x = x + 4 (same idea for left).', "After moving: if x < 0: x = 0 and if x > 304: x = 304", '    if key_down("right"):\n        x = x + 4\n    if key_down("left"):\n        x = x - 4\n    if x < 0:\n        x = 0\n    if x > 304:\n        x = 304'],
},
{
  id: "jump", world: 6, title: "Jump!", type: "code", mode: "game",
  story: "Platformers need jumping! Gravity is already built. You add the jump.",
  learn: `<p><code>vy</code> is Pixel's up/down speed. Gravity adds 1 every frame (pulls down). A <b>negative</b> vy moves up.</p>
<p>Only jump when Pixel is standing on the ground (<code>y == 180</code>), or Pixel could fly!</p>`,
  task: `When the up arrow is pressed <b>and</b> Pixel is on the ground, set <code>vy = -10</code>.`,
  starter: `y = 180\nvy = 0\n\ndef update():\n    global y, vy\n    # jump goes here!\n\n    vy = vy + 1      # gravity\n    y = y + vy\n    if y > 180:      # landed\n        y = 180\n        vy = 0\n    clear("sky")\n    draw_rect(0, 196, 320, 44, "green")\n    draw_hero(150, y)\n`,
  check: `
def check():
    def hy(cmds):
        h = [c for c in cmds if c[0] == "hero"]
        return h[-1][2] if h else None
    f, err = sim(r, 10)
    if err: return False, err
    if hy(f[-1]) != 180: return False, "Pixel should stay on the ground when nothing is pressed."
    f, err = sim(r, 6, lambda i: ["up"])
    if err: return False, err
    if min(hy(x) for x in f) > 165: return False, 'Pressing up should make Pixel jump: if key_down("up") and y == 180: vy = -10'
    f, err = sim(r, 60, lambda i: ["up"] if i < 3 else [])
    if hy(f[-1]) != 180: return False, "Pixel should land back on the ground."
    ns["y"] = 120; ns["vy"] = 0
    f, err = sim(r, 2, lambda i: ["up"])
    if hy(f[-1]) < 120: return False, "Pixel jumped in mid-air! Only jump when y == 180."
    return True, "Boing! 🦘 Gravity + jumping = platformer."
`,
  hints: ["You need two checks: the key AND the ground.", 'if key_down("up") and y == 180:', '    if key_down("up") and y == 180:\n        vy = -10'],
},
{
  id: "coin-catcher", world: 6, title: "Coin Catcher", type: "code", mode: "game",
  story: "Coins fall from the sky. Catch them to score!",
  learn: `<p><code>touching(x1, y1, x2, y2)</code> is True when two things are close. That's <b>collision detection</b>.</p>
<p><code>random.randint(0, 300)</code> picks a random number (needs <code>import random</code> at the top).</p>`,
  bridge: { blocks: [{ c: "event", t: "on sprite overlaps coin", kids: [{ c: "var", t: "change score by 1" }] }], py: "if touching(x, 180, coin_x, coin_y):\n    score = score + 1" },
  task: `When Pixel touches the coin: add 1 to <code>score</code>, and send the coin back to the top (<code>coin_y = 0</code>) at a random x. Show the score on screen.`,
  starter: `import random\n\nx = 150\ncoin_x = 100\ncoin_y = 0\nscore = 0\n\ndef update():\n    global x, coin_x, coin_y, score\n    if key_down("left"):\n        x = x - 4\n    if key_down("right"):\n        x = x + 4\n    coin_y = coin_y + 3\n    if coin_y > 240:\n        coin_y = 0\n        coin_x = random.randint(0, 300)\n\n    # check if Pixel touches the coin here!\n\n    clear("sky")\n    draw_rect(0, 196, 320, 44, "green")\n    draw_coin(coin_x, coin_y)\n    draw_hero(x, 180)\n`,
  check: `
def check():
    ns["x"] = 150; ns["coin_x"] = 150; ns["coin_y"] = 170; ns["score"] = 0
    f, err = sim(r, 8)
    if err: return False, err
    if ns.get("score", 0) < 1:
        return False, "I put the coin right on Pixel, but the score didn't go up. Use if touching(x, 180, coin_x, coin_y):"
    if ns.get("score") > 1:
        return False, "The score went up more than once for one coin! Send the coin back to the top when caught."
    if ns.get("coin_y", 999) > 60:
        return False, "After catching, send the coin back to the top: coin_y = 0"
    if not [c for c in f[-1] if c[0] == "text"]:
        return False, 'Show the score: draw_text("Score: " + str(score), 10, 10)'
    return True, "Collision detection works! 💰 How high can you score?"
`,
  hints: ["if touching(x, 180, coin_x, coin_y):", "Inside: score = score + 1, coin_y = 0, coin_x = random.randint(0, 300)", 'At the end of update(): draw_text("Score: " + str(score), 10, 10)'],
},
{
  id: "dodge", world: 6, title: "Dodge the Rocks", type: "code", mode: "game",
  story: "Rocks are falling! Use a list to track MANY rocks. Get hit and it's game over.",
  learn: `<p>Each rock is a little list <code>[x, y]</code>, and <code>rocks</code> is a list of them. Loop through to move and draw each one. <code>rock[1]</code> is its y.</p>`,
  task: `Inside the rock loop: if Pixel touches a rock, set <code>game_over = True</code>. When game_over is True, show <code>GAME OVER</code>.`,
  starter: `import random\n\nx = 150\nrocks = [[50, 0], [150, -80], [250, -160]]\ngame_over = False\n\ndef update():\n    global x, game_over\n    if game_over:\n        # show GAME OVER here, then return to stop\n        return\n\n    if key_down("left"):\n        x = x - 5\n    if key_down("right"):\n        x = x + 5\n\n    clear("navy")\n    for rock in rocks:\n        rock[1] = rock[1] + 4\n        if rock[1] > 240:\n            rock[1] = 0\n            rock[0] = random.randint(10, 310)\n        # check if this rock hits Pixel!\n        draw_circle(rock[0], rock[1], 8, "gray")\n    draw_hero(x, 200)\n`,
  check: `
def check():
    ns["x"] = 100; ns["rocks"] = [[108, 195]]; ns["game_over"] = False
    f, err = sim(r, 5)
    if err: return False, err
    if ns.get("game_over") is not True:
        return False, "I dropped a rock right on Pixel, but game_over didn't become True. Use touching(x + 8, 208, rock[0], rock[1])"
    f, err = sim(r, 3)
    if err: return False, err
    if not any(c[0] == "text" and "game over" in c[1].lower() for c in f[-1]):
        return False, "When game_over is True, draw GAME OVER on the screen."
    ns["x"] = 100; ns["rocks"] = [[300, 0]]; ns["game_over"] = False
    f, err = sim(r, 20)
    if ns.get("game_over"):
        return False, "Game over happened when the rock was far away. Check your touching()."
    return True, "A real dodge game! ☄️ How long can you survive?"
`,
  hints: ["Inside the for loop: if touching(x + 8, 208, rock[0], rock[1]):", "In that if: game_over = True", 'Before return: draw_text("GAME OVER", 100, 110, "red", 20)'],
},
{
  id: "brain-game", world: 6, title: "Brain Scan: Game Loop", type: "predict", mode: "console",
  story: "Pretend you're the computer running update() 4 times.",
  learn: `<p>Track <code>x</code> after each update. Watch out for the if!</p>`,
  task: `What does this print?`,
  starter: `x = 0\n\ndef update():\n    global x\n    x = x + 5\n    if x > 12:\n        x = 0\n\nfor i in range(4):\n    update()\nprint(x)\n`,
  choices: ["20", "0", "5", "15"], answer: 2,
  explain: "After each update: 5, 10, 15 → more than 12 so back to 0, then 5.",
  hints: ["Write down x after each update.", "5, then 10, then...", "15 is more than 12, so x becomes 0. One more update."],
},
{
  id: "final-boss", world: 6, title: "👑 FINAL BOSS: Your Own Game", type: "code", mode: "game", boss: true,
  story: "The final challenge. No starter code. Build a whole game from scratch, like real game developers do. You have everything you need!",
  learn: `<p>Your game must have:</p>
<ul><li>✅ an <code>update()</code> function</li><li>✅ arrow key controls (<code>key_down</code>)</li><li>✅ a <code>score</code> that changes</li><li>✅ an <code>if</code> and a loop</li><li>✅ text on screen (score, win or lose)</li></ul>
<p>Ideas: coin catcher with a timer, a dodge game that speeds up, a jumping game... It's YOUR game!</p>`,
  task: `Build your own game. Press RUN and the checker will play it for 60 seconds.`,
  starter: `# 👑 Your game. Your rules.\n# Plan it first:\n#   What does the player control?\n#   How do you score?\n#   How do you win or lose?\n\n`,
  check: `
def check():
    missing = []
    if not callable(ns.get("update")): missing.append("an update() function")
    if not uses("key_down"): missing.append("arrow key controls with key_down()")
    if not uses("score"): missing.append("a score variable")
    if not uses("if"): missing.append("an if")
    if not (uses("for") or uses("while")): missing.append("a loop (for or while)")
    if not uses("draw_text"): missing.append("text on screen (draw_text)")
    if missing:
        return False, "Your game still needs: " + ", ".join(missing)
    start = ns.get("score")
    keys = ["left", "right", "up", "down", "space"]
    f, err = sim(r, 900, lambda i: [keys[(i // 15) % 5]])
    if err: return False, "Your game crashed while I played it: " + err
    if not any(f):
        return False, "Your update() doesn't draw anything."
    if ns.get("score") == start:
        f, err = sim(r, 900, lambda i: [random.choice(keys)])
        if ns.get("score") == start:
            return False, "I played for 60 seconds, but score never changed. Make score go up (or down) when something happens, and use global score."
    return True, "👑 YOU BEAT CODE QUEST! You built a game from scratch in real Python. You're not a beginner anymore. You're a coder."
`,
  hints: ["Start from Coin Catcher or Dodge the Rocks and change it into something new.", "Use global for every variable update() changes, and draw_text for the score.", 'Simple plan: catch falling coins, score += 1 per catch, win at 20 with draw_text("YOU WIN!", ...). Use a for loop over a list of coins.'],
},
);
