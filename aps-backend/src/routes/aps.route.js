const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const modelController = require("../controllers/model.controller");

// Auth routes
router.get("/token", authController.getToken);

// Model routes
router.post("/upload", modelController.uploadModel, modelController.uploadModel);
router.get("/status/:urn", modelController.getTranslationStatus);
router.get("/models", modelController.getModels);

module.exports = router;
