# Pip's Path

A block coding game for kids, around 10 years old. You drag and snap code blocks together to guide Pip the robot through a garden, pick up gems and reach the flag.

## How to play

Open `index.html` in a web browser. It needs no build step and no internet connection.

1. Drag blocks from the left into the code area, under **when Run is pressed**.
2. Press **Run** and watch Pip follow your program.
3. Use fewer blocks to earn up to 3 stars.

## 40 levels in 8 chapters

| Chapter | Teaches | Levels |
|---|---|---|
| 1. First steps | Moves and turns in order | 1–6 |
| 2. Loops | `repeat N times` | 7–12 |
| 3. Gems | `pick up gem` | 13–16 |
| 4. Loops in loops | A repeat block inside another | 17–20 |
| 5. Until & while | `repeat until at flag`, `repeat while path ahead` | 21–25 |
| 6. If | `if path to the left`, `if gem here` | 26–30 |
| 7. If / else | Two choices, then solving mazes by following a wall | 31–34 |
| 8. Magic spells | Functions: define a spell once, cast it many times | 35–40 |

Progress and programs are saved in the browser (localStorage).

## Files

- `index.html`: the page, the block definitions and the animation
- `game.js`: levels and the game engine (no DOM, so it runs in Node too)
- `blockly.min.js`: [Blockly](https://github.com/google/blockly) 12.5.1, Apache License 2.0
- `test-levels.js`: checks that every level can be solved with its reference solution

```sh
node test-levels.js   # should end with "bad 0"
```

## Adding a level

Add an entry to `LEVELS` in `game.js`. Give either a `map` (rows of `#` bush, `.` path, `S` start, `G` flag, `*` gem) or a `path`: a straight-line program that carves the map for you. `sol` is the reference solution, used for the test and for the "best possible" block count.

## License

The game code is under the MIT License. Blockly (`blockly.min.js`) is © Google LLC, under the Apache License 2.0.
