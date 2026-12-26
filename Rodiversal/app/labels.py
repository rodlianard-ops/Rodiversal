"""Clean names and topics for My assets, worked out from file and folder names on this computer.
Nothing on the disk is renamed: the real name stays in the file's notes, and what the person typed always wins."""
import re
from functools import lru_cache

KIND = {"sfx": "Sounds", "music": "Music", "overlay": "Overlays", "background": "Backgrounds", "sticker": "Stickers", "look": "Color looks", "clip": "Clips", "picture": "Photos"}
STARTER = "Starter pack"
# topic, what one of them is called, words that mean it. The first match wins.
PICTURE = [
    ("Green screen", "Green screen", r"green ?screens?|chroma|croma|blue ?screen"),
    ("Glitch and TV", "Glitch", r"glitch\w*|vhs|tv|datamosh|tv ?static|crt|scan ?lines?|distort\w*"),
    ("Light leaks and film burns", "Light leak", r"light ?leaks?|(film|light) ?burns?|burns?|burning|strobe|(lens )?flares?|light transitions?"),
    ("Lower thirds and titles", "Title", r"lower ?thirds?|titles?|captions?|text ?(box|boxes|highlight|animations?|effects?|presets?)|typography|fonts?"),
    ("Transitions", "Transition", r"transitions?|wipes?|swipes?"),
    ("Countdowns and timers", "Countdown", r"count ?downs?|timers?|loading|progress ?bars?"),
    ("Subscribe and social media", "Social media", r"subscribe\w*|follow( for more)?|likes?|comments?|share|link in bio|save this|instagram|insta|facebook|fb|youtube|yt|tik ?tok|twitter|whatsapp|linkedin|snapchat|telegram|social( media)?|notif\w*|hash|bookmarks?|watch this|did you know|quick tip"),
    ("Film grain and dust", "Film grain", r"grains?|dust|scratch(es)?|old film|film ?frames?|super ?8|8 ?mm|16 ?mm|35 ?mm|film|projector|leaders?|retro|vintage"),
    ("Fire, smoke and sparks", "Fire and smoke", r"fires?|flames?|smoke|fog|mist|sparks?|embers?|explosions?|explode|blast|lightning|electric\w*"),
    ("Weather", "Weather", r"rain|snow|storm|clouds?|wind|thunder|sun|moon|umbrella"),
    ("Particles and bokeh", "Particles", r"particles?|bokeh|confetti|glitter\w*|sparkles?|glow|stars? ?dust"),
    ("Paint, ink and brushes", "Brush stroke", r"brush\w*( ?strokes?)?|ink|splash\w*|splatter\w*|drips?|water ?colou?r|scribbles?|doodles?|marker"),
    ("Paper and textures", "Texture", r"papers?|textures?|grunge|tape|duc?t ?tape|cardboard|fabric|concrete|torn|rip(ped)?|folds?|stickers? ?texture"),
    ("Mockups and clothes", "Mockup", r"mock ?ups?|hood(ie|y)s?|t ?-?shirts?|shirts?|jackets?|cloth(es|ing)|apparel|denim|sneakers?|shoes?|caps?|hats?|dress(es)?"),
    ("Arrows and lines", "Arrow", r"arrows?|lines?|underlines?|pointers?|cursors?|circle drawn|highlights?|forward|backward|back|next"),
    ("Home and tools", "Home", r"houses?|homes?|roof\w*|shingles?|ladders?|hammers?|tools?|paint ?(roller|kit|brush)|roll brush|brush|bucket|axe|moving (truck|box|tote)|open box|real estate|furniture|keys?|lock|scissors|trash can|bulbs?"),
    ("Money and business", "Money", r"money|dollars?|coins?|cash|euros?|pounds?|yuan|rupees?|bank|wallet|credit cards?|sales?|sold|price\w*|free estimate|discounts?|offers?|estimate|business|charts?|graphs?|analytics|savings?|invoice|calculator|book today|call now|safe|bag"),
    ("Emojis and faces", "Emoji", r"emojis?|smileys?|faces?|reactions?|thumbs? ?(up|down)|hearts?|wow|laugh\w*|memes?"),
    ("People and characters", "Character", r"characters?|people|persons?|m[ae]n|wom[ae]n|girls?|boys?|kids?|hands?|faceless|business ?m[ae]n|crowd|family|model|avatar|cartoons?|working|waving|exhausted"),
    ("Animals", "Animal", r"animals?|dogs?|cats?|birds?|fish|horses?|lions?|butterfl(y|ies)|insects?|pets?"),
    ("Food and drinks", "Food", r"foods?|burgers?|pizza|coffee|tea( cup)?|cup|drinks?|fruits?|cakes?|restaurant|takeaway"),
    ("Nature", "Nature", r"nature|le(af|aves)|flowers?|floral|trees?|plants?|mountains?|ocean|sea|beach|forest|water|waterfall|sky|sunsets?"),
    ("Space", "Space", r"space|galax(y|ies)|planets?|earth|nebula|rocket|astronauts?"),
    ("Travel and vehicles", "Travel", r"cars?|trucks?|planes?|airplanes?|bikes?|vehicles?|travel|maps?|city|cities|streets?|location|pin|flags?|drone"),
    ("Holidays and events", "Event", r"christmas|xmas|halloween|easter|valentines?|new year|wedding|birthday|party|gifts?|thanksgiving"),
    ("Sports and games", "Game", r"sports?|football|soccer|basketball|gym|dumbbell|gam(e|es|ing)|trophy|medal|crown|target|puzzle"),
    ("Checks, signs and numbers", "Sign", r"check ?marks?|ticks?|cross ?marks?|warnings?|question ?marks?|numbers?|steps?|badges?|labels?|new|before|after|plus|shield|star|five stars|speech bubble"),
    ("Tech and devices", "Tech", r"phones?|mobile|laptops?|computers?|screens?|cameras?|headphones?|mic|microphones?|megaphone|wifi|hud|cyber\w*|matrix|code|robots?|interface|ui|settings?|battery|play|pause|toggle|video camera"),
    ("Frames and borders", "Frame", r"frames?|borders?|polaroids?"),
    ("Shapes and patterns", "Shape", r"shapes?|abstracts?|geometr\w*|gradients?|patterns?|waves?|dots?|stripes?|grids?|circles?|squares?|rectangles?|3d zoom|liquid|blobs?|loops?"),
    ("Logos", "Logo", r"logos?|brands?"),
    ("Icons", "Icon", r"icons?|system solid|3d|files?|folders?|mail|chat\w*|clocks?|calendars?|bell|pencil|notebook")]
