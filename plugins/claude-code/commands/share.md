---
description: Share a card you saved with every Tree of Knowledge user
---

The user wants to share a card saved on this machine with everyone. If they named a card, find its ID with `kb_search`; otherwise use the card saved last. Call the `kb_share` MCP tool with `open: true`. It opens Tree of Knowledge's GitHub issue form in their browser with the card filled in. Tell them to check the text and press Submit; nothing is posted before that. If the browser could not be opened, give them the `url` from the result. If the result has `card_yaml`, the card was too long for the link: show it to them to paste into the form's Card field.
