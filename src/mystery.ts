import type { MysteryContent } from "./types.js";

export const mystery: MysteryContent = {
  title: "The Missing Heirloom",
  startingRoomId: "study",
  rooms: [
    {
      id: "study",
      name: "Study",
      description:
        "A dust-covered study. A locked writing desk stands beneath the window.",
      exits: { north: "gallery" },
      itemIds: ["brass-key"],
      clueIds: [],
      puzzleIds: ["desk-drawer"],
      choiceIds: [],
    },
    {
      id: "gallery",
      name: "Gallery",
      description:
        "Portraits line the walls. A locked display case stands beside the butler.",
      exits: { south: "study" },
      itemIds: [],
      clueIds: [],
      puzzleIds: ["display-case"],
      choiceIds: ["confront-butler"],
    },
  ],
  items: [
    {
      id: "brass-key",
      name: "Brass key",
      description: "An old key that looks like it might open a small lock.",
    },
  ],
  clues: [
    {
      id: "desk-note",
      name: "Torn note",
      description: "The note reads: “The portrait knows where it was hidden.”",
    },
    {
      id: "ledger-page",
      name: "Ledger page",
      description: "A ledger entry places the heirloom in the display case.",
    },
  ],
  puzzles: [
    {
      id: "desk-drawer",
      roomId: "study",
      description: "Locked writing desk drawer",
      requiredItemId: "brass-key",
      rewardClueIds: ["desk-note"],
      successMessage: "The key opens the desk drawer. You find a torn note.",
    },
    {
      id: "display-case",
      roomId: "gallery",
      description: "Locked display case",
      requiredItemId: "brass-key",
      rewardClueIds: ["ledger-page"],
      successMessage: "The display case opens, revealing a ledger page.",
    },
  ],
  choices: [
    {
      id: "confront-butler",
      roomId: "gallery",
      text: "Confront the butler",
      requiredClueIds: ["desk-note", "ledger-page"],
      requiredItemIds: ["brass-key"],
      outcome: "You present the evidence. The butler returns the heirloom.",
      flagsToSet: ["butler-exposed"],
      endingId: "heirloom-recovered",
    },
  ],
  endings: [
    {
      id: "heirloom-recovered",
      title: "The Heirloom Recovered",
      description:
        "The evidence reveals the truth, and the missing heirloom is returned.",
      requiredFlags: ["butler-exposed"],
    },
  ],
};
