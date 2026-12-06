import test from "node:test";
import assert from "node:assert/strict";
import { findRooms } from "./venue/dist/catalog.js";
import { checkKits } from "./library/dist/catalog.js";

const room = {day:"Saturday",start:"14:00",end:"16:00",people:20,stepFree:true};
const kit = {day:room.day,start:room.start,end:room.end,ready:"13:00",equipment:"both"};

test("capacity and access are enforced independently",() => {
  assert.deepEqual(findRooms(room).matches.map(r=>r.id),["print-hall"]);
  assert.equal(findRooms({...room,people:29}).matches.length,0);
  assert.deepEqual(findRooms({...room,stepFree:false,people:29}).matches.map(r=>r.id),["loft-room"]);
});
test("each kit must cover the workshop and both travel legs",() => {
  const result = checkKits(kit);
  assert.deepEqual(result.matches.map(k=>[k.id,k.pickup,k.arrive,k.returnAt]),[["forum-kit","13:00","13:20","16:20"]]);
  assert.match(result.excluded.find(k=>k.id==="field-kit").reasons[0],/12:00/);
  assert.equal(checkKits({...kit,ready:"13:40"}).matches.length,1);
  assert.equal(checkKits({...kit,ready:"13:41"}).matches.length,0);
  assert.equal(checkKits({...kit,end:"18:40"}).matches.length,1);
  assert.equal(checkKits({...kit,end:"18:41"}).matches.length,0);
});
test("closed days and invalid periods cannot produce a match",() => {
  assert.equal(checkKits({...kit,day:"Sunday"}).matches.length,0);
  assert.equal(findRooms({...room,day:"Monday"}).ok,false);
  assert.equal(findRooms({...room,start:room.end}).ok,false);
  assert.equal(checkKits({...kit,ready:"25:00"}).ok,false);
});

