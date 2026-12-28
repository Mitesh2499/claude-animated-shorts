// Colour palettes, facial expressions and cloth borders: data only, shared by all characters.
(function (KE) {
  KE.palettes = {
    boy: { skin: { hi: "#ffe0bd", base: "#f6bd8e", mid: "#e79b6c", low: "#c06f4a", line: "#9a4c30", blush: "#ff7f74", lip: "#cf6a5c", lipHi: "#ffb8a0", mouth: "#8a3428", glow: "#fff0da" }, hair: { base: "#2b1c22", low: "#150c12", mid: "#4c3036", hi: "#a87a70" }, sleeve: { hi: "#ffb478", base: "#ff8038", mid: "#ee5f22", low: "#b83c18", line: "#8e2c12" }, hem: ["#b83c18", "#ffb050", "#ffe6b0"], shorts: { hi: "#7aa4ff", base: "#3f6ae0", mid: "#2c4cba", low: "#1c3182", line: "#16245e" } },
    shani: { skin: { hi: "#c3bfe4", base: "#928dc4", mid: "#726aa8", low: "#4a427e", line: "#352d62", blush: "#8a66b4", lip: "#74528f", lipHi: "#b79ad0", mouth: "#2c1c48", glow: "#e6e2ff" }, hair: { base: "#1a1626", low: "#0b0912", mid: "#332c4a", hi: "#7a70a8" }, sleeve: { hi: "#a880f4", base: "#7046d0", mid: "#5230a8", low: "#331c74", line: "#241252" }, robe: { hi: "#6f62e0", base: "#4334ac", mid: "#30248a", low: "#1c145a", line: "#140e42" } },
    krishna: { skin: { hi: "#b9d2ff", base: "#7fa3ee", mid: "#6484da", low: "#4a5cbc", line: "#2f3a8c", blush: "#c47fd0", lip: "#8457b0" }, hair: { base: "#1a1c3c", low: "#0b0c20", mid: "#2f3a72", hi: "#6f8ad8" }, shawl: { hi: "#8ff0dc", base: "#2fb8a8", mid: "#178a8a", low: "#0b5a6a", line: "#07444f" }, dhoti: { hi: "#fff0a8", base: "#f9c648", mid: "#e89a2c", low: "#b8621c", line: "#8a4412" }, sash: { hi: "#ffc09a", base: "#ff8248", mid: "#e2552c", low: "#a42f2c", line: "#7a1f26" } } };
  // open wide smile | lid lidLow | browY browIn | lookX lookY | blush sweat
  KE.expressions = {
    calm: { open: 0, wide: 0, smile: 0.4, lid: 0.12, squint: 0, browY: 0, browIn: 0, lookX: 0, lookY: 0, blush: 0.6, tilt: 3 },
    happy: { open: 0.42, wide: 0.55, smile: 1, lid: 0.1, squint: 0.42, browY: 0.45, browIn: 0, lookX: 0, lookY: 0, blush: 1, tilt: -4 },
    peaceful: { open: 0, wide: -0.1, smile: 0.62, lid: 1, squint: 0, browY: 0.12, browIn: -0.1, lookX: 0, lookY: 0.2, blush: 0.75, tilt: 5 },
    playful: { open: 0, wide: 0.3, smile: 0.95, lid: 0.36, squint: 0.2, browY: 0.35, browIn: 0.1, lookX: 0.75, lookY: 0.05, blush: 0.85, tilt: 7 },
    surprised: { open: 0.75, wide: -0.75, smile: 0, lid: -0.18, squint: 0, browY: 1, browIn: -0.25, lookX: 0, lookY: 0, blush: 0.5, tilt: 0 },
    angry: { open: 0, wide: 0.1, smile: -0.65, lid: 0.26, squint: 0.3, browY: -0.45, browIn: 1, lookX: 0, lookY: 0, blush: 0.35, tilt: 0 },
    sad: { open: 0, wide: -0.15, smile: -0.7, lid: 0.34, squint: 0, browY: 0.2, browIn: -1, lookX: -0.2, lookY: 0.6, blush: 0.4, tilt: -6 },
  };
  /** mouth shapes for speech: [open, wide] */
  KE.visemes = { rest: [0, 0], a: [0.85, 0.15], e: [0.45, 0.8], i: [0.25, 0.95], o: [0.65, -0.65], u: [0.35, -0.95], m: [0, 0.05], f: [0.14, 0.3] };
})(window.KE);
// more people for crowds: the boy's palette with other shirts, hair and skin
(function (KE) { const B = KE.palettes.boy, mk = (hi, base, mid, low, line, hem, skin, sh) => ({ ...B, skin: { ...B.skin, ...skin }, sleeve: { hi, base, mid, low, line }, hem: [low, hem, "#ffffff"], shorts: { ...B.shorts, ...sh } });
  KE.palettes.fanA = mk("#9af0b8", "#36c078", "#229a5e", "#12683e", "#0c4a2c", "#ffe28a", { hi: "#f4c49a", base: "#d99a6a", mid: "#bf7a4c", low: "#8e5230", line: "#6a3820" }, { hi: "#c8b8a0", base: "#8a765c", mid: "#6a5844", low: "#46382a" });
  KE.palettes.fanB = mk("#ffb0d4", "#f05a9c", "#cc3a7c", "#8c1e54", "#66103a", "#ffe6b0", {}, { hi: "#b49aff", base: "#7a5ae0", mid: "#5a3cb8", low: "#3a2480" });
  KE.palettes.fanC = mk("#fff0a0", "#f8c838", "#e09c20", "#a8660e", "#7a4608", "#ffffff", { hi: "#e8b48a", base: "#c4845a", mid: "#a8683f", low: "#784428", line: "#5a3018" }, {}); })(window.KE);
