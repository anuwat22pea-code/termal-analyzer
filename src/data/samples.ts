import { AnalysisRecord, ElectricalStandard } from "../types";

// High-quality Infrared (Thermal) Mock SVGs representing different hot spot scenarios in electrical systems
export const SAMPLE_THERMAL_IMAGES = {
  transformer: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
    <!-- Ambient Cold Background (Infrared scale: blue to violet) -->
    <rect width="400" height="300" fill="%231a0b36" />
    <path d="M 0 300 Q 150 250 400 300 Z" fill="%230b041a" opacity="0.6"/>
    
    <!-- Transformer Outline (Cooler parts in dark purple/blue) -->
    <rect x="100" y="140" width="200" height="120" rx="10" fill="%232d124d" stroke="%233e1c66" stroke-width="2"/>
    <!-- Radiator Fins -->
    <rect x="70" y="150" width="20" height="100" rx="3" fill="%231e0a38"/>
    <rect x="310" y="150" width="20" height="100" rx="3" fill="%231e0a38"/>
    
    <!-- Bushings (Phase A, B, C) -->
    <!-- Bushing A (Normal - Cool green/blue) -->
    <line x1="140" y1="140" x2="140" y2="80" stroke="%233d26a1" stroke-width="12" stroke-linecap="round"/>
    <line x1="140" y1="80" x2="140" y2="60" stroke="%233e7ae6" stroke-width="6"/>
    
    <!-- Bushing B (Urgent - Yellow/Orange transition) -->
    <line x1="200" y1="140" x2="200" y2="80" stroke="%236c208c" stroke-width="12" stroke-linecap="round"/>
    <line x1="200" y1="80" x2="200" y2="60" stroke="%23f59e0b" stroke-width="6"/>
    
    <!-- Bushing C (CRITICAL - Intense Hot Spot, Red-Orange-Yellow-White glow) -->
    <line x1="260" y1="140" x2="260" y2="80" stroke="%23531680" stroke-width="12" stroke-linecap="round"/>
    <line x1="260" y1="80" x2="260" y2="60" stroke="%23ef4444" stroke-width="6"/>
    
    <!-- Heat Dissipation Glow on Bushing C (The Hot Spot!) -->
    <!-- Outer heat halo (Magenta/Red) -->
    <circle cx="260" cy="60" r="45" fill="%23dc2626" opacity="0.45" filter="blur(10px)"/>
    <!-- Mid heat halo (Orange) -->
    <circle cx="260" cy="60" r="28" fill="%23f97316" opacity="0.6" filter="blur(6px)"/>
    <!-- Core hot spot (Bright Yellow) -->
    <circle cx="260" cy="60" r="16" fill="%23facc15" opacity="0.8" filter="blur(2px)"/>
    <!-- Superheat core (White hot) -->
    <circle cx="260" cy="60" r="8" fill="%23ffffff" opacity="0.95"/>
    
    <!-- Temperature Marker Pointer -->
    <path d="M 260 40 L 260 25 M 260 40 L 255 35 M 260 40 L 265 35" stroke="%23ffffff" stroke-width="2" fill="none"/>
    <rect x="230" y="10" width="60" height="18" rx="4" fill="%23000000" opacity="0.8" stroke="%23ef4444" stroke-width="1"/>
    <text x="260" y="23" font-family="monospace" font-size="10" fill="%23ffffff" font-weight="bold" text-anchor="middle">98.4°C</text>
    
    <!-- Reference cold spot marker -->
    <circle cx="140" cy="60" r="3" fill="%23ffffff"/>
    <rect x="110" y="10" width="60" height="18" rx="4" fill="%23000000" opacity="0.8" stroke="%233e7ae6" stroke-width="1"/>
    <text x="140" y="23" font-family="monospace" font-size="10" fill="%23ffffff" font-weight="bold" text-anchor="middle">32.1°C</text>
    
    <!-- Thermal color scale legend (vertical right side) -->
    <defs>
      <linearGradient id="thermalGrad" x1="0%" y1="100%" x2="0%" y2="0%">
        <stop offset="0%" stop-color="%231a0b36"/>
        <stop offset="25%" stop-color="%233b0c80"/>
        <stop offset="50%" stop-color="%23dc2626"/>
        <stop offset="75%" stop-color="%23f97316"/>
        <stop offset="100%" stop-color="%23ffffff"/>
      </linearGradient>
    </defs>
    <rect x="370" y="50" width="12" height="200" fill="url(%23thermalGrad)" rx="2"/>
    <text x="360" y="55" font-family="sans-serif" font-size="8" fill="%23ffffff" text-anchor="end">100°C</text>
    <text x="360" y="150" font-family="sans-serif" font-size="8" fill="%23ffffff" text-anchor="end">50°C</text>
    <text x="360" y="248" font-family="sans-serif" font-size="8" fill="%23ffffff" text-anchor="end">25°C</text>
  </svg>`,

  breaker: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
    <!-- Ambient Cold Background (Infrared scale) -->
    <rect width="400" height="300" fill="%231a0b36" />
    
    <!-- Breaker Body (Cool colors, dark violet) -->
    <rect x="120" y="60" width="160" height="180" rx="6" fill="%23200b40" stroke="%233c166e" stroke-width="2"/>
    
    <!-- Three Phase terminals (Incoming) -->
    <!-- Phase L1 Terminal (Cool Blue) -->
    <rect x="145" y="40" width="20" height="30" rx="3" fill="%231c51a1"/>
    <!-- Phase L2 Terminal (Normal-Warm Greenish-Magenta) -->
    <rect x="190" y="40" width="20" height="30" rx="3" fill="%234c208c"/>
    <!-- Phase L3 Terminal (HOT Orange/Yellow Glow) -->
    <rect x="235" y="40" width="20" height="30" rx="3" fill="%23f97316"/>
    
    <!-- Heat distribution around Phase L3 Terminal -->
    <circle cx="245" cy="45" r="35" fill="%23dc2626" opacity="0.4" filter="blur(8px)"/>
    <circle cx="245" cy="45" r="20" fill="%23f97316" opacity="0.6" filter="blur(4px)"/>
    <circle cx="245" cy="45" r="10" fill="%23facc15" opacity="0.8"/>
    <circle cx="245" cy="45" r="5" fill="%23ffffff" opacity="0.95"/>
    
    <!-- Toggle Switch (Cool Blue/Violet) -->
    <rect x="185" y="120" width="30" height="50" rx="5" fill="%232b0f4f"/>
    <rect x="190" y="130" width="20" height="20" rx="2" fill="%233e1c66"/>
    
    <!-- Main Contacts Area indicator (Internal friction heat in orange) -->
    <ellipse cx="200" cy="180" rx="30" ry="15" fill="%237e1b7e" opacity="0.4" filter="blur(6px)"/>
    
    <!-- Temp labels -->
    <rect x="215" y="10" width="60" height="18" rx="4" fill="%23000000" opacity="0.8" stroke="%23ef4444" stroke-width="1"/>
    <text x="245" y="23" font-family="monospace" font-size="10" fill="%23ffffff" font-weight="bold" text-anchor="middle">58.7°C</text>
    
    <rect x="125" y="10" width="60" height="18" rx="4" fill="%23000000" opacity="0.8" stroke="%233e7ae6" stroke-width="1"/>
    <text x="155" y="23" font-family="monospace" font-size="10" fill="%23ffffff" font-weight="bold" text-anchor="middle">28.5°C</text>
    
    <!-- Scale Legend -->
    <defs>
      <linearGradient id="thermalGrad2" x1="0%" y1="100%" x2="0%" y2="0%">
        <stop offset="0%" stop-color="%231a0b36"/>
        <stop offset="25%" stop-color="%233b0c80"/>
        <stop offset="50%" stop-color="%23dc2626"/>
        <stop offset="75%" stop-color="%23f97316"/>
        <stop offset="100%" stop-color="%23ffffff"/>
      </linearGradient>
    </defs>
    <rect x="370" y="50" width="12" height="200" fill="url(%23thermalGrad2)" rx="2"/>
    <text x="360" y="55" font-family="sans-serif" font-size="8" fill="%23ffffff" text-anchor="end">70°C</text>
    <text x="360" y="150" font-family="sans-serif" font-size="8" fill="%23ffffff" text-anchor="end">45°C</text>
    <text x="360" y="248" font-family="sans-serif" font-size="8" fill="%23ffffff" text-anchor="end">20°C</text>
  </svg>`,

  splice: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
    <!-- Ambient cold background -->
    <rect width="400" height="300" fill="%231a0b36" />
    
    <!-- Cable joint conduit (Cooler sleeve) -->
    <line x1="50" y1="150" x2="350" y2="150" stroke="%232b135c" stroke-width="12" stroke-linecap="round"/>
    
    <!-- Compression Sleeve (Slightly warmer, Purple) -->
    <rect x="150" y="138" width="100" height="24" rx="4" fill="%234f1982" stroke="%236725a3" stroke-width="1.5"/>
    
    <!-- Hot Spot due to loose contact (Inside compression sleeve) -->
    <!-- Heat plumes along the cable -->
    <path d="M 120 150 Q 200 130 280 150 Q 200 170 120 150" fill="%23dc2626" opacity="0.3" filter="blur(12px)"/>
    
    <!-- Intense heat core at joint connector -->
    <circle cx="200" cy="150" r="30" fill="%23dc2626" opacity="0.5" filter="blur(6px)"/>
    <circle cx="200" cy="150" r="18" fill="%23f97316" opacity="0.75" filter="blur(2px)"/>
    <circle cx="200" cy="150" r="10" fill="%23facc15" opacity="0.9"/>
    <circle cx="200" cy="150" r="4" fill="%23ffffff"/>
    
    <!-- Temp labels -->
    <rect x="170" y="85" width="60" height="18" rx="4" fill="%23000000" opacity="0.8" stroke="%23ef4444" stroke-width="1"/>
    <text x="200" y="98" font-family="monospace" font-size="10" fill="%23ffffff" font-weight="bold" text-anchor="middle">76.3°C</text>
    
    <rect x="40" y="100" width="60" height="18" rx="4" fill="%23000000" opacity="0.8" stroke="%233e7ae6" stroke-width="1"/>
    <text x="70" y="113" font-family="monospace" font-size="10" fill="%23ffffff" font-weight="bold" text-anchor="middle">29.1°C</text>
    
    <!-- Scale Legend -->
    <defs>
      <linearGradient id="thermalGrad3" x1="0%" y1="100%" x2="0%" y2="0%">
        <stop offset="0%" stop-color="%231a0b36"/>
        <stop offset="25%" stop-color="%233b0c80"/>
        <stop offset="50%" stop-color="%23dc2626"/>
        <stop offset="75%" stop-color="%23f97316"/>
        <stop offset="100%" stop-color="%23ffffff"/>
      </linearGradient>
    </defs>
    <rect x="370" y="50" width="12" height="200" fill="url(%23thermalGrad3)" rx="2"/>
    <text x="360" y="55" font-family="sans-serif" font-size="8" fill="%23ffffff" text-anchor="end">80°C</text>
    <text x="360" y="150" font-family="sans-serif" font-size="8" fill="%23ffffff" text-anchor="end">45°C</text>
    <text x="360" y="248" font-family="sans-serif" font-size="8" fill="%23ffffff" text-anchor="end">20°C</text>
  </svg>`,
};

// Ready-to-use analysis results if users want instant loading of the sample analysis
export const SAMPLE_ANALYSIS_RECORDS: Omit<AnalysisRecord, "id">[] = [
  {
    title: "หม้อแปลงจำหน่ายไฟฟ้าแรงสูง Phase C",
    equipmentName: "TR-04 Distribution Transformer",
    date: "2026-07-07",
    imageUrl: SAMPLE_THERMAL_IMAGES.transformer,
    deviceCategory: "Transformer",
    ambientTemp: 32,
    estimatedHotSpotTemp: 98,
    status: "pending",
    notes: "การตรวจพบเบื้องต้นพบจุดร้อนสะสมผิดปกติบริเวณบูชชิ่งแรงสูงฝั่ง Phase C",
    analysis: {
      riskLevel: "CRITICAL",
      equipmentType: "หม้อแปลงไฟฟ้า (Distribution Transformer)",
      estimatedMaxTemp: 98.4,
      estimatedDeltaT: 66.3,
      detectedLocations: [
        "บริเวณ High Voltage Bushing Connection เฟส C ด้านบนของหม้อแปลงไฟฟ้า"
      ],
      potentialIssues: [
        "จุดต่อสายแรงสูงหลวมคลอน (Loose Bushing Terminal Connection)",
        "เกิดปฏิกิริยาออกซิเดชันอย่างรุนแรงบนพื้นผิวหน้าสัมผัส (Heavy Oxidation)",
        "หน้าสัมผัสเสื่อมสภาพจากการสั่นสะเทือนขณะโหลดงานสูง"
      ],
      riskDescription: "อุณหภูมิที่บูชชิ่งสูงเกือบ 100 องศาเซลเซียส และมีค่าความต่างอุณหภูมิ (Delta T) สูงถึง 66.3°C ซึ่งเข้าข่ายวิกฤต (Critical) อย่างร้ายแรงตามมาตรฐาน IEEE/NETA มีความเสี่ยงสูงมากที่จะเกิดการระเบิดของบูชชิ่ง ขั้วต่อไฟฟ้าละลายชำรุดเสียหาย และอาจเกิดเหตุการณ์ไฟฟ้าลัดวงจรระเบิดอย่างรุนแรง (Arc Flash) นำไปสู่ความเสียหายของขดลวดภายในหม้อแปลงและระบบไฟฟ้าดับบริเวณกว้าง",
      recommendations: [
        "สั่งปลดสับสวิตช์แรงสูงเพื่อตัดกระแสไฟฟ้าแยกหม้อแปลงเครื่องนี้ออกจากระบบทันที (De-energize & Isolate) เพื่อความปลอดภัยสูงสุด",
        "จัดทีมช่างบำรุงรักษาเข้าทำการตรวจสอบโครงสร้างขั้วต่อ ถอดล้างทำความสะอาดหน้าสัมผัสทองเหลืองทองแดงด้วยน้ำยา Contact Cleaner",
        "ใช้กระดาษทรายละเอียดลบคมคราบสกปรกออกไซด์ให้เกลี้ยง ทาสารเคลือบหน้าสัมผัสป้องกันออกไซด์ (Electrical Joint Compound / Contact Grease)",
        "เปลี่ยนขั้วต่อสาย (Terminal Lug) และน็อตยึดใหม่หากพบรอยไหม้หรือเกลียวชำรุด",
        "ใช้ประแจปอนด์ (Torque Wrench) ขันกวดขั้วต่อกลับเข้าไปด้วยแรงขันตามมาตรฐานผู้ผลิตหม้อแปลง",
        "สับจ่ายไฟกลับเข้าระบบ และตรวจวัดด้วยกล้อง Thermovision ซ้ำภายหลังการจ่ายกระแสโหลดประมาณ 30 นาที เพื่อยืนยันความปลอดภัย"
      ],
      maintenanceWindow: "ทันที (Immediate Action Required)"
    }
  },
  {
    title: "เมนเบรกเกอร์แผงควบคุมระบบแอร์ Phase L3",
    equipmentName: "MDB-Air Main Breaker 250A",
    date: "2026-07-06",
    imageUrl: SAMPLE_THERMAL_IMAGES.breaker,
    deviceCategory: "Circuit Breaker",
    ambientTemp: 28,
    estimatedHotSpotTemp: 59,
    status: "in_progress",
    notes: "ตรวจสอบความร้อนประจำเดือนที่แผงควบคุมไฟหลักของห้องเครื่องเย็น",
    analysis: {
      riskLevel: "URGENT",
      equipmentType: "เซอร์กิตเบรกเกอร์ (Molded Case Circuit Breaker - MCCB)",
      estimatedMaxTemp: 58.7,
      estimatedDeltaT: 30.2,
      detectedLocations: [
        "ขั้วต่อเข้าสาย (Incoming Terminals) เฟส L3 ด้านบนของเบรกเกอร์ 250A"
      ],
      potentialIssues: [
        "สลักเกลียวล็อกขั้วสายคลายตัวจากการสั่นสะเทือนของเครื่องปรับอากาศ (Loose Termination Bolt)",
        "การกระจายโหลดเฟสไม่สมดุล (Phase Imbalance) ทำให้เฟส L3 มีโหลดกระแสไฟฟ้าสูงเกินขีดจำกัดชั่วคราว"
      ],
      riskDescription: "ความต่างอุณหภูมิ Delta T สูงถึง 30.2°C บ่งชี้ว่าหน้าสัมผัสมีความต้านทานหน้าสัมผัส (Contact Resistance) สูงผิดปกติระดับเร่งด่วน (Urgent) หากปล่อยทิ้งไว้ความร้อนสะสมจะทำให้พลาสติกโครงของเบรกเกอร์กรอบและไหม้ จนในที่สุดเกิดลัดวงจรข้ามเฟสหรือเบรกเกอร์ไม่ยอมทริปเมื่อมีกระแสเกินจริง นำไปสู่อัคคีภัยในห้องแผงควบคุมหลักได้",
      recommendations: [
        "จัดตารางเวลาหยุดการทำงานของแผงควบคุมชั่วคราวเพื่อเข้าแก้ไขโดยด่วนภายใน 2-3 วันนี้ (Scheduled Outage)",
        "ทำการตรวจวัดกระแสไฟฟ้าในแต่ละเฟสด้วย Clamp Meter เพื่อประเมินภาวะโหลดเกินหรือกระแสไฟฟ้าไม่สมดุลเฟส",
        "หลังจากทำ Outage และตรวจสอบ Lockout-Tagout แล้ว ให้ขันกวดซ้ำ (Re-torque) น็อตยึดทุกขั้วสายของเบรกเกอร์",
        "ตรวจสอบรอยไหม้ของฉนวนทองแดง หากพบปลายสายเปลี่ยนสีให้ตัดต่อเข้าหัวปลายสายใหม่",
        "สแกนด้วยกล้องความร้อนซ้ำหลังกลับมาจ่ายกระแสโหลดเต็มที่เพื่อตรวจสอบประสิทธิภาพ"
      ],
      maintenanceWindow: "ภายใน 7 วัน"
    }
  },
  {
    title: "จุดต่อสายเคเบิลใต้ดิน Splice Joint",
    equipmentName: "UG-Splice Joint Box 4",
    date: "2026-07-05",
    imageUrl: SAMPLE_THERMAL_IMAGES.splice,
    deviceCategory: "Cable Joint",
    ambientTemp: 29,
    estimatedHotSpotTemp: 76,
    status: "resolved",
    notes: "พบความร้อนซึมผ่านขึ้นมาด้านบนกล่อง Joint แมนโฮลเดินสายใต้ดิน ได้รับการแก้ไขเรียบร้อยแล้ว",
    analysis: {
      riskLevel: "MONITOR",
      equipmentType: "จุดต่อสายเคเบิล (Underground Cable Splice Joint)",
      estimatedMaxTemp: 76.3,
      estimatedDeltaT: 47.2,
      detectedLocations: [
        "บริเวณศูนย์กลางปลอกเชื่อมต่อแบบบีบอัด (Compression Sleeve Core)"
      ],
      potentialIssues: [
        "การบีบอัดหัวต่อสายเคเบิล (Crimp Terminal) ไม่แน่นหนาพอขณะเข้าสาย",
        "มีความชื้นเล็ดลอดเข้าสู่แกนสายเคเบิลทำให้เกิดคราบสนิมทองแดงเพิ่มแรงต้านทาน"
      ],
      riskDescription: "ความร้อนระดับ 76.3°C บ่งชี้ถึงการเสื่อมสภาพของจุดเชื่อมต่อสายใต้ดิน มีความร้อนสะสมสูงปานกลาง (Monitor) แต่อยู่ใต้ดินซึ่งระบายความร้อนได้ยาก หากปล่อยไว้จะเร่งปฏิกิริยาการย่อยสลายของฉนวนหุ้มเคเบิลทำให้สูญเสียความเป็นฉนวน เกิด Ground Fault หรือกระแสไฟฟ้ารั่วซึมลงดินในบริเวณที่มีน้ำท่วมขัง",
      recommendations: [
        "บันทึกรหัสพิกัดและเฝ้าระวังความร้อนอย่างใกล้ชิดในแผนการเดินตรวจรอบถัดไป",
        "เตรียมแผนจัดชุดสายเคเบิลและอุปกรณ์ Joint ใหม่ เพื่อทำการตัดต่อใหม่ (Re-splicing) ในช่วงหยุดบำรุงประจำปี",
        "ปรับปรุงการป้องกันน้ำและความชื้นของกล่องเชื่อมสายใต้ดินเพื่อป้องกันปัญหาระยะยาว"
      ],
      maintenanceWindow: "ตรวจเช็คตามวาระรอบถัดไป / วางแผนปรับปรุงรายปี"
    }
  }
];

// Reference Technical Standards for Temperature Assessment in Electrical Systems
export const ELECTRICAL_STANDARDS: ElectricalStandard[] = [
  {
    id: "neta-mats",
    name: "มาตรฐาน NETA MTS (InterNational Electrical Testing Association)",
    organization: "NETA",
    description: "ตารางประเมินระดับความรุนแรงตามผลต่างของอุณหภูมิ (Delta T) ระหว่างอุปกรณ์ที่พบจุดร้อนกับอุปกรณ์ข้างเคียงที่ทำงานปกติภายใต้ภาระโหลดเท่ากัน",
    levels: [
      {
        range: "1°C - 3°C",
        level: "NORMAL",
        title: "ระดับเริ่มต้น / ปกติปานกลาง",
        action: "ให้จับตาดูและตรวจสอบซ้ำในรอบการบำรุงรักษาปกติ",
        colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200"
      },
      {
        range: "4°C - 15°C",
        level: "MONITOR",
        title: "ระดับเริ่มผิดปกติ / ควรเฝ้าระวัง",
        action: "บ่งชี้ว่าหน้าสัมผัสเริ่มหลวมหรือมีความต้านทานสะสม ให้จดบันทึกและแก้ไขในแผนซ่อมบำรุงถัดไป",
        colorClass: "bg-amber-50 text-amber-700 border-amber-200"
      },
      {
        range: "16°C หรือมากกว่า",
        level: "URGENT",
        title: "ระดับผิดปกติรุนแรง / เร่งด่วน",
        action: "บ่งชี้ความต้านทานหน้าสัมผัสสูงอย่างชัดเจน ให้ดำเนินการจัดตารางหยุดจ่ายไฟเพื่อแก้ไขอย่างเร่งด่วน",
        colorClass: "bg-orange-50 text-orange-700 border-orange-200"
      }
    ]
  },
  {
    id: "neta-ambient",
    name: "มาตรฐานความร้อนเปรียบเทียบกับอุณหภูมิแวดล้อม (Delta T over Ambient)",
    organization: "IEEE / NETA",
    description: "ตารางประเมินระดับความรุนแรงตามผลต่างของอุณหภูมิ (Delta T) ระหว่างอุปกรณ์ที่มีจุดร้อนกับอุณหภูมิแวดล้อมโดยรอบ (Ambient Air Temperature)",
    levels: [
      {
        range: "11°C - 20°C",
        level: "MONITOR",
        title: "ระดับเฝ้าระวัง (Monitor)",
        action: "เริ่มสะสมความร้อน วางแผนทำความสะอาด ขันกวด และตรวจสอบกระแสไฟซ้ำ",
        colorClass: "bg-amber-50 text-amber-700 border-amber-200"
      },
      {
        range: "21°C - 40°C",
        level: "URGENT",
        title: "ระดับเร่งด่วน (Urgent)",
        action: "ความร้อนค่อนข้างสูง มีความเสี่ยงต่อโครงสร้างฉนวนรอบข้าง ให้วางแผนถอดขัดหน้าสัมผัสและเข้าหัวใหม่โดยเร็ว",
        colorClass: "bg-orange-50 text-orange-700 border-orange-200"
      },
      {
        range: "> 40°C",
        level: "CRITICAL",
        title: "ระดับวิกฤต (Critical)",
        action: "มีความร้อนสะสมรุนแรงจนสามารถละลายขั้วสัมผัสและเกิดการช็อตระเบิดได้ ต้องแก้ไขอย่างเร่งด่วนที่สุดทันที",
        colorClass: "bg-rose-50 text-rose-700 border-rose-200"
      }
    ]
  }
];
