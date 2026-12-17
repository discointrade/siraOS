/* ==========================================================================
   UNIQUE EYE CENTRE — AI VISION INTELLIGENCE ENGINE (Core State, SaaS & Twin)
   ========================================================================== */

(function () {
  'use strict';

  const STORE_KEY = 'uec_vision_ai_platform_v1';

  const I18N = {
    EN: {
      dir: 'ltr',
      appSub: 'AI Vision Intelligence',
      home: 'Digital Twin',
      scan: 'AI Eye Scan',
      lab: 'Eye Lab',
      care: 'Care & Rx',
      more: 'Clinic & SaaS',
      disclaimer: 'AI Clinical Decision Support Notice: Screening results, risk scores, and 3D overlays are assistive preventive insights and NOT definitive medical diagnoses. Always confirm with a licensed ophthalmologist or optometrist.',
      welcome: 'Lifelong AI Vision Companion',
      startScan: 'Launch AI Eye Scan',
      emergency: 'AI Emergency Triage',
      partnerClinics: 'Optician & Clinic SaaS'
    },
    FR: {
      dir: 'ltr',
      appSub: 'Intelligence Visuelle IA',
      home: 'Jumeau Numérique',
      scan: 'Scan Oculaire IA',
      lab: 'Labo Visuel',
      care: 'Soins & Ord.',
      more: 'Clinique & SaaS',
      disclaimer: 'Avis Clinique IA : Les résultats de dépistage IA sont des indicateurs préventifs assistés et ne constituent PAS un diagnostic médical définitif. Consultez toujours un ophtalmologue agréé.',
      welcome: 'Compagnon Visuel IA à Vie',
      startScan: 'Démarrer le Scan IA',
      emergency: 'Triage Urgence IA',
      partnerClinics: 'SaaS Cliniques & Opticiens'
    },
    ES: {
      dir: 'ltr',
      appSub: 'Inteligencia Visual IA',
      home: 'Gemelo Digital',
      scan: 'Escáner Ocular IA',
      lab: 'Lab Visual',
      care: 'Cuidado & Rx',
      more: 'Clínica & SaaS',
      disclaimer: 'Aviso Clínico IA: Los resultados de detección IA son análisis preventivos de apoyo y NO diagnósticos médicos definitivos. Confirme siempre con un oftalmólogo autorizado.',
      welcome: 'Compañero Visual IA de por Vida',
      startScan: 'Iniciar Escáner IA',
      emergency: 'Triaje Urgencia IA',
      partnerClinics: 'SaaS Ópticas y Clínicas'
    },
    AR: {
      dir: 'rtl',
      appSub: 'الذكاء الاصطناعي للبصر',
      home: 'التوأم الرقمي',
      scan: 'فحص العين بالذكاء',
      lab: 'مختبر الرؤية',
      care: 'الرعاية والوصفات',
      more: 'العيادة والاشتراك',
      disclaimer: 'إشعار سريري: نتائج الفحص بالذكاء الاصطناعي هي مؤشرات وقائية مساعدة وليست تشخيصاً طبياً نهائياً. يرجى دائماً مراجعة طبيب عيون مختص.',
      welcome: 'رفيق صحة العين الذكي مدى الحياة',
      startScan: 'بدء فحص العين الذكي',
      emergency: 'فرز الطوارئ الذكي',
      partnerClinics: 'منصة العيادات المشتركة'
    },
    YO: {
      dir: 'ltr',
      appSub: 'Ìmọ̀ Ìran AI',
      home: 'Ìtàn Ojú AI',
      scan: 'Àyẹ̀wò Ojú AI',
      lab: 'Yàrá Ìdánwò',
      care: 'Ìtọ́jú & Oògùn',
      more: 'Ilé-Ìwòsàn',
      disclaimer: 'Ìkìlọ̀ Ìṣègùn AI: Èsì àyẹ̀wò AI jẹ́ ìrànlọ́wọ́ ìdènà nìkan, kì í ṣe ìdánilójú ìṣègùn pátápátá. Máa bá dókítà ojú sọ̀rọ̀.',
      welcome: 'Olùtọ́jú Ìlera Ojú AI Rẹ',
      startScan: 'Bẹ̀rẹ̀ Àyẹ̀wò Ojú AI',
      emergency: 'Ìrànlọ́wọ́ Pàjáwìrì AI',
      partnerClinics: 'Ìforúkọsílẹ̀ Ilé-Ìwòsàn'
    },
    IG: {
      dir: 'ltr',
      appSub: 'Amamihe Anya AI',
      home: 'Ndekọ Anya AI',
      scan: 'Nyocha Anya AI',
      lab: 'Ụlọ Nnwale',
      care: 'Nlekọta & Ọgwụ',
      more: 'Ụlọ Ọgwụ SaaS',
      disclaimer: 'Ọkwa Ahụike AI: Nsonaazụ nyocha AI bụ naanị ntụziaka nchedo, ọ bụghị nchoputa dọkịta zuru oke. Biko kpọtụrụ dọkịta anya gị mgbe niile.',
      welcome: 'Onye Nlekọta Ahụike Anya AI Gị',
      startScan: 'Malite Nyocha Anya AI',
      emergency: 'Nnyocha Mberede AI',
      partnerClinics: 'Ndebanye Ụlọ Ọgwụ Anya'
    },
    HA: {
      dir: 'ltr',
      appSub: 'Fasahar Kula da Ido AI',
      home: 'Tarihin Ido AI',
      scan: 'Binciken Ido AI',
      lab: 'Gwadawa',
      care: 'Kulawa & Magani',
      more: 'Asibiti & SaaS',
      disclaimer: 'Sanarwar Likita: Sakamakon binciken AI taimako ne kawai na rigakafi, ba cikakken binciken likita ba ne. Ku tuntubi likitan ido koyaushe.',
      welcome: 'Abokin Kula da Lafiyar Idonku na AI',
      startScan: 'Fara Binciken Ido AI',
      emergency: 'Gaggawar Ido AI',
      partnerClinics: 'Rijistar Asibitocin Ido'
    }
  };

  const CURRENCIES = {
    NGN: { symbol: '₦', rate: 1 },
    USD: { symbol: '$', rate: 1 / 1540 },
    GBP: { symbol: '£', rate: 1 / 1960 },
    EUR: { symbol: '€', rate: 1 / 1680 }
  };

  const SAAS_PLANS = [
    {
      id: 'solo',
      name: 'Solo Optometrist',
      badge: 'Independent Practice',
      monthlyNgn: 25000,
      branches: '1 Practice Location',
      clinicians: 'Up to 2 Clinicians',
      twins: '300 Patient Digital Twins',
      features: [
        'Custom Clinic Name, Logo & Accent Theme',
        'Patient Clinic Invite Code & Mobile Access',
        'AI Smart Eye Scan Remote Screening Inbox',
        'Digital Eye Lab & Smart e-Prescription Vault',
        'Integrated Telemedicine & AI Clinical Briefs',
        'Automated Appointment & Drop Refill Reminders'
      ]
    },
    {
      id: 'clinic',
      name: 'Multi-Branch Eye Clinic',
      badge: 'Most Popular',
      featured: true,
      monthlyNgn: 75000,
      branches: 'Up to 5 Clinic Branches',
      clinicians: 'Up to 15 Doctors & Staff',
      twins: '3,000 Patient Digital Twins',
      features: [
        'Everything in Solo Optometrist + Full White-Label',
        'Full Clinic Command Center & AI Priority Queue',
        '3D Digital Eye Progression & Surgical Companion',
        'Role-Based Staff Access (MD, Optometrist, Optician, Front Desk)',
        'Optical Inventory, Sales Analytics & Keeler OEM Restock Hub',
        'Zero-Trust Audit Logs & Multi-Device Cloud Sync'
      ]
    },
    {
      id: 'enterprise',
      name: 'Enterprise Eye Hospital',
      badge: 'Hospital & Network Scale',
      monthlyNgn: 220000,
      branches: 'Unlimited Branches & States',
      clinicians: 'Unlimited Clinicians & Sub-Admins',
      twins: 'Unlimited Patient Digital Twins',
      features: [
        'Everything in Multi-Branch + Custom Domain & Dedicated SLA',
        'DICOM / FHIR R4 Bridge (Keeler, Canon OCT, Fundus, iCare, Sonomed)',
        'National EHR / HIS / Insurance & Pharmacy Integration API',
        'Federated Privacy-Preserving Research & Epidemiology Dashboard',
        'Multi-Specialist Video Conferencing & Custom AI Model Governance',
        'Priority Biomedical Engineering & Turnkey Supply Support from Unique Eye'
      ]
    }
  ];

  const DEFAULT_STATE = {
    theme: 'dark',
    a11yLarge: false,
    voiceNav: false,
    lang: 'EN',
    currency: 'NGN',
    role: 'patient', // patient | doctor | clinic | saas
    activeTab: 'twin',
    pinLockEnabled: false,
    pinCode: '1987',
    unlocked: true,
    activeTenantId: 'uec-flagship',
    activeProfileId: 'pat-adaeze',
    consents: {
      telemedRecording: false,
      caregiverSharing: true,
      anonymousResearch: false,
      offlineAutoSync: true
    },
    tenants: [
      {
        id: 'uec-flagship',
        name: 'Unique Eye Centre Limited',
        shortName: 'Unique Eye Centre',
        tagline: '...Your Vision, Our Priority · Est. 1987',
        md: 'Dr. Joe Owie, MD',
        city: 'Victoria Island HQ, Lagos (+ Fola Agoro, Shomolu, Ajah, Palm Groove & Garki Abuja)',
        phone: '0803 346 6876',
        frontDeskPhone: '0805 619 9083',
        branchDirectory: [
          { label: 'Front Desk / Retail', phone: '0805 619 9083' },
          { label: 'MD — Unique Eye Centre Ltd.', phone: '0803 346 6876' },
          { label: 'Marketing', phone: '0805 619 9086' },
          { label: 'Marketing', phone: '0805 619 9078' },
          { label: 'Fola Agoro Branch', phone: '0805 619 9070' },
          { label: 'Shomolu Branch', phone: '0805 619 9072' },
          { label: 'Ajah Branch', phone: '0805 619 9077' }
        ],
        whatsapp: '2348033466876',
        email: 'uniqueeyecustomerservice@gmail.com',
        inviteCode: 'UEC-1987',
        planId: 'enterprise',
        planStatus: 'Flagship Network Owner',
        accent: '#d41e28',
        accent2: '#0ea5e9',
        branches: 6,
        verified: true
      },
      {
        id: 'cln-clearview-abj',
        name: 'ClearView Ophthalmic Associates',
        shortName: 'ClearView Abuja',
        tagline: 'Precision Retinal & Optical Specialists',
        md: 'Dr. Ibrahim Musa, OD',
        city: 'Wuse II, Abuja FCT',
        phone: '0809 412 8801',
        whatsapp: '2348094128801',
        email: 'care@clearvieweye.ng',
        inviteCode: 'CLV-4021',
        planId: 'clinic',
        planStatus: 'Active SaaS Subscriber (Annual)',
        accent: '#0d9488',
        accent2: '#38bdf8',
        branches: 2,
        verified: true
      },
      {
        id: 'cln-lumina-ph',
        name: 'Lumina Vision & Optometry Studio',
        shortName: 'Lumina Optical',
        tagline: 'Modern Family Eye Care & Contact Lenses',
        md: 'Dr. Chidinma Eze, OD',
        city: 'GRA Phase 2, Port Harcourt',
        phone: '0802 773 1940',
        whatsapp: '2348027731940',
        email: 'hello@luminavision.ng',
        inviteCode: 'LUM-7719',
        planId: 'solo',
        planStatus: 'Active SaaS Subscriber (Monthly)',
        accent: '#7c3aed',
        accent2: '#06b6d4',
        branches: 1,
        verified: true
      }
    ],
    profiles: [
      {
        id: 'pat-adaeze',
        name: 'Adaeze Okafor',
        relation: 'Self (Primary)',
        age: 42,
        gender: 'Female',
        bloodGroup: 'O+',
        category: 'adult',
        riskTier: 'Moderate (Monitor IOP & Dry Eye)',
        familyHistory: 'Father diagnosed with Primary Open-Angle Glaucoma (age 64)',
        lifestyle: '9.5 hrs/day dual-monitor digital work · Contact lens wearer',
        occupationalRisk: 'High Digital Blue-Light & Dry Air-Conditioned Office',
        surgicalHistory: 'None',
        twinScore: 84,
        timeline: [
          { label: '2023 Baseline', date: '2023-03-14', acuityOd: '20/25', acuityOs: '20/25', iopOd: 16, iopOs: 17, cdRatio: 0.36, lensOpacity: 6, macula: 96, tearFilm: 78, note: 'Annual baseline refraction & Canon fundus screening.' },
          { label: '2024 Annual', date: '2024-04-10', acuityOd: '20/25', acuityOs: '20/30', iopOd: 17, iopOs: 18, cdRatio: 0.38, lensOpacity: 7, macula: 95, tearFilm: 74, note: 'Mild evaporative dry eye noted; blue-filter lens upgrade.' },
          { label: '6 Mo Ago', date: '2025-10-22', acuityOd: '20/20', acuityOs: '20/25', iopOd: 18, iopOs: 19, cdRatio: 0.40, lensOpacity: 8, macula: 94, tearFilm: 70, note: 'iCare tonometry borderline; started lubricating preservative-free drops.' },
          { label: 'Last Month', date: '2026-11-12', acuityOd: '20/20', acuityOs: '20/25', iopOd: 17, iopOs: 18, cdRatio: 0.40, lensOpacity: 8, macula: 95, tearFilm: 76, note: 'Tear film improved with 20-20-20 breaks and omega-3 intake.' },
          { label: 'Current', date: '2026-12-15', acuityOd: '20/20', acuityOs: '20/20', iopOd: 16, iopOs: 17, cdRatio: 0.40, lensOpacity: 8, macula: 96, tearFilm: 82, note: 'Stable optic nerve head; continue 6-month preventive OCT review.' }
        ],
        rx: {
          glasses: { odSph: '-1.75', odCyl: '-0.50', odAxis: '085', odAdd: '+0.00', osSph: '-2.00', osCyl: '-0.25', osAxis: '092', osAdd: '+0.00', pd: '62 mm', issued: '2026-06-18', expires: '2028-06-18', lensType: 'High-Index 1.67 Blue-Shield Anti-Glare', warranty: 'UEC-WRN-88412 (Valid through Jun 2027)' },
          contacts: { brand: 'Silicone Hydrogel Daily UV', odPower: '-1.75', osPower: '-2.00', bc: '8.5', dia: '14.2', replaceEveryDays: 1, nextRefill: '2027-01-05' }
        },
        medications: [
          { id: 'med-1', name: 'Sodium Hyaluronate 0.15% (Preservative-Free)', dose: '1 drop OU · 3× daily', refillDays: 14, morning: true, afternoon: false, evening: false },
          { id: 'med-2', name: 'AREDS2 Lutein + Zeaxanthin + Omega-3', dose: '1 softgel with lunch', refillDays: 22, morning: false, afternoon: true, evening: false }
        ],
        surgery: {
          enrolled: false,
          procedure: 'Not Scheduled (Elective Refractive / Cataract Companion Ready)',
          date: 'TBD',
          preOp: [
            { id: 'pre1', text: 'Complete baseline corneal topography & biometry scan', done: true },
            { id: 'pre2', text: 'Review informed surgical consent & lens options', done: false },
            { id: 'pre3', text: 'Pause contact lens wear 7 days prior to measurements', done: false },
            { id: 'pre4', text: 'Arrange post-procedure transport & caregiver', done: false }
          ],
          postOpDay: 0,
          postOpLogs: []
        },
        screenHealth: { dailyHours: 7.4, viewingCm: 48, breaksToday: 4, blinksPerMin: 14, fatigueScore: 34 },
        symptoms: [
          { date: '2026-12-13', dry: 3, strain: 4, note: 'Late spreadsheet work under office AC' }
        ]
      },
      {
        id: 'pat-toby',
        name: 'Toby Okafor',
        relation: 'Son (Child Vision Guardian)',
        age: 9,
        gender: 'Male',
        bloodGroup: 'O+',
        category: 'child',
        riskTier: 'Low-Moderate (Pediatric Myopia Watch)',
        familyHistory: 'Maternal myopia (-2.00D)',
        lifestyle: 'Tablet learning 2.5 hrs/day · Outdoor football 1.5 hrs/day',
        occupationalRisk: 'Near-work reading posture (< 28 cm coaching active)',
        surgicalHistory: 'None',
        twinScore: 91,
        timeline: [
          { label: '2023 Baseline', date: '2023-09-04', acuityOd: '20/20', acuityOs: '20/20', iopOd: 13, iopOs: 13, cdRatio: 0.28, lensOpacity: 2, macula: 99, tearFilm: 94, note: 'Pre-school vision check passed with normal stereoacuity.' },
          { label: '2024 Annual', date: '2024-09-09', acuityOd: '20/20', acuityOs: '20/25', iopOd: 13, iopOs: 14, cdRatio: 0.28, lensOpacity: 2, macula: 99, tearFilm: 92, note: 'Early school myopia shift (-0.50D); outdoor light coached.' },
          { label: '6 Mo Ago', date: '2025-09-12', acuityOd: '20/25', acuityOs: '20/25', iopOd: 14, iopOs: 14, cdRatio: 0.29, lensOpacity: 2, macula: 99, tearFilm: 91, note: 'Prescribed polycarbonate myopia-control kids frames.' },
          { label: 'Last Month', date: '2026-11-18', acuityOd: '20/20', acuityOs: '20/20', iopOd: 14, iopOs: 14, cdRatio: 0.29, lensOpacity: 2, macula: 99, tearFilm: 93, note: 'Excellent frame compliance; stable axial elongation.' },
          { label: 'Current', date: '2026-12-15', acuityOd: '20/20', acuityOs: '20/20', iopOd: 14, iopOs: 14, cdRatio: 0.29, lensOpacity: 2, macula: 99, tearFilm: 94, note: 'On track for next school-term pediatric screening.' }
        ],
        rx: {
          glasses: { odSph: '-0.75', odCyl: '0.00', odAxis: '000', odAdd: '+0.00', osSph: '-0.75', osCyl: '-0.25', osAxis: '180', osAdd: '+0.00', pd: '54 mm', issued: '2026-09-02', expires: '2027-09-02', lensType: 'Polycarbonate Impact-Resistant Myopia Control', warranty: 'UEC-KIDS-3319 (Free Scratch Replacement)' },
          contacts: { brand: 'Not Prescribed (Pediatric Glasses)', odPower: 'N/A', osPower: 'N/A', bc: '-', dia: '-', replaceEveryDays: 0, nextRefill: 'Annual Review' }
        },
        medications: [
          { id: 'med-t1', name: 'Outdoor Daylight Activity Goal (120 min/day)', dose: 'Myopia Prevention Protocol', refillDays: 30, morning: false, afternoon: true, evening: false }
        ],
        surgery: { enrolled: false, procedure: 'None', date: 'N/A', preOp: [], postOpDay: 0, postOpLogs: [] },
        screenHealth: { dailyHours: 2.2, viewingCm: 36, breaksToday: 5, blinksPerMin: 17, fatigueScore: 14 },
        symptoms: []
      },
      {
        id: 'pat-gabriel',
        name: 'Pa Gabriel Okafor',
        relation: 'Father (Elderly Vision Care)',
        age: 71,
        gender: 'Male',
        bloodGroup: 'A+',
        category: 'elderly',
        riskTier: 'Elevated (Glaucoma + Post-Cataract Recovery)',
        familyHistory: 'Open-Angle Glaucoma · Type 2 Diabetes (controlled)',
        lifestyle: 'Retired engineer · Prefers large text & audio prompts',
        occupationalRisk: 'Low-light fall prevention & night glare caution',
        surgicalHistory: 'Right Eye (OD) Phacoemulsification + Monofocal IOL (Nov 2026)',
        twinScore: 73,
        timeline: [
          { label: '2023 Baseline', date: '2023-02-11', acuityOd: '20/60', acuityOs: '20/40', iopOd: 22, iopOs: 21, cdRatio: 0.62, lensOpacity: 44, macula: 88, tearFilm: 70, note: 'Glaucoma drops initiated; developing OD nuclear cataract.' },
          { label: '2024 Annual', date: '2024-03-20', acuityOd: '20/80', acuityOs: '20/40', iopOd: 19, iopOs: 19, cdRatio: 0.63, lensOpacity: 58, macula: 87, tearFilm: 68, note: 'IOP responding well to Latanoprost; cataract progressing OD.' },
          { label: '6 Mo Ago', date: '2025-10-05', acuityOd: '20/100', acuityOs: '20/50', iopOd: 18, iopOs: 18, cdRatio: 0.64, lensOpacity: 74, macula: 86, tearFilm: 66, note: 'Cleared for OD Phaco cataract surgery with IOL.' },
          { label: 'Last Month', date: '2026-11-28', acuityOd: '20/30', acuityOs: '20/50', iopOd: 15, iopOs: 17, cdRatio: 0.64, lensOpacity: 10, macula: 89, tearFilm: 72, note: 'OD Phaco + IOL successful! Clear visual axis post-op Day 7.' },
          { label: 'Current', date: '2026-12-15', acuityOd: '20/25', acuityOs: '20/50', iopOd: 15, iopOs: 17, cdRatio: 0.64, lensOpacity: 10, macula: 90, tearFilm: 75, note: 'Post-op Day 24 healing cleanly. OS elective cataract planned Q2.' }
        ],
        rx: {
          glasses: { odSph: '+0.25', odCyl: '-0.50', odAxis: '170', odAdd: '+2.50', osSph: '-1.25', osCyl: '-0.75', osAxis: '015', osAdd: '+2.50', pd: '65 mm', issued: '2026-12-08', expires: '2027-12-08', lensType: 'Progressive Varifocal Photochromic Transition', warranty: 'UEC-SEN-9021 (Active)' },
          contacts: { brand: 'Not Used (IOL + Spectacles)', odPower: 'IOL +21.5D', osPower: 'Phakic', bc: '-', dia: '-', replaceEveryDays: 0, nextRefill: 'N/A' }
        },
        medications: [
          { id: 'med-g1', name: 'Latanoprost 0.005% Eye Drops', dose: '1 drop OU · Every night at 9:00 PM', refillDays: 8, morning: false, afternoon: false, evening: true },
          { id: 'med-g2', name: 'Prednisolone Acetate 1% (Post-Op Taper)', dose: '1 drop OD · Twice daily (Week 4)', refillDays: 5, morning: true, afternoon: false, evening: false },
          { id: 'med-g3', name: 'Moxifloxacin 0.5% Ophthalmic Solution', dose: 'Course Completed — Maintain Hygiene', refillDays: 0, morning: true, afternoon: true, evening: true }
        ],
        surgery: {
          enrolled: true,
          procedure: 'Right Eye (OD) Phacoemulsification Cataract + Monofocal IOL',
          date: '2026-11-21',
          preOp: [
            { id: 'gp1', text: 'Biometry & IOL power calculation completed', done: true },
            { id: 'gp2', text: 'Pre-op antibiotic drops completed 3 days prior', done: true },
            { id: 'gp3', text: 'Informed surgical consent signed with Dr. Joe Owie', done: true },
            { id: 'gp4', text: 'Caregiver transport confirmed (Adaeze Okafor)', done: true }
          ],
          postOpDay: 24,
          postOpLogs: [
            { day: 7, pain: 'None (0/10)', redness: 'Minimal', vision: 'Much brighter & clearer colors', status: 'Reviewed by Clinician' },
            { day: 21, pain: 'None (0/10)', redness: 'Resolved', vision: '20/25 sharp distance reading', status: 'Healing On Track' }
          ]
        },
        screenHealth: { dailyHours: 2.8, viewingCm: 52, breaksToday: 3, blinksPerMin: 15, fatigueScore: 22 },
        symptoms: [
          { date: '2026-12-10', dry: 2, strain: 1, note: 'Mild morning dryness, cleared after lubricating drop' }
        ]
      }
    ],
    scans: [
      {
        id: 'SCN-2026-881',
        profileId: 'pat-adaeze',
        patientName: 'Adaeze Okafor',
        tenantId: 'uec-flagship',
        date: '2026-12-14 09:42',
        eye: 'Both Eyes (OU)',
        module: 'Anterior Segment & Red Eye AI Scan',
        qualityScore: 89,
        lighting: 91,
        focus: 88,
        stability: 90,
        riskLevel: 'Low',
        confidence: 92,
        observations: 'Clear corneal reflection, mild inferior tear-meniscus thinning consistent with digital dry eye, zero acute conjunctival hyperemia.',
        status: 'Reviewed by Dr. Joe Owie, MD',
        clinicianNote: 'Continue preservative-free sodium hyaluronate and 20-20-20 screen breaks.'
      },
      {
        id: 'SCN-2026-874',
        profileId: 'pat-gabriel',
        patientName: 'Pa Gabriel Okafor',
        tenantId: 'uec-flagship',
        date: '2026-12-12 16:15',
        eye: 'Right Eye (OD)',
        module: 'Post-Cataract Healing & Corneal Clarity Scan',
        qualityScore: 84,
        lighting: 86,
        focus: 82,
        stability: 85,
        riskLevel: 'Moderate',
        confidence: 88,
        observations: 'Clear centered IOL pupil reflex; quiet superior corneal wound; trace residual conjunctival blush expected at post-op week 3.',
        status: 'Pending Clinician Sign-Off',
        clinicianNote: ''
      }
    ],
    labResults: [
      { id: 'LAB-101', profileId: 'pat-adaeze', date: '2026-12-14', test: 'Visual Acuity (Tumbling E)', result: 'OD 20/20 · OS 20/20', score: 96, status: 'Normal' },
      { id: 'LAB-102', profileId: 'pat-adaeze', date: '2026-12-10', test: 'Color Vision (Ishihara)', result: '5 / 5 Plates Correct', score: 100, status: 'Normal' },
      { id: 'LAB-103', profileId: 'pat-adaeze', date: '2026-12-08', test: 'Amsler Grid Macula', result: '0 Distorted Quadrants', score: 100, status: 'Clear' },
      { id: 'LAB-104', profileId: 'pat-gabriel', date: '2026-12-11', test: 'Contrast Sensitivity', result: '1.65 logCS (Mild Reduction OS)', score: 78, status: 'Monitor' }
    ],
    triageQueue: [
      {
        id: 'TRG-902',
        profileId: 'pat-gabriel',
        patientName: 'Pa Gabriel Okafor',
        tenantId: 'uec-flagship',
        date: '2026-12-14 14:10',
        level: 'High-Priority Appointment',
        severity: 'amber',
        symptoms: ['Mild evening halos around street lamps (OS)', 'Glaucoma drop refill due in 8 days'],
        summary: 'Controlled IOP history; non-emergent OS nuclear cataract glare — prioritize follow-up & refill within 48 hours.',
        status: 'Queued for Nurse Triage'
      }
    ],
    appointments: [
      { id: 'APT-401', tenantId: 'uec-flagship', patientName: 'Adaeze Okafor', type: '6-Month OCT & Glaucoma Screening', branch: 'Victoria Island HQ', date: '2026-12-22', time: '10:30 AM', clinician: 'Dr. Joe Owie, MD', status: 'Confirmed' },
      { id: 'APT-402', tenantId: 'uec-flagship', patientName: 'Pa Gabriel Okafor', type: 'Post-Op Week 4 Cataract Check', branch: 'Victoria Island HQ', date: '2026-12-19', time: '09:00 AM', clinician: 'Dr. Joe Owie, MD', status: 'Priority Confirmed' },
      { id: 'APT-403', tenantId: 'uec-flagship', patientName: 'Toby Okafor', type: 'Pediatric Myopia Control Review', branch: 'Ajah / Lekki Branch', date: '2027-01-08', time: '02:00 PM', clinician: 'Senior Optometrist', status: 'Scheduled' }
    ],
    telemedMessages: [
      { sender: 'doctor', name: 'Dr. Joe Owie, MD', time: 'Yesterday · 4:18 PM', text: 'Hello Adaeze — I reviewed your Vision Digital Twin and latest Smart Eye Scan. Your corneal clarity and tear stability look noticeably stronger this month. Keep up the 20-20-20 breaks!' },
      { sender: 'user', name: 'Adaeze Okafor', time: 'Yesterday · 4:24 PM', text: 'Thank you Doctor! My evening dryness dropped sharply since switching to preservative-free sodium hyaluronate.' }
    ],
    virtualClinicChat: [
      { sender: 'ai', time: 'Now', text: 'Welcome to the 24/7 AI Virtual Eye Clinic. Ask me to book an appointment, explain cataracts/glaucoma/OCT scans, check eye-drop spacing, or launch Emergency Triage.' }
    ],
    deviceImports: [
      { id: 'DEV-701', device: 'Canon CR-2 AF Digital Fundus Camera', protocol: 'DICOM / FHIR R4 ImagingStudy', patientName: 'Adaeze Okafor', date: '2026-11-12', summary: '45° Non-Mydriatic Retinal Photo · C/D 0.40 OU · Healthy Macular Foveal Reflex' },
      { id: 'DEV-702', device: 'iCare IC200 Rebound Tonometer', protocol: 'Bluetooth BLE / FHIR Observation', patientName: 'Pa Gabriel Okafor', date: '2026-12-08', summary: 'IOP OD 15 mmHg · OS 17 mmHg (Target < 18 mmHg Achieved)' }
    ],
    auditLog: [
      { time: '2026-12-15 19:20', actor: 'System Security Engine', action: 'Zero-Trust AES-256 local vault verified · Offline sync ready' },
      { time: '2026-12-14 09:45', actor: 'Dr. Joe Owie, MD', action: 'Signed off Remote AI Smart Eye Scan SCN-2026-881' }
    ]
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return deepClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      const merged = Object.assign(deepClone(DEFAULT_STATE), parsed);
      // Keep flagship Unique Eye Centre branch & phone directory synced for returning users
      if (Array.isArray(merged.tenants)) {
        const defFlagship = DEFAULT_STATE.tenants.find((t) => t.id === 'uec-flagship');
        merged.tenants = merged.tenants.map((t) => {
          if (t.id === 'uec-flagship' && defFlagship) {
            return Object.assign({}, t, {
              city: defFlagship.city,
              phone: defFlagship.phone,
              frontDeskPhone: defFlagship.frontDeskPhone,
              branchDirectory: deepClone(defFlagship.branchDirectory),
              branches: defFlagship.branches
            });
          }
          return t;
        });
      }
      return merged;
    } catch (_) {
      return deepClone(DEFAULT_STATE);
    }
  }

  const state = loadState();
  const listeners = new Set();

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function emit() {
    save();
    applyVisualTokens();
    listeners.forEach((fn) => {
      try { fn(state); } catch (e) { console.error(e); }
    });
  }

  function hexToRgb(hex) {
    const h = (hex || '#d41e28').replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const n = parseInt(full, 16);
    if (isNaN(n)) return '212, 30, 40';
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  }

  function applyVisualTokens() {
    const root = document.documentElement;
    root.setAttribute('data-theme', state.theme === 'light' ? 'light' : 'dark');
    root.setAttribute('data-a11y', state.a11yLarge ? 'large' : 'normal');
    const langPack = I18N[state.lang] || I18N.EN;
    root.setAttribute('dir', langPack.dir || 'ltr');

    const tenant = getActiveTenant();
    root.style.setProperty('--accent', tenant.accent || '#d41e28');
    root.style.setProperty('--accent-rgb', hexToRgb(tenant.accent || '#d41e28'));
    root.style.setProperty('--accent-2', tenant.accent2 || '#0ea5e9');
    root.style.setProperty('--accent-2-rgb', hexToRgb(tenant.accent2 || '#0ea5e9'));

    if (window.UniqueEyeBridge && typeof window.UniqueEyeBridge.setTheme === 'function') {
      try { window.UniqueEyeBridge.setTheme(state.theme !== 'light'); } catch (_) {}
    }
  }

  function getActiveTenant() {
    return state.tenants.find((t) => t.id === state.activeTenantId) || state.tenants[0];
  }

  function getActiveProfile() {
    return state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0];
  }

  function t(key) {
    const pack = I18N[state.lang] || I18N.EN;
    return pack[key] || I18N.EN[key] || key;
  }

  function formatMoney(ngnAmount) {
    const c = CURRENCIES[state.currency] || CURRENCIES.NGN;
    const val = Math.round(ngnAmount * c.rate);
    return `${c.symbol}${val.toLocaleString()}`;
  }

  function logAudit(actor, action) {
    const now = new Date();
    const stamp = now.toISOString().slice(0, 16).replace('T', ' ');
    state.auditLog.unshift({ time: stamp, actor, action });
    if (state.auditLog.length > 40) state.auditLog.length = 40;
  }

  function toast(message) {
    const box = document.getElementById('toastContainer');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    box.appendChild(el);
    if (state.voiceNav) speak(message);
    if (window.UniqueEyeBridge && typeof window.UniqueEyeBridge.haptic === 'function') {
      try { window.UniqueEyeBridge.haptic(); } catch (_) {}
    }
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function speak(text) {
    if (!text) return;
    if (window.UniqueEyeBridge && typeof window.UniqueEyeBridge.speak === 'function') {
      try {
        window.UniqueEyeBridge.speak(String(text));
        return;
      } catch (_) {}
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text));
        u.rate = 0.96;
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function subscribeClinicTenant(cfg) {
    const id = 'cln-' + Date.now().toString(36);
    const codePrefix = (cfg.name || 'CLN').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'CLN';
    const inviteCode = `${codePrefix}-${Math.floor(1000 + Math.random() * 8999)}`;
    const newTenant = {
      id,
      name: cfg.name.trim(),
      shortName: cfg.name.trim().slice(0, 22),
      tagline: cfg.tagline.trim() || 'AI-Powered Vision Care Clinic',
      md: cfg.md.trim() || 'Lead Optometrist',
      city: cfg.city.trim() || 'Lagos, Nigeria',
      phone: cfg.phone.trim() || '0803 000 0000',
      whatsapp: (cfg.phone || '').replace(/\D/g, '') || '2348033466876',
      email: cfg.email.trim() || 'clinic@visionai.app',
      inviteCode,
      planId: cfg.planId || 'clinic',
      planStatus: `Active (${cfg.billing === 'annual' ? 'Annual' : 'Monthly'} · ${cfg.gateway})`,
      accent: cfg.accent || '#0d9488',
      accent2: cfg.accent2 || '#0ea5e9',
      branches: Number(cfg.branches) || 1,
      licenseNo: cfg.licenseNo || 'ODORBN-VERIFIED',
      verified: true
    };
    state.tenants.unshift(newTenant);
    state.activeTenantId = id;
    logAudit(newTenant.md, `Provisioned Multi-Clinic SaaS tenant "${newTenant.name}" (${newTenant.planId.toUpperCase()} · Code ${inviteCode})`);
    emit();
    return newTenant;
  }

  function joinClinicByCode(code) {
    const clean = (code || '').trim().toUpperCase();
    const match = state.tenants.find((x) => x.inviteCode.toUpperCase() === clean);
    if (!match) return null;
    state.activeTenantId = match.id;
    logAudit(getActiveProfile().name, `Connected patient account to clinic "${match.name}" via Invite Code ${clean}`);
    emit();
    return match;
  }

  function addFamilyMember(member) {
    const id = 'pat-' + Date.now().toString(36);
    const today = new Date().toISOString().slice(0, 10);
    const prof = {
      id,
      name: member.name.trim(),
      relation: member.relation || 'Family Member',
      age: Number(member.age) || 30,
      gender: member.gender || 'Unspecified',
      bloodGroup: member.bloodGroup || 'Unknown',
      category: Number(member.age) < 16 ? 'child' : Number(member.age) >= 62 ? 'elderly' : 'adult',
      riskTier: member.riskTier || 'Baseline Screening Active',
      familyHistory: member.familyHistory || 'No reported hereditary eye conditions',
      lifestyle: member.lifestyle || 'Standard daily digital screen exposure',
      occupationalRisk: 'Standard preventive lighting',
      surgicalHistory: 'None',
      twinScore: 90,
      timeline: [
        { label: 'Current', date: today, acuityOd: '20/20', acuityOs: '20/20', iopOd: 15, iopOs: 15, cdRatio: 0.30, lensOpacity: 4, macula: 97, tearFilm: 88, note: 'New AI Vision Digital Twin initialized.' }
      ],
      rx: {
        glasses: { odSph: '0.00', odCyl: '0.00', odAxis: '000', odAdd: '+0.00', osSph: '0.00', osCyl: '0.00', osAxis: '000', osAdd: '+0.00', pd: '60 mm', issued: today, expires: 'Pending Exam', lensType: 'Baseline Plano / Pending Refraction', warranty: 'Active on Order' },
        contacts: { brand: 'None', odPower: '-', osPower: '-', bc: '-', dia: '-', replaceEveryDays: 0, nextRefill: 'N/A' }
      },
      medications: [],
      surgery: { enrolled: false, procedure: 'None', date: 'N/A', preOp: [], postOpDay: 0, postOpLogs: [] },
      screenHealth: { dailyHours: 3.5, viewingCm: 45, breaksToday: 2, blinksPerMin: 16, fatigueScore: 18 },
      symptoms: []
    };
    state.profiles.push(prof);
    state.activeProfileId = id;
    logAudit('Family Eye Vault', `Added family member profile "${prof.name}" (${prof.relation})`);
    emit();
    return prof;
  }

  function exportDigitalTwinJSON() {
    const prof = getActiveProfile();
    const tenant = getActiveTenant();
    const payload = {
      platform: 'Unique Eye Centre — AI Vision Intelligence Platform v1.0',
      standard: 'FHIR-R4-Compatible Vision Digital Twin Export',
      exportedAt: new Date().toISOString(),
      clinic: { name: tenant.name, inviteCode: tenant.inviteCode, md: tenant.md },
      patient: prof,
      aiScans: state.scans.filter((s) => s.profileId === prof.id),
      digitalEyeLab: state.labResults.filter((r) => r.profileId === prof.id),
      diagnosticDevices: state.deviceImports.filter((d) => d.patientName === prof.name)
    };
    const jsonStr = JSON.stringify(payload, null, 2);
    if (window.UniqueEyeBridge && typeof window.UniqueEyeBridge.shareText === 'function') {
      try {
        window.UniqueEyeBridge.shareText(`Vision Digital Twin - ${prof.name}`, jsonStr);
        toast('Opened native share sheet with Digital Twin export!');
        return;
      } catch (_) {}
    }
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VisionTwin-${prof.name.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(`Exported Vision Digital Twin JSON for ${prof.name}`);
  }

  window.UECVision = {
    state,
    I18N,
    SAAS_PLANS,
    CURRENCIES,
    t,
    esc,
    emit,
    save,
    toast,
    speak,
    logAudit,
    formatMoney,
    getActiveTenant,
    getActiveProfile,
    subscribeClinicTenant,
    joinClinicByCode,
    addFamilyMember,
    exportDigitalTwinJSON,
    onChange(fn) { listeners.add(fn); },
    setTab(tabId) {
      state.activeTab = tabId;
      emit();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    setRole(roleId) {
      state.role = roleId;
      if (roleId === 'patient' && !['twin', 'scan', 'lab', 'triage', 'monitor', 'rx', 'family', 'virtual', 'knowledge'].includes(state.activeTab)) {
        state.activeTab = 'twin';
      } else if (roleId === 'doctor') {
        state.activeTab = 'doctor';
      } else if (roleId === 'clinic') {
        state.activeTab = 'clinic';
      } else if (roleId === 'saas') {
        state.activeTab = 'saas';
      }
      logAudit('RBAC Session', `Switched workspace role to ${roleId.toUpperCase()}`);
      emit();
    }
  };

  applyVisualTokens();
})();
