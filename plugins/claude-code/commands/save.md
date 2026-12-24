---
description: Save the fix you just found to Tree of Knowledge
---

Use the card-writer skill to write a card for the problem just solved. Show it to the user, and call `kb_contribute` only after they confirm. If the result says `share.suggested: true`, ask the user in one line whether to share the card with everyone, and call `kb_share` with `open: true` only if they agree.
