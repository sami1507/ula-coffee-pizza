import sharp from "sharp";
const grids = {
  beans: [3, 2, 196],
  bags: [2, 2, 460],
  ingredients: [3, 2, 240],
};
for (const id of process.argv.slice(2)) {
  const src = "tmp/" + id + ".png";
  const { width, height, hasAlpha } = await sharp(src).metadata();
  const [col, row, max] = grids[id] || [
    1,
    1,
    id === "oven" ? 1800 : id === "splash" ? 2200 : 1280,
  ];
  console.log(id, { width, height, hasAlpha });
  for (let i = 0; i < col * row; i++) {
    const a = Math.floor(width / col),
      b = Math.floor(height / row);
    let input = sharp(src).extract({
      left: (i % col) * a,
      top: Math.floor(i / col) * b,
      width: a,
      height: b,
    });
    const raw = await input.png().toBuffer();
    const file = "public/images/" + id + (row * col > 1 ? i : "") + ".webp";
    let cut = sharp(raw);
    if (row * col > 1) cut = cut.trim({ threshold: 16 });
    const { width: w, height: h } = await cut
      .resize({ width: max, withoutEnlargement: true })
      .webp({ quality: 90, alphaQuality: 96 })
      .toFile(file);
    console.log(file, w, h);
    await sharp(file)
      .resize(320, 365, { fit: "inside" })
      .flatten({ background: "#f6efe3" })
      .png()
      .toFile("tmp/" + id + i + "-check.png");
  }
}
