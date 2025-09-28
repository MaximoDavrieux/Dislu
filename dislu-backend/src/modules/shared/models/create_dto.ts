import Params from "./params.js";

type CreateDTO<T> = Omit<Params<T>, "id" | "created_at" | "modified_at">;

export default CreateDTO;
