import axios from "axios";
import InstitutionController from "../institution/institution_controller.js";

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
): Promise<any> {
  const connectorUrl = process.env.CONNECTOR_URL || "http://localhost:5000";
  const disluSecret = process.env.CONNECTOR_SECRET;

  const institution_controller = new InstitutionController();
  const institution = await institution_controller.read_by_id(institution_id);

  if (!institution.external_reference) {
    console.log("[ConnectorSync] - Not synced");
    return;
  }

  if (!disluSecret) {
    console.error(
      "[ConnectorSync] - CONNECTOR_SECRET no configurado en variables de entorno"
    );
    return;
  }

  try {
    console.log(
      `[ConnectorSync] - Syncing ${entity} ${entity_id} with method ${method} for institution ${institution_id}`
    );
    const response = await axios.post(
      `${connectorUrl}/sync`,
      {
        institution_id: institution_id,
        entity: entity,
        entity_id: entity_id,
        origin: "dislu",
        method: method,
      },
      {
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${disluSecret}`,
        },
      }
    );
    console.log(
      `[ConnectorSync] - Synced ${entity} ${entity_id} with method ${method} for institution ${institution_id}`
    );
    return response;
  } catch (error) {
    console.error(
      `[ConnectorSync] - Failed to sync ${entity} ${entity_id}: ${error}`
    );
    return undefined;
  }
}
