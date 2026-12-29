// SHUTTER 10 — Main Controller, Multi-Touch Viewfinder Input, Darkroom Reveal & Gallery Wall

import { COMMISSIONS } from "./commissions.js";
import { loadAllAssets } from "./sprites.js";
import { StudioAudio } from "./audio.js";
import { ShutterGame, LOGICAL_W, LOGICAL_H, EXPOSURE_DURATION } from "./game.js";

const canvas = document.getElementById("game-canvas");
const loadingCurtain = document.getElementById("loading-curtain");

const hudTop = document.getElementById("hud-top");
const hudBottom = document.getElementById("hud-bottom");
const hudCommissionNum = document.getElementById("hud-commission-num");
const hudClientName = document.getElementById("hud-client-name");
const hudClarityFill = document.getElementById("hud-clarity-fill");
const hudClarityPct = document.getElementById("hud-clarity-pct");

const deckReady = document.getElementById("deck-ready");
const deckExposing = document.getElementById("deck-exposing");
const clientBrief = document.getElementById("client-brief");
const liveAlertText = document.getElementById("live-alert-text");
const filmProgressFill = document.getElementById("film-progress-fill");

const overlayTitle = document.getElementById("overlay-title");
const overlayDevelop = document.getElementById("overlay-develop");
const overlayGallery = document.getElementById("overlay-gallery");
const overlayFinale = document.getElementById("overlay-finale");

const developedPhotoImg = document.getElementById("developed-photo-img");
const photoDevelopVeil = document.getElementById("photo-develop-veil");
const stampSeal = document.getElementById("stamp-seal");
const devPlateLabel = document.getElementById("dev-plate-label");
const devClientTitle = document.getElementById("dev-client-title");
const devStars = document.getElementById("dev-stars");
const devClarity = document.getElementById("dev-clarity");
const devQuote = document.getElementById("dev-quote");
const galleryGrid = document.getElementById("gallery-grid");

const finaleStars = document.getElementById("finale-stars");
const finaleAvg = document.getElementById("finale-avg");

const btnStartStudio = document.getElementById("btn-start-studio");
const btnTitleGallery = document.getElementById("btn-title-gallery");
const btnMute = document.getElementById("btn-mute");
const iconSoundOn = document.getElementById("icon-sound-on");
const iconSoundOff = document.getElementById("icon-sound-off");
const btnGallery = document.getElementById("btn-gallery");
const btnCloseGallery = document.getElementById("btn-close-gallery");
const btnExpose = document.getElementById("btn-expose");
const btnAbort = document.getElementById("btn-abort");
const btnSavePhoto = document.getElementById("btn-save-photo");
const btnDevRetake = document.getElementById("btn-dev-retake");
const btnDevNext = document.getElementById("btn-dev-next");
const btnFinaleGallery = document.getElementById("btn-finale-gallery");
const btnFinaleTitle = document.getElementById("btn-finale-title");

const audio = new StudioAudio();
let game = null;
let currentDevelopedRecord = null;
let lastWasFinalPlate = false;

function clientToLogical(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
    y: ((clientY - rect.top) / rect.height) * LOGICAL_H,
  };
}

function syncHUD(g) {
  const isTitle = g.mode === "title";
  const isReady = g.mode === "ready";
  const isExposing = g.mode === "exposing" || g.mode === "flash";
  const isDev = g.mode === "developed";

  overlayTitle.classList.toggle("hidden", !isTitle);
  hudTop.classList.toggle("hidden", isTitle);
  hudBottom.classList.toggle("hidden", isTitle || isDev);

  if (!isDev) {
    overlayDevelop.classList.add("hidden");
  }

  if (isTitle) return;

  const comm = g.commission;
  hudCommissionNum.textContent = `${comm.code} / 0${COMMISSIONS.length}`;
  hudClientName.textContent = comm.client;
  clientBrief.textContent = comm.brief;

  deckReady.classList.toggle("hidden", !isReady);
  deckExposing.classList.toggle("hidden", !isExposing);

  const pct = Math.round(g.clarity);
  hudClarityFill.style.width = `${pct}%`;
  hudClarityPct.textContent = `${pct}%`;

  if (isReady) {
    filmProgressFill.style.width = "0%";
    liveAlertText.textContent = "SHUTTER OPEN — KEEP EVERYONE STILL!";
    liveAlertText.classList.remove("danger");
  }
}

