import type { SyllabusTopic } from '../types';

export const ENGLISH_TOPICS: SyllabusTopic[] = [
  {
    topic_id: 'eng_01',
    subject_id: 'english',
    topic_number: 1,
    module: 'Section A: Comprehension & Summary',
    title: 'Comprehension Passages, Tone & Inference',
    subtopics: [
      'Passage discourse types: description, narration, exposition, argumentation/persuasion (~200 words)',
      'Comprehension of whole or part of a passage (main points & topic sentences)',
      'Contextual meaning of words, phrases, clauses, figures of speech & idioms',
      'Coherence, logical reasoning, deductions, attitude, mood & writer’s intention',
    ],
    objectives: [
      'Identify main points and topic sentences in passages of varying disciplines',
      'Determine implied meanings and make logical deductions strictly from the passage',
      'Identify the grammatical functions of words, phrases, clauses, and figurative/idiomatic expressions',
      'Deduce or infer the writer’s intentions including mood, attitude to the subject matter, and opinion',
    ],
    summary_notes:
      '**Official JAMB Section A Breakdown (5 Questions on 1 Comprehension Passage (~200 words))**\n' +
      '- **4 Passage Modes**: Description (sensory details), Narration (events over time), Exposition (explains facts/science/processes), Argumentation/Persuasion (takes a stand to convince the reader).\n' +
      '- **Topic Sentence & Main Idea**: Usually the first or last sentence of a paragraph; never pick an option that brings in outside facts not stated or implied in the text.\n' +
      '- **Tone, Mood & Attitude**: Distinguish *tone* (writer’s voice—e.g. objective, satirical, indignant, optimistic, cautious) from *mood* (feeling created in the reader). Watch transition words like *however, ironically, regrettably*.\n' +
      '- **Grammatical Function in Context**: Identify whether a quoted clause/phrase is a *Noun Clause* (answers "what?", acts as subject/object), *Adjectival/Relative Clause* (modifies a preceding noun, starts with *who, which, that*), or *Adverbial Clause* (shows time, reason, condition, contrast).',
    key_concepts: [
      '4 passage registers (~200 words each)',
      'Topic sentence = central claim of paragraph',
      'Figurative & idiomatic context replacement test',
      'Noun vs Adjectival vs Adverbial clause functions',
    ],
    exam_focus: 'Never use outside knowledge—every JAMB comprehension answer must be provable directly from lines inside the passage.',
  },
  {
    topic_id: 'eng_07',
    subject_id: 'english',
    topic_number: 2,
    module: 'Section A: Comprehension & Summary',
    title: 'Summary Passage & Synthesis of Ideas',
    subtopics: [
      '1 Summary passage (~200 words across disciplines) — 5 UTME questions',
      'Art of combining distinct or separate pieces of information into a complete whole',
      'Eliminating illustrations, repetitions, statistics & parenthetical asides',
      'Choosing the most accurate single-sentence title or overarching thesis',
    ],
    objectives: [
      'Distill core arguments from separate paragraphs without losing essential meaning',
      'Distinguish primary ideas from supporting illustrations, analogies, and examples',
      'Synthesize related points across a passage into concise, accurate summary statements',
    ],
    summary_notes:
      '**JAMB Official Definition of Synthesis of Ideas (5 Questions)**\n' +
      '- *JAMB Note*: "Synthesis of ideas means the art of combining distinct or separate pieces of information to form a complete whole as summary."\n' +
      '- **How to Spot Summary Distractors**: One option is *too narrow* (covers only paragraph 1), another is *too broad* (adds claims not in the text), and another *distorts* cause and effect. The correct option combines ALL core paragraphs cleanly.\n' +
      '- **Strip the Fluff**: Mentally cross out lists of examples ("such as...", "for instance..."), rhetorical questions, and anecdotes to reveal the skeleton argument.',
    key_concepts: [
      'Synthesis = combining separate ideas into a unified whole',
      'Avoid options that are too narrow or too broad',
      'Separate main claims from examples & statistics',
    ],
    exam_focus: 'When asked for the best title or summary of the whole passage, check that your choice covers every paragraph—not just the dramatic opening.',
  },
  {
    topic_id: 'eng_02',
    subject_id: 'english',
    topic_number: 3,
    module: 'Section A: Comprehension & Summary',
    title: 'Cloze Passage & Discipline Register Completion',
    subtopics: [
      '1 Cloze passage (~200 words, 10 numbered gaps — 10 UTME questions)',
      'Science, economics, health, civic, and environmental registers',
      'Collocations & fixed prepositional partners',
      'Grammatical fit (part of speech, tense, singular/plural concord) inside each gap',
    ],
    objectives: [
      'Select contextually and register-accurate words to fill numbered gaps in a ~200-word passage',
      'Match words by both meaning (semantic register) and grammar (word class, tense, collocation)',
    ],
    summary_notes:
      '**Cloze Mastery Strategy (Worth 10 of 60 Use of English Questions!)**\n' +
      '- **2-Step Cloze Filter**: First read the *whole* 200-word passage once without choosing options so you know its domain (e.g., agriculture, banking, public health, ecology).\n' +
      '- **Grammar Elimination**: Check what comes immediately *before* and *after* the blank (e.g., an article *an* requires a vowel sound; *depend ___* demands *on*; singular subject requires singular verb).\n' +
      '- **Register Match**: In a medical/biological passage, prefer technical precision (*diagnose, administer, symptom, prognosis*) over casual words (*check, give, sign*).',
    key_concepts: [
      'Cloze = 10 questions (largest single Comprehension weight)',
      'Check both grammar fit + collocation partner',
      'Match discipline register (medicine, law, finance, science)',
    ],
    exam_focus: 'Always read 1 sentence past the blank—the clue for gap 4 is often sitting in the clause right after gap 5.',
  },
  {
    topic_id: 'eng_06',
    subject_id: 'english',
    topic_number: 4,
    module: 'Section A: Comprehension & Summary',
    title: 'Approved Reading Text: Wounds to Wings (Novel Analysis & Devices)',
    subtopics: [
      'Prescribed Text: Wounds to Wings: A Journey of Reclamation and Rise by Samuel Adekoya (5 UTME questions)',
      '11-chapter plot sequence: bereavement, exploitation, false framing, court vindication & forgiveness',
      'Character roles & relationships (Ade Deji, Mr. Mike, Mrs. Deji, Simi, David, Mr. Fredrick, Mrs. Bunmi)',
      'Themes, parables (Agbara and Ara), and literary devices (symbolism, irony, bildungsroman)',
    ],
    objectives: [
      'Recall key events, character relationships, dialogue significance, and settings from Wounds to Wings',
      'Analyze major themes (resilience, integrity, mentorship, forgiveness) and literary techniques employed by Samuel Adekoya',
    ],
    summary_notes:
      '**JAMB Official Prescribed Text: *Wounds to Wings* by Samuel Adekoya (5 Questions)**\n' +
      '- **Story & Narrator**: An 11-chapter *bildungsroman* narrated in the first person by **Ade Deji**, an exceptional student dreaming of becoming an ophthalmologist.\n' +
      '- **Key Turning Points**: After his father **Mr. Mike** dies of a sudden laryngospasm (Ch. 2), Ade endures hawking and abuse under **Mrs. Deji**, is falsely framed for "cocaine" by **David**, rejects crime (**Jerry**), receives SMART-goal mentoring and a Nokia phone from **Mr. Fredrick**, clears **Mrs. Bunmi Akintunde** in court using recorded audio, qualifies as an eye surgeon, and restores Mrs. Deji’s sight with full forgiveness.\n' +
      '- **Core Parable**: *Agbara and Ara* (Ch. 1) teaches steady, disciplined persistence (*Ara*) over reckless bursts of strength (*Agbara*).',
    key_concepts: [
      '5 questions directly from Wounds to Wings by Samuel Adekoya',
      'Track character details (Mr. Mike, Simi, David, Mr. Fredrick, Mrs. Bunmi)',
      'Parable of Agbara & Ara + Nokia court recording turning point',
    ],
    exam_focus: 'Pay close attention to specific names and causes—such as laryngospasm (Mr. Mike), Nokia audio evidence (Mrs. Bunmi), and ophthalmology (Ade’s specialty).',
  },
  {
    topic_id: 'eng_03',
    subject_id: 'english',
    topic_number: 5,
    module: 'Section B: Lexis & Structure',
    title: 'Synonyms, Antonyms, Idioms & Concord',
    subtopics: [
      'Synonyms (Nearest in Meaning — 5 questions)',
      'Antonyms (Opposite in Meaning — 5 questions)',
      'Ordinary usage, figurative usage & Standard British English (SBE) idiomatic usage',
      'Number & Agreement/Concord rules',
    ],
    objectives: [
      'Determine words nearest in meaning (synonyms) and opposite in meaning (antonyms) strictly as used in context',
      'Distinguish ordinary, figurative, and formal Standard British English (SBE) idiomatic expressions',
      'Apply core subject-verb agreement (concord) rules accurately',
    ],
    summary_notes:
      '**Synonyms, Antonyms & SBE Idioms (10+ Questions in Section B)**\n' +
      '- **Part-of-Speech Rule**: A synonym or antonym MUST match the underlined word’s exact grammatical class and tense (verb matches verb, plural matches plural, adverb matches adverb).\n' +
      '- **Standard British English (SBE) Idioms Only**: JAMB specifically excludes slang/Nigerian Pidgin calques. Examples: *throw in the towel* (surrender), *face the music* (accept consequences), *at daggers drawn* (bitter enemies), *a dark horse* (unexpected contender), *spill the beans* (reveal a secret).\n' +
      '- **Golden Concord Rules**:\n' +
      '  - *As well as / along with / together with / no less than* take the verb matching the **first** subject.\n' +
      '  - *Neither...nor / either...or* agree with the **nearest** subject.\n' +
      '  - *Each, every, someone, nobody, one of the [plural nouns]* take a **singular** verb.\n' +
      '  - *More than one + singular noun* takes singular verb; *A number of* takes plural verb; *The number of* takes singular verb.',
    key_concepts: [
      'Match part of speech & tense for synonyms/antonyms',
      'Only formal Standard British English (SBE) idioms are tested',
      'Neither/nor -> nearest noun; As well as -> first noun',
    ],
    exam_focus: 'In antonym questions, beware of picking a *synonym* by mistake—underline the word OPPOSITE in your head first before checking options.',
  },
  {
    topic_id: 'eng_08',
    subject_id: 'english',
    topic_number: 6,
    module: 'Section B: Lexis & Structure',
    title: 'Sentence Interpretation & Clause/Sentence Patterns',
    subtopics: [
      'Sentence interpretation — 5 UTME questions',
      'Ordinary vs figurative vs idiomatic sentence meaning',
      'Clause & sentence patterns (simple, compound, complex, compound-complex)',
      'Conditionals, concession, reported speech & ambiguity',
    ],
    objectives: [
      'Interpret the exact logical or implied information conveyed in sentences',
      'Recognize clause types, sentence patterns, and subtle shifts created by conditionals, negatives, and idioms',
    ],
    summary_notes:
      '**Cracking JAMB Sentence Interpretation (5 Questions)**\n' +
      '- **Watch Conditionals & Modals**:\n' +
      '  - *"Had he studied, he would have passed"* = He did NOT study and did NOT pass (unreal past!).\n' +
      '  - *"Scarcely / Hardly ... when"* and *"No sooner ... than"* mean one event happened immediately after the other.\n' +
      '  - *"Little did I know..."* = I did NOT know at all (negative inversion).\n' +
      '  - *"She couldn’t help laughing"* = She laughed uncontrollably.\n' +
      '- **Clause Patterns (SVO, SVC, SVA, SVOO, SVOC)**: Recognize how transitive verbs take direct/indirect objects while linking verbs (*seem, become, feel*) take complements (adjectives, not adverbs: *"It tastes delicious"*, not *"deliciously"*).',
    key_concepts: [
      'Negative inversions: Little, Hardly, Scarcely, Seldom',
      '3rd Conditional implies the opposite happened in the past',
      'Distinguish literal vs figurative/idiomatic sentence sense',
    ],
    exam_focus: 'Look out for double negatives and modal traps (*needn’t have* = you did it unnecessarily vs *didn’t need to* = you knew beforehand).',
  },
  {
    topic_id: 'eng_04',
    subject_id: 'english',
    topic_number: 7,
    module: 'Section B: Lexis & Structure',
    title: 'Basic Grammar: Word Classes, Tense, Mood, Degree, Tags & Mechanics',
    subtopics: [
      'Basic Grammar — 10 UTME questions',
      'Word classes & functions (nouns, pronouns, verbs, adjectives, adverbs, prepositions, conjunctions)',
      'Mood (indicative, imperative, subjunctive), tense & aspect',
      'Degree (positive, comparative, superlative) & Question tags',
      'Mechanics (punctuation, capitalization, Standard British spelling)',
    ],
    objectives: [
      'Apply correct rules for word classes, mood (including subjunctive), tense, aspect, number, and degree',
      'Form accurate question tags across positive, negative, imperative, and semi-negative statements',
      'Identify correct Standard British English spelling and punctuation',
    ],
    summary_notes:
      '**High-Yield JAMB Basic Grammar Rules (10 Questions)**\n' +
      '- **Subjunctive Mood**: Fixed unreal/wish/demand clauses take plural *were* or base verb: *"If I **were** you..."*, *"It is high time we **left**"* (past tense after *It is high time*), *"I wish I **knew**"*.\n' +
      '- **Question Tags**: Positive statement -> negative tag; negative (including *hardly, seldom, rarely, scarcely, barely, little, few*) -> positive tag! Exception: *"I am right, **aren’t I**?"*, *"Let’s go, **shall we**?"*, *"Close the door, **will you**?"*.\n' +
      '- **Degree Comparisons**: Compare two things with *-er / more* (NOT superlative); avoid double comparatives (*more better*). Use *prefer A **to** B*, *senior/junior/superior/inferior **to*** (never *than*).\n' +
      '- **Mechanics & Spelling**: British spelling (*programme, colour, centre, accommodation, embarrassment, occasion, maintenance, separate, privilege*); apostrophe for possession vs *it’s* (*it is*) vs *its* (possessive).',
    key_concepts: [
      'It is high time + Past Simple; If I were + would',
      'Semi-negatives (seldom, hardly, few) take POSITIVE tags',
      'Senior/inferior/prefer take TO (not than)',
      'British spelling & apostrophe accuracy',
    ],
    exam_focus: 'Remember *little/few* (negative -> positive tag) vs *a little/a few* (positive -> negative tag). JAMB tests this almost every year!',
  },
  {
    topic_id: 'eng_05',
    subject_id: 'english',
    topic_number: 8,
    module: 'Section C: Oral Forms',
    title: 'Oral Forms Core: Vowels, Consonants, Stress & Rhyme',
    subtopics: [
      'Monophthongs (pure vowels), diphthongs & triphthongs',
      'Voiced vs voiceless consonants & consonant clusters',
      'Rhymes (including homophones)',
      'Word stress & emphatic stress overview',
    ],
    objectives: [
      'Identify vowel sounds (12 monophthongs, 8 diphthongs) and consonant sounds represented by underlined letters',
      'Match words that share identical vowel sounds or rhyme strictly by pronunciation, not spelling',
      'Distinguish voiced and voiceless consonants and correct primary stress patterns',
    ],
    summary_notes:
      '**Oral English Golden Rule: Trust Sound, NOT Spelling!**\n' +
      '- **12 Monophthongs (Pure Vowels)**:\n' +
      '  - `/iː/` (*seat, key, quay, machine*) vs `/ɪ/` (*sit, women, busy, village*)\n' +
      '  - `/e/` (*bed, said, bury, friend*) vs `/æ/` (*cat, plait*)\n' +
      '  - `/ɑː/` (*car, heart, clerk, calm*) vs `/ʌ/` (*cup, blood, rough, come*)\n' +
      '  - `/ɔː/` (*saw, court, broad, sword*) vs `/ɒ/` (*hot, what, knowledge*)\n' +
      '  - `/uː/` (*food, soup, shoe, tomb*) vs `/ʊ/` (*book, could, wolf, bosom*)\n' +
      '  - `/ɜː/` (*bird, earth, word, colonel*) vs schwa `/ə/` (*about, doctor, colour*)\n' +
      '- **Silent Letters Trap**: *debt* (silent b), *sword* (silent w), *plumber* (silent b), *castle* (silent t), *honest* (silent h), *psalm* (silent p).',
    key_concepts: [
      '12 monophthongs (long vs short pairs + schwa)',
      'Silent letters do NOT produce consonant sounds',
      'Rhyme depends on final stressed vowel + consonant sounds, not spelling',
    ],
    exam_focus: 'Test your choice out loud silently in Standard British pronunciation: *quay* rhymes with *key* $/ki:/$, *colonel* sounds like *kernel* $/k\\text{ɜ}:nl/$.',
  },
  {
    topic_id: 'eng_09',
    subject_id: 'english',
    topic_number: 9,
    module: 'Section C: Oral Forms',
    title: 'Diphthongs, Triphthongs, Consonants, Clusters & Homophones',
    subtopics: [
      '8 Diphthongs (/eɪ, aɪ, ɔɪ, əʊ, aʊ, ɪə, eə, ʊə/) & Triphthongs',
      'Consonants: plosives, fricatives (/θ, ð, ʃ, ʒ/), affricates (/tʃ, dʒ/), nasals',
      'Consonant clusters (initial & final clusters e.g. /spl/, /kst/)',
      'Rhymes & Homophones (6 Oral Questions across Vowels, Consonants, Rhymes)',
    ],
    objectives: [
      'Distinguish all 8 English diphthongs and 5 triphthongs in context words',
      'Identify voiced vs voiceless consonants, past-tense -ed endings (/t/, /d/, /ɪd/), and plural -s endings (/s/, /z/, /ɪz/)',
      'Identify true rhymes and homophones regardless of spelling differences',
    ],
    summary_notes:
      '**Deep Guide to Diphthongs, Inflection Endings & Homophones (6 UTME Questions)**\n' +
      '- **8 Diphthongs**: $/eI/$ (*great, wait, weight*), $/aI/$ (*buy, height, aisle*), $/\\supset I/$ (*boy, buoy*), $/\\partial\\upsilon/$ (*go, sew, though, plateau*), $/a\\upsilon/$ (*cow, bough, drought*), $/I\\partial/$ (*here, beer, weird*), $/e\\partial/$ (*there, pear, heir*), $/\\upsilon\\partial/$ (*poor, tour*).\n' +
      '- **5 Triphthongs**: Diphthong + schwa $/\\partial/$ -> *player* $/eI\\partial/$, *fire* $/aI\\partial/$, *royal* $/\\supset I\\partial/$, *lower* $/\\partial\\upsilon\\partial/$, *power* $/a\\upsilon\\partial/$.\n' +
      '- **"-ed" Past Tense Sound Rules**:\n' +
      '  - After voiceless sounds ($p, k, f, s, \\int, t\\int$) -> $/t/$ (*washed, laughed, packed*)\n' +
      '  - After voiced sounds (vowels, $b, g, v, z, m, n, l, r$) -> $/d/$ (*played, begged, loved*)\n' +
      '  - After $t$ or $d$ -> $/Id/$ (*wanted, added*)\n' +
      '- **Voiced vs Voiceless Pairs**: **th** in *think* = $/\\theta/$ (voiceless) vs *this/bathe* = $/\\delta/$ (voiced); **ch** in *church* = $/t\\int/$ vs *machine* = $/\\int/$ vs *chemistry* = $/k/$.',
    key_concepts: [
      'Past -ed takes /t/, /d/, or /ɪd/ depending on final root sound',
      'th -> /θ/ (thin) vs /ð/ (then); ch -> /tʃ/, /ʃ/, or /k/',
      'Homophones: suite/sweet, aisle/isle, choir/quire, quay/key',
    ],
    exam_focus: 'Always check whether an "-s" or "-ed" suffix matches the voiced/voiceless voicing of the letter immediately before it.',
  },
  {
    topic_id: 'eng_10',
    subject_id: 'english',
    topic_number: 10,
    module: 'Section C & D: Stress & Exam Blueprint',
    title: 'Word Stress, Emphatic Stress & 60-Question Exam Structure',
    subtopics: [
      'Word stress in monosyllabic, disyllabic (noun vs verb) & polysyllabic words (2 questions)',
      'Suffix rules: -tion/-sion/-ic/-ian vs -ate/-ise/-ize/-fy',
      'Emphatic stress in connected speech (2 questions)',
      'Section D Blueprint: Complete 60-question JAMB Use of English timing & allocation',
    ],
    objectives: [
      'Place primary stress accurately on disyllabic noun/verb pairs and suffix-driven polysyllabic words',
      'Identify the exact question answered by an emphatically stressed word in an utterance',
      'Budget time accurately across Sections A (25 Qs), B (25 Qs), and C (10 Qs) totaling 60 questions',
    ],
    summary_notes:
      '**Word Stress Rules, Emphatic Stress & Official 60-Question Structure**\n' +
      '- **Noun vs Verb Shift**: 2-syllable nouns/adjectives stress the **1st** syllable (*PREsent, EXport, REcord, CONduct, OBject*); verbs stress the **2nd** syllable (*preSENT, exPORT, reCORD, conDUCT, obJECT*).\n' +
      '- **Golden Suffix Shortcuts**:\n' +
      '  - Stress the syllable **immediately BEFORE**: *-tion, -sion, -ic, -ical, -ian, -ity, -graphy, -logy* (e.g., *edu**CA**tion, eco**NO**mic, uni**VER**sity, bi**O**logy*).\n' +
      '  - Count **2 syllables back** (3rd from end) for: *-ate, -fy, -ize, -ous* (e.g., *CERtificate -> cer**TI**ficate, **CAL**culate, **GLOR**ify*).\n' +
      '  - Stress falls **ON** French-origin suffixes: *-ee, -eer, -ese, -ette, -esque* (e.g., *employ**EE**, engin**EER**, Chin**ESE**).\n' +
      '- **Emphatic Stress**: The question whose correct answer **contradicts ONLY the UPPERCASE stressed word** (while keeping every other word in the sentence matching!) is ALWAYS the right option.\n' +
      '- **Official JAMB Structure (60 Questions Total)**:\n' +
      '  - **Section A (25 Qs)**: Comprehension (5) + Summary (5) + Cloze (10) + Reading Text (5)\n' +
      '  - **Section B (25 Qs)**: Sentence Interpretation (5) + Antonyms (5) + Synonyms (5) + Basic Grammar (10)\n' +
      '  - **Section C (10 Qs)**: Vowels (2) + Consonants (2) + Rhymes (2) + Word Stress (2) + Emphatic Stress (2)',
    key_concepts: [
      'Stress right before -tion/-ic/-ian/-ity',
      'Stress ON -ee/-eer/-ese/-ette endings',
      'Emphatic stress option contradicts ONLY the capitalized word',
      'Total Use of English = 60 questions (25 + 25 + 10)',
    ],
    exam_focus: 'For emphatic stress, cross out every option that still contains the CAPITALIZED word—the right question must change THAT exact word.',
  },
];
