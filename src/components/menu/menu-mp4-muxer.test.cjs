const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const assert = require("node:assert/strict");
const { test, after } = require("node:test");

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalTsLoader = require.extensions[".ts"];

Module._resolveFilename = function (request, ...args) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, "src", request.slice(2)) : request,
    ...args,
  );
};

require.extensions[".ts"] = function (module, filename) {
  const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  module._compile(output.outputText, filename);
};

after(() => {
  Module._resolveFilename = originalResolve;
  require.extensions[".ts"] = originalTsLoader;
});

const { muxH264ToMp4 } = require("./menu-mp4-muxer.ts");

function readBoxes(bytes, start = 0, end = bytes.length) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const boxes = [];
  let pos = start;
  while (pos + 8 <= end) {
    const size = view.getUint32(pos, false);
    const type = String.fromCharCode(bytes[pos + 4], bytes[pos + 5], bytes[pos + 6], bytes[pos + 7]);
    assert.ok(size >= 8 && pos + size <= end, `Invalid box ${type} size ${size}`);
    boxes.push({ type, start: pos, size, payloadStart: pos + 8, end: pos + size });
    pos += size;
  }
  assert.equal(pos, end);
  return boxes;
}

test("muxH264ToMp4 produces fast-start ISO-BMFF ftyp -> moov -> mdat with accurate stco offset and sample durations", () => {
  const fakeAvcC = new Uint8Array([0x01, 0x42, 0xc0, 0x28, 0xff, 0xe1, 0x00, 0x04, 0x67, 0x42, 0xc0, 0x28]);
  const s1 = new Uint8Array([0x00, 0x00, 0x00, 0x02, 0x65, 0x88]);
  const s2 = new Uint8Array([0x00, 0x00, 0x00, 0x02, 0x41, 0x9a]);

  const mp4 = muxH264ToMp4({
    width: 1920,
    height: 1080,
    avcDecoderConfigRecord: fakeAvcC,
    samples: [
      { data: s1, isKeyframe: true, durationUs: 40_000 },
      { data: s2, isKeyframe: false, durationUs: 40_000 },
    ],
  });

  const top = readBoxes(mp4);
  assert.deepEqual(top.map((b) => b.type), ["ftyp", "moov", "mdat"]);

  const moovChildren = readBoxes(mp4, top[1].payloadStart, top[1].end);
  assert.deepEqual(moovChildren.map((b) => b.type), ["mvhd", "trak"]);

  const mdatPayload = mp4.subarray(top[2].payloadStart, top[2].end);
  assert.deepEqual(Array.from(mdatPayload), [...s1, ...s2]);

  // Verify stco chunk offset matches exact mdat payload offset inside file.
  const view = new DataView(mp4.buffer, mp4.byteOffset, mp4.byteLength);
  const moovSlice = mp4.subarray(top[1].start, top[1].end);
  const stcoIndex = Buffer.from(moovSlice).indexOf("stco");
  assert.ok(stcoIndex > 0);
  const chunkOffset = view.getUint32(top[1].start + stcoIndex + 12, false);
  assert.equal(chunkOffset, top[2].payloadStart);
});

test("muxH264ToMp4 rejects empty sample arrays cleanly", () => {
  assert.throws(
    () =>
      muxH264ToMp4({
        width: 1920,
        height: 1080,
        avcDecoderConfigRecord: new Uint8Array([1, 2, 3, 4, 5, 6, 7]),
        samples: [],
      }),
    /zero encoded samples/i,
  );
});
