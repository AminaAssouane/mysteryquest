import type {
  Direction,
  ClueId,
  ChoiceId,
  EndingDefinition,
  GameCommandResult,
  GameState,
  ItemId,
  MysteryContent,
  PuzzleId,
  RoomId,
} from "./types.js";

export function createInitialGameState(content: MysteryContent): GameState {
  const startingRoomExists = content.rooms.some(
    (room) => room.id === content.startingRoomId,
  );

  if (!startingRoomExists) {
    throw new Error(
      `Starting room "${content.startingRoomId}" does not exist in mystery "${content.title}".`,
    );
  }

  return {
    currentRoomId: content.startingRoomId,
    inventoryItemIds: [],
    discoveredClueIds: [],
    solvedPuzzleIds: [],
    chosenChoiceIds: [],
    visitedRoomIds: [content.startingRoomId],
    storyFlags: [],
    status: "in-progress",
  };
}

export function moveToRoom(state: GameState, targetRoomId: RoomId): GameState {
  const visitedRoomIds = state.visitedRoomIds.includes(targetRoomId)
    ? state.visitedRoomIds
    : [...state.visitedRoomIds, targetRoomId];

  return {
    ...state,
    currentRoomId: targetRoomId,
    visitedRoomIds,
  };
}

export function addItemToInventory(
  state: GameState,
  itemId: ItemId,
): GameState {
  const inventoryItemIds = state.inventoryItemIds.includes(itemId)
    ? state.inventoryItemIds
    : [...state.inventoryItemIds, itemId];

  return {
    ...state,
    inventoryItemIds,
  };
}

export function removeItemFromInventory(
  state: GameState,
  itemId: ItemId,
): GameState {
  const inventoryItemIds = state.inventoryItemIds.includes(itemId)
    ? state.inventoryItemIds.filter((inventoryItemId) => inventoryItemId !== itemId)
    : state.inventoryItemIds;

  return {
    ...state,
    inventoryItemIds,
  };
}

export function movePlayer(
  content: MysteryContent,
  state: GameState,
  direction: Direction,
): GameCommandResult {
  if (state.status === "completed") {
    return {
      messages: ["The game is complete; you cannot move."],
      state,
    };
  }

  const currentRoom = content.rooms.find(
    (room) => room.id === state.currentRoomId,
  );
  if (!currentRoom) {
    return {
      messages: [`Current room "${state.currentRoomId}" could not be found.`],
      state,
    };
  }

  const destinationRoomId = currentRoom.exits[direction];
  if (!destinationRoomId) {
    return {
      messages: [`There is no exit to the ${direction}.`],
      state,
    };
  }

  return {
    messages: [`You move ${direction}.`],
    state: moveToRoom(state, destinationRoomId),
  };
}

export function takeItem(
  content: MysteryContent,
  state: GameState,
  itemId: ItemId,
): GameCommandResult {
  if (state.status === "completed") {
    return {
      messages: ["The game is complete; you cannot take items."],
      state,
    };
  }

  const item = content.items.find((candidate) => candidate.id === itemId);
  if (!item) {
    return {
      messages: [`Item "${itemId}" does not exist.`],
      state,
    };
  }

  const currentRoom = content.rooms.find(
    (room) => room.id === state.currentRoomId,
  );
  if (!currentRoom) {
    return {
      messages: [`Current room "${state.currentRoomId}" could not be found.`],
      state,
    };
  }

  if (!currentRoom.itemIds.includes(itemId)) {
    return {
      messages: [`${item.name} is not in this room.`],
      state,
    };
  }

  if (state.inventoryItemIds.includes(itemId)) {
    return {
      messages: [`You already have ${item.name}.`],
      state,
    };
  }

  return {
    messages: [`You picked up ${item.name}.`],
    state: addItemToInventory(state, itemId),
  };
}

export function examineItem(
  content: MysteryContent,
  state: GameState,
  itemId: ItemId,
): GameCommandResult {
  if (state.status === "completed") {
    return {
      messages: ["The game is complete; you cannot examine items."],
      state,
    };
  }

  const item = content.items.find((candidate) => candidate.id === itemId);
  if (!item) {
    return {
      messages: [`Item "${itemId}" does not exist.`],
      state,
    };
  }

  return {
    messages: [`${item.name}: ${item.description}`],
    state,
  };
}

export function discoverClue(
  content: MysteryContent,
  state: GameState,
  clueId: ClueId,
): GameCommandResult {
  if (state.status === "completed") {
    return {
      messages: ["The game is complete; you cannot discover clues."],
      state,
    };
  }

  const clue = content.clues.find((candidate) => candidate.id === clueId);
  if (!clue) {
    return {
      messages: [`Clue "${clueId}" does not exist.`],
      state,
    };
  }

  const currentRoom = content.rooms.find(
    (room) => room.id === state.currentRoomId,
  );
  if (!currentRoom) {
    return {
      messages: [`Current room "${state.currentRoomId}" could not be found.`],
      state,
    };
  }

  if (!currentRoom.clueIds.includes(clueId)) {
    return {
      messages: [`${clue.name} is not in this room.`],
      state,
    };
  }

  if (state.discoveredClueIds.includes(clueId)) {
    return {
      messages: [`You have already discovered ${clue.name}.`],
      state,
    };
  }

  return {
    messages: [`You discovered the clue: ${clue.name}.`],
    state: {
      ...state,
      discoveredClueIds: [...state.discoveredClueIds, clueId],
    },
  };
}

