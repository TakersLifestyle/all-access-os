import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { readFileSync, readdirSync } from "fs";
import { join, extname, basename } from "path";

const env = readFileSync("../web/.env.local", "utf8").split("\n");
const getEnv = k => env.find(l => l.startsWith(k + "="))?.slice(k.length + 1).trim();
initializeApp({
  credential: cert(JSON.parse(getEnv("GOOGLE_APPLICATION_CREDENTIALS_JSON"))),
  storageBucket: "studio-4850154113-14e56.firebasestorage.app",
});
const db = getFirestore();
const bucket = getStorage().bucket();

const ALBUM_ID = "krissmuss-and-khaos";
const PHOTOS_DIR = "C:\\Users\\TakersLifestyle\\Downloads\\Cammy Don Presents Krissmuss & Khaos";
const FLYER_PATH = process.argv[2]; // optional: path to the original flyer
const CONCURRENCY = 5;

const mime = ext => (ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg");
const publicUrl = p => `https://storage.googleapis.com/${bucket.name}/${encodeURIComponent(p).replace(/%2F/g, "/")}`;

async function putFile(localPath, storagePath) {
  const ref = bucket.file(storagePath);
  await ref.save(readFileSync(localPath), { metadata: { contentType: mime(extname(localPath).toLowerCase()) }, resumable: false });
  await ref.makePublic();
  return publicUrl(storagePath);
}

const albumRef = db.collection("memoryAlbums").doc(ALBUM_ID);
const existing = await albumRef.get();
if (!existing.exists) {
  await albumRef.set({
    title: "KRISSMUSS & KHAOS",
    subtitle: "A Sinners’ Krissmuss",
    slug: ALBUM_ID,
    eventDate: "2026-12-18",
    location: "Bar Red Sea, Winnipeg",
    venue: "Bar Red Sea",
    address: "268 Portage Avenue, Winnipeg, Manitoba",
    theme: "Red & Black Affair",
    presentedBy: "Cammy Don",
    mediaCoverage: "ALL ACCESS WINNIPEG (invited media coverage)",
    hosts: ["NuhMannaz", "Alia Ross", "King Dior"],
    djs: ["OB Khalibah", "DJ Maxxx", "DJ F.M"],
    category: "Community Spotlight",
    description: "A festive red and black affair presented by Cammy Don at Bar Red Sea, captured by ALL ACCESS WINNIPEG.",
    aboutText:
      "ALL ACCESS WINNIPEG was invited by Cammy Don as he presented KRISSMUSS & KHAOS — A Sinners’ Krissmuss, a festive red and black affair celebrating Winnipeg’s vibrant nightlife community.\n\nAn evening of music, entertainment, fashion and community, bringing people together to celebrate the festive season.\n\nAt ALL ACCESS WINNIPEG, it’s not always about hosting our own events. Sometimes, it’s about showing up, supporting local talent, celebrating our community and capturing unforgettable moments together.\n\nSpecial thanks to Cammy Don for inviting us and allowing our team to capture the experience.",
    seoTitle: "KRISSMUSS & KHAOS 2026 | Community Moments | ALL ACCESS WINNIPEG",
    seoDescription:
      "Explore moments from KRISSMUSS & KHAOS — A Sinners’ Krissmuss, presented by Cammy Don at Bar Red Sea on December 18, 2026, captured by ALL ACCESS WINNIPEG.",
    status: "draft",
    photoCount: 0,
    videoCount: 0,
    creatorCount: 0,
    attendeeCount: 0,
    isFeatured: false,
    coverImageUrl: "",
    coverStoragePath: "",
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  console.log(`Created album ${ALBUM_ID} (draft)`);
}

// Already-uploaded filenames, so the script can be re-run safely
const have = new Set(
  (await db.collection("memoryMedia").where("albumId", "==", ALBUM_ID).get()).docs
    .map(d => basename(d.data().storagePath ?? "").replace(/^\d+_\d+_/, ""))
);

const files = readdirSync(PHOTOS_DIR)
  .filter(f => [".jpg", ".jpeg"].includes(extname(f).toLowerCase()))
  .sort()
  .filter(f => !have.has(f));
console.log(`${files.length} photos to upload (${have.size} already in album)`);

let uploaded = 0, failed = 0, firstPhoto = null;
const ts = Date.now();

async function uploadOne(f, i) {
  const storagePath = `memories/${ALBUM_ID}/photos/${ts}_${String(i).padStart(4, "0")}_${f}`;
  try {
    const url = await putFile(join(PHOTOS_DIR, f), storagePath);
    await db.collection("memoryMedia").add({
      albumId: ALBUM_ID, type: "photo", url, storagePath, caption: "",
      isPinned: false, isFeatured: false, downloadEnabled: true,
      likesCount: 0, commentsCount: 0, uploadedBy: "admin", uploadedByName: "Admin",
      createdAt: FieldValue.serverTimestamp(), likedBy: [],
    });
    if (!firstPhoto) firstPhoto = { url, storagePath };
    uploaded++;
    process.stdout.write(`\r${uploaded}/${files.length} uploaded (${failed} failed)`);
  } catch (e) {
    failed++;
    console.error(`\nFailed: ${f} — ${e.message}`);
  }
}

for (let i = 0; i < files.length; i += CONCURRENCY) {
  await Promise.all(files.slice(i, i + CONCURRENCY).map((f, j) => uploadOne(f, i + j)));
}

const update = { photoCount: FieldValue.increment(uploaded), status: "active", updatedAt: FieldValue.serverTimestamp() };
if (FLYER_PATH) {
  const flyerPath = `memories/${ALBUM_ID}/cover/flyer${extname(FLYER_PATH).toLowerCase()}`;
  update.coverImageUrl = await putFile(FLYER_PATH, flyerPath);
  update.coverStoragePath = flyerPath;
  console.log("\nCover set to flyer");
} else if ((await albumRef.get()).data().coverStoragePath === "" && firstPhoto) {
  update.coverImageUrl = firstPhoto.url;
  update.coverStoragePath = firstPhoto.storagePath;
  console.log("\nNo flyer given — temporary cover set to first photo");
}
await albumRef.update(update);

console.log(`\nDone: ${uploaded} uploaded, ${failed} failed`);
console.log(`https://allaccesswinnipeg.ca/community-moments/${ALBUM_ID}`);
