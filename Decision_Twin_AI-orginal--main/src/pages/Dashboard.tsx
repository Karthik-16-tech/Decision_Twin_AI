import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp, DollarSign, Heart, Shield, ArrowUpRight, Sparkles, Brain,
  Zap, Loader2, Search, Briefcase, MapPin, Code, Award, Clock, Users,
  Upload, FileText, Download, AlertCircle, CheckCircle2, AlertTriangle,
  ChevronRight, Target, Milestone,
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  ResponsiveContainer, Tooltip, AreaChart, Area, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, PieChart, Pie, Cell,
} from "recharts";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface GeminiResponse {
  careerPredictionScore: number;
  futureIncomeEstimate: string;
  stressLevel: string;
  jobStability: number;
  careerMatchScore: number;
  incomeGrowth: number;
  stressPercentage: number;
  marketStability: number;
  salaryGrowth: number[];
  skillDemand: Record<string, number>;
  skillsToLearn: { name: string; priority: string; description: string }[];
  toolsToLearn: Record<string, number>;
  recentSimulations: { title: string; score: number }[];
  aiInsight: string;
  recommendations: string[];
}

interface ResumeAnalysis {
  resumeScore: number;
  skillsDetected: string[];
  missingSkills: string[];
  careerMatch: number;
  strengths: string[];
  improvements: string[];
  overallInsight: string;
  userNameFromResume?: string;
}

interface CareerRoadmapStep {
  phase: string;
  duration: string;
  skills: string[];
  milestones: string[];
  timeline: number;
}

interface UserProfile {
  userName: string;
  career: string;
  country: string;
  skills: string;
  internships: number;
  lookingForJob: string;
  experience: string;
  currentIncome: string;
}

// ---------------------------------------------------------------------------
// Defaults (original hardcoded data)
// ---------------------------------------------------------------------------
const defaultStats = [
  { label: "Career Prediction Score", value: "87%", change: "+12%", icon: TrendingUp, color: "text-primary" },
  { label: "Future Income Estimate", value: "₹50K/month", change: "+24%", icon: DollarSign, color: "text-neon-blue" },
  { label: "Stress Level Index", value: "Low", change: "-18%", icon: Heart, color: "text-neon-purple" },
  { label: "Job Stability Score", value: "94%", change: "+8%", icon: Shield, color: "text-primary" },
];

const defaultSalaryLine = [
  { year: "2024", salary: 55 }, { year: "2025", salary: 62 }, { year: "2026", salary: 71 },
  { year: "2027", salary: 85 }, { year: "2028", salary: 98 }, { year: "2029", salary: 115 },
];

const defaultSkillDemand = [
  { name: "Python", value: 92 }, { name: "JavaScript", value: 85 }, { name: "AWS", value: 78 },
  { name: "React", value: 65 }, { name: "Docker", value: 72 },
];

const defaultSkillsToLearn: { name: string; priority: string; description: string }[] = [
  { name: "Machine Learning", priority: "High", description: "Core skill for AI-driven roles" },
  { name: "Cloud Architecture", priority: "High", description: "Essential for scalable systems" },
  { name: "System Design", priority: "Medium", description: "Key for senior-level positions" },
  { name: "Data Engineering", priority: "Medium", description: "Growing demand in analytics" },
];

const defaultToolsToLearn = [
  { name: "TensorFlow", value: 90 }, { name: "Kubernetes", value: 82 }, { name: "PostgreSQL", value: 75 },
  { name: "Git", value: 88 }, { name: "Linux", value: 70 },
];

const defaultIncomeSparkline = [
  { v: 40 }, { v: 45 }, { v: 42 }, { v: 55 }, { v: 60 }, { v: 58 }, { v: 72 }, { v: 80 },
];

const tooltipStyle = {
  background: "hsl(0,0%,7%)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 8,
};

const anim = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.4 },
});

const CAREERS = [
  "Software Engineer", "Data Scientist", "AI/ML Engineer", "Product Manager",
  "Cybersecurity Analyst", "Cloud Engineer", "Full Stack Developer",
  "Robotics Engineer", "Blockchain Developer", "DevOps Engineer",
];

const COUNTRIES = [
  "USA", "Canada", "Germany", "Australia", "United Kingdom",
  "India", "Singapore", "Japan", "Netherlands", "South Korea",
];

// ---------------------------------------------------------------------------
// Gemini API helpers
// ---------------------------------------------------------------------------
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";
const GEMINI_MODELS = [
  "gemini-2.0-flash",
  "gemini-2.5-flash-lite",
  "gemini-flash-lite-latest",
];
function geminiUrl(model: string) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
}

function createUserProfile(form: UserProfile) {
  return {
    career: form.career || "Software Engineer",
    country: form.country || "USA",
    skills: form.skills || "Python, JavaScript",
    internships: form.internships || 0,
    lookingForJob: form.lookingForJob || "Yes",
    experience: form.experience || "0",
    currentIncome: form.lookingForJob === "Yes" ? (form.currentIncome || "Not specified") : "N/A",
  };
}

