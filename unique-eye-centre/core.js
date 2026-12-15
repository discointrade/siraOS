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
      whatsappNumber: '2348033466876',
      extraPhones: ['0805 619 9070', '0805 619 9086', '0808 552 6370', '0805 619 9072', '0805 619 9083'],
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
        'MULTI-STATE BRANCHES: VICTORIA ISLAND HQ · AJAH · PALM GROOVE · GARKI ABUJA',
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
          eyebrow: 'Multi-State Presence · Victoria Island · Ajah · Palm Groove · Garki Abuja',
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

    branches: [
      {
        id: 'vi-hq',
        name: 'Victoria Island Flagship HQ',
        state: 'Lagos State',
        tag: '★ Flagship Headquarters',
        isHq: true,
        address: 'Suite 101, Edo House (Edo State Liaison Office), Plot 1225, Ahmadu Bello Way / Bishop Oluwole St., Victoria Island, Lagos 106104',
        phone: '0803 346 6876 / 0805 619 9070',
        hours: 'Mon–Fri 8:30 AM – 5:30 PM · Sat 9:30 AM – 3:30 PM',
        services: ['Ophthalmic Equipment Showroom', 'Keeler & OEM Institutional Desk', 'Optical Dispensing & Eye Checkup', 'Biomedical Repair & Calibration Lab'],
        deliveryBaseNgn: 0
      },
      {
        id: 'garki-abuja',
        name: 'Garki Regional Branch',
        state: 'Abuja (FCT)',
        tag: 'Federal Capital Hub',
        isHq: false,
        address: 'Garki Commercial District, Abuja, Federal Capital Territory (Call ahead for showroom/clinic direction)',
        phone: '0805 619 9086 / 0808 552 6370',
        hours: 'Mon–Fri 8:30 AM – 5:00 PM · Sat 10:00 AM – 3:00 PM',
        services: ['Federal Hospital & Ministry LPO Desk', 'Northern & North-Central Distribution', 'Equipment Demonstrations', 'Optical & Clinical Consultations'],
        deliveryBaseNgn: 18000
      },
      {
        id: 'palmgroove',
        name: 'Palm Groove Branch',
        state: 'Lagos Mainland',
        tag: 'Lagos Mainland Hub',
        isHq: false,
        address: 'Palm Groove / Ikorodu Road Axis, Lagos Mainland (Appointments recommended)',
        phone: '0805 619 9072 / 0803 346 6876',
        hours: 'Mon–Fri 8:30 AM – 5:30 PM · Sat 9:30 AM – 3:30 PM',
        services: ['Mainland Consumables Pickup', 'Optical Frames & Lenses', 'Clinical Eye Checkups', 'Instrument Drop-Off for Servicing'],
        deliveryBaseNgn: 7500
      },
      {
        id: 'ajah-lagos',
        name: 'Ajah / Lekki Corridor Branch',
        state: 'Lagos Island Axis',
        tag: 'Lekki–Epe Hub',
        isHq: false,
        address: 'Ajah / Lekki-Epe Expressway Axis, Lagos State (Call ahead to confirm stock or clinic slot)',
        phone: '0805 619 9083 / 0803 346 6876',
        hours: 'Mon–Fri 9:00 AM – 5:30 PM · Sat 10:00 AM – 3:00 PM',
        services: ['Fast Island Consumables Dispatch', 'Optical Boutique & Eye Supplements', 'Vision Screening Appointments'],
        deliveryBaseNgn: 7500
      }
    ],

    payments: {
      paystack: {
        enabled: true,
        label: 'Paystack (Nigeria — Cards, Bank Transfer, USSD, Apple Pay)',
        publicKey: 'pk_live_uniqueeyecentre_configure_in_admin',
        mode: 'Live / Preview Ready',
        currencies: 'NGN · USD'
      },
      flutterwave: {
        enabled: true,
        label: 'Flutterwave (Nigeria & Pan-African Cards, Transfer, Barter)',
        publicKey: 'FLWPUBK-uniqueeyecentre-configure-in-admin',
        mode: 'Live / Preview Ready',
        currencies: 'NGN · USD · GBP · EUR'
      },
      opayTransfer: {
        enabled: true,
        label: 'Instant NIBSS / OPay / Corporate Bank Transfer',
        bankName: 'First Bank / Zenith Corporate (Update in Admin CMS)',
        accountName: 'Unique Eye Centre Limited',
        accountNumber: '2014-XXXX-89 (Configure in Admin)',
        usdSwift: 'Domiciliary USD Wire Available on Invoice'
      },
      paypal: {
        enabled: true,
        label: 'PayPal Global Express (USD · GBP · EUR)',
        clientId: 'paypal_live_client_id_configure_in_admin',
        merchantEmail: 'uniqueeyecustomerservice@gmail.com'
      },
      stripe: {
        enabled: true,
        label: 'Stripe International Cards, Apple Pay & Google Pay',
        publishableKey: 'pk_live_stripe_configure_in_admin'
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

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return deepClone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return {
        ...deepClone(DEFAULT_DATA),
        ...parsed,
        site: { ...deepClone(DEFAULT_DATA.site), ...(parsed.site || {}) },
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

  function refreshCartUI() {
    const det = getCartDetails();
    document.querySelectorAll('#headerCartCount, [data-cart-count]').forEach((el) => {
      el.textContent = String(det.count);
    });
    const listEl = document.getElementById('cartItemsList');
    if (!listEl) return;
    if (!det.items.length) {
      listEl.innerHTML = `
        <div class="cart-empty">
          <div style="font-size:2.4rem; margin-bottom:10px;">🛒</div>
          <strong style="color:#000; display:block; margin-bottom:6px; font-family:var(--font-display); font-size:1.15rem;">Your order cart is empty</strong>
          <p style="font-size:0.86rem; margin:0 0 16px;">Add Keeler instruments, consumables, eye supplements, or clinical checkups to check out with Paystack, Flutterwave, PayPal, Stripe, or Hospital LPO.</p>
          <a href="shop.html" class="btn btn-navy btn-sm">Browse Online Shop →</a>
        </div>`;
    } else {
      listEl.innerHTML = det.items.map((item) => `
        <div class="cart-item">
          <img src="${item.img}" alt="${item.name}">
          <div>
            <div class="cart-item-title">${item.name}</div>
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
                <a href="book.html" class="btn btn-primary btn-sm btn-block">📅 Book Checkup / Equipment Demo</a>
                <a href="checkout.html" class="btn btn-navy btn-sm btn-block">💳 Go to Secure Checkout</a>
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

    // 3. Footer
    const footerHost = document.getElementById('uecFooterHost');
    if (footerHost) {
      footerHost.innerHTML = `
        <footer class="site-footer">
          <div class="wrap">
            <div class="footer-grid">
              <div class="footer-col">
                <div style="display:flex; align-items:center; gap:12px; margin-bottom:14px;">
                  <img src="${s.logoImg}" alt="${s.companyName}" style="width:54px; height:34px; border-radius:8px; object-fit:contain;">
                  <div>
                    <strong style="color:#ffffff; display:block; font-family:var(--font-display); font-size:1.05rem;">${s.companyName.toUpperCase()}</strong>
                    <span style="font-size:0.75rem; color:#fda4af; font-weight:700;">${s.subTagline} · Est. ${s.estYear}</span>
                  </div>
                </div>
                <p style="font-size:0.86rem; line-height:1.65; margin:0 0 12px; color:rgba(255,255,255,0.74);">
                  Nigeria’s trusted major distributor for Keeler and 10+ global ophthalmic brands, with multi-state branches, nationwide biomedical servicing, turnkey clinic setup, and specialist eye care.
                </p>
                <div style="font-size:0.84rem; color:#ffffff; font-weight:700;">Managing Director: ${s.mdName}</div>
              </div>

              <div class="footer-col">
                <h4>Explore Pages</h4>
                <ul>
                  <li><a href="index.html">Flagship Home</a></li>
                  <li><a href="oems.html">Keeler &amp; Global Partner Brands</a></li>
                  <li><a href="about.html">Heritage, Repairs &amp; Clinic Setup</a></li>
                  <li><a href="shop.html">Online Equipment &amp; Optical Shop</a></li>
                  <li><a href="book.html">Book Medical Checkup &amp; Calendar</a></li>
                  <li><a href="checkout.html">Secure Multi-Gateway Checkout</a></li>
                </ul>
              </div>

              <div class="footer-col">
                <h4>Multi-State Branches</h4>
                <ul>
                  ${data.branches.map((b) => `<li><a href="branches.html#${b.id}">${b.name} (${b.state})</a></li>`).join('')}
                  <li><a href="outreach.html">Clinical Team &amp; CSR Outreach</a></li>
                  <li><a href="admin.html" style="color:#7dd3fc; font-weight:800;">⚙ Admin &amp; Staff CMS Portal →</a></li>
                </ul>
              </div>

              <div class="footer-col">
                <h4>Direct Contact</h4>
                <ul>
                  <li><a href="tel:+234${s.primaryPhone.replace(/\D/g, '').replace(/^0/, '')}">☎ ${s.primaryPhone}</a></li>
                  ${s.extraPhones.slice(0, 2).map((p) => `<li><a href="tel:+234${p.replace(/\D/g, '').replace(/^0/, '')}">☎ ${p}</a></li>`).join('')}
                  <li><a href="mailto:${s.email}">✉ ${s.email}</a></li>
                  <li><a href="${s.facebookUrl}" target="_blank" rel="noopener">Facebook · Unique Eye Centre Ltd</a></li>
                  <li><a href="${s.instagramUrl}" target="_blank" rel="noopener">Instagram · @uniqueeyecentrecares</a></li>
                  <li><a href="${s.linkedinUrl}" target="_blank" rel="noopener">LinkedIn · Unique Eye Centre Ltd</a></li>
                </ul>
              </div>
            </div>

            <div class="footer-bottom">
              <span>© ${s.estYear}–2026 ${s.companyName}. All rights reserved. Victoria Island HQ, Lagos.</span>
              <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                <a href="admin.html" class="sira-credit">⚙ Staff &amp; Admin CMS</a>
                <a href="https://discointrade.github.io/siraOS/siraos/" target="_blank" rel="noopener" class="sira-credit">✦ Digital Platform crafted with Sir A Studios &amp; siraOS</a>
              </div>
            </div>
          </div>
        </footer>`;
    }

    // 4. Shared Cart Command Sheet & Floating WhatsApp Concierge (skip on Admin; allow hideFab on Checkout)
    if (!opts.hideCartAndFab && !document.getElementById('cartDrawer')) {
      const shellExtras = document.createElement('div');
      const waMarkup = opts.hideFab ? '' : `
        <a class="wa-fab" href="https://wa.me/${s.whatsappNumber}?text=${encodeURIComponent(`Hello ${s.companyName}, I visited your online platform and would like assistance.`)}" target="_blank" rel="noopener" aria-label="Chat with Unique Eye Centre on WhatsApp">
          <i class="live-pulse-dot"></i>
          <span>💬 WhatsApp</span>
        </a>`;
      shellExtras.innerHTML = `${waMarkup}
        <div class="drawer-backdrop" id="cartBackdrop"></div>
        <aside class="cart-drawer" id="cartDrawer" aria-label="Order Cart">
          <div class="drawer-head">
            <div>
              <h3>🛒 Your Order &amp; Quote Cart</h3>
              <small>Paystack · Flutterwave · PayPal · Stripe · LPO</small>
            </div>
            <button type="button" class="icon-close" id="closeCartBtn" aria-label="Close Cart">✕</button>
          </div>
          <div class="drawer-items" id="cartItemsList"></div>
          <div class="drawer-foot">
            <div class="summary-row"><span>Items Subtotal</span><strong id="cartSubtotal">₦0</strong></div>
            <div class="summary-row total"><span>Estimated Total</span><span id="cartTotal">₦0</span></div>
            <div style="display:grid; gap:8px;">
              <a href="checkout.html" class="btn btn-primary btn-flash btn-lg btn-block">Proceed to Full Checkout →</a>
              <a href="checkout.html?mode=proforma" class="btn btn-outline btn-sm btn-block">📄 Request Hospital Pro-Forma / LPO</a>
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
    buildCalendarLinks,
    downloadIcs,
    compressImageFile,
    mountShell,
    logAudit,
    getAdminSession,
    setAdminSession
  };
})();
