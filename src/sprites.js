// SHUTTER 10 — Asset Preloader (12 Nano Banana 3 Painted WebPs) + Matching Storybook-Ink Animated Props

export const ASSET_MANIFEST = {
  bg_parlor: "assets/img/bg_parlor.webp",
  bg_conservatory: "assets/img/bg_conservatory.webp",
  bg_opera: "assets/img/bg_opera.webp",
  bg_manor: "assets/img/bg_manor.webp",
  bg_seance: "assets/img/bg_seance.webp",
  subj_duke: "assets/img/subj_duke.webp",
  prop_toupee: "assets/img/prop_toupee.webp",
  subj_cat: "assets/img/subj_cat.webp",
  subj_cake: "assets/img/subj_cake.webp",
  subj_diva: "assets/img/subj_diva.webp",
  subj_uncle: "assets/img/subj_uncle.webp",
  subj_baby: "assets/img/subj_baby.webp",
};

export function loadAllAssets() {
  const entries = Object.entries(ASSET_MANIFEST);
  const images = {};
  return Promise.all(
    entries.map(
      ([key, src]) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            images[key] = img;
            resolve();
          };
          img.onerror = () => {
            images[key] = null;
            resolve();
          };
          img.src = src;
        })
    )
  ).then(() => images);
}

// =========================================================================
// STORYBOOK GOUACHE & INK ANIMATED PROPS / INTRUDERS
// Hand-crafted with warm dark sepia ink outlines to harmonize seamlessly
// with our Nano Banana 3 painted studio backdrops and portrait subjects.
// =========================================================================

export function drawPigeon(ctx, x, y, scale, flapPhase, facingRight) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facingRight ? scale : -scale, scale);

  const wingY = Math.sin(flapPhase) * 28;
  const bodyBob = Math.cos(flapPhase) * 4;
  ctx.translate(0, bodyBob);

  // Back wing
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.quadraticCurveTo(-24, -36 - wingY * 0.85, -48, -14 - wingY);
  ctx.quadraticCurveTo(-28, 6 - wingY * 0.4, -4, 4);
  ctx.closePath();
  ctx.fillStyle = "#6c7e8c";
  ctx.fill();
  ctx.strokeStyle = "#241913";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();

  // Tail feathers
  ctx.beginPath();
  ctx.moveTo(-26, 4);
  ctx.lineTo(-56, -4);
  ctx.lineTo(-52, 14);
  ctx.lineTo(-26, 14);
  ctx.closePath();
  ctx.fillStyle = "#536370";
  ctx.fill();
  ctx.strokeStyle = "#241913";
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Dangling pink feet
  ctx.strokeStyle = "#c96a68";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-4, 22);
  ctx.lineTo(-10, 35);
  ctx.moveTo(6, 22);
  ctx.lineTo(2, 36);
  ctx.stroke();

  // Plump painted pigeon body
  const bodyGrad = ctx.createRadialGradient(6, -6, 4, 0, 4, 34);
  bodyGrad.addColorStop(0, "#d7dfe3");
  bodyGrad.addColorStop(0.55, "#94a6b3");
  bodyGrad.addColorStop(1, "#5d6e7a");
  ctx.beginPath();
  ctx.ellipse(0, 4, 30, 21, -0.1, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = "#241913";
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Iridescent lavender-plum neck collar band
  ctx.beginPath();
  ctx.ellipse(18, -4, 11, 13, 0.25, 0, Math.PI * 2);
  ctx.fillStyle = "#916d88";
  ctx.fill();

  // Round pigeon head
  ctx.beginPath();
  ctx.arc(24, -14, 14, 0, Math.PI * 2);
  ctx.fillStyle = "#a3b5c2";
  ctx.fill();
  ctx.strokeStyle = "#241913";
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Goofy wide surprised orange eye
  ctx.beginPath();
  ctx.arc(28, -16, 6.2, 0, Math.PI * 2);
  ctx.fillStyle = "#f49d37";
  ctx.fill();
  ctx.strokeStyle = "#241913";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(30, -16, 2.8, 0, Math.PI * 2);
  ctx.fillStyle = "#1b120e";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(31, -17.5, 1.2, 0, Math.PI * 2);
  ctx.fillStyle = "#fff";
  ctx.fill();

  // Beak
  ctx.beginPath();
  ctx.moveTo(36, -15);
  ctx.lineTo(49, -11);
  ctx.lineTo(35, -7);
  ctx.closePath();
  ctx.fillStyle = "#e3c58e";
  ctx.fill();
  ctx.strokeStyle = "#241913";
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Front flapping wing with barred pigeon stripes
  ctx.beginPath();
  ctx.moveTo(4, -2);
  ctx.quadraticCurveTo(-18, -32 + wingY, -44, -8 + wingY * 1.1);
  ctx.quadraticCurveTo(-22, 16 + wingY * 0.5, 8, 8);
  ctx.closePath();
  ctx.fillStyle = "#bccad4";
  ctx.fill();
  ctx.strokeStyle = "#241913";
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Wing bars
  ctx.strokeStyle = "#3e4b54";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -2 + wingY * 0.45);
  ctx.lineTo(-28, -4 + wingY * 0.72);
  ctx.stroke();

  ctx.restore();
}

