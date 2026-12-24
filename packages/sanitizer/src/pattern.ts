/**
 * Checks a card's match pattern before Tree of Knowledge runs it. A JavaScript regex cannot be interrupted, so
 * a pattern that backtracks exponentially would hang the hook that runs it. These shapes do:
 *
 * - a repeated group whose inner repeats can split the same text in many ways, like (a+)+
 * - a repeated alternation whose branches can start with the same character, like (a|aa)+
 * - backreferences, and three or more unbounded wildcards such as .* in one pattern
 *
 * A repeated group is allowed when every repeat starts with a literal its inner repeats cannot
 * match, like (?:\.\d+)*, because then the text can be split only one way.
 */

export interface PatternLint {
	ok: boolean;
	issues: string[];
}

const MAX_LENGTH = 500;
const MAX_WILDCARDS = 2;
const OPTIONAL = /^(?:[*?]|\{0(?:,\d*)?\})/;

// Characters used to work out which characters an atom such as \w or [^"] can match.
const SAMPLE = [
	..."\t\n !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~éß中",
];
const charCache = new Map<string, Set<string>>();

function charsOf(atom: string): Set<string> {
	let chars = charCache.get(atom);
	if (!chars) {
		let re: RegExp | null = null;
		for (const flags of ["iu", "i"]) {
			try {
				re = new RegExp(`^(?:${atom})$`, flags);
				break;
			} catch {
				// An atom that is invalid with the u flag can still be valid without it.
			}
		}
		chars = new Set(re ? SAMPLE.filter((c) => re.test(c)) : []);
		charCache.set(atom, chars);
	}
	return chars;
}

const overlap = (a: string, b: string) => {
	const other = charsOf(b);
	return [...charsOf(a)].some((c) => other.has(c));
};

/** The first atom of a branch: a single atom, or a whole group. */
interface First {
	atom?: string;
	group?: Group;
	optional: boolean;
}

interface Group {
	firsts: (First | null)[];
	/** Atoms inside the group that repeat, as sources. */
	repeated: string[];
}

interface Frame {
	branches: (First | null)[];
	branchFirst: First | null;
	repeated: string[];
	lookaround: boolean;
}

const firstAtomOf = (f: First | null): string => f?.atom ?? (f?.group ? "." : "");

/** Reads one atom starting at i: an escape, a character class, a dot or a literal. */
function readAtom(source: string, i: number): number {
	const c = source[i];
	if (c === "\\") {
		const next = source[i + 1];
		if ("pPu".includes(next) && source[i + 2] === "{") {
			const end = source.indexOf("}", i);
			return end === -1 ? i + 2 : end + 1;
		}
		if (next === "x") return i + 4;
		if (next === "u") return i + 6;
		if (next === "c") return i + 3;
		return i + 2;
	}
	if (c === "[") {
		let j = i + 1;
		if (source[j] === "^") j++;
		while (j < source.length && source[j] !== "]") j += source[j] === "\\" ? 2 : 1;
		return j + 1;
	}
	return i + 1;
}

