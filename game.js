// Pip's Path — game engine and levels (no DOM here, so it can be tested on its own).
// Program format: an array of nodes. A node is
//   {t:'F'} move forward, {t:'L'} / {t:'R'} turn, {t:'P'} pick up gem, {t:'C'} cast the spell,
//   {t:'rep', n, body}, {t:'until', body}, {t:'while', cond, body},
//   {t:'if', cond, body, els}   (els is null for a plain "if")
// cond is one of 'ahead', 'left', 'right', 'gem'.
// Every node may carry an id (the Blockly block id) used for highlighting.

const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // N E S W

// Short way to write programs for levels: 'F','L','R','P','C' or arrays:
// ['rep',n,...], ['until',...], ['while',cond,...], ['if',cond,[...],[...]?], ['def',...]
function prog(list) {
  return list.map(x => {
    if (typeof x === 'string') return { t: x };
    const [k, ...a] = x;
    if (k === 'rep') return { t: 'rep', n: a[0], body: prog(a.slice(1)) };
    if (k === 'until') return { t: 'until', body: prog(a) };
    if (k === 'while') return { t: 'while', cond: a[0], body: prog(a.slice(1)) };
    if (k === 'if') return { t: 'if', cond: a[0], body: prog(a[1]), els: a[2] ? prog(a[2]) : null };
    throw new Error('bad node ' + k);
  });
}

function countBlocks(p) {
  let n = 0;
  for (const x of p) {
    n++;
    if (x.body) n += countBlocks(x.body);
    if (x.els) n += countBlocks(x.els);
  }
  return n;
}

// Build a map by walking a straight-line path from the start.
function carve(path, d) {
  const cells = new Map(), gems = new Set();
  let r = 0, c = 0;
  const key = (r, c) => r + ',' + c;
  cells.set(key(0, 0), 1);
  const walk = p => {
    for (const x of p) {
      if (x.t === 'F') { r += DIRS[d][0]; c += DIRS[d][1]; cells.set(key(r, c), 1); }
      else if (x.t === 'L') d = (d + 3) % 4;
      else if (x.t === 'R') d = (d + 1) % 4;
      else if (x.t === 'P') gems.add(key(r, c));
      else if (x.t === 'rep') for (let i = 0; i < x.n; i++) walk(x.body);
    }
  };
  walk(path);
  const all = [...cells.keys()].map(k => k.split(',').map(Number));
  const r0 = Math.min(...all.map(a => a[0])) - 1, c0 = Math.min(...all.map(a => a[1])) - 1;
  const r1 = Math.max(...all.map(a => a[0])) + 1, c1 = Math.max(...all.map(a => a[1])) + 1;
  const rows = [];
  for (let i = r0; i <= r1; i++) {
    let s = '';
    for (let j = c0; j <= c1; j++) {
      const k = key(i, j);
      s += i === 0 && j === 0 ? 'S' : i === r && j === c ? 'G' : gems.has(k) ? '*' : cells.has(k) ? '.' : '#';
    }
    rows.push(s);
  }
  return rows;
}

// Block sets offered in the toolbox.
const B1 = ['move', 'left', 'right'];
const B2 = [...B1, 'rep'];
const B3 = [...B2, 'pick'];
const B5 = [...B1, 'pick', 'until', 'while'];
const B6 = [...B1, 'pick', 'until', 'if'];
const B7 = [...B1, 'pick', 'until', 'if', 'ifelse'];
const B8 = [...B1, 'pick', 'rep', 'fdef', 'fcall'];

const CHAPTERS = [
  { name: 'First steps', blurb: 'Snap blocks together to guide Pip to the flag.' },
  { name: 'Loops', blurb: 'The repeat block does the same thing again and again.' },
  { name: 'Gems', blurb: 'Pick up every gem before you reach the flag.' },
  { name: 'Loops in loops', blurb: 'Put a repeat block inside another repeat block.' },
  { name: 'Until & while', blurb: 'Keep going until something happens.' },
  { name: 'If', blurb: 'Let Pip look around and decide what to do.' },
  { name: 'If / else', blurb: 'Two choices: do this, or else do that.' },
  { name: 'Magic spells', blurb: 'Teach Pip a spell once, then cast it many times.' },
];

