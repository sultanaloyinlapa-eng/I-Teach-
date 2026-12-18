import type { SubjectId } from '../types';

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  tip: string;
}

export interface FlashcardDeck {
  id: string;
  subjectId: SubjectId;
  title: string;
  subtitle: string;
  cards: FlashcardItem[];
}

export const FLASHCARD_DECKS: FlashcardDeck[] = [
  {
    id: 'phys_laws_units',
    subjectId: 'physics',
    title: 'Physics SI Units, Laws & Traps',
    subtitle: '12 rapid-fire recall cards on units, dimensions, optics, electricity, and waves.',
    cards: [
      {
        id: 'fc_phy_1',
        front: 'What is the SI unit of Magnetic Flux Density ($B$) vs Magnetic Flux ($\\Phi$)?',
        back: 'Magnetic Flux Density $B$: **Tesla ($\\text{T}$)** or $\\text{Wb m}^{-2}$. Magnetic Flux $\\Phi$: **Weber ($\\text{Wb}$)**.',
        tip: 'JAMB loves swapping Weber and Tesla—remember $\\Phi = B A$, so $B = \\Phi / A$.',
      },
      {
        id: 'fc_phy_2',
        front: 'State the dimensional formula for Power ($P$) and Pressure ($p$).',
        back: 'Power: $[M L^2 T^{-3}]$. Pressure: $[M L^{-1} T^{-2}]$.',
        tip: 'Derive from $P = Fv = (MLT^{-2})(LT^{-1})$ and $p = F/A = MLT^{-2}/L^2$.',
      },
      {
        id: 'fc_phy_3',
        front: 'In a convex lens, where must an object be placed to produce a virtual, erect, and magnified image?',
        back: 'Between the optical centre ($O$) and the principal focus ($F$), i.e. $u < f$.',
        tip: 'This is the magnifying glass setup. At $u = 2f$, the image is real, inverted, and same size.',
      },
      {
        id: 'fc_phy_4',
        front: 'How does the fundamental frequency of a closed pipe compare with an open pipe of the same length $L$?',
        back: 'Closed pipe: $f_0 = \\frac{v}{4L}$ (odd harmonics only: $f_0, 3f_0, 5f_0$). Open pipe: $f_0 = \\frac{v}{2L}$ (all harmonics).',
        tip: 'An open pipe of length $L$ has double the fundamental frequency of a closed pipe of the same length.',
      },
      {
        id: 'fc_phy_5',
        front: 'How do you convert a moving-coil galvanometer into (a) an Ammeter and (b) a Voltmeter?',
        back: '(a) **Ammeter**: Connect a **low resistance (shunt)** in **parallel**.\n(b) **Voltmeter**: Connect a **high resistance (multiplier)** in **series**.',
        tip: 'Ammeter = low shunt in parallel; Voltmeter = high multiplier in series.',
      },
      {
        id: 'fc_phy_6',
        front: 'What is the difference between a conservative field and a non-conservative force?',
        back: 'In a **conservative field** (gravitational, electrostatic), work done around a closed path is **zero** and independent of path. Friction is non-conservative.',
        tip: 'Work done by gravity depends only on vertical height change $\\Delta h$.',
      },
      {
        id: 'fc_phy_7',
        front: 'State the formula for Escape Velocity ($v_e$) from a planet of radius $R$ and surface gravity $g$.',
        back: '$v_e = \\sqrt{2gR} = \\sqrt{\\frac{2GM}{R}}$ (on Earth $\\approx 11.2\\text{ km s}^{-1}$).',
        tip: 'Escape velocity does NOT depend on the mass of the escaping rocket or satellite.',
      },
      {
        id: 'fc_phy_8',
        front: 'In an $R$-$L$-$C$ series a.c. circuit at resonance, what happens to $X_L$, $X_C$, impedance $Z$, and current $I$?',
        back: '$X_L = X_C$, impedance $Z$ is **minimum** ($Z = R$), current $I$ is **maximum**, and power factor $\\cos\\phi = 1$.',
        tip: 'Resonant frequency: $f_0 = \\frac{1}{2\\pi\\sqrt{LC}}$.',
      },
      {
        id: 'fc_phy_9',
        front: 'Which eye defect is corrected by a converging (convex) lens vs a diverging (concave) lens?',
        back: '**Hypermetropia (long-sightedness)**: converging (convex) lens.\n**Myopia (short-sightedness)**: diverging (concave) lens.',
        tip: 'Astigmatism (uneven cornea curvature) is corrected using a **cylindrical lens**.',
      },
      {
        id: 'fc_phy_10',
        front: 'What is the relation between half-life ($T_{1/2}$) and decay constant ($\\lambda$)?',
        back: '$T_{1/2} = \\frac{\\ln 2}{\\lambda} = \\frac{0.693}{\\lambda}$.',
        tip: 'After $n$ half-lives, remaining fraction is $\\left(\\frac{1}{2}\\right)^n$.',
      },
      {
        id: 'fc_phy_11',
        front: 'Why is electrical power transmitted over long distances at very high voltage?',
        back: 'To minimize current $I$ for the same power ($P = IV$), drastically reducing $I^2 R$ heat loss in transmission cables.',
        tip: 'Step-up transformers at power stations raise voltage using laminated soft-iron cores to cut eddy current losses.',
      },
      {
        id: 'fc_phy_12',
        front: 'Compare alpha ($\\alpha$), beta ($\\beta$), and gamma ($\\gamma$) radiations in ionizing and penetrating power.',
        back: '**Ionizing power**: $\\alpha > \\beta > \\gamma$. **Penetrating power**: $\\gamma > \\beta > \\alpha$.',
        tip: 'Gamma rays are uncharged electromagnetic waves and are NOT deflected by electric or magnetic fields.',
      },
    ],
  },
  {
    id: 'chem_reactions',
    subjectId: 'chemistry',
    title: 'Chemistry Reactions, Gases & Redox',
    subtitle: '12 quick-recall cards for stoichiometry, IUPAC, electrolysis, and organic tests.',
    cards: [
      {
        id: 'fc_che_1',
        front: 'What distinguishes an **alkene** from an **alkane** in a laboratory test?',
        back: 'Alkenes decolorize **bromine water** (reddish-brown $\\to$ colourless) and **acidified $\\text{KMnO}_4$** (purple $\\to$ colourless). Alkanes do not.',
        tip: 'Terminal alkynes (e.g., ethyne) ALSO form a reddish-brown precipitate with ammoniacal $\\text{CuCl}$.',
      },
      {
        id: 'fc_che_2',
        front: 'What are the products at the cathode and anode during electrolysis of **dilute** vs **brine** (conc.) $\\text{NaCl}_{(aq)}$ using inert electrodes?',
        back: '**Dilute**: Cathode $\\text{H}_2(g)$, Anode $\\text{O}_2(g)$.\n**Brine**: Cathode $\\text{H}_2(g)$, Anode $\\text{Cl}_2(g)$ (leaving $\\text{NaOH}_{(aq)}$ in solution).',
        tip: 'High chloride concentration overrides the electrochemical series at the anode.',
      },
      {
        id: 'fc_che_3',
        front: 'How much charge is 1 Faraday ($1\\text{ F}$), and how many moles of $\\text{Cu}$ does it deposit from $\\text{Cu}^{2+}$?',
        back: '$1\\text{ F} = 96\\,500\\text{ C mol}^{-1}$. Since $\\text{Cu}^{2+} + 2e^- \\to \\text{Cu}$, $1\\text{ F}$ deposits **$\\mathbf{0.5\\text{ mol}}$** of $\\text{Cu}$ ($31.75\\text{ g}$).',
        tip: 'Always divide Faradays passed by the ion’s valency charge $z$: $n = Q / (zF)$.',
      },
      {
        id: 'fc_che_4',
        front: 'Which gases cause **acid rain**, and which cause **photochemical smog** / **global warming**?',
        back: '**Acid rain**: $\\text{SO}_2$ and $\\text{NO}_2$.\n**Global warming**: $\\text{CO}_2$, $\\text{CH}_4$, $\\text{N}_2\\text{O}$.\n**Ozone depletion**: CFCs (chlorofluorocarbons).',
        tip: 'Carbon(II) oxide ($\\text{CO}$) binds haemoglobin to form carboxyhaemoglobin (toxic, NOT an acid-rain gas).',
      },
      {
        id: 'fc_che_5',
        front: 'What reagents distinguish **alkanoic acids**, **alkanols**, and **alkanals**?',
        back: '**Alkanoic acid**: effervescence ($\\text{CO}_2$) with $\\text{NaHCO}_3$.\n**Alkanal**: silver mirror with Tollens’ reagent or brick-red ppt with Fehling’s solution.\n**Alkanol**: reacts with $\\text{Na}$ to release $\\text{H}_2$.',
        tip: 'Alkanones (ketones) do NOT reduce Fehling’s or Tollens’ reagent.',
      },
      {
        id: 'fc_che_6',
        front: 'According to Le Chatelier’s Principle, how does increasing pressure affect $N_2(g) + 3H_2(g) \\rightleftharpoons 2NH_3(g)$?',
        back: 'Shifts equilibrium **to the right** (forward), producing more $\\text{NH}_3$, because 4 gas moles decrease to 2 gas moles.',
        tip: 'Catalyst ($\text{Fe}$ in Haber process) speeds up both directions equally and does NOT shift equilibrium position.',
      },
      {
        id: 'fc_che_7',
        front: 'What is the hybridization of carbon in (a) Methane, (b) Ethene, and (c) Ethyne?',
        back: '(a) Methane ($\\text{CH}_4$): **$sp^3$** ($109.5^\\circ$, tetrahedral).\n(b) Ethene ($\\text{C}_2\\text{H}_4$): **$sp^2$** ($120^\\circ$, trigonal planar).\n(c) Ethyne ($\\text{C}_2\\text{H}_2$): **$sp$** ($180^\\circ$, linear).',
        tip: 'Count sigma bonds + lone pairs around carbon: 4 = $sp^3$, 3 = $sp^2$, 2 = $sp$.',
      },
      {
        id: 'fc_che_8',
        front: 'Why is **temporary hardness** of water removed by boiling, whereas **permanent hardness** is not?',
        back: 'Temporary hardness is caused by $\\text{Ca(HCO}_3)_2$ or $\\text{Mg(HCO}_3)_2$, which decompose on boiling to insoluble $\\text{CaCO}_3$. Permanent hardness ($\\text{CaSO}_4$, $\\text{MgSO}_4$) needs washing soda ($\\text{Na}_2\\text{CO}_3$) or ion-exchange.',
        tip: 'Slaked lime ($\\text{Ca(OH)}_2$) in measured amount also removes temporary hardness.',
      },
      {
        id: 'fc_che_9',
        front: 'State Graham’s Law of Diffusion comparing rates of two gases $R_1$ and $R_2$.',
        back: '$\\frac{R_1}{R_2} = \\sqrt{\\frac{M_2}{M_1}} = \\sqrt{\\frac{d_2}{d_1}}$ (rate is inversely proportional to square root of molar mass or vapour density).',
        tip: 'Recall also: $\\text{Molar mass } M = 2 \\times \\text{Vapour Density}$.',
      },
      {
        id: 'fc_che_10',
        front: 'What is the oxidation number of Chromium in $\\text{Cr}_2\\text{O}_7^{2-}$ and Manganese in $\\text{MnO}_4^-$?',
        back: '$\\text{Cr}$ in $\\text{Cr}_2\\text{O}_7^{2-}$: **$+6$** ($2x - 14 = -2$).\n$\\text{Mn}$ in $\\text{MnO}_4^-$: **$+7$** ($x - 8 = -1$).',
        tip: 'Acidified $\\text{K}_2\\text{Cr}_2\\text{O}_7$ turns **orange $\\to$ green** ($\text{Cr}^{3+}$); acidified $\\text{KMnO}_4$ turns **purple $\\to$ colourless** ($\text{Mn}^{2+}$).',
      },
      {
        id: 'fc_che_11',
        front: 'Name the industrial processes used to manufacture $\\text{H}_2\\text{SO}_4$, $\\text{NH}_3$, $\\text{HNO}_3$, and $\\text{Na}_2\\text{CO}_3$.',
        back: '$\\text{H}_2\\text{SO}_4$: **Contact** ($\\text{V}_2\\text{O}_5$).\n$\\text{NH}_3$: **Haber** (finely divided $\\text{Fe}$).\n$\\text{HNO}_3$: **Ostwald** ($\\text{Pt-Rh}$).\n$\\text{Na}_2\\text{CO}_3$: **Solvay**.',
        tip: 'JAMB very often pairs the product with its exact catalyst!',
      },
      {
        id: 'fc_che_12',
        front: 'What happens during **saponification** vs **esterification**?',
        back: '**Esterification**: Alkanoic acid + Alkanol $\\rightleftharpoons$ Ester + Water (conc. $\\text{H}_2\\text{SO}_4$).\n**Saponification**: Alkaline hydrolysis of fats/oils with $\\text{NaOH}$ or $\\text{KOH}$ $\\to$ Soap + Glycerol (propane-1,2,3-triol).',
        tip: '$\\text{NaOH}$ produces hard bar soap; $\\text{KOH}$ produces soft/liquid soap.',
      },
    ],
  },
  {
    id: 'bio_classification',
    subjectId: 'biology',
    title: 'Biology Organelles, Genetics & Ecology',
    subtitle: '12 must-know cards covering cell structure, mitosis/meiosis, blood groups, and biomes.',
    cards: [
      {
        id: 'fc_bio_1',
        front: 'Which plant tissues provide mechanical support in young herbaceous stems vs woody stems?',
        back: 'Young herbaceous stems: **Collenchyma** (living, unevenly thickened corners) and **turgor pressure** in parenchyma. Woody stems: **Sclerenchyma** (dead, lignified) and **xylem vessels**.',
        tip: 'Parenchyma is living and unspecialized; sclerenchyma is dead with thick lignified walls.',
      },
      {
        id: 'fc_bio_2',
        front: 'What is the main difference in products and chromosome number between **Mitosis** and **Meiosis**?',
        back: '**Mitosis**: 2 genetically identical **diploid ($2n$)** daughter cells (growth & repair).\n**Meiosis**: 4 genetically varied **haploid ($n$)** gametes (crossing over at Prophase I).',
        tip: 'Crossing over (chiasmata formation) occurs in **Pachytene of Prophase I** of meiosis.',
      },
      {
        id: 'fc_bio_3',
        front: 'Which blood group is the Universal Donor and which is the Universal Recipient, and why?',
        back: '**Group O**: Universal Donor (no A or B antigens on RBCs).\n**Group AB**: Universal Recipient (no anti-A or anti-B antibodies in plasma).',
        tip: 'Note: In practice, Rhesus factor ($\\text{Rh}^+$ vs $\\text{Rh}^-$) must also match—$\\text{O}^-$ is the true universal red-cell donor.',
      },
      {
        id: 'fc_bio_4',
        front: 'State the structural features that adapt **Anemophilous (wind-pollinated)** vs **Entomophilous (insect-pollinated)** flowers.',
        back: '**Wind**: small dull petals, no nectar/scent, large feathery stigma, abundant light smooth pollen.\n**Insect**: bright petals, nectar/scent, sticky/spiny pollen, anthers inside flower.',
        tip: 'Examples: Maize/grasses = wind; *Hibiscus*/pride of Barbados = insect.',
      },
      {
        id: 'fc_bio_5',
        front: 'Trace the path of glomerular filtrate through the nephron and state where **glucose** and **water (ADH)** are reabsorbed.',
        back: 'Bowman’s capsule $\\to$ PCT $\\to$ Loop of Henle $\\to$ DCT $\\to$ Collecting duct.\n**100% of glucose** is reabsorbed in the **PCT**; **ADH** increases water permeability in the **DCT & Collecting duct**.',
        tip: 'Presence of glucose in urine indicates **diabetes mellitus** (insufficient insulin); excess dilute urine indicates **diabetes insipidus** (low ADH).',
      },
      {
        id: 'fc_bio_6',
        front: 'Match these Nigerian biomes: Mangrove Swamp, Tropical Rainforest, Guinea Savanna, Sahel Savanna.',
        back: '**Mangrove**: coastal salty water, breathing roots (pneumatophores), stilt roots.\n**Rainforest**: multi-storey canopy, epiphytes, buttress roots.\n**Guinea**: tallest grasses + scattered deciduous trees.\n**Sahel**: thorny shrubs, *Acacia*, baobab, sparse rain.',
        tip: 'Sudan Savanna lies between Guinea and Sahel in Northern Nigeria.',
      },
      {
        id: 'fc_bio_7',
        front: 'What happens during the **Light-Dependent** vs **Light-Independent (Calvin)** stage of photosynthesis?',
        back: '**Light stage** (grana/thylakoid): photolysis of water ($\\to \\text{O}_2$), produces **ATP** and **NADPH**.\n**Dark stage** (stroma): fixes $\\text{CO}_2$ using ATP + NADPH to form glucose.',
        tip: 'Oxygen released in photosynthesis comes strictly from **water ($\\text{H}_2\\text{O}$)**, NOT from $\\text{CO}_2$!',
      },
      {
        id: 'fc_bio_8',
        front: 'List the causal organism and vector of: Malaria, Sleeping Sickness, River Blindness, and Yellow Fever.',
        back: '**Malaria**: *Plasmodium* (female *Anopheles*).\n**Sleeping Sickness**: *Trypanosoma* (Tsetse fly).\n**River Blindness**: *Onchocerca volvulus* (Blackfly / *Simulium*).\n**Yellow Fever**: Virus (*Aedes* mosquito).',
        tip: '*Culex* mosquito transmits filariasis (elephantiasis).',
      },
      {
        id: 'fc_bio_9',
        front: 'What are the functions of the **Cerebrum**, **Cerebellum**, and **Medulla Oblongata**?',
        back: '**Cerebrum**: intelligence, memory, reasoning, voluntary movement.\n**Cerebellum**: balance, posture, muscular coordination.\n**Medulla Oblongata**: involuntary actions (breathing, heartbeat, swallowing).',
        tip: 'Hypothalamus controls body temperature, thirst, hunger, and osmoregulation.',
      },
      {
        id: 'fc_bio_10',
        front: 'In a monohybrid cross $Tt \\times Tt$, what are the genotypic and phenotypic ratios?',
        back: '**Genotypic ratio**: $1\\text{ TT} : 2\\text{ Tt} : 1\\text{ tt}$.\n**Phenotypic ratio** (complete dominance): $3\\text{ Tall} : 1\\text{ Short}$.',
        tip: 'In **incomplete dominance** (e.g., red $\\times$ white *Mirabilis jalapa*), phenotypic ratio becomes $1:2:1$.',
      },
      {
        id: 'fc_bio_11',
        front: 'Distinguish **Epigeal** from **Hypogeal** germination with examples.',
        back: '**Epigeal**: cotyledons pushed above soil as hypocotyl elongates (e.g., cowpea/bean, castor oil).\n**Hypogeal**: cotyledons remain underground as epicotyl elongates (e.g., maize, rice, groundnut? Care: groundnut is epigeal!).',
        tip: 'Dicots are mostly epigeal (except broad bean/mango); monocots like maize are hypogeal.',
      },
      {
        id: 'fc_bio_12',
        front: 'Which plant hormones promote cell elongation/apical dominance, fruit ripening, and stomatal closure?',
        back: '**Auxins (IAA)**: cell elongation, phototropism, apical dominance.\n**Ethylene (Ethene)**: fruit ripening.\n**Abscisic Acid (ABA)**: dormancy & stomatal closure during drought.',
        tip: '**Gibberellins** break seed dormancy and elongate dwarf stems; **Cytokinins** promote cell division and delay leaf ageing.',
      },
    ],
  },
  {
    id: 'math_identities',
    subjectId: 'mathematics',
    title: 'Mathematics Identities & Mensuration',
    subtitle: '12 quick-recall cards on logs, quadratics, trig, circle theorems, and calculus.',
    cards: [
      {
        id: 'fc_mth_1',
        front: 'For quadratic $ax^2 + bx + c = 0$ with roots $\\alpha$ and $\\beta$, what are $\\alpha + \\beta$ and $\\alpha\\beta$?',
        back: 'Sum: $\\alpha + \\beta = -\\frac{b}{a}$. Product: $\\alpha\\beta = \\frac{c}{a}$.',
        tip: 'Also remember $\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta$.',
      },
      {
        id: 'fc_mth_2',
        front: 'When does $ax^2 + bx + c = 0$ have (a) real distinct, (b) equal, and (c) complex roots?',
        back: 'Discriminant $D = b^2 - 4ac$:\n(a) $D > 0$: real & distinct\n(b) $D = 0$: real & equal\n(c) $D < 0$: no real roots.',
        tip: 'JAMB loves "find $k$ if the equation has equal roots" — immediately set $b^2 - 4ac = 0$.',
      },
      {
        id: 'fc_mth_3',
        front: 'State the exact values of $\\sin$, $\\cos$, and $\\tan$ for $30^\\circ$, $45^\\circ$, and $60^\\circ$.',
        back: '$30^\\circ$: $\\sin = \\frac{1}{2}$, $\\cos = \\frac{\\sqrt{3}}{2}$, $\\tan = \\frac{1}{\\sqrt{3}}$.\n$45^\\circ$: $\\sin = \\cos = \\frac{1}{\\sqrt{2}}$, $\\tan = 1$.\n$60^\\circ$: $\\sin = \\frac{\\sqrt{3}}{2}$, $\\cos = \\frac{1}{2}$, $\\tan = \\sqrt{3}$.',
        tip: 'Remember $\\sin\\theta = \\cos(90^\\circ - \\theta)$.',
      },
      {
        id: 'fc_mth_4',
        front: 'State the three key Pythagorean Trigonometric Identities.',
        back: '$\\sin^2\\theta + \\cos^2\\theta = 1$\n$1 + \\tan^2\\theta = \\sec^2\\theta$\n$1 + \\cot^2\\theta = \\csc^2\\theta$.',
        tip: 'Divide $\\sin^2\\theta + \\cos^2\\theta = 1$ by $\\cos^2\\theta$ to get the second one immediately.',
      },
      {
        id: 'fc_mth_5',
        front: 'What is the $n$-th term and sum of an A.P. vs a G.P. (including $S_\\infty$)?',
        back: '**A.P.**: $T_n = a + (n-1)d$, $S_n = \\frac{n}{2}[2a + (n-1)d]$.\n**G.P.**: $T_n = ar^{n-1}$, $S_n = \\frac{a(1-r^n)}{1-r}$, $S_\\infty = \\frac{a}{1-r}$ ($|r|<1$).',
        tip: 'In any sequence, $T_n = S_n - S_{n-1}$.',
      },
      {
        id: 'fc_mth_6',
        front: 'State the Volume and Curved Surface Area of a Cone and a Sphere.',
        back: '**Cone**: $V = \\frac{1}{3}\\pi r^2 h$, $CSA = \\pi r l$ ($l = \\sqrt{r^2+h^2}$).\n**Sphere**: $V = \\frac{4}{3}\\pi r^3$, $SA = 4\\pi r^2$.',
        tip: 'A solid hemisphere has total surface area $2\\pi r^2 + \\pi r^2 = 3\\pi r^2$ (don’t forget the flat circular base!).',
      },
      {
        id: 'fc_mth_7',
        front: 'Differentiate and integrate $\\sin(ax)$, $\\cos(ax)$, and $x^n$ ($n \\neq -1$).',
        back: '$\\frac{d}{dx}(\\sin ax) = a\\cos ax$; $\\int \\sin ax\\,dx = -\\frac{1}{a}\\cos ax + C$.\n$\\frac{d}{dx}(\\cos ax) = -a\\sin ax$; $\\int \\cos ax\\,dx = \\frac{1}{a}\\sin ax + C$.\n$\\frac{d}{dx}(x^n) = nx^{n-1}$; $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$.',
        tip: 'At a stationary point, $\\frac{dy}{dx} = 0$. Maximum if $\\frac{d^2y}{dx^2} < 0$; minimum if $> 0$.',
      },
      {
        id: 'fc_mth_8',
        front: 'What is the Alternate Segment Theorem in circle geometry?',
        back: 'The angle between a **tangent** and a **chord** through the point of contact equals the angle in the **alternate segment** subtended by that chord.',
        tip: 'Also remember: opposite angles of a cyclic quadrilateral sum to $180^\\circ$, and angle in a semicircle is $90^\\circ$.',
      },
      {
        id: 'fc_mth_9',
        front: 'How do you find the inverse $A^{-1}$ of a $2\\times 2$ matrix $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$?',
        back: '$A^{-1} = \\frac{1}{ad - bc} \\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$, provided $\\det(A) = ad - bc \\neq 0$.',
        tip: 'A matrix is **singular** (has no inverse) when $ad - bc = 0$.',
      },
      {
        id: 'fc_mth_10',
        front: 'Distinguish Permutation $^nP_r$ from Combination $^nC_r$.',
        back: '$^nP_r = \\frac{n!}{(n-r)!}$ (order matters—e.g., arrangements, codes).\n$^nC_r = \\frac{n!}{r!(n-r)!}$ (order does NOT matter—e.g., committees, selections).',
        tip: 'Circular arrangement of $n$ distinct items = $(n-1)!$.',
      },
      {
        id: 'fc_mth_11',
        front: 'State the Cosine Rule for triangle $ABC$ and the formula for Area using two sides and included angle.',
        back: '**Cosine Rule**: $a^2 = b^2 + c^2 - 2bc\\cos A$.\n**Area**: $\\text{Area} = \\frac{1}{2}ab\\sin C$.',
        tip: 'Use Cosine Rule whenever you know **all 3 sides (SSS)** or **2 sides + included angle (SAS)**.',
      },
      {
        id: 'fc_mth_12',
        front: 'State the Change of Base formula for logarithms and $\\log_a(a^k)$.',
        back: '$\\log_b x = \\frac{\\log_a x}{\\log_a b}$ and $\\log_a(a^k) = k$. Also $\\log_b a \\cdot \\log_a b = 1$.',
        tip: 'Watch out: $\\log(x + y) \\neq \\log x + \\log y$!',
      },
    ],
  },
  {
    id: 'eng_idioms_concord',
    subjectId: 'english',
    title: 'English Idioms, Concord & Grammar Traps',
    subtitle: '12 classic JAMB Use of English rules on agreement, tags, prepositions, and SBE idioms.',
    cards: [
      {
        id: 'fc_eng_1',
        front: 'Verb agreement with: *"The principal, **as well as** the teachers, ___ present."* vs *"Neither the teacher nor the students ___ here."*',
        back: '1. **was** (*as well as / along with / together with* agrees with the **first** subject: *The principal*).\n2. **are** (*neither...nor / either...or* agrees with the **nearest** subject: *students*).',
        tip: 'JAMB tests this pair almost every single exam cycle!',
      },
      {
        id: 'fc_eng_2',
        front: 'Add the correct question tags:\n1. *"She seldom visits us, ___?"*\n2. *"I am your friend, ___?"*\n3. *"Let’s begin, ___?"*',
        back: '1. **does she?** (*seldom/hardly/scarcely/little/few* are negative $\\to$ positive tag!)\n2. **aren’t I?**\n3. **shall we?**',
        tip: '*Few* = negative $\\to$ positive tag; *a few* = positive $\\to$ negative tag.',
      },
      {
        id: 'fc_eng_3',
        front: 'What verb form follows: *"It is high time..."*, *"I wish..."*, and *"If I were you..."*?',
        back: '**Past tense (subjunctive)**: *"It is high time we **left**"* (not *leave*!), *"I wish I **knew**"*, *"If I **were** you, I **would accept**"*.',
        tip: 'Never put present tense (*leave*) or *will* after *It is high time* or *would rather + subject*.',
      },
      {
        id: 'fc_eng_4',
        front: 'Distinguish **a number of** from **the number of** in subject-verb agreement.',
        back: '**"A number of students *are* absent"** (plural verb = many).\n**"The number of applicants *is* rising"** (singular verb = the total count).',
        tip: 'Remember: *A* number = plural; *The* number = singular.',
      },
      {
        id: 'fc_eng_5',
        front: 'What does the Standard British English idiom **"at daggers drawn"** mean?',
        back: 'In a state of bitter hostility or open enmity with someone.',
        tip: 'Compare **"bury the hatchet"** = make peace and end a quarrel.',
      },
      {
        id: 'fc_eng_6',
        front: 'What does **"to throw in the towel"** vs **"to sit on the fence"** mean?',
        back: '**Throw in the towel**: admit defeat / give up.\n**Sit on the fence**: remain neutral / refuse to take sides in a dispute.',
        tip: 'Also know **"a dark horse"** = a quiet competitor who unexpectedly wins.',
      },
      {
        id: 'fc_eng_7',
        front: 'Fix these classic preposition errors: *"senior ___"*, *"prefer A ___ B"*, *"comprise ___"*, *"discuss ___"*.',
        back: 'senior **to** (not *than*); prefer A **to** B; **comprise** (no *of* in active voice: *"The team comprises five players"*); **discuss** (no *about*: *"Let’s discuss the plan"*).',
        tip: 'Also: *congratulate someone **on*** (not *for*), *angry **with** a person* vs *angry **at** a thing/remark*.',
      },
      {
        id: 'fc_eng_8',
        front: 'Difference between **"needn’t have + past participle"** and **"didn’t need to + verb"**?',
        back: '**"You needn’t have bought bread"** = you actually bought it, though it wasn’t necessary.\n**"You didn’t need to buy bread"** = it was unnecessary (usually you didn’t buy it).',
        tip: '*Needn’t have* always implies the action happened unnecessarily.',
      },
      {
        id: 'fc_eng_9',
        front: 'What does **"Scarcely had the bell rung when..."** mean, and what trap does JAMB put here?',
        back: 'Immediately after the bell rang, something happened. Trap: **Scarcely/Hardly** pairs with **when**; **No sooner** pairs with **than** (never mix them!).',
        tip: 'Notice inversion: *No sooner **had** he arrived **than** it rained.*',
      },
      {
        id: 'fc_eng_10',
        front: 'Spot the correct JAMB British spellings: *accommodate, privilege, maintenance, embarrassment, separate*.',
        back: 'ac**comm**odate (2 c’s, 2 m’s), priv**ile**ge (no *d*!), main**ten**ance (not *tain*), emba**rr**a**ss**ment (2 r’s, 2 s’s), sep**a**rate (not *er*).',
        tip: 'Also memorize: **occasion** (2 c’s, 1 s) and **programme** / **centre** (British spelling).',
      },
      {
        id: 'fc_eng_11',
        front: 'Why is **"The cattle is grazing"** wrong in Standard British English?',
        back: '**Cattle, police, clergy, poultry, vermin, and people** are plural nouns without *-s* and always take a **plural verb** (*"The cattle **are** grazing"*).',
        tip: 'Conversely, **news, physics, mathematics, measles, billiards** look plural but take a **singular verb** (*"The news **is** good"*).',
      },
      {
        id: 'fc_eng_12',
        front: 'Distinguish **Stationary** vs **Stationery**, and **Compliment** vs **Complement**.',
        back: '**Stationary** = not moving (a = at rest); **Stationery** = writing paper/pens (e = envelopes).\n**Compliment** = praise; **Complement** = completes or enhances.',
        tip: 'Memory trick: *e* in station**e**ry matches *e* in **e**nvelope and p**e**n.',
      },
    ],
  },
];

