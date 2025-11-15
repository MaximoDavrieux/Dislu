import { Router, Request, Response, CookieOptions } from "express";
import { TypedRequestBody } from "../shared/models/typed_request.js";
import UserController from "./user_controller.js";
import EnrollStudentDTO from "./models/enroll_student_dto.js";
import { HTTPError, return_http_error } from "../shared/error/http_error.js";
import { Id } from "../shared/utils/types.js";
import { CreateUserDTO, UpdateUserDTO, User } from "./models/user.js";
import ModifyUserDTO from "./models/modify_user_dto.js";
import AssignProfessorDTO from "./models/assign_professor_dto.js";
import { UserDataRequestDTO } from "./models/user_data_dto.js";
import { ReasonPhrases, StatusCodes } from "http-status-codes";
import jwt, { JwtPayload } from "jsonwebtoken";
import { verifyJWT } from "../../utils/jwt-utils.js";
import multer from "multer";
import {
  UpdateProfilePicture,
  UpdateProfilePictureResponse,
} from "./models/update_profile_picture_dto.js";
import { GoogleAuthDTO } from "./models/google_auth_dto.js";
import { connector_sync } from "../connector/connector_sync.js";

const router = Router();
const controller = new UserController();
const upload = multer({ storage: multer.memoryStorage() });