async function fetchCareerAnalysis(profile: ReturnType<typeof createUserProfile>): Promise<GeminiResponse> {
  const prompt = `You are a career analytics AI.

Based on this user profile:
Career: ${profile.career}
Location: ${profile.country}
Skills: ${profile.skills}
Internships: ${profile.internships}
Looking for Job: ${profile.lookingForJob}
Current Income: ${profile.currentIncome}
Years of experience: ${profile.experience}

Return JSON only in this EXACT format (no markdown, no code blocks):
{
  "careerPredictionScore": 0,
  "futureIncomeEstimate": "",
  "stressLevel": "",
  "jobStability": 0,
  "careerMatchScore": 0,
  "incomeGrowth": 0,
  "stressPercentage": 0,
  "marketStability": 0,
  "salaryGrowth": [40, 55, 70, 85, 110],
  "skillDemand": { "Python": 90, "JavaScript": 85, "AWS": 75, "React": 65, "Docker": 70 },
  "skillsToLearn": [
    { "name": "Machine Learning", "priority": "High", "description": "Core skill for AI-driven roles" },
    { "name": "Cloud Architecture", "priority": "High", "description": "Essential for scalable systems" },
    { "name": "System Design", "priority": "Medium", "description": "Key for senior-level positions" },
    { "name": "Data Engineering", "priority": "Medium", "description": "Growing demand in analytics" }
  ],
  "toolsToLearn": { "TensorFlow": 90, "Kubernetes": 82, "PostgreSQL": 75, "Git": 88, "Linux": 70 },
  "recentSimulations": [
    { "title": "Data Science vs Software Eng", "score": 87 },
    { "title": "NYC vs Austin relocation", "score": 72 },
    { "title": "MBA vs Work Experience", "score": 91 }
  ],
  "aiInsight": "Based on your skills and internships, pursuing Data Science has a higher growth potential over the next 5 years.",
  "recommendations": ["Learn Deep Learning", "Contribute to Open Source", "Apply for ML internships"]
}

RULES:
- Fill in realistic values based on the user's profile and selected career.
- careerPredictionScore, jobStability, careerMatchScore, marketStability should be 0-100.
- stressPercentage should be 0-100.
- incomeGrowth should be a percentage number (e.g. 34).
- futureIncomeEstimate should be like "$95K" or "$120K".
- stressLevel should be "Low", "Medium", or "High".
- salaryGrowth should have 5 numbers representing salary in K$ over 5 years.
- skillDemand: top 5 programming languages/tools most in demand for the selected career, with demand score 0-100.
- skillsToLearn: 4-6 skills the user should learn for the selected career, with priority (High/Medium/Low) and a short description.
- toolsToLearn: top 5 tools/frameworks/languages to prepare for the career, with importance score 0-100.
- Return ONLY the JSON object, nothing else.`;

  const body = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
  });

  let lastError = "";
  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetch(geminiUrl(model), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });

      if (res.status === 429) {
        lastError = "Rate limit exceeded. Trying next model...";
        console.warn(`[Dashboard] ${model}: 429 rate limited, trying fallback`);
        continue;
      }
      if (!res.ok) {
        lastError = `API error: ${res.status}`;
        continue;
      }

      const json = await res.json();
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!text) {
        lastError = "Empty response from API";
        continue;
      }
      console.log(`[Dashboard] Success with model: ${model}`);
      return parseGeminiResponse(text);
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      console.warn(`[Dashboard] ${model} failed:`, lastError);
    }
  }

  throw new Error(lastError || "All Gemini models failed");
}

function parseGeminiResponse(text: string): GeminiResponse {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON found in response");
  const data = JSON.parse(match[0]);

  return {
    careerPredictionScore: Number(data.careerPredictionScore) || 0,
    futureIncomeEstimate: String(data.futureIncomeEstimate || "$0"),
    stressLevel: String(data.stressLevel || "Medium"),
    jobStability: Number(data.jobStability) || 0,
    careerMatchScore: Number(data.careerMatchScore) || 0,
    incomeGrowth: Number(data.incomeGrowth) || 0,
    stressPercentage: Number(data.stressPercentage) || 0,
    marketStability: Number(data.marketStability) || 0,
    salaryGrowth: Array.isArray(data.salaryGrowth) ? data.salaryGrowth.map(Number) : [40, 55, 70, 85, 110],
    skillDemand: data.skillDemand && typeof data.skillDemand === "object" ? data.skillDemand : {},
    skillsToLearn: Array.isArray(data.skillsToLearn) ? data.skillsToLearn.map((s: { name?: string; priority?: string; description?: string }) => ({
      name: String(s.name || ""),
      priority: String(s.priority || "Medium"),
      description: String(s.description || ""),
    })) : [],
    toolsToLearn: data.toolsToLearn && typeof data.toolsToLearn === "object" ? data.toolsToLearn : {},
    recentSimulations: Array.isArray(data.recentSimulations) ? data.recentSimulations : [],
    aiInsight: String(data.aiInsight || ""),
    recommendations: Array.isArray(data.recommendations) ? data.recommendations.map(String) : [],
  };
}

// ---------------------------------------------------------------------------
// Transform helpers — build chart-ready data from Gemini response
// ---------------------------------------------------------------------------
function convertUsdToInr(usdStr: string): string {
  const usdMatch = usdStr.match(/\d+/);
  if (!usdMatch) return usdStr;
  const usdAmount = parseInt(usdMatch[0]);
  const inrAmount = Math.round(usdAmount * 83); // 1 USD = ~83 INR
  return `₹${inrAmount}K`;
}

