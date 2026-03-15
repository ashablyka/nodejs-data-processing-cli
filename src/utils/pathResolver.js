import path from "node:path";

export const pathResolver = (currentPath, targetPath) =>
  path.resolve(currentPath, targetPath);
