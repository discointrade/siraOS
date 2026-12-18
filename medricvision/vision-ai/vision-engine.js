/* ==========================================================================
   MEDRICVISION — AI VISION INTELLIGENCE ENGINE v2.0
   Strictly Isolated 3-Edition Ecosystem:
     1. 'patient' -> MedricVision Care — Patient AI (Users & Families)
     2. 'clinic'  -> MedricVision — Clinic OS (Flagship 4-Branch Operations + MD Owner Suite)
     3. 'partner' -> MedricVision AI — Partner Clinic Pro (Subscribed 3rd-Party Clinics)
   Cross-App Real-Time Sync via BroadcastChannel + Shared Ecosystem Vault
   ========================================================================== */

(function () {
  'use strict';

  const STORE_KEY = 'mv_vision_ai_platform_v1';
  const SYNC_CHANNEL_NAME = 'mv_vision_ecosystem_v2';
  const SCHEMA_VERSION = 2;

  const RAW_EDITION = (window.MV_APP_EDITION || 'patient').toLowerCase();
  const EDITION = ['patient', 'clinic', 'partner'].includes(RAW_EDITION) ? RAW_EDITION : 'patient';

  const EDITION_META = {
    patient: {
      id: 'patient',
      appName: 'MedricVision Care — Patient AI',
      shortName: 'Patient AI',
      badge: 'PATIENT EDITION',
      packageId: 'com.medricvision.visionai.patient',
      icon: './icon-patient-192.png',
      icon512: './icon-patient-512.png',
      defaultTab: 'profile',
      allowedTabs: ['profile', 'twin', 'scan', 'lab', 'triage', 'monitor', 'rx', 'appointments', 'family', 'virtual'],
      defaultAccent: '#0ea5e9',
      defaultAccent2: '#38bdf8'
    },
    clinic: {
      id: 'clinic',
      appName: 'MedricVision — Clinic OS',
      shortName: 'MedricVision Clinic OS',
      badge: 'FLAGSHIP CLINIC OS',
      packageId: 'com.medricvision.visionai.clinic',
      icon: './icon-clinic-192.png',
      icon512: './icon-clinic-512.png',
      defaultTab: 'command',
      allowedTabs: ['command', 'md_owner', 'inbox', 'doctor', 'appts', 'inventory', 'ops', 'partners', 'devices'],
      defaultAccent: '#00a3ba',
      defaultAccent2: '#fbbf24'
    },
    partner: {
      id: 'partner',
      appName: 'MedricVision AI — Partner Clinic Pro',
      shortName: 'Partner Clinic Pro',
      badge: 'SUBSCRIBED PARTNER PRO',
      packageId: 'com.medricvision.visionai.partner',
      icon: './icon-partner-192.png',
      icon512: './icon-partner-512.png',
      defaultTab: 'p_dashboard',
      allowedTabs: ['p_dashboard', 'p_inbox', 'p_doctor', 'p_optical', 'p_brand', 'p_subscription'],
      defaultAccent: '#0d9488',
      defaultAccent2: '#8b5cf6'
    }
  };

  const I18N = {
    EN: {
      dir: 'ltr',
      appSub: EDITION === 'clinic' ? 'Flagship Clinic Operations OS' : EDITION === 'partner' ? 'Subscribed Partner Clinic Pro' : 'Personal AI Vision Companion',
      home: 'Digital Twin',
      profile: 'My Profile',
      scan: 'AI Eye Scan',
      lab: 'Eye Lab',
      care: 'Care & Rx',
      clinicLink: 'My Clinic',
      disclaimer: 'AI Clinical Decision Support Notice: Screening results, risk scores, and 3D overlays are assistive preventive insights and NOT definitive medical diagnoses. Always confirm with a licensed ophthalmologist or optometrist.',
      welcome: 'Lifelong AI Vision Companion',
      startScan: 'Launch AI Eye Scan',
      emergency: 'AI Emergency Triage',
      partnerClinics: 'Partner Clinic Pro'
    },
    FR: {
      dir: 'ltr',
      appSub: EDITION === 'clinic' ? 'Système Clinique Principal' : EDITION === 'partner' ? 'Clinique Partenaire Pro' : 'Compagnon Visuel IA',
      home: 'Jumeau 3D',
      profile: 'Mon Profil',
      scan: 'Scan IA',
      lab: 'Labo Visuel',
      care: 'Soins & Ord.',
      clinicLink: 'Ma Clinique',
      disclaimer: 'Avis Clinique IA : Les résultats de dépistage IA sont des indicateurs préventifs assistés et ne constituent PAS un diagnostic médical définitif. Consultez toujours un ophtalmologue agréé.',
      welcome: 'Compagnon Visuel IA à Vie',
      startScan: 'Démarrer le Scan IA',
      emergency: 'Triage Urgence IA',
      partnerClinics: 'Clinique Partenaire Pro'
    },
    ES: {
      dir: 'ltr',
      appSub: EDITION === 'clinic' ? 'Sistema Clínico Principal' : EDITION === 'partner' ? 'Clínica Asociada Pro' : 'Compañero Visual IA',
      home: 'Gemelo 3D',
      profile: 'Mi Perfil',
      scan: 'Escáner IA',
      lab: 'Lab Visual',
      care: 'Cuidado & Rx',
      clinicLink: 'Mi Clínica',
      disclaimer: 'Aviso Clínico IA: Los resultados de detección IA son análisis preventivos de apoyo y NO diagnósticos médicos definitivos. Confirme siempre con un oftalmólogo autorizado.',
      welcome: 'Compañero Visual IA de por Vida',
      startScan: 'Iniciar Escáner IA',
      emergency: 'Triaje Urgencia IA',
      partnerClinics: 'Clínica Asociada Pro'
    },
    AR: {
      dir: 'rtl',
      appSub: EDITION === 'clinic' ? 'نظام إدارة العيادة الرئيسي' : EDITION === 'partner' ? 'عيادة الشريك برو' : 'رفيق صحة العين الذكي',
      home: 'التوأم 3D',
      profile: 'ملفي الطبي',
      scan: 'فحص ذكي',
      lab: 'مختبر الرؤية',
      care: 'الوصفات',
      clinicLink: 'عيادتي',
      disclaimer: 'إشعار سريري: نتائج الفحص بالذكاء الاصطناعي هي مؤشرات وقائية مساعدة وليست تشخيصاً طبياً نهائياً. يرجى دائماً مراجعة طبيب عيون مختص.',
      welcome: 'رفيق صحة العين الذكي مدى الحياة',
      startScan: 'بدء فحص العين الذكي',
      emergency: 'فرز الطوارئ الذكي',
      partnerClinics: 'منصة العيادات المشتركة'
    },
    YO: {
      dir: 'ltr',
      appSub: EDITION === 'clinic' ? 'Ètò Ilé-Ìwòsàn Àkọ́kọ́' : EDITION === 'partner' ? 'Ilé-Ìwòsàn Alábàáṣiṣẹ́pọ̀' : 'Olùtọ́jú Ojú AI',
      home: 'Ìtàn Ojú',
      profile: 'Àkọsílẹ̀ Mi',
      scan: 'Àyẹ̀wò AI',
      lab: 'Yàrá Ìdánwò',
      care: 'Ìtọ́jú & Rx',
      clinicLink: 'Ilé-Ìwòsàn',
      disclaimer: 'Ìkìlọ̀ Ìṣègùn AI: Èsì àyẹ̀wò AI jẹ́ ìrànlọ́wọ́ ìdènà nìkan, kì í ṣe ìdánilójú ìṣègùn pátápátá. Máa bá dókítà ojú sọ̀rọ̀.',
      welcome: 'Olùtọ́jú Ìlera Ojú AI Rẹ',
      startScan: 'Bẹ̀rẹ̀ Àyẹ̀wò Ojú AI',
      emergency: 'Ìrànlọ́wọ́ Pàjáwìrì AI',
      partnerClinics: 'Ilé-Ìwòsàn Alábàáṣiṣẹ́pọ̀'
    },
    IG: {
      dir: 'ltr',
      appSub: EDITION === 'clinic' ? 'Sistemụ Ụlọ Ọgwụ Isi' : EDITION === 'partner' ? 'Ụlọ Ọgwụ Mmekọrịta Pro' : 'Onye Nlekọta Anya AI',
      home: 'Ndekọ 3D',
      profile: 'Profaịlụ M',
      scan: 'Nyocha AI',
      lab: 'Ụlọ Nnwale',
      care: 'Nlekọta',
      clinicLink: 'Ụlọ Ọgwụ M',
      disclaimer: 'Ọkwa Ahụike AI: Nsonaazụ nyocha AI bụ naanị ntụziaka nchedo, ọ bụghị nchoputa dọkịta zuru oke. Biko kpọtụrụ dọkịta anya gị mgbe niile.',
      welcome: 'Onye Nlekọta Ahụike Anya AI Gị',
      startScan: 'Malite Nyocha Anya AI',
      emergency: 'Nnyocha Mberede AI',
      partnerClinics: 'Ụlọ Ọgwụ Mmekọrịta'
    },
    HA: {
      dir: 'ltr',
      appSub: EDITION === 'clinic' ? 'Tsarin Babban Asibiti' : EDITION === 'partner' ? 'Asibitin Abokin Hulɗa Pro' : 'Abokin Kula da Ido AI',
      home: 'Tarihin 3D',
      profile: 'Bayanan Ni',
      scan: 'Binciken AI',
      lab: 'Gwadawa',
      care: 'Magani',
      clinicLink: 'Asibitina',
      disclaimer: 'Sanarwar Likita: Sakamakon binciken AI taimako ne kawai na rigakafi, ba cikakken binciken likita ba ne. Ku tuntubi likitan ido koyaushe.',
      welcome: 'Abokin Kula da Lafiyar Idonku na AI',
      startScan: 'Fara Binciken Ido AI',
      emergency: 'Gaggawar Ido AI',
      partnerClinics: 'Asibitocin Abokan Hulɗa'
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
      branchLimit: 1,
      clinicians: 'Up to 2 Clinicians',
      seatLimit: 2,
      twins: '300 Patient Digital Twins',
      scanQuota: 300,
      features: [
        'Dedicated Partner Clinic Pro Workspace & White-Label Brand',
        'Custom Patient Invite Code & Printable QR Pairing Poster',
        'Receive AI Smart Eye Scans & Triage Alerts from Patient AI App',
        'Digital Eye Lab Review & Signed Electronic Prescriptions (e-Rx)',
        'Integrated HD Telemedicine & AI Pre-Visit Clinical Briefs',
        'Direct Wholesale Computerized OCT & OEM Equipment Ordering via MedricVision'
      ]
    },
    {
      id: 'clinic',
      name: 'Multi-Branch Eye Clinic',
      badge: 'Most Popular',
      featured: true,
      monthlyNgn: 75000,
      branches: 'Up to 5 Clinic Branches',
      branchLimit: 5,
      clinicians: 'Up to 15 Doctors & Staff',
      seatLimit: 15,
      twins: '3,000 Patient Digital Twins',
      scanQuota: 2500,
      features: [
        'Everything in Solo Optometrist + Multi-Branch Staff Seats',
        'Full Partner Command Dashboard & AI Emergency Priority Queue',
        '3D Digital Eye Progression & Surgical Recovery Monitoring',
        'Optical Dispensing Stock, Frame Billing & Revenue Analytics',
        'Role-Based Staff Permissions (MD, Optometrist, Optician, Desk)',
        'Zero-Trust Audit Logs & Priority Computerized OCT & Laser Wholesale Pricing'
      ]
    },
    {
      id: 'enterprise',
      name: 'Enterprise Eye Hospital',
      badge: 'Hospital & Network Scale',
      monthlyNgn: 220000,
      branches: 'Unlimited Branches & States',
      branchLimit: 99,
      clinicians: 'Unlimited Clinicians & Sub-Admins',
      seatLimit: 999,
      twins: 'Unlimited Patient Digital Twins',
      scanQuota: 25000,
      features: [
        'Everything in Multi-Branch + Custom Domain & Dedicated SLA',
        'DICOM / FHIR R4 Bridge (Computerized OCT, Central Visual Field (CVF), Pachymetry, Gonioscopy & Fundus Imaging)',
        'National EHR / HIS / HMO Insurance & Pharmacy Gateway API',
        'Federated Privacy-Preserving Research & Epidemiology Dashboard',
        'Multi-Specialist Video Conferencing & Custom AI Model Governance',
        'Priority Biomedical Engineering & Turnkey Supply from MedricVision'
      ]
    }
  ];

  const MV_WINGS = [
    { id: 'lekki-flagship', name: 'MedricVision Lekki Flagship (Triangle Business Place)', state: 'Lagos State', phone: '0705 565 9622', role: 'Front Desk / Retail & MD HQ', status: 'Open · Active', dailyVisits: 34, revenueNgn: 1850000 },
    { id: 'oct-glaucoma-unit', name: 'Computerized OCT & Glaucoma Unit', state: 'Osapa London, Lekki, Lagos', phone: '0705 565 9622', role: 'Mainland Clinical & Optical Hub', status: 'Open · Active', dailyVisits: 19, revenueNgn: 740000 },
    { id: 'surgical-emergency-suite', name: 'Ophthalmic Surgery & Emergency Suite', state: 'Osapa London, Lekki, Lagos', phone: '0706 831 1670', role: 'Optometry & Optical Dispensing', status: 'Open · Active', dailyVisits: 16, revenueNgn: 620000 },
    { id: 'optical-outreach-hub', name: 'Lekki Optical Boutique & Outreach Hub', state: 'Lagos State (Online Desk)', phone: '0803 474 9972', role: 'Lekki Optical Boutique & First-Friday Outreach Hub', status: 'Open · Active', dailyVisits: 22, revenueNgn: 980000 }
  ];

  const DEFAULT_STATE = {
    _schemaVer: SCHEMA_VERSION,
    theme: 'dark',
    a11yLarge: false,
    voiceNav: false,
    lang: 'EN',
    currency: 'NGN',
    role: EDITION === 'clinic' ? 'clinic' : EDITION === 'partner' ? 'partner' : 'patient',
    activeTab: EDITION_META[EDITION].defaultTab,
    editionTabs: { patient: 'profile', clinic: 'command', partner: 'p_dashboard' },
    clinicStaffRole: 'Clinical Desk (Sign In for MD Owner Suite)',
    clinicStaffName: 'MedricVision Staff',
    clinicBranchFilter: 'ALL',
    activePartnerTenantId: 'cln-clearview-abj',
    patientLinkedTenantId: 'mv-flagship',
    activeTenantId: EDITION === 'partner' ? 'cln-clearview-abj' : 'mv-flagship',
    activeProfileId: 'pat-adaeze',
    pinLockEnabled: false,
    pinCode: '2026',
    unlocked: true,
    consents: {
      shareScansWithClinic: true,
      shareLabWithClinic: true,
      telemedRecording: false,
      caregiverSharing: true,
      anonymousResearch: false,
      offlineAutoSync: true
    },
    tenants: [
      {
        id: 'mv-flagship',
        isFlagship: true,
        name: 'MedricVision Ophthalmic Practice & Diagnostic Medical Centre',
        shortName: 'MedricVision',
        tagline: 'Redefining Eye Care Delivery · Triangle Business Place, Lekki, Lagos',
        md: 'Dr. Loretta O. Ekechukwu (Consultant Ophthalmologist & Medical Director)',
        city: 'G06–08 Triangle Business Place (Beside Circle Mall), 58 Lekki-Epe Expressway, Osapa London, Lekki, Lagos',
        phone: '0803 474 9972',
        frontDeskPhone: '0705 565 9622',
        branchDirectory: [
          { label: 'Front Desk / Retail', phone: '0705 565 9622' },
          { label: 'MD — MedricVision Ltd.', phone: '0803 474 9972' },
          { label: 'Marketing', phone: '0706 831 1670' },
          { label: 'Marketing', phone: '0803 474 9972' },
          { label: 'Computerized OCT & Glaucoma Unit', phone: '0705 565 9622' },
          { label: 'Ophthalmic Surgery & Emergency Suite', phone: '0706 831 1670' },
          { label: 'Lekki Optical Boutique & Outreach Hub', phone: '0803 474 9972' }
        ],
        whatsapp: '2347055659622',
        email: 'info@medricvision.com',
        inviteCode: 'MV-LEKKI',
        planId: 'enterprise',
        planStatus: 'Flagship Network Owner',
        accent: '#00a3ba',
        accent2: '#0ea5e9',
        branches: 4,
        licenseNo: 'MDCN / ODORBN-LAG-2014',
        verified: true,
        scansUsed: 412
      },
      {
        id: 'cln-clearview-abj',
        isFlagship: false,
        name: 'ClearView Ophthalmic Associates',
        shortName: 'ClearView Lekki, Lagos',
        tagline: 'Precision Retinal & Optical Specialists',
        md: 'Dr. Ibrahim Musa, OD',
        city: 'Wuse II, Lekki, Lagos FCT',
        phone: '0809 412 8801',
        frontDeskPhone: '0809 412 8801',
        whatsapp: '2348094128801',
        email: 'care@clearvieweye.ng',
        inviteCode: 'CLV-4021',
        planId: 'clinic',
        planStatus: 'Active SaaS Subscriber (Annual)',
        accent: '#0d9488',
        accent2: '#38bdf8',
        branches: 2,
        licenseNo: 'ODORBN-FCT-4021',
        verified: true,
        scansUsed: 184,
        staff: [
          { name: 'Dr. Ibrahim Musa, OD', role: 'Lead Optometrist / Owner', branch: 'Wuse II Main', status: 'Active' },
          { name: 'Opt. Zainab Bello', role: 'Dispensing Optician', branch: 'Wuse II Main', status: 'Active' },
          { name: 'Grace Audu', role: 'Front Desk & HMO Desk', branch: 'Gwarinpa Annex', status: 'Active' }
        ],
        opticalStock: [
          { id: 'CV-OPT-1', item: 'Titanium Rimless Blue-Cut Frame', stock: 18, priceNgn: 65000 },
          { id: 'CV-OPT-2', item: 'Transition Photochromic 1.61 Lenses', stock: 24, priceNgn: 48000 },
          { id: 'CV-OPT-3', item: 'Preservative-Free Lubricant Drops', stock: 42, priceNgn: 9500 }
        ]
      },
      {
        id: 'cln-lumina-ph',
        isFlagship: false,
        name: 'Lumina Vision & Optometry Studio',
        shortName: 'Lumina Optical',
        tagline: 'Modern Family Eye Care & Contact Lenses',
        md: 'Dr. Chidinma Eze, OD',
        city: 'GRA Phase 2, Port Harcourt',
        phone: '0802 773 1940',
        frontDeskPhone: '0802 773 1940',
        whatsapp: '2348027731940',
        email: 'hello@luminavision.ng',
        inviteCode: 'LUM-7719',
        planId: 'solo',
        planStatus: 'Active SaaS Subscriber (Monthly)',
        accent: '#7c3aed',
        accent2: '#06b6d4',
        branches: 1,
        licenseNo: 'ODORBN-RV-7719',
        verified: true,
        scansUsed: 76,
        staff: [
          { name: 'Dr. Chidinma Eze, OD', role: 'Principal Optometrist', branch: 'GRA Phase 2 Studio', status: 'Active' },
          { name: 'Samuel Wike', role: 'Optical Assistant', branch: 'GRA Phase 2 Studio', status: 'Active' }
        ],
        opticalStock: [
          { id: 'LM-OPT-1', item: 'Daily Silicone Hydrogel Contacts (30pk)', stock: 15, priceNgn: 32000 },
          { id: 'LM-OPT-2', item: 'Kids Flexible Myopia-Control Frame', stock: 11, priceNgn: 42000 }
        ]
      }
    ],
    profiles: [
      {
        id: 'pat-adaeze',
        tenantId: 'mv-flagship',
        visionPassId: 'MV-VP-88421',
        name: 'Adaeze Okafor',
        relation: 'Self (Primary)',
        dob: '1984-06-18',
        age: 42,
        gender: 'Female',
        bloodGroup: 'O+',
        genotype: 'AA',
        phone: '0803 712 4490',
        email: 'adaeze.okafor@example.com',
        emergencyContact: 'Chukwuma Okafor (Spouse) · 0803 881 2201',
        hmoProvider: 'AXA Mansard Health (Platinum Optical)',
        hmoPolicyNo: 'AXA-LAG-992841',
        primaryDoctor: 'Dr. Loretta O. Ekechukwu',
        preferredBranch: 'MedricVision Lekki Flagship (Triangle Business Place)',
        allergies: ['Benzalkonium Chloride (BAK Preservative)', 'Penicillin'],
        systemicConditions: ['Mild Seasonal Allergic Rhinitis'],
        ocularHistory: ['Myopia & Mild Astigmatism', 'Evaporative Dry Eye Syndrome', 'Borderline IOP Surveillance'],
        contactLensWearer: true,
        category: 'adult',
        riskTier: 'Moderate (Monitor IOP & Dry Eye)',
        familyHistory: 'Father diagnosed with Primary Open-Angle Glaucoma (age 64)',
        lifestyle: '9.5 hrs/day dual-monitor digital work · Contact lens wearer',
        occupationalRisk: 'High Digital Blue-Light & Dry Air-Conditioned Office',
        surgicalHistory: 'None',
        twinScore: 84,
        timeline: [
          { label: '2023 Baseline', date: '2023-03-14', acuityOd: '20/25', acuityOs: '20/25', iopOd: 16, iopOs: 17, cdRatio: 0.36, lensOpacity: 6, macula: 96, tearFilm: 78, note: 'Annual baseline refraction & Computerized fundus screening.' },
          { label: '2024 Annual', date: '2024-04-10', acuityOd: '20/25', acuityOs: '20/30', iopOd: 17, iopOs: 18, cdRatio: 0.38, lensOpacity: 7, macula: 95, tearFilm: 74, note: 'Mild evaporative dry eye noted; blue-filter lens upgrade.' },
          { label: '6 Mo Ago', date: '2025-10-22', acuityOd: '20/20', acuityOs: '20/25', iopOd: 18, iopOs: 19, cdRatio: 0.40, lensOpacity: 8, macula: 94, tearFilm: 70, note: 'iCare tonometry borderline; started lubricating preservative-free drops.' },
          { label: 'Last Month', date: '2026-11-12', acuityOd: '20/20', acuityOs: '20/25', iopOd: 17, iopOs: 18, cdRatio: 0.40, lensOpacity: 8, macula: 95, tearFilm: 76, note: 'Tear film improved with 20-20-20 breaks and omega-3 intake.' },
          { label: 'Current', date: '2026-12-15', acuityOd: '20/20', acuityOs: '20/20', iopOd: 16, iopOs: 17, cdRatio: 0.40, lensOpacity: 8, macula: 96, tearFilm: 82, note: 'Stable optic nerve head; continue 6-month preventive OCT review.' }
        ],
        rx: {
          glasses: { odSph: '-1.75', odCyl: '-0.50', odAxis: '085', odAdd: '+0.00', osSph: '-2.00', osCyl: '-0.25', osAxis: '092', osAdd: '+0.00', pd: '62 mm', issued: '2026-06-18', expires: '2028-06-18', lensType: 'High-Index 1.67 Blue-Shield Anti-Glare', warranty: 'MV-WRN-88412 (Valid through Jun 2027)' },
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
        tenantId: 'mv-flagship',
        visionPassId: 'MV-VP-88422',
        name: 'Toby Okafor',
        relation: 'Son (Child Vision Guardian)',
        dob: '2017-05-03',
        age: 9,
        gender: 'Male',
        bloodGroup: 'O+',
        genotype: 'AA',
        phone: '0803 712 4490 (Parent)',
        email: 'adaeze.okafor@example.com',
        emergencyContact: 'Adaeze Okafor (Mother) · 0803 712 4490',
        hmoProvider: 'AXA Mansard Family Dependent',
        hmoPolicyNo: 'AXA-LAG-992841-D1',
        primaryDoctor: 'Senior Pediatric Optometrist',
        preferredBranch: 'Lekki Optical Boutique & Outreach Hub',
        allergies: ['None Known'],
        systemicConditions: ['None'],
        ocularHistory: ['Early Pediatric Myopia (-0.75D OU)'],
        contactLensWearer: false,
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
          glasses: { odSph: '-0.75', odCyl: '0.00', odAxis: '000', odAdd: '+0.00', osSph: '-0.75', osCyl: '-0.25', osAxis: '180', osAdd: '+0.00', pd: '54 mm', issued: '2026-09-02', expires: '2027-09-02', lensType: 'Polycarbonate Impact-Resistant Myopia Control', warranty: 'MV-KIDS-3319 (Free Scratch Replacement)' },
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
        tenantId: 'mv-flagship',
        visionPassId: 'MV-VP-88423',
        name: 'Pa Gabriel Okafor',
        relation: 'Father (Elderly Vision Care)',
        dob: '1955-02-11',
        age: 71,
        gender: 'Male',
        bloodGroup: 'A+',
        genotype: 'AS',
        phone: '0805 220 9183',
        email: 'gabriel.okafor@example.com',
        emergencyContact: 'Adaeze Okafor (Daughter) · 0803 712 4490',
        hmoProvider: 'Hygeia Senior Vision Plan',
        hmoPolicyNo: 'HYG-SEN-55012',
        primaryDoctor: 'Dr. Loretta O. Ekechukwu',
        preferredBranch: 'MedricVision Lekki Flagship (Triangle Business Place)',
        allergies: ['Sulfonamide Drugs'],
        systemicConditions: ['Type 2 Diabetes (Controlled · HbA1c 6.7%)', 'Mild Hypertension'],
        ocularHistory: ['Primary Open-Angle Glaucoma (Controlled)', 'OD Pseudophakia (Post-Cataract IOL)', 'OS Nuclear Sclerotic Cataract'],
        contactLensWearer: false,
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
          glasses: { odSph: '+0.25', odCyl: '-0.50', odAxis: '170', odAdd: '+2.50', osSph: '-1.25', osCyl: '-0.75', osAxis: '015', osAdd: '+2.50', pd: '65 mm', issued: '2026-12-08', expires: '2027-12-08', lensType: 'Progressive Varifocal Photochromic Transition', warranty: 'MV-SEN-9021 (Active)' },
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
            { id: 'gp3', text: 'Informed surgical consent signed with Dr. Loretta O. Ekechukwu', done: true },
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
      },
      {
        id: 'pat-clv-musa',
        tenantId: 'cln-clearview-abj',
        visionPassId: 'CLV-VP-40211',
        name: 'Amina Danjuma',
        relation: 'Patient (ClearView Lekki, Lagos)',
        dob: '1988-10-12',
        age: 38,
        gender: 'Female',
        bloodGroup: 'B+',
        genotype: 'AA',
        phone: '0809 331 0912',
        email: 'amina.danjuma@example.com',
        emergencyContact: 'Yusuf Danjuma · 0809 331 0910',
        hmoProvider: 'Reliance HMO Corporate',
        hmoPolicyNo: 'REL-ABJ-77210',
        primaryDoctor: 'Dr. Ibrahim Musa, OD',
        preferredBranch: 'Wuse II Main',
        allergies: ['None Known'],
        systemicConditions: ['None'],
        ocularHistory: ['Astigmatism (-1.25DC OU)', 'Digital Eye Strain'],
        contactLensWearer: false,
        category: 'adult',
        riskTier: 'Low-Moderate (Astigmatism & Computer Strain)',
        familyHistory: 'No glaucoma history reported',
        lifestyle: '8 hrs/day banking software & mobile screen',
        occupationalRisk: 'Indoor fluorescent & monitor glare',
        surgicalHistory: 'None',
        twinScore: 88,
        timeline: [
          { label: '2025 Baseline', date: '2025-05-10', acuityOd: '20/30', acuityOs: '20/25', iopOd: 14, iopOs: 15, cdRatio: 0.32, lensOpacity: 4, macula: 97, tearFilm: 80, note: 'Initial optometric refraction at ClearView Lekki, Lagos.' },
          { label: 'Current', date: '2026-12-14', acuityOd: '20/20', acuityOs: '20/20', iopOd: 14, iopOs: 14, cdRatio: 0.32, lensOpacity: 4, macula: 98, tearFilm: 85, note: 'Crisp 20/20 corrected VA with anti-reflective blue-cut lenses.' }
        ],
        rx: {
          glasses: { odSph: '-1.00', odCyl: '-1.25', odAxis: '175', odAdd: '+0.00', osSph: '-0.75', osCyl: '-1.00', osAxis: '010', osAdd: '+0.00', pd: '61 mm', issued: '2026-12-14', expires: '2028-12-14', lensType: 'Anti-Reflective Blue-Cut 1.61', warranty: 'CLV-WRN-4012' },
          contacts: { brand: 'Not Prescribed', odPower: '-', osPower: '-', bc: '-', dia: '-', replaceEveryDays: 0, nextRefill: 'N/A' }
        },
        medications: [
          { id: 'med-clv1', name: 'Carboxymethylcellulose 0.5% Drops', dose: '1 drop OU PRN strain', refillDays: 20, morning: true, afternoon: false, evening: false }
        ],
        surgery: { enrolled: false, procedure: 'None', date: 'N/A', preOp: [], postOpDay: 0, postOpLogs: [] },
        screenHealth: { dailyHours: 8.1, viewingCm: 44, breaksToday: 3, blinksPerMin: 14, fatigueScore: 28 },
        symptoms: []
      },
      {
        id: 'pat-lum-ebi',
        tenantId: 'cln-lumina-ph',
        visionPassId: 'LUM-VP-77191',
        name: 'Ebiere Briggs',
        relation: 'Patient (Lumina Optical PH)',
        dob: '1993-08-22',
        age: 33,
        gender: 'Female',
        bloodGroup: 'O-',
        genotype: 'AA',
        phone: '0802 440 8812',
        email: 'ebiere.briggs@example.com',
        emergencyContact: 'Tamuno Briggs · 0802 440 8819',
        hmoProvider: 'Leadway Health Optical',
        hmoPolicyNo: 'LDW-PH-33104',
        primaryDoctor: 'Dr. Chidinma Eze, OD',
        preferredBranch: 'GRA Phase 2 Studio',
        allergies: ['Pollen'],
        systemicConditions: ['None'],
        ocularHistory: ['Myopia (-2.50D OU)', 'Soft Contact Lens User'],
        contactLensWearer: true,
        category: 'adult',
        riskTier: 'Low (Routine Contact Lens Hygiene Monitoring)',
        familyHistory: 'Mild maternal myopia',
        lifestyle: 'Marine logistics coordinator · Outdoor sunlight exposure',
        occupationalRisk: 'Coastal UV & humidity',
        surgicalHistory: 'None',
        twinScore: 92,
        timeline: [
          { label: 'Current', date: '2026-12-12', acuityOd: '20/20', acuityOs: '20/20', iopOd: 13, iopOs: 14, cdRatio: 0.28, lensOpacity: 3, macula: 98, tearFilm: 88, note: 'Healthy cornea & tear meniscus; UV400 sunglasses advised.' }
        ],
        rx: {
          glasses: { odSph: '-2.50', odCyl: '-0.25', odAxis: '090', odAdd: '+0.00', osSph: '-2.25', osCyl: '-0.25', osAxis: '085', osAdd: '+0.00', pd: '60 mm', issued: '2026-12-12', expires: '2028-12-12', lensType: 'Polarized UV400 High-Index', warranty: 'LUM-WRN-771' },
          contacts: { brand: 'Daily Hydrogel UV400', odPower: '-2.25', osPower: '-2.00', bc: '8.6', dia: '14.2', replaceEveryDays: 1, nextRefill: '2027-01-10' }
        },
        medications: [],
        surgery: { enrolled: false, procedure: 'None', date: 'N/A', preOp: [], postOpDay: 0, postOpLogs: [] },
        screenHealth: { dailyHours: 5.0, viewingCm: 49, breaksToday: 4, blinksPerMin: 16, fatigueScore: 18 },
        symptoms: []
      }
    ],
    scans: [
      {
        id: 'SCN-2026-881',
        profileId: 'pat-adaeze',
        patientName: 'Adaeze Okafor',
        tenantId: 'mv-flagship',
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
        status: 'Reviewed by Dr. Loretta O. Ekechukwu',
        clinicianNote: 'Continue preservative-free sodium hyaluronate and 20-20-20 screen breaks.'
      },
      {
        id: 'SCN-2026-874',
        profileId: 'pat-gabriel',
        patientName: 'Pa Gabriel Okafor',
        tenantId: 'mv-flagship',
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
      },
      {
        id: 'SCN-CLV-412',
        profileId: 'pat-clv-musa',
        patientName: 'Amina Danjuma',
        tenantId: 'cln-clearview-abj',
        date: '2026-12-15 11:20',
        eye: 'Both Eyes (OU)',
        module: 'Dry Eye & Astigmatism Symmetry Scan',
        qualityScore: 91,
        lighting: 92,
        focus: 90,
        stability: 91,
        riskLevel: 'Low',
        confidence: 93,
        observations: 'Symmetric corneal light reflex, mild late-day tear evaporation, no corneal staining indicators.',
        status: 'Pending Clinician Sign-Off',
        clinicianNote: ''
      }
    ],
    labResults: [
      { id: 'LAB-101', profileId: 'pat-adaeze', tenantId: 'mv-flagship', date: '2026-12-14', test: 'Visual Acuity (Tumbling E)', result: 'OD 20/20 · OS 20/20', score: 96, status: 'Normal' },
      { id: 'LAB-102', profileId: 'pat-adaeze', tenantId: 'mv-flagship', date: '2026-12-10', test: 'Color Vision (Ishihara)', result: '5 / 5 Plates Correct', score: 100, status: 'Normal' },
      { id: 'LAB-103', profileId: 'pat-adaeze', tenantId: 'mv-flagship', date: '2026-12-08', test: 'Amsler Grid Macula', result: '0 Distorted Quadrants', score: 100, status: 'Clear' },
      { id: 'LAB-104', profileId: 'pat-gabriel', tenantId: 'mv-flagship', date: '2026-12-11', test: 'Contrast Sensitivity', result: '1.65 logCS (Mild Reduction OS)', score: 78, status: 'Monitor' },
      { id: 'LAB-CLV-01', profileId: 'pat-clv-musa', tenantId: 'cln-clearview-abj', date: '2026-12-14', test: 'Visual Acuity (Tumbling E)', result: 'OD 20/20 · OS 20/20', score: 98, status: 'Normal' }
    ],
    triageQueue: [
      {
        id: 'TRG-902',
        profileId: 'pat-gabriel',
        patientName: 'Pa Gabriel Okafor',
        tenantId: 'mv-flagship',
        date: '2026-12-14 14:10',
        level: 'High-Priority Appointment',
        severity: 'amber',
        symptoms: ['Mild evening halos around street lamps (OS)', 'Glaucoma drop refill due in 8 days'],
        summary: 'Controlled IOP history; non-emergent OS nuclear cataract glare — prioritize follow-up & refill within 48 hours.',
        status: 'Queued for Nurse Triage'
      },
      {
        id: 'TRG-CLV-08',
        profileId: 'pat-clv-musa',
        patientName: 'Amina Danjuma',
        tenantId: 'cln-clearview-abj',
        date: '2026-12-15 13:05',
        level: 'Routine Consultation',
        severity: 'cyan',
        symptoms: ['Evening screen headache after 8hr shift'],
        summary: 'Verify anti-reflective blue-cut lens fitting and advise 20-20-20 break coaching.',
        status: 'Queued for Optometrist'
      }
    ],
    appointments: [
      { id: 'APT-401', tenantId: 'mv-flagship', patientName: 'Adaeze Okafor', type: '6-Month OCT & Glaucoma Screening', branch: 'MedricVision Lekki Flagship (Triangle Business Place)', date: '2026-12-22', time: '10:30 AM', clinician: 'Dr. Loretta O. Ekechukwu', status: 'Confirmed' },
      { id: 'APT-402', tenantId: 'mv-flagship', patientName: 'Pa Gabriel Okafor', type: 'Post-Op Week 4 Cataract Check', branch: 'MedricVision Lekki Flagship (Triangle Business Place)', date: '2026-12-19', time: '09:00 AM', clinician: 'Dr. Loretta O. Ekechukwu', status: 'Priority Confirmed' },
      { id: 'APT-403', tenantId: 'mv-flagship', patientName: 'Toby Okafor', type: 'Pediatric Myopia Control Review', branch: 'Lekki Optical Boutique & Outreach Hub', date: '2027-01-08', time: '02:00 PM', clinician: 'Senior Optometrist', status: 'Scheduled' },
      { id: 'APT-404', tenantId: 'mv-flagship', patientName: 'Babatunde Balogun', type: 'Glaucoma IOP & Visual Field Check', branch: 'Computerized OCT & Glaucoma Unit', date: '2026-12-20', time: '11:00 AM', clinician: 'Branch Optometrist', status: 'Confirmed' },
      { id: 'APT-405', tenantId: 'mv-flagship', patientName: 'Ngozi Nwosu', type: 'Progressive Frame Fitting & Rx Review', branch: 'Ophthalmic Surgery & Emergency Suite', date: '2026-12-21', time: '01:30 PM', clinician: 'Senior Optician', status: 'Scheduled' },
      { id: 'APT-CLV-11', tenantId: 'cln-clearview-abj', patientName: 'Amina Danjuma', type: 'Astigmatism Rx Verification & Optical Fit', branch: 'Wuse II Main', date: '2026-12-23', time: '10:00 AM', clinician: 'Dr. Ibrahim Musa, OD', status: 'Confirmed' },
      { id: 'APT-LUM-07', tenantId: 'cln-lumina-ph', patientName: 'Ebiere Briggs', type: 'Contact Lens Corneal Oxygen Check', branch: 'GRA Phase 2 Studio', date: '2026-12-24', time: '12:00 PM', clinician: 'Dr. Chidinma Eze, OD', status: 'Confirmed' }
    ],
    telemedMessages: [
      { tenantId: 'mv-flagship', profileId: 'pat-adaeze', sender: 'doctor', name: 'Dr. Loretta O. Ekechukwu', time: 'Yesterday · 4:18 PM', text: 'Hello Adaeze — I reviewed your Vision Digital Twin and latest Smart Eye Scan. Your corneal clarity and tear stability look noticeably stronger this month. Keep up the 20-20-20 breaks!' },
      { tenantId: 'mv-flagship', profileId: 'pat-adaeze', sender: 'user', name: 'Adaeze Okafor', time: 'Yesterday · 4:24 PM', text: 'Thank you Doctor! My evening dryness dropped sharply since switching to preservative-free sodium hyaluronate.' },
      { tenantId: 'cln-clearview-abj', profileId: 'pat-clv-musa', sender: 'doctor', name: 'Dr. Ibrahim Musa, OD', time: 'Today · 10:15 AM', text: 'Hi Amina, your new Anti-Reflective Blue-Cut frames are calibrated and ready for fitting at Wuse II.' }
    ],
    virtualClinicChat: [
      { sender: 'ai', time: 'Now', text: 'Welcome to the 24/7 AI Virtual Eye Assistant. Ask me to book an appointment at your linked clinic, explain cataracts/glaucoma/OCT scans, check eye-drop spacing, or launch Emergency Triage.' }
    ],
    deviceImports: [
      { id: 'DEV-701', tenantId: 'mv-flagship', device: 'Computerized CR-2 AF Digital Fundus Camera', protocol: 'DICOM / FHIR R4 ImagingStudy', patientName: 'Adaeze Okafor', date: '2026-11-12', summary: '45° Non-Mydriatic Retinal Photo · C/D 0.40 OU · Healthy Macular Foveal Reflex' },
      { id: 'DEV-702', tenantId: 'mv-flagship', device: 'iCare IC200 Rebound Tonometer', protocol: 'Bluetooth BLE / FHIR Observation', patientName: 'Pa Gabriel Okafor', date: '2026-12-08', summary: 'IOP OD 15 mmHg · OS 17 mmHg (Target < 18 mmHg Achieved)' }
    ],
    mvOperations: {
      branches: MV_WINGS,
      inventory: [
        { sku: 'KEL-PSL-UK', name: 'Computerized OCT PSL Classic Portable Slit Lamp (UK)', category: 'Computerized OCT & Laser Equipment', branch: 'MedricVision Lekki Flagship', stock: 7, minStock: 3, priceNgn: 4850000 },
        { sku: 'KEL-VAN-LED', name: 'Computerized OCT Vantage Plus LED Indirect Ophthalmoscope', category: 'Computerized OCT & Laser Equipment', branch: 'MedricVision Lekki Flagship', stock: 5, minStock: 2, priceNgn: 3150000 },
        { sku: 'ICR-IC200', name: 'iCare IC200 Rebound Tonometer (Finland)', category: 'Diagnostic Equipment', branch: 'MedricVision Lekki Flagship', stock: 4, minStock: 2, priceNgn: 3450000 },
        { sku: 'HNE-B200', name: 'Heine Beta 200 LED Diagnostic Set (Germany)', category: 'Diagnostic Equipment', branch: 'Computerized OCT & Glaucoma Unit', stock: 9, minStock: 4, priceNgn: 920000 },
        { sku: 'VLK-90D-US', name: 'Volk 90D Double Aspheric Retinal Lens (USA)', category: 'Diagnostic Optics', branch: 'Ophthalmic Surgery & Emergency Suite', stock: 12, minStock: 4, priceNgn: 385000 },
        { sku: 'OPT-TIT-BL', name: 'Executive Titanium Frame + 1.67 Blue-Shield Rx', category: 'Optical Retail', branch: 'Lekki Optical Boutique & Outreach Hub', stock: 26, minStock: 8, priceNgn: 115000 },
        { sku: 'PHR-SH015', name: 'Sodium Hyaluronate 0.15% PF Eye Drops', category: 'Ophthalmic Pharmacy', branch: 'All 4 Lekki, Lagos Branches', stock: 84, minStock: 25, priceNgn: 8500 },
        { sku: 'PHR-LAT005', name: 'Latanoprost 0.005% Glaucoma Drops', category: 'Ophthalmic Pharmacy', branch: 'MedricVision Lekki Flagship', stock: 19, minStock: 20, priceNgn: 14500 }
      ],
      biomedTickets: [
        { id: 'BIO-204', client: 'Lekki, Lagos University Teaching Hospital (LUTH)', device: 'Computerized OCT Symphony Slit Lamp', issue: 'Optical axis alignment & LED calibration', status: 'In Workshop (VI HQ)', engineer: 'Engr. Emeka O.' },
        { id: 'BIO-205', client: 'National Hospital Dispatch', device: 'Computerized CR-2 AF Fundus Camera', issue: 'Preventive Annual Maintenance (AMC)', status: 'Scheduled · VI HQ Field Team', engineer: 'Engr. Musa K.' },
        { id: 'BIO-206', client: 'MedricVision Computerized OCT & Glaucoma Unit', device: 'iCare IC100 Tonometer', issue: 'Probe base recalibration', status: 'Completed ✓', engineer: 'Engr. Emeka O.' }
      ],
      staff: [
        { name: 'Dr. Loretta O. Ekechukwu (Consultant Ophthalmologist & Medical Director)', role: 'Managing Director & CEO (MD Owner)', branch: 'MedricVision Lekki Flagship (Triangle Business Place)', phone: '0803 474 9972', clearance: 'Full Enterprise + MD Owner Exclusive Financial Suite' },
        { name: 'Front Desk & Optical Retail', role: 'Front Desk / Retail Lead', branch: 'MedricVision Lekki Flagship (Triangle Business Place)', phone: '0705 565 9622', clearance: 'Check-In, Retail POS & Appointments' },
        { name: 'Marketing & Institutional Sales', role: 'OEM & Hospital Tenders Lead', branch: 'MedricVision Lekki Flagship (Nationwide Dispatch)', phone: '0706 831 1670 / 0803 474 9972', clearance: 'LPO Quotes, Partner Clinics & CRM' },
        { name: 'Ophthalmic Laser Wing Clinical Lead', role: 'Branch Optometrist', branch: 'Computerized OCT & Glaucoma Unit', phone: '0705 565 9622', clearance: 'Clinical EHR, Refraction & Lab' },
        { name: 'Multi-Specialty Wing Clinical Lead', role: 'Branch Optometrist', branch: 'Ophthalmic Surgery & Emergency Suite', phone: '0706 831 1670', clearance: 'Clinical EHR & Optical Dispensing' },
        { name: 'Online Tele-Care Desk Clinical Lead', role: 'Branch Optometrist', branch: 'Lekki Optical Boutique & Outreach Hub', phone: '0803 474 9972', clearance: 'Pediatric, Clinical EHR & Optical' }
      ],
      wholesaleRequests: [
        { id: 'WHL-881', partnerName: 'ClearView Ophthalmic Associates', items: '2× Heine Beta 200 LED Sets + 1× Volk 90D Lens', amountNgn: 2225000, status: 'Approved · Dispatching to Lekki, Lagos' }
      ]
    },
    auditLog: [
      { time: '2026-12-17 09:20', actor: 'Ecosystem Isolation Engine', action: `Initialized isolated ${EDITION_META[EDITION].appName} v2.0 vault` },
      { time: '2026-12-14 09:45', actor: 'Dr. Loretta O. Ekechukwu', action: 'Signed off Remote AI Smart Eye Scan SCN-2026-881' }
    ]
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function hydrateState(parsed) {
    const def = deepClone(DEFAULT_STATE);
    const merged = Object.assign({}, def, parsed || {});

    const defFlagship = def.tenants.find((t) => t.id === 'mv-flagship');
    if (Array.isArray(merged.tenants)) {
      const seenIds = new Set();
      merged.tenants = merged.tenants.map((t) => {
        seenIds.add(t.id);
        if (t.id === 'mv-flagship' && defFlagship) {
          return Object.assign({}, defFlagship, t, {
            isFlagship: true,
            city: defFlagship.city,
            phone: defFlagship.phone,
            frontDeskPhone: defFlagship.frontDeskPhone,
            branchDirectory: deepClone(defFlagship.branchDirectory),
            branches: defFlagship.branches
          });
        }
        const defMatch = def.tenants.find((x) => x.id === t.id);
        if (defMatch) {
          return Object.assign({}, defMatch, t, {
            isFlagship: false,
            staff: Array.isArray(t.staff) && t.staff.length ? t.staff : deepClone(defMatch.staff || []),
            opticalStock: Array.isArray(t.opticalStock) && t.opticalStock.length ? t.opticalStock : deepClone(defMatch.opticalStock || [])
          });
        }
        return Object.assign({ isFlagship: false, scansUsed: 12, staff: [], opticalStock: [] }, t);
      });
      def.tenants.forEach((dt) => { if (!seenIds.has(dt.id)) merged.tenants.push(deepClone(dt)); });
    } else {
      merged.tenants = def.tenants;
    }

    if (Array.isArray(merged.profiles)) {
      const seenProf = new Set();
      merged.profiles = merged.profiles.map((p) => {
        seenProf.add(p.id);
        const defP = def.profiles.find((x) => x.id === p.id);
        if (defP) {
          return Object.assign({}, defP, p, {
            tenantId: p.tenantId || defP.tenantId || 'mv-flagship',
            visionPassId: p.visionPassId || defP.visionPassId,
            allergies: Array.isArray(p.allergies) ? p.allergies : deepClone(defP.allergies),
            systemicConditions: Array.isArray(p.systemicConditions) ? p.systemicConditions : deepClone(defP.systemicConditions),
            ocularHistory: Array.isArray(p.ocularHistory) ? p.ocularHistory : deepClone(defP.ocularHistory)
          });
        }
        return Object.assign({
          tenantId: 'mv-flagship',
          visionPassId: 'MV-VP-' + String(p.id || '000').slice(-5).toUpperCase(),
          genotype: 'AA',
          allergies: ['None Known'],
          systemicConditions: ['None'],
          ocularHistory: ['Routine Preventive Screening']
        }, p);
      });
      def.profiles.forEach((dp) => { if (!seenProf.has(dp.id)) merged.profiles.push(deepClone(dp)); });
    } else {
      merged.profiles = def.profiles;
    }

    merged.consents = Object.assign({}, def.consents, parsed && parsed.consents ? parsed.consents : {});
    if (!merged.mvOperations || !Array.isArray(merged.mvOperations.inventory)) {
      merged.mvOperations = deepClone(def.mvOperations);
    } else {
      merged.mvOperations.branches = deepClone(MV_WINGS);
      merged.mvOperations.staff = deepClone(def.mvOperations.staff);
    }
    if (!merged.editionTabs) merged.editionTabs = deepClone(def.editionTabs);
    if (!merged.patientLinkedTenantId) merged.patientLinkedTenantId = 'mv-flagship';
    if (!merged.activePartnerTenantId || merged.activePartnerTenantId === 'mv-flagship') {
      const firstPartner = merged.tenants.find((t) => !t.isFlagship);
      merged.activePartnerTenantId = firstPartner ? firstPartner.id : 'cln-clearview-abj';
    }

    const meta = EDITION_META[EDITION];
    const savedTab = (merged.editionTabs && merged.editionTabs[EDITION]) || merged.activeTab;
    merged.activeTab = meta.allowedTabs.includes(savedTab) ? savedTab : meta.defaultTab;
    merged.editionTabs[EDITION] = merged.activeTab;

    if (EDITION === 'clinic') {
      merged.role = 'clinic';
      merged.activeTenantId = 'mv-flagship';
      if (!merged.clinicStaffRole || merged.clinicStaffRole.toLowerCase().includes('managing director')) {
        merged.clinicStaffRole = 'Clinical Desk (Sign In for MD Owner Suite)';
        merged.clinicStaffName = 'MedricVision Staff';
      }
    } else if (EDITION === 'partner') {
      merged.role = 'partner';
      const pValid = merged.tenants.some((t) => t.id === merged.activePartnerTenantId && !t.isFlagship);
      if (!pValid) {
        const fp = merged.tenants.find((t) => !t.isFlagship);
        merged.activePartnerTenantId = fp ? fp.id : 'cln-clearview-abj';
      }
      merged.activeTenantId = merged.activePartnerTenantId;
    } else {
      merged.role = 'patient';
      const linkedExists = merged.tenants.some((t) => t.id === merged.patientLinkedTenantId);
      if (!linkedExists) merged.patientLinkedTenantId = 'mv-flagship';
      merged.activeTenantId = merged.patientLinkedTenantId;
    }

    merged._schemaVer = SCHEMA_VERSION;
    return merged;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return hydrateState(null);
      return hydrateState(JSON.parse(raw));
    } catch (_) {
      return hydrateState(null);
    }
  }

  const state = loadState();
  const listeners = new Set();
  let syncChannel = null;
  const INSTANCE_ID = EDITION + '-' + Math.random().toString(36).slice(2, 8);

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      syncChannel.onmessage = (ev) => {
        if (!ev.data || ev.data.sender === INSTANCE_ID) return;
        syncFromStorage(ev.data.note);
      };
    } catch (_) {}
  }

  window.addEventListener('storage', (ev) => {
    if (ev.key === STORE_KEY && ev.newValue) syncFromStorage();
  });

  function syncFromStorage(note) {
    try {
      const currentTab = state.activeTab;
      const fresh = loadState();
      if (EDITION_META[EDITION].allowedTabs.includes(currentTab)) {
        fresh.activeTab = currentTab;
        fresh.editionTabs[EDITION] = currentTab;
      }
      Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
      applyVisualTokens();
      listeners.forEach((fn) => { try { fn(state); } catch (e) { console.error(e); } });
      if (note) toast('🔄 Live Clinic Sync: ' + note);
    } catch (_) {}
  }

  function save(syncNote) {
    try {
      state.editionTabs = state.editionTabs || {};
      state.editionTabs[EDITION] = state.activeTab;
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      if (syncChannel) syncChannel.postMessage({ sender: INSTANCE_ID, edition: EDITION, note: syncNote || '' });
    } catch (_) {}
  }

  function emit(syncNote) {
    save(syncNote);
    applyVisualTokens();
    listeners.forEach((fn) => { try { fn(state); } catch (e) { console.error(e); } });
  }

  function hexToRgb(hex) {
    const h = (hex || '#00a3ba').replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const n = parseInt(full, 16);
    if (isNaN(n)) return '212, 30, 40';
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  }

  function getActiveTenant() {
    if (EDITION === 'clinic') return state.tenants.find((t) => t.id === 'mv-flagship') || state.tenants[0];
    if (EDITION === 'partner') {
      return state.tenants.find((t) => t.id === state.activePartnerTenantId && !t.isFlagship)
        || state.tenants.find((t) => !t.isFlagship)
        || state.tenants[0];
    }
    return state.tenants.find((t) => t.id === state.patientLinkedTenantId) || state.tenants[0];
  }

  function getPartnerTenants() { return state.tenants.filter((t) => !t.isFlagship); }

  function getScopedProfiles() {
    const tn = getActiveTenant();
    if (EDITION === 'patient') {
      const household = state.profiles.filter((p) => p.tenantId === 'mv-flagship' || p.isHousehold || p.id === state.activeProfileId);
      return household.length ? household : state.profiles.slice(0, 3);
    }
    if (EDITION === 'clinic') return state.profiles.filter((p) => !p.tenantId || p.tenantId === 'mv-flagship');
    return state.profiles.filter((p) => p.tenantId === tn.id);
  }

  function getActiveProfile() {
    const scoped = getScopedProfiles();
    const found = scoped.find((p) => p.id === state.activeProfileId);
    if (found) return found;
    if (scoped.length) { state.activeProfileId = scoped[0].id; return scoped[0]; }
    return state.profiles[0];
  }

  function getScopedScans() {
    const tn = getActiveTenant();
    if (EDITION === 'patient') {
      const ids = new Set(getScopedProfiles().map((p) => p.id));
      return state.scans.filter((s) => ids.has(s.profileId));
    }
    return state.scans.filter((s) => s.tenantId === tn.id);
  }

  function getScopedTriage() {
    const tn = getActiveTenant();
    if (EDITION === 'patient') {
      const ids = new Set(getScopedProfiles().map((p) => p.id));
      return state.triageQueue.filter((q) => ids.has(q.profileId));
    }
    return state.triageQueue.filter((q) => q.tenantId === tn.id);
  }

  function getScopedAppointments() {
    const tn = getActiveTenant();
    if (EDITION === 'patient') {
      const names = new Set(getScopedProfiles().map((p) => p.name));
      return state.appointments.filter((a) => names.has(a.patientName) || a.tenantId === tn.id);
    }
    return state.appointments.filter((a) => a.tenantId === tn.id);
  }

  function getScopedMessages() {
    const tn = getActiveTenant();
    const prof = getActiveProfile();
    if (EDITION === 'patient') return state.telemedMessages.filter((m) => !m.tenantId || m.tenantId === tn.id || m.profileId === prof.id);
    return state.telemedMessages.filter((m) => m.tenantId === tn.id);
  }

  function applyVisualTokens() {
    const root = document.documentElement;
    root.setAttribute('data-theme', state.theme === 'light' ? 'light' : 'dark');
    root.setAttribute('data-a11y', state.a11yLarge ? 'large' : 'normal');
    root.setAttribute('data-edition', EDITION);
    const langPack = I18N[state.lang] || I18N.EN;
    root.setAttribute('dir', langPack.dir || 'ltr');

    const tenant = getActiveTenant();
    const meta = EDITION_META[EDITION];
    const acc = EDITION === 'patient'
      ? (tenant.id === 'mv-flagship' ? '#0ea5e9' : (tenant.accent || meta.defaultAccent))
      : (tenant.accent || meta.defaultAccent);
    const acc2 = EDITION === 'clinic' ? '#fbbf24' : (tenant.accent2 || meta.defaultAccent2);

    root.style.setProperty('--accent', acc);
    root.style.setProperty('--accent-rgb', hexToRgb(acc));
    root.style.setProperty('--accent-2', acc2);
    root.style.setProperty('--accent-2-rgb', hexToRgb(acc2));

    if (window.MedricVisionBridge && typeof window.MedricVisionBridge.setTheme === 'function') {
      try { window.MedricVisionBridge.setTheme(state.theme !== 'light'); } catch (_) {}
    }
  }

  function t(key) { const pack = I18N[state.lang] || I18N.EN; return pack[key] || I18N.EN[key] || key; }
  function formatMoney(ngnAmount) { const c = CURRENCIES[state.currency] || CURRENCIES.NGN; return `${c.symbol}${Math.round(ngnAmount * c.rate).toLocaleString()}`; }
  function logAudit(actor, action) {
    state.auditLog.unshift({ time: new Date().toISOString().slice(0, 16).replace('T', ' '), actor, action });
    if (state.auditLog.length > 60) state.auditLog.length = 60;
  }
  function toast(message) {
    const box = document.getElementById('toastContainer');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    box.appendChild(el);
    if (state.voiceNav) speak(message);
    if (window.MedricVisionBridge && typeof window.MedricVisionBridge.haptic === 'function') {
      try { window.MedricVisionBridge.haptic(); } catch (_) {}
    }
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.25s ease'; setTimeout(() => el.remove(), 260); }, 3200);
  }
  function speak(text) {
    if (!text) return;
    if (window.MedricVisionBridge && typeof window.MedricVisionBridge.speak === 'function') {
      try { window.MedricVisionBridge.speak(String(text)); return; } catch (_) {}
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(text)); u.rate = 0.96; window.speechSynthesis.speak(u); } catch (_) {}
    }
  }
  function esc(str) { return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function subscribeClinicTenant(cfg) {
    const id = 'cln-' + Date.now().toString(36);
    const codePrefix = (cfg.name || 'CLN').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'CLN';
    const inviteCode = `${codePrefix}-${Math.floor(1000 + Math.random() * 8999)}`;
    const newTenant = {
      id, isFlagship: false,
      name: cfg.name.trim(), shortName: cfg.name.trim().slice(0, 22),
      tagline: (cfg.tagline || '').trim() || 'AI-Powered Vision Care Clinic',
      md: (cfg.md || '').trim() || 'Lead Optometrist',
      city: (cfg.city || '').trim() || 'Lekki, Lagos, Nigeria',
      phone: (cfg.phone || '').trim() || '0803 000 0000',
      frontDeskPhone: (cfg.phone || '').trim() || '0803 000 0000',
      whatsapp: (cfg.phone || '').replace(/\D/g, '') || '2347055659622',
      email: (cfg.email || '').trim() || 'clinic@visionai.app',
      inviteCode, planId: cfg.planId || 'clinic',
      planStatus: `Active (${cfg.billing === 'annual' ? 'Annual' : 'Monthly'} · ${cfg.gateway || 'Paystack'})`,
      accent: cfg.accent || '#0d9488', accent2: cfg.accent2 || '#0ea5e9',
      branches: Number(cfg.branches) || 1,
      licenseNo: (cfg.licenseNo || '').trim() || 'ODORBN-VERIFIED',
      verified: true, scansUsed: 0,
      staff: [{ name: (cfg.md || '').trim() || 'Lead Optometrist', role: 'Principal Clinician / Owner', branch: (cfg.city || 'Main Branch').split(',')[0], status: 'Active' }],
      opticalStock: [
        { id: codePrefix + '-01', item: 'Signature Blue-Shield Optical Frame', stock: 12, priceNgn: 55000 },
        { id: codePrefix + '-02', item: 'Preservative-Free Lubricant Eye Drops', stock: 30, priceNgn: 9000 }
      ]
    };
    state.tenants.push(newTenant);
    if (EDITION === 'partner') { state.activePartnerTenantId = id; state.activeTenantId = id; }
    logAudit(newTenant.md, `Provisioned Partner Clinic Pro tenant "${newTenant.name}" (${newTenant.planId.toUpperCase()} · Invite Code ${inviteCode})`);
    emit(`New Partner Clinic activated: ${newTenant.name} (${inviteCode})`);
    return newTenant;
  }

  function joinClinicByCode(code) {
    const clean = (code || '').trim().toUpperCase();
    const match = state.tenants.find((x) => x.inviteCode.toUpperCase() === clean);
    if (!match) return null;
    if (EDITION === 'partner') {
      if (match.isFlagship) return null;
      state.activePartnerTenantId = match.id;
      state.activeTenantId = match.id;
    } else if (EDITION === 'patient') {
      state.patientLinkedTenantId = match.id;
      state.activeTenantId = match.id;
      const prof = getActiveProfile();
      if (prof) { prof.primaryDoctor = match.md; prof.preferredBranch = match.shortName; }
    }
    logAudit(EDITION === 'patient' ? getActiveProfile().name : match.md, `Connected ${EDITION.toUpperCase()} app to "${match.name}" via code ${clean}`);
    emit(`Linked to ${match.shortName}`);
    return match;
  }

  function addFamilyMember(member, explicitTenantId) {
    const id = 'pat-' + Date.now().toString(36);
    const today = new Date().toISOString().slice(0, 10);
    const tenant = getActiveTenant();
    const tid = explicitTenantId || (EDITION === 'patient' ? 'mv-flagship' : tenant.id);
    const prefix = tenant.inviteCode ? tenant.inviteCode.split('-')[0] : 'MV';
    const prof = {
      id, tenantId: tid, isHousehold: EDITION === 'patient',
      visionPassId: `${prefix}-VP-${Math.floor(10000 + Math.random() * 89999)}`,
      name: member.name.trim(), relation: member.relation || (EDITION === 'patient' ? 'Family Member' : 'Registered Patient'),
      dob: member.dob || '', age: Number(member.age) || 30, gender: member.gender || 'Unspecified',
      bloodGroup: member.bloodGroup || 'O+', genotype: member.genotype || 'AA',
      phone: member.phone || '', email: member.email || '', emergencyContact: member.emergencyContact || '',
      hmoProvider: member.hmoProvider || 'Self-Pay / Optical Plan', hmoPolicyNo: member.hmoPolicyNo || 'Pending',
      primaryDoctor: tenant.md, preferredBranch: tenant.shortName,
      allergies: member.allergies ? String(member.allergies).split(',').map((s) => s.trim()).filter(Boolean) : ['None Known'],
      systemicConditions: ['None'], ocularHistory: ['Baseline Preventive Screening'], contactLensWearer: false,
      category: Number(member.age) < 16 ? 'child' : Number(member.age) >= 62 ? 'elderly' : 'adult',
      riskTier: member.riskTier || 'Baseline Screening Active',
      familyHistory: member.familyHistory || 'No reported hereditary eye conditions',
      lifestyle: member.lifestyle || 'Standard daily digital screen exposure',
      occupationalRisk: 'Standard preventive lighting', surgicalHistory: 'None', twinScore: 90,
      timeline: [{ label: 'Current', date: today, acuityOd: '20/20', acuityOs: '20/20', iopOd: 15, iopOs: 15, cdRatio: 0.30, lensOpacity: 4, macula: 97, tearFilm: 88, note: 'New AI Vision Digital Twin initialized.' }],
      rx: {
        glasses: { odSph: '0.00', odCyl: '0.00', odAxis: '000', odAdd: '+0.00', osSph: '0.00', osCyl: '0.00', osAxis: '000', osAdd: '+0.00', pd: '60 mm', issued: today, expires: 'Pending Exam', lensType: 'Baseline Plano / Pending Refraction', warranty: 'Active on Order' },
        contacts: { brand: 'None', odPower: '-', osPower: '-', bc: '-', dia: '-', replaceEveryDays: 0, nextRefill: 'N/A' }
      },
      medications: [], surgery: { enrolled: false, procedure: 'None', date: 'N/A', preOp: [], postOpDay: 0, postOpLogs: [] },
      screenHealth: { dailyHours: 3.5, viewingCm: 45, breaksToday: 2, blinksPerMin: 16, fatigueScore: 18 }, symptoms: []
    };
    state.profiles.push(prof);
    state.activeProfileId = id;
    logAudit(EDITION === 'patient' ? 'Family Eye Vault' : tenant.md, `Registered patient profile "${prof.name}" (${prof.visionPassId})`);
    emit(`Added patient profile: ${prof.name}`);
    return prof;
  }

  function exportDigitalTwinJSON() {
    const prof = getActiveProfile();
    const tenant = getActiveTenant();
    const jsonStr = JSON.stringify({
      platform: `${EDITION_META[EDITION].appName} v2.0`,
      standard: 'FHIR-R4-Compatible Vision Digital Twin & Medical History Export',
      exportedAt: new Date().toISOString(),
      clinic: { name: tenant.name, inviteCode: tenant.inviteCode, md: tenant.md },
      patient: prof,
      aiScans: state.scans.filter((s) => s.profileId === prof.id),
      digitalEyeLab: state.labResults.filter((r) => r.profileId === prof.id),
      diagnosticDevices: state.deviceImports.filter((d) => d.patientName === prof.name)
    }, null, 2);
    if (window.MedricVisionBridge && typeof window.MedricVisionBridge.shareText === 'function') {
      try { window.MedricVisionBridge.shareText(`Vision Medical Dossier - ${prof.name}`, jsonStr); toast('Opened native share sheet with Medical Dossier export!'); return; } catch (_) {}
    }
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `VisionMedicalDossier-${prof.name.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(`Exported complete FHIR Medical Dossier for ${prof.name}`);
  }

  function drawDeterministicQR(canvas, text, fgColor, bgColor) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const cells = 25;
    const cell = Math.floor(size / cells);
    const pad = Math.floor((size - cell * cells) / 2);
    ctx.fillStyle = bgColor || '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = fgColor || '#041628';
    const drawFinder = (gx, gy) => {
      for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
        if (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4))
          ctx.fillRect(pad + (gx + c) * cell, pad + (gy + r) * cell, cell, cell);
      }
    };
    drawFinder(0, 0); drawFinder(cells - 7, 0); drawFinder(0, cells - 7);
    let seed = 2166136261;
    for (let i = 0; i < text.length; i++) { seed ^= text.charCodeAt(i); seed = Math.imul(seed, 16777619) >>> 0; }
    const nextBit = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed >>> 24) & 1; };
    for (let r = 0; r < cells; r++) for (let c = 0; c < cells; c++) {
      if ((r < 8 && c < 8) || (r < 8 && c >= cells - 8) || (r >= cells - 8 && c < 8)) continue;
      if (r === 6 || c === 6) { if ((r + c) % 2 === 0) ctx.fillRect(pad + c * cell, pad + r * cell, cell, cell); continue; }
      if (nextBit()) ctx.fillRect(pad + c * cell, pad + r * cell, cell, cell);
    }
  }

  window.MVVision = {
    EDITION, EDITION_META, MV_WINGS, state, I18N, SAAS_PLANS, CURRENCIES,
    t, esc, emit, save, toast, speak, logAudit, formatMoney,
    getActiveTenant, getPartnerTenants, getScopedProfiles, getActiveProfile,
    getScopedScans, getScopedTriage, getScopedAppointments, getScopedMessages,
    subscribeClinicTenant, joinClinicByCode, addFamilyMember, exportDigitalTwinJSON, drawDeterministicQR,
    onChange(fn) { listeners.add(fn); },
    setTab(tabId) {
      const allowed = EDITION_META[EDITION].allowedTabs;
      if (!allowed.includes(tabId)) tabId = EDITION_META[EDITION].defaultTab;
      state.activeTab = tabId;
      state.editionTabs[EDITION] = tabId;
      emit();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    setRole() {
      toast(`${EDITION_META[EDITION].appName} is strictly isolated to ${EDITION_META[EDITION].badge}.`);
    }
  };

  applyVisualTokens();
})();
