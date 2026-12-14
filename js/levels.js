// Code Quest: worlds and levels.
// Each level: id, world, title, type (code | fix | predict | translate), mode (console | grid | game),
// story, learn (HTML), task (HTML), setup (Python, grid levels), starter, check (Python, defines check()),
// hints (3, each more helpful). Predict levels have choices + answer instead of a check.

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
    parent: "Putting it all together to build real games: drawing on the screen, moving with arrow keys, collisions, scoring and game over. The final level is building a whole game from scratch.",
    skill: "Building games" },
];

window.CQ_LEVELS = [
// ======================================================================= WORLD 1
{
  id: "1-1", world: 1, title: "Hello, World!", type: "code", mode: "console",
  story: "Every coder's first mission is the same: make the computer say hello. Welcome to Code Quest, recruit!",
  learn: `<p>In MakeCode you dragged blocks. In Python you <b>type</b> commands. The command to show a message is <code>print()</code>.</p>
<pre>print("I love pizza")</pre>
<p>The words go inside quotes <code>" "</code> and the quotes go inside the parentheses <code>( )</code>. Words in quotes are called a <b>string</b>.</p>`,
  task: `Print the message <code>Hello, World!</code>`,
  starter: `# Lines starting with # are comments. Python ignores them.
# Type your code below, then press RUN.
`,
  check: `
def check():
    if not lines:
        return False, "Nothing printed yet. Use print(\\"Hello, World!\\")"
    if any("hello, world" in l.lower() for l in lines):
        return True, "You just wrote your first line of Python!"
    return False, "You printed something, but not Hello, World! Check the spelling and the comma."
`,
  hints: [
    "Use the print command with your message inside it.",
    "Your message needs quotes around it so Python knows it's words: \"Hello, World!\"",
    "Type exactly this: print(\"Hello, World!\")",
  ],
},
{
  id: "1-2", world: 1, title: "Make a Move", type: "code", mode: "grid",
  story: "Meet Pixel, your hero! Pixel needs to reach the flag, but only moves when you give commands.",
  learn: `<p>Commands like <code>move_right()</code> are <b>functions</b>. A number inside the parentheses tells the function how much to do.</p>
<pre>move_right(2)   # walk 2 squares right
move_up(1)      # walk 1 square up</pre>
<p>There's also <code>move_left()</code> and <code>move_down()</code>.</p>`,
  task: `Get Pixel to the flag 🏁. Count the squares!`,
  setup: `_level(hero=(2,6), goal=(7,6))`,
  starter: `move_right(1)
`,
  check: `
def check():
    if tuple(state["hero"]) == state["goal"]:
        return True, "Pixel made it! You gave the computer exact instructions. That's coding."
    return False, "Not on the flag yet. Count how many squares away it is."
`,
  hints: [
    "Pixel needs to go right. How many squares is the flag from Pixel?",
    "Change the 1 to a bigger number.",
    "The flag is 5 squares right: move_right(5)",
  ],
},
{
  id: "1-3", world: 1, title: "Blocks to Python", type: "translate", mode: "grid",
  story: "Here's a MakeCode-style program. Can you rewrite it in Python? Each block becomes one line.",
  learn: `<p>Python runs your lines <b>top to bottom</b>, just like blocks stacked under <i>on start</i>.</p>
<pre>move_down(1)
say("Hi!")     # Pixel talks in a speech bubble</pre>`,
  task: `Turn these blocks into Python:`,
  blocks: [
    { c: "event", t: "on start", kids: [
      { c: "move", t: "move right 3" },
      { c: "move", t: "move down 2" },
      { c: "say", t: "say \"Made it!\"" },
    ]},
  ],
  setup: `_level(hero=(3,3), goal=(6,5))`,
  starter: `# on start:
`,
  check: `
def check():
    if tuple(state["hero"]) != state["goal"]:
        return False, "Pixel didn't end on the flag. Right 3, then down 2."
    if not any("made it" in s.lower() for s in state["said_all"]):
        return False, "Pixel made it, but didn't say \\"Made it!\\". Use say()."
    return True, "Perfect translation! Blocks and Python are the same ideas, just typed."
`,
  hints: [
    "Three blocks means three lines of Python.",
    "The commands are move_right(), move_down() and say().",
    "move_right(3), then move_down(2), then say(\"Made it!\") on three separate lines.",
  ],
},
{
  id: "1-4", world: 1, title: "Variables", type: "code", mode: "console",
  story: "Games remember things: your name, your lives, your score. They store them in variables.",
  learn: `<p>A <b>variable</b> is a labeled box that holds a value. Use <code>=</code> to put something in it.</p>
<pre>player = "Max"     # a string (words)
lives = 3          # a number (no quotes!)
print(player, "has", lives, "lives")</pre>
<p>Commas in <code>print()</code> put spaces between things. Output: <code>Max has 3 lives</code></p>`,
  task: `Make a variable <code>player</code> with any name in it, and a variable <code>lives</code> set to <code>3</code>. Then print them like the example.`,
  starter: `player =
lives =
`,
  check: `
def check():
    p, l = ns.get("player"), ns.get("lives")
    if not isinstance(p, str) or not p.strip():
        return False, "player should be a name in quotes, like player = \\"Max\\""
    if l != 3 or not isinstance(l, int):
        return False, "lives should be the number 3 (no quotes)."
    if not any(p in x and "3" in x for x in lines):
        return False, "Now print the player and the lives, like: print(player, \\"has\\", lives, \\"lives\\")"
    return True, "Variables stored! Every game you've made used these behind the scenes."
`,
  hints: [
    "Words need quotes. Numbers don't.",
    "player = \"Kai\" and lives = 3",
    "Last line: print(player, \"has\", lives, \"lives\")",
  ],
},
{
  id: "1-5", world: 1, title: "Score Math", type: "code", mode: "console",
  story: "You grabbed 7 coins worth 10 points each, plus a 25 point bonus. What's the final score?",
  learn: `<p>Python is a calculator. Use <code>+</code> <code>-</code> <code>*</code> (times) and <code>/</code> (divide).</p>
<pre>apples = 4
total = apples * 2 + 1
print(total)    # 9</pre>
<p>Just like math class, <code>*</code> happens before <code>+</code>.</p>`,
  task: `Make a variable <code>score</code> that calculates the score using the <code>coins</code> and <code>bonus</code> variables (don't just type the answer!). Then print it.`,
  starter: `coins = 7
bonus = 25
score =
print(score)
`,
  check: `
def check():
    if ns.get("score") != 95:
        return False, "score should come out to 95. Coins are worth 10 each, then add the bonus."
    if not uses("coins", "bonus") or "95" in code:
        return False, "Right answer! But use the variables coins and bonus to calculate it instead of typing 95."
    return True, "95 points! Using variables means the math still works if the coins change."
`,
  hints: [
    "Each coin is worth 10, so multiply coins by 10.",
    "Then add the bonus on top.",
    "score = coins * 10 + bonus",
  ],
},
{
  id: "1-6", world: 1, title: "Bug Hunt", type: "fix", mode: "console",
  story: "🐛 Oh no! Bugs got into this code. Real coders spend lots of time fixing bugs, and it's a superpower.",
  learn: `<p>Press <b>RUN</b> first and read the error message. It tells you which line is broken.</p>
<p>Common bugs: missing quotes, missing commas, and capital letters. Python cares about capitals: <code>Print</code> isn't the same as <code>print</code>.</p>`,
  task: `Fix the bugs so it prints <code>Final score: 120</code> and <code>Game over!</code>`,
  starter: `score = 120
print("Final score:" score)
Print("Game over!)
`,
  check: `
def check():
    if not any("final score: 120" in l.lower() for l in lines):
        return False, "The first line should print Final score: 120"
    if not any("game over!" in l.lower() for l in lines):
        return False, "The second message should print Game over!"
    return True, "Bugs squashed! 🐛💥 Reading error messages is how pros find bugs fast."
`,
  hints: [
    "Run it and read the error. It points at a line number.",
    "Line 2 is missing a comma between the string and score. Line 3 has two bugs.",
    "Line 3 should be print(\"Game over!\"): lowercase print, and the quote needs closing.",
  ],
},
{
  id: "1-7", world: 1, title: "Brain Scan", type: "predict", mode: "console",
  story: "Pros can read code and know what it'll do before running it. Use your brain, not the RUN button!",
  learn: `<p>When a variable changes, the new value replaces the old one. Python goes line by line.</p>
<pre>x = 1
x = x + 1   # take x (1), add 1, store it back: x is 2</pre>`,
  task: `What will this code print?`,
  starter: `x = 4
x = x + 3
x = x * 2
print(x)
`,
  choices: ["7", "14", "11", "8"],
  answer: 1,
  explain: "x starts at 4, then 4 + 3 = 7, then 7 × 2 = 14.",
  hints: [
    "Go one line at a time and keep track of x.",
    "After line 2, x is 7.",
    "Line 3 doubles 7.",
  ],
},
// ======================================================================= WORLD 2
{
  id: "2-1", world: 2, title: "If This, Then That", type: "translate", mode: "console",
  story: "The game has a variable called health. When health gets low, warn the player!",
  learn: `<p>An <code>if</code> runs code <b>only when something is true</b>. Notice the colon <code>:</code> and the indented line. That's how Python knows what's inside the if (like blocks nested inside an if block).</p>
<pre>if coins > 10:
    print("You're rich!")</pre>
<p>Compare with <code>&lt;</code> less than, <code>&gt;</code> greater than, <code>==</code> equal to.</p>`,
  task: `Rewrite these blocks in Python. <code>health</code> is already set for you by the game, so don't make it yourself.`,
  blocks: [
    { c: "logic", t: "if health < 30 then", kids: [
      { c: "say", t: "print \"Low health!\"" },
    ]},
  ],
  starter: `# health is set by the game. Write your if below.
`,
  inject: { health: 25 },
  check: `
def check():
    import re
    if re.search(r"^\\s*health\\s*=", code, re.M):
        return False, "Don't set health yourself. The game sets it. Just write the if."
    low = rerun(inject={"health": 12})
    high = rerun(inject={"health": 80})
    edge = rerun(inject={"health": 30})
    for t in (low, high, edge):
        if t.error:
            return False, t.error
    if not any("low health" in l.lower() for l in low.lines):
        return False, "When health is 12, it should print Low health!"
    if high.lines:
        return False, "When health is 80, nothing should print. Is your print indented under the if?"
    if edge.lines:
        return False, "When health is exactly 30, it shouldn't warn. Use < 30."
    return True, "I tested health 12, 30 and 80, and your if worked every time!"
`,
  hints: [
    "Start with: if health < 30:",
    "The print needs to be on the next line, indented 4 spaces.",
    "if health < 30:\n    print(\"Low health!\")",
  ],
},
{
  id: "2-2", world: 2, title: "Otherwise...", type: "code", mode: "console",
  story: "Now tell the player when they're doing fine too.",
  learn: `<p><code>else</code> runs when the if was <b>false</b>. It lines up with the <code>if</code>, not indented.</p>
<pre>if coins >= 5:
    print("Buy the sword")
else:
    print("Keep saving")</pre>`,
  task: `If <code>health</code> is less than 30, print <code>Low health!</code>. Otherwise print <code>You're fine!</code>`,
  starter: `if health < 30:
    print("Low health!")
`,
  inject: { health: 25 },
  check: `
def check():
    for h, want in ((10, "low health"), (29, "low health"), (30, "fine"), (95, "fine")):
        t = rerun(inject={"health": h})
        if t.error:
            return False, t.error
        if len(t.lines) != 1 or want not in t.lines[0].lower():
            msg = "Low health!" if "low" in want else "You're fine!"
            return False, f"When health is {h}, it should print just one message: {msg}"
    return True, "If/else mastered. Your code picks one path or the other, never both."
`,
  hints: [
    "Add an else: line under the if part.",
    "else: lines up with if (no indent), and its print is indented.",
    "else:\n    print(\"You're fine!\")",
  ],
},
{
  id: "2-3", world: 2, title: "Medal Ceremony", type: "code", mode: "console",
  story: "Players earn a medal at the end of a level. The game gives you their score.",
  learn: `<p>Need more than two choices? Use <code>elif</code> (short for "else if"). Python checks each one in order and runs the <b>first</b> one that's true.</p>
<pre>if temp > 90:
    print("Hot")
elif temp > 60:
    print("Nice")
else:
    print("Cold")</pre>`,
  task: `Print the medal for <code>score</code>:<br>• 100 or more → <code>Gold</code><br>• 50 or more → <code>Silver</code><br>• anything else → <code>Bronze</code>`,
  starter: `# score is set by the game
`,
  inject: { score: 75 },
  check: `
def check():
    for s, want in ((150, "gold"), (100, "gold"), (99, "silver"), (50, "silver"), (49, "bronze"), (0, "bronze")):
        t = rerun(inject={"score": s})
        if t.error:
            return False, t.error
        if len(t.lines) != 1 or t.lines[0].lower() != want:
            return False, f"A score of {s} should print just {want.title()}. Yours printed: {', '.join(t.lines) or 'nothing'}"
    return True, "Tested 6 scores and every medal was right. 🥇🥈🥉"
`,
  hints: [
    "Use >= for 'or more'. Check the biggest one (Gold) first.",
    "if score >= 100: ... elif score >= 50: ... else: ...",
    "if score >= 100:\n    print(\"Gold\")\nelif score >= 50:\n    print(\"Silver\")\nelse:\n    print(\"Bronze\")",
  ],
},
{
  id: "2-4", world: 2, title: "Smart Hero", type: "code", mode: "grid",
  story: "Sometimes a wall blocks the path, sometimes it doesn't. Pixel needs code that works BOTH ways!",
  learn: `<p><code>path_clear("right")</code> gives back <code>True</code> or <code>False</code>. Perfect for an if!</p>
<pre>if path_clear("up"):
    move_up(1)</pre>
<p>Your code will be tested on two different maps.</p>`,
  task: `If the path to the right is clear: go right 3, then up 1.<br>Otherwise: go up 1, then right 3.`,
  setup: `_level(hero=(2,6), goal=(5,5), walls=[(3,6)])`,
  starter: `if path_clear("right"):

`,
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
    return True, "Works on both maps! Code that handles different situations is real game AI."
`,
  hints: [
    "Inside the if: move_right(3) then move_up(1).",
    "Add else: lined up with if, with the moves in the other order.",
    "if path_clear(\"right\"):\n    move_right(3)\n    move_up(1)\nelse:\n    move_up(1)\n    move_right(3)",
  ],
},
{
  id: "2-5", world: 2, title: "The Locked Door", type: "code", mode: "console",
  story: "A door only opens if you have the key AND at least 10 coins. Tough door.",
  learn: `<p>Combine checks with <code>and</code> (both must be true) or <code>or</code> (at least one is true).</p>
<pre>if hungry and has_money:
    print("Get tacos")</pre>
<p><code>True</code> and <code>False</code> (capital letters!) are values called <b>booleans</b>.</p>`,
  task: `The game sets <code>has_key</code> (True or False) and <code>coins</code>. Print <code>Door opens!</code> if they have the key and 10+ coins. Otherwise print <code>Locked</code>.`,
  starter: `# has_key and coins are set by the game
`,
  inject: { has_key: true, coins: 12 },
  check: `
def check():
    cases = ((True, 12, "door opens"), (True, 10, "door opens"), (True, 9, "locked"), (False, 50, "locked"), (False, 0, "locked"))
    for k, c, want in cases:
        t = rerun(inject={"has_key": k, "coins": c})
        if t.error:
            return False, t.error
        if len(t.lines) != 1 or want not in t.lines[0].lower():
            return False, f"has_key={k}, coins={c} should print {'Door opens!' if want=='door opens' else 'Locked'}"
    return True, "Tested 5 situations. The door is unbreakable. 🔐"
`,
  hints: [
    "You need one if with two checks joined by and.",
    "if has_key and coins >= 10:",
    "if has_key and coins >= 10:\n    print(\"Door opens!\")\nelse:\n    print(\"Locked\")",
  ],
},
{
  id: "2-6", world: 2, title: "Bug Hunt: Password", type: "fix", mode: "console",
  story: "🐛 The password checker is broken! Three bugs are hiding in here.",
  learn: `<p>Remember:</p><ul><li><code>=</code> stores a value. <code>==</code> compares.</li><li>if and else lines end with <code>:</code></li><li>Lines inside an if are indented.</li></ul>`,
  task: `Fix it so it prints <code>Access granted</code>.`,
  starter: `password = "duck"
if password = "duck"
print("Access granted")
else:
    print("Access denied")
`,
  check: `
def check():
    if not any("access granted" in l.lower() for l in lines):
        return False, "It should print Access granted."
    if "==" not in code:
        return False, "Use == to compare."
    return True, "Password checker fixed! You found all three bugs."
`,
  hints: [
    "Run it and read the error message for the line number.",
    "Line 2 needs == instead of =, and a colon at the end.",
    "Line 3 needs 4 spaces at the start so it's inside the if.",
  ],
},
{
  id: "2-7", world: 2, title: "Brain Scan: Choices", type: "predict", mode: "console",
  story: "Read carefully. Only ONE message prints.",
  learn: `<p>With if / elif / else, Python checks in order and stops at the first true one.</p>`,
  task: `What does this print?`,
  starter: `lives = 0
coins = 12
if lives > 0 and coins > 10:
    print("Keep playing")
elif coins > 10:
    print("Buy a life")
else:
    print("Game over")
`,
  choices: ["Keep playing", "Buy a life", "Game over", "Buy a life and Game over"],
  answer: 1,
  explain: "lives > 0 is False, so the first check fails (and needs both). coins > 10 is True, so it prints Buy a life and skips the else.",
  hints: ["Is lives > 0 true?", "With and, BOTH parts must be true.", "The first check fails. What about the elif?"],
},
// ======================================================================= WORLD 3
{
  id: "3-1", world: 3, title: "Repeat Block", type: "translate", mode: "console",
  story: "Remember the repeat block in MakeCode? In Python it's called a for loop.",
  learn: `<p>This repeats the indented code 3 times:</p>
<pre>for i in range(3):
    print("Hop!")</pre>
<p>Just like the if, the colon and the indent show what's inside the loop.</p>`,
  task: `Rewrite these blocks in Python. You must use a loop!`,
  blocks: [
    { c: "loop", t: "repeat 5 times", kids: [
      { c: "say", t: "print \"Jump!\"" },
    ]},
    { c: "say", t: "print \"Landed\"" },
  ],
  starter: `# Write your code here
`,
  check: `
def check():
    if not uses("for"):
        return False, "Use a for loop instead of copying the line 5 times."
    if [l.lower() for l in lines] != ["jump!"] * 5 + ["landed"]:
        return False, "It should print Jump! five times, then Landed once. Is Landed indented? It shouldn't be."
    return True, "Loop power! Imagine needing it 1,000 times. Still just 2 lines."
`,
  hints: [
    "for i in range(5): repeats 5 times.",
    "print(\"Landed\") should NOT be indented, so it runs after the loop.",
    "for i in range(5):\n    print(\"Jump!\")\nprint(\"Landed\")",
  ],
},
{
  id: "3-2", world: 3, title: "Paint Trail", type: "code", mode: "grid",
  story: "Pixel found magic paint! Paint a red line 8 squares long.",
  learn: `<p><code>paint("red")</code> paints the square Pixel is standing on. Put more than one line inside a loop:</p>
<pre>for i in range(3):
    paint("blue")
    move_down(1)</pre>`,
  task: `Use a loop to paint the 8 outlined squares red, going right.`,
  setup: `_level(hero=(4,6), ghost=[(4+i, 6, "red") for i in range(8)])`,
  starter: `for i in range(8):

`,
  check: `
def check():
    reds = [k for k, v in state["paint"].items() if v == COLORS["red"]]
    if not uses("for"):
        return False, "Use a loop!"
    if len(reds) != 8 or len(set(y for x, y in reds)) != 1:
        extra = " Did Pixel move after each paint?" if len(reds) == 1 else ""
        return False, f"You painted {len(reds)} red square{'s' if len(reds) != 1 else ''}. Need 8 in one row.{extra}"
    return True, "Beautiful line! Each time the loop ran, it painted AND moved."
`,
  hints: [
    "Inside the loop you need two lines: paint, then move.",
    "paint(\"red\") then move_right(1), both indented.",
    "for i in range(8):\n    paint(\"red\")\n    move_right(1)",
  ],
},
{
  id: "3-3", world: 3, title: "Bug Hunt: Countdown", type: "fix", mode: "console",
  story: "🐛 The rocket countdown is broken. It should count 10 down to 1, then blast off!",
  learn: `<p><code>range()</code> can count any way you want: <code>range(start, stop, step)</code>. The stop number is <b>never included</b>.</p>
<pre>for i in range(1, 4):      # 1, 2, 3
for i in range(5, 0, -1):  # 5, 4, 3, 2, 1</pre>
<p>The variable <code>i</code> holds the current number each time around.</p>`,
  task: `Fix it to print 10, 9, 8 ... 1, then <code>Liftoff!</code> just once at the end.`,
  starter: `for i in range(10, 0):
    print(i)
    print("Liftoff!")
`,
  check: `
def check():
    want = [str(n) for n in range(10, 0, -1)] + ["liftoff!"]
    if [l.lower() for l in lines] != want:
        got = ", ".join(lines[:12]) or "nothing"
        return False, f"It should print 10 down to 1, then Liftoff! once. Yours: {got}"
    return True, "3... 2... 1... 🚀 Fixed!"
`,
  hints: [
    "Two bugs: the range counts the wrong way, and Liftoff! is inside the loop.",
    "To count down, add a step of -1: range(10, 0, -1)",
    "Remove the 4 spaces before print(\"Liftoff!\") so it runs after the loop.",
  ],
},
{
  id: "3-4", world: 3, title: "Coin Staircase", type: "code", mode: "grid",
  story: "Coins are stacked up a staircase. Grab them all!",
  learn: `<p>When you see a <b>pattern</b> that repeats, that's a loop waiting to happen.</p><p>Look at the stairs: what moves make one step?</p>`,
  task: `Collect all 6 coins using a loop. (Hint: your loop can be 2 lines inside!)`,
  setup: `_level(hero=(2,9), coins=[(3,8),(4,7),(5,6),(6,5),(7,4),(8,3)], goal=(8,3))`,
  starter: `# Write your code here
`,
  check: `
def check():
    if state["collected"] < 6:
        return False, f"You got {state['collected']} of 6 coins."
    if not uses("for"):
        return False, "Got them all! Now do it with a loop."
    if len([l for l in code.splitlines() if l.strip() and not l.strip().startswith("#")]) > 5:
        return False, "Got them! But your code is long. Can you do it in 3 lines with a loop?"
    return True, "All 6 coins with one tiny loop. That's efficient coding! 💰"
`,
  hints: [
    "Each stair step is: right 1, then up 1.",
    "There are 6 steps, so repeat 6 times.",
    "for i in range(6):\n    move_right(1)\n    move_up(1)",
  ],
},
{
  id: "3-5", world: 3, title: "While Loops", type: "code", mode: "console",
  story: "Your jetpack has 100 fuel. Each jump burns 15. How many jumps until it's empty?",
  learn: `<p>A <code>while</code> loop keeps going <b>as long as</b> something is true. Use it when you don't know how many times ahead of time.</p>
<pre>hp = 50
while hp > 0:
    hp = hp - 20
    print("Ouch! hp is", hp)</pre>
<p><code>jumps = jumps + 1</code> adds 1 to a counter. You can also write <code>jumps += 1</code>.</p>`,
  task: `Use a while loop: keep jumping (subtract 15 fuel, add 1 to <code>jumps</code>) while fuel is more than 0. Then print <code>jumps</code>.`,
  starter: `fuel = 100
jumps = 0

`,
  check: `
def check():
    if not uses("while"):
        return False, "Use a while loop."
    if ns.get("jumps") != 7:
        return False, f"jumps should end up at 7 but it's {ns.get('jumps')}. Each time: fuel goes down 15, jumps goes up 1."
    if not lines or lines[-1] != "7":
        return False, "Print jumps at the end (after the loop)."
    return True, "7 jumps! The while loop figured it out so you didn't have to."
`,
  hints: [
    "while fuel > 0:",
    "Inside the loop: fuel = fuel - 15 and jumps = jumps + 1",
    "while fuel > 0:\n    fuel = fuel - 15\n    jumps = jumps + 1\nprint(jumps)",
  ],
},
{
  id: "3-6", world: 3, title: "Walk Till the Wall", type: "code", mode: "grid",
  story: "Pixel needs to walk right until hitting a wall, but the wall moves every time! Tested on 3 maps.",
  learn: `<p>Combine <code>while</code> with <code>path_clear()</code>:</p>
<pre>while path_clear("down"):
    move_down(1)</pre>`,
  task: `Walk right until the wall. The flag is always right in front of the wall.`,
  setup: `_level(hero=(1,6), goal=(9,6), walls=[(10,6)])`,
  starter: `# Write your code here
`,
  check: `
def check():
    for wx in (10, 5, 14):
        t = rerun(setup=f"_level(hero=(1,6), goal=({wx-1},6), walls=[({wx},6)])")
        if t.error:
            return False, t.error
        if tuple(t.state["hero"]) != t.state["goal"]:
            return False, f"On the map with the wall at column {wx}, Pixel didn't stop at the flag."
    if not uses("while"):
        return False, "Use a while loop so it works no matter where the wall is."
    return True, "Works on every map! That's how game enemies patrol until they hit something."
`,
  hints: [
    "While the path to the right is clear, keep moving.",
    "while path_clear(\"right\"):",
    "while path_clear(\"right\"):\n    move_right(1)",
  ],
},
{
  id: "3-7", world: 3, title: "Loop Inside a Loop", type: "code", mode: "grid",
  story: "Build a 4×4 blue block. That's 16 squares! Too many to do one by one.",
  learn: `<p>You can put a loop <b>inside</b> another loop. The inner loop runs completely every time the outer loop runs once.</p>
<pre>for row in range(2):
    for col in range(3):
        paint("green")
        move_right(1)
    move_left(3)     # back to the start of the row
    move_down(1)     # next row</pre>
<p>That paints 2 rows × 3 columns = 6 squares.</p>`,
  task: `Paint a solid 4×4 square of blue using nested loops.`,
  setup: `_level(hero=(5,3), ghost=[(5+c, 3+r, "blue") for r in range(4) for c in range(4)])`,
  starter: `# Write your code here
`,
  check: `
def check():
    blues = sorted(k for k, v in state["paint"].items() if v == COLORS["blue"])
    if len(blues) != 16:
        return False, f"You painted {len(blues)} blue squares. A 4×4 square needs 16."
    xs = set(x for x, y in blues); ys = set(y for x, y in blues)
    if len(xs) != 4 or len(ys) != 4:
        return False, "16 squares, but not in a 4×4 square shape."
    if code.count("for") < 2:
        return False, "Right shape! Now use a loop inside a loop."
    return True, "Nested loops unlocked. 🧱 This is how games draw whole maps of tiles!"
`,
  hints: [
    "Copy the example and change the numbers. 4 rows, 4 columns.",
    "After each row, go back left 4 and down 1.",
    "for row in range(4):\n    for col in range(4):\n        paint(\"blue\")\n        move_right(1)\n    move_left(4)\n    move_down(1)",
  ],
},
// ======================================================================= WORLD 4
{
  id: "4-1", world: 4, title: "Your Own Command", type: "code", mode: "console",
  story: "In MakeCode you could make your own function blocks. In Python, you use def.",
  learn: `<p><code>def</code> defines (creates) a new command. The code inside doesn't run until you <b>call</b> it.</p>
<pre>def roar():
    print("RAWR!")

roar()     # call it
roar()     # call it again</pre>`,
  task: `Make a function called <code>cheer</code> that prints <code>Go team!</code>. Then call it 3 times.`,
  starter: `def cheer():

`,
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
        return False, f"Call cheer() 3 times (not indented, under the function). It printed {len(lines)} lines."
    return True, "You made your own Python command! 📣"
`,
  hints: [
    "Inside the function (indented): print(\"Go team!\")",
    "Calling it means writing cheer() on its own line, not indented.",
    "def cheer():\n    print(\"Go team!\")\n\ncheer()\ncheer()\ncheer()",
  ],
},
{
  id: "4-2", world: 4, title: "Inputs (Parameters)", type: "code", mode: "console",
  story: "A welcome screen should greet each player by name. One function, any name.",
  learn: `<p>A function can take <b>inputs</b>, called parameters. They work like variables inside the function.</p>
<pre>def power_up(item):
    print("You got the", item)

power_up("sword")    # You got the sword
power_up("shield")   # You got the shield</pre>`,
  task: `Make <code>greet(name)</code> that prints <code>Welcome, NAME!</code> (with their name). Call it with two different names.`,
  starter: `def greet(name):

`,
  check: `
def check():
    if not callable(ns.get("greet")):
        return False, "Make the function with def greet(name):"
    v, o, e = call(r, "greet", "Zed")
    if e:
        return False, e
    if "welcome, name" in o.lower():
        return False, "It printed the word 'name' instead of the player's name! Variables go OUTSIDE the quotes: \\"Welcome, \\" + name + \\"!\\""
    if "welcome" not in o.lower() or "zed" not in o.lower():
        return False, "When I ran greet(\\"Zed\\") it should print Welcome, Zed!"
    if "Welcome, Zed!" not in o:
        return False, "Close! Make it print exactly Welcome, Zed! with no space before the !  Try \\"Welcome, \\" + name + \\"!\\""
    if len(lines) < 2:
        return False, "Now call greet() twice with two different names."
    return True, "I tested it with the name Zed and it worked. Your function works for anyone!"
`,
  hints: [
    "Use + to stick strings together: \"Welcome, \" + name + \"!\"",
    "print(\"Welcome, \" + name + \"!\")",
    "def greet(name):\n    print(\"Welcome, \" + name + \"!\")\n\ngreet(\"Kai\")\ngreet(\"Leo\")",
  ],
},
{
  id: "4-3", world: 4, title: "Giving Back (return)", type: "code", mode: "console",
  story: "Double-points mode! Make a function that calculates doubled points and gives the answer back.",
  learn: `<p><code>return</code> sends a value <b>back</b> to whoever called the function, so you can store it or use it.</p>
<pre>def add_tax(price):
    return price + 2

total = add_tax(10)   # total is 12</pre>
<p>print shows something on screen. return hands it back to your code. Different jobs!</p>`,
  task: `Make <code>double_points(points)</code> that <b>returns</b> the points times 2.`,
  starter: `def double_points(points):


score = double_points(50)
print(score)
`,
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
            return False, f"double_points({p}) returned {v}, but it should be {p*2}."
    return True, "Returns the right answer every time. Now other code can use it!"
`,
  hints: [
    "Use the word return, then the math.",
    "points * 2 doubles it.",
    "    return points * 2",
  ],
},
{
  id: "4-4", world: 4, title: "Block Builder", type: "code", mode: "grid",
  story: "Make a function that builds a 2×2 block. Then use it to build three blocks in a row!",
  learn: `<p>Functions are great for drawing things you repeat. Here's a start. The function paints a 2×2 block, then walks to where the next block should go.</p>`,
  task: `Finish <code>block(color)</code> so it paints a 2×2 square, then ends up 3 squares to the right of where it started (same row). Then build red, green, and blue blocks.`,
  setup: `_level(hero=(3,5), ghost=[(3+3*i+dx, 5+dy, c) for i, c in enumerate(["red", "green", "blue"]) for dx in (0, 1) for dy in (0, 1)])`,
  starter: `def block(color):
    paint(color)
    move_right(1)
    paint(color)
    # finish the bottom row, then move to the next spot


block("red")
`,
  check: `
def check():
    p = state["paint"]
    want = {}
    for i, c in enumerate(("red", "green", "blue")):
        for dx in (0, 1):
            for dy in (0, 1):
                want[(3 + 3*i + dx, 5 + dy)] = COLORS[c]
    if not callable(ns.get("block")):
        return False, "Keep the block(color) function."
    if code.count("block(") < 4:
        return False, "Call block() three times: red, green, blue."
    for k, v in want.items():
        if p.get(k) != v:
            return False, "Not quite. Each block should be 2×2, with a 1-square gap between blocks. Watch where Pixel ends after each block."
    return True, "Three perfect blocks from one function. Write it once, use it forever! 🧱🧱🧱"
`,
  hints: [
    "After the top row, move down 1 and paint the bottom row going left.",
    "Then move up 1 and right 3 to get to the next start spot. (You'll be at the bottom-left, so count carefully!)",
    "After the given lines: move_down(1), paint(color), move_left(1), paint(color), move_up(1), move_right(3). Then call block(\"green\") and block(\"blue\").",
  ],
},
{
  id: "4-5", world: 4, title: "Bug Hunt: Area", type: "fix", mode: "console",
  story: "🐛 This function should calculate the area of a room (width × height) for a level editor.",
  learn: `<p>Common function bugs: a missing colon after <code>def</code>, and forgetting to <code>return</code> the answer. Without return, a function gives back <code>None</code>, which means "nothing".</p>`,
  task: `Fix <code>area()</code> so it prints <code>20</code>.`,
  starter: `def area(width, height)
    width * height

print(area(4, 5))
`,
  check: `
def check():
    if not callable(ns.get("area")):
        return False, "The function area needs to work."
    for w, h in ((4, 5), (3, 7), (10, 10)):
        v, o, e = call(r, "area", w, h)
        if e:
            return False, e
        if v != w * h:
            return False, f"area({w}, {h}) gave back {v}. It should return {w*h}."
    if "20" not in lines:
        return False, "It should print 20."
    return True, "Fixed! None is gone and the answer comes back."
`,
  hints: [
    "Two bugs. Run it to find the first one.",
    "The def line needs a colon at the end.",
    "The function has to give its answer back: return width * height",
  ],
},
{
  id: "4-6", world: 4, title: "Taking Damage", type: "translate", mode: "console",
  story: "Every game needs a damage function. Health can't go below zero!",
  learn: `<p>Functions can use <b>everything</b> you've learned: variables, math, and ifs.</p>`,
  task: `Rewrite this function block in Python and name it <code>take_hit</code>.`,
  blocks: [
    { c: "func", t: "function take_hit(hp, damage)", kids: [
      { c: "var", t: "set hp to hp - damage" },
      { c: "logic", t: "if hp < 0 then", kids: [
        { c: "var", t: "set hp to 0" },
      ]},
      { c: "func", t: "return hp" },
    ]},
  ],
  starter: `# Write your code here
`,
  check: `
def check():
    if not callable(ns.get("take_hit")):
        return False, "Make def take_hit(hp, damage):"
    for hp, d, want in ((100, 30, 70), (20, 50, 0), (10, 10, 0), (5, 0, 5)):
        v, o, e = call(r, "take_hit", hp, d)
        if e:
            return False, e
        if v != want:
            return False, f"take_hit({hp}, {d}) should return {want}, but gave back {v}."
    return True, "Health system complete! It never goes below zero. 💪"
`,
  hints: [
    "\"set hp to\" is just hp = ...",
    "The if needs to be indented inside the function, and its line indented again.",
    "def take_hit(hp, damage):\n    hp = hp - damage\n    if hp < 0:\n        hp = 0\n    return hp",
  ],
},
// ======================================================================= WORLD 5
{
  id: "5-1", world: 5, title: "Inventory", type: "code", mode: "console",
  story: "Your backpack holds lots of items. A list keeps them all together.",
  learn: `<p>A <b>list</b> holds many values in square brackets.</p>
<pre>snacks = ["chips", "apple", "cookie"]
print(snacks[0])     # chips (counting starts at 0!)
print(len(snacks))   # 3 (how many items)</pre>`,
  task: `Make a list called <code>inventory</code> with <code>"sword"</code>, <code>"shield"</code> and <code>"potion"</code>. Print the first item, then print how many items there are.`,
  starter: `inventory =
`,
  check: `
def check():
    inv = ns.get("inventory")
    if inv != ["sword", "shield", "potion"]:
        return False, "inventory should be [\\"sword\\", \\"shield\\", \\"potion\\"] in that order."
    if len(lines) < 2 or lines[0] != "sword" or lines[1] != "3":
        return False, "Print inventory[0] (the first item is number 0!), then len(inventory)."
    return True, "Backpack packed! 🎒 Remember: the first item is number 0."
`,
  hints: [
    "Items go in [ ] with commas between them.",
    "inventory[0] is the first item. len(inventory) counts them.",
    "inventory = [\"sword\", \"shield\", \"potion\"]\nprint(inventory[0])\nprint(len(inventory))",
  ],
},
{
  id: "5-2", world: 5, title: "Loot!", type: "code", mode: "console",
  story: "You found a map! Add it to your inventory, then list everything you're carrying.",
  learn: `<p><code>.append()</code> adds an item to the end of a list. A for loop can go through each item:</p>
<pre>pets = ["dog", "cat"]
pets.append("fish")
for pet in pets:
    print("I have a", pet)</pre>`,
  task: `Append <code>"map"</code> to the inventory. Then loop through and print <code>You have a ITEM</code> for each item.`,
  starter: `inventory = ["sword", "shield", "potion"]
`,
  check: `
def check():
    if ns.get("inventory") != ["sword", "shield", "potion", "map"]:
        return False, "Use inventory.append(\\"map\\") to add the map."
    if not uses("for"):
        return False, "Use a for loop to print each item."
    want = ["you have a " + x for x in ("sword", "shield", "potion", "map")]
    if [l.lower() for l in lines] != want:
        return False, "Print You have a sword, You have a shield... one line each, including the map."
    return True, "Loop + list = unstoppable combo. 🗺️"
`,
  hints: [
    "inventory.append(\"map\") comes first.",
    "for item in inventory:",
    "inventory.append(\"map\")\nfor item in inventory:\n    print(\"You have a\", item)",
  ],
},
{
  id: "5-3", world: 5, title: "Rainbow Road", type: "code", mode: "grid",
  story: "Paint a rainbow path! The colors are already in a list.",
  learn: `<p>Looping over a list gives you each item, one at a time, in order. You can use it anywhere, like inside <code>paint()</code>.</p>`,
  task: `Loop through <code>colors</code>. For each one, paint it and move right.`,
  setup: `_level(hero=(5,6), ghost=[(5+i, 6, c) for i, c in enumerate(["red", "orange", "yellow", "green", "blue", "purple"])])`,
  starter: `colors = ["red", "orange", "yellow", "green", "blue", "purple"]
`,
  check: `
def check():
    order = ["red", "orange", "yellow", "green", "blue", "purple"]
    p = state["paint"]
    got = [p.get((5 + i, 6)) for i in range(6)]
    if got != [COLORS[c] for c in order]:
        return False, "Paint each color in order, moving right 1 after each."
    if not uses("for"):
        return False, "Use a for loop over the list."
    return True, "🌈 Rainbow road complete!"
`,
  hints: [
    "for c in colors:",
    "Inside: paint(c), then move_right(1).",
    "for c in colors:\n    paint(c)\n    move_right(1)",
  ],
},
{
  id: "5-4", world: 5, title: "High Score", type: "code", mode: "console",
  story: "The game gives you a list of scores. Find the highest one, but do it yourself with a loop, no shortcuts!",
  learn: `<p>A classic trick: keep a <b>best so far</b> variable. Go through every item. If one is bigger, it becomes the new best.</p>
<pre>best = nums[0]
for n in nums:
    if n > best:
        best = n</pre>`,
  task: `<code>scores</code> is set by the game. Find the highest score with a loop, store it in <code>best</code>, and print it. (No using max()!)`,
  starter: `# scores is set by the game
`,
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
    return True, "Tested 4 scoreboards and you found the high score every time! 🏆"
`,
  hints: [
    "Start with best = scores[0].",
    "Then loop: for s in scores: and if s > best: best = s",
    "best = scores[0]\nfor s in scores:\n    if s > best:\n        best = s\nprint(best)",
  ],
},
{
  id: "5-5", world: 5, title: "Brain Scan: Lists", type: "predict", mode: "console",
  story: "Tricky one! Remember how list positions are numbered.",
  learn: `<p>Position 0 is first. Negative numbers count from the end: <code>[-1]</code> is the last item.</p>`,
  task: `What does this print?`,
  starter: `team = ["Kai", "Max", "Leo"]
team.append("Sam")
print(team[1], team[-1])
`,
  choices: ["Kai Leo", "Max Leo", "Max Sam", "Kai Sam"],
  answer: 2,
  explain: "team[1] is the second item (Max). After append, the last item [-1] is Sam.",
  hints: ["team[0] is Kai.", "append adds to the END.", "What's last after Sam is added?"],
},
{
  id: "5-6", world: 5, title: "Character Stats", type: "code", mode: "console",
  story: "Your character levels up! Stats are stored in a dictionary.",
  learn: `<p>A <b>dictionary</b> stores values by name (called keys) instead of by position.</p>
<pre>pet = {"name": "Rex", "age": 3}
print(pet["name"])         # Rex
pet["age"] = pet["age"] + 1  # birthday! age is now 4</pre>`,
  task: `Level up the player: add 1 to <code>"level"</code> and add 10 to <code>"hp"</code>. Then print the new level.`,
  starter: `player = {"name": "Pixel", "level": 3, "hp": 50}
`,
  check: `
def check():
    p = ns.get("player")
    if not isinstance(p, dict):
        return False, "Keep the player dictionary."
    if p.get("level") != 4:
        return False, "player[\\"level\\"] should go up to 4."
    if p.get("hp") != 60:
        return False, "player[\\"hp\\"] should go up to 60."
    if "4" not in lines:
        return False, "Print the new level: print(player[\\"level\\"])"
    if '"level": 4' in code or "'level': 4" in code:
        return False, "Don't change the first line. Update the dictionary with code below it."
    return True, "LEVEL UP! ⬆️ Dictionaries are how real games store characters."
`,
  hints: [
    "player[\"level\"] gets the level.",
    "player[\"level\"] = player[\"level\"] + 1",
    "player[\"level\"] += 1\nplayer[\"hp\"] += 10\nprint(player[\"level\"])",
  ],
},
{
  id: "5-7", world: 5, title: "Bug Hunt: Worlds", type: "fix", mode: "console",
  story: "🐛 This should list all 4 worlds, but it crashes at the end!",
  learn: `<p>An <b>IndexError</b> means you asked for a list position that doesn't exist. A list of 4 items has positions 0, 1, 2, 3, but no 4!</p>
<p><code>len()</code> is a safe way to know how big a list is.</p>`,
  task: `Fix it so all 4 worlds print with no error.`,
  starter: `levels = ["Grass", "Desert", "Ice", "Lava"]
for i in range(5):
    print("World", i + 1, "is", levels[i])
`,
  check: `
def check():
    want = [f"world {i+1} is {n}" for i, n in enumerate(["grass", "desert", "ice", "lava"])]
    if [l.lower() for l in lines] != want:
        return False, "It should print exactly 4 lines, World 1 is Grass to World 4 is Lava."
    return True, "Crash fixed! Off-by-one bugs are the most common bug in all of coding."
`,
  hints: [
    "How many items are in levels? How many times does the loop run?",
    "range(5) runs 5 times, but there are only 4 levels.",
    "Use range(len(levels)) or range(4).",
  ],
},
// ======================================================================= WORLD 6
{
  id: "6-1", world: 6, title: "Paint the Screen", type: "code", mode: "game",
  story: "Welcome to Game Builder Galaxy! Now YOU control every pixel on a 320 × 240 screen.",
  learn: `<p>Games redraw the screen many times a second. In Code Quest, write a function called <code>update()</code>. It runs 30 times every second.</p>
<pre>def update():
    clear("sky")                       # fill the screen
    draw_rect(0, 200, 320, 40, "green")   # x, y, width, height
    draw_circle(260, 50, 25, "yellow")    # x, y, radius
    draw_text("Hi!", 10, 10, "white")     # text, x, y</pre>
<p>x goes left to right (0 to 320). y goes <b>top to bottom</b> (0 to 240), just like MakeCode.</p>`,
  task: `In update(): clear the screen, draw ground with draw_rect, a sun or moon with draw_circle, and your game's title with draw_text.`,
  starter: `def update():
    clear("navy")

`,
  check: `
def check():
    if not callable(ns.get("update")):
        return False, "You need def update():"
    frames, err = sim(r, 3)
    if err:
        return False, err
    kinds = set(c[0] for c in frames[-1])
    need = {"clear": "clear()", "rect": "draw_rect()", "circle": "draw_circle()", "text": "draw_text()"}
    missing = [v for k, v in need.items() if k not in kinds]
    if missing:
        return False, "Still need: " + ", ".join(missing)
    return True, "Your first game screen! 🎨 Every game starts here."
`,
  hints: [
    "Each draw command goes on its own indented line inside update().",
    "Try draw_rect(0, 200, 320, 40, \"green\") for ground.",
    "def update():\n    clear(\"navy\")\n    draw_rect(0, 200, 320, 40, \"green\")\n    draw_circle(260, 50, 20, \"white\")\n    draw_text(\"My Game\", 10, 10)",
  ],
},
{
  id: "6-2", world: 6, title: "It's Alive!", type: "code", mode: "game",
  story: "Make Pixel walk across the screen on their own, and wrap around when they reach the edge.",
  learn: `<p>To move something, keep its position in a variable and change it a little every frame. Variables made <b>outside</b> update() need the word <code>global</code> inside it so update() can change them.</p>
<pre>x = 0

def update():
    global x
    x = x + 2
    clear("sky")
    draw_hero(x, 100)</pre>`,
  task: `Make Pixel walk right. When <code>x</code> goes past 320, send it back to 0.`,
  starter: `x = 0

def update():
    global x
    x = x + 2
    clear("sky")
    draw_hero(x, 180)
`,
  check: `
def check():
    frames, err = sim(r, 200)
    if err:
        return False, err
    xs = [c[1] for f in frames for c in f if c[0] == "hero"]
    if len(xs) < 150:
        return False, "Draw the hero every frame with draw_hero()."
    if max(xs) > 340:
        return False, "Pixel walked off the screen and never came back! Add an if: when x > 320, set x = 0."
    if xs[-1] >= max(xs) and min(xs[100:]) > 50:
        return False, "Pixel should wrap back to the left side."
    if not any(xs[i+1] > xs[i] for i in range(20)):
        return False, "Pixel should move right."
    return True, "Pixel is walking forever! Moving = changing a variable every frame."
`,
  hints: [
    "Add an if inside update() after x changes.",
    "if x > 320:",
    "    if x > 320:\n        x = 0",
  ],
},
{
  id: "6-3", world: 6, title: "Controls", type: "code", mode: "game",
  story: "Now the player is in charge. Move Pixel with the arrow keys!",
  learn: `<p><code>key_down("left")</code> is True while the left arrow is held. You can check "left", "right", "up", "down" and "space".</p>
<pre>if key_down("up"):
    y = y - 3</pre>
<p>Click the game screen first, then use the arrow keys.</p>`,
  task: `Move Pixel left and right with the arrow keys (speed 4). Don't let Pixel go off the screen: x should stay between 0 and 304.`,
  starter: `x = 150

def update():
    global x

    clear("sky")
    draw_rect(0, 196, 320, 44, "green")
    draw_hero(x, 180)
`,
  check: `
def check():
    def hero_x(cmds):
        h = [c for c in cmds if c[0] == "hero"]
        return h[-1][1] if h else None
    f, err = sim(r, 10, lambda i: ["right"])
    if err: return False, err
    a = hero_x(f[0]); b = hero_x(f[-1])
    if a is None: return False, "Keep draw_hero(x, 180) in update()."
    if not b > a: return False, "Holding right should move Pixel right."
    f2, err = sim(r, 10, lambda i: ["left"])
    if err: return False, err
    if not hero_x(f2[-1]) < hero_x(f2[0]): return False, "Holding left should move Pixel left."
    f3, err = sim(r, 200, lambda i: ["left"])
    if err: return False, err
    if hero_x(f3[-1]) < 0: return False, "Pixel went off the left edge! Add: if x < 0: x = 0"
    f4, err = sim(r, 300, lambda i: ["right"])
    if err: return False, err
    if hero_x(f4[-1]) > 304: return False, "Pixel went off the right edge! Add: if x > 304: x = 304"
    if not any(abs(hero_x(f[i+1]) - hero_x(f[i])) == 4 for i in range(5)):
        return False, "Use a speed of 4."
    return True, "You built game controls! 🕹️ Click the screen and try the arrow keys."
`,
  hints: [
    "if key_down(\"right\"): x = x + 4 (and the same for left).",
    "After moving: if x < 0: x = 0 and if x > 304: x = 304",
    "    if key_down(\"right\"):\n        x = x + 4\n    if key_down(\"left\"):\n        x = x - 4\n    if x < 0:\n        x = 0\n    if x > 304:\n        x = 304",
  ],
},
{
  id: "6-4", world: 6, title: "Coin Catcher", type: "code", mode: "game",
  story: "Coins fall from the sky. Catch them to score!",
  learn: `<p><code>touching(x1, y1, x2, y2)</code> is True when two things are close together. This is called <b>collision detection</b>.</p>
<p>To show a number on screen with words, turn it into words first with <code>str()</code>: <code>"Score: " + str(score)</code></p>
<p><code>random.randint(0, 300)</code> picks a random number, so the coin drops somewhere new each time. You need <code>import random</code> at the top.</p>`,
  task: `When Pixel touches the coin: add 1 to <code>score</code> and send the coin back to the top (<code>coin_y = 0</code>) at a random x. Show the score on screen.`,
  starter: `import random

x = 150
coin_x = 100
coin_y = 0
score = 0

def update():
    global x, coin_x, coin_y, score
    if key_down("left"):
        x = x - 4
    if key_down("right"):
        x = x + 4
    coin_y = coin_y + 3
    if coin_y > 240:
        coin_y = 0
        coin_x = random.randint(0, 300)

    # check if Pixel touches the coin here!

    clear("sky")
    draw_rect(0, 196, 320, 44, "green")
    draw_coin(coin_x, coin_y)
    draw_hero(x, 180)
`,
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
    texts = [c for c in f[-1] if c[0] == "text"]
    if not texts:
        return False, "Show the score with draw_text(\\"Score: \\" + str(score), 10, 10)"
    return True, "Collision detection works! 💰 Play it. How high can you score?"
`,
  hints: [
    "if touching(x, 180, coin_x, coin_y):",
    "Inside the if: score = score + 1, coin_y = 0, coin_x = random.randint(0, 300)",
    "At the end of update(): draw_text(\"Score: \" + str(score), 10, 10)",
  ],
},
{
  id: "6-5", world: 6, title: "Dodge the Rocks", type: "code", mode: "game",
  story: "Rocks are falling! Use a list to keep track of MANY rocks at once. Get hit and it's game over.",
  learn: `<p>One rock = two variables. Ten rocks = a <b>list</b>! Each rock is a small list <code>[x, y]</code>. Loop through them to move and draw each one.</p>
<pre>for rock in rocks:
    rock[1] = rock[1] + 4    # rock[1] is its y
    draw_circle(rock[0], rock[1], 8, "gray")</pre>`,
  task: `Inside the rock loop: if Pixel is touching a rock, set <code>game_over = True</code>. When game_over is True, show <code>GAME OVER</code> and stop the game.`,
  starter: `import random

x = 150
rocks = [[50, 0], [150, -80], [250, -160]]
game_over = False

def update():
    global x, game_over
    if game_over:
        # show GAME OVER here, then return to stop
        return

    if key_down("left"):
        x = x - 5
    if key_down("right"):
        x = x + 5

    clear("navy")
    for rock in rocks:
        rock[1] = rock[1] + 4
        if rock[1] > 240:
            rock[1] = 0
            rock[0] = random.randint(10, 310)
        # check if this rock hits Pixel!
        draw_circle(rock[0], rock[1], 8, "gray")
    draw_hero(x, 200)
`,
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
  hints: [
    "Inside the for loop: if touching(x + 8, 208, rock[0], rock[1]):",
    "In that if: game_over = True",
    "In the game_over part, before return: draw_text(\"GAME OVER\", 100, 110, \"red\", 20)",
  ],
},
{
  id: "6-6", world: 6, title: "👑 BOSS: Your Own Game", type: "code", mode: "game",
  story: "The final challenge. No starter code, no fill-in-the-blank. Build a whole game from scratch, the way real game developers do. You have everything you need!",
  learn: `<p>Your game must have:</p>
<ul><li>✅ an <code>update()</code> function</li><li>✅ arrow key controls (<code>key_down</code>)</li><li>✅ a <code>score</code> variable that changes</li><li>✅ an <code>if</code> and a loop (<code>for</code> or <code>while</code>)</li><li>✅ a win or lose condition (show text when it happens)</li></ul>
<p>Ideas: a coin catcher with a timer, a maze, a dodge game that speeds up, a two-color snake... It's your game!</p>`,
  task: `Build your own game. When you think it's done, press RUN and the checker will look for everything on the list.`,
  starter: `# 👑 Your game. Your rules.
# Plan it first:
#   What does the player control?
#   How do you score?
#   How do you win or lose?

`,
  check: `
def check():
    missing = []
    if not callable(ns.get("update")): missing.append("an update() function")
    if not uses("key_down"): missing.append("arrow key controls with key_down()")
    if not uses("score"): missing.append("a score variable")
    if not uses("if"): missing.append("an if")
    if not (uses("for") or uses("while")): missing.append("a loop (for or while)")
    if not (uses("draw_text")): missing.append("text on screen (draw_text) for winning, losing or the score")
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
            return False, "I played your game for 60 seconds, but score never changed. Make sure score goes up (or down) when something happens, and use global score."
    return True, "👑 YOU BEAT CODE QUEST! You built a game from scratch, in real Python. You're a coder now. Not a beginner. A coder."
`,
  hints: [
    "Start from Coin Catcher or Dodge the Rocks and change it into something new.",
    "Remember global for every variable update() changes, and draw_text for the score.",
    "A simple plan: catch falling coins, score += 1 per catch, win at 20 with draw_text(\"YOU WIN!\", ...). Use a for loop to draw several coins from a list.",
  ],
},
];
