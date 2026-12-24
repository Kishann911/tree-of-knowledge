export interface SharedCardCheck {
	ok: boolean;
	problems: string[];
	notes: string[];
}
export function readIssue(body: string): Record<string, string>;
export function checkSharedCard(body: string): SharedCardCheck;
export function report(result: SharedCardCheck): string;
