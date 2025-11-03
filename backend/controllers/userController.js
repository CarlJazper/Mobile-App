const fs = require("fs");
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const StudentRecord = require("../models/studentRecords");
const cloudinary = require("../config/cloudinaryConfig");
require("dotenv").config();

// ===========================================================
// REGISTER USER
// ===========================================================
exports.registerUser = async (req, res) => {
  let { firstName, lastName, email, password, role, studentId, birthdate } = req.body; // ✅ use let instead of const
  const profileImage = req.file;

  try {
    // 1️⃣ Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: "User already exists" });

    // 2️⃣ Verify student/alumni record if applicable
    let record = null;

    if (role === "student" || role === "alumni") {
      if (studentId && birthdate) {
        record = await StudentRecord.findOne({
          studentId: studentId.toUpperCase().trim(),
        });

        if (!record)
          return res.status(400).json({ msg: "Student ID not found in records" });

        // Match birthdate
        const inputDate = new Date(birthdate).toISOString().split("T")[0];
        const recordDate = new Date(record.birthdate).toISOString().split("T")[0];
        if (inputDate !== recordDate)
          return res.status(400).json({ msg: "Birthdate does not match university records" });

        if (record.isRegistered)
          return res.status(400).json({ msg: "This Student ID is already linked to another account" });

        // ✅ Prefill data from student record
        firstName = record.firstName;
        lastName = record.lastName;
        if (!email && record.email) email = record.email;
      } else if (role === "alumni" && !studentId) {
        // ✅ Alumni fallback — can register via email only
        if (!email)
          return res.status(400).json({ msg: "Email is required for alumni without student ID" });
      } else {
        return res.status(400).json({ msg: "Please provide Student ID and Birthdate" });
      }
    }

    // 3️⃣ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4️⃣ Upload profile image (optional)
    let imageUrl = "";
    if (profileImage) {
      const result = await cloudinary.uploader.upload(profileImage.path, {
        folder: "student_portal/profiles",
      });
      imageUrl = result.secure_url;
    }

    // 5️⃣ Create user
    const newUser = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      profileImage: imageUrl,
      role: role || "guest",
      studentId: record ? record.studentId : undefined,
    });

    await newUser.save();

    // 6️⃣ Link student record if applicable
    if (record) {
      record.isRegistered = true;
      record.registeredUser = newUser._id;
      await record.save();
    }

    // 7️⃣ Create JWT
    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // 8️⃣ Response
    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        profileImage: newUser.profileImage,
        role: newUser.role,
        studentId: newUser.studentId || null,
      },
      msg: "User registered successfully",
    });
  } catch (err) {
    console.error("❌ Register error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
};

// ===========================================================
// LOGIN
// ===========================================================
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;
  console.log("🟢 Login attempt:", email);

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ msg: "Invalid password" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profileImage: user.profileImage,
        role: user.role,
      },
      msg: "Login successful",
    });
  } catch (err) {
    console.error("💥 Server error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
};

// ===========================================================
// GET PROFILE
// ===========================================================
// ===========================================================
// GET PROFILE (With Student Info)
// ===========================================================
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ msg: "User not found" });

    // ✅ Try to match linked student record
    let studentInfo = null;
    if (user.studentId) {
      studentInfo = await StudentRecord.findOne({
        studentId: user.studentId,
      }).select("studentId course yearLevel section firstName lastName email");
    }

    // ✅ Combine data for frontend
    res.json({
      _id: user._id,
      firstName: studentInfo?.firstName || user.firstName,
      lastName: studentInfo?.lastName || user.lastName,
      email: studentInfo?.email || user.email,
      profileImage: user.profileImage,
      role: user.role,
      studentId: studentInfo?.studentId || user.studentId || null,
      course: studentInfo?.course || "",
      yearLevel: studentInfo?.yearLevel || "",
      section: studentInfo?.section || "",
    });
  } catch (err) {
    console.error("❌ getProfile Error:", err.message);
    res.status(500).json({ error: "Server error while loading profile" });
  }
};


// ===========================================================
// UPDATE PROFILE
// ===========================================================
exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    const profileImage = req.file;

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: "User not found" });

    // ✅ Detect if user is linked to a student record
    const isStudentLinked = !!user.studentId;

    // ✅ Allow updates based on user type
    if (!isStudentLinked) {
      // Guest/admin can update freely
      if (firstName) user.firstName = firstName;
      if (lastName) user.lastName = lastName;
      if (email) user.email = email;
    } else {
      // Students/alumni can’t change these
      if (firstName || lastName || email) {
        console.warn(`User ${user._id} attempted restricted update (student-linked)`);
      }
    }

    // ✅ Password can always be changed
    if (password) user.password = await bcrypt.hash(password, 10);

    // ✅ Handle profile image upload
    if (profileImage) {
      const result = await cloudinary.uploader.upload(profileImage.path, {
        folder: "student_portal/profiles",
      });
      user.profileImage = result.secure_url;

      // remove local temp file
      fs.unlink(profileImage.path, (err) => {
        if (err) console.error("Failed to remove temp file:", err);
      });
    }

    await user.save();

    res.json({
      msg: "Profile updated successfully",
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profileImage: user.profileImage,
        role: user.role,
        studentId: user.studentId || null,
        canEditName: !isStudentLinked, // ✅ frontend can use this
      },
    });
  } catch (err) {
    console.error("Update Profile Error:", err);
    res.status(500).json({ error: "Server error while updating profile" });
  }
};


// ===========================================================
// SESSION CHECK
// ===========================================================
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.status(200).json({ user });
  } catch (err) {
    console.error("getCurrentUser error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};
