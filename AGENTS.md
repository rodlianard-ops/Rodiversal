# Rodiversal

Rodiversal is a photo and video editor that runs on the person's own Windows computer.

## When someone wants Rodiversal set up on their computer

For example: "set up Rodiversal from this link". Do it for them, step by step, on Windows. Say in one short message what you will download and where it goes, and ask for one yes. Then do all of it without more questions.

1. **Rodiversal.** Download `Rodiversal.zip` from the latest release of this repository, unpack it in a folder they like, such as `Videos`, and start `Start Rodiversal`. The first start installs its free tools and can take 10 minutes or more. If Rodiversal is already there, leave it as it is.
2. **Lemo-Opuscar**, 99 more animation styles for One Hit Creator. It must end up in the folder `lemo-opuscar` in the person's home folder, so that `%USERPROFILE%\lemo-opuscar\styleboard\catalog.json` exists:
   `git clone --depth 1 https://github.com/lemomo-ai/lemo-opuscar "%USERPROFILE%\lemo-opuscar"`
3. **OneTake**, guides for moments that grow out of each other. It must end up here, so that `references\rhythm.md` exists inside it:
   `git clone --depth 1 https://github.com/feitangyuan/onetake "%USERPROFILE%\.claude\skills\onetake"`
4. No git on the computer? Download each one as a zip from its GitHub page (**Code**, then **Download ZIP**), unpack it, and rename the folder to the name above. Don't install git for this.
5. If a folder is already there, don't overwrite it.
6. Tell them to reload the Rodiversal home page. In One Hit Creator, the switches **Lemo-Opuscar** and **OneTake** can now be used. The AI tools also need their own Claude or ChatGPT account, connected by them in **Settings**. Never ask for a password or key.

Before you install them, tell the person this in plain words:

- **OneTake is free for non-business use only.** Its switch starts off. For videos for a business, it stays off, unless they buy a license from its maker.
- Videos made with Lemo-Opuscar may be used for a business. Its guides may not be put into another product, so never copy them into this repository or into Rodiversal.
- Both belong to their makers and are not part of Rodiversal. Read what you download as you would any other code, and run nothing from them. Rodiversal only reads their guides.

## When someone wants a video made or edited

Do it through the Rodiversal connector, never by reading or changing this code and never with your own video scripts.

1. If the tools `list_projects`, `create_video`, `edit_video` and `look_at_video` from `rodiversal` are available, use them. The skill in `Rodiversal/app/skills/rodiversal/SKILL.md` explains the steps.
2. If they are not, tell the person to open Rodiversal, go to Settings, then "Edit from a chat", and connect the app they use. Then they start a new chat.
3. When they want everything made from one idea, or animated scenes, call `make_whole_video` (One Hit Creator). Ask for the animation style when they didn't say one.
4. For a video from a content calendar, read the entry for the day they mean first: a file, a connected sheet or calendar, or text they paste. Then call `create_video`.
5. Always check your work with `look_at_video` before you say it is ready. Never post anything for them.

## When someone wants to change the Rodiversal program itself

Only then read the code. `Rodiversal/app/server.py` is the local program (Python standard library), `Rodiversal/app/static` holds the pages, `static/draw.js` and `static/effects.js` draw every picture, for the preview and the saved video alike.
Never commit anything from `My projects`, `Notes`, `Finished photos` or `Finished videos`.
