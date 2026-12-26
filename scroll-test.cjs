const launch = process.env.STUDIO_BROWSER
  ? require(process.env.STUDIO_BROWSER)
  : () => require("playwright").chromium.launch();
const assert = require("node:assert/strict");
(async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const client = await page.context().newCDPSession(page);
    await page.goto("http://127.0.0.1:4137");
    await page.waitForSelector(".lid");
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const nodes = Array.from(
        document.querySelectorAll("section .wrap,.stage"),
      );
      const start = nodes.map((n) => n.getBoundingClientRect().top + scrollY);
      window.drift = 0;
      window.samples = 0;
      window.log = [];
      function sample() {
        samples++;
        nodes.forEach((n, i) => {
          drift = Math.max(
            drift,
            Math.abs(n.getBoundingClientRect().top + scrollY - start[i]),
          );
        });
        if (log.at(-1) !== scrollY) log.push(scrollY);
        requestAnimationFrame(sample);
      }
      sample();
    });
    async function touch(type, y) {
      await client.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          y === null ? [] : [{ x: 188 + Math.round(Math.sin(y) * 4), y }],
      });
    }
    async function swipe(ys, speed) {
      await page.evaluate(() => {
        log = [scrollY];
      });
      await touch("touchStart", ys[0]);
      for (const y of ys.slice(1)) {
        await touch("touchMove", y);
        await page.waitForTimeout(speed);
      }
      await touch("touchEnd", null);
      await page.waitForTimeout(840);
      const result = await page.evaluate(() => ({
        first: log[0],
        last: scrollY,
        drift,
        samples,
        changes: log.length - 1,
      }));
      console.log(result);
      assert(result.changes > 1);
      assert(result.drift < 1);
    }
    await swipe(
      Array.from({ length: 25 }, (_, i) => 725 - i * 18),
      38,
    );
    await swipe([730, 662, 565, 458, 328, 192, 98], 8);
    await swipe(
      [226, 346, 467, 582, 661, 565, 427, 367, 431, 538, 622, 675],
      30,
    );
    for (const [width, height] of [
      [320, 568],
      [360, 740],
      [390, 844],
      [768, 1024],
      [1024, 768],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(200);
      const report = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        gaps: [...document.querySelectorAll(".stage")].map((s) => {
          const r = s.getBoundingClientRect();
          const c = s.parentElement
            .querySelector(".copy")
            .getBoundingClientRect();
          return Math.round(Math.max(r.top - c.bottom, r.left - c.right));
        }),
      }));
      console.log(width, report);
      assert(!report.overflow);
      if (width < 900) assert(report.gaps.every((g) => g > 0));
    }
  } finally {
    await browser.close();
  }
})();