export function lintPattern(source: string): PatternLint {
	const issues = new Set<string>();
	if (source.length > MAX_LENGTH) issues.add(`longer than ${MAX_LENGTH} characters`);
	try {
		new RegExp(source, "im");
	} catch (err) {
		return { ok: false, issues: [`not a valid regex: ${(err as Error).message}`] };
	}

	const newFrame = (lookaround = false): Frame => ({
		branches: [],
		branchFirst: null,
		repeated: [],
		lookaround,
	});
	const stack: Frame[] = [newFrame()];
	const top = () => stack[stack.length - 1];
	const setFirst = (first: First) => {
		if (top().branchFirst === null) top().branchFirst = first;
	};
	// What a quantifier would apply to.
	let last: { atom?: string; group?: Group } | null = null;
	let wildcards = 0;
	let i = 0;

	while (i < source.length) {
		const c = source[i];

		if (c === "(") {
			i++;
			let lookaround = false;
			if (source[i] === "?") {
				const head = source.slice(i, i + 3);
				lookaround = /^\?(?:=|!|<=|<!)/.test(head);
				if (head.startsWith("?<") && !lookaround) {
					const end = source.indexOf(">", i);
					i = end === -1 ? source.length : end + 1;
				} else {
					i += head.startsWith("?<") ? 3 : 2;
				}
			}
			stack.push(newFrame(lookaround));
			last = null;
			continue;
		}

		if (c === ")" && stack.length > 1) {
			const frame = stack.pop() as Frame;
			frame.branches.push(frame.branchFirst);
			const group: Group = { firsts: frame.branches, repeated: frame.repeated };
			top().repeated.push(...frame.repeated);
			// Lookarounds match no characters, so they are not the start of anything.
			if (!frame.lookaround) setFirst({ group, optional: false });
			last = frame.lookaround ? null : { group };
			i++;
			continue;
		}

		if (c === "|") {
			top().branches.push(top().branchFirst);
			top().branchFirst = null;
			last = null;
			i++;
			continue;
		}

		if (c === "*" || c === "+" || c === "?" || c === "{") {
			let max = c === "?" ? 1 : Number.POSITIVE_INFINITY;
			let length = 1;
			if (c === "{") {
				const m = /^\{(\d+)(,(\d*))?\}/.exec(source.slice(i));
				if (!m) {
					// A literal "{".
					setFirst({ atom: "\\{", optional: false });
					last = { atom: "\\{" };
					i++;
					continue;
				}
				length = m[0].length;
				max =
					m[2] === undefined ? Number(m[1]) : m[3] === "" ? Number.POSITIVE_INFINITY : Number(m[3]);
			}
			i += length;
			if (source[i] === "?") i++;

			// The outer repeat has to be long to blow up; any repeat inside it can split text.
			const repeats = max >= 10;
			const inner = max >= 2;
			if (last?.group) {
				const g = last.group;
				if (repeats) {
					const start = g.firsts.length === 1 ? g.firsts[0] : null;
					const delimiter =
						start?.atom !== undefined &&
						!start.optional &&
						new Set([...charsOf(start.atom)].map((ch) => ch.toLowerCase())).size === 1;
					const delimited =
						delimiter && g.repeated.every((r) => !overlap(r, start?.atom as string));
					if (g.repeated.length > 0 && !delimited) issues.add("nested repeat, like (a+)+");
					if (g.firsts.length > 1) {
						const starts = g.firsts.map(firstAtomOf);
						for (let a = 0; a < starts.length; a++) {
							for (let b = a + 1; b < starts.length; b++) {
								if (!starts[a] || !starts[b] || overlap(starts[a], starts[b])) {
									issues.add("repeated alternation whose branches overlap, like (a|aa)+");
								}
							}
						}
					}
				}
				if (inner) top().repeated.push(...g.firsts.map(firstAtomOf));
			} else if (last?.atom !== undefined) {
				if (inner) top().repeated.push(last.atom);
				if (max >= 100 && /^(?:\.|\[\\s\\S\]|\[\\S\\s\]|\[\^\])$/.test(last.atom)) wildcards++;
			}
			last = null;
			continue;
		}

		if (c === "^" || c === "$") {
			i++;
			last = null;
			continue;
		}

		if (c === "\\" && (/[1-9]/.test(source[i + 1]) || source.startsWith("\\k<", i))) {
			issues.add("backreference");
		}
		const end = readAtom(source, i);
		const atom = source.slice(i, end);
		// An atom that may be skipped (a?, a*, a{0,3}) cannot be the literal every repeat starts with.
		setFirst({ atom, optional: OPTIONAL.test(source.slice(end)) });
		last = { atom };
		i = end;
	}

	if (wildcards > MAX_WILDCARDS) issues.add(`more than ${MAX_WILDCARDS} unbounded wildcards`);
	return { ok: issues.size === 0, issues: [...issues] };
}
