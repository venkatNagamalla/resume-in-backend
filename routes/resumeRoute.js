const express = require("express");
const router = express.Router();

const resumeModel = require("../models/resumeModel");

// importing gemini from dependencies
const { GoogleGenerativeAI } = require("@google/generative-ai");

// setting genAI with gemini_api_key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// multer is used to handle pdf that comes from frontend.
const multer = require("multer");
const path = require("path");

// pdfParse is used to get the data present in that pdf in to string format.
const pdfParse = require("pdf-parse");
const fs = require("fs");
const verifyToken = require("../middlewares/verifyToken");

// this storage func will store the resumes into uploads folder that present in the backend.
const storage = multer.memoryStorage();

const upload = multer({ storage });

// this post route is used to upload the resume
router.post(
  "/upload",
  upload.single("resume"),
  verifyToken,
  async (req, res) => {
    try {
      const pdfData = await pdfParse(req.file.buffer);
      const text = pdfData.text;

      const result = await model.generateContent(`
  You are an expert resume reviewer. Analyze the resume below and return ONLY a valid JSON object.
  Do not include any explanation or markdown, just pure JSON.

  Return this exact structure:
  {
    "score": (number between 1 and 100),
    "summary": "brief 2-3 sentence overall summary",
    "skills": ["skill1", "skill2", "skill3"],
    "strengths": ["strength1", "strength2", "strength3"],
    "weaknesses": ["weakness1", "weakness2", "weakness3"],
    "suggestions": ["suggestion1", "suggestion2", "suggestion3"],
    "improvements": ["improvement1", "improvement2", "improvement3"],
    "sectionScores": {
      "experience": (number between 1 and 10),
      "skills": (number between 1 and 10),
      "education": (number between 1 and 10),
      "formatting": (number between 1 and 10)
    }
  }

  Resume: ${text}
`);

      const responseText = result.response.text();
      const cleaned = responseText.replace(/```json|```/g, "").trim();
      const analysis = JSON.parse(cleaned);

      // storing the resume into MongoDB
      const resume = new resumeModel({
        userId: req.user._id,
        fileName: req.file.originalname,
        analysis: analysis,
      });
      await resume.save();

      res.status(200).json({ message: "success!", resume });
    } catch (e) {
      res.status(500).json({ message: e.message });
    }
  },
);

router.get("/past-analyses", verifyToken, async (req, res) => {
  try {
    const userId = req.user._id; 
    const resumeArray = await resumeModel.find({ userId: userId }).sort({createdAt:-1});
    const history = resumeArray.map((each) => ({
      resumeId: each._id,
      userId: each.userId,
      score: each.analysis.score,
      createdAt: each.createdAt,
      fileName: each.fileName,
    }));

    res.status(200).json({ message: "success!", history });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get("/past-analyses/:resumeId", verifyToken, async (req, res) => {
  try {
    const { resumeId } = req.params;
    const userId = req.user._id; 

    const resumeData = await resumeModel.findOne({
      _id: resumeId, 
      userId: userId, 
    });

    if (!resumeData) {
      return res.status(404).json({ message: "Resume not found!" });
    }

    res.status(200).json({ message: "success!", resumeData });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
