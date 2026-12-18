/* ============================================================================
   MEDRICVISION — WHITE-LABEL OPHTHALMIC PLATFORM TENANT CONFIGURATION
   ============================================================================
   SINGLE SOURCE OF TRUTH FOR PROPOSAL & MULTI-CLIENT DEPLOYMENTS
   To switch this entire website, Online Donation Platform & 3-App Vision AI
   Suite to a new eye clinic or hospital client:
     1. Duplicate this folder to a new slug (e.g. cp -R medricvision/ <slug>/).
     2. Edit window.TENANT_CONFIG below (identity, theme, services, team,
        HMOs, catalog, donation tiers & Vision AI app names).
     3. Replace photos inside media/real/ and run: python3 rebrand-tenant.py
     4. Deploy to GitHub Pages — 100% isolated, zero cross-client leakage!
   ============================================================================ */

(function (global) {
  'use strict';

  const TENANT_CONFIG = {
    /* ── 1. CORE IDENTITY & STORAGE ISOLATION ─────────────────────────────── */
    tenantId: 'medricvision',
    storagePrefix: 'mv_v1_',
    defaultCurrency: 'USD',
    orderRefPrefix: 'MV',
    apptRefPrefix: 'MV-APT',
    donationRefPrefix: 'MV-GIFT',
    companyName: 'MedricVision',
    legalName: 'MedricVision Ophthalmic Practice & Diagnostic Medical Centre',
    shortBrand: 'MedricVision',
    headerBadge: 'Lekki · Lagos',
    tagline: 'Redefining Eye Care Delivery',
    subTagline: 'Ophthalmic Practice & Diagnostic Medical Centre · Lekki, Lagos',
    mdName: 'Dr. Loretta O. Ekechukwu',
    mdCredentials: 'Consultant Ophthalmologist · Medical Director',
    mdTitle: 'Consultant Ophthalmologist & Medical Director',
    mdBio: 'Consultant Ophthalmologist and Medical Director at MedricVision in Lekki, Lagos. With specialist clinical heritage including the University of Benin Teaching Hospital (UBTH), Dr. Loretta O. Ekechukwu leads comprehensive medical and surgical ophthalmology—spanning glaucoma management, Small Incision Cataract Surgery (SICS + IOL), vitreoretinal care, pediatric ophthalmology, and community blindness prevention.',
    accreditation: 'MDCN-Licensed Ophthalmic Practice · 32+ Accredited HMOs Accepted',
    city: 'Lekki, Lagos',
    state: 'Lagos State',
    country: 'Nigeria',

    /* ── 2. VISUAL THEME TOKENS (Authentic PayPal.com 2024–2026 Palette) ──── */
    /* Official PayPal Deep Blue (#002991 / #003087) + Electric Vivid Blue
       (#008CFF / #0070E0) + Sky Cyan (#5FCDFD) + Midnight (#001435)
       + Mint Success (#00CF92) + Sunshine Gold (#FFD140) + Crisp White */
    theme: {
      primary: '#008CFF',
      primaryDark: '#002991',
      primarySoft: '#EBF5FF',
      sapphire: '#0070E0',
      sapphireDark: '#003087',
      sapphireSoft: '#E8F3FF',
      aqua: '#5FCDFD',
      cyanGlow: '#60CDFF',
      emerald: '#00CF92',
      emeraldSoft: '#E6FBF4',
      gold: '#FFD140',
      goldSoft: '#FFF9E1',
      violet: '#635BFF',
      coral: '#FF3B7F',
      navy: '#001C64',
      navyDeep: '#001435',
      surface: '#F4F8FD'
    },

    /* ── 3. BRAND LOGOS & CURATED CLINIC MEDIA ────────────────────────────── */
    media: {
      logoColor: 'media/real/logo-color.png',
      logoWhite: 'media/real/logo-white.png',
      emblemSvg: 'favicon.svg',
      heroInterior: 'media/real/mv-lekki-clinic-interior.jpg',
      heroOctSuite: 'media/real/mv-oct-glaucoma-suite.jpg',
      heroSurgery: 'media/real/mv-ophthalmic-surgery.jpg',
      heroClinician: 'media/real/mv-clinician-refraction.jpg',
      clinicianPortrait: 'media/real/mv-clinician-portrait.jpg',
      ophthalmoscopy: 'media/real/mv-ophthalmoscopy-exam.jpg',
      diagnosticsPhoto: 'media/real/mv-diagnostic-instruments.jpg',
      opticalRackReal: 'media/real/mv-optical-rack-real.jpg',
      opticalCollection: 'media/real/mv-optical-collection.jpg',
      designerEyewear: 'media/real/mv-designer-eyewear.jpg',
      framesGallery: 'media/real/mv-frames-gallery.jpg',
      patientRefraction: 'media/real/mv-patient-refraction.jpg'
    },

    /* ── 4. CONTACT, ADDRESS, HOURS & DIRECTORY ───────────────────────────── */
    address: 'G06–08, Triangle Business Place (Beside Circle Mall), 58 Lekki-Epe Expressway, Osapa London / Agungi, Lekki, Lagos State, Nigeria',
    shortAddress: 'G06–08, Triangle Business Place (Beside Circle Mall), 58 Lekki-Epe Expressway, Osapa London, Lekki, Lagos',
    landmark: 'Beside Circle Mall · Osapa London / Agungi Axis, Lekki-Epe Expressway',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=MedricVision+Triangle+Business+Place+58+Lekki+Epe+Expressway+Osapa+London+Lagos',
    email: 'info@medricvision.com',
    primaryPhone: '0705 565 9622',
    secondaryPhone: '0706 831 1670',
    hotlinePhone: '0803 474 9972',
    whatsappNumber: '2347055659622',
    hoursWeekday: '9:00 AM – 5:00 PM',
    hoursSaturday: '10:00 AM – 3:00 PM',
    hoursSunday: 'Closed (Online Booking & Vision AI 24/7)',
    ratingText: '4.9 / 5.0',

    contactDirectory: [
      { label: 'Lekki Reception & Booking', phone: '0705 565 9622', category: 'desk', primary: true },
      { label: 'Appointments & Diagnostics', phone: '0706 831 1670', category: 'desk', primary: true },
      { label: 'Ophthalmology & Emergency', phone: '0803 474 9972', category: 'clinical', primary: true }
    ],

    socials: {
      website: 'https://www.medricvision.com/',
      instagram: 'https://www.instagram.com/medricvision/',
      facebook: 'https://www.facebook.com/MEDRICVISION/',
      linkedin: 'https://ng.linkedin.com/company/medricvision'
    },

    /* ── 5. CORPORATE SETTLEMENT / DONATION BANK CONFIG ───────────────────── */
    settlementBank: {
      bankName: 'MedricVision Corporate Clinic Account (Confirm on Pro-Forma)',
      accountName: 'MedricVision Ophthalmic Practice & Diagnostic Medical Centre',
      accountNumber: 'Issued Instantly on Invoice · Desk: 0705 565 9622',
      deskNote: 'PayPal Global (USD Default · 200+ Countries), Visa/Mastercard/Amex/Apple Pay/Google Pay (Stripe 3DS), plus Nigeria Local Rails (Paystack NG, Flutterwave, OPay/NIBSS Bank Transfer, POS/NFC) & 32+ Accredited HMOs accepted.'
    },

    /* ── 6. MISSION, VISION & CORE VALUES (Official MedricVision Copy) ────── */
    aboutSummary: 'MedricVision is an ophthalmic practice and diagnostic medical centre in Lekki, Lagos that offers personalized, patient-care solutions to individuals with visual disturbances and ocular pathologies, in a warm and peaceful environment. We provide comprehensive eye examinations and manage disorders of the eye and visual system with computerized technology.',
    passionStatement: 'We are passionate about the prevention of avoidable blindness and are determined to ensure that no one goes needlessly blind in our community.',
    visionStatement: 'To redefine eye care delivery and provide personalized patient care in a warm environment.',
    missionStatement: 'To provide impeccable and unparalleled eye care services at an affordable cost, using advanced technology and current best practices.',
    coreValues: [
      {
        title: 'Expertise',
        desc: 'Our clinical specialists and staff are thoroughly trained and continually informed of the latest developments in modern ophthalmology and optometry.'
      },
      {
        title: 'Exemplary Customer Relationship',
        desc: 'We foster lasting relationships through warm, attentive interaction and a deeply personalized approach to every patient and family visit.'
      },
      {
        title: 'Excellent Service',
        desc: 'We deliver uncompromising diagnostic accuracy, surgical care, and optical dispensing so every patient experiences clear, confident vision.'
      }
    ],

    /* ── 7. CINEMATIC HERO SLIDER & LIVE TICKER MARQUEE ───────────────────── */
    announcementMarquee: [
      'MEDRICVISION · REDEFINING EYE CARE DELIVERY — GLOBAL USD PRICING & PAYPAL EXPRESS (200+ COUNTRIES)',
      'GLOBAL SIGHT-RESTORATION FUND · SPONSOR FREE EYE CARE & CATARACT SURGERIES VIA PAYPAL FROM ANYWHERE',
      'G06–08 TRIANGLE BUSINESS PLACE (BESIDE CIRCLE MALL) · 58 LEKKI-EPE EXPRESSWAY, OSAPA LONDON, LEKKI',
      'COMPUTERIZED DIAGNOSTICS: OCT · CENTRAL VISUAL FIELD (CVF) · CORNEAL PACHYMETRY · GONIOSCOPY',
      'MEDICAL & SURGICAL OPHTHALMOLOGY: CATARACT (SICS + IOL) · GLAUCOMA TRABECULECTOMY · VITREORETINAL CARE',
      'FREE COMMUNITY EYE SCREENING · HELD ON THE FIRST FRIDAY OF EVERY MONTH · 100% CLINICAL IMPACT',
      'OVER 32 ACCREDITED HMOs ACCEPTED · PAYPAL · VISA · MASTERCARD · APPLE PAY · PAYSTACK · FLUTTERWAVE',
      'MON–FRI: 9:00 AM – 5:00 PM · SAT: 10:00 AM – 3:00 PM · HOTLINES: +234 705 565 9622 · +234 706 831 1670'
    ],

    heroSlides: [
      {
        eyebrow: 'Lekki, Lagos · G06–08 Triangle Business Place (Beside Circle Mall)',
        title: 'Redefining Eye Care Delivery With Precision Diagnostics.',
        highlight: 'Precision Diagnostics',
        highlightClass: 'hl-aqua',
        lead: 'Personalized medical and surgical ophthalmology, computerized eye examinations, bespoke optical dispensing, and compassionate family vision care in a serene Lekki diagnostic medical centre.',
        img: 'media/real/mv-lekki-clinic-interior.jpg',
        cta1Text: 'Book Eye Appointment →',
        cta1Href: 'book',
        cta2Text: 'Explore Services & OCT',
        cta2Href: 'services',
        cta3Text: '💝 Sponsor Free Eye Care',
        cta3Href: 'outreach#donate-sight',
        pillLabel: 'Lekki Flagship Clinic'
      },
      {
        eyebrow: 'Computerized Glaucoma & Retinal Diagnostics · OCT · CVF · Pachymetry',
        title: 'Early Glaucoma Detection & High-Resolution Retinal Imaging.',
        highlight: 'Glaucoma Detection',
        highlightClass: 'hl-cyan',
        lead: 'Protect your optic nerve before silent vision loss begins. MedricVision combines Optical Coherence Tomography (OCT), Central Visual Field Analysis (CVF), Gonioscopy, and Corneal Pachymetry under specialist review.',
        img: 'media/real/mv-oct-glaucoma-suite.jpg',
        cta1Text: 'Book Glaucoma Workup →',
        cta1Href: 'book?type=glaucoma',
        cta2Text: 'View Diagnostic Packages',
        cta2Href: 'shop?cat=diagnostics',
        cta3Text: '30-Sec Vision Self-Check',
        cta3Href: 'outreach#visionCheck',
        pillLabel: 'OCT & Glaucoma Lab'
      },
      {
        eyebrow: 'Medical & Surgical Ophthalmology · Led by Dr. Loretta O. Ekechukwu',
        title: 'Advanced Cataract, Glaucoma & Vitreoretinal Eye Surgery.',
        highlight: 'Vitreoretinal Eye Surgery',
        highlightClass: 'hl-sapphire',
        lead: 'Evidence-based surgical care including Small Incision Cataract Surgery with IOL implantation (SICS + IOL), Trabeculectomy, Pterygium Excision with Conjunctival Autograft, Ophthalmic Plastic Surgery & Emergency Eye Care.',
        img: 'media/real/mv-ophthalmic-surgery.jpg',
        cta1Text: 'Schedule Surgical Review →',
        cta1Href: 'book?type=surgery',
        cta2Text: 'Meet Clinical Team',
        cta2Href: 'team',
        cta3Text: 'Emergency Eye Care',
        cta3Href: 'contact',
        pillLabel: 'Ophthalmic Surgery'
      },
      {
        eyebrow: 'First-Friday Free Community Screening · 32+ Accredited HMOs · Optical Boutique',
        title: 'Preventing Avoidable Blindness & Bespoke Optical Dispensing.',
        highlight: 'Avoidable Blindness',
        highlightClass: 'hl-gold',
        lead: 'Join our monthly First-Friday Free Community Eye Screening in Lekki, support underprivileged patients through our Online Sight-Restoration Fund, or experience luxury prescription frames & contact lens fitting.',
        img: 'media/real/mv-clinician-refraction.jpg',
        cta1Text: '💝 Donate to Restore Sight →',
        cta1Href: 'outreach#donate-sight',
        cta2Text: 'Explore Optical Frames Rack',
        cta2Href: '#framesRackSection',
        cta3Text: 'Check 32+ HMOs',
        cta3Href: '#hmoPartnersSection',
        pillLabel: 'Outreach & Optical'
      }
    ],

    /* ── 8. CLINIC WINGS & LEKKI CAMPUS UNITS (Displayed on branches.html) ─ */
    facilities: [
      {
        id: 'lekki-flagship',
        name: 'MedricVision Flagship Ophthalmic Clinic & Reception',
        state: 'Lagos State',
        tag: '★ Flagship Centre · Osapa London / Agungi',
        isHq: true,
        address: 'G06–08, Triangle Business Place (Beside Circle Mall), 58 Lekki-Epe Expressway, Osapa London, Lekki, Lagos State',
        landmark: 'Directly beside Circle Mall on Lekki-Epe Expressway · Dedicated parking',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=MedricVision+Triangle+Business+Place+58+Lekki+Epe+Expressway+Osapa+London+Lagos',
        phone: '0705 565 9622 · 0706 831 1670',
        directPhones: [
          { label: 'Reception & Booking', phone: '0705 565 9622' },
          { label: 'Diagnostics & HMO Desk', phone: '0706 831 1670' },
          { label: 'Clinical & Emergency Line', phone: '0803 474 9972' }
        ],
        hours: 'Mon–Fri: 9:00 AM – 5:00 PM · Sat: 10:00 AM – 3:00 PM · Sun: Closed',
        services: ['Comprehensive Eye Examinations', 'Specialist Ophthalmologist Consultations', '32+ Accredited HMOs Verification Desk', 'Serene Patient Lounge & Digital Check-In'],
        photo: 'media/real/mv-lekki-clinic-interior.jpg'
      },
      {
        id: 'oct-glaucoma-lab',
        name: 'Computerized Diagnostics, OCT & Glaucoma Unit',
        state: 'Lagos State',
        tag: 'Precision Ophthalmic Imaging',
        isHq: false,
        address: 'Diagnostic Suite, G06–08 Triangle Business Place, 58 Lekki-Epe Expressway, Lekki, Lagos',
        landmark: 'Same-Day Digital Reports & Retinal Mapping',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=MedricVision+Triangle+Business+Place+58+Lekki+Epe+Expressway+Osapa+London+Lagos',
        phone: '0706 831 1670',
        directPhones: [{ label: 'Diagnostics Desk', phone: '0706 831 1670' }],
        hours: 'Mon–Fri: 9:00 AM – 5:00 PM · Sat: 10:00 AM – 3:00 PM',
        services: ['Optical Coherence Tomography (OCT)', 'Central Visual Field Analysis (CVF)', 'Corneal Thickness (Pachymetry) & Gonioscopy', 'Auto Ref-Keratometry & Fundus Evaluation'],
        photo: 'media/real/mv-oct-glaucoma-suite.jpg'
      },
      {
        id: 'surgical-emergency-suite',
        name: 'Ophthalmic Surgery & Acute Emergency Eye Care Suite',
        state: 'Lagos State',
        tag: 'Microsurgery & Trauma Care',
        isHq: false,
        address: 'Clinical Surgical Wing, G06–08 Triangle Business Place, Osapa London, Lekki, Lagos',
        landmark: 'Medical & Surgical Ophthalmology · Emergency Stabilization',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=MedricVision+Triangle+Business+Place+58+Lekki+Epe+Expressway+Osapa+London+Lagos',
        phone: '0803 474 9972',
        directPhones: [{ label: 'Surgical & Emergency Desk', phone: '0803 474 9972' }],
        hours: 'Mon–Fri: 9:00 AM – 5:00 PM · Sat: 10:00 AM – 3:00 PM (Scheduled Surgery Days)',
        services: ['Small Incision Cataract Surgery (SICS + IOL)', 'Glaucoma Trabeculectomy & Vitreoretinal Care', 'Pterygium Excision with Conjunctival Autograft', 'Traumatic, Chemical & Medical Eye Emergencies'],
        photo: 'media/real/mv-ophthalmic-surgery.jpg'
      },
      {
        id: 'optical-outreach-hub',
        name: 'Lekki Optical Boutique, Contact Lens & First-Friday Outreach Hub',
        state: 'Lagos State',
        tag: 'Eyewear & Community Sight Care',
        isHq: false,
        address: 'Optical Gallery, G06–08 Triangle Business Place, 58 Lekki-Epe Expressway, Lekki, Lagos',
        landmark: 'Free Community Eye Screening Every First Friday of the Month',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=MedricVision+Triangle+Business+Place+58+Lekki+Epe+Expressway+Osapa+London+Lagos',
        phone: '0705 565 9622',
        directPhones: [{ label: 'Optical & Outreach Desk', phone: '0705 565 9622' }],
        hours: 'Mon–Fri: 9:00 AM – 5:00 PM · Sat: 10:00 AM – 3:00 PM',
        services: ['Designer Optical Frames & UV400 Sunglasses', 'Precision Lens Dispensary & Fitting', 'Soft & Specialty Contact Lens Fitting', 'First-Friday Free Community Screening & Charity Fund'],
        photo: 'media/real/mv-optical-rack-real.jpg'
      }
    ],

    /* ── 9. COMPLETE CLINICAL & SURGICAL SERVICE PILLARS ──────────────────── */
    servicePillars: [
      {
        id: 'ophthalmology-surgery',
        kicker: 'Pillar 01 · Medical & Surgical Ophthalmology',
        title: 'Cataract, Glaucoma, Vitreoretinal & Oculoplastic Care',
        summary: 'Comprehensive specialist ophthalmology combining evidence-based medical therapy with modern anterior segment, glaucoma, and vitreoretinal surgical care.',
        items: [
          'General Ophthalmology & Specialist Consultations',
          'Small Incision Cataract Surgery with Intraocular Lens Implant (SICS + IOL)',
          'Medical & Surgical Management of Glaucoma (Trabeculectomy)',
          'Vitreoretinal Disease Evaluation & Management',
          'Pterygium Excision with Conjunctival Autograft',
          'Ophthalmic Plastic Surgery (Eyelids, Eyebrows, Orbit & Lacrimal System)',
          'Paediatric Eye Care, Amblyopia Management & Visual Rehabilitation',
          'Emergency Eye Care — Traumatic, Chemical & Acute Medical Emergencies'
        ]
      },
      {
        id: 'computerized-diagnostics',
        kicker: 'Pillar 02 · Computerized Diagnostic Imaging',
        title: 'Glaucoma Workups, OCT, CVF & Corneal Assessment',
        summary: 'High-precision computerized ocular diagnostics designed to detect sight-threatening glaucoma, macular, and corneal conditions at their earliest treatable stages.',
        items: [
          'Optical Coherence Tomography (OCT) Retinal & Optic Nerve Scanning',
          'Central Visual Field Analysis (CVF Automated Perimetry)',
          'Assessment of Corneal Thickness (Pachymetry)',
          'Diagnostic Gonioscopy & Drainage Angle Assessment',
          'Intraocular Pressure (IOP) Tonometry & Longitudinal Glaucoma Tracking',
          'Auto Ref-Keratometry & Digital Visual Acuity Testing',
          'Diabetic & Hypertensive Retinopathy Screening',
          'Pre-Operative Cataract & Anterior Segment Workups'
        ]
      },
      {
        id: 'optometry-optical-community',
        kicker: 'Pillar 03 · Optometry, Optical & Preventive Outreach',
        title: 'Vision Correction, Bespoke Optical Boutique & Free Screenings',
        summary: 'Personalized vision correction, curated prescription eyewear, contact lens fitting, patient education, and monthly First-Friday free community screenings.',
        items: [
          'Comprehensive Optometry & Computerized Refraction',
          'Precision Contact Lens Fitting & Corneal Comfort Coaching',
          'Curated Optical Frames & Polarized UV400 Sunglasses',
          'Custom Lens Dispensary (Blue-Shield, Photochromic & Varifocals)',
          'Digital Eye-Strain, Dry Eye & Preventive Patient Education',
          'Over 32 Accredited HMOs Accepted (Confirm Plan Tier Before Visit)',
          'First-Friday Free Community Eye Screening Program (Monthly)',
          'MedricVision Sight-Restoration Charity Sponsorship Fund'
        ]
      }
    ],

    /* ── 10. LEADERSHIP & CLINICAL SPECIALIST TEAM ────────────────────────── */
    clinicians: [
      {
        id: 'dr-loretta-ekechukwu',
        entry_type: 'leadership',
        name: 'Dr. Loretta O. Ekechukwu',
        credentials: 'Consultant Ophthalmologist · Medical Director',
        title_or_role: 'Consultant Ophthalmologist & Medical Director',
        organization: 'MedricVision · Lekki, Lagos',
        email: 'info@medricvision.com',
        phone: '0705 565 9622',
        location: 'G06–08 Triangle Business Place, Osapa London, Lekki',
        specialty: 'Medical & Surgical Ophthalmology · Adult & Paediatric Ophthalmology · Cataract Surgery (SICS + IOL) · Glaucoma · Vitreoretinal Care · Former clinical heritage at University of Benin Teaching Hospital (UBTH).',
        avatar_url: 'media/real/mv-clinician-portrait.jpg'
      },
      {
        id: 'mv-optometry-team',
        entry_type: 'specialist',
        name: 'MedricVision Clinical Optometry Team',
        credentials: 'Licensed Optometrists · Vision Correction',
        title_or_role: 'Comprehensive Eye Exams, Refraction & Contact Lenses',
        organization: 'MedricVision · Lekki, Lagos',
        email: 'info@medricvision.com',
        phone: '0705 565 9622',
        location: 'Optometry Suite, Triangle Business Place, Lekki',
        specialty: 'Comprehensive eye examinations, precision trial-frame and automated refraction, contact lens fitting, digital eye-strain care, and individualized patient education.',
        avatar_url: 'media/real/mv-clinician-refraction.jpg'
      },
      {
        id: 'mv-diagnostics-unit',
        entry_type: 'specialist',
        name: 'Glaucoma & Computerized Diagnostics Unit',
        credentials: 'OCT · CVF · Pachymetry · Gonioscopy',
        title_or_role: 'Ophthalmic Imaging & Glaucoma Screening Specialists',
        organization: 'MedricVision · Lekki, Lagos',
        email: 'info@medricvision.com',
        phone: '0706 831 1670',
        location: 'Diagnostic Suite, Triangle Business Place, Lekki',
        specialty: 'High-resolution Optical Coherence Tomography (OCT), Central Visual Field Perimetry (CVF), corneal thickness assessment (pachymetry), and diabetic retinopathy monitoring.',
        avatar_url: 'media/real/mv-oct-glaucoma-suite.jpg'
      },
      {
        id: 'mv-surgical-theatre',
        entry_type: 'specialist',
        name: 'Ophthalmic Microsurgery & Emergency Care Team',
        credentials: 'Anterior Segment · Glaucoma · Vitreoretinal',
        title_or_role: 'Surgical Ophthalmology & Acute Trauma Unit',
        organization: 'MedricVision · Lekki, Lagos',
        email: 'info@medricvision.com',
        phone: '0803 474 9972',
        location: 'Surgical Suite, Osapa London, Lekki',
        specialty: 'Small Incision Cataract Surgery (SICS + IOL), Trabeculectomy, pterygium excision with conjunctival autograft, oculoplastics, and rapid trauma/chemical eye emergency response.',
        avatar_url: 'media/real/mv-ophthalmic-surgery.jpg'
      },
      {
        id: 'mv-paediatric-care',
        entry_type: 'specialist',
        name: 'Paediatric Ophthalmology & Rehabilitation Unit',
        credentials: 'Child Vision · Amblyopia · School Screening',
        title_or_role: 'Paediatric Eye Care & Visual Rehabilitation',
        organization: 'MedricVision · Lekki, Lagos',
        email: 'info@medricvision.com',
        phone: '0705 565 9622',
        location: 'Family Vision Wing, Triangle Business Place, Lekki',
        specialty: 'Gentle pediatric eye exams, amblyopia (lazy eye) management, visual rehabilitation, binocular vision assessment, and school readiness vision checks.',
        avatar_url: 'media/real/mv-ophthalmoscopy-exam.jpg'
      },
      {
        id: 'mv-optical-boutique',
        entry_type: 'staff',
        name: 'MedricVision Optical Dispensary & HMO Concierge',
        credentials: 'Dispensing Opticians · 32+ HMO Verification',
        title_or_role: 'Eyewear Styling, Custom Lens Lab & Insurance Desk',
        organization: 'MedricVision · Lekki, Lagos',
        email: 'info@medricvision.com',
        phone: '0706 831 1670',
        location: 'Optical Gallery, Triangle Business Place, Lekki',
        specialty: 'Custom prescription lens glazing, blue-light & photochromic protection, UV400 sunglasses, designer frame fitting, and streamlined HMO pre-authorization across 32+ plans.',
        avatar_url: 'media/real/mv-optical-rack-real.jpg'
      }
    ],

    /* ── 11. OVER 32 ACCREDITED HMOs ACCEPTED AT MEDRICVISION ─────────────── */
    /* Confirm your specific HMO plan tier before booking on 0705 565 9622 */
    hmos: [
      { no: '01', name: 'Hygeia HMO', alias: 'hygeia' },
      { no: '02', name: 'Bastion Health HMO', alias: 'bastion' },
      { no: '03', name: 'AXA Mansard Health', alias: 'axa mansard' },
      { no: '04', name: 'Reliance HMO', alias: 'reliance' },
      { no: '05', name: 'Leadway Health HMO', alias: 'leadway' },
      { no: '06', name: 'Total Health Trust (THT)', alias: 'tht total health' },
      { no: '07', name: 'Avon Healthcare HMO', alias: 'avon' },
      { no: '08', name: 'Clearline International HMO', alias: 'clearline' },
      { no: '09', name: 'MetroHealth HMO', alias: 'metro' },
      { no: '10', name: 'IHMS (International Health Management)', alias: 'ihms' },
      { no: '11', name: 'Redcare Health Services HMO', alias: 'redcare' },
      { no: '12', name: 'Novo Health Africa', alias: 'novo' },
      { no: '13', name: 'AIICO Multishield HMO', alias: 'aiico multishield' },
      { no: '14', name: 'Hallmark HMO', alias: 'hallmark' },
      { no: '15', name: 'Mediplan Healthcare', alias: 'mediplan' },
      { no: '16', name: 'Anchor HMO International', alias: 'anchor' },
      { no: '17', name: 'NEM Health HMO', alias: 'nem' },
      { no: '18', name: 'Integrated Healthcare Limited (IHL)', alias: 'integrated ihl' },
      { no: '19', name: 'Healthcare International (HCI)', alias: 'hci healthcare' },
      { no: '20', name: 'Oceanic Health Management', alias: 'oceanic' },
      { no: '21', name: 'Princeton Health Group', alias: 'princeton' },
      { no: '22', name: 'ProHealth HMO', alias: 'prohealth' },
      { no: '23', name: 'Sterling Health Managed Care', alias: 'sterling' },
      { no: '24', name: 'Life Worth Medicare HMO', alias: 'lifeworth' },
      { no: '25', name: 'MB & O Healthcare Services', alias: 'mbo' },
      { no: '26', name: 'GNI Healthcare Nigeria', alias: 'gni' },
      { no: '27', name: 'Greenshield HMO', alias: 'greenshield' },
      { no: '28', name: 'Century Medicaid Services', alias: 'century' },
      { no: '29', name: 'First Marina HMO', alias: 'marina' },
      { no: '30', name: 'Songhai Health Trust HMO', alias: 'songhai' },
      { no: '31', name: 'United Healthcare International', alias: 'united' },
      { no: '32', name: 'Venus Medicare HMO', alias: 'venus' },
      { no: '33', name: 'Royal Cross Medical HMO', alias: 'royal cross' },
      { no: '34', name: 'Corporate & Family Direct Retainership', alias: 'corporate family' }
    ],

    /* ── 12. CLINICAL PACKAGES, DIAGNOSTICS & LUXURY OPTICAL FRAMES CATALOG ─ */
    catalog: [
      /* 8 Crisp White-Stage Optical Boutique Frames (Illuminated Rack + Shop) */
      {
        id: 201, sn: 1, sku: 'MV-FRM-01',
        description: 'Osapa Pure Titanium Rimless Frame + 1.67 Blue-Shield',
        brand: 'MedricVision Optical', category: 'optical_frames',
        quantity: 16, unit_price: 115000, featured: true, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-01-titanium-rimless.jpg',
        short_desc: 'Featherweight beta-titanium rimless architectural frame glazed with blue-light anti-reflective prescription lenses.'
      },
      {
        id: 202, sn: 2, sku: 'MV-FRM-02',
        description: 'Lekki Heritage Tortoise Acetate Couture Frame',
        brand: 'MedricVision Optical', category: 'optical_frames',
        quantity: 22, unit_price: 88000, featured: true, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-02-tortoise-acetate.jpg',
        short_desc: 'Hand-polished Italian-grade cellulose acetate with spring hinges and UV400 anti-glare prescription glazing.'
      },
      {
        id: 203, sn: 3, sku: 'MV-FRM-03',
        description: 'Executive Progressive Varifocal Photochromic Frame',
        brand: 'MedricVision Optical', category: 'optical_frames',
        quantity: 12, unit_price: 158000, featured: true, allow_backorder: true, backorder_lead_time: '5–7 Days',
        image_url: 'media/frames/frame-03-progressive-gunmetal.jpg',
        short_desc: 'Seamless distance-to-reading digital progressive lens package in gunmetal titanium that darkens outdoors.'
      },
      {
        id: 204, sn: 4, sku: 'MV-FRM-04',
        description: 'Brushed Gold Clinical Aviator + Polarized UV400',
        brand: 'MedricVision Optical', category: 'optical_frames',
        quantity: 14, unit_price: 102000, featured: true, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-04-gold-aviator.jpg',
        short_desc: 'Double-bridge brushed gold optical aviator engineered for prescription sunwear or clear anti-glare wear.'
      },
      {
        id: 205, sn: 5, sku: 'MV-FRM-05',
        description: 'Paediatric Myopia-Safe Flexible Polycarbonate Frame',
        brand: 'MedricVision Kids', category: 'optical_frames',
        quantity: 20, unit_price: 62000, featured: true, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-05-kids-flex-blue.jpg',
        short_desc: 'Impact-resistant ultra-flexible TR90 kids frame with soft silicone bridge for school & amblyopia protection.'
      },
      {
        id: 206, sn: 6, sku: 'MV-FRM-06',
        description: 'Obsidian Matte Carbon Fiber Slim Executive Frame',
        brand: 'MedricVision Optical', category: 'optical_frames',
        quantity: 10, unit_price: 132000, featured: true, allow_backorder: true, backorder_lead_time: '5–7 Days',
        image_url: 'media/frames/frame-06-obsidian-carbon.jpg',
        short_desc: 'Aerospace carbon-fiber temples with matte obsidian finish crafted for all-day digital screen comfort.'
      },
      {
        id: 207, sn: 7, sku: 'MV-FRM-07',
        description: 'Rose-Gold Cat-Eye Couture Prescription Frame',
        brand: 'MedricVision Optical', category: 'optical_frames',
        quantity: 15, unit_price: 96000, featured: true, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-07-rosegold-cateye.jpg',
        short_desc: 'Ultra-thin stainless rose-gold silhouette tailored for single-vision, anti-fatigue, or progressive lenses.'
      },
      {
        id: 208, sn: 8, sku: 'MV-FRM-08',
        description: 'Post-Cataract & Senior Contrast-Boost Comfort Frame',
        brand: 'MedricVision Care', category: 'optical_frames',
        quantity: 0, unit_price: 78000, featured: true, allow_backorder: true, backorder_lead_time: '7–10 Days',
        image_url: 'media/frames/frame-08-senior-amber-reader.jpg',
        short_desc: 'Warm amber glare-defense reading & low-vision frame designed for effortless post-cataract visual clarity.'
      },

      /* Computerized Diagnostics, Glaucoma Workups & Ophthalmic Care Packages */
      {
        id: 209, sn: 9, sku: 'MV-DIAG-GLAUC',
        description: 'Complete Computerized Glaucoma Workup (OCT + CVF + Pachymetry)',
        brand: 'MedricVision Diagnostics', category: 'diagnostics',
        quantity: 30, unit_price: 68000, featured: true, allow_backorder: true, backorder_lead_time: 'Same-Day Slot',
        image_url: 'media/real/mv-oct-glaucoma-suite.jpg',
        short_desc: 'Flagship glaucoma evaluation combining Optical Coherence Tomography (OCT), Central Visual Field Analysis (CVF), Corneal Pachymetry, Gonioscopy & Consultant review.'
      },
      {
        id: 210, sn: 10, sku: 'MV-DIAG-EXAM',
        description: 'Comprehensive Ophthalmic Exam & Digital Refraction',
        brand: 'MedricVision Clinic', category: 'diagnostics',
        quantity: 40, unit_price: 25000, featured: true, allow_backorder: true, backorder_lead_time: 'Same-Day Slot',
        image_url: 'media/real/mv-clinician-refraction.jpg',
        short_desc: 'Complete eye checkup including visual acuity, computerized refraction, slit-lamp biomicroscopy, IOP check, and specialist doctor consultation in Lekki.'
      },
      {
        id: 211, sn: 11, sku: 'MV-DIAG-OCT',
        description: 'High-Resolution Retinal & Macular OCT Scan',
        brand: 'MedricVision Diagnostics', category: 'diagnostics',
        quantity: 25, unit_price: 42000, featured: true, allow_backorder: true, backorder_lead_time: 'Same-Day Slot',
        image_url: 'media/real/mv-diagnostic-instruments.jpg',
        short_desc: 'Cross-sectional micron-level Optical Coherence Tomography imaging of the retina, macula, and optic nerve fiber layer for diabetes, macular, and glaucoma care.'
      },
      {
        id: 212, sn: 12, sku: 'MV-SURG-CAT',
        description: 'Cataract Surgery Pre-Op Evaluation & SICS + IOL Planning',
        brand: 'MedricVision Surgery', category: 'surgical_care',
        quantity: 18, unit_price: 55000, featured: true, allow_backorder: true, backorder_lead_time: '24–48 Hours',
        image_url: 'media/real/mv-ophthalmic-surgery.jpg',
        short_desc: 'Complete pre-surgical cataract workup, intraocular lens power selection, anterior segment assessment, and surgical scheduling with Dr. Loretta O. Ekechukwu.'
      },
      {
        id: 213, sn: 13, sku: 'MV-SURG-RETINA',
        description: 'Vitreoretinal & Diabetic Eye Specialist Consultation',
        brand: 'MedricVision Retina', category: 'surgical_care',
        quantity: 15, unit_price: 48000, featured: true, allow_backorder: true, backorder_lead_time: 'Same-Day / Next Day',
        image_url: 'media/real/mv-ophthalmoscopy-exam.jpg',
        short_desc: 'Dilated specialist posterior-segment evaluation for diabetic retinopathy, retinal tears, vitreous floaters, and macular disorders.'
      },
      {
        id: 214, sn: 14, sku: 'MV-SURG-PTER',
        description: 'Pterygium Excision (Conjunctival Autograft) & Oculoplastics Review',
        brand: 'MedricVision Surgery', category: 'surgical_care',
        quantity: 15, unit_price: 38000, featured: false, allow_backorder: true, backorder_lead_time: 'Scheduled Clinic',
        image_url: 'media/real/mv-ophthalmic-surgery.jpg',
        short_desc: 'Specialist consultation for pterygium autograft surgery, eyelid lesions, lacrimal tear-duct issues, and periocular oculoplastic reconstruction.'
      },
      {
        id: 215, sn: 15, sku: 'MV-PAED-EYE',
        description: 'Paediatric Vision, Amblyopia & School Readiness Assessment',
        brand: 'MedricVision Kids', category: 'clinical_care',
        quantity: 25, unit_price: 28000, featured: true, allow_backorder: true, backorder_lead_time: 'Same-Day Slot',
        image_url: 'media/real/mv-ophthalmoscopy-exam.jpg',
        short_desc: 'Gentle child-friendly refraction, amblyopia (lazy eye) screening, binocular alignment test, and personalized visual rehabilitation plan.'
      },
      {
        id: 216, sn: 16, sku: 'MV-OPT-CLENS',
        description: 'Clinical Contact Lens Fitting + 3-Month Breathable Lens Kit',
        brand: 'MedricVision Optometry', category: 'eye_pharmacy',
        quantity: 24, unit_price: 45000, featured: false, allow_backorder: true, backorder_lead_time: '2–3 Days',
        image_url: 'media/real/mv-designer-eyewear.jpg',
        short_desc: 'Corneal curvature measurement, oxygen-rich silicone-hydrogel lenses, sterile multipurpose solution, and optometrist insertion training.'
      },
      {
        id: 217, sn: 17, sku: 'MV-CARE-DRY',
        description: 'Preservative-Free Dry Eye & Digital Screen Relief Pack',
        brand: 'MedricVision Pharmacy', category: 'eye_pharmacy',
        quantity: 45, unit_price: 19500, featured: false, allow_backorder: true, backorder_lead_time: 'In Stock',
        image_url: 'media/real/mv-optical-collection.jpg',
        short_desc: 'Ophthalmologist-selected sodium hyaluronate lubricating eye drops, warm lid-hygiene compress, and screen-wellness guide.'
      },
      {
        id: 218, sn: 18, sku: 'MV-CARE-POSTOP',
        description: 'Post-Surgery Protective UV400 Shield & Recovery Care Kit',
        brand: 'MedricVision Pharmacy', category: 'eye_pharmacy',
        quantity: 35, unit_price: 22000, featured: false, allow_backorder: true, backorder_lead_time: 'In Stock',
        image_url: 'media/real/mv-frames-gallery.jpg',
        short_desc: 'Wrap-around UV400 post-cataract sunglasses, ventilated night protective eye shield, and structured drop dosing chart.'
      }
    ],

    /* ── 13. GLOBAL ONLINE SIGHT-RESTORATION DONATION PLATFORM CONFIG ─────── */
    donationConfig: {
      fundName: 'MedricVision Global Sight-Restoration & Free Eye Care Fund',
      headline: 'Restore Sight Worldwide. Sponsor Free Eye Care & Surgeries Today.',
      subtitle: 'Give securely in USD via PayPal Global, international cards, or local rails from 200+ countries. 100% of every gift directly funds First-Friday Free Community Eye Screenings, custom prescription eyeglasses for children & seniors, glaucoma protection, and sight-restoring SICS cataract surgeries.',
      monthlyGoalUsd: 25000,
      baselineRaisedUsd: 14850,
      monthlyGoalNgn: 38500000,
      baselineRaisedNgn: 22869000,
      baselinePatientsScreened: 1420,
      baselineGlassesDispensed: 486,
      baselineSurgeriesFunded: 64,
      baselineDonorCount: 218,
      employerMatches: [
        'Google (2× Benevity Match)',
        'Microsoft Global Giving (2× Match)',
        'Shell & Energy Foundation (2× Match)',
        'Chevron Humankind (2× Match)',
        'Meta / Apple Employee Giving (2× Match)',
        'Goldman Sachs / JPMorgan CSR (2× Match)',
        'United Nations / NGO Co-Grant (2× Match)',
        'Custom Employer / Diaspora Foundation Match'
      ],
      globalGuardians: [
        { name: 'Dr. & Mrs. O. Adebayo', city: 'London, UK', flag: '🇬🇧', amountUsd: 500, freq: 'once', matched: true, rail: 'PayPal Global', note: 'Co-sponsored First-Friday Community Eye Camp (2× Matched)' },
        { name: 'Chukwuma & Adaora N.', city: 'Houston, USA', flag: '🇺🇸', amountUsd: 150, freq: 'once', matched: false, rail: 'PayPal Global', note: 'Sponsored 1 Complete Cataract Surgery (SICS + Foldable IOL)' },
        { name: 'Lekki Peninsula Sight Circle', city: 'Lagos, NG', flag: '🇳🇬', amountUsd: 300, freq: 'once', matched: false, rail: 'Paystack NG', note: '2 Sight-Restoring Cataract Surgeries for Elderly Residents' },
        { name: 'Anonymous Sight Guardian', city: 'Toronto, CA', flag: '🇨🇦', amountUsd: 65, freq: 'monthly', matched: true, rail: 'PayPal Global', note: 'Monthly Glaucoma OCT & Drops Guardian (2× Employer Matched)' },
        { name: 'Folake B. (In Honor of Mum)', city: 'New York, USA', flag: '🇺🇸', amountUsd: 150, freq: 'once', matched: false, rail: 'PayPal Global', note: '“In loving honor of Mummy — may her light shine in someone’s eyes.”' },
        { name: 'Dr. Chinelo M. & Alumni CSR', city: 'Dubai, UAE', flag: '🇦🇪', amountUsd: 50, freq: 'monthly', matched: false, rail: 'Stripe Global', note: '2 Pairs of Schoolchildren Prescription Eyeglasses Every Month' }
      ],
      tiers: [
        {
          id: 'screening',
          amountUsd: 10,
          amountNgn: 15400,
          badge: 'First-Friday Impact',
          title: 'Sponsor 2 Free Eye Screenings',
          impact: 'Funds visual acuity testing, IOP glaucoma pressure checks & protective drops for 2 underserved patients.'
        },
        {
          id: 'glasses',
          amountUsd: 25,
          amountNgn: 38500,
          badge: 'Most Popular',
          title: 'Gift Custom Prescription Eyeglasses',
          impact: 'Provides durable prescription spectacles & UV protection for 1 schoolchild or elderly community member.'
        },
        {
          id: 'glaucoma',
          amountUsd: 65,
          amountNgn: 100100,
          badge: 'Silent Blindness Shield',
          title: 'Sponsor Glaucoma OCT & 3-Mo Drops',
          impact: 'Covers computerized OCT/CVF glaucoma imaging plus 3 months of pressure-lowering eye drops.'
        },
        {
          id: 'cataract',
          amountUsd: 150,
          amountNgn: 231000,
          badge: 'Life-Changing Gift',
          title: 'Fund 1 Complete Cataract Surgery',
          impact: 'Fully sponsors 1 sight-restoring Small Incision Cataract Surgery (SICS + Foldable IOL) & post-op care.'
        },
        {
          id: 'camp',
          amountUsd: 500,
          amountNgn: 770000,
          badge: 'Global CSR / Diaspora',
          title: 'Co-Sponsor a Community Sight Camp',
          impact: 'Co-sponsors an entire First-Friday community outreach serving 100+ patients with Corporate CSR Recognition.'
        }
      ]
    },

    /* ── 14. VISION AI 3-APP SUITE BRANDING (Consumed by vision-ai/*) ─────── */
    visionAi: {
      suiteName: 'MedricVision AI Suite',
      suiteTagline: 'AI-Powered Eye Screening, Digital Vision Twin, Clinic OS & Partner Ophthalmology Platform — Engineered for MedricVision, Lekki, Lagos',
      patientAppName: 'MedricVision Care — Patient AI',
      clinicAppName: 'MedricVision — Clinic OS',
      partnerAppName: 'MedricVision AI — Partner Clinic Pro',
      version: 'v2.0.0',
      packagePrefix: 'com.medricvision.visionai',
      flagshipCampus: 'G06–08 Triangle Business Place, Osapa London, Lekki, Lagos'
    }
  };

  global.TENANT_CONFIG = TENANT_CONFIG;

  /* Automatically inject tenant palette into CSS custom properties */
  if (typeof document !== 'undefined' && TENANT_CONFIG.theme) {
    const r = document.documentElement;
    const t = TENANT_CONFIG.theme;
    r.style.setProperty('--brand-primary', t.primary);
    r.style.setProperty('--brand-primary-dark', t.primaryDark);
    r.style.setProperty('--brand-primary-soft', t.primarySoft);
    r.style.setProperty('--brand-sapphire', t.sapphire);
    r.style.setProperty('--brand-sapphire-dark', t.sapphireDark);
    r.style.setProperty('--brand-sapphire-soft', t.sapphireSoft);
    r.style.setProperty('--brand-aqua', t.aqua);
    r.style.setProperty('--brand-cyan-glow', t.cyanGlow);
    r.style.setProperty('--brand-emerald', t.emerald);
    r.style.setProperty('--brand-gold', t.gold);
    r.style.setProperty('--brand-navy', t.navy);
    r.style.setProperty('--brand-navy-deep', t.navyDeep);
    r.style.setProperty('--brand-surface', t.surface);
  }
})(typeof window !== 'undefined' ? window : globalThis);
