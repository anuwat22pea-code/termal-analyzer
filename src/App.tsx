import React, { useState, useEffect, useRef } from "react";
import { 
  Flame, 
  Upload, 
  History, 
  BookOpen, 
  Settings, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Trash2, 
  Sliders, 
  RefreshCw, 
  Printer, 
  Eye, 
  ChevronRight, 
  Info, 
  FileCheck, 
  Thermometer, 
  ArrowRight,
  ShieldAlert,
  ClipboardList,
  Check
} from "lucide-react";
import { SAMPLE_THERMAL_IMAGES, SAMPLE_ANALYSIS_RECORDS, ELECTRICAL_STANDARDS } from "./data/samples";
import { HotSpotAnalysis, AnalysisRecord, RiskLevel, MaintenanceStatus } from "./types";

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<"analyze" | "history" | "standards">("analyze");
  
  // File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Technical parameters form state
  const [deviceCategory, setDeviceCategory] = useState<string>("unknown");
  const [ambientTemp, setAmbientTemp] = useState<string>("");
  const [estimatedHotSpotTemp, setEstimatedHotSpotTemp] = useState<string>("");
  const [equipmentName, setEquipmentName] = useState<string>("");
  const [equipmentTitle, setEquipmentTitle] = useState<string>("");

  // Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<HotSpotAnalysis | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // History logs state
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [filterRisk, setFilterRisk] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState<string>("");

  // Load records from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem("electrotherm_records");
    if (saved) {
      try {
        setRecords(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading records from localStorage", e);
      }
    } else {
      // Seed with sample records if empty
      const initialRecords = SAMPLE_ANALYSIS_RECORDS.map((rec, idx) => ({
        ...rec,
        id: `seed-${idx}`,
        equipmentName: rec.equipmentName || `EQ-${100 + idx}`
      })) as AnalysisRecord[];
      setRecords(initialRecords);
      localStorage.setItem("electrotherm_records", JSON.stringify(initialRecords));
    }
  }, []);

  // Save records to local storage when changed
  const saveRecords = (newRecords: AnalysisRecord[]) => {
    setRecords(newRecords);
    localStorage.setItem("electrotherm_records", JSON.stringify(newRecords));
  };

  // Drag and drop handlers
  const [isDragging, setIsDragging] = useState<boolean>(false);
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMessage("กรุณาอัปโหลดไฟล์รูปภาพเท่านั้น (เช่น PNG, JPEG, SVG)");
      return;
    }
    
    // Max 10MB limit
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("ขนาดรูปภาพต้องไม่เกิน 10MB");
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
      // Reset previous analysis when new image uploaded
      setAnalysisResult(null);
      // Try to preset title based on file name
      const nameWithoutExt = file.name.split(".")[0];
      setEquipmentTitle(nameWithoutExt);
    };
    reader.readAsDataURL(file);
  };

  // Helper to load sample engineering case
  const loadSampleCase = (key: "transformer" | "breaker" | "splice") => {
    setErrorMessage(null);
    setSelectedFile(null);
    
    let imageSrc = "";
    let sampleData: Omit<AnalysisRecord, "id"> | undefined;
    
    if (key === "transformer") {
      imageSrc = SAMPLE_THERMAL_IMAGES.transformer;
      sampleData = SAMPLE_ANALYSIS_RECORDS[0];
    } else if (key === "breaker") {
      imageSrc = SAMPLE_THERMAL_IMAGES.breaker;
      sampleData = SAMPLE_ANALYSIS_RECORDS[1];
    } else {
      imageSrc = SAMPLE_THERMAL_IMAGES.splice;
      sampleData = SAMPLE_ANALYSIS_RECORDS[2];
    }
    
    setImagePreview(imageSrc);
    setDeviceCategory(sampleData.deviceCategory);
    setAmbientTemp(sampleData.ambientTemp?.toString() || "");
    setEstimatedHotSpotTemp(sampleData.estimatedHotSpotTemp?.toString() || "");
    setEquipmentTitle(sampleData.title);
    setEquipmentName(sampleData.equipmentName || "");
    setAnalysisResult(null); // Clear previous output to let users click "Analyze"
  };

  // Trigger Gemini Analysis API
  const handleAnalyze = async () => {
    if (!imagePreview) {
      setErrorMessage("กรุณาอัปโหลดรูปภาพหรือเลือกกรณีตัวอย่างก่อนวิเคราะห์");
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(null);
    setAnalysisResult(null);

    try {
      const response = await fetch("/api/analyze-hotspot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageBase64: imagePreview,
          mimeType: imagePreview.startsWith("data:image/svg+xml") ? "image/svg+xml" : "image/jpeg",
          ambientTemp: ambientTemp ? parseFloat(ambientTemp) : undefined,
          estimatedHotSpotTemp: estimatedHotSpotTemp ? parseFloat(estimatedHotSpotTemp) : undefined,
          deviceCategory,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "ไม่สามารถวิเคราะห์ข้อมูลภาพได้สำเร็จ");
      }

      const result: HotSpotAnalysis = await response.json();
      setAnalysisResult(result);

      // Automatically create a record and save to history
      const newRecord: AnalysisRecord = {
        id: `rec-${Date.now()}`,
        title: equipmentTitle || `${result.equipmentType} (${result.riskLevel})`,
        equipmentName: equipmentName || `EQ-${Math.floor(100000 + Math.random() * 900000)}`,
        date: new Date().toISOString().split("T")[0],
        imageUrl: imagePreview,
        deviceCategory: deviceCategory !== "unknown" ? deviceCategory : "Unspecified",
        ambientTemp: ambientTemp ? parseFloat(ambientTemp) : undefined,
        estimatedHotSpotTemp: estimatedHotSpotTemp ? parseFloat(estimatedHotSpotTemp) : result.estimatedMaxTemp,
        status: "pending",
        analysis: result,
        notes: "ได้รับการวิเคราะห์จากระบบปัญญาประดิษฐ์ ElectroTherm AI"
      };

      saveRecords([newRecord, ...records]);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์วิเคราะห์");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Delete analysis record
  const handleDeleteRecord = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("คุณแน่ใจหรือไม่ว่าต้องการลบประวัติตรวจสอบรายการนี้?")) {
      const updated = records.filter(r => r.id !== id);
      saveRecords(updated);
      if (selectedRecordId === id) {
        setSelectedRecordId(null);
      }
    }
  };

  // Update maintenance status
  const handleUpdateStatus = (id: string, status: MaintenanceStatus, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = records.map(r => {
      if (r.id === id) {
        return { ...r, status };
      }
      return r;
    });
    saveRecords(updated);
  };

  // Save inline note editing
  const handleSaveNotes = (id: string) => {
    const updated = records.map(r => {
      if (r.id === id) {
        return { ...r, notes: tempNotes };
      }
      return r;
    });
    saveRecords(updated);
    setEditingNotesId(null);
  };

  // Start inline editing
  const startEditingNotes = (id: string, currentNotes: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingNotesId(id);
    setTempNotes(currentNotes || "");
  };

  // View detailed analysis from history tab
  const handleViewRecordDetail = (record: AnalysisRecord) => {
    setImagePreview(record.imageUrl);
    setDeviceCategory(record.deviceCategory);
    setAmbientTemp(record.ambientTemp?.toString() || "");
    setEstimatedHotSpotTemp(record.estimatedHotSpotTemp?.toString() || "");
    setEquipmentTitle(record.title);
    setEquipmentName(record.equipmentName || "");
    setAnalysisResult(record.analysis);
    setActiveTab("analyze");
  };

  // Auto calculate Delta T dynamically on UI for helpful UX
  const computedDeltaT = (() => {
    if (ambientTemp && estimatedHotSpotTemp) {
      const diff = parseFloat(estimatedHotSpotTemp) - parseFloat(ambientTemp);
      return isNaN(diff) ? null : parseFloat(diff.toFixed(1));
    }
    return null;
  })();

  // Render SVG hazard gauge dynamically
  const renderHazardGauge = (level: RiskLevel) => {
    let angle = -90; // Default Normal (-90 deg corresponds to left side)
    let color = "#10b981"; // Emerald
    
    if (level === "MONITOR") {
      angle = -30;
      color = "#f59e0b"; // Amber
    } else if (level === "URGENT") {
      angle = 30;
      color = "#f97316"; // Orange
    } else if (level === "CRITICAL") {
      angle = 90;
      color = "#ef4444"; // Rose/Red
    }

    return (
      <div className="flex flex-col items-center">
        <div className="relative w-48 h-28">
          <svg className="w-full h-full" viewBox="0 0 100 50">
            {/* Gauge outer track backgrounds */}
            {/* Normal: Green (from 0 to 45 deg roughly) */}
            <path d="M 10 50 A 40 40 0 0 1 30 18" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
            <path d="M 10 50 A 40 40 0 0 1 30 18" fill="none" stroke="#10b981" strokeWidth="8" strokeDasharray="30 100" />
            
            {/* Monitor: Yellow */}
            <path d="M 30 18 A 40 40 0 0 1 50 10" fill="none" stroke="#f59e0b" strokeWidth="8" />
            
            {/* Urgent: Orange */}
            <path d="M 50 10 A 40 40 0 0 1 70 18" fill="none" stroke="#f97316" strokeWidth="8" />
            
            {/* Critical: Red */}
            <path d="M 70 18 A 40 40 0 0 1 90 50" fill="none" stroke="#ef4444" strokeWidth="8" />

            {/* Pivot pin center */}
            <circle cx="50" cy="50" r="4" fill="#ffffff" />
            
            {/* Needle indicator pointer */}
            <line 
              x1="50" 
              y1="50" 
              x2="50" 
              y2="15" 
              stroke="#ffffff" 
              strokeWidth="2.5" 
              strokeLinecap="round"
              style={{
                transform: `rotate(${angle}deg)`,
                transformOrigin: "50px 50px",
                transition: "transform 1.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
              }}
            />
          </svg>
          <div className="absolute bottom-0 inset-x-0 text-center">
            <span className={`text-xs font-mono font-bold tracking-wider px-2.5 py-0.5 rounded-md border ${
              level === "CRITICAL" ? "bg-red-950/40 text-red-400 border-red-500/30" :
              level === "URGENT" ? "bg-orange-950/40 text-orange-400 border-orange-500/30" :
              level === "MONITOR" ? "bg-amber-950/40 text-amber-400 border-amber-500/30" :
              "bg-emerald-950/40 text-emerald-400 border-emerald-500/30"
            }`}>
              {level === "CRITICAL" ? "CRITICAL (วิกฤต)" :
               level === "URGENT" ? "URGENT (เร่งด่วน)" :
               level === "MONITOR" ? "MONITOR (เฝ้าระวัง)" :
               "NORMAL (ปกติ)"}
            </span>
          </div>
        </div>
      </div>
    );
  };

  // Print function
  const handlePrint = () => {
    window.print();
  };

  // Filtered History Records
  const filteredRecords = records.filter(rec => {
    const riskMatch = filterRisk === "ALL" || rec.analysis.riskLevel === filterRisk;
    const statusMatch = filterStatus === "ALL" || rec.status === filterStatus;
    return riskMatch && statusMatch;
  });

  return (
    <div className="min-h-screen bg-[#050505] text-slate-200 font-sans flex flex-col antialiased selection:bg-red-500/30 selection:text-white">
      {/* HEADER BAR - Immersive Dark Industrial Layout */}
      <header className="no-print bg-black/40 backdrop-blur-xl border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo and Brand Name */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]">
                <Flame className="w-5.5 h-5.5 animate-pulse" />
              </div>
              <div>
                <h1 className="text-base font-bold font-display tracking-wider text-white leading-none">
                  VOLT<span className="text-red-500">GUARD</span> THERMAL AI
                </h1>
                <p className="text-[10px] text-slate-400 font-mono mt-1 uppercase tracking-widest">ElectroTherm Smart Diagnostics</p>
              </div>
            </div>

            {/* Desktop Navigation Tabs */}
            <nav className="flex space-x-1 bg-white/5 border border-white/10 p-1 rounded-xl">
              <button
                id="btn-nav-analyze"
                onClick={() => setActiveTab("analyze")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === "analyze"
                    ? "bg-white/10 text-white border border-white/15 shadow-md"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Sliders className="w-4 h-4 text-red-500" />
                <span>วิเคราะห์ความร้อน</span>
              </button>
              <button
                id="btn-nav-history"
                onClick={() => setActiveTab("history")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === "history"
                    ? "bg-white/10 text-white border border-white/15 shadow-md"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <History className="w-4 h-4 text-orange-500" />
                <span>ประวัติตรวจสอบ</span>
                {records.length > 0 && (
                  <span className="bg-white/10 border border-white/15 text-slate-300 text-xxs font-mono font-bold px-1.5 py-0.5 rounded-full ml-1">
                    {records.length}
                  </span>
                )}
              </button>
              <button
                id="btn-nav-standards"
                onClick={() => setActiveTab("standards")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === "standards"
                    ? "bg-white/10 text-white border border-white/15 shadow-md"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <BookOpen className="w-4 h-4 text-emerald-500" />
                <span>มาตรฐานวิศวกรรม</span>
              </button>
            </nav>

            {/* Technical API Indicator in Header */}
            <div className="hidden md:flex items-center space-x-2.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <span className="text-xs font-mono font-medium text-slate-300">
                SENSOR: AX-700 / GEMINI ACTIVE
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* TAB 1: ANALYZE THERMOGRAPHY */}
        {activeTab === "analyze" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT INPUT COLUMN (5/12 grid spacing) */}
            <div className="no-print lg:col-span-5 space-y-6">
              
              {/* Image Input Selection Card */}
              <div className="bg-[#080808] rounded-2xl border border-white/10 p-5 shadow-[0_0_20px_rgba(0,0,0,0.8)]">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-sm font-bold text-white tracking-tight flex items-center space-x-2">
                    <Thermometer className="w-4 h-4 text-red-500" />
                    <span>ภาพถ่ายความร้อนและพารามิเตอร์</span>
                  </h2>
                  <span className="text-xs text-slate-400 font-mono">10MB MAX</span>
                </div>

                {/* Upload Area Box */}
                <div
                  id="drop-zone"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                    isDragging 
                      ? "border-red-500 bg-red-500/10" 
                      : imagePreview 
                        ? "border-white/10 bg-white/5 hover:bg-white/10" 
                        : "border-white/20 hover:border-red-500/40 hover:bg-white/5"
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  
                  {imagePreview ? (
                    <div className="relative group scan-animation rounded-lg overflow-hidden border border-white/15 aspect-4/3 max-h-56 flex items-center justify-center bg-black">
                      <img
                        src={imagePreview}
                        alt="Thermogram Preview"
                        className="max-h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <p className="text-white text-xs font-semibold flex items-center space-x-1 bg-red-600 px-3 py-1.5 rounded-lg shadow-lg">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
                          <span>เปลี่ยนรูปภาพ</span>
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4">
                      <div className="mx-auto w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500 mb-3 shadow-[0_0_15px_rgba(220,38,38,0.25)]">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-semibold text-slate-200">คลิกหรือลากวางภาพถ่ายความร้อน</p>
                      <p className="text-xs text-slate-500 mt-1">ไฟล์รูปภาพ PNG, JPG, JPEG หรือภาพอินฟราเรด</p>
                    </div>
                  )}
                </div>

                {/* Engineering Sample Case Selection */}
                <div className="mt-5 pt-4 border-t border-white/10">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                    ภาพตัวอย่างระดับวิศวกรรม (Engineering Samples)
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      id="btn-sample-transformer"
                      onClick={() => loadSampleCase("transformer")}
                      className="group flex flex-col items-center p-2 rounded-lg border border-white/10 bg-white/5 hover:border-red-500/50 hover:bg-red-500/5 transition text-left"
                    >
                      <div className="w-full aspect-video rounded-md overflow-hidden bg-black flex items-center justify-center border border-white/10">
                        <img 
                          src={SAMPLE_THERMAL_IMAGES.transformer} 
                          alt="Transformer Sample" 
                          className="max-h-full object-contain group-hover:scale-105 transition duration-300"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-300 mt-1.5 text-center leading-tight truncate w-full">
                        หม้อแปลงไฟฟ้า
                      </span>
                    </button>

                    <button
                      id="btn-sample-breaker"
                      onClick={() => loadSampleCase("breaker")}
                      className="group flex flex-col items-center p-2 rounded-lg border border-white/10 bg-white/5 hover:border-orange-500/50 hover:bg-orange-500/5 transition text-left"
                    >
                      <div className="w-full aspect-video rounded-md overflow-hidden bg-black flex items-center justify-center border border-white/10">
                        <img 
                          src={SAMPLE_THERMAL_IMAGES.breaker} 
                          alt="Breaker Sample" 
                          className="max-h-full object-contain group-hover:scale-105 transition duration-300"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-300 mt-1.5 text-center leading-tight truncate w-full">
                        แผงเบรกเกอร์
                      </span>
                    </button>

                    <button
                      id="btn-sample-splice"
                      onClick={() => loadSampleCase("splice")}
                      className="group flex flex-col items-center p-2 rounded-lg border border-white/10 bg-white/5 hover:border-amber-500/50 hover:bg-amber-500/5 transition text-left"
                    >
                      <div className="w-full aspect-video rounded-md overflow-hidden bg-black flex items-center justify-center border border-white/10">
                        <img 
                          src={SAMPLE_THERMAL_IMAGES.splice} 
                          alt="Cable Joint Sample" 
                          className="max-h-full object-contain group-hover:scale-105 transition duration-300"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-300 mt-1.5 text-center leading-tight truncate w-full">
                        จุดต่อสายไฟ
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Technical Parameters Form */}
              <div className="bg-[#080808] rounded-2xl border border-white/10 p-5 shadow-[0_0_20px_rgba(0,0,0,0.8)]">
                <h2 className="text-sm font-bold text-white tracking-tight flex items-center space-x-2 mb-4">
                  <Sliders className="w-4 h-4 text-red-500" />
                  <span>ข้อมูลจำเพาะอุปกรณ์และอุณหภูมิ</span>
                </h2>

                <div className="space-y-4">
                  {/* Equipment Title */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                      ชื่ออุปกรณ์ / รหัสตู้ไฟอ้างอิง
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น TR-04, DB-Main-1, ขั้วแยกไฟฉลากทอง"
                      value={equipmentTitle}
                      onChange={(e) => setEquipmentTitle(e.target.value)}
                      className="w-full text-sm px-3 py-2 rounded-lg border border-white/10 bg-black/40 text-white focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 placeholder-slate-600"
                    />
                  </div>

                  {/* Device Category Dropdown */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                      ประเภทอุปกรณ์ไฟฟ้า
                    </label>
                    <select
                      value={deviceCategory}
                      onChange={(e) => setDeviceCategory(e.target.value)}
                      className="w-full text-sm px-3 py-2 rounded-lg border border-white/10 bg-[#080808] text-white focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                    >
                      <option className="bg-[#080808]" value="unknown">ไม่ทราบชนิดชัดเจน (ให้ AI สแกนระบุ)</option>
                      <option className="bg-[#080808]" value="Transformer">หม้อแปลงไฟฟ้า (Transformer)</option>
                      <option className="bg-[#080808]" value="Circuit Breaker">เซอร์กิตเบรกเกอร์ (Circuit Breaker)</option>
                      <option className="bg-[#080808]" value="Cable Joint">จุดเชื่อมต่อสายไฟ (Cable Joint/Splice)</option>
                      <option className="bg-[#080808]" value="Busbar Connection">บัสบาร์ทองแดง (Busbar Connection)</option>
                      <option className="bg-[#080808]" value="Disconnect Switch">สวิตช์ใบมีด (Disconnect/LBS)</option>
                      <option className="bg-[#080808]" value="Capacitor Bank">ตัวเก็บประจุไฟ (Capacitor Bank)</option>
                    </select>
                  </div>

                  {/* Ambient Temp & Hot Spot Temp Fields (Parallel Grid) */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                        อุณหภูมิแวดล้อม (°C)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          placeholder="เช่น 30"
                          value={ambientTemp}
                          onChange={(e) => setAmbientTemp(e.target.value)}
                          className="w-full text-sm pl-3 pr-10 py-2 rounded-lg border border-white/10 bg-black/40 text-white focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 placeholder-slate-600"
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-500 font-mono text-xs">
                          °C
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                        อุณหภูมิจุดร้อนสูงสุด (°C)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          placeholder="เช่น 75"
                          value={estimatedHotSpotTemp}
                          onChange={(e) => setEstimatedHotSpotTemp(e.target.value)}
                          className="w-full text-sm pl-3 pr-10 py-2 rounded-lg border border-white/10 bg-black/40 text-white focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 placeholder-slate-600"
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-500 font-mono text-xs">
                          °C
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Live Delta T feedback to user if both fields are filled */}
                  {computedDeltaT !== null && (
                    <div className="p-3.5 rounded-xl border bg-white/5 flex items-center justify-between border-white/10">
                      <div className="flex items-center space-x-2">
                        <Thermometer className="w-4 h-4 text-red-500" />
                        <span className="text-xs font-semibold text-slate-300">ค่าผลต่างอุณหภูมิคำนวณ:</span>
                      </div>
                      <span className={`font-mono text-sm font-bold ${
                        computedDeltaT > 40 ? "text-red-400" :
                        computedDeltaT > 20 ? "text-orange-400" :
                        computedDeltaT > 10 ? "text-amber-400" : "text-emerald-400"
                      }`}>
                        &Delta;T = {computedDeltaT} °C
                      </span>
                    </div>
                  )}

                  {/* Errors display */}
                  {errorMessage && (
                    <div className="p-3 bg-red-950/20 border border-red-500/30 rounded-lg flex items-start space-x-2 text-red-400 text-xs font-medium">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Trigger Button */}
                  <button
                    id="btn-trigger-analysis"
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || !imagePreview}
                    className="w-full py-3 bg-red-600 hover:bg-red-500 disabled:bg-white/5 disabled:text-slate-500 text-white font-bold rounded-xl shadow-lg shadow-red-900/20 transition-all uppercase tracking-widest text-sm flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    {isAnalyzing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>AI กำลังวิเคราะห์สแกนจุดร้อน...</span>
                      </>
                    ) : (
                      <>
                        <Flame className="w-4 h-4 text-white animate-pulse" />
                        <span>วิเคราะห์จุดร้อนด้วย AI</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT OUTPUT COLUMN (7/12 grid spacing) */}
            <div className="lg:col-span-7">
              {isAnalyzing ? (
                /* Scanning State Loader Card */
                <div className="bg-[#080808] rounded-2xl border border-white/10 p-8 shadow-2xl text-center min-h-[450px] flex flex-col justify-center items-center relative overflow-hidden">
                  {/* Glowing Scanning Overlay Effect */}
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_15px_#dc2626] animate-pulse"></div>
                  
                  <div className="relative mb-6">
                    <div className="w-20 h-20 rounded-full border-4 border-white/5 border-t-red-500 animate-spin flex items-center justify-center">
                      <Flame className="w-10 h-10 text-red-500" />
                    </div>
                    {/* Pulsing glow ring */}
                    <div className="absolute inset-0 rounded-full border-4 border-red-500/20 animate-ping opacity-35"></div>
                  </div>
                  <h3 className="text-base font-bold text-white tracking-wider">กำลังสแกนวิเคราะห์ภาพความร้อนอินฟราเรด</h3>
                  <p className="text-sm text-slate-400 max-w-sm mt-2 text-center">
                    Gemini AI กำลังคำนวณช่วงสเปกตรัมสีความร้อน ประเมินค่าความต่างอุณหภูมิ (&Delta;T) และวินิจฉัยความเสี่ยงตามมาตรฐานวิศวกรรมไฟฟ้า...
                  </p>
                  <div className="w-48 bg-white/5 h-1.5 rounded-full overflow-hidden mt-6">
                    <div className="bg-red-500 h-full w-2/3 rounded-full animate-pulse shadow-[0_0_10px_#ef4444]"></div>
                  </div>
                </div>
              ) : analysisResult ? (
                /* Rich Analysis Results Card */
                <div className="bg-[#080808] rounded-2xl border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6 print-card relative">
                  
                  {/* Printing Header Cover (Only visible when printing) */}
                  <div className="hidden print:flex flex-col items-center border-b border-slate-300 pb-6 mb-4">
                    <h1 className="text-xl font-bold tracking-tight text-slate-900">ElectroTherm AI Technical Report</h1>
                    <p className="text-xs text-slate-500 font-mono mt-1">
                      ใบตรวจวินิจฉัยจุดร้อนและการประเมินความเสี่ยงความร้อนบนระบบไฟฟ้า
                    </p>
                    <p className="text-xxs text-slate-400 font-mono mt-0.5">
                      วันที่ออกรายงาน: {new Date().toLocaleDateString("th-TH")} | ตรวจสอบผ่านระบบ AI Studio
                    </p>
                  </div>

                  {/* Title Bar & Printing Button Control */}
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xxs font-bold text-slate-500 uppercase tracking-wider block">
                        ผลตรวจวินิจฉัยจากระบบ AI
                      </span>
                      <h2 className="text-lg font-bold text-white leading-tight">
                        {equipmentTitle || analysisResult.equipmentType}
                      </h2>
                      <p className="text-xs font-mono text-slate-500 mt-1">
                        รหัสอ้างอิง: {equipmentName || "PENDING-LOG"}
                      </p>
                    </div>

                    <button
                      onClick={handlePrint}
                      className="no-print px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition flex items-center space-x-1.5 text-xs font-bold"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>พิมพ์ใบรายงานซ่อม</span>
                    </button>
                  </div>

                  {/* Split Dashboard: Gauge & Critical Temperature Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl border border-white/10 bg-black/40">
                    
                    {/* SVG Interactive Pointer Gauge */}
                    <div className="flex flex-col justify-center border-b md:border-b-0 md:border-r border-white/10 pb-5 md:pb-0 md:pr-5">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 text-center">
                        ระดับอันตรายความร้อน
                      </span>
                      {renderHazardGauge(analysisResult.riskLevel)}
                    </div>

                    {/* Numeric Parameters Metrics with monospace styling */}
                    <div className="flex flex-col justify-center space-y-4">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        สเปกตรัมอุณหภูมิสแกน
                      </span>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                          <p className="text-xxs font-semibold text-slate-400">อุณหภูมิแวดล้อม (Ambient)</p>
                          <p className="text-lg font-mono font-bold text-white mt-0.5">
                            {ambientTemp ? `${ambientTemp}°C` : "N/A"}
                          </p>
                        </div>

                        <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                          <p className="text-xxs font-semibold text-slate-400">อุณหภูมิจุดร้อนสูงสุด</p>
                          <p className="text-lg font-mono font-bold text-red-400 mt-0.5">
                            {analysisResult.estimatedMaxTemp.toFixed(1)}°C
                          </p>
                        </div>
                      </div>

                      <div className="bg-red-950/20 text-white p-3 rounded-lg border border-red-500/20 flex justify-between items-center shadow-inner">
                        <span className="text-xs font-semibold">อุณหภูมิแตกต่าง (&Delta;T):</span>
                        <span className="text-base font-mono font-bold text-orange-400">
                          +{analysisResult.estimatedDeltaT.toFixed(1)} °C
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Detailed Analysis Section (Diagnostic Insights) */}
                  <div className="space-y-4">
                    {/* Equipment & Identified Spot Details */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                        โครงสร้างอุปกรณ์และตำแหน่งพิกัดจุดร้อน
                      </h4>
                      <p className="text-sm font-semibold text-slate-200">
                        {analysisResult.equipmentType}
                      </p>
                      
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {analysisResult.detectedLocations.map((loc, idx) => (
                          <span key={idx} className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs bg-white/5 text-slate-300 border border-white/10">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse"></span>
                            <span>{loc}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Potential issues root causes */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        สาเหตุและข้อสมมติฐานความชำรุดเสียหาย (Potential Causes)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {analysisResult.potentialIssues.map((issue, idx) => (
                          <div key={idx} className="flex items-center space-x-2 text-xs text-slate-300 bg-white/5 p-2.5 rounded-lg border border-white/5">
                            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0"></span>
                            <span>{issue}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Threat / Risk assessment description */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                        บทวิเคราะห์และความเสี่ยงทางวิศวกรรมไฟฟ้า
                      </h4>
                      <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 text-amber-200 text-xs leading-relaxed">
                        {analysisResult.riskDescription}
                      </div>
                    </div>

                    {/* Safety Corrective Action Steps */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                        ขั้นตอนการปฏิบัติงานเพื่อบำรุงรักษาอย่างปลอดภัย (Corrective Steps)
                      </h4>
                      <div className="space-y-2">
                        {analysisResult.recommendations.map((rec, idx) => (
                          <div key={idx} className="flex items-start space-x-2.5 text-xs text-slate-200 bg-white/5 p-3 rounded-lg border border-white/10">
                            <span className="w-5 h-5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <span className="leading-normal">{rec}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Maintenance Window Banner */}
                    <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          กรอบเวลาแก้ไขที่แนะนำ (Maintenance Window)
                        </span>
                        <div className="flex items-center space-x-2 mt-1">
                          <Clock className="w-4 h-4 text-red-500" />
                          <span className="text-sm font-bold text-white">
                            {analysisResult.maintenanceWindow}
                          </span>
                        </div>
                      </div>

                      <div className="no-print bg-emerald-950/30 text-emerald-400 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 border border-emerald-500/20 shadow-xs">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>วิเคราะห์เรียบร้อย บันทึกลงระบบประวัติแล้ว</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Beautiful empty state placeholder when no analysis has run */
                <div className="bg-[#080808] rounded-2xl border border-white/10 p-8 shadow-2xl text-center min-h-[480px] flex flex-col justify-center items-center">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-red-500 mb-4 border border-white/10 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                    <ClipboardList className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-bold text-slate-100">แผงรายงานผลการวิเคราะห์วินิจฉัย</h3>
                  <p className="text-sm text-slate-400 max-w-sm mt-2">
                    กรุณาอัปโหลดรูปภาพความร้อนของคุณ หรือเลือกกรณีภาพตัวอย่างวิศวกรรมทางฝั่งซ้าย เพื่อเริ่มการวิเคราะห์จุดร้อน อุณหภูมิสูงสุด และประเมินพิกัดความอันตรายผ่านปัญญาประดิษฐ์
                  </p>
                  
                  {/* Subtle educational guidance pointers */}
                  <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-lg text-left">
                    <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                      <div className="flex items-center space-x-1.5 text-red-500 mb-1">
                        <Thermometer className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">01. Temperature</span>
                      </div>
                      <p className="text-xxs text-slate-400">
                        คำนวณและประมาณค่าระดับอุณหภูมิที่ตรวจวัดได้จากสเกล
                      </p>
                    </div>

                    <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                      <div className="flex items-center space-x-1.5 text-orange-500 mb-1">
                        <AlertTriangle className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">02. Diagnostics</span>
                      </div>
                      <p className="text-xxs text-slate-400">
                        ประเมินความเสี่ยงและพิกัดความชำรุดเสียหายเชิงโครงสร้าง
                      </p>
                    </div>

                    <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                      <div className="flex items-center space-x-1.5 text-emerald-500 mb-1">
                        <FileCheck className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">03. Corrective</span>
                      </div>
                      <p className="text-xxs text-slate-400">
                        จัดลำดับขั้นตอนปฏิบัติการแก้ไขทางวิศวกรรมเพื่อความปลอดภัย
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MAINTENANCE HISTORY LOGS */}
        {activeTab === "history" && (
          <div className="space-y-6">
            
            {/* Control Filters Bar */}
            <div className="bg-[#080808] rounded-xl border border-white/10 p-4 shadow-lg flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
              <div className="flex items-center space-x-2">
                <History className="w-5 h-5 text-red-500" />
                <h2 className="text-sm font-bold text-white">
                  ประวัติรายงานและการประเมินความเสี่ยง
                </h2>
                <span className="bg-white/5 text-slate-300 border border-white/10 text-xs px-2.5 py-0.5 rounded-md font-mono font-bold">
                  {filteredRecords.length} จาก {records.length} รายการ
                </span>
              </div>

              {/* Filtering Select Boxes */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs text-slate-400 font-semibold">ความเสี่ยง:</span>
                  <select
                    value={filterRisk}
                    onChange={(e) => setFilterRisk(e.target.value)}
                    className="text-xs border border-white/10 rounded-lg px-2.5 py-1.5 bg-black/45 text-white font-bold focus:outline-hidden"
                  >
                    <option className="bg-[#080808]" value="ALL">ทั้งหมด (ALL)</option>
                    <option className="bg-[#080808]" value="CRITICAL">CRITICAL (วิกฤต)</option>
                    <option className="bg-[#080808]" value="URGENT">URGENT (เร่งด่วน)</option>
                    <option className="bg-[#080808]" value="MONITOR">MONITOR (เฝ้าระวัง)</option>
                    <option className="bg-[#080808]" value="NORMAL">NORMAL (ปกติ)</option>
                  </select>
                </div>

                <div className="flex items-center space-x-1.5">
                  <span className="text-xs text-slate-400 font-semibold">สถานะงาน:</span>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="text-xs border border-white/10 rounded-lg px-2.5 py-1.5 bg-black/45 text-white font-bold focus:outline-hidden"
                  >
                    <option className="bg-[#080808]" value="ALL">ทั้งหมด (ALL)</option>
                    <option className="bg-[#080808]" value="pending">รอดำเนินการ (Pending)</option>
                    <option className="bg-[#080808]" value="in_progress">กำลังแก้ไข (In Progress)</option>
                    <option className="bg-[#080808]" value="resolved">แก้ไขเสร็จสิ้น (Resolved)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* List of records */}
            {filteredRecords.length === 0 ? (
              <div className="bg-[#080808] rounded-2xl border border-white/10 p-12 text-center shadow-lg">
                <History className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-200">ไม่พบประวัติข้อมูลตามตัวกรองที่เลือก</p>
                <p className="text-xs text-slate-500 mt-1">ทดลองวิเคราะห์รูปภาพจุดร้อนเพิ่มเติมในแผงควบคุมหลัก เพื่อเก็บข้อมูลบันทึกในหน้าประวัตินี้</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRecords.map((rec) => (
                  <div 
                    key={rec.id} 
                    onClick={() => handleViewRecordDetail(rec)}
                    className="group bg-[#080808] rounded-xl border border-white/10 overflow-hidden hover:border-red-500/40 hover:shadow-[0_0_20px_rgba(220,38,38,0.15)] transition-all cursor-pointer flex flex-col"
                  >
                    
                    {/* Thermal image preview on top */}
                    <div className="aspect-video bg-black flex items-center justify-center p-2 relative overflow-hidden border-b border-white/10 shrink-0">
                      <img 
                        src={rec.imageUrl} 
                        alt={rec.title} 
                        className="max-h-full object-contain group-hover:scale-102 transition duration-300"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Risk badge on preview corner */}
                      <div className="absolute top-2.5 right-2.5">
                        <span className={`text-[10px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-md shadow-md ${
                          rec.analysis.riskLevel === "CRITICAL" ? "bg-red-600 text-white" :
                          rec.analysis.riskLevel === "URGENT" ? "bg-orange-500 text-white" :
                          rec.analysis.riskLevel === "MONITOR" ? "bg-amber-500 text-black" :
                          "bg-emerald-500 text-white"
                        }`}>
                          {rec.analysis.riskLevel}
                        </span>
                      </div>

                      {/* Equipment ID badge on bottom corner */}
                      <div className="absolute bottom-2 left-2">
                        <span className="text-[10px] bg-black/80 border border-white/10 text-white font-mono px-1.5 py-0.5 rounded">
                          {rec.equipmentName}
                        </span>
                      </div>
                    </div>

                    {/* Card Body Info */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <h3 className="text-xs font-bold text-white line-clamp-1 group-hover:text-red-400 transition-colors">
                            {rec.title}
                          </h3>
                          <span className="text-[10px] text-slate-500 font-mono shrink-0">
                            {rec.date}
                          </span>
                        </div>
                        <p className="text-xxs text-slate-400 font-semibold mt-1">
                          ประเภท: {rec.analysis.equipmentType}
                        </p>
                        
                        <div className="mt-2.5 grid grid-cols-2 gap-2 bg-white/5 border border-white/5 p-2 rounded-lg text-xxs font-mono">
                          <div>
                            <span className="text-slate-500 block">อุณหภูมิสูงสุด</span>
                            <span className="font-bold text-red-400">{rec.analysis.estimatedMaxTemp.toFixed(1)}°C</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Delta T (&Delta;T)</span>
                            <span className="font-bold text-orange-400">+{rec.analysis.estimatedDeltaT.toFixed(1)}°C</span>
                          </div>
                        </div>
                      </div>

                      {/* Notes Box Section */}
                      <div className="pt-2 border-t border-white/10 text-xxs leading-relaxed">
                        {editingNotesId === rec.id ? (
                          <div onClick={(e) => e.stopPropagation()} className="space-y-1.5 mt-1">
                            <textarea
                              value={tempNotes}
                              onChange={(e) => setTempNotes(e.target.value)}
                              rows={2}
                              className="w-full border border-white/10 bg-black/40 text-white rounded-lg p-1.5 focus:outline-hidden focus:ring-1 focus:ring-red-500"
                              placeholder="พิมพ์อัปเดตบันทึก..."
                            />
                            <div className="flex space-x-1.5">
                              <button
                                onClick={() => handleSaveNotes(rec.id)}
                                className="bg-red-600 hover:bg-red-500 text-white px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer"
                              >
                                บันทึก
                              </button>
                              <button
                                onClick={() => setEditingNotesId(null)}
                                className="border border-white/10 text-slate-400 hover:text-white px-2.5 py-1 rounded text-[10px]"
                              >
                                ยกเลิก
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="group/notes relative bg-black/20 p-2 rounded-lg border border-white/5">
                            <span className="text-slate-500 font-semibold block mb-0.5">บันทึกหน้างาน:</span>
                            <p className="text-slate-300 italic line-clamp-2">
                              {rec.notes || "ไม่มีข้อมูลบันทึกช่วยจำ"}
                            </p>
                            <button
                              onClick={(e) => startEditingNotes(rec.id, rec.notes || "", e)}
                              className="absolute top-1 right-1 opacity-0 group-hover/notes:opacity-100 text-xxs text-slate-400 hover:text-white transition-all font-semibold"
                            >
                              แก้ไข
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Maintenance status controls and Delete */}
                      <div className="pt-2 border-t border-white/10 flex justify-between items-center">
                        <div className="flex items-center space-x-1">
                          <span className="text-[10px] text-slate-500 font-semibold">สถานะงาน:</span>
                          <div className="flex space-x-0.5">
                            <button
                              title="รอดำเนินการ"
                              onClick={(e) => handleUpdateStatus(rec.id, "pending", e)}
                              className={`p-1 rounded-md border transition ${
                                rec.status === "pending"
                                  ? "bg-red-950/40 text-red-400 border-red-500/30 font-bold"
                                  : "bg-transparent border-transparent text-slate-500 hover:text-slate-300 hover:bg-white/5"
                              }`}
                            >
                              <Clock className="w-3.5 h-3.5" />
                            </button>
                            <button
                              title="กำลังแก้ไข"
                              onClick={(e) => handleUpdateStatus(rec.id, "in_progress", e)}
                              className={`p-1 rounded-md border transition ${
                                rec.status === "in_progress"
                                  ? "bg-orange-950/40 text-orange-400 border-orange-500/30 font-bold"
                                  : "bg-transparent border-transparent text-slate-500 hover:text-slate-300 hover:bg-white/5"
                              }`}
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              title="แก้ไขเสร็จสิ้น"
                              onClick={(e) => handleUpdateStatus(rec.id, "resolved", e)}
                              className={`p-1 rounded-md border transition ${
                                rec.status === "resolved"
                                  ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/30 font-bold"
                                  : "bg-transparent border-transparent text-slate-500 hover:text-slate-300 hover:bg-white/5"
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex space-x-1">
                          <button
                            title="เปิดรายงานละเอียด"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewRecordDetail(rec);
                            }}
                            className="p-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            title="ลบรายงาน"
                            onClick={(e) => handleDeleteRecord(rec.id, e)}
                            className="p-1 rounded-md bg-white/5 hover:bg-red-950/40 text-slate-400 hover:text-red-400 border border-white/10 hover:border-red-500/30 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ENGINEERING STANDARDS MANUAL */}
        {activeTab === "standards" && (
          <div className="space-y-6 max-w-4xl mx-auto">
            
            {/* Intro text */}
            <div className="bg-[#080808] rounded-2xl border border-white/10 p-6 shadow-lg">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
                  <BookOpen className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white leading-none">คู่มือและมาตรฐานการประเมินอุณหภูมิ</h2>
                  <p className="text-xs text-slate-400 mt-1">หลักเกณฑ์สากลสำหรับบำรุงรักษาระบบไฟฟ้าด้วยกล้องความร้อน (Infrared Thermography)</p>
                </div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed pt-2">
                ในการประเมินระดับความร้อนผิดปกติ (Hot Spot) ของอุปกรณ์ไฟฟ้า มีเกณฑ์มาตรฐานวิศวกรรมที่ใช้กันเป็นสากล 
                ซึ่งประเมินจากสองมิติหลัก คือ ผลต่างอุณหภูมิระหว่างอุปกรณ์ไฟฟ้าที่ทำงานปกติกับอุปกรณ์ไฟฟ้าที่ผิดปกติในเฟสอื่น (&Delta;T เผยอุปกรณ์ใกล้เคียง) 
                หรือผลต่างอุณหภูมิเปรียบเทียบกับอุณหภูมิอากาศแวดล้อมโดยรอบ (&Delta;T เทียบแวดล้อม) ดังนี้:
              </p>
            </div>

            {/* Standards grid cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ELECTRICAL_STANDARDS.map((standard) => (
                <div key={standard.id} className="bg-[#080808] rounded-2xl border border-white/10 p-6 shadow-lg space-y-4 hover:border-red-500/20 transition-all">
                  <div>
                    <span className="text-xxs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      {standard.organization} Standard
                    </span>
                    <h3 className="text-sm font-bold text-white mt-2">
                      {standard.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      {standard.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    {standard.levels.map((lvl, index) => {
                      let darkClass = "";
                      if (lvl.level === "CRITICAL") {
                        darkClass = "bg-red-950/40 text-red-200 border-red-500/30";
                      } else if (lvl.level === "URGENT") {
                        darkClass = "bg-orange-950/40 text-orange-200 border-orange-500/30";
                      } else if (lvl.level === "MONITOR") {
                        darkClass = "bg-amber-950/40 text-amber-200 border-amber-500/30";
                      } else {
                        darkClass = "bg-emerald-950/40 text-emerald-200 border-emerald-500/30";
                      }
                      
                      return (
                        <div key={index} className={`p-3.5 rounded-xl border flex flex-col space-y-1.5 ${darkClass}`}>
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-xs font-bold">{lvl.range}</span>
                            <span className="text-xxs font-bold uppercase px-2 py-0.5 bg-black/60 text-white rounded-md border border-white/10">
                              {lvl.level}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-white">{lvl.title}</p>
                          <p className="text-xxs leading-normal text-slate-300">{lvl.action}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Recommended Safety Practices when working in-field */}
            <div className="bg-[#080808] text-white rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4 shadow-xl">
              <div className="flex items-center space-x-2.5">
                <ShieldAlert className="w-6 h-6 text-red-500" />
                <h3 className="text-sm font-bold tracking-tight text-white">
                  ข้อปฏิบัติด้านความปลอดภัยสูงสุดขณะตรวจสอบและซ่อมบำรุง (Maximum Safety Protocol)
                </h3>
              </div>

              <p className="text-xs text-slate-400 leading-normal">
                การปฏิบัติตามมาตรฐานการระบุพิกัดความร้อนและอันตราย (Electrical Hazard Clearance) วิศวกรและผู้ปฏิบัติงานต้องระมัดระวังเป็นพิเศษเพื่อป้องกันการเกิดไฟฟ้าลัดวงจรรุนแรง (Arc Flash) และอันตรายจากไฟฟ้าดูด:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                  <div className="flex items-center space-x-1.5">
                    <div className="w-5 h-5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] font-bold flex items-center justify-center shrink-0">1</div>
                    <span className="text-xs font-bold text-white">สวมใส่อุปกรณ์คุ้มครองความปลอดภัย (PPE)</span>
                  </div>
                  <p className="text-xxs text-slate-400 leading-normal pl-6">
                    ต้องสวมหมวกนิรภัย, แว่นตากันสะเก็ด, ถุงมือยางป้องกันแรงสูง (Insulated Gloves) และรองเท้าเซฟตี้ต้านไฟเสมอ
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                  <div className="flex items-center space-x-1.5">
                    <div className="w-5 h-5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] font-bold flex items-center justify-center shrink-0">2</div>
                    <span className="text-xs font-bold text-white">ตรวจเช็คพิกัดระยะปลอดภัย (Boundary)</span>
                  </div>
                  <p className="text-xxs text-slate-400 leading-normal pl-6">
                    รักษาระยะห่างอ้างอิงของกล้องถ่ายภาพความร้อนตามมาตรฐาน และจำกัดพื้นที่อันตรายห้ามผู้ไม่เกี่ยวข้องเข้าใกล้ขณะสแกนไฟสด
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                  <div className="flex items-center space-x-1.5">
                    <div className="w-5 h-5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] font-bold flex items-center justify-center shrink-0">3</div>
                    <span className="text-xs font-bold text-white">การตัดแยกพลังงานไฟฟ้า (LOTO Process)</span>
                  </div>
                  <p className="text-xxs text-slate-400 leading-normal pl-6">
                    ก่อนเริ่มแก้ไขขันเกลียวน็อตหรือทำความสะอาดขั้วต่อ ต้องทำตามระบบ Lockout-Tagout สั่งปลดสับและตรวจเช็คไฟดับ 100% ก่อนทำงานทุกครั้ง
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                  <div className="flex items-center space-x-1.5">
                    <div className="w-5 h-5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] font-bold flex items-center justify-center shrink-0">4</div>
                    <span className="text-xs font-bold text-white">ใช้เครื่องมือขันกวดตามพิกัดทอร์ค</span>
                  </div>
                  <p className="text-xxs text-slate-400 leading-normal pl-6">
                    การขันต่อชิ้นส่วนแรงสูงต้องยึดตามค่าแรงขัน (Standard Torque) ที่ผู้ผลิตกำหนดเท่านั้นเพื่อป้องกันการเกิดออกไซด์และความร้อนสะสมรอบใหม่
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER - Professional Standard Footnote */}
      <footer className="no-print bg-[#050505] border-t border-white/10 py-6 text-center text-xs text-slate-400 font-medium">
        <p>&copy; 2026 VoltGuard Thermal AI - แอปพลิเคชันวินิจฉัยจุดร้อนเพื่อความปลอดภัยทางไฟฟ้าและวิศวกรรมบำรุงรักษา</p>
        <p className="text-xxs text-slate-500 mt-1 font-mono">Powered by Gemini 2.5 Flash &amp; Vite Node.js Environment</p>
      </footer>
    </div>
  );
}
