/**
 * PID signature computation.
 * sig-input = "norm1|" + code + "|" + template + "|" + join(frames, ",")
 * sig = hex(sha256(utf8(sig-input)))[0:8]
 */

export async function computeSig(
	code: string,
	template: string,
	frames: string[] = [],
): Promise<string> {
	const sigInput = `norm1|${code}|${template}|${frames.join(",")}`;
	const data = new TextEncoder().encode(sigInput);
	const hashBuffer = await crypto.subtle.digest("SHA-256", data);
	const hashArray = new Uint8Array(hashBuffer);
	const hex = Array.from(hashArray)
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("");
	return hex.slice(0, 8);
}

export function buildPid(
	ns: string,
	name: string,
	version: string,
	code: string,
	sig: string,
): string {
	return `tree:${ns}/${name}@${version}/${code}/${sig}`;
}

export function computeFamily(ns: string, name: string, code: string, sig: string): string {
	return `tree:${ns}/${name}/${code}/${sig}`;
}
