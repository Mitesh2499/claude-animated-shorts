// The cast: one rig for the kid, one for the elder, one for every animal. Origin = the ground between the feet.
import React from "react";
import { G, INK, V, blink, clamp, shade, uid, lerp } from "./kit";
export type Mood = "ok" | "happy" | "shock" | "sour" | "sly" | "cry";
export type Pose = { hl?: V; hr?: V; lean?: number; head?: number; hy?: number; sq?: number; look?: V; mood?: Mood; mouth?: number; ll?: number; lr?: number; swing?: number; shades?: number; green?: number; front?: React.ReactNode; inL?: React.ReactNode; inR?: React.ReactNode };
const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const Arm: React.FC<{ s: V; h: V; len: number; w: number; c: string; bend: number; sleeve?: string; held?: React.ReactNode; bangle?: string }> = ({ s, h, len, w, c, bend, sleeve, held, bangle }) => {
  const dx = h[0] - s[0], dy = h[1] - s[1], d = Math.max(1, Math.hypot(dx, dy)), k = Math.sqrt(Math.max(0, len * len - (d / 2) ** 2));
  const e: V = [s[0] + dx / 2 - (dy / d) * k * bend, s[1] + dy / 2 + (dx / d) * k * bend], p = `M${s} L${e} L${h}`;
  const q: V = [lerp(s[0], e[0], .72), lerp(s[1], e[1], .72)], b: V = [lerp(e[0], h[0], .72), lerp(e[1], h[1], .72)], a = Math.atan2(h[1] - e[1], h[0] - e[0]) * 57.3;
  return <g>
    <path d={p} {...line} stroke={INK} strokeWidth={w + 13} /><path d={p} {...line} stroke={c} strokeWidth={w} />
    {bangle && <g transform={`translate(${b}) rotate(${a})`}><rect x={-7} y={-w * .62} width={14} height={w * 1.24} rx={6} fill={bangle} stroke={INK} strokeWidth={4} /></g>}
    {sleeve && <><path d={`M${s} L${q}`} {...line} stroke={INK} strokeWidth={w + 29} /><path d={`M${s} L${q}`} {...line} stroke={sleeve} strokeWidth={w + 16} /></>}
    <g transform={`translate(${h}) rotate(${a})`}>{held && <g transform={`rotate(${-a})`}>{held}</g>}
      <path d={`M-6 ${-w * .5 * bend} q${w * .5} ${-w * .55 * bend} ${w * .75} ${-w * .3 * bend}`} {...line} stroke={INK} strokeWidth={w * .5 + 11} /><circle cx={w * .22} r={w * .64} fill={c} stroke={INK} strokeWidth={6.5} /><path d={`M-6 ${-w * .45 * bend} q${w * .5} ${-w * .55 * bend} ${w * .75} ${-w * .3 * bend}`} {...line} stroke={c} strokeWidth={w * .5} />
      <path d={`M${w * .5} ${w * .05} l${w * .28} 0 M${w * .45} ${w * .3} l${w * .26} -2`} {...line} stroke={shade(c, -.35)} strokeWidth={4} /></g>
  </g>;
};
const Eye: React.FC<{ x: number; y: number; r: number; look: V; mood: Mood; bl: number; iris: string; lash?: boolean; side: number }> = ({ x, y, r, look, mood, bl, iris, lash, side }) => {
  const id = uid(); const big = mood === "shock" ? 1.16 : 1, ry = r * 1.18 * big * (mood === "sly" ? .55 : 1) * bl;
  if (mood === "happy") return <path d={`M${x - r * .95} ${y + r * .3} Q${x} ${y - r * 1.15} ${x + r * .95} ${y + r * .3}`} {...line} stroke={INK} strokeWidth={10} />;
  if (mood === "sour") return <path d={side < 0 ? `M${x - r * .8} ${y - r * .55} L${x + r * .6} ${y} L${x - r * .8} ${y + r * .55}` : `M${x + r * .8} ${y - r * .55} L${x - r * .6} ${y} L${x + r * .8} ${y + r * .55}`} {...line} stroke={INK} strokeWidth={10} />;
  if (mood === "cry") return <path d={`M${x - r} ${y - 4} Q${x} ${y + r * .9} ${x + r} ${y - 4}`} {...line} stroke={INK} strokeWidth={10} />;
  return <g><clipPath id={id}><ellipse cx={x} cy={y} rx={r * big} ry={Math.max(2, ry)} /></clipPath>
    <ellipse cx={x} cy={y} rx={r * big} ry={Math.max(2, ry)} fill="#fff" stroke={INK} strokeWidth={7} />
    <g clipPath={`url(#${id})`}><circle cx={x + look[0] * r * .34} cy={y + look[1] * r * .34} r={r * .74 * (mood === "shock" ? .6 : 1)} fill={iris} /><circle cx={x + look[0] * r * .38} cy={y + look[1] * r * .38 + 1} r={r * .44 * (mood === "shock" ? .6 : 1)} fill={INK} />
      <circle cx={x + look[0] * r * .3 + r * .26} cy={y + look[1] * r * .3 - r * .3} r={r * .22} fill="#fff" /><circle cx={x + look[0] * r * .3 - r * .26} cy={y + look[1] * r * .3 + r * .3} r={r * .11} fill="#fff" opacity={.8} /></g>
    {lash && <path d={`M${x + side * r * .85} ${y - ry * .62} l${side * 15} -11 M${x + side * r * 1.02} ${y - ry * .2} l${side * 16} -4`} {...line} stroke={INK} strokeWidth={6} />}</g>;
};
const Mouth: React.FC<{ y: number; w: number; open: number; mood: Mood }> = ({ y, w, open, mood }) => {
  const id = uid();
  if (mood === "sour") return <path d={`M${-w} ${y + 8} q${w * .25} -16 ${w * .5} 0 t${w * .5} 0 t${w * .5} 0 t${w * .5} 0`} {...line} stroke={INK} strokeWidth={8} />;
  if (mood === "shock" && open < .3) return <ellipse cx={0} cy={y + 10} rx={w * .42} ry={w * .55} fill="#7a1631" stroke={INK} strokeWidth={6.5} />;
  if (mood === "cry") open = Math.max(open, .75);
  if (open < .12) return <path d={mood === "sly" ? `M${-w * .6} ${y + 6} Q${w * .3} ${y + 26} ${w} ${y - 10}` : `M${-w} ${y - 4} Q0 ${y + w * .75} ${w} ${y - 4}`} {...line} stroke={INK} strokeWidth={8} />;
  const h = 16 + 44 * open, up = mood === "cry" ? -18 : 6, d = `M${-w} ${y} Q0 ${y + up} ${w} ${y} Q${w * .85} ${y + h} 0 ${y + h} Q${-w * .85} ${y + h} ${-w} ${y}Z`;
  return <g><clipPath id={id}><path d={d} /></clipPath><path d={d} fill="#7a1631" /><g clipPath={`url(#${id})`}><rect x={-w} y={y - 12} width={w * 2} height={21 + open * 3} rx={6} fill="#fff" /><ellipse cx={0} cy={y + h + 4} rx={w * .6} ry={h * .42} fill="#ff6f8a" /></g><path d={d} fill="none" stroke={INK} strokeWidth={6.5} strokeLinejoin="round" /></g>;
};
const Brow: React.FC<{ x: number; y: number; w: number; mood: Mood; c?: string }> = ({ x, y, w, mood, c = INK }) => { const s = Math.sign(x), k = { ok: 0, happy: -4, shock: -22, sour: 14, sly: 10, cry: -6 }[mood], tilt = { ok: 0, happy: 0, shock: -4, sour: 14, sly: 10, cry: -16 }[mood];
  return <path d={`M${x - s * w} ${y + k + tilt} Q${x} ${y + k - 14} ${x + s * w} ${y + k - tilt * .4}`} {...line} stroke={c} strokeWidth={10} />; };
