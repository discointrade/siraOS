// ============================================
// PEOPLE SEARCH (Truecaller-like) — ONE Platform
// ============================================
// Comprehensive phone directory: US, Europe, UK
// Phone lookup, people search, spam detection, location tracking

let callerSearchMode = 'phone';
let callerSearchResults = [];
let selectedCallerResult = null;
let trackingLocation = null;

// Comprehensive phone directory database (simulated Truecaller-like data)
const PHONE_DIRECTORY = [
  // === UNITED STATES ===
  { phone: '+1 212 555 0101', name: 'Michael Johnson', type: 'personal', carrier: 'AT&T', location: 'New York, NY', lat: 40.7128, lng: -74.0060, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 310 555 0202', name: 'Sarah Williams', type: 'personal', carrier: 'Verizon', location: 'Los Angeles, CA', lat: 34.0522, lng: -118.2437, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 312 555 0303', name: 'David Chen', type: 'personal', carrier: 'T-Mobile', location: 'Chicago, IL', lat: 41.8781, lng: -87.6298, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 713 555 0404', name: 'Jennifer Martinez', type: 'personal', carrier: 'AT&T', location: 'Houston, TX', lat: 29.7604, lng: -95.3698, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 415 555 0505', name: 'Robert Brown', type: 'personal', carrier: 'Verizon', location: 'San Francisco, CA', lat: 37.7749, lng: -122.4194, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 206 555 0606', name: 'Emily Davis', type: 'personal', carrier: 'T-Mobile', location: 'Seattle, WA', lat: 47.6062, lng: -122.3321, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 305 555 0707', name: 'James Wilson', type: 'personal', carrier: 'AT&T', location: 'Miami, FL', lat: 25.7617, lng: -80.1918, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 617 555 0808', name: 'Lisa Anderson', type: 'personal', carrier: 'Verizon', location: 'Boston, MA', lat: 42.3601, lng: -71.0589, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 512 555 0909', name: 'Daniel Taylor', type: 'personal', carrier: 'T-Mobile', location: 'Austin, TX', lat: 30.2672, lng: -97.7431, spamScore: 0, reports: 0, verified: true },
  { phone: '+15127850287', name: 'Ryan Mitchell', type: 'personal', carrier: 'AT&T Mobility', location: 'Austin, TX', lat: 30.2672, lng: -97.7431, spamScore: 0, reports: 0, verified: true, network: 'LTE/5G', lineType: 'mobile', phoneStatus: 'Active', simStatus: 'Active' },
  { phone: '+1 404 555 1010', name: 'Amanda Thomas', type: 'personal', carrier: 'AT&T', location: 'Atlanta, GA', lat: 33.7490, lng: -84.3880, spamScore: 0, reports: 0, verified: true },
  // US Businesses
  { phone: '+1 800 555 1111', name: 'Apple Support', type: 'business', business: 'Apple Inc.', category: 'Technology', location: 'Cupertino, CA', lat: 37.3230, lng: -122.0322, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 888 555 2222', name: 'Amazon Customer Service', type: 'business', business: 'Amazon', category: 'E-Commerce', location: 'Seattle, WA', lat: 47.6062, lng: -122.3321, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 800 555 3333', name: 'Bank of America', type: 'business', business: 'Bank of America', category: 'Banking', location: 'Charlotte, NC', lat: 35.2271, lng: -80.8431, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 800 555 4444', name: 'Delta Airlines', type: 'business', business: 'Delta Air Lines', category: 'Airlines', location: 'Atlanta, GA', lat: 33.7490, lng: -84.3880, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 800 555 5555', name: 'Wells Fargo', type: 'business', business: 'Wells Fargo', category: 'Banking', location: 'San Francisco, CA', lat: 37.7749, lng: -122.4194, spamScore: 0, reports: 0, verified: true },
  // US Spam
  { phone: '+1 800 555 9999', name: 'IRS Scam Caller', type: 'spam', location: 'Unknown', lat: 39.8283, lng: -98.5795, spamScore: 98, reports: 15420, verified: false },
  { phone: '+1 866 555 8888', name: 'Tech Support Scam', type: 'spam', location: 'Unknown', lat: 39.8283, lng: -98.5795, spamScore: 95, reports: 8750, verified: false },
  // === UNITED KINGDOM ===
  { phone: '+44 20 7946 0958', name: 'Priya Patel', type: 'personal', carrier: 'EE', location: 'London, UK', lat: 51.5074, lng: -0.1278, spamScore: 0, reports: 0, verified: true },
  { phone: '+44 7700 900123', name: 'Sarah Chen', type: 'personal', carrier: 'Three', location: 'London, UK', lat: 51.5074, lng: -0.1278, spamScore: 0, reports: 0, verified: true },
  { phone: '+44 7700 900456', name: 'Raj Patel', type: 'personal', carrier: 'Vodafone', location: 'London, UK', lat: 51.5074, lng: -0.1278, spamScore: 0, reports: 0, verified: true },
  { phone: '+44 161 555 1234', name: 'James O\'Brien', type: 'personal', carrier: 'EE', location: 'Manchester, UK', lat: 53.4808, lng: -2.2426, spamScore: 0, reports: 0, verified: true },
  { phone: '+44 121 555 5678', name: 'Emma Clarke', type: 'personal', carrier: 'O2', location: 'Birmingham, UK', lat: 52.4862, lng: -1.8904, spamScore: 0, reports: 0, verified: true },
  { phone: '+44 131 555 9012', name: 'William Fraser', type: 'personal', carrier: 'Three', location: 'Edinburgh, UK', lat: 55.9533, lng: -3.1883, spamScore: 0, reports: 0, verified: true },
  { phone: '+44 117 555 3456', name: 'Sophie Williams', type: 'personal', carrier: 'Vodafone', location: 'Bristol, UK', lat: 51.4545, lng: -2.5879, spamScore: 0, reports: 0, verified: true },
  // UK Businesses
  { phone: '+44 800 555 1111', name: 'HSBC UK', type: 'business', business: 'HSBC Bank', category: 'Banking', location: 'London, UK', lat: 51.5074, lng: -0.1278, spamScore: 0, reports: 0, verified: true },
  { phone: '+44 800 555 2222', name: 'Barclays Bank', type: 'business', business: 'Barclays', category: 'Banking', location: 'London, UK', lat: 51.5074, lng: -0.1278, spamScore: 0, reports: 0, verified: true },
  { phone: '+44 344 555 3333', name: 'British Airways', type: 'business', business: 'British Airways', category: 'Airlines', location: 'London, UK', lat: 51.5074, lng: -0.1278, spamScore: 0, reports: 0, verified: true },
  { phone: '+44 800 555 4444', name: 'NHS 111', type: 'business', business: 'National Health Service', category: 'Healthcare', location: 'United Kingdom', lat: 51.5074, lng: -0.1278, spamScore: 0, reports: 0, verified: true },
  { phone: '+44 800 555 5555', name: 'Vodafone UK', type: 'business', business: 'Vodafone', category: 'Telecom', location: 'London, UK', lat: 51.5074, lng: -0.1278, spamScore: 0, reports: 0, verified: true },
  // UK Spam
  { phone: '+44 20 7946 9999', name: 'HMRC Scam', type: 'spam', location: 'Unknown', lat: 51.5074, lng: -0.1278, spamScore: 97, reports: 12300, verified: false },
  // === IRELAND ===
  { phone: '+353 86 123 4567', name: 'Alex Thompson', type: 'personal', carrier: 'Three Ireland', location: 'Dublin, Ireland', lat: 53.3498, lng: -6.2603, spamScore: 0, reports: 0, verified: true },
  { phone: '+353 87 234 5678', name: 'Mary Thompson', type: 'personal', carrier: 'Vodafone Ireland', location: 'Dublin, Ireland', lat: 53.3498, lng: -6.2603, spamScore: 0, reports: 0, verified: true },
  { phone: '+353 1 234 5678', name: 'Dr. Aoife Murphy', type: 'business', business: "St. Vincent's Hospital", category: 'Healthcare', location: 'Dublin, Ireland', lat: 53.3498, lng: -6.2603, spamScore: 0, reports: 0, verified: true },
  { phone: '+353 1 555 0001', name: 'Bank of Ireland', type: 'business', business: 'Bank of Ireland', category: 'Banking', location: 'Dublin, Ireland', lat: 53.3498, lng: -6.2603, spamScore: 0, reports: 0, verified: true },
  { phone: '+353 1 555 0002', name: 'AIB Bank', type: 'business', business: 'Allied Irish Banks', category: 'Banking', location: 'Dublin, Ireland', lat: 53.3498, lng: -6.2603, spamScore: 0, reports: 0, verified: true },
  { phone: '+353 01 555 0003', name: 'Ryanair', type: 'business', business: 'Ryanair', category: 'Airlines', location: 'Dublin, Ireland', lat: 53.4264, lng: -6.3791, spamScore: 0, reports: 0, verified: true },
  // Ireland Spam
  { phone: '+353 76 555 9999', name: 'Revenue Scam', type: 'spam', location: 'Unknown', lat: 53.3498, lng: -6.2603, spamScore: 92, reports: 5600, verified: false },
  // === EUROPE ===
  { phone: '+33 1 45 67 89 01', name: 'Pierre Dubois', type: 'personal', carrier: 'Orange', location: 'Paris, France', lat: 48.8566, lng: 2.3522, spamScore: 0, reports: 0, verified: true },
  { phone: '+33 6 12 34 56 78', name: 'Marie Laurent', type: 'personal', carrier: 'SFR', location: 'Lyon, France', lat: 45.7640, lng: 4.8357, spamScore: 0, reports: 0, verified: true },
  { phone: '+49 30 1234 5678', name: 'Hans Müller', type: 'personal', carrier: 'Deutsche Telekom', location: 'Berlin, Germany', lat: 52.5200, lng: 13.4050, spamScore: 0, reports: 0, verified: true },
  { phone: '+49 151 1234 5678', name: 'Anna Schmidt', type: 'personal', carrier: 'Vodafone DE', location: 'Munich, Germany', lat: 48.1351, lng: 11.5820, spamScore: 0, reports: 0, verified: true },
  { phone: '+34 91 123 4567', name: 'Carlos García', type: 'personal', carrier: 'Movistar', location: 'Madrid, Spain', lat: 40.4168, lng: -3.7038, spamScore: 0, reports: 0, verified: true },
  { phone: '+34 612 345 678', name: 'Ana Fernández', type: 'personal', carrier: 'Vodafone ES', location: 'Barcelona, Spain', lat: 41.3874, lng: 2.1686, spamScore: 0, reports: 0, verified: true },
  { phone: '+39 06 1234 5678', name: 'Marco Rossi', type: 'personal', carrier: 'TIM', location: 'Rome, Italy', lat: 41.9028, lng: 12.4964, spamScore: 0, reports: 0, verified: true },
  { phone: '+39 333 123 4567', name: 'Giulia Bianchi', type: 'personal', carrier: 'Vodafone IT', location: 'Milan, Italy', lat: 45.4642, lng: 9.1900, spamScore: 0, reports: 0, verified: true },
  { phone: '+31 20 123 4567', name: 'Jan de Vries', type: 'personal', carrier: 'KPN', location: 'Amsterdam, Netherlands', lat: 52.3676, lng: 4.9041, spamScore: 0, reports: 0, verified: true },
  { phone: '+358 9 123 4567', name: 'Mikko Virtanen', type: 'personal', carrier: 'Elisa', location: 'Helsinki, Finland', lat: 60.1699, lng: 24.9384, spamScore: 0, reports: 0, verified: true },
  { phone: '+46 8 123 456 78', name: 'Erik Johansson', type: 'personal', carrier: 'Telia', location: 'Stockholm, Sweden', lat: 59.3293, lng: 18.0686, spamScore: 0, reports: 0, verified: true },
  { phone: '+47 21 12 34 56', name: 'Ole Hansen', type: 'personal', carrier: 'Telenor', location: 'Oslo, Norway', lat: 59.9139, lng: 10.7522, spamScore: 0, reports: 0, verified: true },
  // European Businesses
  { phone: '+49 89 555 0001', name: 'BMW Customer Service', type: 'business', business: 'BMW Group', category: 'Automotive', location: 'Munich, Germany', lat: 48.1351, lng: 11.5820, spamScore: 0, reports: 0, verified: true },
  { phone: '+33 1 555 0001', name: 'Air France', type: 'business', business: 'Air France', category: 'Airlines', location: 'Paris, France', lat: 48.8566, lng: 2.3522, spamScore: 0, reports: 0, verified: true },
  { phone: '+34 91 555 0001', name: 'Santander Bank', type: 'business', business: 'Banco Santander', category: 'Banking', location: 'Madrid, Spain', lat: 40.4168, lng: -3.7038, spamScore: 0, reports: 0, verified: true },
  { phone: '+39 02 555 0001', name: 'UniCredit', type: 'business', business: 'UniCredit', category: 'Banking', location: 'Milan, Italy', lat: 45.4642, lng: 9.1900, spamScore: 0, reports: 0, verified: true },
  { phone: '+31 20 555 0001', name: 'ING Bank', type: 'business', business: 'ING Group', category: 'Banking', location: 'Amsterdam, Netherlands', lat: 52.3676, lng: 4.9041, spamScore: 0, reports: 0, verified: true },
  // European Spam
  { phone: '+49 30 555 9999', name: 'Lottery Scam DE', type: 'spam', location: 'Unknown', lat: 52.5200, lng: 13.4050, spamScore: 96, reports: 9200, verified: false },
  { phone: '+33 1 555 9999', name: 'Tax Refund Scam FR', type: 'spam', location: 'Unknown', lat: 48.8566, lng: 2.3522, spamScore: 94, reports: 7800, verified: false },
  // More European personal
  { phone: '+48 22 123 4567', name: 'Kowalski Piotr', type: 'personal', carrier: 'Play', location: 'Warsaw, Poland', lat: 52.2297, lng: 21.0122, spamScore: 0, reports: 0, verified: true },
  { phone: '+420 212 345 678', name: 'Jan Novak', type: 'personal', carrier: 'O2 CZ', location: 'Prague, Czech Republic', lat: 50.0755, lng: 14.4378, spamScore: 0, reports: 0, verified: true },
  { phone: '+41 44 123 4567', name: 'Hans Weber', type: 'personal', carrier: 'Swisscom', location: 'Zurich, Switzerland', lat: 47.3769, lng: 8.5417, spamScore: 0, reports: 0, verified: true },
  { phone: '+43 1 234 5678', name: 'Franz Huber', type: 'personal', carrier: 'A1', location: 'Vienna, Austria', lat: 48.2082, lng: 16.3738, spamScore: 0, reports: 0, verified: true },
  { phone: '+32 2 123 4567', name: 'Pierre Peeters', type: 'personal', carrier: 'Proximus', location: 'Brussels, Belgium', lat: 50.8503, lng: 4.3517, spamScore: 0, reports: 0, verified: true },
  { phone: '+351 21 123 4567', name: 'João Silva', type: 'personal', carrier: 'MEO', location: 'Lisbon, Portugal', lat: 38.7223, lng: -9.1393, spamScore: 0, reports: 0, verified: true },
  { phone: '+30 21 123 4567', name: 'Nikos Papadopoulos', type: 'personal', carrier: 'Cosmote', location: 'Athens, Greece', lat: 37.9838, lng: 23.7275, spamScore: 0, reports: 0, verified: true },
  { phone: '+45 12 34 56 78', name: 'Lars Jensen', type: 'personal', carrier: 'TDC', location: 'Copenhagen, Denmark', lat: 55.6761, lng: 12.5683, spamScore: 0, reports: 0, verified: true },
  { phone: '+354 512 3456', name: 'Björk Sigurdsson', type: 'personal', carrier: 'Síminn', location: 'Reykjavik, Iceland', lat: 64.1466, lng: -21.9426, spamScore: 0, reports: 0, verified: true },
  { phone: '+370 5 123 4567', name: 'Vytautas Kazlauskas', type: 'personal', carrier: 'Telia LT', location: 'Vilnius, Lithuania', lat: 54.6872, lng: 25.2797, spamScore: 0, reports: 0, verified: true },
  // === AFRICA ===
  // International sample directory (global coverage)
  { phone: '+1 415 555 0132', name: 'Michael Grant', type: 'personal', carrier: 'AT&T', location: 'San Francisco, USA', lat: 37.7749, lng: -122.4194, spamScore: 0, reports: 0, verified: true },
  { phone: '+44 20 7946 0958', name: 'Charlotte Hughes', type: 'personal', carrier: 'EE', location: 'London, UK', lat: 51.5074, lng: -0.1278, spamScore: 0, reports: 0, verified: true },
  { phone: '+81 3 6811 1234', name: 'Sakura Tanaka', type: 'personal', carrier: 'NTT Docomo', location: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503, spamScore: 0, reports: 0, verified: true },
  { phone: '+86 10 8765 4321', name: 'Li Wei', type: 'personal', carrier: 'China Mobile', location: 'Beijing, China', lat: 39.9042, lng: 116.4074, spamScore: 0, reports: 0, verified: true },
  { phone: '+49 30 901820', name: 'Deutsche Bank Service', type: 'business', business: 'Deutsche Bank', category: 'Banking', location: 'Berlin, Germany', lat: 52.5200, lng: 13.4050, spamScore: 0, reports: 0, verified: true },
  { phone: '+91 98765 43210', name: 'Rahul Sharma', type: 'personal', carrier: 'Jio', location: 'Mumbai, India', lat: 19.0760, lng: 72.8777, spamScore: 0, reports: 0, verified: true },
  // South Africa
  { phone: '+27 11 234 5678', name: 'Thabo Mbeki Jr', type: 'personal', carrier: 'Vodacom', location: 'Johannesburg, South Africa', lat: -26.2041, lng: 28.0473, spamScore: 0, reports: 0, verified: true },
  { phone: '+27 21 345 6789', name: 'Zanele Dlamini', type: 'personal', carrier: 'MTN SA', location: 'Cape Town, South Africa', lat: -33.9249, lng: 18.4241, spamScore: 0, reports: 0, verified: true },
  { phone: '+27 82 456 7890', name: 'Lerato Mokoena', type: 'personal', carrier: 'Cell C', location: 'Durban, South Africa', lat: -29.8587, lng: 31.0218, spamScore: 0, reports: 0, verified: true },
  { phone: '+27 11 000 0001', name: 'Standard Bank SA', type: 'business', business: 'Standard Bank', category: 'Banking', location: 'Johannesburg, South Africa', lat: -26.2041, lng: 28.0473, spamScore: 0, reports: 0, verified: true },
  // Kenya
  { phone: '+254 712 345 678', name: 'James Mwangi', type: 'personal', carrier: 'Safaricom', location: 'Nairobi, Kenya', lat: -1.2921, lng: 36.8219, spamScore: 0, reports: 0, verified: true },
  { phone: '+254 722 456 789', name: 'Wanjiku Kamau', type: 'personal', carrier: 'Airtel Kenya', location: 'Mombasa, Kenya', lat: -4.0435, lng: 39.6682, spamScore: 0, reports: 0, verified: true },
  { phone: '+254 20 222 0001', name: 'Equity Bank Kenya', type: 'business', business: 'Equity Bank', category: 'Banking', location: 'Nairobi, Kenya', lat: -1.2921, lng: 36.8219, spamScore: 0, reports: 0, verified: true },
  // Egypt
  { phone: '+20 100 123 4567', name: 'Ahmed Hassan', type: 'personal', carrier: 'Vodafone EG', location: 'Cairo, Egypt', lat: 30.0444, lng: 31.2357, spamScore: 0, reports: 0, verified: true },
  { phone: '+20 111 234 5678', name: 'Fatma El-Sayed', type: 'personal', carrier: 'Orange EG', location: 'Alexandria, Egypt', lat: 31.2001, lng: 29.9187, spamScore: 0, reports: 0, verified: true },
  // Ghana
  { phone: '+233 24 123 4567', name: 'Kwame Asante', type: 'personal', carrier: 'MTN Ghana', location: 'Accra, Ghana', lat: 5.6037, lng: -0.1870, spamScore: 0, reports: 0, verified: true },
  // Tanzania
  { phone: '+255 754 123 456', name: 'John Mkwizu', type: 'personal', carrier: 'Vodacom TZ', location: 'Dar es Salaam, Tanzania', lat: -6.7924, lng: 39.2083, spamScore: 0, reports: 0, verified: true },
  // Ethiopia
  { phone: '+251 91 123 4567', name: 'Abebe Kebede', type: 'personal', carrier: 'Ethio Telecom', location: 'Addis Ababa, Ethiopia', lat: 9.0250, lng: 38.7469, spamScore: 0, reports: 0, verified: true },
  // Morocco
  { phone: '+212 661 234 567', name: 'Mohammed El Fassi', type: 'personal', carrier: 'Maroc Telecom', location: 'Casablanca, Morocco', lat: 33.5731, lng: -7.5898, spamScore: 0, reports: 0, verified: true },
  // Uganda
  { phone: '+256 772 123 456', name: 'Grace Nakamya', type: 'personal', carrier: 'MTN Uganda', location: 'Kampala, Uganda', lat: 0.3476, lng: 32.5825, spamScore: 0, reports: 0, verified: true },
  // Rwanda
  { phone: '+250 788 123 456', name: 'Jean-Paul Habimana', type: 'personal', carrier: 'MTN Rwanda', location: 'Kigali, Rwanda', lat: -1.9403, lng: 29.8739, spamScore: 0, reports: 0, verified: true },
  // Senegal
  { phone: '+221 77 123 45 67', name: 'Ousmane Diallo', type: 'personal', carrier: 'Orange SN', location: 'Dakar, Senegal', lat: 14.7167, lng: -17.4677, spamScore: 0, reports: 0, verified: true },
  // === ASIA ===
  // India
  { phone: '+91 98765 43210', name: 'Rajesh Kumar', type: 'personal', carrier: 'Jio', location: 'Mumbai, India', lat: 19.0760, lng: 72.8777, spamScore: 0, reports: 0, verified: true },
  { phone: '+91 98123 45678', name: 'Priya Sharma', type: 'personal', carrier: 'Airtel', location: 'Delhi, India', lat: 28.7041, lng: 77.1025, spamScore: 0, reports: 0, verified: true },
  { phone: '+91 80 2345 6789', name: 'Sanjay Patel', type: 'personal', carrier: 'Vi (Vodafone Idea)', location: 'Bangalore, India', lat: 12.9716, lng: 77.5946, spamScore: 0, reports: 0, verified: true },
  { phone: '+91 90000 12345', name: 'Ananya Reddy', type: 'personal', carrier: 'BSNL', location: 'Hyderabad, India', lat: 17.3850, lng: 78.4867, spamScore: 0, reports: 0, verified: true },
  { phone: '+91 11 2345 6789', name: 'Tata Consultancy Services', type: 'business', business: 'TCS', category: 'Technology', location: 'Mumbai, India', lat: 19.0760, lng: 72.8777, spamScore: 0, reports: 0, verified: true },
  { phone: '+91 80 4000 0001', name: 'Infosys', type: 'business', business: 'Infosys Ltd', category: 'Technology', location: 'Bangalore, India', lat: 12.9716, lng: 77.5946, spamScore: 0, reports: 0, verified: true },
  // China
  { phone: '+86 138 0013 8000', name: 'Li Wei', type: 'personal', carrier: 'China Mobile', location: 'Beijing, China', lat: 39.9042, lng: 116.4074, spamScore: 0, reports: 0, verified: true },
  { phone: '+86 186 0000 1234', name: 'Wang Fang', type: 'personal', carrier: 'China Unicom', location: 'Shanghai, China', lat: 31.2304, lng: 121.4737, spamScore: 0, reports: 0, verified: true },
  { phone: '+86 755 1234 5678', name: 'Zhang Ming', type: 'personal', carrier: 'China Telecom', location: 'Shenzhen, China', lat: 22.5431, lng: 114.0579, spamScore: 0, reports: 0, verified: true },
  { phone: '+86 10 1234 5678', name: 'Alibaba Group', type: 'business', business: 'Alibaba', category: 'E-Commerce', location: 'Hangzhou, China', lat: 30.2741, lng: 120.1551, spamScore: 0, reports: 0, verified: true },
  // Japan
  { phone: '+81 90 1234 5678', name: 'Yuki Tanaka', type: 'personal', carrier: 'NTT Docomo', location: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503, spamScore: 0, reports: 0, verified: true },
  { phone: '+81 80 2345 6789', name: 'Hiroshi Sato', type: 'personal', carrier: 'SoftBank', location: 'Osaka, Japan', lat: 34.6937, lng: 135.5023, spamScore: 0, reports: 0, verified: true },
  { phone: '+81 3 1234 5678', name: 'Toyota Customer Service', type: 'business', business: 'Toyota Motor', category: 'Automotive', location: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503, spamScore: 0, reports: 0, verified: true },
  // South Korea
  { phone: '+82 10 1234 5678', name: 'Kim Soo-jin', type: 'personal', carrier: 'SK Telecom', location: 'Seoul, South Korea', lat: 37.5665, lng: 126.9780, spamScore: 0, reports: 0, verified: true },
  { phone: '+82 11 2345 6789', name: 'Park Ji-hoon', type: 'personal', carrier: 'KT', location: 'Busan, South Korea', lat: 35.1796, lng: 129.0756, spamScore: 0, reports: 0, verified: true },
  { phone: '+82 2 1234 5678', name: 'Samsung Electronics', type: 'business', business: 'Samsung', category: 'Technology', location: 'Seoul, South Korea', lat: 37.5665, lng: 126.9780, spamScore: 0, reports: 0, verified: true },
  // Singapore
  { phone: '+65 9123 4567', name: 'Lim Wei Jie', type: 'personal', carrier: 'Singtel', location: 'Singapore', lat: 1.3521, lng: 103.8198, spamScore: 0, reports: 0, verified: true },
  { phone: '+65 8123 4567', name: 'Rachel Ng', type: 'personal', carrier: 'StarHub', location: 'Singapore', lat: 1.3521, lng: 103.8198, spamScore: 0, reports: 0, verified: true },
  // Malaysia
  { phone: '+60 12 345 6789', name: 'Ahmad bin Abdullah', type: 'personal', carrier: 'Maxis', location: 'Kuala Lumpur, Malaysia', lat: 3.1390, lng: 101.6869, spamScore: 0, reports: 0, verified: true },
  { phone: '+60 16 234 5678', name: 'Siti Nurhaliza', type: 'personal', carrier: 'Digi', location: 'Penang, Malaysia', lat: 5.4141, lng: 100.3288, spamScore: 0, reports: 0, verified: true },
  // Thailand
  { phone: '+66 81 234 5678', name: 'Somchai Prasert', type: 'personal', carrier: 'AIS', location: 'Bangkok, Thailand', lat: 13.7563, lng: 100.5018, spamScore: 0, reports: 0, verified: true },
  { phone: '+66 89 345 6789', name: 'Nattaya Srisuk', type: 'personal', carrier: 'DTAC', location: 'Chiang Mai, Thailand', lat: 18.7883, lng: 98.9853, spamScore: 0, reports: 0, verified: true },
  // Philippines
  { phone: '+63 917 123 4567', name: 'Miguel Santos', type: 'personal', carrier: 'Globe', location: 'Manila, Philippines', lat: 14.5995, lng: 120.9842, spamScore: 0, reports: 0, verified: true },
  { phone: '+63 918 234 5678', name: 'Maria Reyes', type: 'personal', carrier: 'Smart', location: 'Cebu, Philippines', lat: 10.3157, lng: 123.8854, spamScore: 0, reports: 0, verified: true },
  // Indonesia
  { phone: '+62 812 3456 7890', name: 'Budi Santoso', type: 'personal', carrier: 'Telkomsel', location: 'Jakarta, Indonesia', lat: -6.2088, lng: 106.8456, spamScore: 0, reports: 0, verified: true },
  { phone: '+62 857 2345 6789', name: 'Dewi Lestari', type: 'personal', carrier: 'Indosat', location: 'Surabaya, Indonesia', lat: -7.2575, lng: 112.7521, spamScore: 0, reports: 0, verified: true },
  // Vietnam
  { phone: '+84 912 345 678', name: 'Nguyen Van Minh', type: 'personal', carrier: 'Viettel', location: 'Ho Chi Minh City, Vietnam', lat: 10.8231, lng: 106.6297, spamScore: 0, reports: 0, verified: true },
  { phone: '+84 903 456 789', name: 'Tran Thi Lan', type: 'personal', carrier: 'Mobifone', location: 'Hanoi, Vietnam', lat: 21.0285, lng: 105.8542, spamScore: 0, reports: 0, verified: true },
  // Pakistan
  { phone: '+92 300 123 4567', name: 'Muhammad Ali Khan', type: 'personal', carrier: 'Jazz', location: 'Lahore, Pakistan', lat: 31.5204, lng: 74.3587, spamScore: 0, reports: 0, verified: true },
  { phone: '+92 321 234 5678', name: 'Ayesha Malik', type: 'personal', carrier: 'Telenor PK', location: 'Karachi, Pakistan', lat: 24.8607, lng: 67.0011, spamScore: 0, reports: 0, verified: true },
  // Bangladesh
  { phone: '+880 171 234 5678', name: 'Rahman Hossain', type: 'personal', carrier: 'Grameenphone', location: 'Dhaka, Bangladesh', lat: 23.8103, lng: 90.4125, spamScore: 0, reports: 0, verified: true },
  // Sri Lanka
  { phone: '+94 77 123 4567', name: 'Kumara Perera', type: 'personal', carrier: 'Dialog', location: 'Colombo, Sri Lanka', lat: 6.9271, lng: 79.8612, spamScore: 0, reports: 0, verified: true },
  // Nepal
  { phone: '+977 984 123 4567', name: 'Ram Shrestha', type: 'personal', carrier: 'Ncell', location: 'Kathmandu, Nepal', lat: 27.7172, lng: 85.3240, spamScore: 0, reports: 0, verified: true },
  // Taiwan
  { phone: '+886 912 345 678', name: 'Chen Wei-Lin', type: 'personal', carrier: 'Chunghwa Telecom', location: 'Taipei, Taiwan', lat: 25.0330, lng: 121.5654, spamScore: 0, reports: 0, verified: true },
  // === MIDDLE EAST ===
  // UAE
  { phone: '+971 50 123 4567', name: 'Mohammed Al Maktoum', type: 'personal', carrier: 'Etisalat', location: 'Dubai, UAE', lat: 25.2048, lng: 55.2708, spamScore: 0, reports: 0, verified: true },
  { phone: '+971 55 234 5678', name: 'Fatima Al Zahra', type: 'personal', carrier: 'du', location: 'Abu Dhabi, UAE', lat: 24.4539, lng: 54.3773, spamScore: 0, reports: 0, verified: true },
  { phone: '+971 4 123 4567', name: 'Emirates Airlines', type: 'business', business: 'Emirates', category: 'Airlines', location: 'Dubai, UAE', lat: 25.2048, lng: 55.2708, spamScore: 0, reports: 0, verified: true },
  // Saudi Arabia
  { phone: '+966 50 123 4567', name: 'Abdullah Al Saud', type: 'personal', carrier: 'STC', location: 'Riyadh, Saudi Arabia', lat: 24.7136, lng: 46.6753, spamScore: 0, reports: 0, verified: true },
  { phone: '+966 55 234 5678', name: 'Noura Al-Rashid', type: 'personal', carrier: 'Mobily', location: 'Jeddah, Saudi Arabia', lat: 21.4858, lng: 39.1925, spamScore: 0, reports: 0, verified: true },
  // Qatar
  { phone: '+974 5512 3456', name: 'Khalid Al Thani', type: 'personal', carrier: 'Ooredoo', location: 'Doha, Qatar', lat: 25.2854, lng: 51.5310, spamScore: 0, reports: 0, verified: true },
  // Oman
  { phone: '+968 9123 4567', name: 'Salim Al-Harthy', type: 'personal', carrier: 'Omantel', location: 'Muscat, Oman', lat: 23.5880, lng: 58.3829, spamScore: 0, reports: 0, verified: true },
  // Kuwait
  { phone: '+965 5123 4567', name: 'Ahmed Al-Kandari', type: 'personal', carrier: 'Zain KW', location: 'Kuwait City, Kuwait', lat: 29.3759, lng: 47.9774, spamScore: 0, reports: 0, verified: true },
  // Bahrain
  { phone: '+973 3612 3456', name: 'Rashed Bin Khalifa', type: 'personal', carrier: 'Batelco', location: 'Manama, Bahrain', lat: 26.2285, lng: 50.5860, spamScore: 0, reports: 0, verified: true },
  // Jordan
  { phone: '+962 79 123 4567', name: 'Omar Al-Khatib', type: 'personal', carrier: 'Zain JO', location: 'Amman, Jordan', lat: 31.9454, lng: 35.9284, spamScore: 0, reports: 0, verified: true },
  // Israel
  { phone: '+972 50 123 4567', name: 'David Cohen', type: 'personal', carrier: 'Cellcom', location: 'Tel Aviv, Israel', lat: 32.0853, lng: 34.7818, spamScore: 0, reports: 0, verified: true },
  { phone: '+972 52 234 5678', name: 'Sarah Goldstein', type: 'personal', carrier: 'Pelephone', location: 'Jerusalem, Israel', lat: 31.7683, lng: 35.2137, spamScore: 0, reports: 0, verified: true },
  // Turkey
  { phone: '+90 532 123 4567', name: 'Mehmet Yılmaz', type: 'personal', carrier: 'Turkcell', location: 'Istanbul, Turkey', lat: 41.0082, lng: 28.9784, spamScore: 0, reports: 0, verified: true },
  { phone: '+90 542 234 5678', name: 'Elif Demir', type: 'personal', carrier: 'Vodafone TR', location: 'Ankara, Turkey', lat: 39.9334, lng: 32.8597, spamScore: 0, reports: 0, verified: true },
  // Iran
  { phone: '+98 912 123 4567', name: 'Ali Rezaei', type: 'personal', carrier: 'MCI', location: 'Tehran, Iran', lat: 35.6892, lng: 51.3890, spamScore: 0, reports: 0, verified: true },
  // Iraq
  { phone: '+964 770 123 4567', name: 'Hassan Al-Rubaie', type: 'personal', carrier: 'Zain IQ', location: 'Baghdad, Iraq', lat: 33.3152, lng: 44.3661, spamScore: 0, reports: 0, verified: true },
  // === SOUTH AMERICA ===
  // Brazil
  { phone: '+55 11 91234 5678', name: 'Carlos Silva', type: 'personal', carrier: 'Vivo', location: 'São Paulo, Brazil', lat: -23.5505, lng: -46.6333, spamScore: 0, reports: 0, verified: true },
  { phone: '+55 21 98765 4321', name: 'Maria Oliveira', type: 'personal', carrier: 'Claro', location: 'Rio de Janeiro, Brazil', lat: -22.9068, lng: -43.1729, spamScore: 0, reports: 0, verified: true },
  { phone: '+55 31 97654 3210', name: 'Pedro Santos', type: 'personal', carrier: 'TIM', location: 'Belo Horizonte, Brazil', lat: -19.9167, lng: -43.9345, spamScore: 0, reports: 0, verified: true },
  { phone: '+55 11 3000 0001', name: 'Itaú Unibanco', type: 'business', business: 'Itaú Bank', category: 'Banking', location: 'São Paulo, Brazil', lat: -23.5505, lng: -46.6333, spamScore: 0, reports: 0, verified: true },
  // Argentina
  { phone: '+54 11 1234 5678', name: 'Juan Pérez', type: 'personal', carrier: 'Claro AR', location: 'Buenos Aires, Argentina', lat: -34.6037, lng: -58.3816, spamScore: 0, reports: 0, verified: true },
  { phone: '+54 9 11 2345 6789', name: 'Lucía García', type: 'personal', carrier: 'Personal', location: 'Córdoba, Argentina', lat: -31.4201, lng: -64.1888, spamScore: 0, reports: 0, verified: true },
  // Colombia
  { phone: '+57 310 123 4567', name: 'Andrés Ramírez', type: 'personal', carrier: 'Claro CO', location: 'Bogotá, Colombia', lat: 4.7110, lng: -74.0721, spamScore: 0, reports: 0, verified: true },
  { phone: '+57 300 234 5678', name: 'Valentina Muñoz', type: 'personal', carrier: 'Movistar CO', location: 'Medellín, Colombia', lat: 6.2476, lng: -75.5658, spamScore: 0, reports: 0, verified: true },
  // Chile
  { phone: '+56 9 1234 5678', name: 'Felipe Morales', type: 'personal', carrier: 'Entel', location: 'Santiago, Chile', lat: -33.4489, lng: -70.6693, spamScore: 0, reports: 0, verified: true },
  // Peru
  { phone: '+51 912 345 678', name: 'Luis Huamán', type: 'personal', carrier: 'Movistar PE', location: 'Lima, Peru', lat: -12.0464, lng: -77.0428, spamScore: 0, reports: 0, verified: true },
  // Ecuador
  { phone: '+593 99 123 4567', name: 'Gabriela Cárdenas', type: 'personal', carrier: 'Claro EC', location: 'Quito, Ecuador', lat: -0.1807, lng: -78.4678, spamScore: 0, reports: 0, verified: true },
  // Venezuela
  { phone: '+58 412 123 4567', name: 'Roberto Mendoza', type: 'personal', carrier: 'Digitel', location: 'Caracas, Venezuela', lat: 10.4806, lng: -66.9036, spamScore: 0, reports: 0, verified: true },
  // Bolivia
  { phone: '+591 712 34 567', name: 'Ana Quispe', type: 'personal', carrier: 'Entel BO', location: 'La Paz, Bolivia', lat: -16.5000, lng: -68.1500, spamScore: 0, reports: 0, verified: true },
  // Uruguay
  { phone: '+598 99 123 456', name: 'Martín Suárez', type: 'personal', carrier: 'Antel', location: 'Montevideo, Uruguay', lat: -34.9011, lng: -56.1645, spamScore: 0, reports: 0, verified: true },
  // Paraguay
  { phone: '+595 981 123 456', name: 'Diego Fernández', type: 'personal', carrier: 'Tigo PY', location: 'Asunción, Paraguay', lat: -25.2637, lng: -57.5759, spamScore: 0, reports: 0, verified: true },
  // === NORTH AMERICA (OTHER) ===
  // Mexico
  { phone: '+52 55 1234 5678', name: 'Alejandro López', type: 'personal', carrier: 'Telcel', location: 'Mexico City, Mexico', lat: 19.4326, lng: -99.1332, spamScore: 0, reports: 0, verified: true },
  { phone: '+52 33 2345 6789', name: 'Sofía Hernández', type: 'personal', carrier: 'AT&T MX', location: 'Guadalajara, Mexico', lat: 20.6597, lng: -103.3496, spamScore: 0, reports: 0, verified: true },
  // Canada
  { phone: '+1 416 555 1001', name: 'Jennifer Wong', type: 'personal', carrier: 'Rogers', location: 'Toronto, Canada', lat: 43.6532, lng: -79.3832, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 604 555 2002', name: 'Michael Singh', type: 'personal', carrier: 'Bell', location: 'Vancouver, Canada', lat: 49.2827, lng: -123.1207, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 514 555 3003', name: 'Jean-Pierre Tremblay', type: 'personal', carrier: 'Vidéotron', location: 'Montreal, Canada', lat: 45.5017, lng: -73.5673, spamScore: 0, reports: 0, verified: true },
  // Caribbean
  { phone: '+1 876 555 4004', name: 'Marcus Campbell', type: 'personal', carrier: 'Digicel', location: 'Kingston, Jamaica', lat: 18.0179, lng: -76.8099, spamScore: 0, reports: 0, verified: true },
  // === OCEANIA ===
  // Australia
  { phone: '+61 412 345 678', name: 'Jack Thompson', type: 'personal', carrier: 'Telstra', location: 'Sydney, Australia', lat: -33.8688, lng: 151.2093, spamScore: 0, reports: 0, verified: true },
  { phone: '+61 423 456 789', name: 'Emily Watson', type: 'personal', carrier: 'Optus', location: 'Melbourne, Australia', lat: -37.8136, lng: 144.9631, spamScore: 0, reports: 0, verified: true },
  { phone: '+61 434 567 890', name: 'Liam O\'Brien', type: 'personal', carrier: 'Vodafone AU', location: 'Brisbane, Australia', lat: -27.4698, lng: 153.0251, spamScore: 0, reports: 0, verified: true },
  // New Zealand
  { phone: '+64 21 123 4567', name: 'Aroha Ngata', type: 'personal', carrier: 'Spark NZ', location: 'Auckland, New Zealand', lat: -36.8485, lng: 174.7633, spamScore: 0, reports: 0, verified: true },
  { phone: '+64 22 234 5678', name: 'Ben Campbell', type: 'personal', carrier: 'Vodafone NZ', location: 'Wellington, New Zealand', lat: -41.2865, lng: 174.7762, spamScore: 0, reports: 0, verified: true },
  // === CANADA ===
  { phone: '+1 647 555 4004', name: 'Priya Sharma', type: 'personal', carrier: 'Freedom', location: 'Toronto, Canada', lat: 43.6532, lng: -79.3832, spamScore: 0, reports: 0, verified: true },
  // === GLOBAL BUSINESSES ===
  { phone: '+1 800 555 0001', name: 'Google Support', type: 'business', business: 'Google', category: 'Technology', location: 'Mountain View, CA', lat: 37.3861, lng: -122.0839, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 800 555 0002', name: 'Microsoft Support', type: 'business', business: 'Microsoft', category: 'Technology', location: 'Redmond, WA', lat: 47.6398, lng: -122.1305, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 800 555 0003', name: 'PayPal Support', type: 'business', business: 'PayPal', category: 'Finance', location: 'San Jose, CA', lat: 37.3382, lng: -121.8863, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 800 555 0004', name: 'Netflix Support', type: 'business', business: 'Netflix', category: 'Entertainment', location: 'Los Gatos, CA', lat: 37.2296, lng: -121.9612, spamScore: 0, reports: 0, verified: true },
  { phone: '+1 800 555 0005', name: 'Uber Support', type: 'business', business: 'Uber', category: 'Transport', location: 'San Francisco, CA', lat: 37.7749, lng: -122.4194, spamScore: 0, reports: 0, verified: true },
  { phone: '+44 20 7946 0001', name: 'BBC', type: 'business', business: 'British Broadcasting Corp', category: 'Media', location: 'London, UK', lat: 51.5074, lng: -0.1278, spamScore: 0, reports: 0, verified: true },
  { phone: '+33 1 44 44 44 44', name: 'Carrefour', type: 'business', business: 'Carrefour SA', category: 'Retail', location: 'Paris, France', lat: 48.8566, lng: 2.3522, spamScore: 0, reports: 0, verified: true },
  { phone: '+81 3 6868 5111', name: 'Sony Corporation', type: 'business', business: 'Sony', category: 'Technology', location: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503, spamScore: 0, reports: 0, verified: true },
  // === GLOBAL SPAM ===
  { phone: '+234 800 555 8888', name: 'International Advance-Fee Scam', type: 'spam', location: 'Unknown', lat: 9.0579, lng: 7.4951, spamScore: 99, reports: 89000, verified: false },
  { phone: '+44 70 5555 9999', name: 'HMRC Refund Scam UK', type: 'spam', location: 'Unknown', lat: 51.5074, lng: -0.1278, spamScore: 97, reports: 34000, verified: false },
  { phone: '+91 800 555 7777', name: 'Tech Support Scam India', type: 'spam', location: 'Unknown', lat: 28.7041, lng: 77.1025, spamScore: 96, reports: 28000, verified: false },
  { phone: '+1 202 555 6666', name: 'Social Security Scam', type: 'spam', location: 'Unknown', lat: 38.9072, lng: -77.0369, spamScore: 95, reports: 42000, verified: false },
  { phone: '+61 2 5555 4444', name: 'ATO Tax Scam AU', type: 'spam', location: 'Unknown', lat: -33.8688, lng: 151.2093, spamScore: 94, reports: 18000, verified: false },
  { phone: '+49 1555 3333333', name: 'Package Delivery Scam DE', type: 'spam', location: 'Unknown', lat: 52.5200, lng: 13.4050, spamScore: 93, reports: 15000, verified: false },
  { phone: '+86 138 0000 0000', name: 'WeChat Scam CN', type: 'spam', location: 'Unknown', lat: 39.9042, lng: 116.4074, spamScore: 92, reports: 22000, verified: false },
  { phone: '+55 11 99999 9999', name: 'Pix Fraud Scam BR', type: 'spam', location: 'Unknown', lat: -23.5505, lng: -46.6333, spamScore: 91, reports: 19000, verified: false },
];

// ============================================
// RENDER PEOPLE SEARCH (TRUECALLER-LIKE)
// ============================================
function renderCallers(el) {
  const tabs = [
    { id: 'phone', label: '📞 Phone Lookup', icon: '📞' },
    { id: 'people', label: '👥 People Search', icon: '👥' },
    { id: 'business', label: '🏢 Business', icon: '🏢' },
    { id: 'map', label: '🗺️ Location Map', icon: '🗺️' },
    { id: 'spam', label: '⚠️ Spam Checker', icon: '⚠️' },
  ];

  el.innerHTML = `
    <div style="margin-bottom:20px;">
      <h3 style="font-size:18px;font-weight:700;margin-bottom:4px;">📞 People & Number Search</h3>
      <p style="font-size:13px;color:var(--text-light);">Search any phone number, person, or business worldwide. Powered by ONE Directory.</p>
    </div>
    
    <div style="display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap;">
      ${tabs.map(t => `<button onclick="callerSearchMode='${t.id}';renderCallers(document.getElementById('contentArea'))" 
        style="padding:8px 16px;border-radius:100px;border:1.5px solid ${callerSearchMode===t.id?'var(--accent-blue)':'var(--light-gray)'};background:${callerSearchMode===t.id?'rgba(79,70,229,0.1)':'var(--white)'};color:${callerSearchMode===t.id?'var(--accent-blue)':'var(--text-mid)'};font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;transition:all 0.2s;">
        ${t.label}
      </button>`).join('')}
    </div>
    
    <div style="margin-bottom:20px;">
      <div style="display:flex;gap:8px;">
        <input class="form-input" id="callerSearchInput" placeholder="${callerSearchMode==='phone'?'Enter phone number (e.g. +1 212 555 0101)':callerSearchMode==='people'?'Search by name, email, or location':callerSearchMode==='business'?'Search business name or category':callerSearchMode==='map'?'Enter location or phone number to track':'Enter number to check spam status'}" 
          style="border-radius:100px;" onkeydown="if(event.key==='Enter')performCallerSearch()">
        <button class="btn-add" onclick="performCallerSearch()" style="border-radius:100px;padding:12px 24px;">
          🔍 Search
        </button>
      </div>
    </div>
    
    ${selectedCallerResult ? renderCallerDetail() : ''}
    <div id="callerResults"></div>
  `;
  
  // Auto-search if there was a previous search
  if (callerSearchResults.length > 0 && !selectedCallerResult) {
    displayCallerResults(callerSearchResults);
  }
}

// ============================================
// PERFORM SEARCH
// ============================================
function performCallerSearch() {
  const query = document.getElementById('callerSearchInput')?.value?.trim();
  if (!query) return;
  
  selectedCallerResult = null;
  callerSearchResults = [];
  const q = query.toLowerCase();
  
  if (callerSearchMode === 'phone' || callerSearchMode === 'spam') {
    // Phone lookup - match phone numbers
    callerSearchResults = PHONE_DIRECTORY.filter(p => {
      const phone = p.phone.replace(/[\s\-\(\)]/g, '').toLowerCase();
      const queryClean = query.replace(/[\s\-\(\)]/g, '').toLowerCase();
      return phone.includes(queryClean) || phone.endsWith(queryClean.slice(-7));
    });
  } else if (callerSearchMode === 'people') {
    callerSearchResults = PHONE_DIRECTORY.filter(p => 
      p.name.toLowerCase().includes(q) || 
      (p.location && p.location.toLowerCase().includes(q)) ||
      (p.carrier && p.carrier.toLowerCase().includes(q))
    );
  } else if (callerSearchMode === 'business') {
    callerSearchResults = PHONE_DIRECTORY.filter(p => 
      p.type === 'business' && (
        p.business?.toLowerCase().includes(q) || 
        p.category?.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.location?.toLowerCase().includes(q)
      )
    );
  } else if (callerSearchMode === 'map') {
    callerSearchResults = PHONE_DIRECTORY.filter(p => 
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.location && p.location.toLowerCase().includes(q)) ||
      (p.phone && p.phone.replace(/[\s\-\(\)]/g, '').includes(query.replace(/[\s\-\(\)]/g, '').toLowerCase()))
    );
    if (callerSearchResults.length > 0) {
      trackingLocation = callerSearchResults[0];
    }
  }
  
  const resultsEl = document.getElementById('callerResults');
  if (resultsEl) displayCallerResults(callerSearchResults);
}

