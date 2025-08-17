import {
  Storage,
  Bucket,
  ApiError,
  StorageOptions,
} from "@google-cloud/storage";
import { HTTPError } from "../../modules/shared/error/http_error.js";
import { StorageControlClient } from "@google-cloud/storage-control";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { ClientOptions } from "google-gax";

class ObjectStorage {
  storage: Storage;
  control_client: StorageControlClient;
  bucket: Bucket;

  constructor() {
    const options = {
      projectId: process.env.OBJECT_STORAGE_PROJECT_ID,
      keyFilename: "google-cloud-key.json",
    };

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
    path: Array<string>,
    file_name: string,
    data: any
  ): Promise<void> {
    let base_path: string;
    const filePath = "course/1/test.txt";
    const file = this.bucket.file(filePath);

    await file.save("HI");
  }
}

export default ObjectStorage;
