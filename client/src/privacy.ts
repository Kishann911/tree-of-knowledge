/**
 * Removes what would identify the user's project or network from text that may be shared in a
 * public GitHub issue: the project's folder and package names, hosts that are not well-known
 * public services, and the repositories in git remotes. The sanitizer's personal-data rules
 * (emails, IPs, home folders, private hosts) run here too.
 */
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";
import { redactPii } from "@tree/sanitizer";

export interface Project {
	/** The project's folder, in the forms error output writes it. */
	paths: string[];
	/** Its folder and package names, when they would identify it. */
	names: string[];
	/** Its package scope, such as @acme. */
	scopes: string[];
}

// Folder and package names too common to identify a project, and that appear in ordinary text.
const COMMON = new Set(
	"app api web www site src lib core main demo test tests docs code work repo repos project projects server client frontend backend service worker workers ui dev prod example examples sample playground my-app myapp monorepo packages apps tmp temp".split(
		" ",
	),
);

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function packageName(dir: string): string | null {
	try {
		const name = JSON.parse(readFileSync(join(dir, "package.json"), "utf-8")).name;
		return typeof name === "string" ? name : null;
	} catch {
		return null;
	}
}

/** The project around cwd: the folder with .git, or cwd itself, but never the home folder. */
export function findProject(cwd: string): Project {
	const home = homedir();
	let root: string | null = null;
	for (let dir = cwd; dir !== home; dir = dirname(dir)) {
		if (existsSync(join(dir, ".git"))) {
			root = dir;
			break;
		}
		if (dirname(dir) === dir) break;
	}
	if (!root && cwd !== home && dirname(cwd) !== cwd) root = cwd;
	if (!root) return { paths: [], names: [], scopes: [] };

	const candidates = [basename(root), basename(cwd), packageName(cwd), packageName(root)];
	const names = new Set<string>();
	const scopes = new Set<string>();
	for (const c of candidates) {
		if (!c) continue;
		const scoped = /^(@[\w.-]+)\/([\w.-]+)$/.exec(c);
		if (scoped) {
			scopes.add(scoped[1]);
			names.add(c);
			names.add(scoped[1].slice(1));
			names.add(scoped[2]);
		} else names.add(c);
	}
	const distinctive = [...names].filter(
		(n) => n.length >= 4 && !COMMON.has(n.toLowerCase()) && !/^\d+$/.test(n),
	);
	const paths = new Set([root, root.replace(/\\/g, "\\\\"), redactPii(root)]);
	return {
		// Longest first, so a folder is replaced before the folder above it.
		paths: [...paths].filter((p) => p.length > 1).sort((a, b) => b.length - a.length),
		names: distinctive.sort((a, b) => b.length - a.length),
		scopes: [...scopes],
	};
}

/** Replaces the project's paths and names with <project>. */
export function scrubProject(text: string, project: Project): string {
	let out = text;
	for (const path of project.paths) out = out.split(path).join("<project>");
	for (const scope of project.scopes) {
		out = out.replace(new RegExp(`${escapeRegex(scope)}/`, "gi"), "@<scope>/");
	}
	for (const name of project.names) {
		out = out.replace(new RegExp(`(?<!\\w)${escapeRegex(name)}(?!\\w)`, "gi"), "<project>");
	}
	return out;
}

// Hosts anyone can see, kept as they are. A host that ends with one of these counts too.
const PUBLIC_HOSTS = [
	"github.com",
	"githubusercontent.com",
	"gitlab.com",
	"bitbucket.org",
	"npmjs.org",
	"npmjs.com",
	"yarnpkg.com",
	"pypi.org",
	"pythonhosted.org",
	"python.org",
	"docker.io",
	"docker.com",
	"ghcr.io",
	"gcr.io",
	"quay.io",
	"mcr.microsoft.com",
	"microsoft.com",
	"nodejs.org",
	"deno.land",
	"jsr.io",
	"bun.sh",
	"rust-lang.org",
	"crates.io",
	"golang.org",
	"go.dev",
	"maven.org",
	"apache.org",
	"gradle.org",
	"rubygems.org",
	"packagist.org",
	"nuget.org",
	"anthropic.com",
	"openai.com",
	"googleapis.com",
	"google.com",
	"huggingface.co",
	"jsdelivr.net",
	"unpkg.com",
	"cloudflare.com",
	"mozilla.org",
	"w3.org",
	"stackoverflow.com",
	"example.com",
	"example.org",
	"example.net",
];

