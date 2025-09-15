import "dotenv/config";
import RoadmapController from "../../modules/roadmap/roadmap_controller.js";
import { CreateRoadmapDTO } from "../../modules/roadmap/models/roadmap.js";
import { CreateCourseDTO } from "../../modules/course/models/course.js";
import { CreateInstitutionDTO } from "../../modules/institution/models/institution.js";
import CourseController from "../../modules/course/course_controller.js";
import InstitutionController from "../../modules/institution/institution_controller.js";
import { Roadmap } from "../../modules/roadmap/models/roadmap.js";

const roadmap_controller = new RoadmapController();
const course_controller = new CourseController();
const institution_controller = new InstitutionController();

export async function main(): Promise<Roadmap> {
  const create_institution_dto: CreateInstitutionDTO = {
    name: "Institution",
  };

  const institution_id = await institution_controller.create(
    create_institution_dto
  );
  console.log("institution created: " + institution_id);

  const create_course_dto: CreateCourseDTO = {
    name: "Curso",
    institution_id: institution_id,
  };

  const course_id = await course_controller.create(create_course_dto);

  console.log("course created: " + course_id);

  const create_roadmap_dto: CreateRoadmapDTO = {
    name: "Roadmap1",
    description: "RoadDesc",
    course_id: course_id,
  };

  const roadmap_id = await roadmap_controller.create(create_roadmap_dto);
  const roadmap = await roadmap_controller.read_by_id(roadmap_id);
  console.log("roadmap created: " + roadmap_id);

  return roadmap;
}

main();
