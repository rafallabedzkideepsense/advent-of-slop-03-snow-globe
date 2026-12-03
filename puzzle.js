"use strict";

const DIRECTIONS = {
  up: [0, -1],
  left: [-1, 0],
  down: [0, 1],
  right: [1, 0],
};

const BOARDS = [
  {
    name: "Old Town",
    description: "A quiet square to find your fins.",
    map: [
      "..E..o.",
      "..S....",
      ".....o.",
      ".....o.",
      "....#..",
      "......#",
      ".#..###",
    ],
  },
  {
    name: "Frozen Vistula",
    description: "Use the ice to stop midstream.",
    map: [
      ".......",
      ".#.....",
      "..E..#.",
      "#.o...#",
      "#.S.#..",
      "..#...o",
      ".##..o.",
    ],
  },
  {
    name: "Midnight Warsaw",
    description: "The last three buttons are scattered across the city.",
    map: [
      "#S.#...",
      "..o.#o.",
      ".E.#..#",
      "#....##",
      "..#..#.",
      ".o.....",
      ".####..",
    ],
  },
];

function makeBoard({ name, description, map }) {
  const cells = map.join("");
  const buttons = Array.from(cells.matchAll(/o/g), match => match.index);
  return {
    name,
    description,
    width: map[0].length,
    height: map.length,
    cells,
    start: cells.indexOf("S"),
    exit: cells.indexOf("E"),
    buttons,
    fullMask: (1 << buttons.length) - 1,
  };
}

function slide(board, state, direction) {
  const [dx, dy] = DIRECTIONS[direction];
  let x = state.position % board.width;
  let y = Math.floor(state.position / board.width);
  let { position, mask } = state;
  let won = false;

  while (!won) {
    const nextX = x + dx;
    const nextY = y + dy;
    const next = nextY * board.width + nextX;
    if (nextX < 0 || nextY < 0 || nextX >= board.width || nextY >= board.height || board.cells[next] === "#") break;

    x = nextX;
    y = nextY;
    position = next;
    const button = board.buttons.indexOf(position);
    if (button !== -1) mask |= 1 << button;
    won = position === board.exit && mask === board.fullMask;
  }
  return { position, mask, won };
}

function shortestRoute(board, startingState) {
  const key = state => state.position + state.mask * board.cells.length;
  const visited = new Set([key(startingState)]);
  const nodes = [{ state: startingState, route: [] }];

  for (const { state, route } of nodes) {
    for (const direction of Object.keys(DIRECTIONS)) {
      const next = slide(board, state, direction);
      if (next.won) return [...route, direction];
      if (visited.has(key(next))) continue;
      visited.add(key(next));
      nodes.push({ state: next, route: [...route, direction] });
    }
  }
  return null;
}
