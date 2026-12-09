# MysteryQuest

MysteryQuest is a small, text-based mystery game built with TypeScript and
Node.js. Explore rooms, collect clues, solve item-based puzzles, and make a
choice that determines the ending.

## Requirements

- Node.js and npm

## Install and run

```sh
npm install
npm start
```

`npm start` builds the TypeScript source and then starts the game. For
development, use `npm run dev` to run the TypeScript entry point directly.

## Commands

- `look` — describe the current room and list exits, available items, clues,
  and puzzles
- `north`, `south`, `east`, `west` — move through an available exit
- `take <item>` — pick up an item
- `examine <item or clue>` — read an item's or clue's description
- `use <item> on <puzzle>` — use an inventory item to solve a puzzle
- `choose <choice>` — make an available story choice
- `inventory` — list carried items
- `quit` — leave the game

Item, puzzle, and choice names or IDs can be used. For example, a playthrough
can begin with:

```text
take Brass key
use Brass key on Locked writing desk drawer
north
use Brass key on Locked display case
choose Confront the butler
```

The current version has one mystery and does not save progress between runs.

## Development checks

```sh
npm test
npm run typecheck
npm run build
```
