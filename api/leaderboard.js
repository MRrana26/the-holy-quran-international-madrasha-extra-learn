import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "english_quiz_game";
const collectionName = "students_leaderboard";

const MAX_LEVELS = 12;
const MAX_LEVEL_SCORE = 100; // 10 প্রশ্ন × 10 পয়েন্ট
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

let cachedClient = null;
let cachedDb = null;

async function connectToDatabase() {
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set.");
  }
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);
  cachedClient = client;
  cachedDb = db;
  return { client, db };
}

function sanitizeScores(input) {
  const out = {};
  if (!input || typeof input !== "object") return out;
  for (let lvl = 1; lvl <= MAX_LEVELS; lvl++) {
    const val = Math.floor(Number(input[lvl]));
    if (Number.isFinite(val) && val > 0) {
      out[lvl] = Math.min(val, MAX_LEVEL_SCORE);
    }
  }
  return out;
}

function sanitizeDaily(input) {
  const out = {};
  if (!input || typeof input !== "object") return out;
  Object.entries(input).forEach(([day, levels]) => {
    if (!DATE_RE.test(day) || !Array.isArray(levels)) return;
    const valid = [...new Set(levels.map(Number))].filter(
      (n) => Number.isInteger(n) && n >= 1 && n <= MAX_LEVELS
    );
    if (valid.length) out[day] = valid;
  });
  return out;
}

async function getLeaderboard(collection) {
  return collection
    .find({}, { projection: { _id: 0, levelBestScores: 0, dailyActivity: 0 } })
    .sort({ totalScore: -1, completedLevels: -1, updatedAt: -1 })
    .limit(50)
    .toArray();
}

async function getMe(collection, studentId) {
  if (!studentId) return null;
  return collection.findOne(
    { studentId: String(studentId) },
    { projection: { _id: 0 } }
  );
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    const { db } = await connectToDatabase();
    const collection = db.collection(collectionName);

    if (req.method === "GET") {
      const leaderboard = await getLeaderboard(collection);
      const me = await getMe(collection, req.query?.studentId);
      return res.status(200).json({ ok: true, leaderboard, me });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const { studentId, name, age, className, levelBestScores, dailyActivity } = body;

      if (!studentId || !name) {
        return res.status(400).json({ ok: false, error: "studentId and name are required." });
      }

      const id = String(studentId);
      const existing = await collection.findOne({ studentId: id });

      // স্কোর মার্জ: প্রতি লেভেলে আগের ও নতুনের মধ্যে বেশিটা রাখা হয়
      const incoming = sanitizeScores(levelBestScores);
      const previous = sanitizeScores(existing?.levelBestScores);
      const mergedScores = {};
      for (let lvl = 1; lvl <= MAX_LEVELS; lvl++) {
        const best = Math.max(incoming[lvl] || 0, previous[lvl] || 0);
        if (best > 0) mergedScores[lvl] = best;
      }

      // dailyActivity মার্জ (union)
      const incomingDaily = sanitizeDaily(dailyActivity);
      const previousDaily = sanitizeDaily(existing?.dailyActivity);
      const mergedDaily = { ...previousDaily };
      Object.entries(incomingDaily).forEach(([day, levels]) => {
        mergedDaily[day] = [...new Set([...(mergedDaily[day] || []), ...levels])];
      });

      // সার্ভার নিজে হিসাব করে, ক্লায়েন্টের totalScore বিশ্বাস করে না
      const totalScore = Object.values(mergedScores).reduce((a, b) => a + b, 0);
      const completedLevels = Object.keys(mergedScores).length;
      const now = new Date().toISOString();

      await collection.updateOne(
        { studentId: id },
        {
          $set: {
            studentId: id,
            name: String(name).trim().slice(0, 60),
            age: Number(age) || 0,
            className: String(className || "").trim().slice(0, 40),
            totalScore,
            completedLevels,
            levelBestScores: mergedScores,
            dailyActivity: mergedDaily,
            updatedAt: now
          },
          $setOnInsert: { createdAt: now }
        },
        { upsert: true }
      );

      const leaderboard = await getLeaderboard(collection);
      const me = await getMe(collection, id);
      return res.status(200).json({ ok: true, leaderboard, me });
    }

    return res.status(405).json({ ok: false, error: "Method not allowed" });
  } catch (err) {
    console.error("Leaderboard API error:", err);
    return res.status(500).json({ ok: false, error: "Database connection failed" });
  }
}