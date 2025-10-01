import SubjectController from "../../modules/subject/subject_controller.js";
import { main as CreateCorpus } from "../rag_client/create_corpus.js";

const subject_controller = new SubjectController();
//Podes cambiar el prompt en el test de Model
//Podes crear el corpus con el test de Rag Client
async function main() {
  // const corpus = await createCorpus()
  // const corpus_id = corpus.split("/").pop()
  // console.log(corpus_id)
  const corpus_id = "1801439850948198400";
  const subjects = await subject_controller.detect_subjects(corpus_id);
  console.log(subjects);
  return subjects;
}
main();