function handleLiveUpdate(info) {
  const expPct = Math.min(100, (info.elapsed / EXPOSURE_DURATION) * 100);
  filmProgressFill.style.width = `${expPct.toFixed(1)}%`;
  hudClarityFill.style.width = `${info.clarity}%`;
  hudClarityPct.textContent = `${info.clarity}%`;
  liveAlertText.textContent = info.alertMsg;
  liveAlertText.classList.toggle("danger", info.alertMsg !== "SHUTTER OPEN — KEEP EVERYONE STILL!");
}

function handlePhotoDeveloped(record, isFinalPlate) {
  currentDevelopedRecord = record;
  lastWasFinalPlate = isFinalPlate;

  // Reset darkroom chemical developing veil first
  photoDevelopVeil.classList.add("developing");
  developedPhotoImg.src = record.dataUrl;

  devPlateLabel.textContent = `${record.code} · 1924 · 10.0s EXPOSURE`;
  devClientTitle.textContent = record.client;
  devStars.textContent = "★".repeat(record.stars) + "☆".repeat(3 - record.stars);
  devClarity.textContent = `${record.clarity}% SHARP`;
  devQuote.textContent = record.quote;
  stampSeal.classList.toggle("hidden", !record.isMasterpiece);

  btnDevNext.textContent = isFinalPlate ? "FINISH PORTFOLIO →" : "NEXT CLIENT →";
  overlayDevelop.classList.remove("hidden");

  // Trigger smooth chemical darkroom develop fade-in!
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      photoDevelopVeil.classList.remove("developing");
    });
  });
}

function openGalleryWall() {
  galleryGrid.innerHTML = "";
  COMMISSIONS.forEach((comm, idx) => {
    const photo = game.gallery[comm.id];
    const stat = game.savedStats[comm.id];
    const card = document.createElement("button");
    card.type = "button";
    card.className = "gallery-card";

    const thumbHtml = photo
      ? `<img src="${photo.dataUrl}" alt="${comm.client} developed portrait" />`
      : `<span>UNEXPOSED<br/>10.0s PLATE</span>`;

    const starStr = stat ? "★".repeat(stat.stars) + "☆".repeat(3 - stat.stars) : "NEW";
    const pctStr = stat ? `${stat.clarity}%` : comm.code;

    card.innerHTML = `
      <div class="gallery-thumb">${thumbHtml}</div>
      <div class="gallery-card-meta">
        <span>${pctStr}</span>
        <span>${starStr}</span>
      </div>
      <div class="gallery-card-name">${comm.client}</div>
    `;

    card.addEventListener("click", () => {
      audio.unlock();
      audio.playSteady();
      overlayGallery.classList.add("hidden");
      overlayTitle.classList.add("hidden");
      overlayDevelop.classList.add("hidden");
      overlayFinale.classList.add("hidden");
      game.selectCommission(idx);
    });
    galleryGrid.appendChild(card);
  });
  overlayGallery.classList.remove("hidden");
}

function showFinaleSummary() {
  let totalStars = 0;
  let totalClarity = 0;
  let count = 0;
  for (const comm of COMMISSIONS) {
    const st = game.savedStats[comm.id];
    if (st) {
      totalStars += st.stars;
      totalClarity += st.clarity;
      count++;
    }
  }
  finaleStars.textContent = `${totalStars} / ${COMMISSIONS.length * 3}`;
  finaleAvg.textContent = `${count ? Math.round(totalClarity / count) : 100}%`;
  overlayDevelop.classList.add("hidden");
  overlayFinale.classList.remove("hidden");
}

