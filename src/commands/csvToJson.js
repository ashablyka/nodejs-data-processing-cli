import fs from "node:fs";
import { pipeline } from "node:stream/promises";
import { Transform } from "node:stream";

import { pathResolver } from "../utils/index.js";

class LineSplitterTransform extends Transform {
  constructor() {
    super({ readableObjectMode: true });
    this.buffer = "";
  }

  _transform(chunk, _, callback) {
    this.buffer += chunk.toString();
    const lines = this.buffer.split(/\r?\n/);
    this.buffer = lines.pop();

    for (const line of lines) {
      this.push(line);
    }

    callback();
  }

  _flush(callback) {
    if (this.buffer) {
      this.push(this.buffer);
    }

    callback();
  }
}

class CSVtoJSONTransform extends Transform {
  constructor() {
    super({ writableObjectMode: true });
    this.headers = null;
    this.isFirstObject = true;
  }

  _transform(line, _, callback) {
    const trimmedLine = line.toString().trim();

    if (!trimmedLine) {
      callback();
      return;
    }

    const values = trimmedLine.split(",");
    if (!this.headers) {
      this.headers = values;
      this.push("[\n");
      callback();
      return;
    }

    const jsonObject = Object.fromEntries(
      this.headers.map((header, i) => [header, values[i]]),
    );

    const jsonLine = `  ${JSON.stringify(jsonObject)}`;

    if (!this.isFirstObject) {
      this.push(",\n");
    }

    this.push(jsonLine);
    this.isFirstObject = false;

    callback();
  }

  _flush(callback) {
    if (this.headers) {
      this.push("\n]\n");
    }

    callback();
  }
}

export const handleCsvToJsonCommand = async (dir, commandOptions) => {
  const { input, output } = commandOptions.values;
  const absoluteInputPath = pathResolver(dir, input);
  const absoluteOutputPath = pathResolver(dir, output);

  const readStream = fs.createReadStream(absoluteInputPath, {
    encoding: "utf-8",
  });

  const transformStream = new LineSplitterTransform();
  const csvToJsonTransform = new CSVtoJSONTransform();

  const writeStream = fs.createWriteStream(absoluteOutputPath, {
    encoding: "utf-8",
  });

  await pipeline(readStream, transformStream, csvToJsonTransform, writeStream);
};