const LEVELS = [
  // ---------- Chapter 1: First steps
  { ch: 0, title: 'Hello, Pip', d: 1, blocks: B1,
    map: ['#####', '#S.G#', '#####'],
    hint: 'Drag "move forward" under the green "when Run" block. Pip needs two steps.',
    sol: ['F', 'F'] },
  { ch: 0, title: 'Turn the corner', d: 1, blocks: B1,
    map: ['#####', '#S.##', '##.##', '##G##', '#####'],
    hint: 'Move once, turn right, then keep moving.',
    sol: ['F', 'R', 'F', 'F'] },
  { ch: 0, title: 'Look left', d: 0, blocks: B1,
    map: ['######', '#G..##', '###.##', '###S##', '######'],
    hint: 'Pip is facing up. Turning left makes Pip face the other way along the path.',
    sol: ['F', 'F', 'L', 'F', 'F'] },
  { ch: 0, title: 'Zig and zag', d: 1, blocks: B1,
    map: ['#######', '#S.####', '##..###', '###.G##', '#######'],
    hint: 'Right, left, right, left... follow the stairs down.',
    sol: ['F', 'R', 'F', 'L', 'F', 'R', 'F', 'L', 'F'] },
  { ch: 0, title: 'Around the bend', d: 1, blocks: B1,
    map: ['######', '##S.##', '###.##', '#G..##', '######'],
    hint: 'Two right turns this time.',
    sol: ['F', 'R', 'F', 'F', 'R', 'F', 'F'] },
  { ch: 0, title: 'The long way', d: 1, blocks: B1,
    map: ['#######', '#S...##', '####.##', '#G...##', '#######'],
    hint: 'Lots of moves! Count the stones carefully.',
    sol: ['F', 'F', 'F', 'R', 'F', 'F', 'R', 'F', 'F', 'F'] },

  // ---------- Chapter 2: Loops
  { ch: 1, title: 'Repeat after me', d: 1, blocks: B2,
    map: ['##########', '#S......G#', '##########'],
    hint: 'Put one "move forward" inside a "repeat" block and set the number of times.',
    sol: [['rep', 7, 'F']] },
  { ch: 1, title: 'Steps down', d: 1, blocks: B2,
    map: ['#######', '#S.####', '##..###', '###..##', '####.G#', '#######'],
    hint: 'Find the part that happens again and again: right, move, left, move.',
    sol: ['F', ['rep', 3, 'R', 'F', 'L', 'F']] },
  { ch: 1, title: 'U-turn', d: 1, blocks: B2,
    map: ['######', '#S..##', '###.##', '#G..##', '######'],
    hint: 'Move, move, turn right... and again. Pip stops as soon as it reaches the flag.',
    sol: [['rep', 3, 'F', 'F', 'R']] },
  { ch: 1, title: 'Climb the hill', d: 1, blocks: B2,
    map: ['#######', '#####G#', '####..#', '###..##', '##..###', '#S.####', '#######'],
    hint: 'Move, turn left, move, turn right. How many times?',
    sol: [['rep', 4, 'F', 'L', 'F', 'R']] },
  { ch: 1, title: 'Two loops', d: 1, blocks: B2,
    map: ['#########', '#S.....##', '######.##', '######.##', '######.##', '######G##', '#########'],
    hint: 'One loop for the top path, a turn, then another loop going down.',
    sol: [['rep', 5, 'F'], 'R', ['rep', 4, 'F']] },
  { ch: 1, title: 'Giant steps', d: 1, blocks: B2,
    map: ['#########', '#######G#', '#######.#', '#####...#', '#####.###', '###...###', '###.#####', '#S..#####', '#########'],
    hint: 'Each giant step is: move, move, turn left, move, move, turn right.',
    sol: [['rep', 3, 'F', 'F', 'L', 'F', 'F', 'R']] },

  // ---------- Chapter 3: Gems
  { ch: 2, title: 'Shiny!', d: 1, blocks: B3,
    map: ['#########', '#S*.*.*G#', '#########'],
    hint: 'Stand on a gem and use "pick up gem". A loop can do: move, pick up, move.',
    sol: [['rep', 3, 'F', 'P', 'F']] },
  { ch: 2, title: 'Gem trail', d: 1, blocks: B3,
    map: ['#######', '#S***##', '####*##', '####*##', '#G***##', '#######'],
    hint: 'A gem on every stone! Move and pick up, again and again.',
    sol: [['rep', 3, 'F', 'P'], 'R', ['rep', 3, 'F', 'P'], 'R', ['rep', 2, 'F', 'P'], 'F'] },
  { ch: 2, title: 'Stair gems', d: 1, blocks: B3,
    map: ['#######', '#S.####', '##*.###', '###*.##', '####*G#', '#######'],
    hint: 'Like the stairs from before, but grab a gem on each step.',
    sol: ['F', ['rep', 3, 'R', 'F', 'P', 'L', 'F']] },
  { ch: 2, title: 'Gem tower', d: 0, blocks: B3,
    map: ['#####', '##G##', '##*##', '##*##', '##*##', '##*##', '##*##', '##S##', '#####'],
    hint: 'Climb the tower and collect every gem on the way.',
    sol: [['rep', 5, 'F', 'P'], 'F'] },

  // ---------- Chapter 4: Loops in loops
  { ch: 3, title: 'Square dance', d: 1, blocks: B3,
    map: ['######', '#S***#', '#G##*#', '#*##*#', '#****#', '######'],
    hint: 'One side of the square is: move and pick up, 3 times, then turn right. Do that 4 times.',
    sol: [['rep', 4, ['rep', 3, 'F', 'P'], 'R']] },
  { ch: 3, title: 'Mountain stairs', d: 1, blocks: B2,
    path: [['rep', 3, ['rep', 3, 'F'], 'L', ['rep', 3, 'F'], 'R']],
    hint: 'Each big step is 3 moves, turn left, 3 moves, turn right. Use a loop inside a loop.',
    sol: [['rep', 3, ['rep', 3, 'F'], 'L', ['rep', 3, 'F'], 'R']] },
  { ch: 3, title: 'Garden rows', d: 1, blocks: B3,
    path: [['rep', 2, ['rep', 4, 'F', 'P'], 'R', 'F', 'R', ['rep', 4, 'F', 'P'], 'L', 'F', 'L']],
    hint: 'Pick a row going right, step down, pick a row going left, step down. Repeat!',
    sol: [['rep', 2, ['rep', 4, 'F', 'P'], 'R', 'F', 'R', ['rep', 4, 'F', 'P'], 'L', 'F', 'L']] },
  { ch: 3, title: 'The comb', d: 1, blocks: B3,
    path: [['rep', 3, 'L', ['rep', 3, 'F', 'P'], 'R', 'R', ['rep', 3, 'F'], 'L', 'F', 'F']],
    hint: 'Go up a tooth picking gems, turn around, come back down, then walk to the next tooth.',
    sol: [['rep', 3, 'L', ['rep', 3, 'F', 'P'], 'R', 'R', ['rep', 3, 'F'], 'L', 'F', 'F']] },

  // ---------- Chapter 5: Until & while
  { ch: 4, title: 'Until the flag', d: 1, blocks: B5,
    path: [['rep', 12, 'F']],
    hint: '"repeat until at flag" keeps going by itself. No counting needed!',
    sol: [['until', 'F']] },
  { ch: 4, title: 'Endless stairs', d: 1, blocks: B5,
    path: [['rep', 6, 'F', 'L', 'F', 'R']],
    hint: 'Put the stair pattern inside "repeat until at flag".',
    sol: [['until', 'F', 'L', 'F', 'R']] },
  { ch: 4, title: 'While the way is clear', d: 1, blocks: B5,
    path: [['rep', 5, 'F'], 'R', ['rep', 7, 'F'], 'L', ['rep', 3, 'F']],
    hint: '"repeat while path ahead" moves until a bush is in front of Pip. Then turn.',
    sol: [['while', 'ahead', 'F'], 'R', ['while', 'ahead', 'F'], 'L', ['while', 'ahead', 'F']] },
  { ch: 4, title: 'Corner to corner', d: 0, blocks: B5,
    path: [['rep', 4, 'F'], 'L', ['rep', 6, 'F'], 'L', ['rep', 2, 'F'], 'R', ['rep', 5, 'F']],
    hint: 'Use "repeat while path ahead" for every straight part.',
    sol: [['while', 'ahead', 'F'], 'L', ['while', 'ahead', 'F'], 'L', ['while', 'ahead', 'F'], 'R', ['while', 'ahead', 'F']] },
  { ch: 4, title: 'Gem tunnel', d: 1, blocks: B5,
    path: [['rep', 9, 'F', 'P'], 'F'],
    hint: 'Move and pick up, until you reach the flag.',
    sol: [['until', 'F', 'P']] },

  // ---------- Chapter 6: If
  { ch: 5, title: 'Left turns only', d: 1, blocks: B6,
    path: ['F', 'F', 'F', 'L', 'F', 'F', 'F', 'F', 'L', 'F', 'F', 'F', 'F', 'F', 'L', 'F', 'F'],
    hint: 'Inside "repeat until at flag": move forward, then IF there is a path to the left, turn left.',
    sol: [['until', 'F', ['if', 'left', ['L']]]] },
  { ch: 5, title: 'Look right', d: 1, blocks: B6,
    path: ['F', 'F', 'R', 'F', 'F', 'F', 'L', 'F', 'F', 'R', 'F', 'F', 'F', 'F', 'R', 'F', 'L', 'F', 'F', 'F'],
    hint: 'Same idea, but this path needs a right turn AND a left turn. Two if blocks!',
    sol: [['until', 'F', ['if', 'left', ['L']], ['if', 'right', ['R']]]] },
  { ch: 5, title: 'Winding road', d: 0, blocks: B6,
    path: ['F', 'F', 'R', 'F', 'F', 'F', 'L', 'F', 'F', 'L', 'F', 'F', 'F', 'R', 'F', 'F', 'F', 'F', 'R', 'F', 'F', 'L', 'F', 'F', 'F'],
    hint: 'Check left and right before every step.',
    sol: [['until', ['if', 'left', ['L']], ['if', 'right', ['R']], 'F']] },
  { ch: 5, title: 'Gems here and there', d: 1, blocks: B6,
    path: ['F', 'F', 'P', 'F', 'P', 'F', 'F', 'F', 'P', 'F', 'F', 'P', 'F', 'F', 'F', 'P', 'F'],
    hint: 'Not every stone has a gem. Use "if gem here" to pick up only when there is one.',
    sol: [['until', 'F', ['if', 'gem', ['P']]]] },
  { ch: 5, title: 'Treasure road', d: 1, blocks: B6,
    path: ['F', 'P', 'F', 'F', 'L', 'F', 'P', 'F', 'F', 'R', 'F', 'F', 'P', 'F', 'R', 'F', 'P', 'F', 'F', 'F', 'L', 'F', 'P', 'F', 'F'],
    hint: 'Move, pick up if there is a gem, then turn if you need to.',
    sol: [['until', 'F', ['if', 'gem', ['P']], ['if', 'left', ['L']], ['if', 'right', ['R']]]] },

  // ---------- Chapter 7: If / else
  { ch: 6, title: 'This or that', d: 1, blocks: B7,
    path: ['F', 'F', 'F', 'R', 'F', 'F', 'R', 'F', 'F', 'F', 'F', 'L', 'F', 'F', 'L', 'F', 'F', 'F', 'R', 'F'],
    hint: 'IF there is a path ahead, move. ELSE look for a way to turn.',
    sol: [['until', ['if', 'ahead', ['F'], [['if', 'left', ['L'], ['R']]]]]] },
  { ch: 6, title: 'Hold the left wall', d: 1, blocks: B7,
    map: ['###########', '#S..#.....#', '###.#.###.#', '#...#...#.#', '#.#####.#.#', '#.....#.#.#', '#####.#.#.#', '#.....#...#', '#.#######.#', '#........G#', '###########'],
    hint: 'Maze trick: always keep a hand on the wall to your LEFT. If there is a path left, turn left and move. Else if the way ahead is clear, move. Else turn right.',
    sol: [['until', ['if', 'left', ['L', 'F'], [['if', 'ahead', ['F'], ['R']]]]]] },
  { ch: 6, title: 'Hold the right wall', d: 2, blocks: B7,
    map: ['###########', '#S#.......#', '#.#.#####.#', '#.#.#...#.#', '#...#.#.#.#', '###.#.#...#', '#...#.#####', '#.###.....#', '#...#####.#', '###......G#', '###########'],
    hint: 'This time, keep your hand on the RIGHT wall.',
    sol: [['until', ['if', 'right', ['R', 'F'], [['if', 'ahead', ['F'], ['L']]]]]] },
  { ch: 6, title: 'Maze of gems', d: 1, blocks: B7,
    map: ['###########', '#S...#....#', '#.###.#.#.#', '#.*.#.#.#.#', '###.#...#.#', '#*..###.#.#', '#.#...#.#.#', '#.###.#...#', '#..*..###.#', '#*###.*..G#', '###########'],
    hint: 'Follow a wall like before, and pick up a gem whenever you stand on one.',
    sol: [['until', ['if', 'gem', ['P']], ['if', 'right', ['R', 'F'], [['if', 'ahead', ['F'], ['L']]]]]] },

  // ---------- Chapter 8: Magic spells (functions)
  { ch: 7, title: 'Your first spell', d: 1, blocks: B8,
    path: [['rep', 3, 'F', 'P'], 'L', ['rep', 3, 'F', 'P'], 'R', ['rep', 3, 'F', 'P'], 'F'],
    hint: 'Put "move, pick up" three times inside the magic spell block. Then cast the spell where you need it.',
    spell: [['rep', 3, 'F', 'P']],
    sol: ['C', 'L', 'C', 'R', 'C', 'F'] },
  { ch: 7, title: 'Flower power', d: 1, blocks: B8,
    path: ['F', 'F', ['rep', 4, 'F', 'P', 'R', 'R', 'F', 'R'], 'F', 'F', 'F', ['rep', 4, 'F', 'P', 'R', 'R', 'F', 'R'], 'F', 'F', 'F', ['rep', 4, 'F', 'P', 'R', 'R', 'F', 'R'], 'F', 'F'],
    hint: 'Each flower has 4 gem petals. Make a spell that picks all 4 petals and comes back to the middle.',
    spell: [['rep', 4, 'F', 'P', 'R', 'R', 'F', 'R']],
    sol: ['F', 'F', ['rep', 2, 'C', 'F', 'F', 'F'], 'C', 'F', 'F'] },
  { ch: 7, title: 'Stair spell', d: 1, blocks: B8,
    path: [['rep', 3, 'F', 'L', 'F', 'R'], ['rep', 4, 'F'], ['rep', 3, 'F', 'R', 'F', 'L'], ['rep', 3, 'F', 'L', 'F', 'R'], 'F'],
    hint: 'Up the stairs, along, down the stairs, and up again. A spell for "one stair up" saves blocks.',
    spell: ['F', 'L', 'F', 'R'],
    sol: [['rep', 3, 'C'], ['rep', 4, 'F'], ['rep', 3, 'F', 'R', 'F', 'L'], ['rep', 3, 'C'], 'F'] },
  { ch: 7, title: 'Flower field', d: 1, blocks: B8,
    path: ['F', 'F', ['rep', 4, 'F', 'P', 'R', 'R', 'F', 'R'], 'F', 'F', 'F', ['rep', 4, 'F', 'P', 'R', 'R', 'F', 'R'], 'R', 'F', 'F', 'F', ['rep', 4, 'F', 'P', 'R', 'R', 'F', 'R'], 'R', 'F', 'F', 'F', ['rep', 4, 'F', 'P', 'R', 'R', 'F', 'R'], 'F', 'F'],
    hint: 'Four flowers in a square. Use your flower spell at each one.',
    spell: [['rep', 4, 'F', 'P', 'R', 'R', 'F', 'R']],
    sol: ['F', 'F', 'C', 'F', 'F', 'F', 'C', ['rep', 2, 'R', 'F', 'F', 'F', 'C'], 'F', 'F'] },
  { ch: 7, title: 'Gem rows', d: 1, blocks: B8,
    path: [['rep', 3, ['rep', 4, 'F', 'P'], 'R', 'F', 'R', ['rep', 4, 'F', 'P'], 'L', 'F', 'L'], ['rep', 4, 'F']],
    hint: 'A spell for "one row of 4 gems" is used twice in every lap.',
    spell: [['rep', 4, 'F', 'P']],
    sol: [['rep', 3, 'C', 'R', 'F', 'R', 'C', 'L', 'F', 'L'], ['rep', 4, 'F']] },
  { ch: 7, title: 'Grand finale', d: 1, blocks: B8,
    path: [['rep', 2, 'F', 'F', ['rep', 4, 'F', 'P', 'R', 'R', 'F', 'R'], 'F', 'L', 'F', 'R'], ['rep', 3, 'F', 'P'], 'R', 'F', 'F', ['rep', 4, 'F', 'P', 'R', 'R', 'F', 'R'], 'F', 'F'],
    hint: 'Everything you know: loops, gems and spells. You can do it!',
    spell: [['rep', 4, 'F', 'P', 'R', 'R', 'F', 'R']],
    sol: [['rep', 2, 'F', 'F', 'C', 'F', 'L', 'F', 'R'], ['rep', 3, 'F', 'P'], 'R', 'F', 'F', 'C', 'F', 'F'] },
];