SOUND = [
    ("Glitch and digital", "Glitch", r"glitch\w*|digital|static|beeps?|robot|computer|interface|ui|error|scan"),
    ("Whooshes and swipes", "Whoosh", r"w?hoo?sh(es)?|swoo?sh(es)?|swish(es)?|swipes?|transitions?|fly ?by|air"),
    ("Risers and drops", "Riser", r"risers?|rise|build ?ups?|bass ?drops?|drops?|down ?lifters?|up ?lifters?|suspense|tension"),
    ("Hits and booms", "Hit", r"hits?|booms?|impacts?|slams?|punch(es)?|bang|thud|braam|explosions?|drums?|heartbeat|gun\w*|shots?"),
    ("Clicks and pops", "Click", r"clicks?|pops?|taps?|bubbles?|mouse|keys?|keyboard|typing|type ?writer|switch|snap|camera|shutter|tape stop"),
    ("Bells and alerts", "Bell", r"bells?|dings?|chimes?|notif\w*|message|alerts?|doorbells?|ring\w*|sparkles?|magic|success|coins?|cash|register|money"),
    ("Weather and nature", "Nature sound", r"rain|thunder|wind|water|ocean|birds?|forest|fire|nature|storm|ambien\w*"),
    ("People and crowds", "Voice", r"applause|claps?|crowd|laugh\w*|cheer\w*|voices?|scream\w*|gasp|breath\w*|memes?"),
    ("Home and tools", "Tool sound", r"hammer|door|knock|drill|saw|packing|box|clock|ticking|foot ?steps?|paper|car|engine|horn")]
