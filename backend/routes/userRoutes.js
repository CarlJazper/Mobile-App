const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController"); // ✅ fixed path
const isAuth = require("../middleware/isAuth"); // ✅ fixed path (if your folder is named "middleware")
const upload = require("../utils/multer"); // ✅ fixed path

router.post("/register", upload.single("profileImage"), userController.registerUser);
router.post("/login", userController.loginUser);
router.get("/profile", isAuth, userController.getProfile);
router.put("/profile", isAuth, upload.single("profileImage"), userController.updateProfile);
router.get("/me", isAuth, userController.getCurrentUser);


module.exports = router;
