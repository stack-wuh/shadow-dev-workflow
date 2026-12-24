(() => {
  'use strict';

  const VERSION = '1.0.0';
  const SIZES = Object.freeze({ icon: 512, coverWidth: 1500, coverHeight: 600 });
  const SAFE_X = Object.freeze([217, 1283]);

  // Fixed visual tokens. 加主题/图形必须同步 references/visual-system.md 和版本号。
  const PALETTES = Object.freeze({
    jade: { bg0: '#061510', bg1: '#102B22', glow: '#37C996', accent: '#6FF0C0', accent2: '#2E9C7A', text: '#EFFBF6', muted: '#93BDAE' },
    sky: { bg0: '#06131F', bg1: '#0D2738', glow: '#2E9FD4', accent: '#74D7F7', accent2: '#2A7D9E', text: '#F0FAFF', muted: '#96B4C7' },
    amber: { bg0: '#161006', bg1: '#2B2111', glow: '#C88E38', accent: '#F5C46D', accent2: '#A07231', text: '#FFF8E9', muted: '#D0B78F' },
    violet: { bg0: '#100C20', bg1: '#21183C', glow: '#7B63C9', accent: '#C3B0FF', accent2: '#7C65BE', text: '#F7F3FF', muted: '#B7ABD3' },
    coral: { bg0: '#1B0D0F', bg1: '#33191C', glow: '#D06A58', accent: '#FF9E8C', accent2: '#A45143', text: '#FFF4F1', muted: '#D6ADA6' },
  });

  const KINDS = Object.freeze({
    workflow: { theme: 'amber', motif: 'stack', label: 'WORKFLOW', subtitle: 'SHADOW-DEV / CONTROL PLANE', initials: 'WF' },
    cli: { theme: 'sky', motif: 'terminal', label: 'CLI', subtitle: 'SHADOW-DEV / COMMAND LINE', initials: 'CLI' },
    worktree: { theme: 'jade', motif: 'branch', label: 'WORKTREE', subtitle: 'GIT WORKTREES / CONCEPT', initials: 'WT' },
    index: { theme: 'violet', motif: 'ledger', label: 'INDEX', subtitle: 'KNOWLEDGE ENTRY / INDEX', initials: 'IDX' },
    article: { theme: 'coral', motif: 'hub', label: 'FIELD NOTE', subtitle: 'SHADOW-DEV / FIELD MANUAL', initials: 'FN' },
  });

  const MOTIFS = Object.freeze(['branch', 'terminal', 'stack', 'ledger', 'hub']);

  // 内置 5x7 点阵字形：跨机不依赖任何系统字体或下载字体。
  const GLYPHS = Object.freeze({
    ' ': '00000/00000/00000/00000/00000/00000/00000',
    A: '01110/10001/10001/11111/10001/10001/10001',
    B: '11110/10001/10001/11110/10001/10001/11110',
    C: '01110/10001/10000/10000/10000/10001/01110',
    D: '11110/10001/10001/10001/10001/10001/11110',
    E: '11111/10000/10000/11110/10000/10000/11111',
    F: '11111/10000/10000/11110/10000/10000/10000',
    G: '01110/10001/10000/10111/10001/10001/01111',
    H: '10001/10001/10001/11111/10001/10001/10001',
    I: '01110/00100/00100/00100/00100/00100/01110',
    J: '00111/00010/00010/00010/00010/10010/01100',
    K: '10001/10010/10100/11000/10100/10010/10001',
    L: '10000/10000/10000/10000/10000/10000/11111',
    M: '10001/11011/10101/10101/10001/10001/10001',
    N: '10001/11001/10101/10011/10001/10001/10001',
    O: '01110/10001/10001/10001/10001/10001/01110',
    P: '11110/10001/10001/11110/10000/10000/10000',
    Q: '01110/10001/10001/10001/10101/10010/01101',
    R: '11110/10001/10001/11110/10100/10010/10001',
    S: '01111/10000/10000/01110/00001/00001/11110',
    T: '11111/00100/00100/00100/00100/00100/00100',
    U: '10001/10001/10001/10001/10001/10001/01110',
    V: '10001/10001/10001/10001/10001/01010/00100',
    W: '10001/10001/10001/10101/10101/10101/01010',
    X: '10001/10001/01010/00100/01010/10001/10001',
    Y: '10001/10001/01010/00100/00100/00100/00100',
    Z: '11111/00001/00010/00100/01000/10000/11111',
    0: '01110/10001/10011/10101/11001/10001/01110',
    1: '00100/01100/00100/00100/00100/00100/01110',
    2: '01110/10001/00001/00010/00100/01000/11111',
    3: '11110/00001/00001/01110/00001/00001/11110',
    4: '00010/00110/01010/10010/11111/00010/00010',
    5: '11111/10000/10000/11110/00001/00001/11110',
    6: '00110/01000/10000/11110/10001/10001/01110',
    7: '11111/00001/00010/00100/01000/01000/01000',
    8: '01110/10001/10001/01110/10001/10001/01110',
    9: '01110/10001/10001/01111/00001/00010/01100',
    '.': '00000/00000/00000/00000/00000/01100/01100',
    '/': '00001/00010/00010/00100/01000/01000/10000',
    '-': '00000/00000/00000/11111/00000/00000/00000',
    ':': '00000/01100/01100/00000/01100/01100/00000',
    '_': '00000/00000/00000/00000/00000/00000/11111',
    '+': '00000/00100/00100/11111/00100/00100/00000',
    '>': '10000/01000/00100/00010/00100/01000/10000',
    '#': '01010/01010/11111/01010/11111/01010/01010',
    '!': '00100/00100/00100/00100/00100/00000/00100',
    '?': '01110/10001/00001/00010/00100/00000/00100',
    '(': '00010/00100/01000/01000/01000/00100/00010',
    ')': '01000/00100/00010/00010/00010/00100/01000',
    '=': '00000/11111/00000/11111/00000/00000/00000',
  });

  function rgba(hex, alpha) {
    const value = hex.replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(value)) throw new Error('Invalid colour token: ' + hex);
    const n = parseInt(value, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  function normalizePixelText(value, field, maxLength) {
    const text = String(value ?? '').trim().replace(/\s+/g, ' ').toUpperCase();
    if (!text) throw new Error(`${field} is empty`);
    if (text.length > maxLength) throw new Error(`${field} must be ${maxLength} characters or fewer`);
    const missing = [...new Set([...text].filter((ch) => !GLYPHS[ch]))];
    if (missing.length) {
      throw new Error(`${field} has unsupported glyph(s): ${missing.join(' ')}. Allowed: A-Z 0-9 space . / - : _ + > # ! ? ( ) =`);
    }
    return text;
  }

  function normalizeSpec(input = {}) {
    const kind = String(input.kind || 'article').toLowerCase();
    const preset = KINDS[kind];
    if (!preset) throw new Error(`Unknown kind "${kind}". Use: ${Object.keys(KINDS).join(', ')}`);
    const theme = String(input.theme || preset.theme).toLowerCase();
    const motif = String(input.motif || preset.motif).toLowerCase();
    if (!PALETTES[theme]) throw new Error(`Unknown theme "${theme}". Use: ${Object.keys(PALETTES).join(', ')}`);
    if (!MOTIFS.includes(motif)) throw new Error(`Unknown motif "${motif}". Use: ${MOTIFS.join(', ')}`);
    const slug = String(input.slug || kind).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'notion-visual';
    return {
      slug,
      kind,
      theme,
      motif,
      label: normalizePixelText(input.label || preset.label, 'label', 14),
      subtitle: normalizePixelText(input.subtitle || preset.subtitle, 'subtitle', 34),
      initials: normalizePixelText(input.initials || preset.initials, 'initials', 4),
      footer: normalizePixelText(input.footer || 'SHADOW-DEV  /  NOTION', 'footer', 42),
    };
  }

  function rrect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function fillRRect(ctx, x, y, w, h, r, fill) {
    rrect(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function strokeRRect(ctx, x, y, w, h, r, stroke, lineWidth) {
    rrect(ctx, x, y, w, h, r);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  function textWidth(text, unit) {
    return (text.length * 6 - 1) * unit;
  }

  function fitUnit(text, maxWidth, maxUnit) {
    return Math.max(1, Math.min(maxUnit, Math.floor(maxWidth / (text.length * 6 - 1))));
  }

  function pixelText(ctx, text, x, y, unit, color) {
    const gap = Math.max(1, Math.round(unit * 0.16));
    const cell = unit - gap;
    const radius = Math.max(1, unit * 0.18);
    ctx.save();
    ctx.fillStyle = color;
    for (let i = 0; i < text.length; i += 1) {
      const rows = GLYPHS[text[i]].split('/');
      const ox = x + i * 6 * unit;
      for (let row = 0; row < 7; row += 1) {
        for (let col = 0; col < 5; col += 1) {
          if (rows[row][col] === '1') {
            fillRRect(ctx, ox + col * unit, y + row * unit, cell, cell, radius, color);
          }
        }
      }
    }
    ctx.restore();
  }

  function line(ctx, points, color, width) {
    ctx.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function dot(ctx, x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function motifBranch(ctx, u, p, lw) {
    line(ctx, [[0, 0.80 * u], [0, -0.78 * u]], p.accent, lw);
    line(ctx, [[0, 0.20 * u], [-0.60 * u, -0.26 * u], [-0.60 * u, -0.64 * u]], p.accent2, lw);
    line(ctx, [[0, -0.02 * u], [0.60 * u, -0.44 * u], [0.60 * u, -0.76 * u]], p.accent, lw);
    dot(ctx, 0, 0.80 * u, 0.12 * u, p.accent);
    dot(ctx, 0, -0.78 * u, 0.13 * u, p.text);
    dot(ctx, -0.60 * u, -0.64 * u, 0.13 * u, p.accent2);
    dot(ctx, 0.60 * u, -0.76 * u, 0.13 * u, p.text);
    dot(ctx, 0, -0.78 * u, 0.06 * u, p.bg1);
    dot(ctx, 0.60 * u, -0.76 * u, 0.06 * u, p.bg1);
  }

  function motifTerminal(ctx, u, p, lw) {
    strokeRRect(ctx, -0.70 * u, -0.64 * u, 1.40 * u, 1.28 * u, 0.18 * u, p.accent, lw);
    line(ctx, [[-0.70 * u, -0.34 * u], [0.70 * u, -0.34 * u]], p.accent2, lw * 0.65);
    dot(ctx, -0.54 * u, -0.49 * u, 0.045 * u, p.accent2);
    dot(ctx, -0.40 * u, -0.49 * u, 0.045 * u, p.accent2);
    dot(ctx, -0.26 * u, -0.49 * u, 0.045 * u, p.accent);
    line(ctx, [[-0.44 * u, -0.10 * u], [-0.20 * u, 0.12 * u], [-0.44 * u, 0.34 * u]], p.text, lw);
    line(ctx, [[0.03 * u, -0.10 * u], [0.03 * u, 0.34 * u]], p.accent, lw * 0.75);
    line(ctx, [[0.22 * u, 0.10 * u], [0.54 * u, 0.10 * u]], p.accent2, lw * 0.6);
    line(ctx, [[0.22 * u, 0.32 * u], [0.44 * u, 0.32 * u]], p.accent2, lw * 0.6);
  }

  function motifStack(ctx, u, p, lw) {
    strokeRRect(ctx, -0.62 * u, -0.68 * u, 0.94 * u, 1.08 * u, 0.12 * u, rgba(p.accent2, 0.50), lw * 0.75);
    strokeRRect(ctx, -0.52 * u, -0.52 * u, 0.94 * u, 1.08 * u, 0.12 * u, rgba(p.accent2, 0.82), lw * 0.80);
    rrect(ctx, -0.40 * u, -0.36 * u, 0.92 * u, 1.08 * u, 0.12 * u);
    ctx.fillStyle = rgba(p.accent, 0.10);
    ctx.fill();
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = lw * 0.9;
    ctx.stroke();
    line(ctx, [[-0.22 * u, -0.12 * u], [0.24 * u, -0.12 * u]], p.accent2, lw * 0.55);
    line(ctx, [[-0.22 * u, 0.24 * u], [0.34 * u, 0.24 * u]], p.accent2, lw * 0.55);
    dot(ctx, -0.22 * u, 0.24 * u, 0.075 * u, p.accent);
    dot(ctx, 0.06 * u, 0.24 * u, 0.075 * u, p.text);
    dot(ctx, 0.34 * u, 0.24 * u, 0.075 * u, p.accent);
    line(ctx, [[0.06 * u, 0.24 * u], [0.06 * u, 0.48 * u]], p.accent2, lw * 0.55);
    dot(ctx, 0.06 * u, 0.52 * u, 0.06 * u, p.accent2);
  }

  function motifLedger(ctx, u, p, lw) {
    const cell = 0.30 * u;
    const gap = 0.075 * u;
    const total = cell * 3 + gap * 2;
    const start = -total / 2;
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        const x = start + col * (cell + gap);
        const y = start + row * (cell + gap);
        if (col === 0 && row === 0) {
          fillRRect(ctx, x, y, cell, cell, 0.065 * u, p.accent);
        } else if (col === 2 && row === 1) {
          fillRRect(ctx, x, y, cell, cell, 0.065 * u, p.accent2);
        } else if (col === 1 && row === 2) {
          fillRRect(ctx, x, y, cell, cell, 0.065 * u, p.text);
        } else {
          rrect(ctx, x, y, cell, cell, 0.065 * u);
          ctx.fillStyle = rgba(p.accent, 0.08);
          ctx.fill();
          ctx.strokeStyle = rgba(p.accent, 0.66);
          ctx.lineWidth = lw * 0.55;
          ctx.stroke();
        }
      }
    }
  }

  function motifHub(ctx, u, p, lw) {
    const outer = 0.66 * u;
    ctx.beginPath();
    ctx.arc(0, 0, 0.41 * u, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(p.accent2, 0.72);
    ctx.lineWidth = lw * 0.55;
    ctx.stroke();
    const points = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    points.forEach(([sx, sy], index) => {
      const x = sx * outer * Math.SQRT1_2;
      const y = sy * outer * Math.SQRT1_2;
      line(ctx, [[0, 0], [x, y]], p.accent2, lw * 0.55);
      dot(ctx, x, y, 0.135 * u, index % 2 === 0 ? p.accent : p.accent2);
      dot(ctx, x, y, 0.05 * u, p.bg1);
    });
    dot(ctx, 0, 0, 0.27 * u, p.accent);
    dot(ctx, 0, 0, 0.14 * u, p.bg1);
    dot(ctx, 0, 0, 0.055 * u, p.text);
  }

  function drawMotif(ctx, motif, cx, cy, size, palette) {
    const u = size / 2;
    const p = palette;
    const lw = 0.085 * u;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (motif === 'branch') motifBranch(ctx, u, p, lw);
    else if (motif === 'terminal') motifTerminal(ctx, u, p, lw);
    else if (motif === 'stack') motifStack(ctx, u, p, lw);
    else if (motif === 'ledger') motifLedger(ctx, u, p, lw);
    else motifHub(ctx, u, p, lw);
    ctx.restore();
  }

  function drawBackgroundGrid(ctx, w, h, step, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    for (let x = 0.5; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0.5; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawIcon(spec) {
    const size = SIZES.icon;
    const p = PALETTES[spec.theme];
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');

    const x = 36;
    const y = 36;
    const w = 440;
    const h = 440;
    ctx.save();
    rrect(ctx, x, y, w, h, 112);
    ctx.clip();
    const bg = ctx.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, p.bg0);
    bg.addColorStop(1, p.bg1);
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    drawBackgroundGrid(ctx, size, size, 32, rgba(p.accent, 0.055));
    const glow = ctx.createRadialGradient(256, 244, 16, 256, 244, 230);
    glow.addColorStop(0, rgba(p.glow, 0.34));
    glow.addColorStop(0.55, rgba(p.glow, 0.10));
    glow.addColorStop(1, rgba(p.glow, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    strokeRRect(ctx, x, y, w, h, 112, rgba(p.accent, 0.48), 4);
    ctx.save();
    ctx.strokeStyle = rgba(p.accent, 0.28);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 244, 156, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawMotif(ctx, spec.motif, 256, 244, 246, p);

    fillRRect(ctx, 78, 384, 28, 5, 2, p.accent);
    const initialsUnit = fitUnit(spec.initials, 190, 4);
    pixelText(ctx, spec.initials, 78, 402, initialsUnit, p.text);
    return canvas;
  }

  function drawCover(spec) {
    const w = SIZES.coverWidth;
    const h = SIZES.coverHeight;
    const p = PALETTES[spec.theme];
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, p.bg0);
    bg.addColorStop(0.55, p.bg1);
    bg.addColorStop(1, p.bg0);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    drawBackgroundGrid(ctx, w, h, 50, rgba(p.accent, 0.055));

    const glow = ctx.createRadialGradient(1060, 300, 12, 1060, 300, 360);
    glow.addColorStop(0, rgba(p.glow, 0.30));
    glow.addColorStop(0.55, rgba(p.glow, 0.09));
    glow.addColorStop(1, rgba(p.glow, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(690, 0, 700, h);

    ctx.save();
    ctx.translate(1060, 300);
    ctx.strokeStyle = rgba(p.accent, 0.28);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 220, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = rgba(p.accent, 0.66);
    ctx.lineWidth = 3;
    for (const start of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
      ctx.beginPath();
      ctx.arc(0, 0, 220, start + 0.12, start + 0.38);
      ctx.stroke();
    }
    ctx.restore();

    drawMotif(ctx, spec.motif, 1060, 300, 336, p);

    fillRRect(ctx, 240, 118, 42, 8, 4, p.accent);
    pixelText(ctx, 'SHADOW-DEV / VISUAL SYSTEM', 296, 112, 2, p.muted);

    const labelUnit = fitUnit(spec.label, 600, 13);
    pixelText(ctx, spec.label, 236, 196, labelUnit, p.text);
    const underlineY = 196 + 7 * labelUnit + 24;
    fillRRect(ctx, 240, underlineY, 132, 8, 4, p.accent);

    const subtitleUnit = fitUnit(spec.subtitle, 610, 3);
    pixelText(ctx, spec.subtitle, 240, underlineY + 28, subtitleUnit, p.accent);
    pixelText(ctx, spec.footer, 240, 512, Math.min(2, Math.max(1, fitUnit(spec.footer, 610, 2))), p.muted);
    return canvas;
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('canvas.toBlob returned null'));
      }, 'image/png');
    });
  }

  function all(root = document) {
    const out = [];
    const visit = (node) => {
      if (!node || !node.querySelectorAll) return;
      for (const el of node.querySelectorAll('*')) {
        out.push(el);
        if (el.shadowRoot) visit(el.shadowRoot);
      }
    };
    visit(root);
    return out;
  }

  function dialogFor(which) {
    const label = which === 'icon' ? 'Page icon' : which === 'cover' ? 'Page cover' : String(which);
    return document.querySelector(`[role="dialog"][aria-label="${label}"]`) ||
      all().find((el) => el.getAttribute && el.getAttribute('role') === 'dialog' && el.getAttribute('aria-label') === label) || null;
  }

  function dialogInfo(which) {
    const el = dialogFor(which);
    return {
      exists: Boolean(el),
      label: which === 'icon' ? 'Page icon' : which === 'cover' ? 'Page cover' : String(which),
      text: el ? String(el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 240) : '',
    };
  }

  function hover(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect ? el.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const targets = [el, el.parentElement].filter(Boolean);
    for (const target of targets) {
      for (const type of ['pointerover', 'pointerenter', 'mouseover', 'mouseenter', 'mousemove']) {
        const Ctor = type.startsWith('pointer') && typeof PointerEvent === 'function' ? PointerEvent : MouseEvent;
        const init = { bubbles: type === 'pointerover' || type === 'mouseover' || type === 'mousemove', cancelable: true, view: window, clientX: x, clientY: y };
        if (Ctor === PointerEvent) Object.assign(init, { pointerId: 1, pointerType: 'mouse', isPrimary: true });
        target.dispatchEvent(new Ctor(type, init));
      }
    }
    return true;
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function waitFor(predicate, timeout = 3500, interval = 120) {
    const started = Date.now();
    while (Date.now() - started <= timeout) {
      const value = predicate();
      if (value) return value;
      await sleep(interval);
    }
    return null;
  }

  const state = { spec: null, canvases: null, files: null };

  async function prepare(input = {}) {
    const spec = normalizeSpec(input);
    const icon = drawIcon(spec);
    const cover = drawCover(spec);
    const [iconBlob, coverBlob] = await Promise.all([canvasToBlob(icon), canvasToBlob(cover)]);
    state.spec = spec;
    state.canvases = { icon, cover };
    state.files = {
      icon: new File([iconBlob], `${spec.slug}-icon.png`, { type: 'image/png' }),
      cover: new File([coverBlob], `${spec.slug}-cover.png`, { type: 'image/png' }),
    };
    return {
      ok: true,
      version: VERSION,
      spec,
      icon: { width: SIZES.icon, height: SIZES.icon, bytes: iconBlob.size },
      cover: { width: SIZES.coverWidth, height: SIZES.coverHeight, bytes: coverBlob.size },
    };
  }

  function paste(which) {
    const kind = which === 'icon' || which === 'cover' ? which : null;
    if (!kind) throw new Error('paste(which): which must be "icon" or "cover"');
    if (!state.files) throw new Error('Call prepare(spec) first');
    const dialog = dialogFor(kind);
    if (!dialog) return { ok: false, error: 'DIALOG_NOT_FOUND', which: kind };
    const dt = new DataTransfer();
    dt.items.add(state.files[kind]);
    const event = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
    dialog.dispatchEvent(event);
    return { ok: true, which: kind, canceled: event.defaultPrevented, files: dt.files.length, label: dialog.getAttribute('aria-label') };
  }

  globalThis.__shadowNotionVisual = Object.freeze({
    version: VERSION,
    sizes: SIZES,
    safeX: SAFE_X,
    palettes: PALETTES,
    kinds: KINDS,
    motifs: MOTIFS,
    all,
    hover,
    sleep,
    waitFor,
    dialogInfo,
    prepare,
    paste,
  });
  return `shadow-notion-visual ${VERSION} ready`;
})();