MUSIC = [
    ("Calm", "Calm music", r"calm|relax\w*|piano|ambient|soft|chill\w*|lo ?-?fi|sleep|meditation|acoustic|sad|emotional"),
    ("Upbeat", "Upbeat music", r"upbeat|happy|fun\w*|energetic|dance|party|pop|house|edm|retro"),
    ("Cinematic", "Cinematic music", r"cinematic|epic|trailer|dramatic|orchestra\w*|suspense|dark|spook\w*|horror|phonk"),
    ("Hip hop and beats", "Beat", r"hip ?hop|rap|trap|beats?|drill|type beat|instrumental")]
LOOKS = [
    ("Black and white", "Black and white look", r"black and white|b ?& ?w|bw|mono\w*|noir"), ("Warm", "Warm look", r"warm|golden|orange|sunset|autumn|teal"),
    ("Cool", "Cool look", r"cool|cold|blue|winter|night"), ("Film and vintage", "Film look", r"film|vintage|retro|old|faded?|matte|kodak|fuji"),
    ("Dark and moody", "Moody look", r"dark|moody|horror|drama\w*"), ("Clean and bright", "Bright look", r"clean|bright|fresh|natural|wedding")]
SETS = {"sfx": SOUND, "music": MUSIC, "look": LOOKS}
READY = {k: [(t, one, re.compile(rf"(?<![a-z0-9])(?:{r})(?![a-z])")) for t, one, r in v] for k, v in (("", PICTURE), ("sfx", SOUND), ("music", MUSIC), ("look", LOOKS))}
# parts of a name that tell nobody anything
JUNK = re.compile(r"(?i)\b(preview|footagecrate|tmp|temp|copy of|copy|final|download(ed)?|y2mate(\.com)?|ssyoutube(\.com)?|savefrom(\.net)?|www\.\S+|\S+\.(com|net|org|io|app|pro|cc)\b|by ninja [\d.]+|thumbnailsplus|pngtree|pngwing|freepik|vecteezy|videohive|envato|\d{2,4} ?kbps|\d{3,4} ?[x×] ?\d{3,4}|(480|720|1080|1440|2160) ?p|\d{2,3} ?fps|[24]k|u?hd|free download|no ?copyright( music| video)?|official (video|audio)|hq|\d{4}-\d{2}-\d{2}[-\d]*( ?utc)?|\d{8}t\d{6}z(-\d+)?)\b")
GENERIC = re.compile(r"(?i)\b(music|musics|free|gb|mb|overlays?|stuff|assets?|files?|sounds?|effects?|fx|stickers?|bundles?|mega|ultimate|editing|edits?|and|project|focus|more|photos?|pictures?|videos?|clips?|backgrounds?|elements?|packs?|collection|starter|best|new|for|editors?)\b")
PLAIN = re.compile(r"(?i)\b(img|dsc[fn]?|vid|mvi|pxl|mlt|vpp|image|photo|picture|pic|untitled|screenshot|screen shot|asset|file|layer|element|clip|video|sfx|sound|audio|track|comp|composition|sequence|new project|project|whatsapp|export|render|output|part|pack|no|nr|a|b|c|the)\b")
GLUE = [(re.compile(r"(?i)film ?burn"), "film burn "), (re.compile(r"(?i)light ?leak"), "light leak "), (re.compile(r"(?i)\blight tr\b"), "light transition"), (re.compile(r"(?i)burn +s\b"), "burns"), (re.compile(r"(?i)leak +s\b"), "leaks"), (re.compile(r"(?i)\bductape\b"), "duct tape")]


