import type { CourseTrackId, SubjectId, SyllabusTopic } from '../types';
import { ENGLISH_TOPICS } from './syllabusEnglish';
import { PHYSICS_TOPICS } from './syllabusPhysics';
import { CHEMISTRY_TOPICS } from './syllabusChemistry';
import { BIOLOGY_TOPICS } from './syllabusBiology';

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  utmeQuestions: number;
  utmeMinutes: number;
  category: 'compulsory' | 'core_science' | 'science_elective';
  description: string;
  blueprintSummary: string;
}

export const SUBJECTS: Record<SubjectId, SubjectMeta> = {
  english: {
    id: 'english',
    name: 'Use of English',
    shortName: 'English',
    utmeQuestions: 60,
    utmeMinutes: 40,
    category: 'compulsory',
    description: 'Sections A–D: Comprehension, Summary, Cloze, Approved Reading Text, Lexis & Structure, and Oral Forms.',
    blueprintSummary: '60 Questions · Sec A: Comprehension/Summary/Cloze/Novel (25 Qs) · Sec B: Lexis & Structure (25 Qs) · Sec C: Oral Forms (10 Qs)',
  },
  mathematics: {
    id: 'mathematics',
    name: 'Mathematics',
    shortName: 'Maths',
    utmeQuestions: 40,
    utmeMinutes: 30,
    category: 'core_science',
    description: 'Number & Numeration, Algebra, Geometry, Mensuration, Trigonometry, Calculus, and Statistics/Probability.',
    blueprintSummary: '40 Questions · 19 Core Topics · Basic 4-function calculator only',
  },
  physics: {
    id: 'physics',
    name: 'Physics',
    shortName: 'Physics',
    utmeQuestions: 40,
    utmeMinutes: 30,
    category: 'core_science',
    description: 'Complete 2027 Syllabus (41 Units): Mechanics, Thermal Physics, Waves & Optics, Electricity, Magnetism, Modern Physics, Fibre Optics & Lasers.',
    blueprintSummary: '40 Questions · Official 41 Syllabus Units (Topics 1, 2a, 2b, 3–40) across 5 Modules',
  },
  chemistry: {
    id: 'chemistry',
    name: 'Chemistry',
    shortName: 'Chemistry',
    utmeQuestions: 40,
    utmeMinutes: 30,
    category: 'core_science',
    description: 'Complete 2027 Syllabus (18 Topics): Stoichiometry, Gas Laws, Nuclear & Solubility, Acid-Base, Redox, Electrolysis, Non-Metals, Metals, Organic, Industry & Astronomy.',
    blueprintSummary: '40 Questions · Official 18 Comprehensive Topics incl. Qualitative Tests & Astronomical Chemistry',
  },
  biology: {
    id: 'biology',
    name: 'Biology',
    shortName: 'Biology',
    utmeQuestions: 40,
    utmeMinutes: 30,
    category: 'core_science',
    description: 'Complete 2027 Syllabus (22 Units, Sections A–E): Variety of Organisms, Form & Functions, Ecology, Heredity, Biotechnology & Evolution.',
    blueprintSummary: '40 Questions · Official 22 Units across Sections A–E (Variety, Physiology, Ecology, Genetics & Evolution)',
  },
  agric: {
    id: 'agric',
    name: 'Agricultural Science',
    shortName: 'Agric',
    utmeQuestions: 40,
    utmeMinutes: 30,
    category: 'science_elective',
    description: 'Agronomy, Soil Science, Crop & Animal Production, Agric Economics, and Extension.',
    blueprintSummary: '40 Questions · Science Elective Track',
  },
  computer: {
    id: 'computer',
    name: 'Computer Studies',
    shortName: 'Computer',
    utmeQuestions: 40,
    utmeMinutes: 30,
    category: 'science_elective',
    description: 'Computer Hardware, Logic Gates, Data Representation, Algorithms, and Networking.',
    blueprintSummary: '40 Questions · Science Elective Track',
  },
  geography: {
    id: 'geography',
    name: 'Geography',
    shortName: 'Geography',
    utmeQuestions: 40,
    utmeMinutes: 30,
    category: 'science_elective',
    description: 'Map Reading, Physical Geography, Weather & Climate, and Regional Geography of Nigeria.',
    blueprintSummary: '40 Questions · Science Elective Track',
  },
};

export interface CourseTrackOption {
  id: CourseTrackId;
  label: string;
  subtitle: string;
  subjects: SubjectId[];
  targetExamples: string;
}

export const COURSE_TRACKS: CourseTrackOption[] = [
  {
    id: 'medicine',
    label: 'Medicine, Nursing & Medical Sciences',
    subtitle: 'Use of English · Biology · Chemistry · Physics',
    subjects: ['english', 'biology', 'chemistry', 'physics'],
    targetExamples: 'MBBS, Nursing, Pharmacy, Physiotherapy, Medical Lab Science',
  },
  {
    id: 'engineering',
    label: 'Engineering & Physical Sciences',
    subtitle: 'Use of English · Mathematics · Physics · Chemistry',
    subjects: ['english', 'mathematics', 'physics', 'chemistry'],
    targetExamples: 'Mechanical, Civil, Electrical, Chemical Engineering, Architecture',
  },
  {
    id: 'computer_science',
    label: 'Computer Science & Technology',
    subtitle: 'Use of English · Mathematics · Physics · Chemistry',
    subjects: ['english', 'mathematics', 'physics', 'chemistry'],
    targetExamples: 'Computer Science, Software Engineering, Data Science, Cybersecurity',
  },
  {
    id: 'custom',
    label: 'Custom Science Combination',
    subtitle: 'Use of English + any 3 JAMB Science subjects',
    subjects: ['english', 'mathematics', 'physics', 'biology'],
    targetExamples: 'Agriculture, Environmental Science, Geography, Education Sciences',
  },
];