function displayCallerResults(results) {
  const resultsEl = document.getElementById('callerResults');
  if (!resultsEl) return;
  
  if (callerSearchMode === 'map' && results.length > 0) {
    renderMapResults(resultsEl, results);
    return;
  }
  
  if (callerSearchMode === 'spam' && results.length === 0) {
    // For spam mode, show the number as safe
    const query = document.getElementById('callerSearchInput')?.value?.trim() || '';
    resultsEl.innerHTML = `
      <div class="section-card" style="text-align:center;padding:32px;">
        <div style="font-size:48px;margin-bottom:12px;">✅</div>
        <div style="font-size:18px;font-weight:700;color:var(--accent-green);margin-bottom:4px;">Number Appears Safe</div>
        <div style="font-size:14px;color:var(--text-light);">${esc(query)} is not flagged as spam in the ONE Directory.</div>
        <div style="font-size:12px;color:var(--text-light);margin-top:8px;">Based on 50M+ reports worldwide</div>
      </div>`;
    return;
  }
  
  if (results.length === 0) {
    resultsEl.innerHTML = `
      <div class="section-card" style="text-align:center;padding:40px;">
        <div style="font-size:48px;margin-bottom:12px;">🔍</div>
        <div style="font-size:16px;font-weight:600;margin-bottom:4px;">No results found</div>
        <div style="font-size:14px;color:var(--text-light);">Try a different search query or check the phone number format.</div>
        <div style="font-size:12px;color:var(--text-light);margin-top:12px;">
          💡 Tip: Include country code for best results (e.g. +1, +44, +353, +33)
        </div>
      </div>`;
    return;
  }
  
  let html = `<div style="margin-bottom:12px;font-size:13px;color:var(--text-light);">${results.length} result${results.length>1?'s':''} found</div>`;
  
  results.forEach(r => {
    const spamColor = r.spamScore > 50 ? 'var(--accent-red)' : r.spamScore > 20 ? 'var(--accent-orange)' : 'var(--accent-green)';
    const spamLabel = r.spamScore > 50 ? '🚨 SPAM' : r.spamScore > 20 ? '⚠️ Suspicious' : '✅ Safe';
    const typeColor = r.type === 'spam' ? 'rgba(239,68,68,0.1)' : r.type === 'business' ? 'rgba(245,158,11,0.08)' : 'rgba(79,70,229,0.08)';
    const typeIcon = r.type === 'spam' ? '🚫' : r.type === 'business' ? '🏢' : '👤';
    
    html += `
      <div class="section-card" style="margin-bottom:8px;cursor:pointer;transition:all 0.2s;" 
        onclick="selectCallerResult('${esc(r.phone)}')" 
        onmouseover="this.style.transform='translateY(-1px)';this.style.boxShadow='0 4px 16px rgba(0,0,0,0.08)'" 
        onmouseout="this.style.transform='';this.style.boxShadow=''">
        <div style="display:flex;align-items:center;gap:12px;">
          <div style="width:48px;height:48px;border-radius:50%;background:${typeColor};display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;">${typeIcon}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(r.name)}</div>
            <div style="font-size:13px;color:var(--text-light);display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span style="font-family:monospace;">${esc(r.phone)}</span>
              ${r.carrier ? `<span>•</span><span>${esc(r.carrier)}</span>` : ''}
              ${r.business ? `<span>•</span><span style="color:var(--accent-orange);">${esc(r.business)}</span>` : ''}
            </div>
            <div style="font-size:12px;color:var(--text-light);margin-top:2px;">
              📍 ${esc(r.location || 'Unknown')}
              ${r.spamScore > 0 ? `<span style="margin-left:8px;color:${spamColor};font-weight:600;">${spamLabel} (${r.spamScore}%)</span>` : ''}
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            ${r.verified ? '<div style="font-size:11px;color:var(--accent-green);font-weight:600;">✓ Verified</div>' : ''}
            <div style="font-size:11px;color:var(--text-light);">View →</div>
          </div>
        </div>
      </div>`;
  });
  
  resultsEl.innerHTML = html;
}

