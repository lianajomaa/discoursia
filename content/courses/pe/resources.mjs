/**
 * Course 2: Prompt Engineering for Workplace Productivity
 * Content for the printable PDFs (English only).
 * pe-r1 workbook, pe-r2 template library, pe-r3 examples,
 * pe-w1 (lesson pe-l3) and pe-w2 (lesson pe-l6) worksheets.
 */

export default {
  /* ================================================================
   * pe-r1: Prompt Engineering Workbook (course-wide)
   * ================================================================ */
  'pe-r1': {
    title: 'Prompt Engineering Workbook',
    subtitle: 'One short reminder and one practice task for every lesson in the course.',
    blocks: [
      { h: 'How to use this workbook' },
      {
        p: "Work through one section after each lesson. Read the reminder, then complete the practice task in the space provided. Where a task asks you to test a prompt, use an AI chat assistant your organisation allows, and never paste confidential information.",
      },
      {
        box: {
          title: 'Tip',
          text: "Keep this workbook next to you at work. The prompts you write here can become your own reusable templates.",
        },
      },

      { h: 'Lesson 1: What Is Prompt Engineering?' },
      {
        p: "A prompt is the instruction you give an AI. The output depends on the input: clear, detailed prompts get more useful answers. The AI only knows the context you give it, and it can be wrong, so you always check what it produces.",
      },
      { h3: 'Practice' },
      { lines: 3, label: 'Think of one task at work where an AI chat assistant could help you. Describe it in one or two sentences.' },
      { lines: 3, label: 'What does the AI need to know about this task that it cannot know on its own?' },
      { pagebreak: true },

      { h: 'Lesson 2: Why Word Choice Matters' },
      {
        p: "Precise words lead to precise results. Use specific verbs (shorten, compare, list) instead of broad ones (improve, handle). Replace vague words with numbers and names. Say what to do, not only what to avoid.",
      },
      {
        table: {
          head: ['Vague', 'Precise'],
          rows: [
            ['Make this better', 'Shorten this to 100 words and keep the deadline'],
            ['A short summary', 'A summary in five bullet points'],
            ['Do not be boring', 'Use a warm, conversational tone'],
            ['Some ideas for the event', 'Five low-cost ideas for a team lunch in Ramadan'],
          ],
        },
      },
      { h3: 'Practice' },
      { p: "Rewrite each vague instruction so the AI knows exactly what to do." },
      { lines: 2, label: "1. 'Fix this report.'" },
      { lines: 2, label: "2. 'Write something for the new staff.'" },
      { lines: 2, label: "3. 'Do not make it too long or too formal.'" },
      { pagebreak: true },

      { h: 'Lesson 3: The Anatomy of a Strong Prompt' },
      {
        p: "A strong prompt usually combines six parts: role, task, context, format, constraints and examples. Not every prompt needs all six, but checking for each one helps you spot what is missing.",
      },
      {
        list: [
          'Role: who the AI should act as.',
          'Task: the action, starting with a verb.',
          'Context: the background it needs.',
          'Format: how the answer should look.',
          'Constraints: length, tone, language, what to include or avoid.',
          'Examples: a sample of the style or result you want.',
        ],
      },
      { h3: 'Practice' },
      { p: "Build a prompt for a real task, one part at a time." },
      { lines: 1, label: 'Role' },
      { lines: 1, label: 'Task' },
      { lines: 2, label: 'Context' },
      { lines: 1, label: 'Format' },
      { lines: 1, label: 'Constraints' },
      { lines: 2, label: 'Example (optional)' },
      { pagebreak: true },

      { h: 'Lesson 4: Context and Specificity' },
      {
        p: "Context turns a generic answer into a useful one. Give the background, name the audience, state the purpose, and say what to include and what to avoid.",
      },
      { h3: 'Practice' },
      { p: 'Improve this weak prompt by adding context.' },
      { template: 'Write an announcement about the new parking arrangements.' },
      { lines: 2, label: 'Background: what has changed, and when?' },
      { lines: 2, label: 'Audience: who will read it?' },
      { lines: 2, label: 'Purpose: what should readers do or understand?' },
      { lines: 2, label: 'Include and avoid' },
      { lines: 4, label: 'Your improved prompt' },
      { pagebreak: true },

      { h: 'Lesson 5: Role, Task and Objective' },
      {
        p: "Give the AI a role to set its perspective. State the task as a clear action. Then state the objective: what success looks like and why the output matters.",
      },
      {
        template:
          'You are [ROLE].\n[ACTION VERB] [OUTPUT] for [AUDIENCE].\nGoal: [WHAT SUCCESS LOOKS LIKE].',
      },
      { h3: 'Practice' },
      { p: "Your director asks you to prepare talking points for a meeting with a new supplier." },
      { lines: 1, label: 'Role you would give the AI' },
      { lines: 2, label: 'Task, written as an action' },
      { lines: 2, label: 'Objective: what should the meeting achieve?' },
      { pagebreak: true },

      { h: 'Lesson 6: Tone, Audience and Constraints' },
      {
        p: "Tell the AI how the text should sound and who will read it. Set clear limits: length, reading level and language. In Gulf workplaces, think about bilingual readers, seniority and cultural fit, such as greetings and respectful forms of address.",
      },
      { h3: 'Practice' },
      { p: "The same news, that the office will close early on Thursday, must reach three audiences. Write the tone and constraints you would give the AI for each." },
      { lines: 2, label: 'Your team (internal chat message)' },
      { lines: 2, label: 'A senior client (formal email)' },
      { lines: 2, label: 'All staff, Arabic and English speakers (notice)' },
      { pagebreak: true },

      { h: 'Lesson 7: Emails and Professional Writing' },
      {
        p: "Use AI to draft, reply and polish, but you stay the author. Give the key facts and the relationship with the reader, read every draft before sending, and never paste confidential information into a tool your organisation has not approved.",
      },
      {
        checklist: [
          'The facts in the email are correct.',
          'The tone suits the reader and the relationship.',
          'Names, titles and dates are right.',
          'No confidential details went into an unapproved tool.',
          'It sounds like me.',
        ],
      },
      { h3: 'Practice' },
      { lines: 4, label: "Write a prompt asking the AI to reply politely to a colleague who has asked you for a report you cannot finish until next week." },
      { pagebreak: true },

      { h: 'Lesson 8: Reports, Presentations and Summaries' },
      {
        p: "Ask for structure: headings, bullet points, a set number of slides. Tell the AI to use only the material you provide, then verify every fact. Prompts you use often can become templates with [PLACEHOLDERS].",
      },
      { h3: 'Practice' },
      { lines: 4, label: 'Write a prompt that turns a long document into a summary for a busy manager. Include the format and an accuracy instruction.' },
      { lines: 3, label: 'Now turn it into a template: underline the parts that would become [PLACEHOLDERS].' },
      { pagebreak: true },

      { h: 'Lesson 9: Improving and Iterating Prompts' },
      {
        p: "The first answer is a starting point. Diagnose what is weak, then follow up with a specific change. Ask the AI to ask you clarifying questions. Compare versions against the same criteria, and evaluate the result for accuracy, bias and fit.",
      },
      {
        table: {
          head: ['Problem in the output', 'Follow-up to try'],
          rows: [
            ['Too long', 'Cut this to [NUMBER] words and keep [KEY POINT].'],
            ['Wrong tone', 'Keep the content but make the tone [TONE].'],
            ['Too generic', 'Use these details: [DETAILS].'],
            ['A fact you cannot find', 'Use only the document I gave you. Mark anything you are unsure of.'],
          ],
        },
      },
      { h3: 'Practice' },
      { lines: 3, label: 'Describe an AI output that disappointed you. What exactly was wrong with it?' },
      { lines: 3, label: 'Write the follow-up prompt you would send now.' },
      { h3: 'My prompt checklist' },
      {
        checklist: [
          'I named a role and a clear task.',
          'I gave the context and the audience.',
          'I stated the goal.',
          'I set the format, tone and length.',
          'I checked the output for accuracy, bias and fit.',
        ],
      },
    ],
  },

  /* ================================================================
   * pe-r2: Prompt Template Library
   * ================================================================ */
  'pe-r2': {
    title: 'Prompt Template Library',
    subtitle: 'Fifteen reusable prompts for everyday work. Replace every [PLACEHOLDER] before you use one.',
    blocks: [
      { h: 'How to use these templates' },
      {
        list: [
          'Copy the template and replace every word in [CAPITALS] with your details.',
          'Delete any line that does not apply.',
          'Read the result and check every fact before you use it.',
          'Never paste confidential information into a tool your organisation has not approved.',
        ],
      },

      { h: 'Email' },
      { h3: '1. Draft a new email' },
      { p: 'When to use: you know what you need to say and want a clear first draft.' },
      {
        template:
          'You are [YOUR ROLE] at [TYPE OF ORGANISATION].\nDraft an email to [RECIPIENT AND THEIR ROLE] about [TOPIC].\nKey facts: [FACTS, DATES, NUMBERS].\nGoal: [WHAT YOU WANT THE READER TO DO].\nTone: [FORMAL / WARM / DIRECT]. Length: under [NUMBER] words.\nInclude a clear subject line.',
      },
      { h3: '2. Reply to a difficult email' },
      { p: 'When to use: you need to answer a complaint or a tricky request calmly.' },
      {
        template:
          'Here is an email I received:\n[PASTE EMAIL, WITHOUT CONFIDENTIAL DETAILS]\nDraft a reply that [ACKNOWLEDGES THE CONCERN / DECLINES POLITELY / PROPOSES A SOLUTION].\nMy position: [WHAT YOU CAN AND CANNOT OFFER].\nKeep it respectful and calm, under [NUMBER] words, and end with [NEXT STEP].',
      },

      { h: 'Meetings' },
      { h3: '3. Prepare a meeting agenda' },
      { p: 'When to use: you are organising a meeting and want a focused agenda.' },
      {
        template:
          'Create an agenda for a [LENGTH]-minute meeting about [TOPIC] with [ATTENDEES].\nGoal of the meeting: [DECISION OR OUTCOME].\nTopics to cover: [TOPICS].\nFormat: numbered items with a time for each and the person leading it.',
      },
      { h3: '4. Turn meeting notes into minutes' },
      { p: 'When to use: you have rough notes and need clear minutes with actions.' },
      {
        template:
          'Turn my notes from the [MEETING NAME] meeting on [DATE] into minutes.\nUse these sections: Decisions, Action items (owner and deadline), Open questions.\nUse only what is in my notes. If an owner or deadline is missing, write [TO CONFIRM].\nNotes:\n[PASTE NOTES]',
      },

      { h: 'Reports' },
      { h3: '5. Weekly status update' },
      { p: 'When to use: you report progress on a project every week.' },
      {
        template:
          'You are a project coordinator. Turn my notes into a status update on [PROJECT] for the week ending [DATE].\nReaders: [READERS].\nSections: overall status (one sentence), progress, next steps, risks and actions, decisions needed.\nUnder [NUMBER] words. Use only my notes; list anything missing under To confirm.\nNotes:\n[PASTE NOTES]',
      },
      { h3: '6. Structure a report' },
      { p: 'When to use: you need to write a report and want a clear outline before you start.' },
      {
        template:
          'Suggest an outline for a report on [TOPIC] for [AUDIENCE].\nPurpose of the report: [PURPOSE].\nGive headings and, under each, two or three points it should cover.\nLength of the final report: about [NUMBER] pages.',
      },

      { h: 'Summaries' },
      { h3: '7. Summarise a long document' },
      { p: 'When to use: you need the main points of a long document quickly.' },
      {
        template:
          'Summarise the document below for [AUDIENCE], who need to [DECISION OR PURPOSE].\nFormat: [NUMBER] bullet points, most important first, then one line on what is not covered.\nUse only the document. Do not add facts or figures.\nDocument:\n[PASTE DOCUMENT]',
      },
      { h3: '8. Summarise in two languages' },
      { p: 'When to use: your readers speak Arabic or English and both need the summary.' },
      {
        template:
          'Summarise the text below in [NUMBER] bullet points for [AUDIENCE].\nGive the summary in English, then the same summary in clear Modern Standard Arabic.\nKeep names, dates and numbers identical in both versions.\nText:\n[PASTE TEXT]',
      },

      { h: 'Presentations' },
      { h3: '9. Slide outline' },
      { p: 'When to use: you need to build a presentation and want a structure first.' },
      {
        template:
          'Create a [NUMBER]-slide outline for a presentation to [AUDIENCE] on [TOPIC].\nGoal: [WHAT THE AUDIENCE SHOULD DECIDE OR UNDERSTAND].\nFor each slide: a title and up to [NUMBER] bullet points.\nBase it only on [SOURCE MATERIAL].',
      },
      { h3: '10. Speaker notes' },
      { p: 'When to use: your slides are ready and you want notes to speak from.' },
      {
        template:
          'Here are my slide titles and bullets:\n[PASTE SLIDES]\nWrite short speaker notes for each slide: [NUMBER] sentences, in a [TONE] tone, for an audience of [AUDIENCE].\nDo not add facts that are not on the slides.',
      },

      { h: 'Planning' },
      { h3: '11. Break a project into steps' },
      { p: 'When to use: you are starting a project and want a first plan to refine.' },
      {
        template:
          'You are an experienced project manager. Break [PROJECT] into steps.\nDeadline: [DATE]. Team: [TEAM SIZE AND ROLES]. Constraints: [BUDGET, WORKING HOURS, OTHER].\nFormat: a table with step, owner, start and end week, and dependencies.\nBefore you start, ask me up to three questions about anything unclear.',
      },
      { h3: '12. Plan an event' },
      { p: 'When to use: you are organising a team or client event.' },
      {
        template:
          'Help me plan [EVENT] for [NUMBER] people from [AUDIENCE] on [DATE].\nBudget: [BUDGET IN KWD]. Things to consider: [E.G. RAMADAN TIMINGS, SUMMER HEAT, PRAYER TIMES].\nGive a checklist grouped by: before, on the day, after.',
      },

      { h: 'Analysis' },
      { h3: '13. Compare options' },
      { p: 'When to use: you must choose between options and want a balanced view.' },
      {
        template:
          'Compare [OPTION A] and [OPTION B] for [PURPOSE].\nCriteria: [CRITERIA, E.G. COST, TIME, RISK].\nFormat: a table with one row per criterion, then a short recommendation with its main risk.\nUse only the information below and say where it is not enough.\nInformation:\n[PASTE INFORMATION]',
      },

      { h: 'Editing' },
      { h3: '14. Polish a draft' },
      { p: 'When to use: you have written something and want it clearer without losing your voice.' },
      {
        template:
          'Edit the text below for clarity and grammar. Keep my meaning and my voice.\nReader: [AUDIENCE]. Tone: [TONE]. Length: [KEEP / CUT TO NUMBER WORDS].\nThen list the main changes you made.\nText:\n[PASTE TEXT]',
      },
      { h3: '15. Adjust tone for a new audience' },
      { p: 'When to use: you need to send the same message to a different reader.' },
      {
        template:
          'Rewrite the message below for [NEW AUDIENCE].\nChange the tone from [CURRENT TONE] to [NEW TONE].\nKeep all facts, dates and names exactly as they are.\nMessage:\n[PASTE MESSAGE]',
      },
      {
        box: {
          title: 'Remember',
          text: "A template is a starting point. Add context when a task is unusual, and always check the result before you use it.",
        },
      },
    ],
  },

  /* ================================================================
   * pe-r3: Workplace Prompt Examples
   * ================================================================ */
  'pe-r3': {
    title: 'Workplace Prompt Examples',
    subtitle: 'Nine weak prompts, nine stronger versions, and why the stronger ones work.',
    blocks: [
      {
        p: "Each example comes from an everyday situation in a Gulf workplace. The organisations are described in general terms. Read the weak prompt first and try to spot what is missing before you read the stronger version.",
      },

      { h: '1. A delayed delivery' },
      { p: 'A project coordinator at a logistics company in Kuwait City must tell a client about a one-week delay.' },
      { h3: 'Weak' },
      { template: 'Write an email about the delay.' },
      { h3: 'Strong' },
      {
        template:
          'You are a project coordinator. Draft an email to a long-standing client explaining that their shipment will arrive one week late because of a customs check. Goal: keep their trust. Open with the new date, apologise in one sentence, and end with next steps. Under 150 words, polite and direct.',
      },
      { box: { title: 'Why it works', text: 'It gives the facts the AI cannot know, a clear goal, an order for the content and a length limit.' } },

      { h: '2. Ramadan working hours' },
      { p: "An HR officer at a family business announces Ramadan working hours to staff who speak Arabic or English." },
      { h3: 'Weak' },
      { template: 'Make an announcement about Ramadan hours.' },
      { h3: 'Strong' },
      {
        template:
          'You are an HR officer. Write a short staff notice of the Ramadan working hours below. Readers speak Arabic or English, so give an Arabic version and an English version. Warm, respectful tone; under 100 words each; hours and dates easy to find.\nHours: [HOURS AND DAYS]',
      },
      { box: { title: 'Why it works', text: 'It names the bilingual audience, sets a tone that fits the season, and keeps the key facts prominent.' } },

      { h: '3. A long report for senior managers' },
      { p: 'An analyst at a retail company must brief managers on a long customer feedback report.' },
      { h3: 'Weak' },
      { template: 'Summarise this report.' },
      { h3: 'Strong' },
      {
        template:
          'You are a business analyst. Using only the attached report, summarise the findings for senior managers who must choose next quarter\'s priorities. Give five bullet points, most important first, then one line on what the report does not cover. Do not add figures that are not in the report.',
      },
      { box: { title: 'Why it works', text: 'It limits the AI to the source, states the decision the summary supports, and fixes the format.' } },

      { h: '4. Meeting minutes' },
      { p: 'An executive assistant at a government services department needs minutes from rough notes.' },
      { h3: 'Weak' },
      { template: 'Clean up my meeting notes.' },
      { h3: 'Strong' },
      {
        template:
          'Turn my notes from today\'s planning meeting into minutes with three sections: Decisions, Action items (owner and deadline), Open questions. Use formal, neutral language. Use only what is in my notes; if an owner or deadline is missing, write To confirm.\nNotes: [PASTE NOTES]',
      },
      { box: { title: 'Why it works', text: "'Clean up' is vague. The strong version names the sections, the tone and what to do when information is missing." } },

      { h: '5. Training slides' },
      { p: 'A team leader at a bank branch prepares a short session on new customer service steps.' },
      { h3: 'Weak' },
      { template: 'Make slides about customer service.' },
      { h3: 'Strong' },
      {
        template:
          'Create a 6-slide outline for a 15-minute session with front-desk staff on our new customer service steps, listed below. Goal: staff can follow the steps from tomorrow. For each slide: a title and up to three bullets. End with a one-slide quick reference.\nSteps: [PASTE STEPS]',
      },
      { box: { title: 'Why it works', text: 'It gives the audience, the time available, a practical goal and a structure, and it supplies the real content.' } },

      { h: '6. Declining a request politely' },
      { p: 'A procurement officer must decline a supplier\'s request to extend a deadline.' },
      { h3: 'Weak' },
      { template: 'Say no to the supplier nicely.' },
      { h3: 'Strong' },
      {
        template:
          'Draft a reply declining a supplier\'s request to move the delivery deadline. Our reason: the date is linked to a project launch. Keep the relationship positive: thank them, explain the reason in one sentence, and offer a call this week to discuss support. Formal and courteous; under 120 words.',
      },
      { box: { title: 'Why it works', text: 'It gives the reason, the relationship goal and the exact structure of the reply.' } },

      { h: '7. A job advertisement' },
      { p: 'An HR coordinator at an engineering firm in Kuwait writes an advert for a junior engineer.' },
      { h3: 'Weak' },
      { template: 'Write a job ad for an engineer.' },
      { h3: 'Strong' },
      {
        template:
          'Write a job advertisement for a junior civil engineer at an engineering firm in Kuwait. Include: role summary, five main duties, required qualifications, and how to apply. Audience: recent graduates. Clear, encouraging tone; under 250 words; avoid internal jargon.\nDetails: [DUTIES, QUALIFICATIONS, DEADLINE]',
      },
      { box: { title: 'Why it works', text: 'It names the exact role and audience, lists the sections, and supplies the real details instead of letting the AI guess.' } },

      { h: '8. Improving a weak first draft' },
      { p: 'A marketing officer receives an AI draft for a product launch post that sounds generic.' },
      { h3: 'Weak' },
      { template: 'Try again.' },
      { h3: 'Strong' },
      {
        template:
          'Keep the structure, but make it specific to our audience: young professionals in Kuwait. Replace general phrases with the two product benefits below, cut it to 80 words, and end with a clear call to action.\nBenefits: [BENEFIT 1], [BENEFIT 2]',
      },
      { box: { title: 'Why it works', text: "'Try again' gives no direction. The strong follow-up keeps what works and names each change." } },

      { h: '9. Planning a team event' },
      { p: 'An office manager plans a team gathering during the summer.' },
      { h3: 'Weak' },
      { template: 'Give me ideas for a team event.' },
      { h3: 'Strong' },
      {
        template:
          'Suggest five ideas for an indoor team event for 20 colleagues in Kuwait in August. Budget: [BUDGET IN KWD]. It should suit different ages and be family-friendly. For each idea: one line on what it is and one on what to prepare. Before you start, ask me up to two questions if anything is unclear.',
      },
      { box: { title: 'Why it works', text: 'It sets the constraints that matter locally (summer heat, cultural fit, budget) and invites the AI to ask clarifying questions.' } },

      {
        box: {
          title: 'Before you use any output',
          text: 'Check every fact, name and date against your own information, and make sure the tone fits your reader.',
        },
      },
    ],
  },

  /* ================================================================
   * pe-w1: Prompt Structure Worksheet (lesson pe-l3)
   * ================================================================ */
  'pe-w1': {
    title: 'Prompt Structure Worksheet',
    subtitle: 'Lesson 3: The Anatomy of a Strong Prompt',
    blocks: [
      { h: 'The six parts of a strong prompt' },
      {
        table: {
          head: ['Part', 'Question it answers', 'Example'],
          rows: [
            ['Role', 'Who should the AI act as?', 'You are an HR officer.'],
            ['Task', 'What should it do?', 'Write a welcome email.'],
            ['Context', 'What background does it need?', 'Two new sales staff start on Sunday.'],
            ['Format', 'How should the answer look?', 'A subject line and three short paragraphs.'],
            ['Constraints', 'What limits apply?', 'Under 150 words, warm tone.'],
            ['Examples', 'What should it look like?', 'Here is last year\'s welcome email.'],
          ],
        },
      },

      { h: 'Activity 1: Find the parts' },
      { p: 'Read this prompt and write which part each sentence is. One part is missing: name it.' },
      {
        template:
          'You are a training coordinator at a bank in Kuwait.\nCreate a one-page checklist for new employees.\nThey join next month and will work in branches across the country.\nUse short bullet points grouped by week.',
      },
      { lines: 1, label: "'You are a training coordinator...'" },
      { lines: 1, label: "'Create a one-page checklist...'" },
      { lines: 1, label: "'They join next month...'" },
      { lines: 1, label: "'Use short bullet points...'" },
      { lines: 2, label: 'Which part is missing, and what would you add?' },

      { h: 'Activity 2: Build your own' },
      { p: 'Choose a real task from your work this week. Fill in each part, then join them into one prompt.' },
      { lines: 1, label: 'Role' },
      { lines: 1, label: 'Task' },
      { lines: 2, label: 'Context' },
      { lines: 1, label: 'Format' },
      { lines: 1, label: 'Constraints' },
      { lines: 1, label: 'Example (optional)' },
      { lines: 5, label: 'Your full prompt' },

      {
        checklist: [
          'The task starts with a clear action verb.',
          'The context includes facts the AI cannot know.',
          'The format describes exactly how the answer should look.',
          'The constraints include length and tone.',
        ],
      },
      { box: { title: 'Tip', text: 'Not every prompt needs all six parts. Use the list to check what is missing, not as a rule to fill every line.' } },
    ],
  },

  /* ================================================================
   * pe-w2: Tone and Audience Worksheet (lesson pe-l6)
   * ================================================================ */
  'pe-w2': {
    title: 'Tone and Audience Worksheet',
    subtitle: 'Lesson 6: Tone, Audience and Constraints',
    blocks: [
      { h: 'Know your reader' },
      {
        p: 'The same message can need a very different tone for different readers. Before you write a prompt, answer three questions: who will read this, what is my relationship with them, and what should they do after reading?',
      },
      {
        table: {
          head: ['Tone', 'Sounds like', 'Use it for'],
          rows: [
            ['Formal', 'Complete sentences, respectful titles, no slang', 'Senior managers, government partners, new clients'],
            ['Warm', 'Friendly greeting, personal touch, appreciation', 'Team news, thanks, welcoming new colleagues'],
            ['Concise', 'Short sentences, key facts first, no extras', 'Busy readers, reminders, messages read on phones'],
            ['Neutral', 'Factual, balanced, no strong opinions', 'Policies, minutes, sensitive updates'],
          ],
        },
      },

      { h: 'Activity 1: One message, three audiences' },
      { p: 'The news: the quarterly team meeting moves from Monday to Wednesday at 10:00. Write the tone and constraints you would give the AI for each reader.' },
      { lines: 2, label: 'Your own team, in a group chat' },
      { lines: 2, label: 'Your department director, by email' },
      { lines: 2, label: 'An external partner who was invited, by email' },

      { h: 'Activity 2: Write the prompt' },
      { p: 'Choose one audience from Activity 1 and write the full prompt, including tone, length, reading level and language.' },
      { lines: 5, label: 'Your prompt' },

      { h: 'Cultural fit in Gulf workplaces' },
      {
        checklist: [
          'Greetings and forms of address suit the reader\'s seniority.',
          'The message works for readers of Arabic and readers of English, or both versions are given.',
          'Timings respect working hours, weekends and religious occasions such as Ramadan.',
          'The language is respectful and avoids humour that may not travel well.',
          'A colleague who knows the audience has checked anything sensitive.',
        ],
      },
      {
        box: {
          title: 'Tip',
          text: "If the message must exist in Arabic and English, ask for both in the same prompt, and ask a fluent colleague to review the version you read less well.",
        },
      },
    ],
  },
}
