import sharp from "sharp";

const W = 1200, H = 630;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="100%" height="100%" fill="#1b1a1d" fill-opacity="0.72"/>
  <rect x="72" y="72" width="64" height="6" fill="#d9737e"/>
  <text x="72" y="190" font-family="Georgia, serif" font-size="30" fill="#d9737e" letter-spacing="4">PSG COLLEGE OF TECHNOLOGY</text>
  <text x="72" y="360" font-family="Georgia, serif" font-size="150" fill="#f7f5f2">Alumni Meet</text>
  <text x="72" y="440" font-family="Georgia, serif" font-style="italic" font-size="52" fill="#f7f5f2">25 years of Software Engineering</text>
  <text x="72" y="560" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="#f7f5f2" fill-opacity="0.8">17 to 19 July 2027  |  Coimbatore</text>
</svg>`;

await sharp("originals/site/PSG_A_block.jpg")
  .resize(W, H, { fit: "cover", position: "centre" })
  .composite([{ input: Buffer.from(svg) }])
  .jpeg({ quality: 78, mozjpeg: true })
  .toFile("public/og.jpg");
