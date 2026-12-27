export const quietZone = 4;

// Never squeeze a module into a fractional CSS pixel with max-width.
export function qrLayout(modules: number, available: number) {
  const size = modules + 2 * quietZone;
  const scale = Math.min(5, Math.floor(available / size));
  return { size, pixels: Math.max(0, scale) * size };
}

// QR Model 2, byte mode, error correction L. ISO/IEC 18004 block parameters
// indexed by version: block count, parity bytes per block, total data bytes.
const layouts = [
  [1,7,19], [1,10,34], [1,15,55], [1,20,80], [1,26,108],
  [2,18,136], [2,20,156], [2,24,194], [2,30,232], [4,18,274],
  [4,20,324], [4,24,370], [4,26,428], [4,30,461], [6,22,523],
  [6,24,589], [6,28,647], [6,30,721], [7,28,795], [8,28,861],
  [8,28,932], [9,28,1006], [9,30,1094], [10,30,1174], [12,26,1276],
  [12,28,1370], [12,30,1468], [13,30,1531], [14,30,1631], [15,30,1735],
  [16,30,1843], [17,30,1955], [18,30,2071], [19,30,2191], [19,30,2306],
  [20,30,2434], [21,30,2566], [22,30,2702], [24,30,2812], [25,30,2956],
];

function multiply(a: number, b: number) {
  let value = 0;
  while (b) {
    if (b & 1) value ^= a;
    a = (a << 1) ^ (a & 128 ? 0x11d : 0);
    b >>>= 1;
  }
  return value;
}

function codewords(bytes: Uint8Array, version: number) {
  const [count, parity, size] = layouts[version - 1];
  const bits = "0100" + bytes.length.toString(2).padStart(version < 10 ? 8 : 16, "0") +
    Array.from(bytes, byte => byte.toString(2).padStart(8, "0")).join("") + "0000";
  const data = Array.from({ length: size }, (_, i) => i * 8 < bits.length
    ? parseInt(bits.slice(i * 8, i * 8 + 8), 2) : (i - bits.length / 8) % 2 ? 17 : 236);

  // Reed-Solomon parity is calculated separately for each block.
  let generator = [1];
  let root = 1;
  for (let i = 0; i < parity; i++) {
    const next = [...generator, 0];
    generator.forEach((v, j) => { next[j + 1] ^= multiply(v, root); });
    generator = next;
    root = multiply(root, 2);
  }
  const blocks = Array.from({ length: count }, (_, i) => {
    const length = Math.floor(size / count) + Number(i >= count - size % count);
    const chunk = data.splice(0, length);
    const remainder = Array<number>(parity).fill(0);
    for (const byte of chunk) {
      const factor = byte ^ remainder.shift()!;
      remainder.push(0);
      for (let j = 0; j < parity; j++) remainder[j] ^= multiply(factor, generator[j + 1]);
    }
    return { chunk, remainder };
  });
  const result: number[] = [];
  for (const field of ["chunk", "remainder"] as const) {
    for (let i = 0; i < blocks[count - 1][field].length; i++) {
      for (const block of blocks) if (i < block[field].length) result.push(block[field][i]);
    }
  }
  return result;
}

function header(value: number, width: number, polynomial: number) {
  let remainder = value << width;
  for (let bit = 5; bit >= 0; bit--) {
    if ((remainder >>> (width + bit)) & 1) remainder ^= polynomial << bit;
  }
  return (value << width) | remainder;
}

// Prefer masks without accidental finder-like crosses in the data area.
// A scanner searches horizontally for a 1:1:3:1:1 run and checks it vertically.
function finderPenalty(matrix: number[][]) {
  const rows = matrix.map(row => "0" + row.join("") + "0");
  const columns = matrix.map((_, i) => "0" + matrix.map(row => row[i]).join("") + "0");
  const n = matrix.length;
  let score = 0;
  for (const [y, row] of rows.entries()) {
    // Check for a dark core and light ring. Allow a one-module deviation
    // in the surrounding runs, as occurs when a scanner resamples the SVG.
    for (const match of row.matchAll(/(?=0(1{1,2}0{1,2}1{2,5}0{1,2}1{1,2})0)/g)) {
      const runs = match[1].match(/1+|0+/g)!;
      const length = match[1].length;
      const error = runs.reduce((sum, run, i) =>
        sum + Math.abs(run.length / length - (i === 2 ? 3 : 1) / 7), 0);
      if (error > 0.23) continue;
      const center = match.index + length / 2;
      const x = Math.floor(center);
      if ((y < 8 && (x < 8 || x >= n - 8)) || (y >= n - 8 && x < 8)) continue;
      for (let column = Math.ceil(center) - 1; column <= x; column++) {
        const line = columns[column];
        if (line.slice(y - 3, y + 6) === "010111010") score += error < 0.2 ? 10000 : 1500;
      }
    }
  }
  return score;
}

