import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";
import { pinnedViewer } from "./lia-viewer.mjs";

test.use({ serviceWorkers: "block" });

const origin = "https://raw.githubusercontent.com/freeze-regression/lia-freeze-v2/main";
const bundleUrl = origin + "/dist/index.js";
const courseUrl = origin + "/tests/browser/fixtures/runtime-quiz.md";
const bundle = readFileSync(new URL("../../dist/index.js", import.meta.url));
const header = readFileSync(new URL("../../README.md", import.meta.url), "utf8")
  .match(/^<!--[\s\S]*?-->/u)[0]
  .replace(/^import:.*$/gmu, "")
  .replace(/^script:.*$/mu, "script: " + bundleUrl)
  .replace(/^language:.*$/mu, "language: en")
  .replace("-->", "mode: Presentation\n@AuditWrapped: [[@0]]\n-->");

function course(markdown) {
  return header + "\n\n" + markdown.trim() + "\n";
}

const paired = course(`
# Identical question

Respond.

@AuditWrapped(val1)

@ADetails(7;Wrapped)

---

Respond.

[[val2]]

@ADetails(2;Native)

@Abgabe

@Auswertung
`);

const surveys = course(`
# Mixed questions

Choose your preference.

[(1)] Option A
[(2)] Option B

---

Place your preferred item.

[->[ tileA | tileB ]]

---

Place a correct item.

[->[ (rightTile) | wrongTile ]]

@ADetails(2;Tiles)

---

Respond.

[[val1]]

@ADetails(5;Text)

---

Respond.

[[val2]]

@ADetails(2;Other)

@Abgabe

@Auswertung
`);

const send = course(`
# Send responses

@Auswertung(Send)

Pick one.

- [(X)] Option A
- [( )] Option B

@ADetails(2;Choice)

---

Respond.

[[val2]]

@ADetails(3;Wrong)

---

Respond.

[[val3]]

@ADetails(4;Unchecked)

---

Respond.

[[val4]]

@ADetails(5;Empty)

## Repeated title

Nothing to submit yet.

## Repeated title

Respond.

[[val5]]

@ADetails(1;Later)

## Submit

@Abgabe
`);


const multiple = course(`
# Repeated questions

@AuditMultiple

---

Respond.

[[third]]

@ADetails(7;Third)

@Abgabe

@Auswertung
`).replace(
  "mode: Presentation",
  [
    "@AuditMultiple",
    "Respond.",
    "",
    "[[first]]",
    "",
    "@ADetails(3;First)",
    "",
    "---",
    "",
    "Respond.",
    "",
    "[[second]]",
    "",
    "@ADetails(0;Second)",
    "@end",
    "mode: Presentation",
  ].join("\n")
);

async function routeCourse(context, viewer, markdown) {
  await viewer.route(context);
  await context.route(bundleUrl, route => route.fulfill({
    body: bundle, contentType: "text/javascript", headers: { "access-control-allow-origin": "*" },
  }));
  await context.route(courseUrl + "*", route => route.fulfill({
    body: markdown, contentType: "text/markdown; charset=utf-8",
    headers: { "access-control-allow-origin": "*" },
  }));
}

async function openLive(page, viewer, version, markdown, phase, section = "#1") {
  await routeCourse(page.context(), viewer, markdown);
  await page.goto(viewer.url + "?" + encodeURIComponent(courseUrl) + section);
  await expect.poll(() => page.evaluate(() => ({
    phase: window.__liaFreezeLearningStateV1__?.read().phase,
    version: window.LIA?.version,
  }))).toEqual({ phase, version });
}

async function submit(page) {
  await page.locator("#lia-name").fill("Freeze regression");
  await page.locator("#lia-create-link").click();
  await expect(page.locator("#lia-link")).not.toHaveValue("");
  const link = await page.locator("#lia-link").inputValue();
  const source = new URL(decodeURIComponent(new URL(link).search.slice(1)));
  const token = decodeURIComponent(source.hash.slice("#submission=".length));
  expect(token).toMatch(/^gz:/u);
  return {
    link,
    payload: JSON.parse(gunzipSync(Buffer.from(token.slice(3), "base64url"))),
  };
}

