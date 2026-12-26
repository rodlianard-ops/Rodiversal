<img src="pictures/logo.svg" width="96" alt="Rodiversal logo">

# Rodiversal

A photo and video editor that runs on your own Windows computer. You can use it from your Android phone too.

**[Download for Windows](../../releases/latest/download/Rodiversal.zip)** &nbsp; · &nbsp; **[Download the Android app (APK)](../../releases/latest/download/Rodiversal.apk)** &nbsp; · &nbsp; iPhone app (IPA): coming soon

[![Report a bug](https://img.shields.io/badge/Report_a_bug-F2787F?style=for-the-badge)](../../issues/new?template=bug_report.yml)

![The Rodiversal home page](pictures/home.png)

## What it is for

- **Edit videos:** cut, add subtitles, sounds, transitions, overlays and color looks, then save in several shapes at once.
- **Edit photos and make designs:** start from a template for posts, stories, covers, calling cards, flyers, invoices and more.
- **Turn a topic into a video:** Claude writes the script and a free English computer voice reads it, or you record your own.
- **Write posts:** Claude finds ideas and writes one post or a week of posts for each of your brands.
- **Copy an editing style:** paste a link to a video you like and use the same style of editing on your own clips.
- **Import assets from many links at once:** paste one link or a whole list, and Rodiversal downloads them one after another. Pictures become WebP so they take less space, and everything gets a name and a topic.
- **Keep every brand apart:** name as many brands as you need. Each one has its own logos, photos, videos, sounds and colors, ready in both editors.
- **No doubles:** a file you already have is not saved twice, even under another name. The same song from another download is noticed too.

Your projects stay on your computer. Some tools use the internet: Claude for the AI edits, and Pexels, Pixabay, Wikimedia Commons and Openverse for the free library.

## Set it up on your computer

You need Windows 10 or 11 and an internet connection. The AI tools also need your own paid Claude plan.

1. [Download Rodiversal.zip](../../releases/latest/download/Rodiversal.zip).
2. Right-click the zip, choose **Extract All**, and keep the folder somewhere simple, like Videos.
3. Open the folder and double-click **Start Rodiversal**. The first time, it installs the free tools it needs. That can take 10 minutes or more.
4. If Windows shows "Windows protected your PC", click **More info**, then **Run anyway**.
5. Rodiversal opens in your browser. Use the ROD shortcut on your desktop from then on.
6. For the AI tools, open **Settings** and connect your own Claude account.

## Set it up on your Android phone

The computer does the work, so it has to be on with Rodiversal open. Phone and computer must be on the same Wi-Fi. You need Android 8 or newer. The app does not need Google Play, so it is made to work on Huawei phones too.

1. On your computer, open Rodiversal, go to **Settings** and turn on **Use it on your phone**. If Windows asks about the network, choose **Allow**.
2. On your phone, [download Rodiversal.apk](../../releases/latest/download/Rodiversal.apk) and open it.
3. If the phone says it blocks unknown apps, allow it for the browser or file app you opened it from, then go back and tap **Install**.
4. Open the app, tap **Scan the QR code** and point the phone at the QR code in Settings on your computer. You can also type the code under it.

You do this once. The app remembers your computer. Only share the QR code with people who may see your files.

**Updates:** from version 1.2 on, the app asks to update when it connects to a computer that has a newer one. Tap **Update**, then **Install**. If you have an older version, install the new one by hand once.

**It can't find your computer?** Check that both are on the same Wi-Fi and that Rodiversal is open. If it still fails, type the address shown under the code in Settings.

## iPhone

The iPhone app (IPA) is coming soon.

## Import assets from many links

Importing from multiple links at once is supported.

1. On the home page, open **Assets**.
2. Under **Or paste links**, paste one link, or copy a whole column of links from a Google Sheet and paste it there.
3. Choose how much to take from each link: up to 50, 200 or 1,000 files, or everything.
4. Click **Download**. The links are downloaded one after another. You can stop and continue on another day.

It works with Google Drive, MEGA, MediaFire and Dropbox, and with links that end in a file name, like `.png` or `.zip`. Google Drive files and folders must be shared with "Anyone with the link".

## Brand assets

1. On the home page, open **Assets** and click **Brand assets**.
2. Type the name of the brand and click **Add brand**.
3. Drop its files, a folder or a zip there, or paste links.

In both editors, open **Assets** and pick the brand. A zip or folder may hold a file called `brand.txt` with lines like `Main color: #1A2B3C` and `Second color: #FFCC00`, which sets the brand's colors.

## Write posts

1. In the video editor, open **Create** and click **Posts**.
2. Pick a brand and click **Tell Claude about** it. You only do this once for each brand.
3. Say what the post is about, then click **Write the post**, **Give me 5 ideas** or **Make a week of posts**.

This uses your own Claude plan. Check every fact before you post.

## Something is not working?

**[Report a bug](../../issues/new?template=bug_report.yml)** with a short form. You need a free GitHub account. Reports are public, so leave out private details and never post your phone code or QR code.

Quick fixes to try first:

- Links stop downloading: run **Update downloader**.
- A tool is missing: run **Repair tools**, then start Rodiversal again.

## Free assets

[Links to free asset packs](ASSET%20LINKS.md) you may use in business videos.

## What is in here

| Folder | What it is |
|---|---|
| `Rodiversal` | The program itself |
| `Phone app` | How the Android app is made |
| `pictures` | The pictures on this page |

## Other people's work

Rodiversal uses these tools, each with its own license: FFmpeg, Whisper, yt-dlp, Python, Node.js, Claude Code, Obsidian, MediaPipe, Mediabunny, Kokoro and eSpeak NG. **Remotion** is free for people and companies of up to 3. Bigger companies need [a license from Remotion](https://www.remotion.dev/license). The writing guides are [ContentSkills by Blotato](https://github.com/blotato/contentskills) (MIT license). Rodiversal is not made by Blotato. License texts are next to the included parts, and the starter pack's sources are in `Rodiversal/app/pack/SOURCES.txt`.

Only download or use videos, pictures and music you have the right to use.
