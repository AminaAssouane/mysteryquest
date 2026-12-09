import { describe, expect, it } from "vitest";
import {
  addItemToInventory,
  createInitialGameState,
  examineItem,
  movePlayer,
  moveToRoom,
  removeItemFromInventory,
  takeItem,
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
      exits: { north: "library" },
      itemIds: ["brass-key"],
      clueIds: [],
      puzzleIds: [],
      choiceIds: [],
    },
    {
      id: "library",
      name: "Library",
      description: "A quiet library.",
      exits: { south: "foyer" },
      itemIds: ["silver-watch"],
      clueIds: [],
      puzzleIds: [],
      choiceIds: [],
    },
  ],
  items: [
    {
      id: "brass-key",
      name: "Brass Key",
      description: "A small key with a worn handle.",
    },
    {
      id: "silver-watch",
      name: "Silver Watch",
      description: "An ornate pocket watch stopped at midnight.",
    },
  ],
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

  describe("removeItemFromInventory", () => {
    it("removes the specified item without mutating the original state", () => {
      const state = {
        ...createInitialGameState(content),
        inventoryItemIds: ["brass-key", "old-letter"],
      };

      const nextState = removeItemFromInventory(state, "brass-key");

      expect(nextState.inventoryItemIds).toEqual(["old-letter"]);
      expect(nextState).not.toBe(state);
      expect(state.inventoryItemIds).toEqual(["brass-key", "old-letter"]);
    });

    it("leaves the inventory unchanged when the item is absent", () => {
      const state = {
        ...createInitialGameState(content),
        inventoryItemIds: ["old-letter"],
      };

      const nextState = removeItemFromInventory(state, "brass-key");

      expect(nextState.inventoryItemIds).toBe(state.inventoryItemIds);
      expect(state.inventoryItemIds).toEqual(["old-letter"]);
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

describe("movePlayer", () => {
    it("moves to the exit and records the destination room", () => {
      const state = createInitialGameState(content);

      const result = movePlayer(content, state, "north");

      expect(result.messages).toEqual(["You move north."]);
      expect(result.state).toEqual({
        ...state,
        currentRoomId: "library",
        visitedRoomIds: ["foyer", "library"],
      });
      expect(state.currentRoomId).toBe("foyer");
    });

    it("preserves state when there is no exit in the requested direction", () => {
      const state = createInitialGameState(content);

      const result = movePlayer(content, state, "west");

      expect(result.messages).toEqual(["There is no exit to the west."]);
      expect(result.state).toBe(state);
    });

    it("rejects movement after the game is completed", () => {
      const state = {
        ...createInitialGameState(content),
        status: "completed" as const,
      };

      const result = movePlayer(content, state, "north");

      expect(result.messages).toEqual(["The game is complete; you cannot move."]);
      expect(result.state).toBe(state);
    });

    it("does not add an already visited destination again", () => {
      const state = {
        ...createInitialGameState(content),
        currentRoomId: "library",
        visitedRoomIds: ["foyer", "library"],
      };

      const result = movePlayer(content, state, "south");

      expect(result.state.visitedRoomIds).toEqual(["foyer", "library"]);
    });
});

describe("takeItem", () => {
  it("adds an item in the current room without mutating state", () => {
    const state = createInitialGameState(content);

    const result = takeItem(content, state, "brass-key");

    expect(result.messages).toEqual(["You picked up Brass Key."]);
    expect(result.state.inventoryItemIds).toEqual(["brass-key"]);
    expect(result.state).not.toBe(state);
    expect(state.inventoryItemIds).toEqual([]);
  });

  it("rejects an item that does not exist", () => {
    const state = createInitialGameState(content);

    const result = takeItem(content, state, "missing-item");

    expect(result.messages).toEqual(['Item "missing-item" does not exist.']);
    expect(result.state).toBe(state);
  });

  it("rejects an item that is not in the current room", () => {
    const state = createInitialGameState(content);

    const result = takeItem(content, state, "silver-watch");

    expect(result.messages).toEqual(["Silver Watch is not in this room."]);
    expect(result.state).toBe(state);
  });

  it("rejects an item already in the inventory", () => {
    const state = {
      ...createInitialGameState(content),
      inventoryItemIds: ["brass-key"],
    };

    const result = takeItem(content, state, "brass-key");

    expect(result.messages).toEqual(["You already have Brass Key."]);
    expect(result.state).toBe(state);
  });

  it("rejects taking items after the game is completed", () => {
    const state = {
      ...createInitialGameState(content),
      status: "completed" as const,
    };

    const result = takeItem(content, state, "brass-key");

    expect(result.messages).toEqual([
      "The game is complete; you cannot take items.",
    ]);
    expect(result.state).toBe(state);
  });
});

describe("examineItem", () => {
  it("returns an item's name and description without changing state", () => {
    const state = createInitialGameState(content);

    const result = examineItem(content, state, "brass-key");

    expect(result.messages).toEqual([
      "Brass Key: A small key with a worn handle.",
    ]);
    expect(result.state).toBe(state);
  });

  it("rejects an item that does not exist", () => {
    const state = createInitialGameState(content);

    const result = examineItem(content, state, "missing-item");

    expect(result.messages).toEqual(['Item "missing-item" does not exist.']);
    expect(result.state).toBe(state);
  });

  it("rejects examination after the game is completed", () => {
    const state = {
      ...createInitialGameState(content),
      status: "completed" as const,
    };

    const result = examineItem(content, state, "brass-key");

    expect(result.messages).toEqual([
      "The game is complete; you cannot examine items.",
    ]);
    expect(result.state).toBe(state);
  });
});
