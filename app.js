"use strict";

const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1350;
const FOREGROUND_CENTER_X = CANVAS_WIDTH / 2;
const LOGO_DIR = "Logos/";
const MONTH_OPTIONS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const TITLE_OPTIONS = ["Best Staff", "Best Kabid", "Best Kadiv", "Best Head"];

const DEPARTMENTS = [
  {
    name: "Secretaries",
    aliases: ["general affairs", "ga", "secretaries", "secretaries/treasurers"],
    logo: "4. General Affairs.png",
    tagline: "#KeyboardWarriors",
    colors: ["#A78BFA", "#67E8F9", "#FEF08A", "#D957A7"],
  },
  {
    name: "Treasurers",
    aliases: ["general affairs", "ga", "treasurers", "secretaries/treasurers"],
    logo: "4. General Affairs.png",
    tagline: "#KeepUrTreasure",
    colors: ["#A78BFA", "#67E8F9", "#FEF08A", "#D957A7"],
  },
  {
    name: "Internal",
    aliases: ["internal"],
    logo: "5. Internal.png",
    tagline: "#IsiSendiri",
    colors: ["#FDBA74", "#93C5FD", "#F9A8D4", "#D957A7"],
  },
  {
    name: "External",
    aliases: ["external"],
    logo: "6. External.png",
    tagline: "#StayExternalSayGExteranal",
    colors: ["#60A5FA", "#FDE047", "#F472B6", "#A78BFA"],
  },
  {
    name: "Human Capital Management (HCM)",
    aliases: ["human capital management", "hcm", "human capital management (hcm)"],
    logo: "7. Human Capital Management.png",
    tagline: "#AtminOhAtmin",
    colors: ["#FCD34D", "#67D7F5", "#F0ABFC", "#D957A7"],
  },
  {
    name: "Media & Marketing (MnM)",
    aliases: ["media and marketing", "media & marketing", "mnm", "m&m"],
    logo: "8. Media and Marketing.png",
    tagline: "#Guys aku punya ide konten",
    colors: ["#FB7185", "#38BDF8", "#FACC15", "#D957A7"],
  },
  {
    name: "Entrepreneurship",
    aliases: ["entrepreneurship", "entre"],
    logo: "16. Entrepreneurship.png",
    tagline: "#EntreFragger",
    colors: ["#F59E0B", "#22C55E", "#67E8F9", "#F472B6"],
  },
  {
    name: "Information Technology (IT)",
    aliases: ["information technology", "it", "technology"],
    logo: "9. Information Technology.png",
    tagline: "#git commit seppuku",
    colors: ["#22D3EE", "#A78BFA", "#F472B6", "#FEF08A"],
  },
  {
    name: "Story",
    aliases: ["story"],
    logo: "10. Story",
    tagline: "#SUGOI (story gemoy)",
    colors: ["#C084FC", "#F9A8D4", "#93C5FD", "#FEF08A"],
  },
  {
    name: "Cosplay",
    aliases: ["cosplay"],
    logo: "11. Cosplay.png",
    tagline: "#Time to Cosplay",
    colors: ["#F472B6", "#A78BFA", "#67E8F9", "#FDE047"],
  },
  {
    name: "Game",
    aliases: ["game", "gaming"],
    logo: "12. Game.png",
    tagline: "#We do it for the love of the game",
    colors: ["#34D399", "#60A5FA", "#A78BFA", "#F472B6"],
  },
  {
    name: "Music",
    aliases: ["music"],
    logo: "13. Music.png",
    tagline: "“Memasak Musik Sik Asik Bermusik”",
    colors: ["#F87171", "#FBBF24", "#A78BFA", "#67E8F9"],
  },
  {
    name: "Illustration",
    aliases: ["illustration", "illus", "illust"],
    logo: "14. Illustration.png",
    tagline: "“Comfort the disturbed, disturb the comfortable.”",
    colors: ["#FBBF24", "#F472B6", "#60A5FA", "#A78BFA"],
  },
  {
    name: "Talent Development",
    aliases: ["talent development", "td", "taldev"],
    logo: "15. Talent Development.png",
    tagline: "#Mengembang.",
    colors: ["#A3E635", "#38BDF8", "#F472B6", "#FEF08A"],
  }
];

