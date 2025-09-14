import { VertexRagDataServiceClient, protos } from "@google-cloud/aiplatform";
import { CreateCorpusRequest } from "./models/rag_request.js";
import { HTTPError } from "../modules/shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";

class RagClient {
  client: VertexRagDataServiceClient;
  project: string;
  location: string;
  constructor() {
    this.client = new VertexRagDataServiceClient({
      projectId: process.env.GOOGLE_CLOUD_PROJECT!,
      apiEndpoint: `${process.env
        .GOOGLE_CLOUD_LOCATION!}-aiplatform.googleapis.com`,
      apiKey: process.env.GOOGLE_CLOUD_API_KEY!,
    });
    this.project = process.env.GOOGLE_CLOUD_PROJECT!;
    this.location = process.env.GOOGLE_CLOUD_LOCATION!;
  }

  public async create_corpus(
    req: CreateCorpusRequest
  ): Promise<protos.google.cloud.aiplatform.v1.IRagCorpus> {
    try {
      const gcsUri = `gs://${req.bucket_name}/${req.corpus_name}`;
      const corpus_name = `${req.bucket_name}-${req.corpus_name}`;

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
      return response;
    } catch (error: unknown) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error while creating corpus"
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
