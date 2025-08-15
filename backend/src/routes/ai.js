const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const multer = require('multer');
const { GoogleGenAI, Type } = require('@google/genai');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// Protected routes - require authentication
router.use(authenticateToken);

// AI prescription data extraction endpoint
router.post('/extract-prescription', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: {
          message: 'Image file is required',
          statusCode: 400
        }
      });
    }

    const API_KEY = process.env.GEMINI_API_KEY;
    if (!API_KEY) {
      return res.status(500).json({
        error: {
          message: 'AI service not configured',
          statusCode: 500
        }
      });
    }

    const ai = new GoogleGenAI({ apiKey: API_KEY });

    // Convert image to base64
    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        medicineNames: {
          type: Type.ARRAY,
          description: "List of all medicine names found in the prescription.",
          items: { type: Type.STRING },
        },
        dosages: {
          type: Type.ARRAY,
          description: "List of dosages corresponding to each medicine. E.g., '1 tablet 3 times a day'.",
          items: { type: Type.STRING },
        },
        doctorName: {
          type: Type.STRING,
          description: "The name of the doctor who wrote the prescription.",
        },
        patientName: {
          type: Type.STRING,
          description: "The name of the patient.",
        },
        patientAge: {
          type: Type.STRING,
          description: "The age of the patient (e.g., '35 years', '6 months').",
        },
        patientGender: {
          type: Type.STRING,
          description: "The gender of the patient (e.g., 'Male', 'Female', 'Other').",
        },
        date: {
          type: Type.STRING,
          description: "The date the prescription was issued.",
        },
      },
      required: ["medicineNames", "dosages", "doctorName", "patientName", "date"],
    };

    function fileToGenerativePart(base64, mimeType) {
      return {
        inlineData: {
          data: base64,
          mimeType
        },
      };
    }

    const imagePart = fileToGenerativePart(base64Image, mimeType);

    const prompt = `You are an expert Optical Character Recognition (OCR) and data extraction system for medical prescriptions. Analyze the following prescription image and extract the key information. The image may contain handwritten text, which you must interpret accurately.
    
    Extract the following details and return them ONLY as a valid JSON object matching the provided schema:
    1.  **medicineNames**: An array of strings, with each string being a medicine name.
    2.  **dosages**: An array of strings, with each string being the dosage instructions for the corresponding medicine.
    3.  **doctorName**: The full name of the doctor.
    4.  **patientName**: The full name of the patient.
    5.  **patientAge**: The patient's age.
    6.  **patientGender**: The patient's gender.
    7.  **date**: The date the prescription was written.

    If any information is unclear or not present, use a placeholder like "N/A" or an empty array. Do not add any explanatory text outside of the JSON object.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ parts: [imagePart, { text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonText = response.text.trim();
    const extractedData = JSON.parse(jsonText);

    res.json({
      success: true,
      data: extractedData,
      message: 'Prescription data extracted successfully'
    });

  } catch (error) {
    console.error('AI extraction error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to analyze prescription. The image might be unclear or the format is not supported.',
        statusCode: 500
      }
    });
  }
});

// Placeholder routes - implement as needed
router.post('/extract/:prescriptionId', (req, res) => {
  res.json({ message: 'AI extraction endpoint - implement as needed' });
});

module.exports = router;
