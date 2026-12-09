import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../src/game.js";
import type { MysteryContent } from "../src/types.js";

const content: MysteryContent = {
  title: "The Missing Heirloom",
  startingRoomId: "foyer",
  rooms: [
    {
      id: "foyer",
      name: "Foyer",
      description: "A quiet entrance hall.",
      exits: {},
      itemIds: [],
      clueIds: [],
      puzzleIds: [],
      choiceIds: [],
    },
  ],
  items: [],
  clues: [],
  puzzles: [],
  choices: [],
  endings: [],
};

describe("createInitialGameState", () => {
  it("creates an empty state and marks the starting room visited", () => {
    expect(createInitialGameState(content)).toEqual({
      currentRoomId: "foyer",
      inventoryItemIds: [],
      discoveredClueIds: [],
      solvedPuzzleIds: [],
      chosenChoiceIds: [],
      visitedRoomIds: ["foyer"],
      storyFlags: [],
      status: "in-progress",
    });
  });

  it("throws a descriptive error when the starting room is missing", () => {
    expect(() =>
      createInitialGameState({ ...content, startingRoomId: "missing" }),
    ).toThrow('Starting room "missing" does not exist in mystery "The Missing Heirloom".');
  });
});
