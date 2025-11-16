import { Storage, Bucket, StorageOptions, File } from "@google-cloud/storage";
import { HTTPError } from "../../modules/shared/error/http_error.js";
import { StorageControlClient } from "@google-cloud/storage-control";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { ClientOptions } from "google-gax";
import { UploadedFileResponse } from "./models/upload_file.js";

class ObjectStorage {
  storage: Storage;
  control_client: StorageControlClient;
  bucket: Bucket;

  constructor() {
    let options: any = {};

    if (process.env.NODE_ENV !== "production") {
      console.log("Using local credentials from google-cloud-key.json");
      options = {
        projectId: process.env.OBJECT_STORAGE_PROJECT_ID!,
        keyFilename: "google-cloud-key.json",
      };
    } else {
      console.log("Using Application Default Credentials");
      // leave options empty so Cloud Run uses its service account identity
    }

    this.storage = this.initialize_storage(options);
    this.control_client = this.initialize_control_client(options);
    this.bucket = this.initialize_bucket(
      process.env.OBJECT_STORAGE_BUCKET_NAME!
    );
  }
  private handleInitializationError<T>(initializationFn: () => T): T {
    try {
      return initializationFn();
    } catch (error: unknown) {
      console.log(error);
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        ReasonPhrases.INTERNAL_SERVER_ERROR
      );
    }
  }

  private initialize_storage(options: StorageOptions): Storage {
    return this.handleInitializationError(() => new Storage(options));
  }

  private initialize_control_client(
    options: ClientOptions
  ): StorageControlClient {
    return this.handleInitializationError(
      () => new StorageControlClient(options)
    );
  }

  private initialize_bucket(bucket_name: string): Bucket {
    return this.handleInitializationError(() =>
      this.storage.bucket(bucket_name)
    );
  }

  public async upload_file(
    path: string,
    file_name: string,
    data: Buffer,
    contentType: string,
    publicFile: boolean
  ): Promise<UploadedFileResponse> {
    try {
      const base_path = path;
      const file_path = `${base_path}/${file_name}`;

      const file = this.bucket.file(file_path);
      if (process.env.NODE_ENV !== "production") {
        await file.save(data, {
          resumable: false,
          contentType: contentType,
          //public: publicFile
        });

      } else {
        await new Promise<void>((resolve, reject) => {

          console.log("Uploading in production");
          const writeStream = file.createWriteStream({
            resumable: true,
            contentType,
          });

          writeStream.on('error', (err) => {
            console.error('Upload failed:', err);
            reject(err);
          });

          writeStream.on('finish', () => {
            console.log('Upload finished!');
            resolve();
          });

          writeStream.end(data);
        });

      }
      console.log(base_path);
      console.log(file_name);

      const response: UploadedFileResponse = {
        path: base_path,
        file_name: file_name,
      };
      return response;
    } catch (error) {
      console.error("Error while uploading file:", error);
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while uploading file to the bucket"
      );
    }
  }

  public async dir_size(path: string): Promise<number> {
    try {
      let size = 0;
      const get_files = await this.bucket.getFiles({ prefix: path });
      const files: Array<File> = get_files[0];
      for (const aux_file of files) {
        const [metadata] = await aux_file.getMetadata();
        size += Number(metadata.size);
      }
      return size;
    } catch (error) {
      console.error("Error while uploading file:", error);
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while getting size"
      );
    }
  }

  public async exists_file(path: string): Promise<Boolean> {
    try {
      const get_files = await this.bucket.getFiles({ prefix: path });
      const files: Array<File> = get_files[0];
      return Boolean(files.length);
    } catch (error) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while validating file existance"
      );
    }
  }

    public async delete_file(base_path: string, file_name: string): Promise<void> {
        try {
            const file_path = `${base_path}/${file_name}`;
            const file = this.bucket.file(file_path);

            // Elimina el archivo, ignorando si no existe
            await file.delete({ ignoreNotFound: true });

            console.log(`File deleted successfully: ${file_path}`);
        } catch (error) {
            console.error(`Error deleting file ${base_path}/${file_name}:`, error);
            throw new HTTPError(
                StatusCodes.INTERNAL_SERVER_ERROR,
                "Error while deleting file from the bucket"
            );
        }
    }


    public async delete_dir(path: string): Promise<void> {
        try {
            // Obtener todos los archivos dentro del "directorio"
            const [files] = await this.bucket.getFiles({ prefix: path });

            if (files.length === 0) {
                console.log(`No files found for path: ${path}`);
                return;
            }

            // Borrar todos los archivos
            await Promise.all(files.map(file => file.delete({ ignoreNotFound: true })));

            console.log(`Directory deleted successfully: ${path}`);
        } catch (error) {
            console.error(`Error deleting directory ${path}:`, error);
            throw new HTTPError(
                StatusCodes.INTERNAL_SERVER_ERROR,
                `Error deleting directory: ${path}`
            );
        }
    }
}

export default ObjectStorage;
