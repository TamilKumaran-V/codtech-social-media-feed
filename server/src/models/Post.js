import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  author: { type: String, required: true, trim: true, maxlength: 40 },
  text: { type: String, required: true, trim: true, maxlength: 300 }
}, { timestamps: true });

const postSchema = new mongoose.Schema({
  author: { type: String, required: true, trim: true, maxlength: 40 },
  content: { type: String, required: true, trim: true, maxlength: 1000 },
  likes: { type: Number, default: 0, min: 0 },
  likedBy: { type: [String], default: [] },
  comments: { type: [commentSchema], default: [] }
}, { timestamps: true });

export default mongoose.model("Post", postSchema);
