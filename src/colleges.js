export const COLLEGES = [
  // Ivy League / US
  {
    id: "harvard", name: "Harvard University", country: "USA", region: "Ivy League", acceptanceRate: "3.4%", competitiveness: "Extreme",
    requirements: ["SAT 1480-1580 or ACT 33-35", "Top 1% of class rank", "3-4 AP/IB courses minimum", "Strong essays + extracurricular leadership", "2 teacher recommendations"],
    notes: "No minimum GPA but near-perfect academics expected. Holistic review — essays and impact matter as much as scores.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/c/cc/Harvard_University_coat_of_arms.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Harvard_Medical_School_HDR.jpg/1280px-Harvard_Medical_School_HDR.jpg", "https://upload.wikimedia.org/wikipedia/commons/1/11/Sanders_theater_2009y.JPG", "https://upload.wikimedia.org/wikipedia/commons/5/51/Massachusetts_Hall%2C_Harvard_University.JPG", "https://upload.wikimedia.org/wikipedia/commons/8/89/Harvard_Medical_School_%2854954429258%29.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Harvard_Medical_School_HDR.jpg/1280px-Harvard_Medical_School_HDR.jpg",
    virtualTour: "https://www.commonapp.org/explore/harvard-university"
  },
  {
    id: "yale", name: "Yale University", country: "USA", region: "Ivy League", acceptanceRate: "4.5%", competitiveness: "Extreme",
    requirements: ["SAT 1460-1580 or ACT 33-35", "Rigorous course load (AP/IB)", "Compelling personal essays", "Demonstrated leadership", "2-3 recommendation letters"],
    notes: "Known for valuing intellectual curiosity. Supplemental essays carry significant weight.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/0/07/Yale_University_Shield_1.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/f/f0/Old_campus.jpg", "https://upload.wikimedia.org/wikipedia/commons/f/fb/Yale_Law_School_in_the_Sterling_Law_Building.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/6a/Hopper_College_Courtyard.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/f/f0/Old_campus.jpg",
    virtualTour: "https://www.commonapp.org/explore/yale-university"
  },
  {
    id: "princeton", name: "Princeton University", country: "USA", region: "Ivy League", acceptanceRate: "4.0%", competitiveness: "Extreme",
    requirements: ["SAT 1470-1570 or ACT 33-35", "Top of class rank", "4 years math/science recommended", "Strong quantitative + writing skills", "Interview (for some applicants)"],
    notes: "Strong in STEM and public policy. No-loan financial aid for international students who qualify.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/d/d0/Princeton_seal.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/0/07/Cannon_Green_and_Nassau_Hall%2C_Princeton_University.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/61/Princeton_University_Art_Museum_%2855144836589%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/1/1a/McCosh_50_Renovated.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/0/07/Cannon_Green_and_Nassau_Hall%2C_Princeton_University.jpg",
    virtualTour: "https://www.commonapp.org/explore/princeton-university"
  },
  {
    id: "columbia", name: "Columbia University", country: "USA", region: "Ivy League", acceptanceRate: "3.9%", competitiveness: "Extreme",
    requirements: ["SAT 1500-1570 or ACT 34-35", "Strong Core Curriculum fit", "Compelling essays on intellectual interests", "2 teacher recommendations", "Demonstrated leadership"],
    notes: "Located in New York City. Core Curriculum is mandatory — show genuine love for interdisciplinary learning.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/3/33/Coat_of_Arms_of_Columbia_University.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/4/44/Columbia_College_Walk.jpg", "https://upload.wikimedia.org/wikipedia/commons/8/85/Almamater.jpg", "https://upload.wikimedia.org/wikipedia/commons/2/2c/Detroit_Photographic_Company_%280671%29.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/4/44/Columbia_College_Walk.jpg",
    virtualTour: "https://www.commonapp.org/explore/columbia-university"
  },
  {
    id: "penn", name: "University of Pennsylvania", country: "USA", region: "Ivy League", acceptanceRate: "5.4%", competitiveness: "Extreme",
    requirements: ["SAT 1500-1570 or ACT 34-35", "Strong Wharton/SEAS/College fit essays", "Demonstrated leadership and impact", "2 teacher recommendations", "Interview optional"],
    notes: "Home of the Wharton School — best Ivy for business + STEM combo. Strong pre-med program. ED heavily favored.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/9/92/UPenn_shield_with_banner.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/6/69/Penn_campus_2.jpg", "https://upload.wikimedia.org/wikipedia/commons/4/40/146%2C_Memorial_Tower_and_Statue%2C_University_of_Pennsylvania_%28NBY_6566%29.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/6/69/Penn_campus_2.jpg",
    virtualTour: "https://www.commonapp.org/explore/university-of-pennsylvania"
  },
  {
    id: "brown", name: "Brown University", country: "USA", region: "Ivy League", acceptanceRate: "5.6%", competitiveness: "Extreme",
    requirements: ["SAT 1490-1570 or ACT 34-35", "Open Curriculum — show self-direction", "Creative and compelling essays", "Demonstrated intellectual curiosity", "2 teacher recommendations"],
    notes: "Unique Open Curriculum — no core requirements. Students design their own academic path. Essays must show genuine intellectual passion.",
    logo: "https://upload.wikimedia.org/wikipedia/en/5/50/Shield_of_Brown_University.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/2/2f/Brown%27s_University_Hall_in_2007.jpg", "https://upload.wikimedia.org/wikipedia/commons/a/ac/John_Hay_Library_%28Brown%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/8/8d/Das_östliche_Eingangstor_der_Brown_University.jpg", "https://upload.wikimedia.org/wikipedia/commons/e/e5/Manning_Hall%2C_Brown_University%2C_Providence%2C_Rhode_Island_-_20091108_straighten.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Brown%27s_University_Hall_in_2007.jpg",
    virtualTour: "https://www.commonapp.org/explore/brown-university"
  },
  {
    id: "dartmouth", name: "Dartmouth College", country: "USA", region: "Ivy League", acceptanceRate: "6.0%", competitiveness: "Extreme",
    requirements: ["SAT 1480-1570 or ACT 33-35", "Strong demonstrated interest", "Compelling personal narrative", "3 recommendation letters", "Interview recommended"],
    notes: "Smallest Ivy — tight-knit community feel. Strong liberal arts + Tuck School of Business (MBA). D-Plan term system unique to Dartmouth.",
    logo: "https://upload.wikimedia.org/wikipedia/en/e/e4/Dartmouth_College_shield.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/e/ec/Dartmouth_College_campus_2007-10-20_09.JPG", "https://upload.wikimedia.org/wikipedia/commons/0/0b/Dartmouth_Hall%2C_Dartmouth_College_-_general_view.JPG", "https://upload.wikimedia.org/wikipedia/commons/d/d5/Dartmouth_College_campus_2007-11-06_Baker_Memorial_Library_08_-_Tower_Room.JPG", "https://upload.wikimedia.org/wikipedia/commons/f/ff/Dartmouth_College_campus_2007-06-23_Tuck_School_of_Business.JPG"],
    image: "https://upload.wikimedia.org/wikipedia/commons/e/ec/Dartmouth_College_campus_2007-10-20_09.JPG",
    virtualTour: "https://www.commonapp.org/explore/dartmouth-college"
  },
  {
    id: "cornell", name: "Cornell University", country: "USA", region: "Ivy League", acceptanceRate: "8.4%", competitiveness: "Very High",
    requirements: ["SAT 1450-1570 or ACT 33-35", "College-specific requirements vary", "Strong essays tailored to chosen college", "2 teacher recommendations", "Supplement specific to each school"],
    notes: "Most accessible Ivy by acceptance rate. Apply to a specific college (Engineering, Arts & Sciences, etc.) — each has different requirements.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/4/47/Cornell_University_seal.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/0/08/Willard_Straight_Hall%2C_Cornell_University.jpg", "https://upload.wikimedia.org/wikipedia/commons/4/40/Cornell_University_arts_quad.JPG", "https://upload.wikimedia.org/wikipedia/commons/3/34/Cornell_University%2C_Ho_Plaza_and_Sage_Hall.jpg", "https://upload.wikimedia.org/wikipedia/commons/5/52/Cornell_West_Campus.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/0/08/Willard_Straight_Hall%2C_Cornell_University.jpg",
    virtualTour: "https://www.commonapp.org/explore/cornell-university"
  },
  {
    id: "mit", name: "MIT", country: "USA", region: "Top US (STEM)", acceptanceRate: "4.6%", competitiveness: "Extreme",
    requirements: ["SAT Math 780+ recommended", "Calculus + Physics coursework", "Strong problem-solving essays", "Portfolio/projects recommended", "2 recommendation letters"],
    notes: "Best fit for CS/Engineering-focused students. Values demonstrated technical projects (GitHub, builds, competitions).",
    logo: "https://upload.wikimedia.org/wikipedia/en/thumb/4/44/MIT_Seal.svg/1920px-MIT_Seal.svg.png",
    images: ["https://upload.wikimedia.org/wikipedia/commons/8/88/Massachusetts_Institute_of_Technology_%28MIT%29_%2854960815718%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/e/ea/Ray_and_Maria_Stata_Center_%28MIT%29.JPG"],
    image: "https://upload.wikimedia.org/wikipedia/commons/8/88/Massachusetts_Institute_of_Technology_%28MIT%29_%2854960815718%29.jpg",
    virtualTour: "https://www.commonapp.org/explore/massachusetts-institute-of-technology"
  },
  {
    id: "stanford", name: "Stanford University", country: "USA", region: "Top US (STEM)", acceptanceRate: "3.9%", competitiveness: "Extreme",
    requirements: ["SAT 1500-1570 or ACT 34-35", "Strong STEM + entrepreneurship signals", "Unique personal narrative", "Significant extracurricular impact", "2 recommendation letters"],
    notes: "Silicon Valley adjacent — rewards founders, builders, and self-starters heavily.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/b/b5/Seal_of_Leland_Stanford_Junior_University.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/b/b6/Stanford_University_Arches_with_Memorial_Church_in_the_background.jpg", "https://upload.wikimedia.org/wikipedia/commons/5/5c/Statue_of_Stanford_Family.jpg", "https://upload.wikimedia.org/wikipedia/commons/2/24/View_Stanford.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/b/b6/Stanford_University_Arches_with_Memorial_Church_in_the_background.jpg",
    virtualTour: "https://www.commonapp.org/explore/stanford-university"
  },
  {
    id: "caltech", name: "California Institute of Technology", country: "USA", region: "Top US (STEM)", acceptanceRate: "3.9%", competitiveness: "Extreme",
    requirements: ["SAT Math 800 near-required", "Physics + Calculus + Chemistry mastery", "Research experience strongly preferred", "3 recommendation letters", "Honor code commitment"],
    notes: "Smallest elite STEM school (~2,300 students). Every student does original research. Intense — not for the faint-hearted. Best for pure scientists.",
    logo: "https://upload.wikimedia.org/wikipedia/en/a/a4/Seal_of_the_California_Institute_of_Technology.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/c/cc/Caltech_Entrance.jpg", "https://upload.wikimedia.org/wikipedia/commons/9/9c/Robert_A._Millikan_Memorial_Library_at_Caltech.jpg", "https://upload.wikimedia.org/wikipedia/commons/7/75/Broad_center.jpg", "https://upload.wikimedia.org/wikipedia/commons/2/27/Beckman_auditorium%2C_Caltech.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/c/cc/Caltech_Entrance.jpg",
    virtualTour: "https://www.commonapp.org/explore/california-institute-of-technology"
  },
  {
    id: "johns_hopkins", name: "Johns Hopkins University", country: "USA", region: "Top US (STEM)", acceptanceRate: "7.0%", competitiveness: "Very High",
    requirements: ["SAT 1500-1570 or ACT 34-35", "Strong research experience", "Medical/science passion evident", "2 teacher recommendations", "Strong supplement essays"],
    notes: "#1 research university in the US. Pre-med pipeline is unmatched. Also excellent for international studies and engineering.",
    logo: "https://upload.wikimedia.org/wikipedia/en/0/09/Johns_Hopkins_University%27s_Academic_Seal.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/3/3f/View_from_Levering_Plaza.jpg", "https://upload.wikimedia.org/wikipedia/commons/c/c1/George-peabody-library.jpg", "https://upload.wikimedia.org/wikipedia/en/d/d4/Hopkins_hospital.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/3/3f/View_from_Levering_Plaza.jpg",
    virtualTour: "https://www.commonapp.org/explore/johns-hopkins-university"
  },
  // UK
  {
    id: "oxford", name: "University of Oxford", country: "UK", region: "UK (Oxbridge)", acceptanceRate: "~13%", competitiveness: "Very High",
    requirements: ["A-Levels: A*AA typical (varies by course)", "IGCSE/GCSE 9-7 in relevant subjects", "Subject-specific entrance test (e.g. TSA, MAT)", "Personal statement", "Interview (shortlisted candidates)"],
    notes: "Course-specific colleges system. Strong personal statement tailored to your subject is critical.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/9/9b/Coat_of_arms_of_the_University_of_Oxford.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/4/45/Mob_Quad_from_Chapel_Tower.jpg", "https://upload.wikimedia.org/wikipedia/commons/4/46/Lady_Margaret_Hall_%286148510434%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/e/e5/St._Hugh%27s.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/4/45/Mob_Quad_from_Chapel_Tower.jpg",
    virtualTour: "https://www.ox.ac.uk"
  },
  {
    id: "cambridge", name: "University of Cambridge", country: "UK", region: "UK (Oxbridge)", acceptanceRate: "~21%", competitiveness: "Very High",
    requirements: ["A-Levels: A*A*A typical (varies by course)", "Strong IGCSE results (mostly 8-9/A*)", "Subject-specific entrance assessment", "Personal statement", "Interview"],
    notes: "Highly subject-focused. STEM applicants benefit from olympiad or research experience.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/c/c3/Coat_of_Arms_of_the_University_of_Cambridge.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/9/9c/Peterhouse_Chapel.jpg", "https://upload.wikimedia.org/wikipedia/commons/b/bd/Emmanuel_College_Front_Court%2C_Cambridge%2C_UK_-_Diliff.jpg", "https://upload.wikimedia.org/wikipedia/commons/a/ab/Queens%27_College_-_Mathematical_Bridge.jpg", "https://upload.wikimedia.org/wikipedia/commons/3/3c/Library_in_winter%2C_Faculty_of_Education%2C_University_of_Cambridge.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/9/9c/Peterhouse_Chapel.jpg",
    virtualTour: "https://www.cam.ac.uk"
  },
  {
    id: "imperial", name: "Imperial College London", country: "UK", region: "UK (Top STEM)", acceptanceRate: "~14%", competitiveness: "High",
    requirements: ["A-Levels: A*A*A typical for Engineering/CS", "Strong Maths + Physics grades", "Personal statement focused on subject passion", "Some courses require entrance test"],
    notes: "Excellent for Engineering, CS, and Medicine. Less emphasis on extracurriculars vs US schools.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/c/c5/Shield_of_Imperial_College_London.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/a/a6/City_and_Guilds_Building_front_side%2C_Exhibiton_Road_on_a_spring_afternoon.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/68/Royal_School_of_Mines_Imperial_College_London_2020_02.jpg", "https://upload.wikimedia.org/wikipedia/commons/c/c2/Imperial_College_Business_School.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/a/a6/City_and_Guilds_Building_front_side%2C_Exhibiton_Road_on_a_spring_afternoon.jpg",
    virtualTour: "https://www.imperial.ac.uk"
  },
  // Nigeria Federal
  {
    id: "unilag", name: "University of Lagos (UNILAG)", country: "Nigeria", region: "Nigeria (Top Federal)", acceptanceRate: "Competitive (Post-UTME based)", competitiveness: "High",
    requirements: ["JAMB UTME: 200+ for competitive courses (Medicine 280+)", "WAEC/NECO: minimum 5 credits incl. English & Maths", "Post-UTME screening exam", "O'level results uploaded on JAMB CAPS"],
    notes: "Medicine, Law, and Engineering are the most competitive. Post-UTME cutoff varies yearly by department. #1 ranked university in Nigeria (THE 2026).",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/University_of_Lagos_Main_Gate.jpg/800px-University_of_Lagos_Main_Gate.jpg",
    virtualTour: "https://unilag.edu.ng"
  },
  {
    id: "oau", name: "Obafemi Awolowo University (OAU)", country: "Nigeria", region: "Nigeria (Top Federal)", acceptanceRate: "Competitive (Post-UTME based)", competitiveness: "High",
    requirements: ["JAMB UTME: 200+ for competitive courses", "WAEC/NECO: minimum 5 credits incl. English & Maths", "Post-UTME screening", "Strong O'level grades (A1-B3 preferred)"],
    notes: "Known for strong Pharmacy, Medicine, and Engineering programs. Very competitive cutoffs each year. Beautiful Ile-Ife campus.",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Obafemi_Awolowo_University_main_gate.jpg/800px-Obafemi_Awolowo_University_main_gate.jpg",
    virtualTour: "https://oauife.edu.ng"
  },
  {
    id: "ui", name: "University of Ibadan (UI)", country: "Nigeria", region: "Nigeria (Top Federal)", acceptanceRate: "Competitive (Post-UTME based)", competitiveness: "High",
    requirements: ["JAMB UTME: 200+ for competitive courses", "WAEC/NECO: minimum 5 credits incl. English & Maths", "Post-UTME screening exam", "Premier university — high competition across all courses"],
    notes: "Nigeria's first university (est. 1948). Strong reputation across Medicine, Law, and Arts. Oldest and most storied campus in Nigeria.",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/University_of_Ibadan_-_Main_Building.jpg/800px-University_of_Ibadan_-_Main_Building.jpg",
    virtualTour: "https://www.ui.edu.ng"
  },
  {
    id: "abu", name: "Ahmadu Bello University (ABU)", country: "Nigeria", region: "Nigeria (Top Federal)", acceptanceRate: "Competitive (Post-UTME based)", competitiveness: "High",
    requirements: ["JAMB UTME: 180+ for most courses", "WAEC/NECO: minimum 5 credits incl. English & Maths", "Post-UTME screening", "Strong science grades for Engineering/Medicine"],
    notes: "Largest university in Nigeria by landmass. Excellent Engineering, Agriculture, and Medicine programs.",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Ahmadu_Bello_University%2C_Zaria.jpg/800px-Ahmadu_Bello_University%2C_Zaria.jpg",
    virtualTour: "https://www.abu.edu.ng"
  },
  {
    id: "unn", name: "University of Nigeria, Nsukka (UNN)", country: "Nigeria", region: "Nigeria (Top Federal)", acceptanceRate: "Competitive (Post-UTME based)", competitiveness: "High",
    requirements: ["JAMB UTME: 180+ for most courses", "WAEC/NECO: minimum 5 credits incl. English & Maths", "Post-UTME screening", "Medicine and Law are most competitive"],
    notes: "First indigenous university in Nigeria (est. 1960). Strong Medicine, Law, and Engineering faculties. Historic Enugu State campus.",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/University_of_Nigeria_Nsukka_gate.jpg/800px-University_of_Nigeria_Nsukka_gate.jpg",
    virtualTour: "https://www.unn.edu.ng"
  },
  {
    id: "uniben", name: "University of Benin (UNIBEN)", country: "Nigeria", region: "Nigeria (Top Federal)", acceptanceRate: "Competitive (Post-UTME based)", competitiveness: "High",
    requirements: ["JAMB UTME: 180+ for most courses", "WAEC/NECO: minimum 5 credits incl. English & Maths", "Post-UTME screening", "Medicine cutoff typically 280+"],
    notes: "Strong Medicine, Law, and Engineering. One of the largest campuses in Nigeria. High demand for Medicine annually.",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/University_of_Benin_main_gate.jpg/800px-University_of_Benin_main_gate.jpg",
    virtualTour: "https://www.uniben.edu.ng"
  },
  {
    id: "lasu", name: "Lagos State University (LASU)", country: "Nigeria", region: "Nigeria (State)", acceptanceRate: "Moderate (Post-UTME based)", competitiveness: "Moderate",
    requirements: ["JAMB UTME: 160+ for most courses", "WAEC/NECO: minimum 5 credits incl. English & Maths", "LASU Post-UTME screening", "Lagos State residency may give advantage"],
    notes: "Major state university in Lagos. Good Law, Social Sciences, and Education programs. More affordable than federal universities for Lagos residents.",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Lagos_State_University_Ojo_campus.jpg/800px-Lagos_State_University_Ojo_campus.jpg",
    virtualTour: "https://www.lasu.edu.ng"
  },
  // Nigeria Private
  {
    id: "covenant", name: "Covenant University", country: "Nigeria", region: "Nigeria (Top Private)", acceptanceRate: "Moderate-High", competitiveness: "Moderate",
    requirements: ["JAMB UTME: 180+ typical", "WAEC/NECO: minimum 5 credits incl. English & Maths", "University-specific screening/interview", "Strong moral/character reference often required"],
    notes: "Top-ranked private university in Nigeria. Business, Engineering, and strong career placement. #3 ranked in Nigeria (THE 2026).",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Covenant_University_Main_Gate.jpg/800px-Covenant_University_Main_Gate.jpg",
    virtualTour: "https://covenantuniversity.edu.ng"
  },
  {
    id: "babcock", name: "Babcock University", country: "Nigeria", region: "Nigeria (Top Private)", acceptanceRate: "Moderate", competitiveness: "Moderate",
    requirements: ["JAMB UTME: 160+ typical", "WAEC/NECO: minimum 5 credits incl. English & Maths", "University screening exam", "Medical certificate required"],
    notes: "Seventh-day Adventist institution. Strong Medicine, Law, and Management programs. Disciplined campus environment in Ogun State.",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Babcock_University_Nigeria.jpg/800px-Babcock_University_Nigeria.jpg",
    virtualTour: "https://www.babcock.edu.ng"
  },
  {
    id: "pau", name: "Pan-Atlantic University (PAU)", country: "Nigeria", region: "Nigeria (Top Private)", acceptanceRate: "Moderate", competitiveness: "Moderate",
    requirements: ["JAMB UTME: 160+ typical", "WAEC/NECO: minimum 5 credits incl. English & Maths", "University-specific entrance exam", "Interview for some programs"],
    notes: "Linked to the prestigious Lagos Business School. Strong entrepreneurship, management, and business programs.",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Pan_Atlantic_University_Lagos.jpg/800px-Pan_Atlantic_University_Lagos.jpg",
    virtualTour: "https://pau.edu.ng"
  },
  {
    id: "aun", name: "American University of Nigeria (AUN)", country: "Nigeria", region: "Nigeria (Top Private)", acceptanceRate: "Moderate", competitiveness: "Moderate",
    requirements: ["SAT recommended (optional)", "WAEC/NECO: minimum 5 credits incl. English & Maths", "AUN application + essays", "Interview required"],
    notes: "US-style liberal arts education in Yola. Fully English, American curriculum. Strong CS, Business, and Law. American degree recognition.",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/American_University_of_Nigeria_campus.jpg/800px-American_University_of_Nigeria_campus.jpg",
    virtualTour: "https://www.aun.edu.ng"
  },
  // More US
  {
    id: "duke", name: "Duke University", country: "USA", region: "Top US (STEM)", acceptanceRate: "6.0%", competitiveness: "Very High",
    requirements: ["SAT 1500-1570 or ACT 34-35", "Strong essays + leadership", "2 teacher recommendations", "Demonstrated interest in research"],
    notes: "Strong Medicine, Engineering, and Business. Beautiful Gothic campus in Durham, NC. Elite basketball culture too.",
    logo: "https://upload.wikimedia.org/wikipedia/en/c/ce/Duke_University_seal.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/8/81/Duke_Chapel%2C_West_Campus%2C_Duke_University%2C_Durham%2C_NC_%2848960356548%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/e/e5/PerkinsLibrary.jpg", "https://upload.wikimedia.org/wikipedia/commons/4/40/MedicalCenter.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/8/81/Duke_Chapel%2C_West_Campus%2C_Duke_University%2C_Durham%2C_NC_%2848960356548%29.jpg",
    virtualTour: "https://www.commonapp.org/explore/duke-university"
  },
  {
    id: "georgetown", name: "Georgetown University", country: "USA", region: "Top US (STEM)", acceptanceRate: "12.0%", competitiveness: "Very High",
    requirements: ["SAT 1430-1550 or ACT 32-35", "Strong essays on intellectual interests", "2-3 recommendation letters", "Interview encouraged"],
    notes: "Best for International Relations and Foreign Service. Jesuit values. Washington DC location is a huge advantage for politics/policy students.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/d/d9/Georgetown_University_seal.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/5/5c/Georgetown_University_%2853821005319%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/a/a5/Georgetown_Jesuit_Residence.jpg", "https://upload.wikimedia.org/wikipedia/commons/f/f9/Georgetown_University_School_of_Medicine_%26_School_of_Dentistry_%2853820913143%29.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/5/5c/Georgetown_University_%2853821005319%29.jpg",
    virtualTour: "https://www.commonapp.org/explore/georgetown-university"
  },
  {
    id: "notre_dame", name: "University of Notre Dame", country: "USA", region: "Top US (STEM)", acceptanceRate: "12.9%", competitiveness: "Very High",
    requirements: ["SAT 1430-1550 or ACT 33-35", "Strong character/values fit", "2 recommendation letters", "Demonstrated interest"],
    notes: "Catholic university known for tight community, strong Business and Engineering, and legendary football culture.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/e/e2/University_of_Notre_Dame_seal_%282%29.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/c/c9/Main_Building_at_the_University_of_Notre_Dame.jpg", "https://upload.wikimedia.org/wikipedia/commons/c/ca/Notre_Dame_campus_view.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/c/c9/Main_Building_at_the_University_of_Notre_Dame.jpg",
    virtualTour: "https://www.commonapp.org/explore/university-of-notre-dame"
  },
  {
    id: "vanderbilt", name: "Vanderbilt University", country: "USA", region: "Top US (STEM)", acceptanceRate: "5.1%", competitiveness: "Very High",
    requirements: ["SAT 1500-1570 or ACT 34-35", "Strong essays", "2 teacher recommendations", "Demonstrated interest"],
    notes: "Excellent Engineering, Business, and Peabody (Education). Strong financial aid. Nashville location, vibrant campus life.",
    logo: "https://upload.wikimedia.org/wikipedia/en/2/29/Vanderbilt_University_seal.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/d/da/E._Bronson_Ingram_College.jpg", "https://upload.wikimedia.org/wikipedia/commons/c/ca/The_Wond%27ry.png", "https://upload.wikimedia.org/wikipedia/commons/3/3f/Bicentennial_Oak.png"],
    image: "https://upload.wikimedia.org/wikipedia/commons/d/da/E._Bronson_Ingram_College.jpg",
    virtualTour: "https://www.commonapp.org/explore/vanderbilt-university"
  },
  {
    id: "cmu", name: "Carnegie Mellon University", country: "USA", region: "Top US (STEM)", acceptanceRate: "11.3%", competitiveness: "Very High",
    requirements: ["SAT Math 780+ recommended for CS/Engineering", "Strong portfolio for arts/design programs", "2 recommendation letters", "School-specific supplement essays"],
    notes: "World-renowned Computer Science program (one of the best globally). Highly competitive CS admit rate is much lower than overall rate.",
    logo: "https://upload.wikimedia.org/wikipedia/en/b/bb/Carnegie_Mellon_University_seal.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/2/21/Carnegie_Mellon_University_as_seen_from_the_Cathedral_of_Learning.jpg", "https://upload.wikimedia.org/wikipedia/commons/7/78/Carnegie_Mellon_Hamerschlag_Hall_and_Scott_Hall.jpg", "https://upload.wikimedia.org/wikipedia/commons/9/9a/Cmu-africa-aerial-2021.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/2/21/Carnegie_Mellon_University_as_seen_from_the_Cathedral_of_Learning.jpg",
    virtualTour: "https://www.commonapp.org/explore/carnegie-mellon-university"
  },
  {
    id: "ucla", name: "UCLA", country: "USA", region: "Top US (STEM)", acceptanceRate: "8.6%", competitiveness: "Very High",
    requirements: ["UC application (not Common App)", "Strong GPA + course rigor", "4 Personal Insight Questions essays", "No letters of recommendation needed"],
    notes: "Top public university. Excellent Film, Business, Engineering, and Medicine. Uses the UC application system, not Common App.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/0/0d/The_University_of_California_UCLA.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/a/ad/Royce_Hall_post_rain.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/67/Legally_Blonde_filming_location_at_Kerckhoff_Hall_at_UCLA.jpg", "https://upload.wikimedia.org/wikipedia/commons/1/1b/Ronald_Reagan_UCLA_Medical_Center_June_2012_001.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/a/ad/Royce_Hall_post_rain.jpg",
    virtualTour: "https://www.ucla.edu"
  },
  {
    id: "berkeley", name: "UC Berkeley", country: "USA", region: "Top US (STEM)", acceptanceRate: "11.6%", competitiveness: "Very High",
    requirements: ["UC application (not Common App)", "Strong GPA + course rigor", "4 Personal Insight Questions essays", "No letters of recommendation needed"],
    notes: "#1 public university globally by many rankings. World-class Engineering and CS (EECS). Highly competitive for international students.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/a/a1/Seal_of_University_of_California%2C_Berkeley.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/2/24/Berkeley_glade_afternoon.jpg", "https://upload.wikimedia.org/wikipedia/commons/1/1c/Wheeler_Hall%2C_University_of_California%2C_Berkeley.jpg", "https://upload.wikimedia.org/wikipedia/commons/8/85/UCB_Doe_Memorial_Library_oblique_view_dllu.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/2/24/Berkeley_glade_afternoon.jpg",
    virtualTour: "https://www.berkeley.edu"
  },
  {
    id: "nyu", name: "New York University", country: "USA", region: "Top US (STEM)", acceptanceRate: "8.0%", competitiveness: "High",
    requirements: ["SAT 1450-1560 or ACT 33-35", "Strong essays + creative portfolio (for Tisch)", "2 recommendation letters", "Demonstrated interest"],
    notes: "No traditional campus — fully integrated into NYC. Global campuses in Abu Dhabi and Shanghai. Strong Business (Stern), Film (Tisch), and CS.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/1/16/New_York_University_Seal.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/1/1d/NYC_-_Washington_Square_Park_-_Arch.jpg", "https://upload.wikimedia.org/wikipedia/commons/5/5f/Courant_Institute_of_Mathematical_Sciences_%2848072654781%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/1/1a/NYUAbuDhabiSaadiyat.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/1/1d/NYC_-_Washington_Square_Park_-_Arch.jpg",
    virtualTour: "https://www.commonapp.org/explore/new-york-university"
  },
  {
    id: "bu", name: "Boston University", country: "USA", region: "Top US (STEM)", acceptanceRate: "10.8%", competitiveness: "High",
    requirements: ["SAT 1420-1530 or ACT 31-34", "Strong essays", "2 recommendation letters", "Demonstrated interest"],
    notes: "Strong Communications, Business, and Medicine. Urban campus integrated into Boston. Good balance of selectivity and accessibility.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/f/f5/Boston_University_seal.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/5/52/Marsh_Chapel.jpg", "https://upload.wikimedia.org/wikipedia/commons/8/80/Aerial_Boston_University.jpg", "https://upload.wikimedia.org/wikipedia/commons/e/e6/Boston_at_sunset.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/5/52/Marsh_Chapel.jpg",
    virtualTour: "https://www.commonapp.org/explore/boston-university"
  },
  // More UK
  {
    id: "ucl", name: "University College London (UCL)", country: "UK", region: "UK (Top STEM)", acceptanceRate: "~40%", competitiveness: "High",
    requirements: ["A-Levels: A*AA to AAA depending on course", "Strong personal statement", "Some courses require entrance test", "IGCSE 6-9 in relevant subjects"],
    notes: "London's largest university by research output. Excellent for Architecture, Medicine, Engineering, and Law. Diverse, global student body.",
    logo: "https://upload.wikimedia.org/wikipedia/en/c/c2/UCL_Logo%2C_plain_background.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/0/03/Wilkins_Building_1%2C_UCL%2C_London_-_Diliff.jpg", "https://upload.wikimedia.org/wikipedia/commons/d/dc/The_UCL_School_of_Slavonic_and_East_European_Studies.jpg", "https://upload.wikimedia.org/wikipedia/commons/d/d5/Rockefeller_Building%2C_UCL.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/0/03/Wilkins_Building_1%2C_UCL%2C_London_-_Diliff.jpg",
    virtualTour: "https://www.ucl.ac.uk"
  },
  {
    id: "edinburgh", name: "University of Edinburgh", country: "UK", region: "UK (Top STEM)", acceptanceRate: "~40%", competitiveness: "High",
    requirements: ["A-Levels: AAA-ABB depending on course", "Strong personal statement", "IGCSE 6-9 in relevant subjects"],
    notes: "One of Scotland's most prestigious universities. Strong Medicine, Informatics, and Law. Beautiful historic campus.",
    logo: "https://upload.wikimedia.org/wikipedia/en/7/7a/University_of_Edinburgh_ceremonial_roundel.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/f/fa/The_Temple_of_Fame%2C_McEwan_Hall%2C_Edinburgh%2C_4.jpg", "https://upload.wikimedia.org/wikipedia/commons/3/3c/Informatics_Forum_Atrium_turned.jpg", "https://upload.wikimedia.org/wikipedia/commons/1/1d/Main_Library%2C_George_Square.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/f/fa/The_Temple_of_Fame%2C_McEwan_Hall%2C_Edinburgh%2C_4.jpg",
    virtualTour: "https://www.ed.ac.uk"
  },
  {
    id: "manchester", name: "University of Manchester", country: "UK", region: "UK (Top STEM)", acceptanceRate: "~56%", competitiveness: "Moderate-High",
    requirements: ["A-Levels: AAA-ABB depending on course", "Strong personal statement", "IGCSE 6-9 in relevant subjects"],
    notes: "Largest single-site university in the UK. Strong Engineering, Business, and Sciences. Excellent value with strong research output.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/e/ef/Shield_of_the_University_of_Manchester.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/4/42/Old_Quadrangle%2C_Manchester_1.jpg", "https://upload.wikimedia.org/wikipedia/commons/4/43/The_University_of_Manchester_%28with_snow%29.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/4/42/Old_Quadrangle%2C_Manchester_1.jpg",
    virtualTour: "https://www.manchester.ac.uk"
  },
  {
    id: "kcl", name: "King's College London", country: "UK", region: "UK (Top STEM)", acceptanceRate: "~25%", competitiveness: "High",
    requirements: ["A-Levels: AAA-ABB depending on course", "Strong personal statement", "Some courses require entrance test"],
    notes: "Central London location. Excellent Medicine, Law, and War Studies. Part of the 'Golden Triangle' of UK universities.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/4/41/King%27s_College%2C_London_full_achievement.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/7/70/Strand102.jpg", "https://upload.wikimedia.org/wikipedia/commons/e/ea/Maughan_Chancery_Lane.jpg", "https://upload.wikimedia.org/wikipedia/commons/2/21/The_Maughan_Library%2C_King%27s_College%2C_London.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/7/70/Strand102.jpg",
    virtualTour: "https://www.kcl.ac.uk"
  },
  {
    id: "lse", name: "London School of Economics (LSE)", country: "UK", region: "UK (Top STEM)", acceptanceRate: "~9%", competitiveness: "Very High",
    requirements: ["A-Levels: A*AA typical", "Strong personal statement focused on Economics/Social Science", "IGCSE 7-9 in relevant subjects"],
    notes: "World's leading social science university. Best for Economics, Politics, and Finance. Highly competitive, very academic focus.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/4/42/London_School_of_Economics_Coat_of_Arms.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/7/79/Centre_Building%2C_LSE_from_LSE_Square.jpg", "https://upload.wikimedia.org/wikipedia/commons/0/0d/The_World_Turned_Upside_Down_%28sculpture_by_Mark_Wallinger%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/b/b2/NABuilding.JPG"],
    image: "https://upload.wikimedia.org/wikipedia/commons/7/79/Centre_Building%2C_LSE_from_LSE_Square.jpg",
    virtualTour: "https://www.lse.ac.uk"
  },
  // Canada
  {
    id: "toronto", name: "University of Toronto", country: "Canada", region: "Canada", acceptanceRate: "~40%", competitiveness: "High",
    requirements: ["High school average 85%+ for competitive programs", "Strong supplementary essays for some programs", "WAEC/IGCSE accepted"],
    notes: "Canada's top-ranked university. Excellent Medicine, Engineering, and CS. Largest, most diverse campus in Canada.",
    logo: "https://upload.wikimedia.org/wikipedia/en/0/04/Utoronto_coa.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/d/d8/UofTConvocationHall.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/6f/Simcoe_Hall_%28University_of_Toronto%29_%281%29.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/d/d8/UofTConvocationHall.jpg",
    virtualTour: "https://www.utoronto.ca"
  },
  {
    id: "mcgill", name: "McGill University", country: "Canada", region: "Canada", acceptanceRate: "~46%", competitiveness: "High",
    requirements: ["High school average 85%+ for competitive programs", "WAEC/IGCSE accepted", "Personal statement for some programs"],
    notes: "Canada's most internationally recognized university. Strong Medicine, Law, and Engineering. Beautiful Montreal campus.",
    logo: "https://upload.wikimedia.org/wikipedia/en/2/29/McGill_University_CoA.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/d/df/Arts_Building%2C_McGill_University%2C_Aug_31_2022.jpg", "https://upload.wikimedia.org/wikipedia/commons/b/bf/Redpath_Museum_and_Lower_Field%2C_McGill_University%2C_July_18%2C_2024.jpg", "https://upload.wikimedia.org/wikipedia/commons/2/26/Montreal_-_McGill_Physics.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/d/df/Arts_Building%2C_McGill_University%2C_Aug_31_2022.jpg",
    virtualTour: "https://www.mcgill.ca"
  },
  {
    id: "ubc", name: "University of British Columbia (UBC)", country: "Canada", region: "Canada", acceptanceRate: "~50%", competitiveness: "Moderate-High",
    requirements: ["High school average 80%+ for competitive programs", "Personal Profile essay required", "WAEC/IGCSE accepted"],
    notes: "Stunning Vancouver campus. Strong Sciences, Business (Sauder), and Forestry. Great quality of life and strong co-op programs.",
    logo: "https://upload.wikimedia.org/wikipedia/en/4/4e/British_columbia_univ_coat_arms.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/b/ba/Raven-and-the-first-men.jpg", "https://upload.wikimedia.org/wikipedia/commons/8/88/UBC_from_the_Air_8788.jpg", "https://upload.wikimedia.org/wikipedia/commons/8/86/Irving_K._Barber_Library.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/8/88/UBC_from_the_Air_8788.jpg",
    virtualTour: "https://www.ubc.ca"
  },
  {
    id: "waterloo", name: "University of Waterloo", country: "Canada", region: "Canada", acceptanceRate: "~53%", competitiveness: "High",
    requirements: ["Strong Math/Science grades for CS/Engineering", "Some programs require supplementary application (CS especially)", "WAEC/IGCSE accepted"],
    notes: "Canada's #1 school for Computer Science and Engineering. Famous co-op program — students alternate study terms with paid work terms.",
    logo: "https://upload.wikimedia.org/wikipedia/en/6/6e/University_of_Waterloo_seal.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/8/83/Panorama_MC_green_small.jpg", "https://upload.wikimedia.org/wikipedia/commons/b/b2/Dana_Porter_Library_2.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/8/83/Panorama_MC_green_small.jpg",
    virtualTour: "https://uwaterloo.ca"
  },
  {
    id: "queens_ca", name: "Queen's University", country: "Canada", region: "Canada", acceptanceRate: "~42%", competitiveness: "Moderate-High",
    requirements: ["High school average 85%+ for competitive programs", "Supplementary application for some programs", "WAEC/IGCSE accepted"],
    notes: "Strong Engineering, Business (Smith), and Health Sciences. Known for tight-knit campus community and school spirit in Kingston, Ontario.",
    logo: "https://upload.wikimedia.org/wikipedia/en/7/70/QueensU_Crest.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/5/58/Granthall.JPG", "https://upload.wikimedia.org/wikipedia/commons/a/a8/Douglas_Library_at_Dusk%2C_Queen%27s_University%2C_Kingston%2C_Canada.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/5/58/Granthall.JPG",
    virtualTour: "https://www.queensu.ca"
  },
  // Malaysia
  {
    id: "um", name: "University of Malaya (UM)", country: "Malaysia", region: "Malaysia", acceptanceRate: "Competitive", competitiveness: "Moderate-High",
    requirements: ["STPM/A-Levels/IB or equivalent good grades", "WAEC/NECO accepted with credit requirements", "Some programs require entrance interview"],
    notes: "Malaysia's oldest and top-ranked university. Strong Medicine, Engineering, and Law. Affordable for international students compared to Western options.",
    logo: "https://upload.wikimedia.org/wikipedia/en/8/8f/University_of_Malaya_logo.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/9/95/University_of_Malaya_-_UM_Letters.jpg", "https://upload.wikimedia.org/wikipedia/commons/d/d4/Malaya_University_Faculty_of_Laws_Building.jpg", "https://upload.wikimedia.org/wikipedia/commons/9/91/Tan_Teck_Guan_Building%2C_Aug_07.JPG"],
    image: "https://upload.wikimedia.org/wikipedia/commons/9/95/University_of_Malaya_-_UM_Letters.jpg",
    virtualTour: "https://www.um.edu.my"
  },
  {
    id: "utm", name: "Universiti Teknologi Malaysia (UTM)", country: "Malaysia", region: "Malaysia", acceptanceRate: "Competitive", competitiveness: "Moderate",
    requirements: ["STPM/A-Levels or equivalent with strong Maths/Science", "WAEC/NECO accepted with credit requirements", "Engineering-focused entrance criteria"],
    notes: "Malaysia's leading technical university. Excellent Engineering and Built Environment programs. Strong industry partnerships.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/8/81/UTM-LOGO.png",
    images: ["https://upload.wikimedia.org/wikipedia/commons/c/cb/UTM-LOGO-FULL.png"],
    image: "https://upload.wikimedia.org/wikipedia/commons/c/cb/UTM-LOGO-FULL.png",
    virtualTour: "https://www.utm.my"
  },
  {
    id: "upm", name: "Universiti Putra Malaysia (UPM)", country: "Malaysia", region: "Malaysia", acceptanceRate: "Competitive", competitiveness: "Moderate",
    requirements: ["STPM/A-Levels or equivalent good grades", "WAEC/NECO accepted with credit requirements", "Some programs require interview"],
    notes: "Strong Agriculture, Veterinary Medicine, and Engineering programs. Beautiful spacious campus near Kuala Lumpur.",
    logo: "https://upload.wikimedia.org/wikipedia/en/a/a3/Coat_of_Arms_of_Universiti_Putra_Malaysia.png",
    images: ["https://upload.wikimedia.org/wikipedia/commons/d/d6/Anjung_Putra%2C_UPM.jpg", "https://upload.wikimedia.org/wikipedia/commons/7/78/Library_of_UPMKB.jpg", "https://upload.wikimedia.org/wikipedia/commons/3/35/Faculty_of_Engineering%2C_UPM_%28240103-0825%29.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/d/d6/Anjung_Putra%2C_UPM.jpg",
    virtualTour: "https://www.upm.edu.my"
  },
  {
    id: "taylors", name: "Taylor's University", country: "Malaysia", region: "Malaysia", acceptanceRate: "Moderate-High", competitiveness: "Moderate",
    requirements: ["A-Levels/IB or equivalent good grades", "WAEC/NECO accepted with credit requirements", "Strong Hospitality/Business/Design programs entrance"],
    notes: "Top private university in Malaysia. Renowned for Hospitality, Business, and Design. Strong international partnerships with UK/Australian universities for dual degrees.",
    logo: "https://upload.wikimedia.org/wikipedia/en/f/f6/Logo_of_Taylor%27s_University.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/f/f5/Taylors_Lakeside_Campus.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/f/f5/Taylors_Lakeside_Campus.jpg",
    virtualTour: "https://university.taylors.edu.my"
  },
  {
    id: "mmu", name: "Multimedia University (MMU)", country: "Malaysia", region: "Malaysia", acceptanceRate: "Moderate-High", competitiveness: "Moderate",
    requirements: ["A-Levels/STPM or equivalent good grades", "WAEC/NECO accepted with credit requirements", "Strong Engineering/IT entrance criteria"],
    notes: "Malaysia's first private university focused on technology. Excellent for Computer Science, IT, and Engineering. Strong tech industry connections.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/2/29/Multimedia_University_secondary_logo_2020.png",
    images: ["https://upload.wikimedia.org/wikipedia/commons/1/1b/MMU_Chancellery_Building.jpg", "https://upload.wikimedia.org/wikipedia/commons/5/5d/Melaka-Campus-mobile.jpg", "https://upload.wikimedia.org/wikipedia/en/5/5c/Multimedia_university_malaysia_mmu_new_pool.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/1/1b/MMU_Chancellery_Building.jpg",
    virtualTour: "https://www.mmu.edu.my"
  },
  // Australia
  {
    id: "melbourne", name: "University of Melbourne", country: "Australia", region: "Australia", acceptanceRate: "~70%", competitiveness: "Moderate-High",
    requirements: ["ATAR equivalent or strong A-Levels/IB", "WAEC/NECO accepted with credit requirements", "Some programs require portfolio/interview"],
    notes: "Australia's #1 ranked university. Strong Medicine, Law, and Engineering. Beautiful Parkville campus in Melbourne.",
    logo: "https://upload.wikimedia.org/wikipedia/en/5/50/The_University_of_Melbourne_Logo.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/8/8e/Melbourne_University_grand_building.jpg", "https://upload.wikimedia.org/wikipedia/commons/7/77/The_University_of_Melbourne.JPG"],
    image: "https://upload.wikimedia.org/wikipedia/commons/8/8e/Melbourne_University_grand_building.jpg",
    virtualTour: "https://www.unimelb.edu.au"
  },
  {
    id: "anu", name: "Australian National University (ANU)", country: "Australia", region: "Australia", acceptanceRate: "~35%", competitiveness: "High",
    requirements: ["ATAR equivalent or strong A-Levels/IB", "WAEC/NECO accepted with credit requirements", "Strong essays for some programs"],
    notes: "Australia's top research university, based in Canberra. Excellent for Politics, International Relations, and Sciences.",
    logo: "https://upload.wikimedia.org/wikipedia/en/4/4c/Australian_National_University_%28emblem%29.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/c/ca/ANU_School_of_Art.jpg", "https://upload.wikimedia.org/wikipedia/commons/a/a8/Homopolar_anu-MJC.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/6c/AUS_Canberra%2C_Central%2C_Australian_National_University_004.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/6/6c/AUS_Canberra%2C_Central%2C_Australian_National_University_004.jpg",
    virtualTour: "https://www.anu.edu.au"
  },
  {
    id: "sydney", name: "University of Sydney", country: "Australia", region: "Australia", acceptanceRate: "~30%", competitiveness: "High",
    requirements: ["ATAR equivalent or strong A-Levels/IB", "WAEC/NECO accepted with credit requirements", "Some programs require portfolio/interview"],
    notes: "Australia's oldest university (est. 1850). Strong Medicine, Law, and Architecture. Iconic sandstone Quadrangle.",
    logo: "https://upload.wikimedia.org/wikipedia/en/3/37/The_University_of_Sydney_Logo.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/e/ee/University_of_Sydney%27s_Main_Quadrangle.jpg", "https://upload.wikimedia.org/wikipedia/commons/3/31/Charles_Perkins_Centre%2C_University_of_Sydney.jpg", "https://upload.wikimedia.org/wikipedia/commons/3/3f/USYD_MacLaurin_Hall_A14D_SEP2019.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/e/ee/University_of_Sydney%27s_Main_Quadrangle.jpg",
    virtualTour: "https://www.sydney.edu.au"
  },
  {
    id: "unsw", name: "UNSW Sydney", country: "Australia", region: "Australia", acceptanceRate: "~30%", competitiveness: "High",
    requirements: ["ATAR equivalent or strong A-Levels/IB", "WAEC/NECO accepted with credit requirements", "Strong Engineering/CS entrance criteria"],
    notes: "Top-ranked for Engineering and Computer Science in Australia. Strong industry connections, located in Sydney.",
    logo: "https://upload.wikimedia.org/wikipedia/en/4/4d/University_of_New_South_Wales_Logo.png",
    images: ["https://upload.wikimedia.org/wikipedia/commons/1/1c/Old_Main_Building_UNSW_2025-01-05.jpg", "https://upload.wikimedia.org/wikipedia/commons/d/d3/UNSW_library_lawn.jpg", "https://upload.wikimedia.org/wikipedia/commons/3/35/Main_Walkway%2C_Lower_campus_UNSW.jpg", "https://upload.wikimedia.org/wikipedia/commons/1/1a/UNSW_lower_campus.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/1/1c/Old_Main_Building_UNSW_2025-01-05.jpg",
    virtualTour: "https://www.unsw.edu.au"
  },
  {
    id: "monash", name: "Monash University", country: "Australia", region: "Australia", acceptanceRate: "~40%", competitiveness: "Moderate-High",
    requirements: ["ATAR equivalent or strong A-Levels/IB", "WAEC/NECO accepted with credit requirements", "Some programs require portfolio/interview"],
    notes: "Australia's largest university. Strong Medicine, Pharmacy, and Engineering. Multiple global campuses including Malaysia.",
    logo: "https://upload.wikimedia.org/wikipedia/en/7/74/Monash_University_logo-en.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/1/1d/Clayton_-_Monash_University.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/66/Biomedical_Learning_and_Teaching_Building_-In_Explore-_%2847587403542%29.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/1/1d/Clayton_-_Monash_University.jpg",
    virtualTour: "https://www.monash.edu"
  },
  // More US
  {
    id: "gatech", name: "Georgia Institute of Technology", country: "USA", region: "Top US (STEM)", acceptanceRate: "16.0%", competitiveness: "Very High",
    requirements: ["SAT 1400-1540 or ACT 32-35", "Strong Maths/Science grades", "2 recommendation letters", "Engineering/CS focused essays"],
    notes: "Top 5 Engineering school in the US. Excellent CS, Robotics, and Aerospace. More accessible than Ivy League with comparable STEM quality.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/6/6b/Georgia_Tech_seal.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/0/01/Georgia_Tech_campus_buildings.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/0/01/Georgia_Tech_campus_buildings.jpg",
    virtualTour: "https://www.gatech.edu"
  },
  {
    id: "purdue", name: "Purdue University", country: "USA", region: "Top US (STEM)", acceptanceRate: "57.0%", competitiveness: "Moderate-High",
    requirements: ["SAT 1240-1480 or ACT 26-33", "Strong Maths/Science for Engineering", "2 recommendation letters"],
    notes: "Famous for Aerospace Engineering — more astronauts than any other university. Great Engineering at a more accessible acceptance rate.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/5/5e/Purdue_University_seal.svg",
    images: ["https://upload.wikimedia.org/wikipedia/commons/e/ed/Purdue_university_memorial_union.jpg"],
    image: "https://upload.wikimedia.org/wikipedia/commons/e/ed/Purdue_university_memorial_union.jpg",
    virtualTour: "https://www.purdue.edu"
  },
  // More Nigerian Private
  {
    id: "admiralty", name: "Admiralty University of Nigeria (ADUN)", country: "Nigeria", region: "Nigeria (Top Private)", acceptanceRate: "Moderate", competitiveness: "Moderate",
    requirements: ["JAMB UTME: 160+ typical", "WAEC/NECO: minimum 5 credits incl. English & Maths", "University screening exam"],
    notes: "Naval-affiliated private university in Delta State. Growing reputation in Engineering, Law, and Sciences. Modern facilities.",
    logo: "", images: [], image: "",
    virtualTour: "https://www.adun.edu.ng"
  },
  {
    id: "caleb", name: "Caleb University", country: "Nigeria", region: "Nigeria (Top Private)", acceptanceRate: "Moderate", competitiveness: "Moderate",
    requirements: ["JAMB UTME: 160+ typical", "WAEC/NECO: minimum 5 credits incl. English & Maths", "University screening exam"],
    notes: "Christian mission university in Lagos. Strong Business, Law, and Social Sciences. Good campus environment and career support.",
    logo: "", images: [], image: "",
    virtualTour: "https://www.calebuniversity.edu.ng"
  },
  {
    id: "veritas", name: "Veritas University", country: "Nigeria", region: "Nigeria (Top Private)", acceptanceRate: "Moderate", competitiveness: "Moderate",
    requirements: ["JAMB UTME: 160+ typical", "WAEC/NECO: minimum 5 credits incl. English & Maths", "University screening exam"],
    notes: "Catholic university in Abuja. Strong Philosophy, Social Sciences, and Education. Affordable private option for FCT-based students.",
    logo: "", images: [], image: "",
    virtualTour: "https://www.veritas.edu.ng"
  },
  {
    id: "redeemers", name: "Redeemer's University", country: "Nigeria", region: "Nigeria (Top Private)", acceptanceRate: "Moderate", competitiveness: "Moderate",
    requirements: ["JAMB UTME: 160+ typical", "WAEC/NECO: minimum 5 credits incl. English & Maths", "University screening exam"],
    notes: "RCCG-affiliated university in Osun State. Strong Natural Sciences, Business, and Humanities. Known for discipline and strong academics.",
    logo: "", images: [], image: "",
    virtualTour: "https://www.run.edu.ng"
  },
  {
    id: "landmark", name: "Landmark University", country: "Nigeria", region: "Nigeria (Top Private)", acceptanceRate: "Moderate", competitiveness: "Moderate",
    requirements: ["JAMB UTME: 160+ typical", "WAEC/NECO: minimum 5 credits incl. English & Maths", "University screening exam"],
    notes: "Faith-based university in Kwara State. Strong Agriculture, Engineering, and Business. Focus on entrepreneurship and self-reliance.",
    logo: "", images: [], image: "",
    virtualTour: "https://www.lmu.edu.ng"
  },
  // More Nigerian Federal
  {
    id: "uniport", name: "University of Port Harcourt (UNIPORT)", country: "Nigeria", region: "Nigeria (Top Federal)", acceptanceRate: "Competitive (Post-UTME based)", competitiveness: "High",
    requirements: ["JAMB UTME: 180+ for most courses", "WAEC/NECO: minimum 5 credits incl. English & Maths", "Post-UTME screening exam"],
    notes: "Major federal university in Rivers State. Strong Petroleum Engineering, Chemical Engineering, and Medicine. Oil-sector connections excellent for graduates.",
    logo: "", images: [], image: "",
    virtualTour: "https://www.uniport.edu.ng"
  },
  {
    id: "futa", name: "Federal University of Technology Akure (FUTA)", country: "Nigeria", region: "Nigeria (Top Federal)", acceptanceRate: "Competitive (Post-UTME based)", competitiveness: "Moderate-High",
    requirements: ["JAMB UTME: 180+ for most courses", "WAEC/NECO: minimum 5 credits incl. English & Maths", "Strong Maths/Science grades", "Post-UTME screening"],
    notes: "One of Nigeria's top technology-focused federal universities. Excellent Engineering, Computer Science, and Agriculture programs.",
    logo: "", images: [], image: "",
    virtualTour: "https://www.futa.edu.ng"
  },
  // Asia
  {
    id: "utokyo", name: "University of Tokyo", country: "Japan", region: "Asia", acceptanceRate: "~35% (int'l)", competitiveness: "Very High",
    requirements: ["Strong academic transcript", "EJU or SAT/IB/A-Level scores depending on program", "English or Japanese proficiency depending on track", "Personal statement"],
    notes: "Japan's top-ranked university. Strong Engineering, Medicine, and Economics. English-taught programs (PEAK) available for international undergraduates.",
    logo: "", images: [], image: "",
    virtualTour: "https://www.u-tokyo.ac.jp/en/"
  },
  {
    id: "tsinghua", name: "Tsinghua University", country: "China", region: "Asia", acceptanceRate: "~30% (int'l)", competitiveness: "Very High",
    requirements: ["Strong academic record", "HSK for Chinese-taught programs, TOEFL/IELTS for English-taught", "Personal statement + recommendation letters", "Interview for some programs"],
    notes: "China's top-ranked university, especially strong in Engineering, Computer Science, and Economics. International admission is holistic, separate from the Gaokao used for domestic students.",
    logo: "", images: [], image: "",
    virtualTour: "https://www.tsinghua.edu.cn/en/"
  },
  {
    id: "nus", name: "National University of Singapore (NUS)", country: "Singapore", region: "Asia", acceptanceRate: "Highly Selective", competitiveness: "Very High",
    requirements: ["Strong WAEC/IGCSE/A-Level or equivalent results", "SAT/ACT often considered", "Personal statement", "Some programs require portfolio or interview"],
    notes: "Asia's top-ranked university by several major rankings. Excellent Business, Engineering, and Computing. English-medium instruction throughout.",
    logo: "", images: [], image: "",
    virtualTour: "https://www.nus.edu.sg"
  },
  {
    id: "aiims", name: "All India Institute of Medical Sciences (AIIMS Delhi)", country: "India", region: "Asia", acceptanceRate: "Extremely Selective", competitiveness: "Extreme",
    requirements: ["NEET entrance exam (for Indian nationals)", "Separate international student quota/process for foreign nationals", "Strong Physics, Chemistry, Biology background"],
    notes: "India's top medical institution, including renowned Neurosurgery and specialist programs. One of the most competitive medical admissions in the world.",
    logo: "", images: [], image: "",
    virtualTour: "https://www.aiims.edu"
  },
  {
    id: "iitdelhi", name: "Indian Institute of Technology Delhi (IIT Delhi)", country: "India", region: "Asia", acceptanceRate: "Extremely Selective", competitiveness: "Extreme",
    requirements: ["JEE Advanced (for Indian nationals) or DASA scheme for international/NRI students", "Strong Maths and Physics background", "English proficiency for international applicants"],
    notes: "One of India's top engineering institutes. International students typically apply through the DASA scheme rather than JEE directly.",
    logo: "", images: [], image: "",
    virtualTour: "https://home.iitd.ac.in"
  },
  {
    id: "snu", name: "Seoul National University (SNU)", country: "South Korea", region: "Asia", acceptanceRate: "Highly Selective", competitiveness: "Very High",
    requirements: ["Strong academic transcript", "TOPIK for Korean-taught programs, TOEFL/IELTS for English-taught", "Personal statement", "Interview for some programs"],
    notes: "South Korea's top-ranked university. Strong across Engineering, Business, and Natural Sciences, with a growing number of English-taught programs for international students.",
    logo: "", images: [], image: "",
    virtualTour: "https://www.snu.ac.kr/en"
  },
];
