// controllers/studentController.js
const StudentRecord = require("../models/studentRecords");

// Verify student record before registration
exports.verifyStudent = async (req, res) => {
  try {
    const { studentId, birthdate } = req.body;

    if (!studentId || !birthdate) {
      return res.status(400).json({ msg: "Student ID and birthdate are required" });
    }

    const record = await StudentRecord.findOne({ studentId: studentId.toUpperCase().trim() });
    if (!record) {
      return res.status(404).json({ msg: "Student ID not found in records" });
    }

    // Match birthdate
    const inputDate = new Date(birthdate).toISOString().split("T")[0];
    const recordDate = new Date(record.birthdate).toISOString().split("T")[0];
    if (inputDate !== recordDate) {
      return res.status(400).json({ msg: "Birthdate does not match records" });
    }

    if (record.isRegistered) {
      return res.status(400).json({ msg: "This Student ID is already linked to another account" });
    }

    // Return data to prefill registration form
    res.status(200).json({
      fullName: `${record.firstName} ${record.lastName}`,
      email: record.email || "",
      course: record.course,
      yearLevel: record.yearLevel,
      section: record.section || "",
    });
  } catch (err) {
    console.error("❌ Verify student error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};
