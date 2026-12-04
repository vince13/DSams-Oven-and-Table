/**
 * Pure ISO-BMFF (ISO/IEC 14496-12 + 14496-15) H.264 Video-Only MP4 Muxer.
 *
 * Writes `ftyp` -> `moov` -> `mdat` (fast-start layout) using Constrained
 * Baseline/Main/High H.264 AVCC samples from WebCodecs VideoEncoder so smart
 * TV USB players and browsers can start playback immediately without EOF seeks.
 */

export interface EncodedVideoSample {
  data: Uint8Array;
  isKeyframe: boolean;
  /** Presentation duration in microseconds (always > 0). */
  durationUs: number;
}

export interface MuxMp4Input {
  width: number;
  height: number;
  avcDecoderConfigRecord: Uint8Array;
  samples: EncodedVideoSample[];
}

const TIMESCALE = 90_000;
const MAC_EPOCH_OFFSET_SECONDS = 2_082_844_800; // Seconds between 1904-01-01 and 1970-01-01

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const totalLength = parts.reduce((sum, part) => sum + part.byteLength, 0);
  const out = new Uint8Array(totalLength);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.byteLength;
  }
  return out;
}

function asciiBytes(text: string): Uint8Array {
  const out = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) {
    out[i] = text.charCodeAt(i) & 0xff;
  }
  return out;
}

function u16be(value: number): Uint8Array {
  const buf = new Uint8Array(2);
  new DataView(buf.buffer).setUint16(0, value >>> 0, false);
  return buf;
}

function u32be(value: number): Uint8Array {
  const buf = new Uint8Array(4);
  new DataView(buf.buffer).setUint32(0, value >>> 0, false);
  return buf;
}

function box(type: string, ...payloads: Uint8Array[]): Uint8Array {
  const bodyLength = payloads.reduce((sum, item) => sum + item.byteLength, 0);
  return concatBytes([u32be(8 + bodyLength), asciiBytes(type), ...payloads]);
}

function fullBox(type: string, version: number, flags: number, ...payloads: Uint8Array[]): Uint8Array {
  const header = new Uint8Array([
    version & 0xff,
    (flags >>> 16) & 0xff,
    (flags >>> 8) & 0xff,
    flags & 0xff,
  ]);
  return box(type, header, ...payloads);
}

function buildFtypBox(): Uint8Array {
  return box(
    "ftyp",
    asciiBytes("isom"),
    u32be(0x00000200),
    asciiBytes("isom"),
    asciiBytes("iso2"),
    asciiBytes("avc1"),
    asciiBytes("mp41"),
  );
}

function buildMvhdBox(totalDurationTicks: number, creationTime: number): Uint8Array {
  const matrix = concatBytes([
    u32be(0x00010000), u32be(0), u32be(0),
    u32be(0), u32be(0x00010000), u32be(0),
    u32be(0), u32be(0), u32be(0x40000000),
  ]);
  return fullBox(
    "mvhd",
    0,
    0,
    u32be(creationTime),
    u32be(creationTime),
    u32be(TIMESCALE),
    u32be(totalDurationTicks),
    u32be(0x00010000), // rate 1.0
    u16be(0x0100), // volume 1.0 (0 for video-only, standard 0x0100 in track template)
    new Uint8Array(10), // reserved
    matrix,
    new Uint8Array(24), // pre_defined
    u32be(2), // next_track_ID
  );
}

function buildTkhdBox(width: number, height: number, totalDurationTicks: number, creationTime: number): Uint8Array {
  const matrix = concatBytes([
    u32be(0x00010000), u32be(0), u32be(0),
    u32be(0), u32be(0x00010000), u32be(0),
    u32be(0), u32be(0), u32be(0x40000000),
  ]);
  return fullBox(
    "tkhd",
    0,
    0x000003, // track enabled + in movie
    u32be(creationTime),
    u32be(creationTime),
    u32be(1), // track_ID
    u32be(0), // reserved
    u32be(totalDurationTicks),
    new Uint8Array(8), // reserved
    u16be(0), // layer
    u16be(0), // alternate_group
    u16be(0), // volume
    u16be(0), // reserved
    matrix,
    u32be((width & 0xffff) << 16), // 16.16 fixed-point width
    u32be((height & 0xffff) << 16), // 16.16 fixed-point height
  );
}

function buildMdhdBox(totalDurationTicks: number, creationTime: number): Uint8Array {
  return fullBox(
    "mdhd",
    0,
    0,
    u32be(creationTime),
    u32be(creationTime),
    u32be(TIMESCALE),
    u32be(totalDurationTicks),
    u16be(0x55c4), // 'und' undetermined language
    u16be(0),
  );
}

function buildHdlrBox(): Uint8Array {
  return fullBox(
    "hdlr",
    0,
    0,
    u32be(0), // pre_defined
    asciiBytes("vide"),
    new Uint8Array(12), // reserved
    asciiBytes("VideoHandler\0"),
  );
}

function buildVmhdBox(): Uint8Array {
  return fullBox("vmhd", 0, 0x000001, u16be(0), u16be(0), u16be(0), u16be(0));
}

function buildDinfBox(): Uint8Array {
  const urlBox = fullBox("url ", 0, 0x000001); // self-contained flag
  const drefBox = fullBox("dref", 0, 0, u32be(1), urlBox);
  return box("dinf", drefBox);
}