// ---------------- BOOTSTRAP & ASSETS PRELOAD ----------------
async function init() {
  const assets = await loadAllAssets();

  game = new ShutterGame(canvas, assets, audio, {
    onHUDUpdate: syncHUD,
    onLiveUpdate: handleLiveUpdate,
    onPhotoDeveloped: handlePhotoDeveloped,
  });

  // Expose debug handle for automated browser verification
  window.__SHUTTER10__ = { game, COMMISSIONS };

  // Pointer / Multi-Touch Events directly on viewfinder canvas
  canvas.addEventListener("pointerdown", (e) => {
    const pt = clientToLogical(e.clientX, e.clientY);
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    game.handlePointerDown(e.pointerId, pt.x, pt.y);
  });

  canvas.addEventListener("pointermove", (e) => {
    const pt = clientToLogical(e.clientX, e.clientY);
    game.handlePointerMove(e.pointerId, pt.x, pt.y);
  });

  const endPtr = (e) => game.handlePointerUp(e.pointerId);
  canvas.addEventListener("pointerup", endPtr);
  canvas.addEventListener("pointercancel", endPtr);

  window.addEventListener("resize", () => game.resize());

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && !e.repeat && game.mode === "ready") {
      e.preventDefault();
      audio.unlock();
      game.beginExposure();
    } else if (e.code === "Escape" && !overlayGallery.classList.contains("hidden")) {
      overlayGallery.classList.add("hidden");
    }
  });

  // UI Buttons
  btnStartStudio.addEventListener("click", () => {
    audio.unlock();
    audio.playSteady();
    game.startFromTitle();
  });

  btnTitleGallery.addEventListener("click", () => {
    audio.unlock();
    openGalleryWall();
  });

  btnMute.addEventListener("click", () => {
    audio.unlock();
    const muted = audio.toggleMute();
    iconSoundOn.classList.toggle("hidden", muted);
    iconSoundOff.classList.toggle("hidden", !muted);
  });

  btnGallery.addEventListener("click", () => {
    audio.unlock();
    openGalleryWall();
  });

  btnCloseGallery.addEventListener("click", () => {
    overlayGallery.classList.add("hidden");
  });

  btnExpose.addEventListener("click", () => {
    audio.unlock();
    game.beginExposure();
  });

  btnAbort.addEventListener("click", () => {
    audio.unlock();
    game.abortExposure();
  });

  btnSavePhoto.addEventListener("click", () => {
    if (!currentDevelopedRecord) return;
    const a = document.createElement("a");
    a.href = currentDevelopedRecord.dataUrl;
    a.download = `SHUTTER10-${currentDevelopedRecord.code.replace(/\s+/g, "")}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  btnDevRetake.addEventListener("click", () => {
    audio.unlock();
    overlayDevelop.classList.add("hidden");
    game.selectCommission(game.commissionIndex);
  });

  btnDevNext.addEventListener("click", () => {
    audio.unlock();
    overlayDevelop.classList.add("hidden");
    if (lastWasFinalPlate) {
      showFinaleSummary();
    } else {
      game.selectCommission(game.commissionIndex + 1);
    }
  });

  btnFinaleGallery.addEventListener("click", () => {
    audio.unlock();
    overlayFinale.classList.add("hidden");
    openGalleryWall();
  });

  btnFinaleTitle.addEventListener("click", () => {
    audio.unlock();
    overlayFinale.classList.add("hidden");
    game.returnToTitle();
  });

  syncHUD(game);

  // Fade out loading curtain cleanly
  loadingCurtain.classList.add("fade-out");
  setTimeout(() => loadingCurtain.classList.add("hidden"), 400);

  let lastNow = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    game.update(dt);
    game.render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

init();
