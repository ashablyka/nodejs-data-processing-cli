import { DIRECTORY_ITEM_TYPE } from "../constants/index.js";

export const sortDirectoryItems = (items) =>
  items.toSorted((a, b) => {
    if (a.type !== b.type) {
      return a.type === DIRECTORY_ITEM_TYPE.FOLDER ? -1 : 1;
    }

    return a.name.localeCompare(b.name);
  });
