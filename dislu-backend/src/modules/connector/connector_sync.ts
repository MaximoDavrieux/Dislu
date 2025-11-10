import { StatusCodes } from "http-status-codes";
import { HTTPError } from "../shared/error/http_error";

/**
 * Sincroniza cambios desde Dislu hacia el Connector
 * El Connector luego propagará los cambios a Adaptaria
 *
 * @param institution_id - ID de la institución
 * @param entity - Tipo de entidad (user, course, roadmap, etc.)
 * @param entity_id - ID de la entidad
 * @param method - Método de sincronización (create, update, sync)
 */
export async function connector_sync(
  institution_id: string,
  entity: string,
  entity_id: string,
  method: string
): Promise<Response | undefined> {
  const connectorUrl = process.env.CONNECTOR_URL || "http://localhost:5000";
  const disluSecret = process.env.CONNECTOR_SECRET;

  if (!disluSecret) {
    console.error(
      "[ConnectorSync] - CONNECTOR_SECRET no configurado en variables de entorno"
    );
    return undefined;
  }

  try {
    const response = await fetch(`${connectorUrl}/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: `Bearer ${disluSecret}`,
      },
      body: JSON.stringify({
        institution_id: institution_id,
        entity: entity,
        entity_id: entity_id,
        origin: "dislu",
        method: method,
      }),
    });
    console.log("aaa", response);
    if (!response.ok) {
      throw new HTTPError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        `[ConnectorSync] - Sync failed with status ${response.status} for ${entity} ${entity_id}`
      );
    } else {
      console.log(
        `[ConnectorSync] - Synced ${entity} ${entity_id} with method ${method} for institution ${institution_id}`
      );
    }
    return response;
  } catch (error) {
    console.error(
      `[ConnectorSync] - Failed to sync ${entity} ${entity_id}: ${error}`
    );
    // Don't throw the error to avoid breaking the main flow
  }
}
