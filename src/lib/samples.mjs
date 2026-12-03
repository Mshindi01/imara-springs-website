// @ts-check
/**
 * Sample labels (site.json "showSampleLabels"). While the site was a preview, sample
 * content carried a "Sample" chip and notes for the client. Going live (2026-12-02) they
 * are switched off: sample entries still show (the `sample: true` flags stay in the data
 * so they can be found and replaced; check.mjs counts them), but nothing says "Sample".
 * Social accounts without a real link are hidden instead of shown as dead buttons.
 * tools/build.mjs sets this once from site.json before rendering.
 */
let show = true;

/** @param {boolean} value */
export function setSampleLabels(value) {
  show = Boolean(value);
}

/** Should sample chips and notes be shown? */
export function sampleLabels() {
  return show;
}