// Fill in maps, compiled solutions and the best block count.
LEVELS.forEach((lv, i) => {
  lv.n = i + 1;
  if (!lv.map) lv.map = carve(prog(lv.path), lv.d);
  lv.solP = prog(lv.sol);
  lv.spellP = lv.spell ? prog(lv.spell) : null;
  lv.par = countBlocks(lv.solP) + (lv.spellP ? 1 + countBlocks(lv.spellP) : 0);
});

function parseMap(rows) {
  const m = { h: rows.length, w: rows[0].length, gems: [], rows };
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === 'S') m.start = [r, c];
    if (ch === 'G') m.goal = [r, c];
    if (ch === '*') m.gems.push(r + ',' + c);
  }));
  return m;
}

// Run a program. Returns {events, result}. Each event is something the screen shows.
function run(level, main, spell) {
  const m = parseMap(level.map);
  let [r, c] = m.start, d = level.d;
  const gems = new Set(m.gems);
  const ev = [];
  let ops = 0, moves = 0;
  const STOP = {};
  let result = null;
  const open = (rr, cc) => rr >= 0 && cc >= 0 && rr < m.h && cc < m.w && m.rows[rr][cc] !== '#';
  const look = dd => open(r + DIRS[dd][0], c + DIRS[dd][1]);
  const atGoal = () => r === m.goal[0] && c === m.goal[1];
  const test = cond => cond === 'ahead' ? look(d) : cond === 'left' ? look((d + 3) % 4)
    : cond === 'right' ? look((d + 1) % 4) : cond === 'gem' ? gems.has(r + ',' + c) : atGoal();
  const finish = res => { result = res; throw STOP; };
  const tick = () => { if (++ops > 20000) finish('loop'); };
  const exec = (list, depth) => {
    if (depth > 40) finish('loop');
    for (const x of list) {
      tick();
      ev.push({ a: 'hl', id: x.id });
      if (x.t === 'F') {
        const nr = r + DIRS[d][0], nc = c + DIRS[d][1];
        if (!open(nr, nc)) { ev.push({ a: 'bump', r, c, d }); finish('crash'); }
        r = nr; c = nc;
        ev.push({ a: 'move', r, c, d });
        if (++moves > 600) finish('loop');
        if (atGoal() && gems.size === 0) finish('win');
      } else if (x.t === 'L' || x.t === 'R') {
        d = (d + (x.t === 'L' ? 3 : 1)) % 4;
        ev.push({ a: 'turn', r, c, d, dir: x.t });
      } else if (x.t === 'P') {
        const k = r + ',' + c;
        if (!gems.has(k)) { ev.push({ a: 'nogem', r, c, d }); finish('nogem'); }
        gems.delete(k);
        ev.push({ a: 'pick', key: k });
        if (atGoal() && gems.size === 0) finish('win');
      } else if (x.t === 'C') {
        if (spell) exec(spell, depth + 1);
      } else if (x.t === 'rep') {
        for (let i = 0; i < x.n; i++) exec(x.body, depth + 1);
      } else if (x.t === 'until') {
        while (!atGoal()) { tick(); exec(x.body, depth + 1); }
      } else if (x.t === 'while') {
        while (test(x.cond)) { tick(); exec(x.body, depth + 1); }
      } else if (x.t === 'if') {
        if (test(x.cond)) exec(x.body, depth + 1);
        else if (x.els) exec(x.els, depth + 1);
      }
    }
  };
  try {
    exec(main, 0);
    result = atGoal() ? (gems.size ? 'missed' : 'win') : 'short';
  } catch (e) {
    if (e !== STOP) throw e;
  }
  return { events: ev, result, gemsLeft: gems.size };
}

if (typeof module !== 'undefined') module.exports = { LEVELS, CHAPTERS, run, prog, countBlocks, parseMap };
