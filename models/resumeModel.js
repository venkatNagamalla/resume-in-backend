const mongoose = require("mongoose")

const resumeSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId,ref:"userModel", required: true },  // ← add this
  fileName:  String,
  analysis: {
    score:        Number,
    summary:      String,
    skills:       [String],
    strengths:    [String],
    weaknesses:   [String],
    suggestions:  [String],
    improvements: [String],
    sectionScores: {
      experience:  Number,
      skills:      Number,
      education:   Number,
      formatting:  Number
    }
  },
  createdAt: { type: Date, default: Date.now }
});

const resumeModel = mongoose.model("resume", resumeSchema)

module.exports = resumeModel