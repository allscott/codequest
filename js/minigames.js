// Mini-games: one after each boss, powered by the player's own level code (py/minigames.py has the games).
// parts: which levels' code each game uses, and what it does there.
window.CQ_MINIS = [
 {
  "world": 1,
  "name": "Coin Dash",
  "icon": "🪙",
  "tip": "Change lives to 9, or give yourself a silly name.",
  "parts": [
   {
    "id": "title",
    "why": "This prints the whole title screen."
   },
   {
    "id": "vars",
    "why": "The game reads your name and your lives from here."
   },
   {
    "id": "hello",
    "why": "Pixel says this when the game starts."
   },
   {
    "id": "vars-change",
    "why": "This runs when you catch a treasure chest."
   },
   {
    "id": "score-math",
    "why": "This works out your final score. The game puts in the coins you really caught."
   },
   {
    "id": "bug-score",
    "why": "This prints the game over screen if you run out of lives."
   }
  ]
 },
 {
  "world": 2,
  "name": "Dungeon Doors",
  "icon": "🚪",
  "tip": "Change the 10 coins to 5 and see how much easier the doors get.",
  "parts": [
   {
    "id": "and",
    "why": "This decides if a door opens. It runs every time you bump one."
   },
   {
    "id": "else",
    "why": "This writes the message under your health bar."
   },
   {
    "id": "elif",
    "why": "This picks your medal at the end."
   },
   {
    "id": "weekend",
    "why": "This checks today's real day for bonus points."
   }
  ]
 },
 {
  "world": 3,
  "name": "Rocket Run",
  "icon": "🚀",
  "tip": "Change the 15 in your fuel loop to 10. What happens to your jetpack?",
  "parts": [
   {
    "id": "count",
    "why": "This makes the level buttons."
   },
   {
    "id": "bug-countdown",
    "why": "This runs the launch countdown."
   },
   {
    "id": "while",
    "why": "This works out how many jetpack boosts fit in one tank."
   },
   {
    "id": "stairs",
    "why": "This lays out the coins in the sky."
   },
   {
    "id": "nested",
    "why": "This builds the blocks you have to dodge."
   }
  ]
 },
 {
  "world": 4,
  "name": "Slime Battle",
  "icon": "⚔️",
  "tip": "Can you change take_hit so every hit only does half the damage?",
  "parts": [
   {
    "id": "take-hit",
    "why": "The game calls this every time a slime hits you."
   },
   {
    "id": "return",
    "why": "The game calls this for your points after you grab a star."
   },
   {
    "id": "boss4",
    "why": "This builds your purple shield walls."
   },
   {
    "id": "bigger",
    "why": "This decides if you or Rex wins."
   },
   {
    "id": "params",
    "why": "This greets you at the start."
   },
   {
    "id": "def",
    "why": "The crowd does this when you win."
   }
  ]
 },
 {
  "world": 5,
  "name": "Treasure Trader",
  "icon": "💰",
  "tip": "You own the shop code, so you can change the prices!",
  "parts": [
   {
    "id": "coin-count",
    "why": "This adds up the money bags you grabbed."
   },
   {
    "id": "cart",
    "why": "This is the shop. It has the prices and works out what you owe."
   },
   {
    "id": "dicts",
    "why": "This levels you up after each round."
   },
   {
    "id": "high-score",
    "why": "This finds your best round."
   },
   {
    "id": "rainbow",
    "why": "This paints the trail behind you."
   }
  ]
 },
 {
  "world": 6,
  "name": "Sky Hopper",
  "icon": "🌤️",
  "tip": "Change your jump from -12 to -16, or paint a night sky.",
  "parts": [
   {
    "id": "pz-hello",
    "why": "This draws the title screen."
   },
   {
    "id": "pz-shapes",
    "why": "This paints the world behind the game."
   },
   {
    "id": "pz-jump",
    "why": "This sets how high you jump."
   }
  ]
 },
 {
  "world": 7,
  "name": "Monster Arena",
  "icon": "👾",
  "tip": "Give the boss a shield of 300, if you dare.",
  "parts": [
   {
    "id": "cls-methods",
    "why": "Every monster is made from this class. hit() runs on every shot."
   },
   {
    "id": "cls-enemies",
    "why": "This moves the monsters and bounces them off the walls."
   },
   {
    "id": "cls-bullets",
    "why": "Every laser you fire is one of these."
   },
   {
    "id": "cls-inherit",
    "why": "This is the Dragon boss, with its shield."
   }
  ]
 },
 {
  "world": 8,
  "name": "Pixel's Big Adventure",
  "icon": "🗺️",
  "tip": "Draw your own map! # is a block, o is a coin and S is a slime. In LEVELS, P is the start and D is the door.",
  "parts": [
   {
    "id": "tilemap",
    "why": "Your LEVEL map is the first level."
   },
   {
    "id": "platformer",
    "why": "Your LEVELS maps are the next levels."
   },
   {
    "id": "particles",
    "why": "This makes the explosions."
   }
  ]
 },
 {
  "world": 9,
  "name": "Crystal Maze 3D",
  "icon": "💎",
  "tip": "Change your MAP to make a new maze. Keep # all the way around the edge.",
  "parts": [
   {
    "id": "ray-cast",
    "why": "This measures how far away every wall is, 64 times a frame."
   },
   {
    "id": "final-boss",
    "why": "Your MAP is the maze."
   },
   {
    "id": "project",
    "why": "This puts the crystals and the bat in the right spot on the screen."
   }
  ]
 }
];
// Working code for a part whose level has no saved, working code (for example after "unlock all levels").
window.CQ_MINI_EXAMPLES = {
 "hello": "print(\"Hello, World!\")",
 "title": "print(\"SPACE DUCKS\")\nprint(\"Press START\")\nprint(\"Made by Kael\")",
 "vars": "player = \"Pixel\"\nlives = 3\nprint(player, \"has\", lives, \"lives\")",
 "vars-change": "coins = 0\ncoins = coins + 10\ncoins = coins + 10\ncoins = coins + 10\nprint(coins)",
 "score-math": "coins = 7\nbonus = 25\nscore = coins * 10 + bonus\nprint(score)",
 "bug-score": "score = 120\nprint(\"Final score:\", score)\nprint(\"Game over!\")",
 "else": "if health < 30:\n    print(\"Low health!\")\nelse:\n    print(\"You're fine!\")",
 "and": "if has_key and coins >= 10:\n    print(\"Door opens!\")\nelse:\n    print(\"Locked\")",
 "elif": "if score >= 100:\n    print(\"Gold\")\nelif score >= 50:\n    print(\"Silver\")\nelse:\n    print(\"Bronze\")",
 "weekend": "if day == \"Saturday\" or day == \"Sunday\":\n    print(\"Bonus XP!\")\nelse:\n    print(\"Normal day\")",
 "count": "for i in range(1, 11):\n    print(i)",
 "bug-countdown": "for i in range(10, 0, -1):\n    print(i)\nprint(\"Liftoff!\")",
 "while": "fuel = 100\njumps = 0\nwhile fuel > 0:\n    fuel = fuel - 15\n    jumps = jumps + 1\nprint(jumps)",
 "stairs": "for i in range(6):\n    move_right(1)\n    move_up(1)",
 "nested": "for row in range(4):\n    for col in range(4):\n        paint(\"blue\")\n        move_right(1)\n    move_left(4)\n    move_down(1)",
 "params": "def greet(name):\n    print(\"Welcome, \" + name + \"!\")\n\ngreet(\"Kai\")\ngreet(\"Leo\")",
 "take-hit": "def take_hit(hp, damage):\n    hp = hp - damage\n    if hp < 0:\n        hp = 0\n    return hp",
 "return": "def double_points(points):\n    return points * 2\n\nscore = double_points(50)\nprint(score)",
 "bigger": "def bigger(a, b):\n    if a > b:\n        return a\n    return b\n\nprint(bigger(3, 9))",
 "def": "def cheer():\n    print(\"Go team!\")\n\ncheer()\ncheer()\ncheer()",
 "boss4": "def square(color, size):\n    for row in range(size):\n        for col in range(size):\n            paint(color)\n            move_right(1)\n        move_left(size)\n        move_down(1)\n    move_up(size)\n\nsquare(\"red\", 3)\nmove_right(4)\nsquare(\"blue\", 2)\nmove_right(3)\nsquare(\"gold\", 4)",
 "coin-count": "total = 0\nfor b in bags:\n    total = total + b\nprint(total)",
 "cart": "prices = {\"sword\": 50, \"potion\": 10, \"shield\": 30}\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
 "dicts": "player = {\"name\": \"Pixel\", \"level\": 3, \"hp\": 50}\nplayer[\"level\"] += 1\nplayer[\"hp\"] += 10\nprint(player[\"level\"])",
 "high-score": "best = scores[0]\nfor s in scores:\n    if s > best:\n        best = s\nprint(best)",
 "rainbow": "colors = [\"red\", \"orange\", \"yellow\", \"green\", \"blue\", \"purple\"]\nfor c in colors:\n    paint(c)\n    move_right(1)",
 "pz-hello": "WIDTH = 640\nHEIGHT = 480\n\ndef draw():\n    screen.fill(\"navy\")\n    screen.draw.text(\"SPACE DUCKS\", (20, 20), fontsize=60)\n    screen.draw.text(\"Press SPACE\", center=(320, 400), fontsize=40)",
 "pz-shapes": "WIDTH = 640\nHEIGHT = 480\n\ndef draw():\n    screen.fill(\"skyblue\")\n    screen.draw.filled_rect(Rect(0, 400, 640, 80), \"forestgreen\")\n    screen.draw.filled_circle((540, 90), 50, \"gold\")\n    screen.draw.filled_circle((150, 100), 30, \"white\")\n    screen.draw.filled_circle((185, 90), 35, \"white\")\n    screen.draw.filled_circle((220, 100), 30, \"white\")",
 "pz-jump": "WIDTH = 640\nHEIGHT = 480\nGROUND = 440\nhero = Actor(\"hero\", (320, 424))\nvy = 0\n\ndef update():\n    global vy\n    if keyboard.left:\n        hero.x -= 4\n    if keyboard.right:\n        hero.x += 4\n    if keyboard.up and hero.bottom == GROUND:\n        vy = -12\n        sounds.jump.play()\n\n    vy = vy + 0.5          # gravity\n    hero.y = hero.y + vy\n    if hero.bottom > GROUND:   # landed\n        hero.bottom = GROUND\n        vy = 0\n\ndef draw():\n    screen.fill(\"skyblue\")\n    screen.draw.filled_rect(Rect(0, GROUND, WIDTH, HEIGHT - GROUND),\n                            \"forestgreen\")\n    hero.draw()\n",
 "cls-methods": "class Monster:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp\n    def roar(self):\n        print(self.name + \" roars!\")\n    def hit(self, amount):\n        self.hp = self.hp - amount\n        if self.hp < 0:\n            self.hp = 0\n    def is_alive(self):\n        return self.hp > 0",
 "cls-inherit": "class Enemy:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp\n    def hit(self, amount):\n        self.hp = max(0, self.hp - amount)\n    def describe(self):\n        print(self.name, \"has\", self.hp, \"hp\")\n\nclass Boss(Enemy):\n    def __init__(self, name):\n        super().__init__(name, 500)\n        self.shield = 100\n    def hit(self, amount):\n        if self.shield > 0:\n            self.shield = max(0, self.shield - amount)\n        else:\n            super().hit(amount)\n\nb = Boss(\"Dragon\")\nb.describe()",
 "cls-enemies": "import random\nWIDTH = 640\nHEIGHT = 480\n\nclass Enemy:\n    def __init__(self, x, y, speed):\n        self.actor = Actor(\"slime\", (x, y))\n        self.speed = speed\n\n    def update(self):\n        self.actor.x += self.speed\n        if self.actor.left < 0 or self.actor.right > WIDTH:\n            self.speed = -self.speed\n\n    def draw(self):\n        self.actor.draw()\n\nenemies = []\nfor i in range(5):\n    enemies.append(Enemy(random.randint(50, 590), 60 + i * 80,\n                         random.randint(2, 6)))\n\ndef update():\n    for e in enemies:\n        e.update()\n\ndef draw():\n    screen.fill(\"darkslategray\")\n    for e in enemies:\n        e.draw()\n",
 "cls-bullets": "WIDTH = 640\nHEIGHT = 480\nship = Actor(\"ship\", (320, 440))\n\nclass Bullet:\n    def __init__(self, x, y):\n        self.actor = Actor(\"laser\", (x, y))\n        self.dead = False\n\n    def update(self):\n        self.actor.y -= 8\n        if self.actor.bottom < 0:\n            self.dead = True\n\n    def draw(self):\n        self.actor.draw()\n\nbullets = []\n\ndef on_key_down(key):\n    if key == keys.SPACE:\n        bullets.append(Bullet(ship.x, ship.top))\n\ndef update():\n    global bullets\n    if keyboard.left:\n        ship.x -= 6\n    if keyboard.right:\n        ship.x += 6\n    for b in bullets:\n        b.update()\n    bullets = [b for b in bullets if not b.dead]\n\ndef draw():\n    screen.fill(\"black\")\n    ship.draw()\n    for b in bullets:\n        b.draw()\n",
 "tilemap": "WIDTH = 640\nHEIGHT = 480\nLEVEL = [\n    \"####################\",\n    \"#..................#\",\n    \"#..o.......o.......#\",\n    \"#.....####.....o...#\",\n    \"#..................#\",\n    \"#...o.........####.#\",\n    \"#.....######.......#\",\n    \"#..................#\",\n    \"#.o..........o.....#\",\n    \"#.......####.......#\",\n    \"#..................#\",\n    \"#..........o.......#\",\n    \"#..................#\",\n    \"#..................#\",\n    \"####################\",\n]\nblocks = []\ncoins = []\nfor row, line in enumerate(LEVEL):\n    for col, ch in enumerate(line):\n        if ch == \"#\":\n            blocks.append(Actor(\"block\", topleft=(col * 32, row * 32)))\n        elif ch == \"o\":\n            coins.append(Actor(\"coin\",\n                               center=(col * 32 + 16, row * 32 + 16)))\n\ndef draw():\n    screen.fill(\"skyblue\")\n    for b in blocks:\n        b.draw()\n    for c in coins:\n        c.draw()\n",
 "particles": "import random\nWIDTH = 640\nHEIGHT = 480\n\nclass Particle:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n        self.vx = random.uniform(-4, 4)\n        self.vy = random.uniform(-6, 2)\n        self.life = 40\n\n    def update(self):\n        self.x += self.vx\n        self.y += self.vy\n        self.vy += 0.2\n        self.life -= 1\n\n    def draw(self):\n        screen.draw.filled_circle((self.x, self.y), self.life / 8,\n                                  \"orange\")\n\nparticles = []\n\ndef explode(x, y):\n    sounds.explode.play()\n    for i in range(30):\n        particles.append(Particle(x, y))\n\ndef on_key_down(key):\n    if key == keys.SPACE:\n        explode(320, 240)\n\ndef on_mouse_down(pos):\n    explode(pos[0], pos[1])\n\ndef update():\n    global particles\n    for p in particles:\n        p.update()\n    particles = [p for p in particles if p.life > 0]\n\ndef draw():\n    screen.fill(\"black\")\n    for p in particles:\n        p.draw()\n",
 "platformer": "WIDTH = 640\nHEIGHT = 480\nTILE = 32\nLEVELS = [\n    [\"####################\",\n     \"#..................#\",\n     \"#..................#\",\n     \"#..............o..D#\",\n     \"#.............######\",\n     \"#..........o.......#\",\n     \"#.......#####......#\",\n     \"#..o...............#\",\n     \"#.#####............#\",\n     \"#.........o........#\",\n     \"#.......#######....#\",\n     \"#..................#\",\n     \"#P....o......o.....#\",\n     \"####################\",\n     \"####################\"],\n    [\"####################\",\n     \"#D.................#\",\n     \"###................#\",\n     \"#....o.............#\",\n     \"#..#####...........#\",\n     \"#..........o.......#\",\n     \"#........######....#\",\n     \"#..o...............#\",\n     \"#.....######.......#\",\n     \"#...............o..#\",\n     \"#..........#####...#\",\n     \"#..................#\",\n     \"#.....o.........o.P#\",\n     \"####################\",\n     \"####################\"],\n]\nlevel_num = 0\nwalls = []\ncoins = []\ndoor = Actor(\"door\")\nhero = Actor(\"hero\")\nvy = 0\non_ground = False\nscore = 0\nwon = False\n\ndef load_level(n):\n    global walls, coins\n    walls = []\n    coins = []\n    for row, line in enumerate(LEVELS[n]):\n        for col, ch in enumerate(line):\n            center = (col * TILE + 16, row * TILE + 16)\n            if ch == \"#\":\n                walls.append(Rect(col * TILE, row * TILE, TILE, TILE))\n            elif ch == \"o\":\n                coins.append(Actor(\"coin\", center))\n            elif ch == \"D\":\n                door.pos = center\n            elif ch == \"P\":\n                hero.pos = center\n\nload_level(0)\n\ndef update():\n    global vy, on_ground, score, level_num, won\n    if won:\n        return\n    dx = 0\n    if keyboard.left:\n        dx = -4\n    if keyboard.right:\n        dx = 4\n    hero.x += dx\n    for w in walls:\n        if hero.colliderect(w):\n            hero.x -= dx\n            break\n    if keyboard.up and on_ground:\n        vy = -11\n        sounds.jump.play()\n    vy = min(vy + 0.5, 12)\n    hero.y += vy\n    on_ground = False\n    for w in walls:\n        if hero.colliderect(w):\n            if vy > 0:\n                hero.bottom = w.top\n                on_ground = True\n            else:\n                hero.top = w.bottom\n            vy = 0\n            break\n    for c in coins[:]:\n        if hero.colliderect(c):\n            coins.remove(c)\n            score += 1\n            sounds.coin.play()\n    if hero.colliderect(door):\n        if level_num < len(LEVELS) - 1:\n            level_num += 1\n            load_level(level_num)\n        else:\n            won = True\n            sounds.win.play()\n\ndef draw():\n    screen.fill(\"skyblue\")\n    for w in walls:\n        screen.blit(\"block\", w.topleft)\n    for c in coins:\n        c.draw()\n    door.draw()\n    hero.draw()\n    screen.draw.text(\"Score: \" + str(score), (40, 40))\n    if won:\n        screen.draw.text(\"YOU WIN!\", center=(320, 240), fontsize=80,\n                         color=\"gold\")\n",
 "ray-cast": "import math\nWIDTH = 640\nHEIGHT = 480\nMAP = [\n    \"##########\",\n    \"#........#\",\n    \"#..##....#\",\n    \"#........#\",\n    \"#....#...#\",\n    \"#....#...#\",\n    \"#........#\",\n    \"#.##.....#\",\n    \"#........#\",\n    \"##########\",\n]\npx, py = 1.5, 1.5\nangle = 0.6\n\ndef cast(angle):\n    x, y = px, py\n    dist = 0\n    while MAP[int(y)][int(x)] != \"#\":\n        x += math.cos(angle) * 0.02\n        y += math.sin(angle) * 0.02\n        dist += 0.02\n    return dist\n\ndef update():\n    global angle\n    angle += 0.01\n\ndef draw():\n    screen.fill(\"black\")\n    for r, line in enumerate(MAP):\n        for c, ch in enumerate(line):\n            if ch == \"#\":\n                box = Rect(120 + c * 40, 40 + r * 40, 39, 39)\n                screen.draw.filled_rect(box, \"steelblue\")\n    for i in range(40):\n        a = angle - 0.5 + i / 40\n        d = cast(a)\n        end = (120 + (px + math.cos(a) * d) * 40,\n               40 + (py + math.sin(a) * d) * 40)\n        screen.draw.line((120 + px * 40, 40 + py * 40), end, \"gold\")\n    screen.draw.filled_circle((120 + px * 40, 40 + py * 40), 6, \"red\")\n",
 "project": "import random\nWIDTH = 640\nHEIGHT = 480\nFOV = 300\n\ndef project(x, y, z):\n    sx = 320 + x * FOV / z\n    sy = 240 + y * FOV / z\n    return sx, sy\n\nstars = []\nfor i in range(150):\n    stars.append([random.uniform(-400, 400), random.uniform(-300, 300),\n                  random.uniform(1, 600)])\n\ndef update():\n    for s in stars:\n        s[2] -= 4\n        if s[2] < 1:\n            s[2] = 600\n\ndef draw():\n    screen.fill(\"black\")\n    for s in stars:\n        sx, sy = project(s[0], s[1], s[2])\n        size = min(6, max(1, 600 / s[2]))\n        screen.draw.filled_circle((sx, sy), size, \"white\")\n"
};
