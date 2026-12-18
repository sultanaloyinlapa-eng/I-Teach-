import type { SyllabusTopic } from '../types';

export const BIOLOGY_TOPICS: SyllabusTopic[] = [
  // SECTION A: VARIETY OF ORGANISMS
  {
    topic_id: 'bio_02',
    subject_id: 'biology',
    topic_number: 1,
    module: 'A: Variety of Organisms',
    title: 'Living Organisms, Cell Structure & Levels of Organization',
    subtopics: [
      'Characteristics of living vs non-living things (MR NIGER D)',
      'Cell structure & functions of plant and animal cell components',
      'Comparison of plant and animal cells',
      'Levels of organization: Cell (Euglena, Paramecium) -> Tissue (epithelial, Hydra) -> Organ (onion bulb) -> System (reproductive, digestive, excretory) -> Organism (Chlamydomonas)',
    ],
    objectives: [
      'Differentiate between the characteristics of living and non-living things',
      'Identify and analyse the functions of structures/organelles in plant and animal cells',
      'Compare and contrast the structure of plant and animal cells',
      'Trace the five levels of organization in organisms in logical sequence with examples',
    ],
    summary_notes:
      '**Characteristics, Cell Organelles & 5 Levels of Organization**\n' +
      '- **Characteristics of Life (MR NIGER D)**: Movement, Respiration, Nutrition, Irritability/Sensitivity, Growth, Excretion, Reproduction, Death (plus Adaptation & Competition).\n' +
      '- **Key Organelles**: Nucleus (DNA & control), Mitochondrion (aerobic respiration & ATP), Ribosome (protein synthesis), Endoplasmic Reticulum (smooth = lipids, rough = protein transport), Golgi apparatus (packaging & secretion), Lysosome (digestion/autolysis in animal cells).\n' +
      '- **Plant vs Animal Cell**: Plants have cellulose cell wall, chloroplasts, large permanent central vacuole, regular rectangular shape, store starch, lack centrioles (in higher plants). Animals lack cell wall/chloroplast, have small temporary vacuoles, centrioles, and store glycogen.\n' +
      '- **JAMB Levels of Organization Examples**: **Cell** (*Amoeba, Euglena, Paramecium, Chlamydomonas*); **Tissue** (epithelial, blood, xylem, phloem, *Hydra* at tissue grade); **Organ** (heart, kidney, leaf, **onion bulb**); **System** (digestive, excretory, reproductive); **Organism** (multicellular plant/animal or colonial/unicellular *Chlamydomonas*).',
    key_concepts: [
      'Onion bulb = Organ; Hydra = Tissue level; Euglena/Chlamydomonas = Cell/Organism',
      'Mitochondria (ATP), Ribosome (protein), Chloroplast (photosynthesis)',
      'Plant cell has cellulose cell wall + central vacuole + starch',
    ],
    exam_focus: 'JAMB loves testing the classification of **onion bulb** (Organ, not tissue) and **Hydra** (Tissue level), plus diffusion/osmosis consequences (turgidity vs plasmolysis).',
    recommended_simulation: 'osmosis_cell',
  },
  {
    topic_id: 'bio_01',
    subject_id: 'biology',
    topic_number: 2,
    module: 'A: Variety of Organisms',
    title: 'Evolution Among Organisms (Monera, Protista, Fungi, Plantae, Animalia)',
    subtopics: [
      'Monera (prokaryotes: bacteria, blue-green algae/cyanobacteria)',
      'Protista (protozoans & protophyta: Amoeba, Euglena, Paramecium)',
      'Fungi (mushroom, Rhizopus) — hyphae, mycelium, spore formation',
      'Plantae: Thallophyta (Spirogyra), Bryophyta (mosses, liverworts: Brachmenium, Marchantia), Pteridophyta (ferns: Dryopteris), Spermatophyta (Gymnosperms: cycads/conifers; Angiosperms: monocots e.g. maize, dicots e.g. water leaf); annuals, biennials, perennials',
      'Animalia Invertebrates: Coelenterata (Hydra), Platyhelminthes (Taenia), Nematoda (roundworm), Annelida (earthworm), Arthropoda (mosquito, cockroach, housefly, bee, butterfly), Mollusca (snail)',
      'Animalia Vertebrates: Pisces (cartilaginous/bony fish), Amphibia (toad, frog), Reptilia (lizard, snake, turtle), Aves (birds), Mammalia (mammals)',
    ],
    objectives: [
      'Analyse external features and characteristics of listed organisms across the five kingdoms',
      'Trace structural advancement and gradual transition from water to land in plants and animals',
      'Classify plants by life-cycle span (annuals, biennials, perennials) and distinguish monocots vs dicots',
      'Determine the economic and environmental importance of insects, invertebrates, and vertebrates',
    ],
    summary_notes:
      '**Plant & Animal Evolutionary Progression (Key JAMB High-Yield Table)**\n' +
      '- **Monera vs Others**: Prokaryotes (no nuclear membrane, circular DNA). **Protista**: unicellular eukaryotes (*Euglena* has both plant chloroplasts & animal flagellum/pellicle). **Fungi**: non-green heterotrophs with **chitin** cell walls and hyphae.\n' +
      '- **Plant Evolution (Water -> Land)**: *Thallophyta* (*Spirogyra*, aquatic, no roots/stems/leaves) -> *Bryophyta* (mosses/liverworts, rhizoids, need water for swimming sperm, dominant gametophyte) -> *Pteridophyta* (*Dryopteris* fern, first vascular bundles & true roots/stems, frond/sori) -> *Gymnosperms* (naked seeds in cones) -> *Angiosperms* (covered seeds in fruits; **Monocot**: 1 cotyledon, parallel venation, fibrous roots, floral parts in 3s; **Dicot**: 2 cotyledons, net venation, taproot, floral parts in 4s/5s).\n' +
      '- **Animal Advancement**: Coelenterata (*Hydra*, diploblastic, radial symmetry) -> Platyhelminthes (*Taenia*, triploblastic acoelomate, flat, bilateral) -> Nematoda (pseudocoelom) -> Annelida (metameric segmentation, true coelom, chaetae) -> Arthropoda (jointed appendages, chitinous exoskeleton — largest phylum) -> Mollusca (muscular foot, visceral mass, mantle).\n' +
      '- **Vertebrate Hearts**: Pisces (2 chambers, single circulation) -> Amphibia (3 chambers, moist skin + lungs) -> Reptilia (3/partially divided 4, dry scales, amniotic egg) -> Aves & Mammalia (4 chambers, warm-blooded/homoiothermic).',
    key_concepts: [
      'Transition to land in plants: Bryophytes (no xylem) -> Pteridophytes (vascular) -> Spermatophytes',
      'Monocot (maize): fibrous roots, parallel veins, 1 cotyledon vs Dicot (water leaf): taproot, net veins, 2 cotyledons',
      'Heart chambers: Fish (2) -> Amphibians/most Reptiles (3) -> Birds/Mammals (4)',
    ],
    exam_focus: 'Memorize *Euglena*’s dual plant/animal traits, *Bryophyte* reliance on water for fertilization, and Arthropod class distinctions (Insecta: 3 body parts/6 legs vs Arachnida: 8 legs).',
  },
  {
    topic_id: 'bio_03',
    subject_id: 'biology',
    topic_number: 3,
    module: 'A: Variety of Organisms',
    title: 'Structural, Functional & Behavioural Adaptations',
    subtopics: [
      'Adaptive colouration: countershading (fish, toad, snake), warning colouration (mushrooms, wasps), camouflage (stick insect, praying mantis)',
      'Behavioural adaptations: social insects/termites (castes: king, queen, soldier, worker), basking in lizards, territoriality, hibernation & aestivation',
      'Structural adaptations: obtaining food (bird beaks/feet; mouthparts of mosquito, butterfly, moth), protection/defence, securing mates (male/female Agama lizards, bird plumage), thermoregulation (skin, feathers, hair), water conservation (plant spines, mammalian/reptilian scales)',
    ],
    objectives: [
      'Describe how structures, physiological functions, and behaviours adapt organisms to habitats',
      'Categorize countershading, warning colouration, castes in social insects (termites), basking, hibernation, and aestivation',
      'Account for structural adaptations for feeding, defence, mate attraction, temperature regulation, and water conservation',
    ],
    summary_notes:
      '**Adaptations for Survival & Competition**\n' +
      '- **Adaptive Colouration**:\n' +
      '  - *Countershading*: Dark upper (dorsal) surface + pale belly (ventral) in tilapia/toads hides them from predators above and below.\n' +
      '  - *Warning colouration*: Bright colours in toxic mushrooms or stinging wasps warn predators.\n' +
      '  - *Cryptic camouflage*: Stick insect resembles twigs; chameleon alters skin chromatophores.\n' +
      '- **Social Castes (Termites / Bees)**: **Queen & King** (fertile, egg-laying/reproduction), **Workers** (sterile, build nest, gather food, feed young), **Soldiers** (large mandibles/heads, defend colony).\n' +
      '- **Dormancy & Thermoregulation**: **Hibernation** (winter cold dormancy) vs **Aestivation** (hot/dry-season dormancy e.g. lungfish, snails). Poikilothermic **Agama lizards** bask in morning sun to warm up; red/orange head on male attracts mates.\n' +
      '- **Feeding & Water Structures**: Mosquito (piercing & sucking proboscis), Butterfly/Moth (coiled siphoning proboscis), Xerophytes (leaves reduced to spines, sunken stomata, thick waxy cuticle to cut transpiration).',
    key_concepts: [
      'Hibernation (cold) vs Aestivation (heat/drought)',
      'Termite castes: King/Queen (reproduce), Soldiers (defend), Workers (forage/build)',
      'Countershading hides prey from both aerial and underwater predators',
    ],
    exam_focus: 'Know exact insect mouthpart adaptations (cockroach: biting/chewing; housefly: sponging; mosquito: piercing/sucking; butterfly: siphoning).',
  },

  // SECTION B: FORM AND FUNCTIONS
  {
    topic_id: 'bio_04',
    subject_id: 'biology',
    topic_number: 4,
    module: 'B: Form and Functions',
    title: 'Internal Structure of Flowering Plants & Mammals',
    subtopics: [
      'Transverse sections (TS) of root, stem, and leaf (monocot vs dicot)',
      'Plant supporting tissues: parenchyma, collenchyma, sclerenchyma, xylem & phloem fibres',
      'Distribution of supporting tissues in roots, stems, and leaves',
      'Arrangement, appearance & position of mammalian internal organs (digestive, reproductive, excretory)',
    ],
    objectives: [
      'Identify transverse sections of root, stem, and leaf and relate each structure to its function',
      'Identify plant supporting tissues (collenchyma, sclerenchyma, xylem, phloem fibres) and their distribution',
      'Examine the arrangement, appearance, and position of digestive, reproductive, and excretory organs in mammals',
    ],
    summary_notes:
      '**Plant Anatomy (TS Root/Stem/Leaf) & Mammalian Viscera**\n' +
      '- **Root vs Stem TS**:\n' +
      '  - *Dicot Root*: Piliferous layer (root hairs), wide cortex, **endodermis (Casparian strip)**, central star-shaped **xylem** with phloem between arms, no pith.\n' +
      '  - *Dicot Stem*: Cuticle, epidermis, cortex (collenchyma under epidermis for flexibility), vascular bundles arranged in a **ring** (xylem inner, phloem outer, cambium between them for secondary growth), large central pith.\n' +
      '  - *Monocot Stem*: Scattered vascular bundles, no cambium.\n' +
      '  - *Leaf TS*: Waxy cuticle -> upper epidermis -> **palisade mesophyll** (packed chloroplasts) -> spongy mesophyll (air spaces) -> vascular bundle (vein) -> lower epidermis with guard cells/stomata.\n' +
      '- **Plant Supporting Tissues**: Parenchyma (turgidity in herbaceous stems), **Collenchyma** (living cells thickened at corners with cellulose/pectin -> flexible support), **Sclerenchyma** (dead lignified walls -> rigid strength), **Xylem** (lignified vessels/tracheids).\n' +
      '- **Mammalian Body Cavities**: **Thorax** (heart & lungs separated from abdomen by diaphragm); **Abdomen** (liver on right, stomach on left, kidneys dorsal/retroperitoneal, small/large intestines, gonads/urogenital tract).',
    key_concepts: [
      'Dicot stem vascular bundles = ring with cambium; Monocot stem = scattered, no cambium',
      'Palisade mesophyll performs the highest rate of photosynthesis in the leaf',
      'Collenchyma = living, corner-thickened vs Sclerenchyma = dead, evenly lignified',
    ],
    exam_focus: 'Be able to tell a **root TS** from a **stem TS** immediately in diagrams: central star xylem = dicot root; ring of bundles = dicot stem.',
  },
  {
    topic_id: 'bio_05',
    subject_id: 'biology',
    topic_number: 5,
    module: 'B: Form and Functions',
    title: 'Nutrition: Photosynthesis, Food Tests, Dentition & Digestion',
    subtopics: [
      'Autotrophic (photosynthesis & chemosynthesis) vs heterotrophic nutrition (holozoic, parasitic, saprophytic, carnivorous plants e.g. sundew & bladderwort)',
      'Light & dark reactions of photosynthesis; experiments for light, CO2, chlorophyll & starch test',
      'Plant macro- & micro-nutrients (deficiency symptoms of N, P, K)',
      'Food classes, balanced diet, deficiencies (scurvy, rickets, kwashiorkor) & food tests',
      'Mammalian tooth structure, dental formulae (man, sheep, dog), alimentary canal & digestive enzymes',
    ],
    objectives: [
      'Compare autotrophic/heterotrophic modes, light/dark stages of photosynthesis, and plant mineral deficiencies (N, P, K)',
      'Detect starch, reducing sugars, proteins, and fats/oils from food test experiments',
      'Compare mammalian teeth and dental formulae of man, sheep (herbivore), and dog (carnivore)',
      'Relate alimentary canal organs, digestive enzymes, and end products of digestion',
    ],
    summary_notes:
      '**Photosynthesis, Plant Minerals, Food Tests & Mammalian Digestion**\n' +
      '- **Heterotrophic Examples**: Holozoic (man, sheep), Parasitic (tapeworm, roundworm, *Loranthus* mistletoe), Saprophytic (*Rhizopus*, mushroom), Carnivorous plants (*Sundew/Drosera*, *Bladderwort/Utricularia*, *Nepenthes* — trap insects for **nitrogen** in poor soils).\n' +
      '- **Photosynthesis**: **Light stage** (in grana/thylakoids: photolysis of water splits $H_2O \\rightarrow H^+ + O_2$, forms ATP & NADPH); **Dark stage / Calvin cycle** (in stroma: reduces $CO_2$ using ATP & NADPH to glucose/starch).\n' +
      '- **N-P-K Deficiencies**: **Nitrogen (N)** -> stunted growth & chlorosis (yellowing); **Phosphorus (P)** -> poor root development, purplish leaves; **Potassium (K)** -> weak stems, scorched/brown leaf margins.\n' +
      '- **Food Tests**: Starch (Iodine -> blue-black); Reducing sugar (Benedict’s/Fehling’s + heat -> brick-red ppt); Protein (Biuret -> purple/violet; Millon’s -> brick-red ppt); Fats (Sudan III -> red ring; Translucent spot on paper).\n' +
      '- **Dental Formulae**: Man $I\\frac{2}{2}C\\frac{1}{1}P\\frac{2}{2}M\\frac{3}{3} = 32$; Dog $I\\frac{3}{3}C\\frac{1}{1}P\\frac{4}{4}M\\frac{2}{3} = 42$ (carnassial teeth); Sheep $I\\frac{0}{3}C\\frac{0}{1}P\\frac{3}{3}M\\frac{3}{3} = 32$ (**diastema** & horny pad, no upper incisors/canines).\n' +
      '- **Enzyme End Products**: Carbs (ptyalin/amylase -> maltose -> glucose); Proteins (pepsin at acidic pH 2 -> trypsin/erepsin in alkaline duodenum -> **amino acids**); Fats (emulsified by **bile**, no enzyme in bile! -> lipase -> **fatty acids & glycerol**).',
    key_concepts: [
      'Light stage = grana (photolysis releases O2); Dark stage = stroma (CO2 -> glucose)',
      'Carnivorous plants trap insects to supplement Nitrogen',
      'Bile emulsifies fats physically (contains NO enzymes)',
    ],
    exam_focus: 'Vitamin deficiencies: A (night blindness), B1 (beriberi), C (scurvy), D (rickets), K (poor blood clotting), Protein (kwashiorkor).',
  },
  {
    topic_id: 'bio_06',
    subject_id: 'biology',
    topic_number: 6,
    module: 'B: Form and Functions',
    title: 'Transport in Animals & Plants',
    subtopics: [
      'Surface-area-to-volume ratio & need for transport systems',
      'Materials transported & media (cytoplasm, cell sap, body fluid, blood, lymph)',
      'Mammalian heart, arteries, veins, capillaries & open vs closed circulation',
      'Hepatic portal vein, pulmonary artery/vein, aorta, renal artery/vein',
      'Plant xylem & phloem: transpiration pull, root pressure, diffusion, osmosis, plasmolysis, turgidity & active transport',
    ],
    objectives: [
      'Relate surface-area-to-volume ratio to the need for vascular/circulatory transport systems',
      'Compare structures and functions of heart, arteries, veins, capillaries, hepatic portal vein, pulmonary & renal vessels',
      'Describe composition and functions of blood (RBC, WBC, platelets, plasma) and lymph',
      'Explain transport in plants via xylem (transpiration pull, root pressure) and phloem (translocation)',
    ],
    summary_notes:
      '**Mammalian Double Circulation & Plant Vascular Transport**\n' +
      '- **Why Transport Systems?**: Unicellular organisms have a large surface-area-to-volume ratio so simple diffusion suffices; large multicellular organisms have small SA:V and need specialized pumping/vascular tubes.\n' +
      '- **Blood Vessels to Master**: **Aorta** (oxygenated blood to body); **Pulmonary Artery** (ONLY artery carrying **deoxygenated** blood, right ventricle -> lungs); **Pulmonary Vein** (ONLY vein carrying **oxygenated** blood, lungs -> left atrium); **Hepatic Portal Vein** (digested food/glucose from gut -> liver, NO direct heart connection); **Renal Artery/Vein** (to/from kidneys).\n' +
      '- **Arteries vs Veins**: Arteries have thick elastic muscular walls, narrow lumen, high pressure, no valves (except semilunar at heart); Veins have thin walls, wide lumen, low pressure, **valves** to prevent backflow.\n' +
      '- **Plant Transport**: **Xylem** (dead lignified vessels) carries **water & mineral salts upwards** driven by *transpiration pull* (cohesion-tension), *root pressure*, and *capillarity*. **Phloem** (living sieve tubes + companion cells) translocates **manufactured sucrose** in both directions by active transport.',
    key_concepts: [
      'Pulmonary artery = deoxygenated; Pulmonary vein = oxygenated',
      'Hepatic portal vein connects small intestine directly to liver',
      'Xylem = water/minerals up (dead); Phloem = food up & down (living)',
    ],
    exam_focus: 'Left ventricle has the thickest muscular wall because it pumps blood at high pressure to the entire body (systemic circulation).',
  },
  {
    topic_id: 'bio_07',
    subject_id: 'biology',
    topic_number: 7,
    module: 'B: Form and Functions',
    title: 'Respiration (Organs, Glycolysis, Krebs Cycle & Fermentation)',
    subtopics: [
      'Significance of respiration & experimental setup (gaseous exchange & heat production)',
      'Respiratory organs/surfaces: body surface, gill, trachea, lungs, stomata, lenticel',
      'Mechanism of stomatal opening & closing and breathing in fish, amphibians & mammals',
      'Aerobic respiration: simplified glycolysis & Krebs cycle with ATP yield',
      'Anaerobic respiration: muscle oxygen debt (lactic acid) & yeast fermentation',
    ],
    objectives: [
      'Describe respiratory surfaces (body surface, gills, trachea, lungs, stomata, lenticels) and organisms using them',
      'Explain the mechanism of stomatal opening/closing and breathing movements',
      'Outline glycolysis and Krebs cycle in relation to ATP production and oxygen’s role',
      'Demonstrate fermentation using yeast & sugar and explain oxygen debt in muscles',
    ],
    summary_notes:
      '**Gaseous Exchange Surfaces & Cellular Respiration**\n' +
      '- **Features of All Good Respiratory Surfaces**: Thin (one cell thick), moist, large surface area, rich blood supply (in vertebrates), and ventilated.\n' +
      '- **Organism -> Surface**: *Amoeba/Earthworm* (moist body surface), *Fish* (gills — counter-current flow), *Insects* (tracheal system + spiracles), *Mammals* (alveoli in lungs), *Plants* (stomata in leaves, **lenticels** in woody stems).\n' +
      '- **Stomata Mechanism**: During the day, guard cells photosynthesize / accumulate $K^+$ ions -> water enters by osmosis -> guard cells become **turgid** -> thick inner wall curves outward -> stoma **opens**.\n' +
      '- **Aerobic vs Anaerobic**:\n' +
      '  - **Aerobic**: $C_6H_{12}O_6 + 6O_2 \\rightarrow 6CO_2 + 6H_2O + 38\\text{ ATP}$ (*Glycolysis* in cytoplasm yields 2 ATP + pyruvate; *Krebs cycle & electron transport* in mitochondria yield 36 ATP).\n' +
      '  - **Anaerobic (Yeast/Plants)**: Glucose $\\rightarrow$ Ethanol + $2CO_2 + 2\\text{ ATP}$ (brewing & baking).\n' +
      '  - **Anaerobic (Animal Muscle)**: Glucose $\\rightarrow$ **Lactic acid** + $2\\text{ ATP}$ (causes muscle fatigue & **oxygen debt** repaid by heavy breathing after exercise).',
    key_concepts: [
      'Glycolysis (cytoplasm) -> 2 ATP; Krebs cycle (mitochondria) -> 36 more ATP',
      'Turgid guard cells open stomata; flaccid guard cells close stomata',
      'Yeast fermentation -> ethanol + CO2; Muscle -> lactic acid',
    ],
    exam_focus: 'In germinating-seed respiration experiments, KOH/NaOH absorbs $CO_2$ and limewater turns milky to prove $CO_2$ is released.',
  },
  {
    topic_id: 'bio_08',
    subject_id: 'biology',
    topic_number: 8,
    module: 'B: Form and Functions',
    title: 'Excretion & Osmoregulation',
    subtopics: [
      'Excretory structures: contractile vacuole, flame cell, nephridium, Malpighian tubule, kidney, stoma, lenticel',
      'Excretory mechanisms in kidneys (nephron), lungs, and skin',
      'Osmoregulation & ADH role',
      'Excretory products of plants & economic uses (CO2, O2, tannins, resins, gums, mucilage, alkaloids)',
    ],
    objectives: [
      'Define excretion and match excretory structures (contractile vacuole to kidney) with their organisms',
      'Relate kidney nephron structure to ultrafiltration, selective reabsorption, and osmoregulation',
      'Identify excretory products of mammalian lungs and skin',
      'Deduce the economic importance of plant excretory products (tannins, resins, gums, alkaloids, etc.)',
    ],
    summary_notes:
      '**Excretory Structures Across Phyla & Kidney Function**\n' +
      '- **Structure -> Organism -> Waste**:\n' +
      '  - *Contractile vacuole* (*Amoeba, Paramecium* — freshwater): excess water (**osmoregulation**).\n' +
      '  - *Flame cells* (Flatworms/Platyhelminthes e.g. *Planaria, Taenia*): excess water & nitrogenous waste.\n' +
      '  - *Nephridia* (Annelids e.g. Earthworm): water, salts, urea/ammonia.\n' +
      '  - *Malpighian tubules* (Insects): dry **uric acid** crystals (conserves water!).\n' +
      '  - *Kidney* (Vertebrates): urea, excess water & salts.\n' +
      '- **3 Steps in the Nephron**: (1) **Ultrafiltration** in *Bowman’s capsule / glomerulus* under high blood pressure (proteins & RBCs stay behind); (2) **Selective reabsorption** in *proximal convoluted tubule* (100% glucose, amino acids, needed water/salts) & *Loop of Henle*; (3) **Hormonal regulation** (**ADH** increases water reabsorption when dehydrated).\n' +
      '- **Plant Excretory Products**: **Tannins** (leather tanning, ink), **Alkaloids** (quinine for malaria, morphine), **Resins & Gums** (varnish, adhesives, mucilage), **Latex** (rubber).',
    key_concepts: [
      'Flame cell = Flatworm; Nephridium = Earthworm; Malpighian tubule = Insect',
      'Bowman’s capsule = ultrafiltration; Proximal tubule = glucose reabsorption',
      'Egestion (undigested faeces) is NOT excretion (metabolic waste)',
    ],
    exam_focus: 'Glucose is normally NEVER found in healthy urine because it is 100% selectively reabsorbed in the proximal convoluted tubule.',
  },
  {
    topic_id: 'bio_09',
    subject_id: 'biology',
    topic_number: 9,
    module: 'B: Form and Functions',
    title: 'Support and Movement (Tropisms, Skeletons & Joints)',
    subtopics: [
      'Tropic, tactic, nastic & sleep movements in plants + role of auxins',
      'Supporting tissues in animals: chitin, cartilage, bone',
      'Exoskeleton vs endoskeleton & functions of the mammalian skeleton',
      'Types of vertebrae (cervical, thoracic, lumbar, sacral, caudal) & synovial joints',
    ],
    objectives: [
      'Differentiate tropic, tactic, nastic, and sleep movements in plants and explain the role of auxins',
      'Relate chitin, cartilage, and bone locations to their supportive functions',
      'Relate the axial and appendicular mammalian skeleton to support, locomotion, protection, and breathing',
      'Differentiate types of joints (hinge, ball-and-socket, pivot, gliding, suture) with examples',
    ],
    summary_notes:
      '**Plant Movements, Auxins & Mammalian Skeleton**\n' +
      '- **Plant Responses**:\n' +
      '  - **Tropism** (directional growth response): *Phototropism* (+ve in shoots, -ve in roots); *Geotropism* (+ve in roots, -ve in shoots); *Hydrotropism*; *Thigmotropism* (tendrils).\n' +
      '  - **Tactic (Taxis)**: Whole motile organism/gamete moves towards/away from stimulus (e.g. *Euglena* phototaxis).\n' +
      '  - **Nastic**: Non-directional turgor response (e.g. *Mimosa pudica* folding leaves on touch; *sleep movements* folding leaflets at night).\n' +
      '- **Auxin (IAA) Rule**: High auxin **promotes** cell elongation in **shoots** (dark side grows faster -> bends toward light) but **inhibits** elongation in **roots** (lower side grows slower -> bends down with gravity).\n' +
      '- **Skeleton & Joints**: **Atlas** (nodding "yes", large neural canal, no centrum) vs **Axis** (odontoid process, turning head "no") vs **Thoracic** (long neural spine slanting backward + rib facets) vs **Lumbar** (massive centrum for lower-back weight). **Joints**: Ball-and-socket (shoulder/hip — all planes), Hinge (elbow/knee — 1 plane), Pivot (atlas-axis), Gliding (wrist/ankle), Immovable sutures (skull).',
    key_concepts: [
      'Tropism = directional growth; Nastic = non-directional turgor movement',
      'Auxin stimulates shoot growth, inhibits root growth at high concentration',
      'Atlas (no centrum, nod yes) vs Axis (odontoid process, shake no)',
    ],
    exam_focus: 'Antagonistic muscles at the elbow: **Biceps contracts** & **Triceps relaxes** to bend (flex) the arm; reverse to straighten.',
  },
  {
    topic_id: 'bio_11',
    subject_id: 'biology',
    topic_number: 10,
    module: 'B: Form and Functions',
    title: 'Reproduction (Asexual, Flowering Plants & Mammals)',
    subtopics: [
      'Asexual reproduction: binary fission (Paramecium), budding (yeast), natural & artificial vegetative propagation (grafting, budding, layering)',
      'Sexual reproduction in flowering plants: floral parts, wind vs insect pollination, double fertilization, placentation & fruit types (simple, aggregate, multiple, succulent)',
      'Mammalian male/female reproductive organs, fertilization, placenta, maternal health/drugs & birth control / IVF',
    ],
    objectives: [
      'Compare asexual and sexual reproduction and apply natural/artificial vegetative propagation methods in agriculture',
      'Relate flower parts to functions, contrast wind vs insect pollination, and classify fruits & placentation types',
      'Describe mammalian reproductive organs, gametogenesis, placenta exchange, birth control, and IVF',
    ],
    summary_notes:
      '**Vegetative Propagation, Flowers, Fruits & Mammalian Reproduction**\n' +
      '- **Vegetative Organs**: Rhizome (ginger, canna lily), Corm (cocoyam), Stem tuber (yam, Irish potato), Bulb (onion), Sucker (banana, plantain), Runner/Stolon (sweet potato). Artificial: cutting (cassava), grafting, budding, layering.\n' +
      '- **Double Fertilization in Angiosperms**: One male nucleus fuses with egg cell -> diploid **zygote** ($2n$, becomes embryo); second male nucleus fuses with 2 polar nuclei -> triploid **endosperm** ($3n$). **Ovary** -> fruit; **Ovule** -> seed; **Ovary wall** -> pericarp.\n' +
      '- **Placentation**: Marginal (beans/cowpea), Axile (tomato, orange), Parietal (pawpaw), Free central (water leaf), Basal (sunflower).\n' +
      '- **Fruit Classification**: *Simple* (from 1 ovary — mango, orange, cowpea); *Aggregate* (many free carpels of 1 flower — cola, strawberry); *Multiple/Composite* (whole inflorescence — pineapple, breadfruit).\n' +
      '- **Mammalian Placenta**: Exchanges $O_2$, glucose, amino acids, antibodies (mother -> foetus) and $CO_2$, urea (foetus -> mother) WITHOUT mixing blood. Note: Alcohol, nicotine, HIV, and drugs can cross the placenta!',
    key_concepts: [
      'Yam = stem tuber; Cassava = root tuber; Cocoyam = corm; Ginger = rhizome',
      'Ovule -> Seed; Ovary -> Fruit; Endosperm = 3n',
      'Aggregate fruit (cola) vs Multiple/Inflorescence fruit (pineapple)',
    ],
    exam_focus: 'Wind-pollinated flowers have dull petals, feathery stigmas, abundant light pollen, and lack nectar; insect-pollinated flowers are bright, scented, with sticky pollen.',
  },
  {
    topic_id: 'bio_12',
    subject_id: 'biology',
    topic_number: 11,
    module: 'B: Form and Functions',
    title: 'Growth & Germination of Seeds',
    subtopics: [
      'Meaning of growth (irreversible increase in dry mass/size & cell division/differentiation)',
      'Conditions necessary for seed germination: water, oxygen, suitable temperature',
      'Epigeal germination (dicots e.g. cowpea, castor oil) vs Hypogeal germination (monocots e.g. maize, rice)',
    ],
    objectives: [
      'Explain growth as an irreversible increase in size and dry mass and identify growth regions (meristems)',
      'Determine external and internal conditions necessary for seed germination experimentally',
      'Differentiate clearly between epigeal and hypogeal germination with examples',
    ],
    summary_notes:
      '**Germination Conditions & Epigeal vs Hypogeal Growth**\n' +
      '- **Conditions for Germination (WOW / WOT)**: **Water** (softens testa, activates hydrolytic enzymes like amylase/lipase, swells seed), **Oxygen** (aerobic respiration for ATP), **Suitable Warmth/Temperature** (enzyme optimum), plus seed viability.\n' +
      '- **Epigeal Germination (Above Soil)**: The **hypocotyl** elongates rapidly, pulling the **cotyledons ABOVE the ground** where they turn green and photosynthesize briefly (e.g., **cowpea/bean, groundnut, castor oil, melon**).\n' +
      '- **Hypogeal Germination (Below Soil)**: The **epicotyl** elongates, pushing the plumule (protected by *coleoptile*) upward while the **cotyledon remains BELOW the soil** (e.g., **maize, guinea corn, rice, oil palm**).\n' +
      '- **Auxanometer**: Measures rate of linear plant shoot growth; during germination, seed **dry mass initially drops** due to respiration before leaves photosynthesize.',
    key_concepts: [
      'Epigeal (hypocotyl elongates -> cotyledons rise above soil): Bean, Groundnut',
      'Hypogeal (epicotyl elongates -> cotyledon stays underground): Maize, Rice',
      'Pyrogallic acid absorbs O2 in germination control experiments',
    ],
    exam_focus: 'During early germination in the dark, wet mass increases (water uptake) while **dry mass decreases** (food reserves respired away).',
  },
  {
    topic_id: 'bio_13',
    subject_id: 'biology',
    topic_number: 12,
    module: 'B: Form and Functions',
    title: 'Co-ordination, Nervous System, Sense Organs, Hormones & Homeostasis',
    subtopics: [
      'Nervous coordination: CNS (brain & spinal cord), PNS/autonomic, impulse transmission & reflex vs conditioned/voluntary actions',
      '5 Sense organs: Skin (tactile), Nose (olfactory), Tongue (taste), Eye (sight & defects), Ear (hearing & balance)',
      'Animal endocrine glands: Pituitary, thyroid, parathyroid, adrenal, pancreas, gonads',
      'Plant phytohormones: auxins, gibberellins, cytokinins, ethylene, abscisic acid',
      'Homeostasis: body temperature, blood glucose, salt & water regulation',
    ],
    objectives: [
      'Relate brain/spinal cord regions, impulse transmission, and reflex vs conditioned reflex actions',
      'Describe structures, functions, and defect corrections for eye (myopia, hypermetropia, astigmatism) and ear',
      'Match endocrine glands, hormones, target organs, and deficiency/excess diseases',
      'Examine plant hormones and mechanisms of mammalian homeostasis (thermoregulation & osmoregulation)',
    ],
    summary_notes:
      '**Brain, Eye/Ear, Hormones & Homeostasis**\n' +
      '- **Brain Regions**: **Cerebrum** (memory, intelligence, voluntary movement, conscious senses); **Cerebellum** (muscular coordination, balance, posture); **Medulla oblongata** (involuntary breathing, heartbeat, blood pressure); **Hypothalamus** (thermoregulation, hunger, thirst, pituitary link).\n' +
      '- **Reflex Arc Path**: Receptor -> Sensory neurone (dorsal root) -> Relay/Intermediate neurone (grey matter of spinal cord) -> Motor neurone (ventral root) -> Effector.\n' +
      '- **Eye Defects**: **Myopia (short sight)** = eyeball too long / lens too thick -> image forms *in front* of retina -> correct with **concave (diverging) lens**. **Hypermetropia (long sight)** = image *behind* retina -> correct with **convex (converging) lens**.\n' +
      '- **Ear**: **Cochlea** (hearing), **Semicircular canals** (rotational balance/equilibrium), **Eustachian tube** (equalizes pressure across eardrum).\n' +
      '- **Endocrine & Plant Hormones**: *Pituitary* (master gland: ADH, TSH, growth hormone); *Thyroid* (**thyroxine** — needs iodine -> deficiency causes **goitre**); *Pancreas* (**insulin** lowers blood sugar, **glucagon** raises it); *Adrenal* (**adrenaline** — "fright, flight, fight"). Plants: *Auxin* (apical dominance, tropism), *Gibberellin* (stem elongation, breaks seed dormancy), *Cytokinin* (cell division, delays ageing), *Ethylene* (**fruit ripening**).',
    key_concepts: [
      'Myopia -> concave lens; Hypermetropia -> convex lens',
      'Cerebellum = balance/posture; Medulla = breathing/heart rate; Hypothalamus = temperature',
      'Ethylene ripens fruit; Gibberellin breaks dormancy & elongates stems',
    ],
    exam_focus: 'In hot weather (vasodilation + sweating), surface arterioles dilate so heat radiates; in cold (vasoconstriction + shivering), blood stays deep.',
  },

  // SECTION C: ECOLOGY
  {
    topic_id: 'bio_14',
    subject_id: 'biology',
    topic_number: 13,
    module: 'C: Ecology',
    title: 'Abiotic & Biotic Factors Affecting Distribution of Organisms',
    subtopics: [
      'Abiotic factors: temperature, rainfall, relative humidity, wind speed/direction, altitude, salinity, turbidity, pH & edaphic (soil) factors',
      'Ecological instruments: Secchi disc, thermometer, rain gauge, anemometer, hygrometer, quadrat, sweep net',
      'Biotic factors: activities of plants, animals, and humans',
    ],
    objectives: [
      'Relate abiotic and edaphic conditions to plant and animal distribution in ecosystems',
      'Select and use ecological measuring instruments (Secchi disc, hygrometer, rain gauge, anemometer, etc.) accurately',
      'Describe how biotic interactions and human activities alter organism distribution',
    ],
    summary_notes:
      '**Ecological Factors & Field Instruments**\n' +
      '- **Abiotic vs Edaphic Factors**: Climatic (light, temperature, rainfall, wind, humidity), Aquatic (salinity, **turbidity**, dissolved $O_2$, water currents), Topographic (slope, altitude), Edaphic (soil pH, texture, mineral/humus content).\n' +
      '- **Instruments to Memorize for JAMB**:\n' +
      '  - **Secchi disc**: Measures water **turbidity / transparency**.\n' +
      '  - **Wet & dry bulb hygrometer**: Relative humidity.\n' +
      '  - **Anemometer**: Wind speed; **Wind vane**: Wind direction.\n' +
      '  - **Rain gauge**: Rainfall amount (cm/mm).\n' +
      '  - **Photometer**: Light intensity; **Potometer**: Rate of transpiration!\n' +
      '  - **Quadrat / Line transect**: Population density/frequency of plants or slow-moving animals.\n' +
      '  - **Tullgren funnel**: Extracts small soil invertebrates using heat/light; **Pooter**: Collects tiny insects by suction.',
    key_concepts: [
      'Secchi disc = turbidity/transparency; Anemometer = wind speed',
      'Photometer = light intensity vs Potometer = transpiration rate',
      'Tullgren funnel = soil arthropods; Quadrat = plant/sessile density',
    ],
    exam_focus: 'Do NOT confuse *photometer* (light) with *potometer* (water uptake/transpiration) or *hydrometer* (liquid density) with *hygrometer* (humidity)!',
  },
  {
    topic_id: 'bio_15',
    subject_id: 'biology',
    topic_number: 14,
    module: 'C: Ecology',
    title: 'Symbiotic Interactions, Energy Flow & Nutrient Cycles',
    subtopics: [
      'Symbiosis: mutualism, commensalism, parasitism, saprophytism, amensalism, competition, predation, cooperation',
      'Energy flow: food chains, food webs, trophic levels & ecological pyramids',
      'Carbon cycle (photosynthesis, respiration, combustion, global warming)',
      'Water cycle & its impact on nutrient cycles',
      'Nitrogen cycle (bacteria: Rhizobium, Azotobacter, Nitrosomonas, Nitrobacter, Pseudomonas)',
    ],
    objectives: [
      'Match biological interactions (mutualism, commensalism, parasitism, amensalism, etc.) with authentic examples',
      'Trace energy transfer (~10% rule) through trophic levels, food chains, and food webs',
      'Explain the Carbon, Water, and Nitrogen cycles and key nitrogen-cycling bacteria',
    ],
    summary_notes:
      '**Interactions, 10% Energy Flow & Nitrogen Bacteria**\n' +
      '- **Symbiotic Types**:\n' +
      '  - **Mutualism (+/+)**: *Rhizobium* in legume root nodules; Lichen (algae + fungus); Cattle egret & cattle (or termite & gut *Trichonympha*).\n' +
      '  - **Commensalism (+/0)**: Remora fish & shark; Epiphytes (ferns/orchids) on tree trunks.\n' +
      '  - **Parasitism (+/-)**: *Plasmodium* & human, tapeworm & pig/human, *Loranthus* (mistletoe) on trees.\n' +
      '  - **Amensalism (-/0)**: *Penicillium* secreting penicillin that kills nearby bacteria.\n' +
      '- **Trophic Energy Flow**: Only ~10% of energy passes to the next trophic level (90% lost as heat/respiration); hence **pyramids of energy are ALWAYS upright** and food chains rarely exceed 4–5 links.\n' +
      '- **Nitrogen Cycle Bacteria (Guaranteed JAMB Q!)**:\n' +
      '  - **Nitrogen Fixation** ($N_2 \\rightarrow NH_3/NO_3^-$): *Rhizobium* (symbiotic in legume root nodules), *Azotobacter / Clostridium* (free-living in soil).\n' +
      '  - **Nitrification**: *Nitrosomonas* ($NH_4^+ \\rightarrow NO_2^-$ nitrite), then *Nitrobacter* ($NO_2^- \\rightarrow NO_3^-$ nitrate).\n' +
      '  - **Denitrification** ($NO_3^- \\rightarrow N_2$ gas, anaerobic/waterlogged soil): *Pseudomonas*.',
    key_concepts: [
      'Pyramid of energy is ALWAYS upright (90% energy lost per trophic step)',
      'Rhizobium (legume roots) & Azotobacter fix N2 gas',
      'Nitrosomonas (NH4 -> NO2) & Nitrobacter (NO2 -> NO3); Pseudomonas denitrifies',
    ],
    exam_focus: 'Memorize the exact 2-step nitrifiers: *Nitrosomonas* converts ammonia to nitrite; *Nitrobacter* converts nitrite to nitrate.',
  },
  {
    topic_id: 'bio_16',
    subject_id: 'biology',
    topic_number: 15,
    module: 'C: Ecology',
    title: 'Natural Habitats (Aquatic, Terrestrial & Arboreal)',
    subtopics: [
      'Aquatic habitats: ponds, streams, lakes, seashores (intertidal zone), estuarine & mangrove swamps',
      'Adaptive features of aquatic plants (hydrophytes: Pistia, water lily) & fish/crabs',
      'Terrestrial & arboreal habitats: tree-tops, abandoned farmland, savanna grassland, burrows/holes',
    ],
    objectives: [
      'Associate characteristic plants and animals with freshwater, marine, estuarine, terrestrial, and arboreal habitats',
      'Relate morphological and physiological adaptive features (pneumatophores, aerenchyma, prehensile tails) to specific habitats',
    ],
    summary_notes:
      '**Habitat Adaptations (Aquatic vs Terrestrial vs Arboreal)**\n' +
      '- **Estuarine / Mangrove Swamp**: Fluctuating salinity (brackish water), waterlogged anaerobic mud -> **Red mangrove (*Rhizophora*)** has **stilt roots** (support in mud) and **viviparous seedlings** (germinate while still on parent tree); **White mangrove (*Avicennia*)** has **pneumatophores** (breathing roots rising above mud).\n' +
      '- **Freshwater Hydrophytes (*Water lily, Pistia/Water lettuce*)**: Large air spaces (**aerenchyma**) for buoyancy, broad floating leaves with **stomata on the upper surface only**, waxy upper cuticle, poorly developed xylem.\n' +
      '- **Marine Intertidal (Seashore)**: Crabs/barnacles/periwinkles have hard shells, strong attachment/byssus threads, and burrow to resist waves and desiccation at low tide.\n' +
      '- **Arboreal (Tree-tops)**: Monkeys/chameleons/squirrels have prehensile tails, opposable digits/grasping claws, stereoscopic vision.',
    key_concepts: [
      'Mangrove adaptations: stilt roots, pneumatophores (breathing roots), vivipary',
      'Water lily has stomata on UPPER epidermis only + aerenchyma for buoyancy',
      'Marine animals osmoregulate against salty hypertonic water',
    ],
    exam_focus: 'Red mangrove = stilt roots + vivipary; White mangrove = breathing roots (pneumatophores). Both survive anaerobic estuarine mud.',
  },
  {
    topic_id: 'bio_17',
    subject_id: 'biology',
    topic_number: 16,
    module: 'C: Ecology',
    title: 'Local (Nigerian) Biomes',
    subtopics: [
      'Tropical rainforest (Southern Nigeria)',
      'Guinea savanna (Southern & Northern Guinea savanna — largest Nigerian zone)',
      'Sudan savanna (Kano, Sokoto, Maiduguri belt)',
      'Sahel / Desert fringe (extreme NE Borno/Yobe)',
      'Montane forests & grasslands (Obudu, Jos & Mambilla Plateaus)',
    ],
    objectives: [
      'Locate Nigeria’s major ecological biomes by rainfall, vegetation structure, and geographical belt',
      'Apply features of each Nigerian biome to explain characteristic crops, trees, and animal distributions',
    ],
    summary_notes:
      '**Nigeria’s Biomes From South Coast to Far North**\n' +
      '- **Mangrove Swamp & Freshwater Forest**: Niger Delta, Lagos/Ogun/Rivers coast -> heavy rainfall (>250 cm), mangrove trees, raffia palms, mudskippers, crocodiles.\n' +
      '- **Tropical Rainforest**: Oyo, Ogun, Edo, Cross River, Imo, Anambra -> >150–200 cm rain, stratified canopy (emergents: *Iroko, Mahogany, Obeche*), buttress roots, epiphytes, woody climbers/lianas; crops: cocoa, oil palm, rubber.\n' +
      '- **Guinea Savanna** (**LARGEST biome in Nigeria**): Kwara, Kogi, Benue, Niger, Kaduna, FCT -> tall grasses (*elephant grass*), fire-resistant scattered trees (*shear butter, locust bean, Isoberlinia*); crops: yam, maize, sorghum.\n' +
      '- **Sudan Savanna**: Kano, Katsina, Sokoto, Bauchi -> shorter grasses, **baobab, acacia, date palm**, deeper roots, thorny leaves; crops: groundnut, millet, cotton.\n' +
      '- **Sahel / Semi-Desert**: Extreme NE Borno/Yobe -> <50 cm rain, short thorny shrubs, *Acacia*, camels.\n' +
      '- **Montane**: **Jos, Mambilla & Obudu Plateaus** -> cooler high altitude, mountain grasslands, temperate vegetables & cattle.',
    key_concepts: [
      'Guinea savanna is the LARGEST biome in Nigeria (Middle Belt)',
      'Rainforest -> buttress roots, 3 canopy layers, mahogany/iroko',
      'Sudan/Sahel -> drought-resistant baobab, acacia, thorny shrubs',
    ],
    exam_focus: 'Remember the high-altitude **Montane** pockets in Nigeria: **Obudu, Jos, and Mambilla Plateaus**.',
  },
  {
    topic_id: 'bio_18',
    subject_id: 'biology',
    topic_number: 17,
    module: 'C: Ecology',
    title: 'Ecology of Populations, Competition & Succession',
    subtopics: [
      'Population density = Number of organisms / Unit area (or volume) & overcrowding consequences',
      'Adaptation for survival: intra-specific vs inter-specific competition & niche differentiation',
      'Biotic & abiotic factors regulating population size (carrying capacity)',
      'Ecological succession: primary succession (bare rock/water) vs secondary succession (cleared farmland) to climax community',
    ],
    objectives: [
      'Calculate population density and analyse causes/consequences of rapid human population growth and overcrowding',
      'Distinguish intra-specific from inter-specific competition and explain niche differentiation (Gause’s principle)',
      'Trace primary and secondary ecological succession stages up to a stable climax community',
    ],
    summary_notes:
      '**Population Density, Competition & Succession**\n' +
      '- **Population Density Calculations**:\n' +
      '  - $\\text{Density} = \\frac{\\text{Total count in sample quadrats}}{\\text{Number of throws} \\times \\text{Area of 1 quadrat}}$. Total population = $\\text{Density} \\times \\text{Total habitat area}$.\n' +
      '- **Intra-specific vs Inter-specific Competition**: *Intra-specific* (between **same species**, fiercest because niches are identical — reduced by territoriality, seed dispersal, or different life stages like tadpole vs frog). *Inter-specific* (between **different species** — leads to competitive exclusion or niche partitioning).\n' +
      '- **Ecological Succession**:\n' +
      '  - **Primary Succession** (starts on lifeless bare rock/sand with **no pre-existing soil**): **Lichens** (pioneer species) weather rock -> mosses -> herbs/ferns -> grasses -> shrubs -> **climax forest** (slow, hundreds of years).\n' +
      '  - **Secondary Succession** (starts on disturbed land where **soil already exists**, e.g. abandoned farmland/burnt forest): weeds/grasses -> shrubs -> climax forest (much faster).',
    key_concepts: [
      'Primary succession starts without soil (pioneer = lichens/mosses)',
      'Secondary succession starts with existing soil (much faster)',
      'Intra-specific competition is more intense than inter-specific competition',
    ],
    exam_focus: 'Be ready to compute quadrat sampling density in Biology Paper: $\\text{Mean per quadrat} \\div \\text{Quadrat area (m}^2\\text{)}$.',
  },
  {
    topic_id: 'bio_19',
    subject_id: 'biology',
    topic_number: 18,
    module: 'C: Ecology',
    title: 'Soil (Characteristics, Components & Conservation)',
    subtopics: [
      'Sandy, loamy & clayey soils: particle size, porosity, water retention, capillarity & humus content',
      '5 Soil components: inorganic mineral matter, organic/humus, soil organisms, soil air, soil water',
      'Loss of fertility: leaching, erosion, compaction, over-cropping/monoculture',
      'Renewal & conservation: contour ridging, terracing, mulching, strip cropping, crop rotation, cover crops, fertilizers',
    ],
    objectives: [
      'Compare physical properties (particle size, porosity, capillarity, water retention) of sandy, loamy, and clayey soils',
      'Determine percentages of soil water, air, humus, and mineral particles experimentally',
      'Match soil fertility loss causes (leaching, erosion) with practical soil conservation techniques',
    ],
    summary_notes:
      '**Sandy vs Clayey vs Loamy Soil & Conservation**\n' +
      '- **3 Major Soil Types**:\n' +
      '  - **Sandy**: Largest particles, **highest porosity/drainage/aeration**, **lowest capillarity & water retention**, easily leached.\n' +
      '  - **Clayey**: Tiny particles, **highest capillarity** (water rises highest in a clay column!) and highest water retention, poor drainage/aeration (waterlogged).\n' +
      '  - **Loamy**: Balanced sand + silt + clay + rich **humus** — **best for agriculture**.\n' +
      '- **Soil Experiments**: Air % = volume lost when soil + water are stirred carefully ($\\text{soil vol} + \\text{water vol} - \\text{combined vol}$); Water % = mass lost after drying at $105^\\circ\\text{C}$; Humus % = further mass lost on red-hot ignition (burning off organic matter).\n' +
      '- **Conservation Methods**: **Terracing & Contour ploughing** (slow runoff on steep slopes); **Mulching** (conserves moisture & prevents splash erosion); **Crop rotation with legumes** (restores nitrates via *Rhizobium*); **Afforestation/Windbreaks** (stops wind erosion).',
    key_concepts: [
      'Clay has HIGHEST capillarity; Sand has HIGHEST drainage/porosity',
      'Dry at 105°C measures water; Red-hot ignition measures humus',
      'Terracing & contour ridging prevent slope water erosion',
    ],
    exam_focus: 'Tricky JAMB classic: Water rises **highest** in **clay** (tiny capillary spaces) and rises **fastest initially** in **sand** before stopping low.',
  },
  {
    topic_id: 'bio_20',
    subject_id: 'biology',
    topic_number: 19,
    module: 'C: Ecology',
    title: 'Humans and Environment (Diseases, Drug Abuse, Pollution & Conservation)',
    subtopics: [
      'Endemic/epidemic diseases: malaria, meningitis, dracunculiasis (guinea worm), schistosomiasis, onchocerciasis (river blindness), typhoid fever, cholera',
      'Transmissible diseases: poliomyelitis, tuberculosis, gonorrhea, syphilis, AIDS',
      'Drug abuse, addiction, commonly abused drugs & prevention',
      'Air, water & soil pollution, sanitation, sewage & health agencies (WHO, UNICEF, IRCS)',
      'Conservation of renewable/non-renewable resources, Game Reserves & National Parks in Nigeria (NCF, WWF, IUCN, UNEP)',
    ],
    objectives: [
      'Match causative organisms, vectors, transmission modes, symptoms, and control of major endemic & transmissible diseases',
      'State health effects of drug abuse and distinguish air, water, and soil pollutants & controls',
      'Explain sanitation, vaccination/inoculation principles, and roles of WHO, UNICEF, IRCS, NCF, WWF, IUCN & UNEP',
      'Identify locations and roles of Nigerian Game Reserves and National Parks in conservation',
    ],
    summary_notes:
      '**Vectors, Endemic Diseases, Pollution & Nigerian Conservation Parks**\n' +
      '- **Disease -> Causative Agent -> Vector/Mode**:\n' +
      '  - *Malaria*: *Plasmodium* (protozoan) -> female **Anopheles** mosquito.\n' +
      '  - *Onchocerciasis (River Blindness)*: *Onchocerca volvulus* (nematode) -> **Blackfly (*Simulium*)**.\n' +
      '  - *Schistosomiasis (Bilharzia)*: *Schistosoma* (blood fluke) -> **Freshwater snail** (*Bulinus/Biomphalaria*).\n' +
      '  - *Dracunculiasis (Guinea worm)*: *Dracunculus medinensis* -> **Water flea (*Cyclops*)** swallowed in unfiltered water.\n' +
      '  - *Sleeping Sickness (Trypanosomiasis)*: *Trypanosoma* -> **Tsetse fly (*Glossina*)**.\n' +
      '  - *Cholera / Typhoid*: Bacteria (*Vibrio cholerae* / *Salmonella typhi*) -> contaminated water/food (housefly vector).\n' +
      '- **Pollution Highlights**: *Eutrophication* (nitrate/phosphate fertilizer runoff causes algal blooms -> $O_2$ depletion -> fish death). *Acid rain* ($SO_2, NO_2$). *CO* binds haemoglobin -> carboxyhaemoglobin (suffocation). *CFCs* deplete the ozone layer.\n' +
      '- **Nigerian Parks & Reserves**: **Yankari Game Reserve** (Bauchi — elephants, hippos, Warm Springs), **Kainji Lake National Park** (Niger/Kwara), **Cross River National Park** (rainforest primates/gorillas), **Gashaka-Gumti** (Taraba/Adamawa), **Okomu** (Edo). Agencies: **NCF** (Nigeria Conservation Foundation), **IUCN, WWF, UNEP, WHO, UNICEF**.',
    key_concepts: [
      'Blackfly (Simulium) = River blindness; Cyclops = Guinea worm; Snail = Bilharzia',
      'Tsetse fly = Sleeping sickness; Female Anopheles = Malaria',
      'Eutrophication = excess nitrates/phosphates -> algal bloom -> O2 depletion',
    ],
    exam_focus: 'Memorize the 5 big vector-disease pairs above plus **Yankari (Bauchi)** and **Kainji Lake (Niger)** National Parks—these appear almost every UTME!',
  },

  // SECTION D: HEREDITY AND VARIATIONS
  {
    topic_id: 'bio_21',
    subject_id: 'biology',
    topic_number: 20,
    module: 'D: Heredity and Variations',
    title: 'Variation in Population & Forensic/Medical Applications',
    subtopics: [
      'Continuous vs discontinuous variations',
      'Morphological variations: size (height, weight), colour (skin, eye, hair, coats, scales, feathers), fingerprints (arch, loop, whorl, compound)',
      'Physiological variations: tongue rolling, PTC tasting, ABO blood groups',
      'Applications of discontinuous variation: crime detection, blood transfusion & paternity disputes',
    ],
    objectives: [
      'Differentiate continuous (normal-curve) and discontinuous (distinct-category) variations with examples',
      'Classify fingerprints (arch, loop, whorl, compound) and physiological traits (tongue rolling, PTC, ABO blood groups)',
      'Apply blood group inheritance and fingerprints to blood transfusion, paternity determination, and crime detection',
    ],
    summary_notes:
      '**Continuous vs Discontinuous Variation & ABO Transfusion/Paternity**\n' +
      '- **Continuous Variation**: Shows gradual transitions across a range (bell-shaped normal curve); controlled by many genes (polygenic) + strongly influenced by environment. Examples: **height, weight, skin tone, leaf size, intelligence**.\n' +
      '- **Discontinuous Variation**: Distinct, clear-cut categories with NO intermediates; purely genetic (1 or few genes), unaffected by environment. Examples: **ABO blood groups, tongue rolling, PTC tasting, fingerprints (arch, loop, whorl, compound), sex, sickle-cell status**.\n' +
      '- **Blood Transfusion Rules**:\n' +
      '  - **Group O** ($I^O I^O$) = Universal Donor (no A/B antigens on RBCs; has anti-A & anti-B in plasma).\n' +
      '  - **Group AB** ($I^A I^B$) = Universal Recipient (no antibodies in plasma; has both A & B antigens).\n' +
      '  - Mixing incompatible donor antigens with recipient antibodies causes lethal **agglutination**.\n' +
      '- **Paternity Check**: An AB parent ($I^A I^B$) can NEVER have a Group O child ($I^O I^O$). Two Group A parents ($I^A I^O \\times I^A I^O$) CAN have a Group O child (25%).',
    key_concepts: [
      'Continuous = height/weight (bell curve) vs Discontinuous = blood group/tongue rolling/fingerprints',
      'Group O = universal donor; Group AB = universal recipient',
      '4 fingerprint classes: Arch, Loop, Whorl, Compound',
    ],
    exam_focus: 'Always check ABO alleles ($I^A, I^B$ codominant; $I^O$ recessive): an O parent + AB parent can ONLY produce A ($I^A I^O$) or B ($I^B I^O$) children—never AB or O!',
  },
  {
    topic_id: 'bio_10',
    subject_id: 'biology',
    topic_number: 21,
    module: 'D: Heredity and Variations',
    title: 'Heredity, Chromosomes, Sex-Linked Traits & Biotechnology',
    subtopics: [
      'Heritable vs non-heritable characters',
      'Structure of DNA & chromosomes; segregation at meiosis & recombination at fertilization',
      'Probability in genetics, monohybrid/dihybrid crosses & sex determination (XX / XY)',
      'Application in Agriculture (inbreeding/outbreeding) & Medicine (marriage counselling: ABO, Rhesus, sickle-cell anaemia Hb^A/Hb^S)',
      'Sex-linked traits: haemophilia, red-green colour blindness, baldness',
      'Biotechnology: recombinant DNA (insulin, interferon), GMOs, biosafety & industrial applications',
    ],
    objectives: [
      'Distinguish heritable from non-heritable characters and illustrate the double-helix structure of DNA',
      'Solve monohybrid, incomplete dominance, and sex-linked genetic cross problems using meiosis/fertilization principles',
      'Apply genetics to marriage counselling (sickle-cell Hb^A/Hb^S, Rhesus factor) and agriculture (hybrid vigour vs inbreeding depression)',
      'Explain recombinant DNA biotechnology (insulin, GMOs, gene therapy) across agriculture, medicine, pharmaceuticals & food',
    ],
    summary_notes:
      '**Mendelian Crosses, Sickle-Cell, Sex-Linkage & Biotechnology**\n' +
      '- **DNA & Segregation**: DNA is a double helix of nucleotides (sugar deoxyribose + phosphate + bases **A=T, G≡C**). **Meiosis** reduces chromosome number ($2n \\rightarrow n$) and segregates alleles independently; fertilization restores $2n$.\n' +
      '- **Key Ratios**: Monohybrid F2 = **3:1** phenotypic, **1:2:1** genotypic. Test cross (heterozygote $\\times$ homozygous recessive) = **1:1**. Dihybrid F2 = **9:3:3:1**. Incomplete dominance = **1:2:1** both.\n' +
      '- **Marriage Counselling (Sickle-Cell & Rhesus)**: Two **AS** carriers ($Hb^A Hb^S \\times Hb^A Hb^S$) have a **25% (1 in 4)** risk per pregnancy of **SS** (sickle-cell anaemia), **50% AS** (carrier — confers partial resistance to malaria!), **25% AA**. **Rhesus incompatibility**: $Rh^-$ mother carrying $Rh^+$ baby can form antibodies in subsequent pregnancies (*erythroblastosis foetalis*).\n' +
      '- **Sex-Linked Recessive Traits (Haemophilia, Colour Blindness)**: Carried on the **X chromosome** ($X^H / X^h$); males ($X^h Y$) express it from just 1 allele inherited from a carrier mother ($X^H X^h$), never from their father (who gives Y).\n' +
      '- **Biotechnology**: Uses recombinant DNA plasmids in bacteria (*E. coli*) to mass-produce **human insulin**, interferon, vaccines, pest-resistant GMO crops, and enzymes for cheese/brewing.',
    key_concepts: [
      'A pairs with T, G pairs with C; Monohybrid F2 = 3:1 (1:2:1 genotypic)',
      'AS x AS gives 25% AA : 50% AS : 25% SS (every child has independent 1/4 risk)',
      'Males inherit sex-linked X traits ONLY from their mothers',
    ],
    exam_focus: 'Inbreeding increases homozygosity & fixes traits (risks inbreeding depression); Outbreeding creates **hybrid vigour (heterosis)**.',
  },

  // SECTION E: EVOLUTION
  {
    topic_id: 'bio_22',
    subject_id: 'biology',
    topic_number: 22,
    module: 'E: Evolution',
    title: 'Theories and Evidence of Organic Evolution',
    subtopics: [
      'Organic evolution definition: adaptive changes over long geological time',
      'Lamarck’s theory (use & disuse; inheritance of acquired characters)',
      'Darwin’s theory (natural selection / survival of the fittest) & Modern synthetic theory (mutation & genetics)',
      'Evidences of evolution: fossil records (palaeontology), comparative anatomy (homologous vs analogous, vestigial organs), embryology, physiology/biochemistry & evolutionary trends',
    ],
    objectives: [
      'Define organic evolution and explain Lamarck’s and Darwin’s theories along with their strengths/limitations',
      'Explain modern evolutionary evidence incorporating genetics and gene mutations',
      'Identify fossil, comparative anatomical (pentadactyl limb, vestigial structures), embryological & biochemical evidences of evolution',
    ],
    summary_notes:
      '**Lamarck vs Darwin vs Modern Theory + 5 Evidences of Evolution**\n' +
      '- **Lamarck (1809)**: *Law of Use and Disuse* + *Inheritance of Acquired Characteristics* (e.g., giraffe stretched neck -> passed long neck to young). **Disproved** because somatic/body changes do NOT alter gamete DNA.\n' +
      '- **Darwin (1859 — Natural Selection)**: Overproduction -> Struggle for existence -> Heritable variation -> Survival of the fittest -> Reproduction passes advantageous traits to offspring -> Speciation.\n' +
      '- **Modern Evolutionary Synthesis**: Combines Darwinian natural selection with **Mendelian genetics and random mutations** (source of new alleles, e.g. antibiotic resistance in bacteria, peppered moth melanism).\n' +
      '- **5 Pillars of Evidence**: (1) **Fossils** (transitional forms e.g. *Archaeopteryx* linking reptiles & birds); (2) **Comparative Anatomy** (**Homologous organs** = same origin, different function e.g. pentadactyl limb of bat/whale/human -> divergent evolution; **Analogous organs** = different origin, same function e.g. bird wing vs insect wing -> convergent evolution; **Vestigial organs** e.g. appendix, coccyx); (3) **Embryology** (gill slits in early vertebrate embryos); (4) **Biochemistry/DNA** (shared cytochrome c, universal DNA code); (5) **Artificial breeding**.',
    key_concepts: [
      'Lamarck = acquired traits (false) vs Darwin = natural selection on variation',
      'Homologous (pentadactyl limb = divergent) vs Analogous (insect/bird wing = convergent)',
      'Vestigial structures (appendix, coccyx) & Archaeopteryx transitional fossil',
    ],
    exam_focus: 'Distinguish **homologous** structures (common ancestor, different jobs — e.g. human arm & whale flipper) from **analogous** structures (different origin, same job — e.g. butterfly wing & bat wing).',
  },
];
