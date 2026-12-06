import { action } from "../site-actions.js";
import { venueOrigin } from "../config.js";

export function registerActions(registry) {
  registry.register({ ...action, availability: "bridge", callerOrigins: [venueOrigin] });
}