async function review(browser, viewer, markdown, link, verify) {
  const context = await browser.newContext({ serviceWorkers: "block" });
  try {
    await routeCourse(context, viewer, markdown);
    const page = await context.newPage();
    await page.goto(link);
    await expect.poll(() => page.evaluate(() =>
      window.__liaFreezeLearningStateV1__?.read().phase)).toBe("review");
    await expect(page.locator("#lia-eval-placeholder")).toBeVisible();
    await verify(page);
  } finally {
    await context.close();
  }
}

const quizzes = page => page.locator("main .lia-quiz");
const textAnswers = page => page.locator("main .lia-quiz-text input.lia-quiz__input");
const evaluation = page => page.locator("#lia-eval-placeholder");

async function enterText(root, answer, check = true) {
  await root.locator("input.lia-quiz__input").fill(answer);
  if (check) await root.locator(".lia-quiz__check").click();
}

async function placeTile(root, name) {
  const tile = root.locator("[draggable=true]").filter({ hasText: name }).first();
  const target = root.locator("[ondrop], .lia-quiz__answers > [role=button], [aria-label^='Drop zone']").first();
  await target.click();
  await tile.click();
  await expect(target).toContainText(name);
}

for (const version of ["2.5.0", "2.7.0"]) {
  test.describe("LiaScript " + version, () => {
    let viewer;
    test.beforeAll(async ({ request }) => {
      viewer = await pinnedViewer(request, version);
    });

    test("an expanded quiz owns its answer, tag and BE independently of the next quiz", async ({ browser, page }) => {
      await openLive(page, viewer, version, paired, "live");
      await enterText(quizzes(page).nth(0), "val1");
      await enterText(quizzes(page).nth(1), "bad2");
      const { link, payload } = await submit(page);
      expect(payload.ev.declarations["#1"].tl).toEqual([
        { be: 7, tg: ["Wrapped"], table: "quiz", nativeIndex: 0 },
        { be: 2, tg: ["Native"], table: "quiz", nativeIndex: 1 },
      ]);
      await review(browser, viewer, paired, link, async opened => {
        await expect(evaluation(opened)).toContainText("7 of 9 points achieved.");
        await expect(evaluation(opened)).toContainText("Wrapped");
        await expect(evaluation(opened)).toContainText("Native");
        await opened.locator("#lia-freeze-first").click();
        await expect(textAnswers(opened).nth(0)).toHaveValue("val1");
        await expect(textAnswers(opened).nth(1)).toHaveValue("bad2");
        await expect(textAnswers(opened).nth(0)).toBeDisabled();
        await expect(textAnswers(opened).nth(1)).toBeDisabled();
        await expect(quizzes(opened).nth(0)).toHaveClass(/solved/);
        await expect(quizzes(opened).nth(1)).toHaveClass(/failed/);
        const awards = opened.locator("main .lia-adetails-award-input");
        await expect(awards.nth(0)).toHaveValue("7");
        await expect(awards.nth(1)).toHaveValue("0");
        await awards.nth(1).fill("1.5");
        await opened.locator("#lia-freeze-last").click();
        await expect(evaluation(opened)).toContainText("8.5 of 9 points achieved.");
      });
    });


    test("one macro may emit multiple independently weighted quizzes", async ({ browser, page }) => {
      await openLive(page, viewer, version, multiple, "live");
      await enterText(quizzes(page).nth(0), "badFirst");
      await enterText(quizzes(page).nth(1), "second");
      await enterText(quizzes(page).nth(2), "third");
      const { link, payload } = await submit(page);
      expect(payload.ev.declarations["#1"].tl.map(({ be, tg }) => [be, tg])).toEqual([
        [3, ["First"]], [0, ["Second"]], [7, ["Third"]],
      ]);
      await review(browser, viewer, multiple, link, async opened => {
        await expect(evaluation(opened)).toContainText("7 of 10 points achieved.");
        await opened.locator("#lia-freeze-first").click();
        await expect(textAnswers(opened).nth(0)).toHaveValue("badFirst");
        await expect(textAnswers(opened).nth(1)).toHaveValue("second");
        await expect(textAnswers(opened).nth(2)).toHaveValue("third");
      });
    });

    for (const [phase, submitSurvey] of [["live", false], ["live", true], ["collect", true]]) {
      test("ungraded surveys preserve placement in " + phase + ", submitted=" + submitSurvey, async ({ browser, page }) => {
        const markdown = phase === "collect" ? surveys.replace("@Auswertung\n", "@Auswertung(Send)\n") : surveys;
        await openLive(page, viewer, version, markdown, phase);
        const tasks = quizzes(page);
        await tasks.nth(0).locator("input").nth(1).check();
        await placeTile(tasks.nth(1), "tileB");
        if (submitSurvey) await tasks.nth(1).locator(".lia-quiz__check").click();
        await placeTile(tasks.nth(2), "rightTile");
        await tasks.nth(2).locator(".lia-quiz__check").click();
        await enterText(tasks.nth(3), "val1");
        await enterText(tasks.nth(4), "bad2");
        await expect(tasks.nth(1).locator("[ondrop], [aria-label^='Drop zone']").first()).toContainText("tileB");
        const { link, payload } = await submit(page);
        expect(payload.ev.declarations["#1"].tl.map(({ table, be }) => [table, be])).toEqual([
          ["survey", 0], ["survey", 0], ["quiz", 2], ["quiz", 5], ["quiz", 2],
        ]);
        const native = payload.nativeDom.slides["#1"];
        const tileSurvey = native.find(task => task.table === "survey" && task.kind === "tile");
        expect(tileSurvey?.tiles[0]?.value).toBe("tileB");
        if (phase === "collect") {
          expect(payload.sendChecks.items).toContainEqual({ hash: "#1", taskIndex: 1, count: 1 });
        }
        await review(browser, viewer, markdown, link, async opened => {
          await expect(evaluation(opened)).toContainText("7 of 9 points achieved.");
          await opened.locator("#lia-freeze-first").click();
          const tasks = quizzes(opened);
          await expect(tasks.nth(0).locator("input").nth(1)).toBeChecked();
          await expect(tasks.nth(0).locator("input").nth(1)).toBeDisabled();
          await expect(tasks.nth(1).locator("[ondrop], [aria-label^='Drop zone']").first()).toContainText("tileB");
          await expect(tasks.nth(1).locator(".lia-quiz__check")).toBeDisabled();
          await expect(tasks.nth(2)).toHaveClass(/solved/);
          await expect(textAnswers(opened).nth(0)).toHaveValue("val1");
          await expect(textAnswers(opened).nth(1)).toHaveValue("bad2");
        });
      });
    }

    test("Send keeps submitted text, grade and Check counts after a late redraw", async ({ browser, page }) => {
      await openLive(page, viewer, version, send, "collect", "#3");
      await enterText(quizzes(page).first(), "val5");
      await page.evaluate(() => { location.hash = "#1"; });
      await expect(quizzes(page)).toHaveCount(4);
      await quizzes(page).nth(0).locator("input").first().check();
      await quizzes(page).nth(0).locator(".lia-quiz__check").click();
      await enterText(quizzes(page).nth(1), "bad2");
      await enterText(quizzes(page).nth(2), "val3", false);
      await page.evaluate(() => { location.hash = "#4"; });
      const { link, payload } = await submit(page);
      expect(payload.sendChecks.items).toEqual([
        { hash: "#1", taskIndex: 0, count: 1 },
        { hash: "#1", taskIndex: 1, count: 1 },
        { hash: "#3", taskIndex: 0, count: 1 },
      ]);
      await review(browser, viewer, send, link, async opened => {
        await expect(evaluation(opened)).toContainText("7 of 15 points achieved.");
        await expect(opened.locator("[data-lia-send-check-total]")).toHaveAttribute("data-lia-send-check-total", "3");
        await opened.locator("#lia-freeze-first").click();
        const verifyAnswers = async () => {
          await expect(textAnswers(opened).nth(0)).toHaveValue("bad2");
          await expect(textAnswers(opened).nth(1)).toHaveValue("val3");
          await expect(textAnswers(opened).nth(0)).toBeDisabled();
          await expect(textAnswers(opened).nth(1)).toBeDisabled();
          await expect(quizzes(opened).nth(1)).toHaveClass(/failed/);
          await expect(quizzes(opened).nth(2)).toHaveClass(/solved/);
        };
        await verifyAnswers();
        await opened.waitForTimeout(8000);
        await opened.setViewportSize({ width: 650, height: 900 });
        await opened.waitForTimeout(500);
        await verifyAnswers();
        await opened.locator("#lia-freeze-next").click();
        await opened.locator("#lia-freeze-prev").click();
        await verifyAnswers();
        await opened.reload();
        await verifyAnswers();
      });
    });
  });
}
