import {
  CorpusName,
  CreateCorpusRequest,
  ImportCorpusRequest,
} from "../../generative/models/rag_request.js";
import RagClient from "../../generative/rag.js";

export async function main(): Promise<CorpusName> {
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
  return corpus_name;
}

main();
