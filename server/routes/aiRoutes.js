import express from "express";
import "dotenv/config";
import { generateArticle, generateBlogTitle, generateImage, removeImageBackground, removeImageObject, resumeReview } from "../controllers/aiController.js";
import { upload, handleMulterError } from "../configs/multer.js";

const aiRouter = express.Router();

aiRouter.post("/generate-article", generateArticle);
aiRouter.post("/generate-blog-title", generateBlogTitle);
aiRouter.post("/generate-image", generateImage);
aiRouter.post("/remove-image-background", upload.single('image'), handleMulterError, removeImageBackground);
aiRouter.post("/remove-image-object", upload.single('image'), handleMulterError, removeImageObject);
aiRouter.post("/resume-review", upload.single('resume'), handleMulterError, resumeReview);

export default aiRouter;
