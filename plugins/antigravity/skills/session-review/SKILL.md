---
name: session-review
description: Look back over this session and save the fixes worth keeping as Tree of Knowledge cards. Use when the user asks to review the session, asks what was learned, or asks which fixes to save.
---

# Session review

Find the fixes from this session that would save time next time, and save the ones the user picks.

1. **List the problems that were solved.** Go through the session from the start. Keep a problem only if all of these are true:
   - The fix worked, and you saw it work (the command passed, or the user said so).
   - It took more than one try, or the error message did not point to the cause.
   - Someone in another project could hit it. Leave out typos and this project's own business rules.
2. **Check what Tree of Knowledge already knows.** Call `kb_search` with the error code or key words of each problem.
   - A card already gives the fix: do not write another. If you used that card and have not reported it, call `kb_feedback`.
   - A card exists but its fix was wrong here: call `kb_feedback` with `outcome: "wrong"` and a note.
3. **Show a short numbered list:** the error, the real cause, the fix, and what did not work. Ask which ones to save. If nothing is worth saving, say so and stop.
4. **Save the ones the user picks.** Use the card-writer skill for each, with the exact error output from the session. The user has already agreed to these, so show each card as you save it instead of asking again.
5. **Offer to share.** If a result has `share.suggested: true`, ask once, for all of them together, whether to share them with every Tree of Knowledge user. Call `kb_share` only for the ones the user agrees to.

Never invent an error, a cause or a result that is not in the session.
