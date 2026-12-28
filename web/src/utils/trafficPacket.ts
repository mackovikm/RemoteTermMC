/** Route, payload type and path hashes from the header of a raw MeshCore packet. */
export function parseTrafficPacket(hex: string) {
  const byte = (i: number) => parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  if (hex.length < 4) return null;
  const header = byte(0);
  const route = header & 3;
  const type = (header >> 2) & 15;
  // Transport routes carry two 16bit codes between the header and the path length
  let offset = route === 0 || route === 3 ? 5 : 1;
  const pathByte = byte(offset++);
  if (Number.isNaN(pathByte)) return null;
  const size = (pathByte >> 6) + 1;
  const count = pathByte & 63;
  if (size > 3 || (offset + count * size) * 2 > hex.length) return null;
  const path = Array.from({ length: count }, (_, i) =>
    hex.slice((offset + i * size) * 2, (offset + (i + 1) * size) * 2).toLowerCase()
  );
  return { route, type, path };
}
