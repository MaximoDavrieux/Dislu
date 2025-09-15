import RoadmapController from "../../modules/roadmap/roadmap_controller.js";
import ObjectStorage from "../../persistence/object_storage/object_storage.js";
import * as fs from "fs";
import { main as createRoadmap } from "./create_roadmap.js";

// Interface to simulate Multer file object
interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

const roadmap_controller = new RoadmapController();

async function main(): Promise<void> {
  const object_storage = new ObjectStorage();
  const gpath = "testdir/testsubdir";

  // Read the PDF file as Buffer
  const pdfPath = "./src/test/object_storage/unidad2.pdf";
  const pdfBuffer = fs.readFileSync(pdfPath);

  // Simulate a Multer file object
  const multerFile: MulterFile = {
    fieldname: "file", // The field name in the form
    originalname: "unidad2.pdf", // Original filename
    encoding: "7bit", // File encoding
    mimetype: "application/pdf", // MIME type
    size: pdfBuffer.length, // File size in bytes
    buffer: pdfBuffer, // The file buffer
  };

  try {
    const roadmap = await createRoadmap();
    const result = await roadmap_controller.upload_study_material(
      roadmap.id,
      multerFile
    );
    console.log("File uploaded successfully:", result);
  } catch (error) {
    console.error("Error uploading file:", error);
  }
}

main();
