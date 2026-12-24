---
name: card-writer
description: Write a Tree of Knowledge card for a problem that was just solved. Use when the user agrees to save a fix or asks to save one to the knowledge base.
---

# Tree of Knowledge card writer

Write a card when the user agrees to save a fix, so the next session starts with the answer.

## Card structure

```json
{
  "title": "The error in a few words (at most 100 characters)",
  "summary": "What to do and when it applies, in one or two sentences",
  "root_cause": "Why the error happens",
  "dead_ends": [{ "tried": "Something that looked like a fix", "why": "Why it did not work" }],
  "solutions": [
    {
      "id": "s1",
      "title": "What this fix does",
      "steps": ["Step 1", "Step 2"],
      "limits": "When this fix does not apply"
    }
  ],
  "tags": ["tool", "error-code", "symptom"]
}
```

## Rules

1. **Keep it general.** Replace this project's paths, names and values with placeholders. The card should help anyone who hits the same error.
2. **Never include secrets, tokens, passwords or personal data.** Tree of Knowledge rejects secrets it recognizes and removes emails, IP addresses and home folder names, but you are the first check.
3. **Include dead ends:** what you tried that did not work, so the next person skips it.
4. **Tags:** three to six lowercase words: the tool, the error code and the symptom.
5. **Order solutions** with the one that worked first.
6. **Keep every step safe for someone else's machine.** Never give a step that runs a downloaded script (`curl ... | sh`), sends files or secrets anywhere, turns off a safety check (TLS certificate checks, the firewall), uses `chmod 777`, or deletes system folders or disks. Give the safe way instead, such as a package manager command or the official install page. If a step deletes data (`git reset --hard`, dropping a database, removing Docker volumes), say what is lost in `limits`. Tree of Knowledge refuses cards that break this rule.

## Saving

Show the card to the user, and call `kb_contribute` only after they agree, with:

- `card`: the JSON above.
- `error_output`: the error text, copied exactly. Tree of Knowledge recognizes the same error from it next time: by its fingerprint when Tree of Knowledge knows the tool, and otherwise by a pattern it builds from the line that names the problem. It keeps a redacted copy as the card's example.
- `key_line` (optional): the one line of `error_output` that names this problem. Pass it when the last error line is a generic summary, such as `error: failed to push some refs`.
- `command`: the command that failed.

If the result has `accepted: false`, fix the listed issues and try again.

## Sharing

If the result has `share.suggested: true`, Tree of Knowledge has no card for this error yet. If the fix is not specific to this project, ask the user in one line whether to share it with everyone. If they agree, call `kb_share` with the `card_id` and `open: true`. Their browser opens Tree of Knowledge's GitHub issue form with the card filled in, and nothing is posted until they press Submit. If the browser cannot open, give them the `url` from the result. If the result has `card_yaml`, the card was too long for the link: show it to them to paste into the form's Card field. Never share a card without asking.