const state = {
  currentPhoto: null,
  batchPhotos: new Map(),
  csvRows: [],
  imageCache: new Map(),
};

const canvas = document.getElementById("poster-canvas");
const ctx = canvas.getContext("2d");
const form = document.getElementById("post-form");
const monthInput = document.getElementById("month-input");
const titleInput = document.getElementById("title-input");
const staffNameInput = document.getElementById("staff-name-input");
const departmentInput = document.getElementById("department-input");
const photoInput = document.getElementById("photo-input");
const batchPhotosInput = document.getElementById("batch-photos-input");
const csvInput = document.getElementById("csv-input");
const statusEl = document.getElementById("status");
const activeDepartmentEl = document.getElementById("active-department");

const crcTable = makeCrcTable();

init();

function init() {
  setupCombo("month", MONTH_OPTIONS, monthInput);
  setupCombo("title", TITLE_OPTIONS, titleInput);
  setupCombo("department", DEPARTMENTS.map((department) => department.name), departmentInput);

  form.addEventListener("input", renderFromForm);
  document.getElementById("download-current").addEventListener("click", downloadCurrent);
  document.getElementById("reset-photo").addEventListener("click", clearCurrentPhoto);
  document.getElementById("download-zip").addEventListener("click", downloadBatchZip);
  photoInput.addEventListener("change", onCurrentPhotoChange);
  batchPhotosInput.addEventListener("change", onBatchPhotosChange);
  csvInput.addEventListener("change", onCsvChange);
  document.addEventListener("click", closeCombos);

  renderFromForm();
}