export function solvePuzzle(
  content: MysteryContent,
  state: GameState,
  puzzleId: PuzzleId,
): GameCommandResult {
  if (state.status === "completed") {
    return {
      messages: ["The game is complete; you cannot solve puzzles."],
      state,
    };
  }

  const puzzle = content.puzzles.find(
    (candidate) => candidate.id === puzzleId,
  );
  if (!puzzle) {
    return {
      messages: [`Puzzle "${puzzleId}" does not exist.`],
      state,
    };
  }

  const currentRoom = content.rooms.find(
    (room) => room.id === state.currentRoomId,
  );
  if (!currentRoom) {
    return {
      messages: [`Current room "${state.currentRoomId}" could not be found.`],
      state,
    };
  }

  if (puzzle.roomId !== currentRoom.id) {
    return {
      messages: [`${puzzle.description} is not in this room.`],
      state,
    };
  }

  if (state.solvedPuzzleIds.includes(puzzleId)) {
    return {
      messages: ["You have already solved this puzzle."],
      state,
    };
  }

  if (!state.inventoryItemIds.includes(puzzle.requiredItemId)) {
    return {
      messages: [`You need item "${puzzle.requiredItemId}" to solve this puzzle.`],
      state,
    };
  }

  return {
    messages: [puzzle.successMessage],
    state: {
      ...state,
      solvedPuzzleIds: [...state.solvedPuzzleIds, puzzleId],
      discoveredClueIds: [
        ...new Set([...state.discoveredClueIds, ...puzzle.rewardClueIds]),
      ],
    },
  };
}

export function makeChoice(
  content: MysteryContent,
  state: GameState,
  choiceId: ChoiceId,
): GameCommandResult {
  if (state.status === "completed") {
    return {
      messages: ["The game is complete; you cannot make choices."],
      state,
    };
  }

  const choice = content.choices.find(
    (candidate) => candidate.id === choiceId,
  );
  if (!choice) {
    return {
      messages: [`Choice "${choiceId}" does not exist.`],
      state,
    };
  }

  const currentRoom = content.rooms.find(
    (room) => room.id === state.currentRoomId,
  );
  if (!currentRoom) {
    return {
      messages: [`Current room "${state.currentRoomId}" could not be found.`],
      state,
    };
  }

  if (choice.roomId !== currentRoom.id) {
    return {
      messages: [`${choice.text} is not available in this room.`],
      state,
    };
  }

  if (state.chosenChoiceIds.includes(choiceId)) {
    return {
      messages: ["You have already made this choice."],
      state,
    };
  }

  const missingClueIds = choice.requiredClueIds.filter(
    (requiredClueId) => !state.discoveredClueIds.includes(requiredClueId),
  );
  const missingItemIds = choice.requiredItemIds.filter(
    (requiredItemId) => !state.inventoryItemIds.includes(requiredItemId),
  );
  const unmetRequirements: string[] = [];

  if (missingClueIds.length > 0) {
    unmetRequirements.push(
      `You need these clues first: ${missingClueIds.join(", ")}.`,
    );
  }
  if (missingItemIds.length > 0) {
    unmetRequirements.push(
      `You need these items first: ${missingItemIds.join(", ")}.`,
    );
  }
  if (unmetRequirements.length > 0) {
    return {
      messages: unmetRequirements,
      state,
    };
  }

  const storyFlags = [
    ...new Set([...state.storyFlags, ...choice.flagsToSet]),
  ];

  if (choice.endingId !== undefined) {
    const ending = content.endings.find(
      (candidate) => candidate.id === choice.endingId,
    );
    if (!ending) {
      return {
        messages: [`Ending "${choice.endingId}" does not exist.`],
        state,
      };
    }

    const missingFlags = ending.requiredFlags.filter(
      (requiredFlag) => !storyFlags.includes(requiredFlag),
    );
    if (missingFlags.length > 0) {
      return {
        messages: [
          `You need these story flags first: ${missingFlags.join(", ")}.`,
        ],
        state,
      };
    }

    return {
      messages: [choice.outcome],
      state: {
        ...state,
        chosenChoiceIds: [...state.chosenChoiceIds, choiceId],
        storyFlags,
        status: "completed",
        endingId: ending.id,
      },
    };
  }

  return {
    messages: [choice.outcome],
    state: {
      ...state,
      chosenChoiceIds: [...state.chosenChoiceIds, choiceId],
      storyFlags,
    },
  };
}

export function getAvailableEndings(
  content: MysteryContent,
  state: GameState,
): readonly EndingDefinition[] {
  return content.endings.filter((ending) =>
    ending.requiredFlags.every((flag) => state.storyFlags.includes(flag)),
  );
}
