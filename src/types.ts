export type RoomId = string;
export type ItemId = string;
export type ClueId = string;
export type PuzzleId = string;
export type ChoiceId = string;
export type EndingId = string;
export type StoryFlag = string;

export type Direction = "north" | "south" | "east" | "west";

export interface RoomDefinition {
  id: RoomId;
  name: string;
  description: string;
  exits: Partial<Record<Direction, RoomId>>;
  itemIds: readonly ItemId[];
  clueIds: readonly ClueId[];
  puzzleIds: readonly PuzzleId[];
  choiceIds: readonly ChoiceId[];
}

export interface ItemDefinition {
  id: ItemId;
  name: string;
  description: string;
}

export interface ClueDefinition {
  id: ClueId;
  name: string;
  description: string;
}

export interface PuzzleDefinition {
  id: PuzzleId;
  roomId: RoomId;
  description: string;
  requiredItemId: ItemId;
  rewardClueIds: readonly ClueId[];
  successMessage: string;
}

export interface ChoiceDefinition {
  id: ChoiceId;
  roomId: RoomId;
  text: string;
  requiredClueIds: readonly ClueId[];
  requiredItemIds: readonly ItemId[];
  outcome: string;
  flagsToSet: readonly StoryFlag[];
  endingId?: EndingId;
}

export interface EndingDefinition {
  id: EndingId;
  title: string;
  description: string;
  requiredFlags: readonly StoryFlag[];
}

export interface MysteryContent {
  title: string;
  startingRoomId: RoomId;
  rooms: readonly RoomDefinition[];
  items: readonly ItemDefinition[];
  clues: readonly ClueDefinition[];
  puzzles: readonly PuzzleDefinition[];
  choices: readonly ChoiceDefinition[];
  endings: readonly EndingDefinition[];
}

export type GameStatus = "in-progress" | "completed";

export interface GameState {
  currentRoomId: RoomId;
  inventoryItemIds: readonly ItemId[];
  discoveredClueIds: readonly ClueId[];
  solvedPuzzleIds: readonly PuzzleId[];
  chosenChoiceIds: readonly ChoiceId[];
  visitedRoomIds: readonly RoomId[];
  storyFlags: readonly StoryFlag[];
  status: GameStatus;
  endingId?: EndingId;
}

export type GameCommand =
  | { type: "look" }
  | { type: "move"; direction: Direction }
  | { type: "examine"; target: string }
  | { type: "take"; itemId: ItemId }
  | { type: "use"; itemId: ItemId; puzzleId: PuzzleId }
  | { type: "choose"; choiceId: ChoiceId }
  | { type: "inventory" };

export interface GameCommandResult {
  messages: readonly string[];
  state: GameState;
}
