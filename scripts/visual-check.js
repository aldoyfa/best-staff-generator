const fs = require("fs");
const path = require("path");
const { chromium } = require("/home/nagikaz/.npm/_npx/e41f203b7505f1fb/node_modules/playwright");

const outputDir = path.join(__dirname, "..", "playwright-output");
fs.mkdirSync(outputDir, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 1500 } });
  const messages = [];

  page.on("console", (message) => messages.push(`${message.type()}: ${message.text()}`));
  page.on("pageerror", (error) => messages.push(`pageerror: ${error.message}`));

  await page.goto("http://127.0.0.1:4173", { waitUntil: "networkidle" });

  await page.fill("#month-input", process.env.CHECK_MONTH || "May");
  await page.fill("#title-input", process.env.CHECK_TITLE || "Best Staff");
  await page.fill("#staff-name-input", process.env.CHECK_STAFF_NAME || "Staff Name");
  await page.fill("#department-input", process.env.CHECK_DEPARTMENT || "Human Capital Management");
  await page.locator("#department-input").dispatchEvent("input", { bubbles: true });
  await page.waitForTimeout(250);

  const canvas = page.locator("#poster-canvas");
  await canvas.screenshot({ path: path.join(outputDir, "canvas.png") });
  await page.screenshot({ path: path.join(outputDir, "page.png"), fullPage: true });

  const metrics = await page.evaluate(() => {
    const canvasEl = document.querySelector("#poster-canvas");
    const activeDepartment = document.querySelector("#active-department")?.textContent;
    return {
      canvasWidth: canvasEl.width,
      canvasHeight: canvasEl.height,
      activeDepartment,
      status: document.querySelector("#status")?.textContent || "",
    };
  });

  console.log(JSON.stringify({ metrics, messages }, null, 2));
  await browser.close();
})();
