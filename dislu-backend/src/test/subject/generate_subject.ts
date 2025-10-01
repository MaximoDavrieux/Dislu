import SubjectController from "../../modules/subject/subject_controller.js";
import { main as createRoadmap } from "../roadmap/create_roadmap.js";
const subject_controller = new SubjectController();

//Podes crear el corpus con el test de Rag Client
async function main() {
  const roadmap_id = (await createRoadmap()).id;
  // const corpus = await createCorpus()
  // const corpus_id = corpus.split("/").pop()
  // console.log(corpus_id)
  const corpus_id = "1801439850948198400";
  const subjects = await subject_controller.generate_subjects(
    corpus_id,
    roadmap_id
  );
  console.log(subjects);
  return subjects;
}
main();
