// A seed card's ID, from its slug: UUID v5, so the ID stays the same for as long as the slug does.
import { createHash } from "node:crypto";

const NAMESPACE = Buffer.from("6f1c2a4e8b3d4f5a9c7e1b2d3f4a5b6c", "hex");

export function uuidFromSlug(slug) {
	const h = createHash("sha1").update(NAMESPACE).update(slug).digest();
	h[6] = (h[6] & 0x0f) | 0x50;
	h[8] = (h[8] & 0x3f) | 0x80;
	const x = h.subarray(0, 16).toString("hex");
	return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
}