function penalty(matrix: number[][]) {
  const n = matrix.length;
  let score = finderPenalty(matrix);
  let dark = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = matrix[y][x];
      dark += v;
      if (x && y && matrix[y][x - 1] === v && matrix[y - 1][x] === v && matrix[y - 1][x - 1] === v) score += 3;
    }
    for (const line of [matrix[y], matrix.map(row => row[y])]) {
      const text = line.join("");
      for (const run of text.match(/0{5,}|1{5,}/g) ?? []) score += run.length - 2;
      score += 40 * (text.match(/(?=00001011101|10111010000)/g)?.length ?? 0);
    }
  }
  return score + 10 * Math.floor(Math.abs(dark * 20 / (n * n) - 10));
}

export function qrMatrix(url: string): number[][] | null {
  if (!url || url.length > 2953) return null;
  const bytes = new TextEncoder().encode(url);
  const version = layouts.findIndex((layout, i) => bytes.length + (i < 9 ? 2 : 3) <= layout[2]) + 1;
  if (!version) return null;
  const words = codewords(bytes, version);
  const n = 17 + 4 * version;
  const base = Array.from({ length: n }, () => Array<number>(n).fill(-1));
  function target(cx: number, cy: number, radius: number) {
    for (let y = -radius; y <= radius; y++) for (let x = -radius; x <= radius; x++) {
      const distance = Math.max(Math.abs(x), Math.abs(y));
      if (base[cy + y]?.[cx + x] !== undefined)
        base[cy + y][cx + x] = Number(distance !== radius / 2 && distance !== 4);
    }
  }
  target(3, 3, 4);
  target(n - 4, 3, 4);
  target(3, n - 4, 4);
  // Finder rings have a white band at radius 2, outside separator at 4.
  if (version > 1) {
    const count = Math.floor(version / 7) + 2;
    const step = version === 32 ? 26 : Math.ceil((n - 13) / (2 * (count - 1))) * 2;
    const positions = Array.from({ length: count }, (_, i) => i ? n - 7 - (count - 1 - i) * step : 6);
    for (const x of positions) for (const y of positions) if (base[y][x] < 0) target(x, y, 2);
  }
  for (let i = 8; i < n - 8; i++) if (base[6][i] < 0) base[6][i] = base[i][6] = 1 - i % 2;
  if (version >= 7) {
    const info = header(version, 12, 0x1f25);
    for (let i = 0; i < 18; i++) {
      const x = n - 11 + i % 3, y = Math.floor(i / 3);
      base[x][y] = base[y][x] = (info >>> i) & 1;
    }
  }
  base[n - 8][8] = 1;
  let best = base;
  let lowest = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const matrix = base.map(row => row.slice());
    const format = header(8 | mask, 10, 0x537) ^ 0x5412;
    for (let i = 0; i < 15; i++) {
      const bit = (format >>> i) & 1;
      matrix[i < 6 ? i : i < 8 ? i + 1 : n - 15 + i][8] = bit;
      matrix[8][i < 8 ? n - 1 - i : i === 8 ? 7 : 14 - i] = bit;
    }
    let index = 0;
    let rising = true;
    for (let right = n - 1; right > 0; right -= 2) {
      if (right === 6) right--;
      for (let row = 0; row < n; row++) {
        const y = rising ? n - 1 - row : row;
        for (const x of [right, right - 1]) {
          if (matrix[y][x] !== -1) continue;
          const product = x * y;
          const sum = product % 2 + product % 3;
          const invert = [(x + y) % 2, y % 2, x % 3, (x + y) % 3,
            (Math.floor(y / 2) + Math.floor(x / 3)) % 2, sum, sum % 2,
            ((x + y) % 2 + product % 3) % 2][mask] === 0;
          matrix[y][x] = ((words[index >>> 3] >>> (7 - index % 8)) & 1) ^ Number(invert);
          index++;
        }
      }
      rising = !rising;
    }
    const score = penalty(matrix);
    if (score < lowest) { lowest = score; best = matrix; }
  }
  return best;
}