const Tears: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => <g>{[-1, 1].map((s) => [0, 1, 2, 3, 4].map((i) => { const k = ((f / 16 + i / 5) % 1); return <path key={s * 9 + i} d="M0 -15 Q13 4 0 12 Q-13 4 0 -15Z" fill="#6fd3ff" stroke="#1c7fc4" strokeWidth={4} transform={`translate(${s * (x + k * 190)} ${y - 210 * k * (1 - k) * 1.9 + 210 * k * k}) scale(${1.15 + k * .7}) rotate(${s * 60 * (k - .5)})`} />; }))}</g>;
const Sweat: React.FC<{ g: number; w: number; h: number }> = ({ g, w, h }) => g > 0 ? <ellipse cx={0} cy={h} rx={w} ry={w * .9} fill="#8fce3c" opacity={g * .5} /> : null;
const Shades: React.FC<{ k: number; r: number; dx: number }> = ({ k, r, dx }) => k > 0 ? <g transform={`translate(0 ${-420 * (1 - k)}) rotate(${(1 - k) * 25})`}><path d={`M${-dx - r} ${-r * .6} H${dx + r} V${r * .1} Q${dx + r * .8} ${r * .95} ${dx} ${r * .95} Q${dx - r * .9} ${r * .8} ${dx - r * .9} 0 H${-dx + r * .9} Q${-dx + r * .9} ${r * .8} ${-dx} ${r * .95} Q${-dx - r * .8} ${r * .95} ${-dx - r} ${r * .1}Z`} fill="#17121f" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d={`M${-dx - r * .4} ${-r * .25} l${r * .5} ${r * .6} M${dx - r * .4} ${-r * .25} l${r * .5} ${r * .6}`} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={.8} /></g> : null;

