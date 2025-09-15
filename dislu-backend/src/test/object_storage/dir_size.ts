import ObjectStorage from "../../persistence/object_storage/object_storage.js";
import * as fs from "fs";
import * as path from "path";

async function main(): Promise<void> {
  const object_storage = new ObjectStorage();
  const gpath = "testdir/testsubdir";

  try {
    object_storage.dir_size(gpath);
  } catch (error) {
    console.error("Error uploading file:", error);
  }
}

main();
