import { parseArgs } from "node:util";

import { ERROR_MESSAGE } from "../constants/index.js";
import { COMMAND_CONFIG, COMMAND } from "../commands/index.js";

const normalizeOptions = (options) =>
  Object.fromEntries(
    Object.entries(options).map(([key, config]) => {
      const { options, ...normalizedConfig } = config;

      return [key, normalizedConfig];
    }),
  );

const validateRequiredOptions = (values, requiredOptions) => {
  if (!requiredOptions.every((opt) => Object.keys(values).includes(opt))) {
    throw new Error(ERROR_MESSAGE.INVALID_INPUT);
  }
};

const validateOptionChoices = (values, optionsConfig) => {
  for (const [key, value] of Object.entries(values)) {
    const { options } = optionsConfig[key] ?? {};

    if (options && !options.includes(value)) {
      throw new Error(ERROR_MESSAGE.OPERATION_FAILED);
    }
  }
};

const validatePositionals = (positionals, positionalsCount) => {
  if (positionals.length !== positionalsCount) {
    throw new Error(ERROR_MESSAGE.INVALID_INPUT);
  }
};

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
      options: normalizeOptions(options),
      args,
      allowPositionals,
    });

    validateRequiredOptions(values, requiredOptions);
    validateOptionChoices(values, options);

    if (allowPositionals) {
      validatePositionals(positionals, positionalsCount);
    }

    return { command, values, positionals };
  } catch (err) {
    throw new Error(ERROR_MESSAGE.INVALID_INPUT, { cause: err });
  }
};
