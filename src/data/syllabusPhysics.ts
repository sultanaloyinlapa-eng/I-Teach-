import type { SyllabusTopic } from '../types';

export const PHYSICS_TOPICS: SyllabusTopic[] = [
  // MODULE 1: MEASUREMENTS & MECHANICS
  {
    topic_id: 'phy_01',
    subject_id: 'physics',
    topic_number: 1,
    module: 'Measurements & Mechanics',
    title: 'Measurements and Units (Dimensions, Instruments & Errors)',
    subtopics: [
      'Fundamental quantities & units: length (m), mass (kg), time (s), electric charge/current, temperature (K), luminous intensity (cd), amount of substance (mol)',
      'Derived units (weight, area, volume, force, speed, pressure, work, power)',
      'Measuring instruments: vernier caliper, metre rule, micrometer screw gauge, measuring cylinder, stopwatch & beam/chemical balance',
      'Dimensions of physical quantities & homogeneity of equations',
      'Limitations of measurements: accuracy/reading precision, error estimation, significant figures & standard form',
    ],
    objectives: [
      'Distinguish fundamental from derived physical quantities and deduce derived SI units',
      'Determine lengths, areas, volumes, mass, and time using vernier calipers, micrometer screw gauge, balances, and clocks',
      'Derive dimensions of physical quantities and test equation homogeneity',
      'Estimate measurement errors, apply significant-figure rules, and express values in standard form',
    ],
    summary_notes:
      '**Instruments, Reading Precision & Dimensional Analysis**\n' +
      '- **Reading Accuracy (Least Count)**:\n' +
      '  - *Metre rule*: $0.1\\text{ cm}$ ($1\\text{ mm}$).\n' +
      '  - *Vernier calipers*: $0.01\\text{ cm}$ ($0.1\\text{ mm}$) — Main scale + $(n \\times 0.01\\text{ cm})$.\n' +
      '  - *Micrometer screw gauge*: **$0.001\\text{ cm}$ ($0.01\\text{ mm}$)** — Sleeve + $(\\text{Thimble} \\times 0.01\\text{ mm})$, used for wire diameter/paper thickness!\n' +
      '- **Key Dimensions ($M, L, T$)**: Velocity $= LT^{-1}$; Acceleration $= LT^{-2}$; Force $= MLT^{-2}$; Work/Energy/Torque $= ML^2T^{-2}$; Power $= ML^2T^{-3}$; Pressure/Stress/Young’s Modulus $= ML^{-1}T^{-2}$; Momentum/Impulse $= MLT^{-1}$.\n' +
      '- **Note on JAMB #1**: JAMB explicitly lists *electric charge* alongside length, mass, time, temperature, luminous intensity, and amount of substance (in standard SI base quantities, *ampere* is the base unit for current, $1\\text{ C} = 1\\text{ A}\\cdot\\text{s}$).',
    key_concepts: [
      'Micrometer screw gauge precision = 0.01 mm (0.001 cm); Vernier = 0.1 mm (0.01 cm)',
      'Force = MLT^-2; Energy = ML^2T^-2; Pressure = ML^-1T^-2',
      'Equations are dimensionally valid ONLY if every added/equated term has identical dimensions',
    ],
    exam_focus: 'Always check **zero error** on vernier/micrometer readings and check whether an instrument reads in **mm** or **cm** before selecting options!',
  },
  {
    topic_id: 'phy_02',
    subject_id: 'physics',
    topic_number: 2,
    module: 'Measurements & Mechanics',
    title: 'Scalars and Vectors (2a: Components, Resultant & Relative Velocity)',
    subtopics: [
      'Definition & examples of scalar vs vector quantities',
      'Graphical & analytical addition of vectors (parallelogram & triangle laws)',
      'Resolution of vectors into two perpendicular directions ($F_x = F\\cos\\theta$, $F_y = F\\sin\\theta$)',
      'Relative velocity (river crossing, rain/wind velocity triangles)',
    ],
    objectives: [
      'Distinguish between scalar and vector quantities with authentic examples',
      'Determine the resultant magnitude and direction of two or more coplanar vectors',
      'Resolve forces/velocities into perpendicular components and solve relative velocity problems',
    ],
    summary_notes:
      '**Resolving Vectors, Resultants & Relative Motion**\n' +
      '- **Scalars (magnitude only)**: Mass, distance, speed, time, temperature, density, work, energy, power, electric potential, charge.\n' +
      '- **Vectors (magnitude + direction)**: Displacement, velocity, acceleration, force, weight, momentum, impulse, torque/moment, electric field, magnetic flux density.\n' +
      '- **Resultant of Two Vectors $P, Q$ at Angle $\\theta$**:\n' +
      '  $$R = \\sqrt{P^2 + Q^2 + 2PQ\\cos\\theta}$$\n' +
      '  Max resultant ($\\theta = 0^\\circ$) $= P + Q$; Min ($\\theta = 180^\\circ$) $= |P - Q|$; Right-angle ($\\theta = 90^\\circ$) $= \\sqrt{P^2 + Q^2}$, $\\tan\\alpha = Q/P$.\n' +
      '- **Perpendicular Resolution**: Component along angle side $= F\\cos\\theta$; opposite side $= F\\sin\\theta$.\n' +
      '- **Relative Velocity**: $v_{A/B} = v_A - v_B$ (same direction: subtract magnitudes; opposite directions: add magnitudes!).',
    key_concepts: [
      'Energy/Work/Speed/Potential = SCALAR; Momentum/Force/Impulse/Field = VECTOR',
      'Adjacent component uses cosθ; Opposite component uses sinθ',
      'Resultant of two forces lies strictly between $|P - Q|$ and $(P + Q)$',
    ],
    exam_focus: 'Pressure and Work are **scalars** even though Force is a vector—JAMB tests this trap constantly!',
  },
  {
    topic_id: 'phy_02b',
    subject_id: 'physics',
    topic_number: 3,
    module: 'Measurements & Mechanics',
    title: 'Position, Distance, Displacement & Reference Frames (2b)',
    subtopics: [
      'Concept of displacement vs distance along a specified direction',
      'Position and Cartesian $(x, y)$ coordinates & bearings using compass and protractor',
      'Frames of reference & plotting/interpreting experimental graphs',
      'Precision measurement with strings, metre rules, engineering calipers & micrometers',
    ],
    objectives: [
      'Distinguish distance travelled from net displacement and locate points using Cartesian coordinates and bearings',
      'Measure curved/straight lengths accurately using strings, rulers, calipers, and micrometers',
      'Plot physical graphs cleanly and deduce gradients and intercepts',
    ],
    summary_notes:
      '**Distance vs Displacement, Coordinates & Graph Inference**\n' +
      '- **Distance vs Displacement**: Distance is total path length scalar ($\\ge 0$); Displacement is straight-line vector from **start to finish** (e.g. completing one full circle of radius $r$: distance $= 2\\pi r$, displacement $= 0$!).\n' +
      '- **2D Coordinate & Compass Displacements**: Use Pythagoras $\\Delta s = \\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}$ and bearing $\\theta = \\arctan(\\text{East/North})$ clockwise from North.\n' +
      '- **Graph Analysis Skills**: Slope $= \\frac{\\Delta y}{\\Delta x}$ (pick two widely spaced points on the line of best fit—never two close plotted data points!); check both axis units before interpreting slope physical meaning.',
    key_concepts: [
      'Full round trip -> non-zero distance, ZERO net displacement',
      'Distance ≥ |Displacement| always',
      'Compass bearing is measured clockwise from North (000°–360°)',
    ],
    exam_focus: 'If a body moves $3\\text{ m}$ North, $4\\text{ m}$ East, distance $= 7\\text{ m}$ while displacement $= 5\\text{ m}$ at bearing $\\approx 053^\\circ$.',
  },
  {
    topic_id: 'phy_03',
    subject_id: 'physics',
    topic_number: 4,
    module: 'Measurements & Mechanics',
    title: 'Motion (Newton’s Laws, Linear, Projectiles, Circular & SHM)',
    subtopics: [
      'Types of motion (translational, oscillatory, rotational, spin, random) & types of force (contact vs force field)',
      'Newton’s laws of motion: inertia, $F = ma$, impulse-momentum ($Ft = m(v-u)$), area under $F-t$ graph, conservation of linear momentum',
      'Linear motion: SUVAT equations, motion under gravity, distance-time & velocity-time graphs, instantaneous velocity/acceleration',
      'Projectiles: time of flight ($T$), max height ($H$), horizontal range ($R$) from ground and height',
      'Circular motion ($v = r\\omega$, $a_c = v^2/r = r\\omega^2$, $F_c = mv^2/r$) & Simple Harmonic Motion (SHM, $T = 2\\pi\\sqrt{l/g}$, $T = 2\\pi\\sqrt{m/k}$, energy, resonance)',
    ],
    objectives: [
      'Classify motion types and field vs contact forces, and interpret displacement-time and velocity-time graphs',
      'Solve linear acceleration, vertical free-fall, Newton’s laws, impulse, and momentum conservation problems',
      'Calculate projectile time of flight, maximum height, and range ($R_{\\max}$ at $45^\\circ$)',
      'Compute angular velocity, centripetal force, SHM period/speed/energy, and identify resonance applications',
    ],
    summary_notes:
      '**All Kinematics, Momentum, Projectiles, Circular & SHM Formulas**\n' +
      '- **SUVAT & Graphs**: $v = u + at$, $s = ut + \\frac{1}{2}at^2$, $v^2 = u^2 + 2as$. On a **velocity-time graph**: **slope = acceleration**, **area under curve = displacement**.\n' +
      '- **Newton & Momentum**: $F = \\frac{\\Delta p}{\\Delta t} = ma$; Impulse $= Ft = mv - mu =$ area under $F\\text{–}t$ graph. Total momentum conserved: $m_1u_1 + m_2u_2 = (m_1+m_2)v$ (inelastic).\n' +
      '- **Projectiles (angle $\\theta$ to horizontal)**:\n' +
      '  $$T = \\frac{2u\\sin\\theta}{g}, \\quad H = \\frac{u^2\\sin^2\\theta}{2g}, \\quad R = \\frac{u^2\\sin 2\\theta}{g}$$\n' +
      '  *(Max range at **$45^\\circ$**; complementary angles e.g. $30^\\circ$ & $60^\\circ$ give the **same range**!)*\n' +
      '- **Circular & SHM**: $F_c = \\frac{mv^2}{r} = m\\omega^2 r$. In SHM, $a = -\\omega^2 x$, $v = \\omega\\sqrt{r^2 - x^2}$ (max speed $v_{\\max} = \\omega A$ at centre; max acceleration $a_{\\max} = \\omega^2 A$ at extremes). Pendulum period: $T = 2\\pi\\sqrt{\\frac{l}{g}}$ (independent of bob mass!).',
    key_concepts: [
      'v-t graph: Slope = acceleration, Area = displacement',
      'Projectile max range at 45°; same range for θ and (90° - θ)',
      'Simple pendulum period depends ONLY on length and g (NOT mass)',
    ],
    exam_focus: 'Remember: at the **maximum height** of a projectile, vertical velocity $v_y = 0$, NOT total velocity ($v_x = u\\cos\\theta$ remains constant!).',
    recommended_simulation: 'projectile_motion',
  },
  {
    topic_id: 'phy_04',
    subject_id: 'physics',
    topic_number: 5,
    module: 'Measurements & Mechanics',
    title: 'Gravitational Field',
    subtopics: [
      'Newton’s law of universal gravitation ($F = G m_1 m_2 / r^2$)',
      'Gravitational field intensity ($g = GM/r^2$) & potential ($V = -GM/r$)',
      'Conservative vs non-conservative fields; variation of $g$ over Earth’s surface',
      'Mass vs weight, escape velocity ($v_e = \\sqrt{2gR} = \\sqrt{2GM/R}$), parking orbit & weightlessness',
    ],
    objectives: [
      'Apply Newton’s law of universal gravitation to compute force, field strength, and gravitational potential',
      'Explain causes of variation of $g$ (latitude/Earth’s rotation, oblate shape, altitude/depth)',
      'Compute escape velocity and explain geostationary parking orbits and apparent weightlessness',
    ],
    summary_notes:
      '**Universal Gravitation, $g$ Variation & Escape Velocity**\n' +
      '- **Newton’s Law**: $F = \\frac{GMm}{r^2}$ ($G = 6.67 \\times 10^{-11}\\text{ N}\\cdot\\text{m}^2/\\text{kg}^2$). Field intensity $g = \\frac{F}{m} = \\frac{GM}{r^2}$. Inside/above Earth: if distance doubles ($2R$), $g$ drops to **$g/4$**!\n' +
      '- **Why $g$ Varies on Earth**: $g$ is slightly **smaller at the Equator** than at the Poles because (1) Earth bulges at the equator ($R_{\\text{eq}} > R_{\\text{pole}}$) and (2) Earth’s rotation requires outward centripetal acceleration.\n' +
      '- **Gravitational Potential**: $V = -\\frac{GM}{r}$ (negative because gravity is attractive and $V = 0$ at $\\infty$). Gravity is a **conservative field** (work done depends only on start and end points, NOT path; friction is non-conservative).\n' +
      '- **Escape Velocity & Orbits**:\n' +
      '  $$v_e = \\sqrt{2gR} = \\sqrt{\\frac{2GM}{R}} \\approx 11.2\\text{ km/s on Earth}$$\n' +
      '  Note: $v_e = \\sqrt{2} \\times v_{\\text{orbital}}$ and is **independent of rocket mass**! A **geostationary (parking) orbit** has period $= 24\\text{ hours}$ above the equator.',
    key_concepts: [
      'Doubling radial distance r reduces g to g/4 (inverse-square law)',
      'g at Poles > g at Equator; Mass is constant, Weight = mg varies',
      'Escape velocity $v_e = \\sqrt{2gR}$ is independent of the escaping object’s mass',
    ],
    exam_focus: 'Astronauts in orbit experience **weightlessness** NOT because $g = 0$ (gravity still acts!), but because both astronaut and spacecraft are in **continuous free fall** together.',
  },
  {
    topic_id: 'phy_05',
    subject_id: 'physics',
    topic_number: 6,
    module: 'Measurements & Mechanics',
    title: 'Equilibrium of Forces (Moments, Couples & Stability)',
    subtopics: [
      'Equilibrium of particles: coplanar forces, triangle & polygon of forces, Lami’s theorem',
      'Principle of moments ($\\sum M_{\\text{cw}} = \\sum M_{\\text{acw}}$) & moment of a couple (torque $= F \\times d$)',
      'Equilibrium of rigid bodies under parallel & non-parallel forces; resultant vs equilibrant',
      'Centre of gravity and stability (stable, unstable & neutral equilibria)',
    ],
    objectives: [
      'Apply triangle/polygon laws and Lami’s theorem ($P/\\sin\\alpha = Q/\\sin\\beta = R/\\sin\\gamma$) to particle equilibrium',
      'Use conditions of static equilibrium ($\\sum F_x = 0, \\sum F_y = 0, \\sum \\tau = 0$) on beams, ladders, and couples',
      'Distinguish stable, unstable, and neutral equilibrium by centre-of-gravity height changes',
    ],
    summary_notes:
      '**Equilibrium Conditions, Moments, Couples & Stability**\n' +
      '- **2 Conditions for Rigid Body Equilibrium**: (1) Net force $= 0$ ($\\sum F_{\\text{up}} = \\sum F_{\\text{down}}$, $\\sum F_{\\text{left}} = \\sum F_{\\text{right}}$); (2) Net moment about ANY point $= 0$ (Clockwise moments $=$ Anticlockwise moments).\n' +
      '- **Lami’s Theorem** (3 coplanar forces in equilibrium): $\\frac{F_1}{\\sin\\theta_1} = \\frac{F_2}{\\sin\\theta_2} = \\frac{F_3}{\\sin\\theta_3}$.\n' +
      '- **Couple (Torque)**: Two **equal, parallel, opposite** forces not sharing a line of action: $\\tau = F \\times d$ ($d =$ perpendicular distance between lines of action; produces pure rotation, net translational force $= 0$).\n' +
      '- **Equilibrant**: Equal in magnitude to the resultant, acting in the **exact opposite direction**.\n' +
      '- **3 Stability Types**: *Stable* (wide base, low CG; tilting **raises** CG — e.g. cone on flat base); *Unstable* (narrow base, high CG; tilting **lowers** CG — e.g. cone on tip); *Neutral* (CG height stays constant on rolling — e.g. sphere or cylinder on side).',
    key_concepts: [
      'Sum of upward forces = sum of downward forces AND clockwise = anticlockwise moments',
      'Moment of couple = one force × perpendicular separation between the two forces',
      'Equilibrant = negative of Resultant; Low CG + wide base = high stability',
    ],
    exam_focus: 'For a uniform metre rule of mass $M$, remember its **weight acts at the 50 cm mark**—always include the ruler’s own weight when taking moments about an off-centre pivot!',
  },
  {
    topic_id: 'phy_06',
    subject_id: 'physics',
    topic_number: 7,
    module: 'Measurements & Mechanics',
    title: 'Friction, Viscosity & Terminal Velocity',
    subtopics: [
      'Static vs dynamic (sliding) friction & coefficient of limiting friction ($\\mu = F_r / R = \\tan\\theta$)',
      'Advantages, disadvantages & methods of reducing friction (lubrication, ball bearings, streamlining)',
      'Viscosity in fluids, fluid friction vs solid friction & terminal velocity ($W = U + F_v$)',
      'Stoke’s law ($F = 6\\pi\\eta r v$) & applications',
    ],
    objectives: [
      'Distinguish static from dynamic friction and compute coefficient of limiting friction ($\\mu = F/R$)',
      'Compare ways of reducing friction and explain advantages/disadvantages in daily mechanics',
      'Explain viscosity, Stoke’s law, and force balance at terminal velocity ($W = U + F$)',
    ],
    summary_notes:
      '**Limiting Friction, Viscosity & Terminal Velocity**\n' +
      '- **Solid Friction**: Opposes relative motion; depends on **surface roughness** and **normal reaction $R$**, **independent of contact area** and sliding speed! Coefficient $\\mu = \\frac{F_{\\text{limiting}}}{R}$. On an inclined plane at limiting angle $\\theta$: $\\mu = \\tan\\theta$, sliding down acceleration $a = g(\\sin\\theta - \\mu\\cos\\theta)$.\n' +
      '- **Static > Dynamic**: Static friction $\\mu_s$ is slightly greater than kinetic/dynamic friction $\\mu_k$ (harder to start pushing a crate than to keep it moving).\n' +
      '- **Viscosity & Terminal Velocity**: Liquid viscosity **decreases** when heated (unlike gases where viscosity *increases* with temp!). For a sphere falling through viscous fluid:\n' +
      '  - At **terminal velocity** (acceleration $= 0$): **Weight = Upthrust + Viscous drag ($6\\pi\\eta r v_t$)**.\n' +
      '  - Larger denser spheres fall faster: $v_t \\propto r^2$.',
    key_concepts: [
      '$F = \\mu R$; on an inclined plane at angle of repose $\\theta$, $\\mu = \\tan\\theta$',
      'Solid friction is independent of surface area in contact',
      'At terminal velocity: net force = 0, so Weight = Upthrust + Stoke’s drag ($6\\pi\\eta r v$)',
    ],
    exam_focus: 'In a viscous-liquid velocity-time graph, velocity rises rapidly at first, curves over as drag grows, and turns **flat (horizontal)** once terminal velocity is reached.',
  },
  {
    topic_id: 'phy_07',
    subject_id: 'physics',
    topic_number: 8,
    module: 'Measurements & Mechanics',
    title: 'Work, Energy, Power & Energy in Society (Dams, Nuclear & Solar)',
    subtopics: [
      'Work ($W = Fs\\cos\\theta$), energy forms, conservation of energy & area under Force-distance graph',
      'Power ($P = W/t = Fv$) & mechanical efficiency',
      'Energy & society: renewable vs non-renewable sources, energy crisis, greenhouse effect & oil spillage',
      'Hydroelectric dams, nuclear energy & solar energy (solar collectors, photovoltaic cells, photoelectric work function $\\phi = hf_0$)',
    ],
    objectives: [
      'Calculate work done ($Fs\\cos\\theta$), kinetic/potential energy ($\\frac{1}{2}mv^2, mgh$), power ($Fv$), and area under $F-d$ graphs',
      'Distinguish renewable and non-renewable energy sources and evaluate environmental impacts (greenhouse effect, spillage)',
      'Explain energy conversions in hydroelectric dams, nuclear reactors, solar panels, and photovoltaic cells ($\\phi = hf_0$)',
    ],
    summary_notes:
      '**Mechanical Energy, Power & Societal Energy Systems**\n' +
      '- **Work & Energy**: $W = Fd\\cos\\theta$ ($0$ work if force is perpendicular to motion, e.g. centripetal force or carrying a load on level ground!). **Area under a Force–Distance graph = Work done**. $KE = \\frac{1}{2}mv^2 = \\frac{p^2}{2m}$; $PE = mgh$.\n' +
      '- **Power**: $P = \\frac{W}{t} = Fv$ (1 Watt $= 1\\text{ J/s}$, 1 hp $\\approx 746\\text{ W}$).\n' +
      '- **Hydroelectric Dams (e.g. Kainji, Shiroro)**: Gravitational PE of high water -> KE of falling water -> mechanical KE of turbine -> electrical energy in generator.\n' +
      '- **Solar & Photoelectric Link**: **Solar collectors** trap heat (water heaters); **Photovoltaic (solar) cells** convert sunlight directly into DC electricity; threshold energy / **work function** $\\phi = hf_0$ ($h = 6.63 \\times 10^{-34}\\text{ J}\\cdot\\text{s}$).\n' +
      '- **Renewable vs Non-Renewable**: *Renewable* (solar, hydro, wind, biomass/biogas, tidal, geothermal); *Non-renewable* (crude oil, coal, natural gas, uranium fission).',
    key_concepts: [
      'Area under F-d graph = Work; $P = Fv$; centripetal force does ZERO work',
      'Hydroelectric dam: Gravitational PE -> KE -> Electrical energy',
      'Renewable (solar, hydro, wind) vs Non-renewable (coal, petroleum, nuclear)',
    ],
    exam_focus: 'If kinetic energy is **$K = p^2 / (2m)$**, doubling an object’s speed increases $KE$ by **4 times** (not 2 times!).',
  },
  {
    topic_id: 'phy_08',
    subject_id: 'physics',
    topic_number: 9,
    module: 'Measurements & Mechanics',
    title: 'Simple Machines (MA, VR & Efficiency)',
    subtopics: [
      'Definition & types: levers (1st, 2nd, 3rd class), pulleys (block and tackle), inclined plane, wheel & axle, screw jack, gears',
      'Mechanical Advantage ($MA = L/E$), Velocity Ratio ($VR = d_E / d_L$) & Efficiency ($\\eta = \\frac{MA}{VR} \\times 100\\%$)',
      'Friction effects on $MA$, $VR$ & efficiency',
    ],
    objectives: [
      'Classify simple machines and determine Velocity Ratio (VR) purely from machine geometry',
      'Solve numerical problems involving Mechanical Advantage, Velocity Ratio, Effort, Load, and Efficiency',
    ],
    summary_notes:
      '**All Simple Machine Velocity Ratios & Efficiency Formula**\n' +
      '- **Universal Machine Equations**:\n' +
      '  $$MA = \\frac{\\text{Load}}{\\text{Effort}}, \\quad VR = \\frac{\\text{Distance moved by Effort}}{\\text{Distance moved by Load}}, \\quad \\text{Efficiency} = \\frac{MA}{VR} \\times 100\\%$$\n' +
      '  **Crucial Concept**: **VR depends ONLY on machine geometry** (never changes with friction!). **MA and Efficiency decrease** when friction or pulley-block weight wastes effort.\n' +
      '- **Quick VR Formulas**:\n' +
      '  - **Pulley block & tackle**: $VR =$ total number of pulleys (or string segments supporting lower block).\n' +
      '  - **Inclined plane** (angle $\\theta$, length $l$, height $h$): $VR = \\frac{l}{h} = \\frac{1}{\\sin\\theta}$.\n' +
      '  - **Screw jack** (pitch $p$, handle radius $r$): $VR = \\frac{2\\pi r}{p}$.\n' +
      '  - **Wheel & axle**: $VR = \\frac{R_{\\text{wheel}}}{r_{\\text{axle}}}$; **Gears**: $VR = \\frac{\\text{Teeth on driven wheel}}{\\text{Teeth on driving wheel}}$.',
    key_concepts: [
      'VR depends ONLY on geometry; Friction lowers MA and Efficiency (not VR)',
      'Inclined plane VR = 1/sinθ; Screw jack VR = 2πr / pitch',
      'Efficiency = (MA / VR) × 100% < 100% in real machines',
    ],
    exam_focus: 'For a screw jack of pitch $p = 0.5\\text{ cm}$ and tommy-bar length $r = 21\\text{ cm}$, compute $VR = 2\\pi(21)/0.5$ BEFORE finding $MA = \\eta \\times VR$.',
  },
  {
    topic_id: 'phy_09',
    subject_id: 'physics',
    topic_number: 10,
    module: 'Measurements & Mechanics',
    title: 'Elasticity (Hooke’s Law, Young’s Modulus & Elastic Energy)',
    subtopics: [
      'Hooke’s law ($F = ke$), elastic limit, yield point & breaking point on force-extension curves',
      'Tensile stress ($F/A$), tensile strain ($e/l$) & Young’s modulus ($E = \\text{Stress}/\\text{Strain}$)',
      'Spring balance for force measurement & springs in series/parallel',
      'Elastic potential energy stored in springs/wires & work done per unit volume ($\\frac{1}{2} \\text{stress} \\times \\text{strain}$)',
    ],
    objectives: [
      'Interpret force-extension curves (proportionality limit, elastic limit, yield point, breaking stress)',
      'Apply Hooke’s law ($F = ke$) and Young’s modulus ($E = Fl / Ae$) to wires and springs',
      'Calculate elastic potential energy ($W = \\frac{1}{2}Fe = \\frac{1}{2}ke^2$) and energy per unit volume',
    ],
    summary_notes:
      '**Hooke’s Law, Young’s Modulus & Strain Energy**\n' +
      '- **Hooke’s Law**: $F = ke$ (valid up to **proportionality limit**; beyond **elastic limit**, wire undergoes permanent plastic deformation!).\n' +
      '- **Young’s Modulus**:\n' +
      '  $$\\text{Stress} = \\frac{F}{A}\\ (\\text{N/m}^2), \\quad \\text{Strain} = \\frac{e}{l}\\ (\\text{no unit!}), \\quad E = \\frac{\\text{Stress}}{\\text{Strain}} = \\frac{Fl}{Ae}$$\n' +
      '- **Energy Stored (Area under $F\\text{–}e$ triangle)**:\n' +
      '  $$W = \\frac{1}{2}Fe = \\frac{1}{2}ke^2 = \\frac{F^2}{2k}, \\quad \\text{Energy per unit volume} = \\frac{1}{2} \\times \\text{Stress} \\times \\text{Strain}$$\n' +
      '- **Spring Combinations**: Parallel ($k_{\\text{eff}} = k_1 + k_2$, stiffer, smaller extension); Series ($\\frac{1}{k_{\\text{eff}}} = \\frac{1}{k_1} + \\frac{1}{k_2}$, extends more).',
    key_concepts: [
      'Work stored in stretched spring = ½Fe = ½ke² (NOT Fe!)',
      'Energy per unit volume = ½ × Stress × Strain',
      'Strain is dimensionless; Stress and Young’s modulus have units of Pascal (N/m²)',
    ],
    exam_focus: 'Watch extension traps: if total length rises from $10\\text{ cm}$ to $14\\text{ cm}$ with $2\\text{ N}$, extension $e = 4\\text{ cm}$ (NOT $14\\text{ cm}$!).',
  },
  {
    topic_id: 'phy_10',
    subject_id: 'physics',
    topic_number: 11,
    module: 'Measurements & Mechanics',
    title: 'Pressure (Atmospheric, Barometers, Liquids & Pascal’s Principle)',
    subtopics: [
      'Atmospheric pressure, SI unit ($\\text{Pa} = \\text{N/m}^2$) & variation with altitude',
      'Simple mercury barometer, aneroid barometer (altimeter) & U-tube manometer',
      'Pressure in liquids ($P = \\rho g h$)',
      'Transmission of pressure in fluids (Pascal’s principle) & hydraulic press/brakes',
    ],
    objectives: [
      'Convert pressure units ($\\text{Pa}$, $\\text{mmHg}$, $\\text{atm}$) and interpret barometers and U-tube manometers',
      'Use a barometer as an altimeter based on atmospheric pressure drop with height',
      'Solve fluid-depth pressure ($P = \\rho g h$) and Pascal hydraulic press ($F_1/A_1 = F_2/A_2$) problems',
    ],
    summary_notes:
      '**Liquid Pressure, Barometers, Manometers & Hydraulic Press**\n' +
      '- **Solid vs Liquid Pressure**: Solid $P = F/A$ (depends on contact area!). Liquid $P = \\rho g h$ (depends ONLY on density $\\rho$, $g$, and vertical depth $h$ — **independent of container shape or cross-section**!).\n' +
      '- **Atmospheric Pressure**: Standard $1\\text{ atm} = 760\\text{ mmHg} \\approx 1.013 \\times 10^5\\text{ Pa}$. Falls as altitude rises -> aneroid barometer acts as an **altimeter**.\n' +
      '- **U-tube Manometer**: Gas pressure $= P_{\\text{atm}} + \\rho g h$ (when open limb is higher) or $P_{\\text{atm}} - \\rho g h$ (when closed/gas limb is higher). Balancing two immiscible liquids: $\\rho_1 h_1 = \\rho_2 h_2$.\n' +
      '- **Pascal’s Principle (Hydraulic Lift / Car Brakes)**:\n' +
      '  $$\\frac{F_1}{A_1} = \\frac{F_2}{A_2} \\implies \\frac{F_1}{d_1^2} = \\frac{F_2}{d_2^2}$$\n' +
      '  Notice $A \\propto r^2 \\propto d^2$: doubling large piston radius multiplies output force by **4**!',
    key_concepts: [
      'Liquid pressure $P = \\rho g h$ depends on vertical depth, NOT vessel width',
      'Pascal’s hydraulic press: Force scales with $r^2$ ($F_2/F_1 = r_2^2 / r_1^2$)',
      '1 atm ≈ 76 cmHg ≈ 1.01 × 10^5 Pa; Pressure drops at high altitude',
    ],
    exam_focus: 'In hydraulic-press radius problems, don’t forget to **square** the ratio of diameters/radii ($d_2^2/d_1^2$)!',
  },
  {
    topic_id: 'phy_11',
    subject_id: 'physics',
    topic_number: 12,
    module: 'Measurements & Mechanics',
    title: 'Liquids At Rest (Density, Upthrust, Archimedes & Floatation)',
    subtopics: [
      'Determination of density of regular/irregular solids and liquids',
      'Relative density ($RD = \\rho_{\\text{sub}} / \\rho_{\\text{water}}$) via RD bottle & Archimedes',
      'Upthrust ($U = \\rho_{\\text{liq}} V_{\\text{sub}} g$) on an immersed body',
      'Archimedes’ principle, Law of floatation & applications (ships, submarines, balloons, hydrometers)',
    ],
    objectives: [
      'Determine density and relative density using RD bottles and weight-in-air vs weight-in-water methods',
      'Compute upthrust on totally or partially submerged bodies using Archimedes’ principle',
      'Apply the Law of Floatation ($W_{\\text{body}} = \\text{Weight of fluid displaced}$) to ships, icebergs & hydrometers',
    ],
    summary_notes:
      '**Archimedes’ Principle, Relative Density & Floatation**\n' +
      '- **Upthrust (Buoyancy)**: $U = W_{\\text{air}} - W_{\\text{fluid}} = \\rho_{\\text{fluid}} V_{\\text{submerged}} g$.\n' +
      '- **Relative Density (no unit!)**:\n' +
      '  $$RD = \\frac{\\text{Weight in air}}{\\text{Upthrust in water}} = \\frac{W_{\\text{air}}}{W_{\\text{air}} - W_{\\text{water}}}, \\quad RD_{\\text{liquid}} = \\frac{\\text{Upthrust in liquid}}{\\text{Upthrust in water}}$$\n' +
      '- **Law of Floatation**: A floating body displaces its **own total weight** of fluid ($\\rho_{\\text{body}} V_{\\text{total}} = \\rho_{\\text{fluid}} V_{\\text{submerged}}$).\n' +
      '  $$\\text{Fraction submerged} = \\frac{V_{\\text{sub}}}{V_{\\text{total}}} = \\frac{\\rho_{\\text{body}}}{\\rho_{\\text{fluid}}}$$\n' +
      '  *(e.g. Ice $\\rho = 0.9\\text{ g/cm}^3$ in water $\\rho = 1.0$ floats with **90% submerged** and 10% above surface!)*\n' +
      '- **Hydrometer**: Narrow neck increases sensitivity; **heavier liquids** make it float **higher** (so larger density numbers sit near the **bottom** of the stem!).',
    key_concepts: [
      'Upthrust = apparent loss in weight = weight of displaced fluid',
      'Fraction submerged = ρ_object / ρ_fluid',
      'Ships float higher in dense salty sea water than fresh river water (Plimsoll line)',
    ],
    exam_focus: 'Watch the classic **hydrometer** scale direction: higher density readings are at the **bottom** of the stem because the hydrometer sinks less in denser liquids!',
  },

  // MODULE 2: THERMAL PHYSICS
  {
    topic_id: 'phy_12',
    subject_id: 'physics',
    topic_number: 13,
    module: 'Thermal Physics',
    title: 'Temperature and Its Measurement',
    subtopics: [
      'Concept of temperature vs heat & thermometric properties',
      'Fixed points (ice point $0^\\circ\\text{C}$, steam point $100^\\circ\\text{C}$) & thermometer calibration',
      'Types of thermometers: liquid-in-glass (Hg vs alcohol), clinical, maximum-minimum, gas, resistance, thermocouple',
      'Temperature scales: Celsius, Kelvin ($T = \\theta + 273$) & Fahrenheit ($F = \\frac{9}{5}C + 32$)',
    ],
    objectives: [
      'Identify thermometric properties of mercury, gas, platinum resistance & thermocouple thermometers',
      'Calibrate an ungraduated thermometer and calculate temperature from resistance/length/pressure readings',
      'Compare mercury vs alcohol thermometers and convert across Celsius, Kelvin & Fahrenheit scales',
    ],
    summary_notes:
      '**Thermometers, Interpolation Calibration & Scale Conversions**\n' +
      '- **Thermometric Properties**: Liquid-in-glass (volume expansion of Hg/alcohol), Constant-volume gas (pressure of gas), Resistance thermometer (electrical resistance of platinum), Thermocouple (Seebeck EMF between two junctions at different $T$ — fast response!).\n' +
      '- **Clinical Thermometer**: Range **$35^\\circ\\text{C}–43^\\circ\\text{C}$** with a **constriction (kink)** to stop mercury falling back before reading (must NOT be sterilized in boiling water!).\n' +
      '- **Mercury vs Alcohol**: Mercury ($-39^\\circ\\text{C}$ to $357^\\circ\\text{C}$, good conductor, doesn’t wet glass); Alcohol (freezes at $-115^\\circ\\text{C}$ — best for **very cold Arctic regions**!).\n' +
      '- **Universal Calibration Formula**:\n' +
      '  $$\\theta = \\frac{X_\\theta - X_0}{X_{100} - X_0} \\times 100^\\circ\\text{C}$$\n' +
      '  *(Works for thread length $l$, resistance $R$, pressure $P$, or faulty thermometer scales!)*',
    key_concepts: [
      'Calibration interpolation: $\\theta = \\frac{X_\\theta - X_0}{X_{100} - X_0} \\times 100$',
      'Alcohol freezes at -115°C (Arctic); Mercury conducts fast & resists boiling up to 357°C',
      '$K = C + 273$; $\\Delta 1^\\circ\\text{C} = \\Delta 1\\text{ K}$ (temperature *differences* are equal!)',
    ],
    exam_focus: 'In **temperature differences** (like $Q = mc\\Delta\\theta$), $\\Delta\\theta$ in Celsius equals $\\Delta T$ in Kelvin—never add 273 to a temperature *difference*!',
  },
  {
    topic_id: 'phy_13',
    subject_id: 'physics',
    topic_number: 14,
    module: 'Thermal Physics',
    title: 'Quantity of Heat (Heat Capacity, Specific Heat & Mixtures)',
    subtopics: [
      'Heat as a form of energy; Heat Capacity ($C = mc$, $\\text{J/K}$) vs Specific Heat Capacity ($c$, $\\text{J/kg}\\cdot\\text{K}$)',
      'Method of mixtures & electrical method ($Pt = IVt = mc\\Delta\\theta$)',
      'Newton’s law of cooling (qualitative cooling curves & heat loss correction)',
    ],
    objectives: [
      'Differentiate heat capacity ($C$) from specific heat capacity ($c$) with proper SI units',
      'Solve calorimetry problems involving method of mixtures and electrical heating',
      'Explain why water ($4200\\text{ J/kg}\\cdot\\text{K}$) acts as an ideal coolant and apply Newton’s law of cooling',
    ],
    summary_notes:
      '**Calorimetry, Electrical Heating & Water’s High Specific Heat**\n' +
      '- **Heat Equations**: $Q = mc\\Delta\\theta = C\\Delta\\theta$. **Heat Capacity ($C = mc$, unit $\\text{J/K}$)** belongs to a *whole object*; **Specific Heat Capacity ($c$, unit $\\text{J/kg}\\cdot\\text{K}$)** is a *material property* ($c_{\\text{water}} = 4200\\text{ J/kg}\\cdot\\text{K}$).\n' +
      '- **Method of Mixtures**: $\\text{Heat lost by hot body} = \\text{Heat gained by water} + \\text{Heat gained by calorimeter}$:\n' +
      '  $$m_h c_h (\\theta_h - \\theta_f) = (m_w c_w + m_c c_c)(\\theta_f - \\theta_i)$$\n' +
      '- **Electrical Method**: $IVt = Pt = mc\\Delta\\theta$ (include heater power loss if stated). Water’s huge $c$ moderates coastal climates and cools car engines efficiently.\n' +
      '- **Newton’s Law of Cooling**: Rate of heat loss is proportional to excess temperature $(\\theta - \\theta_{\\text{room}})$ for small differences in steady draught.',
    key_concepts: [
      'Heat capacity C = mc (J/K) vs Specific heat capacity c (J/kg·K)',
      'Electrical calorimetry: $IVt = Pt = mc\\Delta\\theta$',
      'Waterfall energy drop: $mgh = mc\\Delta\\theta \\implies \\Delta\\theta = gh/c$ (mass cancels!)',
    ],
    exam_focus: 'In waterfall or bullet-stopping-heat questions, $m$ cancels out ($mgh = mc\\Delta\\theta$ or $\\frac{1}{2}mv^2 = mc\\Delta\\theta$)!',
  },
  {
    topic_id: 'phy_31',
    subject_id: 'physics',
    topic_number: 15,
    module: 'Thermal Physics',
    title: 'Change of State (Latent Heat, Evaporation & Boiling)',
    subtopics: [
      'Latent heat ($Q = mL$): specific latent heat of fusion ($L_f$) and vaporization ($L_v$)',
      'Cooling/heating plateaus & steam-vs-boiling-water scald energy',
      'Melting vs evaporation vs boiling (differences & factors affecting evaporation)',
      'Effect of pressure and dissolved impurities on melting and boiling points (pressure cooker, skating, salting)',
      'Applications in appliances (refrigerator & air conditioner cooling cycle)',
    ],
    objectives: [
      'Compute total heat across phase changes ($Q = mc\\Delta\\theta + mL$) during ice-water-steam transitions',
      'Differentiate evaporation from boiling and list factors boosting evaporation rate',
      'Predict effects of pressure and dissolved impurities on melting/freezing and boiling points',
    ],
    summary_notes:
      '**Latent Heat, Phase Plateaus & Pressure/Impurity Shifts**\n' +
      '- **Latent Heat Formula**: $Q = mL$ (temperature stays **constant** during phase change because energy breaks intermolecular bonds instead of raising average molecular KE!). $L_{f,\\text{ice}} \\approx 3.36 \\times 10^5\\text{ J/kg}$; $L_{v,\\text{steam}} \\approx 2.26 \\times 10^6\\text{ J/kg}$ (steam burns worse than $100^\\circ\\text{C}$ water!).\n' +
      '- **Evaporation vs Boiling**: Evaporation occurs at **all temperatures** from the **surface** only, causes **cooling** (sweating, clay pot); Boiling occurs at a **fixed temperature** throughout the **entire liquid**.\n' +
      '- **Effect of Pressure & Impurities**:\n' +
      '  - **Higher pressure** -> **raises boiling point** (*pressure cooker* cooks beans faster!), **lowers ice melting point** (*regelation*).\n' +
      '  - **Lower pressure** (high mountain) -> **lowers boiling point**.\n' +
      '  - **Dissolved impurities (salt)** -> **raise boiling point** & **lower freezing point**.',
    key_concepts: [
      'During melting/boiling, temperature stays CONSTANT while potential energy increases',
      'Higher pressure RAISES boiling point (pressure cooker) & LOWERS ice melting point',
      'Evaporation causes cooling because highest-KE molecules escape first',
    ],
    exam_focus: 'When mixing **ice at $0^\\circ\\text{C}$** with warm water, NEVER forget to include BOTH $m_{\\text{ice}} L_f$ (melting at $0^\\circ\\text{C}$) AND $m_{\\text{ice}} c_{\\text{water}} (\\theta_f - 0)$ (warming the melted water)!',
  },
  {
    topic_id: 'phy_15',
    subject_id: 'physics',
    topic_number: 16,
    module: 'Thermal Physics',
    title: 'Thermal Expansion (Solids, Liquids & Anomalous Water)',
    subtopics: [
      'Linear ($\\alpha$), area ($\\beta = 2\\alpha$) & cubic/volume ($\\gamma = 3\\alpha$) expansivities of solids',
      'Effects & engineering applications: bimetallic strips, railway gaps, sagging cables, iron rims',
      'Expansion of liquids: real vs apparent cubic expansivity ($\\gamma_r = \\gamma_a + \\gamma_g$)',
      'Anomalous expansion of water ($0^\\circ\\text{C}$ to $4^\\circ\\text{C}$) & biological survival of aquatic life',
    ],
    objectives: [
      'Compute linear, area, and volume thermal expansions and use $\\beta = 2\\alpha$, $\\gamma = 3\\alpha$',
      'Relate real and apparent expansivity of liquids in glass vessels ($\\gamma_r = \\gamma_a + 3\\alpha_{\\text{glass}}$)',
      'Explain applications (bimetallic thermostats, bridge rollers) and the anomalous expansion of water ($0^\\circ\\text{C}–4^\\circ\\text{C}$)',
    ],
    summary_notes:
      '**Expansivities ($\\alpha, 2\\alpha, 3\\alpha$) & Anomalous Expansion of Water**\n' +
      '- **Solid Expansion**:\n' +
      '  $$\\Delta L = \\alpha L_0 \\Delta\\theta, \\quad \\beta = 2\\alpha, \\quad \\gamma = 3\\alpha$$\n' +
      '  *(Bimetallic strip e.g. brass + invar bends toward the **lower-$\\alpha$ metal** on heating -> automatic electric iron/fire alarm thermostat).*\n' +
      '- **Liquid Apparent vs Real Expansivity**: Because the glass flask also expands when heated, observed expansion is smaller:\n' +
      '  $$\\gamma_{\\text{real}} = \\gamma_{\\text{apparent}} + \\gamma_{\\text{vessel}} \\quad (\\gamma_{\\text{vessel}} = 3\\alpha)$$\n' +
      '- **Anomalous Expansion of Water**: Between **$0^\\circ\\text{C}$ and $4^\\circ\\text{C}$**, water **contracts** when heated (and expands when cooled to $0^\\circ\\text{C}$!). Thus water has **minimum volume & MAXIMUM density at $4^\\circ\\text{C}$**, allowing fish to survive under frozen lake surfaces.',
    key_concepts: [
      '$\\beta = 2\\alpha$ and $\\gamma = 3\\alpha$; Real $\\gamma = $ Apparent $\\gamma + 3\\alpha_{\\text{container}}$',
      'Water has MAXIMUM density and MINIMUM volume at 4°C',
      'Bimetallic strip bends toward the metal with SMALLER α when heated',
    ],
    exam_focus: 'If a question gives linear expansivity of glass $\\alpha_g$, remember to multiply by **3** before adding to liquid apparent expansivity!',
  },
  {
    topic_id: 'phy_16',
    subject_id: 'physics',
    topic_number: 17,
    module: 'Thermal Physics',
    title: 'Gas Laws (Boyle, Charles, Pressure, Ideal & Van der Waals)',
    subtopics: [
      'Boyle’s law ($P_1V_1 = P_2V_2$, isothermal), Charles’ law ($V_1/T_1 = V_2/T_2$, isobaric) & Pressure law ($P_1/T_1 = P_2/T_2$, isochoric/volumetric)',
      'Absolute zero ($-273^\\circ\\text{C} = 0\\text{ K}$)',
      'General gas equation ($PV/T = \\text{constant}$) & Ideal gas equation ($PV = nRT$)',
      'Van der Waals equation for 1 mole of a real gas: $(P + a/V^2)(V - b) = RT$',
    ],
    objectives: [
      'Interpret isothermal, isobaric, and volumetric gas laws and deduce absolute zero graphically',
      'Solve numerical problems using Boyle, Charles, Pressure, General & Ideal Gas equations',
      'Interpret the correction terms $a/V^2$ (intermolecular attraction) and $b$ (excluded molecular volume) in the Van der Waals equation',
    ],
    summary_notes:
      '**Ideal Gas Laws & Van der Waals Real-Gas Corrections**\n' +
      '- **Three Fixed-Mass Laws**:\n' +
      '  - *Boyle (constant $T$, isothermal)*: $P \\propto 1/V \\implies P_1 V_1 = P_2 V_2$.\n' +
      '  - *Charles (constant $P$, isobaric)*: $V \\propto T(\\text{K}) \\implies V_1/T_1 = V_2/T_2$; extrapolates to zero volume at **$-273^\\circ\\text{C}$ (Absolute Zero)**.\n' +
      '  - *Pressure Law (constant $V$, volumetric)*: $P \\propto T(\\text{K}) \\implies P_1/T_1 = P_2/T_2$.\n' +
      '- **Combined & Ideal**: $\\frac{P_1V_1}{T_1} = \\frac{P_2V_2}{T_2}$ and $PV = nRT$ (ALWAYS Kelvin!).\n' +
      '- **Van der Waals Equation (1 mole)**:\n' +
      '  $$\\left(P + \\frac{a}{V^2}\\right)(V - b) = RT$$\n' +
      '  - **$a/V^2$** corrects for **intermolecular forces of attraction**.\n' +
      '  - **$b$** corrects for the **actual finite volume occupied by gas molecules** themselves.',
    key_concepts: [
      'Absolute zero (0 K = -273°C): theoretical zero volume/pressure & minimum molecular motion',
      'Van der Waals: "a" corrects intermolecular attraction; "b" corrects molecular volume',
      'Air bubble rising in a lake expands because water pressure drops toward surface (Boyle’s law)',
    ],
    exam_focus: 'Classic trapped-air-column or rising-bubble question: Total pressure at depth $h$ beneath water is $P_{\\text{atm}} + \\rho g h$ (e.g. $H_{\\text{atm}} \\approx 10\\text{ m}$ of water!).',
    recommended_simulation: 'ideal_gas_law',
  },
  {
    topic_id: 'phy_17',
    subject_id: 'physics',
    topic_number: 18,
    module: 'Thermal Physics',
    title: 'Vapours, Dew Point & Hygrometry',
    subtopics: [
      'Unsaturated vs saturated vapours & relationship between Saturated Vapour Pressure (S.V.P.) and boiling',
      'Determination of S.V.P. by the barometer tube method',
      'Formation of dew, mist, fog, cloud and rain',
      'Dew point, absolute humidity, Relative Humidity ($RH$) & wet-and-dry-bulb hygrometer',
    ],
    objectives: [
      'Distinguish saturated (pressure depends ONLY on temperature, NOT volume!) from unsaturated vapours',
      'Explain why a liquid boils when its S.V.P. equals external atmospheric pressure',
      'Compute Relative Humidity ($RH = \\frac{\\text{SVP at dew point}}{\\text{SVP at air temp}} \\times 100\\%$) and interpret wet/dry bulb hygrometers',
    ],
    summary_notes:
      '**Saturated Vapours, Boiling Condition & Relative Humidity**\n' +
      '- **Unsaturated vs Saturated Vapour**:\n' +
      '  - *Unsaturated vapour* obeys Boyle’s/Charles’ laws approximately.\n' +
      '  - **Saturated vapour** is in dynamic equilibrium with its liquid: **SVP does NOT obey Boyle’s law** (compressing a saturated vapour at constant temperature just condenses more vapour—pressure stays constant!). SVP rises rapidly with **temperature**.\n' +
      '- **Condition for Boiling**: A liquid boils when its **S.V.P. = External Atmospheric Pressure**.\n' +
      '- **Relative Humidity (RH)**:\n' +
      '  $$RH = \\frac{\\text{SVP at Dew Point}}{\\text{SVP at Room Temp}} \\times 100\\%$$\n' +
      '- **Wet & Dry Bulb Hygrometer**: *Large* temperature gap between dry and wet bulbs -> fast evaporation -> **LOW relative humidity** (dry Harmattan air). *Small/zero* gap -> **HIGH humidity** ($RH \\approx 100\\%$).',
    key_concepts: [
      'SVP depends ONLY on temperature (independent of container volume while liquid remains)',
      'Boiling occurs when SVP = external atmospheric pressure',
      'Larger wet-vs-dry bulb temperature difference = LOWER relative humidity',
    ],
    exam_focus: 'In a **mist/fog vs cloud** distinction: mist/fog form near the **ground**; **clouds** condense high in the upper troposphere; **dew** forms directly on cold leaves/surfaces.',
  },
  {
    topic_id: 'phy_18',
    subject_id: 'physics',
    topic_number: 19,
    module: 'Thermal Physics',
    title: 'Structure of Matter and Kinetic Theory',
    subtopics: [
      'Atoms, molecules, Brownian motion, diffusion & Law of Definite Proportions',
      'Surface tension, capillarity, adhesion, cohesion & angles of contact (mercury vs water in glass)',
      'Assumptions of Kinetic Theory of Gases ($P = \\frac{1}{3}\\rho \\overline{c^2}$)',
      'Explaining gas pressure, Boyle’s & Charles’ laws, melting, boiling, evaporation & cooling using kinetic theory',
    ],
    objectives: [
      'Explain Brownian motion, diffusion, surface tension, capillarity, cohesion, adhesion, and contact angles using molecular theory',
      'State kinetic theory assumptions and explain gas pressure, gas laws, and phase changes from molecular motion',
    ],
    summary_notes:
      '**Molecular Forces, Surface Tension, Capillarity & Kinetic Theory**\n' +
      '- **Cohesion vs Adhesion & Capillarity**:\n' +
      '  - **Water in glass**: **Adhesion > Cohesion** -> concave meniscus, **acute contact angle ($< 90^\\circ$)**, water **rises** up narrow capillary tubes ($h \\propto 1/r$).\n' +
      '  - **Mercury in glass**: **Cohesion > Adhesion** -> convex meniscus, **obtuse contact angle ($> 90^\\circ$)**, mercury is **depressed** below outside level.\n' +
      '- **Surface Tension ($\\gamma = F/L$, $\\text{N/m}$)**: Elastic skin effect letting insects walk on water & making drops spherical. Reduced by **soap/detergents, oil, camphor, and heating**.\n' +
      '- **Kinetic Theory Takeaways**: Average translational kinetic energy of gas molecules depends **ONLY on absolute temperature** ($KE_{\\text{avg}} = \\frac{3}{2}k_B T$); $v_{\\text{rms}} = \\sqrt{\\frac{3RT}{M}}$.',
    key_concepts: [
      'Water in glass: adhesion > cohesion (rises, concave); Mercury: cohesion > adhesion (depressed, convex)',
      'Soap/heat REDUCE surface tension of water',
      'Average molecular kinetic energy depends ONLY on Kelvin temperature',
    ],
    exam_focus: 'In narrow capillary tubes, rise height $h$ is **inversely proportional to tube radius $r$**: halving the tube diameter **doubles** the capillary rise!',
  },
  {
    topic_id: 'phy_19',
    subject_id: 'physics',
    topic_number: 20,
    module: 'Thermal Physics',
    title: 'Heat Transfer (Conduction, Convection, Radiation & Engines)',
    subtopics: [
      'Conduction ($\\frac{Q}{t} = kA\\frac{\\Delta\\theta}{l}$, temperature gradient, thermal conductivity & heat flux)',
      'Convection (land & sea breeze, ventilation, cooling systems)',
      'Radiation, surface nature (black vs polished/silvered), Leslie cube & **thermos/vacuum flask** parts',
      'Internal combustion engines, jet engines, rockets & advantages/disadvantages of electric engines over combustion engines',
    ],
    objectives: [
      'Differentiate conduction, convection, and radiation and solve problems on temperature gradient and heat flux',
      'Explain thermos flask heat-loss prevention, land/sea breezes, and surface radiation/absorption',
      'Compare operating principles of internal combustion, jet, rocket, and electric engines',
    ],
    summary_notes:
      '**Modes of Heat Transfer, Thermos Flask & Engines**\n' +
      '- **Conduction Formula**: $\\frac{Q}{t} = k A \\frac{\\theta_1 - \\theta_2}{L}$ ($\\frac{\\theta_1 - \\theta_2}{L} =$ temperature gradient in $\\text{K/m}$). Metals conduct fast because of **free mobile electrons** + lattice vibrations.\n' +
      '- **Convection**: Needs a **fluid** (liquid/gas) via density currents! **Sea breeze** (day: land heats faster -> warm air rises over land -> cool breeze from sea); **Land breeze** (night: sea stays warmer -> breeze from land to sea).\n' +
      '- **Radiation**: Needs **no medium** (travels through vacuum at speed of light as infrared EM waves). **Dull black** surfaces are the **best absorbers AND best emitters**; shiny silvered surfaces are poor absorbers/emitters (good reflectors).\n' +
      '- **Thermos Flask**: Vacuum stops **conduction & convection**; double **silvered walls** cut **radiation**; plastic/cork stopper cuts **convection/evaporation**.\n' +
      '- **Combustion vs Electric Engines**: Internal combustion (4-stroke petrol/diesel), Jet/Rocket (Newton’s 3rd Law action-reaction exhaust). **Electric motors** are quieter, higher efficiency (>85%), zero local exhaust emissions, lower maintenance, though limited by battery energy density & charging grid.',
    key_concepts: [
      'Vacuum flask stops conduction/convection (vacuum) & radiation (silvered walls)',
      'Sea breeze blows BY DAY (sea -> land); Land breeze blows BY NIGHT (land -> sea)',
      'Dull black = best absorber & best radiator; Shiny silver = best reflector',
    ],
    exam_focus: 'Remember why freezer compartments sit at the **top** of a fridge while heating elements sit at the **bottom** of a kettle: **convection currents**!',
  },

  // MODULE 3: WAVES & OPTICS
  {
    topic_id: 'phy_20',
    subject_id: 'physics',
    topic_number: 21,
    module: 'Waves & Optics',
    title: 'Waves (Production, Classification, Equations & Properties)',
    subtopics: [
      'Production & propagation; $v = f\\lambda$; phase difference ($\\Delta\\phi = \\frac{2\\pi x}{\\lambda}$), wave number ($k = 2\\pi/\\lambda$)',
      'Progressive wave equation $y = A\\sin\\frac{2\\pi}{\\lambda}(vt \\pm x) = A\\sin(\\omega t \\pm kx)$',
      'Classification: mechanical vs electromagnetic; transverse vs longitudinal; stationary vs progressive',
      'Wave properties: reflection, refraction, diffraction, polarization (proves transverse!), superposition/interference, beats ($f_{\\text{beat}} = |f_1 - f_2|$) & Doppler effect',
    ],
    objectives: [
      'Compute speed, frequency, wavelength, amplitude, phase difference, and wave number from progressive wave equations',
      'Distinguish mechanical/EM, transverse/longitudinal, and stationary/progressive waves',
      'Explain reflection, refraction, diffraction, interference, beats, Doppler effect, and plane polarization',
    ],
    summary_notes:
      '**Wave Equations, Polarization, Beats & Stationary Waves**\n' +
      '- **Progressive Wave Matching**: Compare any JAMB equation against:\n' +
      '  $$y = A\\sin\\left(\\frac{2\\pi}{\\lambda}(vt - x)\\right) = A\\sin\\left(2\\pi f t - \\frac{2\\pi x}{\\lambda}\\right)$$\n' +
      '  *Tip*: Read $A$ (coefficient in front), $\\omega = 2\\pi f$ (coefficient of $t$), $k = 2\\pi/\\lambda$ (coefficient of $x$), and wave speed $v = \\omega/k = f\\lambda$. Note: **$-x$ means moving $+x$ direction**; **$+x$ means moving $-x$ direction**!\n' +
      '- **Phase Difference**: $\\Delta\\phi = \\frac{2\\pi}{\\lambda} \\Delta x$ radians (in degrees: $\\frac{360^\\circ}{\\lambda}\\Delta x$).\n' +
      '- **ONLY Transverse Waves Can Be Polarized!** (Light, radio, string waves -> YES; **Sound waves -> longitudinal -> CANNOT be polarized!**).\n' +
      '- **Stationary Waves**: Distance between two successive **nodes** (or antinodes) $= \\mathbf{\\lambda/2}$; node to next antinode $= \\mathbf{\\lambda/4}$.\n' +
      '- **Beats**: $f_{\\text{beat}} = |f_1 - f_2|$ (used to tune musical instruments).',
    key_concepts: [
      'Match $y = A\\sin(\\omega t - kx)$ -> $f = \\omega/2\\pi$, $\\lambda = 2\\pi/k$, $v = \\omega/k$',
      'Polarization proves a wave is TRANSVERSE (sound cannot be polarized)',
      'Adjacent nodes = $\\lambda/2$; Node to antinode = $\\lambda/4$',
    ],
    exam_focus: 'During **refraction** from air into glass/shallow water, **frequency ($f$) NEVER changes**—speed and wavelength change together ($v_1/v_2 = \\lambda_1/\\lambda_2$)!',
    recommended_simulation: 'wave_motion',
  },
  {
    topic_id: 'phy_21',
    subject_id: 'physics',
    topic_number: 22,
    module: 'Waves & Optics',
    title: 'Propagation of Sound Waves (Medium, Speed, Echoes & Reverberation)',
    subtopics: [
      'Necessity of a material medium (bell-jar vacuum experiment)',
      'Speed of sound in solids ($\\approx 5000\\text{ m/s}$) > liquids ($\\approx 1500\\text{ m/s}$) > gases ($\\approx 330–340\\text{ m/s}$)',
      'Effect of temperature ($v \\propto \\sqrt{T}$), pressure (no effect at const. $T$) & wind/humidity on speed in air',
      'Reflection of sound: echoes ($v = 2d/t$), reverberation, sonar/depth sounding, bats & hall acoustics',
    ],
    objectives: [
      'Prove sound needs a material medium and compare speeds across solids, liquids, and gases',
      'Explain why temperature and humidity affect speed of sound in air whereas atmospheric pressure does not',
      'Solve numerical problems on echoes, two-cliff double echoes, and distinguish echo from reverberation',
    ],
    summary_notes:
      '**Speed of Sound, Echo Calculations & Reverberation**\n' +
      '- **Speed Order**: **Solids > Liquids > Gases** (particles closer together -> stronger restoring elasticity).\n' +
      '- **Factors in Air**:\n' +
      '  - **Temperature**: Higher temp increases speed ($v \\propto \\sqrt{T\\text{ (K)}}$).\n' +
      '  - **Pressure**: **NO effect** at constant temperature (because $P/\\rho$ stays constant for an ideal gas!).\n' +
      '  - **Humidity**: Moist air is slightly *less dense* than dry air -> sound travels slightly **faster**.\n' +
      '- **Echo Formula**: Sound travels **to the wall AND back** ($2d$):\n' +
      '  $$v = \\frac{2d}{t} \\implies d = \\frac{vt}{2}$$\n' +
      '  *(Clapping between two cliffs: $D = \\frac{v(t_1 + t_2)}{2}$!)*\n' +
      '- **Echo vs Reverberation**: **Echo** = distinct reflected sound arriving $> 0.1\\text{ s}$ later; **Reverberation** = persistent blending of multiple reflections in a hall (controlled using soft curtains, carpets & perforated acoustic panels).',
    key_concepts: [
      'Speed of sound: Solids > Liquids > Gases; Does NOT travel in vacuum',
      'Atmospheric pressure at constant temperature has ZERO effect on sound speed',
      'Echo distance formula uses 2d = v × t (there and back!)',
    ],
    exam_focus: 'If someone claps between two cliffs and hears echoes after $2\\text{ s}$ and $3\\text{ s}$, distance between cliffs $= \\frac{v(2+3)}{2}$, NOT $\\frac{v(3-2)}{2}$!',
  },
  {
    topic_id: 'phy_22',
    subject_id: 'physics',
    topic_number: 23,
    module: 'Waves & Optics',
    title: 'Characteristics of Sound Waves (Strings, Open/Closed Pipes & Resonance)',
    subtopics: [
      'Musical notes vs noise; pitch ($\\leftrightarrow f$), loudness ($\\leftrightarrow$ amplitude/intensity) & quality/timbre ($\\leftrightarrow$ harmonics/overtones)',
      'Vibrating stretched strings: $f_0 = \\frac{1}{2L}\\sqrt{\\frac{T}{\\mu}}$ ($\\mu = m/L$, sonometer)',
      'Closed organ pipes ($f_n = \\frac{nv}{4L}$, odd harmonics $1, 3, 5\\dots$) vs Open pipes ($f_n = \\frac{nv}{2L}$, all harmonics $1, 2, 3\\dots$)',
      'Acoustical resonance (tuning fork over resonance tube with end correction)',
    ],
    objectives: [
      'Match pitch, loudness, and quality/timbre to physical wave quantities (frequency, amplitude, overtones)',
      'Calculate fundamental frequency and overtones of stretched strings ($f_0 = \\frac{1}{2L}\\sqrt{T/\\mu}$)',
      'Determine resonant wavelengths and frequencies in closed and open air columns',
    ],
    summary_notes:
      '**Musical Notes, Strings ($T/\\mu$) & Open vs Closed Pipes**\n' +
      '- **3 Musical Characteristics**: **Pitch** $\\leftrightarrow$ *Frequency*; **Loudness/Intensity** $\\leftrightarrow$ *Amplitude²*; **Quality (Timbre)** $\\leftrightarrow$ *Overtones / Harmonics* (explains why a piano and flute sound different at the same pitch!).\n' +
      '- **Stretched String (Sonometer)**:\n' +
      '  $$f_0 = \\frac{1}{2L}\\sqrt{\\frac{T}{\\mu}}, \\quad \\mu = \\frac{\\text{mass}}{\\text{length}} \\implies f \\propto \\frac{1}{L},\\ \\sqrt{T},\\ \\frac{1}{\\sqrt{\\mu}}$$\n' +
      '  *(All harmonics exist: $f_0, 2f_0, 3f_0\\dots$)*\n' +
      '- **Air Columns in Pipes**:\n' +
      '  - **Closed Pipe** (1 closed end = node, 1 open = antinode): Fundamental $L = \\lambda/4 \\implies f_0 = \\frac{v}{4L}$. Produces **ODD harmonics ONLY** ($f_0, 3f_0, 5f_0$). First overtone $= 3f_0$!\n' +
      '  - **Open Pipe** (both ends open): Fundamental $L = \\lambda/2 \\implies f_0 = \\frac{v}{2L}$. Produces **ALL harmonics** ($f_0, 2f_0, 3f_0$). **End-correction shortcut** with two resonant lengths $l_1, l_2$ of same tuning fork: $\\lambda = 2(l_2 - l_1)$, $v = 2f(l_2 - l_1)$!',
    key_concepts: [
      'Pitch -> Frequency; Loudness -> Amplitude; Quality/Timbre -> Overtones',
      'Closed pipe: $f_0 = v/4L$ (ODD harmonics only: $f_0, 3f_0, 5f_0$)',
      'Open pipe: $f_0 = v/2L$ (ALL harmonics); String: $f_0 = \\frac{1}{2L}\\sqrt{T/\\mu}$',
    ],
    exam_focus: 'In a resonance tube, $\\lambda = 2(l_2 - l_1)$ eliminates unknown end correction $c$ immediately!',
  },
  {
    topic_id: 'phy_23',
    subject_id: 'physics',
    topic_number: 24,
    module: 'Waves & Optics',
    title: 'Light Energy, Shadows, Eclipses & Pinhole Camera',
    subtopics: [
      'Natural & artificial light sources; luminous vs non-luminous objects; transparent, translucent & opaque media',
      'Rectilinear propagation of light: speed ($c = 3 \\times 10^8\\text{ m/s}$), frequency & wavelength ($c = f\\lambda$)',
      'Formation of shadows (umbra & penumbra), solar eclipse (total & annular) & lunar eclipse',
      'The pinhole camera: image characteristics & magnification ($m = h_i/h_o = v/u$)',
    ],
    objectives: [
      'Compare luminous and non-luminous bodies and relate light speed, frequency, and wavelength ($c = f\\lambda$)',
      'Explain umbra, penumbra, solar, annular, and lunar eclipses using rectilinear propagation',
      'Calculate image size and magnification in a pinhole camera ($h_i / h_o = v / u$)',
    ],
    summary_notes:
      '**Rectilinear Propagation, Eclipses & Pinhole Camera**\n' +
      '- **Shadows & Eclipses (Earth–Moon–Sun)**:\n' +
      '  - *Point source*: crisp **umbra** only. *Extended source*: central dark **umbra** + outer partial **penumbra**.\n' +
      '  - **Solar Eclipse**: **Moon** is between Sun and Earth (new moon); **Annular** eclipse occurs when the Moon is far enough that its umbra cone misses Earth, leaving a bright ring.\n' +
      '  - **Lunar Eclipse**: **Earth** is between Sun and Moon (full moon).\n' +
      '- **Pinhole Camera**: Forms a **real, inverted** image. Magnification:\n' +
      '  $$m = \\frac{\\text{height of image}}{\\text{height of object}} = \\frac{\\text{camera length } (v)}{\\text{object distance } (u)}$$\n' +
      '  *(Widening the pinhole makes the image **brighter but blurred** because overlapping circles of light form!)*',
    key_concepts: [
      'Solar eclipse: Sun — Moon — Earth; Lunar eclipse: Sun — Earth — Moon',
      'Pinhole image is real & inverted; $h_i / h_o = v / u$',
      'Wider pinhole = brighter + blurred; Smaller pinhole = sharper + dimmer',
    ],
    exam_focus: 'Double-check **pinhole** vs **lens** questions: a pinhole has NO focal length—magnification is strictly $v/u$!',
  },
  {
    topic_id: 'phy_24',
    subject_id: 'physics',
    topic_number: 25,
    module: 'Waves & Optics',
    title: 'Reflection of Light at Plane and Curved Surfaces',
    subtopics: [
      'Laws of reflection & applications (periscope, kaleidoscope, sextant)',
      'Plane mirrors: lateral inversion, minimum mirror length ($h/2$), mirror rotation ($2\\theta$ ray shift), inclined mirrors ($n = 360/\\theta - 1$)',
      'Concave & convex mirrors: ray diagrams, real/virtual images & uses (shaving/dentist, car wing mirrors)',
      'Mirror formula ($\\frac{1}{f} = \\frac{1}{u} + \\frac{1}{v}$, $f = r/2$) & linear/angular magnification ($m = v/u$)',
    ],
    objectives: [
      'Apply laws of reflection to rotated mirrors, inclined mirrors ($n = \\frac{360^\\circ}{\\theta} - 1$), periscopes, kaleidoscopes & sextants',
      'Trace ray diagrams for plane, concave, and convex mirrors across all object positions',
      'Solve numerical problems using $\\frac{1}{f} = \\frac{1}{u} + \\frac{1}{v}$ and Real-Is-Positive sign convention',
    ],
    summary_notes:
      '**Plane Mirror Tricks & Curved Mirror Formula**\n' +
      '- **Plane Mirror Rules**:\n' +
      '  - Rotating a mirror by angle $\\theta$ rotates the reflected ray by **$2\\theta$**.\n' +
      '  - Two mirrors inclined at $\\theta$: number of images $n = \\frac{360^\\circ}{\\theta} - 1$ (if $\\theta = 90^\\circ$, $n = 3$; parallel $\\theta = 0^\\circ \\implies \\infty$!).\n' +
      '  - Minimum plane mirror height to see full body $= \\frac{1}{2} \\times \\text{person’s height}$.\n' +
      '- **Curved Mirror Equation (Real-Is-Positive Convention)**:\n' +
      '  $$\\frac{1}{f} = \\frac{1}{u} + \\frac{1}{v}, \\quad m = \\frac{v}{u} = \\frac{f}{u-f}$$\n' +
      '  - **Concave mirror**: **$f > 0$**; gives real inverted images EXCEPT when object is inside $f$ ($u < f$), giving **virtual, upright, magnified** (dentist/shaving mirror).\n' +
      '  - **Convex mirror**: **$f < 0$**, $v < 0$ always -> **always virtual, upright, diminished** (wide field of view for **car driving mirrors**!).',
    key_concepts: [
      'Rotating mirror by θ turns reflected ray by 2θ; Inclined mirrors: $n = 360/\\theta - 1$',
      'Concave mirror $f > 0$; Convex mirror $f < 0$ (always upright & diminished)',
      'Magnification $m = v/u$; for virtual image $v$ is negative',
    ],
    exam_focus: 'If a concave mirror forms a **magnified upright (virtual)** image $2\\times$ as tall, then $v = -2u$ in $\\frac{1}{f} = \\frac{1}{u} + \\frac{1}{v}$!',
  },
  {
    topic_id: 'phy_25',
    subject_id: 'physics',
    topic_number: 26,
    module: 'Waves & Optics',
    title: 'Refraction Through Plane/Curved Surfaces, Prisms & Lenses',
    subtopics: [
      'Laws of refraction, Snell’s law ($n = \\frac{\\sin i}{\\sin r} = \\frac{c_{\\text{vac}}}{v_{\\text{med}}}$), real & apparent depth ($n = \\frac{\\text{Real}}{\\text{Apparent}}$), lateral displacement',
      'Critical angle ($\\sin C = 1/n$) & Total Internal Reflection (mirage, optical fibre, periscope, prism binoculars)',
      'Glass Prism minimum deviation formula: $n = \\frac{\\sin[(A + D_m)/2]}{\\sin(A/2)}$ & ray tracing',
      'Converging & diverging lenses: lens formula ($\\frac{1}{f} = \\frac{1}{u} + \\frac{1}{v}$), Newton’s formula ($f^2 = ab$) & magnification',
    ],
    objectives: [
      'Compute refractive index via Snell’s law, wave velocities, real/apparent depth, and critical angle ($\\sin C = 1/n$)',
      'Apply total internal reflection to mirages, optical fibres, and totally reflecting prisms',
      'Calculate prism refractive index from minimum deviation and solve thin-lens / Newton ($f^2 = ab$) numericals',
    ],
    summary_notes:
      '**Snell’s Law, Total Internal Reflection, Prisms & Thin Lenses**\n' +
      '- **4 Equivalent Forms of Refractive Index ($n$)**:\n' +
      '  $$n = \\frac{\\sin i}{\\sin r} = \\frac{v_{\\text{air}}}{v_{\\text{med}}} = \\frac{\\lambda_{\\text{air}}}{\\lambda_{\\text{med}}} = \\frac{\\text{Real depth}}{\\text{Apparent depth}} = \\frac{1}{\\sin C}$$\n' +
      '  *(Apparent shift/displacement $= d_{\\text{real}}(1 - 1/n)$)*.\n' +
      '- **2 Conditions for Total Internal Reflection (TIR)**: (1) Light travels from **optically DENSER to LESS DENSE** medium (e.g. glass/water -> air); (2) Angle of incidence $i > \\text{Critical angle } C$.\n' +
      '- **Triangular Glass Prism**: $D = (i_1 + i_2) - A$; at minimum deviation ($D_m$): $i_1 = i_2$, $r_1 = r_2 = A/2$, and:\n' +
      '  $$n = \\frac{\\sin\\left(\\frac{A + D_m}{2}\\right)}{\\sin\\left(\\frac{A}{2}\\right)}$$\n' +
      '- **Thin Lenses**: **Convex (converging) $f > 0$**; **Concave (diverging) $f < 0$**. Newton’s lens form: $f^2 = xy$ (where $x, y$ are distances from principal foci!).',
    key_concepts: [
      'TIR requires dense -> rare medium AND $i > C$ where $\\sin C = 1/n$',
      '$n = \\text{Real depth} / \\text{Apparent depth}$; $n_{\\text{prism}} = \\sin[(A+D)/2]/\\sin(A/2)$',
      'Converging lens $f > 0$; Diverging lens $f < 0$ (always virtual & diminished)',
    ],
    exam_focus: 'For a real object and screen separated by $D$, moving a convex lens between two sharp positions $d$ apart gives $f = \\frac{D^2 - d^2}{4D}$!',
    recommended_simulation: 'optics_lens',
  },
  {
    topic_id: 'phy_26',
    subject_id: 'physics',
    topic_number: 27,
    module: 'Waves & Optics',
    title: 'Optical Instruments & Human Eye Defects',
    subtopics: [
      'General principles & ray setups of compound microscope, astronomical telescope, slide projector, camera & human eye',
      'Power of a lens ($P = 1/f_{\\text{metres}}$, in Dioptres D) & angular magnification',
      'Near point ($25\\text{ cm}$) & far point ($\\infty$) of the normal eye; accommodation',
      'Eye defects (myopia/short-sightedness, hypermetropia/long-sightedness, presbyopia, astigmatism) & corrective lens calculations',
    ],
    objectives: [
      'Compare parts of the human eye (retina, iris, pupil, lens) with the photographic camera (film, diaphragm, aperture, lens)',
      'Calculate lens power in dioptres ($P = 100 / f_{\\text{cm}}$) and angular magnification of telescopes ($f_o / f_e$) & microscopes',
      'Diagnose myopia, hypermetropia, presbyopia & astigmatism and compute corrective lens focal length/power',
    ],
    summary_notes:
      '**Optical Instruments, Dioptres & Eye Defect Calculations**\n' +
      '- **Eye vs Camera**: Retina $\\leftrightarrow$ Film/Sensor; Iris $\\leftrightarrow$ Diaphragm; Pupil $\\leftrightarrow$ Aperture; Ciliary muscles change **focal length** (accommodation), while camera moves the **lens distance $v$**.\n' +
      '- **Power of a Lens**: $P = \\frac{1}{f(\\text{m})} = \\frac{100}{f(\\text{cm})}$ **Dioptres (D)** (+ for convex, − for concave).\n' +
      '- **Telescope & Microscope (Normal Adjustment)**:\n' +
      '  - **Astronomical Telescope**: $f_o > f_e$; Magnification $M = f_o / f_e$; Tube length $L = f_o + f_e$.\n' +
      '  - **Compound Microscope**: Objective has short $f_o$, forms real magnified image inside $f_e$ of eyepiece -> overall final image is **virtual, magnified & inverted**.\n' +
      '- **Fixing Eye Defects**:\n' +
      '  - **Myopia (Short-sight)**: Cannot see far -> put object at $u = \\infty$, form virtual image at $v = -\\text{far point}$ -> gives **negative $f$** (**concave/diverging lens**).\n' +
      '  - **Hypermetropia (Long-sight)**: Cannot read at $25\\text{ cm}$ -> put $u = 25\\text{ cm}$, form virtual image at $v = -\\text{near point}$ -> gives **positive $f$** (**convex/converging lens**).\n' +
      '  - **Astigmatism** -> *Cylindrical lens*; **Presbyopia** -> *Bifocal lens*.',
    key_concepts: [
      'Telescope (normal adjustment): M = fo / fe, separation L = fo + fe',
      'Power in Dioptres = 1 / f(m); Myopia uses concave (-); Hypermetropia uses convex (+)',
      'Astigmatism -> cylindrical lens; Presbyopia -> bifocal',
    ],
    exam_focus: 'To calculate corrective lens focal length for myopia with far point $100\\text{ cm}$, simply set $u = \\infty, v = -100\\text{ cm} \\implies f = -100\\text{ cm} = -1\\text{ D}$!',
  },
  {
    topic_id: 'phy_27',
    subject_id: 'physics',
    topic_number: 28,
    module: 'Waves & Optics',
    title: 'Dispersion of Light, Colours & Electromagnetic Spectrum',
    subtopics: [
      'Dispersion of white light by a triangular prism (ROYGBIV) & production of a pure spectrum',
      'Colour mixing: additive (RGB light -> white, yellow, cyan, magenta) vs subtractive (pigments/paints)',
      'Colour of objects under coloured lights & colour filters; rainbow formation',
      'Electromagnetic spectrum: radio, microwave, infrared, visible, UV, X-ray, gamma (sources, detection & uses) & monochromatic light',
    ],
    objectives: [
      'Explain dispersion (red refracts/deviates least, violet most) and the two-prism setup for a pure spectrum',
      'Predict colour outcomes under additive light mixing, colour filters, and pigmented objects',
      'Order the electromagnetic spectrum by wavelength/frequency/energy and state sources, detectors & uses',
    ],
    summary_notes:
      '**Dispersion, Colour Appearance & Electromagnetic Spectrum**\n' +
      '- **Dispersion**: White light splits into **R-O-Y-G-B-I-V** because glass refractive index varies with wavelength: **Red** has longest $\\lambda$, highest speed in glass, so **deviates LEAST**; **Violet** has shortest $\\lambda$, slowest speed in glass, **deviates MOST**.\n' +
      '- **Primary Light Colours (Additive)**: **Red + Green + Blue = White**. Secondary pairs: $R + G = \\text{Yellow}$, $G + B = \\text{Cyan}$, $R + B = \\text{Magenta}$. Complementary pairs add to white (e.g. Yellow + Blue = White).\n' +
      '- **Object Appearance**: An object reflects ONLY its own colour(s) and absorbs all others! *Example*: A **yellow** shirt (reflects $R + G$) viewed under **blue** light absorbs blue and looks **BLACK**! A pure green filter transmits ONLY green.\n' +
      '- **EM Spectrum (Decreasing $\\lambda$, Increasing $f$ & Photon Energy)**: **Radio $\\rightarrow$ Microwave $\\rightarrow$ Infrared $\\rightarrow$ Visible $\\rightarrow$ Ultraviolet $\\rightarrow$ X-rays $\\rightarrow$ Gamma rays**. All travel at $c = 3 \\times 10^8\\text{ m/s}$ in vacuum and are **transverse**.',
    key_concepts: [
      'Red deviates LEAST (longest λ); Violet deviates MOST (shortest λ)',
      'Additive light primaries = Red, Green, Blue -> White; Object reflects its own colour only',
      'EM order (long λ -> short λ): Radio, Microwave, IR, Visible, UV, X-ray, Gamma',
    ],
    exam_focus: 'Wait for the classic colour trap: **Blue + Yellow LIGHT** makes **White**, whereas **Blue + Yellow PAINT (subtractive)** makes **Green**!',
  },

  // MODULE 4: ELECTRICITY & MAGNETISM
  {
    topic_id: 'phy_28',
    subject_id: 'physics',
    topic_number: 29,
    module: 'Electricity & Magnetism',
    title: 'Electrostatics (Charges, Coulomb’s Law, Field & Potential)',
    subtopics: [
      'Positive & negative charges; charging by friction, contact & electrostatic induction',
      'Gold-leaf electroscope uses & charge distribution on sharp points (lightning conductors)',
      'Coulomb’s inverse square law: $F = \\frac{k q_1 q_2}{r^2}$ ($k = \\frac{1}{4\\pi\\varepsilon_0} \\approx 9 \\times 10^9$)',
      'Electric field intensity ($E = F/q = kQ/r^2$), electric flux patterns, electric potential ($V = kQ/r$) & work done ($W = qV$)',
    ],
    objectives: [
      'Explain charging by friction, contact, and induction (using a gold-leaf electroscope) and lightning arresters',
      'Calculate electrostatic force, electric field intensity, electric potential, and work done moving charges',
      'Sketch electric field line patterns for isolated, like, unlike, and parallel-plate charges',
    ],
    summary_notes:
      '**Coulomb’s Law, Field Intensity, Potential & Electroscope**\n' +
      '- **4 Key Electrostatic Equations ($k = \\frac{1}{4\\pi\\varepsilon_0} = 9 \\times 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2$)**:\n' +
      '  $$F = \\frac{k q_1 q_2}{r^2}, \\quad E = \\frac{F}{q} = \\frac{kQ}{r^2} = \\frac{V}{d}, \\quad V = \\frac{kQ}{r}, \\quad W = q\\Delta V$$\n' +
      '  *Watch the denominator*: **$F$ & $E$** have **$r^2$** (vectors!), whereas **Potential $V$** has **$r$** (scalar!).\n' +
      '- **Gold-Leaf Electroscope**: Only **divergence increase** definitively proves a test object carries the **same charge** as the electroscope (collapse can be caused by either opposite charge OR an uncharged conductor!).\n' +
      '- **Sharp Points (Corona Discharge)**: Charge density ($\\sigma = Q/A$) is highest at **sharp points**, ionizing surrounding air—the basis of **lightning conductors**.',
    key_concepts: [
      '$E = V/d = kQ/r^2$ (vector); $V = kQ/r$ (scalar); Work $W = qV$',
      'Only INCREASED leaf divergence proves identical charge sign on electroscope',
      'Inside a hollow charged conductor: E = 0, Potential V is constant',
    ],
    exam_focus: 'Parallel plates $2\\text{ cm}$ apart at $100\\text{ V}$ produce uniform field $E = V/d = 100 / 0.02 = 5000\\text{ V/m}$!',
  },
  {
    topic_id: 'phy_29',
    subject_id: 'physics',
    topic_number: 30,
    module: 'Electricity & Magnetism',
    title: 'Capacitors (Parallel Plate, Networks & Energy Stored)',
    subtopics: [
      'Types, functions & definition of capacitance ($C = Q/V$, unit Farad F)',
      'Parallel plate capacitor factors: $C = \\frac{\\varepsilon A}{d} = \\frac{\\varepsilon_r \\varepsilon_0 A}{d}$',
      'Capacitors in series ($\\frac{1}{C_T} = \\frac{1}{C_1} + \\frac{1}{C_2}$) vs parallel ($C_T = C_1 + C_2$)',
      'Energy stored in a capacitor: $W = \\frac{1}{2}QV = \\frac{1}{2}CV^2 = \\frac{Q^2}{2C}$',
    ],
    objectives: [
      'Calculate capacitance and dielectric/area/separation effects using $C = \\varepsilon A / d$',
      'Compute equivalent capacitance, charge, and voltage across series and parallel capacitor networks',
      'Calculate energy stored in capacitors ($\\frac{1}{2}CV^2$, $\\frac{1}{2}QV$, $\\frac{Q^2}{2C}$)',
    ],
    summary_notes:
      '**Capacitors: Opposite of Resistors!**\n' +
      '- **Parallel Plate Factors**: $C = \\frac{\\varepsilon A}{d}$. Inserting a **dielectric** ($\\varepsilon_r > 1$), increasing overlap **area $A$**, or **decreasing separation $d$** increases capacitance.\n' +
      '- **Combining Capacitors (EXACT OPPOSITE of Resistors!)**:\n' +
      '  - **Parallel**: Same voltage $V$; **add directly** ($C_T = C_1 + C_2 + C_3$).\n' +
      '  - **Series**: Same charge $Q$; **reciprocal add** ($\\frac{1}{C_T} = \\frac{1}{C_1} + \\frac{1}{C_2}$).\n' +
      '- **Energy Stored**: $W = \\frac{1}{2}QV = \\frac{1}{2}CV^2 = \\frac{Q^2}{2C}$.',
    key_concepts: [
      'Parallel capacitors ADD directly ($C_1 + C_2$); Series capacitors add reciprocally',
      'Higher dielectric constant & larger area INCREASE C; larger gap d DECREASES C',
      'Energy stored $W = \\frac{1}{2}CV^2 = \\frac{1}{2}QV$ (note the ½ factor!)',
    ],
    exam_focus: 'Do NOT forget that capacitor series/parallel formulas are the **inverse** of resistor formulas—this trips up candidates under exam time pressure!',
  },
  {
    topic_id: 'phy_30',
    subject_id: 'physics',
    topic_number: 31,
    module: 'Electricity & Magnetism',
    title: 'Electric Cells (Primary, Secondary & Cell Combinations)',
    subtopics: [
      'Simple voltaic cell and its two defects (local action & polarization) + corrections',
      'Primary cells: Daniell cell, Leclanché cell (wet & dry), Mercury-cadmium, solar cell',
      'Secondary accumulators: Lead-acid accumulator vs Nickel-Iron (Nife) & Lithium-ion + maintenance',
      'Arrangement of cells in series & parallel; cell efficiency ($\\eta = \\frac{V}{E} = \\frac{R}{R+r}$)',
    ],
    objectives: [
      'Identify defects of simple voltaic cells (polarization, local action) and their exact remedies',
      'Compare primary cells with secondary accumulators (lead-acid vs Nife vs lithium-ion) & maintenance practices',
      'Solve problems with cells in series/parallel and compute cell efficiency',
    ],
    summary_notes:
      '**Voltaic Defects, Primary vs Secondary Cells & Combinations**\n' +
      '- **Simple Voltaic Cell Defects**:\n' +
      '  - **Polarization** (hydrogen bubbles coat copper anode, raising internal resistance) -> Fixed by **depolarizer** ($MnO_2$ in Leclanché, $CuSO_4$ in Daniell).\n' +
      '  - **Local Action** (impurities in zinc rod cause continuous bubbling even when open) -> Fixed by **amalgamating** the zinc with mercury.\n' +
      '- **Primary vs Secondary**: Primary cells (Leclanché $1.5\\text{ V}$, Daniell $1.1\\text{ V}$) are **non-rechargeable**; Secondary cells (**Lead-acid accumulator** $2.0\\text{ V}$ per cell, $H_2SO_4$ electrolyte, very low internal resistance; **Nife**, **Lithium-ion**) are **rechargeable**.\n' +
      '- **Cell Arrangements**:\n' +
      '  - $n$ identical cells in **series**: $E_{\\text{total}} = nE$, $r_{\\text{total}} = nr$.\n' +
      '  - $n$ identical cells in **parallel**: $E_{\\text{total}} = E$, $r_{\\text{total}} = r/n$ (**lasts longer, gives higher current if $r > R$!**).\n' +
      '- **Cell Efficiency**: $\\eta = \\frac{\\text{Terminal p.d.}}{\\text{EMF}} = \\frac{V}{E} = \\frac{R}{R + r}$.',
    key_concepts: [
      'Polarization (H2 gas) -> MnO2 depolarizer; Local action (zinc impurities) -> Amalgamation',
      'Series cells add EMF ($nE$, $nr$); Parallel identical cells keep EMF ($E$, $r/n$)',
      'Lead-acid accumulator has VERY LOW internal resistance -> delivers huge starting currents',
    ],
    exam_focus: 'If two cells are connected in **opposition** (positive to positive), net EMF $= E_1 - E_2$ while total internal resistance still **adds** ($r_1 + r_2$)!',
  },
  {
    topic_id: 'phy_14',
    subject_id: 'physics',
    topic_number: 32,
    module: 'Electricity & Magnetism',
    title: 'Current Electricity, Ohm’s Law, Potentiometer & Kirchhoff’s Laws',
    subtopics: [
      'EMF, terminal potential difference (p.d.), current, internal resistance & lost volts ($E = V + Ir = I(R+r)$)',
      'Ohm’s law ($V = IR$), ohmic vs non-ohmic conductors, resistivity & conductivity ($R = \\rho l/A$, $\\sigma = 1/\\rho$)',
      'Resistors in series and parallel + shunts/ammeter-voltmeter connections',
      'Wheatstone bridge & metre bridge ($\\frac{R_1}{R_2} = \\frac{l_1}{l_2}$)',
      'Potentiometer method (comparing EMFs $E_1/E_2 = l_1/l_2$, internal resistance $r = R(l_1 - l_2)/l_2$) & Kirchhoff’s laws',
    ],
    objectives: [
      'Distinguish EMF, terminal p.d., and lost volts, and solve circuit problems using $E = I(R + r)$',
      'Compute resistivity/conductivity and effective resistance of series, parallel, and metre-bridge circuits',
      'Apply potentiometer balance principles (zero-current advantage) and Kirchhoff’s junction/loop laws',
    ],
    summary_notes:
      '**Circuits, Lost Volts, Resistivity & Metre Bridge / Potentiometer**\n' +
      '- **Complete Circuit Equation**: $E = V + Ir = I(R + r)$. **Lost volts** $= Ir$. Terminal p.d. $V < E$ during discharge, $V = E$ on open circuit, $V > E$ while charging!\n' +
      '- **Resistivity**: $R = \\frac{\\rho L}{A}$ (if a wire is **stretched** to double its length $2L$, its area halves to $A/2$, so resistance becomes **$4R$**!).\n' +
      '- **Metre Bridge (Balanced Wheatstone)**: $\\frac{R_1}{R_2} = \\frac{l_1}{100 - l_1}$.\n' +
      '- **Potentiometer Advantages**: Draws **ZERO current** from the cell at null balance, giving the **true EMF** (unlike a voltmeter which draws current and slightly under-reads!). Internal resistance via potentiometer: $r = R\\left(\\frac{l_1}{l_2} - 1\\right)$.\n' +
      '- **Kirchhoff’s Laws**: **1st Law (Junction)** $\\sum I_{\\text{in}} = \\sum I_{\\text{out}}$ (conservation of **charge**); **2nd Law (Loop)** $\\sum \\Delta V = 0$ (conservation of **energy**).',
    key_concepts: [
      '$E = V + Ir$; Lost volts = $Ir$; Stretching wire to $nL$ multiplies $R$ by $n^2$',
      'Potentiometer draws ZERO current at balance -> measures true EMF accurately',
      'Kirchhoff 1st law = charge conservation; 2nd law = energy conservation',
    ],
    exam_focus: 'Max power is delivered to external load $R$ when **$R = r$** (load resistance equals internal resistance)!',
    recommended_simulation: 'ohms_law',
  },
  {
    topic_id: 'phy_32',
    subject_id: 'physics',
    topic_number: 33,
    module: 'Electricity & Magnetism',
    title: 'Electrical Energy, Power, House Wiring & Fuses',
    subtopics: [
      'Electrical work & power: $W = IVt = I^2Rt = V^2t/R$; $P = IV = I^2R = V^2/R$',
      'Commercial unit (kilowatt-hour, $1\\text{ kWh} = 3.6 \\times 10^6\\text{ J}$) & NEPA/DISCO electricity billing',
      'High-voltage AC power transmission (why $I^2R$ losses demand step-up voltages)',
      'Heating effects of current, parallel domestic house wiring & fuse rating calculations ($I = P/V$)',
    ],
    objectives: [
      'Solve numerical problems on electrical energy, power, appliance ratings, and kWh electricity bills',
      'Explain high-voltage power transmission for minimizing $I^2R$ heating losses',
      'Determine appropriate fuse ratings and state why houses are wired in parallel (live, neutral, earth)',
    ],
    summary_notes:
      '**Power Equations, kWh Billing, Transmission & Fuse Ratings**\n' +
      '- **Power Equations**: $P = IV = I^2R = \\frac{V^2}{R}$. Energy $E = Pt$.\n' +
      '- **Commercial Energy (kWh)**: $1\\text{ kWh} = 1000\\text{ W} \\times 3600\\text{ s} = \\mathbf{3.6 \\times 10^6\\text{ J}}$. Cost $= \\text{kW} \\times \\text{hours} \\times \\text{rate per kWh}$.\n' +
      '- **Grid Transmission**: Step-up transformer raises voltage $V$ so current $I = P/V$ drops dramatically -> resistive line loss $P_{\\text{loss}} = \\mathbf{I^2 R}$ drops by $100\\times$ when $V$ rises $10\\times$!\n' +
      '- **Domestic Wiring & Fuses**: Appliances sit in **parallel** so each gets full mains **$220–240\\text{ V}$** and can be switched independently. **Fuse & Switch** sit on the **LIVE (brown/red)** wire (never neutral!); **Earth (green/yellow)** grounds metal casings. Pick the standard fuse rating **just ABOVE** normal operating current $I = P/V$.',
    key_concepts: [
      '1 kWh = 3.6 × 10^6 J; Transmission uses HIGH voltage to cut I²R loss',
      'Fuses & switches MUST be connected on the LIVE wire',
      'Houses are wired in PARALLEL so every appliance gets full mains voltage independently',
    ],
    exam_focus: 'If a $2.4\\text{ kW},\\ 240\\text{ V}$ kettle draws $I = 2400/240 = 10\\text{ A}$, choose the **13 A** fuse (never a 10 A fuse that blows immediately or 30 A that won’t protect)!',
  },
  {
    topic_id: 'phy_33',
    subject_id: 'physics',
    topic_number: 34,
    module: 'Electricity & Magnetism',
    title: 'Magnets and Magnetic Fields (Permanent, Solenoids & Earth’s Field)',
    subtopics: [
      'Natural (lodestone) & artificial magnets; soft iron (temporary/electromagnets) vs steel (permanent)',
      'Magnetization (electrical DC, single/double touch) & demagnetization (AC withdrawal, heating, hammering)',
      'Magnetic flux patterns around bar magnets, straight wire, circular loop & solenoid (right-hand grip / polarity)',
      'Earth’s magnetic field: N/S magnetic poles, magnetic meridian, angle of dip ($\\delta$) & angle of declination; neutral points & navigation/mineral exploration',
    ],
    objectives: [
      'Contrast magnetic properties of soft iron and steel and select magnetization/demagnetization methods',
      'Determine magnetic field lines and solenoid polarity using right-hand grip rules and identify neutral points',
      'Explain Earth’s magnetic declination, angle of dip, horizontal/vertical components & geophysical applications',
    ],
    summary_notes:
      '**Soft Iron vs Steel, Solenoid Polarity & Earth’s Magnetism**\n' +
      '- **Soft Iron vs Steel**: **Soft iron** magnetizes AND demagnetizes easily (used in **electromagnets & transformer cores**); **Steel** holds magnetism firmly (used for **permanent bar magnets**). Store magnets with **soft-iron keepers**.\n' +
      '- **Demagnetizing**: Best method = slowly withdraw magnet inside a **solenoid carrying AC** (East-West orientation), or heat above Curie temp / hammer East-West.\n' +
      '- **Solenoid Polarity**: Look at coil end—**A**nti-clockwise current = **N**orth pole; **C**lockwise current = **S**outh pole.\n' +
      '- **Earth’s Magnetic Elements**:\n' +
      '  - **Angle of Declination**: Horizontal angle between **geographic North** and **magnetic North**.\n' +
      '  - **Angle of Dip (Inclination, $\\delta$)**: Angle magnetic field makes with the horizontal ($0^\\circ$ at **magnetic equator**, $90^\\circ$ at **magnetic poles**!). Total field $B = \\sqrt{B_H^2 + B_V^2}$, $\\tan\\delta = B_V / B_H$.',
    key_concepts: [
      'Soft iron = temporary/transformer cores; Steel = permanent magnets',
      'Demagnetize cleanly with AC solenoid; Angle of dip = 0° at equator, 90° at poles',
      'Neutral point = where magnet’s field exactly cancels Earth’s horizontal field',
    ],
    exam_focus: 'Note the classic twist: a freely suspended compass needle’s **North-seeking pole** points toward geographic North, meaning the **Earth’s geographic North** actually acts like a **magnetic South pole**!',
  },
  {
    topic_id: 'phy_34',
    subject_id: 'physics',
    topic_number: 35,
    module: 'Electricity & Magnetism',
    title: 'Force on Current-Carrying Conductors, DC Motor & Meters',
    subtopics: [
      'Force on conductor ($F = BIL\\sin\\theta$) & Fleming’s Left-Hand Rule; force between two parallel currents',
      'Force on moving charge ($F = qvB\\sin\\theta$)',
      'DC electric motor (split-ring commutator), electromagnets & carbon microphone',
      'Moving-coil vs moving-iron meters; sensitivity & converting galvanometer to Ammeter (shunt) or Voltmeter (multiplier)',
    ],
    objectives: [
      'Apply Fleming’s Left-Hand Rule, $F = BIL\\sin\\theta$, $F = qvB\\sin\\theta$, and parallel-wire attraction/repulsion rules',
      'Explain the DC motor, carbon microphone, and compare moving-coil (DC) vs moving-iron (AC & DC) meters',
      'Calculate parallel shunt resistance (ammeter) and series multiplier resistance (voltmeter)',
    ],
    summary_notes:
      '**Lorentz Force, Parallel Wires, DC Motor & Meter Conversion**\n' +
      '- **Force Equations & Rules**:\n' +
      '  $$F = BIL\\sin\\theta, \\quad F = qvB\\sin\\theta$$\n' +
      '  Direction: **Fleming’s Left-Hand Rule** (**FBI**: Thumb = Force/Motion, First finger = B-Field, Second finger = Current). Note: A charge moving **parallel** to $B$ ($\\theta = 0^\\circ$) feels **ZERO force**!\n' +
      '- **Two Parallel Wires**: Currents in the **SAME direction ATTRACT**; currents in **OPPOSITE directions REPEL**!\n' +
      '- **Galvanometer Conversions** (coil resistance $R_g$, full-scale current $I_g$):\n' +
      '  - **To Ammeter** (range $I$): Connect a **LOW resistance SHUNT ($R_s$) in PARALLEL**: $I_g R_g = (I - I_g)R_s$.\n' +
      '  - **To Voltmeter** (range $V$): Connect a **HIGH resistance MULTIPLIER ($R_m$) in SERIES**: $V = I_g (R_g + R_m)$.\n' +
      '- **Moving-coil vs Moving-iron**: Moving-coil has linear scale, **DC only**; Moving-iron has non-linear ($I^2$) scale, measures **BOTH AC and DC**.',
    key_concepts: [
      'Same-direction parallel currents ATTRACT; Opposite-direction REPEL',
      'Ammeter = low-resistance Shunt in PARALLEL; Voltmeter = high-resistance Multiplier in SERIES',
      'Moving-coil = DC only (linear); Moving-iron = AC & DC',
    ],
    exam_focus: 'Don’t mix up **Fleming’s Left-Hand Rule** (Motors — current causes motion) with **Right-Hand Rule** (Generators — motion induces current)!',
  },
  {
    topic_id: 'phy_35',
    subject_id: 'physics',
    topic_number: 36,
    module: 'Electricity & Magnetism',
    title: 'Electromagnetic Induction, Inductance & Eddy Currents',
    subtopics: [
      'Faraday’s laws ($E = -N\\frac{\\Delta\\Phi}{\\Delta t}$) & Lenz’s law (conservation of energy)',
      'AC generator (slip rings) vs DC generator (split-ring commutator) & induction coil',
      'Transformers ($\\frac{V_s}{V_p} = \\frac{N_s}{N_p}$, efficiency $\\eta = \\frac{V_s I_s}{V_p I_p} \\times 100\\%$)',
      'Self/mutual inductance (Henry, H), energy stored in inductor ($E = \\frac{1}{2}LI^2$) & series/parallel inductors',
      'Eddy currents: heating/damping applications & reduction by laminating soft-iron cores',
    ],
    objectives: [
      'Apply Faraday’s and Lenz’s laws to determine magnitude and direction of induced EMF',
      'Distinguish AC/DC generators, induction coils, and solve transformer turns/efficiency calculations',
      'Compute inductor energy ($E = \\frac{1}{2}LI^2$), effective inductance, and explain eddy-current applications & core lamination',
    ],
    summary_notes:
      '**Faraday, Lenz, Transformers, Inductors & Eddy Currents**\n' +
      '- **Faraday & Lenz**: Induced EMF $\\propto$ rate of change of magnetic flux linkage ($E = -N\\frac{\\Delta(BA)}{\\Delta t}$); Lenz’s Law says induced current **opposes the motion/change producing it** (direct consequence of **Conservation of Energy**!).\n' +
      '- **Generators**: **AC generator** uses **slip rings**; **DC generator** uses a **split-ring commutator**.\n' +
      '- **Transformers**: Step-up ($N_s > N_p \\implies V_s > V_p, I_s < I_p$); Step-down ($N_s < N_p$). Works on **AC only**!\n' +
      '  $$\\frac{V_s}{V_p} = \\frac{N_s}{N_p}, \\quad \\eta = \\frac{P_{\\text{out}}}{P_{\\text{in}}} \\times 100\\% = \\frac{V_s I_s}{V_p I_p} \\times 100\\%$$\n' +
      '- **Transformer Losses & Fixes**: **Eddy currents** -> **Laminated soft-iron core**; **Hysteresis** -> **Soft iron**; **Copper ($I^2R$) heating** -> Thick copper windings; **Flux leakage** -> Wind coils on same core limb.\n' +
      '- **Inductance ($L$ in Henries, H)**: Energy stored $E = \\frac{1}{2}LI^2$ (series: $L_1 + L_2$; parallel: reciprocal like resistors!).',
    key_concepts: [
      'Lenz’s law illustrates Conservation of Energy; Transformers run on AC ONLY',
      'Laminating soft-iron cores reduces EDDY CURRENT losses',
      'Inductor energy $E = \\frac{1}{2}LI^2$ (SI unit of inductance = Henry, H)',
    ],
    exam_focus: 'If a transformer has efficiency **80%** (NOT 100%!), remember $V_s/V_p = N_s/N_p$ still holds ideally, while **$I_s$ comes from $\\eta V_p I_p = V_s I_s$**!',
  },
  {
    topic_id: 'phy_36',
    subject_id: 'physics',
    topic_number: 37,
    module: 'Electricity & Magnetism',
    title: 'Simple A.C. Circuits (RLC, Reactance, Impedance & Resonance)',
    subtopics: [
      'AC voltage/current: peak ($I_0, V_0$) vs r.m.s. values ($I_{\\text{rms}} = I_0/\\sqrt{2}$)',
      'Pure R (in phase), pure C (current leads by $90^\\circ$, $X_C = \\frac{1}{2\\pi f C}$), pure L (voltage leads by $90^\\circ$, $X_L = 2\\pi f L$)',
      'Series RLC circuit: vector diagram, impedance $Z = \\sqrt{R^2 + (X_L - X_C)^2}$, phase angle ($\\tan\\phi = \\frac{X_L - X_C}{R}$)',
      'Power factor ($\\cos\\phi = R/Z$, $P_{\\text{avg}} = I_{\\text{rms}} V_{\\text{rms}} \\cos\\phi$) & Resonance ($f_0 = \\frac{1}{2\\pi\\sqrt{LC}}$)',
    ],
    objectives: [
      'Convert between peak and r.m.s. AC values and compute capacitive/inductive reactances ($X_C, X_L$)',
      'Calculate RLC impedance ($Z$), phase angle, average power & power factor using vector/phasor diagrams',
      'Compute resonant frequency ($f_0 = \\frac{1}{2\\pi\\sqrt{LC}}$) and state resonance conditions ($X_L = X_C$)',
    ],
    summary_notes:
      '**Every RLC AC Circuit Formula for JAMB**\n' +
      '- **Peak vs RMS (Measured by AC Meters)**:\n' +
      '  $$I_{\\text{rms}} = \\frac{I_0}{\\sqrt{2}} \\approx 0.707\\,I_0, \\quad V_{\\text{rms}} = \\frac{V_0}{\\sqrt{2}}$$\n' +
      '- **Reactances ($\\Omega$)**: $X_L = 2\\pi f L = \\omega L$ (rises with $f$); $X_C = \\frac{1}{2\\pi f C} = \\frac{1}{\\omega C}$ (drops with $f$). Pure $L$ or $C$ consumes **ZERO average power**!\n' +
      '- **Series RLC Phasor**:\n' +
      '  $$Z = \\sqrt{R^2 + (X_L - X_C)^2}, \\quad V = \\sqrt{V_R^2 + (V_L - V_C)^2}, \\quad \\cos\\phi = \\frac{R}{Z}, \\quad P = I_{\\text{rms}}^2 R$$\n' +
      '- **Resonance** (radio tuning!): Occurs when **$X_L = X_C$** -> impedance is **minimum ($Z = R$)** -> current is **MAXIMUM**, $\\phi = 0$, power factor $= 1$:\n' +
      '  $$f_0 = \\frac{1}{2\\pi\\sqrt{LC}}$$',
    key_concepts: [
      '$V_{\\text{rms}} = V_0 / \\sqrt{2}$; Pure inductor/capacitor dissipates ZERO average power',
      '$Z = \\sqrt{R^2 + (X_L - X_C)^2}$; Power factor = $R/Z = \\cos\\phi$',
      'Resonance: $X_L = X_C$, $Z = R$ (min), Current = MAX, $f_0 = 1/(2\\pi\\sqrt{LC})$',
    ],
    exam_focus: 'In $V = V_0\\sin(\\omega t)$, e.g. $V = 200\\sin(100\\pi t)$, read $V_0 = 200\\text{ V}$ (so $V_{\\text{rms}} = 200/\\sqrt{2}$) and $2\\pi f = 100\\pi \\implies f = 50\\text{ Hz}$ immediately!',
  },
  {
    topic_id: 'phy_37',
    subject_id: 'physics',
    topic_number: 38,
    module: 'Electricity & Magnetism',
    title: 'Conduction of Electricity Through Liquids and Gases',
    subtopics: [
      'Liquids: electrolytes vs non-electrolytes, mechanism of ionic conduction & Faraday’s 1st/2nd laws of electrolysis ($m = ZIt$)',
      'Applications of electrolysis: electroplating, metal purification, calibration of ammeter',
      'Gases: discharge tube at low pressure (cathode rays, positive/canal rays) & ionizing mechanisms',
      'Applications of gas discharge: fluorescent lamps, neon signs, lightning',
    ],
    objectives: [
      'Distinguish electrolytes from non-electrolytes and apply Faraday’s laws ($m = ZQ = ZIt$) to solve problems',
      'Explain applications of electrolysis including copper voltameter ammeter calibration and electroplating',
      'Describe gas discharge behaviour at low pressure and applications in fluorescent tubes & neon signs',
    ],
    summary_notes:
      '**Electrolysis in Liquids ($m = ZIt$) & Gas Discharge Tubes**\n' +
      '- **Liquids**: Conduction occurs via mobile **cations (+) and anions (-)** (unlike metals where free **electrons** carry charge).\n' +
      '- **Faraday’s Physics Formulation**:\n' +
      '  - *1st Law*: $m \\propto Q = It \\implies m = Z I t$ ($Z =$ **electrochemical equivalent** in $\\text{kg/C}$ or $\\text{g/C}$).\n' +
      '  - *2nd Law*: For the same charge $Q$, masses deposited are proportional to chemical equivalents ($\\frac{m_1}{m_2} = \\frac{M_1/z_1}{M_2/z_2}$).\n' +
      '- **Ammeter Calibration & Electroplating**: Object to be plated ALWAYS goes at the **CATHODE (-)**. By measuring mass of copper deposited in time $t$, true current $I = m/(Zt)$ checks ammeter accuracy!\n' +
      '- **Gases**: Gases conduct well ONLY at **very low pressure** and **high voltage** -> produces **cathode rays** (fast electrons) & glowing ionized gas columns (**neon signs, fluorescent lamps** using UV on phosphor coating).',
    key_concepts: [
      'In liquids ions carry charge; in gases electrons + ions; in metals free electrons only',
      '$m = Z I t$ (Object to be electroplated ALWAYS goes at the CATHODE)',
      'Gases conduct best at LOW pressure and HIGH voltage',
    ],
    exam_focus: 'Don’t mix up **electrochemical equivalent ($Z$, g/C)** with **Faraday constant ($96,500\\text{ C/mol}$)**—if $Z$ is given, just use $m = ZIt$ directly!',
  },

  // MODULE 5: MODERN PHYSICS & PHOTONICS
  {
    topic_id: 'phy_38',
    subject_id: 'physics',
    topic_number: 39,
    module: 'Modern Physics & Photonics',
    title: 'Elementary Modern Physics (Atom, Photoelectric, X-Rays, Radioactivity & Quantum)',
    subtopics: [
      'Atomic models (Thomson, Rutherford, Bohr) & limitations; line spectra & energy levels ($hf = E_2 - E_1$)',
      'Thermionic vs photoelectric emission; Einstein’s photoelectric equation ($hf = W_0 + \\frac{1}{2}mv_{\\max}^2 = W_0 + eV_s$)',
      'Simple X-ray production (Coolidge tube), properties & medical/industrial uses',
      'Radioactivity ($\\alpha, \\beta, \\gamma$), half-life & decay constant ($T_{1/2} = \\frac{0.693}{\\lambda}$, $N = N_0 e^{-\\lambda t}$)',
      'Nuclear fission/fusion, mass defect & binding energy ($\\Delta E = \\Delta m c^2$)',
      'Wave-particle duality ($\\lambda = h/p = h/mv$), electron diffraction & Heisenberg uncertainty principle ($\\Delta x \\Delta p \\ge h$, $\\Delta E \\Delta t \\ge h$)',
    ],
    objectives: [
      'Compare Thomson, Rutherford, and Bohr models and compute photon energies from atomic energy transitions',
      'Apply Einstein’s photoelectric equation, threshold frequency, and stopping potential ($eV_s$)',
      'Explain Coolidge X-ray production, half-life vs decay constant ($T_{1/2} = 0.693/\\lambda$), and nuclear binding energy ($\\Delta E = \\Delta mc^2$)',
      'Solve numerical problems on de Broglie wavelength ($\\lambda = h/mv$) and Heisenberg’s uncertainty principle',
    ],
    summary_notes:
      '**Every Modern Physics Formula for UTME**\n' +
      '- **Atomic Transitions**: Photon emitted when electron drops from $E_n$ to $E_m$: $\\Delta E = E_n - E_m = hf = \\frac{hc}{\\lambda}$ ($1\\text{ eV} = 1.6 \\times 10^{-19}\\text{ J}$).\n' +
      '- **Photoelectric Effect** (proves **particle nature** of light!): Instantaneous emission ONLY if incident frequency $f > f_0$ (threshold frequency; intensity affects **current**, NOT max electron KE!):\n' +
      '  $$hf = W_0 + KE_{\\max} = hf_0 + eV_s$$\n' +
      '- **X-Rays** (reverse of photoelectric effect): Fast thermionic electrons hit tungsten anode -> short-wavelength EM waves ($\\lambda_{\\min} = \\frac{hc}{eV}$); penetrating power rises with anode voltage **kV**; intensity rises with filament current.\n' +
      '- **Radioactivity & Binding Energy**: $T_{1/2} = \\frac{\\ln 2}{\\lambda} = \\frac{0.693}{\\lambda}$; $\\Delta E = \\Delta m c^2$.\n' +
      '- **Wave-Particle Duality & Uncertainty**: de Broglie $\\lambda = \\frac{h}{mv}$ (confirmed by **electron diffraction**!). Heisenberg Uncertainty: $\\Delta x \\cdot \\Delta p \\ge \\hbar$ (or $h/2\\pi$) and $\\Delta E \\cdot \\Delta t \\ge \\hbar$.',
    key_concepts: [
      '$hf = W_0 + eV_s$; Light frequency sets electron KE, intensity sets photocurrent',
      'Electron diffraction proves particles behave as waves ($\\lambda = h/mv$)',
      '$T_{1/2} = 0.693 / \\lambda$; $\\Delta E = \\Delta m c^2$; $1\\text{ eV} = 1.6 \\times 10^{-19}\\text{ J}$',
    ],
    exam_focus: 'In photoelectric questions, convert $W_0$ from **eV** to **Joules** ($\\times 1.6 \\times 10^{-19}$) before subtracting from $hf$!',
  },
  {
    topic_id: 'phy_39',
    subject_id: 'physics',
    topic_number: 40,
    module: 'Modern Physics & Photonics',
    title: 'Introductory Electronics (Semiconductors, Diodes & Transistors)',
    subtopics: [
      'Energy band gap distinction: conductors/metals (overlapping), semiconductors (narrow gap e.g. Si, Ge), insulators (wide gap)',
      'Intrinsic semiconductors (pure Si/Ge; conduction rises with temperature!) vs Extrinsic (doping)',
      'n-type (pentavalent P/As/Sb donor -> majority electrons) vs p-type (trivalent B/Al/Ga/In acceptor -> majority holes)',
      'p-n junction diode: forward vs reverse bias, half-wave & full-wave rectification',
      'Elementary transistors (NPN / PNP) in signal amplification & switching',
    ],
    objectives: [
      'Distinguish metals, semiconductors, and insulators using energy band gaps and temperature-resistance trends',
      'Differentiate intrinsic vs extrinsic semiconductors and n-type (electron majority) vs p-type (hole majority)',
      'Explain forward/reverse bias in p-n diodes (rectification) and basic transistor amplification',
    ],
    summary_notes:
      '**Band Gaps, n-Type vs p-Type Doping, Diodes & Transistors**\n' +
      '- **Metals vs Semiconductors (Temperature Trap!)**: Heating a **metal** *increases* resistance; heating a **pure semiconductor** breaks covalent bonds -> releases more electron-hole pairs -> **DECREASES resistance** (negative temperature coefficient)!\n' +
      '- **Doping Pure Silicon (Group 4, 4 valence $e^-$)**:\n' +
      '  - **n-type** = doped with **Group 5 (pentavalent: P, As, Sb)** -> extra free **electrons** are **majority carriers** (Note: the crystal itself stays electrically **neutral**!).\n' +
      '  - **p-type** = doped with **Group 3 (trivalent: B, Al, Ga, In)** -> positive **holes** are **majority carriers**.\n' +
      '- **p-n Junction Diode**: **Forward bias** ($p$ to $+$, $n$ to $-$) -> narrow depletion layer -> conducts easily. **Reverse bias** -> wide depletion layer -> blocks current -> used for **rectification (AC to DC)**.\n' +
      '- **Transistors (NPN / PNP)**: 3 terminals (**Emitter, Base, Collector**); small base current controls huge collector-emitter current -> used for **amplification** and digital switching.',
    key_concepts: [
      'Heating a semiconductor DECREASES its resistance (unlike metals!)',
      'n-type = Group 5 impurity (majority electrons); p-type = Group 3 impurity (majority holes)',
      'Diodes perform RECTIFICATION (AC -> DC); Transistors perform AMPLIFICATION',
    ],
    exam_focus: 'Classic conceptual trap: Are n-type and p-type semiconductors negatively/positively charged overall? **NO — both are electrically neutral** (protons still equal total electrons)!',
  },
  {
    topic_id: 'phy_40',
    subject_id: 'physics',
    topic_number: 41,
    module: 'Modern Physics & Photonics',
    title: 'Introduction to Fibre Optics and Lasers',
    subtopics: [
      'Fibre optics: structure (core vs lower-index cladding) & **Total Internal Reflection** light transmission',
      'Applications of fibre optics: Local Area Networks (LAN), telecoms, medical endoscopy & laser delivery',
      'Lasers: meaning (Light Amplification by Stimulated Emission of Radiation) & properties (coherent, monochromatic, collimated, high intensity)',
      'Types of lasers (solid-state e.g. ruby/Nd:YAG, gas e.g. He-Ne/$CO_2$, liquid/dye, semiconductor/diode)',
      'Laser applications (research, fibre telecoms, eye/tissue surgery, military ranging, holograms) & laser safety hazards',
    ],
    objectives: [
      'Explain optical fibre light transmission via Total Internal Reflection ($n_{\\text{core}} > n_{\\text{cladding}}$) and list LAN/medical uses',
      'Define LASER and contrast laser light properties against ordinary lamp light',
      'Identify the 4 laser classes (solid, gas, liquid, semiconductor), applications (holograms, surgery, comms) & safety dangers',
    ],
    summary_notes:
      '**Fibre Optics (TIR) & Laser Physics / Safety**\n' +
      '- **Optical Fibres**: Thin flexible glass/plastic **core** surrounded by **cladding** of **LOWER refractive index** ($n_{\\text{core}} > n_{\\text{cladding}}$). Light bounces along at angles $> C$ by **Total Internal Reflection** with tiny attenuation -> carries huge bandwidth for **LAN/internet**, **endoscopes** in surgery, and immune to electromagnetic interference.\n' +
      '- **LASER** = **L**ight **A**mplification by **S**timulated **E**mission of **R**adiation. Four defining traits: **Monochromatic** (single $\\lambda$), **Coherent** (in-phase waves), **Collimated/Directional** (negligible beam spread), **High Intensity**.\n' +
      '- **4 Types**: *Solid-state* (Ruby, Nd:YAG), *Gas* (He-Ne, $CO_2$), *Liquid/Dye* (tunable), *Semiconductor diode* (compact — CD/DVD, fibre transmitters, barcode scanners).\n' +
      '- **Uses & Dangers**: Eye retina surgery, precision cutting, **holography** (3D interference images), military target ranging. **Hazard**: High-energy beams cause permanent **retinal blindness** & skin burns -> always wear protective laser goggles!',
    key_concepts: [
      'Optical fibre core has HIGHER refractive index than cladding -> Total Internal Reflection',
      'Laser = monochromatic, coherent, highly directional & intense (stimulated emission)',
      '4 laser types: solid, gas, liquid & semiconductor; Main hazard = permanent eye/retinal damage',
    ],
    exam_focus: 'Remember the two critical optical fibre conditions: **$n_{\\text{core}} > n_{\\text{cladding}}$** AND entry angle ensures internal incidence exceeds **critical angle $C$**!',
  },
];
