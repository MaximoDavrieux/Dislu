import { Id } from "../../modules/shared/utils/types.js";

export interface CreateCorpusRequest {
  bucket_path: string;
  corpus_name: Id;
}

export interface ImportCorpusRequest {
  bucket_path: string;
  corpus_name: CorpusName;
  corpus_id: string;
}

export type CorpusName = string;
