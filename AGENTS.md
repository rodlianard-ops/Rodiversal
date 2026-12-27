# Rodiversal

Rodiversal is a photo and video editor that runs on the person's own Windows computer.

## When someone wants a video made or edited

Do it through the Rodiversal connector, never by reading or changing this code and never with your own video scripts.

1. If the tools `list_projects`, `create_video`, `edit_video` and `look_at_video` from `rodiversal` are available, use them. The skill in `Rodiversal/app/skills/rodiversal/SKILL.md` explains the steps.
2. If they are not, tell the person to open Rodiversal, go to Settings, then "Edit from a chat", and connect the app they use. Then they start a new chat.
3. For a video from a content calendar, read the entry for the day they mean first: a file, a connected sheet or calendar, or text they paste. Then call `create_video`.
4. Always check your work with `look_at_video` before you say it is ready. Never post anything for them.

## When someone wants to change the Rodiversal program itself

Only then read the code. `Rodiversal/app/server.py` is the local program (Python standard library), `Rodiversal/app/static` holds the pages, `static/draw.js` and `static/effects.js` draw every picture, for the preview and the saved video alike.
Never commit anything from `My projects`, `Notes`, `Finished photos` or `Finished videos`.
