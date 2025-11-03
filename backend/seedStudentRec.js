require("dotenv").config();
const mongoose = require("mongoose");
const StudentRecord = require("./models/studentRecords");

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    const students = [
      {
        studentId: "TUPT-23-0001",
        firstName: "Maria",
        lastName: "Santos",
        birthdate: "2003-02-15",
        course: "BS Information Technology",
        yearLevel: 3,
        section: "IT-3A",
        email: "maria.santos@tup.edu.ph",
      },
      {
        studentId: "TUPT-23-0002",
        firstName: "John",
        lastName: "Cruz",
        birthdate: "2003-05-22",
        course: "BS Computer Science",
        yearLevel: 3,
        section: "CS-3B",
        email: "john.cruz@tup.edu.ph",
      },
      {
        studentId: "TUPT-23-0003",
        firstName: "Angela",
        lastName: "Reyes",
        birthdate: "2002-11-10",
        course: "BS Electronics Engineering",
        yearLevel: 4,
        section: "ECE-4A",
        email: "angela.reyes@tup.edu.ph",
      },
      {
        studentId: "TUPT-23-0004",
        firstName: "Mark",
        lastName: "Dela Cruz",
        birthdate: "2003-07-18",
        course: "BS Information Technology",
        yearLevel: 2,
        section: "IT-2B",
        email: "mark.delacruz@tup.edu.ph",
      },
      {
        studentId: "TUPT-23-0005",
        firstName: "Sarah",
        lastName: "Lim",
        birthdate: "2003-03-25",
        course: "BS Computer Engineering",
        yearLevel: 3,
        section: "CPE-3A",
        email: "sarah.lim@tup.edu.ph",
      },
      {
        studentId: "TUPT-23-0006",
        firstName: "Paolo",
        lastName: "Mendoza",
        birthdate: "2002-08-12",
        course: "BS Mechanical Engineering",
        yearLevel: 4,
        section: "ME-4A",
        email: "paolo.mendoza@tup.edu.ph",
      },
      {
        studentId: "TUPT-23-0007",
        firstName: "Jasmine",
        lastName: "Flores",
        birthdate: "2004-01-09",
        course: "BS Computer Science",
        yearLevel: 2,
        section: "CS-2A",
        email: "jasmine.flores@tup.edu.ph",
      },
      {
        studentId: "TUPT-23-0008",
        firstName: "Miguel",
        lastName: "Gutierrez",
        birthdate: "2003-09-30",
        course: "BS Information Systems",
        yearLevel: 3,
        section: "IS-3A",
        email: "miguel.gutierrez@tup.edu.ph",
      },
      {
        studentId: "TUPT-23-0009",
        firstName: "Ella",
        lastName: "Navarro",
        birthdate: "2002-10-05",
        course: "BS Civil Engineering",
        yearLevel: 4,
        section: "CE-4A",
        email: "ella.navarro@tup.edu.ph",
      },
      {
        studentId: "TUPT-23-0010",
        firstName: "Kevin",
        lastName: "Ramos",
        birthdate: "2003-06-20",
        course: "BS Architecture",
        yearLevel: 3,
        section: "ARCH-3B",
        email: "kevin.ramos@tup.edu.ph",
      },
    ];

    await StudentRecord.insertMany(students);
    console.log("✅ Dummy student records inserted!");
    mongoose.connection.close();
  })
  .catch((err) => {
    console.error("❌ Error connecting to MongoDB:", err);
  });
