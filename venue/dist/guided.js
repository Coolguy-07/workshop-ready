import { Engine } from "./runtime/engine.js";

// The guided form supplies structured intent. This bounded tool selector replaces
// only the model call. The official engine validates networks, gates consent,
// executes the peer locally and reads its actions through the cross-origin bridge.
function call(name, args, tools) {
  if (!tools.some(t => t.function.name === name)) throw new Error("Unavailable tool: " + name);
  return { content:"", toolCalls:[{id:crypto.randomUUID(),type:"function",function:{name,arguments:JSON.stringify(args)}}] };
}
const finish = value => ({content:JSON.stringify(value), toolCalls:[]});

function readReceipt(message) {
  const receipt = JSON.parse(message.content);
  if (receipt.status !== "succeeded" || !receipt.result?.ok) throw new Error(receipt.result?.reason || "The catalog read failed.");
  return receipt.result;
}

function guidedChat(isTop, { messages, tools }) {
  const query = JSON.parse(messages.find(m => m.role === "user").content);
  const receipts = messages.filter(m => m.role === "tool");
  if (!isTop) {
    if (!receipts.length) return call("website_check_kits",query,tools);
    return finish(readReceipt(receipts[0]));
  }
  const {day,start,end,people,stepFree,ready,equipment} = query;
  if (!receipts.length) return call("website_find_rooms",{day,start,end,people,stepFree},tools);
  const rooms = readReceipt(receipts[0]);
  if (!rooms.matches.length || equipment === "none") return finish({rooms,state:"rooms-only"});
  const peerQuery = {day,start,end,ready,equipment};
  if (receipts.length === 1) return call("equipment_library",{request:JSON.stringify(peerQuery)},tools);
  if (receipts[1].content.startsWith("The user declined")) return finish({rooms,state:"declined"});
  try {
    const envelope = JSON.parse(receipts[1].content);
    const kits = JSON.parse(envelope.text);
    if (kits.ok && Array.isArray(kits.matches) && Array.isArray(kits.excluded)) return finish({rooms,kits,state:"checked"});
  } catch { /* Peer may return a plain error when offline. Keep verified rooms. */ }
  return finish({rooms,state:"unavailable"});
}

class GuidedEngine extends Engine {
  async _compile(base, manifest, entry, options = {}) {
    const compiled = await super._compile(base,manifest,entry,options);
    compiled.llm.chat = request => guidedChat(options.isTop === true,request);
    return compiled;
  }
}

export async function planWorkshop(query, consent) {
  const engine = new GuidedEngine({originUrl:location.origin});
  engine.onConsent = consent;
  const result = await engine.runTurn(JSON.stringify(query));
  return JSON.parse(result.text);
}

