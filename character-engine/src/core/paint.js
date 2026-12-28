// Paint: gradients, shared blur filters and the soft-shaded shape. Every body part is one Shape:
//   a slightly thicker, darker copy behind it (thin on the light side, thicker on the shadow side = variable outline), the coloured base, and shades/lights clipped inside.
(function (KE) {
  const { f } = KE.geo;
  class Paint {
    constructor(draw, id = "k") { this.draw = draw; this.id = id; this.n = 0; this.cache = {}; this.defs = draw.defs(); }
    uid(p) { return `${this.id}-${p}-${++this.n}`; }
    raw(svg) { this.defs.svg(svg); }
    /** blur filters are shared: one per strength */
    blur(r) { const k = "b" + r; if (!this.cache[k]) { const id = this.uid("blur"); this.raw(`<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${r}"/></filter>`); this.cache[k] = `url(#${id})`; } return this.cache[k]; }
    /** fine cloth or skin grain, shared */
    grain() { if (!this.cache.grain) { const id = this.uid("grain"); this.raw(`<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9 .35" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .8 .5 0 0 -.55"/><feComposite in2="SourceGraphic" operator="in"/></filter>`); this.cache.grain = `url(#${id})`; } return this.cache.grain; }
    /** linear gradient; angle 0 = left to right, 90 = top to bottom. stops: colours, or [position, colour, opacity] */
    lin(stops, angle = 90, box = true) { const id = this.uid("lin"), a = (angle * Math.PI) / 180, c = Math.cos(a) / 2, s = Math.sin(a) / 2; this.raw(`<linearGradient id="${id}" ${box ? `x1="${f3(0.5 - c)}" y1="${f3(0.5 - s)}" x2="${f3(0.5 + c)}" y2="${f3(0.5 + s)}"` : box}>${this.stops(stops)}</linearGradient>`); return `url(#${id})`; }
    rad(stops, cx = 0.5, cy = 0.5, r = 0.5) { const id = this.uid("rad"); this.raw(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${this.stops(stops)}</radialGradient>`); return `url(#${id})`; }
    stops(L) { return L.map((s, i) => { const [o, c, a = 1] = Array.isArray(s) ? s : [i / (L.length - 1), s]; return `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`; }).join(""); }
    path(g, d, a = {}) { return g.path("M0 0").attr({ d, fill: "none", ...a }); }
    line(g, d, color, width, a = {}) { return this.path(g, d, { stroke: color, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...a }); }
    shape(g, o) { return new Shape(this, g, o); }
  }
  const f3 = (v) => Math.round(v * 1000) / 1000;
  class Shape {
    constructor(p, parent, { fill, line, lw = 2.4, off = [1.6, 2], d = "M0 0", name }) { this.p = p; this.g = parent.group(); if (name) this.g.id(p.id + "-" + name); this.clip = p.defs.clip(); this.cp = this.clip.path("M0 0"); if (line) { this.rim = p.path(this.g, d, { fill: line, stroke: line, "stroke-width": lw, "stroke-linejoin": "round", transform: `translate(${off[0]} ${off[1]})` }); this.thin = p.path(this.g, d, { stroke: line, "stroke-width": lw * 0.55, "stroke-linejoin": "round" }); } this.base = p.path(this.g, d, { fill }); this.in = this.g.group().attr("clip-path", `url(#${this.clip.id()})`); this.set(d); }
    /** new outline: all copies follow, so shade and edge can never slip off the shape */
    set(d) { this.cp.attr("d", d); if (this.rim) { this.rim.attr("d", d); this.thin.attr("d", d); } this.base.attr("d", d); return this; }
    /** soft patch of shadow or light inside the shape */
    shade(d, color, blur = 10, opacity = 0.6, a = {}) { return this.p.path(this.in, d, { fill: color, opacity, ...(blur ? { filter: this.p.blur(blur) } : {}), ...a }); }
    /** soft stroke inside the shape: folds, rim light */
    fold(d, color, width, blur = 3, opacity = 0.7) { return this.p.line(this.in, d, color, width, { opacity, ...(blur ? { filter: this.p.blur(blur) } : {}) }); }
  }
  KE.Paint = Paint; KE.Shape = Shape;
  /** materials: one place for every colour ramp */
  KE.materials = { gold: { ramp: ["#fff3b8", "#f6cd5e", "#d9962c", "#f8d877", "#a8641a"], line: "#7a4212", light: "#fffbe0", dark: "#8a4c14" }, pearl: { ramp: ["#ffffff", "#fdeedd", "#d8b9a4"], line: "#a8806a" }, ruby: { ramp: ["#ff9aa6", "#e0284a", "#7a0d2e"], line: "#5a0a22" }, emerald: { ramp: ["#a4ffdc", "#14a884", "#06504a"], line: "#04403c" }, sapphire: { ramp: ["#a8d0ff", "#2f62e0", "#12246e"], line: "#0e1a50" } };
})(window.KE);
// Speed: a character sets a few hundred path strings per frame. Write them straight to the page, and only when they changed.
(function () {
  const P = SVG.Element.prototype, slow = P.attr, quick = { d: 1, transform: 1, opacity: 1 };
  P.attr = function (a, v) { if (quick[a] && v !== undefined && v !== null) { const s = String(v), c = this._last || (this._last = {}); if (c[a] !== s) { c[a] = s; this.node.setAttribute(a, s); } return this; } return slow.apply(this, arguments); };
})();
