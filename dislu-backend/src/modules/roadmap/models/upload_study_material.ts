import { Id } from "../../shared/utils/types";

export type UploadStudyMaterial = {
  course_id: Id;
};

export type UploadStudyMaterialResponse = {
  course_id: Id;
  study_material_name: string;
};
