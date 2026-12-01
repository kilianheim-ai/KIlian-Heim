/**
 * Erzeugt die atmosphärischen Bildwelten der Website prozedural (Canvas via Playwright).
 * Dadurch sind alle Bilder eigene Werke – keine fremden Stockfotos, keine Lizenzfragen.
 * Sobald eigene Fotos (z. B. vom Team bei der Arbeit) vorliegen, einfach die Dateien in
 * src/assets/images/ gleichnamig ersetzen.
 *
 *   npm run images
 */
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets', 'images');
mkdirSync(outDir, { recursive: true });

// Läuft im Browser-Kontext.
function render({ scene, w, h, seed }) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');

  // deterministischer Zufall
  let s = seed >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const R = (a, b) => a + rnd() * (b - a);

  // 1D-Value-Noise
  const perm = Array.from({ length: 512 }, () => rnd());
  const noise = (x) => {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return perm[i & 511] * (1 - u) + perm[(i + 1) & 511] * u;
  };

  const grain = (amount) => {
    const img = g.getImageData(0, 0, w, h); const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (rnd() - 0.5) * amount;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    g.putImageData(img, 0, 0);
  };
  const vignette = (strength = 0.75) => {
    const v = g.createRadialGradient(w * 0.5, h * 0.55, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, `rgba(0,0,0,${strength})`);
    g.fillStyle = v; g.fillRect(0, 0, w, h);
  };
  // Tiefenunschärfe für eine fotografischere Anmutung
  const defocus = (px) => {
    const t = document.createElement('canvas'); t.width = w; t.height = h;
    t.getContext('2d').drawImage(c, 0, 0);
    g.save(); g.filter = `blur(${px}px)`; g.drawImage(t, 0, 0); g.restore();
  };
  const glow = (x, y, r, color, alpha) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, color.replace('A', alpha));
    gr.addColorStop(1, color.replace('A', 0));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  };

  // Flammenzunge aus vielen additiven, weichgezeichneten Partikeln
  const flame = (bx, by, height, width, intensity = 1) => {
    const steps = 140;
    const phase = R(0, 100);
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const sway = (noise(phase + t * 3.2) - 0.5) * width * 2.4 * t;
      const x = bx + sway;
      const y = by - t * height;
      const r = width * (1 - t * 0.85) * (0.75 + noise(phase * 2 + t * 9) * 0.5);
      let col;
      if (t < 0.18) col = `rgba(255,236,190,${0.10 * intensity})`;
      else if (t < 0.45) col = `rgba(255,170,70,${0.085 * intensity})`;
      else if (t < 0.75) col = `rgba(240,100,30,${0.06 * intensity})`;
      else col = `rgba(170,45,15,${0.04 * intensity})`;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, col);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(x, y, r, r * 1.6, 0, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  };
  const embers = (n, x0, x1, y0, y1, maxR = 2.2) => {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const x = R(x0, x1), y = R(y0, y1), r = R(0.4, maxR);
      const a = R(0.25, 0.95);
      glow(x, y, r * 6, 'rgba(255,140,50,A)', a * 0.25);
      g.fillStyle = `rgba(255,${Math.floor(R(170, 230))},140,${a})`;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  };
  const log = (x, y, len, thick, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    const lg = g.createLinearGradient(0, -thick / 2, 0, thick / 2);
    lg.addColorStop(0, '#2a1a12'); lg.addColorStop(0.5, '#140c08'); lg.addColorStop(1, '#070504');
    g.fillStyle = lg;
    g.beginPath(); g.roundRect(-len / 2, -thick / 2, len, thick, thick / 2); g.fill();
    // glühende Kanten
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) {
      const px = R(-len / 2, len / 2), py = R(-thick / 2, -thick / 4);
      glow(px, py, R(4, 14), 'rgba(255,110,30,A)', R(0.08, 0.3));
    }
    g.restore();
  };

  if (scene === 'hero' || scene === 'kamin') {
    // Hintergrund: dunkler Stein / Raum
    g.fillStyle = '#0c0b0a'; g.fillRect(0, 0, w, h);
    const cx = scene === 'hero' ? w * 0.66 : w * 0.5;
    const fw = scene === 'hero' ? w * 0.44 : w * 0.62; // Brennraum-Breite
    const fh = h * (scene === 'hero' ? 0.5 : 0.56);
    const top = h * (scene === 'hero' ? 0.36 : 0.3);
    const bottom = top + fh;
    // Raumlicht
    glow(cx, bottom - fh * 0.3, w * 0.7, 'rgba(160,70,20,A)', 0.35);
    // Kaminverkleidung (Stein-Blöcke angedeutet)
    g.save();
    g.globalAlpha = 0.5;
    for (let row = 0; row < 18; row++) {
      const bh = h / 14;
      const y = row * bh;
      let x = (row % 2) * -bh;
      while (x < w) {
        const bw = R(bh * 1.6, bh * 2.6);
        const d = Math.hypot(x + bw / 2 - cx, y + bh / 2 - (top + fh * 0.6));
        const lit = Math.max(0, 1 - d / (w * 0.55));
        const base = 14 + lit * 38;
        g.fillStyle = `rgb(${base + lit * 26},${base * 0.8},${base * 0.62})`;
        g.beginPath(); g.roundRect(x + 2, y + 2, bw - 4, bh - 4, 3); g.fill();
        x += bw;
      }
    }
    g.restore();
    // Brennraum-Öffnung
    g.fillStyle = '#050403';
    g.beginPath(); g.roundRect(cx - fw / 2, top, fw, fh, [fh * 0.12, fh * 0.12, 4, 4]); g.fill();
    // Rückwand-Glühen
    g.save();
    g.beginPath(); g.roundRect(cx - fw / 2, top, fw, fh, [fh * 0.12, fh * 0.12, 4, 4]); g.clip();
    glow(cx, bottom - fh * 0.15, fw * 0.75, 'rgba(255,120,40,A)', 0.55);
    glow(cx, bottom - fh * 0.05, fw * 0.4, 'rgba(255,200,120,A)', 0.4);
    // Flammen
    const n = scene === 'hero' ? 9 : 12;
    for (let i = 0; i < n; i++) {
      const bx = cx + (i / (n - 1) - 0.5) * fw * 0.62 + R(-20, 20);
      const center = 1 - Math.abs(i / (n - 1) - 0.5) * 1.4;
      flame(bx, bottom - fh * 0.12, fh * R(0.45, 0.85) * center + fh * 0.15, fw * R(0.045, 0.07), 1.1);
    }
    embers(scene === 'hero' ? 160 : 220, cx - fw * 0.42, cx + fw * 0.42, bottom - fh * 0.16, bottom - fh * 0.02, 2.6);
    // Holzscheite
    log(cx - fw * 0.12, bottom - fh * 0.1, fw * 0.52, fh * 0.11, -0.08);
    log(cx + fw * 0.14, bottom - fh * 0.07, fw * 0.5, fh * 0.1, 0.1);
    g.restore();
    // Funkenflug
    embers(70, cx - fw * 0.6, cx + fw * 0.6, top - fh * 0.2, bottom - fh * 0.3, 1.6);
    // Bodenplatte
    const fl = g.createLinearGradient(0, bottom, 0, h);
    fl.addColorStop(0, 'rgba(120,55,20,0.45)'); fl.addColorStop(1, 'rgba(0,0,0,0.9)');
    g.fillStyle = fl; g.fillRect(0, bottom, w, h - bottom);
    defocus(scene === 'hero' ? 2.2 : 1.4);
    embers(40, cx - fw * 0.7, cx + fw * 0.7, top - fh * 0.4, bottom, 1.4);
    vignette(0.85);
    if (scene === 'hero') {
      // links mehr Dunkel für Text
      const lg = g.createLinearGradient(0, 0, w, 0);
      lg.addColorStop(0, 'rgba(8,8,8,0.92)'); lg.addColorStop(0.45, 'rgba(8,8,8,0.55)'); lg.addColorStop(0.7, 'rgba(8,8,8,0)');
      g.fillStyle = lg; g.fillRect(0, 0, w, h);
    }
    grain(14);
  }

  if (scene === 'glut') {
    // Nahaufnahme Glut / Holzkohle
    g.fillStyle = '#070505'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = R(-50, w + 50), y = R(h * 0.15, h + 60);
      const r = R(w * 0.02, w * 0.075) * (0.4 + y / h);
      g.save(); g.translate(x, y); g.rotate(R(0, Math.PI));
      const heat = Math.pow(rnd(), 1.6);
      const lg = g.createRadialGradient(0, 0, 0, 0, 0, r);
      lg.addColorStop(0, `rgba(${40 + heat * 215},${18 + heat * 110},${8 + heat * 30},1)`);
      lg.addColorStop(0.7, `rgba(${25 + heat * 120},${12 + heat * 40},8,1)`);
      lg.addColorStop(1, 'rgba(8,6,5,1)');
      g.fillStyle = lg;
      g.beginPath(); g.ellipse(0, 0, r, r * R(0.5, 0.8), 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) glow(R(0, w), R(h * 0.3, h), R(w * 0.05, w * 0.16), 'rgba(255,90,20,A)', R(0.08, 0.22));
    g.globalCompositeOperation = 'source-over';
    defocus(26);
    embers(240, 0, w, 0, h * 0.7, 1.8);
    const top = g.createLinearGradient(0, 0, 0, h);
    top.addColorStop(0, 'rgba(8,7,6,0.95)'); top.addColorStop(0.45, 'rgba(8,7,6,0.2)'); top.addColorStop(1, 'rgba(0,0,0,0.2)');
    g.fillStyle = top; g.fillRect(0, 0, w, h);
    vignette(0.6);
    grain(12);
  }

  if (scene === 'flamme') {
    // Einzelne Flamme – Brandschutz
    g.fillStyle = '#0b0a09'; g.fillRect(0, 0, w, h);
    glow(w * 0.5, h * 0.72, w * 0.55, 'rgba(150,60,20,A)', 0.35);
    flame(w * 0.5, h * 0.78, h * 0.46, w * 0.06, 1.6);
    flame(w * 0.49, h * 0.78, h * 0.34, w * 0.05, 1.2);
    flame(w * 0.515, h * 0.78, h * 0.28, w * 0.04, 1.2);
    // Docht / Basis
    glow(w * 0.5, h * 0.79, w * 0.03, 'rgba(255,220,170,A)', 0.2);
    // Rauchschwaden
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) {
      const ph = R(0, 50);
      for (let i = 0; i < 160; i++) {
        const t = i / 160;
        const x = w * 0.5 + (noise(ph + t * 4) - 0.5) * w * 0.35 * t;
        const y = h * 0.36 - t * h * 0.36;
        glow(x, y, w * 0.015 + t * w * 0.06, 'rgba(150,140,130,A)', 0.006 * (1 - t * 0.6));
      }
    }
    g.restore();
    defocus(1.5);
    embers(40, w * 0.38, w * 0.62, h * 0.1, h * 0.5, 1.4);
    vignette(0.8);
    grain(12);
  }

  if (scene === 'loescher') {
    // Abstrakt: Löschmittel-Nebel trifft auf Glut (Feuerlöscher)
    g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, w, h);
    glow(w * 0.78, h * 0.85, w * 0.5, 'rgba(200,80,25,A)', 0.45);
    for (let i = 0; i < 6; i++) flame(w * (0.68 + i * 0.04), h * 0.95, h * R(0.2, 0.42), w * 0.035, 0.9);
    // Pulvernebel von links oben
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 7; k++) {
      const ph = R(0, 80);
      for (let i = 0; i < 180; i++) {
        const t = i / 180;
        const x = w * 0.05 + t * w * 0.72 + (noise(ph + t * 5) - 0.5) * w * 0.08;
        const y = h * 0.2 + t * h * 0.55 + (noise(ph * 3 + t * 5) - 0.5) * h * 0.25;
        glow(x, y, w * (0.01 + t * 0.07), 'rgba(200,200,205,A)', 0.003 + t * 0.003);
      }
    }
    g.restore();
    defocus(6);
    embers(90, w * 0.55, w, h * 0.5, h, 1.6);
    vignette(0.75);
    grain(12);
  }

  if (scene === 'berge') {
    // Zillertaler Bergkulisse in der Dämmerung, Rauch aus einem Kamin
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#121214'); sky.addColorStop(0.55, '#2b2220'); sky.addColorStop(0.75, '#6b3a22'); sky.addColorStop(1, '#1a1210');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    glow(w * 0.62, h * 0.72, w * 0.45, 'rgba(230,120,50,A)', 0.35);
    // Sterne
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,245,230,${R(0.1, 0.6)})`; g.fillRect(R(0, w), R(0, h * 0.4), 1.2, 1.2); }
    const ridge = (base, amp, freq, color, sharp) => {
      g.fillStyle = color; g.beginPath(); g.moveTo(0, h);
      const ph = R(0, 100);
      for (let x = 0; x <= w; x += 4) {
        let y = base;
        y -= (noise(ph + x * freq) * amp);
        y -= (noise(ph * 2 + x * freq * 3.1) * amp * 0.35);
        y -= Math.abs(Math.sin(x * freq * sharp + ph)) * amp * 0.25;
        g.lineTo(x, y);
      }
      g.lineTo(w, h); g.closePath(); g.fill();
    };
    ridge(h * 0.62, h * 0.38, 0.0021, '#3a2a26', 2.1);
    ridge(h * 0.72, h * 0.3, 0.0028, '#251c1a', 2.8);
    ridge(h * 0.84, h * 0.22, 0.0035, '#15100f', 3.3);
    // Haus mit Kamin
    const hx = w * 0.3, hy = h * 0.88;
    g.fillStyle = '#0b0807';
    g.beginPath(); g.moveTo(hx - 70, hy); g.lineTo(hx - 70, hy - 50); g.lineTo(hx, hy - 95); g.lineTo(hx + 70, hy - 50); g.lineTo(hx + 70, hy); g.fill();
    g.fillRect(hx + 30, hy - 105, 14, 40);
    g.fillStyle = 'rgba(255,170,80,0.9)'; g.fillRect(hx - 40, hy - 38, 14, 16); g.fillRect(hx + 18, hy - 38, 14, 16);
    glow(hx, hy - 30, 90, 'rgba(255,140,60,A)', 0.18);
    g.fillStyle = '#0a0706'; g.fillRect(0, hy, w, h - hy);
    // Rauch
    g.save(); g.globalCompositeOperation = 'lighter';
    const ph = R(0, 40);
    for (let i = 0; i < 220; i++) {
      const t = i / 220;
      glow(hx + 37 + t * w * 0.18 + (noise(ph + t * 5) - 0.5) * 60, hy - 110 - t * h * 0.35, 6 + t * 70, 'rgba(180,170,165,A)', 0.012);
    }
    g.restore();
    vignette(0.55);
    grain(10);
  }

  return c.toDataURL('image/jpeg', 0.9);
}

const jobs = [
  { name: 'hero', scene: 'hero', w: 2400, h: 1500, seed: 7 },
  { name: 'kamin', scene: 'kamin', w: 1800, h: 1350, seed: 21 },
  { name: 'glut', scene: 'glut', w: 2000, h: 1200, seed: 3 },
  { name: 'flamme', scene: 'flamme', w: 1600, h: 1600, seed: 11 },
  { name: 'loescher', scene: 'loescher', w: 1800, h: 1350, seed: 5 },
  { name: 'berge', scene: 'berge', w: 2400, h: 1300, seed: 19 },
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const job of jobs) {
  const url = await page.evaluate(render, job);
  writeFileSync(path.join(outDir, `${job.name}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  console.log('✓', job.name);
}
await browser.close();
