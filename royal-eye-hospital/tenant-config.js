/* ============================================================================
   WHITE-LABEL HOSPITAL & EYE CARE PLATFORM — TENANT CONFIGURATION ENGINE
   ============================================================================
   SINGLE SOURCE OF TRUTH FOR PROPOSAL & MULTI-CLIENT DEPLOYMENTS
   To switch this entire website + 3-App Vision AI Suite to a new hospital or
   eye clinic client:
     1. Edit the values in `window.TENANT_CONFIG` below.
     2. Replace the photos inside `media/real/` (logo, MD portrait, team, building).
     3. Deploy to a new folder on GitHub Pages — zero cross-client leakage!
   ============================================================================ */

(function (global) {
  'use strict';

  const TENANT_CONFIG = {
    /* ── 1. CORE IDENTITY & ISOLATION ─────────────────────────────────────── */
    tenantId: 'royal-eye-hospital',
    storagePrefix: 'reh_v1_',
    orderRefPrefix: 'REH',
    apptRefPrefix: 'REH-APT',
    companyName: 'Royal Eye Hospital & Medical Centre',
    shortBrand: 'Royal Eye Hospital',
    subTagline: 'Specialist Eye Hospital & Multi-Specialty Medical Centre · Abuja',
    motto: 'Vision is Life!',
    mdQuote: 'Delivering Services at People’s Point of Need.',
    estYear: '2014',
    defaultCurrency: 'AUTO',
    defaultPaymentGateway: 'Geo-Smart Regional Checkout',
    commissionedDate: 'October 4, 2007',
    accreditation: 'FCTA Private Health Establishment Accredited · MDCN Licensed',
    city: 'Abuja',
    state: 'FCT Abuja',
    country: 'Nigeria',

    /* ── 2. VISUAL THEME TOKENS (Auto-Injected Into CSS :root) ────────────── */
    /* Distinct Royal Cobalt + Clinical Emerald + Imperial Gold palette matching
       Royal Eye Hospital's interlocking emerald & royal-blue eye logo */
    theme: {
      primary: '#126FAC',
      primaryDark: '#062458',
      primarySoft: '#EDF4FF',
      accent: '#358345',
      accentDark: '#145C2C',
      accentSoft: '#EAF7EE',
      gold: '#1AD2D0',
      goldSoft: '#FDF7E7',
      navy: '#0848A0',
      navyMid: '#0A2558',
      surface: '#F4F8FB'
    },

    /* ── 3. BRAND LOGOS & HERO MEDIA ──────────────────────────────────────── */
    media: {
      logoColor: 'media/real/logo-color.png',
      logoWhite: 'media/real/logo-white.png',
      emblemSvg: 'favicon.svg',
      heroBuilding: 'media/real/hospital-outside.jpg',
      heroOctSuite: 'media/reh-oct-suite.jpg',
      heroOptical: 'media/reh-optical-gallery.jpg',
      heroTeam: 'media/real/staff-team.jpg',
      clinicRoom: 'media/real/clinic-photo-3.jpg',
      clinicLobby: 'media/real/clinic-photo-4.jpg',
      mdPortrait: 'media/real/dr-omale-charles.png',
      mdPortraitSquare: 'media/real/dr-charles-portrait.jpg',
      surgeryTheatre: 'media/real/surgery-theatre.jpg',
      nursesTeam: 'media/real/nurses-team.jpg',
      outreachMain: 'media/real/outreach-1.jpg',
      outreachTwo: 'media/real/outreach-2.jpg',
      outreachThree: 'media/real/outreach-3.jpg',
      trainingAbroad: 'media/real/training-abroad-1.jpg'
    },

    /* ── 4. CONTACT, ADDRESS, HOURS & ACCESSIBILITY ───────────────────────── */
    address: 'Galeed Foundation Complex, Plot 680 Jordan Close (off Susan Adoba St.), Olu Awotesu St., Jabi / Lifecamp, Abuja 900108, FCT, Nigeria',
    shortAddress: 'Plot 680 Jordan Close, Galeed Foundation Complex, Lifecamp / Jabi, Abuja 900108',
    landmark: 'Near Lifecamp Secondary School & Kenoli Plaza, Lifecamp / Jabi, Abuja',
    mapsQuery: 'Royal Eye Hospital and Medical Center Plot 680 Jordan Close Lifecamp Abuja',
    email: 'enquiry@royaleyehospital.com',
    mdEmail: 'charles@royaleyehospital.com',
    primaryPhone: '+234 813 883 2696',
    primaryPhoneClean: '0813 883 2696',
    whatsappNumber: '2348138832696',
    mdPhone: '+234 805 273 1162',
    socialPhone: '0701 160 6064',
    accountsPhone: '0807 710 6192',

    hours: {
      monday: '9:00 AM – 5:30 PM',
      tueFri: '9:00 AM – 5:00 PM',
      saturday: '10:00 AM – 4:00 PM',
      sunday: 'Emergency On-Call Only',
      online: 'Monday – Friday, 9:00 AM – 5:00 PM'
    },

    rating: {
      score: '4.6',
      max: '5.0',
      reviews: '30',
      summary: '4.6 / 5 Verified Patient Rating · Lifecamp / Jabi, Abuja'
    },

    accessibility: [
      'Wheelchair-accessible hospital entrance & dedicated parking',
      'Elevator lift & wide staircase connecting all clinical floors',
      'Cashless Visa / Mastercard / Verve POS, NFC tap & instant bank transfer',
      'FCTA-accredited ophthalmic theatre, diagnostics & general clinics under one roof'
    ],

    socials: {
      website: 'https://royaleyehospital.com/',
      facebook: 'https://www.facebook.com/Royaleyehospital/',
      instagram: 'https://www.instagram.com/royaleyehospital/',
      linkedin: 'https://www.linkedin.com/company/royaleyehospital',
      youtube: 'https://www.youtube.com/channel/UC4O9Y9x520tYuTw2PVSaVag/videos'
    },

    /* ── 5. CORPORATE SETTLEMENT / OFFLINE PAYMENT PLACEHOLDER ────────────── */
    /* Replace bankName / accountNumber once hospital confirms corporate billing account */
    settlementBank: {
      bankName: 'Hospital Corporate Account (Confirm via Desk)',
      accountName: 'Royal Eye Hospital & Medical Centre',
      accountNumber: 'Issued on Pro-Forma / Call 0807 710 6192',
      deskNote: 'Cashless POS, NFC contactless tap, Paystack/Flutterwave, NHIS/HMO billing, or official hospital transfer details sent upon order confirmation.'
    },

    /* ── 6. MISSION, VISION & CLINICAL PILLARS ────────────────────────────── */
    mission: 'Serving God and humanity through efficient and effective health care delivery strategies.',
    vision: 'Making basic healthcare services available and affordable at its possible best.',
    whyChoose: 'At Royal Eye Hospital & Medical Centre, we are committed to your total wellness. Evidence-based ophthalmic and multi-specialty treatments—backed by Canon Spectral-Domain OCT imaging, phaco-laser surgery, and step-free hospital access—guarantee compassionate outcomes.',

    /* ── 7. HOSPITAL WING / CAMPUS UNITS (Mapped to Branches / Facilities) ── */
    facilities: [
      {
        id: 'lifecamp-flagship',
        name: 'Lifecamp / Jabi Flagship Medical Complex (HQ)',
        badge: 'MAIN HOSPITAL · FCT ABUJA',
        address: 'Galeed Foundation Complex, Plot 680 Jordan Close (off Susan Adoba St.), Olu Awotesu St., Jabi / Lifecamp, Abuja 900108',
        landmark: 'Near Lifecamp Secondary School & Kenoli Plaza',
        phone: '+234 813 883 2696',
        hours: 'Mon 9:00 AM–5:30 PM · Tue–Fri 9:00 AM–5:00 PM · Sat 10:00 AM–4:00 PM',
        services: ['Ophthalmology & Canon OCT Diagnostics', 'Phaco-Laser Cataract & Glaucoma Theatre', 'General & Multi-Specialty Clinics', 'Optical Boutique & Pharmacy', 'Wheelchair Ramp, Lift & Card/NFC POS'],
        photo: 'media/real/hospital-outside.jpg'
      },
      {
        id: 'ophthalmic-surgical-wing',
        name: 'Specialist Eye Surgery & Laser Diagnostics Wing',
        badge: 'OPHTHALMOLOGY & LASER SUITE',
        address: 'Upper Clinical Floor (Elevator & Step-Free Access), Galeed Foundation Complex, Lifecamp, Abuja',
        landmark: 'Direct Lift Access · Dedicated Recovery Bay',
        phone: '+234 805 273 1162',
        hours: 'Mon–Fri 9:00 AM–5:00 PM · Scheduled Surgery Days & Emergency On-Call',
        services: ['SICS & Phaco-Laser Cataract Surgery', 'Trabeculectomy & HFDS-Laser Glaucoma', 'Canon Spectral-Domain OCT & Retinal FAF', 'A/B Ocular Scan, Visual Field & Pachymetry', 'Pterygium Graft, DCR, Squint & Intravitreal Injections'],
        photo: 'media/real/clinic-photo-3.jpg'
      },
      {
        id: 'multispecialty-medical-wing',
        name: 'General & Multi-Specialty Medical Centre Wing',
        badge: '12+ SPECIALTY CLINICS',
        address: 'Ground & First Clinical Wings, Plot 680 Jordan Close, Lifecamp / Jabi, Abuja',
        landmark: 'Integrated X-Ray, Ultrasound & Clinical Lab',
        phone: '0701 160 6064',
        hours: 'Mon 9:00 AM–5:30 PM · Tue–Fri 9:00 AM–5:00 PM · Sat 10:00 AM–4:00 PM',
        services: ['Primary Care & Emergency Care', 'Dental Clinic & Surgery', 'Pediatrics, OB/GYN & Cardiology', 'Urology, ENT, Physiotherapy & Pain Clinic', 'Digital X-Ray, Ultrasonography & Full Lab'],
        photo: 'media/real/clinic-photo-4.jpg'
      },
      {
        id: 'online-telecare-desk',
        name: 'Digital Booking, HMO & Tele-Ophthalmology Desk',
        badge: 'ONLINE SERVICE DESK',
        address: 'Online Consultations, NHIS/HMO Pre-Auth & Nationwide Optical Dispatch — Abuja FCT',
        landmark: 'WhatsApp +234 813 883 2696 · enquiry@royaleyehospital.com',
        phone: '+234 813 883 2696',
        hours: 'Online Service Hours: Mon–Fri, 9:00 AM – 5:00 PM WAT',
        services: ['Department Appointment Booking', 'NHIS & HMO Pre-Authorization Verification', 'Vision AI Pre-Screening & Rx Renewal', 'Corporate & NGO Outreach Scheduling'],
        photo: 'media/real/staff-team.jpg'
      }
    ],

    /* ── 8. CORE CLINICAL & SURGICAL SERVICES (3 Pillars) ─────────────────── */
    servicePillars: [
      {
        id: 'diagnostics',
        kicker: 'Pillar 01 · Precision Diagnostics',
        title: 'Ophthalmic Diagnostics & Vision Care',
        summary: 'Comprehensive digital vision screening and retinal imaging powered by fully automated Canon Spectral-Domain OCT technology.',
        items: [
          'Canon Spectral-Domain Optical Coherence Tomography (OCT)',
          'Digital Refraction & Precision Spectacle / Contact Lens Prescriptions',
          'Retinal Photography & Fundus Autofluorescence (FAF)',
          'Glaucoma & Diabetic Retinopathy Screening',
          'Pachymetry & Intraocular Pressure (IOP) Monitoring',
          'Central Visual Field Analysis (Perimetry)',
          'A-Scan & B-Scan Ocular Ultrasonography',
          'Color Vision & Low-Vision Rehabilitation Assessments'
        ]
      },
      {
        id: 'surgeries',
        kicker: 'Pillar 02 · Microsurgery & Laser',
        title: 'Eye Surgeries & Specialized Treatments',
        summary: 'Evidence-based anterior and posterior segment eye surgeries performed in our sterile Lifecamp operating theatre.',
        items: [
          'Cataract Surgery — Phaco-Laser & Small Incision (SICS) with Foldable IOLs',
          'Glaucoma Procedures — Trabeculectomy & HFDS-Laser Surgery',
          'Pterygium Excision with Conjunctival Autograft',
          'Eyelid & Corneal Trauma Repairs · Ptosis & Squint (Strabismus) Correction',
          'Dacryocystorhinostomy (DCR) Tear-Duct Surgery',
          'Intravitreal Anti-VEGF Injections for Macular & Diabetic Eye Disease',
          'Oculoplastic Procedures & Foreign-Body Removal',
          'Chronic Dry Eye, Allergic Conjunctivitis & Computer Vision Therapy'
        ]
      },
      {
        id: 'general-specialty',
        kicker: 'Pillar 03 · Multi-Specialty Hospital',
        title: 'General & Specialty Medical Clinics',
        summary: 'Integrated family and specialist healthcare under one roof in Lifecamp/Jabi for complete systemic wellness.',
        items: [
          'Primary Care, Family Medicine & Emergency Stabilization',
          'Dental Clinic & Oral Surgery',
          'Pediatrics & Child Health Clinic',
          'Obstetrics, Gynecology & Antenatal / Pregnancy Clinic',
          'Cardiology (Heart & Hypertension Management)',
          'Urology, ENT (Ear, Nose & Throat) & Traumatology',
          'Physiotherapy, Neurology & Chronic Pain Management',
          'Digital X-Ray, Ultrasonography & Full Diagnostic Laboratory'
        ]
      }
    ],

    /* ── 9. LEADERSHIP, SPECIALISTS & HOSPITAL TEAM ───────────────────────── */
    clinicians: [
      {
        id: 'dr-omale-charles',
        entry_type: 'leadership',
        name: 'Dr. Omale Charles, MD',
        credentials: 'MBBS, DOWACS, MOSN, FICO',
        title_or_role: 'Managing Director & Lead Ophthalmologist / Eye Surgeon',
        organization: 'Royal Eye Hospital & Medical Centre',
        email: 'charles@royaleyehospital.com',
        phone: '+234 805 273 1162',
        location: 'Lifecamp / Jabi Flagship Complex, Abuja',
        specialty: 'Cataract (Phaco/SICS), Glaucoma, Pterygium, Oculoplastics, Dry/Allergic Eye & Former Visiting Ophthalmologist to State House Medical Centre (The Presidency, Asokoro)',
        avatar_url: 'media/real/dr-omale-charles.png'
      },
      {
        id: 'dr-fink-andrew',
        entry_type: 'specialist',
        name: 'Dr. Fink Andrew, MD',
        credentials: 'MD, FRCOphth (London)',
        title_or_role: 'Senior Laser Eye Surgeon & Ophthalmic Laser Specialist',
        organization: 'Royal Eye Hospital & Medical Centre',
        email: 'enquiry@royaleyehospital.com',
        phone: '+234 813 883 2696',
        location: 'Laser & Surgical Wing, Lifecamp, Abuja',
        specialty: 'HFDS-Laser Glaucoma, Phaco-Laser Cataract Surgery, Retinal Laser Photocoagulation & Complex Anterior Segment Interventions',
        avatar_url: 'media/real/surgery-theatre.jpg'
      },
      {
        id: 'dr-abuh-sunday',
        entry_type: 'specialist',
        name: 'Dr. Abuh Sunday',
        credentials: 'Consultant Ophthalmologist',
        title_or_role: 'Paediatric Eye Specialist & Consulting Ophthalmologist',
        organization: 'Royal Eye Hospital & Medical Centre',
        email: 'enquiry@royaleyehospital.com',
        phone: '+234 813 883 2696',
        location: 'Paediatric Ophthalmology Wing, Lifecamp, Abuja',
        specialty: 'Paediatric Vision Screening, Amblyopia, Squint (Strabismus) Correction, Congenital Cataracts & School Eye Health',
        avatar_url: 'media/real/outreach-1.jpg'
      },
      {
        id: 'am-achimugu',
        entry_type: 'leadership',
        name: 'A. M. Achimugu',
        credentials: 'Board Governance',
        title_or_role: 'Chairman of the Board',
        organization: 'Royal Eye Hospital & Medical Centre',
        email: 'enquiry@royaleyehospital.com',
        phone: '+234 813 883 2696',
        location: 'Executive Governance, Abuja FCT',
        specialty: 'Institutional Strategy, Clinical Quality Governance, FCTA Compliance & Community Outreach Partnerships',
        avatar_url: 'media/real/hospital-outside.jpg'
      },
      {
        id: 'mrs-omale-po',
        entry_type: 'leadership',
        name: 'Mrs. Omale P. O.',
        credentials: 'Hospital Administration',
        title_or_role: 'Director of Administration & Personnel',
        organization: 'Royal Eye Hospital & Medical Centre',
        email: 'enquiry@royaleyehospital.com',
        phone: '+234 813 883 2696',
        location: 'Lifecamp Flagship HQ, Abuja',
        specialty: 'Hospital Operations, Clinical Staffing, Patient Experience Standards & HMO Institutional Coordination',
        avatar_url: 'media/real/mrs-omale.jpg'
      },
      {
        id: 'anibe-inedu',
        entry_type: 'staff',
        name: 'Anibe Inedu',
        credentials: 'Hospital Finance',
        title_or_role: 'Hospital Accountant & Billing Lead',
        organization: 'Royal Eye Hospital & Medical Centre',
        email: 'enquiry@royaleyehospital.com',
        phone: '0807 710 6192',
        location: 'Accounts & HMO Billing Desk, Lifecamp, Abuja',
        specialty: 'Patient Billing, Corporate Pro-Forma Invoices, NHIS / HMO Claims Reconciliation & Cashless Settlement',
        avatar_url: 'media/real/anibe-inedu.jpg'
      },
      {
        id: 'barr-paul-omale',
        entry_type: 'leadership',
        name: 'Barrister Paul Omale (ESQ)',
        credentials: 'LL.B, BL',
        title_or_role: 'Legal Adviser & Healthcare Compliance Counsel',
        organization: 'Royal Eye Hospital & Medical Centre',
        email: 'enquiry@royaleyehospital.com',
        phone: '+234 813 883 2696',
        location: 'Abuja FCT',
        specialty: 'Healthcare Regulatory Compliance, FCTA Medical Establishment Law, Corporate HMO Contracts & Patient Rights',
        avatar_url: 'media/real/clinic-photo-4.jpg'
      },
      {
        id: 'nursing-clinical-team',
        entry_type: 'staff',
        name: 'Royal Eye Theatre, Optometry & Nursing Team',
        credentials: 'RN · Ophthalmic Nurses · Optometrists · Lab Scientists',
        title_or_role: 'Multidisciplinary Clinical Care & Surgical Support Team',
        organization: 'Royal Eye Hospital & Medical Centre',
        email: 'enquiry@royaleyehospital.com',
        phone: '0701 160 6064',
        location: 'Lifecamp / Jabi Flagship Complex, Abuja',
        specialty: 'Pre-Op & Post-Op Cataract Care, Optical Dispensing, Dental Assistance, Pediatric Nursing, Ultrasound & Laboratory Diagnostics',
        avatar_url: 'media/real/staff-team.jpg'
      }
    ],

    /* ── 10. ACCREDITED NHIS & HMO PARTNERS ───────────────────────────────── */
    hmos: [
      { no: '01', name: 'NHIA / NHIS (National Health Insurance Authority)' },
      { no: '02', name: 'Hygeia HMO' },
      { no: '03', name: 'Zenith Carex / Zenith Bank Medical' },
      { no: '04', name: 'IHMS (International Health Management Services)' },
      { no: '05', name: 'Defence Health Maintenance Limited (DHML)' },
      { no: '06', name: 'Songhai Health Trust HMO' },
      { no: '07', name: 'FBN (FirstBank) Medical Retainership' },
      { no: '08', name: 'Fidelity Bank Staff Medical Scheme' },
      { no: '09', name: 'AXA Mansard Health' },
      { no: '10', name: 'Reliance HMO' },
      { no: '11', name: 'Leadway Health HMO' },
      { no: '12', name: 'Total Health Trust (THT)' },
      { no: '13', name: 'Clearline International HMO' },
      { no: '14', name: 'Avon Healthcare HMO' },
      { no: '15', name: 'Redcare Health Services HMO' },
      { no: '16', name: 'MetroHealth HMO' },
      { no: '17', name: 'Novo Health Africa' },
      { no: '18', name: 'Bastion Health HMO' },
      { no: '19', name: 'AIICO Multishield HMO' },
      { no: '20', name: 'Hallmark HMO' },
      { no: '21', name: 'Mediplan Healthcare' },
      { no: '22', name: 'Integrated Healthcare Limited (IHL)' },
      { no: '23', name: 'Princeton Health Group' },
      { no: '24', name: 'Corporate & NGO Direct Retainership' }
    ],

    /* ── 11. PATIENT REVIEWS (Verified from Royal Eye Hospital) ───────────── */
    testimonials: [
      {
        quote: 'Both pre-op, surgery and aftercare were faultless. I am thrilled with the result and would recommend the procedure and surgeon to anyone in Abuja.',
        author: 'Kellis James',
        role: 'Ophthalmic Surgery Patient · Abuja'
      },
      {
        quote: 'Very happy with my experience with Royal Eye Hospital and the Management Staff. Very professional throughout all visits and always felt comfortable. Treatments went very well.',
        author: 'Osa Era',
        role: 'Verified Hospital Patient'
      },
      {
        quote: 'This medical center has one of the best facilities I have used and their doctors are well trained and quite informed on current developments in the medical field.',
        author: 'Philip Onyeador',
        role: 'Multi-Specialty Clinic Patient · Abuja'
      },
      {
        quote: 'Thank you so much for all your help and guidance. Your knowledge and expertise have been invaluable. Both myself and my family are enormously grateful for this life-changing procedure.',
        author: 'The Jonas Family',
        role: 'Family Vision Care · FCT Abuja'
      }
    ],

    /* ── 12. OPTICAL BOUTIQUE, DIAGNOSTIC PACKAGES & EYE CARE CATALOG ─────── */
    /* Clean standalone catalog tailored 100% to Royal Eye Hospital & Medical Centre */
    catalog: [
      {
        id: 101, sn: 1, sku: 'REH-DIAG-OCT',
        description: 'Canon Spectral-Domain OCT Retinal & Macular Scan Package',
        brand: 'Royal Eye Diagnostics', category: 'diagnostics',
        quantity: 25, unit_price: 45000, featured: true, allow_backorder: true, backorder_lead_time: 'Same-Day Slot',
        image_url: 'media/reh-oct-suite.jpg',
        short_desc: 'High-resolution cross-sectional macular & optic nerve fiber layer imaging on our fully automated Canon Spectral-Domain OCT.'
      },
      {
        id: 102, sn: 2, sku: 'REH-DIAG-COMP',
        description: 'Executive Comprehensive Eye Checkup & Digital Refraction',
        brand: 'Royal Eye Ophthalmology', category: 'diagnostics',
        quantity: 40, unit_price: 25000, featured: true, allow_backorder: true, backorder_lead_time: 'Same-Day Slot',
        image_url: 'media/real/clinic-photo-3.jpg',
        short_desc: 'Full slit-lamp biomicroscopy, digital refraction, IOP glaucoma pressure check, color vision, and specialist doctor consultation.'
      },
      {
        id: 103, sn: 3, sku: 'REH-DIAG-GLAUC',
        description: 'Complete Glaucoma & Diabetic Retina Screening Bundle',
        brand: 'Royal Eye Diagnostics', category: 'diagnostics',
        quantity: 30, unit_price: 65000, featured: true, allow_backorder: true, backorder_lead_time: 'Same-Day Slot',
        image_url: 'media/reh-oct-suite.jpg',
        short_desc: 'Combines Canon OCT, Central Visual Field Perimetry, Pachymetry/IOP, and Retinal Fundus Photography (FAF) with MD review.'
      },
      {
        id: 104, sn: 4, sku: 'REH-DIAG-ABSCAN',
        description: 'Ocular A-Scan & B-Scan Ultrasound + IOL Biometry',
        brand: 'Royal Eye Diagnostics', category: 'diagnostics',
        quantity: 20, unit_price: 35000, featured: false, allow_backorder: true, backorder_lead_time: 'Same-Day Slot',
        image_url: 'media/real/clinic-photo-3.jpg',
        short_desc: 'Essential pre-cataract axial length measurement and posterior-segment ocular ultrasound imaging.'
      },
      {
        id: 105, sn: 5, sku: 'REH-SURG-PHACO',
        description: 'Phaco-Laser Cataract Surgical Assessment & Foldable IOL Plan',
        brand: 'Royal Eye Surgery', category: 'surgical_care',
        quantity: 15, unit_price: 85000, featured: true, allow_backorder: true, backorder_lead_time: '24–48 Hours',
        image_url: 'media/real/surgery-theatre.jpg',
        short_desc: 'Complete pre-operative cataract surgical workup, biometry, foldable lens selection, and surgical theater reservation with Dr. Omale Charles.'
      },
      {
        id: 106, sn: 6, sku: 'REH-SURG-HFDS',
        description: 'Laser Glaucoma (HFDS) & Trabeculectomy Specialist Consultation',
        brand: 'Royal Eye Laser Wing', category: 'surgical_care',
        quantity: 12, unit_price: 55000, featured: false, allow_backorder: true, backorder_lead_time: 'Scheduled Clinic',
        image_url: 'media/real/surgery-theatre.jpg',
        short_desc: 'Targeted glaucoma laser & surgical evaluation with our ophthalmology and laser specialist team.'
      },
      {
        id: 107, sn: 7, sku: 'REH-MED-EXEC',
        description: 'Royal Full-Body Executive Wellness (Eye + Dental + Cardiac + Lab)',
        brand: 'Royal Medical Centre', category: 'general_medical',
        quantity: 20, unit_price: 120000, featured: true, allow_backorder: true, backorder_lead_time: 'Next Business Day',
        image_url: 'media/real/clinic-photo-4.jpg',
        short_desc: 'All-in-one Abuja hospital wellness check combining Ophthalmology, Dental Scaling, ECG/Cardiology, Ultrasound, and Full Blood Panel.'
      },
      {
        id: 108, sn: 8, sku: 'REH-MED-DENTAL',
        description: 'Dental Clinic Consultation, Scaling & Polishing Package',
        brand: 'Royal Dental Clinic', category: 'general_medical',
        quantity: 30, unit_price: 35000, featured: false, allow_backorder: true, backorder_lead_time: 'Same-Day Slot',
        image_url: 'media/real/clinic-photo-4.jpg',
        short_desc: 'Professional dental checkup, ultrasonic scaling, stain polishing, and preventive oral hygiene care at Lifecamp HQ.'
      },
      {
        id: 109, sn: 9, sku: 'REH-MED-PAED',
        description: 'Paediatric Vision & Child Wellness Screening Package',
        brand: 'Royal Paediatric Clinic', category: 'general_medical',
        quantity: 25, unit_price: 30000, featured: false, allow_backorder: true, backorder_lead_time: 'Same-Day Slot',
        image_url: 'media/real/outreach-1.jpg',
        short_desc: 'Child-friendly cycloplegic refraction, squint/amblyopia check, and general pediatric wellness evaluation.'
      },
      {
        id: 110, sn: 10, sku: 'REH-OPT-01',
        description: 'Royal Titanium Rimless Executive Frame + Anti-Blue Lens',
        brand: 'Royal Optical Boutique', category: 'optical_frames',
        quantity: 14, unit_price: 78000, featured: true, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-01-titanium-rimless.jpg',
        short_desc: 'Featherweight beta-titanium rimless executive eyewear custom-glazed with blue-light & anti-reflective prescription lenses.'
      },
      {
        id: 111, sn: 11, sku: 'REH-OPT-02',
        description: 'Abuja Heritage Tortoise Acetate Designer Frame',
        brand: 'Royal Optical Boutique', category: 'optical_frames',
        quantity: 18, unit_price: 54000, featured: true, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-02-tortoise-acetate.jpg',
        short_desc: 'Hand-finished Italian-style cellulose acetate frame ideal for single-vision, photochromic, or progressive lenses.'
      },
      {
        id: 112, sn: 12, sku: 'REH-OPT-03',
        description: 'Precision Gunmetal Progressive Varifocal Eyewear Set',
        brand: 'Royal Optical Boutique', category: 'optical_frames',
        quantity: 11, unit_price: 92000, featured: false, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-03-progressive-gunmetal.jpg',
        short_desc: 'Balanced stainless gunmetal frame paired with seamless distance-to-reading digital progressive lenses.'
      },
      {
        id: 113, sn: 13, sku: 'REH-OPT-04',
        description: 'Sovereign Gold Aviator UV400 Photochromic Frame',
        brand: 'Royal Optical Boutique', category: 'optical_frames',
        quantity: 16, unit_price: 68000, featured: false, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-04-gold-aviator.jpg',
        short_desc: 'Brushed gold alloy aviator fitted with fast-transition sun-darkening lenses built for bright Abuja daylight.'
      },
      {
        id: 114, sn: 14, sku: 'REH-OPT-05',
        description: 'Junior Flex-Guard Kids Impact-Safe Frame (Blue)',
        brand: 'Royal Paediatric Optical', category: 'optical_frames',
        quantity: 22, unit_price: 38000, featured: false, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-05-kids-flex-blue.jpg',
        short_desc: 'Bendable TR90 hypoallergenic kids frame with shatter-resistant polycarbonate UV400 school lenses.'
      },
      {
        id: 115, sn: 15, sku: 'REH-OPT-06',
        description: 'Obsidian Carbon-Fiber Sport & Computer Shield Frame',
        brand: 'Royal Optical Boutique', category: 'optical_frames',
        quantity: 12, unit_price: 74000, featured: false, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-06-obsidian-carbon.jpg',
        short_desc: 'Matte carbon-fiber architecture engineered for all-day digital screen comfort and high-contrast night driving.'
      },
      {
        id: 116, sn: 16, sku: 'REH-OPT-07',
        description: 'Rose-Gold Cat-Eye Couture Prescription Frame',
        brand: 'Royal Optical Boutique', category: 'optical_frames',
        quantity: 15, unit_price: 62000, featured: false, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-07-rosegold-cateye.jpg',
        short_desc: 'Refined rose-gold wire silhouette with crystal nose pads and smudge-resistant oleophobic coating.'
      },
      {
        id: 117, sn: 17, sku: 'REH-OPT-08',
        description: 'Comfort-View Senior Reading & Low-Vision Magnifier Set',
        brand: 'Royal Low-Vision Clinic', category: 'optical_frames',
        quantity: 19, unit_price: 44000, featured: false, allow_backorder: true, backorder_lead_time: '3–5 Days',
        image_url: 'media/frames/frame-08-senior-amber-reader.jpg',
        short_desc: 'Warm amber contrast-enhancing readers designed for post-cataract clarity and comfortable extended reading.'
      },
      {
        id: 118, sn: 18, sku: 'REH-CARE-DRYEYE',
        description: 'Preservative-Free Dry Eye & Computer Strain Relief Kit',
        brand: 'Royal Eye Pharmacy', category: 'eye_pharmacy',
        quantity: 45, unit_price: 18500, featured: false, allow_backorder: true, backorder_lead_time: 'In Stock',
        image_url: 'media/reh-optical-gallery.jpg',
        short_desc: 'Ophthalmologist-curated sodium hyaluronate lubricating drops, warm lid compress mask, and eyelid hygiene wipes.'
      },
      {
        id: 119, sn: 19, sku: 'REH-CARE-CLENS',
        description: 'Soft Breathable Prescription Contact Lens Fitting + 3-Month Pack',
        brand: 'Royal Contact Lens Clinic', category: 'eye_pharmacy',
        quantity: 28, unit_price: 42000, featured: false, allow_backorder: true, backorder_lead_time: '2–3 Days',
        image_url: 'media/reh-optical-gallery.jpg',
        short_desc: 'Clinical corneal curvature fitting, silicone-hydrogel oxygen-rich lenses, sterile multipurpose solution, and follow-up check.'
      },
      {
        id: 120, sn: 20, sku: 'REH-CARE-POSTOP',
        description: 'Post-Cataract Recovery Shield & UV Protective Care Kit',
        brand: 'Royal Eye Pharmacy', category: 'eye_pharmacy',
        quantity: 35, unit_price: 22000, featured: false, allow_backorder: true, backorder_lead_time: 'In Stock',
        image_url: 'media/real/outreach-2.jpg',
        short_desc: 'Wrap-around UV400 post-surgery wrapovers, sterile sleep eye shield, and written medication dosing schedule.'
      }
    ],

    /* ── 13. VISION AI 3-APP SUITE BRANDING (Consumed by vision-ai/*) ─────── */
    visionAi: {
      suiteName: 'Royal Eye Vision AI Suite',
      suiteTagline: 'AI-Powered Eye Screening, Clinical EMR & Partner Ophthalmology Platform — Built for Royal Eye Hospital & Medical Centre, Abuja',
      patientAppName: 'Royal Eye Care — Patient AI',
      clinicAppName: 'Royal Eye Hospital — Clinic OS',
      partnerAppName: 'Royal Eye AI — Partner Clinic Pro',
      version: 'v2.0',
      flagshipCampus: 'Lifecamp / Jabi Flagship Complex, Abuja'
    }
  };

  global.TENANT_CONFIG = TENANT_CONFIG;

  /* Automatically inject tenant theme palette into CSS custom properties */
  if (typeof document !== 'undefined' && TENANT_CONFIG.theme) {
    const r = document.documentElement;
    const t = TENANT_CONFIG.theme;
    r.style.setProperty('--reh-primary', t.primary);
    r.style.setProperty('--reh-primary-dark', t.primaryDark);
    r.style.setProperty('--reh-primary-soft', t.primarySoft);
    r.style.setProperty('--reh-accent', t.accent);
    r.style.setProperty('--reh-accent-dark', t.accentDark);
    r.style.setProperty('--reh-accent-soft', t.accentSoft);
    r.style.setProperty('--reh-gold', t.gold);
    r.style.setProperty('--reh-navy', t.navy);
    r.style.setProperty('--reh-surface', t.surface);
  }
})(typeof window !== 'undefined' ? window : globalThis);
