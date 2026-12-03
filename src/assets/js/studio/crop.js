// @ts-check
/**
 * The crop tool: the frame is locked to the slot's shape (e.g. 3:2). Move it with the mouse,
 * a finger or the arrow keys; make it bigger or smaller with the slider or + / -.
 * The focal point (the part that must always stay in view) is set the same way, and the
 * phone preview shows the narrower crop phones get around it.
 */
import { h, button, modal, nextId } from './dom.js';
import { compressImage, sizesFor, fileSize } from './compress.js';

/** "3:2" → 1.5 @param {string} [r] */
export const ratioOf = (r = '3:2') => {
  const [a, b] = r.split(':').map(Number);
  return a && b ? a / b : 1.5;
};

/**
 * @param {File} file
 * @param {string} ratioText
 * @returns {Promise<null | { name: string, original: { size: number, w: number, h: number }, crop: { x: number, y: number, w: number, h: number }, focal: { x: number, y: number }, ratio: string, variants: import('./compress.js').Variant[] }>}
 */
export async function cropPhoto(file, ratioText) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const R = ratioOf(ratioText);
  const W = bitmap.width;
  const H = bitmap.height;
  const maxW = Math.min(W, H * R);
  /** the frame, in source pixels */
  const f = { w: maxW, h: maxW / R, x: (W - maxW) / 2, y: (H - maxW / R) / 2 };
  const focal = { x: W / 2, y: H / 2 };
  let mode = 'frame';
  const need = sizesFor(R)[0];

  return new Promise((resolve) => {
    /** @type {any} */
    let result = null;
    const m = modal('Crop the photo', { wide: true, onClose: () => resolve(result) });
    const stage = h('canvas', { class: 's-crop__stage', tabindex: '0', role: 'application', 'aria-label': 'Crop area. Arrow keys move, plus and minus resize.' });
    const desk = h('canvas', { class: 's-crop__preview' });
    const phone = h('canvas', { class: 's-crop__preview s-crop__preview--phone' });
    const zoomId = nextId('zoom');
    const zoom = h('input', { id: zoomId, type: 'range', min: '30', max: '100', value: '100' });
    const warn = h('p', { class: 's-note s-note--warn', hidden: true });
    const modeName = nextId('mode');
    const modeFrame = h('input', { type: 'radio', name: modeName, id: `${modeName}-f`, checked: true });
    const modeFocal = h('input', { type: 'radio', name: modeName, id: `${modeName}-p` });
    modeFrame.addEventListener('change', () => ((mode = 'frame'), stage.focus()));
    modeFocal.addEventListener('change', () => ((mode = 'focal'), stage.focus()));

    const scale = () => Math.min(1, 640 / W, 420 / H);
    stage.width = Math.round(W * scale());
    stage.height = Math.round(H * scale());

    const clamp = () => {
      f.x = Math.max(0, Math.min(W - f.w, f.x));
      f.y = Math.max(0, Math.min(H - f.h, f.y));
      focal.x = Math.max(f.x, Math.min(f.x + f.w, focal.x));
      focal.y = Math.max(f.y, Math.min(f.y + f.h, focal.y));
    };

    const draw = () => {
      clamp();
      const s = scale();
      const g = /** @type {CanvasRenderingContext2D} */ (stage.getContext('2d'));
      g.drawImage(bitmap, 0, 0, stage.width, stage.height);
      g.fillStyle = 'rgba(15, 27, 51, .55)';
      g.beginPath();
      g.rect(0, 0, stage.width, stage.height);
      g.rect(f.x * s, f.y * s, f.w * s, f.h * s);
      g.fill('evenodd');
      g.strokeStyle = 'white';
      g.lineWidth = 2;
      g.strokeRect(f.x * s + 1, f.y * s + 1, f.w * s - 2, f.h * s - 2);
      // focal point
      g.beginPath();
      g.arc(focal.x * s, focal.y * s, 9, 0, Math.PI * 2);
      g.lineWidth = 3;
      g.stroke();
      g.beginPath();
      g.arc(focal.x * s, focal.y * s, 2.5, 0, Math.PI * 2);
      g.fillStyle = 'white';
      g.fill();
      // previews: desktop = the frame; phone = a 4:5 slice around the focal point
      desk.width = 240;
      desk.height = Math.round(240 / R);
      /** @type {CanvasRenderingContext2D} */ (desk.getContext('2d')).drawImage(bitmap, f.x, f.y, f.w, f.h, 0, 0, desk.width, desk.height);
      const pw = Math.min(f.w, f.h * 0.8);
      const px = Math.max(f.x, Math.min(f.x + f.w - pw, focal.x - pw / 2));
      phone.width = 120;
      phone.height = 150;
      /** @type {CanvasRenderingContext2D} */ (phone.getContext('2d')).drawImage(bitmap, px, f.y, pw, f.h, 0, 0, 120, 150);
      warn.hidden = f.w >= need;
      warn.textContent = `This part of the photo is ${Math.round(f.w)} pixels wide; this spot looks best from ${need}. It may look soft on big screens.`;
    };

    zoom.addEventListener('input', () => {
      const cx = f.x + f.w / 2;
      const cy = f.y + f.h / 2;
      f.w = (maxW * Number(zoom.value)) / 100;
      f.h = f.w / R;
      f.x = cx - f.w / 2;
      f.y = cy - f.h / 2;
      draw();
    });

    /** @param {PointerEvent} e */
    const point = (e) => {
      const r = stage.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    };
    /** @type {null | { x: number, y: number, fx: number, fy: number }} */
    let drag = null;
    stage.addEventListener('pointerdown', (/** @type {PointerEvent} */ e) => {
      const p = point(e);
      stage.setPointerCapture(e.pointerId);
      if (mode === 'focal') {
        focal.x = p.x;
        focal.y = p.y;
        draw();
      }
      drag = { x: p.x, y: p.y, fx: f.x, fy: f.y };
    });
    stage.addEventListener('pointermove', (/** @type {PointerEvent} */ e) => {
      if (!drag) return;
      const p = point(e);
      if (mode === 'focal') {
        focal.x = p.x;
        focal.y = p.y;
      } else {
        const dx = p.x - drag.x;
        const dy = p.y - drag.y;
        f.x = drag.fx + dx;
        f.y = drag.fy + dy;
        focal.x += 0; // the focal point stays put; clamp() keeps it inside the frame
      }
      draw();
    });
    stage.addEventListener('pointerup', () => (drag = null));
    stage.addEventListener('keydown', (/** @type {KeyboardEvent} */ e) => {
      const step = (e.shiftKey ? 0.1 : 0.02) * W;
      const moves = /** @type {Record<string, [number, number]>} */ ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] });
      if (moves[e.key]) {
        e.preventDefault();
        const target = mode === 'focal' ? focal : f;
        target.x += moves[e.key][0];
        target.y += moves[e.key][1];
        draw();
      } else if (e.key === '+' || e.key === '=' || e.key === '-') {
        e.preventDefault();
        zoom.value = String(Number(zoom.value) + (e.key === '-' ? -5 : 5));
        zoom.dispatchEvent(new Event('input'));
      }
    });

    const status = h('p', { class: 's-field__help', role: 'status' });
    const use = button('Use this crop', {
      variant: 'primary',
      iconName: 'crop',
      on: async () => {
        use.disabled = true;
        status.textContent = 'Making the website sizes…';
        const frame = { x: Math.round(f.x), y: Math.round(f.y), w: Math.round(f.w), h: Math.round(f.h) };
        const variants = await compressImage(bitmap, frame, sizesFor(R));
        result = {
          name: file.name,
          original: { size: file.size, w: W, h: H },
          crop: frame,
          focal: { x: Math.round(((focal.x - f.x) / f.w) * 100), y: Math.round(((focal.y - f.y) / f.h) * 100) },
          ratio: ratioText,
          variants,
        };
        status.textContent = `Original ${fileSize(file.size)} → ${variants.map((v) => `${v.w}px ${fileSize(v.size)}`).join(' · ')}`;
        setTimeout(() => m.close(), 900);
      },
    });

    m.body.append(
      h(
        'div',
        { class: 's-crop' },
        h('div', { class: 's-crop__main' }, stage, h('label', { class: 's-crop__zoom', for: zoomId }, 'Size of the frame', zoom)),
        h(
          'div',
          { class: 's-crop__side' },
          h('fieldset', { class: 's-choice' }, h('legend', { class: 's-field__label', text: 'Arrow keys and dragging move' }), h('label', { for: `${modeName}-f` }, modeFrame, ' The frame'), h('label', { for: `${modeName}-p` }, modeFocal, ' The focal point')),
          h('p', { class: 's-field__help', text: 'The focal point is the part that must always show, like a face.' }),
          h('p', { class: 's-crop__label', text: `Computer (${ratioText})` }),
          desk,
          h('p', { class: 's-crop__label', text: 'Phone' }),
          phone
        )
      ),
      warn,
      h('div', { class: 's-row s-row--end' }, status, button('Cancel', { on: () => m.close() }), use)
    );
    draw();
    stage.focus();
  });
}
