const panel = document.querySelector("#assistant");
panel.addEventListener("toggle", async () => {
  if (!panel.open || panel.dataset.started) return;
  panel.dataset.started = "true";
  try {
    const { boot } = await import("./runtime/index.js");
    await boot("#agent-app", { originUrl: new URL("./", import.meta.url).href });
  } catch {
    panel.querySelector(".assistant-note").textContent = "The assistant could not start. Close and reopen this panel to retry.";
    delete panel.dataset.started;
  }
});

