// STARTER. One block per shot; times come from shots.json (F.cue) and the mouths from the voice. x 0-1080, y 0-1920; faces and words stay between y 270 and 1250.
// Complete film with every trick (cutaways, props in hands, crowd, feather sweep): character-engine/examples/bhakti-schedule/film.ts
export const film = (F: any, KE: any) => {
  const { clamp } = KE.geo, { go, settle, sets } = KE, c = (n: string) => F.cue(n), E = KE.expressions;
  // S.actor(layer, who, x, floor, size): `face` is where the face should be, the floor follows from the body height
  const K = (S: any, g: any, x: number, face: number, s: number) => S.actor(g, "krishna", x, face + 904 * s, s), B = (S: any, g: any, x: number, face: number, s: number) => S.actor(g, "boy", x, face + 520 * s, s);
  F.shot("ask", (S: any) => { sets.room(S, S.layer(0.35, 8)); const k = K(S, S.layer(1), 540, 670, 1.5); return (t: number, u: number) => { const h = settle(t, c("hand")); k.play(t, { face: ["calm", "playful", go(t, 0.3)], armR: [{}, { x: 214, y: -690, r: -34, bend: 1 }, h], gripR: ["relax", "palm", clamp(h)] }); return { z: 1 + 0.05 * u }; }; });
  F.shot("answer", (S: any) => { sets.room(S, S.layer(0.35, 9)); const b = B(S, S.layer(1), 540, 720, 2.35); S.sticker(S.layer(0.7), "WORD!", 540, 1210, 104, c("word"), { bg: "#ff8038", ink: "#ffffff", r: -4 }); return (t: number, u: number) => { b.play(t, { face: [{ ...E.calm }, "happy", go(t, 2.4)], turn: -0.2 }); return { z: 1 + 0.04 * u }; }; });
};