function buildStats(d: GeminiResponse, resume?: ResumeAnalysis, userName?: string) {
  // Use resume data if available to boost metrics
  const careerScore = resume ? Math.min(100, Math.round(d.careerPredictionScore * (resume.careerMatch / 100))) : d.careerPredictionScore;
  const jobStabilityScore = resume ? Math.min(100, Math.round(d.jobStability * (resume.resumeScore / 100))) : d.jobStability;
  const stressReduction = resume ? Math.max(0, d.stressPercentage - (resume.resumeScore / 3)) : d.stressPercentage;
  
  // Calculate realistic monthly income based on resume skills and career
  const baseMonthlyIncome = 30000; // Base ₹30K per month
  const skillBonus = resume ? resume.skillsDetected.length * 2000 : 8000; // ₹2K per skill
  const experienceBonus = resume ? Math.min(20000, resume.resumeScore * 200) : 0; // Experience bonus
  const totalMonthlyIncome = baseMonthlyIncome + skillBonus + experienceBonus;
  
  const futureIncomeMonthly = `₹${Math.round(totalMonthlyIncome / 1000)}K/month`;
  
  return [
    { label: "Career Prediction Score", value: `${careerScore}%`, change: `+${careerScore > 80 ? 12 : 5}%`, icon: TrendingUp, color: "text-primary" },
    { label: "Future Income Estimate", value: futureIncomeMonthly, change: `+${d.incomeGrowth}%`, icon: DollarSign, color: "text-blue-400" },
    { label: "Stress Level Index", value: stressReduction < 40 ? "Low" : stressReduction < 70 ? "Medium" : "High", change: `${stressReduction < 40 ? "-" : "+"}${Math.round(stressReduction)}%`, icon: Heart, color: "text-emerald-400" },
    { label: "Job Stability Score", value: `${jobStabilityScore}%`, change: `+${jobStabilityScore > 80 ? 8 : 3}%`, icon: Shield, color: "text-primary" },
  ];
}

function buildSalaryLine(salaryGrowth: number[]) {
  const baseYear = 2024;
  return salaryGrowth.map((s, i) => ({ year: String(baseYear + i), salary: s }));
}

function buildSkillDemand(sd: Record<string, number>) {
  return Object.entries(sd).map(([name, value]) => ({ name, value: Number(value) }));
}

function buildToolsToLearn(tools: Record<string, number>) {
  return Object.entries(tools).map(([name, value]) => ({ name, value: Number(value) }));
}

function buildIncomeSparkline(growth: number) {
  const base = 40;
  const steps = 8;
  return Array.from({ length: steps }, (_, i) => ({
    v: Math.round(base + (growth / steps) * (i + 1) + (Math.random() - 0.5) * 8),
  }));
}

// ---------------------------------------------------------------------------
// Resume Analysis Helpers
// ---------------------------------------------------------------------------
async function extractTextFromResume(file: File): Promise<string> {
  const reader = new FileReader();
  return new Promise((resolve, reject) => {
    reader.onload = (e) => {
      const text = e.target?.result as string;
      // For simplicity, we'll assume plain text or basic PDF text extraction
      // In production, use pdfjs-dist for proper PDF parsing
      resolve(text || "");
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}

async function analyzeResumeWithGemini(resumeText: string, career: string): Promise<ResumeAnalysis> {
  const prompt = `You are a resume analysis AI that extracts user information and analyzes career potential.

Resume Text:
${resumeText}

Target Career: ${career}

Analyze the resume and return JSON in this EXACT format:
{
  "userName": "Extracted Full Name from resume",
  "resumeScore": 85,
  "skillsDetected": ["Python", "JavaScript", "React", "SQL"],
  "missingSkills": ["Docker", "Kubernetes", "Machine Learning"],
  "careerMatch": 78,
  "strengths": ["Strong technical background", "Clear project experience"],
  "improvements": ["Add more quantifiable metrics", "Include certifications"],
  "overallInsight": "Good resume foundation with relevant skills for the target role."
}

RULES:
- userName: Extract ONLY the full name/first name from the resume (not email, not title)
- resumeScore: 0-100
- careerMatch: 0-100 (how well resume matches the target career)
- skillsDetected: list of technical skills found
- missingSkills: list of important skills not mentioned
- strengths: 2-3 key strengths
- improvements: 2-3 areas to improve
- Return ONLY the JSON object, nothing else.`;

  const body = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
  });

  let lastError = "";
  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetch(geminiUrl(model), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });

      if (res.status === 429) {
        lastError = "Rate limit exceeded";
        continue;
      }
      if (!res.ok) {
        lastError = `API error: ${res.status}`;
        continue;
      }

      const json = await res.json();
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!text) {
        lastError = "Empty response";
        continue;
      }

      const match = text.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("No JSON found");
      const data = JSON.parse(match[0]);

      return {
        resumeScore: Number(data.resumeScore) || 0,
        skillsDetected: Array.isArray(data.skillsDetected) ? data.skillsDetected.map(String) : [],
        missingSkills: Array.isArray(data.missingSkills) ? data.missingSkills.map(String) : [],
        careerMatch: Number(data.careerMatch) || 0,
        strengths: Array.isArray(data.strengths) ? data.strengths.map(String) : [],
        improvements: Array.isArray(data.improvements) ? data.improvements.map(String) : [],
        overallInsight: String(data.overallInsight || ""),
        userNameFromResume: String(data.userName || ""),
      };
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      console.warn(`Resume analysis failed with ${model}:`, lastError);
    }
  }

  throw new Error(`Resume analysis failed: ${lastError}`);
}

