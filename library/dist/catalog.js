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

import { libraryOrigin } from "./config.js";

export const kits = [
  {id:"field-kit", name:"Field Kit", items:["projector","microphones"], desk:"West Desk", days:days, pickupOpen:"09:00", pickupClose:"12:00", due:"19:00"},
  {id:"forum-kit", name:"Forum Kit", items:["projector","microphones"], desk:"Market Desk", days:["Friday","Saturday"], pickupOpen:"12:30", pickupClose:"15:00", due:"19:00"},
  {id:"sound-kit", name:"Sound Kit", items:["microphones"], desk:"Market Desk", days:days, pickupOpen:"10:00", pickupClose:"16:00", due:"20:00"}
];
export const schema = {
  type:"object", additionalProperties:false,
  properties:{ ...scheduleFields, ready:{ type:"string",description:"24-hour HH:MM" }, equipment:{type:"string",enum:["both","projector","microphones"]} },
  required:["day","start","end","ready","equipment"]
};
const minutes = time => Number(time.slice(0,2))*60 + Number(time.slice(3));
const formatTime = n => String(Math.floor(n/60)).padStart(2,"0") + ":" + String(n%60).padStart(2,"0");
export const travelMinutes = 20;

export function checkKits(query) {
  if (!validWindow(query) || !new RegExp(clock).test(query.ready) || !schema.properties.equipment.enum.includes(query.equipment)) {
    return {ok:false,reason:"Choose a valid day, workshop period, pickup time and equipment type."};
  }
  const wanted = query.equipment === "both" ? ["projector","microphones"] : [query.equipment];
  const matches = [], excluded = [];
  for (const kit of kits) {
    const reasons = [];
    const pickup = query.ready > kit.pickupOpen ? query.ready : kit.pickupOpen;
    if (!kit.days.includes(query.day)) reasons.push("Closed on " + query.day);
    const missing = wanted.filter(item => !kit.items.includes(item));
    if (missing.length) reasons.push("Missing " + missing.join(" and "));
    if (pickup > kit.pickupClose) reasons.push("Pickup closes at " + kit.pickupClose + ", before your " + query.ready + " pickup");
    else if (minutes(pickup) + travelMinutes > minutes(query.start)) reasons.push("Allow 20 minutes from pickup to the room");
    if (minutes(query.end) + travelMinutes > minutes(kit.due)) reasons.push("Return is due at " + kit.due + ", including the 20-minute return trip");
    const listing = {...kit,url:libraryOrigin + "/#" + kit.id};
    if (reasons.length) excluded.push({...listing,reasons});
    else matches.push({...listing,pickup,arrive:formatTime(minutes(pickup)+travelMinutes),returnAt:formatTime(minutes(query.end)+travelMinutes)});
  }
  return {ok:true,matches,excluded,travelMinutes};
}

