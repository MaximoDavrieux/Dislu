import { VertexRagDataServiceClient, protos } from "@google-cloud/aiplatform";
import {
  CorpusName,
  CreateCorpusRequest,
  ImportCorpusRequest,
} from "./models/rag_request.js";
import { HTTPError } from "../modules/shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";

class RagClient {
  client: VertexRagDataServiceClient;
  project: string;
  location: string;
  constructor() {
    this.client = new VertexRagDataServiceClient({
      //projectId: process.env.GOOGLE_CLOUD_PROJECT!,
      apiEndpoint: `${process.env
        .GOOGLE_CLOUD_LOCATION!}-aiplatform.googleapis.com`,
      //apiKey: process.env.GOOGLE_CLOUD_API_KEY!,
    });
    this.project = process.env.GOOGLE_CLOUD_PROJECT!;
    this.location = process.env.GOOGLE_CLOUD_LOCATION!;
  }

  public async create_corpus(req: CreateCorpusRequest): Promise<CorpusName> {
    try {
      const gcsUri = `gs://${process.env.OBJECT_STORAGE_BUCKET_NAME}/${req.bucket_path}/${req.corpus_name}/`;
      const corpus_name = req.corpus_name;
      const request = {
        parent: `projects/${this.project}/locations/${this.location}`,
        ragCorpus: {
          displayName: corpus_name,
          gcsSource: {
            uris: [gcsUri],
          },
        },
      };
      const [operation] = await this.client.createRagCorpus(request);
      const [response] = await operation.promise();
      return response.name!;
    } catch (error: unknown) {
      console.log(error);
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while creating corpus"
      );
    }
  }

  public async import_documents(req: ImportCorpusRequest): Promise<void> {
    try {
      const gcsUri = `gs://${process.env.OBJECT_STORAGE_BUCKET_NAME}/${req.bucket_path}/${req.corpus_name}/`;

      const request = {
        parent: req.corpus_id,
        importRagFilesConfig: {
          gcsSource: {
            uris: [gcsUri],
          },
        },
      };

      const [operation] = await this.client.importRagFiles(request);
      const [response] = await operation.promise();
      console.log("Import successful:", response);
    } catch (error) {
      console.error("Import failed:", error);
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while importing documents"
      );
    }
  }

  public async get_corpus(
    name: string
  ): Promise<protos.google.cloud.aiplatform.v1.IRagCorpus> {
    try {
      const [corpus] = await this.client.getRagCorpus({ name: name });
      return corpus;
    } catch (error: unknown) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while getting corpus"
      );
    }
  }
}

export default RagClient;