function generateCareerRoadmap(career: string, currentLevel: number): CareerRoadmapStep[] {
  // Generate a 12-18 month roadmap
  return [
    {
      phase: "Foundation",
      duration: "0-3 months",
      skills: ["Core basics", "Industry fundamentals", "Best practices"],
      milestones: ["Complete foundational courses", "Build 1 portfolio project"],
      timeline: 3,
    },
    {
      phase: "Intermediate",
      duration: "3-6 months",
      skills: ["Advanced concepts", "System design", "Team collaboration"],
      milestones: ["Contribute to open source", "Complete 2 major projects"],
      timeline: 6,
    },
    {
      phase: "Advanced",
      duration: "6-12 months",
      skills: ["Leadership", "Specialization", "Industry certifications"],
      milestones: ["Lead a project", "Get certification", "1-year experience"],
      timeline: 12,
    },
    {
      phase: "Expert",
      duration: "12-18 months",
      skills: ["Mastery", "Mentoring", "Innovation"],
      milestones: ["Mentor others", "Contribute to industry", "Senior role ready"],
      timeline: 18,
    },
  ];
}

function generatePdfReport(
  userProfile: UserProfile,
  analysisData: GeminiResponse,
  resumeData?: ResumeAnalysis
): void {
  // Simple PDF generation using canvas and download
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = 800;
  canvas.height = 1000;

  // Background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Title
  ctx.font = "bold 28px Arial";
  ctx.fillStyle = "#1a1a1a";
  ctx.fillText("Career Analysis Report", 40, 50);

  // User info
  ctx.font = "14px Arial";
  ctx.fillStyle = "#666";
  ctx.fillText(`Name: ${userProfile.userName}`, 40, 100);
  ctx.fillText(`Career: ${userProfile.career}`, 40, 130);
  ctx.fillText(`Location: ${userProfile.country}`, 40, 160);
  ctx.fillText(`Experience: ${userProfile.experience || "0"} years`, 40, 190);

  // Main stats
  ctx.font = "bold 16px Arial";
  ctx.fillStyle = "#1a1a1a";
  ctx.fillText("Key Metrics", 40, 240);

  ctx.font = "12px Arial";
  ctx.fillStyle = "#333";
  ctx.fillText(`Career Prediction Score: ${analysisData.careerPredictionScore}%`, 40, 270);
  ctx.fillText(`Job Stability: ${analysisData.jobStability}%`, 40, 295);
  ctx.fillText(`Future Income: ${analysisData.futureIncomeEstimate}`, 40, 320);
  ctx.fillText(`Market Stability: ${analysisData.marketStability}%`, 40, 345);

  if (resumeData) {
    ctx.font = "bold 16px Arial";
    ctx.fillStyle = "#1a1a1a";
    ctx.fillText("Resume Analysis", 40, 395);

    ctx.font = "12px Arial";
    ctx.fillStyle = "#333";
    ctx.fillText(`Resume Score: ${resumeData.resumeScore}/100`, 40, 425);
    ctx.fillText(`Career Match: ${resumeData.careerMatch}%`, 40, 450);
  }

  // Generate report
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `career-report-${new Date().getTime()}.png`;
  link.click();
}