router.post(
  "/create",
  async (req: TypedRequestBody<CreateUserDTO>, res: Response) => {
    try {
      const create_user_dto = req.body;

      const user_id: Id = await controller.create(create_user_dto);

      // Obtener el institution_id del usuario creado
      if (create_user_dto.institution_id) {
        connector_sync(
          create_user_dto.institution_id,
          "user",
          create_user_dto.id!,
          "create"
        );
      }

      res.status(StatusCodes.CREATED).json({ id: user_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await controller.login(email, password);

    //TODO: Meter esto en una funcion
    const six_hours: number = 60 * 60 * 1000 * 6;
    console.log("Login user with id " + user.id + " and external reference " + user.external_reference);
    const payload = { userId: user.id, id: user.external_reference };
    const private_key = process.env.JWT!;
    const jwt_options = {
      expiresIn: six_hours,
    };
    const token = jwt.sign(payload, private_key, jwt_options);

    const cookie_options: CookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: six_hours,
      ...(process.env.NODE_ENV === "production" && {
        domain: process.env.DOMAIN_NAME,
      }),
    };

    res.cookie("access_token", token, cookie_options);

    res.status(StatusCodes.ACCEPTED).send("User logged in succesfully");
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

//NOTE: Esto lo cambio ciro.
//El user id lo tiene que pasar el middleware
//No lo pongo en las cookies porque no deberia ir ahi
//Si el profesor te puede matricular en un curso deberian deberian ser dos request distintas
//O tener algo para diferenciarlo
router.post(
  "/enroll",
  async (req: TypedRequestBody<EnrollStudentDTO>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      //const userId = verifyJWT(req, res);

      if (!user_id) return res.sendStatus(401);
      req.body.user_id = user_id;
      const enroll_student_dto: EnrollStudentDTO = req.body;

      const enrollment_id: Id = await controller.enroll(enroll_student_dto);

      // Obtener el institution_id del usuario
      const enrolled_user = await controller.read_by_id(
        enroll_student_dto.user_id
      );
      if (enrolled_user.institution_id) {
        connector_sync(
          enrolled_user.institution_id,
          "student",
          enroll_student_dto.user_id + "/" + enroll_student_dto.course_id,
          "create"
        );
      }

      res.status(StatusCodes.ACCEPTED).json({ id: enrollment_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/assign_professor",
  async (req: TypedRequestBody<AssignProfessorDTO>, res: Response) => {
    try {
      const assign_professor_dto = req.body;
      const user_id: Id = req.jwt_payload!.userId;

      if (!(await controller.is_admin(user_id))) {
        throw new HTTPError(StatusCodes.UNAUTHORIZED, "User unauthorized");
      }
      const assignment_id: Id = await controller.assign_professor(
        assign_professor_dto
      );

      // Obtener el institution_id del profesor
      const professor = await controller.read_by_id(
        assign_professor_dto.user_id
      );
      if (professor.institution_id) {
        connector_sync(
          professor.institution_id,
          "professor",
          assign_professor_dto.user_id + "/" + assign_professor_dto.course_id,
          "create"
        );
      }

      res.status(StatusCodes.ACCEPTED).json({ id: assignment_id });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/modify_user",
  async (req: TypedRequestBody<UpdateUserDTO>, res: Response) => {
    try {
      const modify_user_dto = req.body;
      const user_req_id: Id = req.jwt_payload!.userId;
      const user_req = await controller.read_by_id(user_req_id);

      if (user_req_id !== modify_user_dto.id && !user_req.is_admin) {
        throw new HTTPError(StatusCodes.FORBIDDEN, ReasonPhrases.FORBIDDEN);
      }

      await controller.modify_user(modify_user_dto, user_req.is_admin!);

      // Obtener el institution_id del usuario
      const modified_user = await controller.read_by_id(modify_user_dto.id!);
      if (modified_user.institution_id) {
        connector_sync(
          modified_user.institution_id,
          "user",
          modify_user_dto.id!,
          "update"
        );
      }

      res.status(StatusCodes.ACCEPTED).send("User modified succesfully");
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/update_profile_picture",
  upload.single("file"),
  async (req: TypedRequestBody<UpdateProfilePicture>, res: Response) => {
    try {
      //NOTE: El usuer id lo sacamos del jwt no hace falta mandarlo en el body
      const user_id: Id = req.jwt_payload!.userId;

      const user = await controller.read_by_id(user_id);

      if (!req.file) {
        throw new HTTPError(StatusCodes.BAD_REQUEST, "Not file received");
      }

      const response: UpdateProfilePictureResponse =
        await controller.update_profile_picture(user_id, req.file);

      if (user.institution_id) {
        connector_sync(user.institution_id, "user", user.id, "update");
      }
      res
        .status(StatusCodes.OK)
        .json({ result: response, message: "Profile pic updated succesfully" });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/auth/google",
  async (req: TypedRequestBody<GoogleAuthDTO>, res: Response) => {
    const google_auth_dto = req.body;
    const googleToken = google_auth_dto.token;

    try {
      const user = await controller.google_auth(googleToken);
      console.log("User id del usuario autenticado" + user.id);
      const six_hours: number = 60 * 60 * 1000 * 6;

      const payload = { userId: user.id, id: user.external_reference };
      const private_key = process.env.JWT!;
      const jwt_options = {
        expiresIn: six_hours,
      };
      const token = jwt.sign(payload, private_key, jwt_options);

      const cookie_options: CookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: six_hours,
        ...(process.env.NODE_ENV === "production" && {
          domain: process.env.DOMAIN_NAME,
        }),
      };


      res.cookie("access_token", token, cookie_options);

      res.status(StatusCodes.ACCEPTED).send("User logged with google auth succesfully");
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get("/list", async (req: TypedRequestBody<{}>, res: Response) => {
  try {
    const user_id: Id = req.jwt_payload!.userId;
    if (!user_id) return res.sendStatus(401);

    const users = await controller.getAllUsers();
    return res.status(200).json(users);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/session", async (req: TypedRequestBody<any>, res: Response) => {
  const userId = req.jwt_payload!.userId;

  console.log("AdaptarIA id " + req.jwt_payload!.id)
  console.log("Dislu id " + req.jwt_payload!.userId)
  if (!userId) return res.sendStatus(401);
  res.json({ userId });
});

//NOTE: Esto se reemplaza por el id que lo tiene que sacar del middleware
router.get("/data", async (req: TypedRequestBody<Request>, res: Response) => {
  try {
    //const userId = verifyJWT(req, res);
    const user_id: Id = req.jwt_payload!.userId;
    if (!user_id) return res.sendStatus(401);
    const user_data_dto: UserDataRequestDTO = { user_id: user_id };
    const user_data = await controller.data(user_data_dto);
    res.status(StatusCodes.ACCEPTED).json(user_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get(
  "/courses",
  async (req: TypedRequestBody<Request>, res: Response) => {
    try {
      //const userId: Id = verifyJWT(req, res);
      const user_id: Id = req.jwt_payload!.userId;
      const courses_data = await controller.getUserCourses(user_id);
      res.status(StatusCodes.OK).json(courses_data);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.get(
  "/roadmap_data/:id",
  async (req: TypedRequestBody<any>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      const roadmap_id: Id = req.params.id;

      const roadmap_data = await controller.getUserRoadmapData(
        user_id,
        roadmap_id
      );

      res.status(StatusCodes.OK).json(roadmap_data);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  });

router.get(
  "/list",
  async (req: TypedRequestBody<{}>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      if (!user_id) return res.sendStatus(401);

      const users = await controller.getAllUsers();
      return res.status(200).json(users);
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

router.post(
  "/update_profile",
  async (req: TypedRequestBody<UpdateUserDTO>, res: Response) => {
    try {
      const user_id: Id = req.jwt_payload!.userId;
      if (!user_id) return res.sendStatus(401);
      const user_data = { name: req.body.name, surname: req.body.surname }

      const response = await controller.updateProfile(user_data, user_id);
      return res
        .status(StatusCodes.OK)
        .json({ result: response, message: "Profile updated succesfully" });
    } catch (error: unknown) {
      return_http_error(res, error);
    }
  }
);

// Dynamic routes with parameters - MUST BE LAST
router.get("/get_external/:id", async (req, res: Response) => {
  try {
    const user_id: Id = req.params.id;
    const user_data = await controller.get_external(user_id);
    res.status(StatusCodes.OK).json(user_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/get_external_id/:id", async (req, res: Response) => {
  try {
    const user_id: Id = req.params.id;
    const user_data = await controller.get_external(user_id);
    console.log("Got id " + user_data.id + " using external reference " + user_id);
    console.log("ID TYPE:", typeof user_data.id);
    console.log("ID RAW:", user_data.id);
    res.status(StatusCodes.OK).json({ id: user_data.id });
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

router.get("/:id", async (req, res: Response) => {
  try {
    const user_id: Id = req.params.id;
    const user_data = await controller.read_by_id(user_id);
    res.status(StatusCodes.OK).json(user_data);
  } catch (error: unknown) {
    return_http_error(res, error);
  }
});

export default router;
