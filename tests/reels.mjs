import assert from "node:assert/strict";
export async function reels({ openPage, go, pause, shot }) {
  for (const kind of ["coffee", "pizza"]) {
    const page = await openPage(390, 844);
    try {
      await go(page, "/" + kind + "?lang=ar");
      if (kind === "coffee") {
        await page.click(".story-copy .primary");
        await pause(1350);
        await page.click(".roast");
        await page.click(".purchase button.primary");
      } else await page.click(".order");
      await pause(200);
      const data = () => page.evaluate(() => JSON.stringify(localStorage));
      const original = await data();
      assert.match(original, /qty/);
      await go(page, "/" + kind + "?mode=reel");
      const states = [];
      let last = "";
      const start = Date.now();
      while (Date.now() - start < 16000) {
        const state = await page.evaluate(() => {
          const e = document.querySelector("dialog");
          const now =
            e?.className === "cart"
              ? "cart " + document.querySelector(".total .money")?.textContent
              : e?.className || document.querySelector("h1")?.innerText;
          return {
            now,
            playing: document
              .querySelector("[data-playing]")
              ?.getAttribute("data-playing"),
            y: Math.round(scrollY),
          };
        });
        if (
          last !== state.now ||
          (state.y > 0 && kind === "pizza" && states.at(-1)?.y === 0)
        ) {
          states.push(state);
          last = state.now;
        }
        if (state.playing === "false") break;
        await pause(90);
      }
      console.log(kind, "Reel", states, Date.now() - start);
      await page.locator(".replay").waitFor();
      assert.equal(await data(), original);
      await shot(page, "reel-end-" + kind);
      const labels = states.map((s) => s.now);
      if (kind === "coffee") {
        assert.deepEqual(labels, ["نطحن", "نصبّ", "نرتشف"]);
        assert.ok(await page.locator(".c3").isEnabled());
      } else {
        for (const label of [
          "بوراتا",
          "مارغريتا",
          "فطر الغابة",
          "فلفل حار وعسل",
          "زيتون وفلفل مشوي",
          "detail",
          "cart 124 ₪",
          "done",
        ])
          assert.ok(labels.includes(label), label);
        assert.ok((await page.locator("#reserve").boundingBox()).y < 380);
      }
      await page.tap(".replay");
      await pause(1400);
      await page.touchscreen.tap(16, 143);
      await page.locator(".replay").waitFor();
      await pause(500);
      const pos = () =>
        page.evaluate(() => [
          scrollY,
          document.querySelector("h1")?.textContent,
        ]);
      const stopped = await pos();
      await pause(1150);
      assert.deepEqual(await pos(), stopped);
      assert.equal(await data(), original);
      await go(page, "/" + kind);
      assert.equal(await page.locator(".bag b").textContent(), "1");
      console.log(kind, "Replay, interaction stop and cart isolation passed");
    } catch (e) {
      await shot(page, "failure-reel-" + kind);
      throw e;
    } finally {
      await page.close();
    }
  }
}
