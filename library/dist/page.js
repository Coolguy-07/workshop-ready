import { kits,checkKits } from "./catalog.js";
import { libraryOrigin } from "./config.js";
import { form,headline,listing,exclusions,card,query,validateTimes } from "./ui.js";

for (const k of kits) card(k.id,k.name,k.desk,[k.items.join(" + "),k.days.join(", ") + " · collect " + k.pickupOpen + "–" + k.pickupClose,"Return by " + k.due]);
form.addEventListener("submit",event => {
  event.preventDefault();
  if (!validateTimes()) return;
  const q = query(), found = checkKits(q);
  if (!found.ok) { headline("Check the brief",found.reason); return; }
  headline(found.matches.length ? "Available equipment" : "No kit fits this brief",q.day + " · workshop " + q.start + "–" + q.end);
  for (const k of found.matches) listing(k.name,k.url,"Collect " + k.pickup + " at " + k.desk + " · arrive " + k.arrive + " · return " + k.returnAt,libraryOrigin);
  exclusions(found.excluded);
});

