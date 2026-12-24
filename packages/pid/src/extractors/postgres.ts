export interface ExtractorResult {
	ns: string;
	name: string;
	code: string;
	message: string;
	frames: string[];
}

const SQLSTATE_RE = /(?:SQLSTATE\[?|pgcode[=: ]+|code[=: ]+)(?=[A-Z0-9]*\d)([0-9A-Z]{5})\b/i;
const PG_ERROR_RE = /(?:ERROR|FATAL|PANIC|\berror):\s+(.+?)(?:\n|$)/;

const MESSAGE_TO_SQLSTATE: Record<string, string> = {
	"there is no unique or exclusion constraint matching the ON CONFLICT specification": "42P10",
	"duplicate key value violates unique constraint": "23505",
	"null value in column": "23502",
	"insert or update on table .+ violates foreign key": "23503",
	"relation .+ does not exist": "42P01",
	"column .+ does not exist": "42703",
	"function .+ does not exist": "42883",
	"permission denied for": "42501",
	"sorry, too many clients already": "53300",
	"deadlock detected": "40P01",
	"canceling statement due to statement timeout": "57014",
	"syntax error at or near": "42601",
	"invalid input syntax": "22P02",
	"value too long for type": "22001",
};

function lookupSqlstate(message: string): string | null {
	for (const [pattern, code] of Object.entries(MESSAGE_TO_SQLSTATE)) {
		if (new RegExp(pattern, "i").test(message)) {
			return code;
		}
	}
	return null;
}

export function extractPostgres(output: string): ExtractorResult | null {
	const errorMatch = PG_ERROR_RE.exec(output);
	if (!errorMatch) return null;

	const rawMessage = errorMatch[1].trim();

	let code: string | null = null;

	const sqlstateMatch = SQLSTATE_RE.exec(output);
	if (sqlstateMatch) {
		code = sqlstateMatch[1].toUpperCase();
	} else {
		code = lookupSqlstate(rawMessage);
	}

	if (!code) return null;

	return {
		ns: "db",
		name: "postgres",
		code,
		message: rawMessage,
		frames: [],
	};
}
