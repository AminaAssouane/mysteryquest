import { describe, expect, it } from "vitest";
import {
  addItemToInventory,
  createInitialGameState,
  discoverClue,
  examineItem,
  executeCommand,
  getAvailableEndings,
  makeChoice,
  movePlayer,
  moveToRoom,
  removeItemFromInventory,
  solvePuzzle,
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
      clueIds: ["torn-note"],
      puzzleIds: ["locked-desk"],
      choiceIds: ["truth-choice", "search-choice"],
    },
    {
      id: "library",
      name: "Library",
      description: "A quiet library.",
      exits: { south: "foyer" },
      itemIds: ["silver-watch"],
      clueIds: ["hidden-letter"],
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
  clues: [
    {
      id: "torn-note",
      name: "Torn Note",
      description: "A note with the words 'look beneath the desk'.",
    },
    {
      id: "hidden-letter",
      name: "Hidden Letter",
      description: "A letter revealing the heirloom's hiding place.",
    },
  ],
  puzzles: [
    {
      id: "locked-desk",
      roomId: "foyer",
      description: "The locked desk",
      requiredItemId: "brass-key",
      rewardClueIds: ["hidden-letter", "torn-note"],
      successMessage: "The desk clicks open.",
    },
  ],
  choices: [
    {
      id: "truth-choice",
      roomId: "foyer",
      text: "Confront the suspect",
      requiredClueIds: ["torn-note"],
      requiredItemIds: ["brass-key"],
      outcome: "You confront the suspect with the evidence.",
      flagsToSet: ["truth-known", "existing-flag", "truth-known"],
      endingId: "truth-ending",
    },
    {
      id: "search-choice",
      roomId: "foyer",
      text: "Search the foyer",
      requiredClueIds: [],
      requiredItemIds: [],
      outcome: "You begin searching the foyer.",
      flagsToSet: ["search-started"],
    },
  ],
  endings: [
    {
      id: "truth-ending",
      title: "The Truth Revealed",
      description: "The mystery is solved.",
      requiredFlags: ["truth-known"],
    },
    {
      id: "secret-ending",
      title: "A Hidden Ending",
      description: "A secret path is uncovered.",
      requiredFlags: ["secret-known"],
    },
  ],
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

describe("discoverClue", () => {
  it("adds a clue from the current room without mutating state", () => {
    const state = createInitialGameState(content);

    const result = discoverClue(content, state, "torn-note");

    expect(result.messages).toEqual(["You discovered the clue: Torn Note."]);
    expect(result.state.discoveredClueIds).toEqual(["torn-note"]);
    expect(result.state).not.toBe(state);
    expect(state.discoveredClueIds).toEqual([]);
  });

  it("rejects a clue that does not exist", () => {
    const state = createInitialGameState(content);

    const result = discoverClue(content, state, "missing-clue");

    expect(result.messages).toEqual(['Clue "missing-clue" does not exist.']);
    expect(result.state).toBe(state);
  });

  it("rejects a clue that is not in the current room", () => {
    const state = createInitialGameState(content);

    const result = discoverClue(content, state, "hidden-letter");

    expect(result.messages).toEqual(["Hidden Letter is not in this room."]);
    expect(result.state).toBe(state);
  });

  it("prevents discovering the same clue twice", () => {
    const state = {
      ...createInitialGameState(content),
      discoveredClueIds: ["torn-note"],
    };

    const result = discoverClue(content, state, "torn-note");

    expect(result.messages).toEqual([
      "You have already discovered Torn Note.",
    ]);
    expect(result.state).toBe(state);
  });

  it("rejects clue discovery after the game is completed", () => {
    const state = {
      ...createInitialGameState(content),
      status: "completed" as const,
    };

    const result = discoverClue(content, state, "torn-note");

    expect(result.messages).toEqual([
      "The game is complete; you cannot discover clues.",
    ]);
    expect(result.state).toBe(state);
  });
});

describe("solvePuzzle", () => {
  it("solves a puzzle and adds reward clues without duplicates", () => {
    const state = {
      ...createInitialGameState(content),
      inventoryItemIds: ["brass-key"],
      discoveredClueIds: ["torn-note"],
    };

    const result = solvePuzzle(content, state, "locked-desk");

    expect(result.messages).toEqual(["The desk clicks open."]);
    expect(result.state.solvedPuzzleIds).toEqual(["locked-desk"]);
    expect(result.state.discoveredClueIds).toEqual([
      "torn-note",
      "hidden-letter",
    ]);
    expect(result.state).not.toBe(state);
    expect(state.solvedPuzzleIds).toEqual([]);
  });

  it("rejects a puzzle that does not exist", () => {
    const state = createInitialGameState(content);

    const result = solvePuzzle(content, state, "missing-puzzle");

    expect(result.messages).toEqual(['Puzzle "missing-puzzle" does not exist.']);
    expect(result.state).toBe(state);
  });

  it("rejects a puzzle outside the current room", () => {
    const state = {
      ...createInitialGameState(content),
      currentRoomId: "library",
    };

    const result = solvePuzzle(content, state, "locked-desk");

    expect(result.messages).toEqual(["The locked desk is not in this room."]);
    expect(result.state).toBe(state);
  });

  it("requires the puzzle's item in the inventory", () => {
    const state = createInitialGameState(content);

    const result = solvePuzzle(content, state, "locked-desk");

    expect(result.messages).toEqual([
      'You need item "brass-key" to solve this puzzle.',
    ]);
    expect(result.state).toBe(state);
  });

  it("prevents solving a puzzle twice", () => {
    const state = {
      ...createInitialGameState(content),
      inventoryItemIds: ["brass-key"],
      solvedPuzzleIds: ["locked-desk"],
    };

    const result = solvePuzzle(content, state, "locked-desk");

    expect(result.messages).toEqual(["You have already solved this puzzle."]);
    expect(result.state).toBe(state);
  });

  it("rejects puzzle solving after the game is completed", () => {
    const state = {
      ...createInitialGameState(content),
      status: "completed" as const,
    };

    const result = solvePuzzle(content, state, "locked-desk");

    expect(result.messages).toEqual([
      "The game is complete; you cannot solve puzzles.",
    ]);
    expect(result.state).toBe(state);
  });
});

describe("makeChoice", () => {
  it("applies a valid choice and completes its satisfied ending immutably", () => {
    const state = {
      ...createInitialGameState(content),
      inventoryItemIds: ["brass-key"],
      discoveredClueIds: ["torn-note"],
      storyFlags: ["existing-flag"],
    };

    const result = makeChoice(content, state, "truth-choice");

    expect(result.messages).toEqual([
      "You confront the suspect with the evidence.",
    ]);
    expect(result.state.chosenChoiceIds).toEqual(["truth-choice"]);
    expect(result.state.storyFlags).toEqual(["existing-flag", "truth-known"]);
    expect(result.state.status).toBe("completed");
    expect(result.state.endingId).toBe("truth-ending");
    expect(state.chosenChoiceIds).toEqual([]);
    expect(state.status).toBe("in-progress");
  });

  it("rejects an unknown choice without changing state", () => {
    const state = createInitialGameState(content);

    const result = makeChoice(content, state, "missing-choice");

    expect(result.messages).toEqual(['Choice "missing-choice" does not exist.']);
    expect(result.state).toBe(state);
  });

  it("applies a valid choice without an ending and adds its story flag", () => {
    const state = createInitialGameState(content);

    const result = makeChoice(content, state, "search-choice");

    expect(result.messages).toEqual(["You begin searching the foyer."]);
    expect(result.state.chosenChoiceIds).toEqual(["search-choice"]);
    expect(result.state.storyFlags).toEqual(["search-started"]);
    expect(result.state.status).toBe("in-progress");
    expect(result.state.endingId).toBeUndefined();
  });

  it("rejects a choice that belongs to another room", () => {
    const state = {
      ...createInitialGameState(content),
      currentRoomId: "library",
    };

    const result = makeChoice(content, state, "truth-choice");

    expect(result.messages).toEqual([
      "Confront the suspect is not available in this room.",
    ]);
    expect(result.state).toBe(state);
  });

  it("reports missing clues and items without changing state", () => {
    const state = createInitialGameState(content);

    const result = makeChoice(content, state, "truth-choice");

    expect(result.messages).toEqual([
      "You need these clues first: torn-note.",
      "You need these items first: brass-key.",
    ]);
    expect(result.state).toBe(state);
  });

  it("prevents selecting the same choice twice", () => {
    const state = {
      ...createInitialGameState(content),
      chosenChoiceIds: ["truth-choice"],
    };

    const result = makeChoice(content, state, "truth-choice");

    expect(result.messages).toEqual(["You have already made this choice."]);
    expect(result.state).toBe(state);
  });

  it("rejects choices after the game is completed", () => {
    const state = {
      ...createInitialGameState(content),
      status: "completed" as const,
    };

    const result = makeChoice(content, state, "truth-choice");

    expect(result.messages).toEqual([
      "The game is complete; you cannot make choices.",
    ]);
    expect(result.state).toBe(state);
  });

  it("rejects a choice when its ending is missing", () => {
    const contentWithMissingEnding: MysteryContent = {
      ...content,
      choices: content.choices.map((choice) => ({
        ...choice,
        endingId: "missing-ending",
      })),
    };
    const state = {
      ...createInitialGameState(content),
      inventoryItemIds: ["brass-key"],
      discoveredClueIds: ["torn-note"],
    };

    const result = makeChoice(
      contentWithMissingEnding,
      state,
      "truth-choice",
    );

    expect(result.messages).toEqual(['Ending "missing-ending" does not exist.']);
    expect(result.state).toBe(state);
  });

  it("does not apply a choice when its ending flags are unmet", () => {
    const contentWithUnmetEnding: MysteryContent = {
      ...content,
      choices: content.choices.map((choice) => ({
        ...choice,
        flagsToSet: [],
      })),
    };
    const state = {
      ...createInitialGameState(content),
      inventoryItemIds: ["brass-key"],
      discoveredClueIds: ["torn-note"],
    };

    const result = makeChoice(contentWithUnmetEnding, state, "truth-choice");

    expect(result.messages).toEqual([
      "You need these story flags first: truth-known.",
    ]);
    expect(result.state).toBe(state);
  });
});

describe("getAvailableEndings", () => {
  it("returns only endings whose required flags are all present", () => {
    const state = {
      ...createInitialGameState(content),
      storyFlags: ["truth-known"],
    };

    expect(getAvailableEndings(content, state).map((ending) => ending.id)).toEqual([
      "truth-ending",
    ]);
  });
});

describe("executeCommand", () => {
  it("looks at the current room and lists available content", () => {
    const state = createInitialGameState(content);

    const result = executeCommand(content, state, { type: "look" });

    expect(result.messages).toEqual([
      "Foyer: A quiet entrance hall.",
      "Exits: north: Library",
      "Items: Brass Key",
      "Clues: Torn Note",
      "Puzzles: The locked desk",
    ]);
    expect(result.state).toBe(state);
  });

  it("dispatches movement to movePlayer", () => {
    const state = createInitialGameState(content);

    const result = executeCommand(content, state, {
      type: "move",
      direction: "north",
    });

    expect(result.messages).toEqual(["You move north."]);
    expect(result.state.currentRoomId).toBe("library");
    expect(state.currentRoomId).toBe("foyer");
  });

  it("examines items by name and clues by ID", () => {
    const state = createInitialGameState(content);

    expect(
      executeCommand(content, state, {
        type: "examine",
        target: "Brass Key",
      }).messages,
    ).toEqual(["Brass Key: A small key with a worn handle."]);
    expect(
      executeCommand(content, state, {
        type: "examine",
        target: "torn-note",
      }).messages,
    ).toEqual([
      "Torn Note: A note with the words 'look beneath the desk'.",
    ]);
  });

  it("returns a clear message for an unknown examine target", () => {
    const state = createInitialGameState(content);

    const result = executeCommand(content, state, {
      type: "examine",
      target: "unknown",
    });

    expect(result.messages).toEqual([
      'No item or clue matching "unknown" was found.',
    ]);
    expect(result.state).toBe(state);
  });

  it("dispatches taking an item", () => {
    const state = createInitialGameState(content);

    const result = executeCommand(content, state, {
      type: "take",
      itemId: "brass-key",
    });

    expect(result.messages).toEqual(["You picked up Brass Key."]);
    expect(result.state.inventoryItemIds).toEqual(["brass-key"]);
  });

  it("validates the requested item before solving a puzzle", () => {
    const state = {
      ...createInitialGameState(content),
      inventoryItemIds: ["silver-watch"],
    };

    const result = executeCommand(content, state, {
      type: "use",
      itemId: "silver-watch",
      puzzleId: "locked-desk",
    });

    expect(result.messages).toEqual([
      "Silver Watch cannot be used to solve The locked desk.",
    ]);
    expect(result.state).toBe(state);
  });

  it("dispatches using an item to solve a puzzle", () => {
    const state = {
      ...createInitialGameState(content),
      inventoryItemIds: ["brass-key"],
    };

    const result = executeCommand(content, state, {
      type: "use",
      itemId: "brass-key",
      puzzleId: "locked-desk",
    });

    expect(result.messages).toEqual(["The desk clicks open."]);
    expect(result.state.solvedPuzzleIds).toEqual(["locked-desk"]);
  });

  it("dispatches a story choice", () => {
    const state = {
      ...createInitialGameState(content),
      inventoryItemIds: ["brass-key"],
      discoveredClueIds: ["torn-note"],
    };

    const result = executeCommand(content, state, {
      type: "choose",
      choiceId: "truth-choice",
    });

    expect(result.messages).toEqual([
      "You confront the suspect with the evidence.",
    ]);
    expect(result.state.status).toBe("completed");
  });

  it("displays the player's inventory", () => {
    const state = {
      ...createInitialGameState(content),
      inventoryItemIds: ["brass-key"],
    };

    expect(
      executeCommand(content, state, { type: "inventory" }).messages,
    ).toEqual(["Inventory: Brass Key"]);
    expect(
      executeCommand(content, createInitialGameState(content), {
        type: "inventory",
      }).messages,
    ).toEqual(["Your inventory is empty."]);
  });
});
