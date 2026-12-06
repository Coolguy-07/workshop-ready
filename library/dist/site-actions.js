import { checkKits, schema } from "./catalog.js";

export const action = {
  name: "check_kits",
  description: "Check lendable equipment, pickup windows and kit availability. Use HH:MM times from the same local day. Returns matching listings and reasons for exclusions.",
  effect: "read",
  inputSchema: schema,
  execute: checkKits
};

export function registerActions(registry) {
  registry.register(action);
}

