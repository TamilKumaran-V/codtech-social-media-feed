import { Router } from "express";
import mongoose from "mongoose";
import Post from "../models/Post.js";

const router = Router();
const clean = (value) => typeof value === "string" ? value.trim() : "";

router.get("/", async (_req, res, next) => {
  try {
    res.json(await Post.find().sort({ createdAt: -1 }));
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const author = clean(req.body.author);
    const content = clean(req.body.content);
    if (!author || !content) return res.status(400).json({ message: "Name and post content are required." });
    if (author.length > 40 || content.length > 1000) return res.status(400).json({ message: "Name or post is too long." });
    res.status(201).json(await Post.create({ author, content }));
  } catch (error) { next(error); }
});

router.post("/:id/like", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid post ID." });
    const visitorId = clean(req.body.visitorId);
    if (!visitorId) return res.status(400).json({ message: "Visitor ID is required." });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    if (post.likedBy.includes(visitorId)) {
      post.likedBy = post.likedBy.filter((id) => id !== visitorId);
      post.likes = Math.max(0, post.likes - 1);
    } else {
      post.likedBy.push(visitorId);
      post.likes += 1;
    }
    await post.save();
    res.json(post);
  } catch (error) { next(error); }
});

router.post("/:id/comments", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid post ID." });
    const author = clean(req.body.author);
    const text = clean(req.body.text);
    if (!author || !text) return res.status(400).json({ message: "Name and comment are required." });
    if (author.length > 40 || text.length > 300) return res.status(400).json({ message: "Name or comment is too long." });
    const post = await Post.findByIdAndUpdate(
      req.params.id, { $push: { comments: { author, text } } },
      { new: true, runValidators: true }
    );
    if (!post) return res.status(404).json({ message: "Post not found." });
    res.status(201).json(post);
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid post ID." });
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    res.json({ message: "Post deleted." });
  } catch (error) { next(error); }
});

export default router;
