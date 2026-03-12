export const argParser = (input) => {
  const [command, ...args] = input.split(" ").filter(Boolean);
  return [command, args];
};