const MATHEMATICS_AND_ELECTIVE_TOPICS: SyllabusTopic[] = [
  // ======================== MATHEMATICS ========================
  {
    topic_id: 'mth_01',
    subject_id: 'mathematics',
    topic_number: 1,
    module: 'Number & Numeration',
    title: 'Number Bases',
    subtopics: ['Operations in bases 2 to 10', 'Base conversion including decimals', 'Equations in unknown bases'],
    objectives: [
      'Perform addition, subtraction, multiplication, and division in bases other than 10',
      'Convert numbers from one base to another including fractional parts',
    ],
    summary_notes:
      '**Base Conversions & Operations**\n' +
      '- **Any base $b \\to 10$**: Expand powers of $b$: e.g. $101.1_2 = 1(2^2) + 0(2^1) + 1(2^0) + 1(2^{-1}) = 5.5_{10}$.\n' +
      '- **Base $10 \\to$ base $b$**: Repeatedly divide integer part by $b$ (read remainders **bottom-up**); multiply fractional part by $b$ (read integer parts **top-down**).\n' +
      '- **Equations**: Remember every digit in base $b$ must be strictly **less than $b$** ($0 \\le d < b$).',
    key_concepts: ['Place values left of point: $b^2, b^1, b^0$; right: $b^{-1}, b^{-2}$', 'Every digit $< b$'],
    exam_focus: 'Always convert both sides of an unknown-base equation like $34_x = 25_{10}$ into base 10 first.',
  },
  {
    topic_id: 'mth_02',
    subject_id: 'mathematics',
    topic_number: 2,
    module: 'Number & Numeration',
    title: 'Fractions, Decimals, Approximations & Percentages',
    subtopics: ['BODMAS operations', 'Significant figures & decimal places', 'Percentage error', 'Profit, loss & simple/compound interest'],
    objectives: [
      'Compute percentage error from rounded or measured values',
      'Solve commercial arithmetic problems involving simple and compound interest, ratios, and depreciation',
    ],
    summary_notes:
      '**Percentage Error & Commercial Math**\n' +
      '- **Percentage Error**: $\\%\\text{ Error} = \\frac{|\\text{Measured} - \\text{True}|}{\\text{True}} \\times 100\\%$ (note: **True value** is ALWAYS in the denominator!).\n' +
      '- **Compound Interest**: $A = P\\left(1 + \\frac{r}{100}\\right)^n$; **Depreciation**: $A = P\\left(1 - \\frac{r}{100}\\right)^n$.\n' +
      '- **Simple Interest**: $I = \\frac{PRT}{100}$.',
    key_concepts: ['Denominator of % error is ALWAYS True Value', 'Compound growth uses $(1 + r/100)^n$'],
    exam_focus: 'When rounding to significant figures, leading zeros (e.g. $0.00304$) do NOT count; $0.00304$ has **3 sig. figs.** ($3, 0, 4$).',
  },
  {
    topic_id: 'mth_03',
    subject_id: 'mathematics',
    topic_number: 3,
    module: 'Number & Numeration',
    title: 'Indices, Logarithms & Surds',
    subtopics: ['Laws of indices & indicial equations', 'Laws of logarithms & change of base', 'Simplifying & rationalizing surds'],
    objectives: [
      'Apply laws of indices and logarithms without scientific calculators',
      'Solve exponential and logarithmic equations',
      'Simplify surds and rationalize binomial denominators',
    ],
    summary_notes:
      '**Indices, Logs & Conjugate Surds**\n' +
      '- **Indices**: $a^m \\cdot a^n = a^{m+n}$, $(a^m)^n = a^{mn}$, $a^{-n} = 1/a^n$, $a^{p/q} = (\\sqrt[q]{a})^p$.\n' +
      '- **Logarithms**: $\\log_a(xy) = \\log_a x + \\log_a y$, $\\log_a(x^k) = k\\log_a x$, $\\log_b a = \\frac{\\log_c a}{\\log_c b}$, and $\\log_a x = y \\iff a^y = x$.\n' +
      '- **Rationalizing Surds**: Multiply numerator and denominator by the **conjugate** (e.g. for $\\frac{1}{\\sqrt{a} + \\sqrt{b}}$, multiply by $\\sqrt{a} - \\sqrt{b}$).',
    key_concepts: ['$\\log_a(x) = y \\iff x = a^y$', 'Conjugate of $\\sqrt{a} + \\sqrt{b}$ is $\\sqrt{a} - \\sqrt{b}$'],
    exam_focus: 'For $2^{2x} - 5(2^x) + 4 = 0$, substitute **$y = 2^x$** to turn it into an instant quadratic!',
  },
  {
    topic_id: 'mth_04',
    subject_id: 'mathematics',
    topic_number: 4,
    module: 'Number & Numeration',
    title: 'Sets',
    subtopics: ['Types of sets & set notation', 'Union, intersection & complement', 'Venn diagrams (2 and 3 sets)'],
    objectives: [
      'Apply set operations and De Morgan’s laws',
      'Use 2-set and 3-set Venn diagrams to solve real-world counting problems',
    ],
    summary_notes:
      '**Venn Diagrams & Counting Formulas**\n' +
      '- **2 Sets**: $n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$.\n' +
      '- **Subsets**: A set with $k$ elements has **$2^k$ subsets** and **$2^k - 1$ proper subsets**.\n' +
      '- **De Morgan’s Laws**: $(A \\cup B)\' = A\' \\cap B\'$ and $(A \\cap B)\' = A\' \\cup B\'$.',
    key_concepts: ['Subsets of k elements = $2^k$', 'Always fill the innermost 3-set intersection FIRST!'],
    exam_focus: 'When drawing a 3-set Venn diagram, subtract the centre triple intersection from each pair before filling "A and B only".',
  },
  {
    topic_id: 'mth_05',
    subject_id: 'mathematics',
    topic_number: 5,
    module: 'Algebra',
    title: 'Polynomials, Factor & Remainder Theorems',
    subtopics: ['Operations on polynomials', 'Remainder & factor theorems', 'Partial fractions'],
    objectives: [
      'Find remainders and unknown coefficients using the remainder and factor theorems',
      'Factorize cubic polynomials and resolve simple rational expressions into partial fractions',
    ],
    summary_notes:
      '**Remainder/Factor Theorems & Partial Fractions**\n' +
      '- **Remainder Theorem**: Dividing $P(x)$ by $(ax - b)$ leaves remainder $P(b/a)$.\n' +
      '- **Factor Theorem**: $(x - c)$ is a factor of $P(x)$ iff $P(c) = 0$.\n' +
      '- **Partial Fractions**: Ensure numerator degree $<$ denominator degree first (long-divide if improper!). Linear factor $(x-a)$ -> $\\frac{A}{x-a}$; repeated $(x-a)^2$ -> $\\frac{A}{x-a} + \\frac{B}{(x-a)^2}$; irreducible quadratic $(x^2+k)$ -> $\\frac{Ax+B}{x^2+k}$.',
    key_concepts: ['Dividing by $(x - c)$ -> remainder $P(c)$', 'Check proper fraction degree before splitting partial fractions'],
    exam_focus: 'Set $x$ to zero out each linear denominator factor to find constants $A, B$ in 10 seconds!',
  },
  {
    topic_id: 'mth_06',
    subject_id: 'mathematics',
    topic_number: 6,
    module: 'Algebra',
    title: 'Quadratic Equations & Graphs',
    subtopics: ['Factorization & formula method', 'Sum and product of roots', 'Discriminant & nature of roots', 'Parabola vertex & symmetry'],
    objectives: [
      'Form quadratic equations given roots or symmetric functions of roots (alpha + beta, alpha * beta)',
      'Determine the nature of roots using $b^2 - 4ac$',
      'Interpret maximum/minimum values and intercepts from quadratic graphs',
    ],
    summary_notes:
      '**Roots, Discriminant & Vertex Formula**\n' +
      '- For $ax^2 + bx + c = 0$ with roots $\\alpha, \\beta$: **$\\alpha + \\beta = -\\frac{b}{a}$**, **$\\alpha\\beta = \\frac{c}{a}$**, and $\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta$.\n' +
      '- **Discriminant $D = b^2 - 4ac$**: $D > 0$ (2 distinct real roots), **$D = 0$** (equal/repeated roots), $D < 0$ (no real roots).\n' +
      '- **Vertex**: Line of symmetry $x = -\\frac{b}{2a}$ gives min ($a > 0$) or max ($a < 0$).',
    key_concepts: ['$\\alpha + \\beta = -b/a$, $\\alpha\\beta = c/a$', 'Equal roots iff $b^2 - 4ac = 0$'],
    exam_focus: 'Equation from roots: $x^2 - (\\text{sum})x + (\\text{product}) = 0$ — watch the MINUS sign in front of the sum!',
    recommended_simulation: 'quadratic_parabola',
  },
  {
    topic_id: 'mth_07',
    subject_id: 'mathematics',
    topic_number: 7,
    module: 'Algebra',
    title: 'Variation',
    subtopics: ['Direct, inverse, joint and partial variation'],
    objectives: [
      'Translate word problems into algebraic variation equations',
      'Solve simultaneous equations arising from partial variation',
    ],
    summary_notes:
      '**4 Variation Templates**\n' +
      '- **Direct**: $y = kx$; **Inverse**: $y = \\frac{k}{x}$; **Joint**: $y = kxz$ ($x$ direct, $w$ inverse $\\implies y = \\frac{kx}{w}$).\n' +
      '- **Partial Variation**: Has TWO constants! e.g. "partly constant and partly varies with $x$": **$y = a + bx$** (solve simultaneously using two data pairs).',
    key_concepts: ['Partial variation always needs TWO constants (a + bx)', 'Find constant k from first given pair'],
    exam_focus: 'Do NOT write $y = kx$ when the question says *partly varies*—always write $y = a + b(\\dots)$.',
  },
  {
    topic_id: 'mth_08',
    subject_id: 'mathematics',
    topic_number: 8,
    module: 'Algebra',
    title: 'Inequalities & Linear Programming',
    subtopics: ['Linear & quadratic inequalities', 'Graphical solution & feasible regions'],
    objectives: [
      'Solve linear and quadratic inequalities and represent solution sets on number lines',
      'Identify feasible regions and optimize objective functions graphically',
    ],
    summary_notes:
      '**Sign-Flip Rule & Quadratic Inequalities**\n' +
      '- **Golden Rule**: Multiplying or dividing by a **negative** number **FLIPS** the inequality sign ($< \\leftrightarrow >$).\n' +
      '- **Quadratic $(x - a)(x - b) < 0$** (with $a < b$): Solution is **BETWEEN** the roots ($a < x < b$). For **$> 0$**: **OUTSIDE** ($x < a$ or $x > b$).',
    key_concepts: ['Dividing by negative flips sign', 'Product < 0 -> between roots; > 0 -> outside roots'],
    exam_focus: 'Max/min of a linear programming objective function always occurs at a **corner vertex** of the feasible region.',
  },
  {
    topic_id: 'mth_09',
    subject_id: 'mathematics',
    topic_number: 9,
    module: 'Algebra',
    title: 'Progressions (AP & GP)',
    subtopics: ['Arithmetic progression nth term & sum', 'Geometric progression nth term & sum', 'Sum to infinity'],
    objectives: [
      'Find the nth term and sum of first n terms of AP and GP',
      'Compute the sum to infinity of a convergent geometric series where $|r| < 1$',
    ],
    summary_notes:
      '**AP & GP Essentials**\n' +
      '- **AP** (common difference $d$): $T_n = a + (n-1)d$; $S_n = \\frac{n}{2}[2a + (n-1)d] = \\frac{n}{2}(a + l)$.\n' +
      '- **GP** (common ratio $r$): $T_n = a r^{n-1}$; $S_n = \\frac{a(1 - r^n)}{1 - r}$. **Sum to infinity** (ONLY if $|r| < 1$): **$S_\\infty = \\frac{a}{1 - r}$**.',
    key_concepts: ['AP uses $d = T_2 - T_1$; GP uses $r = T_2 / T_1$', '$S_\\infty = a / (1 - r)$ when $|r| < 1$'],
    exam_focus: 'Three consecutive AP terms satisfy $T_2 - T_1 = T_3 - T_2$; GP terms satisfy $T_2 / T_1 = T_3 / T_2$.',
  },
  {
    topic_id: 'mth_10',
    subject_id: 'mathematics',
    topic_number: 10,
    module: 'Algebra',
    title: 'Binary Operations',
    subtopics: ['Closure, commutativity & associativity', 'Identity & inverse elements'],
    objectives: [
      'Verify closure, commutative, associative, and distributive properties of binary operations',
      'Determine identity and inverse elements under defined operations',
    ],
    summary_notes:
      '**Identity ($e$) & Inverse ($a^{-1}$) Recipe**\n' +
      '- **Commutative**: $a * b = b * a$. **Associative**: $(a * b) * c = a * (b * c)$.\n' +
      '- **Identity ($e$)**: Solve **$a * e = a$** (must be independent of $a$!).\n' +
      '- **Inverse ($a^{-1}$)**: Once you find $e$, solve **$a * a^{-1} = e$**.',
    key_concepts: ['Find identity e from a * e = a first', 'Then find inverse a^-1 from a * a^-1 = e'],
    exam_focus: 'Watch out when $a * a^{-1} = e$ divides by zero—an element giving zero denominator has NO inverse!',
  },
  {
    topic_id: 'mth_11',
    subject_id: 'mathematics',
    topic_number: 11,
    module: 'Algebra',
    title: 'Matrices & Determinants',
    subtopics: ['Matrix addition & multiplication', '2x2 and 3x3 determinants', 'Inverse of 2x2 matrix & simultaneous systems'],
    objectives: [
      'Evaluate determinants of 2x2 and 3x3 matrices',
      'Find inverses of non-singular 2x2 matrices and solve linear systems',
    ],
    summary_notes:
      '**Determinants, Singular Matrices & 2×2 Inverse**\n' +
      '- For $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$: **$|A| = ad - bc$**. A matrix is **singular** (no inverse!) iff **$ad - bc = 0$**.\n' +
      '- **Inverse**: $A^{-1} = \\frac{1}{ad - bc} \\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$ (swap main diagonal, negate off-diagonal).\n' +
      '- **Multiplication**: Rows of 1st $\\times$ Columns of 2nd ($AB \\ne BA$ in general!).',
    key_concepts: ['Singular matrix iff determinant ad - bc = 0', 'Inverse swaps a <-> d and negates b, c'],
    exam_focus: 'JAMB frequently asks "Find $x$ if the matrix is singular"—just set $ad - bc = 0$ and solve!',
  },
  {
    topic_id: 'mth_12',
    subject_id: 'mathematics',
    topic_number: 12,
    module: 'Geometry & Trigonometry',
    title: 'Euclidean Geometry & Circle Theorems',
    subtopics: ['Angles on parallel lines & polygons', 'Congruent & similar triangles', 'Circle theorems & cyclic quadrilaterals'],
    objectives: [
      'Calculate interior/exterior angles of polygons',
      'Apply circle theorems (angle at centre, alternate segment, cyclic quadrilaterals)',
    ],
    summary_notes:
      '**Polygons & Must-Know Circle Theorems**\n' +
      '- **Polygons ($n$ sides)**: Sum of interior angles $= (n-2) \\times 180^\\circ$; Sum of ALL exterior angles $= \\mathbf{360^\\circ}$ always (regular exterior $= 360^\\circ/n$).\n' +
      '- **Circle Theorems**: Angle at centre $= 2 \\times$ angle at circumference; Angle in semicircle $= 90^\\circ$; Opposite angles of cyclic quadrilateral sum to $180^\\circ$; Radius $\\perp$ tangent ($90^\\circ$); **Alternate segment theorem** (angle between tangent & chord $=$ angle in alternate segment).',
    key_concepts: ['Sum of exterior angles of ANY convex polygon = 360°', 'Cyclic quad opposite angles sum to 180°'],
    exam_focus: 'For similar shapes with length ratio $k$, Area scales by **$k^2$** and Volume scales by **$k^3$**!',
  },
  {
    topic_id: 'mth_13',
    subject_id: 'mathematics',
    topic_number: 13,
    module: 'Geometry & Trigonometry',
    title: 'Mensuration (Areas, Volumes & Latitude/Longitude)',
    subtopics: ['Perimeter & area of plane shapes', 'Arcs, sectors & segments', 'Surface area & volume of solids', 'Earth geometry along parallels & meridians'],
    objectives: [
      'Compute lengths of arcs, areas of sectors/segments, and volumes of cones, cylinders, spheres, and frustums',
      'Calculate distances along great and small circles on the Earth’s surface',
    ],
    summary_notes:
      '**Arcs, Solids & Earth Geometry ($R \\approx 6400\\text{ km}$)**\n' +
      '- **Circle Sector ($\\theta$ deg)**: Arc $= \\frac{\\theta}{360} \\cdot 2\\pi r$; Sector Area $= \\frac{\\theta}{360}\\pi r^2$; Cone base radius from rolled sector: $r_{\\text{cone}} = \\frac{\\theta}{360} l$.\n' +
      '- **Solids**: Cone $V = \\frac{1}{3}\\pi r^2 h$, curved $A = \\pi r l$; Sphere $V = \\frac{4}{3}\\pi r^3$, $A = 4\\pi r^2$.\n' +
      '- **Earth Lat/Long**: Radius of parallel of latitude $\\alpha$ is **$r = R\\cos\\alpha$**. Distance along meridian/equator (Great Circle): $\\frac{\\Delta\\theta}{360} \\cdot 2\\pi R$; along latitude $\\alpha$ (Small Circle): $\\frac{\\Delta\\lambda}{360} \\cdot 2\\pi (R\\cos\\alpha)$.',
    key_concepts: ['Parallel of latitude radius = R cos(lat)', 'Same hemisphere -> subtract angles; N/S or E/W opposite -> add angles'],
    exam_focus: 'Always check whether two cities lie on opposite sides of the Prime Meridian ($E/W \\rightarrow \\text{add}$) or Equator ($N/S \\rightarrow \\text{add}$)!',
  },
  {
    topic_id: 'mth_14',
    subject_id: 'mathematics',
    topic_number: 14,
    module: 'Geometry & Trigonometry',
    title: 'Coordinate Geometry & Loci',
    subtopics: ['Distance & midpoint formulas', 'Gradient, parallel & perpendicular lines', 'Equation of straight line'],
    objectives: [
      'Find distances, midpoints, and gradients between two points',
      'Derive equations of parallel and perpendicular lines in the Cartesian plane',
    ],
    summary_notes:
      '**Lines, Gradients & Parallel/Perpendicular Tests**\n' +
      '- **Distance**: $\\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}$; **Midpoint**: $\\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}\\right)$.\n' +
      '- **Gradient**: $m = \\frac{y_2-y_1}{x_2-x_1} = \\tan\\theta$. Parallel: **$m_1 = m_2$**. **Perpendicular**: **$m_1 m_2 = -1$** ($m_2 = -1/m_1$).',
    key_concepts: ['Parallel: m1 = m2; Perpendicular: m1 × m2 = -1', 'Line eq: y - y1 = m(x - x1)'],
    exam_focus: 'Rewrite $ax + by + c = 0$ as $y = -\\frac{a}{b}x - \\frac{c}{b}$ before reading gradient $m = -a/b$!',
    recommended_simulation: 'linear_coordinate',
  },
  {
    topic_id: 'mth_15',
    subject_id: 'mathematics',
    topic_number: 15,
    module: 'Geometry & Trigonometry',
    title: 'Trigonometry, Special Angles & Bearings',
    subtopics: ['Trig ratios & special angles (30°, 45°, 60°)', 'Sine & cosine rules', 'Angles of elevation/depression', '3-figure bearings'],
    objectives: [
      'Determine exact trig values for 0°, 30°, 45°, 60°, 90° and their multiples without a scientific calculator',
      'Solve non-right triangles using Sine and Cosine rules',
      'Solve bearing and elevation/depression word problems',
    ],
    summary_notes:
      '**Special Angles, CAST Rule, Sine/Cosine Rules & Bearings**\n' +
      '- **Special Angles**: $\\sin 30^\\circ = \\cos 60^\\circ = \\frac{1}{2}$, $\\sin 45^\\circ = \\cos 45^\\circ = \\frac{\\sqrt{2}}{2}$, $\\sin 60^\\circ = \\cos 30^\\circ = \\frac{\\sqrt{3}}{2}$, $\\tan 30^\\circ = \\frac{1}{\\sqrt{3}}$, $\\tan 45^\\circ = 1$, $\\tan 60^\\circ = \\sqrt{3}$.\n' +
      '- **Identities**: $\\sin^2\\theta + \\cos^2\\theta = 1$, $1 + \\tan^2\\theta = \\sec^2\\theta$. **Sine Rule**: $\\frac{a}{\\sin A} = \\frac{b}{\\sin B}$; **Cosine Rule**: $a^2 = b^2 + c^2 - 2bc\\cos A$.',
    key_concepts: ['CAST quadrants: Q1 All +, Q2 Sin +, Q3 Tan +, Q4 Cos +', 'Back bearing = forward bearing ± 180°'],
    exam_focus: 'Always draw a N-S cross at BOTH points in a bearing problem and apply alternate interior angles.',
  },
  {
    topic_id: 'mth_16',
    subject_id: 'mathematics',
    topic_number: 16,
    module: 'Calculus',
    title: 'Differentiation & Its Applications',
    subtopics: ['First principles & power rule', 'Product, quotient & chain rules', 'Trig & exponential derivatives', 'Tangent/normal & maxima/minima'],
    objectives: [
      'Differentiate algebraic, trigonometric, logarithmic, and exponential functions',
      'Find turning points, classify maxima/minima, and solve rate-of-change problems',
    ],
    summary_notes:
      '**Derivatives & Turning Point Tests**\n' +
      '- $\\frac{d}{dx}(ax^n) = nax^{n-1}$; $\\frac{d}{dx}(\\sin kx) = k\\cos kx$; $\\frac{d}{dx}(\\cos kx) = -k\\sin kx$; $\\frac{d}{dx}(e^{kx}) = ke^{kx}$; $\\frac{d}{dx}(\\ln x) = 1/x$.\n' +
      '- **Product Rule**: $(uv)\' = u\'v + uv\'$; **Quotient Rule**: $(u/v)\' = \\frac{u\'v - uv\'}{v^2}$.\n' +
      '- **Stationary Points**: Set **$\\frac{dy}{dx} = 0$**. Then check $\\frac{d^2y}{dx^2}$: **$< 0$ = Maximum**, **$> 0$ = Minimum**!',
    key_concepts: ['Turning point at dy/dx = 0; d²y/dx² < 0 is Maximum, > 0 is Minimum', 'Normal gradient = -1 / tangent gradient'],
    exam_focus: 'Don’t forget the minus sign in $\\frac{d}{dx}(\\cos x) = -\\sin x$ and the chain factor when differentiating $(2x+1)^5$!',
  },
  {
    topic_id: 'mth_17',
    subject_id: 'mathematics',
    topic_number: 17,
    module: 'Calculus',
    title: 'Integration & Area Under Curves',
    subtopics: ['Indefinite integrals & substitution', 'Definite integrals', 'Area bounded by curves'],
    objectives: [
      'Integrate polynomial, trigonometric, and simple composite functions',
      'Evaluate definite integrals to determine areas under curves',
    ],
    summary_notes:
      '**Integration Rules & Area Under Curve**\n' +
      '- $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$ ($n \\ne -1$); $\\int \\frac{1}{x}\\,dx = \\ln|x| + C$; $\\int (ax+b)^n\\,dx = \\frac{(ax+b)^{n+1}}{a(n+1)} + C$.\n' +
      '- **Trig Integrals**: $\\int \\sin kx\\,dx = -\\frac{1}{k}\\cos kx + C$; $\\int \\cos kx\\,dx = \\frac{1}{k}\\sin kx + C$.\n' +
      '- **Area**: $A = \\int_a^b y\\,dx$ (split at any x-axis crossing below the axis!).',
    key_concepts: ['Add 1 to power, divide by new power (+ constant C for indefinite)', 'Definite integral evaluates F(b) - F(a)'],
    exam_focus: 'Remember $\\int \\sin x\\,dx = -\\cos x$ (MINUS sign!), the exact reverse of $\\cos x$ differentiation.',
  },
  {
    topic_id: 'mth_18',
    subject_id: 'mathematics',
    topic_number: 18,
    module: 'Statistics & Probability',
    title: 'Measures of Location & Dispersion',
    subtopics: ['Mean, median & mode (grouped/ungrouped)', 'Range, mean deviation, variance & standard deviation', 'Histograms, ogives & pie charts'],
    objectives: [
      'Compute mean, median, mode, variance, and standard deviation of distributions',
      'Interpret cumulative frequency curves (ogives) for quartiles and percentiles',
    ],
    summary_notes:
      '**Mean, Variance, Standard Deviation & Ogives**\n' +
      '- **Variance ($\\sigma^2$) & SD ($\\sigma$)**: $\\sigma^2 = \\frac{\\sum (x - \\bar{x})^2}{n} = \\frac{\\sum x^2}{n} - \\bar{x}^2$; $\\sigma = \\sqrt{\\sigma^2}$.\n' +
      '- **Scaling Effect**: Adding a constant $c$ to every data item shifts the **mean/median** by $+c$ but leaves **Range, Variance & SD UNCHANGED**!\n' +
      '- **Pie Chart**: Sector angle $= \\frac{\\text{part}}{\\text{total}} \\times 360^\\circ$. **Ogive**: Median = 50th percentile; Interquartile range $= Q_3 - Q_1$.',
    key_concepts: ['Adding a constant shifts Mean/Median but NEVER changes Standard Deviation', 'Mode on histogram is estimated from tallest bar'],
    exam_focus: 'Notice if a question gives Variance $= 16$, then Standard Deviation $= \\sqrt{16} = 4$ (don’t forget the square root!).',
  },
  {
    topic_id: 'mth_19',
    subject_id: 'mathematics',
    topic_number: 19,
    module: 'Statistics & Probability',
    title: 'Permutations, Combinations & Probability',
    subtopics: ['nPr and nCr counting', 'Arrangements with restrictions', 'Mutually exclusive & independent events', 'Conditional probability'],
    objectives: [
      'Solve arrangement and selection problems using permutations and combinations',
      'Compute probabilities of combined, independent, and mutually exclusive events',
    ],
    summary_notes:
      '**Counting ($^nP_r$ vs $^nC_r$) & Probability Laws**\n' +
      '- **Permutation (Order matters — arrange/seats/digits)**: $^nP_r = \\frac{n!}{(n-r)!}$; Circular arrangement of $n$ items $= (n-1)!$; word with repeated letters $= \\frac{n!}{p!q!}$.\n' +
      '- **Combination (Order doesn’t matter — committee/team/hand)**: $^nC_r = \\frac{n!}{r!(n-r)!}$.\n' +
      '- **Probability**: $P(A \\text{ or } B) = P(A) + P(B) - P(A \\cap B)$; Independent events: $P(A \\text{ and } B) = P(A) \\times P(B)$; Complement: $P(\\text{at least one}) = 1 - P(\\text{none})$.',
    key_concepts: ['Permutation = order matters; Combination = selection only', 'P(at least one) = 1 - P(none)'],
    exam_focus: 'In repeated-letter word arrangements like *MATHEMATICS* ($11! / (2!2!2!)$), ALWAYS divide by factorials of identical letters!',
  },

  // ======================== SCIENCE ELECTIVES (CUSTOM TRACKS) ========================
  {
    topic_id: 'agr_01',
    subject_id: 'agric',
    topic_number: 1,
    module: 'Agronomy & Soil Science',
    title: 'Soil Formation, Profile, Fertility & Nutrient Cycles',
    subtopics: ['Weathering of rocks', 'Soil horizons A-D', 'Organic manure vs NPK fertilizers', 'Erosion control'],
    objectives: [
      'Identify soil horizons and physical properties (texture, structure, pH)',
      'Calculate fertilizer application rates and compare erosion control practices',
    ],
    summary_notes:
      '**Soil Weathering, Profile Horizons & Fertilizers**\n' +
      '- **Horizons**: **O/A (Topsoil)** — dark, rich in humus & roots; **B (Subsoil)** — accumulated leached minerals/clay; **C** — partially weathered parent rock; **D (Bedrock)**.\n' +
      '- **NPK Roles**: **N** (leafy vegetative growth), **P** (rooting & flowering), **K** (tuber quality, disease resistance). Lime ($CaCO_3/CaO$) reduces soil acidity.',
    key_concepts: ['Topsoil (Horizon A) is richest in humus', 'NPK = Nitrogen (leaves), Phosphorus (roots), Potassium (fruits/tubers)'],
    exam_focus: 'Calculate pure nutrient mass in fertilizer bags using the N:P:K ratio percentage (e.g. 15-15-15 means 15% of each).',
  },
  {
    topic_id: 'agr_02',
    subject_id: 'agric',
    topic_number: 2,
    module: 'Crop & Animal Production',
    title: 'Crop Husbandry, Pests, Diseases & Livestock Management',
    subtopics: ['Cereals, legumes, tubers & tree crops', 'Plant pests & integrated pest management', 'Ruminant vs non-ruminant nutrition', 'Poultry & fish farming'],
    objectives: [
      'Describe cultural practices, diseases, and storage methods for major Nigerian crops',
      'Explain livestock housing, breeding systems, and disease prevention',
    ],
    summary_notes:
      '**Crop Diseases, Storage & Ruminant Physiology**\n' +
      '- **Major Crop Diseases**: *Cassava mosaic* (virus via whitefly), *Cocoa black pod* (*Phytophthora* fungus), *Groundnut rosette* (virus via aphid), *Maize smut* (fungus).\n' +
      '- **Ruminants (Cattle, Sheep, Goats)**: **4 stomach compartments** — **Rumen** (largest, bacterial cellulose fermentation), **Reticulum**, **Omasum**, **Abomasum** ("true stomach" secreting gastric enzymes).',
    key_concepts: ['4 ruminant chambers: Rumen, Reticulum, Omasum, Abomasum (true stomach)', 'Whitefly spreads cassava mosaic; Aphids spread groundnut rosette'],
    exam_focus: 'Remember that **Abomasum** is the ONLY ruminant compartment with digestive glands comparable to non-ruminant stomachs.',
  },
  {
    topic_id: 'cmp_01',
    subject_id: 'computer',
    topic_number: 1,
    module: 'Hardware & Data Representation',
    title: 'Number Systems, Logic Gates & Computer Architecture',
    subtopics: ['Binary, octal & hexadecimal conversions', 'ASCII & Unicode', 'AND, OR, NOT, NAND, NOR, XOR truth tables', 'CPU fetch-execute cycle & memory hierarchy'],
    objectives: [
      'Convert integers and fractions between binary, octal, decimal, and hexadecimal',
      'Construct truth tables and Boolean expressions for combined logic gates',
    ],
    summary_notes:
      '**Binary/Hex Shortcuts, Logic Gates & CPU Cycle**\n' +
      '- **Groupings**: 1 Octal digit = **3 bits**; 1 Hex digit = **4 bits** ($A=10 \\dots F=15$).\n' +
      '- **Universal Gates**: **NAND** & **NOR** can build any logic circuit. **XOR** outputs $1$ only when inputs are **different**.\n' +
      '- **CPU Fetch-Decode-Execute**: Program Counter -> MAR -> RAM -> MDR -> CIR -> Control Unit -> ALU & Accumulator.',
    key_concepts: ['Hex = 4 bits per digit; Octal = 3 bits per digit', 'NAND and NOR are universal logic gates'],
    exam_focus: 'In De Morgan’s Boolean laws: $\\overline{A \\cdot B} = \\bar{A} + \\bar{B}$ and $\\overline{A + B} = \\bar{A} \\cdot \\bar{B}$.',
  },
  {
    topic_id: 'cmp_02',
    subject_id: 'computer',
    topic_number: 2,
    module: 'Algorithms & Networking',
    title: 'Flowcharts, Algorithms, Databases & Computer Networks',
    subtopics: ['Algorithm pseudocode & flowcharts', 'Relational database keys & SQL basics', 'LAN/WAN topologies & OSI/TCP-IP', 'Cybersecurity & AI fundamentals'],
    objectives: [
      'Trace flowcharts and pseudocode loops to predict program output',
      'Compare network topologies, transmission media, and primary/foreign database keys',
    ],
    summary_notes:
      '**Flowchart Symbols, Database Keys & Networking**\n' +
      '- **Flowcharts**: Oval = Start/Stop; Parallelogram = Input/Output; Rectangle = Process; **Diamond = Decision (Yes/No)**.\n' +
      '- **Database Keys**: **Primary Key** uniquely identifies each table record (cannot be NULL); **Foreign Key** links to another table’s Primary Key.\n' +
      '- **Topologies & OSI**: *Star* (central switch — single-hub failure risk, easy cable fault isolation); *Mesh* (highest fault tolerance). Routers operate at **OSI Layer 3 (Network — IP)**; Switches at **Layer 2 (Data Link — MAC)**.',
    key_concepts: ['Diamond = Decision; Parallelogram = Input/Output', 'Switch = Layer 2 (MAC); Router = Layer 3 (IP)'],
    exam_focus: 'When tracing pseudocode loops (`FOR`, `WHILE`), write down a **trace table** of variable values step-by-step so you never miscount the final loop iteration!',
  },
  {
    topic_id: 'geo_01',
    subject_id: 'geography',
    topic_number: 1,
    module: 'Map Reading & Physical Geography',
    title: 'Topographic Maps, Rocks, Plate Tectonics & Weathering',
    subtopics: ['Scale conversion & gradients', 'Contour landforms (spurs, valleys, ridges)', 'Igneous, sedimentary & metamorphic rocks', 'Earthquakes, volcanism & denudation'],
    objectives: [
      'Calculate ground distances, gradients, and cross-sections from contour maps',
      'Explain rock cycle processes and tectonic landforms',
    ],
    summary_notes:
      '**Map Scales, Contours & The Rock Cycle**\n' +
      '- **Gradient**: $\\frac{\\text{Vertical Interval (rise in m)}}{\\text{Horizontal Equivalent (map dist × scale in m)}}$ expressed as **$1 : n$**.\n' +
      '- **Contour Landforms**: V-contours pointing **to higher ground = Valley**; V pointing **to lower ground = Spur**. Closely packed contours = steep slope (cliff); widely spaced = gentle slope.\n' +
      '- **Rocks**: *Igneous* (crystalline, no fossils — granite, basalt); *Sedimentary* (stratified, **contains fossils** — sandstone, limestone, coal); *Metamorphic* (altered by heat/pressure — limestone $\\to$ **marble**, granite $\\to$ **gneiss**, clay $\\to$ **slate**).',
    key_concepts: ['Gradient = Vertical Interval / Horizontal Equivalent (same units!)', 'Fossils occur almost exclusively in Sedimentary rocks'],
    exam_focus: 'In Representative Fraction (e.g. $1:50,000$), $1\\text{ cm}$ on the map equals **$0.5\\text{ km}$ ($500\\text{ m}$)** on the ground!',
  },
  {
    topic_id: 'geo_02',
    subject_id: 'geography',
    topic_number: 2,
    module: 'Climatology & Regional Geography',
    title: 'Atmosphere, Koppen Climate Classification & Geography of Nigeria',
    subtopics: ['Lapse rate & planetary winds', 'Koppen climate belts', 'Relief, drainage & economic geography of Nigeria'],
    objectives: [
      'Interpret rainfall-temperature graphs and climate zones',
      'Locate major Nigerian highlands, river basins, minerals, and agricultural belts',
    ],
    summary_notes:
      '**Climate Lapse Rate, Köppen Belts & Nigerian Physical Geography**\n' +
      '- **Environmental Lapse Rate**: Air cools by **$6.5^\\circ\\text{C}$ per $1000\\text{ m}$ ascent**! **Time calculation**: $15^\\circ\\text{ longitude} = 1\\text{ hour}$ ($4\\text{ min}$ per $1^\\circ$; East adds, West subtracts).\n' +
      '- **Nigeria’s Winds**: **SW Maritime trade wind** (from Atlantic, brings wet rainy season Apr–Oct) vs **NE Continental trade wind / Harmattan** (from Sahara, cool/dusty/dry Nov–Mar).\n' +
      '- **Minerals & Highlands**: Coal (**Enugu**), Tin & Columbite (**Jos Plateau**), Limestone (**Ewekoro, Gboko, Nkalagu**), Crude Oil (**Niger Delta**), Iron Ore (**Itakpe, Kogi**).',
    key_concepts: ['15° longitude = 1 hour; Lapse rate ≈ 6.5°C per 1000 m', 'SW Monsoon brings rain; NE Trade brings dry Harmattan'],
    exam_focus: 'Memorize Nigeria’s key river confluence (**Lokoja**: Niger + Benue) and main mineral-town pairs!',
  },
];

export const SYLLABUS_TOPICS: SyllabusTopic[] = [
  ...ENGLISH_TOPICS,
  ...MATHEMATICS_AND_ELECTIVE_TOPICS.filter((t) => t.subject_id === 'mathematics'),
  ...PHYSICS_TOPICS,
  ...CHEMISTRY_TOPICS,
  ...BIOLOGY_TOPICS,
  ...MATHEMATICS_AND_ELECTIVE_TOPICS.filter((t) =>
    t.subject_id === 'agric' || t.subject_id === 'computer' || t.subject_id === 'geography',
  ),
];

export function getTopicsForSubject(subjectId: SubjectId): SyllabusTopic[] {
  return SYLLABUS_TOPICS.filter((t) => t.subject_id === subjectId).sort((a, b) => a.topic_number - b.topic_number);
}
