// JAMB draft topic suggestions. First matching prompt rule wins. Labels from
// the source take precedence. Never use a keyed answer to infer a topic.
const rules={
"Use of English":{
 "Prescribed prose":/novel|forcados|lekki headmaster|life changer|sweet sixteen|bepo|beesway|khadija|last days at|salma|ummi|admission office|talle\b/,
 "Antonyms":/opposite|antonym|contrary in meaning/,
 "Synonyms":/nearest|closest in meaning|synonym|same meaning|similar in meaning/,
 "Emphatic stress and intonation":/emphatic|intonation|question.+answer|emphasi[sz]/,
 "Word stress":/stress|syllab/,
 "Rhymes and homophones":/rhym|homophon/,
 "Consonants and clusters":/consonant/,
 "Pure vowels":/vowel/,
 "Speech sounds":/sound|pronunciation|pronounced/,
 "Sentence interpretation":/explains|interpret|convey|best describes the meaning|sentence means|meaning of the sentence/,
 "Reading comprehension":/passage|writer|author|paragraph|according to the text|extract/,
 "Question tags":/question tag|tag question/,
 "Spelling and punctuation":/spell|punctuat|apostrophe/,
 "Idioms and collocations":/idiom|proverb|phrasal verb/,
 "Cloze passages":/gap numbered|numbered gap|gaps? .?in the passage|gap.{0,10}\d/,
 "Lexis and structure":/gap|blank|complete|correct option|appropriate|sentence|word or phrase|_{2}|\.{2}/
},
Mathematics:{
 "Number bases":/base (?:ten|two|three|four|five|six|seven|eight|nine|\d+)|binary number|_\{?(?:\\text\{)?(?:two|three|four|five|six|seven|eight|nine)|\d_\{?[2-9]\}?/,
 "Logarithms":/log|antilog/,
 "Matrices & determinants":/matri|determinant|bmatrix/,
 "Calculus (JAMB bridge)":/derivative|differentia|gradient of the curve|integrat|\\int\b|stationary point|rate of change|dy.{0,6}dx|maximum value|minimum value/,
 "Probability":/probability|at random|chance of|likely|unbiased|tossed|fair die/,
 "Counting":/many ways|possible ways|arrang|permutation|combination|many different|factorial/,
 "Dispersion & cumulative frequency":/deviation|variance|quartile|cumulative|find the range of (?:the numbers|\d)/,
 "Statistics: data & averages":/median|mean\b|mode\b|frequency|pie chart|data|scores|histogram|distribution|bar chart/,
 "Variation":/varies|proportional/,
 "Sequences & series (AP, GP)":/progression|sequence|series|common difference|common ratio|nth term|first term/,
 "Sets & Venn diagrams":/\bsets?\b|venn|\\cap|\\cup|union of|subset/,
 "Inequalities":/inequal|[<>≤≥]|\\leq|\\geq/,
 "Binary operations":/binary operation|operation .{0,20}defined|\\ast|\\star/,
 "Elevation, depression & bearings":/bearing|elevation|depression|latitude|longitude/,
 "Coordinate geometry":/gradient|slope|midpoint|intercept|coordinate|locus|equation of the line|straight line|perpendicular bisector|point[s]? \w?\(/,
 "Solid mensuration":/sphere|volume|prism|cylinder|pyramid|cone\b|cube|cuboid|surface area/,
 "Circle geometry":/circle|chord|tangent|sector|subtend|arc\b/,
 "Plane mensuration":/perimeter|area|rectangle|parallelogram|trapezium|length of|breadth|radius/,
 "Angles, triangles & polygons":/angle|polygon|triangle|parallel|vertex|vertices|sides|diagram/,
 "Trigonometric ratios":/\b(?:sin|cos|tan|cosec|sec|cot)(?:\b|[\dx])/,
 "Commercial arithmetic":/profit|ratio|interest|money|commission|percent|%|₦|cost|price|discount|salary|sold|share|depreciat|wage|bought/,
 "Approximation & error":/approxim|error|decimal place|significant|nearest/,
 "Surds":/surd|rationali|\\sqrt|√/,
 "Quadratics & their graphs":/quadratic|roots of|perfect square|x\^\{?2/,
 "Polynomials & algebraic division":/polynomial|remainder|factor|divisible|x\^\{?3/,
 "Indices & standard form":/indices|standard form|exponent|\^/,
 "Linear & simultaneous equations":/simultaneous|equation|solve|find the value of [a-z]\b/,
 "Expressions, formulae & change of subject":/subject of|simplify|expression|expand|function|f\(x\)/,
 "Number foundations & fractions":/evaluate|\\frac|fraction|integer|divid|number|multiple|product|sum of|digit|times|lcm|hcf/
},
Physics:{
 "Photoelectric effect & wave-particle duality":/photoelect|work function|photon|planck/,
 "Radioactivity & nuclear energy":/radioactiv|nuclear|half.life|isotope|decay|alpha particle|beta particle/,
 "Atomic structure & energy levels":/atom|nucleus|cathode ray|energy level/,
 "Simple harmonic motion":/harmonic|oscillat|pendulum/,
 "Alternating current circuits":/reactance|impedance|alternating|rms|r\.m\.s|inductance/,
 "Capacitors":/capacito|capacitance|dielectric/,
 "Electromagnetic induction":/transformer|induction|induced|dynamo|faraday|generator/,
 "Magnets & magnetic fields":/magnet|solenoid|compass|flux/,
 "Electrostatics & electric fields":/electrostat|electric field|electric charge|coulomb|point charge|charged bod/,
 "Semiconductors & electronics":/semiconductor|semi-conductor|diode|transistor|rectifi|photovoltaic|logic gate/,
 "Conduction through liquids & gases":/electroly|deposited|anode|cathode/,
 "Electrical energy & power":/electrical energy|appliance|power rating|electric heater|electric power|kilowatt|kwh|lamp rated/,
 "Current electricity":/current|resist|ohm|potential difference|voltage|emf|e\.m\.f|galvanometer|circuit|battery|ammeter|voltmeter|electric|conductor/,
 "Lenses":/lens|diopt|focal length/,
 "Refraction of light":/refract|critical angle|total internal reflection|prism/,
 "Optical instruments":/telescope|camera|microscope|eye |optical instrument/,
 "Dispersion & colour":/colour|dispersion/,
 "Electromagnetic waves":/x.ray|ultraviolet|infra.red|radiowave|electromagnetic wave/,
 "Light & reflection":/light|mirror|reflection|image|plane glass|ray of/,
 "Sound":/sound|echo|pitch|loudness|tuning fork|acoustic|doppler/,
 "Stationary waves, strings & pipes":/vibrating string|closed pipe|open pipe|overtone|stationary wave|resonance/,
 "Waves":/wave|frequency|diffract|interference|vibrat|wavelength/,
 "Gas laws":/gas|boyle|charles|kelvin/,
 "Heat capacity & latent heat":/latent|heat capacity|boil|ice |ice\b|melting|calorimet/,
 "Thermal expansion":/expansiv|expansion|bimetal/,
 "Evaporation, vapours & humidity":/evapora|vapour|humidity|dew point/,
 "Temperature & thermometers":/thermometer|temperature|celsius/,
 "Heat transfer":/heat|convection|radiation|thermal|insulat/,
 "Density, upthrust & flotation":/density|float|upthrust|submerg|archimedes|relative dens/,
 "Pressure":/pressure|barometer|hydraulic|manometer|pascal/,
 "Elasticity":/hooke|extension|spring|stretch|elastic limit|strain|young.s modulus/,
 "Simple machines":/machine|pulley|effort|velocity ratio|mechanical advantage|inclined plane|lever/,
 "Equilibrium & moments":/equilibrium|pivot|torque|moment of|centre of gravity|balanced|metre rule/,
 "Circular motion":/centripetal|centrifugal|circular|angular velocity/,
 "Gravitation & satellites":/gravitat|satellite|escape velocity|planet|orbit/,
 "Projectile motion":/projectile|projected|thrown/,
 "Friction":/friction/,
 "Scalars & vectors":/vector|scalar|resultant/,
 "Measurement, units & dimensions":/measurement|unit of|dimension|vernier|micrometer|fundamental|instrument|measured/,
 "Work, energy & power":/work|energy|power|joule|efficiency/,
 "Newton's laws & momentum":/momentum|impulse|force|newton|collision|mass|weight|inertia/,
 "Motion in a straight line":/speed|distance|acceleration|motion|velocity|rest|displacement/,
 "Structure of matter & kinetic theory":/molecul|brownian|surface tension|diffusion|capillar|cohesion|viscosity/
},
Chemistry:{
 "Nuclear chemistry":/nuclear|radioactiv|half.life|bombard/,
 "Electron configuration & orbitals":/orbital|electron(ic)? (configuration|arrangement)|quantum number|subshell|aufbau/,
 "Chemical bonding & shapes of molecules":/bond|hybridiz|hybridis|lone pair|shape of|intermolecular|covalent|ionic character/,
 "The periodic table & periodicity":/periodic|electronegativ|atomic radius|group [0-9iv]|alkali metal|alkaline earth|ionization energy/,
 "Atoms & atomic structure":/atom|isotop|proton|neutron|electron|nucleon/,
 "Electrolysis & Faraday's laws":/electroly|faraday|cathode|anode|deposited/,
 "Electrochemical cells & corrosion":/cell|electrod|rust|corrosion|battery|galvan/,
 "Oxidation & reduction":/oxidi|oxidation|redox|reducing agent|reduction/,
 "Chemical equilibrium":/equilib|le chatelier|reversible|shift.*(right|left)/,
 "Rates of reaction":/rate of|catalyst|activation energy|collision/,
 "Energy changes":/enthalpy|endotherm|exotherm|entropy|heat of|energy change|free energy/,
 "The gas laws":/pressure|gas law|boyle|charles|diffusion|molar volume|gas occupies/,
 "Solutions, concentration & titration calculations":/titrat|concentration|molarity|standard solution|neutraliz|neutralis/,
 "The mole & reacting masses":/moles?\b|avogadro|mass of|empirical|molar mass|calculate|percentage|dm\^/,
 "Separation of mixtures & purity":/separate|separation|purif|distil|chromatograph|filtration|crystalli|mixture/,
 "Solubility, solvents & colloids":/solub|dissolv|suspension|colloid|solvent|saturat.*solution/,
 "Fats, oils, soaps & detergents":/soap|fat|detergent|saponifi/,
 "Petroleum & natural gas":/petrol|crude oil|refining|gasoline|cracking|fuel/,
 "Polymers":/polymer|monomer|nylon|rubber|plastic|polyeth/,
 "Carbohydrates & proteins":/glucose|sugar|starch|protein|amino acid|carbohydrate/,
 "Alkanoic acids & esters":/ester|alkanoic|ethanoic|carboxylic/,
 "Alkanols":/alcohol|ethanol|alkanol|methanol|fermentation/,
 "Alkenes, alkynes & benzene":/alkene|alkyne|ethene|ethyne|benzene|unsaturated/,
 "Organic chemistry basics":/hydrocarbon|organic|isomer|homologous|methane|alkane|alkyl|alkanal|alkanon|functional group/,
 "Formulae, equations & IUPAC names":/iupac|formula|equation|systematic name/,
 "Acids, bases & pH":/acid|alkali|\bph\b|litmus|base\b|indicator|buffer/,
 "Environmental pollution":/pollu|greenhouse|ozone|environment|waste|atmospher/,
 "Water & hydrogen":/water|hydrogen|hardness/,
 "Tests for ions & gases":/precipitat|flame test|confirmed|test for|detect|identify|turns/,
 "Salts":/salt|deliques|efflores|hygroscop/,
 "Transition elements":/transition/,
 "Metals: properties, reactivity & extraction":/metal|ore\b|alloy|iron|zinc|copper|aluminium|steel|extraction|furnace/,
 "Chlorine & the halogens":/halogen|chlor|brom|iodine/,
 "Nitrogen & its compounds":/nitro|ammonia|ammonium|nitrate/,
 "Sulphur & its compounds":/sulph|sulf/,
 "Carbon & its compounds":/carbon|diamond|graphite|coal/,
 "Air, oxygen & the noble gases":/oxygen|air\b|noble gas|inert gas/,
 "Kinetic theory & states of matter":/gas|liquid|solid|diffus|boil|kinetic|melt|sublim|particle|vapour/
},
Biology:{
 "Genetics: Mendel & inheritance":/cross(ed|ing)? |genetic|genotype|phenotype|inherit|heterozy|homozy|dominant|recessive|mendel|allele|blood group/,
 "Chromosomes, DNA & sex linkage":/chromosome|dna\b|rna\b|gene\b|mutation|sex.link|haemophil/,
 "Cell division & growth":/mitosis|meiosis|cell division|growth curve|metaphase/,
 "The cell & its environment: diffusion, osmosis, active transport":/osmosis|diffusion|plasmolysis|turgid|active transport|osmotic|absorb water/,
 "The cell: structure & organelles":/organelle|cell wall|nucleus|ribosome|mitochond|cytoplasm|cell membrane|vacuole/,
 "Sense organs":/eye\b|ear\b|vision|retina|hearing|sense organ|smell/,
 "The nervous system":/nerve|reflex|neuron|nervous|brain|spinal|impulse|cereb/,
 "Hormones in animals":/endocrine|thyroid|pituitary|adrenal|insulin|testosterone|oestrogen/,
 "Excretion":/excret|kidney|urine|nephron|urea/,
 "Homeostasis: the liver, skin & regulation":/homeostasis|sweat|liver|skin|temperature regulat/,
 "Human reproduction & development":/embryo|foetus|placenta|sperm|ovulation|menstru|uterus|oviduct|pregnan|gestation|testis|testes/,
 "Flowers, pollination & fertilisation":/flower|pollinat|stamen|petal|carpel|pollen|ovule/,
 "Fruits, seeds, dispersal & germination":/fruit|seed|germinat|dispers/,
 "Plant responses & plant hormones":/tropism|auxin|plant hormone|phototrop|stimulus/,
 "Transport in plants":/xylem|phloem|transpir|root hair|translocation/,
 "Photosynthesis & mineral nutrition in plants":/photosynth|chlorophyll|chloroplast|mineral.*plant|plant.*mineral/,
 "Transport in animals: heart, blood & lymph":/heart|blood|arter|vein|lymph|circulat/,
 "Support & movement in animals":/bone|joint|skeleton|muscle|vertebra|locomotion|movement|cartilage/,
 "Gaseous exchange & breathing":/gaseous|lung|breath|respiratory|gill|trachea|spiracle/,
 "Cellular respiration":/respiration|aerobic|glycolysis|anaerobic|atp\b/,
 "Teeth, the alimentary canal & digestion":/digest|teeth|tooth|intestine|stomach|bile|enzyme|alimentary|dentition|canine/,
 "Food, balanced diet & food tests":/vitamin|food test|protein|diet|deficiency|carbohydrate|nutrient|starch/,
 "Micro-organisms, diseases & public health":/disease|malaria|parasite|virus|pathogen|infection|bacteri|immunity|vaccin|vector|mosquito/,
 "Food chains, food webs & energy flow":/food (chain|web)|trophic|energy flow|producer|consumer|food pyramid/,
 "Nutrient cycles & decomposition":/nitrogen|carbon cycle|nitrif|decompos/,
 "Biological associations":/symbios|mutual|commens|association|relationship between|predator|parasitism/,
 "Populations, sampling & succession":/population|quadrat|succession|sampling|competition|carrying capacity/,
 "Soil":/soil|humus|erosion|loam/,
 "Pollution & sanitation":/pollution|pollutant|sewage|waste disposal/,
 "Conservation of natural resources":/conservation|deforestation|wildlife|natural resources|extinction/,
 "Habitats & Nigerian biomes":/habitat|marine|freshwater|savanna|forest|desert|biome|aquatic|terrestrial|pond/,
 "Evolution":/evolution|natural selection|darwin|lamarck|homologous|analogous|fossil/,
 "Variation":/variation|continuous trait/,
 "Adaptation for survival & behaviour":/adapt|camouflage|survival|behaviou?r|mimicry|beak/,
 "Asexual reproduction & reproduction in animals":/reproduc|fertili|mating|budding|fission|gamete|metamorphosis/,
 "Modes of nutrition & feeding":/feeding|nutrition|autotroph|saprophyt|heterotroph|herbivor|carnivor/,
 "Arthropods & insects":/insect|arthropod|cockroach|termite|grasshopper|butterfly/,
 "The plant kingdom":/plant|fern|moss|leaf|leaves|stem\b|root\b|alga/,
 "Classification and diversity":/classif|kingdom|taxonom|mammal|vertebrate|fish|amphibia|phylum|bird|reptile|animal|fungi|invertebrate|species|organism/,
 "Levels of organisation & forms of life":/living|cell|microscope|tissue|organisation|organization/
},
Government:{
 "Constitutions before independence":/richards|clifford|macpherson|lyttleton|littleton|1922|1946|1951|1954/,
 "Constitutions since independence":/1963 constitution|1979|1999|1989|1960 constitution/,
 "Pre-colonial political systems":/pre.colonial|precolonial|oyomesi|caliphate|oba\b|emirate|alaafin|igbo traditional|traditional ruler/,
 "Colonial rule":/colonial|indirect rule|lugard|assimilation|amalgamat|protectorate/,
 "Nationalism & nationalist movements":/nationalis|independence|decoloni|azikiwe|awolowo/,
 "Military rule & political crises":/military|coup|soldier|civil war|junta/,
 "Local government":/local government|grassroot|local council/,
 "The civil service":/service|bureaucracy|permanent secretary/,
 "Public corporations & privatisation":/corporation|parastatal|privati|public enterprise/,
 "The United Nations":/united nations|security council|\buno\b|general assembly/,
 "OAU, AU & NEPAD":/african union|african unity|nepad|oau\b/,
 "ECOWAS":/ecowas|west african states/,
 "The Commonwealth":/commonwealth/,
 "OPEC & other organisations":/opec|petroleum exporting|international organi|non.aligned|nato/,
 "Foreign policy & Nigeria's foreign relations":/foreign|diploma|international|apartheid|bilateral|external relations/,
 "Pressure groups":/pressure group|interest group|lobby/,
 "Public opinion & the mass media":/public opinion|media|press\b|propaganda/,
 "Political parties in Nigeria":/npn\b|ncnc|first republic|second republic|action group|npc\b|nndp/,
 "Political parties & party systems":/parties|party|manifesto|coalition/,
 "Franchise & elections":/elect|vote|ballot|franchise|suffrage|constituency|inec|referendum/,
 "Citizenship & human rights":/citizen|right[s]?\b|libert|freedom/,
 "The judiciary":/judic|court|judge|justice|rule of law/,
 "The legislature":/legisl|parliament\b|senate|national assembly|bill\b|lawmaking|speaker|bicameral/,
 "Presidential & parliamentary systems":/presidential|parliamentary|cabinet|prime minister/,
 "The executive":/president|executive|minister|governor|enforc/,
 "Unitary, federal & confederal states":/federal|confeder|unitary|decentral|devolution|state creation/,
 "Constitutions":/constitution|separation of powers|checks and balances/,
 "Political culture, socialisation & participation":/political culture|socia[li]+[sz]ation|participation|apathy|political behaviour/,
 "Political ideologies":/socialism|capitalism|communism|communali|ideolog|fascis|feudali|marxis/,
 "Principles of democratic government":/democra|accountability|transparency/,
 "Power, authority, legitimacy & sovereignty":/authority|power|legitima|sovereign/,
 "Forms of government":/government|monarchy|oligarchy|aristocra|dictator|republic|state\b/
},
Economics:{
 "Elasticity":/elastic/,
 "Indifference curves & the budget line":/indifference|budget line/,
 "Utility & consumer equilibrium":/utility|consumer equilibrium|satisfaction/,
 "Price determination":/equilibrium|excess demand|demand and supply|market price|price mechanism|price system/,
 "Price control & government in markets":/price control|maximum price|minimum price|ceiling|price floor/,
 "Demand":/demand|substitute|complementary/,
 "Supply":/supply|supplied/,
 "Inflation & deflation":/inflation|deflation|price level|purchasing power|price index/,
 "Central bank & monetary policy":/central bank|monetary|cbn\b/,
 "Banks & financial markets":/bank|capital market|money market|stock exchange|securities|credit|insurance/,
 "Money":/money|currency|barter|exchange medium/,
 "National income":/national income|gdp|gnp|domestic product|national product|per capita/,
 "Taxation":/tax|duty|subsid/,
 "Public finance, budgets & debt":/budget|government|fiscal|public debt|public finance|public expend|public revenue/,
 "Economic integration & ECOWAS":/ecowas|economic integration|customs union|common market/,
 "Balance of payments & exchange rates":/payments|exchange rate|devaluation|depreciation of|foreign exchange/,
 "International economic organisations":/opec|world bank|imf|wto|international monetary/,
 "International trade":/trade|import|export|tariff|comparative advantage/,
 "Consumption, saving, investment & the multiplier":/consumption|saving|multiplier|propensity|investment/,
 "Population":/population|migration|census|birth rate|death rate/,
 "Labour market & unemployment":/employment|labour|wage|trade union|workforce/,
 "Agriculture":/agric|farm|crop/,
 "Monopoly & imperfect competition":/monopol|imperfect|oligopol|price discrim/,
 "Perfect competition":/perfect.*competi|competiti|price taker/,
 "Scale of production & returns to scale":/scale|size of.*firm/,
 "Costs of production":/cost|profit|break.even/,
 "Revenue":/revenue/,
 "Scarcity, choice & opportunity cost":/scarci|choice|opportunity|possibility|preference|want[s]?\b/,
 "Business organisations":/company|firm|partnership|business|cooperative|liability|proprietor|merger|privati/,
 "Factors of production & their rewards":/factor|rent|entrepreneur|capital\b|interest/,
 "Production & the law of variable proportions":/production|output|product|diminishing return|speciali/,
 "Distribution of goods":/wholesale|retail|distribut|middlem|marketing/,
 "Economic systems":/capitalis|socialis|economic system|mixed economy|market economy/,
 "Tools of economic analysis":/graph|median|mean\b|mode\b|table|data|diagram|deviation|measure/,
 "Growth, development & planning":/growth|develop|plan|economic|industry|industrial|economy/
},
"Christian Religious Studies":{
 "Creation and the patriarchs":/adam\b|eve\b|abel\b|cain\b|creation|noah|abraham|isaac|jacob|esau|joseph|lot\b|sodom|genesis|babel|sarah|hagar/,
 "Exodus and the covenant":/moses|exodus|pharaoh|sinai|egypt|manna|aaron|commandment|passover|wilderness|covenant|red sea/,
 "Conquest and judges":/joshua|jericho|judges|samson|gideon|deborah|jephthah|rahab|ruth/,
 "Kings of Israel":/saul|david|solomon|samuel|jonathan|eli\b|goliath|absalom|jeroboam|rehoboam|bathsheba|shiloh|king |israel/,
 "Prophets and their messages":/prophet|amos|hosea|isaiah|elijah|elisha|ahab|jezebel|naboth|jeremiah|ezekiel|baal|jonah/,
 "Exile and restoration":/exile|daniel|babylon|nehemiah|ezra|cyrus|esther|josiah|nebuchadnezzar|judah/,
 "Parables and the kingdom":/parable|sower|prodigal|talent|good samaritan|rich fool|ten virgin|kingdom/,
 "Miracles and healing":/miracle|heal|blind|lazarus|leper|demoniac|loaves|cripple|paralytic|storm|water into wine/,
 "Passion and resurrection":/crucifi|resurrect|pilate|gethsemane|betray|last supper|tomb|golgotha|cross\b|deni(ed|al)|judas|death of jesus/,
 "Birth and early ministry of Jesus":/baptis|baptiz|baptis[mt]|temptation|bethlehem|herod|gabriel|mary|magi|john the baptist/,
 "The early Church":/pentecost|early church|stephen|cornelius|ananias|sapphira|philip|barnabas|antioch|apostles|missionary|damascus|silas|acts of/,
 "Epistles and Christian living":/paul|james|corinth|galatian|peter|timothy|roman|faith|justif|christian|philippi|ephes|thessalon|forgiv|spiritual|second coming|hebrew|coloss|philemon|salvation|church/,
 "Life and teachings of Jesus":/jesus|christ|disciple|gospel|luke|matthew|pharisee|beatitude|john|sabbath|prayer|mark\b|sermon|jew/
},
"Literature in English":{
 "Drama: types and techniques":/playwright|play\b|tragedy|comic|comedy|stage|dramatic|drama|soliloquy|theatre|cast |actor|act [iv]/,
 "Figures of speech":/figure of speech|device|metaphor|alliter|personifi|simile|imagery|expression|illustrates|irony|literary term|exemplif|example of|technique/,
 "Poetry: types and forms":/poem|poet|verse|stanza|rhyme|ode\b|sonnet|lyric|lines?|persona|meter|rhythm/,
 "Prose: types and ways of telling a story":/narrat|prose|novel|plot|story|fiction|character|author/,
 "Unseen extracts":/passage|excerpt|extract|above|\n/
},
"Principles of Accounts":{"Financial statements":/./},
"Islamic Studies":{"Qur’an and Hadith":/qur|hadith|surah/,"Islamic beliefs and practices":/./},
"Agricultural Science":{"Soil management":/soil|nitri/,"Crop production":/crop|cereal|pennis|seed/,"Agricultural practices":/./},
"Physical and Health Education":{"Health and safety":/injur|health/,"Sport and athletics":/./},
French:{"Grammar and usage":/./},Igbo:{"Reading comprehension":/comprehension|mkparit|zaa/i,"Language and culture":/./},
Music:{"Music history and appreciation":/./},Commerce:{"Business organisation":/firm|partnership|business|control/,"Trade and distribution":/./},
"Home Economics":{"Clothing and textiles":/stitch|measurement|fabric|quilt/,"Nutrition and household management":/./},
History:{"African history":/./},Hausa:{"Vocabulary and grammar":/./},
"Computer Studies":{"Computer applications":/processor|application/,"Computer fundamentals":/./},
Geography:{"Physical geography":/landform|plateau|volcan/,"Human geography":/./},
Arabic:{"Arabic literature":/مؤلف/,"Arabic grammar":/./},Art:{"Art history and techniques":/./},Yoruba:{"Culture":/./}
};
const books=["The Lion and the Jewel","The Marriage of Anansewa","Antony and Cleopatra","Antony & Cleopatra","Othello","The Grieved Lands","The Pulley","Faceless","The Good Morrow","Look Back in Anger","Fences","Second Class Citizen","Wuthering Heights","The Life Changer","The Lekki Headmaster","Sweet Sixteen","Last Days at Forcados","The African Child","Native Son","Invisible Man","The Old Man and the Sea","The Joys of Motherhood","So the Path Does Not Die","Redemption Road","Path of Lucas","She Walks in Beauty","The Leader and the Led","Unexpected Joy at Dawn","The Harvest of Corruption","Harvest of Corruption","Lonely Days","A Raisin in the Sun","The Old Man and the Medal","The Blood of a Stranger","The Castle of Otranto","The Great Gatsby","The Black Hermit","Things Fall Apart","The Pot of Gold","The God of Small Things","The Gods Are Not to Blame","Women of Owu","The Bottled Leopard","A Man for All Seasons","Piano and Drums","The Road Not Taken","The School Boy","The Schoolboy","Nightfall in Soweto","The Proud King","A Midsummer Night's Dream","The Crucible","An African Thunderstorm","The Black Woman","Black Woman","Bat","The Journey of the Magi","The Corruption of a Birthright","The Anvil and the Hammer","Sizwe Bansi Is Dead"];
// Explicit assignments for brief prompts whose subject is only apparent in context.
const context=new Map();
function label(topic,ids){
 for(const id of ids.split(" "))context.set(id.startsWith("m")?"ms-"+id.slice(1):"edu-"+id,topic);
}
label("Regional cooperation and peacekeeping","m78142 m47086 4522 5987 4504");
label("Institutions & public commissions in Nigeria","m78147 61431 4850 4576");
label("Pre-colonial political systems","m74591 4883 4470");
label("Military rule & political crises","75769 m67166 61470 m60404 5723 4837 4872 4885");
label("Nationalism & nationalist movements","75771 4909 4561");
label("Foreign policy & Nigeria's foreign relations","61445 5970 5722 4480");
label("Constitutions","5973");
label("Colonial rule","5730 4915 4503 4564");
label("Political development and institutions","61480 4862 4536 4541");
label("Ecological measurements","m78152 76256 75373 5811 23390 23400");
label("Habitats & Nigerian biomes","76269 76306");
label("Adaptation for survival & behaviour","76279");
label("Invertebrates","m69883 75292 m63044");
label("Chromosomes, DNA & sex linkage","5806");
label("Hormones in animals","5818");
label("Populations, sampling & succession","5642");
label("The cell & its environment: diffusion, osmosis, active transport","23333 23378");
label("Reproduction and development","23376 23406");
label("Biological associations","23404");
label("Laboratory methods","m78192 24977 24978");
label("Chemical bonding & shapes of molecules","23417");
label("Solutions, concentration & titration calculations","m78347 24926");
label("Energy changes","m74089 76226");
label("Chemical equilibrium","76158 76185 24996");
label("Organic chemistry basics","76163 5853");
label("Chemical industry & biotechnology","76174 26342");
label("Oxidation & reduction","76188 24883");
label("Metals: properties, reactivity & extraction","76222 24929");
label("Acids, bases & pH","76229 75284");
label("The periodic table & periodicity","75246");
label("The gas laws","m56699");
label("Air, oxygen & the noble gases","26375");
label("Formulae, equations & IUPAC names","24909");
label("Creation and the patriarchs","m79180 33924 32457 m48863 m44581");
label("Life and teachings of Jesus","m74747 m75609 m60338 32505 m48887");
label("Epistles and Christian living","m67939 m67954 m60486 32498");
label("Prophets and their messages","33855 33863 32469 m48877 32548");
label("Exodus and the covenant","32544");
label("The Breasts of the Sea","m78962");
label("Figures of speech","m74704 m67596 61301 6013 5354 5391 5407 m47132");
label("Literary terms and criticism","61286 61289 61306 m63195 m63208 6012 m55111 m55112 m55114 5400");
label("Drama: types and techniques","6003 6018 m67002 5018");
label("Prose: types and ways of telling a story","m55107");
label("Prescribed texts","5995 5598 5603 5616 5363");
label("Animal Farm","5611 5613");
label("The Panic of Growing Older","5450 5367 5403 5118");
label("Mood and tone","m55115 5358 5388 5394 5398");
label("Lonely Days","5376");
label("Demand","m79866 75508 5696");
label("National income","75488");
label("Production possibilities","5898");
label("Natural resources & oil","27860");
label("Money","27880");
label("Tools of economic analysis","26400 26469");
label("Business organisations","26402");
label("Growth, development & planning","26435");
label("Current electricity","m78282 31143");
label("Friction","m78290");
label("Temperature & thermometers","m78294 75189");
label("Electrostatics & electric fields","76070 29637");
label("Structure of matter & kinetic theory","76092");
label("Newton's laws & momentum","75178");
label("Elasticity","60725");
label("Dispersion & colour","m64927");
label("Fibre optics & lasers","6094");
label("Density, upthrust & flotation","31125");
label("Radioactivity & nuclear energy","31146");
label("Measurement, units & dimensions","31106");
label("Spelling and punctuation","29649");
label("Motion in a straight line","29737");
label("Speed, distance and time","27966 60565");
label("Elevation, depression & bearings","27999");
label("Thermal expansion","29752");
label("Magnets & magnetic fields","29786");
label("Statistics: data & averages","75941 27988");
label("Angles, triangles & polygons","75940 27981");
label("Binary operations","m70180");
label("Sets & Venn diagrams","74467 60557 60566 6064 992 29604 m46974 m44747");
label("Counting","60568 27998");
label("Sequences & series (AP, GP)","6061");
label("Calculus (JAMB bridge)","29529");
label("Dispersion & cumulative frequency","m44772");
label("Variation","28091");
label("The Life Changer","19050 19059 19025 19036 19040 19045 19048");
label("Last Days at Forcados","1723 1725 1879 1882 1883");
label("In Dependence","1717 1632");
label("Sentence interpretation","2644 1718");
label("Reading comprehension","m69931 m70003 m70009 m70012 75836 19110 m47015 m47017 m47019 m47020 m47021 m47022 m47023 1560 1562 1564 1565 1566 1567 1568");
export function classify(q){
 if(q.topics?.[0])return {topic:q.topics[0],method:"source"};
 if(context.has(q.id))return {topic:context.get(q.id),method:"context"};
 const text=[q.instruction,q.question].filter(Boolean).join(" ").toLowerCase().replace(/’/g,"'");
 if(q.subject==="Use of English"&&/--\d+--/.test(text))return {topic:"Cloze passages",method:"prompt"};
 if(["Use of English","Literature in English"].includes(q.subject)){
  const book=books.find(b=>b.length>3&&text.includes(b.toLowerCase()));
  if(book)return {topic:book,method:"title"};
 }
 const patterns=Object.entries(rules[q.subject]||{});
 const prompt=patterns.find(([,regex])=>regex.test(text));
 if(prompt)return {topic:prompt[0],method:"prompt"};
 const options=q.options.join(" ").toLowerCase();
 const hint=patterns.find(([,regex])=>regex.test(options));
 return hint?{topic:hint[0],method:"options"}:{topic:null,method:"unclassified"};
}
