import fs from "node:fs";
import { pipeline } from "node:stream/promises";
import { Transform } from "node:stream";

import { pathResolver } from "../utils/index.js";
import { ERROR_MESSAGE } from "../constants/errorMessage.js";

class JSONtoCSVTransform extends Transform {
  constructor() {
    super();
    this.buffer = "";
  }

  _transform(chunk, _, callback) {
    this.buffer += chunk.toString();
    callback();
  }

  _flush(callback) {
    try {
      const jsonArray = JSON.parse(this.buffer);

      if (!Array.isArray(jsonArray)) {
        throw new Error(ERROR_MESSAGE.OPERATION_FAILED);
      }

      if (jsonArray.length === 0) {
        callback();
        return;
      }

      const headers = Object.keys(jsonArray[0]).join(",");
      const rows = jsonArray.map((obj) => Object.values(obj).join(","));
      const csv = [headers, ...rows].join("\r\n");

      this.push(csv);

      callback();
    } catch (err) {
      callback(err);
    }
  }
}

export const handleJsonToCsvCommand = async (dir, commandOptions) => {
  const { input, output } = commandOptions.values;
  const absoluteInputPath = pathResolver(dir, input);
  const absoluteOutputPath = pathResolver(dir, output);

  const readStream = fs.createReadStream(absoluteInputPath, {
    encoding: "utf-8",
  });

  const jsonToCsvTransform = new JSONtoCSVTransform();

  const writeStream = fs.createWriteStream(absoluteOutputPath, {
    encoding: "utf-8",
  });

  await pipeline(readStream, jsonToCsvTransform, writeStream);
};