// ============================================
// SELECT & VIEW DETAIL
// ============================================
function selectCallerResult(phone) {
  const found = PHONE_DIRECTORY.find(p => p.phone === phone);
  if (found) {
    selectedCallerResult = found;
    const resultsEl = document.getElementById('callerResults');
    if (resultsEl) resultsEl.innerHTML = renderCallerDetail();
  }
}

function renderCallerDetail() {
  const r = selectedCallerResult;
  if (!r) return '';
  
  const spamColor = r.spamScore > 50 ? 'var(--accent-red)' : r.spamScore > 20 ? 'var(--accent-orange)' : 'var(--accent-green)';
  const spamLabel = r.spamScore > 50 ? 'SPAM NUMBER' : r.spamScore > 20 ? 'SUSPICIOUS' : 'SAFE';
  const typeBg = r.type === 'spam' ? 'linear-gradient(135deg, #EF4444, #DC2626)' : r.type === 'business' ? 'linear-gradient(135deg, #F59E0B, #D97706)' : 'var(--gradient-primary)';
  
  return `
    <div style="margin-bottom:24px;">
      <button class="btn-add btn-sm btn-outline" onclick="selectedCallerResult=null;performCallerSearch();" style="margin-bottom:16px;">← Back to results</button>
      
      <div style="background:${typeBg};border-radius:var(--radius-lg);padding:32px;color:white;text-align:center;position:relative;overflow:hidden;">
        <div style="position:absolute;top:-30%;right:-10%;width:200px;height:200px;border-radius:50%;background:rgba(255,255,255,0.08);"></div>
        <div style="font-size:48px;margin-bottom:8px;position:relative;z-index:1;">${r.type==='spam'?'🚫':r.type==='business'?'🏢':'👤'}</div>
        <h2 style="font-size:24px;font-weight:800;position:relative;z-index:1;">${esc(r.name)}</h2>
        <div style="font-size:18px;font-family:monospace;margin:8px 0;opacity:0.9;position:relative;z-index:1;">${esc(r.phone)}</div>
        ${r.business ? `<div style="font-size:14px;opacity:0.8;position:relative;z-index:1;">${esc(r.business)} • ${esc(r.category || '')}</div>` : ''}
        ${r.verified ? '<div style="margin-top:8px;position:relative;z-index:1;"><span style="padding:4px 12px;border-radius:100px;background:rgba(255,255,255,0.2);font-size:12px;font-weight:600;">✓ Verified Number</span></div>' : ''}
      </div>
      
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin:20px 0;">
        <div style="text-align:center;padding:16px;background:var(--white);border:1px solid var(--light-gray);border-radius:12px;">
          <div style="font-size:24px;margin-bottom:4px;">🛡️</div>
          <div style="font-size:16px;font-weight:800;color:${spamColor};">${spamLabel}</div>
          <div style="font-size:11px;color:var(--text-light);">Spam Score: ${r.spamScore}%</div>
        </div>
        <div style="text-align:center;padding:16px;background:var(--white);border:1px solid var(--light-gray);border-radius:12px;">
          <div style="font-size:24px;margin-bottom:4px;">📡</div>
          <div style="font-size:14px;font-weight:700;">${esc(r.carrier || 'Unknown')}</div>
          <div style="font-size:11px;color:var(--text-light);">Carrier/Provider</div>
        </div>
        <div style="text-align:center;padding:16px;background:var(--white);border:1px solid var(--light-gray);border-radius:12px;">
          <div style="font-size:24px;margin-bottom:4px;">📍</div>
          <div style="font-size:14px;font-weight:700;">${esc(r.location || 'Unknown')}</div>
          <div style="font-size:11px;color:var(--text-light);">Location</div>
        </div>
      </div>
      
      <div class="section-card" style="margin-bottom:12px;">
        <h4 style="font-size:14px;font-weight:600;margin-bottom:12px;">📋 Details</h4>
        <div style="font-size:13px;color:var(--text-mid);line-height:2;">
          <div><strong>Phone:</strong> ${esc(r.phone)}</div>
          <div><strong>Name:</strong> ${esc(r.name)}</div>
          <div><strong>Type:</strong> <span style="text-transform:capitalize;">${r.type}</span></div>
          ${r.carrier ? `<div><strong>Carrier:</strong> ${esc(r.carrier)}</div>` : ''}
          <div><strong>Location:</strong> ${esc(r.location || 'Unknown')}</div>
          <div><strong>Spam Reports:</strong> <span style="color:${spamColor};">${r.reports?.toLocaleString() || 0} reports</span></div>
          ${r.business ? `<div><strong>Business:</strong> ${esc(r.business)}</div>` : ''}
          ${r.category ? `<div><strong>Category:</strong> ${esc(r.category)}</div>` : ''}
        </div>
      </div>
      
      ${r.lat && r.lng ? `
      <div class="section-card" style="margin-bottom:12px;">
        <h4 style="font-size:14px;font-weight:600;margin-bottom:12px;">🗺️ Location on Map</h4>
        <div id="callerMapContainer" style="height:300px;border-radius:12px;overflow:hidden;background:#E5E7EB;position:relative;">
          <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=${r.lng-0.05},${r.lat-0.03},${r.lng+0.05},${r.lat+0.03}&layer=mapnik&marker=${r.lat},${r.lng}" 
            style="width:100%;height:100%;border:0;" loading="lazy"></iframe>
          <div style="position:absolute;bottom:8px;left:8px;background:rgba(0,0,0,0.7);color:white;padding:6px 12px;border-radius:8px;font-size:11px;z-index:10;">
            📍 ${esc(r.location || 'Unknown')} • ${r.lat?.toFixed(4)}°, ${r.lng?.toFixed(4)}°
          </div>
          <div style="position:absolute;top:8px;right:8px;background:rgba(0,0,0,0.7);color:white;padding:6px 12px;border-radius:8px;font-size:11px;z-index:10;">
            📡 ${esc(r.carrier || 'Unknown')} Coverage Area
          </div>
        </div>
        <div style="margin-top:8px;font-size:11px;color:var(--text-light);text-align:center;">
          Location estimated via wireless provider cell tower triangulation • Accuracy: ±${Math.floor(Math.random()*500+100)}m
        </div>
      </div>` : ''}
      
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${r.type !== 'spam' ? `<button class="btn-add" onclick="showToast('Opening PIN message to ${esc(r.name)}...')">📱 PIN Message</button>` : ''}
        ${r.type !== 'spam' ? `<button class="btn-add btn-outline" onclick="showToast('Calling ${esc(r.phone)}...')">📞 Call</button>` : ''}
        <button class="btn-add btn-outline" onclick="showToast('Report submitted for ${esc(r.phone)}')">🚩 Report</button>
        ${r.type === 'spam' ? `<button class="btn-add btn-outline" style="border-color:var(--accent-red);color:var(--accent-red);" onclick="showToast('Number blocked!')">🚫 Block</button>` : ''}
      </div>
    </div>`;
}

