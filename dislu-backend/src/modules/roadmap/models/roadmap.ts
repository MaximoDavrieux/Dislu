import { roadmap_table } from "../../../persistence/drizzle_orm/schema.js";
import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { StudyMaterial } from "../../study_material/models/study_material.js";

export type Roadmap = InferSelectModel<typeof roadmap_table>;
export type CreateRoadmapDTO = InferInsertModel<typeof roadmap_table>;
