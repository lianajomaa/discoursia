// Course 1: Academic Research & Writing Fundamentals (keys arw-*)
// Content for five printable PDFs (English only).

export default {
  /* ================= arw-r1: main course workbook ================= */
  'arw-r1': {
    title: 'Academic Research Workbook',
    subtitle: 'Your step-by-step companion for all nine lessons, from first idea to final draft.',
    blocks: [
      { h: 'How to use this workbook' },
      {
        p: 'There is one section for each lesson. Each section starts with a short reminder, then gives you prompts to work through on your own topic. By the end, you will have a focused question, a set of evaluated sources, notes, an outline and a checklist for your final draft.',
      },
      {
        list: [
          'Work through the sections in order, right after each lesson.',
          'Use the same topic all the way through, so the workbook builds into a real project.',
          'Write in pencil or print a fresh copy. Your answers will change as you learn more, and that is normal.',
        ],
      },
      { lines: 2, label: 'My course or assignment:' },
      { lines: 2, label: 'Deadline and word count:' },

      { h: 'Lesson 1: Developing and Narrowing a Topic' },
      {
        p: 'A good topic is one you are curious about, can find sources on, and can cover well in the space you have. Start broad, then narrow by group, place, time and angle.',
      },
      { lines: 2, label: 'A broad area that interests me:' },
      {
        table: {
          head: ['Narrow by', 'My choice'],
          rows: [
            ['Group (who?)', ''],
            ['Place (where?)', ''],
            ['Time (when?)', ''],
            ['Angle (which aspect or issue?)', ''],
          ],
        },
      },
      { lines: 3, label: 'My narrowed topic in one sentence:' },
      {
        box: {
          title: 'Tip',
          text: 'Do a quick search in your library database. Thousands of results means your topic is still too wide. Almost none means it may be too narrow or worded unusually.',
        },
      },
      { pagebreak: true },

      { h: 'Lesson 2: Formulating Research Questions' },
      {
        p: 'A strong research question is open (not yes/no), focused, researchable with the sources and time you have, and arguable: reasonable people could answer it differently.',
      },
      { lines: 3, label: 'Draft research question 1:' },
      { lines: 3, label: 'Draft research question 2:' },
      { h3: 'Test your best question' },
      {
        checklist: [
          'It cannot be answered with yes, no or a single fact.',
          'It names a clear group, place or issue.',
          'I can find evidence to answer it in the time I have.',
          'More than one reasonable answer is possible.',
          'It is neither too broad for my word count nor too narrow to discuss.',
        ],
      },
      { lines: 3, label: 'My final research question:' },

      { h: 'Lesson 3: Understanding Basic Research Approaches' },
      {
        p: 'Qualitative research explores experiences and meanings, usually in words. Quantitative research measures and counts. Mixed methods combine both. Primary data is what you collect yourself; secondary data comes from work others have already done. Let your question choose the approach.',
      },
      { lines: 3, label: 'Does my question ask "how much / how many" or "how / why"? What does that suggest?' },
      { lines: 3, label: 'The approach I will use, and why it fits my question:' },
      { lines: 2, label: 'Will I use primary data, secondary data, or both?' },
      { pagebreak: true },

      { h: 'Lesson 4: Finding and Evaluating Academic Sources' },
      {
        p: 'Search your library databases with keywords and Boolean operators: AND narrows, OR widens, NOT excludes. Then judge each source for currency, relevance, authority, accuracy and purpose. Prefer peer-reviewed sources for academic evidence.',
      },
      {
        table: {
          head: ['Main concept', 'Keywords and synonyms'],
          rows: [
            ['Concept 1', ''],
            ['Concept 2', ''],
            ['Concept 3', ''],
          ],
        },
      },
      { lines: 2, label: 'My search string (for example: concept1 AND (synonymA OR synonymB)):' },
      { h3: 'Quick evaluation of my top three sources' },
      {
        table: {
          head: ['Source', 'Currency', 'Relevance', 'Authority', 'Accuracy', 'Purpose', 'Use it?'],
          rows: [
            ['1', '', '', '', '', '', ''],
            ['2', '', '', '', '', '', ''],
            ['3', '', '', '', '', '', ''],
          ],
        },
      },
      {
        box: {
          title: 'Tip',
          text: 'The Source Evaluation Checklist gives you a full set of questions for each of the five criteria.',
        },
      },
      { pagebreak: true },

      { h: 'Lesson 5: Reading and Organizing Academic Literature' },
      {
        p: 'Read the abstract, introduction and conclusion first to decide whether a source deserves a close reading. Take notes in your own words, put exact words in quotation marks with page numbers, and keep full source details. A synthesis matrix shows how your sources treat the same themes.',
      },
      { h3: 'My synthesis matrix' },
      {
        table: {
          head: ['Source', 'Theme 1:', 'Theme 2:', 'Theme 3:'],
          rows: [
            ['', '', '', ''],
            ['', '', '', ''],
            ['', '', '', ''],
            ['', '', '', ''],
          ],
        },
      },
      { lines: 3, label: 'Where do my sources agree?' },
      { lines: 3, label: 'Where do they disagree, or what do they leave out?' },
      { pagebreak: true },

      { h: 'Lesson 6: Paraphrasing and Synthesizing Sources' },
      {
        p: 'A quotation uses the exact words, in quotation marks. A paraphrase restates one passage in your own words and structure. A summary gives the main ideas of a longer text, much shorter. All three need a citation. Synthesis goes further: it connects several sources to make a point of your own.',
      },
      { lines: 4, label: 'Paraphrase one key passage from your best source (then compare it with the original):' },
      { lines: 4, label: 'Write two or three sentences that synthesise at least two sources on one theme:' },
      {
        box: {
          title: 'Check yourself',
          text: 'If your paraphrase follows the original sentence by sentence with a few words swapped, it is patchwriting. Close the source, write from memory, then check.',
        },
      },

      { h: 'Lesson 7: Developing Academic Arguments' },
      {
        p: 'An argument has a claim, reasons that support it, and evidence for each reason. A fair counterargument with a rebuttal makes it stronger. Your thesis statement sums up your claim in one or two sentences.',
      },
      { lines: 3, label: 'My thesis statement:' },
      {
        table: {
          head: ['Reason', 'Evidence (source)'],
          rows: [
            ['1', ''],
            ['2', ''],
            ['3', ''],
          ],
        },
      },
      { lines: 2, label: 'The strongest objection to my claim:' },
      { lines: 3, label: 'My rebuttal:' },
      { pagebreak: true },

      { h: 'Lesson 8: Structuring Academic Writing' },
      {
        p: 'Introduction, body, conclusion. Each body paragraph makes one point: topic sentence, evidence, analysis, link. Signposting phrases guide your reader from one step to the next.',
      },
      { h3: 'My outline' },
      {
        template:
          'Introduction: context [CONTEXT], then thesis [THESIS]\nBody 1: [POINT] / evidence [SOURCE]\nBody 2: [POINT] / evidence [SOURCE]\nBody 3: [POINT] / evidence [SOURCE]\nCounterargument and rebuttal: [OBJECTION] / [RESPONSE]\nConclusion: [THESIS IN NEW WORDS] + [WHY IT MATTERS]',
      },
      { lines: 2, label: 'Three signposting phrases I will use:' },
      {
        box: {
          title: 'Tip',
          text: 'The Essay Structure Templates give you fill-in frames for introductions, body paragraphs, conclusions and two full essay outlines.',
        },
      },

      { h: 'Lesson 9: Avoiding Plagiarism and Communicating Research Clearly' },
      {
        p: 'Cite every idea, quotation, paraphrase and summary that is not your own. Do not reuse your own earlier work without permission. Check your university\'s policy on AI tools before you use one. Write clearly: precise, neutral, direct.',
      },
      { h3: 'Final draft checklist' },
      {
        checklist: [
          'Every quotation has quotation marks and a citation.',
          'Every paraphrase and summary is in my own words and structure, with a citation.',
          'No passage is copied from my notes without a check against the original.',
          'I have not reused work from another course without permission.',
          'I have followed my university\'s and course\'s policy on AI tools, and disclosed use if required.',
          'My reference list matches my in-text citations and follows one style (for example APA, MLA or Harvard).',
          'Each paragraph has one clear point and links back to my thesis.',
          'I have read the draft aloud and removed casual or vague wording.',
        ],
      },
      { lines: 3, label: 'One thing I will do differently in my next research project:' },
    ],
  },

  /* ================= arw-r2: source evaluation checklist ================= */
  'arw-r2': {
    title: 'Source Evaluation Checklist',
    subtitle: 'Five questions to ask before you trust a source.',
    blocks: [
      { p: 'Use one copy of this checklist for each source you are unsure about. A source does not need to be perfect, but you should know its weaknesses before you use it.' },
      { lines: 2, label: 'Source title, author and year:' },
      { lines: 1, label: 'Where I found it (library database, search engine, reading list):' },

      { h: '1. Currency: is it recent enough?' },
      {
        checklist: [
          'I can see when it was published or last updated.',
          'It is recent enough for my topic (fast-changing topics need newer sources).',
          'If it is older, it is a key work that others still cite.',
        ],
      },
      { h: '2. Relevance: does it help answer my question?' },
      {
        checklist: [
          'It relates directly to my research question, not just my general topic.',
          'It is written at a suitable level for university work.',
          'It covers the group, place or period I am studying.',
        ],
      },
      { h: '3. Authority: who is behind it?' },
      {
        checklist: [
          'The author or organisation is named.',
          'The author has relevant expertise or qualifications.',
          'The publisher is a university press, academic journal or other credible body.',
          'It has been peer reviewed (if I need scholarly evidence).',
        ],
      },
      { h: '4. Accuracy: can I trust the content?' },
      {
        checklist: [
          'Claims are supported by evidence, not just stated.',
          'It explains how data was collected or how conclusions were reached.',
          'It includes references I could check.',
          'Its claims match, or reasonably challenge, what other reliable sources say.',
        ],
      },
      { h: '5. Purpose: why does it exist?' },
      {
        checklist: [
          'I know whether it aims to inform, persuade, sell or entertain.',
          'Any commercial, political or personal interest is clear to me.',
          'The tone is balanced rather than one-sided or emotional.',
        ],
      },
      { pagebreak: true },

      { h: 'My decision' },
      {
        table: {
          head: ['Criterion', 'Strong / Weak / Unsure', 'Note'],
          rows: [
            ['Currency', '', ''],
            ['Relevance', '', ''],
            ['Authority', '', ''],
            ['Accuracy', '', ''],
            ['Purpose', '', ''],
          ],
        },
      },
      {
        checklist: [
          'Use it as evidence for my argument.',
          'Use it for background only.',
          'Use it as an example of a viewpoint, describing who published it and why.',
          'Do not use it; look for a stronger source.',
        ],
      },
      { lines: 3, label: 'Reason for my decision:' },
      {
        box: {
          title: 'Warning signs',
          text: 'No author, no date, no references, very strong words such as "always" or "never", or a sales offer next to the content. Any one of these is a reason to look harder.',
        },
      },
      {
        box: {
          title: 'Tip',
          text: 'Not sure? Ask a librarian at your university library. Helping students judge sources is part of their job.',
        },
      },
    ],
  },

  /* ================= arw-r3: essay structure templates ================= */
  'arw-r3': {
    title: 'Essay Structure Templates',
    subtitle: 'Fill-in frames for every part of an academic essay.',
    blocks: [
      { p: 'Use these templates as a starting point, not a script. Replace each [PLACEHOLDER] with your own content, then rewrite the sentences in your own voice once the structure is in place.' },

      { h: 'Introduction' },
      { p: 'Move from the general context to your specific thesis.' },
      {
        template:
          'Context: [ONE OR TWO SENTENCES ON THE WIDER TOPIC AND WHY IT MATTERS NOW].\nFocus: This essay examines [SPECIFIC ISSUE] among [GROUP] in [PLACE / PERIOD].\nThesis: [YOUR CLAIM], because [REASON 1], [REASON 2] and [REASON 3].\nRoadmap: First, [SECTION 1]. Next, [SECTION 2]. Finally, [SECTION 3].',
      },
      {
        checklist: [
          'My thesis is one or two sentences and can be argued.',
          'The reader knows exactly what the essay will cover.',
          'I have not started presenting evidence yet.',
        ],
      },

      { h: 'Body paragraph' },
      { p: 'One paragraph, one point. Use this frame for every body paragraph.' },
      {
        template:
          'Topic sentence: [THE ONE POINT THIS PARAGRAPH MAKES].\nEvidence: According to [AUTHOR (YEAR)], [PARAPHRASE, SUMMARY OR SHORT QUOTATION].\nAnalysis: This shows that [WHAT THE EVIDENCE MEANS], because [YOUR REASONING].\nLink: Therefore, [HOW THIS SUPPORTS YOUR THESIS / LEADS TO THE NEXT POINT].',
      },
      {
        box: {
          title: 'Tip',
          text: 'If your analysis is shorter than your evidence, the paragraph probably needs more explanation. Your thinking is what the reader is marking.',
        },
      },

      { h: 'Conclusion' },
      { p: 'Close the argument. Do not add new evidence here.' },
      {
        template:
          'Restate: This essay has argued that [THESIS IN NEW WORDS].\nSum up: [REASON 1], [REASON 2] and [REASON 3] together show that [MAIN INSIGHT].\nSignificance: This matters because [WHY IT MATTERS / WHO SHOULD CARE].\nLooking ahead: Further research could explore [LIMITATION OR NEXT QUESTION].',
      },
      { pagebreak: true },

      { h: 'Outline: argumentative essay' },
      { p: 'Use this when you are asked to take a position and defend it.' },
      {
        table: {
          head: ['Part', 'What goes here', 'My notes'],
          rows: [
            ['Introduction', 'Context, thesis, roadmap', ''],
            ['Body 1', 'Strongest reason + evidence + analysis', ''],
            ['Body 2', 'Second reason + evidence + analysis', ''],
            ['Body 3', 'Third reason + evidence + analysis', ''],
            ['Counterargument', 'A fair statement of the main objection', ''],
            ['Rebuttal', 'Why your claim still holds, with reasons or evidence', ''],
            ['Conclusion', 'Restate thesis, sum up, significance', ''],
          ],
        },
      },
      {
        template:
          'Counterargument: Some argue that [OPPOSING VIEW], pointing to [THEIR EVIDENCE OR REASON].\nRebuttal: However, [WHY THIS DOES NOT DEFEAT YOUR CLAIM], since [YOUR EVIDENCE OR REASON].',
      },
      { pagebreak: true },

      { h: 'Outline: compare and contrast essay' },
      { p: 'Use this when you are asked to examine two things side by side. Choose one of the two patterns below.' },
      { h3: 'Point-by-point pattern (usually clearer)' },
      {
        table: {
          head: ['Paragraph', 'Point of comparison', 'Subject A', 'Subject B'],
          rows: [
            ['Body 1', '', '', ''],
            ['Body 2', '', '', ''],
            ['Body 3', '', '', ''],
          ],
        },
      },
      { h3: 'Block pattern' },
      {
        template:
          'Block 1: [SUBJECT A]: [POINT 1], [POINT 2], [POINT 3].\nBlock 2: [SUBJECT B]: [POINT 1], [POINT 2], [POINT 3], each linked back to Subject A.',
      },
      {
        template:
          'Thesis: Although [SUBJECT A] and [SUBJECT B] both [SIMILARITY], they differ in [KEY DIFFERENCE], which matters because [SIGNIFICANCE].',
      },

      { h: 'Signposting phrases' },
      {
        table: {
          head: ['Purpose', 'Phrases'],
          rows: [
            ['Ordering points', 'First, ... / Next, ... / Finally, ...'],
            ['Adding', 'In addition, ... / Furthermore, ... / Similarly, ...'],
            ['Contrasting', 'However, ... / In contrast, ... / On the other hand, ...'],
            ['Giving examples', 'For example, ... / For instance, ... / This is shown by ...'],
            ['Showing results', 'Therefore, ... / As a result, ... / This suggests that ...'],
            ['Concluding', 'In conclusion, ... / Overall, ... / Taken together, ...'],
          ],
        },
      },
    ],
  },

  /* ================= arw-w1: research approach worksheet (lesson l3) ================= */
  'arw-w1': {
    title: 'Research Approach Worksheet',
    subtitle: 'Match your research question to the approach and data that can answer it.',
    blocks: [
      { h: 'Quick reminder' },
      {
        table: {
          head: ['', 'Qualitative', 'Quantitative', 'Mixed methods'],
          rows: [
            ['Asks', 'How? Why? What is it like?', 'How much? How many? How often?', 'Both kinds of question'],
            ['Data', 'Words, images, observations', 'Numbers and measurements', 'Both'],
            ['Typical methods', 'Interviews, focus groups, open questions', 'Surveys with scales, experiments, counts', 'For example, a survey followed by interviews'],
            ['Strength', 'Depth and meaning', 'Patterns and comparison', 'A fuller picture'],
          ],
        },
      },
      {
        p: 'Primary data is what you collect yourself (your survey, your interviews). Secondary data comes from work others have already done (published articles, reports, existing datasets).',
      },

      { h: 'Practice: which approach fits?' },
      { p: 'For each question, write the approach you would choose and one reason.' },
      {
        table: {
          head: ['Research question', 'Approach', 'Why'],
          rows: [
            ['How do first-year students at a university in Kuwait feel about group projects?', '', ''],
            ['How many hours a week do students in your college spend on paid work?', '', ''],
            ['How do staff at a family business in Kuwait adapt their routines during Ramadan working hours?', '', ''],
            ['Do students who attend revision sessions report higher confidence before exams, and why?', '', ''],
          ],
        },
      },
      {
        box: {
          title: 'Hint',
          text: 'Look at the question word. "How many" points to numbers. "How do they feel" or "how do they adapt" points to words and experiences. A question with two parts may need both.',
        },
      },
      { pagebreak: true },

      { h: 'Your own project' },
      { lines: 3, label: 'My research question:' },
      { lines: 2, label: 'Key question word(s) and what they suggest:' },
      {
        checklist: [
          'Qualitative',
          'Quantitative',
          'Mixed methods',
        ],
      },
      { lines: 3, label: 'Why this approach fits my question:' },
      {
        table: {
          head: ['Data I need', 'Primary or secondary?', 'Where or how I will get it'],
          rows: [
            ['', '', ''],
            ['', '', ''],
            ['', '', ''],
          ],
        },
      },
      { lines: 3, label: 'One limitation of my approach, and how I will deal with it:' },
      {
        box: {
          title: 'Before you collect data',
          text: 'If you plan to survey or interview people, check with your instructor whether you need ethics approval or consent forms. Many universities require this.',
        },
      },
    ],
  },

  /* ================= arw-w2: paraphrasing practice worksheet (lesson l6) ================= */
  'arw-w2': {
    title: 'Paraphrasing Practice Worksheet',
    subtitle: 'Practise putting ideas in your own words and structure, then check your work.',
    blocks: [
      { h: 'How to paraphrase' },
      {
        list: [
          'Read the passage until you understand it fully.',
          'Cover it, and write the idea from memory in your own words.',
          'Change the sentence structure, not just individual words.',
          'Compare with the original: keep the meaning, lose the wording.',
          'Add a citation. A paraphrase still needs one.',
        ],
      },
      {
        box: {
          title: 'Practice passages',
          text: 'The passages below were written for this worksheet. They are practice passages, not quotations from real sources. For practice, cite them as (Practice Passage 1), (Practice Passage 2) and so on.',
        },
      },

      { h: 'Practice passage 1' },
      {
        p: 'Practice passage: "Many students find that studying in short, regular sessions helps them remember material better than studying for many hours the night before an exam. Spreading study over several days gives the brain time to strengthen what it has learned, and it also reduces stress."',
      },
      { lines: 4, label: 'Your paraphrase:' },

      { h: 'Practice passage 2' },
      {
        p: 'Practice passage: "In hot climates, buildings use a large share of their energy for cooling during the summer months. Simple measures, such as shading windows, improving insulation and setting air-conditioning to a moderate temperature, can lower energy use without making indoor spaces uncomfortable."',
      },
      { lines: 4, label: 'Your paraphrase:' },
      { pagebreak: true },

      { h: 'Practice passage 3' },
      {
        p: 'Practice passage: "When government services move online, people can often complete tasks such as renewing documents without visiting an office. However, not everyone has the same digital skills, so clear instructions and in-person support remain important for those who find online systems difficult."',
      },
      { lines: 4, label: 'Your paraphrase:' },
      { lines: 2, label: 'Now write a one-sentence summary of the same passage:' },

      { h: 'Spot the patchwriting' },
      {
        p: 'Here is a weak attempt at paraphrasing practice passage 1: "A lot of students discover that studying in brief, frequent sessions helps them recall material better than studying for lots of hours the evening before a test."',
      },
      { lines: 3, label: 'Why is this patchwriting rather than a real paraphrase?' },

      { h: 'Self-check' },
      { p: 'Tick each box for every paraphrase you wrote.' },
      {
        checklist: [
          'I wrote it without looking at the original.',
          'The meaning is the same as the original; I added no new ideas or opinions.',
          'The sentence structure is clearly different, not just a few words swapped.',
          'Any special term I kept from the original is in quotation marks or is a standard term in the field.',
          'It is about the same length as the original (a summary would be much shorter).',
          'I added a citation.',
        ],
      },
      {
        box: {
          title: 'Answer note for "Spot the patchwriting"',
          text: 'It keeps the original sentence order and structure and only swaps words for synonyms (many / a lot of, short / brief, night / evening). Even with a citation, this can count as plagiarism.',
        },
      },
    ],
  },
}
