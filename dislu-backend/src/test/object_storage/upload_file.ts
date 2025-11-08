import ObjectStorage from "../../persistence/object_storage/object_storage.js";
import * as fs from "fs";
import * as path from "path";
import { ContentType } from "../../modules/shared/utils/types.js";

async function main(): Promise<void> {
  const object_storage = new ObjectStorage();
  const gpath = "testdir/testsubdir1";
  const file_name = "unidad2.pdf";

  // Read the PDF file as Buffer
  const pdfPath = "./src/test/object_storage/unidad2.pdf";
  const pdfBuffer = fs.readFileSync(pdfPath);

  try {
    const result = await object_storage.upload_file(
      gpath,
      file_name,
      pdfBuffer,
      ContentType.PDF,
      true
    );
    console.log("File uploaded successfully:", result);
  } catch (error) {
    console.error("Error uploading file:", error);
  }
}

main();
