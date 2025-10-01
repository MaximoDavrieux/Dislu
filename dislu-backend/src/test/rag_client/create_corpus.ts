import {
  CorpusName,
  CreateCorpusRequest,
  ImportCorpusRequest,
} from "../../generative/models/rag_request.js";
import RagClient from "../../generative/rag.js";

export async function main(): Promise<CorpusName> {
  const bucket_path = "testdir";
  const corpus = "testsubdir1";
  const create_corpus: CreateCorpusRequest = {
    bucket_path: bucket_path,
    corpus_name: corpus,
  };
  const rag_client = new RagClient();

  const corpus_id = await rag_client.create_corpus(create_corpus);

  const import_corpus: ImportCorpusRequest = {
    bucket_path: bucket_path,
    corpus_name: corpus,
    corpus_id: corpus_id,
  };
  await rag_client.import_documents(import_corpus);
  return corpus;
}

main();
