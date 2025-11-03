const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // 🔹 Basic Info
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },

    // 🔹 Contact & Auth
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },

    // 🔹 Profile
    profileImage: { type: String, default: "" },
    role: { 
      type: String, 
      enum: ["guest", "student", "alumni", "admin"], 
      default: "guest" 
    },

    // 🔹 Optional Student/Alumni Linking
    studentId: { type: String, default: null },
    isVerified: { type: Boolean, default: false }, // once verified by records
    dateOfBirth: { type: Date },

    // 🔹 Metadata
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { 
    timestamps: true // auto-manages createdAt & updatedAt
  }
);

// ✅ Virtual for full name
userSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// ✅ Example: Hide password from API responses
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model("User", userSchema);
