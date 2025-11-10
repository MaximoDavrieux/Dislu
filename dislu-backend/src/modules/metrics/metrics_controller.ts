import { HTTPError } from "../shared/error/http_error.js";
import { StatusCodes } from "http-status-codes";
import { Id } from "../shared/utils/types.js";
import MetricsRepository from "./metrics_repository.js";
import { InstitutionMetrics } from "./models/institution_metrics.js";

class MetricsController {
  repository: MetricsRepository;

  constructor() {
    this.repository = new MetricsRepository();
  }

  public async get_institution_metrics(
    institution_id: Id
  ): Promise<InstitutionMetrics> {
    if (!institution_id) {
      throw new HTTPError(
        StatusCodes.BAD_REQUEST,
        "Missing institution_id parameter"
      );
    }

    const metrics: InstitutionMetrics =
      await this.repository.get_institution_metrics(institution_id);

    if (!metrics) {
      throw new HTTPError(
        StatusCodes.NOT_FOUND,
        "Metrics not found for this institution"
      );
    }

    return metrics;
  }
}

export default MetricsController;
