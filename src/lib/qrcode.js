// مولّد رمز QR (بدون مكتبات خارجية) — وضع البايت، تصحيح الأخطاء M، الإصدارات 1..6.
// يُستخدم لربط باركود الشهادة بصفحة التحقق في الموقع.

const VERSIONS = {
  1: { size: 21, eccLen: 10, blocks: [[26, 16]], align: [] },
  2: { size: 25, eccLen: 16, blocks: [[44, 28]], align: [6, 18] },
  3: { size: 29, eccLen: 26, blocks: [[70, 44]], align: [6, 22] },
  4: { size: 33, eccLen: 18, blocks: [[50, 32], [50, 32]], align: [6, 26] },
  5: { size: 37, eccLen: 24, blocks: [[67, 43], [67, 43]], align: [6, 30] },
  6: { size: 41, eccLen: 16, blocks: [[43, 27], [43, 27], [43, 27], [43, 27]], align: [6, 34] },
};

// ---------- GF(256) ----------
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data, degree) {
  const gen = rsGenerator(degree);
  const rem = new Array(data.length + degree).fill(0);
  for (let i = 0; i < data.length; i++) rem[i] = data[i];
  for (let i = 0; i < data.length; i++) {
    const factor = rem[i];
    if (factor === 0) continue;
    for (let j = 0; j < gen.length; j++) rem[i + j] ^= gfMul(gen[j], factor);
  }
  return rem.slice(data.length);
}

function pickVersion(byteLen) {
  for (let v = 1; v <= 6; v++) {
    const info = VERSIONS[v];
    const dataCw = info.blocks.reduce((s, b) => s + b[1], 0);
    // 4 بتات الوضع + 8 بتات الطول + 4 بتات إنهاء كحد أقصى
    const needBits = 4 + 8 + byteLen * 8;
    if (needBits <= dataCw * 8) return v;
  }
  throw new Error("QR data too long");
}

function buildCodewords(bytes, version) {
  const info = VERSIONS[version];
  const dataCw = info.blocks.reduce((s, b) => s + b[1], 0);
  const bits = [];
  const push = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  push(0b0100, 4); // وضع البايت
  push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  // إنهاء
  const capBits = dataCw * 8;
  for (let i = 0; i < 4 && bits.length < capBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    data.push(byte);
  }
  const pad = [0xec, 0x11];
  let pi = 0;
  while (data.length < dataCw) data.push(pad[pi++ % 2]);

  // تقسيم الكتل وحساب ECC
  const dataBlocks = [];
  const eccBlocks = [];
  let offset = 0;
  for (const [, count] of info.blocks) {
    const block = data.slice(offset, offset + count);
    offset += count;
    dataBlocks.push(block);
    eccBlocks.push(rsRemainder(block, info.eccLen));
  }
  // التشابك
  const result = [];
  const maxData = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxData; i++) {
    for (const b of dataBlocks) if (i < b.length) result.push(b[i]);
  }
  for (let i = 0; i < info.eccLen; i++) {
    for (const b of eccBlocks) result.push(b[i]);
  }
  return result;
}

export function buildQRMatrix(text) {
  const bytes = Array.from(new TextEncoder().encode(String(text || "")));
  if (!bytes.length) throw new Error("Empty QR data");
  const version = pickVersion(bytes.length);
  const info = VERSIONS[version];
  const size = info.size;
  const codewords = buildCodewords(bytes, version);

  const modules = Array.from({ length: size }, () => new Array(size).fill(false));
  const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));

  const setFunc = (x, y, dark) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    modules[y][x] = dark;
    isFunc[y][x] = true;
  };

  // أنماط التوقيت (تُرسم أولاً ثم تغطّيها أنماط البحث)
  for (let i = 0; i < size; i++) {
    setFunc(i, 6, i % 2 === 0);
    setFunc(6, i, i % 2 === 0);
  }

  // أنماط البحث (Finders)
  const drawFinder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        setFunc(cx + dx, cy + dy, dist !== 2 && dist !== 4);
      }
    }
  };
  drawFinder(3, 3);
  drawFinder(size - 4, 3);
  drawFinder(3, size - 4);

  // أنماط المحاذاة
  const al = info.align;
  if (al.length) {
    for (const cy of al) {
      for (const cx of al) {
        const nearFinder =
          (cx === 6 && cy === 6) ||
          (cx === 6 && cy === al[al.length - 1]) ||
          (cx === al[al.length - 1] && cy === 6);
        if (nearFinder) continue;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            setFunc(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
          }
        }
      }
    }
  }

  // معلومات التنسيق (نحجز أماكنها أولاً بقيمة 0)
  const drawFormat = (maskPattern) => {
    const data = (0b00 << 3) | maskPattern; // M = 00
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
    const bits = (((data << 10) | rem) ^ 0x5412) & 0x7fff;
    const bit = (i) => ((bits >> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) setFunc(8, i, bit(i));
    setFunc(8, 7, bit(6));
    setFunc(8, 8, bit(7));
    setFunc(7, 8, bit(8));
    for (let i = 9; i < 15; i++) setFunc(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) setFunc(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) setFunc(8, size - 15 + i, bit(i));
    setFunc(8, size - 8, true); // الوحدة الداكنة الثابتة
  };
  drawFormat(0);

  // وضع البيانات — قناع 0: (row + col) % 2 === 0
  const mask = (x, y) => (x + y) % 2 === 0;
  const dataBits = [];
  for (const cw of codewords) {
    for (let i = 7; i >= 0; i--) dataBits.push((cw >> i) & 1);
  }
  let bitIdx = 0;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let i = 0; i < size; i++) {
      const y = upward ? size - 1 - i : i;
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        if (isFunc[y][x]) continue;
        let dark = bitIdx < dataBits.length ? dataBits[bitIdx] === 1 : false;
        bitIdx++;
        if (mask(x, y)) dark = !dark;
        modules[y][x] = dark;
      }
    }
    upward = !upward;
  }

  drawFormat(0);

  return modules.map((row) => row.map((v) => (v ? 1 : 0)));
}
