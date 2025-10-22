import { Id } from "../../shared/utils/types.js";

export type UpdateProfilePicture = {
    user_id: Id;
};

export type UpdateProfilePictureResponse = {
    user_id: Id;
    profile_picture: string;
};