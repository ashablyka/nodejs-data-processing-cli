import { handleLsCommand } from "../navigation.js";
import { handleCsvToJsonCommand } from "./csvToJson.js";
import { handleJsonToCsvCommand } from "./jsonToCsv.js";
import { handleCountCommand } from "./count.js";
import { handleHashCommand } from "./hash.js";
import { handleHashCompareCommand } from "./hashCompare.js";
import { handleEncryptCommand } from "./encrypt.js";
import { handleDecryptCommand } from "./decrypt.js";
import { handleLogStatsCommand } from "./logStats.js";

export const COMMAND = {
  UP: "up",
  CD: "cd",
  LS: "ls",
  CSV_TO_JSON: "csv-to-json",
  JSON_TO_CSV: "json-to-csv",
  COUNT: "count",
  HASH: "hash",
  HASH_COMPARE: "hash-compare",
  ENCRYPT: "encrypt",
  DECRYPT: "decrypt",
  LOG_STATS: "log-stats",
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
  [COMMAND.CSV_TO_JSON]: {
    options: {
      input: { type: "string" },
      output: { type: "string" },
    },
    requiredOptions: ["input", "output"],
    positionalsCount: 0,
  },
  [COMMAND.JSON_TO_CSV]: {
    options: {
      input: { type: "string" },
      output: { type: "string" },
    },
    requiredOptions: ["input", "output"],
    positionalsCount: 0,
  },
  [COMMAND.COUNT]: {
    options: {
      input: { type: "string" },
    },
    requiredOptions: ["input"],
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
  [COMMAND.ENCRYPT]: {
    options: {
      input: { type: "string" },
      output: { type: "string" },
      password: { type: "string" },
    },
    requiredOptions: ["input", "output", "password"],
    positionalsCount: 0,
  },
  [COMMAND.DECRYPT]: {
    options: {
      input: { type: "string" },
      output: { type: "string" },
      password: { type: "string" },
    },
    requiredOptions: ["input", "output", "password"],
    positionalsCount: 0,
  },
  [COMMAND.LOG_STATS]: {
    options: {
      input: { type: "string" },
      output: { type: "string" },
    },
    requiredOptions: ["input", "output"],
    positionalsCount: 0,
  },
};

export const commandHandlers = {
  [COMMAND.LS]: handleLsCommand,
  [COMMAND.CSV_TO_JSON]: handleCsvToJsonCommand,
  [COMMAND.JSON_TO_CSV]: handleJsonToCsvCommand,
  [COMMAND.COUNT]: handleCountCommand,
  [COMMAND.HASH]: handleHashCommand,
  [COMMAND.HASH_COMPARE]: handleHashCompareCommand,
  [COMMAND.ENCRYPT]: handleEncryptCommand,
  [COMMAND.DECRYPT]: handleDecryptCommand,
  [COMMAND.LOG_STATS]: handleLogStatsCommand,
};
