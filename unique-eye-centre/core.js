/* ==========================================================================
   UNIQUE EYE CENTRE LIMITED — Unified CMS, Store, RBAC, Calendar & Shell Core
   Version 3.0 — Powers all 10 standalone pages + Live Admin CMS & Inventory
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'uec_platform_cms_v3';
  const CART_KEY = 'uec_platform_cart_v3';
  const CURR_KEY = 'uec_platform_curr_v3';
  const SESSION_KEY = 'uec_admin_session_v3';

  const CURRENCY_RATES = {
    NGN: { symbol: '₦', code: 'NGN', rateFromNgn: 1, locale: 'en-NG' },
    USD: { symbol: '$', code: 'USD', rateFromNgn: 1 / 1540, locale: 'en-US' },
    GBP: { symbol: '£', code: 'GBP', rateFromNgn: 1 / 1960, locale: 'en-GB' },
    EUR: { symbol: '€', code: 'EUR', rateFromNgn: 1 / 1680, locale: 'de-DE' }
  };

  const DEFAULT_DATA = {
    site: {
      companyName: 'Unique Eye Centre Limited',
      shortBrand: 'Unique Eye',
      estYear: '1987',
      tagline: '...Your Vision, Our Priority',
      subTagline: 'Medical and Optical Supplies Ltd.',
      mdName: 'Dr. Joe Owie, MD',
      hqAddress: 'Suite 101, Edo House (Edo State Liaison Office), Plot 1225, Ahmadu Bello Way / Bishop Oluwole St., Victoria Island, Lagos 106104',
      hoursWeekday: '8:30 AM – 5:30 PM',
      hoursSaturday: '9:30 AM – 3:30 PM',
      hoursSunday: 'Closed (Online Store Open 24/7)',
      primaryPhone: '0803 346 6876',
      frontDeskPhone: '0805 619 9083',
      whatsappNumber: '2348033466876',
      extraPhones: ['0805 619 9083', '0805 619 9070', '0805 619 9072', '0805 619 9077', '0805 619 9086', '0805 619 9078'],
      contactDirectory: [
        { label: 'Front Desk / Retail', phone: '0805 619 9083', category: 'desk', primary: true },
        { label: 'MD — Unique Eye Centre Ltd.', phone: '0803 346 6876', category: 'executive', primary: true },
        { label: 'Marketing', phone: '0805 619 9086', category: 'marketing' },
        { label: 'Marketing', phone: '0805 619 9078', category: 'marketing' },
        { label: 'Fola Agoro Branch', phone: '0805 619 9070', category: 'branch' },
        { label: 'Shomolu Branch', phone: '0805 619 9072', category: 'branch' },
        { label: 'Ajah Branch', phone: '0805 619 9077', category: 'branch' }
      ],
      email: 'uniqueeyecustomerservice@gmail.com',
      ratingText: '4.2 / 5.0',
      facebookUrl: 'https://www.facebook.com/p/Unique-Eye-Centre-Ltd-100075623210430/',
      instagramUrl: 'https://www.instagram.com/uniqueeyecentrecares/reels/',
      linkedinUrl: 'https://ng.linkedin.com/company/unique-eye-centre-ltd',
      mapsUrl: 'https://maps.google.com/?q=Suite+101+Edo+House+Ahmadu+Bello+Way+Victoria+Island+Lagos',
      logoImg: 'media/uec-logo.svg',
      teamImg: 'media/team-unique-eye.jpg',
      outreachImg: 'media/outreach-iccoba-2026.jpg',
      flyer1Img: 'media/catalog-equipment-1.jpg',
      flyer2Img: 'media/catalog-equipment-2.jpg',
      announcementMarquee: [
        'UNIQUE EYE CENTRE LIMITED · EST. 1987 (39+ YEARS)',
        'MAJOR AUTHORIZED DISTRIBUTOR FOR KEELER (UK)',
        'HEINE · WELCH ALLYN · ICARE · VOLK · CANON · SONOMED · GRAFTON OPTICAL · G-MEDICS · SUN KINGDOM',
        'MULTI-STATE BRANCHES: VICTORIA ISLAND HQ · FOLA AGORO · SHOMOLU · AJAH · PALM GROOVE · GARKI ABUJA',
        'NATIONWIDE DOORSTEP DELIVERY ACROSS ALL 36 STATES + FCT',
        'GUARANTEED BIOMEDICAL REPAIRS, CALIBRATION & TURNKEY CLINIC SETUP'
      ],
      heroSlides: [
        {
          eyebrow: 'Est. 1987 · Nearly 40 Years · Led by Dr. Joe Owie, MD',
          title: 'Ophthalmic Precision. Trusted Nationwide Since 1987.',
          highlight: 'Trusted Nationwide',
          highlightClass: 'hl-crimson',
          lead: 'Nigeria’s premier major distributor of world-leading ophthalmic diagnostic equipment, clinical consumables, nationwide biomedical repairs & turnkey practice setup—serving eye hospitals, optometrists, and patients across multiple states.',
          img: 'media/hero-showroom.jpg',
          cta1Text: '✦ Explore Online Shop →',
          cta1Href: 'shop.html',
          cta2Text: 'Book Appointment / Demo',
          cta2Href: 'book.html',
          pillLabel: 'Est. 1987 Flagship'
        },
        {
          eyebrow: 'Official Authorized Distribution · 100% Genuine OEM Serials',
          title: 'Major Distributor for Keeler, Heine, Welch Allyn & iCare.',
          highlight: 'Keeler, Heine,',
          highlightClass: 'hl-sky',
          lead: 'Direct factory-authenticated UK, German, US, Finnish & Japanese ophthalmic engineering—including Keeler slit lamps & ophthalmoscopes, iCare tonometers, Volk lenses, Canon fundus cameras, and Sonomed pachymeters.',
          img: 'media/equip-diagnostics.jpg',
          cta1Text: 'Explore Keeler & Partner Brands →',
          cta1Href: 'oems.html',
          cta2Text: 'Shop Diagnostic Instruments',
          cta2Href: 'shop.html?brand=Keeler',
          pillLabel: 'Major Keeler & OEMs'
        },
        {
          eyebrow: 'Multi-State Presence · Victoria Island HQ · Fola Agoro · Shomolu · Ajah · Palm Groove · Garki Abuja',
          title: 'Multi-State Branches. Turnkey Clinic Setup & Repairs.',
          highlight: 'Turnkey Clinic Setup',
          highlightClass: 'hl-emerald',
          lead: 'Equipping new optometry practices, teaching hospitals, and eye institutes across Lagos, Abuja FCT, Edo, Rivers, Oyo, Enugu & all 36 states—backed by certified after-sales biomedical engineers and operator training.',
          img: 'media/equip-imaging.jpg',
          cta1Text: 'Explore Multi-State Branches →',
          cta1Href: 'branches.html',
          cta2Text: 'Schedule Calibration / Setup',
          cta2Href: 'book.html?type=biomed',
          pillLabel: 'Multi-State & Repairs'
        },
        {
          eyebrow: '...Your Vision, Our Priority · Clear Vision, Better Life',
          title: 'Clinical Eye Care, Bespoke Optical & Vision Outreach.',
          highlight: 'Bespoke Optical',
          highlightClass: 'hl-gold',
          lead: 'Comprehensive glaucoma & retinal eye checkups, designer titanium frames with blue-light anti-glare lenses, AREDS2 ocular supplements, and landmark CSR vision outreaches across Nigeria.',
          img: 'media/optical-boutique.jpg',
          cta1Text: 'Book Medical Eye Checkup →',
          cta1Href: 'book.html?type=eye-exam',
          cta2Text: 'Team & CSR Outreach',
          cta2Href: 'outreach.html',
          pillLabel: 'Optical & Clinical Care'
        }
      ]
    },

    _directoryVer: 2,

    branches: [
      {
        id: 'vi-hq',
        name: 'Victoria Island Flagship HQ',
        state: 'Lagos State',
        tag: '★ Flagship Headquarters',
        isHq: true,
        address: 'Suite 101, Edo House (Edo State Liaison Office), Plot 1225, Ahmadu Bello Way / Bishop Oluwole St., Victoria Island, Lagos 106104',
        phone: '0805 619 9083 (Front Desk / Retail) · 0803 346 6876 (MD)',
        directPhones: [
          { label: 'Front Desk / Retail', phone: '0805 619 9083' },
          { label: 'Marketing', phone: '0805 619 9086' },
          { label: 'Marketing', phone: '0805 619 9078' },
          { label: 'MD — Unique Eye Centre Ltd.', phone: '0803 346 6876' }
        ],
        hours: 'Mon–Fri 8:30 AM – 5:30 PM · Sat 9:30 AM – 3:30 PM',
        services: ['Ophthalmic Equipment Showroom & Front Desk Retail', 'Keeler & OEM Institutional & Marketing Desk', 'Optical Dispensing & Clinical Eye Checkup', 'Biomedical Repair & Calibration Lab'],
        deliveryBaseNgn: 0
      },
      {
        id: 'fola-agoro',
        name: 'Fola Agoro Branch',
        state: 'Lagos Mainland',
        tag: 'Lagos Mainland Branch',
        isHq: false,
        address: 'Fola Agoro, Shomolu / Yaba Axis, Lagos Mainland (Appointments recommended — call branch line directly)',
        phone: '0805 619 9070',
        directPhones: [
          { label: 'Fola Agoro Branch', phone: '0805 619 9070' }
        ],
        hours: 'Mon–Fri 8:30 AM – 5:30 PM · Sat 9:30 AM – 3:30 PM',
        services: ['Clinical Eye Checkups & Glaucoma Screening', 'Optical Frames, Prescription Lenses & Eye Supplements', 'Mainland Retail & Consumables Dispensing', 'Instrument Drop-Off & Patient Support'],
        deliveryBaseNgn: 7500
      },
      {
        id: 'shomolu',
        name: 'Shomolu Branch',
        state: 'Lagos Mainland',
        tag: 'Lagos Mainland Branch',
        isHq: false,
        address: 'Shomolu Commercial Axis, Lagos Mainland (Appointments recommended — call branch line directly)',
        phone: '0805 619 9072',
        directPhones: [
          { label: 'Shomolu Branch', phone: '0805 619 9072' }
        ],
        hours: 'Mon–Fri 8:30 AM – 5:30 PM · Sat 9:30 AM – 3:30 PM',
        services: ['Comprehensive Eye Exams & Vision Screening', 'Optical Boutique, Designer Frames & Supplements', 'Mainland Consumables Pickup', 'Equipment Servicing Drop-Off'],
        deliveryBaseNgn: 7500
      },
      {
        id: 'ajah-lagos',
        name: 'Ajah Branch',
        state: 'Lagos Island / Lekki–Epe Axis',
        tag: 'Lekki–Epe Branch',
        isHq: false,
        address: 'Ajah / Lekki-Epe Expressway Axis, Lagos State (Call branch line ahead to confirm stock or clinic slot)',
        phone: '0805 619 9077',
        directPhones: [
          { label: 'Ajah Branch', phone: '0805 619 9077' }
        ],
        hours: 'Mon–Fri 9:00 AM – 5:30 PM · Sat 10:00 AM – 3:00 PM',
        services: ['Fast Island & Lekki–Epe Consumables Dispatch', 'Optical Boutique, Frames & Eye Supplements', 'Clinical Vision Screening Appointments'],
        deliveryBaseNgn: 7500
      },
      {
        id: 'palmgroove',
        name: 'Palm Groove Branch',
        state: 'Lagos Mainland',
        tag: 'Lagos Mainland Hub',
        isHq: false,
        address: 'Palm Groove / Ikorodu Road Axis, Lagos Mainland (Appointments recommended)',
        phone: '0805 619 9083 (Front Desk) · 0805 619 9072 (Shomolu Axis)',
        directPhones: [
          { label: 'Front Desk / Retail', phone: '0805 619 9083' },
          { label: 'Shomolu Axis', phone: '0805 619 9072' }
        ],
        hours: 'Mon–Fri 8:30 AM – 5:30 PM · Sat 9:30 AM – 3:30 PM',
        services: ['Mainland Consumables Pickup', 'Optical Frames & Lenses', 'Clinical Eye Checkups', 'Instrument Drop-Off for Servicing'],
        deliveryBaseNgn: 7500
      },
      {
        id: 'garki-abuja',
        name: 'Garki Regional Branch',
        state: 'Abuja (FCT)',
        tag: 'Federal Capital Hub',
        isHq: false,
        address: 'Garki Commercial District, Abuja, Federal Capital Territory (Call Marketing or Regional Desk ahead)',
        phone: '0805 619 9086 / 0805 619 9078 (Marketing) · 0808 552 6370',
        directPhones: [
          { label: 'Marketing', phone: '0805 619 9086' },
          { label: 'Marketing', phone: '0805 619 9078' },
          { label: 'Regional Desk', phone: '0808 552 6370' }
        ],
        hours: 'Mon–Fri 8:30 AM – 5:00 PM · Sat 10:00 AM – 3:00 PM',
        services: ['Federal Hospital & Ministry LPO Desk', 'Northern & North-Central Distribution', 'Equipment Demonstrations', 'Optical & Clinical Consultations'],
        deliveryBaseNgn: 18000
      }
    ],

    payments: {
      paystack: {
        enabled: true,
        label: 'Paystack (Nigeria — Cards, Bank Transfer, USSD, Apple Pay)',
        publicKey: 'Live Merchant Rail Ready',
        mode: 'Live Merchant Checkout',
        currencies: 'NGN · USD'
      },
      flutterwave: {
        enabled: true,
        label: 'Flutterwave (Nigeria & Pan-African Cards, Transfer, Barter)',
        publicKey: 'Live Merchant Rail Ready',
        mode: 'Live Merchant Checkout',
        currencies: 'NGN · USD · GBP · EUR'
      },
      opayTransfer: {
        enabled: true,
        label: 'Instant NIBSS / OPay / Corporate Bank Transfer',
        bankName: 'Corporate Bank Desk (Confirmed on Official Pro-Forma)',
        accountName: 'Unique Eye Centre Limited',
        accountNumber: 'Issued on Stamped Pro-Forma Invoice',
        usdSwift: 'Domiciliary USD Wire Available on Institutional Invoice'
      },
      paypal: {
        enabled: true,
        label: 'PayPal Global Express (USD · GBP · EUR)',
        clientId: 'PayPal Verified Business',
        merchantEmail: 'uniqueeyecustomerservice@gmail.com'
      },
      stripe: {
        enabled: true,
        label: 'Stripe International Cards, Apple Pay & Google Pay',
        publishableKey: 'Stripe 3D-Secure Enabled'
      },
      proformaLpo: {
        enabled: true,
        label: 'Hospital / Clinic Stamped Pro-Forma Invoice & LPO'
      },
      showroomPickup: {
        enabled: true,
        label: 'Pay on Pickup (POS Card / Cash at Victoria Island HQ)'
      },
      promoCodes: {
        HOSPITAL10: 10,
        KEELER5: 5,
        CLINIC2026: 8,
        UNIQUEVIP: 12
      }
    },

    products: [
      {
        id: 'keeler-psl-portable-slit-lamp',
        sku: 'UEC-KLR-PSL01',
        name: 'Keeler PSL Classic Portable Handheld Slit Lamp',
        brand: 'Keeler',
        cat: 'diagnostics',
        catLabel: 'Diagnostic Instruments',
        badge: '★ Keeler Major Partner',
        badgeClass: 'crimson',
        priceNgn: 4850000,
        priceUsd: 3150,
        stock: 9,
        lowStockAt: 3,
        active: true,
        featured: true,
        unit: 'With Charging Base & Case',
        img: 'media/equip-diagnostics.jpg',
        desc: 'Machined aluminum UK-engineered handheld slit lamp from Keeler—ideal for ward rounds, pediatric screening, elderly domiciliary care, and multi-state vision outreaches.',
        specs: ['10× and 16× crisp British optical magnification', 'Precision-machined aluminum chassis built for clinical longevity', '1 mm square illumination patch for anterior chamber flare grading', 'Direct Keeler warranty, rechargeable lithium handle & carry case']
      },
      {
        id: 'slit-lamp-digital-5step',
        sku: 'UEC-GRF-SL500',
        name: 'Digital 5-Step LED Clinical Slit Lamp Biomicroscope',
        brand: 'Grafton Optical',
        cat: 'diagnostics',
        catLabel: 'Diagnostic Instruments',
        badge: 'Flagship Best-Seller',
        badgeClass: 'crimson',
        priceNgn: 5400000,
        priceUsd: 3500,
        stock: 6,
        lowStockAt: 2,
        active: true,
        featured: true,
        unit: 'Complete Unit + Table',
        img: 'media/hero-showroom.jpg',
        desc: 'High-resolution Galilean 5-step drum magnification (6×–40×) LED slit lamp with crisp coaxial illumination, yellow barrier filter, and applanation tonometer mount.',
        specs: ['5-step Galilean optical drum (6×, 10×, 16×, 25×, 40×)', 'Cool high-CRI LED illumination with 50,000-hr service life', 'Optional digital imaging beam splitter & camera adapter', 'Includes installation, calibration & 12-month servicing guarantee']
      },
      {
        id: 'icare-ic100-tonometer',
        sku: 'UEC-ICR-100',
        name: 'iCare IC100 Rebound Tonometer (Zero-Drop IOP)',
        brand: 'iCare',
        cat: 'diagnostics',
        catLabel: 'Diagnostic Instruments',
        badge: 'Top Clinical Demand',
        badgeClass: 'emerald',
        priceNgn: 3950000,
        priceUsd: 2560,
        stock: 11,
        lowStockAt: 3,
        active: true,
        featured: true,
        unit: 'Device + 100 Sterile Probes',
        img: 'media/equip-diagnostics.jpg',
        desc: 'Fast, painless intraocular pressure (IOP) screening requiring zero anesthetic drops or air puffs—trusted for glaucoma screening across all ages.',
        specs: ['Patented iCare rebound technology — no corneal anesthesia required', 'iCare AMS intelligent positioning light indicator', 'Instant digital display with 6-measurement automatic average', 'Includes starter box of 100 single-use disposable probes']
      },
      {
        id: 'heine-beta200-diag-set',
        sku: 'UEC-HNE-B200',
        name: 'Heine BETA 200 LED Retinoscope & Ophthalmoscope Set',
        brand: 'Heine',
        cat: 'diagnostics',
        catLabel: 'Diagnostic Instruments',
        badge: 'German Optics',
        badgeClass: '',
        priceNgn: 1480000,
        priceUsd: 960,
        stock: 14,
        lowStockAt: 4,
        active: true,
        featured: true,
        unit: 'Dual-Head Diagnostic Kit',
        img: 'media/equip-diagnostics.jpg',
        desc: 'Dustproof aluminum-framed German diagnostic duo featuring Heine ParaStop streak retinoscope and BETA 200 LED ophthalmoscope with rechargeable handle.',
        specs: ['Aspherical optical system eliminates corneal and iris reflexes', 'ParaStop precise parallel beam control for fast cylinder axis detection', 'Maintenance-free LEDHQ illumination (CRI > 97)', 'USB-C rechargeable BETA4 handle & hard clinical case']
      },
      {
        id: 'welch-allyn-panoptic-kit',
        sku: 'UEC-WAL-PO20',
        name: 'Welch Allyn PanOptic Plus LED Ophthalmoscope Kit',
        brand: 'Welch Allyn',
        cat: 'diagnostics',
        catLabel: 'Diagnostic Instruments',
        badge: 'Wide-View Optics',
        badgeClass: '',
        priceNgn: 1250000,
        priceUsd: 810,
        stock: 12,
        lowStockAt: 3,
        active: true,
        featured: false,
        unit: 'Head + Lithium Handle',
        img: 'media/equip-diagnostics.jpg',
        desc: 'Delivers up to 20× larger viewing area of the fundus than standard ophthalmoscopes, speeding up diabetic retinopathy and optic disc exams.',
        specs: ['Quick Eye alignment lights direct patient gaze effortlessly', 'Long-life SureColor LED lamp with consistent color temperature', 'Compatible with smartphone digital retinal capture adapter', 'Supplied with rechargeable lithium-ion power handle']
      },
      {
        id: 'canon-cr10-fundus-camera',
        sku: 'UEC-CNN-CR10',
        name: 'Canon CR-10 Non-Mydriatic Digital Retinal Fundus Camera',
        brand: 'Canon',
        cat: 'imaging',
        catLabel: 'Imaging & Refraction',
        badge: 'Hospital Flagship',
        badgeClass: 'gold',
        priceNgn: 16800000,
        priceUsd: 10900,
        stock: 3,
        lowStockAt: 2,
        active: true,
        featured: true,
        unit: 'Camera + Capture Software',
        img: 'media/equip-imaging.jpg',
        desc: 'Ultra-sharp 45° non-mydriatic retinal photography with low-flash patient comfort, automated alignment guidance, and seamless DICOM clinical reporting.',
        specs: ['45° field of view capturing macula & optic nerve in one frame', 'Small-pupil mode down to 3.3 mm without pharmacological dilation', 'High-resolution EOS digital sensor & anterior segment mode', 'Includes on-site installation & operator workflow training']
      },
      {
        id: 'sonomed-pacscan-pachymeter',
        sku: 'UEC-SNM-PS300',
        name: 'Sonomed Escalon PacScan Plus A-Scan & Pachymeter',
        brand: 'Sonomed',
        cat: 'imaging',
        catLabel: 'Imaging & Refraction',
        badge: 'Surgical Essential',
        badgeClass: 'crimson',
        priceNgn: 6200000,
        priceUsd: 4020,
        stock: 4,
        lowStockAt: 2,
        active: true,
        featured: true,
        unit: 'Main Console + Probes',
        img: 'media/equip-imaging.jpg',
        desc: 'High-precision ophthalmic ultrasound biometer and corneal pachymeter with built-in IOL power calculation formulas for cataract & glaucoma practices.',
        specs: ['Dual A-Scan axial length biometry + 20 MHz corneal pachymetry', 'Built-in modern IOL formulas (SRK/T, Hoffer Q, Holladay, Haigis)', 'IOP correction calculation based on central corneal thickness', 'Touchscreen clinical display with thermal/PDF patient export']
      },
      {
        id: 'sun-kingdom-ark-pro',
        sku: 'UEC-SNK-ARK8',
        name: 'Sun Kingdom Auto-Refractometer / Keratometer (ARK Pro)',
        brand: 'Sun Kingdom',
        cat: 'imaging',
        catLabel: 'Imaging & Refraction',
        badge: 'Clinic Workhorse',
        badgeClass: 'emerald',
        priceNgn: 5800000,
        priceUsd: 3760,
        stock: 7,
        lowStockAt: 2,
        active: true,
        featured: false,
        unit: 'Complete Unit + Printer',
        img: 'media/equip-imaging.jpg',
        desc: 'Fast motorized auto-tracking refractometer and keratometer with Hartmann-Shack wavefront accuracy, IOL mode, and high-speed built-in thermal printer.',
        specs: ['Rapid 0.3-second sphere, cylinder, axis & corneal curvature readings', 'Motorized chinrest & tilting 7-inch color TFT clinical screen', 'Cataract / dense media IOL measurement mode + PD auto-measure', 'Nationwide setup & 1-year technical calibration warranty']
      },
      {
        id: 'gmedics-refraction-unit',
        sku: 'UEC-GMD-RU90',
        name: 'Complete Motorized Refraction Chair & Phoropter Stand Unit',
        brand: 'G-medics',
        cat: 'imaging',
        catLabel: 'Imaging & Refraction',
        badge: 'Turnkey Exam Lane',
        badgeClass: 'gold',
        priceNgn: 11500000,
        priceUsd: 7450,
        stock: 5,
        lowStockAt: 2,
        active: true,
        featured: false,
        unit: 'Chair + Stand + Phoropter',
        img: 'media/equip-imaging.jpg',
        desc: 'All-in-one ergonomic ophthalmic examination lane featuring motorized reclining patient chair, dual-instrument sliding tabletop, overhead lamp, and phoropter arm.',
        specs: ['Quiet heavy-duty motorized chair elevation & recline', 'Dual sliding table supports Slit Lamp + Auto-Refractometer simultaneously', 'Integrated charging wells for retinoscope & ophthalmoscope handles', 'Includes Victoria Island or nationwide biomedical installation']
      },
      {
        id: 'volk-90d-78d-lens-duo',
        sku: 'UEC-VLK-9078',
        name: 'Volk 90D & 78D Double Aspheric Diagnostic Lens Duo',
        brand: 'Volk',
        cat: 'consumables',
        catLabel: 'Lenses & Consumables',
        badge: 'USA Optical Gold',
        badgeClass: '',
        priceNgn: 680000,
        priceUsd: 440,
        stock: 22,
        lowStockAt: 5,
        active: true,
        featured: false,
        unit: '2-Lens Velvet Case Set',
        img: 'media/equip-diagnostics.jpg',
        desc: 'Authentic Volk double-aspheric non-contact slit lamp lenses delivering razor-sharp stereoscopic views of the posterior pole, macula, and optic nerve head.',
        specs: ['Volk 90D (0.76× mag, 74°/89° FOV) — ideal for small pupils', 'Volk 78D (0.93× mag, 81°/97° FOV) — high-detail macular & disc exam', 'Patented double-aspheric optical glass with anti-reflective coating', 'Supplied in genuine protective leatherette presentation case']
      },
      {
        id: 'grafton-trial-lens-266',
        sku: 'UEC-GRF-TL266',
        name: '266-Piece Precision Metal Rim Trial Lens Set & Trial Frame',
        brand: 'Grafton Optical',
        cat: 'consumables',
        catLabel: 'Lenses & Consumables',
        badge: 'Optometry Standard',
        badgeClass: '',
        priceNgn: 365000,
        priceUsd: 238,
        stock: 19,
        lowStockAt: 5,
        active: true,
        featured: false,
        unit: 'Full Case + Adjustable Frame',
        img: 'media/equip-diagnostics.jpg',
        desc: 'Full-aperture optical glass trial lens set housed in a lockable aluminum presentation case with universal titanium-alloy adjustable trial frame.',
        specs: ['266 precision-ground glass spheres, cylinders, prisms & accessories', 'Color-coded anodized metal rims (red minus / silver-black plus)', 'Includes ergonomic 4-cell PD-adjustable clinical trial frame', 'Available in both Full-Aperture Metal Rim and Reduced-Aperture kits']
      },
      {
        id: 'sun-kingdom-auto-lensmeter',
        sku: 'UEC-SNK-LM12',
        name: 'Automated Digital Lensmeter with UV & PD Tester',
        brand: 'Sun Kingdom',
        cat: 'consumables',
        catLabel: 'Lenses & Consumables',
        badge: 'Optical Lab Essential',
        badgeClass: 'emerald',
        priceNgn: 920000,
        priceUsd: 595,
        stock: 10,
        lowStockAt: 3,
        active: true,
        featured: false,
        unit: 'Unit + Built-In Printer',
        img: 'media/equip-imaging.jpg',
        desc: 'Instant auto-recognition of single vision, bifocal, progressive multifocal, and contact lenses with green-LED wavelength accuracy and UV transmittance gauge.',
        specs: ['Auto-detects progressive lenses with live target-alignment crosshair', 'Measures UV protection, blue-light attenuation & interpupillary PD', 'Zero Abbe-number manual compensation needed', 'Compact benchtop footprint with integrated thermal receipt printer']
      },
      {
        id: 'clinical-consumables-pack',
        sku: 'UEC-ICR-CNS01',
        name: 'Clinic Consumables Restock Pack (iCare Probes, Fluorescein & Papers)',
        brand: 'iCare',
        cat: 'consumables',
        catLabel: 'Lenses & Consumables',
        badge: 'Fast Restock',
        badgeClass: 'emerald',
        priceNgn: 95000,
        priceUsd: 62,
        stock: 64,
        lowStockAt: 15,
        active: true,
        featured: false,
        unit: 'Monthly Clinic Bundle',
        img: 'media/equip-diagnostics.jpg',
        desc: 'Essential everyday clinical consumables bundled for busy eye practices: 100 genuine iCare tonometer probes, 100 sterile fluorescein strips, Schirmer tear strips, and 500 chinrest papers.',
        specs: ['100× authentic individually sealed iCare single-use tonometer probes', '100× sterile Fluorescein Sodium ophthalmic diagnostic strips', '100× Schirmer Tear Test strips + 500× slit lamp chinrest papers', 'Same-day Victoria Island pickup or next-day multi-state dispatch']
      },
      {
        id: 'areds2-eye-supplements',
        sku: 'UEC-OPT-ARD60',
        name: 'AREDS2 Ocular Defense (Lutein, Zeaxanthin & Omega-3) — 60 Softgels',
        brand: 'Unique Eye Care',
        cat: 'optical',
        catLabel: 'Optical & Supplements',
        badge: 'Doctor Recommended',
        badgeClass: 'emerald',
        priceNgn: 28500,
        priceUsd: 19,
        stock: 85,
        lowStockAt: 20,
        active: true,
        featured: false,
        unit: '60-Day Supply Bottle',
        img: 'media/optical-boutique.jpg',
        desc: 'Clinically balanced macular and retinal nutrition formulated with Lutein (10 mg), Zeaxanthin (2 mg), Zinc, Vitamin C & E to help protect aging eyes and reduce screen fatigue.',
        specs: ['Evidence-based AREDS2 nutrient profile supporting macular health', 'Antioxidant blue-light defense for heavy computer & phone users', 'Easy-to-swallow softgels sourced through verified clinical channels', 'Available in single bottles or clinic wholesale cartons']
      },
      {
        id: 'dry-eye-lubricant-kit',
        sku: 'UEC-OPT-DRY01',
        name: 'Preservative-Free Lubricating Eye Drops & Lid Hygiene Relief Kit',
        brand: 'Unique Eye Care',
        cat: 'optical',
        catLabel: 'Optical & Supplements',
        badge: 'Daily Comfort',
        badgeClass: '',
        priceNgn: 18500,
        priceUsd: 12,
        stock: 92,
        lowStockAt: 20,
        active: true,
        featured: false,
        unit: 'Drops + Lid Wipes Pack',
        img: 'media/optical-boutique.jpg',
        desc: 'Soothing sodium hyaluronate preservative-free artificial tears paired with gentle ophthalmologist-tested eyelid cleansing wipes for dry eyes and digital eye strain.',
        specs: ['Safe for daily long-term use & contact lens wearers', 'Relieves burning, gritty dryness from A/C offices & screen hours', 'Includes 30 gentle sterile eyelid hygiene wipes', 'Fast Lagos doorstep delivery or showroom pickup']
      },
      {
        id: 'designer-optical-bluelight',
        sku: 'UEC-OPT-FRM09',
        name: 'Executive Titanium Optical Frame + Blue-Light Anti-Glare Rx Lenses',
        brand: 'Unique Eye Care',
        cat: 'optical',
        catLabel: 'Optical & Supplements',
        badge: 'Bespoke Optical',
        badgeClass: 'gold',
        priceNgn: 85000,
        priceUsd: 55,
        stock: 40,
        lowStockAt: 10,
        active: true,
        featured: false,
        unit: 'Frame + Custom Lenses',
        img: 'media/optical-boutique.jpg',
        desc: 'Featherweight hypoallergenic titanium or sculpted tortoise-shell frame fitted with crisp anti-reflective, blue-light-filtering single-vision or photochromic lenses.',
        specs: ['Choice of Executive Titanium, Tortoise Acetate, or Rimless designs', 'Anti-reflective, scratch-resistant & UV400 digital screen filter coating', 'Custom fitted to your valid prescription or our in-clinic exam', 'Includes rigid protective case & microfiber lens care kit']
      },
      {
        id: 'svc-comprehensive-eye-exam',
        sku: 'UEC-SVC-EXAM',
        name: 'Comprehensive Clinical Eye Examination & Glaucoma IOP Screening',
        brand: 'Unique Eye Care',
        cat: 'services',
        catLabel: 'Clinical & Repair Services',
        badge: 'Bookable Visit',
        badgeClass: 'crimson',
        priceNgn: 25000,
        priceUsd: 16,
        stock: 999,
        lowStockAt: 0,
        active: true,
        featured: false,
        unit: 'Per Patient Consultation',
        img: 'media/team-unique-eye.jpg',
        desc: 'Thorough specialist eye evaluation including digital autorefraction, slit-lamp anterior exam, painless iCare intraocular pressure check, and retinal health counseling.',
        specs: ['Visual acuity, refraction & digital eye-strain assessment', 'Glaucoma screening (IOP) & systemic eye-health early detection', 'Written optical prescription & personalized vision care plan', 'Appointments recommended — book online with Calendar sync']
      },
      {
        id: 'svc-biomed-audit',
        sku: 'UEC-SVC-BIOMED',
        name: 'Biomedical Equipment Calibration, Repair Audit & Clinic Setup Consult',
        brand: 'Unique Eye Care',
        cat: 'services',
        catLabel: 'Clinical & Repair Services',
        badge: 'Nationwide Engineers',
        badgeClass: '',
        priceNgn: 120000,
        priceUsd: 78,
        stock: 999,
        lowStockAt: 0,
        active: true,
        featured: false,
        unit: 'Clinic Visit / Bench Service',
        img: 'media/catalog-equipment-2.jpg',
        desc: 'Certified biomedical inspection, optical alignment calibration, bulb/LED diagnostics, and turnkey exam-lane planning for eye hospitals and optometry practices.',
        specs: ['Diagnostic audit for up to 5 ophthalmic instruments per visit', 'Slit lamp optical alignment, tonometer accuracy & power-supply test', 'Detailed spare-parts quotation or turnkey new-clinic procurement blueprint', 'Available across Lagos, Abuja FCT & nationwide by schedule']
      },
      {
        id: 'keeler-vantage-plus-bio',
        sku: 'UEC-KLR-BIO02',
        name: 'Keeler Vantage Plus LED Wireless Binocular Indirect Ophthalmoscope',
        brand: 'Keeler',
        cat: 'diagnostics',
        catLabel: 'Diagnostic Instruments',
        badge: '★ Keeler Surgical',
        badgeClass: 'crimson',
        priceNgn: 5650000,
        priceUsd: 3670,
        stock: 5,
        lowStockAt: 2,
        active: true,
        featured: true,
        unit: 'Wireless BIO + Charging Dock',
        img: 'media/equip-diagnostics.jpg',
        desc: 'Cord-free British flagship indirect ophthalmoscope with Intelligent Optical System (IOS) that automatically adapts illumination and stereo optics for dilated and small-pupil retinal exams.',
        specs: ['Cable-free slim lithium polymer headband battery (2+ hrs continuous)', 'True bright-white LED illumination with cool operating head', 'Integrated Cobalt Blue, Red-Free & Yellow filters + IR/UV protection', 'Supplied with Keeler desktop/wall charging cradle & teaching mirror option']
      },
      {
        id: 'keeler-pulsair-intellipuff',
        sku: 'UEC-KLR-PLS03',
        name: 'Keeler Pulsair Desktop / intelliPuff Non-Contact Tonometer',
        brand: 'Keeler',
        cat: 'diagnostics',
        catLabel: 'Diagnostic Instruments',
        badge: 'Zero-Contact IOP',
        badgeClass: 'emerald',
        priceNgn: 7850000,
        priceUsd: 5100,
        stock: 4,
        lowStockAt: 2,
        active: true,
        featured: false,
        unit: 'Complete Desktop Unit',
        img: 'media/hero-showroom.jpg',
        desc: 'Whisper-quiet British non-contact air-puff tonometer featuring Keeler intelliPuff gentle calibration for rapid, zero-consumable glaucoma IOP screening in high-volume hospitals.',
        specs: ['Ultra-gentle microprocessor-controlled air puff adapts to patient IOP', 'Zero disposable probe cost — ideal for busy public & private eye hospitals', 'Clear optical alignment heads-up display with instant thermal printout', 'Backed by Keeler UK serial verification & Unique Eye Centre calibration']
      },
      {
        id: 'keeler-led-bulb-spares-kit',
        sku: 'UEC-KLR-SP04',
        name: 'Keeler Genuine LED Upgrade Module & Replacement Halogen Bulbs Kit',
        brand: 'Keeler',
        cat: 'consumables',
        catLabel: 'Lenses & Consumables',
        badge: 'Genuine OEM Spares',
        badgeClass: 'crimson',
        priceNgn: 215000,
        priceUsd: 140,
        stock: 34,
        lowStockAt: 8,
        active: true,
        featured: false,
        unit: 'OEM Maintenance Kit',
        img: 'media/equip-diagnostics.jpg',
        desc: 'Factory-authentic Keeler replacement bulbs, long-life LED upgrade module, and rechargeable lithium handle cell engineered to keep your Keeler ophthalmoscopes and slit lamps shining at full CRI.',
        specs: ['Compatible with Keeler Specialist, Professional, Pocket & Streak Retinoscopes', 'Factory-aligned filament / LED optics prevent shadow artifacts', 'Eliminates damage caused by third-party counterfeit bulbs', 'Same-day Victoria Island pickup or 24–48 hr nationwide courier']
      },
      {
        id: 'canon-oct-hs100-retinal',
        sku: 'UEC-CNN-OCT100',
        name: 'Canon Spectral-Domain Retinal & Anterior Segment OCT Scanner',
        brand: 'Canon',
        cat: 'imaging',
        catLabel: 'Imaging & Refraction',
        badge: 'Tertiary Hospital Flagship',
        badgeClass: 'gold',
        priceNgn: 38500000,
        priceUsd: 25000,
        stock: 2,
        lowStockAt: 1,
        active: true,
        featured: false,
        unit: 'Full OCT Console + PC Suite',
        img: 'media/equip-imaging.jpg',
        desc: 'Ultra-high-speed 70,000 A-scans/sec retinal and glaucoma OCT featuring automated eye tracking, RNFL / Ganglion Cell progression analysis, and seamless hospital PACS/DICOM export.',
        specs: ['3 µm optical axial resolution for crisp macular & optic disc layers', 'Fully automated alignment, focus, polarization & Z-offset capture', 'Glaucoma RNFL normative database + diabetic macular edema tracking', 'Includes nationwide biomedical engineer installation & doctor training']
      },
      {
        id: 'grafton-visual-field-perimeter',
        sku: 'UEC-GRF-VFA07',
        name: 'Automated Static & Kinetic Visual Field Analyzer (Glaucoma Perimeter)',
        brand: 'Grafton Optical',
        cat: 'imaging',
        catLabel: 'Imaging & Refraction',
        badge: 'Glaucoma Standard',
        badgeClass: 'crimson',
        priceNgn: 9400000,
        priceUsd: 6100,
        stock: 4,
        lowStockAt: 2,
        active: true,
        featured: false,
        unit: 'Perimeter + Motorized Table',
        img: 'media/equip-imaging.jpg',
        desc: 'Fast threshold automated visual field perimeter delivering reliable 24-2, 30-2, and 10-2 glaucoma progression maps with live gaze monitoring and patient-friendly darkroom bowl.',
        specs: ['Standard 24-2, 30-2, 10-2, Macular & Driving Field screening strategies', 'Real-time infrared pupil gaze tracking & automated fixation loss alerts', 'Intuitive touchscreen console with PDF/print clinical progression reports', 'Supplied with motorized instrument table & 12-month warranty']
      },
      {
        id: 'volk-20d-bio-gonio-kit',
        sku: 'UEC-VLK-20GN',
        name: 'Volk 20D BIO Retinal Lens + G-4 Four-Mirror Gonio Diagnostic Kit',
        brand: 'Volk',
        cat: 'consumables',
        catLabel: 'Lenses & Consumables',
        badge: 'Retina & Glaucoma',
        badgeClass: 'gold',
        priceNgn: 790000,
        priceUsd: 515,
        stock: 15,
        lowStockAt: 4,
        active: true,
        featured: false,
        unit: '2-Lens Protective Case',
        img: 'media/equip-diagnostics.jpg',
        desc: 'Essential ophthalmologist surgical & clinic combo pairing the classic Volk 20D indirect retinal lens with a no-flange 4-mirror gonioscopy lens for rapid 360° anterior chamber angle grading.',
        specs: ['Volk 20D (3.13× mag, 46°/60° FOV) — worldwide BIO gold standard', '4-Mirror Gonio allows dynamic indentation gonioscopy without viscous gel', 'Laser-grade anti-reflective coated US high-index optical glass', 'Serialized authentic Volk presentation case']
      },
      {
        id: 'sun-kingdom-patternless-edger',
        sku: 'UEC-SNK-EDG5',
        name: 'Patternless Automated Optical Lab Lens Edger & Tracer Suite',
        brand: 'Sun Kingdom',
        cat: 'imaging',
        catLabel: 'Imaging & Refraction',
        badge: 'Optical Lab Profit Center',
        badgeClass: 'emerald',
        priceNgn: 6950000,
        priceUsd: 4510,
        stock: 3,
        lowStockAt: 1,
        active: true,
        featured: false,
        unit: 'Edger + 3D Tracer + Blocker',
        img: 'media/equip-imaging.jpg',
        desc: 'Complete in-house optical glazing lab enabling eye clinics to cut CR-39, polycarbonate, hi-index, and glass prescription lenses in minutes for same-day patient frame delivery.',
        specs: ['High-precision 3D optical frame tracer + automated bevel & rimless grooving', 'Supports CR-39, Polycarbonate, Trivex & 1.67/1.74 High-Index lenses', 'Boosts optical dispensary margins & delivers same-day patient glasses', 'Includes installation, optical technician training & consumables starter']
      },
      {
        id: 'photochromic-executive-eyewear',
        sku: 'UEC-OPT-PHT12',
        name: 'Smart Photochromic Transition + Blue-Light Anti-Glare Eyewear Pack',
        brand: 'Unique Eye Care',
        cat: 'optical',
        catLabel: 'Optical & Supplements',
        badge: 'Indoor + Outdoor UV400',
        badgeClass: 'gold',
        priceNgn: 115000,
        priceUsd: 75,
        stock: 48,
        lowStockAt: 10,
        active: true,
        featured: false,
        unit: 'Designer Frame + Photochromic Rx',
        img: 'media/optical-boutique.jpg',
        desc: 'Crystal-clear indoors with digital blue-light defense that automatically darkens under bright Nigerian sunlight for effortless UV400 glare protection without switching glasses.',
        specs: ['Fast-reacting UV400 photochromic tint (clear indoors, sun-shield outdoors)', 'Multi-layer anti-reflective hydrophobic smudge-resistant coating', 'Choice of Executive Rimless, Lightweight Titanium, or Classic Acetate frame', 'Precision glazed to your exact OD/OS prescription at Victoria Island HQ']
      },
      {
        id: 'svc-turnkey-clinic-setup',
        sku: 'UEC-SVC-CLINIC',
        name: 'Turnkey New Eye Clinic Setup & Complete Exam Lane Blueprint Package',
        brand: 'Unique Eye Care',
        cat: 'services',
        catLabel: 'Clinical & Repair Services',
        badge: 'Full Practice Launch',
        badgeClass: 'crimson',
        priceNgn: 350000,
        priceUsd: 228,
        stock: 999,
        lowStockAt: 0,
        active: true,
        featured: false,
        unit: 'Advisory + Lane Layout + Credit',
        img: 'media/hero-showroom.jpg',
        desc: 'End-to-end consulting and procurement blueprint for ophthalmologists and investors launching a new optometry clinic or hospital eye wing anywhere in Nigeria—100% fee credited toward equipment order.',
        specs: ['Custom exam-lane CAD equipment checklist tailored to your exact budget', 'Tiered Starter, Executive & Hospital Surgical OEM equipment bundles', 'Dedicated biomedical installation scheduling & clinical staff onboarding', '100% of package fee credited back upon confirmed equipment procurement']
      },
      {
        id: 'svc-annual-biomed-amc',
        sku: 'UEC-SVC-AMC12',
        name: 'Annual Hospital Biomedical Maintenance Contract (AMC · Up to 12 Units)',
        brand: 'Unique Eye Care',
        cat: 'services',
        catLabel: 'Clinical & Repair Services',
        badge: 'Hospital SLA Priority',
        badgeClass: 'emerald',
        priceNgn: 680000,
        priceUsd: 440,
        stock: 999,
        lowStockAt: 0,
        active: true,
        featured: false,
        unit: '12-Month Preventive SLA',
        img: 'media/catalog-equipment-2.jpg',
        desc: 'Year-round preventive calibration, optical cleaning, electrical safety checks, and priority emergency repair dispatch covering up to 12 ophthalmic instruments for zero clinical downtime.',
        specs: ['Bi-annual scheduled preventive calibration & optical prism cleaning', 'Priority 24–48 hr biomedical engineer response across Lagos & Abuja', '15% institutional discount on genuine Keeler, Heine & iCare spare parts', 'Official Annual Calibration Compliance Certificate for hospital accreditation']
      }
    ],

    staff: [
      {
        id: 'staff-md',
        name: 'Dr. Joe Owie, MD',
        email: 'md@uniqueeyecentreltd.com',
        passcode: 'UEC-MD-1987',
        role: 'Super Admin (Managing Director)',
        branch: 'Victoria Island Flagship HQ',
        active: true,
        perms: { inventory: true, cms: true, orders: true, bookings: true, payments: true, staff: true, repairs: true }
      },
      {
        id: 'staff-inv',
        name: 'Chidi Okonkwo',
        email: 'inventory@uniqueeyecentreltd.com',
        passcode: 'UEC-INV-2026',
        role: 'Sub-Admin · Inventory & Store Manager',
        branch: 'Victoria Island Flagship HQ',
        active: true,
        perms: { inventory: true, cms: false, orders: true, bookings: false, payments: false, staff: false, repairs: false }
      },
      {
        id: 'staff-clinic',
        name: 'Dr. Amaka Eze (OD)',
        email: 'clinic@uniqueeyecentreltd.com',
        passcode: 'UEC-CLN-2026',
        role: 'Sub-Admin · Clinical & Appointments Lead',
        branch: 'Victoria Island & Palm Groove',
        active: true,
        perms: { inventory: false, cms: false, orders: false, bookings: true, payments: false, staff: false, repairs: false }
      },
      {
        id: 'staff-cms',
        name: 'Tunde Balogun',
        email: 'media@uniqueeyecentreltd.com',
        passcode: 'UEC-CMS-2026',
        role: 'Sub-Admin · CMS & Brand Media Editor',
        branch: 'Victoria Island Flagship HQ',
        active: true,
        perms: { inventory: false, cms: true, orders: false, bookings: false, payments: false, staff: false, repairs: false }
      },
      {
        id: 'staff-sales',
        name: 'Ngozi Adeyemi',
        email: 'accounts@uniqueeyecentreltd.com',
        passcode: 'UEC-ACC-2026',
        role: 'Sub-Admin · Sales, LPO & Accounts Officer',
        branch: 'Garki Branch (Abuja FCT)',
        active: true,
        perms: { inventory: false, cms: false, orders: true, bookings: true, payments: false, staff: false, repairs: false }
      },
      {
        id: 'staff-biomed',
        name: 'Engr. Emeka Nwosu',
        email: 'biomed@uniqueeyecentreltd.com',
        passcode: 'UEC-BIO-2026',
        role: 'Sub-Admin · Senior Biomedical Engineer',
        branch: 'Nationwide Field Engineering',
        active: true,
        perms: { inventory: true, cms: false, orders: false, bookings: true, payments: false, staff: false, repairs: true }
      }
    ],

    orders: [
      {
        ref: 'UEC-2026-8412',
        createdAt: '2026-12-14 11:20 WAT',
        customer: 'St. Nicholas Eye Clinic Procurement',
        email: 'procurement@stnicholaseye.ng',
        phone: '0803 551 2290',
        state: 'Lagos (Victoria Island / Lekki / Ikoyi)',
        address: 'Campbell Street, Lagos Island',
        gateway: 'Institutional Pro-Forma Invoice / LPO',
        status: 'Confirmed · Dispatched',
        totalNgn: 10250000,
        currency: 'NGN',
        items: [
          { name: 'Keeler PSL Classic Portable Handheld Slit Lamp', qty: 1, priceNgn: 4850000 },
          { name: 'Digital 5-Step LED Clinical Slit Lamp Biomicroscope', qty: 1, priceNgn: 5400000 }
        ]
      },
      {
        ref: 'UEC-2026-8398',
        createdAt: '2026-12-13 15:45 WAT',
        customer: 'Federal Medical Eye Unit Garki',
        email: 'eyeunit@fmcabuja.gov.ng',
        phone: '0809 441 8810',
        state: 'Abuja (FCT / Garki / Wuse)',
        address: 'Area 2, Garki, Abuja',
        gateway: 'Paystack (Nigeria — Cards, Bank Transfer, USSD)',
        status: 'Paid · Preparing Air Freight',
        totalNgn: 6295000,
        currency: 'NGN',
        items: [
          { name: 'Sonomed Escalon PacScan Plus A-Scan & Pachymeter', qty: 1, priceNgn: 6200000 },
          { name: 'Clinic Consumables Restock Pack', qty: 1, priceNgn: 95000 }
        ]
      }
    ],

    appointments: [
      {
        ref: 'UEC-APT-4108',
        createdAt: '2026-12-14 09:40 WAT',
        name: 'Dr. Folake Adegbola',
        org: 'ClearSight Eye Hospital, Ibadan',
        phone: '0802 998 3102',
        email: 'dr.adegbola@clearsight.ng',
        service: 'Keeler & Ophthalmic Equipment Showroom Demo',
        branch: 'Victoria Island Flagship HQ',
        date: '2026-12-18',
        time: '11:00 AM',
        mode: 'In-Person Showroom Demo',
        status: 'Confirmed',
        notes: 'Interested in Keeler PSL Classic + Sonomed PacScan Pachymeter comparison.'
      },
      {
        ref: 'UEC-APT-4115',
        createdAt: '2026-12-15 08:55 WAT',
        name: 'Engr. Biodun Olatunji',
        org: 'Individual Patient',
        phone: '0803 774 1904',
        email: 'biodun.olatunji@gmail.com',
        service: 'Comprehensive Clinical Eye Examination & IOP Screening',
        branch: 'Victoria Island Flagship HQ',
        date: '2026-12-17',
        time: '10:00 AM',
        mode: 'In-Clinic Medical Checkup',
        status: 'Pending Confirmation',
        notes: 'Annual glaucoma screening + blue-light prescription update.'
      }
    ],

    auditLog: [
      { ts: '2026-12-15 09:00 WAT', actor: 'Dr. Joe Owie, MD', action: 'Initialized Unique Eye Centre Multi-Page CMS & Sub-Admin Portal v3.0' },
      { ts: '2026-12-14 16:12 WAT', actor: 'Chidi Okonkwo', action: 'Verified Keeler PSL Classic & iCare IC100 Victoria Island stock quantities' }
    ]
  };

  const WISH_KEY = 'uec_platform_wish_v4';
  const COMP_KEY = 'uec_platform_comp_v4';
  const QUOTES_KEY = 'uec_platform_quotes_v4';

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return deepClone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      const mergedProds = Array.isArray(parsed.products) ? [...parsed.products] : deepClone(DEFAULT_DATA.products);
      // Automatically merge any new catalog items added in platform upgrades without overwriting user edits
      const existingIds = new Set(mergedProds.map((p) => p.id));
      DEFAULT_DATA.products.forEach((defP) => {
        if (!existingIds.has(defP.id)) mergedProds.push(deepClone(defP));
      });
      // Automatically upgrade cached v1 branch/phone directory to verified v2 numbers & branches (Fola Agoro, Shomolu, Ajah, Front Desk, Marketing & MD)
      let mergedBranches = Array.isArray(parsed.branches) ? [...parsed.branches] : deepClone(DEFAULT_DATA.branches);
      const mergedSite = { ...deepClone(DEFAULT_DATA.site), ...(parsed.site || {}) };
      if ((parsed._directoryVer || 0) < DEFAULT_DATA._directoryVer) {
        const defById = Object.fromEntries(DEFAULT_DATA.branches.map((b) => [b.id, b]));
        const seenBranchIds = new Set();
        mergedBranches = mergedBranches.map((b) => {
          seenBranchIds.add(b.id);
          if (defById[b.id]) {
            return {
              ...b,
              name: defById[b.id].name,
              phone: defById[b.id].phone,
              directPhones: deepClone(defById[b.id].directPhones || [])
            };
          }
          return b;
        });
        // Add any newly added official branches (e.g. Fola Agoro, Shomolu) in clean order
        DEFAULT_DATA.branches.forEach((defB) => {
          if (!seenBranchIds.has(defB.id)) mergedBranches.push(deepClone(defB));
        });
        mergedSite.extraPhones = deepClone(DEFAULT_DATA.site.extraPhones);
        mergedSite.contactDirectory = deepClone(DEFAULT_DATA.site.contactDirectory);
        mergedSite.frontDeskPhone = DEFAULT_DATA.site.frontDeskPhone;
        mergedSite.announcementMarquee = deepClone(DEFAULT_DATA.site.announcementMarquee);
      }
      return {
        ...deepClone(DEFAULT_DATA),
        ...parsed,
        _directoryVer: DEFAULT_DATA._directoryVer,
        branches: mergedBranches,
        products: mergedProds,
        site: mergedSite,
        payments: {
          ...deepClone(DEFAULT_DATA.payments),
          ...(parsed.payments || {}),
          paystack: { ...DEFAULT_DATA.payments.paystack, ...((parsed.payments || {}).paystack || {}) },
          flutterwave: { ...DEFAULT_DATA.payments.flutterwave, ...((parsed.payments || {}).flutterwave || {}) },
          opayTransfer: { ...DEFAULT_DATA.payments.opayTransfer, ...((parsed.payments || {}).opayTransfer || {}) },
          paypal: { ...DEFAULT_DATA.payments.paypal, ...((parsed.payments || {}).paypal || {}) },
          stripe: { ...DEFAULT_DATA.payments.stripe, ...((parsed.payments || {}).stripe || {}) }
        }
      };
    } catch {
      return deepClone(DEFAULT_DATA);
    }
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      console.warn('CMS save error (possibly large image):', e);
      return false;
    }
  }

  function resetData() {
    localStorage.removeItem(STORAGE_KEY);
    return loadData();
  }

  function loadCart() {
    try {
      const c = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(c) ? c : [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
  }

  function getCurrency() {
    try {
      const cur = localStorage.getItem(CURR_KEY) || 'NGN';
      return CURRENCY_RATES[cur] ? cur : 'NGN';
    } catch {
      return 'NGN';
    }
  }

  function setCurrency(code) {
    if (!CURRENCY_RATES[code]) return;
    try { localStorage.setItem(CURR_KEY, code); } catch {}
    document.querySelectorAll('#headerCurrSelect').forEach((s) => { s.value = code; });
    window.dispatchEvent(new CustomEvent('uec:currency-changed', { detail: { code } }));
  }

  function formatMoney(ngnAmount, explicitUsd) {
    const code = getCurrency();
    const cfg = CURRENCY_RATES[code];
    let val;
    if (code === 'NGN') val = Math.round(Number(ngnAmount || 0));
    else if (code === 'USD' && explicitUsd != null) val = Math.round(Number(explicitUsd));
    else val = Math.max(1, Math.round(Number(ngnAmount || 0) * cfg.rateFromNgn));
    return cfg.symbol + val.toLocaleString(cfg.locale);
  }

  function showToast(msg) {
    let el = document.getElementById('miniToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'miniToast';
      el.className = 'mini-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2900);
  }

  function addToCart(productId, qty = 1, openSheet = false) {
    const data = loadData();
    const prod = data.products.find((p) => p.id === productId);
    if (!prod) return;
    if (prod.stock <= 0) {
      showToast(`"${prod.name}" is currently out of stock — request a backorder quote.`);
      return;
    }
    const cart = loadCart();
    const ex = cart.find((c) => c.id === productId);
    if (ex) ex.qty = Math.min(prod.stock, ex.qty + qty);
    else cart.push({ id: productId, qty: Math.min(prod.stock, qty) });
    saveCart(cart);
    refreshCartUI();
    const badge = document.getElementById('headerCartCount');
    if (badge) {
      badge.classList.add('bump');
      setTimeout(() => badge.classList.remove('bump'), 260);
    }
    showToast(`✓ Added "${prod.name}" to your order cart`);
    if (openSheet) openCartSheet();
  }

  function updateCartQty(productId, delta) {
    const data = loadData();
    const prod = data.products.find((p) => p.id === productId);
    let cart = loadCart();
    const ex = cart.find((c) => c.id === productId);
    if (!ex) return;
    ex.qty += delta;
    if (prod && ex.qty > prod.stock) ex.qty = prod.stock;
    if (ex.qty <= 0) cart = cart.filter((c) => c.id !== productId);
    saveCart(cart);
    refreshCartUI();
    window.dispatchEvent(new CustomEvent('uec:cart-changed'));
  }

  function clearCart() {
    saveCart([]);
    refreshCartUI();
    window.dispatchEvent(new CustomEvent('uec:cart-changed'));
  }

  function getCartDetails() {
    const data = loadData();
    const cart = loadCart();
    let subNgn = 0, subUsd = 0, count = 0;
    const items = cart.map((entry) => {
      const p = data.products.find((x) => x.id === entry.id);
      if (!p) return null;
      const q = Math.max(1, Number(entry.qty || 1));
      subNgn += p.priceNgn * q;
      subUsd += p.priceUsd * q;
      count += q;
      return { ...p, qty: q };
    }).filter(Boolean);
    return { items, count, subNgn, subUsd };
  }

  /* ---------- Wishlist, Equipment Compare & Saved Quotes Engine ---------- */
  function getWishlist() {
    try { const w = JSON.parse(localStorage.getItem(WISH_KEY) || '[]'); return Array.isArray(w) ? w : []; } catch { return []; }
  }
  function toggleWishlist(productId) {
    let w = getWishlist();
    const exists = w.includes(productId);
    w = exists ? w.filter((x) => x !== productId) : [productId, ...w];
    try { localStorage.setItem(WISH_KEY, JSON.stringify(w)); } catch {}
    showToast(exists ? 'Removed from saved shortlist' : '♥ Saved to your shortlist');
    refreshCartUI();
    window.dispatchEvent(new CustomEvent('uec:wishlist-changed', { detail: { wishlist: w } }));
    return !exists;
  }

  function getCompare() {
    try { const c = JSON.parse(localStorage.getItem(COMP_KEY) || '[]'); return Array.isArray(c) ? c : []; } catch { return []; }
  }
  function toggleCompare(productId) {
    let c = getCompare();
    const exists = c.includes(productId);
    if (exists) c = c.filter((x) => x !== productId);
    else {
      if (c.length >= 3) { showToast('You can compare up to 3 instruments at once.'); return false; }
      c.push(productId);
    }
    try { localStorage.setItem(COMP_KEY, JSON.stringify(c)); } catch {}
    showToast(exists ? 'Removed from comparison' : `⚖ Added to spec comparison (${c.length}/3)`);
    window.dispatchEvent(new CustomEvent('uec:compare-changed', { detail: { compare: c } }));
    return !exists;
  }
  function clearCompare() {
    try { localStorage.setItem(COMP_KEY, '[]'); } catch {}
    window.dispatchEvent(new CustomEvent('uec:compare-changed', { detail: { compare: [] } }));
  }

  function getSavedQuotes() {
    try { const q = JSON.parse(localStorage.getItem(QUOTES_KEY) || '[]'); return Array.isArray(q) ? q : []; } catch { return []; }
  }
  function saveCartAsQuote(label) {
    const det = getCartDetails();
    if (!det.items.length) { showToast('Add items to your cart before saving a quote.'); return null; }
    const quotes = getSavedQuotes();
    const q = {
      id: 'QT-' + Math.floor(1000 + Math.random() * 9000),
      label: label || `Equipment / Order Quote (${det.count} item${det.count > 1 ? 's' : ''})`,
      createdAt: new Date().toLocaleString('en-GB', { hour12: false }) + ' WAT',
      totalNgn: det.subNgn,
      items: det.items.map((i) => ({ id: i.id, name: i.name, sku: i.sku, qty: i.qty, priceNgn: i.priceNgn }))
    };
    quotes.unshift(q);
    try { localStorage.setItem(QUOTES_KEY, JSON.stringify(quotes.slice(0, 20))); } catch {}
    showToast(`✓ Quote ${q.id} saved — view anytime on My Orders!`);
    return q;
  }
  function restoreQuoteToCart(quoteId) {
    const q = getSavedQuotes().find((x) => x.id === quoteId);
    if (!q) return;
    saveCart(q.items.map((i) => ({ id: i.id, qty: i.qty })));
    refreshCartUI();
    showToast(`✓ Restored ${q.id} into your active cart!`);
  }
  function deleteSavedQuote(quoteId) {
    const quotes = getSavedQuotes().filter((x) => x.id !== quoteId);
    try { localStorage.setItem(QUOTES_KEY, JSON.stringify(quotes)); } catch {}
  }

  let activeCartTab = 'cart';
  function setCartTab(tab) {
    activeCartTab = tab === 'saved' ? 'saved' : 'cart';
    document.querySelectorAll('.cart-tab-pill').forEach((b) => b.classList.toggle('active', b.dataset.cartTab === activeCartTab));
    refreshCartUI();
  }

  function refreshCartUI() {
    const det = getCartDetails();
    const data = loadData();
    const wishIds = getWishlist();
    document.querySelectorAll('#headerCartCount, [data-cart-count]').forEach((el) => {
      el.textContent = String(det.count);
    });
    const cartCountTab = document.getElementById('cartTabCount');
    const wishCountTab = document.getElementById('wishTabCount');
    if (cartCountTab) cartCountTab.textContent = String(det.count);
    if (wishCountTab) wishCountTab.textContent = String(wishIds.length);

    // Free Lagos delivery progress bar (₦1,500,000 threshold)
    const freeBar = document.getElementById('cartFreeShipBar');
    if (freeBar) {
      const thresh = 1500000;
      const pct = Math.min(100, Math.round((det.subNgn / thresh) * 100));
      const rem = Math.max(0, thresh - det.subNgn);
      freeBar.innerHTML = det.subNgn >= thresh
        ? `<div class="free-ship-msg ok">✓ <strong>FREE Insured Lagos Delivery Unlocked!</strong></div><div class="free-ship-track"><i style="width:100%"></i></div>`
        : `<div class="free-ship-msg">Add <strong>${formatMoney(rem)}</strong> more for <strong>FREE Lagos Courier Dispatch</strong></div><div class="free-ship-track"><i style="width:${pct}%"></i></div>`;
    }

    const listEl = document.getElementById('cartItemsList');
    if (!listEl) return;

    if (activeCartTab === 'saved') {
      const savedProds = wishIds.map((id) => data.products.find((p) => p.id === id)).filter(Boolean);
      if (!savedProds.length) {
        listEl.innerHTML = `
          <div class="cart-empty">
            <div style="font-size:2.2rem; margin-bottom:8px;">♡</div>
            <strong style="color:#000; display:block; margin-bottom:6px; font-family:var(--font-display); font-size:1.1rem;">No saved items yet</strong>
            <p style="font-size:0.84rem; margin:0 0 14px;">Tap the heart button on any ophthalmic instrument, supplement, or service in the Shop to build your shortlist.</p>
            <a href="shop.html" class="btn btn-navy btn-sm">Explore 28+ Products →</a>
          </div>`;
      } else {
        listEl.innerHTML = savedProds.map((item) => `
          <div class="cart-item">
            <img src="${item.img}" alt="${item.name}">
            <div>
              <div class="cart-item-title">${item.name}</div>
              <div class="cart-item-meta">${item.brand} · ${formatMoney(item.priceNgn, item.priceUsd)}</div>
              <div class="cart-item-foot">
                <button type="button" class="btn btn-primary btn-sm" style="padding:5px 12px; font-size:0.74rem;" onclick="UEC.addToCart('${item.id}', 1, false)">+ Move to Cart</button>
                <button type="button" class="btn btn-outline btn-sm" style="padding:5px 10px; font-size:0.74rem;" onclick="UEC.toggleWishlist('${item.id}')">Remove</button>
              </div>
            </div>
          </div>`).join('');
      }
    } else if (!det.items.length) {
      listEl.innerHTML = `
        <div class="cart-empty">
          <div style="font-size:2.2rem; margin-bottom:8px;">🛒</div>
          <strong style="color:#000; display:block; margin-bottom:6px; font-family:var(--font-display); font-size:1.12rem;">Your portable cart is empty</strong>
          <p style="font-size:0.84rem; margin:0 0 14px;">Add Keeler instruments, consumables, eye supplements, or clinical checkups to check out with Paystack, Flutterwave, PayPal, Stripe, or Hospital LPO.</p>
          <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
            <a href="shop.html" class="btn btn-navy btn-sm">Browse Shop →</a>
            <a href="orders.html" class="btn btn-outline btn-sm">📦 Track My Orders</a>
          </div>
        </div>`;
    } else {
      listEl.innerHTML = det.items.map((item) => `
        <div class="cart-item">
          <img src="${item.img}" alt="${item.name}">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
              <div class="cart-item-title">${item.name}</div>
              <button type="button" class="cart-rm-x" onclick="UEC.updateCartQty('${item.id}', -${item.qty})" aria-label="Remove item">✕</button>
            </div>
            <div class="cart-item-meta">${item.brand} · ${item.sku} · ${formatMoney(item.priceNgn, item.priceUsd)}</div>
            <div class="cart-item-foot">
              <div class="qty-stepper">
                <button type="button" onclick="UEC.updateCartQty('${item.id}', -1)" aria-label="Decrease">−</button>
                <span>${item.qty}</span>
                <button type="button" onclick="UEC.updateCartQty('${item.id}', 1)" aria-label="Increase">+</button>
              </div>
              <strong style="font-size:0.9rem; color:#000;">${formatMoney(item.priceNgn * item.qty, item.priceUsd * item.qty)}</strong>
            </div>
          </div>
        </div>
      `).join('');
    }
    const subEl = document.getElementById('cartSubtotal');
    const totEl = document.getElementById('cartTotal');
    if (subEl) subEl.textContent = formatMoney(det.subNgn, det.subUsd);
    if (totEl) totEl.textContent = formatMoney(det.subNgn, det.subUsd);
  }

  function openCartSheet() {
    refreshCartUI();
    document.getElementById('cartBackdrop')?.classList.add('open');
    document.getElementById('cartDrawer')?.classList.add('open');
  }

  function closeCartSheet() {
    document.getElementById('cartBackdrop')?.classList.remove('open');
    document.getElementById('cartDrawer')?.classList.remove('open');
  }

  /* ---------- Calendar (.ics + Google Calendar + Outlook) Utilities ---------- */
  function parseDateTimeToUtcStrings(dateStr, timeLabel, durationMin = 60) {
    // dateStr: YYYY-MM-DD, timeLabel: "10:00 AM" (Lagos WAT = UTC+1)
    const [y, m, d] = (dateStr || '2026-12-18').split('-').map(Number);
    let hours = 10, mins = 0;
    const tm = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(timeLabel || '10:00 AM');
    if (tm) {
      hours = parseInt(tm[1], 10);
      mins = parseInt(tm[2], 10);
      const ampm = tm[3].toUpperCase();
      if (ampm === 'PM' && hours !== 12) hours += 12;
      if (ampm === 'AM' && hours === 12) hours = 0;
    }
    // Convert Lagos WAT (UTC+1) to UTC
    const startUtc = new Date(Date.UTC(y, (m || 1) - 1, d || 1, hours - 1, mins, 0));
    const endUtc = new Date(startUtc.getTime() + durationMin * 60000);
    const fmt = (dt) => dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    return { start: fmt(startUtc), end: fmt(endUtc), startIso: startUtc.toISOString(), endIso: endUtc.toISOString() };
  }

  function buildCalendarLinks(apt) {
    const data = loadData();
    const dt = parseDateTimeToUtcStrings(apt.date, apt.time, 60);
    const title = `Unique Eye Centre: ${apt.service}`;
    const location = `${apt.branch} — ${data.site.hqAddress}`;
    const desc = `Booking Ref: ${apt.ref}\nPatient/Client: ${apt.name}\nPhone: ${apt.phone}\nMode: ${apt.mode}\nHotline: ${data.site.primaryPhone}\nNotes: ${apt.notes || 'Confirmed via Unique Eye Centre Online Portal'}`;

    const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dt.start}/${dt.end}&details=${encodeURIComponent(desc)}&location=${encodeURIComponent(location)}`;
    const outlookUrl = `https://outlook.live.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(title)}&startdt=${encodeURIComponent(dt.startIso)}&enddt=${encodeURIComponent(dt.endIso)}&body=${encodeURIComponent(desc)}&location=${encodeURIComponent(location)}`;
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Unique Eye Centre Limited//Appointment Calendar//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${apt.ref}@uniqueeyecentreltd.com`,
      `DTSTAMP:${dt.start}`,
      `DTSTART:${dt.start}`,
      `DTEND:${dt.end}`,
      `SUMMARY:${title.replace(/,/g, '\\,')}`,
      `LOCATION:${location.replace(/,/g, '\\,')}`,
      `DESCRIPTION:${desc.replace(/\n/g, '\\n').replace(/,/g, '\\,')}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    return { googleUrl, outlookUrl, icsContent };
  }

  function downloadIcs(apt) {
    const { icsContent } = buildCalendarLinks(apt);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${apt.ref}-Unique-Eye-Centre.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------- Compress Uploaded Image for CMS LocalStorage Persistence ---------- */
  function compressImageFile(file, maxWidth = 1280, quality = 0.80) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const cv = document.createElement('canvas');
          cv.width = w;
          cv.height = h;
          const ctx = cv.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(cv.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------- Crisp Vector Brand Social & Classic Mail Envelope Icons ---------- */
  const ICONS = {
    facebook: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z"/></svg>',
    instagram: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z"/></svg>',
    linkedin: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>',
    whatsapp: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.87L2 22l5.28-1.38A9.92 9.92 0 1 0 12.04 2Zm5.8 14.07c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.14.1-1.84-.12-.43-.13-.98-.32-1.69-.62-2.97-1.28-4.9-4.3-5.05-4.5-.15-.2-1.2-1.6-1.2-3.05s.76-2.16 1.03-2.46c.27-.3.59-.37.78-.37h.56c.18 0 .42-.07.66.5.24.59.83 2.04.9 2.19.08.15.13.32.03.52-.1.2-.15.32-.3.5-.14.17-.31.38-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.64-.08.17-.2.74-.86.94-1.15.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.5.22.57.34.07.13.07.72-.17 1.4Z"/></svg>',
    mailEnvelope: '<svg class="ico-svg-lg" style="width:21px;height:18px;border-radius:2px;box-shadow:0 2px 6px rgba(0,0,0,0.22);" viewBox="4 8 56 48" fill="none" aria-hidden="true"><rect x="5.5" y="11" width="53" height="42" rx="3.2" fill="#F7F2E8" stroke="#C8BCA6" stroke-width="1.1"/><polygon points="5.5,11 12,11 9.5,14.5 5.5,14.5" fill="#D92323"/><polygon points="14,11 20.5,11 18,14.5 11.5,14.5" fill="#1B3B9B"/><polygon points="22.5,11 29,11 26.5,14.5 20,14.5" fill="#D92323"/><polygon points="31,11 37.5,11 35,14.5 28.5,14.5" fill="#1B3B9B"/><polygon points="39.5,11 46,11 43.5,14.5 37,14.5" fill="#D92323"/><polygon points="48,11 58.5,11 58.5,14.5 45.5,14.5" fill="#1B3B9B"/><polygon points="5.5,49.5 12,49.5 9.5,53 5.5,53" fill="#1B3B9B"/><polygon points="14,49.5 20.5,49.5 18,53 11.5,53" fill="#D92323"/><polygon points="22.5,49.5 29,49.5 26.5,53 20,53" fill="#1B3B9B"/><polygon points="31,49.5 37.5,49.5 35,53 28.5,53" fill="#D92323"/><polygon points="39.5,49.5 46,49.5 43.5,53 37,53" fill="#1B3B9B"/><polygon points="48,49.5 58.5,49.5 58.5,53 45.5,53" fill="#D92323"/><rect x="8.8" y="14.5" width="46.4" height="35" rx="1" fill="#F5EFE2"/><rect x="11" y="17" width="14.2" height="7.4" rx="1.2" fill="#1B45A6"/><path d="M13 20.7 L18.1 19.6 L23.2 20.7 L18.1 21.1 Z" fill="#FFFFFF"/><rect x="42.4" y="16.5" width="10" height="11" fill="#FFFFFF" stroke="#CFC6B4" stroke-width="0.8"/><rect x="43.6" y="17.7" width="7.6" height="8.6" fill="#82C7E6"/><circle cx="19.8" cy="36.8" r="8.5" stroke="#1E3F99" stroke-width="1.2" stroke-dasharray="2.4 1"/><path d="M16.2 40.3 L23.2 33.3 M23.5 36.2 C27 34.8 31 37.6 38.5 36.2 M23.5 39.8 C27 38.4 31 41.2 38.5 39.8" stroke="#1E3F99" stroke-width="1.4" stroke-linecap="round"/></svg>',
    youtube: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.12C19.54 3.55 12 3.55 12 3.55s-7.54 0-9.4.53A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.12c1.86.53 9.4.53 9.4.53s7.54 0 9.4-.53a3 3 0 0 0 2.1-2.12A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.25 3.6-6.25 3.6Z"/></svg>',
    github: '<svg class="ico-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5A12 12 0 0 0 8.2 23.9c.6.1.82-.26.82-.58v-2.04c-3.34.72-4.04-1.6-4.04-1.6-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 12 .5Z"/></svg>'
  };

  /* ---------- Shared Header, Footer, Cart Sheet & Scroll Choreography ---------- */
  function mountShell(activePage, opts = {}) {
    const data = loadData();
    const s = data.site;
    const cur = getCurrency();
    const isHeroDark = !!opts.darkHeroTop;

    // 1. Scroll progress bar
    if (!document.getElementById('scrollProgress')) {
      const bar = document.createElement('div');
      bar.id = 'scrollProgress';
      bar.className = 'scroll-progress';
      document.body.prepend(bar);
    }

    // 2. Curved Floating Liquid-Glass Top Header
    const navItems = [
      { id: 'home', href: 'index.html', label: 'Home' },
      { id: 'oems', href: 'oems.html', label: 'Keeler & OEMs' },
      { id: 'about', href: 'about.html', label: 'Why Us' },
      { id: 'shop', href: 'shop.html', label: 'Shop' },
      { id: 'branches', href: 'branches.html', label: 'Branches' },
      { id: 'outreach', href: 'outreach.html', label: 'Outreach' },
      { id: 'contact', href: 'contact.html', label: 'Contact' }
    ];

    const headerHost = document.getElementById('uecHeaderHost');
    if (headerHost) {
      headerHost.innerHTML = `
        <header class="site-header ${isHeroDark ? '' : 'scrolled always-light'}" id="siteHeader">
          <div class="header-inner">
            <a href="index.html" class="brand" aria-label="${s.companyName} Home">
              <img src="${s.logoImg}" alt="${s.companyName} Emblem" class="brand-logo">
              <span class="brand-text-wrap">
                <span class="brand-name">${s.shortBrand}</span>
                <span class="brand-est">Est. ${s.estYear}</span>
              </span>
            </a>

            <nav class="nav-links" id="mainNav" aria-label="Main Navigation">
              ${navItems.map((n) => `<a href="${n.href}" class="${activePage === n.id ? 'active' : ''}">${n.label}</a>`).join('')}
              <div class="mobile-nav-extras">
                <a href="vision-ai/download.html" class="btn btn-primary btn-sm btn-block">📱 Vision AI Mobile App (Android &amp; iOS)</a>
                <a href="book.html" class="btn btn-navy btn-sm btn-block">📅 Book Checkup / Equipment Demo</a>
                <a href="orders.html" class="btn btn-outline btn-sm btn-block">📦 Track My Orders &amp; Saved Quotes</a>
                <a href="checkout.html" class="btn btn-outline btn-sm btn-block">💳 Go to Secure Checkout</a>
                <a href="admin.html" class="btn btn-outline btn-sm btn-block">⚙ Staff &amp; Admin CMS Portal</a>
                <a href="tel:+234${s.primaryPhone.replace(/\D/g, '').replace(/^0/, '')}" class="btn btn-outline btn-sm btn-block">☎ Call ${s.primaryPhone}</a>
              </div>
            </nav>

            <div class="header-actions">
              <select class="curr-select" id="headerCurrSelect" aria-label="Currency">
                <option value="NGN" ${cur === 'NGN' ? 'selected' : ''}>₦ NGN</option>
                <option value="USD" ${cur === 'USD' ? 'selected' : ''}>$ USD</option>
                <option value="GBP" ${cur === 'GBP' ? 'selected' : ''}>£ GBP</option>
                <option value="EUR" ${cur === 'EUR' ? 'selected' : ''}>€ EUR</option>
              </select>
              <button type="button" class="cart-trigger" id="openCartBtn" aria-label="Open Cart">
                <span>🛒</span>
                <span class="cart-badge" id="headerCartCount">0</span>
              </button>
              <a href="book.html" class="nav-cta-pill">Book Visit</a>
              <button type="button" class="menu-toggle" id="mobileMenuBtn" aria-label="Toggle menu" aria-expanded="false">☰</button>
            </div>
          </div>
        </header>`;
    }

    // 3. Architectural Signature Footer (Pre-Footer CTA + Bento Monolith Grid + Payment & OEM Trust Ribbon)
    const footerHost = document.getElementById('uecFooterHost');
    if (footerHost) {
      const cleanDial = (ph) => '+234' + ph.replace(/\D/g, '').replace(/^0/, '');
      footerHost.innerHTML = `
        <footer class="site-footer">
          <div class="footer-ambient-orb" aria-hidden="true"></div>
          <div class="wrap" style="position:relative; z-index:2;">
            <!-- Pre-Footer Executive Action Deck -->
            <div class="footer-cta-deck">
              <div class="footer-cta-copy">
                <span class="footer-live-pill"><i class="live-pulse-dot"></i> Victoria Island HQ · Multi-State Delivery · Est. ${s.estYear}</span>
                <h3>Equipping Nigeria’s Eye Hospitals &amp; Protecting Your Family’s Vision.</h3>
                <p>Book a clinical glaucoma eye checkup, schedule a Keeler showroom demonstration, track a live shipment, or generate a stamped hospital Pro-Forma LPO in seconds.</p>
              </div>
              <div class="footer-cta-actions">
                <a href="vision-ai/download.html" class="btn btn-white-glow btn-flash">📱 Get Vision AI App (Android / iOS) →</a>
                <a href="book.html" class="btn btn-glass-light">📅 Book Calendar Visit</a>
                <a href="https://wa.me/${s.whatsappNumber}?text=${encodeURIComponent(`Hello ${s.companyName}, I would like assistance from your Victoria Island HQ desk.`)}" target="_blank" rel="noopener" class="btn btn-primary">${ICONS.whatsapp} WhatsApp HQ</a>
              </div>
            </div>

            <!-- Main Architectural Footer Bento Grid -->
            <div class="footer-bento-grid">
              <!-- Column 1: Signature Brand Monolith Card -->
              <div class="footer-brand-card">
                <div class="footer-brand-lockup">
                  <img src="${s.logoImg}" alt="${s.companyName}" class="footer-brand-logo">
                  <div>
                    <strong class="footer-brand-title">${s.companyName}</strong>
                    <span class="footer-brand-sub">${s.subTagline} · Est. ${s.estYear}</span>
                  </div>
                </div>
                <p class="footer-brand-desc">
                  Nearly four decades of authentic British, German, US, Finnish &amp; Japanese ophthalmic engineering—major authorized distributor for <strong>Keeler (UK)</strong> with multi-state branches, certified biomedical repairs, and specialist clinical eye care.
                </p>
                <div class="footer-md-badge">
                  <span>Managing Director</span>
                  <strong>${s.mdName}</strong>
                </div>
                <div class="footer-socials">
                  <a href="${s.facebookUrl}" target="_blank" rel="noopener" class="footer-social-pill">${ICONS.facebook}<span>Facebook</span></a>
                  <a href="${s.instagramUrl}" target="_blank" rel="noopener" class="footer-social-pill">${ICONS.instagram}<span>Instagram</span></a>
                  <a href="${s.linkedinUrl}" target="_blank" rel="noopener" class="footer-social-pill">${ICONS.linkedin}<span>LinkedIn</span></a>
                </div>
              </div>

              <!-- Column 2: Shop & Orders -->
              <div class="footer-col">
                <h4>Shop &amp; Commerce</h4>
                <ul>
                  <li><a href="shop.html">Online Equipment &amp; Optical Shop</a></li>
                  <li><a href="oems.html">Keeler &amp; 10 Global Partner OEMs</a></li>
                  <li><a href="orders.html">Track Orders &amp; Saved Quotes</a></li>
                  <li><a href="checkout.html">Secure Multi-Gateway Checkout</a></li>
                  <li><a href="checkout.html?mode=proforma">Hospital Pro-Forma / LPO Desk</a></li>
                </ul>
              </div>

              <!-- Column 3: Clinical & Company -->
              <div class="footer-col">
                <h4>Clinical &amp; Branches</h4>
                <ul>
                  <li><a href="index.html">Flagship Home</a></li>
                  <li><a href="about.html">Heritage Since ${s.estYear} &amp; Repairs</a></li>
                  <li><a href="branches.html">Multi-State Hubs &amp; Delivery</a></li>
                  <li><a href="outreach.html">Clinical Team &amp; CSR Outreach</a></li>
                  <li><a href="vision-ai/download.html">Vision AI Mobile App (Android &amp; iOS)</a></li>
                  <li><a href="vision-ai/index.html?tab=saas">Partner Optician &amp; Clinic SaaS</a></li>
                  <li><a href="book.html">Calendar Eye Checkup Booking</a></li>
                  <li><a href="contact.html">Direct Contact &amp; FAQs</a></li>
                </ul>
              </div>

              <!-- Column 4: Flagship HQ Contact Card -->
              <div class="footer-hq-card">
                <div class="footer-hq-eyebrow">★ FLAGSHIP HEADQUARTERS</div>
                <p class="footer-hq-addr">${s.hqAddress}</p>
                <div class="footer-hq-hours">
                  <div><span>Mon – Fri</span><strong>${s.hoursWeekday}</strong></div>
                  <div><span>Saturday</span><strong>${s.hoursSaturday}</strong></div>
                </div>
                <div class="footer-hq-phones">
                  ${(s.contactDirectory && s.contactDirectory.length
                    ? s.contactDirectory
                    : [
                        { label: 'Front Desk / Retail', phone: '0805 619 9083', primary: true },
                        { label: 'MD — Unique Eye Centre Ltd.', phone: s.primaryPhone, primary: true },
                        { label: 'Marketing', phone: '0805 619 9086' },
                        { label: 'Marketing', phone: '0805 619 9078' },
                        { label: 'Fola Agoro Branch', phone: '0805 619 9070' },
                        { label: 'Shomolu Branch', phone: '0805 619 9072' },
                        { label: 'Ajah Branch', phone: '0805 619 9077' }
                      ]
                  ).map((entry) => `<a href="tel:${cleanDial(entry.phone)}" class="footer-phone-chip ${entry.primary ? 'primary' : ''}" title="${entry.label}: ${entry.phone}"><span>☎ ${entry.label}</span><strong>${entry.phone}</strong></a>`).join('')}
                </div>
                <div class="footer-hq-links">
                  <a href="mailto:${s.email}">${ICONS.mailEnvelope}<span>${s.email}</span></a>
                  <a href="${s.mapsUrl}" target="_blank" rel="noopener" style="color:#7dd3fc;">📍 Google Maps Directions ↗</a>
                </div>
              </div>
            </div>

            <!-- Payment Rails & OEM Trust Ribbon -->
            <div class="footer-trust-ribbon" aria-label="Supported payment gateways and OEM certifications">
              <span class="trust-label">Verified Payments &amp; Standards</span>
              <div class="trust-pills">
                <span class="trust-pill ng">Paystack NG</span>
                <span class="trust-pill ng">Flutterwave</span>
                <span class="trust-pill ng">OPay / NIBSS</span>
                <span class="trust-pill">PayPal Global</span>
                <span class="trust-pill">Stripe 3DS</span>
                <span class="trust-pill">Hospital LPO</span>
                <span class="trust-pill oem">★ Keeler UK Authorized</span>
                <span class="trust-pill oem">All 36 States + FCT</span>
              </div>
            </div>

            <!-- Refined Legal & Platform Signature Base -->
            <div class="footer-bottom">
              <div class="footer-legal">
                <span>© ${s.estYear}–2026 <strong>${s.companyName}</strong>. All rights reserved.</span>
                <span class="footer-dot">·</span>
                <span>Google Rating ★ ${s.ratingText}</span>
                <span class="footer-dot">·</span>
                <span>Engineered by <strong>Nosakhare Alex Usiomoifo (Sir A)</strong></span>
              </div>
              <div class="footer-bottom-actions">
                <a href="orders.html" class="sira-credit">📦 My Orders</a>
                <a href="admin.html" class="sira-credit admin-pill">⚙ Admin &amp; Sub-Admin CMS</a>
                <button type="button" class="sira-credit" style="cursor:pointer;" onclick="window.SiraWelcomeCookie && window.SiraWelcomeCookie.openCookieSettings()">🛡️ Cookie Preferences</button>
                <a href="https://discointrade.github.io/siraOS/founder/" target="_blank" rel="noopener" class="sira-credit">✦ Sir A Studios &amp; NT Network Solutions</a>
              </div>
            </div>
          </div>
        </footer>`;
    }

    // 4. Portable Floating Command Cart Sheet & WhatsApp Concierge
    if (!opts.hideCartAndFab && !document.getElementById('cartDrawer')) {
      const shellExtras = document.createElement('div');
      const waMarkup = opts.hideFab ? '' : `
        <a class="wa-fab" href="https://wa.me/${s.whatsappNumber}?text=${encodeURIComponent(`Hello ${s.companyName}, I visited your online platform and would like assistance.`)}" target="_blank" rel="noopener" aria-label="Chat with Unique Eye Centre on WhatsApp">
          <i class="live-pulse-dot"></i>
          <span>${ICONS.whatsapp} WhatsApp</span>
        </a>`;
      shellExtras.innerHTML = `${waMarkup}
        <div class="drawer-backdrop" id="cartBackdrop"></div>
        <aside class="cart-drawer" id="cartDrawer" aria-label="Portable Order Cart">
          <div class="drawer-head">
            <div>
              <h3>🛒 Portable Order &amp; Quote Cart</h3>
              <small>Live Stock · Instant Checkout · Save Hospital Quotes</small>
            </div>
            <button type="button" class="icon-close" id="closeCartBtn" aria-label="Close Cart">✕</button>
          </div>
          <div class="cart-tabs-bar">
            <button type="button" class="cart-tab-pill active" data-cart-tab="cart" onclick="UEC.setCartTab('cart')">🛒 Active Cart (<span id="cartTabCount">0</span>)</button>
            <button type="button" class="cart-tab-pill" data-cart-tab="saved" onclick="UEC.setCartTab('saved')">♡ Saved Shortlist (<span id="wishTabCount">0</span>)</button>
          </div>
          <div class="free-ship-wrap" id="cartFreeShipBar"></div>
          <div class="drawer-items" id="cartItemsList"></div>
          <div class="drawer-foot">
            <div class="summary-row"><span>Items Subtotal</span><strong id="cartSubtotal">₦0</strong></div>
            <div class="summary-row total"><span>Estimated Total</span><span id="cartTotal">₦0</span></div>
            <div style="display:grid; gap:8px;">
              <a href="checkout.html" class="btn btn-primary btn-flash btn-block">Proceed to Executive Checkout →</a>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                <button type="button" class="btn btn-outline btn-sm" onclick="UEC.saveCartAsQuote()">🔖 Save Quote</button>
                <a href="orders.html" class="btn btn-navy btn-sm">📦 My Orders</a>
              </div>
            </div>
          </div>
        </aside>`;
      document.body.appendChild(shellExtras);
    }

    // 5. Bind Header Controls
    const currSel = document.getElementById('headerCurrSelect');
    if (currSel) {
      currSel.addEventListener('change', (e) => {
        setCurrency(e.target.value);
        refreshCartUI();
        showToast(`Display currency updated to ${e.target.value}`);
      });
    }
    document.getElementById('openCartBtn')?.addEventListener('click', openCartSheet);
    document.getElementById('closeCartBtn')?.addEventListener('click', closeCartSheet);
    document.getElementById('cartBackdrop')?.addEventListener('click', closeCartSheet);

    // Mobile drawer toggle
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mainNav = document.getElementById('mainNav');
    window.closeMobileMenu = function () {
      if (mainNav) mainNav.classList.remove('open');
      if (mobileBtn) {
        mobileBtn.setAttribute('aria-expanded', 'false');
        mobileBtn.textContent = '☰';
      }
    };
    if (mobileBtn && mainNav) {
      mobileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = mainNav.classList.toggle('open');
        mobileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        mobileBtn.textContent = open ? '✕' : '☰';
      });
      document.addEventListener('click', (e) => {
        if (mainNav.classList.contains('open') && !mainNav.contains(e.target) && e.target !== mobileBtn) {
          window.closeMobileMenu();
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCartSheet();
        window.closeMobileMenu();
        document.querySelectorAll('.modal-wrap.open').forEach((m) => m.classList.remove('open'));
      }
    });

    refreshCartUI();
    initMotionAndReveals(isHeroDark);
  }

  function initMotionAndReveals(isHeroDark) {
    const header = document.getElementById('siteHeader');
    const progress = document.getElementById('scrollProgress');

    // Specular card hover glow
    document.querySelectorAll('[data-specular]').forEach((card) => {
      if (card._specBound) return;
      card._specBound = true;
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
        card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      }, { passive: true });
    });

    // Safe Progressive Reveal (NEVER hides content permanently!)
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
    const revealNow = () => {
      const vh = window.innerHeight || 900;
      revealEls.forEach((el) => {
        if (el.classList.contains('in')) return;
        if (el.getBoundingClientRect().top < vh * 1.12) el.classList.add('in');
      });
    };
    if ('IntersectionObserver' in window && revealEls.length) {
      document.documentElement.classList.add('js-reveal-ready');
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            obs.unobserve(en.target);
          }
        });
      }, { threshold: 0.01, rootMargin: '100px 0px 100px 0px' });
      revealEls.forEach((el) => obs.observe(el));
      revealNow();
    } else {
      revealEls.forEach((el) => el.classList.add('in'));
    }

    // Count-up KPIs
    const countEls = Array.from(document.querySelectorAll('[data-count-to]'));
    if ('IntersectionObserver' in window && countEls.length) {
      const cObs = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const el = en.target;
          cObs.unobserve(el);
          const target = parseFloat(el.dataset.countTo || '0');
          const dec = parseInt(el.dataset.decimals || '0', 10);
          const pre = el.dataset.prefix || '';
          const suf = el.dataset.suffix || '';
          const start = performance.now();
          const dur = 1050;
          function tick(now) {
            const t = Math.min(1, (now - start) / dur);
            const val = target * (1 - Math.pow(1 - t, 3));
            el.textContent = pre + (dec ? val.toFixed(dec) : Math.round(val).toLocaleString('en-US')) + suf;
            if (t < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
      }, { threshold: 0.25 });
      countEls.forEach((el) => cObs.observe(el));
    }

    // Unified rAF Scroll Listener
    let ticking = false;
    function onFrame() {
      const sy = window.scrollY || 0;
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progress) progress.style.transform = `scaleX(${Math.min(1, sy / maxS)})`;
      if (header && isHeroDark) header.classList.toggle('scrolled', sy > 56);
      revealNow();
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(onFrame); }
    }, { passive: true });
    onFrame();
  }

  /* ---------- Admin Session & Audit Helpers ---------- */
  function logAudit(actor, action) {
    const data = loadData();
    const now = new Date().toLocaleString('en-GB', { hour12: false }) + ' WAT';
    data.auditLog.unshift({ ts: now, actor, action });
    data.auditLog = data.auditLog.slice(0, 80);
    saveData(data);
  }

  function getAdminSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const id = JSON.parse(raw).id;
      const data = loadData();
      return data.staff.find((st) => st.id === id && st.active) || null;
    } catch {
      return null;
    }
  }

  function setAdminSession(staffObj) {
    if (!staffObj) sessionStorage.removeItem(SESSION_KEY);
    else sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: staffObj.id }));
  }

  window.UEC = {
    ICONS,
    DEFAULT_DATA,
    CURRENCY_RATES,
    loadData,
    saveData,
    resetData,
    loadCart,
    saveCart,
    getCurrency,
    setCurrency,
    formatMoney,
    showToast,
    addToCart,
    updateCartQty,
    clearCart,
    getCartDetails,
    refreshCartUI,
    openCartSheet,
    closeCartSheet,
    setCartTab,
    getWishlist,
    toggleWishlist,
    getCompare,
    toggleCompare,
    clearCompare,
    getSavedQuotes,
    saveCartAsQuote,
    restoreQuoteToCart,
    deleteSavedQuote,
    buildCalendarLinks,
    downloadIcs,
    compressImageFile,
    mountShell,
    logAudit,
    getAdminSession,
    setAdminSession
  };

  // Load shared Serene Welcome Preloader (24h/IP cache) & Luxury Cookie Consent
  if (!document.getElementById('siraWelcomeCookieScript')) {
    const sws = document.createElement('script');
    sws.id = 'siraWelcomeCookieScript';
    sws.src = '../assets/sira-welcome-cookie.js?v=1.0';
    sws.defer = true;
    document.head.appendChild(sws);
  }
})();
