// Standardizes "About this event" credits on all Community Moments albums.
// Updates existing docs only (never creates). Backs up prior values first.
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync, writeFileSync } from "fs";
const env = readFileSync("../web/.env.local", "utf8").split("\n");
const getEnv = k => env.find(l => l.startsWith(k + "="))?.slice(k.length + 1).trim();
initializeApp({ credential: cert(JSON.parse(getEnv("GOOGLE_APPLICATION_CREDENTIALS_JSON"))) });
const db = getFirestore();

const AA = "ALL ACCESS WINNIPEG";
const BAR_RED_SEA = "Bar Red Sea · 268 Portage Avenue";
const row = (label, value) => (value ? { label, value } : null);
const credits = (...rows) => rows.filter(Boolean);

const RBN_ABOUT = "Capturing entertainment, social connections and Winnipeg's nightlife culture.";
const POPS_TITLE_FIX = t => t.replace(/P0PS/g, "P0P$");

const updates = {
  "krissmuss-and-khaos": {
    credits: credits(
      row("Presented by", "Cammy Don"),
      row("Invited by", "Cammy Don"),
      row("Venue", BAR_RED_SEA),
      row("Theme", "Red & Black Affair"),
      row("Hosts", "NuhMannaz, Alia Ross & King Dior"),
      row("Music", "OB Khalibah, DJ Maxxx & DJ F.M"),
      row("Media coverage", AA),
    ),
  },
  vuaqAormAvtxVjTm0xiv: {
    aboutText:
      "ALL ACCESS WINNIPEG pulled up to ADULTING IS SCARY by @apt300_, bringing the city together through Afrobeats, Dancehall & Amapiano.\n\nSpecial appreciation to DJ Riski and APT 300 for their invitation and hospitality.",
    address: "260 St. Mary's Road",
    credits: credits(
      row("Presented by", "APT 300 (@apt300_)"),
      row("Invited by", "APT 300 through DJ Riski"),
      row("Location", "260 St. Mary's Road"),
      row("Theme", "Halloween Edition"),
      row("Media coverage", AA),
    ),
  },
  hOK43bha5jGuBXG0uspB: {
    aboutText: "An evening celebrating friendship, music, culture and community.",
    venue: "Bar Red Sea",
    address: "268 Portage Avenue",
    location: "Bar Red Sea, Winnipeg",
    presentedBy: "DJ LANKZ & Friends",
    credits: credits(
      row("Presented by", "DJ LANKZ & Friends"),
      row("Invited by", "DJ LANKZ"),
      row("Venue", BAR_RED_SEA),
      row("Music", "DJ LANKZ"),
      row("Media coverage", AA),
    ),
  },
  "ventura-2-all-black-dan-lankz-2026": {
    aboutText: "A nightlife experience celebrating music, fashion and entertainment.",
    venue: "Savanna",
    theme: "All Black Affair",
    credits: credits(
      row("Hosted by", "DAN, DJ LANKZ & Friends"),
      row("Venue", "Savanna"),
      row("Theme", "All Black Affair"),
      row("Media coverage", AA),
    ),
  },
  "casa-blanca-dj-lankz-and-friends": {
    aboutText: "An all-white nightlife experience featuring music, entertainment and DJ LANKZ's performance.",
    venue: "Savanna",
    theme: "All White Party",
    credits: credits(
      row("Hosted by", "DAN, DJ LANKZ & Friends"),
      row("Venue", "Savanna"),
      row("Theme", "All White Party"),
      row("Access", "Invited media coverage"),
      row("Media coverage", AA),
    ),
  },
  "konfam-rocafiesta-photoshoot-2026": {
    aboutText:
      "Behind-the-scenes photography and promotional content supporting ROCAFIESTA, featuring KONFAM.",
    credits: credits(
      row("Project", "ROCAFIESTA"),
      row("Featured artist", "KONFAM"),
      row("Media coverage", AA),
    ),
  },
  jjpYTmkzf1pz0ngILMS4: {
    aboutText:
      "Festival coverage capturing live performances, entertainment and the festival atmosphere.",
    credits: credits(
      row("Presented by", "Social House Entertainment"),
      row("Venue", "Blue Cross Park"),
      row("Access", "Media pass"),
      row("Media coverage", AA),
    ),
  },
  "sea-bears-first-ever-home-playoff-win": {
    aboutText:
      "Following our courtside launch, ALL ACCESS WINNIPEG was invited back to capture the team's historic first home playoff victory.",
    address: "300 Portage Avenue",
    credits: credits(
      row("Organization", "Winnipeg Sea Bears"),
      row("Venue", "Canada Life Centre · 300 Portage Avenue"),
      row("Access", "Invited media coverage"),
      row("Media coverage", AA),
    ),
  },
  "rbn-soul-bandit-mavo-part-1": {
    aboutText:
      "Celebrating local and international talent through live music and community engagement.",
    credits: credits(
      row("Featured artists", "P0P$, KONFAM & MAVO"),
      row("Venue", "City Oasis Hall"),
      row("Media coverage", AA),
    ),
  },
  "rbn-soul-bandit-mavo-part-2": {
    aboutText:
      "Celebrating local and international talent through live music and community engagement.",
    credits: credits(
      row("Featured artists", "P0P$, KONFAM & MAVO"),
      row("Venue", "City Oasis Hall"),
      row("Media coverage", AA),
    ),
  },
  "community-spotlight-pops-young-jonn": {
    retitle: true,
    aboutText:
      "Supporting local talent and documenting P0P$ performing alongside an internationally recognized Afrobeats artist.",
    location: "Winnipeg, MB",
    credits: credits(
      row("Headliner", "Young Jonn"),
      row("Supporting artist", "P0P$"),
      row("Location", "Winnipeg, MB"),
      row("Media coverage", AA),
    ),
  },
  "community-spotlight-pops-fola": {
    retitle: true,
    aboutText:
      "ALL ACCESS WINNIPEG members attended to support one of our own, P0P$, as he opened for FOLA.",
    credits: credits(
      row("Headliner", "FOLA"),
      row("Supporting artist", "P0P$"),
      row("Location", "Winnipeg, MB"),
      row("Media coverage", AA),
    ),
  },
  KONI3S5pjY03zc6GqSdB: {
    aboutText: `${RBN_ABOUT} RBN opened for Nhance on his Romantic Monsta Canada Tour.`,
    credits: credits(
      row("Featured", "RBN"),
      row("Location", "Winnipeg, MB"),
      row("Media coverage", AA),
    ),
  },
  "community-spotlight-rbn-no11-opening-night": {
    aboutText: `${RBN_ABOUT} RBN hit the stage at NO11.`,
    location: "Winnipeg, MB",
    credits: credits(
      row("Featured", "RBN"),
      row("Location", "Winnipeg, MB"),
      row("Media coverage", AA),
    ),
  },
};

const backup = {};
for (const [id, patch] of Object.entries(updates)) {
  const ref = db.collection("memoryAlbums").doc(id);
  const snap = await ref.get();
  if (!snap.exists) { console.log("MISSING (skipped, not created):", id); continue; }
  const prev = snap.data();
  backup[id] = prev;
  const { retitle, ...fields } = patch;
  if (retitle && prev.title) fields.title = POPS_TITLE_FIX(prev.title);
  await ref.update(fields);
  console.log("updated", id, fields.title ? `(title → ${fields.title})` : "");
}
writeFileSync("community-credits-backup.json", JSON.stringify(backup, null, 2));
console.log("backup written: community-credits-backup.json");
