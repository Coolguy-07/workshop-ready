export const form = document.querySelector("#brief");
export const result = document.querySelector("#result");
export function node(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}
export function headline(title, detail) {
  result.replaceChildren(node("div","Planning desk","eyebrow"),node("h2",title));
  if (detail) result.append(node("p",detail));
}
export function listing(title, path, details, origin) {
  const url = new URL(path,origin);
  const heading = node("h3");
  if (url.origin === origin && ["http:","https:"].includes(url.protocol)) {
    const link = node("a",title);
    link.href = url.href;
    heading.append(link);
  } else heading.textContent = title;
  result.append(heading,node("p",details));
}
export function exclusions(rows) {
  if (!rows.length) return;
  const box = node("details"), list = node("ul");
  box.append(node("summary","Why other listings were excluded"),list);
  for (const row of rows) list.append(node("li",row.name + " · " + row.reasons.join(". ")));
  result.append(box);
}
export function card(id,name,meta,lines) {
  const el = node("article",undefined,"card");
  el.id = id;
  el.append(node("div",meta,"card-meta"),node("h3",name),...lines.map(line => node("p",line)));
  document.querySelector("#listings").append(el);
}
export function query() {
  const data = Object.fromEntries(new FormData(form));
  return data;
}
export function validateTimes() {
  form.elements.end.setCustomValidity(form.elements.end.value <= form.elements.start.value ? "End time must be after start time." : "");
  return form.reportValidity();
}
form.addEventListener("input",() => form.elements.end.setCustomValidity(""));
document.querySelector("#agent-link").addEventListener("click",() => document.querySelector("#assistant").open = true);
if (location.hash === "#assistant") document.querySelector("#assistant").open = true;

