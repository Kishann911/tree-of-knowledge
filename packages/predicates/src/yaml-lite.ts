export function parse(text: string): Record<string, unknown> {
	const result: Record<string, unknown> = {};
	const lines = text.split("\n");
	const stack: Array<{ indent: number; obj: Record<string, unknown> }> = [
		{ indent: -1, obj: result },
	];

	for (const line of lines) {
		if (!line.trim() || line.trim().startsWith("#")) continue;

		const indent = line.length - line.trimStart().length;
		const trimmed = line.trim();

		while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
			stack.pop();
		}

		const parent = stack[stack.length - 1].obj;
		const colonIdx = trimmed.indexOf(":");

		if (colonIdx === -1) continue;

		const key = trimmed.slice(0, colonIdx).trim();
		const rawValue = trimmed.slice(colonIdx + 1).trim();

		if (!rawValue) {
			const child: Record<string, unknown> = {};
			parent[key] = child;
			stack.push({ indent, obj: child });
		} else if (rawValue.startsWith("[") && rawValue.endsWith("]")) {
			const inner = rawValue.slice(1, -1);
			parent[key] = inner
				.split(",")
				.map((s) => s.trim().replace(/^["']|["']$/g, ""))
				.filter(Boolean);
		} else if (rawValue.startsWith("- ")) {
			parent[key] = [parseValue(rawValue.slice(2).trim())];
		} else {
			parent[key] = parseValue(rawValue);
		}
	}

	return result;
}

function parseValue(raw: string): string | number | boolean {
	if (raw === "true") return true;
	if (raw === "false") return false;
	if (raw === "null" || raw === "~") return "";

	const unquoted = raw.replace(/^["']|["']$/g, "");
	if (unquoted !== raw) return unquoted;

	const num = Number(raw);
	if (!Number.isNaN(num) && raw.length > 0) return num;

	return raw;
}
