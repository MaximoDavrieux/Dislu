export interface CreateCorpusRequest {
  bucket_path: string;
}

export interface ImportCorpusRequest {
  bucket_path: string;
  corpus_name: CorpusName;
}

export type CorpusName = string;
