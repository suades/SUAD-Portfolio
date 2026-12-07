/** @typedef {{x:number,y:number}} Pt */
/** @typedef {{side:"left"|"right"|"top"|"bottom", start:Pt, c1:Pt, c2:Pt, end:Pt, color:number, width:number}} Path */

/**
 * @param {number} count
 * @returns {{left:number, right:number, top:number, bottom:number}}
 */
export function sideQuotas(count) {
  const left = Math.round(count * 0.34);
  const right = Math.round(count * 0.22);
  const top = Math.round(count * 0.16);
  const bottom = count - left - right - top;
  return { left, right, top, bottom };
}

/**
 * @param {Path} a
 * @param {Path} b
 * @param {number} width
 * @param {number} tol
 * @returns {boolean}
 */
export function isMirrored(a, b, width, tol) {
  return Math.abs(a.start.x - (width - b.start.x)) <= tol * width &&
         Math.abs(a.start.y - b.start.y) <= tol * width;
}

/**
 * @param {Path} path
 * @param {number} t
 * @returns {Pt}
 */
export function pointAt(path, t) {
  if (t === 0) return { x: path.start.x, y: path.start.y };
  if (t === 1) return { x: path.end.x, y: path.end.y };
  const mt = 1 - t;
  const a = mt * mt * mt;
  const b = 3 * mt * mt * t;
  const c = 3 * mt * t * t;
  const d = t * t * t;
  return {
    x: a * path.start.x + b * path.c1.x + c * path.c2.x + d * path.end.x,
    y: a * path.start.y + b * path.c1.y + c * path.c2.y + d * path.end.y,
  };
}

/**
 * @param {{width:number, height:number, targets:{x:number,y:number,w:number,h:number}[], count:number, rng:() => number}} opts
 * @returns {Path[]}
 */
export function makePaths({ width, height, targets, count, rng }) {
  const quotas = sideQuotas(count);
  const sides = [];
  for (let i = 0; i < quotas.left; i++) sides.push("left");
  for (let i = 0; i < quotas.right; i++) sides.push("right");
  for (let i = 0; i < quotas.top; i++) sides.push("top");
  for (let i = 0; i < quotas.bottom; i++) sides.push("bottom");

  // Fisher-Yates shuffle
  for (let i = sides.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [sides[i], sides[j]] = [sides[j], sides[i]];
  }

  /**
   * @param {string} side
   * @returns {Path}
   */
  function makeOne(side) {
    let start;
    if (side === "left") start = { x: -20, y: height * (0.05 + 0.9 * rng()) };
    else if (side === "right") start = { x: width + 20, y: height * (0.05 + 0.9 * rng()) };
    else if (side === "top") start = { x: width * (0.05 + 0.9 * rng()), y: -20 };
    else start = { x: width * (0.05 + 0.9 * rng()), y: height + 20 };

    const t = targets[Math.floor(rng() * targets.length)];
    const end = { x: t.x + t.w * (0.2 + 0.6 * rng()), y: t.y + t.h * (0.2 + 0.6 * rng()) };

    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const len = Math.hypot(dx, dy);
    const n = { x: -dy / len, y: dx / len };
    const b1 = (rng() * 2 - 1) * 0.35 * len;
    const b2 = (rng() * 2 - 1) * 0.25 * len;

    const c1 = { x: start.x + dx * 0.33 + n.x * b1, y: start.y + dy * 0.33 + n.y * b1 };
    const c2 = { x: start.x + dx * 0.66 + n.x * b2, y: start.y + dy * 0.66 + n.y * b2 };

    const color = Math.floor(rng() * 4);
    const widthVal = 0.6 + rng() * 1.2;

    return { side, start, c1, c2, end, color, width: widthVal };
  }

  const paths = [];
  for (const side of sides) {
    let path = makeOne(side);
    for (let attempt = 0; attempt < 20 && paths.some((p) => isMirrored(path, p, width, 0.03)); attempt++) {
      path = makeOne(side);
    }
    paths.push(path);
  }
  return paths;
}