export function drawBee(ctx, x, y, scale, buzzPhase, facingRight) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facingRight ? scale : -scale, scale);

  const wingFlap = Math.sin(buzzPhase * 3.5) * 0.45;

  // Translucent fluttering cream wings
  for (const offset of [-6, 4]) {
    ctx.save();
    ctx.translate(offset, -12);
    ctx.rotate(-0.3 + wingFlap * (offset < 0 ? 1 : -1));
    ctx.beginPath();
    ctx.ellipse(0, -10, 9, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 250, 236, 0.78)";
    ctx.fill();
    ctx.strokeStyle = "#2d1f16";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Tiny stinger
  ctx.beginPath();
  ctx.moveTo(-22, 2);
  ctx.lineTo(-30, 3);
  ctx.lineTo(-22, 7);
  ctx.closePath();
  ctx.fillStyle = "#2d1f16";
  ctx.fill();

  // Chubby golden-honey body
  ctx.beginPath();
  ctx.ellipse(0, 2, 22, 16, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#ebb238";
  ctx.fill();
  ctx.strokeStyle = "#241811";
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Sepia bee stripes clipped to body
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 2, 21, 15, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#2d1e15";
  ctx.fillRect(-13, -16, 7, 36);
  ctx.fillRect(0, -16, 7, 36);
  ctx.restore();

  // Big expressive eyes & cheeky smile
  ctx.fillStyle = "#fff8e8";
  ctx.beginPath();
  ctx.arc(14, -2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#241811";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = "#1a110b";
  ctx.beginPath();
  ctx.arc(15.5, -2, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Cute rosy cheek
  ctx.fillStyle = "rgba(220, 90, 75, 0.45)";
  ctx.beginPath();
  ctx.arc(12, 6, 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawChampagneBucket(ctx, x, y, scale, fizzLevel, erupting, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const shake = fizzLevel > 0.05 ? Math.sin(time * 42) * (fizzLevel * 6) : 0;

  // Ornate wooden side plinth
  ctx.fillStyle = "#4d3121";
  ctx.strokeStyle = "#22140d";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-42, 48, 84, 18, 5);
  ctx.fill();
  ctx.stroke();

  // Bottle tilted slightly inside bucket (shakes violently when fizzing!)
  ctx.save();
  ctx.translate(shake, 0);
  ctx.rotate(0.1 + shake * 0.015);

  // Dark olive vintage champagne bottle
  ctx.fillStyle = "#2b422a";
  ctx.strokeStyle = "#1d140e";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-16, -54, 32, 86, 12);
  ctx.fill();
  ctx.stroke();

  // Neck with antique gold foil
  ctx.fillStyle = "#d9aa4e";
  ctx.beginPath();
  ctx.roundRect(-9, -98, 18, 50, 4);
  ctx.fill();
  ctx.stroke();

  // Cream vintage label
  ctx.fillStyle = "#f2e5c6";
  ctx.fillRect(-13, -34, 26, 22);
  ctx.strokeStyle = "#a6792a";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-13, -34, 26, 22);

  // Cork rising with pressure!
  const corkLift = erupting ? 68 : fizzLevel * 18;
  ctx.fillStyle = "#c8975d";
  ctx.strokeStyle = "#241811";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-8, -112 - corkLift, 16, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Fizzing / Erupting Champagne Foam Geyser!
  if (erupting || fizzLevel > 0.25) {
    const foamCount = erupting ? 16 : 6;
    const maxH = erupting ? 190 : 48 * fizzLevel;
    for (let i = 0; i < foamCount; i++) {
      const p = ((time * (erupting ? 3.4 : 2.1) + i / foamCount) % 1);
      const fy = -102 - p * maxH;
      const fx = Math.sin(i * 2.1 + time * 10) * (erupting ? 26 * p + 6 : 10 * p);
      const fr = erupting ? 10 + p * 18 : 4 + p * 7;
      ctx.fillStyle = `rgba(255, 250, 235, ${(1 - p * 0.55).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(180, 152, 96, 0.45)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  ctx.restore();

  // Gleaming Silver Ice Bucket in front
  const buckGrad = ctx.createLinearGradient(-34, 0, 34, 0);
  buckGrad.addColorStop(0, "#7c848a");
  buckGrad.addColorStop(0.35, "#e6ecf0");
  buckGrad.addColorStop(0.65, "#b0b9bf");
  buckGrad.addColorStop(1, "#5c6469");
  ctx.fillStyle = buckGrad;
  ctx.strokeStyle = "#221812";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-36, -12);
  ctx.lineTo(36, -12);
  ctx.lineTo(27, 48);
  ctx.lineTo(-27, 48);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bucket rim & brass ring handles
  ctx.fillStyle = "#eef2f5";
  ctx.beginPath();
  ctx.roundRect(-40, -17, 80, 9, 4);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#d8a956";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-34, 14, 7, 0, Math.PI * 2);
  ctx.arc(34, 14, 7, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function drawPedestalStand(ctx, x, topY, bottomY, width) {
  ctx.save();
  const colW = width * 0.42;
  const h = Math.max(20, bottomY - topY);

  // Turned mahogany pillar column
  const woodGrad = ctx.createLinearGradient(x - colW * 0.5, 0, x + colW * 0.5, 0);
  woodGrad.addColorStop(0, "#2b1910");
  woodGrad.addColorStop(0.32, "#6c452d");
  woodGrad.addColorStop(0.62, "#4a2d1c");
  woodGrad.addColorStop(1, "#22130c");
  ctx.fillStyle = woodGrad;
  ctx.strokeStyle = "#1d110a";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x - colW * 0.5, topY + 12, colW, h, 4);
  ctx.fill();
  ctx.stroke();

  // Ornate carved wooden tabletop ledge with antique brass lip
  const topGrad = ctx.createLinearGradient(x - width * 0.5, topY, x + width * 0.5, topY);
  topGrad.addColorStop(0, "#3a2316");
  topGrad.addColorStop(0.45, "#784f34");
  topGrad.addColorStop(1, "#2c1910");
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.roundRect(x - width * 0.5, topY, width, 18, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(226, 182, 98, 0.72)";
  ctx.fillRect(x - width * 0.46, topY + 13, width * 0.92, 3);

  // Brass collar ring halfway down pillar
  ctx.fillStyle = "#c99846";
  ctx.beginPath();
  ctx.roundRect(x - colW * 0.65, topY + 34, colW * 1.3, 9, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawDrapedParlorTable(ctx, w, h, isSeance = false) {
  const tableTop = h * 0.855;
  ctx.save();

  // Soft shadow cast downward onto studio floor
  const sh = ctx.createLinearGradient(0, tableTop - 8, 0, tableTop + 14);
  sh.addColorStop(0, "rgba(18, 10, 6, 0)");
  sh.addColorStop(1, "rgba(18, 10, 6, 0.42)");
  ctx.fillStyle = sh;
  ctx.fillRect(0, tableTop - 8, w, 22);

  // Rich velvet tablecloth drapery
  const cloth = ctx.createLinearGradient(0, tableTop, 0, h);
  if (isSeance) {
    cloth.addColorStop(0, "#4b2338");
    cloth.addColorStop(0.35, "#331626");
    cloth.addColorStop(1, "#1e0c16");
  } else {
    cloth.addColorStop(0, "#6c2324");
    cloth.addColorStop(0.35, "#4c1718");
    cloth.addColorStop(1, "#2b0d0e");
  }
  ctx.fillStyle = cloth;
  ctx.fillRect(0, tableTop, w, h - tableTop);

  // Warm mahogany tabletop trim bevel
  const trimGrad = ctx.createLinearGradient(0, tableTop, 0, tableTop + 16);
  trimGrad.addColorStop(0, "#83583a");
  trimGrad.addColorStop(0.5, "#593823");
  trimGrad.addColorStop(1, "#2c1a10");
  ctx.fillStyle = trimGrad;
  ctx.fillRect(0, tableTop, w, 14);
  ctx.strokeStyle = "#1b100a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, tableTop);
  ctx.lineTo(w, tableTop);
  ctx.stroke();

  // Antique golden scalloped braided fringe
  ctx.strokeStyle = "#d9aa52";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, tableTop + 20);
  ctx.lineTo(w, tableTop + 20);
  ctx.stroke();

  ctx.fillStyle = "#c9953e";
  const tasselStep = Math.max(12, Math.round(w / 34));
  for (let x = 6; x < w; x += tasselStep) {
    ctx.beginPath();
    ctx.moveTo(x - 3, tableTop + 21);
    ctx.lineTo(x + 3, tableTop + 21);
    ctx.lineTo(x + 4, tableTop + 34);
    ctx.lineTo(x - 4, tableTop + 34);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function drawDivaOperaHat(ctx, x, y, scale, tiltRad, swayPhase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltRad);
  ctx.scale(scale, scale);

  // Soft drop shadow cast onto Madame Velvet's hair
  ctx.fillStyle = "rgba(22, 13, 8, 0.32)";
  ctx.beginPath();
  ctx.ellipse(0, 14, 58, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sweeping painterly peacock & ostrich feathers
  const feathers = [
    { ang: -0.78 + Math.sin(swayPhase) * 0.06, len: 82, c1: "#2d8999", c2: "#164654", tip: "#eab95a" },
    { ang: -0.36 + Math.sin(swayPhase + 0.9) * 0.06, len: 94, c1: "#3668a6", c2: "#18335c", tip: "#46b898" },
    { ang: 0.08 + Math.sin(swayPhase + 1.8) * 0.06, len: 88, c1: "#298396", c2: "#15414f", tip: "#eab95a" },
    { ang: 0.48 + Math.sin(swayPhase + 2.5) * 0.07, len: 74, c1: "#a63a47", c2: "#5c1b23", tip: "#f4d48c" },
  ];

  for (const f of feathers) {
    ctx.save();
    ctx.translate(10, -14);
    ctx.rotate(f.ang);
    const fg = ctx.createLinearGradient(0, 0, 0, -f.len);
    fg.addColorStop(0, f.c2);
    fg.addColorStop(0.65, f.c1);
    fg.addColorStop(1, f.tip);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-17, -f.len * 0.55, 0, -f.len);
    ctx.quadraticCurveTo(17, -f.len * 0.55, 0, 0);
    ctx.closePath();
    ctx.fillStyle = fg;
    ctx.fill();
    ctx.strokeStyle = "#2b1c14";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Quill spine highlight
    ctx.strokeStyle = "rgba(255, 242, 206, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, -f.len + 12);
    ctx.stroke();

    // Peacock eye tip
    ctx.beginPath();
    ctx.ellipse(0, -f.len + 14, 6.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = f.tip;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -f.len + 15, 3.2, 4.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#192947";
    ctx.fill();
    ctx.restore();
  }

  // Sculpted velvet opera brim with painterly gradient
  const brimGrad = ctx.createLinearGradient(-64, -4, 64, 16);
  brimGrad.addColorStop(0, "#152a52");
  brimGrad.addColorStop(0.45, "#2b4f8c");
  brimGrad.addColorStop(1, "#142647");
  ctx.beginPath();
  ctx.ellipse(0, 6, 66, 17, 0, 0, Math.PI * 2);
  ctx.fillStyle = brimGrad;
  ctx.fill();
  ctx.strokeStyle = "#241710";
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Soft velvet crown
  const crownGrad = ctx.createRadialGradient(-10, -14, 4, 0, -4, 44);
  crownGrad.addColorStop(0, "#3b65ad");
  crownGrad.addColorStop(0.6, "#213f75");
  crownGrad.addColorStop(1, "#132445");
  ctx.beginPath();
  ctx.ellipse(0, -6, 40, 20, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(40, 5);
  ctx.quadraticCurveTo(0, 14, -40, 5);
  ctx.closePath();
  ctx.fillStyle = crownGrad;
  ctx.fill();
  ctx.stroke();

  // Antique gold Art Deco satin ribbon & pearl brooch
  ctx.strokeStyle = "#deb059";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-38, 2);
  ctx.quadraticCurveTo(0, 11, 38, 2);
  ctx.stroke();

  ctx.fillStyle = "#f7dfa0";
  ctx.strokeStyle = "#2d1d13";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(14, 1, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawStageRival(ctx, x, y, scale, fromLeft, wobble) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(fromLeft ? scale : -scale, scale);
  ctx.rotate(Math.sin(wobble * 8) * 0.06);

  // Red & cream striped theater waistcoat torso leaning in
  ctx.fillStyle = "#a82d2b";
  ctx.strokeStyle = "#22150f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-42, 24, 84, 96, 22);
  ctx.fill();
  ctx.stroke();

  // Cream stripes
  ctx.fillStyle = "#f2e5cb";
  for (let sx = -26; sx <= 26; sx += 16) {
    ctx.fillRect(sx, 28, 6, 86);
  }

  // Head
  ctx.fillStyle = "#f0c8a8";
  ctx.beginPath();
  ctx.ellipse(4, -12, 34, 40, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Slicked-back dark theater hair
  ctx.fillStyle = "#261c18";
  ctx.beginPath();
  ctx.ellipse(2, -38, 34, 18, 0.05, Math.PI, Math.PI * 2);
  ctx.lineTo(35, -24);
  ctx.quadraticCurveTo(4, -36, -30, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mischievous raised eyebrows & wide smirking eyes
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.ellipse(-6, -15, 7, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(18, -14, 7, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#22150f";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#1b120e";
  ctx.beginPath();
  ctx.arc(-4, -15, 3, 0, Math.PI * 2);
  ctx.arc(20, -14, 3, 0, Math.PI * 2);
  ctx.fill();

  // Cheeky monocle
  ctx.strokeStyle = "#e3b353";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(18, -14, 11, 0, Math.PI * 2);
  ctx.stroke();

  // Curled villainous handlebar mustache
  ctx.fillStyle = "#241914";
  ctx.beginPath();
  ctx.moveTo(6, 2);
  ctx.quadraticCurveTo(-14, -4, -26, 6);
  ctx.quadraticCurveTo(-10, 12, 6, 7);
  ctx.quadraticCurveTo(22, 12, 38, 4);
  ctx.quadraticCurveTo(24, -4, 6, 2);
  ctx.fill();

  // Grin
  ctx.fillStyle = "#fff8eb";
  ctx.beginPath();
  ctx.arc(6, 12, 11, 0.1, Math.PI - 0.1);
  ctx.fill();
  ctx.strokeStyle = "#241914";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Cheeky waving gloved hand photobombing!
  ctx.save();
  ctx.translate(46, 10);
  ctx.rotate(Math.sin(wobble * 12) * 0.25);
  ctx.fillStyle = "#f5ecd9";
  ctx.beginPath();
  ctx.roundRect(-12, -26, 24, 34, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawBrassBirdie(ctx, x, y, scale, urgent, bounceAnim) {
  ctx.save();
  ctx.translate(x, y);
  const b = 1 + bounceAnim * 0.22;
  ctx.scale(scale * b, scale * b);

  // Brass medallion plate
  ctx.fillStyle = urgent ? "#b8332a" : "#3a271c";
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = urgent ? "#ffe39c" : "#d8a956";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Cute mechanical brass songbird silhouette
  ctx.fillStyle = "#f0c66c";
  ctx.strokeStyle = "#21150e";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(-2, 4, 15, 11, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(10, -6, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Beak
  ctx.beginPath();
  ctx.moveTo(18, -7);
  ctx.lineTo(26, -4);
  ctx.lineTo(18, -1);
  ctx.closePath();
  ctx.fillStyle = "#e07b38";
  ctx.fill();
  ctx.stroke();

  // Eye
  ctx.fillStyle = "#1c120b";
  ctx.beginPath();
  ctx.arc(12, -7, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawCrystalBall(ctx, x, y, scale, floatHeight, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Ornate burgundy velvet cushion & brass crescent base (stays on table!)
  ctx.fillStyle = "#6e1f26";
  ctx.strokeStyle = "#22150e";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, 34, 44, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#c99742";
  ctx.beginPath();
  ctx.roundRect(-24, 18, 48, 16, 6);
  ctx.fill();
  ctx.stroke();

  // Levitating mystical crystal orb!
  ctx.save();
  ctx.translate(0, -14 - floatHeight);

  // Outer warm golden-teal haunted glow
  const glowR = 54 + Math.sin(time * 5) * 6;
  const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, glowR);
  aura.addColorStop(0, "rgba(248, 214, 128, 0.65)");
  aura.addColorStop(0.55, "rgba(88, 206, 186, 0.35)");
  aura.addColorStop(1, "rgba(88, 206, 186, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Crystal sphere
  const orb = ctx.createRadialGradient(-12, -14, 4, 0, 0, 34);
  orb.addColorStop(0, "#fffdf2");
  orb.addColorStop(0.35, "#a8e6dc");
  orb.addColorStop(0.75, "#3a7f8c");
  orb.addColorStop(1, "#1c3742");
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(0, 0, 33, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#221811";
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Swirling mystic mist inside orb
  ctx.save();
  ctx.rotate(time * 1.4);
  ctx.strokeStyle = "rgba(255, 245, 212, 0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0.2, 2.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 11, 3.2, 5.4);
  ctx.stroke();
  ctx.restore();

  // Glass specular highlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.beginPath();
  ctx.ellipse(-11, -12, 9, 5, -0.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

export function drawVictorianGhost(ctx, x, y, scale, phase, facingRight) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facingRight ? scale : -scale, scale);

  const bob = Math.sin(phase * 3.2) * 8;
  ctx.translate(0, bob);

  // Soft ectoplasmic candlelight aura
  const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 68);
  glow.addColorStop(0, "rgba(232, 255, 244, 0.48)");
  glow.addColorStop(1, "rgba(180, 240, 224, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 68, 0, Math.PI * 2);
  ctx.fill();

  // Flowing Victorian cream bedsheet body
  ctx.globalAlpha = 0.88;
  ctx.beginPath();
  ctx.arc(0, -24, 30, Math.PI, Math.PI * 2);
  // Right arm waving cheerfully!
  const wave = Math.sin(phase * 7) * 10;
  ctx.quadraticCurveTo(46, -12 + wave, 52, -26 + wave);
  ctx.quadraticCurveTo(42, 4, 30, 16);
  // Wavy scalloped sheet hem
  ctx.lineTo(32, 42);
  ctx.quadraticCurveTo(18, 30 + Math.sin(phase * 5) * 6, 6, 44);
  ctx.quadraticCurveTo(-6, 30 - Math.sin(phase * 5) * 6, -18, 44);
  ctx.quadraticCurveTo(-28, 32, -34, 42);
  // Left waving sheet arm
  ctx.lineTo(-30, 14);
  ctx.quadraticCurveTo(-48, 2 - wave, -50, -18 - wave);
  ctx.quadraticCurveTo(-38, -22, -30, -24);
  ctx.closePath();

  const sheetGrad = ctx.createLinearGradient(0, -54, 0, 46);
  sheetGrad.addColorStop(0, "#fdf8eb");
  sheetGrad.addColorStop(0.65, "#dfece6");
  sheetGrad.addColorStop(1, "rgba(184, 222, 212, 0.65)");
  ctx.fillStyle = sheetGrad;
  ctx.fill();
  ctx.strokeStyle = "#2b211a";
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Goofy oval cut-out eyeholes & cheerful "OOOO!" mouth
  ctx.fillStyle = "#1f1612";
  ctx.beginPath();
  ctx.ellipse(-9, -24, 5.5, 8, -0.1, 0, Math.PI * 2);
  ctx.ellipse(11, -24, 5.5, 8, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -6, 6, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
