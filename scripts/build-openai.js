const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const root = path.join(__dirname, "..");
const out = path.join(root, "dist", "openai");
const zip = path.join(root, "dist", "qtr-openai.zip");
const writeZip = (file, entries) => {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, data] of entries) {
    const packed = zlib.deflateRawSync(data);
    const crc = zlib.crc32(data);
    const nameBuf = Buffer.from(name);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(20, 4);
    head.writeUInt16LE(8, 8);
    head.writeUInt32LE(crc, 14);
    head.writeUInt32LE(packed.length, 18);
    head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(nameBuf.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(8, 10);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(packed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(head, nameBuf, packed);
    centrals.push(central, nameBuf);
    offset += head.length + nameBuf.length + packed.length;
  }
  const dir = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(dir.length, 12);
  end.writeUInt32LE(offset, 16);
  fs.writeFileSync(file, Buffer.concat([...locals, dir, end]));
};

const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));

const manifest = read("openai/plugin.json");
const { version } = read(".claude-plugin/plugin.json");
const ordered = { $schema: manifest.$schema, name: manifest.name, version, ...manifest };

const review = manifest.extensions["com.openai"].review;
const problems = [];
if (review.test_cases.positive.length !== 5) problems.push("needs exactly 5 positive test cases");
if (review.test_cases.negative.length !== 3) problems.push("needs exactly 3 negative test cases");
const ui = manifest.extensions["com.openai"].interface;
if (ui.displayName.length > 30) problems.push("displayName is over 30 characters");
if (ui.shortDescription.length > 30) problems.push("shortDescription is over 30 characters");
if (ui.longDescription.length > 4000) problems.push("longDescription is over 4000 characters");
if (problems.length) {
  console.error("openai/plugin.json: " + problems.join("; "));
  process.exit(1);
}

fs.rmSync(path.join(root, "dist"), { recursive: true, force: true });
fs.mkdirSync(path.join(out, "assets"), { recursive: true });
fs.writeFileSync(path.join(out, "plugin.json"), JSON.stringify(ordered, null, 2) + "\n");
fs.copyFileSync(path.join(root, "openai", "mcp.json"), path.join(out, "mcp.json"));
fs.copyFileSync(path.join(root, "assets", "icon-sage.png"), path.join(out, "assets", "logo.png"));
writeZip(zip, ["plugin.json", "mcp.json", "assets/logo.png"].map((name) => [name, fs.readFileSync(path.join(out, name))]));

console.log(`Built ${path.relative(root, zip)} (version ${version}).`);
if (!review.demo_recording_url) console.log("Still to add before submitting: review.demo_recording_url in openai/plugin.json.");
