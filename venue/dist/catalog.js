export const days = ["Friday", "Saturday", "Sunday"];
const clock = "^(?:[01][0-9]|2[0-3]):[0-5][0-9]$";
export const scheduleFields = {
  day: { type: "string", enum: days },
  start: { type: "string", description: "24-hour HH:MM" },
  end: { type: "string", description: "24-hour HH:MM" }
};

export function validWindow({day, start, end}) {
  const valid = new RegExp(clock);
  return days.includes(day) && valid.test(start) && valid.test(end) && start < end;
}

import { venueOrigin } from "./config.js";

export const rooms = [
  { id: "print-hall", name: "Print Hall", area: "Old Mill Quarter", seats: 28, stepFree: true, access: "Level entrance from Mill Lane", days: ["Friday", "Saturday"], open: "09:00", close: "18:00" },
  { id: "garden-studio", name: "Garden Studio", area: "South Courtyard", seats: 12, stepFree: true, access: "Ramp at the garden entrance", days: days, open: "10:00", close: "17:00" },
  { id: "loft-room", name: "The Loft", area: "East Arcade", seats: 36, stepFree: false, access: "One flight of stairs", days: ["Saturday", "Sunday"], open: "11:00", close: "20:00" }
];
export const schema = {
  type: "object", additionalProperties: false,
  properties: { ...scheduleFields, people: {type:"integer", minimum:1, maximum:200}, stepFree: {type:"boolean"} },
  required: ["day", "start", "end", "people", "stepFree"]
};

export function findRooms(query) {
  if (!validWindow(query) || !Number.isInteger(query.people) || query.people < 1 || query.people > 200 || typeof query.stepFree !== "boolean") {
    return { ok:false, reason:"Use a valid same-day time window and a group size of 1–200." };
  }
  const matches = [], excluded = [];
  for (const room of rooms) {
    const reasons = [];
    if (!room.days.includes(query.day)) reasons.push("Closed on " + query.day);
    else if (query.start < room.open || query.end > room.close) reasons.push("Available " + room.open + "–" + room.close);
    if (query.people > room.seats) reasons.push("Seats " + room.seats + " people");
    if (query.stepFree && !room.stepFree) reasons.push(room.access);
    const listing = { ...room, url:venueOrigin + "/#" + room.id };
    if (reasons.length) excluded.push({ ...listing, reasons });
    else matches.push(listing);
  }
  return { ok:true, matches, excluded };
}

