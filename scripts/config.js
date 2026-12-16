// scripts/config.js - Cấu hình nguồn dữ liệu & bộ lọc độ tuổi MindX Cinema v2.2

const MOVIES_API_URL = "https://hieu1966hn.github.io/mindx-cinema-api/movies-v2.2.json";
const FALLBACK_MOVIES_URL = "./data/movies_fallback.json";
const DUNG_DU_PHONG = true;
const MAX_ALLOWED_AGE = 13; // 0 = P, 10 = K, 13 = T13

// Hằng số model Gemini cho tính năng AI gợi ý theo tâm trạng (Buổi 8)
const GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_GENERATE_URL = "https://generativelanguage.googleapis.com/v1beta/models/" + GEMINI_MODEL + ":generateContent";