// Platforms whose subdomains name the user's own app, bucket or database. The platform stays.
const PLATFORM_SUFFIXES = [
	"vercel.app",
	"netlify.app",
	"herokuapp.com",
	"fly.dev",
	"pages.dev",
	"workers.dev",
	"web.app",
	"firebaseapp.com",
	"firebaseio.com",
	"onrender.com",
	"railway.app",
	"azurewebsites.net",
	"windows.net",
	"cloudfront.net",
	"amazonaws.com",
	"supabase.co",
	"github.io",
	"gitlab.io",
	"ngrok-free.app",
	"ngrok.io",
	"appspot.com",
	"run.app",
	"cloudfunctions.net",
	"mongodb.net",
	"upstash.io",
	"neon.tech",
	"psdb.cloud",
];

const CODE_HOSTS = new Set(["github.com", "gitlab.com", "bitbucket.org"]);

const endsWith = (host: string, suffix: string) => host === suffix || host.endsWith(`.${suffix}`);

/** The host as it may be shown publicly: as it is, with the app's name hidden, or <host>. */
function publicHost(host: string): string {
	const h = host.toLowerCase().replace(/\.$/, "");
	// Loopback addresses are the same on every machine, so they say nothing about anyone.
	if (
		h === "localhost" ||
		/^127(?:\.\d{1,3}){3}$|^0\.0\.0\.0$|^\[?::1\]?$/.test(h) ||
		h.startsWith("<")
	) {
		return host;
	}
	const platform = PLATFORM_SUFFIXES.find((s) => endsWith(h, s));
	if (platform) return h === platform ? host : `<name>.${platform}`;
	return PUBLIC_HOSTS.some((s) => endsWith(h, s)) ? host : "<host>";
}

// Two-label hosts only count on these endings; other endings (io, co, ai...) are also file and
// library names, such as socket.io, so they count only with three labels or more.
const STRONG_TLDS = new Set("com net org internal local corp lan intranet".split(" "));
const WEAK_TLDS = new Set(
	"io dev app cloud ai co xyz tech info biz eu us uk de fr jp cn ru br au ca nl se ch es pl".split(
		" ",
	),
);
const HOST_LABELS = String.raw`(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}`;
const BARE_HOST = new RegExp(String.raw`(?<![\w.@/:<-])${HOST_LABELS}(?![\w-]|\.\w)`, "gi");
const URL_RE =
	/\b(https?|wss?|ssh|git|ftp):\/\/(?:[^\s/@'"<>]+@)?([^\s/:'"()[\]{}]+)(:\d+)?(\/[^\s'"<>()[\]{}]*)?/gi;
// git@github.com:owner/repo.git, also after the email rule turned the start into <EMAIL>.
const SCP_REMOTE = /(?:\b[\w.-]+@([\w.-]+\.[a-z]{2,})|<EMAIL>):([\w.~-]+)\/([\w.-]+)/gi;

function looksLikeHost(text: string): boolean {
	const labels = text.toLowerCase().split(".");
	const tld = labels[labels.length - 1];
	return STRONG_TLDS.has(tld) || (WEAK_TLDS.has(tld) && labels.length >= 3);
}

/**
 * Text that may be posted publicly. `output` is error output or a command: links there lose their
 * path unless the host is public, and links to code hosts lose the owner and repository. `prose`
 * is text a person wrote, whose links to public documentation stay.
 */
export function scrubForSharing(text: string, project: Project, kind: "output" | "prose"): string {
	// Links first, while their hosts are as written; the project's names last, once hosts are gone.
	let out = text.replace(SCP_REMOTE, (_m, host?: string) =>
		host ? `git@${publicHost(host)}:<owner>/<repo>` : "<EMAIL>:<owner>/<repo>",
	);
	out = out.replace(URL_RE, (_m, scheme: string, host: string, port = "", path = "") => {
		const shown = publicHost(host);
		if (shown !== host) return `${scheme}://${shown}${path && path !== "/" ? "/…" : ""}`;
		if (kind === "output" && CODE_HOSTS.has(host.toLowerCase()) && path.split("/").length > 2) {
			return `${scheme}://${host}/<owner>/<repo>`;
		}
		return `${scheme}://${host}${port}${path}`;
	});
	out = redactPii(out);
	out = out.replace(BARE_HOST, (m) => (looksLikeHost(m) ? publicHost(m) : m));
	return scrubProject(out, project);
}

/**
 * A pattern with the same names removed, so it still matches the shared example: each private
 * name or host becomes \S+.
 */
export function scrubPattern(pattern: string, project: Project): string {
	let out = pattern;
	for (const name of [...project.names, ...project.scopes]) {
		out = out.split(escapeRegex(name)).join(String.raw`\S+`);
	}
	return out.replace(/(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\\\.)+[a-z]{2,}/gi, (m) => {
		const host = m.replace(/\\\./g, ".");
		return looksLikeHost(host) && publicHost(host) !== host ? String.raw`\S+` : m;
	});
}
