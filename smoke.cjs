require("node:fs").mkdirSync("test-output", { recursive: true });
const launch = process.env.STUDIO_BROWSER
    ? require(process.env.STUDIO_BROWSER)
    : () => require("playwright").chromium.launch(),
  assert = require("node:assert/strict");
(async () => {
  const b = await launch();
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(6000);
    const errors = [],
      requests = [];
    p.on("request", (r) => requests.push([r.url(), r.method()]));
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const response = await p.goto("http://127.0.0.1:4137");
    const headers = await response.allHeaders();
    for (const h of require("./dist/vercel.json").headers[0].headers)
      assert.equal(headers[h.key.toLowerCase()], h.value);
    const click = (s) => p.locator(s).click();
    await click(".menu");
    await click('a[href="#apps"]');
    await p.locator(".handset").waitFor();
    assert((await p.locator(".handset").boundingBox()).height > 250);
    await click('[data-example="app"]');
    await click("#concept button");
    assert.equal(await p.inputValue("#service"), "7");
    await p.fill("#idea", "A booking app for my studio");
    await click("#brief button");
    assert.equal(await p.textContent("#deposit"), "₹12,500");
    await click("#edit");
    assert.equal(await p.inputValue("#idea"), "A booking app for my studio");
    await click("#brief button");
    await click("#checkout");
    await p.locator("#pay img").waitFor();
    await p.screenshot({ path: "test-output/pay.png" });
    await click("#simulate");
    await p.locator("#success").waitFor();
    await click("#done");
    await click("#studio [data-start]");
    assert.equal(await p.inputValue("#idea"), "");
    await p.keyboard.press("Escape");
    await click("#studio .secondary");
    await click('.switch [data-tab="app"]');
    assert.equal(await p.textContent("article:first-child strong"), "₹7,999");
    await click("#all");
    assert.equal(await p.locator("#catalog button").count(), 11);
    await click("#catalog button:last-child");
    assert.equal(await p.inputValue("#service"), "10");
    await click(".close");
    await click("#sound");
    await click("#sound");
    await p.setViewportSize({ width: 320, height: 568 });
    await p.locator("#pricing").scrollIntoViewIfNeeded();
    await p.screenshot({ path: "test-output/compact.png" });
    await p.setViewportSize({ width: 1280, height: 800 });
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await click('nav a[href="#websites"]');
    await p.waitForTimeout(1700);
    assert((await p.locator(".lid").boundingBox()).width > 300);
    await p.screenshot({ path: "test-output/normal.png" });
    await p.mouse.move(910, 360);
    await p.mouse.down();
    await p.mouse.move(1020, 360, { steps: 8 });
    await p.mouse.up();
    await click('[data-example="web"]');
    await click(".close");
    await click('nav a[href="#pricing"]');
    await p.waitForTimeout(1600);
    await click("article:first-child button");
    await click(".close");
    assert(
      requests.every(
        ([url, m]) =>
          url.startsWith("http://127.0.0.1:4137/") &&
          !url.includes("?") &&
          m === "GET",
      ),
    );
    assert.deepEqual(
      await p.evaluate(() => [
        localStorage.length,
        sessionStorage.length,
        document.cookie,
      ]),
      [0, 0, ""],
    );
    console.log(
      "Requests",
      requests.map((r) => r[0].split("/").pop()),
      "errors",
      errors,
    );
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    await b.close();
  }
})();
