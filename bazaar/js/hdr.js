// Brighter than white. The street is drawn as always, and a second channel says how far each highlight should rise
// above paper white (1 is not at all, one half is four times; never 0, which would lose the color on the way across). Where the screen and the browser allow it, both are shown together on an extended-range canvas.
const WG = `
@group(0) @binding(0) var t: texture_2d<f32>;
@vertex fn v(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(f32(i32(i & 1u) * 4 - 1), f32(i32(i >> 1u) * 4 - 1), 0., 1.); }
fn lin(c: vec3f) -> vec3f { return select(pow((c + .055) / 1.055, vec3f(2.4)), c / 12.92, c <= vec3f(.04045)); }
fn enc(c: vec3f) -> vec3f { return select(1.055 * pow(max(c, vec3f(0.)), vec3f(1. / 2.4)) - .055, c * 12.92, c <= vec3f(.0031308)); }
@fragment fn f(@builtin(position) p: vec4f) -> @location(0) vec4f {
  let s = textureLoad(t, vec2i(p.xy), 0); let c = lin(s.rgb);
  let w = vec3f(dot(c, vec3f(.8225, .1774, 0.)), dot(c, vec3f(.0332, .9669, 0.)), dot(c, vec3f(.0171, .0724, .9108))); // into the wider primaries, and half way past them for the dyes
  return vec4f(enc(mix(w, c, .5) * (1. + 6. * (1. - s.a))), 1.); }`;
const high = () => matchMedia('(dynamic-range: high)').matches || matchMedia('(video-dynamic-range: high)').matches;
// resolves to null when this browser cannot do it; sure: the screen itself says it is a high-range one
export async function hdrScreen(src, force) {
  try {
    const sure = high(); if (!navigator.gpu || !(sure || force || /Android/.test(navigator.userAgent))) return null;
    const ad = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); if (!ad) return null; const dev = await ad.requestDevice();
    const el = document.createElement('canvas'); el.id = 'hdr'; el.setAttribute('aria-hidden', 'true'); const cx = el.getContext('webgpu'); if (!cx) return null;
    cx.configure({ device: dev, format: 'rgba16float', colorSpace: 'display-p3', toneMapping: { mode: 'extended' }, alphaMode: 'opaque' });
    const got = cx.getConfiguration && cx.getConfiguration(); if (!got || !got.toneMapping || got.toneMapping.mode !== 'extended') { dev.destroy(); return null; }
    const mod = dev.createShaderModule({ code: WG }), pipe = await dev.createRenderPipelineAsync({ layout: 'auto', vertex: { module: mod, entryPoint: 'v' }, fragment: { module: mod, entryPoint: 'f', targets: [{ format: 'rgba16float' }] } });
    const o = { on: true, sure, dev, el, tex: null, w: 0, h: 0, shown: false,
      off() { if (!o.on) return; o.on = false; src.style.visibility = ''; el.remove(); },
      draw(into) {
        if (!o.on) return; const w = src.width, h = src.height; if (w !== o.w || h !== o.h) { o.tex && o.tex.destroy(); o.w = el.width = w; o.h = el.height = h; o.tex = dev.createTexture({ size: [w, h], format: 'rgba8unorm', usage: 2 | 4 | 16 }); o.bind = dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: o.tex.createView() }] }); }
        dev.queue.copyExternalImageToTexture({ source: src }, { texture: o.tex, premultipliedAlpha: false, colorSpace: 'srgb' }, [w, h]);
        const e = dev.createCommandEncoder(), p = e.beginRenderPass({ colorAttachments: [{ view: (into || cx.getCurrentTexture()).createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }] }); p.setPipeline(pipe); p.setBindGroup(0, o.bind); p.draw(3); p.end(); dev.queue.submit([e.finish()]);
        if (!o.shown) { o.shown = true; src.after(el); src.style.visibility = 'hidden'; }
      } };
    dev.lost.then(() => { o.off(); o.lost && o.lost(); }); dev.onuncapturederror = e => { console.warn('hdr', e.error.message); o.off(); o.lost && o.lost(); }; return o;
  } catch (e) { return null; }
}
