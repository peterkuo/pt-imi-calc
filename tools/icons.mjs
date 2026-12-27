// Custom architectural house + percentage mark icon for PT IMI Property Tax Calc.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function drawIconPixel(x, y, n) {
  const nx = (x + 0.5) / n;
  const ny = (y + 0.5) / n;
  // Clean rounded architectural house outline + small roof chimney + solid door bar
  const dx = Math.abs(nx - 0.5);
  // Roof triangle: apex (0.5, 0.22) down to eave (0.20..0.80, 0.48)
  const roofTop = 0.22;
  const roofBottom = 0.48;
  const onRoof =
    ny >= roofTop && ny <= roofBottom + 0.03 &&
    dx <= (ny - roofTop) * (0.31 / (roofBottom - roofTop)) + 0.035 &&
    dx >= (ny - roofTop) * (0.31 / (roofBottom - roofTop)) - 0.045;
  // Walls from y = 0.45 to 0.77, x = 0.26..0.74
  const onWallLeft = Math.abs(nx - 0.27) < 0.036 && ny >= 0.44 && ny <= 0.77;
  const onWallRight = Math.abs(nx - 0.73) < 0.036 && ny >= 0.44 && ny <= 0.77;
  const onBase = Math.abs(ny - 0.75) < 0.036 && nx >= 0.234 && nx <= 0.766;
  // Percentage / window accent inside house: diagonal slash + 2 dots
  const slashDist = Math.abs((nx - 0.5) + (ny - 0.59) * 0.9) / Math.sqrt(1 + 0.81);
  const onSlash = slashDist < 0.026 && nx >= 0.41 && nx <= 0.59 && ny >= 0.49 && ny <= 0.68;
  const dot1 = Math.hypot(nx - 0.43, ny - 0.52) < 0.032;
  const dot2 = Math.hypot(nx - 0.57, ny - 0.65) < 0.032;

  return onRoof || onWallLeft || onWallRight || onBase || onSlash || dot1 || dot2;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const ink = drawIconPixel(x, y, n);
      data.writeUIntBE(ink ? 0xf5f3ec : 0x2f574b, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
