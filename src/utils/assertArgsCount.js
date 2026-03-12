import { ERROR_MESSAGE } from "../constants.js";

export const assertArgsCount = (args, count) => {
  if (args.length !== count) {
    throw new Error(ERROR_MESSAGE.INVALID_INPUT);
  }
};
