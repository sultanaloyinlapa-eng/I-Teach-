export interface ComprehensionQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  evidenceParagraph: number; // 0-based index into paragraphs
  explanation: string;
}

export interface ComprehensionPassage {
  id: string;
  title: string;
  discourseType: string;
  wordCountLabel: string;
  paragraphs: string[];
  questions: ComprehensionQuestion[];
}

export const COMPREHENSION_PASSAGES: ComprehensionPassage[] = [
  {
    id: 'comp_1',
    title: 'Beyond Examination Cramming',
    discourseType: 'Argumentation / Education',
    wordCountLabel: '~195 words · 5 JAMB Questions',
    paragraphs: [
      'For decades, public commentary on secondary education has mistaken examination statistics for genuine learning. Every May, billboards celebrate distinctions while employers quietly lament that fresh graduates struggle to apply elementary principles outside memorized templates. When schooling becomes a rehearsal for predictable past papers, curiosity is the first casualty.',
      'True mastery develops slowly when students interrogate why a law holds rather than merely chanting its symbolic shortcut. A learner who derives the motion equations from a velocity-time graph rarely panics when an examiner twists the wording of a problem. Conversely, the candidate who relies solely on rote mnemonics collapses the moment a question swaps a known variable for an unfamiliar context.',
      'Reforming this habit does not require discarding testing altogether; rather, it demands assessment that rewards reasoning over mechanical recall. Once classrooms value explanation as highly as speed, grades cease to be hollow trophies and once again reflect durable competence.',
    ],
    questions: [
      {
        id: 'c1_q1',
        question: 'What is the central argument of the passage?',
        options: [
          'Public examinations should be abolished in secondary schools.',
          'Education should prioritize conceptual understanding over rote memorization.',
          'Employers should conduct secondary school examinations.',
          'Billboards celebrating student distinctions are illegal.',
        ],
        correctIndex: 1,
        evidenceParagraph: 1,
        explanation:
          'Paragraphs 1–3 contrast rote memorization with genuine conceptual understanding and call for assessments that reward reasoning.',
      },
      {
        id: 'c1_q2',
        question: 'What is the writer’s attitude toward celebrating examination statistics alone?',
        options: [
          'Enthusiastic approval',
          'Indifference',
          'Critical scepticism',
          'Hostile anger toward teachers',
        ],
        correctIndex: 2,
        evidenceParagraph: 0,
        explanation:
          'Using phrases like "mistaken examination statistics for genuine learning" and "hollow trophies" shows critical scepticism.',
      },
      {
        id: 'c1_q3',
        question: 'In paragraph 1, the word "casualty" as used in "curiosity is the first casualty" means',
        options: [
          'a hospital patient',
          'something lost or destroyed first',
          'an examination invigilator',
          'a careless calculation error',
        ],
        correctIndex: 1,
        evidenceParagraph: 0,
        explanation:
          'Figuratively, "first casualty" means the earliest victim or quality lost when cramming takes over.',
      },
      {
        id: 'c1_q4',
        question:
          'What is the grammatical name and function of "who derives the motion equations from a velocity-time graph" in paragraph 2?',
        options: [
          'Noun clause; object of the verb "panics"',
          'Adjectival (relative) clause; qualifies the noun "learner"',
          'Adverbial clause of condition; modifies "rarely"',
          'Participial phrase; subject of the sentence',
        ],
        correctIndex: 1,
        evidenceParagraph: 1,
        explanation:
          'Introduced by the relative pronoun "who", it modifies the preceding noun "learner", making it an adjectival/relative clause.',
      },
      {
        id: 'c1_q5',
        question: 'According to paragraph 3, what does reforming cramming habits require?',
        options: [
          'Eliminating all classroom tests immediately',
          'Increasing the speed of rote drilling',
          'Designing assessments that reward reasoning alongside recall',
          'Banning employers from interviewing graduates',
        ],
        correctIndex: 2,
        evidenceParagraph: 2,
        explanation:
          'Paragraph 3 explicitly states reform "demands assessment that rewards reasoning over mechanical recall."',
      },
    ],
  },
  {
    id: 'comp_2',
    title: 'Urban Wetlands as Silent Flood Barriers',
    discourseType: 'Exposition / Ecology',
    wordCountLabel: '~200 words · 5 JAMB Questions',
    paragraphs: [
      'Across rapidly expanding coastal cities, concrete drainage channels are frequently hailed as the ultimate remedy for seasonal flooding. Yet engineers increasingly concede that concrete alone merely accelerates storm runoff downstream, overwhelming low-lying neighbourhoods within minutes of a torrential downpour.',
      'Natural wetlands—swamps, reed beds, and mangrove fringes—perform the opposite service silently. Their spongy organic soils absorb excess rainwater like gigantic reservoirs and release it gradually into aquifers and creeks. In addition, tangled mangrove roots anchor coastal mud against tidal erosion while filtering heavy metals and domestic silt before water reaches open lagoons.',
      'Whenever urban developers reclaim wetlands with sand-filling for luxury estates, they erase a city’s cheapest flood insurance. Preserving remaining urban marshes alongside well-maintained drains offers a far more resilient defence than concrete walls built in isolation.',
    ],
    questions: [
      {
        id: 'c2_q1',
        question: 'Why do concrete drainage channels sometimes worsen flooding in low-lying areas?',
        options: [
          'Concrete absorbs too much groundwater.',
          'They speed up the flow of storm water downstream too rapidly.',
          'They block evaporation from the lagoon.',
          'Engineers refuse to build them near coastal cities.',
        ],
        correctIndex: 1,
        evidenceParagraph: 0,
        explanation:
          'Paragraph 1 explains that concrete channels accelerate storm runoff downstream, overwhelming low-lying neighbourhoods.',
      },
      {
        id: 'c2_q2',
        question: 'Which TWO services do mangrove roots perform in paragraph 2?',
        options: [
          'Generating electricity and desalination',
          'Stabilizing coastal mud and filtering pollutants',
          'Replacing aquifers and blocking rainfall',
          'Speeding up storm runoff and drying swamps',
        ],
        correctIndex: 1,
        evidenceParagraph: 1,
        explanation:
          'Paragraph 2 notes mangrove roots "anchor coastal mud against tidal erosion" and filter "heavy metals and domestic silt".',
      },
      {
        id: 'c2_q3',
        question: 'The phrase "silent flood barriers" in the title is an example of',
        options: ['Personification / Metaphor', 'Oxymoron', 'Onomatopoeia', 'Euphemism'],
        correctIndex: 0,
        evidenceParagraph: 1,
        explanation:
          'Calling wetlands "silent" and "barriers" personifies their quiet ecological work while metaphorically comparing them to flood walls.',
      },
      {
        id: 'c2_q4',
        question: 'In paragraph 3, "reclaim" most nearly means',
        options: [
          'demand back a stolen wetland',
          'convert marshland into dry building land by filling it',
          'replant mangrove trees along a river',
          'insure luxury estates against storms',
        ],
        correctIndex: 1,
        evidenceParagraph: 2,
        explanation:
          '"Reclaim wetlands with sand-filling" refers to converting waterlogged land into dry land for construction.',
      },
      {
        id: 'c2_q5',
        question: 'What solution does the writer recommend at the end of the passage?',
        options: [
          'Demolishing all concrete drainage channels',
          'Relocating every coastal city inland',
          'Combining protected urban wetlands with well-maintained drains',
          'Replacing mangrove swamps with tidal walls',
        ],
        correctIndex: 2,
        evidenceParagraph: 2,
        explanation:
          'The final sentence recommends "preserving remaining urban marshes alongside well-maintained drains".',
      },
    ],
  },
  {
    id: 'comp_3',
    title: 'The Quiet Threat of Self-Medication',
    discourseType: 'Exposition / Public Health',
    wordCountLabel: '~190 words · 5 JAMB Questions',
    paragraphs: [
      'At the first hint of a headache or mild fever, many commuters bypass clinics entirely and purchase an assortment of capsules from roadside kiosks. While over-the-counter painkillers offer temporary comfort, unprescribed antibiotics pose a far graver hazard than most buyers suspect.',
      'Antibiotics target bacteria, not the viruses responsible for common colds and seasonal flu. Taking them indiscriminately wipes out beneficial gut microbes while leaving the hardiest bacteria alive. Those surviving strains multiply and pass on genetic resistance, turning once-treatable infections such as typhoid or pneumonia into stubborn, life-threatening illnesses.',
      'Equally troubling is the habit of halting a prescribed course as soon as symptoms subside. Completing the full dosage under qualified medical guidance is not bureaucratic fussiness; it is the indispensable safeguard that keeps everyday medicines effective for the entire community.',
    ],
    questions: [
      {
        id: 'c3_q1',
        question: 'According to paragraph 2, why are antibiotics ineffective against the common cold?',
        options: [
          'Roadside kiosks store them in direct sunlight.',
          'The common cold is caused by viruses, whereas antibiotics target bacteria.',
          'Beneficial gut microbes destroy antibiotics immediately.',
          'Cold symptoms always disappear before pills take effect.',
        ],
        correctIndex: 1,
        evidenceParagraph: 1,
        explanation:
          'Paragraph 2 explicitly states: "Antibiotics target bacteria, not the viruses responsible for common colds".',
      },
      {
        id: 'c3_q2',
        question: 'How does stopping a prescribed antibiotic course early worsen resistance?',
        options: [
          'It turns the antibiotic into a virus.',
          'It spares the toughest bacteria, allowing resistant strains to multiply.',
          'It forces clinics to charge higher fees.',
          'It stops beneficial gut microbes from multiplying forever.',
        ],
        correctIndex: 1,
        evidenceParagraph: 1,
        explanation:
          'Stopping early or taking sub-optimal doses leaves the hardiest bacteria alive to multiply and pass on resistance.',
      },
      {
        id: 'c3_q3',
        question: 'In paragraph 3, "indispensable" can best be replaced by',
        options: ['optional', 'essential', 'expensive', 'temporary'],
        correctIndex: 1,
        evidenceParagraph: 2,
        explanation:
          '"Indispensable safeguard" means an absolutely necessary / essential protection.',
      },
      {
        id: 'c3_q4',
        question: 'What is the tone of the writer throughout the passage?',
        options: ['Satirical and mocking', 'Cautionary and informative', 'Nostalgic', 'Hostile toward pharmacists'],
        correctIndex: 1,
        evidenceParagraph: 2,
        explanation:
          'The author calmly explains biological facts and warns readers about public health consequences—cautionary and informative.',
      },
      {
        id: 'c3_q5',
        question: 'Which statement best summarizes the passage?',
        options: [
          'Roadside kiosks should stop selling headache tablets.',
          'Misusing antibiotics through self-medication and incomplete doses breeds dangerous drug resistance.',
          'Typhoid and pneumonia can only be prevented by avoiding commuters.',
          'Doctors prescribe too many days of medication out of bureaucracy.',
        ],
        correctIndex: 1,
        evidenceParagraph: 1,
        explanation:
          'This option synthesizes paragraphs 1, 2, and 3 into one complete, accurate summary.',
      },
    ],
  },
];

