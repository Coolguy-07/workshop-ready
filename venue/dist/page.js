import { rooms } from "./catalog.js";
import { venueOrigin,libraryOrigin } from "./config.js";
import { planWorkshop } from "./guided.js";
import { form,result,headline,listing,exclusions,card,query,validateTimes,node } from "./ui.js";

for (const r of rooms) card(r.id,r.name,r.area,[r.seats + " seats · " + r.access,r.days.join(", ") + " · " + r.open + "–" + r.close]);
const dialog = document.querySelector("#consent");
function consent(info) {
  const q = JSON.parse(info.requestText);
  if (info.peerOrigin !== new URL(libraryOrigin).host) return "decline";
  document.querySelector("#scope").textContent = q.day + ", " + q.start + "–" + q.end + ". Earliest pickup " + q.ready + ". Requested equipment: " + (q.equipment === "both" ? "projector and microphones" : q.equipment) + ".";
  document.querySelector("#destination").textContent = "Send these details to " + info.peerOrigin;
  dialog.returnValue = "decline";
  const decision = new Promise(resolve => dialog.addEventListener("close",() => resolve(dialog.returnValue === "allow" ? "allow" : "decline"),{once:true}));
  dialog.showModal();
  return decision;
}
function show(plan,q) {
  const {rooms:found,kits,state} = plan;
  let title = "Rooms available";
  let note = q.day + " · " + q.start + "–" + q.end + " · " + q.people + " people";
  if (!found.matches.length) { title = "No room fits this brief"; note += ". Adjust the time, group size or access requirement."; }
  else if (state === "checked") title = kits.matches.length ? "Your workshop plan" : "Room found, no matching kit";
  else if (state === "declined") note += ". You declined the library check. Equipment is unverified.";
  else if (state === "unavailable") note += ". The library could not be reached or verified. Retry the search to check equipment.";
  else note += ". No equipment requested.";
  headline(title,note);
  for (const r of found.matches) listing(r.name,r.url,r.seats + " seats · " + r.access,venueOrigin);
  for (const k of kits?.matches || []) listing(k.name,k.url,"Collect at " + k.pickup + " from " + k.desk + ". Arrive by " + k.arrive + ". Return at " + k.returnAt + " (due " + k.due + ").",libraryOrigin);
  if (kits && !kits.matches.length) result.append(node("p","Check the exclusions below or try an earlier pickup."));
  exclusions([...found.excluded,...(kits?.excluded || [])]);
}
form.elements.equipment.addEventListener("change",() => form.elements.ready.disabled = form.elements.equipment.value === "none");
form.addEventListener("submit",async event => {
  event.preventDefault();
  if (!validateTimes()) return;
  const q = query();
  q.people = Number(q.people);
  q.stepFree = form.elements.stepFree.checked;
  const controls = [...form.elements].filter(el => !el.disabled);
  controls.forEach(el => el.disabled = true);
  headline("Checking your brief","Looking up room capacity, access and opening hours.");
  try { show(await planWorkshop(q,consent),q); }
  catch { headline("The planner could not finish","Check your connection and try the search again."); }
  finally { controls.forEach(el => el.disabled = false); }
});

