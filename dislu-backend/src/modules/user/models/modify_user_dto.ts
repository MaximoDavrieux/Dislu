import { Id } from "../../shared/utils/types.js";

interface ModifyUserDTO {
    user_id: Id;
    name: string;
    surname : string;
    email?: string;
}

export default ModifyUserDTO;
