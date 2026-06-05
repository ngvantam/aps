const apsService = require("../services/aps.service");
const multer = require("multer");
const path = require("path");

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { 
    fileSize: 500 * 1024 * 1024, // 500MB limit
    fieldSize: 500 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = [".rvt", ".dwg", ".ifc"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only .rvt, .dwg, and .ifc files are allowed."));
    }
  },
});

async function uploadModel(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const bucketKey = process.env.BUCKET_KEY || "aps-models-bucket";
    const objectKey = req.file.originalname;
    const fileExtension = path.extname(objectKey);

    console.log(`Uploading file: ${objectKey}, size: ${req.file.size} bytes`);

    // Create bucket if it doesn't exist
    await apsService.createBucket(bucketKey);

    // Upload file to APS
    await apsService.uploadObject(bucketKey, objectKey, req.file.buffer);

    // Submit translation job
    const { urn, response } = await apsService.submitTranslationJob(bucketKey, objectKey, fileExtension);

    res.json({
      message: "File uploaded and translation job submitted",
      urn,
      objectId: response.results ? response.results[0].id : null,
      filename: objectKey,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: error.message });
  }
}

async function getTranslationStatus(req, res) {
  try {
    const { urn } = req.params;
    const manifest = await apsService.getTranslationStatus(urn);

    const status = manifest.status;
    const progress = manifest.progress || 0;

    let translatedUrn = null;
    if (status === "success" && manifest.derivatives) {
      const svf2Derivative = manifest.derivatives.find((d) => d.outputType === "svf2");
      if (svf2Derivative && svf2Derivative.children) {
        translatedUrn = urn;
      }
    }

    res.json({
      status,
      progress,
      urn: translatedUrn,
      manifest,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getModels(req, res) {
  try {
    const models = await apsService.getModels();
    res.json(models);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  uploadModel: upload.single("file"),
  getTranslationStatus,
  getModels,
};
