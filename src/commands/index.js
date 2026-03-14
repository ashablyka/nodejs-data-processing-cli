import { handleLsCommand } from "../navigation.js";
import { handleHashCommand } from "./hash.js";
import { handleHashCompareCommand } from "./hashCompare.js";
import { handleCountCommand } from "./count.js";

export const COMMAND = {
  UP: "up",
  CD: "cd",
  LS: "ls",
  COUNT: "count",
  HASH: "hash",
  HASH_COMPARE: "hash-compare",
  EXIT: ".exit",
};

export const COMMAND_CONFIG = {
  [COMMAND.UP]: {
    options: {},
    requiredOptions: [],
    positionalsCount: 0,
  },
  [COMMAND.CD]: {
    options: {},
    requiredOptions: [],
    positionalsCount: 1,
  },
  [COMMAND.LS]: {
    options: {},
    requiredOptions: [],
    positionalsCount: 0,
  },
  [COMMAND.HASH]: {
    options: {
      input: { type: "string" },
      algorithm: {
        type: "string",
        default: "sha256",
        options: ["sha256", "md5", "sha512"],
      },
      save: { type: "boolean", default: false },
    },
    requiredOptions: ["input"],
    positionalsCount: 0,
  },
  [COMMAND.HASH_COMPARE]: {
    options: {
      input: { type: "string" },
      hash: { type: "string" },
      algorithm: {
        type: "string",
        default: "sha256",
        options: ["sha256", "md5", "sha512"],
      },
    },
    requiredOptions: ["input", "hash"],
    positionalsCount: 0,
  },
  [COMMAND.COUNT]: {
    options: {
      input: { type: "string" },
    },
    requiredOptions: ["input"],
    positionalsCount: 0,
  },
};

export const commandHandlers = {
  [COMMAND.LS]: handleLsCommand,
  [COMMAND.HASH]: handleHashCommand,
  [COMMAND.HASH_COMPARE]: handleHashCompareCommand,
  [COMMAND.COUNT]: handleCountCommand,
};