// ---------------------------------------------------------------------------
// Dashboard Component
// ---------------------------------------------------------------------------
const Dashboard = () => {
  const [form, setForm] = useState<UserProfile>({
    userName: "", career: "", country: "", skills: "", internships: 0, lookingForJob: "Yes", experience: "", currentIncome: "",
  });
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<GeminiResponse | null>(null);

  // Resume upload states
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeData, setResumeData] = useState<ResumeAnalysis | null>(null);
  const [resumeError, setResumeError] = useState("");
  const [showRoadmap, setShowRoadmap] = useState(false);
  const [careerRoadmap, setCareerRoadmap] = useState<CareerRoadmapStep[]>([]);

  // Persist userName to localStorage for the navbar
  useEffect(() => {
    localStorage.setItem("dt_userName", form.userName);
  }, [form.userName]);

  // Derived chart data — falls back to defaults
  const stats = data ? buildStats(data, resumeData, form.userName) : defaultStats;
  const salaryLine = data ? buildSalaryLine(data.salaryGrowth) : defaultSalaryLine;
  const skillDemand = data ? buildSkillDemand(data.skillDemand) : defaultSkillDemand;
  const skillsToLearn = data?.skillsToLearn?.length ? data.skillsToLearn : defaultSkillsToLearn;
  const toolsToLearn = data ? buildToolsToLearn(data.toolsToLearn) : defaultToolsToLearn;
  const incomeSparkline = data ? buildIncomeSparkline(data.incomeGrowth) : defaultIncomeSparkline;
  
  // Career metrics updated with resume data
  const careerMatchScore = resumeData?.careerMatch ?? data?.careerMatchScore ?? 72;
  const incomeGrowthPct = data ? `+${data.incomeGrowth}%` : "+34%";
  
  // Stress updated with resume data boost
  const baseStressPct = data?.stressPercentage ?? 32;
  const stressPct = resumeData ? Math.max(0, baseStressPct - (resumeData.resumeScore / 3)) : baseStressPct;
  
  // Market stability updated with resume confidence
  const baseMarketStability = data?.marketStability ?? 88;
  const marketStability = resumeData ? Math.min(100, Math.round(baseMarketStability * (resumeData.careerMatch / 100))) : baseMarketStability;
  
  const aiInsight = data?.aiInsight || 'Based on market trends, pursuing <span class="text-foreground font-medium">Data Science</span> has a <span class="text-primary font-semibold">68% higher</span> growth potential over the next 5 years.';
  const recommendations = data?.recommendations || [];

  const handleAnalyze = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const profile = createUserProfile(form);
      const result = await fetchCareerAnalysis(profile);
      setData(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[Dashboard] Gemini error:", msg);
      if (msg.includes("429") || msg.includes("Rate limit") || msg.includes("quota")) {
        setError("API quota exceeded. Please wait a minute and try again.");
      } else {
        setError(`Analysis failed: ${msg}. Please try again.`);
      }
    } finally {
      setLoading(false);
    }
  }, [form]);

  const handleResumeUpload = useCallback(async (file: File) => {
    setResumeError("");
    setResumeLoading(true);
    setResumeFile(file);

    try {
      const resumeText = await extractTextFromResume(file);
      if (!resumeText.trim()) {
        throw new Error("Could not extract text from file. Please use a text-based PDF or DOCX.");
      }

      const analysis = await analyzeResumeWithGemini(resumeText, form.career || "Software Engineer");
      setResumeData(analysis);

      // Extract user name from resume analysis or use form name
      const extractedName = analysis.userNameFromResume || form.userName;
      if (extractedName && extractedName !== form.userName) {
        setForm((prev) => ({ ...prev, userName: extractedName }));
        localStorage.setItem("dt_userName", extractedName);
      }

      // Generate roadmap if analysis is successful
      const roadmap = generateCareerRoadmap(form.career || "Software Engineer", analysis.careerMatch);
      setCareerRoadmap(roadmap);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[Dashboard] Resume analysis error:", msg);
      setResumeError(`Resume analysis failed: ${msg}`);
    } finally {
      setResumeLoading(false);
    }
  }, [form.career, form.userName]);

  const inputClass = "w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white/90 outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-white/30";
  const selectClass = "w-full appearance-none bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white/90 outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-all cursor-pointer";

  return (
    <div className="space-y-6">
      {/* ============================================
          SECTION 1: Career Analysis Input Form
          ============================================ */}
      <motion.div className="glass-card p-5 border border-white/[0.04]" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Search className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Career Analysis</h3>
            <p className="text-[10px] text-muted-foreground">Fill in your profile to get AI-powered insights</p>
          </div>
        </div>
        <div className={`grid grid-cols-2 md:grid-cols-3 ${form.lookingForJob === "Yes" ? "lg:grid-cols-8" : "lg:grid-cols-7"} gap-3 mb-4`}>
          {/* Name */}
          <div>
            <label className="text-[10px] text-white/40 uppercase tracking-wider font-medium mb-1 block">
              <Users className="w-3 h-3 inline mr-1" />Name
            </label>
            <input type="text" placeholder="Your name..." value={form.userName} onChange={(e) => setForm((p) => ({ ...p, userName: e.target.value }))} className={inputClass} />
          </div>
          {/* Career */}
          <div>
            <label className="text-[10px] text-white/40 uppercase tracking-wider font-medium mb-1 block">
              <Briefcase className="w-3 h-3 inline mr-1" />Career
            </label>
            <select value={form.career} onChange={(e) => setForm((p) => ({ ...p, career: e.target.value }))} className={selectClass}>
              <option value="" className="bg-[#0a0a0a]">Select career...</option>
              {CAREERS.map((c) => <option key={c} value={c} className="bg-[#0a0a0a]">{c}</option>)}
            </select>
          </div>
          {/* Country */}
          <div>
            <label className="text-[10px] text-white/40 uppercase tracking-wider font-medium mb-1 block">
              <MapPin className="w-3 h-3 inline mr-1" />Country
            </label>
            <select value={form.country} onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))} className={selectClass}>
              <option value="" className="bg-[#0a0a0a]">Select country...</option>
              {COUNTRIES.map((c) => <option key={c} value={c} className="bg-[#0a0a0a]">{c}</option>)}
            </select>
          </div>
          {/* Skills */}
          <div>
            <label className="text-[10px] text-white/40 uppercase tracking-wider font-medium mb-1 block">
              <Code className="w-3 h-3 inline mr-1" />Skills
            </label>
            <input type="text" placeholder="Python, React, SQL..." value={form.skills} onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))} className={inputClass} />
          </div>
          {/* Internships */}
          <div>
            <label className="text-[10px] text-white/40 uppercase tracking-wider font-medium mb-1 block">
              <Award className="w-3 h-3 inline mr-1" />Internships
            </label>
            <input type="number" min={0} max={20} placeholder="0" value={form.internships || ""} onChange={(e) => setForm((p) => ({ ...p, internships: Number(e.target.value) || 0 }))} className={inputClass} />
          </div>
          {/* Looking for Job */}
          <div>
            <label className="text-[10px] text-white/40 uppercase tracking-wider font-medium mb-1 block">
              <Briefcase className="w-3 h-3 inline mr-1" />Pursuing Job?
            </label>
            <select value={form.lookingForJob} onChange={(e) => setForm((p) => ({ ...p, lookingForJob: e.target.value }))} className={selectClass}>
              <option value="Yes" className="bg-[#0a0a0a]">Yes</option>
              <option value="No" className="bg-[#0a0a0a]">No</option>
            </select>
          </div>
          {/* Current Income */}
          {form.lookingForJob === "Yes" && (
            <div>
              <label className="text-[10px] text-white/40 uppercase tracking-wider font-medium mb-1 block">
                <DollarSign className="w-3 h-3 inline mr-1" />Current Income
              </label>
              <input type="text" placeholder="e.g. $50K" value={form.currentIncome} onChange={(e) => setForm((p) => ({ ...p, currentIncome: e.target.value }))} className={inputClass} />
            </div>
          )}
          {/* Experience */}
          <div>
            <label className="text-[10px] text-white/40 uppercase tracking-wider font-medium mb-1 block">
              <Clock className="w-3 h-3 inline mr-1" />Experience (yrs)
            </label>
            <input type="text" placeholder="0 (optional)" value={form.experience} onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))} className={inputClass} />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleAnalyze} disabled={loading || !form.career} className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary/20 border border-primary/30 text-sm font-medium text-primary hover:bg-primary/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? "Analyzing..." : "Analyze Career"}
          </button>
          {error && <span className="text-xs text-red-400">{error}</span>}
          {data && !loading && (
            <span className="text-[11px] text-primary/70">
              Results updated for <span className="font-semibold text-primary">{data.futureIncomeEstimate ? form.career : "career"}</span>
            </span>
          )}
        </div>
      </motion.div>

      {/* ============================================
          SECTION 2: Resume Upload & Analysis (NEW)
          ============================================ */}
      <motion.div className="glass-card p-6 border border-white/[0.04]" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <FileText className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Resume Analysis</h3>
              <p className="text-[10px] text-muted-foreground">Upload your resume for AI-powered career insights</p>
            </div>
          </div>
          {resumeData && (
            <button onClick={() => generatePdfReport(form, data || ({ careerPredictionScore: 0 } as any), resumeData)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400 hover:bg-emerald-500/20 transition-all">
              <Download className="w-3.5 h-3.5" />
              Download Report
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Upload Area */}
          <div className="md:col-span-1">
            <label className="block cursor-pointer">
              <div className="relative group border-2 border-dashed border-white/[0.1] rounded-lg p-6 hover:border-primary/30 transition-all hover:bg-primary/5 active:border-primary/50">
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleResumeUpload(file);
                  }}
                  className="hidden"
                  disabled={resumeLoading}
                />
                <div className="flex flex-col items-center text-center">
                  <Upload className={`w-6 h-6 mb-2 ${resumeLoading ? "text-primary/50 animate-pulse" : "text-primary/60"}`} />
                  <p className="text-xs font-medium text-white/70 mb-1">
                    {resumeFile ? resumeFile.name : "Upload Resume"}
                  </p>
                  <p className="text-[10px] text-muted-foreground">PDF, DOCX, or TXT</p>
                  {resumeLoading && <p className="text-[10px] text-primary mt-2">Analyzing...</p>}
                </div>
              </div>
            </label>
            {resumeError && (
              <motion.div className="mt-2 p-2 rounded-lg bg-red-500/10 border border-red-500/20 flex gap-2" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}>
                <AlertCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-red-300">{resumeError}</p>
              </motion.div>
            )}
          </div>

          {/* Resume Metrics (NEW) */}
          {resumeData && (
            <motion.div className="md:col-span-2 space-y-3" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
              {/* Resume Score Card */}
              <div className="grid grid-cols-3 gap-3">
                <motion.div className="bg-white/[0.02] rounded-lg p-4 border border-white/[0.05] text-center" whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
                  <div className="text-3xl font-bold text-primary mb-1">{resumeData.resumeScore}</div>
                  <p className="text-[10px] text-muted-foreground">Resume Score</p>
                </motion.div>
                <motion.div className="bg-white/[0.02] rounded-lg p-4 border border-white/[0.05] text-center" whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
                  <div className="text-3xl font-bold text-blue-400 mb-1">{resumeData.careerMatch}%</div>
                  <p className="text-[10px] text-muted-foreground">Career Match</p>
                </motion.div>
                <motion.div className="bg-white/[0.02] rounded-lg p-4 border border-white/[0.05] text-center" whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
                  <div className="text-3xl font-bold text-emerald-400 mb-1">{resumeData.skillsDetected.length}</div>
                  <p className="text-[10px] text-muted-foreground">Skills Detected</p>
                </motion.div>
              </div>

              {/* Strengths & Improvements */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-emerald-500/10 rounded-lg p-3 border border-emerald-500/20">
                  <div className="flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <p className="text-[11px] font-semibold text-emerald-400">Strengths</p>
                  </div>
                  <ul className="space-y-1">
                    {resumeData.strengths.map((s, i) => (
                      <li key={i} className="text-[10px] text-white/70">• {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-yellow-500/10 rounded-lg p-3 border border-yellow-500/20">
                  <div className="flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />
                    <p className="text-[11px] font-semibold text-yellow-400">Improve</p>
                  </div>
                  <ul className="space-y-1">
                    {resumeData.improvements.map((imp, i) => (
                      <li key={i} className="text-[10px] text-white/70">• {imp}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        {/* Left main content */}
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold mb-1">Welcome back, {form.userName || "User"}</h1>
            <p className="text-sm text-muted-foreground">
              Here's your AI-powered decision insights overview.
            </p>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {stats.map((s, i) => (
              <motion.div key={`${s.label}-${s.value}`} className="glass-card-hover p-4 hover:shadow-lg transition-shadow" {...anim(i * 0.08)}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] text-muted-foreground">{s.label}</span>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <AnimatePresence mode="wait">
                  <motion.div key={s.value} className="text-2xl font-bold mb-1" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
                    {s.value}
                  </motion.div>
                </AnimatePresence>
                <div className="flex items-center gap-1 text-[11px] text-primary">
                  <ArrowUpRight className="w-3 h-3" />
                  {s.change} from last month
                </div>
              </motion.div>
            ))}
          </div>

          {/* Charts row */}
          <div className="grid md:grid-cols-2 gap-6">
            <motion.div className="glass-card p-5 hover:shadow-lg transition-shadow" {...anim(0.35)}>
              <h3 className="text-xs font-medium mb-4 text-muted-foreground uppercase tracking-wide">
                Salary Growth Over Time (K$)
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={salaryLine}>
                  <defs>
                    <linearGradient id="salaryGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(174,72%,56%)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(174,72%,56%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="year" tick={{ fill: "#888", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#888", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="salary" stroke="hsl(174,72%,56%)" strokeWidth={2} fill="url(#salaryGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            <motion.div className="glass-card p-5 hover:shadow-lg transition-shadow" {...anim(0.4)}>
              <h3 className="text-xs font-medium mb-4 text-muted-foreground uppercase tracking-wide">
                Languages & Tools to Prepare {form.career && <span className="text-primary">· {form.career}</span>}
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={skillDemand}>
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(200,100%,60%)" />
                      <stop offset="100%" stopColor="hsl(174,72%,56%)" />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" tick={{ fill: "#888", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#888", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" fill="url(#barGrad)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* Skill Gap Analysis (NEW) */}
          {resumeData && resumeData.missingSkills.length > 0 && (
            <motion.div className="glass-card p-5 border border-yellow-500/20 bg-yellow-500/5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-yellow-400" />
                <h3 className="text-sm font-semibold text-yellow-400">Skill Gap Analysis</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] text-muted-foreground mb-3 uppercase font-semibold">Your Detected Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {resumeData.skillsDetected.map((skill, i) => (
                      <motion.span key={i} className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] border border-emerald-500/30" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                        {skill}
                      </motion.span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground mb-3 uppercase font-semibold">Missing for {form.career}</p>
                  <div className="flex flex-wrap gap-2">
                    {resumeData.missingSkills.map((skill, i) => (
                      <motion.span key={i} className="px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-[10px] border border-orange-500/30" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                        {skill}
                      </motion.span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Career Roadmap Timeline (NEW) */}
          {careerRoadmap.length > 0 && (
            <motion.div className="glass-card p-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Milestone className="w-5 h-5 text-primary" />
                  <h3 className="text-sm font-semibold">Career Roadmap (12-18 months)</h3>
                </div>
                <button onClick={() => setShowRoadmap(!showRoadmap)} className="text-[11px] text-primary hover:underline flex items-center gap-1">
                  {showRoadmap ? "Hide" : "View"} <ChevronRight className={`w-3 h-3 transition-transform ${showRoadmap ? "rotate-90" : ""}`} />
                </button>
              </div>

              <AnimatePresence>
                {showRoadmap && (
                  <motion.div className="space-y-3" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                    {careerRoadmap.map((step, idx) => (
                      <motion.div key={idx} className="relative border-l-2 border-primary/30 pl-4 pb-2" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.1 }}>
                        <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-primary border-2 border-background" />
                        <div className="mb-2">
                          <h4 className="text-sm font-semibold text-white mb-1">{step.phase}</h4>
                          <p className="text-[10px] text-muted-foreground mb-2">{step.duration}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground"><span className="text-white/70 font-medium">Skills:</span> {step.skills.join(", ")}</p>
                          <p className="text-[10px] text-muted-foreground"><span className="text-white/70 font-medium">Milestones:</span></p>
                          <ul className="text-[10px] text-muted-foreground ml-4">
                            {step.milestones.map((m, i) => (
                              <li key={i} className="list-disc">• {m}</li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Bottom row */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Skills to Learn */}
            <motion.div className="glass-card p-5" {...anim(0.5)}>
              <h3 className="text-xs font-medium mb-4 text-muted-foreground uppercase tracking-wide">
                Skills to Learn {form.career && <span className="text-primary">· {form.career}</span>}
              </h3>
              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {skillsToLearn.map((skill, i) => (
                  <motion.div
                    key={`${skill.name}-${i}`}
                    className="bg-white/[0.03] rounded-lg p-3 border border-white/[0.04] hover:border-primary/20 hover:bg-white/[0.05] transition-all"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.08 }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{skill.name}</span>
                      <span className={`text-[9px] px-2 py-1 rounded-full font-medium ${
                        skill.priority === "High" ? "bg-red-500/15 text-red-400" :
                        skill.priority === "Medium" ? "bg-yellow-500/15 text-yellow-400" :
                        "bg-green-500/15 text-green-400"
                      }`}>{skill.priority}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">{skill.description}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Top Tools to Learn chart */}
            <motion.div className="glass-card p-5" {...anim(0.45)}>
              <h3 className="text-xs font-medium mb-4 text-muted-foreground uppercase tracking-wide">
                Top Tools & Frameworks {form.career && <span className="text-primary">· {form.career}</span>}
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={toolsToLearn} layout="vertical">
                  <defs>
                    <linearGradient id="toolGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="hsl(265,60%,55%)" />
                      <stop offset="100%" stopColor="hsl(200,100%,60%)" />
                    </linearGradient>
                  </defs>
                  <XAxis type="number" tick={{ fill: "#888", fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <YAxis type="category" dataKey="name" tick={{ fill: "#888", fontSize: 10 }} axisLine={false} tickLine={false} width={80} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => [`${value}%`, "Importance"]} />
                  <Bar dataKey="value" fill="url(#toolGrad)" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          </div>
        </div>

        {/* Right profile analytics panel */}
        <motion.aside className="space-y-4" {...anim(0.2)}>
          {/* Profile card */}
          <div className="glass-card p-5">
            <div className="flex flex-col items-center text-center mb-5">
              <img
                src="/logo-icon.png"
                alt="Profile"
                className="w-16 h-16 rounded-full object-cover mb-3 shadow-lg border-2 border-primary/30"
              />
              <h3 className="text-sm font-bold">{form.userName || "User"}</h3>
              <p className="text-[11px] text-muted-foreground">Student · Career Explorer</p>
            </div>

            {/* Career Match Score - circular */}
            <div className="flex justify-center mb-4">
              <div className="relative w-24 h-24">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r="40" fill="none" stroke="hsl(220,10%,14%)" strokeWidth="6" />
                  <motion.circle
                    cx="48" cy="48" r="40" fill="none"
                    stroke="hsl(174,72%,56%)"
                    strokeWidth="6" strokeLinecap="round"
                    initial={{ strokeDasharray: "0 251" }}
                    animate={{ strokeDasharray: `${careerMatchScore * 2.51} 251` }}
                    transition={{ duration: 0.8 }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <AnimatePresence mode="wait">
                    <motion.span key={careerMatchScore} className="text-lg font-bold" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      {careerMatchScore}%
                    </motion.span>
                  </AnimatePresence>
                  <span className="text-[9px] text-muted-foreground">Match</span>
                </div>
              </div>
            </div>
            <p className="text-[10px] text-center text-muted-foreground mb-4">Career Match Score</p>

            {/* Income Growth sparkline */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] text-muted-foreground">Income Growth</span>
                <AnimatePresence mode="wait">
                  <motion.span key={incomeGrowthPct} className="text-[11px] font-semibold text-primary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {incomeGrowthPct}
                  </motion.span>
                </AnimatePresence>
              </div>
              <ResponsiveContainer width="100%" height={50}>
                <AreaChart data={incomeSparkline}>
                  <defs>
                    <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(200,100%,60%)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(200,100%,60%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="v" stroke="hsl(200,100%,60%)" strokeWidth={1.5} fill="url(#sparkGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Stress Level bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] text-muted-foreground">Stress Level</span>
                <AnimatePresence mode="wait">
                  <motion.span key={stressPct} className="text-[11px] font-semibold text-purple-400" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {stressPct}%
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: "linear-gradient(90deg, hsl(265,60%,55%), hsl(200,100%,60%))" }}
                  initial={{ width: 0 }}
                  animate={{ width: `${stressPct}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
            </div>

            {/* Market Stability bar */}
            <div className="mb-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] text-muted-foreground">Market Stability</span>
                <AnimatePresence mode="wait">
                  <motion.span key={marketStability} className="text-[11px] font-semibold text-primary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {marketStability}%
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${marketStability}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
            </div>
          </div>

          {/* AI Insight card */}
          <div className="glass-card p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-full blur-2xl" />
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <Brain className="w-3.5 h-3.5 text-primary" />
              </div>
              <span className="text-xs font-semibold">AI Insight</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={aiInsight}
                className="text-[12px] text-muted-foreground leading-relaxed mb-3"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                dangerouslySetInnerHTML={{ __html: `"${aiInsight}"` }}
              />
            </AnimatePresence>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Zap className="w-3 h-3 text-primary" />
                <span className="text-[10px] text-muted-foreground">Confidence: <span className="text-primary font-medium">{data ? `${Math.max(data.careerMatchScore, 70)}%` : "92%"}</span></span>
              </div>
              <ResponsiveContainer width={60} height={24}>
                <LineChart data={[{ v: 20 }, { v: 35 }, { v: 28 }, { v: 45 }, { v: 42 }, { v: 58 }]}>
                  <Line type="monotone" dataKey="v" stroke="hsl(174,72%,56%)" strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <motion.div className="glass-card p-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-xs font-semibold">Recommendations</span>
              </div>
              <ul className="space-y-2">
                {recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-[12px] text-muted-foreground">
                    <span className="text-primary mt-0.5">•</span>
                    {r}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Quick actions */}
          <div className="glass-card p-4">
            <h4 className="text-xs font-semibold mb-3 uppercase tracking-wide">Quick Actions</h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => navigate("/dashboard/simulator")}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-white/5 border border-white/5 text-[11px] text-muted-foreground hover:text-foreground hover:bg-white/10 hover:border-white/10 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                New Simulation
              </button>
              <button
                onClick={() => navigate("/dashboard/trends")}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-white/5 border border-white/5 text-[11px] text-muted-foreground hover:text-foreground hover:bg-white/10 hover:border-white/10 transition-all"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                View Trends
              </button>
            </div>
          </div>
        </motion.aside>
      </div>
    </div>
  );
};

export default Dashboard;
