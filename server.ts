import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limit to support base64 image uploads
app.use(express.json({ limit: "15mb" }));

// Initialize Gemini SDK lazily to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing. Please set it in the Secrets/Settings panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// REST API for Analyzing Electrical Hot Spots
app.post("/api/analyze-hotspot", async (req, res): Promise<any> => {
  try {
    const { imageBase64, mimeType, ambientTemp, deviceCategory, estimatedHotSpotTemp } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "กรุณาอัปโหลดรูปภาพที่ต้องการวิเคราะห์" });
    }

    const ai = getAiClient();

    // Prepare prompt according to the user input parameters for contextual accuracy
    let contextPrompt = `คุณคือผู้เชี่ยวชาญด้านวิศวกรรมไฟฟ้าและเทคโนโลยีภาพถ่ายความร้อนอินฟราเรด (Infrared Thermography) ในระบบจำหน่ายและระบบส่งไฟฟ้า 
จงวิเคราะห์ภาพถ่ายความร้อน (Thermal/Infrared Image) ของอุปกรณ์ไฟฟ้านี้อย่างละเอียด และประเมินความเสี่ยง จุดที่อันตราย สาเหตุ และระบุแนวทางการแก้ไขเชิงปฏิบัติงานวิศวกรรมอย่างปลอดภัย`;

    if (deviceCategory && deviceCategory !== "unknown") {
      contextPrompt += `\n- อุปกรณ์ที่อยู่ในภาพคาดว่าเป็น: ${deviceCategory}`;
    }
    if (ambientTemp) {
      contextPrompt += `\n- อุณหภูมิแวดล้อมขณะวัด (Ambient Temperature): ${ambientTemp} °C`;
    }
    if (estimatedHotSpotTemp) {
      contextPrompt += `\n- อุณหภูมิสูงสุดที่วัดได้ของจุดร้อน (Hot Spot Temperature): ${estimatedHotSpotTemp} °C`;
    }

    contextPrompt += `\n\nคำแนะนำในการวิเคราะห์ความต่างอุณหภูมิ (Delta T = อุณหภูมิจุดร้อน - อุณหภูมิจุดปกติหรืออุณหภูมิแวดล้อม):
1. NORMAL (ปกติ): Delta T < 5 °C. อุปกรณ์ปกติ ให้ตรวจสอบรอบถัดไปตามวาระบำรุงรักษาปกติ
2. MONITOR (เฝ้าระวัง): Delta T 5-10 °C. อุณหภูมิสูงกว่าปกติเล็กน้อย อาจเกิดจากความหลวมหรือความชื้นสะสม ให้วางแผนเข้าขันกวดหรือตรวจสอบเพิ่มเติมในรอบปกติถัดไป
3. URGENT (เร่งด่วน): Delta T 11-20 °C. อุณหภูมิสูงผิดปกติชัดเจน มีความเสี่ยงที่จะเกิดความเสียหายกับชิ้นส่วนรอบข้าง ให้จัดทำแผนซ่อมบำรุงแบบเร่งด่วน (ภายใน 1 สัปดาห์)
4. CRITICAL (วิกฤต/อันตราย): Delta T > 20 °C หรือ อุณหภูมิสัมบูรณ์สูงกว่า 90 °C. ร้อนจัดมาก มีโอกาสเกิดการลุกไหม้, ขั้วละลาย หรือ Arc Flash ได้ทันที ต้องปลดสับสวิตช์ แยกอุปกรณ์ออกจากระบบเพื่อแก้ไขทันที (Immediate Action)

กรุณาประเมินและตอบกลับผลวิเคราะห์ในโครงสร้างข้อมูล JSON ที่ระบุอย่างครบถ้วนและถูกต้องตามหลักวิศวกรรมไฟฟ้า`;

    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: cleanBase64,
      },
    };

    const textPart = {
      text: contextPrompt,
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: {
              type: Type.STRING,
              description: "ระดับความรุนแรงความเสี่ยง: NORMAL, MONITOR, URGENT, หรือ CRITICAL (ตัวพิมพ์ใหญ่ทั้งหมด)",
            },
            equipmentType: {
              type: Type.STRING,
              description: "ประเภทอุปกรณ์ไฟฟ้าที่ระบุได้จากภาพ (ภาษาไทย) เช่น ขั้วต่อสายแรงดันต่ำ, หม้อแปลงไฟฟ้า, บัสบาร์บ็อกซ์, ฟิวส์ดรอปเอาท์",
            },
            estimatedMaxTemp: {
              type: Type.NUMBER,
              description: "อุณหภูมิสูงสุดที่จุดร้อน (°C) โดยวิเคราะห์จากสเกลสีหรือค่าที่ป้อนเข้ามา",
            },
            estimatedDeltaT: {
              type: Type.NUMBER,
              description: "อุณหภูมิแตกต่าง Delta T (°C) เมื่อเทียบกับอุณหภูมิปกติรอบข้าง",
            },
            detectedLocations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "ตำแหน่งที่พบจุดร้อนในภาพอย่างชัดเจน (ภาษาไทย) เช่น บริเวณ Bolt ตัวกลางเฟส B, บริเวณบัสบาร์สัมผัสของ Air Circuit Breaker",
            },
            potentialIssues: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "รายการสาเหตุที่เป็นไปได้ของจุดร้อน (ภาษาไทย) เช่น การเชื่อมต่อหลวม (Loose Connection), หน้าสัมผัสสกปรกเกิดสนิม, โหลดกระแสไม่สมดุล, ชิ้นส่วนภายในเสื่อมสภาพ",
            },
            riskDescription: {
              type: Type.STRING,
              description: "บทวิเคราะห์รายละเอียดความเสียหายที่จะเกิดขึ้นหากปล่อยทิ้งไว้โดยไม่แก้ไข (ภาษาไทย)",
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "ขั้นตอนการปฏิบัติงานเพื่อแก้ไขจุดร้อนนี้อย่างละเอียดและปลอดภัยตามกฎความปลอดภัย (ภาษาไทย)",
            },
            maintenanceWindow: {
              type: Type.STRING,
              description: "กรอบเวลาบำรุงรักษาที่จำเป็น เช่น ทันที (Immediate), ภายใน 24 ชม., ภายใน 7 วัน, หรือ ตรวจเช็คตามวาระปกติ (Routine Maintenance)",
            },
          },
          required: [
            "riskLevel",
            "equipmentType",
            "estimatedMaxTemp",
            "estimatedDeltaT",
            "detectedLocations",
            "potentialIssues",
            "riskDescription",
            "recommendations",
            "maintenanceWindow",
          ],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("ไม่มีผลการวิเคราะห์ตอบกลับมาจาก Gemini AI");
    }

    const jsonResult = JSON.parse(resultText);
    return res.json(jsonResult);
  } catch (error: any) {
    console.error("Error analyzing hotspot:", error);
    return res.status(500).json({
      error: error.message || "เกิดข้อผิดพลาดในการวิเคราะห์รูปภาพด้วย AI",
    });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();