export interface ClozeGap {
  gapNumber: number;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ClozePassage {
  id: string;
  title: string;
  register: string;
  // Text contains tokens {{1}} .. {{10}}
  templateText: string;
  gaps: ClozeGap[];
}

export const CLOZE_PASSAGES: ClozePassage[] = [
  {
    id: 'cloze_1',
    title: 'Clinical Consultation & Diagnosis',
    register: 'Medical & Health Register (10 JAMB Gaps)',
    templateText:
      'When a patient arrives at the outpatient {{1}} complaining of persistent fever, the attending physician begins by taking a detailed medical {{2}}. Rather than jumping straight to conclusions, the doctor carefully examines observable {{3}} such as pulse rate and pallor alongside the {{4}} reported by the patient. To confirm whether the illness is malaria or enteric fever, blood samples are sent to the {{5}} for microscopic screening. Once the test results arrive, the doctor can {{6}} the exact infection and {{7}} an appropriate course of tablets. The pharmacist then {{8}} the drugs with clear instructions on the {{9}} to prevent accidental overdose. Finally, a follow-up visit is scheduled to monitor the patient’s {{10}} and ensure full recovery.',
    gaps: [
      {
        gapNumber: 1,
        options: ['ward', 'clinic', 'theatre', 'mortuary'],
        correctIndex: 1,
        explanation: 'An "outpatient clinic" handles patients who are not admitted overnight.',
      },
      {
        gapNumber: 2,
        options: ['history', 'biography', 'chronicle', 'memoir'],
        correctIndex: 0,
        explanation: '"Medical history" is the standard clinical collocation for past health records.',
      },
      {
        gapNumber: 3,
        options: ['signs', 'clues', 'guesses', 'notices'],
        correctIndex: 0,
        explanation: 'Clinically, objective findings measured by a doctor (pulse, temperature) are "signs".',
      },
      {
        gapNumber: 4,
        options: ['signals', 'symptoms', 'verdicts', 'rumours'],
        correctIndex: 1,
        explanation: '"Symptoms" are subjective feelings reported by the patient (nausea, headache).',
      },
      {
        gapNumber: 5,
        options: ['pharmacy', 'laboratory', 'dispensary', 'reception'],
        correctIndex: 1,
        explanation: 'Microscopic screening of blood samples happens in a medical laboratory.',
      },
      {
        gapNumber: 6,
        options: ['diagnose', 'detect', 'invent', 'operate'],
        correctIndex: 0,
        explanation: 'Doctors "diagnose" an illness after reviewing clinical tests.',
      },
      {
        gapNumber: 7,
        options: ['subscribe', 'prescribe', 'inscribe', 'proscribe'],
        correctIndex: 1,
        explanation: 'Doctors "prescribe" medication; patients "subscribe" to magazines.',
      },
      {
        gapNumber: 8,
        options: ['dispenses', 'discards', 'exhibits', 'manufactures'],
        correctIndex: 0,
        explanation: 'Pharmacists "dispense" prescribed medicines to patients.',
      },
      {
        gapNumber: 9,
        options: ['portion', 'dosage', 'ration', 'measure'],
        correctIndex: 1,
        explanation: 'Correct quantity and timing of medicine is called the "dosage".',
      },
      {
        gapNumber: 10,
        options: ['prognosis', 'convalescence', 'relapse', 'discharge'],
        correctIndex: 1,
        explanation: '"Convalescence" is the gradual recovery phase following an illness.',
      },
    ],
  },
  {
    id: 'cloze_2',
    title: 'Post-Harvest Grain Storage',
    register: 'Agricultural Economics Register (10 JAMB Gaps)',
    templateText:
      'Every harvest season, smallholder farmers celebrate bumper {{1}} of maize and cowpea, yet nearly a third of the produce spoils before reaching urban markets. The primary culprit is inadequate post-harvest {{2}}. Newly harvested grains retain high moisture levels; if bagged immediately, fungi multiply rapidly and release dangerous {{3}} that render the food unsafe. Extension officers therefore advise farmers to dry crops thoroughly on raised platforms until moisture drops to a safe {{4}}. Next, the dried grain is poured into airtight hermetic bags or galvanized {{5}} to cut off oxygen supply. Without oxygen, destructive storage {{6}} such as weevils suffocate naturally without the farmer spraying toxic {{7}}. Cooperatives that invest in shared solar dryers also gain stronger bargaining {{8}} because they can hold stock until seasonal scarcity raises market {{9}}. In the long run, curbing post-harvest loss boosts rural {{10}} without clearing an extra hectare of forest.',
    gaps: [
      {
        gapNumber: 1,
        options: ['yields', 'profits', 'budgets', 'seedlings'],
        correctIndex: 0,
        explanation: 'Crop output from farmland is termed agricultural "yields" ("bumper yields" is a classic collocation).',
      },
      {
        gapNumber: 2,
        options: ['storage', 'ploughing', 'irrigation', 'weeding'],
        correctIndex: 0,
        explanation: 'The title and context focus on protecting grain after harvest—post-harvest "storage".',
      },
      {
        gapNumber: 3,
        options: ['toxins', 'fertilizers', 'vitamins', 'nutrients'],
        correctIndex: 0,
        explanation: 'Storage fungi (like *Aspergillus*) produce harmful mycotoxins ("toxins").',
      },
      {
        gapNumber: 4,
        options: ['threshold', 'height', 'perimeter', 'altitude'],
        correctIndex: 0,
        explanation: 'Safe moisture "threshold" means the maximum acceptable limit.',
      },
      {
        gapNumber: 5,
        options: ['silos', 'furrows', 'terraces', 'paddies'],
        correctIndex: 0,
        explanation: '"Silos" are sealed vertical structures built specifically for storing bulk grain.',
      },
      {
        gapNumber: 6,
        options: ['pests', 'predators', 'pollinators', 'saprophytes'],
        correctIndex: 0,
        explanation: 'Weevils damaging stored grain are storage "pests".',
      },
      {
        gapNumber: 7,
        options: ['pesticides', 'herbicides', 'vaccines', 'hormones'],
        correctIndex: 0,
        explanation: 'Chemicals sprayed to kill insects/weevils are "pesticides" (herbicides kill weeds).',
      },
      {
        gapNumber: 8,
        options: ['power', 'force', 'energy', 'velocity'],
        correctIndex: 0,
        explanation: '"Bargaining power" is the standard economic collocation.',
      },
      {
        gapNumber: 9,
        options: ['prices', 'taxes', 'wages', 'fines'],
        correctIndex: 0,
        explanation: 'Scarcity raises the selling "prices" of stored commodities.',
      },
      {
        gapNumber: 10,
        options: ['income', 'erosion', 'migration', 'famine'],
        correctIndex: 0,
        explanation: 'Preventing spoilage allows farmers to earn higher "income".',
      },
    ],
  },
];

export interface NovelCharacter {
  name: string;
  role: string;
  traits: string;
}

export interface NovelPlotStage {
  stage: string;
  chapters: string;
  summary: string;
}

export interface NovelQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const NOVEL_GUIDE = {
  title: 'Wounds to Wings: A Journey of Reclamation and Rise',
  author: 'Samuel Adekoya',
  setting: 'Contemporary Nigeria (home of Mr. Mike, Uncle Deji’s household, streets, courts, and Ade’s eye hospital)',
  overview:
    'Written by Samuel Adekoya, this 11-chapter coming-of-age (bildungsroman) novel is narrated in the first person by Ade Deji—a brilliant student who scores top WAEC grades and dreams of becoming an ophthalmologist. After losing his devoted father Mr. Mike to a sudden laryngospasm in Chapter 2, Ade endures exploitation and false accusation under Aunt (Mrs.) Deji and cousin David, refuses crime on the streets, clears businesswoman Mrs. Bunmi Akintunde using audio recorded on a Nokia phone, and rises—through mentorship and grit—to restore his estranged aunt’s sight and forgive her.',
  characters: [
    {
      name: 'Ade Deji',
      role: 'Protagonist & First-Person Narrator',
      traits:
        'Resilient, academically gifted teenager with a dream of becoming an eye surgeon (ophthalmologist). Survives bereavement, hawking, false framing, and homelessness without surrendering his integrity.',
    },
    {
      name: 'Mr. Mike',
      role: 'Ade’s Father (Company Secretary)',
      traits:
        'Loving, disciplined single father who teaches Ade the parable of Agbara and Ara in Chapter 1 ("Reality Check") before dying tragically of asphyxia from a laryngospasm in Chapter 2.',
    },
    {
      name: 'Uncle Deji & Mrs. Deji',
      role: 'Ade’s Paternal Uncle & His Wife (Lawyer / Drinks Trader)',
      traits:
        'Uncle Deji is largely absent and battles addiction. Mrs. Deji exploits Ade’s earnings, forces him to hawk, and evicts him—yet later loses her sight, which Ade compassionately restores.',
    },
    {
      name: 'Simi (Similoluwa) & David',
      role: 'Uncle Deji’s Children (Ade’s Cousins)',
      traits:
        'Simi is empathetic, secretly bringing Ade books and connecting him with her school counsellor. David is cold and malicious, falsely labelling a suspicious powder "cocaine" to frame Ade.',
    },
    {
      name: 'Mr. Fredrick Induibuisi',
      role: 'Simi’s School Counsellor & Ade’s Mentor',
      traits:
        'Guides Ade on structured goal-setting (SMART goals) and gives him a Nokia phone—the very device that later records crucial evidence in court.',
    },
    {
      name: 'Mrs. Bunmi Akintunde',
      role: 'Wealthy Businesswoman & Ade’s Adoptive Mother',
      traits:
        'Falsely accused of poisoning her business partner Clara. After Ade’s audio evidence clears her name in court, she adopts Ade and sponsors his medical education.',
    },
    {
      name: 'Jerry & Mr. Nagoma Maikasua',
      role: 'Childhood Friend (Jerry) & Mrs. Bunmi’s Driver/Gateman (Nagoma)',
      traits:
        'Jerry chooses crime and ends up crippled by bullet wounds in a high-risk prison wing, underscoring moral contrast. Nagoma serves as a steady, supportive guide in Mrs. Bunmi’s household.',
    },
  ] as NovelCharacter[],
  plotArc: [
    {
      stage: '1. Reality Check & Bereavement',
      chapters: 'Chapters 1–2',
      summary:
        'Ade celebrates stellar WAEC results and learns the parable of Agbara and Ara during a family zoo trip. Tragedy hits when Mr. Mike suffers a fatal laryngospasm, leaving Ade orphaned in Uncle Deji’s custody.',
    },
    {
      stage: '2. Exploitation, Framing & Homelessness',
      chapters: 'Chapters 3–5',
      summary:
        'Mrs. Deji seizes Ade’s earnings and forces him to hawk until cousin David maliciously labels a powder "cocaine", getting Ade thrown onto the streets. Homeless, Ade rejects friend Jerry’s criminal temptations and meets mentor Mr. Fredrick.',
    },
    {
      stage: '3. The Nokia Recording & Legal Vindication',
      chapters: 'Chapters 6–7',
      summary:
        'Training in graphic design to rebuild his life, Ade captures audio evidence on his Nokia phone that exonerates Mrs. Bunmi Akintunde from a wrongful poisoning charge involving her partner Clara.',
    },
    {
      stage: '4. Rise, Sight Restoration & Forgiveness',
      chapters: 'Chapters 8–11',
      summary:
        'Mrs. Bunmi adopts Ade and funds medical school; he qualifies as an ophthalmologist and opens a specialist eye hospital. During prison outreach he counsels Jerry, and when Simi brings a blind Mrs. Deji to his clinic, Ade restores her sight and forgives her.',
    },
  ] as NovelPlotStage[],
  themes: [
    {
      title: 'Resilience: Turning Wounds into Wings',
      note: 'Grief, abuse, and homelessness become fuel for Ade’s growth rather than excuses for bitterness or crime.',
    },
    {
      title: 'Moral Integrity vs. Temptation',
      note: 'Ade resists Jerry’s criminal shortcuts even while destitute; honesty directly unlocks his breakthrough in court.',
    },
    {
      title: 'Mentorship, Planning & Education',
      note: 'Mr. Mike’s parable of steady effort (Ara), Mr. Fredrick’s SMART goals, and Mrs. Bunmi’s sponsorship show how guidance transforms potential.',
    },
    {
      title: 'Redemption & Radical Forgiveness',
      note: 'Healing Mrs. Deji—the aunt who once evicted him—proves true freedom comes from grace rather than vengeance.',
    },
  ],
  devices: [
    'Title Symbolism ("Wounds to Wings"): "Wounds" represent Ade’s trauma, grief, and false accusation; "Wings" signify healing, independence, and soaring success.',
    'Parable & Allegory (Agbara and Ara): Contrasts erratic bursts of force (Agbara) with steady, planned persistence (Ara) in Chapter 1.',
    'First-Person Point of View: Ade narrates his own story directly, giving emotional immediacy to his fear, resolve, and eventual grace.',
    'Poetic Justice & Reversal of Fortune: The boy Mrs. Deji evicted for false drug allegations later becomes the eye surgeon who restores her sight; Jerry’s criminal shortcut ends in prison.',
  ],
  quiz: [
    {
      id: 'nov_1',
      question: 'Who is the author of the JAMB prescribed novel "Wounds to Wings: A Journey of Reclamation and Rise"?',
      options: ['Kabir Alabi Garba', 'Samuel Adekoya', 'Wale Okediran', 'Helon Habila'],
      correctIndex: 1,
      explanation: '"Wounds to Wings" is written by Samuel Adekoya, a Nigerian writer and registered nurse.',
    },
    {
      id: 'nov_2',
      question: 'Who is the protagonist and first-person narrator of "Wounds to Wings"?',
      options: ['David Deji', 'Ade Deji', 'Jerry', 'Nagoma Maikasua'],
      correctIndex: 1,
      explanation: 'Ade Deji narrates his own journey from bereavement and homelessness to becoming an ophthalmologist.',
    },
    {
      id: 'nov_3',
      question: 'What medical emergency causes the death of Ade’s father, Mr. Mike, in Chapter 2?',
      options: [
        'Hypertensive stroke',
        'Asphyxia resulting from a laryngospasm',
        'Acute kidney failure',
        'Road traffic accident',
      ],
      correctIndex: 1,
      explanation: 'Mr. Mike dies suddenly from asphyxia triggered by a laryngospasm in Chapter 2.',
    },
    {
      id: 'nov_4',
      question: 'In the parable of "Agbara and Ara" told by Ade’s father in Chapter 1, what does Ara represent?',
      options: [
        'Reckless physical strength used all at once',
        'Steady, consistent effort and careful planning',
        'Escaping responsibility through shortcuts',
        'Accumulating wealth without education',
      ],
      correctIndex: 1,
      explanation: 'Ara succeeds through steady, disciplined effort, contrasting with Agbara’s erratic bursts of strength.',
    },
    {
      id: 'nov_5',
      question: 'How does Ade’s cousin David trigger Ade’s eviction from Uncle Deji’s house?',
      options: [
        'He accuses Ade of failing his WAEC exams.',
        'He maliciously claims a suspicious powder in the house is cocaine.',
        'He steals Mrs. Deji’s drinks stock and blames Simi.',
        'He reports Ade to the school principal for truancy.',
      ],
      correctIndex: 1,
      explanation: 'David frames Ade by labelling a powder in the house "cocaine", leading Mrs. Deji to cast Ade out.',
    },
    {
      id: 'nov_6',
      question: 'Who introduces Ade to SMART goal-setting and gives him a Nokia phone?',
      options: [
        'Uncle Deji',
        'Mr. Nagoma Maikasua',
        'Mr. Fredrick Induibuisi',
        'Mr. Mike',
      ],
      correctIndex: 2,
      explanation: 'Mr. Fredrick Induibuisi (Simi’s school counsellor) mentors Ade on SMART goals and gives him the Nokia phone.',
    },
    {
      id: 'nov_7',
      question: 'How does Ade earn the gratitude and adoption of Mrs. Bunmi Akintunde?',
      options: [
        'He works as her full-time houseboy for ten years.',
        'Audio recorded on his Nokia phone clears her of falsely poisoning her partner Clara.',
        'He lends her money from his hawking savings.',
        'He treats her daughter at Uncle Deji’s clinic.',
      ],
      correctIndex: 1,
      explanation: 'Ade’s Nokia phone recording proves Mrs. Bunmi’s innocence in the Clara poisoning trial.',
    },
    {
      id: 'nov_8',
      question: 'What medical specialty does Ade qualify in after Mrs. Bunmi sponsors his education?',
      options: ['Cardiology', 'Ophthalmology (eye surgeon)', 'Orthopaedics', 'Paediatrics'],
      correctIndex: 1,
      explanation: 'Ade achieves his childhood dream of becoming an ophthalmologist and opens a specialist eye hospital.',
    },
    {
      id: 'nov_9',
      question: 'What becomes of Ade’s childhood friend Jerry, who chose a life of crime?',
      options: [
        'He becomes a wealthy hotel owner abroad.',
        'He is crippled by bullet wounds in a high-risk prison wing.',
        'He becomes a lawyer defending Mrs. Bunmi.',
        'He joins Ade as a graphic designer.',
      ],
      correctIndex: 1,
      explanation: 'Ade later encounters Jerry during prison outreach—crippled by bullet wounds in a high-risk wing.',
    },
    {
      id: 'nov_10',
      question: 'How is the conflict between Ade and Mrs. Deji resolved in the closing chapters?',
      options: [
        'Ade refuses to admit her into his hospital.',
        'Ade successfully performs surgery to restore her sight and forgives her completely.',
        'Mrs. Deji leaves Nigeria permanently without seeing Ade.',
        'Simi testifies against Mrs. Deji in court.',
      ],
      correctIndex: 1,
      explanation: 'When Simi brings a blind Mrs. Deji to Ade’s hospital, he restores her sight and grants full forgiveness.',
    },
  ] as NovelQuestion[],
};
