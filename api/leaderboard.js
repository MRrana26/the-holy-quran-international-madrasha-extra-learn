import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "english_quiz_game";
const collectionName = "students_leaderboard";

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
      const leaderboard = await collection
        .find({})
        .sort({ totalScore: -1, completedLevels: -1, updatedAt: -1 })
        .limit(50)
        .toArray();

      return res.status(200).json({ ok: true, leaderboard });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const {
        studentId,
        name,
        age,
        className,
        totalScore,
        completedLevels,
        levelBestScores
      } = body;

      if (!studentId || !name) {
        return res.status(400).json({ ok: false, error: "studentId and name are required." });
      }

      const now = new Date().toISOString();
      const numericScore = Number(totalScore) || 0;
      const numericCompleted = Number(completedLevels) || 0;

      await collection.updateOne(
        { studentId },
        {
          $set: {
            studentId,
            name: String(name).trim(),
            age: Number(age) || 0,
            className: String(className || "").trim(),
            totalScore: numericScore,
            completedLevels: numericCompleted,
            levelBestScores: levelBestScores || {},
            updatedAt: now
          },
          $setOnInsert: {
            createdAt: now
          }
        },
        { upsert: true }
      );

      const leaderboard = await collection
        .find({})
        .sort({ totalScore: -1, completedLevels: -1, updatedAt: -1 })
        .limit(50)
        .toArray();

      return res.status(200).json({ ok: true, leaderboard });
    }

    return res.status(405).json({ ok: false, error: "Method not allowed" });
  } catch (err) {
    console.error("Leaderboard API error:", err);
    return res.status(500).json({
      ok: false,
      error: "Database connection failed",
      details: err.message
    });
  }
}