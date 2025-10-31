import express from "express";
import { eq, and } from "drizzle-orm";
import { clips, jobs } from "../../shared/schema.ts";
import { db } from "../../shared/db.ts";
import { requireAuth } from "../../utils/authmiddleware.ts";
import {
  analyzeVideoWithGemini2,
  generateClipsFromGemini,
} from "../apis/gemini.ts";
import { getSignedVideoUrl } from "../utils/getSignedUrl.ts";

const router = express.Router();

/**
 * ✅ Create a new job (requires auth)
 * - Automatically attaches userId from JWT
 */
router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const newJob = { ...req.body, userId };

    const [insertedJob] = await db.insert(jobs).values(newJob).returning();

    res.status(201).json(insertedJob);
  } catch (error: any) {
    console.error("Error creating job:", error);
    res
      .status(500)
      .json({ error: "Failed to create job", details: error.message });
  }
});

/**
 * ✅ Get all jobs for the authenticated user
 */
router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const allJobs = await db.select().from(jobs).where(eq(jobs.userId, userId));
    res.json(allJobs);
  } catch (error: any) {
    console.error("Error fetching jobs:", error);
    res
      .status(500)
      .json({ error: "Failed to fetch jobs", details: error.message });
  }
});

/**
 * ✅ Get a specific job (only if it belongs to the user)
 */
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const jobId = req.params.id;

    const [job] = await db
      .select()
      .from(jobs)
      .where(and(eq(jobs.id, jobId), eq(jobs.userId, Number(userId))));

    if (!job) return res.status(404).json({ error: "Job not found" });

    res.json(job);
  } catch (error: any) {
    console.error("Error fetching job:", error);
    res
      .status(500)
      .json({ error: "Failed to fetch job", details: error.message });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const jobId = req.params.id;
    const updates = req.body;

    const [updatedJob] = await db
      .update(jobs)
      .set(updates)
      .where(and(eq(jobs.id, jobId), eq(jobs.userId, Number(userId))))
      .returning();

    if (!updatedJob) return res.status(404).json({ error: "Job not found" });

    res.json(updatedJob);
  } catch (error: any) {
    console.error("Error updating job:", error);
    res
      .status(500)
      .json({ error: "Failed to update job", details: error.message });
  }
});

/**
 * ✅ Delete a job (only if it belongs to the user)
 */
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const jobId = req.params.id;

    const [deletedJob] = await db
      .delete(jobs)
      .where(and(eq(jobs.id, jobId), eq(jobs.userId, Number(userId))))
      .returning();

    if (!deletedJob)
      return res.status(404).json({ error: "Job not found or not yours" });

    res.json({ message: "Job deleted successfully", deletedJob });
  } catch (error: any) {
    console.error("Error deleting job:", error);
    res
      .status(500)
      .json({ error: "Failed to delete job", details: error.message });
  }
});

// router.post("/:id/start", requireAuth, async (req, res) => {
//   const userId = req.user?.userId;
//   const jobId = String(req.params.id);

//   try {
//     // 1️⃣ Validate job ownership
//     const [job] = await db
//       .select()
//       .from(jobs)
//       .where(and(eq(jobs.id, jobId), eq(jobs.userId, Number(userId))));

//     if (!job)
//       return res.status(404).json({ error: "Job not found or not yours" });

//     await db
//       .update(jobs)
//       .set({ status: "processing", progress: 0 })
//       .where(eq(jobs.id, jobId));

//     console.log("🎧 Starting transcription for:", job.videoUrl);
//     const transcript = await transcribeFile(job.videoUrl, true);
//     await db.update(jobs).set({ progress: 40 }).where(eq(jobs.id, jobId));

//     console.log("🎬 Generating clips from transcript...");
//     const generatedClips = await generateClips(transcript, {
//       number_clips: Number(job.clipsPerVideo),
//       prompt: job.aiInstructions,
//       range: [Number(job.clipLengthMin), Number(job.clipLengthMax)],
//       userId: userId,
//       variations: job.variationsPerClip,
//       videoPath: job.videoUrl,
//       jobId: job.id
//     });
//     await db.update(jobs).set({ progress: 80 }).where(eq(jobs.id, jobId));

//     // 6️⃣ Mark job completed
//     await db
//       .update(jobs)
//       .set({
//         status: "completed",
//         progress: 100,
//         clipsGenerated: generatedClips?.clips.length
//       })
//       .where(eq(jobs.id, jobId));

//     console.log("✅ Job completed:", jobId);
//     res.json({
//       message: "Job processed successfully",
//       clips: generatedClips?.clips,
//     });
//   } catch (error: any) {
//     console.error("❌ Error processing job:", error);
//     await db.update(jobs).set({ status: "failed" }).where(eq(jobs.id, jobId));
//     res
//       .status(500)
//       .json({ error: "Job processing failed", details: error.message });
//   }
// });

router.post("/new/:id/start", requireAuth, async (req, res) => {
  const userId = req.user?.userId;
  const jobId = String(req.params.id);

  try {
    // 1️⃣ Fetch job and verify ownership
    const [job] = await db
      .select()
      .from(jobs)
      .where(and(eq(jobs.id, jobId), eq(jobs.userId, Number(userId))));

    if (!job) {
      return res.status(404).json({ error: "Job not found or not yours" });
    }

    // 2️⃣ Mark job as processing
    await db
      .update(jobs)
      .set({ status: "processing", progress: 0 })
      .where(eq(jobs.id, jobId));

    // 3️⃣ Get a signed Supabase video URL (temporary)
    const signedUrl = await getSignedVideoUrl(job.videoUrl);
    console.log("🎥 Got signed URL from Supabase:", signedUrl);

    // 4️⃣ Analyze video with Gemini
    console.log("🎬 Analyzing with Gemini...");
    const geminiData = await analyzeVideoWithGemini2(signedUrl, {
      prompt: job.aiInstructions,
      range: [Number(job.clipLengthMin), Number(job.clipLengthMax)],
      number_clips: Number(job.clipsPerVideo),
      variations: Number(job.variationsPerClip),
    });

    await db.update(jobs).set({ progress: 40 }).where(eq(jobs.id, jobId));

    // 5️⃣ Generate video clips from Gemini data
    console.log("✂️ Generating clips...");
    const generated = await generateClipsFromGemini(geminiData, signedUrl, {
      userId: userId as number,
      jobId,
    });

    // 6️⃣ Update final job info
    await db
      .update(jobs)
      .set({
        status: "completed",
        progress: 100,
        clipsGenerated: generated.clips.length,
      })
      .where(eq(jobs.id, jobId));

    res.json({ success: true, clips: generated.clips });
  } catch (err: any) {
    console.error("❌ Error processing job:", err);
    await db.update(jobs).set({ status: "failed" }).where(eq(jobs.id, jobId));

    res.status(500).json({ error: "Job failed", details: err.message });
  }
});

export default router;
