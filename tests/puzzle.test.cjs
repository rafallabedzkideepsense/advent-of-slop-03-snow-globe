const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

// Read the browser script in an isolated realm without adding a test API to the game.
const source = readFileSync(join(__dirname, "..", "puzzle.js"), "utf8");
const { BOARDS, makeBoard, slide, shortestRoute } = runInNewContext(
  source + "\n({ BOARDS, makeBoard, slide, shortestRoute })",
);

function start(board) {
  return { position: board.start, mask: 0, won: false };
}

test("the fish can pass through a locked exit and stops at an open one", () => {
  const board = makeBoard({ map: ["SEoo.", "..o.."] });
  const pastExit = slide(board, start(board), "right");
  assert.equal(pastExit.position, 4);
  assert.equal(pastExit.mask, 3);
  assert.equal(pastExit.won, false);
  const openExit = slide(board, { ...pastExit, mask: 7 }, "left");
  assert.equal(openExit.position, 1);
  assert.equal(openExit.won, true);
});

test("a wall stops a slide and the starting state is reusable", () => {
  const board = makeBoard({ map: ["So#E."] });
  const initial = start(board);
  const after = slide(board, initial, "right");
  assert.equal(after.position, 1);
  assert.equal(after.mask, 1);
  assert.equal(slide(board, after, "right").position, 1);
  assert.equal(initial.position, 0);
  assert.equal(initial.mask, 0);
});

test("all authored boards have a solvable route with increasing difficulty", () => {
  const lengths = BOARDS.map(data => {
    const board = makeBoard(data);
    assert.equal(board.buttons.length, 3);
    const initial = start(board);
    const route = shortestRoute(board, initial);
    const final = route.reduce((state, direction) => slide(board, state, direction), initial);
    assert.equal(final.won, true, board.name);
    return route.length;
  });
  assert.deepEqual([...lengths], [5, 9, 13]);
});

test("a hint can report an unreachable exit", () => {
  const board = makeBoard({ map: ["So#Eo"] });
  assert.equal(shortestRoute(board, start(board)), null);
});
