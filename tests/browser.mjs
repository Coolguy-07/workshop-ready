import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const venue = process.argv[2] || "http://127.0.0.1:4173";
const library = process.argv[3] || "http://localhost:4174";

const browser = await chromium.launch({channel:"chrome",headless:true});
try {
  const page = await browser.newPage({viewport:{width:1366,height:980}});
  const peerRequests = [];
  page.on("request",r => {if (new URL(r.url()).origin === library) peerRequests.push(r.url());});
  const pageErrors = [];
  page.on("pageerror", err => pageErrors.push(err.message));
  await page.goto(venue);
  const plan = page.locator("#result");
  async function search() {await page.getByRole("button",{name:"Find a workshop plan"}).click();}
  await search();
  await page.locator("#consent[open]").waitFor({timeout:10000});
  assert.deepEqual(peerRequests,[]);
  await page.getByRole("button",{name:"Keep rooms only"}).click();
  await plan.getByText(/You declined/).waitFor();
  assert.deepEqual(peerRequests,[]);
  await search();
  await page.getByRole("button",{name:"Allow this check"}).click();
  await page.waitForFunction(()=>!document.querySelector("#brief button").disabled);

  assert.ok(await plan.getByRole("link",{name:"Forum Kit"}).count());
  assert.ok(peerRequests.some(u=>u.endsWith("bridge/action-bridge.html")));
  await plan.locator("summary").click();
  assert.match(await plan.innerText(),/Pickup closes at 12:00/);
  await page.locator('[name="people"]').fill("80");
  const count = peerRequests.length;
  await search();
  await plan.getByRole("heading",{name:"No room fits this brief"}).waitFor();
  assert.equal(peerRequests.length,count);
  await page.locator('[name="people"]').fill("20");
  await page.locator('[name="ready"]').fill("14:00");
  await search();
  await page.getByRole("button",{name:"Allow this check"}).click();
  await plan.getByRole("heading",{name:"Room found, no matching kit"}).waitFor();
  await page.route(library+"/**",route => route.abort());
  await search();
  await page.getByRole("button",{name:"Allow this check"}).click();
  await plan.getByText(/could not be reached or verified/).waitFor();
  await page.unrouteAll();
  await page.getByRole("link",{name:"Assistant",exact:true}).click();
  await page.locator("#agent-app .ns-action-status").getByText("1 website actions connected").waitFor();
  // Exercise the actual model transport and tool receipt without spending credits.
  const provider = venue + "/test-provider/v1";
  let receivedToolResult = false;
  await page.route(provider + "/chat/completions", async route => {
    const request = route.request().postDataJSON();
    const toolResult = request.messages.find(message => message.role === "tool");
    let delta;
    if (toolResult) {
      const receipt = JSON.parse(toolResult.content);
      receivedToolResult = receipt.status === "succeeded" && receipt.result.matches[0].name === "Print Hall";
      delta = { content: receipt.result.matches[0].name };
    } else {
      delta = { tool_calls: [{ index: 0, id: "test-room-call", type: "function",
        function: { name: "website_find_rooms", arguments: JSON.stringify({
          day:"Saturday", start:"14:00", end:"16:00", people:20, stepFree:true
        }) }
      }] };
    }
    const chunk = {model:"test-model",choices:[{delta,finish_reason:toolResult ? "stop" : "tool_calls"}]};
    await route.fulfill({contentType:"text/event-stream",body:"data: " + JSON.stringify(chunk) + "\n\ndata: [DONE]\n\n"});
  });
  const answer = await page.evaluate(async router => {
    const { Engine } = await import("./runtime/engine.js");
    const engine = new Engine({originUrl:location.origin, routerOverride:router, modelOverride:"test-model", byokKey:"test-only"});
    return (await engine.runTurn("Find a step-free Saturday room for 20 people from 14:00 to 16:00.")).text;
  }, provider);
  assert.equal(receivedToolResult, true);
  assert.equal(answer, "Print Hall");
  await page.goto(library);
  await page.getByRole("button",{name:"Check availability"}).click();
  await plan.getByRole("link",{name:"Forum Kit"}).waitFor();
  await page.setViewportSize({width:375,height:812});
  await page.goto(venue);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
  await search();
  await page.getByRole("button",{name:"Allow this check"}).click();
  await plan.getByRole("link",{name:"Forum Kit"}).waitFor();
  assert.deepEqual(pageErrors, []);
  console.log("PASS: consent, zero pre-consent requests, remote bridge, conflict, no room, no kit, peer outage, chat mount, independent library, mobile.");
} finally {await browser.close();}

