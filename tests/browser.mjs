import { chromium } from "playwright";
import { existsSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import sharp from "sharp";
const base =
  process.env.TEST_URL ||
  (process.argv.includes("--production")
    ? "http://localhost:3211"
    : "http://localhost:3210");
const all = process.argv.length === 2 || process.argv.includes("--all");
const browser = await chromium.launch({
  channel: existsSync("C:/Program Files/Google/Chrome/Application/chrome.exe")
    ? "chrome"
    : undefined,
});
const errors = [];
mkdirSync("evidence", { recursive: true });
mkdirSync("tmp", { recursive: true });
const pause = (ms = 150) => new Promise((res) => setTimeout(res, ms));
async function openPage(width = 1440, height = 900) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 800,
    hasTouch: width < 800,
  });
  page.setDefaultTimeout(7000);
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error("Page error", e.message);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      console.error(msg.text().slice(-400));
      errors.push(msg.text().slice(0, 100));
    }
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  return page;
}
async function go(page, url) {
  assert.equal((await page.goto(base + url, { timeout: 30000 })).status(), 200);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.querySelectorAll("img:not([loading=lazy])")].map((i) =>
        i.decode(),
      ),
    );
  });
  await pause(520);
}
async function scroll(page, p) {
  await page.evaluate(
    (p) =>
      window.scrollTo({
        top:
          (document.querySelector("#story").offsetHeight -
            document.querySelector(".stage").clientHeight) *
          p,
        behavior: "instant",
      }),
    p,
  );
  await pause(300);
}
async function shot(page, name) {
  const buf = await page.screenshot({ path: "evidence/" + name + ".png" });
  await sharp(buf)
    .resize({ width: 900, withoutEnlargement: true })
    .png()
    .toFile("tmp/" + name + ".png");
}
async function visuals(fast) {
  for (const [width, height] of process.argv.includes("--extra")
    ? [
        [1366, 768],
        [360, 640],
        [1024, 768],
        [768, 700],
      ]
    : [
        [1440, 900],
        [390, 844],
        [768, 1024],
        [360, 740],
      ]) {
    const page = await openPage(width, height);
    for (const lang of ["ar", "en"]) {
      for (const kind of ["coffee", "pizza"]) {
        const id = kind + "-" + lang + "-" + width;
        await go(page, "/" + kind + "?lang=" + lang);
        console.log(
          id,
          await page.locator("html").getAttribute("dir"),
          await page.evaluate(() => [
            document.documentElement.scrollWidth,
            document.querySelector("h1").innerText,
            document.querySelector("main .primary").getBoundingClientRect()
              .bottom,
          ]),
        );
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
        );
        assert.equal(
          await page.getAttribute("html", "dir"),
          lang === "ar" ? "rtl" : "ltr",
        );
        assert.ok(
          await page
            .locator("main .primary")
            .first()
            .evaluate((b) => b.getBoundingClientRect().bottom <= innerHeight),
        );
        if (process.argv.includes("--extra")) {
          await page.screenshot({ path: "tmp/extra-" + id + ".png" });
          if (kind === "coffee") await scroll(page, 0.48);
          else {
            await page.click(".prev");
            await pause(680);
          }
          await page.screenshot({ path: "tmp/extra-" + id + "-alt.png" });
          continue;
        }
        await shot(page, id);
        if (kind === "coffee" && lang === "ar" && [390, 1440].includes(width)) {
          for (const [name, p] of [
            ["link", 0.191],
            ["pour", 0.47],
            ["wave", width === 390 ? 0.699 : 0.672],
            ["sip", 1],
          ]) {
            await scroll(page, p);
            await shot(page, id + "-" + name);
          }
        }
      }
      if (fast) break;
    }
    await page.close();
    if (fast && width === 390) break;
  }
}
try {
  const env = { openPage, go, pause, shot, scroll };
  if (process.argv.includes("--previews")) {
    const page = await openPage(1440, 756);
    for (const kind of ["coffee", "pizza"]) {
      await go(page, "/" + kind + "?lang=ar");
      await sharp(await page.screenshot())
        .resize(1200, 630)
        .jpeg({ quality: 91, mozjpeg: true })
        .toFile("public/" + kind + ".jpg");
    }
    await page.close();
  }
  if (
    all ||
    process.argv.includes("--fast") ||
    process.argv.includes("--visual") ||
    process.argv.includes("--extra")
  )
    await visuals(process.argv.includes("--fast"));
  if (
    all ||
    process.argv.includes("--flows") ||
    process.argv.includes("--touch")
  )
    await (await import("./flows.mjs")).flows(env);
  if (all || process.argv.includes("--reels"))
    await (await import("./reels.mjs")).reels(env);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
