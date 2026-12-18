import type { SyllabusTopic } from '../types';

export const CHEMISTRY_TOPICS: SyllabusTopic[] = [
  {
    topic_id: 'chm_01',
    subject_id: 'chemistry',
    topic_number: 1,
    module: 'Matter & Stoichiometry',
    title: 'Separation of Mixtures and Purification of Chemical Substances',
    subtopics: [
      'Elements, compounds and mixtures; chemical vs physical changes; pure vs impure substances',
      'Boiling point, density, freezing and melting points as purity criteria',
      'Separation techniques: evaporation, simple & fractional distillation, sublimation, re-crystallization',
      'Paper & column chromatography, simple & fractional crystallization, magnetization, decantation, filtration & centrifugation',
    ],
    objectives: [
      'Distinguish between elements, compounds, and mixtures, and between physical and chemical changes',
      'Use sharp melting and boiling points as criteria for purity of chemical substances',
      'Specify the physical principle behind each separation technique and apply it to mixtures',
    ],
    summary_notes:
      '**Purity Criteria & Separation Techniques**\n' +
      '- **Pure vs Impure**: A **pure substance** melts and boils at a **fixed, sharp temperature** (and gives 1 spot on chromatography). Impurities **lower the melting point** (freeze over a range) and **raise/elevate the boiling point**.\n' +
      '- **Technique -> Basis -> Classic JAMB Pair**:\n' +
      '  - **Fractional distillation**: Close boiling points (< 25°C apart) of miscible liquids — *ethanol + water, crude oil fractions, liquid air*.\n' +
      '  - **Separating funnel**: Immiscible liquids of different densities — *kerosene/oil + water*.\n' +
      '  - **Sublimation**: Solid passes straight to vapour — *ammonium chloride ($NH_4Cl$), iodine, camphor, naphthalene, dry ice*.\n' +
      '  - **Precipitation / Crystallization**: Solubility differences on cooling (*salts damaged by strong heat e.g. $CuSO_4 \\cdot 5H_2O$*).\n' +
      '  - **Chromatography**: Differential partition/adsorption speeds ($R_f = \\frac{\\text{distance moved by solute}}{\\text{distance moved by solvent front}}$) — *chlorophyll pigments, dyes, amino acids*.\n' +
      '  - **Fractional crystallization**: Two soluble solids with different solubilities at different temperatures ($KNO_3 + NaCl$).',
    key_concepts: [
      'Impurities LOWER melting point and RAISE boiling point',
      'Sublimes: NH4Cl, I2, camphor, naphthalene',
      'Chromatography separates by partition rate ($R_f \\le 1$)',
    ],
    exam_focus: 'Never use *evaporation to dryness* for hydrated or heat-labile salts ($CuSO_4 \\cdot 5H_2O$, sugar)—use crystallization!',
  },
  {
    topic_id: 'chm_02',
    subject_id: 'chemistry',
    topic_number: 2,
    module: 'Matter & Stoichiometry',
    title: 'Chemical Combination, Mole Concept & Stoichiometry',
    subtopics: [
      'Laws of definite (constant), multiple and reciprocal proportions; Law of conservation of matter',
      'Chemical symbols, formulae, equations & relative atomic mass based on $^{12}\\text{C} = 12$',
      'The mole concept, Avogadro’s constant ($6.02 \\times 10^{23}$) & molar gas volume at STP ($22.4\\text{ dm}^3$)',
      'Empirical & molecular formulae, reacting masses, gas volumes, limiting reagent & percentage yield',
    ],
    objectives: [
      'Deduce the laws of chemical combination from given statements and mass data',
      'Perform calculations involving empirical/molecular formulae, mole concept, and molar volume at STP',
      'Deduce stoichiometry, limiting reagents, and reacting volumes/masses from balanced equations',
    ],
    summary_notes:
      '**The Mole Bridge & Chemical Combination Laws**\n' +
      '- **4 Laws of Chemical Combination**:\n' +
      '  - *Conservation of Mass*: Total mass of reactants = total mass of products.\n' +
      '  - *Definite Proportions (Proust)*: A pure compound always contains the same elements in a fixed mass ratio regardless of source.\n' +
      '  - *Multiple Proportions (Dalton)*: When A and B form >1 compound (e.g. $CO$ & $CO_2$, or $FeO$ & $Fe_2O_3$), masses of B combining with a fixed mass of A are in small whole-number ratios.\n' +
      '- **Core Mole Equations**:\n' +
      '  $$n = \\frac{\\text{mass (g)}}{M_r} = \\frac{V_{\\text{STP}}\\,(\\text{dm}^3)}{22.4} = C\\,(\\text{mol/dm}^3) \\times V\\,(\\text{dm}^3) = \\frac{N}{6.02 \\times 10^{23}}$$\n' +
      '- **Empirical -> Molecular Formula**: Divide each % (or mass) by $A_r$ -> divide all by smallest quotient -> scale to whole numbers = Empirical Formula (EF). Then $(\\text{EF mass}) \\times n = M_r$.\n' +
      '- **Limiting Reagent**: Compare $\\frac{\\text{available moles}}{\\text{equation coefficient}}$ for each reactant—the **smaller** value runs out first and controls product yield!',
    key_concepts: [
      '1 mole of any gas at STP = $22.4\\text{ dm}^3$ ($22,400\\text{ cm}^3$)',
      '$n = \\text{mass}/M_r = C \\times V(\\text{dm}^3) = N/N_A$',
      'Law of Multiple Proportions compares two compounds of the same elements (e.g. NO and NO2)',
    ],
    exam_focus: 'Always convert volume from $\\text{cm}^3$ to $\\text{dm}^3$ by dividing by **1000** before multiplying by molar concentration!',
  },
  {
    topic_id: 'chm_03',
    subject_id: 'chemistry',
    topic_number: 3,
    module: 'Physical Chemistry',
    title: 'Kinetic Theory of Matter and Gas Laws',
    subtopics: [
      'Melting, vapourization, boiling, freezing & condensation explained via molecular motion and Brownian movement',
      'Boyle’s, Charles’, Avogadro’s, Gay-Lussac’s, Graham’s & Dalton’s law of partial pressures',
      'Molar volume, atomicity of gases & Ideal Gas Equation $PV = nRT$',
      'Relationship between vapour density ($V.D.$) and relative molecular mass ($M_r = 2 \\times V.D.$)',
      'Ideal gases vs real gases (deviations at high pressure & low temperature)',
    ],
    objectives: [
      'Explain changes of state and Brownian motion using the kinetic theory of matter',
      'Interpret graphs and solve numerical calculations across Boyle, Charles, Dalton, Graham, Gay-Lussac & Ideal Gas laws',
      'Relate vapour density to molecular mass ($M_r = 2 \\times V.D.$) and state causes of real gas deviation',
    ],
    summary_notes:
      '**Every JAMB Gas Equation in One Place**\n' +
      '- **General Gas Law**: $\\frac{P_1 V_1}{T_1} = \\frac{P_2 V_2}{T_2}$ (always convert $T$ to **Kelvin**: $K = {}^\\circ\\text{C} + 273$!).\n' +
      '- **Ideal Gas Law**: $PV = nRT$ ($R = 0.082\\text{ atm}\\cdot\\text{dm}^3/\\text{mol}\\cdot\\text{K}$ or $8.314\\text{ J/mol}\\cdot\\text{K}$ with $P$ in Pa, $V$ in $\\text{m}^3$).\n' +
      '- **Dalton’s Law of Partial Pressures**: $P_{\\text{total}} = P_A + P_B + \\dots$ and $P_{\\text{dry gas}} = P_{\\text{total}} - P_{\\text{water vapour}}$ (**saturated vapour pressure** when collected over water!).\n' +
      '- **Graham’s Law of Diffusion**: $\\frac{R_1}{R_2} = \\frac{t_2}{t_1} = \\sqrt{\\frac{M_2}{M_1}} = \\sqrt{\\frac{d_2}{d_1}}$ (lighter gases diffuse **faster**; time is inversely proportional to rate!).\n' +
      '- **Vapour Density**: $M_r = 2 \\times \\text{Vapour Density}$. **Gay-Lussac**: gas reaction volumes are in small whole-number ratios.\n' +
      '- **Real Gases**: Deviate from ideal behaviour at **high pressure** and **low temperature** because intermolecular forces and finite molecular volume become non-negligible.',
    key_concepts: [
      'Always use Kelvin ($T = {}^\\circ\\text{C} + 273$)',
      '$M_r = 2 \\times \\text{Vapour Density}$; $R_1/R_2 = \\sqrt{M_2/M_1} = t_2/t_1$',
      'Real gases deviate at HIGH pressure and LOW temperature',
    ],
    exam_focus: 'In Graham’s law, if $20\\text{ cm}^3$ of gas A diffuses in $10\\text{ s}$, its **rate** is $2\\text{ cm}^3/\\text{s}$—don’t plug time directly as rate without inverting!',
    recommended_simulation: 'ideal_gas_law',
  },
  {
    topic_id: 'chm_04',
    subject_id: 'chemistry',
    topic_number: 4,
    module: 'Atomic Structure & Periodicity',
    title: 'Atomic Structure, Quantum Numbers, Periodic Table & Chemical Bonding',
    subtopics: [
      'Works of Dalton, Thomson, Rutherford, Millikan, Moseley & Bohr; protons, neutrons, electrons & isotopes',
      'Four quantum numbers ($n, l, m, s$), shapes of $s$ (spherical) and $p$ (dumbbell) orbitals, Aufbau, Pauli & Hund rules (elements 1–20)',
      'Periodic table families (alkali, alkaline-earth, halogens, noble gases, transition metals) & periodic trends (ionization energy, atomic/ionic radii, electron affinity, electronegativity, conductivity)',
      'Chemical bonding: electrovalent (ionic), covalent, coordinate (dative e.g. $[\\text{Fe(CN)}_6]^{3-}, [\\text{Cu(NH}_3)_4]^{2+}, [\\text{Ag(NH}_3)_2]^+$), metallic, hydrogen bonding & van der Waals',
      'Molecular shapes: linear ($H_2, O_2, Cl_2, HCl, CO_2$), V-shaped/non-linear ($H_2O$), tetrahedral ($CH_4$), pyramidal ($NH_3$)',
    ],
    objectives: [
      'Recall contributions of Dalton, Thomson, Millikan, Rutherford, Moseley, and Bohr and compute relative atomic mass from isotopes',
      'Write s-p-d-f configurations (Z = 1–30), identify quantum numbers, and compare s and p orbital shapes',
      'Explain periodic trends across periods and down groups',
      'Distinguish ionic, covalent, dative (coordinate complexes), hydrogen, metallic, and van der Waals bonding and predict molecular shapes',
    ],
    summary_notes:
      '**Atomic Scientists, Quantum Rules, Trends & Molecular Shapes**\n' +
      '- **Scientists**: *Dalton* (solid sphere), *J.J. Thomson* (cathode rays -> electrons / $e/m$), *Millikan* (oil drop -> charge on electron), *Rutherford* (gold foil -> dense positive **nucleus**), *Moseley* (**atomic number $Z$** arranges Periodic Table), *Bohr* (quantized energy shells).\n' +
      '- **Electron Rules**: *Aufbau* (fill lowest energy first: $1s\\,2s\\,2p\\,3s\\,3p\\,4s\\,3d$), *Pauli Exclusion* (max 2 $e^-$ per orbital with opposite spins), *Hund’s Rule* (degenerate $p$/$d$ orbitals fill singly with parallel spins before pairing).\n' +
      '- **Periodic Trends**: Moving **left -> right across a period**: nuclear charge rises while shielding stays similar -> **atomic radius decreases**, **ionization energy, electron affinity & electronegativity INCREASE**. Down a group: shells increase -> atomic radius increases, IE/EN decrease.\n' +
      '- **Special Bonding & Shapes**:\n' +
      '  - **Hydrogen bonding** (H attached to **F, O, or N**): explains unusually high boiling point of $H_2O$ ($100^\\circ\\text{C}$) vs $H_2S$ ($-60^\\circ\\text{C}$) and ice floating.\n' +
      '  - **Shapes**: $CO_2$ ($180^\\circ$, linear); $CH_4$ ($109.5^\\circ$, tetrahedral, $sp^3$); $NH_3$ ($107^\\circ$, trigonal pyramidal, 1 lone pair); $H_2O$ ($104.5^\\circ$, bent/V-shaped, 2 lone pairs).',
    key_concepts: [
      'Across Period: radius DECREASES; IE & electronegativity INCREASE',
      'Shapes: CO2 (linear), CH4 (tetrahedral), NH3 (pyramidal), H2O (bent/non-linear)',
      'Hydrogen bond occurs when H bonds directly to N, O, or F',
    ],
    exam_focus: 'Watch **chromium** ($_{24}\\text{Cr}: [\\text{Ar}]\\,4s^1 3d^5$) and **copper** ($_{29}\\text{Cu}: [\\text{Ar}]\\,4s^1 3d^{10}$)—half-filled and full $d$-subshells are extra stable!',
  },
  {
    topic_id: 'chm_05',
    subject_id: 'chemistry',
    topic_number: 5,
    module: 'Atomic Structure & Periodicity',
    title: 'Nuclear Chemistry',
    subtopics: [
      'Ordinary chemical reactions vs nuclear reactions',
      'Natural vs artificial radioactivity; detection of radiations (Geiger-Müller counter)',
      'Properties of alpha ($\\alpha$), beta ($\\beta$) & gamma ($\\gamma$) radiations and nuclear stability ($n/p$ ratio)',
      'Half-life calculations, balancing nuclear equations, nuclear fission vs nuclear fusion & applications',
    ],
    objectives: [
      'Distinguish chemical reactions (valence electrons) from nuclear reactions (nucleus changes, huge energy)',
      'Compare mass, charge, penetrating power, and ionizing ability of alpha, beta, and gamma rays',
      'Balance nuclear equations, calculate half-life, and distinguish fission from fusion',
    ],
    summary_notes:
      '**Radioactivity, Half-Life & Nuclear Balancing**\n' +
      '- **Chemical vs Nuclear**: Chemical reactions rearrange outer electrons and conserve each element; nuclear reactions alter **protons/neutrons in the nucleus**, form new elements, release millions of times more energy ($\\Delta E = \\Delta mc^2$), and rates are unaffected by temperature/pressure/catalysts.\n' +
      '- **3 Radiations**:\n' +
      '  - **Alpha ($^4_2\\text{He}$)**: Charge $+2$, mass 4, stopped by sheet of paper, **highest ionizing power**, lowest penetration.\n' +
      '  - **Beta ($^0_{-1}e$)**: Charge $-1$, fast electron (neutron $\\rightarrow$ proton + $e^-$), stopped by thin aluminium, moderate ionization/penetration.\n' +
      '  - **Gamma ($\\gamma$)**: Zero mass/charge, EM wave, **highest penetration** (needs thick lead/concrete), zero deflection in electric/magnetic fields.\n' +
      '- **Half-Life Formula**: $N = N_0 \\left(\\frac{1}{2}\\right)^n$ where $n = \\frac{t}{t_{1/2}}$.\n' +
      '- **Fission vs Fusion**: **Fission** splits a heavy nucleus ($^{235}_{92}\\text{U}$) with neutrons (power stations); **Fusion** joins light nuclei ($^2_1\\text{H} + {}^3_1\\text{H} \\rightarrow {}^4_2\\text{He} + {}^1_0\\text{n}$) powering the **Sun & stars**.',
    key_concepts: [
      'Alpha emission: mass $-4$, atomic number $-2$; Beta emission: mass $+0$, atomic number $+1$',
      'Fraction remaining $= (1/2)^{t / t_{1/2}}$',
      'Carbon-14 dates fossils; Co-60 treats cancer; U-235 fuels nuclear reactors',
    ],
    exam_focus: 'Always check BOTH top numbers (mass $A$) and bottom numbers (atomic number $Z$) balance on left and right sides of nuclear equations.',
  },
  {
    topic_id: 'chm_08',
    subject_id: 'chemistry',
    topic_number: 6,
    module: 'Physical Chemistry',
    title: 'Solubility, Solvents, Suspensions & Colloids',
    subtopics: [
      'Unsaturated, saturated & supersaturated solutions',
      'Solubility in $\\text{mol/dm}^3$ (and $\\text{g/100g water}$), solubility curves & crystallization calculations',
      'Solvents for fats, oil, perspiration & paints (stain removal)',
      'True solutions vs false solutions (suspensions & colloids): Tyndall effect, examples (Harmattan haze, water paints; fog, milk, blood, aerosol, emulsion paints, rubber solution)',
    ],
    objectives: [
      'Distinguish unsaturated, saturated, and supersaturated solutions and interpret solubility curves',
      'Calculate solubility in mol/dm³ and mass of salt crystals deposited upon cooling',
      'Match organic/aqueous stain-removal solvents and differentiate true solutions, colloids, and suspensions',
    ],
    summary_notes:
      '**Solubility Curves & True vs False Solutions**\n' +
      '- **Solubility Formula**:\n' +
      '  $$\\text{Solubility (mol/dm}^3\\text{)} = \\frac{\\text{moles of solute}}{\\text{volume of solvent (dm}^3\\text{)}} = \\frac{\\text{mass of solute}}{M_r \\times \\text{vol (dm}^3\\text{)}}$$\n' +
      '  *(Taking water density $= 1\\text{ g/cm}^3$, $100\\text{ g}$ water $= 0.1\\text{ dm}^3$)*.\n' +
      '- **Cooling Crystallization**: Salt deposited = Solubility at $T_{\\text{high}}$ minus Solubility at $T_{\\text{low}}$ (scaled to actual mass/volume of water used!). Note: gas solubility **decreases** as temperature rises.\n' +
      '- **True Solutions vs Colloids vs Suspensions**:\n' +
      '  - **True solution** (sugar in water): Clear, passes through both filter paper & parchment membrane, **no Tyndall light scattering**, never settles.\n' +
      '  - **Colloid** (*milk, fog, blood, aerosol spray, emulsion paints, rubber solution*): Appears cloudy/translucent, passes through filter paper (blocked by parchment/dialysis membrane), **shows Tyndall effect**, does not settle.\n' +
      '  - **Suspension** (*Harmattan haze, muddy water, water paints*): Heterogenous, trapped by ordinary filter paper, settles on standing.\n' +
      '- **Stain Removal Solvents**: Petrol/benzene/ether for **grease & oil**; Turpentine/kerosene for **oil paint**; Ammonia/borax for **coffee/sweat**.',
    key_concepts: [
      'Harmattan haze = suspension; Fog/Milk/Blood/Emulsion paint = colloid',
      'Colloids scatter light (Tyndall effect) and pass ordinary filter paper',
      'Cooling a saturated solution deposits crystals; gases are LESS soluble when heated',
    ],
    exam_focus: 'Check units carefully: if a solubility curve gives **g per 100 g water** and asks for **mol/dm³**, multiply by 10 then divide by molar mass $M_r$!',
  },
  {
    topic_id: 'chm_07',
    subject_id: 'chemistry',
    topic_number: 7,
    module: 'Physical Chemistry',
    title: 'Environmental Pollution (Air, Water & Soil)',
    subtopics: [
      'Air as a mixture: natural constituents ($N_2 \\approx 78\\%, O_2 \\approx 21\\%, \\text{Ar/Ne} \\approx 1\\%, CO_2 \\approx 0.03\\%$, variable $H_2O$ vapour) & fractional distillation of liquid air',
      'Air pollutants: $H_2S, CO, SO_2$, oxides of nitrogen ($NO, NO_2$), chlorofluorocarbons (CFCs) & particulate dust',
      'Water pollution: untreated sewage, thermal waste, oil spillage & eutrophication',
      'Soil pollution: oil spills, biodegradable vs non-biodegradable plastics/pesticides & control measures',
    ],
    objectives: [
      'Prove why air is a mixture and explain how its composition varies locally',
      'Match air, water, and soil pollutants to their sources, chemical/environmental effects (acid rain, greenhouse effect, ozone depletion), and controls',
      'Classify pollutants as biodegradable or non-biodegradable',
    ],
    summary_notes:
      '**Air Composition & Major Pollutant Mechanisms**\n' +
      '- **Why Air is a Mixture**: Varying composition, no heat/volume change when mixed, separated physically by fractional distillation of liquid air (boiling points: $N_2\\ -196^\\circ\\text{C}$ boils off first, then $\\text{Ar}\\ -186^\\circ\\text{C}$, then $O_2\\ -183^\\circ\\text{C}$).\n' +
      '- **Noble Gases Uses**: *Helium* (balloons, deep-sea diving), *Neon* (advertising signs), *Argon* (inert shield in filament bulbs/welding).\n' +
      '- **Pollutant -> Effect**:\n' +
      '  - **$CO$** (incomplete combustion/generators): Forms stable **carboxyhaemoglobin**, starving tissues of oxygen.\n' +
      '  - **$SO_2$ & $NO_2$** (fossil fuels/exhausts): Dissolve in rain -> **Acid rain** ($H_2SO_3/H_2SO_4, HNO_3$), corroding limestone roofs and killing aquatic life.\n' +
      '  - **$CO_2$ & $CH_4$**: Trap infrared heat -> **Global warming (greenhouse effect)**.\n' +
      '  - **CFCs**: Release $Cl\\cdot$ radicals in stratosphere -> **Ozone layer depletion** (higher UV / skin cancer).\n' +
      '- **Water/Soil Pollution**: Non-biodegradable **plastics & DDT** accumulate in food chains; detergents/fertilizers cause **eutrophication** (high BOD, fish kill).',
    key_concepts: [
      'CO -> carboxyhaemoglobin; SO2/NO2 -> acid rain; CFCs -> ozone depletion',
      'Liquid air distillation: N2 (-196°C) distils before O2 (-183°C)',
      'Greenhouse gases = CO2, CH4, H2O vapour (absorb infrared)',
    ],
    exam_focus: 'Know how **pyrogallol (alkaline)** absorbs $O_2$ and **caustic soda (NaOH/KOH)** absorbs $CO_2$ in classic air-composition experiments.',
  },
  {
    topic_id: 'chm_06',
    subject_id: 'chemistry',
    topic_number: 8,
    module: 'Physical Chemistry',
    title: 'Acids, Bases, Salts, pH, Buffers & Titrations',
    subtopics: [
      'Arrhenius & Bronsted-Lowry acids ($H_3O^+$ / proton donor) & bases; basicity of acids; organic acids (ethanoic, citric, tartaric)',
      'Types of salts: normal, acidic, basic, double (alums), hydrated/anhydrous & preparation methods',
      'Conductance vs degree of dissociation; pH and pOH scale ($\\text{pH} + \\text{pOH} = 14$), Buffer solutions & everyday pH',
      'Acid/base titrations, titration curves & indicators (methyl orange, phenolphthalein)',
      'Hydrolysis of salts ($NH_4Cl, AlCl_3, Na_2CO_3, CH_3COONa$)',
    ],
    objectives: [
      'Classify acids/bases, determine acid basicity, and distinguish normal, acid, basic, and double salts',
      'Relate acid/base strength and ionic concentration to electrical conductance and pH/pOH calculations',
      'Select appropriate titration indicators and calculate molarities/masses using $C_a V_a / C_b V_b = n_a / n_b$',
      'Predict whether salt solutions ($NH_4Cl, AlCl_3, Na_2CO_3, CH_3COONa$) are acidic, basic, or neutral from hydrolysis',
    ],
    summary_notes:
      '**pH Math, Titration Stoichiometry & Salt Hydrolysis**\n' +
      '- **Basicity of Acids**: Number of replaceable $H^+$ per molecule — $HCl$ (1), $H_2SO_4$ (2), $H_3PO_4$ (3), **Ethanoic acid $CH_3COOH$ = 1** (ONLY the $-COOH$ hydrogen ionizes!).\n' +
      '- **pH & pOH**: $\\text{pH} = -\\log_{10}[H^+]$; $\\text{pH} + \\text{pOH} = 14$. Note: for **$0.01\\text{ M } H_2SO_4$**, $[H^+] = 2 \\times 0.01 = 0.02\\text{ M}$ (dibasic!). Buffer solutions (weak acid + its salt, e.g. $CH_3COOH + CH_3COONa$) resist pH change.\n' +
      '- **Titration Indicator Guide**:\n' +
      '  - Strong Acid + Strong Base -> Any (methyl orange or phenolphthalein).\n' +
      '  - **Strong Acid + Weak Base** ($HCl + Na_2CO_3/NH_3$) -> **Methyl Orange** (pH 3.1–4.4).\n' +
      '  - **Weak Acid + Strong Base** ($CH_3COOH + NaOH$) -> **Phenolphthalein** (pH 8.3–10).\n' +
      '- **Salt Hydrolysis Rule**: Look at the stronger parent!\n' +
      '  - **$NH_4Cl$ & $AlCl_3$** (from strong acid $HCl$ + weak base) -> **Acidic ($\\text{pH} < 7$)**, turns blue litmus red.\n' +
      '  - **$Na_2CO_3$ & $CH_3COONa$** (from weak acid + strong base $NaOH$) -> **Alkaline/Basic ($\\text{pH} > 7$)**.\n' +
      '  - **$NaCl, KNO_3$** (strong acid + strong base) -> **Neutral ($\\text{pH} = 7$)**.',
    key_concepts: [
      '$CH_3COOH$ is MONOBASIC (1 replaceable H+); $C_a V_a / (C_b V_b) = n_a / n_b$',
      'Strong acid + weak base -> Methyl orange; Weak acid + strong base -> Phenolphthalein',
      'NH4Cl/AlCl3 solutions are ACIDIC; Na2CO3/CH3COONa solutions are BASIC',
    ],
    exam_focus: 'Insoluble salts ($BaSO_4, PbCl_2, AgCl, CaCO_3$) are prepared by **double decomposition (precipitation)**; soluble Na/K/NH4 salts by **titration**.',
    recommended_simulation: 'acid_base_ph',
  },
  {
    topic_id: 'chm_09',
    subject_id: 'chemistry',
    topic_number: 9,
    module: 'Physical Chemistry',
    title: 'Oxidation and Reduction (Redox & IUPAC Nomenclature)',
    subtopics: [
      'Definitions of redox: oxygen transfer, hydrogen transfer, electron transfer (OIL RIG), and oxidation number changes',
      'Rules for assigning oxidation numbers & balancing redox equations',
      'Identifying oxidizing agents (oxidants) & reducing agents (reductants)',
      'IUPAC nomenclature of inorganic compounds & oxyanions using oxidation numbers',
      'Lab tests for oxidizing & reducing agents ($KMnO_4, K_2Cr_2O_7, Fe^{2+}, KI, H_2S, SO_2$)',
    ],
    objectives: [
      'Determine oxidation numbers in molecules and polyatomic ions and identify oxidized/reduced species',
      'Balance simple and ionic redox half-equations and count electron transfer',
      'Name inorganic salts and oxoacids by IUPAC rules and interpret redox colour-change tests',
    ],
    summary_notes:
      '**Oxidation Numbers, IUPAC Naming & Classic Redox Tests**\n' +
      '- **OIL RIG**: **O**xidation **I**s **L**oss of electrons (oxidation number **increases**); **R**eduction **I**s **G**ain of electrons (oxidation number **decreases**).\n' +
      '- **Oxidizing Agent (OA)** gets **reduced** itself; **Reducing Agent (RA)** gets **oxidized** itself.\n' +
      '- **Oxidation Number Rules**: Free element = $0$; $H = +1$ ($-1$ in metal hydrides $NaH$); $O = -2$ ($-1$ in peroxides $H_2O_2$, $+2$ in $OF_2$); Group 1 = $+1$, Group 2 = $+2$. Sum = charge on species.\n' +
      '- **IUPAC Naming Examples**:\n' +
      '  - $KMnO_4$: Potassium **tetraoxomanganate(VII)** ($Mn = +7$)\n' +
      '  - $K_2Cr_2O_7$: Potassium **heptaoxodichromate(VI)** ($Cr = +6$)\n' +
      '  - $H_2SO_4$: **Tetraoxosulphate(VI)** acid; $Na_2CO_3$: Sodium **trioxocarbonate(IV)**.\n' +
      '- **Must-Know Colour Tests**:\n' +
      '  - Acidified **$KMnO_4$** (purple $\\rightarrow$ **colourless**) & acidified **$K_2Cr_2O_7$** (orange $\\rightarrow$ **green**) confirm a **Reducing Agent** (e.g. $SO_2, H_2S, Fe^{2+}$).\n' +
      '  - **$KI$ solution** (colourless $\\rightarrow$ **brown $I_2$**, blue-black with starch) or **$H_2S$** (yellow **sulphur** deposit) confirm an **Oxidizing Agent** (e.g. $Cl_2, NO_2, Fe^{3+}$).',
    key_concepts: [
      'Oxidation number INCREASES = oxidized (Reducing Agent)',
      'Acidified KMnO4: purple -> colourless; K2Cr2O7: orange -> green',
      'IUPAC names always state oxygen count (trioxo/tetraoxo) + central oxidation state',
    ],
    exam_focus: 'In $2Fe^{2+} + Cl_2 \\rightarrow 2Fe^{3+} + 2Cl^-$, $Cl_2$ is reduced so $Cl_2$ is the **oxidizing agent**; $Fe^{2+}$ is the **reducing agent**.',
  },
  {
    topic_id: 'chm_10',
    subject_id: 'chemistry',
    topic_number: 10,
    module: 'Physical Chemistry',
    title: 'Electrolysis & Electrochemical Cells',
    subtopics: [
      'Electrolytes vs non-electrolytes; Faraday’s 1st & 2nd Laws ($Q = It$, $1F = 96,500\\text{ C/mol } e^-$)',
      'Electrolysis of dilute $H_2SO_4$, aqueous $CuSO_4$ (inert vs Cu electrodes), $CuCl_2$, dilute & concentrated $NaCl$ (brine) & molten $NaCl$',
      'Factors governing preferential discharge (position in ECS, concentration, nature of electrodes)',
      'Industrial uses: purification of Cu, extraction of Al, Na, $O_2, Cl_2, NaOH$',
      'Electrochemical series ($K, Ca, Na, Mg, Al, Zn, Fe, Sn, Pb, H, Cu, Hg, Ag, Au$), half-cell $E^\\circ$ calculations & corrosion prevention',
    ],
    objectives: [
      'Predict cathode and anode products across dilute, concentrated, molten, and active-electrode electrolytes',
      'Perform mass, mole, and gas-volume calculations using Faraday’s laws ($1F = 96,500\\text{ C}$)',
      'Calculate cell EMF ($E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}$) and explain corrosion/cathodic protection',
    ],
    summary_notes:
      '**Faraday’s Laws, Preferential Discharge & Electrochemical Cells**\n' +
      '- **Electrodes**: **Anode (+)** = Oxidation ("An Ox"); **Cathode (-)** = Reduction ("Red Cat").\n' +
      '- **3 Factors for Ion Discharge**:\n' +
      '  1. *Electrochemical Series (ECS)*: Lower cations ($Cu^{2+}, H^+$ before $Na^+$) discharge at cathode; higher-E anions ($I^- > Br^- > Cl^- > OH^- > NO_3^- \\approx SO_4^{2-}$) discharge easier—Note: $SO_4^{2-}$ & $NO_3^-$ are **never** discharged in water.\n' +
      '  2. *Concentration*: In **brine (conc. NaCl)**, $Cl^-$ beats $OH^-$ to give $Cl_2$ at anode (dilute NaCl gives $O_2$!). With a **mercury cathode**, $Na^+$ discharges to form sodium amalgam.\n' +
      '  3. *Active Electrode*: In aqueous $CuSO_4$ with **Copper anode**, Cu anode **dissolves** ($Cu \\rightarrow Cu^{2+} + 2e^-$) instead of $OH^-$ releasing $O_2$!\n' +
      '- **Faraday’s Law Shortcut**: $1\\text{ mole of metal } M^{z+} \\text{ needs } z\\text{ Faradays } (= z \\times 96,500\\text{ C})$.\n' +
      '  $$m = \\frac{Q \\times M_r}{z \\times 96500}, \\quad Q = I \\times t\\,(\\text{seconds})$$\n' +
      '- **Galvanic Cell EMF**: $E^\\circ_{\\text{cell}} = E^\\circ_{\\text{reduction (more +ve)}} - E^\\circ_{\\text{oxidation (more -ve)}}$. Sacrificial anodes (**Zn or Mg** blocks bolted to iron hulls/pipes) prevent rusting by **cathodic protection**.',
    key_concepts: [
      '$m = \\frac{I \\cdot t \\cdot M_r}{z \\cdot 96500}$; $1F = 96,500\\text{ C} = 1\\text{ mol } e^-$',
      'Cu anode in CuSO4 dissolves; Platinum anode evolves O2',
      'Brine yields H2 (cathode), Cl2 (anode), and NaOH left in solution',
    ],
    exam_focus: 'To liberate $1\\text{ mole of } O_2$ ($4OH^- \\rightarrow 2H_2O + O_2 + 4e^-$) requires **4 Faradays**, while $1\\text{ mole of } H_2$ or $Cl_2$ needs **2 Faradays**!',
  },
  {
    topic_id: 'chm_11',
    subject_id: 'chemistry',
    topic_number: 11,
    module: 'Physical Chemistry',
    title: 'Energy Changes (Enthalpy, Entropy & Free Energy)',
    subtopics: [
      'Enthalpy changes ($\\Delta H$) in dissolution & reactions ($Na, NaOH, K, NH_4Cl$)',
      'Exothermic ($-\\Delta H$) vs Endothermic ($+\\Delta H$) energy profile diagrams',
      'Entropy ($\\Delta S$) as degree of disorder (solid < liquid < gas; mixing; dissolution)',
      'Spontaneity & Gibbs Free Energy: $\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ$ ($\\Delta G < 0$ spontaneous, $\\Delta G = 0$ equilibrium)',
    ],
    objectives: [
      'Distinguish exothermic and endothermic processes and interpret reaction energy profile diagrams',
      'Predict sign changes of entropy ($\\Delta S$) from changes in physical state or number of gas moles',
      'Solve numerical and conceptual problems using $\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ$',
    ],
    summary_notes:
      '**Enthalpy, Entropy & Reaction Spontaneity ($\\Delta G = \\Delta H - T\\Delta S$)**\n' +
      '- **Exothermic ($\\Delta H < 0$, releases heat to surroundings -> beaker feels HOT)**: Combustion, neutralization, dissolving $NaOH$ pellets or conc. $H_2SO_4$. Products sit **lower** than reactants.\n' +
      '- **Endothermic ($\\Delta H > 0$, absorbs heat -> beaker feels COLD)**: Dissolving **$NH_4Cl$ or $KNO_3$**, photosynthesis, thermal decomposition of $CaCO_3$. Products sit **higher** than reactants.\n' +
      '- **Entropy ($S$ = disorder)**: $S_{\\text{gas}} \\gg S_{\\text{liquid}} > S_{\\text{solid}}$. If a reaction increases moles of gas (e.g. $CaCO_{3(s)} \\rightarrow CaO_{(s)} + CO_{2(g)}$), $\\Delta S > 0$.\n' +
      '- **Gibbs Free Energy Criterion**:\n' +
      '  $$\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ$$\n' +
      '  - $\\Delta G < 0$ -> **Spontaneous**; $\\Delta G > 0$ -> **Non-spontaneous**; $\\Delta G = 0$ -> **At Equilibrium** (so $T_{\\text{eq}} = \\Delta H / \\Delta S$, **remember to match units: convert kJ to J or J to kJ!**).',
    key_concepts: [
      'NaOH dissolution = exothermic (-ΔH); NH4Cl dissolution = endothermic (+ΔH)',
      'ΔG < 0 spontaneous; ΔG = 0 equilibrium; ΔG > 0 non-spontaneous',
      'Check kJ vs J units when plugging ΔH (kJ) and ΔS (J/K) into ΔG = ΔH - TΔS',
    ],
    exam_focus: 'The #1 JAMB calculation trap here is plugging $\\Delta H$ in **kJ** directly with $\\Delta S$ in **J/K** without dividing $\\Delta S$ by $1000$!',
  },
  {
    topic_id: 'chm_12',
    subject_id: 'chemistry',
    topic_number: 12,
    module: 'Physical Chemistry',
    title: 'Rates of Chemical Reaction & Activation Energy',
    subtopics: [
      'Factors affecting rate: temperature ($HCl + Na_2S_2O_3 / Mg$), concentration/pressure (iodine clock, marble + HCl), surface area (powder vs lumps), catalysts ($MnO_2$ with $H_2O_2$ or $KClO_3$), light (halogenation of alkanes)',
      'Interpreting reaction rate curves (volume of gas vs time)',
      'Collision theory, Arrhenius’ law (qualitative) & Activation Energy ($E_a$)',
    ],
    objectives: [
      'Explain how temperature, concentration, pressure (for gases), surface area, catalyst, and light alter reaction rates',
      'Interpret rate curves (initial gradient = fastest rate; plateau = completion)',
      'Relate activation energy ($E_a$) and collision frequency/orientation to catalysts and rate curves',
    ],
    summary_notes:
      '**Collision Theory, Rate Curves & Catalysts**\n' +
      '- **Effective Collisions**: Molecules react ONLY if they collide with (1) energy $\\ge$ **Activation Energy ($E_a$)** and (2) proper orientation.\n' +
      '- **How Factors Speed Up Rate**:\n' +
      '  - *Higher Temperature*: Increases kinetic energy AND sharply raises the **fraction of molecules with $E \\ge E_a$**.\n' +
      '  - *Smaller Particle Size (Powder > Lumps)*: Increases total **surface area** exposed for collisions.\n' +
      '  - *Higher Concentration / Gas Pressure*: Packs more particles per unit volume -> more frequent collisions.\n' +
      '  - *Catalyst* (e.g. $MnO_2$ for $H_2O_2$ decomposition): Provides an alternative pathway with a **LOWER Activation Energy ($E_a$)** without changing $\\Delta H$ or total product yield!\n' +
      '- **Reading Volume-vs-Time Graphs**: **Steeper initial slope** = faster rate; **final flat height** = total limiting reactant (same limiting mass gives same final gas volume even if powdered or catalyzed!).',
    key_concepts: [
      'Catalysts lower Activation Energy ($E_a$) — they do NOT change ΔH or final yield',
      'Powdered marble reacts faster than lumps, producing the SAME total $CO_2$ if mass & excess acid match',
      'Steeper tangent gradient on a volume-time curve = faster instantaneous rate',
    ],
    exam_focus: 'In $Na_2S_2O_{3(aq)} + 2HCl_{(aq)} \\rightarrow 2NaCl + H_2O + SO_2 + S_{(s)}$, yellow **sulphur precipitate** hides the cross; shorter time = faster rate.',
  },
  {
    topic_id: 'chm_13',
    subject_id: 'chemistry',
    topic_number: 13,
    module: 'Physical Chemistry',
    title: 'Chemical Equilibria & Le Chatelier’s Principle',
    subtopics: [
      'Reversible reactions & dynamic equilibrium (forward rate = reverse rate; constant macroscopic concentrations)',
      'Le Chatelier’s Principle: effects of temperature, pressure, concentration & catalysts',
      'Industrial applications (Haber process, Contact process), steam on iron & $N_2O_4 \\rightleftharpoons 2NO_2$',
      'Equilibrium constant $K_c$ (qualitative effect of temperature)',
    ],
    objectives: [
      'Define dynamic equilibrium and identify factors affecting equilibrium position vs equilibrium constant $K$',
      'Predict shifts in equilibrium using Le Chatelier’s principle (e.g. $N_2O_4 \\rightleftharpoons 2NO_2$, Haber, Contact)',
      'Explain why industrial plants compromise on temperature/pressure conditions',
    ],
    summary_notes:
      '**Le Chatelier’s Principle & The Golden $K_c$ Rule**\n' +
      '- **Dynamic Equilibrium**: Forward rate = Reverse rate inside a **closed** system; concentrations stay constant (not necessarily equal!).\n' +
      '- **How Equilibrium Shifts**:\n' +
      '  - *Add Reactant / Remove Product*: Shifts **forward (right)**.\n' +
      '  - *Increase Pressure*: Shifts toward side with **FEWER moles of GAS** (no effect if $\\Delta n_{\\text{gas}} = 0$, e.g. $H_2 + I_2 \\rightleftharpoons 2HI$).\n' +
      '  - *Increase Temperature*: Favours the **endothermic ($+\\Delta H$) direction**! E.g. $N_2O_{4(\\text{pale yellow})} \\rightleftharpoons 2NO_{2(\\text{dark brown})}$ ($\\Delta H > 0$) -> heating turns mixture **darker brown**.\n' +
      '  - *Catalyst*: **NO shift** in equilibrium position—simply reaches equilibrium **faster**.\n' +
      '- **ONLY Temperature Changes $K_c$!** Changing pressure, concentration, or catalyst keeps $K_c$ unchanged.',
    key_concepts: [
      'ONLY temperature changes the equilibrium constant $K_c$',
      'High pressure shifts toward FEWER gas molecules',
      'Catalyst speeds up both forward & reverse equally — no yield shift',
    ],
    exam_focus: 'For $3Fe_{(s)} + 4H_2O_{(g)} \\rightleftharpoons Fe_3O_{4(s)} + 4H_{2(g)}$, there are 4 gas moles on both sides, so **pressure has zero effect**!',
  },
  {
    topic_id: 'chm_14',
    subject_id: 'chemistry',
    topic_number: 14,
    module: 'Inorganic Chemistry',
    title: 'Non-Metals and Their Compounds (H, Halogens, O/S/Water, N, C)',
    subtopics: [
      'Hydrogen: commercial (water gas / cracking), lab prep (Zn + dil HCl), properties, uses & pop test',
      'Halogens (Chlorine): lab ($MnO_2 + \\text{conc. } HCl$) & industrial prep, water sterilization, bleaching, HCl gas/acid & test for $Cl^-$ ($AgNO_3 + \\text{dil. } HNO_3$)',
      'Oxygen & Water: ozone ($O_3$), oxide types (acidic, basic, amphoteric, neutral), water composition, hard/soft water, town water treatment, efflorescence, deliquescence & hygroscopy',
      'Sulphur: allotropes, $SO_2$ & $H_2S$ (weak acid, reducing & precipitating agents), Contact Process for $H_2SO_4$, tests for $S^{2-}, SO_3^{2-}, SO_4^{2-}$',
      'Nitrogen: Haber Process ($NH_3$), $HNO_3$ from $NH_3$, oxides ($N_2O, NO, NO_2$), nitrate heat action & nitrogen cycle',
      'Carbon: diamond/graphite allotropes, $CO_2$ & $CO$ (carboxyhaemoglobin), coal types, destructive distillation of wood/coal, coke gasification & synthesis gas',
    ],
    objectives: [
      'Predict laboratory/industrial reagents, equations, properties, uses, and confirmatory tests across H, Cl, O, Water, S, N & C',
      'Classify oxides, distinguish efflorescent/deliquescent/hygroscopic salts, and explain temporary vs permanent water hardness',
      'Recall nitrate thermal decomposition trends, Contact & Haber processes, and destructive distillation products of coal',
    ],
    summary_notes:
      '**High-Yield Inorganic Non-Metals Master Sheet**\n' +
      '- **Oxide Classes**: Basic ($Na_2O, CaO$), Acidic ($CO_2, SO_2, NO_2$), **Amphoteric** (**ZnO, Al2O3, PbO** — react with BOTH acids & alkalis!), **Neutral** (**CO, NO, $N_2O$, $H_2O$**).\n' +
      '- **Exposed-to-Air Salts**: **Efflorescent** (loses crystal water e.g. $Na_2CO_3\\cdot 10H_2O$); **Deliquescent** (absorbs moisture & turns into solution e.g. $NaOH, CaCl_2, FeCl_3$); **Hygroscopic** (absorbs moisture without dissolving e.g. **conc. $H_2SO_4$**, $CaO$, $CuO$).\n' +
      '- **Water Hardness**: *Temporary* ($Ca(HCO_3)_2$ — removed by **boiling** or $Ca(OH)_2$); *Permanent* ($CaSO_4, MgSO_4$ — removed by **washing soda $Na_2CO_3$** or ion-exchange zeolite/permutit).\n' +
      '- **Nitrate Heating Trends**: Group 1 ($KNO_3, NaNO_3 \\rightarrow$ Nitrite + $O_2$); Moderate ($Ca \\rightarrow Cu(NO_3)_2 \\rightarrow$ Oxide + **$NO_2$ brown fumes** + $O_2$); $AgNO_3/Hg(NO_3)_2 \\rightarrow$ Metal + $NO_2 + O_2$.\n' +
      '- **Destructive Distillation of Coal**: Coke (fuel/blast furnace), Coal tar (aromatics), Ammoniacal liquor (fertilizers), Coal gas ($H_2, CH_4, CO$). **Water gas** $= CO + H_2$; **Producer gas** $= CO + N_2$.\n' +
      '- **Anion Tests**: $Cl^-$ ($AgNO_3$ -> white ppt soluble in $NH_{3(aq)}$); $SO_4^{2-}$ ($BaCl_2 + \\text{dil. } HCl$ -> insoluble white ppt); $SO_3^{2-}$ (white $BaSO_3$ dissolves in dil. HCl + releases $SO_2$); $CO_3^{2-}$ (effervescence with acid -> turns limewater milky); $NO_3^-$ (Brown ring test: freshly prepared $FeSO_4 + \\text{conc. } H_2SO_4$).',
    key_concepts: [
      'Amphoteric oxides: ZnO, Al2O3, PbO; Neutral oxides: CO, NO, N2O',
      'Hygroscopic drying agent for NH3 = CaO (NOT H2SO4 or CaCl2, which react with NH3!)',
      'Town water supply: coagulation (alum) -> sedimentation -> filtration -> chlorination',
    ],
    exam_focus: 'Classic JAMB gas collection & drying question: **Ammonia ($NH_3$)** is alkaline, lighter than air -> collected by **upward delivery** and dried over **quicklime ($CaO$)**!',
  },
  {
    topic_id: 'chm_15',
    subject_id: 'chemistry',
    topic_number: 15,
    module: 'Inorganic Chemistry',
    title: 'Metals, Transition Elements & Alloys',
    subtopics: [
      'General properties of metals & extraction methods linked to the reactivity series (electrolysis vs carbon reduction)',
      'Sodium: NaOH (brine electrolysis, action on $Al^{3+}, Zn^{2+}, Pb^{2+}$), $Na_2CO_3/NaHCO_3$ (Solvay process), $NaCl$ & $Na^+$ flame test',
      'Calcium: $CaO$ (seashells/limestone), $Ca(OH)_2, CaCO_3$, cement composition & mortar setting, $Ca^{2+}$ test',
      'Aluminium: Bauxite ($Al_2O_3\\cdot 2H_2O$) purification & Hall-Héroult electrolysis (cryolite), thermite, $Al^{3+}$ test; Tin (cassiterite $SnO_2$)',
      'First transition series (Sc–Zn): oxidation states, coloured ions, catalysis, complex naming; Iron (blast furnace, cast/wrought iron vs steel, $Fe^{2+}/Fe^{3+}$ tests); Copper (malachite/chalcopyrite, $CuSO_4, Cu^{2+}$ test)',
      'Alloys: steel, stainless steel, brass, bronze, type-metal, duralumin, soft solder, permalloy & alnico',
    ],
    objectives: [
      'Match metals (Na, Ca, Al, Zn, Fe, Sn, Cu) to their chief ores and industrial extraction methods',
      'Distinguish $Cu^{2+}, Fe^{2+}, Fe^{3+}, Al^{3+}, Zn^{2+}, Pb^{2+}, Ca^{2+}, Na^+$ using $NaOH_{(aq)}, NH_{3(aq)}$ & flame tests',
      'Recall transition metal properties and state constituents & uses of the 9 JAMB alloys',
    ],
    summary_notes:
      '**Extraction Ores, Qualitative Cation Table & Must-Know Alloys**\n' +
      '- **Chief Ores**: Aluminium = **Bauxite** ($Al_2O_3\\cdot 2H_2O$ + **cryolite $Na_3AlF_6$** lowers melting point); Iron = **Haematite** ($Fe_2O_3$) / Magnetite ($Fe_3O_4$); Tin = **Cassiterite** ($SnO_2$); Copper = **Copper pyrites** ($CuFeS_2$); Lead = **Galena** ($PbS$); Zinc = **Zinc blende** ($ZnS$).\n' +
      '- **Cation Precipitation Table ($NaOH$ vs $NH_{3(aq)}$)**:\n' +
      '  - **$Zn^{2+}$**: White gelatinous ppt soluble in **BOTH** excess $NaOH$ AND excess $NH_3$.\n' +
      '  - **$Al^{3+}$ & $Pb^{2+}$**: White ppt soluble in excess $NaOH$ (amphoteric), **INSOLUBLE** in excess $NH_3$ (distinguish $Pb^{2+}$: gives **yellow ppt with $KI$** or white $PbCl_2$ soluble on heating).\n' +
      '  - **$Ca^{2+}$**: White ppt with $NaOH$ (insoluble in excess), **NO ppt** with $NH_3$; **brick-red flame** ($Na^+$ = golden yellow, $K^+$ = lilac).\n' +
      '  - **$Cu^{2+}$**: Pale blue ppt; dissolves in excess $NH_3$ to give a **deep royal-blue solution** $[Cu(NH_3)_4]^{2+}$.\n' +
      '  - **$Fe^{2+}$**: Dirty **green** ppt; **$Fe^{3+}$**: Reddish-**brown** ppt (both insoluble in excess).\n' +
      '- **Alloys**: **Brass** (Cu + Zn), **Bronze** (Cu + Sn), **Soft Solder** (Pb + Sn), **Duralumin** (Al + Cu + Mg + Mn — aircraft), **Stainless steel** (Fe + Cr + Ni), **Type-metal** (Pb + Sb + Sn), **Permalloy** (Fe + Ni), **Alnico** (Al + Ni + Co + Fe — permanent magnets).',
    key_concepts: [
      'Zn2+ dissolves in BOTH excess NaOH & NH3; Al3+/Pb2+ only in excess NaOH',
      'Brass = Cu + Zn; Bronze = Cu + Sn; Solder = Pb + Sn; Duralumin = Al + Cu + Mg + Mn',
      'Cryolite ($Na_3AlF_6$) lowers melting point of alumina during Al extraction',
    ],
    exam_focus: '**Cast/pig iron** (high carbon ~4%, brittle) -> **Steel** (0.1–1.5% C, strong/malleable via Bessemer/basic oxygen furnace) -> **Wrought iron** (purest iron <0.1% C).',
  },
  {
    topic_id: 'chm_16',
    subject_id: 'chemistry',
    topic_number: 16,
    module: 'Organic Chemistry',
    title: 'Organic Compounds (Hydrocarbons, Functional Groups, Biomolecules & Polymers)',
    subtopics: [
      'Tetravalency, catenation, general formulae, IUPAC naming, empirical/molecular formula & structural/geometric isomerism (up to C6)',
      'Alkanes (substitution, petroleum fractional distillation, cracking, reforming & octane number), Alkenes (addition, polymerization, vulcanization), Alkynes (ethyne from $CaC_2 + H_2O$, terminal alkyne test) & Benzene (resonance)',
      'Alkanols ($1^\\circ, 2^\\circ, 3^\\circ$ oxidation & Lucas test; fermentation of palm wine; glycerol), Alkanals vs Alkanones (Fehling’s / Tollens’ tests)',
      'Alkanoic acids (oxalic, benzoic), Alkanoates (esters, saponification, soap vs detergent) & Amines ($1^\\circ, 2^\\circ, 3^\\circ$)',
      'Carbohydrates (glucose, fructose, sucrose, starch, cellulose), Proteins (Biuret, Millon’s, Ninhydrin, xanthoproteic) & Polymers (addition vs condensation, thermoplastic vs thermosetting)',
    ],
    objectives: [
      'Name, draw isomers (structural & cis/trans), and classify alkanes, alkenes, alkynes, aromatics, alkanols, carbonyls, acids, esters & amines',
      'Relate crude oil cracking/reforming to octane number and distinguish alkanes/alkenes/alkynes/alkanols/alkanals chemically',
      'Write esterification and saponification equations and contrast soaps vs detergents in hard water',
      'Identify chemical tests for sugars & proteins and classify natural/synthetic polymers (thermoplastic vs thermoset)',
    ],
    summary_notes:
      '**Complete Organic Tests, Cracking, Esterification & Polymers**\n' +
      '- **Hydrocarbon Tests**:\n' +
      '  - *Alkanes* ($C_nH_{2n+2}$): Saturated; substitution with $Cl_2$ in **UV light**; no effect on $Br_2$ water in dark.\n' +
      '  - *Alkenes* ($C_nH_{2n}$): Decolourize **bromine water (orange -> colourless)** and cold **acidified $KMnO_4$** (purple -> colourless); show **cis-trans geometric isomerism**.\n' +
      '  - *Terminal Alkynes* ($HC\\equiv CH$): From **$CaC_2 + 2H_2O$**; give **reddish-brown ppt** with ammoniacal $CuCl$ and **white ppt** with ammoniacal $AgNO_3$.\n' +
      '- **Petroleum**: **Cracking** breaks heavy alkanes into petrol + alkenes; **Reforming** converts straight chains into **branched/aromatic** hydrocarbons to raise **octane rating** (2,2,4-trimethylpentane = 100).\n' +
      '- **Alkanol & Carbonyl Tests**: $1^\\circ$ alkanol $\\xrightarrow{[O]}$ **alkanal** (reduces Tollens’ silver mirror & Fehling’s brick-red) $\\rightarrow$ **alkanoic acid**; $2^\\circ$ alkanol $\\xrightarrow{[O]}$ **alkanone** (no Fehling’s/Tollens’ reaction); $3^\\circ$ resists oxidation (Lucas test: immediate cloudiness).\n' +
      '- **Esters & Soaps**: $\\text{Acid} + \\text{Alkanol} \\xrightarrow{\\text{conc. } H_2SO_4} \\text{Ester} + H_2O$ (**sweet fruity smell**). **Saponification**: Fat/Oil $+\\ 3NaOH \\rightarrow \\text{Soap} + \\text{Glycerol}$. **Detergents** work in **hard water** (no scum!).\n' +
      '- **Polymers**: *Addition* (polythene, PVC, polystyrene, natural rubber vulcanized with **sulphur**); *Condensation* (**nylon** = polyamide, **Terylene** = polyester, proteins, starch). **Thermoplastics** (remould on heating: polythene/PVC) vs **Thermosets** (do not soften: **Bakelite, melamine**).',
    key_concepts: [
      'Terminal alkynes (ethyne) give red ppt with ammoniacal CuCl',
      'Branched/aromatic chains raise octane number; detergents work in hard water',
      'Alkanals reduce Fehling’s/Tollens’; Alkanones do NOT; Cond. polymers = Nylon/Terylene',
    ],
    exam_focus: '**Protein Tests**: Biuret -> Violet; Millon’s -> Brick-red ppt; Xanthoproteic (conc. $HNO_3$) -> Yellow turning orange with $NH_3$; Ninhydrin -> Deep purple.',
  },
  {
    topic_id: 'chm_17',
    subject_id: 'chemistry',
    topic_number: 17,
    module: 'Applied & Space Chemistry',
    title: 'Chemistry and Industry (Heavy vs Fine Chemicals & Biotechnology)',
    subtopics: [
      'Classification of chemical industries by raw materials & products (cement, glass, fertilizers, petrochemicals, metals, soaps/detergents)',
      'Heavy chemicals vs fine chemicals (production scale, purity & examples)',
      'Relevance of chemical industries to the Nigerian economy & siting factors',
      'Biotechnology in industrial manufacturing (fermentation, enzymes, bioethanol, pharmaceuticals)',
    ],
    objectives: [
      'Classify chemical industries by raw materials and end products',
      'Distinguish clearly between heavy chemicals ($H_2SO_4, NH_3, NaOH, HNO_3$) and fine chemicals (drugs, dyes, perfumes)',
      'Relate industrial chemical processes to biotechnology and economic relevance',
    ],
    summary_notes:
      '**Heavy vs Fine Chemicals & Nigerian Industrial Chemistry**\n' +
      '- **Heavy Chemicals**: Produced in **huge tonnage**, lower purity grade, foundational industrial reagents. Examples: **$H_2SO_4$ (most widely used!), $NH_3, NaOH, HNO_3, Cl_2, Na_2CO_3$, CaO, fertilizers (NPK, urea)**.\n' +
      '- **Fine Chemicals**: Produced in **small batches**, **very high purity**, high cost per kg. Examples: **pharmaceutical drugs, analytical reagents, dyes, perfumes, food additives/flavourings**.\n' +
      '- **Raw Materials**: Limestone ($CaCO_3$) + clay -> **Cement**; Silica sand + $Na_2CO_3 + CaCO_3$ -> **Soda-lime glass**; Brine ($NaCl$) -> **Chlor-alkali ($NaOH, Cl_2, H_2$)**.\n' +
      '- **Biotechnology**: Uses living cells (yeast, *Penicillium*, engineered bacteria) and **immobilized enzymes** for mild-temperature fermentation (ethanol from cassava/molasses, antibiotics, biogas from waste).',
    key_concepts: [
      'Heavy chemicals = high tonnage/moderate purity (H2SO4, NH3, NaOH)',
      'Fine chemicals = small quantity/very high purity (drugs, dyes, analytical reagents)',
      'Soda-lime glass = silica sand + Na2CO3 + CaCO3',
    ],
    exam_focus: '**Tetraoxosulphate(VI) acid ($H_2SO_4$)** is the single classic example of a heavy chemical whose annual consumption measures a nation’s industrial output.',
  },
  {
    topic_id: 'chm_18',
    subject_id: 'chemistry',
    topic_number: 18,
    module: 'Applied & Space Chemistry',
    title: 'Astronomical Chemistry (Solar System & Earth Spheres)',
    subtopics: [
      'Composition of the solar system & order of the planets from the Sun',
      'Smallest planet that is also the farthest from the Sun (and dwarf-planet context)',
      'Earth’s natural satellite (the Moon)',
      'Chemical composition of Earth’s spheres: Atmosphere, Hydrosphere & Lithosphere',
    ],
    objectives: [
      'State the composition of the solar system and list the planets in order from the Sun',
      'Identify Earth’s natural satellite (Moon) and the smallest, farthest planet in the JAMB syllabus framework',
      'Identify and describe the chemical segments of the Earth: atmosphere, hydrosphere, and lithosphere',
    ],
    summary_notes:
      '**Solar System Order & Chemistry of Earth’s Spheres**\n' +
      '- **Planets in Order from the Sun**: *Mercury, Venus, Earth, Mars* (**inner rocky/terrestrial planets** with silicate/iron cores), *Jupiter, Saturn, Uranus, Neptune* (**outer gas/ice giants** rich in $H_2, He, CH_4, NH_3$).\n' +
      '- **JAMB Syllabus Note on Farthest/Smallest**: Traditionally JAMB notes **Pluto** (now classified by IAU as a dwarf planet) as the smallest/farthest body in classic lists, while among the 8 major planets **Mercury** is smallest and **Neptune** is farthest — know both distinctions clearly!\n' +
      '- **Earth’s Natural Satellite**: **The Moon** (orbits Earth, lacks significant atmosphere/liquid water).\n' +
      '- **3 Chemical Spheres of the Earth**:\n' +
      '  - **Atmosphere** (gaseous envelope: ~78% $N_2$, 21% $O_2$, Ar, $CO_2$, $H_2O$).\n' +
      '  - **Hydrosphere** (liquid/frozen water: oceans, rivers, lakes, groundwater — ~71% of Earth’s surface, rich in dissolved $NaCl$).\n' +
      '  - **Lithosphere** (solid rocky crust & upper mantle: dominated by **oxygen (~46%)**, **silicon (~28%)**, **aluminium (~8%)**, iron, calcium — mainly silicate & aluminosilicate minerals).',
    key_concepts: [
      'Inner rocky planets (Mercury–Mars) vs Outer giants (Jupiter–Neptune)',
      'Earth spheres: Atmosphere (gas), Hydrosphere (water), Lithosphere (crust minerals)',
      'Most abundant elements in Earth’s crust (lithosphere): Oxygen > Silicon > Aluminium > Iron',
    ],
    exam_focus: 'Remember the top 3 elements by mass in Earth’s **lithosphere**: **Oxygen**, then **Silicon**, then **Aluminium** (most abundant metal in the crust!).',
  },
];
