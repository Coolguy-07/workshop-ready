import { findRooms, schema } from "./catalog.js";

export const action = {
  name: "find_rooms",
  description: "Find a room and coordinate equipment pickup for a community workshop. Use HH:MM times from the same local day. Returns matching listings and reasons for exclusions.",
  effect: "read",
  inputSchema: schema,
  execute: findRooms
};

export function registerActions(registry) {
  registry.register(action);
}

