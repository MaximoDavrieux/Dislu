import { roadmap_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { StudyMaterial } from "../../study_material/models/study_material.js";
import { Id } from "../../shared/utils/types.js";

export type Roadmap = InferSelectModel<typeof roadmap_table>;
export type CreateRoadmapDTO = InferInsertModel<typeof roadmap_table>;
export type UpdateRoadmapDTO = Partial<CreateRoadmapDTO>;
export type GenerateRoadmapDTO = {
  course_id: Id;
  roadmap_id: Id;
};
