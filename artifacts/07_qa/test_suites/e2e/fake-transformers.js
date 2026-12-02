// P07.1 (iteration 3) — stand-in for '@huggingface/transformers' in the QA browser suite (aliased by
// vite.qa-iteration3.config.js). The real model is ~154 MB from the Hugging Face Hub and is judged separately in
// the model trial; here the application's behavior AROUND the model is verified with scripted classifier output.
//
// A test sets, before the page loads (page.addInitScript):
//   window.__qaPlan   = [ { top: '<regex source>', score: 0.9 }, ... ]   one entry per classifier call, in order;
//                        the label matching `top` gets `score`, every other label a tiny equal share.
//   window.__qaDelay  = <ms each classifier call takes>        (to test "Cancelar" while analyzing)
//   window.__qaLoadFail = true                                 (the model cannot be loaded)
// Every call is recorded in window.__qaCalls = [{ labels, template, width, height }].
export const env = {};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function pipeline() {
  if (globalThis.__qaLoadFail) throw new Error('model could not be loaded');
  return async (image, labels, options) => {
    globalThis.__qaCalls = globalThis.__qaCalls ?? [];
    globalThis.__qaCalls.push({ labels: [...labels], template: options?.hypothesis_template, width: image?.width, height: image?.height });
    if (globalThis.__qaDelay) await sleep(globalThis.__qaDelay);
    const step = (globalThis.__qaPlan ?? []).shift();
    const pattern = step ? new RegExp(step.top) : null;
    const rest = (1 - (step?.score ?? 0)) / Math.max(1, labels.length - 1);
    return labels
      .map((label) => ({ label, score: pattern && pattern.test(label) ? step.score : (step ? rest : 1 / labels.length) }))
      .sort((a, b) => b.score - a.score);
  };
}
