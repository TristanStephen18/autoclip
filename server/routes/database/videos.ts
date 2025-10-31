import express from "express";
import { eq, and } from "drizzle-orm";
import { videos } from "../../shared/schema.ts";
import { db } from "../../shared/db.ts";
import { requireAuth } from "../../utils/authmiddleware.ts";

interface CreateVideoInput {
  userId: number;
  videoName: string;
  videoUrl: string;
}

interface CreatedVideo {
  videoId: number;
  userId: number;
  videoName: string;
  videoUrl: string;
  uploadedAt: Date;
}

const router = express.Router();

// export 

export async function insertVideo(input: CreateVideoInput): Promise<CreatedVideo> {
  try {
    const newVideo = {
      userId: input.userId,
      videoName: input.videoName,
      videoUrl: input.videoUrl,
    };

    const [insertedVideo] = await db.insert(videos).values(newVideo).returning();

    if (!insertedVideo) {
      throw new Error("Failed to insert video");
    }

    return insertedVideo;
  } catch (error: any) {
    console.error("Error creating video:", error);
    throw new Error(`Failed to create video: ${error.message}`);
  }
}

router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const allVideos = await db.select().from(videos).where(eq(videos.userId, Number(userId)));
    res.json(allVideos);
  } catch (error: any) {
    console.error("Error fetching videos:", error);
    res.status(500).json({ error: "Failed to fetch videos", details: error.message });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const videoId = Number(req.params.id);

    const [video] = await db
      .select()
      .from(videos)
      .where(and(eq(videos.videoId, videoId), eq(videos.userId, Number(userId))));

    if (!video) return res.status(404).json({ error: "Video not found" });

    res.json(video);
  } catch (error: any) {
    console.error("Error fetching video:", error);
    res.status(500).json({ error: "Failed to fetch video", details: error.message });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const videoId = Number(req.params.id);

    const [deletedVideo] = await db
      .delete(videos)
      .where(and(eq(videos.videoId, videoId), eq(videos.userId, Number(userId))))
      .returning();

    if (!deletedVideo)
      return res.status(404).json({ error: "Video not found or not yours" });

    res.json({ message: "Video deleted successfully", deletedVideo });
  } catch (error: any) {
    console.error("Error deleting video:", error);
    res.status(500).json({ error: "Failed to delete video", details: error.message });
  }
});

export default router;
