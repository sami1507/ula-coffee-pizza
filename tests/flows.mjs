import assert from "node:assert/strict";

export async function flows({ openPage, go, pause, shot, scroll }) {
  if (!process.argv.includes("--touch")) {
    const page = await openPage();
    const select = (s) => page.locator(s).first();
    const click = (s) => select(s).click();
    const read = (s) => select(s).innerText();
    const price = async (s, n) =>
      assert.equal(await read(s + " .money"), n + " ₪");
    const check = async (s, exp) => assert.equal(await read(s), exp);
    const bag = () => click(".bag");
    const esc = () => page.keyboard.press("Escape");
    async function idle() {
      await page.waitForTimeout(650);
    }
    async function capture(id) {
      await pause(360);
      await shot(page, id);
    }
    try {
      await go(page, "/");
      await check("h1", "نطحن");
      await scroll(page, 0.46);
      const water = await select(".liquid g g").getAttribute("transform");
      await scroll(page, 0.68);
      assert.equal(await select(".wave").isVisible(), true);
      await scroll(page, 0.46);
      assert.equal(
        await select(".liquid g g").getAttribute("transform"),
        water,
      );
      await scroll(page, 1);
      await click(".bean-card.c0");
      await price(".purchase", 58);
      await click(".choices label:nth-child(2)");
      await click(".qty button:last-child");
      await price(".purchase", 116);
      await click(".purchase .primary");
      await check(".bag b", "2");
      await bag();
      assert.match(await read(".cart-row p"), /مطحون/);
      await price(".total", 116);
      await esc();
      assert.ok(
        await select(".bag").evaluate((el) => el === document.activeElement),
      );
      await scroll(page, 0);
      await click(".story-copy .primary");
      await pause(1300);
      assert.ok((await select(".catalog").boundingBox()).y < 220);
      await capture("coffee-shop");
      await click(".roast:nth-child(3)");
      await check(".feature h2", "البرازيل");
      await price(".purchase", 49);
      await esc();
      await click(".lang");
      await page.waitForURL("**/?lang=en");
      await page.waitForSelector("html[dir=ltr]");
      await go(page, "/coffee");
      await check("h1", "GRIND");
      await check(".bag b", "2");
      await click(".switch");
      await page.waitForURL("**/pizza?lang=en");
      await page.waitForSelector("html[dir=ltr]");
      await check(".bag b", "0");
      console.log(
        "Coffee reverse, products, jump, bag, focus, language and isolation passed",
      );
      await go(page, "/pizza?lang=ar");
      const y0 = (await select(".order").boundingBox()).y;
      const prices = [62, 48, 56, 58, 52];
      for (let i = 0; i < 5; i++) {
        await price(".order", prices[i]);
        assert.ok(Math.abs((await select(".order").boundingBox()).y - y0) < 2);
        if (i === 4) await shot(page, "pizza-olive");
        await click(".next");
        await idle();
      }
      await check("h1", "بوراتا");
      assert.match(await select(".wood").getAttribute("style"), /360deg/);
      await page.keyboard.press("ArrowRight");
      await idle();
      await price(".order", 52);
      await page.keyboard.press("ArrowLeft");
      await idle();
      await price(".order", 62);
      await page.mouse.move(315, 350);
      await page.mouse.down();
      await page.mouse.move(670, 349, { steps: 3 });
      await page.mouse.up();
      await idle();
      await price(".order", 48);
      await page.mouse.move(655, 380);
      await page.mouse.down();
      await page.mouse.move(730, 380, { steps: 3 });
      await page.mouse.move(259, 380, { steps: 5 });
      await page.mouse.up();
      await idle();
      await price(".order", 62);
      assert.equal(await page.locator("dialog").count(), 0);
      await check(".bag b", "0");
      await click(".active.pie");
      await check(".feature h2", "بوراتا");
      await price(".purchase", 62);
      await click(".choices label:nth-child(2)");
      await price(".purchase", 74);
      await click(".extra");
      await price(".purchase", 82);
      await capture("pizza-details");
      await click(".purchase .primary");
      await bag();
      await price(".total", 82);
      await click(".cart-row .circle");
      await check(".status p", "السلّة فاضية");
      await esc();
      await click(".details-link");
      await price(".purchase", 62);
      await click(".purchase .primary");
      await check(".bag b", "1");
      await bag();
      await price(".total", 62);
      await click(".qty button:last-child");
      await price(".total", 124);
      await capture("pizza-cart");
      await click(".qty button:first-child");
      await price(".total", 62);
      await esc();
      await page.reload();
      await pause(650);
      await check(".bag b", "1");
      await bag();
      await click(".wide");
      await check("#modal-title", "اكتملت التجربة، لم يُرسل طلب للمطعم");
      await click(".done .primary");
      await check(".bag b", "0");
      await click('header a[href="#oven"]');
      await pause(1000);
      await capture("pizza-oven");
      await click('header a[href="#menu"]');
      await pause(1100);
      await click(".quick button:nth-of-type(3)");
      await check(".feature h2", "فطر الغابة");
      await price(".purchase", 56);
      await click(".purchase .primary");
      await bag();
      await click(".under");
      await esc();
      await check(".bag b", "0");
      console.log(
        "Carousel, rapid/reverse drag, wrap, options, pickup, menu and reload passed",
      );
      await click('header a[href="#reserve"]');
      await pause(2100);
      await capture("pizza-reserve");
      await click("form button");
      await select("form [role=alert]").waitFor();
      await select("[name=name]").fill("تجربة");
      await select("[name=date]").fill("2020-01-01");
      await click("form button");
      assert.match(await read("form [role=alert]"), /تاريخ/);
      await select("[name=date]").fill("2039-04-15");
      await select("[name=time]").fill("23:00");
      await click("form button");
      assert.match(await read("form [role=alert]"), /ساعات/);
      await select("[name=time]").fill("19:00");
      await select("[name=guests]").fill("0");
      await click("form button");
      assert.match(await read("form [role=alert]"), /الضيوف/);
      await select("[name=guests]").fill("3");
      await click("form button");
      await select(".reserved").waitFor();
      assert.ok(
        !JSON.stringify(await page.evaluate(() => localStorage)).includes(
          "تجربة",
        ),
      );
      await click(".reserved button");
      assert.equal(await select("[name=name]").inputValue(), "");
      await page.evaluate(() =>
        Object.defineProperty(navigator, "clipboard", {
          value: undefined,
          configurable: true,
        }),
      );
      await click("footer button");
      await click(".share-actions .secondary");
      assert.match(await select("textarea").inputValue(), /\/pizza\?lang=ar$/);
      await click(".share-actions .primary");
      assert.equal(
        await select("textarea").inputValue(),
        "مرحبا علا، جرّبت موقع بيتزا وحابب أعمل إشي مشابه لمشروعي",
      );
      await esc();
      console.log(
        "Invalid and valid reservations, no personal storage, manual sharing passed",
      );
      await page.emulateMedia({ reducedMotion: "reduce" });
      await go(page, "/coffee");
      assert.equal(await page.locator(".stage").count(), 3);
      for (const h of await page.locator(".stage").all())
        assert.equal(
          await h.evaluate((e) => getComputedStyle(e).position),
          "relative",
        );
      await click(".c1");
      await price(".purchase", 54);
      await esc();
      await bag();
      await click(".under");
      await esc();
      console.log("Reduced motion and coffee clear passed");
    } catch (e) {
      await shot(page, "failure");
      throw e;
    } finally {
      await page.close();
    }
  }
  const mobile = await openPage(390, 844);
  try {
    await go(mobile, "/pizza?lang=ar");
    await mobile.tap(".details-link");
    await pause(450);
    await mobile.tap(".close");
    await pause(300);
    const cdp = await mobile.context().newCDPSession(mobile);
    async function swipe(x0, y0, x1, y1) {
      const touch = (type, x, y) =>
        cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: x ? [{ x, y }] : [],
        });
      await touch("touchStart", x0, y0);
      for (let i = 1; i <= 8; i++) {
        await touch(
          "touchMove",
          x0 + (i * (x1 - x0)) / 8,
          y0 + (i * (y1 - y0)) / 8,
        );
        await pause(30);
      }
      await pause(70);
      await touch("touchEnd");
      await pause(1050);
    }
    await swipe(92, 225, 302, 227);
    assert.equal(await mobile.locator("h1").innerText(), "مارغريتا");
    await swipe(288, 230, 81, 236);
    assert.equal(await mobile.locator("h1").innerText(), "بوراتا");
    assert.equal(await mobile.locator("dialog").count(), 0);
    await mobile.tap(".details-link");
    await pause(390);
    await shot(mobile, "pizza-sheet");
    await mobile.tap(".purchase .primary");
    await mobile.tap(".bag");
    await mobile.tap(".qty button:last-child");
    assert.equal(await mobile.locator(".total .money").innerText(), "124 ₪");
    await pause(300);
    await shot(mobile, "pizza-mobile-cart");
    await mobile.tap(".close");
    await swipe(154, 355, 158, 124);
    assert.ok(await mobile.evaluate(() => window.scrollY > 50));
    await mobile.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await pause(500);
    await mobile.tap(".hamburger");
    await mobile.tap('dialog nav a[href="#menu"]');
    await pause(1300);
    assert.ok((await mobile.locator("#menu").boundingBox()).y < 175);
    await go(mobile, "/coffee?lang=en");
    await scroll(mobile, 1);
    await mobile.tap(".c3");
    assert.equal(await mobile.locator(".purchase .money").innerText(), "46 ₪");
    await mobile.tap(".close");
    console.log(
      "Touch swipe, sheet, cart, vertical scroll, mobile nav and coffee passed",
    );
  } catch (e) {
    await shot(mobile, "failure-mobile");
    throw e;
  } finally {
    await mobile.close();
  }
}
