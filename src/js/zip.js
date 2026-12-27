/**
 * Pure JavaScript ZIP archive builder (PKZIP STORE / method 0) with IEEE 802.3 CRC-32.
 * Supports UTF-8 filenames and file contents with zero external dependencies.
 * Works identically in browsers and Node.js.
 */

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

/**
 * Compute standard IEEE 802.3 CRC-32 checksum for a byte array.
 * @param {Uint8Array} bytes
 * @returns {number}
 */
export function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Convert a JS Date into MS-DOS time and date 16-bit integers.
 * @param {Date} date
 * @returns {{ dosTime: number, dosDate: number }}
 */
function toDosDateTime(date) {
  const year = Math.max(1980, Math.min(2107, date.getFullYear()));
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);

  const dosTime = ((hours & 0x1f) << 11) | ((minutes & 0x3f) << 5) | (seconds & 0x1f);
  const dosDate = (((year - 1980) & 0x7f) << 9) | ((month & 0x0f) << 5) | (day & 0x1f);
  return { dosTime, dosDate };
}

/**
 * Build a valid ZIP file byte array from an array of `{ path, content }` entries.
 * @param {Array<{ path: string, content: string | Uint8Array }>} entries
 * @param {Date} [timestamp]
 * @returns {Uint8Array}
 */
export function buildZip(entries, timestamp = new Date()) {
  const encoder = new TextEncoder();
  const { dosTime, dosDate } = toDosDateTime(timestamp);

  const prepared = entries.map((entry) => {
    const cleanPath = String(entry.path || 'file.txt').replace(/^\/+/, '');
    const nameBytes = encoder.encode(cleanPath);
    const dataBytes = entry.content instanceof Uint8Array
      ? entry.content
      : encoder.encode(String(entry.content ?? ''));
    const checksum = crc32(dataBytes);
    return { nameBytes, dataBytes, checksum };
  });

  // Calculate exact byte length
  let localSectionSize = 0;
  let centralSectionSize = 0;

  for (const file of prepared) {
    localSectionSize += 30 + file.nameBytes.length + file.dataBytes.length;
    centralSectionSize += 46 + file.nameBytes.length;
  }

  const eocdSize = 22;
  const totalSize = localSectionSize + centralSectionSize + eocdSize;
  const output = new Uint8Array(totalSize);
  const view = new DataView(output.buffer);

  let offset = 0;
  const localOffsets = [];

  // 1. Write Local File Headers + File Data
  for (const file of prepared) {
    localOffsets.push(offset);
    const size = file.dataBytes.length;

    view.setUint32(offset, 0x04034b50, true); // Local file header signature
    view.setUint16(offset + 4, 20, true); // Version needed to extract (2.0)
    view.setUint16(offset + 6, 0x0800, true); // General purpose bit flag (bit 11 = UTF-8)
    view.setUint16(offset + 8, 0, true); // Compression method (0 = STORE)
    view.setUint16(offset + 10, dosTime, true);
    view.setUint16(offset + 12, dosDate, true);
    view.setUint32(offset + 14, file.checksum, true);
    view.setUint32(offset + 18, size, true); // Compressed size
    view.setUint32(offset + 22, size, true); // Uncompressed size
    view.setUint16(offset + 26, file.nameBytes.length, true);
    view.setUint16(offset + 28, 0, true); // Extra field length
    offset += 30;

    output.set(file.nameBytes, offset);
    offset += file.nameBytes.length;

    output.set(file.dataBytes, offset);
    offset += size;
  }

  // 2. Write Central Directory Headers
  const centralDirOffset = offset;
  for (let i = 0; i < prepared.length; i++) {
    const file = prepared[i];
    const size = file.dataBytes.length;

    view.setUint32(offset, 0x02014b50, true); // Central directory signature
    view.setUint16(offset + 4, 20, true); // Version made by
    view.setUint16(offset + 6, 20, true); // Version needed to extract
    view.setUint16(offset + 8, 0x0800, true); // UTF-8 filename flag
    view.setUint16(offset + 10, 0, true); // Compression method (STORE)
    view.setUint16(offset + 12, dosTime, true);
    view.setUint16(offset + 14, dosDate, true);
    view.setUint32(offset + 16, file.checksum, true);
    view.setUint32(offset + 20, size, true);
    view.setUint32(offset + 24, size, true);
    view.setUint16(offset + 28, file.nameBytes.length, true);
    view.setUint16(offset + 30, 0, true); // Extra length
    view.setUint16(offset + 32, 0, true); // Comment length
    view.setUint16(offset + 34, 0, true); // Disk number start
    view.setUint16(offset + 36, 0, true); // Internal file attributes
    view.setUint32(offset + 38, 0, true); // External file attributes
    view.setUint32(offset + 42, localOffsets[i], true); // Local header offset
    offset += 46;

    output.set(file.nameBytes, offset);
    offset += file.nameBytes.length;
  }

  // 3. Write End of Central Directory Record (EOCD)
  view.setUint32(offset, 0x06054b50, true); // EOCD signature
  view.setUint16(offset + 4, 0, true); // Disk number
  view.setUint16(offset + 6, 0, true); // Central dir disk
  view.setUint16(offset + 8, prepared.length, true); // Entries on disk
  view.setUint16(offset + 10, prepared.length, true); // Total entries
  view.setUint32(offset + 12, centralSectionSize, true); // Central dir size
  view.setUint32(offset + 16, centralDirOffset, true); // Central dir offset
  view.setUint16(offset + 20, 0, true); // Comment length

  return output;
}

/**
 * Trigger a browser download of a ZIP archive containing the provided files.
 * @param {string} filename
 * @param {Array<{ path: string, content: string | Uint8Array }>} entries
 */
export function downloadZip(filename, entries) {
  const bytes = buildZip(entries);
  const blob = new Blob([bytes], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename.endsWith('.zip') ? filename : `${filename}.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
