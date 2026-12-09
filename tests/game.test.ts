import { describe, expect, it } from "vitest";
import {
  addItemToInventory,
  createInitialGameState,
  moveToRoom,
} from "../src/game.js";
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

  describe("addItemToInventory", () => {
    it("adds the item without mutating the original state", () => {
      const initialState = createInitialGameState(content);
      const nextState = addItemToInventory(initialState, "brass-key");

      expect(nextState.inventoryItemIds).toEqual(["brass-key"]);
      expect(nextState).not.toBe(initialState);
      expect(initialState.inventoryItemIds).toEqual([]);
    });

    it("does not add an item that is already in the inventory", () => {
      const state = {
        ...createInitialGameState(content),
        inventoryItemIds: ["brass-key"],
      };

      expect(addItemToInventory(state, "brass-key").inventoryItemIds).toEqual([
        "brass-key",
      ]);
    });
  });

  describe("moveToRoom", () => {
    it("returns an updated state without mutating the original", () => {
      const initialState = createInitialGameState(content);
      const nextState = moveToRoom(initialState, "library");

      expect(nextState).toEqual({
        ...initialState,
        currentRoomId: "library",
        visitedRoomIds: ["foyer", "library"],
      });
      expect(nextState).not.toBe(initialState);
      expect(initialState.currentRoomId).toBe("foyer");
      expect(initialState.visitedRoomIds).toEqual(["foyer"]);
    });

    it("does not add a room to the visited list twice", () => {
      const state = {
        ...createInitialGameState(content),
        currentRoomId: "library",
        visitedRoomIds: ["foyer", "library"],
      };

      expect(moveToRoom(state, "library").visitedRoomIds).toEqual([
        "foyer",
        "library",
      ]);
    });
  });

  it("throws a descriptive error when the starting room is missing", () => {
    expect(() =>
      createInitialGameState({ ...content, startingRoomId: "missing" }),
    ).toThrow('Starting room "missing" does not exist in mystery "The Missing Heirloom".');
  });
});