export interface OralSoundContrast {
  id: string;
  category: 'vowel' | 'consonant' | 'ending';
  title: string;
  soundA: {
    ipa: string;
    sampleWords: string[];
    trapWord: string;
  };
  soundB: {
    ipa: string;
    sampleWords: string[];
    trapWord: string;
  };
  ruleNote: string;
}

export const ORAL_SOUND_CONTRASTS: OralSoundContrast[] = [
  {
    id: 'oc_1',
    category: 'vowel',
    title: 'Long /iː/ vs Short /ɪ/',
    soundA: { ipa: '/iː/', sampleWords: ['seat', 'key', 'quay', 'machine'], trapWord: 'quay' },
    soundB: { ipa: '/ɪ/', sampleWords: ['sit', 'women', 'busy', 'village'], trapWord: 'women' },
    ruleNote: 'In SBE, "quay" sounds identical to "key" (/kiː/), while "women" uses short /ɪ/ in the first syllable (/ˈwɪmɪn/).',
  },
  {
    id: 'oc_2',
    category: 'vowel',
    title: 'Long /ɑː/ vs Central /ʌ/',
    soundA: { ipa: '/ɑː/', sampleWords: ['car', 'heart', 'clerk', 'calm'], trapWord: 'clerk' },
    soundB: { ipa: '/ʌ/', sampleWords: ['cup', 'blood', 'rough', 'come'], trapWord: 'blood' },
    ruleNote: 'In British English, "clerk" is pronounced /klɑːk/ (like "lark"), NOT /klɜːk/. "Blood" and "flood" take /ʌ/ like "cup".',
  },
  {
    id: 'oc_3',
    category: 'vowel',
    title: 'Long /ɔː/ vs Short /ɒ/',
    soundA: { ipa: '/ɔː/', sampleWords: ['saw', 'court', 'broad', 'sword'], trapWord: 'sword' },
    soundB: { ipa: '/ɒ/', sampleWords: ['hot', 'what', 'knowledge', 'yacht'], trapWord: 'yacht' },
    ruleNote: 'In "sword", the "w" is silent (/sɔːd/). In "what" and "knowledge", the vowel is short rounded /ɒ/.',
  },
  {
    id: 'oc_4',
    category: 'vowel',
    title: 'Stressed /ɜː/ vs Schwa /ə/',
    soundA: { ipa: '/ɜː/', sampleWords: ['bird', 'earth', 'word', 'colonel'], trapWord: 'colonel' },
    soundB: { ipa: '/ə/', sampleWords: ['about', 'doctor', 'colour', 'famous'], trapWord: 'doctor' },
    ruleNote: '"Colonel" sounds identical to "kernel" (/ˈkɜːnəl/). Unstressed suffixes (-or, -er, -our, -ous) weaken to schwa /ə/.',
  },
  {
    id: 'oc_5',
    category: 'vowel',
    title: 'Diphthong /eɪ/ vs /aɪ/',
    soundA: { ipa: '/eɪ/', sampleWords: ['wait', 'great', 'weight', 'gauge'], trapWord: 'gauge' },
    soundB: { ipa: '/aɪ/', sampleWords: ['bite', 'height', 'aisle', 'buy'], trapWord: 'aisle' },
    ruleNote: '"Gauge" is /ɡeɪdʒ/ (rhymes with "page"), while "aisle" and "isle" are homophones pronounced /aɪl/.',
  },
  {
    id: 'oc_6',
    category: 'consonant',
    title: 'Voiceless /θ/ vs Voiced /ð/',
    soundA: { ipa: '/θ/', sampleWords: ['think', 'bath', 'author', 'cloth'], trapWord: 'author' },
    soundB: { ipa: '/ð/', sampleWords: ['this', 'bathe', 'brother', 'clothe'], trapWord: 'bathe' },
    ruleNote: 'Noun "bath/cloth" ends in voiceless /θ/; verb "bathe/clothe" ends in voiced /ð/ (feel your throat vibrate!).',
  },
  {
    id: 'oc_7',
    category: 'consonant',
    title: 'Affricate /tʃ/ vs Fricative /ʃ/ vs /k/',
    soundA: { ipa: '/tʃ/', sampleWords: ['church', 'nature', 'question', 'match'], trapWord: 'nature' },
    soundB: { ipa: '/ʃ/', sampleWords: ['machine', 'chauffeur', 'champagne', 'nation'], trapWord: 'chauffeur' },
    ruleNote: 'French loans like "machine, chauffeur, champagne" use /ʃ/ for "ch", while Greek loans ("chemistry, chaos") use /k/.',
  },
  {
    id: 'oc_8',
    category: 'ending',
    title: 'Past Tense "-ed": /t/ vs /d/ vs /ɪd/',
    soundA: { ipa: '/t/', sampleWords: ['washed', 'laughed', 'packed', 'missed'], trapWord: 'laughed' },
    soundB: { ipa: '/d/', sampleWords: ['played', 'begged', 'loved', 'cleaned'], trapWord: 'loved' },
    ruleNote: 'After voiceless sounds (p, k, f, s, ʃ, tʃ) "-ed" is /t/; after voiced sounds it is /d/; only after /t/ or /d/ is it /ɪd/ (wanted).',
  },
];

