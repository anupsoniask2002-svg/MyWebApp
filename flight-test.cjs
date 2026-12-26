const launch = process.env.STUDIO_BROWSER
    ? require(process.env.STUDIO_BROWSER)
    : () => require("playwright").chromium.launch(),
  assert = require("node:assert/strict");
(async () => {
  const b = await launch();
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 160));
    });
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto("file://" + process.cwd() + "/AnupStudio.html");
    await p.waitForSelector(".aircraft .lid");
    // Check all intermediate poses, including frames where the lid faces away.
    await p.evaluate(() => {
      const rig = document.querySelector(".aircraft");
      const deck = rig.querySelector(".deck");
      window.flightCheck = { frames: 0, failed: 0 };
      const observer = new MutationObserver(() => {
        if (+rig.style.opacity < 0.01) return;
        flightCheck.frames++;
        if (
          deck.style.display === "none" ||
          deck.querySelectorAll(".keys i").length !== 85 ||
          rig.querySelectorAll(".metal:not(.backplate)").length ||
          [...rig.querySelectorAll(".ports")].filter(
            (edge) => edge.style.display !== "none",
          ).length > 1
        )
          flightCheck.failed++;
      });
      observer.observe(deck, { attributes: true, attributeFilter: ["style"] });
    });
    const poses = {};
    for (const pos of [
      0, 0.42, 1, 1.43, 2, 2.51, 3, 3.47, 3.508, 4, 3.508, 3.47, 2.51, 1.43,
      0.42, 0,
    ]) {
      await p.evaluate((t) => {
        const s = document.querySelectorAll("section"),
          i = Math.min(Math.floor(t), 3);
        scrollTo({
          top: s[i].offsetTop + (s[i + 1].offsetTop - s[i].offsetTop) * (t - i),
          behavior: "instant",
        });
      }, pos);
      await p.waitForTimeout(940);
      const pose = await p.evaluate(() => {
        const el = document.querySelector(".aircraft"),
          lid = el.querySelector(".lid"),
          deck = el.querySelector(".deck");
        return [
          scrollY,
          +el.style.opacity,
          lid.style.display === "none" ? null : lid.style.transform,
          deck.style.transform,
          el.style.transform,
        ];
      });
      console.log(pos, pose[0], pose[1]);
      if (pos % 1) assert(pose[1] > 0.9);
      if (poses[pos]) assert.deepEqual(pose, poses[pos]);
      poses[pos] = pose;
    }
    const check = await p.evaluate(() => window.flightCheck);
    console.log("Keyboard visibility", check);
    assert(check.frames > 20);
    assert.equal(check.failed, 0);
    assert.deepEqual(errors, []);
    console.log("Flight reversal PASS");
  } finally {
    await b.close();
  }
})();
