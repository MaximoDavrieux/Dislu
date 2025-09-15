import {
  CreateCorpusRequest,
  ImportCorpusRequest,
} from "../../generative/models/rag_request.js";
import RagClient from "../../generative/rag.js";
/*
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
  */

async function main() {
  const create_corpus: CreateCorpusRequest = {
    bucket_path: "testdir/testsubdir",
  };
  const rag_client = new RagClient();

  const corpus_name = await rag_client.create_corpus(create_corpus);

  const import_corpus: ImportCorpusRequest = {
    bucket_path: "testdir/testsubdir",
    corpus_name: corpus_name,
  };
  await rag_client.import_documents(import_corpus);
}

main();