function setupCombo(name, options, input) {
  const combo = document.querySelector(`[data-combo="${name}"]`);
  const button = combo.querySelector(".combo-button");
  const menu = combo.querySelector(".combo-menu");

  options.forEach((option) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "combo-option";
    item.textContent = option;
    item.setAttribute("role", "option");
    item.addEventListener("click", () => {
      input.value = option;
      combo.classList.remove("open");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    menu.appendChild(item);
  });

  const open = (event) => {
    event.stopPropagation();
    closeCombos();
    combo.classList.add("open");
  };

  input.addEventListener("focus", open);
  button.addEventListener("click", open);
  combo.addEventListener("click", (event) => event.stopPropagation());
}

function closeCombos() {
  document.querySelectorAll(".combo.open").forEach((combo) => combo.classList.remove("open"));
}

async function renderFromForm() {
  const data = {
    month: monthInput.value,
    title: titleInput.value,
    staffName: staffNameInput.value,
    department: departmentInput.value,
    photo: state.currentPhoto,
  };

  await renderPoster(data);
}

async function renderPoster(data) {
  const department = findDepartment(data.department);
  activeDepartmentEl.textContent = department ? department.name : "Unknown department";

  if (!department) {
    setStatus(`Unknown department: ${data.department || "(blank)"}`);
  } else if (!statusEl.textContent.startsWith("Loaded")) {
    setStatus("");
  }

  const theme = department || fallbackDepartment(data.department);
  const logo = await loadImage(LOGO_DIR + theme.logo).catch(() => null);
  const genshikenLogo = await loadImage(LOGO_DIR + "0.Genshiken.png").catch(() => null);

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawBackground(ctx, theme);
  drawHeader(ctx, genshikenLogo);
  drawDecorations(ctx, theme);
  drawTitleTicket(ctx, theme, data.month, data.title);
  drawPhotoFrame(ctx, theme, data.photo);
  drawNamePlate(ctx, theme, data.staffName, department ? department.name : data.department || theme.name, logo);
  drawFooter(ctx, theme);
}

function drawBackground(context, theme) {
  const gradient = context.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  gradient.addColorStop(0, "#232230");
  gradient.addColorStop(0.56, "#343246");
  gradient.addColorStop(1, "#5F6571");
  context.fillStyle = gradient;
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  context.fillStyle = "#232230";
  context.fillRect(0, 0, CANVAS_WIDTH, 135);
  context.fillRect(0, 1215, CANVAS_WIDTH, 135);

  context.fillStyle = "rgba(44,43,58,0.88)";
  context.fillRect(0, 1032, CANVAS_WIDTH, 183);
  drawStageBackdrop(context, theme);

  drawMirroredRibbons(context, 380, 135, 1032, 198, 92, theme.colors[0], 0.22);
  drawMirroredRibbons(context, 236, 135, 1032, 188, 76, theme.colors[1], 0.17);
  drawCenteredRibbon(context, 135, 1032, 104, 58, "#FEF08A", 0.1);

  context.fillStyle = hexToRgba(theme.colors[0], 0.14);
  ellipse(context, FOREGROUND_CENTER_X, 595, 300, 300);
  context.fillStyle = hexToRgba(theme.colors[1], 0.12);
  ellipse(context, FOREGROUND_CENTER_X, 746, 372, 372);
  context.strokeStyle = hexToRgba(theme.colors[2], 0.16);
  context.lineWidth = 18;
  context.beginPath();
  context.ellipse(FOREGROUND_CENTER_X, 746, 322, 322, 0, Math.PI * 0.2, Math.PI * 1.2);
  context.stroke();
  context.beginPath();
  context.ellipse(FOREGROUND_CENTER_X, 746, 322, 322, 0, Math.PI * -0.8, Math.PI * 0.2);
  context.stroke();
}

function drawHeader(context, logo) {
  context.fillStyle = "#FFFFFF";
  context.font = "italic 800 34px 'Source Sans Pro', 'Segoe UI', Arial, sans-serif";
  context.fillText("BP 2025/2026", 38, 70);

  if (logo) {
    drawTintedImage(context, logo, 956, 22, 92, 92, "#D957A7", 0.9);
  }
}

function drawDecorations(context, theme) {
  const starPairs = [
    [472, 182, 18, "#FFFFFF", 0.5, 0],
    [384, 292, 48, theme.colors[2], 0.76, -12],
    [328, 448, 30, "#FFFFFF", 0.38, 18],
    [444, 866, 52, "#D957A7", 0.62, 9],
  ];

  starPairs.forEach(([offset, y, size, color, alpha, rotation]) => {
    drawMirroredStars(context, offset, y, size, color, alpha, rotation);
  });

  context.save();
  context.globalAlpha = 0.42;
  context.translate(FOREGROUND_CENTER_X, 432);
  context.rotate((-18 * Math.PI) / 180);
  drawStar(context, 0, 0, 13, "#FEF08A");
  context.restore();

  for (let row = 0; row < 2; row += 1) {
    for (let i = -6; i <= 6; i += 1) {
      const x = FOREGROUND_CENTER_X + i * 74;
      const color = Math.abs(i) % 2 === 0 ? "#D957A7" : theme.colors[0];
      context.fillStyle = hexToRgba(color, 0.68);
      ellipse(context, x, 1128 + row * 38, 5.5, 5.5);
      context.fillStyle = hexToRgba(color, 0.16);
      ellipse(context, x, 1128 + row * 38, 12, 12);
    }
  }
}

function drawTitleTicket(context, theme, month, title) {
  const ticketX = 126;
  const ticketWidth = 828;
  roundRect(context, ticketX + 20, 204, ticketWidth, 186, 18, "rgba(35,34,48,0.34)");
  roundRect(context, ticketX, 184, ticketWidth, 186, 18, "rgba(248,246,255,0.95)", theme.colors[0], 5);
  context.fillStyle = hexToRgba(theme.colors[0], 0.08);
  roundRect(context, ticketX + 20, 200, 290, 154, 14, context.fillStyle);
  context.fillStyle = hexToRgba(theme.colors[1], 0.08);
  roundRect(context, ticketX + ticketWidth - 254, 200, 226, 154, 14, context.fillStyle);

  context.strokeStyle = "rgba(35,34,48,0.16)";
  context.lineWidth = 8;
  for (let x = ticketX + 26; x <= ticketX + ticketWidth - 94; x += 118) {
    context.beginPath();
    context.moveTo(x, 366);
    context.lineTo(x + 42, 366);
    context.stroke();
  }

  context.fillStyle = "#232230";
  context.font = "700 36px 'Source Sans Pro', 'Segoe UI', Arial, sans-serif";
  fitText(context, String(month || "MONTH").toUpperCase(), ticketX + 44, 238, 500, 36, 24, "left");

  context.fillStyle = "#D957A7";
  context.font = "800 72px 'Baloo 2', 'Arial Rounded MT Bold', 'Segoe UI', Arial, sans-serif";
  fitText(context, String(title || "Best Staff").toUpperCase(), ticketX + 42, 305, 575, 72, 44, "left");
}

function drawPhotoFrame(context, theme, photo) {
  const frameSize = 526;
  const frameX = FOREGROUND_CENTER_X - frameSize / 2;
  const frameY = 452;
  roundRect(context, frameX + 32, frameY + 38, frameSize, frameSize, 28, "rgba(35,34,48,0.32)");
  context.fillStyle = hexToRgba(theme.colors[0], 0.18);
  ellipse(context, FOREGROUND_CENTER_X, 715, 292, 292);
  roundRect(context, frameX - 56, frameY + 50, 34, 312, 10, theme.colors[0]);
  roundRect(context, frameX + frameSize + 22, frameY + 138, 34, 290, 10, theme.colors[1]);
  roundRect(context, frameX, frameY, frameSize, frameSize, 28, "#F2F2F5", "#FFFFFF", 8);

  if (photo) {
    context.save();
    roundedClip(context, frameX + 8, frameY + 8, 510, 510, 22);
    drawImageCover(context, photo, frameX + 8, frameY + 8, 510, 510);
    context.restore();
  }
}

function drawNamePlate(context, theme, staffName, departmentName, logo) {
  roundRect(context, 104, 1003, 872, 134, 18, "rgba(248,246,255,0.94)");
  roundRect(context, 104, 1003, 872, 14, 7, theme.colors[0]);

  context.fillStyle = "#232230";
  context.font = "700 50px 'Baloo 2', 'Arial Rounded MT Bold', 'Segoe UI', Arial, sans-serif";
  fitText(context, String(staffName || "STAFF NAME").toUpperCase(), 145, 1058, 565, 50, 30, "left");

  context.font = "700 36px 'Source Sans Pro', 'Segoe UI', Arial, sans-serif";
  fitText(context, departmentName, 146, 1101, 610, 36, 22, "left");

  roundRect(context, 782, 1030, 134, 84, 10, "rgba(248,246,255,0.35)", "rgba(255,255,255,0.72)", 3);
  if (logo) {
    context.save();
    context.globalAlpha = 0.82;
    drawImageContain(context, logo, 798, 1038, 102, 68);
    context.restore();
  }
}

function drawFooter(context, theme) {
  context.fillStyle = "#FFFFFF";
  context.font = "800 32px 'Source Sans Pro', 'Segoe UI', Arial, sans-serif";
  fitText(context, theme.tagline, 700, 1278, 335, 32, 22, "right");
}

function drawStageBackdrop(context, theme) {
  const panelGradient = context.createLinearGradient(0, 135, 0, 1032);
  panelGradient.addColorStop(0, "rgba(255,255,255,0.02)");
  panelGradient.addColorStop(0.52, hexToRgba(theme.colors[0], 0.08));
  panelGradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = panelGradient;
  context.fillRect(0, 135, CANVAS_WIDTH, 897);

  drawMirroredRibbons(context, 388, 135, 1032, 170, 92, theme.colors[0], 0.13);
  drawMirroredRibbons(context, 190, 135, 1032, 150, 68, theme.colors[1], 0.11);
  drawCenteredRibbon(context, 135, 1032, 122, 76, "rgba(255,255,255,1)", 0.05);
}

function drawMirroredRibbons(context, offset, topY, bottomY, topWidth, bottomWidth, color, alpha) {
  drawSlantedRibbon(context, FOREGROUND_CENTER_X - offset, topY, FOREGROUND_CENTER_X - offset * 0.72, bottomY, topWidth, bottomWidth, color, alpha);
  drawSlantedRibbon(context, FOREGROUND_CENTER_X + offset, topY, FOREGROUND_CENTER_X + offset * 0.72, bottomY, topWidth, bottomWidth, color, alpha);
}

function drawCenteredRibbon(context, topY, bottomY, topWidth, bottomWidth, color, alpha) {
  drawSlantedRibbon(context, FOREGROUND_CENTER_X, topY, FOREGROUND_CENTER_X, bottomY, topWidth, bottomWidth, color, alpha);
}

function drawSlantedRibbon(context, topCenterX, topY, bottomCenterX, bottomY, topWidth, bottomWidth, color, alpha) {
  context.save();
  context.globalAlpha = alpha;
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(topCenterX - topWidth / 2, topY);
  context.lineTo(topCenterX + topWidth / 2, topY);
  context.lineTo(bottomCenterX + bottomWidth / 2, bottomY);
  context.lineTo(bottomCenterX - bottomWidth / 2, bottomY);
  context.closePath();
  context.fill();
  context.restore();
}

function drawMirroredStars(context, offset, y, size, color, alpha, rotation) {
  [-1, 1].forEach((direction) => {
    context.save();
    context.globalAlpha = alpha;
    context.translate(FOREGROUND_CENTER_X + direction * offset, y);
    context.rotate((direction * rotation * Math.PI) / 180);
    drawStar(context, 0, 0, size / 2, color);
    context.restore();
  });
}

function drawStar(context, x, y, radius, color) {
  context.fillStyle = color;
  context.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const pointRadius = i % 2 === 0 ? radius : radius * 0.38;
    const px = x + Math.cos(angle) * pointRadius;
    const py = y + Math.sin(angle) * pointRadius;
    if (i === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  }
  context.closePath();
  context.fill();
}

function roundRect(context, x, y, width, height, radius, fill, stroke, strokeWidth = 1) {
  context.save();
  context.beginPath();
  roundedPath(context, x, y, width, height, radius);
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = strokeWidth;
    context.stroke();
  }
  context.restore();
}

