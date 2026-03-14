import fs from "node:fs";

import { pathResolver } from "../utils/index.js";

export const handleCountCommand = async (dir, commandOptions) => {
  const filePath = commandOptions.values.input;
  const absoluteFilePath = pathResolver(dir, filePath);

  const state = {
    lines: 0,
    words: 0,
    characters: 0,
    lastChunk: "",
    buffer: "",
  };

  const stream = fs.createReadStream(absoluteFilePath, {
    encoding: "utf-8",
  });

  for await (const chunk of stream) {
    state.lines += chunk.split("\n").length - 1;
    state.characters += chunk.length;

    state.buffer += chunk;
    const parts = state.buffer.split(/\s+/);
    state.buffer = parts.pop();
    state.words += parts.filter(Boolean).length;

    state.lastChunk = chunk;
  }

  if (state.lastChunk && !state.lastChunk.endsWith("\n")) {
    state.lines += 1;
  }

  if (state.buffer.trim()) {
    state.words += 1;
  }

  console.log("Lines:", state.lines);
  console.log("Words:", state.words);
  console.log("Characters:", state.characters);
};
