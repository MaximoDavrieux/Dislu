import ObjectStorage from "../../persistence/object_storage/object_storage.js";

async function main(): Promise<void> {
  const object_storage = new ObjectStorage();
  const gpath = "testdir/testsubdir";

  try {
    await object_storage.dir_size(gpath);
  } catch (error) {
    console.error("Error uploading file:", error);
  }
}

main();
