import { ERROR_MESSAGE } from "../constants/index.js";

export const getErrorMessage = (err) => {
  if (err instanceof Error && err.message === ERROR_MESSAGE.INVALID_INPUT) {
    return ERROR_MESSAGE.INVALID_INPUT;
  }

  return ERROR_MESSAGE.OPERATION_FAILED;
};