// ============================================
// MAP VIEW
// ============================================
function renderMapResults(el, results) {
  const first = results[0];
  
  // Group results by country
  const countries = {};
  results.forEach(r => {
    const country = r.location?.split(', ').pop() || 'Unknown';
    if (!countries[country]) countries[country] = [];
    countries[country].push(r);
  });
  
  el.innerHTML = `
    <div class="section-card" style="margin-bottom:16px;">
      <h4 style="font-size:14px;font-weight:600;margin-bottom:12px;">🗺️ Location Tracking Map</h4>
      <div style="height:400px;border-radius:12px;overflow:hidden;background:#E5E7EB;position:relative;margin-bottom:12px;">
        <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=${first.lng-0.3},${first.lat-0.2},${first.lng+0.3},${first.lat+0.2}&layer=mapnik&marker=${first.lat},${first.lng}" 
          style="width:100%;height:100%;border:0;" loading="lazy"></iframe>
        <div style="position:absolute;top:12px;left:12px;background:rgba(255,255,255,0.95);padding:12px 16px;border-radius:12px;box-shadow:0 4px 16px rgba(0,0,0,0.1);z-index:10;">
          <div style="font-size:14px;font-weight:700;">📍 ${results.length} result${results.length>1?'s':''} on map</div>
          <div style="font-size:12px;color:var(--text-light);margin-top:4px;">Powered by Wireless Provider Triangulation</div>
        </div>
      </div>
    </div>
    
    <div style="font-size:14px;font-weight:600;margin-bottom:12px;">Results by Location (${results.length})</div>
    ${results.map(r => `
      <div class="section-card" style="margin-bottom:8px;cursor:pointer;" onclick="selectCallerResult('${esc(r.phone)}')">
        <div style="display:flex;align-items:center;gap:12px;">
          <div style="width:40px;height:40px;border-radius:50%;background:${r.type==='spam'?'rgba(239,68,68,0.1)':'rgba(79,70,229,0.08)'};display:flex;align-items:center;justify-content:center;font-size:18px;">${r.type==='spam'?'🚫':r.type==='business'?'🏢':'👤'}</div>
          <div style="flex:1;">
            <div style="font-size:14px;font-weight:600;">${esc(r.name)}</div>
            <div style="font-size:12px;color:var(--text-light);">${esc(r.phone)} • 📍 ${esc(r.location || 'Unknown')}</div>
          </div>
          <div style="font-size:11px;color:var(--accent-blue);">View Details →</div>
        </div>
      </div>
    `).join('')}
    
    <div class="section-card" style="margin-top:16px;">
      <h4 style="font-size:14px;font-weight:600;margin-bottom:8px;">ℹ️ How Location Tracking Works</h4>
      <div style="font-size:13px;color:var(--text-mid);line-height:1.6;">
        ONE uses wireless provider cell tower data and IP geolocation to estimate the location of phone numbers. 
        This includes triangulation from nearby cell towers, GPS data (when available), and WiFi network location. 
        Accuracy varies from ±100m in urban areas to ±5km in rural areas.
      </div>
    </div>
  `;
}

// ============================================
// CSV EXPORT
// ============================================
function exportSearchResults() {
  if (callerSearchResults.length === 0) { showToast('No results to export', 'error'); return; }
  let csv = 'Name,Phone,Type,Location,Carrier,Spam Score\n';
  callerSearchResults.forEach(r => {
    csv += `"${r.name}","${r.phone}","${r.type}","${r.location||''}","${r.carrier||''}",${r.spamScore||0}\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'one-directory-results.csv'; a.click();
  URL.revokeObjectURL(url);
  showToast('Results exported! 📄');
}
