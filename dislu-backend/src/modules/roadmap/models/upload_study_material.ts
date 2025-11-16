import { Id } from "../../shared/utils/types.js";

export type UploadStudyMaterial = {
    roadmap_id: Id;
};

export type UploadStudyMaterialResponse = {
    id: Id;
    course_id: Id;
    roadmap_id: Id;
    study_material_name: string;
};

// NUEVO: respuesta del endpoint cuando sube 1–5 archivos
export type UploadStudyMaterialResponseList = UploadStudyMaterialResponse[];