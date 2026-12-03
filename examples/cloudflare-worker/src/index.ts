import { createWorkerHandler } from "@cocpit/core/cloudflare";
import config from "../cocpit.config";

export default createWorkerHandler({ config });