export interface OralSoundQuestion {
  id: string;
  promptWord: string;
  underlinedPart: string;
  ipa: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const ORAL_SOUND_QUIZ: OralSoundQuestion[] = [
  {
    id: 'oq_1',
    promptWord: 'quay',
    underlinedPart: 'uay',
    ipa: '/iː/',
    options: ['say', 'key', 'day', 'kite'],
    correctIndex: 1,
    explanation: 'In Standard British English, "quay" (/kiː/) is a homophone of "key".',
  },
  {
    id: 'oq_2',
    promptWord: 'women',
    underlinedPart: 'o',
    ipa: '/ɪ/',
    options: ['home', 'bone', 'busy', 'comb'],
    correctIndex: 2,
    explanation: 'The "o" in "women" is pronounced /ɪ/ (/ˈwɪmɪn/), matching the "u" in "busy" (/ˈbɪzi/).',
  },
  {
    id: 'oq_3',
    promptWord: 'colonel',
    underlinedPart: 'olo',
    ipa: '/ɜː/',
    options: ['collar', 'colour', 'kernel', 'colony'],
    correctIndex: 2,
    explanation: '"Colonel" and "kernel" share the exact pronunciation /ˈkɜːnəl/.',
  },
  {
    id: 'oq_4',
    promptWord: 'clerk',
    underlinedPart: 'er',
    ipa: '/ɑː/',
    options: ['herd', 'heart', 'burn', 'term'],
    correctIndex: 1,
    explanation: 'In British English, "clerk" takes long /ɑː/ (/klɑːk/), matching "heart" (/hɑːt/).',
  },
  {
    id: 'oq_5',
    promptWord: 'chassis',
    underlinedPart: 'ch',
    ipa: '/ʃ/',
    options: ['chapter', 'chaos', 'champagne', 'charcoal'],
    correctIndex: 2,
    explanation: 'Both "chassis" (/ˈʃæsi/) and "champagne" (/ʃæmˈpeɪn/) use the French /ʃ/ sound.',
  },
  {
    id: 'oq_6',
    promptWord: 'laughed',
    underlinedPart: 'ed',
    ipa: '/t/',
    options: ['begged', 'wicked', 'washed', 'loved'],
    correctIndex: 2,
    explanation: 'Because "laugh" ends in voiceless /f/, "-ed" is pronounced /t/, just like "washed" (/wɒʃt/).',
  },
  {
    id: 'oq_7',
    promptWord: 'author',
    underlinedPart: 'th',
    ipa: '/θ/',
    options: ['bathe', 'worthy', 'clothe', 'wreath'],
    correctIndex: 3,
    explanation: 'The noun "wreath" (/riːθ/) ends in voiceless /θ/, matching "author". The others use voiced /ð/.',
  },
  {
    id: 'oq_8',
    promptWord: 'sword',
    underlinedPart: 'sw',
    ipa: '/s/',
    options: ['sweet', 'psalm', 'sugar', 'swim'],
    correctIndex: 1,
    explanation: 'The "w" in "sword" is silent (/sɔːd/), so the initial consonant sound is /s/, matching "psalm" (/sɑːm/, silent p).',
  },
];

export interface StressWordItem {
  id: string;
  word: string;
  partOfSpeech: string;
  syllables: string[];
  stressedIndex: number; // 0-based
  ruleHint: string;
}

export const STRESS_DRILL_WORDS: StressWordItem[] = [
  {
    id: 'sw_1',
    word: 'export (noun)',
    partOfSpeech: 'Noun (2 syllables)',
    syllables: ['EX', 'port'],
    stressedIndex: 0,
    ruleHint: 'Two-syllable nouns stress the 1st syllable: "Oil is Nigeria’s main EX-port."',
  },
  {
    id: 'sw_2',
    word: 'export (verb)',
    partOfSpeech: 'Verb (2 syllables)',
    syllables: ['ex', 'PORT'],
    stressedIndex: 1,
    ruleHint: 'Two-syllable verbs stress the 2nd syllable: "Farmers ex-PORT cocoa."',
  },
  {
    id: 'sw_3',
    word: 'conduct (noun)',
    partOfSpeech: 'Noun (2 syllables)',
    syllables: ['CON', 'duct'],
    stressedIndex: 0,
    ruleHint: 'Two-syllable noun: "His CON-duct in class was exemplary."',
  },
  {
    id: 'sw_4',
    word: 'conduct (verb)',
    partOfSpeech: 'Verb (2 syllables)',
    syllables: ['con', 'DUCT'],
    stressedIndex: 1,
    ruleHint: 'Two-syllable verb: "The chemist will con-DUCT the titration."',
  },
  {
    id: 'sw_5',
    word: 'education',
    partOfSpeech: 'Suffix -tion',
    syllables: ['ed', 'u', 'CA', 'tion'],
    stressedIndex: 2,
    ruleHint: 'Words ending in -tion / -sion always stress the syllable immediately BEFORE the suffix.',
  },
  {
    id: 'sw_6',
    word: 'economic',
    partOfSpeech: 'Suffix -ic',
    syllables: ['e', 'co', 'NOM', 'ic'],
    stressedIndex: 2,
    ruleHint: 'Words ending in -ic / -ical stress the syllable right before -ic.',
  },
  {
    id: 'sw_7',
    word: 'university',
    partOfSpeech: 'Suffix -ity',
    syllables: ['u', 'ni', 'VER', 'si', 'ty'],
    stressedIndex: 2,
    ruleHint: 'Words ending in -ity stress the syllable immediately before -ity (3rd from end).',
  },
  {
    id: 'sw_8',
    word: 'certificate',
    partOfSpeech: 'Suffix -ate',
    syllables: ['cer', 'TIF', 'i', 'cate'],
    stressedIndex: 1,
    ruleHint: 'Multi-syllable words ending in -ate / -fy / -ize count 2 syllables back from the suffix.',
  },
  {
    id: 'sw_9',
    word: 'employee',
    partOfSpeech: 'Suffix -ee',
    syllables: ['em', 'ploy', 'EE'],
    stressedIndex: 2,
    ruleHint: 'French-origin endings (-ee, -eer, -ese, -ette) carry primary stress ON the suffix itself.',
  },
  {
    id: 'sw_10',
    word: 'photograph / photographic',
    partOfSpeech: 'Stress Shift (-ic)',
    syllables: ['pho', 'to', 'GRAPH', 'ic'],
    stressedIndex: 2,
    ruleHint: 'PHO-to-graph (1st), pho-TOG-ra-phy (2nd), pho-to-GRAPH-ic (3rd before -ic!).',
  },
];

export interface EmphaticDrillItem {
  id: string;
  sentenceBefore: string;
  stressedWord: string;
  sentenceAfter: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const EMPHATIC_DRILLS: EmphaticDrillItem[] = [
  {
    id: 'em_1',
    sentenceBefore: 'The principal rebuked the ',
    stressedWord: 'LATE',
    sentenceAfter: ' student yesterday.',
    options: [
      'Did the vice-principal rebuke the late student yesterday?',
      'Did the principal praise the late student yesterday?',
      'Did the principal rebuke the punctual student yesterday?',
      'Did the principal rebuke the late student today?',
    ],
    correctIndex: 2,
    explanation: 'Only option C replaces LATE with "punctual" while keeping "principal", "rebuked", "student", and "yesterday" identical.',
  },
  {
    id: 'em_2',
    sentenceBefore: 'Adaora bought a ',
    stressedWord: 'NEW',
    sentenceAfter: ' textbook for Physics.',
    options: [
      'Did Chidi buy a new textbook for Physics?',
      'Did Adaora borrow a new textbook for Physics?',
      'Did Adaora buy an old textbook for Physics?',
      'Did Adaora buy a new textbook for Chemistry?',
    ],
    correctIndex: 2,
    explanation: 'The emphatic stress is on NEW, so the matching question asks about an "old" textbook.',
  },
  {
    id: 'em_3',
    sentenceBefore: 'The chemist measured the solution ',
    stressedWord: 'CAREFULLY',
    sentenceAfter: '.',
    options: [
      'Did the biologist measure the solution carefully?',
      'Did the chemist pour the solution carefully?',
      'Did the chemist measure the gas carefully?',
      'Did the chemist measure the solution carelessly?',
    ],
    correctIndex: 3,
    explanation: 'Option D contrasts CAREFULLY with "carelessly" while preserving all other words.',
  },
  {
    id: 'em_4',
    sentenceBefore: '',
    stressedWord: 'FIVE',
    sentenceAfter: ' candidates qualified for the final round.',
    options: [
      'Did ten candidates qualify for the final round?',
      'Did five students qualify for the final round?',
      'Did five candidates fail the final round?',
      'Did five candidates qualify for the first round?',
    ],
    correctIndex: 0,
    explanation: 'Only option A contradicts the stressed number FIVE ("ten").',
  },
  {
    id: 'em_5',
    sentenceBefore: 'We travelled to Abuja by ',
    stressedWord: 'TRAIN',
    sentenceAfter: ' last month.',
    options: [
      'Did they travel to Abuja by train last month?',
      'Did we travel to Lagos by train last month?',
      'Did we travel to Abuja by air last month?',
      'Did we travel to Abuja by train last week?',
    ],
    correctIndex: 2,
    explanation: 'Option C contrasts TRAIN with "air" while keeping "we", "Abuja", and "last month" intact.',
  },
  {
    id: 'em_6',
    sentenceBefore: 'The governor ',
    stressedWord: 'COMMISSIONED',
    sentenceAfter: ' the new laboratory.',
    options: [
      'Did the minister commission the new laboratory?',
      'Did the governor inspect the new laboratory?',
      'Did the governor commission the old laboratory?',
      'Did the governor commission the new library?',
    ],
    correctIndex: 1,
    explanation: 'Only option B changes the verb COMMISSIONED ("inspect") while keeping governor, new, and laboratory.',
  },
];
