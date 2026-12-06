import { action } from "../site-actions.js";
import { libraryOrigin } from "../config.js";

export function registerActions(registry) {
  registry.register({ ...action, availability: "bridge", callerOrigins: [libraryOrigin] });
}