function buildStsdBox(width: number, height: number, avcC: Uint8Array): Uint8Array {
  const avccBox = box("avcC", avcC);
  const paspBox = box("pasp", u32be(1), u32be(1));
  const compressorName = new Uint8Array(32); // empty Pascal string

  const avc1Box = box(
    "avc1",
    new Uint8Array(6), // reserved
    u16be(1), // data_reference_index
    u16be(0), // pre_defined
    u16be(0), // reserved
    new Uint8Array(12), // pre_defined
    u16be(width),
    u16be(height),
    u32be(0x00480000), // horizresolution 72 dpi
    u32be(0x00480000), // vertresolution 72 dpi
    u32be(0), // reserved
    u16be(1), // frame_count
    compressorName,
    u16be(0x0018), // depth 24-bit
    u16be(0xffff), // pre_defined (-1)
    avccBox,
    paspBox,
  );

  return fullBox("stsd", 0, 0, u32be(1), avc1Box);
}

function buildSttsBox(sampleTicks: number[]): Uint8Array {
  const runs: Array<{ count: number; delta: number }> = [];
  for (const ticks of sampleTicks) {
    const safeTicks = Math.max(1, Math.round(ticks));
    const prev = runs[runs.length - 1];
    if (prev && prev.delta === safeTicks) {
      prev.count += 1;
    } else {
      runs.push({ count: 1, delta: safeTicks });
    }
  }
  const parts: Uint8Array[] = [u32be(runs.length)];
  for (const run of runs) {
    parts.push(u32be(run.count), u32be(run.delta));
  }
  return fullBox("stts", 0, 0, ...parts);
}

function buildStssBox(keyframeIndicesOneBased: number[]): Uint8Array {
  const parts: Uint8Array[] = [u32be(keyframeIndicesOneBased.length)];
  for (const idx of keyframeIndicesOneBased) {
    parts.push(u32be(idx));
  }
  return fullBox("stss", 0, 0, ...parts);
}

function buildStscBox(sampleCount: number): Uint8Array {
  // Single contiguous chunk containing all samples in mdat.
  return fullBox("stsc", 0, 0, u32be(1), u32be(1), u32be(sampleCount), u32be(1));
}

function buildStszBox(samples: EncodedVideoSample[]): Uint8Array {
  const parts: Uint8Array[] = [u32be(0), u32be(samples.length)];
  for (const sample of samples) {
    parts.push(u32be(sample.data.byteLength));
  }
  return fullBox("stsz", 0, 0, ...parts);
}

function buildStcoBox(mdatPayloadOffset: number): Uint8Array {
  return fullBox("stco", 0, 0, u32be(1), u32be(mdatPayloadOffset));
}

function buildMoovBox(params: {
  width: number;
  height: number;
  avcDecoderConfigRecord: Uint8Array;
  samples: EncodedVideoSample[];
  sampleTicks: number[];
  totalDurationTicks: number;
  keyframeIndices: number[];
  creationTime: number;
  mdatPayloadOffset: number;
}): Uint8Array {
  const stbl = box(
    "stbl",
    buildStsdBox(params.width, params.height, params.avcDecoderConfigRecord),
    buildSttsBox(params.sampleTicks),
    ...(params.keyframeIndices.length > 0 ? [buildStssBox(params.keyframeIndices)] : []),
    buildStscBox(params.samples.length),
    buildStszBox(params.samples),
    buildStcoBox(params.mdatPayloadOffset),
  );

  const minf = box("minf", buildVmhdBox(), buildDinfBox(), stbl);
  const mdia = box(
    "mdia",
    buildMdhdBox(params.totalDurationTicks, params.creationTime),
    buildHdlrBox(),
    minf,
  );
  const trak = box(
    "trak",
    buildTkhdBox(params.width, params.height, params.totalDurationTicks, params.creationTime),
    mdia,
  );

  return box(
    "moov",
    buildMvhdBox(params.totalDurationTicks, params.creationTime),
    trak,
  );
}

export function muxH264ToMp4({
  width,
  height,
  avcDecoderConfigRecord,
  samples,
}: MuxMp4Input): Uint8Array {
  if (samples.length === 0) {
    throw new Error("Cannot build an MP4 video with zero encoded samples.");
  }
  if (avcDecoderConfigRecord.byteLength < 7) {
    throw new Error("Missing valid H.264 avcC decoder configuration record.");
  }

  const creationTime = Math.floor(Date.now() / 1000) + MAC_EPOCH_OFFSET_SECONDS;
  const sampleTicks = samples.map((sample) =>
    Math.max(1, Math.round((sample.durationUs / 1_000_000) * TIMESCALE)),
  );
  const totalDurationTicks = sampleTicks.reduce((sum, ticks) => sum + ticks, 0);

  const keyframeIndices: number[] = [];
  for (let i = 0; i < samples.length; i++) {
    if (samples[i].isKeyframe) {
      keyframeIndices.push(i + 1);
    }
  }

  const ftyp = buildFtypBox();

  // First pass measures exact moov byte size so fast-start stco points precisely to mdat payload.
  const dummyMoov = buildMoovBox({
    width,
    height,
    avcDecoderConfigRecord,
    samples,
    sampleTicks,
    totalDurationTicks,
    keyframeIndices,
    creationTime,
    mdatPayloadOffset: 0,
  });

  const mdatPayloadOffset = ftyp.byteLength + dummyMoov.byteLength + 8;
  const moov = buildMoovBox({
    width,
    height,
    avcDecoderConfigRecord,
    samples,
    sampleTicks,
    totalDurationTicks,
    keyframeIndices,
    creationTime,
    mdatPayloadOffset,
  });

  const mdatHeader = concatBytes([
    u32be(8 + samples.reduce((sum, s) => sum + s.data.byteLength, 0)),
    asciiBytes("mdat"),
  ]);

  return concatBytes([ftyp, moov, mdatHeader, ...samples.map((s) => s.data)]);
}
