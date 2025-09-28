import { Id } from "../../shared/utils/types.js";

export type UploadStudyMaterial = {
  roadmap_id: Id;
};

export type UploadStudyMaterialResponse = {
  course_id: Id;
  roadmap_id: Id;
  study_material_name: string;
};