type Ch = { f: number; x: number; y: number; s?: number; flip?: boolean; pose?: Pose; look: any; seed?: number };
const Body: React.FC<Ch & { children: React.ReactNode; sh?: number }> = ({ x, y, s = 1, flip, pose = {}, children, sh = 120 }) => <G x={x} y={y} s={s} sx={flip ? -1 : 1}>
  <ellipse cx={0} cy={6 - 0} rx={sh} ry={22} fill="#3a1030" opacity={.22} /><g transform={`translate(0 ${-(pose.hy || 0)}) rotate(${pose.lean || 0}) scale(${1 + (pose.sq || 0) * .8} ${1 - (pose.sq || 0)})`}>{children}</g></G>;

export const Kid: React.FC<Ch> = (p) => {
  const { f, pose: q = {}, look: L, seed = 1 } = p, id = uid(), m = q.mood || "ok", hl = q.hl || [-128, -232], hr = q.hr || [128, -232], sw = q.swing ?? Math.sin(f / 7) * 5, sk = L.skin, dk = "#38202b", ear = shade(sk, -.12);
  const dress = "M-62 -366 Q0 -384 62 -366 L70 -292 Q104 -200 134 -112 Q70 -84 0 -84 Q-70 -84 -134 -112 Q-104 -200 -70 -292Z";
  const braid = (s: number) => <g transform={`translate(${s * 112} 26) rotate(${sw * 1.6 - s * 10})`}>{[0, 1, 2].map((i) => <ellipse key={i} cx={s * i * 5} cy={26 + i * 40} rx={31 - i * 3} ry={28} fill={dk} stroke={INK} strokeWidth={6} />)}<path d="M-6 136 q-30 34 -8 58 q24 -10 26 -52Z" fill={dk} stroke={INK} strokeWidth={6} transform={`scale(${s} 1)`} /><path d="M0 132 q-46 -34 -50 0 q4 34 50 0 q46 -34 50 0 q-4 34 -50 0Z" fill={L.ribbon} stroke={INK} strokeWidth={6} /><circle cy={131} r={12} fill={shade(L.ribbon, .35)} stroke={INK} strokeWidth={5} /></g>;
  return <Body {...p} sh={128}>
    {[-1, 1].map((s) => { const lift = (s < 0 ? q.ll : q.lr) || 0; return <g key={s} transform={`translate(${s * 42} ${-lift}) rotate(${-s * lift * .12})`}><path d="M0 -130 L0 -26" {...line} stroke={INK} strokeWidth={51} /><path d="M0 -130 L0 -26" {...line} stroke={sk} strokeWidth={38} /><path d={`M-24 -20 Q-26 4 ${-6 + s * 14} 5 L${22 + s * 14} 5 Q34 -14 22 -28Z`} fill={L.trim} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" /><rect x={-24} y={-52} width={48} height={13} rx={6} fill="#fff" stroke={INK} strokeWidth={5} /></g>; })}
    <clipPath id={id}><path d={dress} /></clipPath><path d={dress} fill={L.dress} />
    <g clipPath={`url(#${id})`}><path d="M40 -380 Q60 -240 90 -60 L160 -60 L160 -380Z" fill={shade(L.dress, -.17)} />{[[-60, -250], [-14, -215], [36, -258], [70, -190], [-90, -170], [-40, -158], [12, -150], [100, -140], [-30, -325], [28, -330]].map(([a, b], i) => <g key={i} transform={`translate(${a} ${b})`}>{[0, 72, 144, 216, 288].map((r) => <circle key={r} r={6} cx={8 * Math.cos(r / 57.3)} cy={8 * Math.sin(r / 57.3)} fill="#fff" />)}<circle r={5} fill={L.trim} /></g>)}<path d="M-150 -122 Q0 -84 150 -122 L150 -60 L-150 -60Z" fill={L.trim} /><path d="M-150 -122 Q0 -84 150 -122" stroke={INK} strokeWidth={5} fill="none" /><path d="M-80 -298 Q0 -280 80 -298" stroke={L.ribbon} strokeWidth={20} fill="none" /></g>
    <path d={dress} fill="none" stroke={INK} strokeWidth={7.5} strokeLinejoin="round" />
    {hl[1] >= -385 && <Arm s={[-64, -346]} h={hl} len={86} w={33} c={sk} bend={1} sleeve={L.dress} bangle={L.ribbon} held={q.inL} />}{hr[1] >= -385 && <Arm s={[64, -346]} h={hr} len={86} w={33} c={sk} bend={-1} sleeve={L.dress} bangle={L.ribbon} held={q.inR} />}
    <path d="M0 -385 V-355" stroke={INK} strokeWidth={48} /><path d="M0 -390 V-352" stroke={shade(sk, -.15)} strokeWidth={36} /><path d="M-52 -368 Q-26 -330 0 -362 Q26 -330 52 -368 Q0 -388 -52 -368Z" fill="#fff" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    <g transform={`translate(0 -500) rotate(${q.head || 0})`}>
      {L.hair === "braids" ? <>{braid(-1)}{braid(1)}</> : null}
      <path d="M-146 20 Q-160 -150 0 -158 Q160 -150 146 20 Q140 88 104 92 L-104 92 Q-140 88 -146 20Z" fill={dk} stroke={INK} strokeWidth={7.5} />
      {[-1, 1].map((s) => <g key={s}><ellipse cx={s * 130} cy={14} rx={22} ry={27} fill={ear} stroke={INK} strokeWidth={6.5} /><circle cx={s * 136} cy={46} r={10} fill={L.trim} stroke={INK} strokeWidth={4.5} /></g>)}
      <path d="M-126 0 Q-130 -112 0 -114 Q130 -112 126 0 Q122 82 44 106 Q0 118 -44 106 Q-122 82 -126 0Z" fill={sk} stroke={INK} strokeWidth={7.5} />
      <Sweat g={q.green || 0} w={118} h={0} />
      <path d="M-131 -4 Q-136 -132 0 -136 Q136 -132 131 -4 Q112 -20 104 -58 Q40 -38 -26 -80 Q-60 -44 -104 -42 Q-116 -24 -131 -4Z" fill={dk} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" /><path d="M-76 -108 Q-20 -130 40 -118" {...line} stroke="#7a4b58" strokeWidth={10} />
      {L.bindi && <circle cy={-34} r={8.5} fill="#e0213f" />}
      {[-1, 1].map((s) => <ellipse key={s} cx={s * 84} cy={50} rx={24} ry={16} fill="#ff6b5e" opacity={.42} />)}
      <Eye x={-50} y={10} r={31} side={-1} look={q.look || [0.2, 0]} mood={m} bl={blink(f, seed)} iris="#8a4a21" lash /><Eye x={50} y={10} r={31} side={1} look={q.look || [0.2, 0]} mood={m} bl={blink(f, seed)} iris="#8a4a21" lash />
      <Brow x={-52} y={-44} w={26} mood={m} /><Brow x={52} y={-44} w={26} mood={m} />
      <path d="M-9 42 Q0 51 9 42" {...line} stroke={shade(sk, -.45)} strokeWidth={6} /><Mouth y={62} w={31} open={q.mouth || 0} mood={m} /><Shades k={q.shades || 0} r={36} dx={50} />
      {m === "cry" && <Tears f={f} x={70} y={16} />}{q.front}
    </g>{hl[1] < -385 && <Arm s={[-64, -346]} h={hl} len={86} w={33} c={sk} bend={1} sleeve={L.dress} bangle={L.ribbon} held={q.inL} />}{hr[1] < -385 && <Arm s={[64, -346]} h={hr} len={86} w={33} c={sk} bend={-1} sleeve={L.dress} bangle={L.ribbon} held={q.inR} />}</Body>;
};

export const Elder: React.FC<Ch> = (p) => {
  const { f, pose: q = {}, look: L, seed = 5 } = p, id = uid(), m = q.mood || "ok", hl = q.hl || [-152, -262], hr = q.hr || [152, -262], sk = L.skin, gr = "#e9e6f2", saree = L.garment === "saree", D = L.dress;
  const skirt = "M-92 -322 L92 -322 Q132 -170 152 -34 Q80 -2 0 -2 Q-80 -2 -152 -34 Q-132 -170 -92 -322Z", top = "M-90 -462 Q0 -488 90 -462 L98 -316 L-98 -316Z";
  return <Body {...p} sh={156}>
    {[-1, 1].map((s) => <path key={s} d={`M${s * 40 - 32} 4 Q${s * 46 - 30} -30 ${s * 48} -30 Q${s * 60 + 36} -28 ${s * 52 + 38} 4Z`} transform={`translate(0 ${-((s < 0 ? q.ll : q.lr) || 0)})`} fill={saree ? sk : shade(D, -.5)} stroke={INK} strokeWidth={6.5} />)}
    <clipPath id={id}><path d={skirt} /></clipPath><path d={skirt} fill={D} /><g clipPath={`url(#${id})`}><path d="M52 -330 Q78 -160 92 0 H170 V-330Z" fill={shade(D, -.18)} />
      {saree ? <>{[-26, 0, 26].map((a) => <path key={a} d={`M${a * .5} -318 Q${a} -160 ${a * 1.7} 0`} stroke={shade(D, -.3)} strokeWidth={6} fill="none" />)}{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-118 + (i % 7) * 40} cy={-250 + Math.floor(i / 7) * 92 + (i % 2) * 40} r={7} fill={L.trim} />)}<path d="M-170 -66 Q0 -22 170 -66 L170 10 L-170 10Z" fill={L.trim} stroke={INK} strokeWidth={5} /><path d="M-170 -34 Q0 6 170 -34" stroke={L.blouse} strokeWidth={9} fill="none" /></> :
        <>{[0, 1, 2].map((i) => <path key={i} d={`M-170 ${-60 - i * 78} Q0 ${-22 - i * 78} 170 ${-60 - i * 78}`} stroke={L.trim} strokeWidth={14} fill="none" />)}<path d="M-62 -330 H62 L78 -92 Q0 -66 -78 -92Z" fill="#fff8ea" stroke={INK} strokeWidth={6} /><path d="M-34 -230 H34 V-178 Q0 -160 -34 -178Z" fill={L.trim} stroke={INK} strokeWidth={5} /></>}</g>
    <path d={skirt} fill="none" stroke={INK} strokeWidth={7.5} strokeLinejoin="round" />
    <path d={top} fill={L.blouse} stroke={INK} strokeWidth={7.5} strokeLinejoin="round" />
    {saree && <><path d="M96 -470 L30 -480 Q-60 -400 -99 -330 L-97 -312 L98 -312 Q40 -350 96 -470Z" fill={D} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" /><path d="M36 -474 Q-52 -396 -92 -322" stroke={L.trim} strokeWidth={15} fill="none" /></>}
    {hl[1] >= -470 && <Arm s={[-88, -438]} h={hl} len={104} w={38} c={sk} bend={1} sleeve={L.blouse} bangle="#37c871" held={q.inL} />}{hr[1] >= -470 && <Arm s={[88, -438]} h={hr} len={104} w={38} c={sk} bend={-1} sleeve={L.blouse} bangle="#37c871" held={q.inR} />}
    <path d="M0 -495 V-455" stroke={INK} strokeWidth={56} /><path d="M0 -500 V-452" stroke={shade(sk, -.15)} strokeWidth={43} /><path d="M-42 -462 Q0 -424 42 -462" stroke={INK} strokeWidth={15} fill="none" /><path d="M-42 -462 Q0 -424 42 -462" stroke={L.trim} strokeWidth={8} fill="none" />
    <g transform={`translate(0 -590) rotate(${q.head || 0})`}>
      <circle cy={-134} r={52} fill={gr} stroke={INK} strokeWidth={7.5} /><path d="M-28 -146 Q0 -176 30 -148 M-20 -122 Q4 -140 26 -120" {...line} stroke="#b7b1ca" strokeWidth={6} />{L.gajra && Array.from({ length: 9 }, (_, i) => { const a = (200 + i * 17.5) / 57.3; return <circle key={i} cx={Math.cos(Math.PI - a) * -58} cy={-112 - Math.sin(a) * -18 + 12} r={13} fill={i % 3 === 1 ? "#ffb02e" : "#fff"} stroke={INK} strokeWidth={4.5} />; })}
      {[-1, 1].map((s) => <g key={s}><ellipse cx={s * 126} cy={14} rx={22} ry={29} fill={shade(sk, -.1)} stroke={INK} strokeWidth={6.5} /><circle cx={s * 131} cy={50} r={13} fill={L.trim} stroke={INK} strokeWidth={5} /></g>)}
      <path d="M-122 0 Q-128 -112 0 -114 Q128 -112 122 0 Q120 78 52 104 Q0 120 -52 104 Q-120 78 -122 0Z" fill={sk} stroke={INK} strokeWidth={7.5} />
      <Sweat g={q.green || 0} w={116} h={0} />
      <path d="M-129 4 Q-138 -126 0 -130 Q138 -126 129 4 Q112 -66 0 -92 Q-112 -66 -129 4Z" fill={gr} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" /><path d="M0 -92 V-128 M-60 -78 Q-50 -106 -30 -122 M60 -78 Q50 -106 30 -122" {...line} stroke="#b7b1ca" strokeWidth={6} />
      {L.bindi && <circle cy={-46} r={12} fill="#e0213f" />}{[-1, 1].map((s) => <ellipse key={s} cx={s * 82} cy={56} rx={23} ry={15} fill="#ff6b5e" opacity={.36} />)}
      <Eye x={-48} y={8} r={27} side={-1} look={q.look || [-.3, 0]} mood={m} bl={blink(f, seed)} iris="#6b3f1d" /><Eye x={48} y={8} r={27} side={1} look={q.look || [-.3, 0]} mood={m} bl={blink(f, seed)} iris="#6b3f1d" />
      <Brow x={-50} y={-44} w={25} mood={m} c="#a49cb8" /><Brow x={50} y={-44} w={25} mood={m} c="#a49cb8" />
      {!q.shades && <g fill="none" stroke="#e23b6d" strokeWidth={9}><circle cx={-49} cy={9} r={43} fill="#fff" fillOpacity={.1} /><circle cx={49} cy={9} r={43} fill="#fff" fillOpacity={.1} /><path d="M-7 4 Q0 -4 7 4 M-92 2 L-116 -8 M92 2 L116 -8" /></g>}
      <path d="M-11 44 Q0 55 11 44" {...line} stroke={shade(sk, -.45)} strokeWidth={6} />{L.bindi && <circle cx={-15} cy={50} r={9} fill="none" stroke="#ffc21a" strokeWidth={5} />}
      <path d="M-58 62 Q-68 76 -60 90 M58 62 Q68 76 60 90" {...line} stroke={shade(sk, -.35)} strokeWidth={5} /><Mouth y={68} w={30} open={q.mouth || 0} mood={m} /><Shades k={q.shades || 0} r={40} dx={48} />
      {m === "cry" && <Tears f={f} x={66} y={16} />}{q.front}
    </g>{hl[1] < -470 && <Arm s={[-88, -438]} h={hl} len={104} w={38} c={sk} bend={1} sleeve={L.blouse} bangle="#37c871" held={q.inL} />}{hr[1] < -470 && <Arm s={[88, -438]} h={hr} len={104} w={38} c={sk} bend={-1} sleeve={L.blouse} bangle="#37c871" held={q.inR} />}</Body>;
};

const FUR: any = { monkey: ["#b06a35", "#ffdca8", "round"], cat: ["#ff9f3f", "#fff0d8", "point"], duck: ["#ffd52e", "#fff1a8", "none"], crow: ["#4b4d78", "#7376a8", "none"], dog: ["#d99a5b", "#fff0d8", "flop"], mouse: ["#a8b3d1", "#f5dbe4", "big"], bear: ["#9a5b3c", "#f3cfa0", "round"] };
export const ANIMALS = Object.keys(FUR);
export const furOf = (k: string): string => (FUR[k] || FUR.monkey)[0];
export const AnimalHead: React.FC<{ kind: string; f: number; q: Pose; seed?: number }> = ({ kind, f, q, seed = 3 }) => { const [c, b, ear] = FUR[kind], m = q.mood || "ok", bird = kind === "duck" || kind === "crow", ink = INK, o = q.mouth || 0;
  return <g>
    {[-1, 1].map((s) => ear === "round" ? <g key={s}><circle cx={s * 104} cy={-6} r={36} fill={c} stroke={ink} strokeWidth={7} /><circle cx={s * 106} cy={-4} r={19} fill="#ff9d8a" /></g> : ear === "big" ? <g key={s}><circle cx={s * 84} cy={-70} r={52} fill={c} stroke={ink} strokeWidth={7} /><circle cx={s * 84} cy={-68} r={31} fill="#ffb3c4" /></g> :
      ear === "point" ? <g key={s}><path d={`M${s * 30} -78 L${s * 96} -136 L${s * 104} -34Z`} fill={c} stroke={ink} strokeWidth={7} strokeLinejoin="round" /><path d={`M${s * 56} -78 L${s * 88} -112 L${s * 92} -56Z`} fill="#ff9db1" /></g> : ear === "flop" ? <path key={s} d={`M${s * 60} -84 Q${s * 150} -90 ${s * 126} 40 Q${s * 98} 46 ${s * 86} -10Z`} fill={shade(c, -.3)} stroke={ink} strokeWidth={7} /> : null)}
    {bird && <path d="M-6 -88 Q-40 -136 -10 -128 Q-4 -160 14 -124 Q42 -132 16 -86Z" fill={c} stroke={ink} strokeWidth={6.5} strokeLinejoin="round" />}
    <ellipse rx={106} ry={96} fill={c} stroke={ink} strokeWidth={7.5} />
    {kind === "monkey" ? <path d="M0 -44 Q-34 -78 -66 -46 Q-92 -10 -66 26 Q-78 84 0 86 Q78 84 66 26 Q92 -10 66 -46 Q34 -78 0 -44Z" fill={b} /> : !bird && <ellipse cy={44} rx={62} ry={42} fill={b} />}
    {kind === "monkey" && <path d="M-22 -90 Q-14 -124 4 -98 Q18 -126 26 -88" fill={c} stroke={ink} strokeWidth={6} strokeLinejoin="round" />}{kind === "cat" && <path d="M-20 -90 L-16 -62 M4 -92 V-58 M26 -90 L22 -62 M-104 14 L-82 14 M104 14 L82 14" {...line} stroke="#d9731b" strokeWidth={10} />}
    <Sweat g={q.green || 0} w={100} h={0} />
    <Eye x={-37} y={-14} r={25} side={-1} look={q.look || [0, 0]} mood={m} bl={blink(f, seed)} iris={kind === "cat" ? "#3f9a4b" : "#5c3517"} /><Eye x={37} y={-14} r={25} side={1} look={q.look || [0, 0]} mood={m} bl={blink(f, seed)} iris={kind === "cat" ? "#3f9a4b" : "#5c3517"} />
    <Brow x={-39} y={-56} w={19} mood={m} c={kind === "crow" ? "#cfd1f5" : INK} /><Brow x={39} y={-56} w={19} mood={m} c={kind === "crow" ? "#cfd1f5" : INK} />
    {bird ? <g><path d={`M-44 ${32 + o * 8} Q0 ${66 + o * 44} 44 ${32 + o * 8}Z`} fill={kind === "duck" ? "#e8590c" : "#6d7099"} stroke={ink} strokeWidth={6.5} strokeLinejoin="round" /><path d="M-56 32 Q-20 8 0 14 Q20 8 56 32 Q0 52 -56 32Z" fill={kind === "duck" ? "#ff922b" : "#9b9ec9"} stroke={ink} strokeWidth={6.5} strokeLinejoin="round" /></g> :
      <g><ellipse cy={18} rx={kind === "monkey" ? 13 : 11} ry={8} fill={ink} /><Mouth y={40} w={29} open={o} mood={m} />{(kind === "cat" || kind === "mouse") && <path d="M-70 34 L-122 24 M-70 48 L-120 54 M70 34 L122 24 M70 48 L120 54" {...line} stroke={ink} strokeWidth={4.5} />}</g>}
    {m === "cry" && <Tears f={f} x={52} y={-6} />}{q.front}
  </g>; };
export const Animal: React.FC<Omit<Ch, "look"> & { kind: string }> = ({ kind, ...p }) => { const { f, pose: q = {} } = p, [c, b] = FUR[kind], bird = kind === "duck" || kind === "crow", hl = q.hl || [-104, -128], hr = q.hr || [104, -128], tw = Math.sin(f / 6) * 10;
  const tail = kind === "monkey" ? "M60 -60 Q190 -30 176 -150 Q160 -220 116 -180 Q100 -140 140 -136" : kind === "cat" ? "M60 -54 Q180 -40 160 -160 Q150 -210 180 -226" : kind === "mouse" ? "M60 -40 Q180 0 200 -90" : "M50 -60 L80 -70";
  return <Body {...p} look={{}} sh={100}>
    {bird ? <path d="M56 -96 L136 -132 L122 -92 L146 -74 L70 -44Z" fill={shade(c, -.12)} stroke={INK} strokeWidth={7} strokeLinejoin="round" transform={`rotate(${tw * .5} 60 -80)`} /> : <g transform={`rotate(${tw} 60 -60)`}><path d={tail} {...line} stroke={INK} strokeWidth={34} /><path d={tail} {...line} stroke={c} strokeWidth={21} /></g>}
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 40} ${-((s < 0 ? q.ll : q.lr) || 0)})`}><path d="M0 -56 V-16" {...line} stroke={INK} strokeWidth={bird ? 20 : 46} /><path d="M0 -56 V-16" {...line} stroke={bird ? "#ff922b" : c} strokeWidth={bird ? 9 : 33} /><ellipse cx={s * 10} cy={-8} rx={36} ry={16} fill={bird ? "#ff922b" : b} stroke={INK} strokeWidth={6.5} /></g>)}
    <path d="M-60 -222 Q0 -250 60 -222 Q106 -130 78 -58 Q0 -18 -78 -58 Q-106 -130 -60 -222Z" fill={c} stroke={INK} strokeWidth={7.5} /><ellipse cy={-112} rx={52} ry={66} fill={b} />
    {hl[1] >= -200 && <Arm s={[-62, -196]} h={hl} len={62} w={30} c={c} bend={1} held={q.inL} />}{hr[1] >= -200 && <Arm s={[62, -196]} h={hr} len={62} w={30} c={c} bend={-1} held={q.inR} />}
    <g transform={`translate(0 -300) rotate(${q.head || 0})`}><AnimalHead kind={kind} f={f} q={q} seed={p.seed} /></g>{hl[1] < -200 && <Arm s={[-62, -196]} h={hl} len={62} w={30} c={c} bend={1} held={q.inL} />}{hr[1] < -200 && <Arm s={[62, -196]} h={hr} len={62} w={30} c={c} bend={-1} held={q.inR} />}</Body>; };
export const mix = (a: V, b: V, k: number): V => [lerp(a[0], b[0], clamp(k)), lerp(a[1], b[1], clamp(k))];
