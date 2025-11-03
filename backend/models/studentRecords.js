const mongoose = require("mongoose");

const studentRecordSchema = new mongoose.Schema(
  {
    // 🔹 Core Info
    studentId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true, // standardize format like TUPT-XX-XXXX
      trim: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },

    // 🔹 Academic Info
    course: {
      type: String,
      required: true,
      trim: true,
    },
    yearLevel: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    section: {
      type: String,
      trim: true,
      default: "",
    },

    // 🔹 Personal Info
    birthdate: {
      type: Date,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    // 🔹 System Metadata
    isRegistered: {
      type: Boolean,
      default: false, // gets set to true when linked to a User
    },
    registeredUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

// ✅ Virtual for full name
studentRecordSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// ✅ Format JSON output (adds fullName, hides __v)
studentRecordSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
});

module.exports = mongoose.model("StudentRecord", studentRecordSchema);
