import { ReasonPhrases, StatusCodes } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error.js";
import SubjectDetected from "./models/subject_detected.js";

export function parse_subjects(
  generative_response: string
): Array<SubjectDetected> {
  const regex = /\[[\s\S]*\]/;
  const match = generative_response.match(regex);

  if (match) {
    try {
      const lista = JSON.parse(match[0]) as Array<SubjectDetected>;

      return lista;
    } catch (error) {
      console.log(generative_response);
      console.error("Error al parsear JSON:", error);
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error detecting subjects"
      );
    }
  }
  return [];
}