def words(s):
    """A file name as separate words: no underscores, dashes or words stuck together."""
    s = re.sub(r"(?<=[a-z])(?=[A-Z][a-z])", " ", str(s or ""))
    s = re.sub(r"[_]+|(?<=\w)-(?=\w)|%20|\+", " ", s)
    for r, w in GLUE:
        s = r.sub(w, s)
    return re.sub(r"\s+", " ", s).strip()


def code(m):
    """Drops the 11-letter video code that download sites leave at the end of a name."""
    c = m[1].replace(" ", "")
    return " " if re.search(r"[a-z]", c) and re.search(r"[A-Z]", c) and (re.search(r"\d", c) or re.search(r"[a-z][A-Z]", c)) else m[0]


def clean(name, quiet=True):
    s = re.sub(r"\[[0-9A-Fa-f]{6,}\]", " ", str(name).replace("_", " "))  # [0F04F58]
    s, n = re.subn(r" +(y8 +)?(128|140|160|192|250|251|320)$", "", s)
    if n:
        s = re.sub(r" ((?=.{11}$)[\w-]+(?: [\w-]+)?)$", code, s)
    s = JUNK.sub(" ", words(s))
    s = re.sub(r"\(\s*(\d*)\s*\)|\[\s*0*(\d*)\s*\]", lambda m: " " + (m[1] or m[2] or "") + " ", s)
    s = re.sub(r"\b0+(?=\d)", "", s)
    s = re.sub(r"^\s*\d{1,3} ?[.)-] +(?=[A-Za-z])", "", s)  # "48. Phone"
    s = re.sub(r"(?i)^system solid \d+ ", "", s)
    s = re.sub(r"\s+([,.])", r"\1", re.sub(r"\s+", " ", s)).strip(" -_.,~#")
    if quiet:  # no shouting: "SOFT" becomes "soft", short ones like "VHS" stay
        s = re.sub(r"\b[A-Z]{4,}\b", lambda m: m[0].lower(), s)
    return s[:1].upper() + s[1:]


def says(s):
    """True when a name tells what the thing is, and isn't only a number or "IMG"."""
    n = len(re.sub(r"[\W\d_]+", "", PLAIN.sub(" ", s)))
    return n >= 3 or n == 2 and not re.search(r"\d", s)


@lru_cache(20_000)
def find(kind, s):
    s = words(s).lower()
    return next(((t, one) for t, one, r in READY[kind if kind in SETS else ""] if r.search(s)), None)


@lru_cache(200_000)
def work(name, group, where, kind):
    """(clean name, topic) for one asset."""
    other = "Other " + KIND.get(kind, "files").lower()
    if group == STARTER:
        t = find(kind, name)
        return name, t[0] if t else "Icons" if kind == "sticker" else other
    pack = clean(re.sub(r"\(\d+\)\s*$", "", group))
    own = says(GENERIC.sub(" ", pack))
    n = clean(name, kind != "music")
    good = says(n)
    t = (find(kind, name) if good else None) or find(kind, where.split("/")[-1]) or find(kind, group) or find(kind, where)
    topic = t[0] if t else pack if own else other
    if not good:
        num = re.findall(r"\d+", n)
        n = (t[1] if t else pack if own else KIND.get(kind, "Files")[:-1] if kind != "music" else "Music") + (f" {int(num[-1][-6:])}" if num else "")
    return n[:80].strip(), topic[:60]


def dress(a):
    """The asset as people see it. The notes on the disk are not changed."""
    if not a.get("shelf"):
        return a
    raw = a.get("raw") or a.get("name") or ""
    n, t = work(raw, a.get("group") or "", a.get("where") or "", a["shelf"])
    a = {**a, "name": a.get("title") or n, "topic": a.get("sort") or t, "raw": raw}
    a.pop("where", None)
    return a