function roundedClip(context, x, y, width, height, radius) {
  context.beginPath();
  roundedPath(context, x, y, width, height, radius);
  context.clip();
}

function roundedPath(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function ellipse(context, x, y, rx, ry) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  context.fill();
}

function fitText(context, text, x, y, maxWidth, startSize, minSize, align) {
  const font = context.font;
  const parts = font.match(/^(.*?)(\d+)px(.*)$/);
  if (parts) {
    for (let size = startSize; size >= minSize; size -= 1) {
      context.font = `${parts[1]}${size}px${parts[3]}`;
      if (context.measureText(text).width <= maxWidth) break;
    }
  }
  context.textAlign = align;
  context.textBaseline = "middle";
  context.fillText(text, align === "right" ? x + maxWidth : x, y);
  context.font = font;
  context.textAlign = "left";
}

function drawImageCover(context, image, x, y, width, height) {
  const scale = Math.max(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  context.drawImage(image, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
}

function drawImageContain(context, image, x, y, width, height) {
  const scale = Math.min(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  context.drawImage(image, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
}

function drawTintedImage(context, image, x, y, width, height, color, alpha) {
  const buffer = document.createElement("canvas");
  buffer.width = width;
  buffer.height = height;
  const bctx = buffer.getContext("2d");
  drawImageContain(bctx, image, 0, 0, width, height);
  bctx.globalCompositeOperation = "source-in";
  bctx.fillStyle = color;
  bctx.globalAlpha = alpha;
  bctx.fillRect(0, 0, width, height);
  context.drawImage(buffer, x, y);
}

function hexToRgba(hex, alpha) {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function findDepartment(input) {
  const key = normalize(input);
  return DEPARTMENTS.find((department) => department.aliases.some((alias) => normalize(alias) === key) || normalize(department.name) === key);
}

function fallbackDepartment(input) {
  return {
    name: input || "Department/Division Name",
    logo: "0.Genshiken.png",
    tagline: "#Tagline",
    colors: ["#A78BFA", "#67E8F9", "#FEF08A", "#D957A7"],
  };
}

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\([^)]*\)/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function setStatus(message) {
  statusEl.textContent = message;
}

async function onCurrentPhotoChange(event) {
  const file = event.target.files[0];
  state.currentPhoto = file ? await fileToImage(file) : null;
  renderFromForm();
}

function clearCurrentPhoto() {
  photoInput.value = "";
  state.currentPhoto = null;
  renderFromForm();
}

async function onBatchPhotosChange(event) {
  state.batchPhotos.clear();
  const files = Array.from(event.target.files);
  for (const file of files) {
    state.batchPhotos.set(file.name, await fileToImage(file));
  }
  setStatus(`Loaded ${state.batchPhotos.size} batch photo(s).`);
}

async function onCsvChange(event) {
  const file = event.target.files[0];
  if (!file) {
    state.csvRows = [];
    return;
  }
  state.csvRows = parseCsv(await file.text());
  setStatus(`Loaded ${state.csvRows.length} CSV row(s).`);
}

async function fileToImage(file) {
  const url = URL.createObjectURL(file);
  try {
    return await loadImage(url, false);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function loadImage(src, cache = true) {
  const embeddedSrc = window.EMBEDDED_LOGOS && window.EMBEDDED_LOGOS[src] ? window.EMBEDDED_LOGOS[src] : src;
  if (cache && state.imageCache.has(embeddedSrc)) return state.imageCache.get(embeddedSrc);
  const promise = new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load image: ${src}`));
    image.src = embeddedSrc.startsWith("data:") ? embeddedSrc : encodeURI(embeddedSrc);
  });
  if (cache) state.imageCache.set(embeddedSrc, promise);
  return promise;
}

function downloadCurrent() {
  const department = findDepartment(departmentInput.value) || fallbackDepartment(departmentInput.value);
  const filename = makeFilename({
    month: monthInput.value,
    title: titleInput.value,
    staffName: staffNameInput.value,
    department: department.name,
  });
  try {
    downloadUrl(canvas.toDataURL("image/png"), filename);
    setStatus(`Downloaded ${filename}`);
  } catch (error) {
    setStatus(`Download failed: ${error.message}`);
  }
}

async function downloadBatchZip() {
  if (!state.csvRows.length) {
    setStatus("Upload a CSV file before generating a ZIP.");
    return;
  }

  const files = [];
  const errors = [];

  for (const [index, row] of state.csvRows.entries()) {
    const department = findDepartment(row.department);
    const photo = row.photoFile ? state.batchPhotos.get(row.photoFile) : null;

    if (!department) {
      errors.push(`Row ${index + 2}: unknown department "${row.department || ""}".`);
      continue;
    }
    if (row.photoFile && !photo) {
      errors.push(`Row ${index + 2}: photo "${row.photoFile}" was not uploaded.`);
      continue;
    }

    await renderPoster({
      month: row.month,
      title: row.title,
      staffName: row.staffName,
      department: row.department,
      photo,
    });

    const blob = await canvasToBlob(canvas);
    files.push({
      name: makeFilename({
        month: row.month,
        title: row.title,
        staffName: row.staffName,
        department: department.name,
      }),
      bytes: new Uint8Array(await blob.arrayBuffer()),
    });
  }

  await renderFromForm();

  if (!files.length) {
    setStatus(`No valid rows generated.\n${errors.join("\n")}`);
    return;
  }

  const zipBlob = createZip(files);
  downloadBlob(zipBlob, "best-staff-posts.zip");
  setStatus(`Generated ${files.length} PNG(s).${errors.length ? `\n${errors.join("\n")}` : ""}`);
}

function canvasToBlob(sourceCanvas) {
  return new Promise((resolve, reject) => {
    try {
      sourceCanvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("the canvas could not be exported"));
      }, "image/png");
    } catch (error) {
      reject(error);
    }
  });
}

function downloadBlob(blob, filename) {
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  downloadUrl(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadUrl(url, filename) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function makeFilename(data) {
  return `${slug(data.month || "month")}_${slug(data.title || "best-staff")}_${slug(data.department || "department")}_${slug(data.staffName || "staff")}.png`;
}

function slug(value) {
  return String(value)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "post";
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];
    if (quoted) {
      if (char === '"' && next === '"') {
        value += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        value += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(value);
      value = "";
    } else if (char === "\n") {
      row.push(value);
      rows.push(row);
      row = [];
      value = "";
    } else if (char !== "\r") {
      value += char;
    }
  }
  row.push(value);
  rows.push(row);

  const [headers = [], ...body] = rows.filter((items) => items.some((item) => item.trim()));
  const keys = headers.map((header) => header.trim());
  return body.map((items) => Object.fromEntries(keys.map((key, index) => [key, (items[index] || "").trim()])));
}

function createZip(files) {
  const encoder = new TextEncoder();
  const chunks = [];
  const central = [];
  let offset = 0;

  files.forEach((file) => {
    const nameBytes = encoder.encode(file.name);
    const crc = crc32(file.bytes);
    const local = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0, true);
    localView.setUint16(8, 0, true);
    localView.setUint16(10, 0, true);
    localView.setUint16(12, 0, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, file.bytes.length, true);
    localView.setUint32(22, file.bytes.length, true);
    localView.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);

    chunks.push(local, file.bytes);

    const entry = new Uint8Array(46 + nameBytes.length);
    const entryView = new DataView(entry.buffer);
    entryView.setUint32(0, 0x02014b50, true);
    entryView.setUint16(4, 20, true);
    entryView.setUint16(6, 20, true);
    entryView.setUint16(8, 0, true);
    entryView.setUint16(10, 0, true);
    entryView.setUint16(12, 0, true);
    entryView.setUint16(14, 0, true);
    entryView.setUint32(16, crc, true);
    entryView.setUint32(20, file.bytes.length, true);
    entryView.setUint32(24, file.bytes.length, true);
    entryView.setUint16(28, nameBytes.length, true);
    entryView.setUint16(32, 0, true);
    entryView.setUint16(34, 0, true);
    entryView.setUint16(36, 0, true);
    entryView.setUint16(38, 0, true);
    entryView.setUint32(42, offset, true);
    entry.set(nameBytes, 46);
    central.push(entry);

    offset += local.length + file.bytes.length;
  });

  const centralSize = central.reduce((sum, item) => sum + item.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, files.length, true);
  endView.setUint16(10, files.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, offset, true);

  return new Blob([...chunks, ...central, end], { type: "application/zip" });
}

function makeCrcTable() {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let j = 0; j < 8; j += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
