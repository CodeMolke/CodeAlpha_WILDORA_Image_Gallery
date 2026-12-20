const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const output = path.join(root, ".formatter-cache", "test-artifacts");
fs.mkdirSync(output, { recursive: true });
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".md": "text/plain",
};
const server = http.createServer((request, response) => {
  const url = new URL(request.url, "http://localhost");
  const target = path.resolve(
    root,
    "." +
      (url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname)),
  );
  if (!target.startsWith(root + path.sep)) return response.writeHead(403).end();
  fs.readFile(target, (error, data) => {
    if (error) return response.writeHead(404).end();
    response.writeHead(200, {
      "Content-Type": mime[path.extname(target)] || "application/octet-stream",
    });
    response.end(data);
  });
});
const passed = [];
async function check(name, test) {
  await test();
  passed.push(name);
  console.log(`PASS ${name}`);
}
const screenshot = (page, name) =>
  page.screenshot({ path: path.join(output, name + ".png") });
let browser;
(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const systemChrome = [
    process.env.WILDORA_BROWSER,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  ].find((file) => file && fs.existsSync(file));
  browser = await chromium.launch({
    headless: true,
    ...(systemChrome ? { executablePath: systemChrome } : {}),
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  const errors = [],
    failures = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) failures.push(response.url());
  });
  await page.goto(base);
  await page.waitForFunction(
    () => document.documentElement.dataset.realmReady === "true",
  );
  await check(
    "Original generated opening loads, starts muted, and finishes",
    async () => {
      await page.locator("#intro.playing").waitFor();
      assert.equal(
        await page.locator("#intro-loading").getAttribute("value"),
        "100",
      );
      assert.equal(
        await page.locator("#intro-sound").getAttribute("aria-pressed"),
        "false",
      );
      assert.match(
        await page
          .locator("#intro-image")
          .evaluate((image) => image.currentSrc),
        /cinematics\/awakening/,
      );
      await page.waitForTimeout(1900);
      await screenshot(page, "intro-desktop");
      await page.waitForFunction(() => !document.querySelector("#intro").open, {
        timeout: 13000,
      });
      assert.equal(
        await page.evaluate(() =>
          sessionStorage.getItem("wildora-x-intro-seen"),
        ),
        "yes",
      );
      await page.reload();
      await page.waitForFunction(
        () => document.documentElement.dataset.realmReady === "true",
      );
      assert.equal(
        await page.locator("#intro").evaluate((element) => element.open),
        false,
      );
      await screenshot(page, "hero-desktop");
    },
  );
  await check(
    "Five worlds load; frozen realm is honest about missing animal photos",
    async () => {
      for (const world of ["savanna", "frozen", "sky", "abyss", "rainforest"]) {
        await page.locator(`button[data-world="${world}"]`).click();
        await page.waitForFunction(
          (value) =>
            document.querySelector(".world-window").dataset.world === value,
          world,
        );
        assert.equal(
          await page
            .locator("#world-art")
            .evaluate((image) => image.complete && image.naturalWidth > 0),
          true,
        );
      }
      await page.locator('button[data-world="frozen"]').click();
      await page.waitForFunction(
        () =>
          document.querySelector(".world-window").dataset.world === "frozen",
      );
      assert.equal(await page.locator("#world-explore").isVisible(), false);
      assert.match(
        await page.locator("#world-description").textContent(),
        /no verified polar/,
      );
      await screenshot(page, "frozen-desktop");
      await page.locator('button[data-world="rainforest"]').click();
      await page.waitForFunction(
        () =>
          document.querySelector(".world-window").dataset.world ===
          "rainforest",
      );
      await page.locator("#world-explore").click();
      assert.equal(await page.locator(".photo-card").count(), 1);
      await page.locator("#clear").click();
    },
  );
  await check(
    "Core filters, extended habitat/range filters, search and reset",
    async () => {
      assert.equal(await page.locator(".photo-card").count(), 8);
      await page.getByRole("button", { name: "Big cats", exact: true }).click();
      assert.equal(await page.locator(".photo-card").count(), 3);
      await page.locator("#clear").click();
      await page.locator("#habitat-filter").selectOption("Woodland");
      assert.equal(await page.locator(".photo-card").count(), 2);
      await page.locator("#continent-filter").selectOption("Europe");
      assert.equal(await page.locator(".photo-card").count(), 1);
      assert.equal(
        await page.locator(".photo-card").getAttribute("data-photo"),
        "fox",
      );
      await page.locator("#clear").click();
      assert.equal(await page.locator("#continent-filter").inputValue(), "All");
      await page.locator("#search").fill("Panthera");
      assert.equal(await page.locator(".photo-card").count(), 3);
      await page.locator("#search").fill("not-a-real-animal");
      assert.equal(await page.locator("#empty").isVisible(), true);
      await page.locator("#empty-reset").click();
    },
  );
  await check(
    "Real field lens follows pointer and changes magnification",
    async () => {
      await page.locator("#field-lens-toggle").click();
      const button = page.locator(".open-photo").first();
      await button.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);
      const rect = await button.boundingBox();
      await page.mouse.move(
        rect.x + rect.width * 0.5,
        rect.y + rect.height * 0.5,
      );
      await page.locator(".field-lens.visible").waitFor();
      const before = await page
        .locator(".field-lens.visible")
        .evaluate((lens) => lens.style.backgroundPosition);
      await page.mouse.move(
        rect.x + rect.width * 0.65,
        rect.y + rect.height * 0.4,
      );
      await page.waitForTimeout(100);
      assert.notEqual(
        await page
          .locator(".field-lens.visible")
          .evaluate((lens) => lens.style.backgroundPosition),
        before,
      );
      assert.match(
        await page
          .locator(".field-lens.visible")
          .evaluate((lens) => lens.style.backgroundImage),
        /lion\.jpg/,
      );
      await screenshot(page, "field-lens-desktop");
      await page.locator("#lens-power").focus();
      await page.keyboard.press("End");
      assert.equal(await page.locator("#lens-power-value").textContent(), "4×");
      await button.focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(await page.locator(".field-lens.visible").count(), 1);
      await page.locator("#field-lens-toggle").click();
    },
  );
  await check(
    "Editorial, immersive, spatial and observation modes work",
    async () => {
      await page.locator('button[data-mode="immersive"]').click();
      assert.equal(
        await page.locator("#gallery-grid").getAttribute("data-mode"),
        "immersive",
      );
      const height = await page
        .locator(".open-photo")
        .first()
        .evaluate((element) => element.clientHeight);
      assert.ok(height > 400);
      await page.locator('button[data-mode="spatial"]').click();
      await page.locator("#spatial-next").click();
      await page.waitForTimeout(650);
      assert.ok(
        await page
          .locator("#gallery-grid")
          .evaluate((element) => element.scrollLeft > 0),
      );
      await screenshot(page, "spatial-desktop");
      await page.locator("#spatial-depth").focus();
      await page.keyboard.press("End");
      assert.equal(
        await page
          .locator("#gallery-grid")
          .evaluate((element) =>
            element.style.getPropertyValue("--spatial-depth"),
          ),
        "100px",
      );
      await page.locator('button[data-mode="vision"]').click();
      assert.equal(
        await page.locator("#wild-vision").getAttribute("aria-pressed"),
        "true",
      );
      await page.locator('button[data-mode="editorial"]').click();
    },
  );
  await check(
    "Viewer navigation, recent collection, recommendations, zoom, download and fullscreen",
    async () => {
      await page.locator("#collection-filter").selectOption("recent");
      assert.equal(await page.locator(".photo-card").count(), 0);
      await page.locator("#empty-reset").click();
      await page.locator(".open-photo").first().click();
      await page.waitForTimeout(700);
      await page.keyboard.press("ArrowRight");
      assert.equal(
        await page.locator("#lightbox-title").textContent(),
        "Gentle Giants",
      );
      assert.equal(await page.locator("#related-photos button").count(), 2);
      await page.locator("#related-photos button").first().click();
      assert.notEqual(
        await page.locator("#lightbox-title").textContent(),
        "Gentle Giants",
      );
      await page.locator(".thumb").nth(4).click();
      assert.equal(
        await page.locator("#lightbox-title").textContent(),
        "Forest Royalty",
      );
      await page.keyboard.press("z");
      const box = await page.locator("#image-frame").boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(
        box.x + box.width / 2 + 80,
        box.y + box.height / 2 + 30,
      );
      await page.mouse.up();
      assert.match(
        await page.locator("#lightbox-image").getAttribute("style"),
        /translate3d\(80px/,
      );
      await page.keyboard.press("z");
      const downloadEvent = page.waitForEvent("download");
      await page.locator("#download").click();
      assert.equal(
        (await downloadEvent).suggestedFilename(),
        "wildora-tiger.jpg",
      );
      await page.locator("#fullscreen").click();
      await page.waitForFunction(() => Boolean(document.fullscreenElement));
      await page.locator("#fullscreen").click();
      await page.locator("#lightbox-save").click();
      await page.keyboard.press("Escape");
      await page.waitForFunction(
        () => !document.querySelector("#lightbox").open,
      );
      assert.equal(
        await page.evaluate(() => document.activeElement.className),
        "open-photo",
      );
      await page.locator("#collection-filter").selectOption("recent");
      assert.ok((await page.locator(".photo-card").count()) >= 2);
      await page.locator("#collection-filter").selectOption("saved");
      assert.equal(await page.locator(".photo-card").count(), 1);
      await page.locator("#clear").click();
      await page.locator("#surprise").click();
      assert.equal(
        await page.locator("#lightbox").evaluate((element) => element.open),
        true,
      );
      await page.locator("#close-lightbox").click();
      await page.waitForFunction(
        () => !document.querySelector("#lightbox").open,
      );
      await page.reload();
      await page.waitForFunction(
        () => document.documentElement.dataset.realmReady === "true",
      );
      assert.equal(await page.locator("#saved-count").textContent(), "1");
    },
  );
  await check(
    "Species panels have real sources and do not identify unknown species",
    async () => {
      await page.locator('[data-species="tiger"]').click();
      assert.equal(await page.locator("#species-name").textContent(), "Tiger");
      assert.match(
        await page.locator("#species-facts").textContent(),
        /Endangered/,
      );
      assert.match(
        await page.locator("#species-sources a").first().getAttribute("href"),
        /worldwildlife/,
      );
      await screenshot(page, "field-guide-desktop");
      await page.locator('[data-species="eagle"]').click();
      assert.match(
        await page.locator("#species-caveat").textContent(),
        /not an automatic species identification/,
      );
      assert.equal(await page.locator("#species-sources a").count(), 0);
      await page.locator("#guide-photo").click();
      assert.equal(
        await page.locator("#lightbox-title").textContent(),
        "Above the World",
      );
      await page.locator("#close-lightbox").click();
      await page.waitForFunction(
        () => !document.querySelector("#lightbox").open,
      );
    },
  );
  await check(
    "Opt-in ambience, volume and realm-specific sound settings",
    async () => {
      assert.equal(
        await page.locator("#ambient-toggle").getAttribute("aria-pressed"),
        "false",
      );
      await page.locator("#ambient-toggle").click();
      assert.equal(
        await page.locator("#ambient-toggle").getAttribute("aria-pressed"),
        "true",
      );
      await page.locator("#ambient-volume").focus();
      await page.keyboard.press("Home");
      assert.equal(await page.locator("#ambient-volume").inputValue(), "0");
      await page.locator('button[data-world="abyss"]').click();
      await page.waitForFunction(
        () => document.querySelector(".world-window").dataset.world === "abyss",
      );
      assert.match(await page.locator("#ambient-label").textContent(), /ocean/);
      await page.locator("#ambient-toggle").click();
      assert.equal(
        await page.locator("#ambient-toggle").getAttribute("aria-pressed"),
        "false",
      );
    },
  );
  await check(
    "Replay, skip, keyboard close, theme and expedition still work",
    async () => {
      await page.locator("#replay-intro").click();
      await page.locator("#intro.playing").waitFor();
      await page.locator("#intro-sound").click();
      assert.equal(
        await page.locator("#intro-sound").getAttribute("aria-pressed"),
        "true",
      );
      await page.locator("#skip-intro").click();
      await page.waitForFunction(() => !document.querySelector("#intro").open);
      assert.equal(
        await page.evaluate(() => document.activeElement.id),
        "replay-intro",
      );
      await page.locator("#theme").click();
      await page.reload();
      await page.waitForFunction(
        () => document.documentElement.dataset.realmReady === "true",
      );
      assert.equal(
        await page.locator("html").getAttribute("data-theme"),
        "light",
      );
      await page.locator("#theme").click();
      await page.locator('button[data-mode="expedition"]').click();
      await page.locator(".chapter").last().scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      assert.match(await page.locator("#chapter-current").textContent(), /04/);
      await page.locator(".chapter-open").last().click();
      assert.equal(
        await page.locator("#lightbox-title").textContent(),
        "Beneath the Blue",
      );
      await page.keyboard.press("Escape");
      await page.waitForFunction(
        () => !document.querySelector("#lightbox").open,
      );
    },
  );
  await check(
    "Responsive widths and every gallery mode avoid page overflow",
    async () => {
      for (const width of [1920, 1440, 1024, 768, 600, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        for (const mode of ["editorial", "immersive", "spatial"]) {
          await page.locator(`button[data-mode="${mode}"]`).click();
          assert.equal(
            await page.evaluate(
              () => document.documentElement.scrollWidth > innerWidth,
            ),
            false,
            `Overflow: ${width}px / ${mode}`,
          );
        }
        if (width === 390) {
          await page.locator('button[data-mode="editorial"]').click();
          await page.locator(".mode-bar").scrollIntoViewIfNeeded();
          await screenshot(page, "discovery-mobile");
          await page.evaluate(() => scrollTo(0, 0));
          await screenshot(page, "hero-mobile");
        }
      }
    },
  );
  await check(
    "Mobile lens, tap-through, swipe and pinch gestures",
    async () => {
      const mobileContext = await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });
      const mobile = await mobileContext.newPage();
      mobile.on("pageerror", (error) => errors.push(error.message));
      await mobile.goto(base + "/#gallery");
      await mobile.waitForFunction(
        () => document.documentElement.dataset.realmReady === "true",
      );
      await mobile.locator("#field-lens-toggle").tap();
      await mobile.locator(".open-photo").first().tap();
      assert.equal(
        await mobile.locator("#lightbox").evaluate((element) => element.open),
        false,
      );
      assert.equal(await mobile.locator(".field-lens.visible").count(), 1);
      await mobile.locator(".open-photo").first().tap();
      assert.equal(
        await mobile.locator("#lightbox").evaluate((element) => element.open),
        true,
      );
      const cdp = await mobileContext.newCDPSession(mobile);
      const box = await mobile.locator("#image-frame").boundingBox();
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2;
      const touch = (id, x, y) => ({ id, x, y, radiusX: 2, radiusY: 2 });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [touch(1, x + 55, y)],
      });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [touch(1, x - 70, y)],
      });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      assert.equal(
        await mobile.locator("#lightbox-title").textContent(),
        "Gentle Giants",
      );
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [touch(1, x - 35, y), touch(2, x + 35, y)],
      });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [touch(1, x - 80, y), touch(2, x + 80, y)],
      });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      assert.equal(
        await mobile.locator("#zoom").getAttribute("aria-pressed"),
        "true",
      );
      assert.equal(
        await mobile.locator("#lightbox-title").textContent(),
        "Gentle Giants",
      );
      await screenshot(mobile, "viewer-mobile");
      await mobileContext.close();
    },
  );
  await check(
    "Reduced-motion and non-canvas fallbacks remain usable",
    async () => {
      const reducedContext = await browser.newContext({
        reducedMotion: "reduce",
        viewport: { width: 390, height: 844 },
      });
      await reducedContext.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, options) {
          return type === "2d" ? null : original.call(this, type, options);
        };
      });
      const reduced = await reducedContext.newPage();
      reduced.on("pageerror", (error) => errors.push(error.message));
      await reduced.goto(base);
      await reduced.waitForFunction(
        () => !document.querySelector("#intro").open,
      );
      await reduced.waitForFunction(
        () => document.documentElement.dataset.realmReady === "true",
      );
      assert.equal(await reduced.locator(".photo-card").count(), 8);
      await reduced.locator('button[data-mode="spatial"]').click();
      assert.match(
        await reduced.locator("#spatial-status").textContent(),
        /flat exhibition/,
      );
      await reducedContext.close();
    },
  );
  await check(
    "Failed intro images and disabled browser storage do not trap visitors",
    async () => {
      const failureContext = await browser.newContext();
      const failure = await failureContext.newPage();
      await failure.route("**/assets/cinematics/*", (route) => route.abort());
      await failure.goto(base);
      await failure.waitForFunction(
        () => !document.querySelector("#intro").open,
        { timeout: 10000 },
      );
      assert.equal(await failure.locator(".photo-card").count(), 8);
      await failureContext.close();
      const storageContext = await browser.newContext();
      await storageContext.addInitScript(() => {
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new Error("Storage blocked");
          },
        });
        Object.defineProperty(window, "sessionStorage", {
          get() {
            throw new Error("Storage blocked");
          },
        });
      });
      const storagePage = await storageContext.newPage();
      storagePage.on("pageerror", (error) => errors.push(error.message));
      await storagePage.goto(base + "/#gallery");
      await storagePage.waitForFunction(
        () => document.documentElement.dataset.realmReady === "true",
      );
      await storagePage.locator(".favourite").first().click();
      assert.equal(
        await storagePage.locator("#saved-count").textContent(),
        "1",
      );
      await storageContext.close();
    },
  );
  await check(
    "All bundled images respond and visible buttons have accessible names",
    async () => {
      function files(directory) {
        return fs
          .readdirSync(directory, { withFileTypes: true })
          .flatMap((entry) =>
            entry.isDirectory()
              ? files(path.join(directory, entry.name))
              : [path.join(directory, entry.name)],
          );
      }
      for (const file of files(path.join(root, "assets")).filter((file) =>
        /\.(png|jpg|webp|svg)$/.test(file),
      )) {
        const response = await page.request.get(
          base + "/" + path.relative(root, file).split(path.sep).join("/"),
        );
        assert.equal(response.status(), 200, file);
      }
      const unnamed = await page
        .locator("button")
        .evaluateAll((buttons) =>
          buttons
            .filter(
              (button) =>
                button.getClientRects().length &&
                !(
                  button.getAttribute("aria-label") ||
                  button.getAttribute("aria-labelledby") ||
                  button.textContent.trim()
                ),
            )
            .map((button) => button.id || button.outerHTML),
        );
      assert.deepEqual(unnamed, []);
      assert.deepEqual(failures, []);
    },
  );
  await check(
    "No-JavaScript visitors can open every original photograph",
    async () => {
      const noJsContext = await browser.newContext({
        javaScriptEnabled: false,
      });
      const noJs = await noJsContext.newPage();
      await noJs.goto(base);
      assert.equal(await noJs.locator("noscript a").count(), 8);
      assert.equal(await noJs.locator("#intro").isVisible(), false);
      await noJsContext.close();
    },
  );
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    path.join(output, "results.json"),
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        browser: "Chromium",
        passed,
        errors,
        failures,
      },
      null,
      2,
    ),
  );
  console.log(
    `${passed.length} browser checks passed. No uncaught page errors or failed local asset responses.`,
  );
})()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    await new Promise((resolve) => server.close(resolve));
  });
