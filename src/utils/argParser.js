import { parseArgs } from "node:util";

import { ERROR_MESSAGE } from "../constants/index.js";
import { COMMAND_CONFIG, COMMAND } from "../commands/index.js";

export const argParser = (input) => {
  try {
    const [command, ...args] = input.split(" ").filter(Boolean);

    if (command === COMMAND.EXIT) {
      return { command, values: {}, positionals: [] };
    }

    const commandConfig = COMMAND_CONFIG[command];

    if (!commandConfig) {
      throw new Error(ERROR_MESSAGE.INVALID_INPUT);
    }

    const { options, requiredOptions, positionalsCount } = commandConfig;
    const allowPositionals = positionalsCount > 0;

    const { values, positionals } = parseArgs({
      options,
      args,
      allowPositionals,
    });

    if (allowPositionals && positionals.length !== positionalsCount) {
      throw new Error(ERROR_MESSAGE.INVALID_INPUT);
    }

    if (!requiredOptions.every((opt) => Object.keys(values).includes(opt))) {
      throw new Error(ERROR_MESSAGE.INVALID_INPUT);
    }

    return { command, values, positionals };
  } catch (err) {
    throw new Error(ERROR_MESSAGE.INVALID_INPUT, { cause: err });
  }
};
