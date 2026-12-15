/**
 * COURSE CONTENT: STARTING DATA
 * ---------------------------------------------------------------------------
 * Since phase 3 the site reads courses from the Supabase database (see
 * src/context/CatalogContext.jsx), and Jana edits them there.
 *
 * This file is now only:
 *   1. the source for supabase/seed.sql  (node scripts/build-seed.mjs), and
 *   2. a fallback the site shows if the Supabase keys are missing.
 * Editing it does NOT change the live site once the database is seeded.
 * Helper functions moved to src/lib/courseHelpers.js.
 * ---------------------------------------------------------------------------
 *
 * SHAPE
 *
 * course
 *   slug, title, subtitle, description, audience, level, duration,
 *   heroNote, outcomes[], includes[], resources[], modules[],
 *   finalAssessment, certificate
 *
 * module
 *   id, title, lessons[]
 *
 * lesson
 *   id, title, durationMinutes, videoUrl, intro, objectives[], takeaways[],
 *   resource, quiz, exercise
 *
 * quiz        { id, title, questions[] }
 * question    { id, prompt, options[], correctIndex, explanation }
 * exercise    { id, title, scenario, task, modelAnswer, keyConsiderations[] }
 * resource    { id, title, type, file }
 */

/* ------------------------------------------------------------------ *
 * AUDIENCE PATHS  (homepage "Choose Your Learning Path" cards)
 * ------------------------------------------------------------------ */

export const paths = [
  {
    id: 'students',
    route: '/students',
    label: 'University Students',
    tagline: 'Build stronger academic and professional skills.',
    description:
      'Develop practical research and communication skills that support your university journey and prepare you for the workplace.',
    cta: 'Explore Student Learning',
    heroTitle: 'University skills that go beyond the classroom.',
    heroSubtitle:
      'Build practical academic and professional skills through focused, self-paced courses.',
  },
  {
    id: 'professionals',
    route: '/professionals',
    label: 'Professionals',
    tagline: 'Build practical skills for the modern workplace.',
    description:
      'Learn how to use AI more effectively and communicate more clearly through focused, practical learning.',
    cta: 'Explore Professional Learning',
    heroTitle: 'Practical skills for the modern workplace.',
    heroSubtitle:
      'Learn how to communicate more effectively and use AI more strategically through focused, practical learning.',
  },
]

/* ------------------------------------------------------------------ *
 * COURSES
 * ------------------------------------------------------------------ */

export const courses = [
  /* ================================================================
   * COURSE 1 — UNIVERSITY STUDENTS
   * ================================================================ */
  {
    slug: 'academic-research-writing',
    audience: 'students',
    title: 'Academic Research & Writing Fundamentals',
    subtitle: '', // e.g. "Approach academic work with structure and confidence."
    description:
      'Build the foundations you need to approach academic research and writing with confidence.',
    longDescription: '',

    level: 'Beginner',
    duration: 'Approximately 3 hours',
    durationHours: 3,
    hasCertificate: true,

    // "What You'll Learn" — straight from the specification document
    outcomes: [
      'Develop and narrow a research topic',
      'Formulate research questions',
      'Understand basic research approaches',
      'Find and evaluate academic sources',
      'Read and organize academic literature',
      'Paraphrase and synthesize sources',
      'Develop academic arguments',
      'Structure academic writing',
      'Avoid plagiarism',
      'Communicate research clearly',
    ],

    // "Course Includes"
    includes: [
      'Video lessons',
      'Knowledge checks',
      'Research worksheets',
      'Practical exercises',
      'Downloadable workbook',
      'Final assessment',
      'Certificate of Completion',
    ],

    // Downloadable resources shown on the course landing page
    resources: [
      { id: 'arw-r1', title: 'Academic Research Workbook', type: 'PDF', file: '' },
      { id: 'arw-r2', title: 'Source Evaluation Checklist', type: 'PDF', file: '' },
      { id: 'arw-r3', title: 'Essay Structure Templates', type: 'PDF', file: '' },
      { id: 'arw-r4', title: 'Course Summary', type: 'PDF', file: '' },
    ],

    modules: [
      {
        id: 'arw-m1',
        title: 'Finding Your Research Focus',
        lessons: [
          {
            id: 'arw-l1',
            title: 'Developing and Narrowing a Research Topic',
            durationMinutes: 10,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: {
              id: 'arw-q0',
              title: 'Knowledge Check',
              questions: [],
            },
            exercise: {
              id: 'arw-e0',
              title: 'Narrow Your Own Topic',
              scenario: '',
              task: '',
              modelAnswer: '',
              keyConsiderations: [],
            },
          },
          {
            id: 'arw-l2',
            title: 'Formulating Research Questions',
            durationMinutes: 12,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: {
              id: 'arw-q1',
              title: 'Knowledge Check',
              questions: [],
            },
            exercise: null,
          },
          {
            id: 'arw-l3',
            title: 'Understanding Basic Research Approaches',
            durationMinutes: 15,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: {
              id: 'arw-w1',
              title: 'Research Approach Worksheet',
              type: 'PDF',
              file: '',
            },
            quiz: null,
            exercise: null,
          },
        ],
      },
      {
        id: 'arw-m2',
        title: 'Working With Sources',
        lessons: [
          {
            id: 'arw-l4',
            title: 'Finding and Evaluating Academic Sources',
            durationMinutes: 12,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: null,
            exercise: {
              id: 'arw-e1',
              title: 'Evaluate a Source',
              scenario: '',
              task: '',
              modelAnswer: '',
              keyConsiderations: [],
            },
          },
          {
            id: 'arw-l5',
            title: 'Reading and Organizing Academic Literature',
            durationMinutes: 12,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: {
              id: 'arw-q2',
              title: 'Knowledge Check',
              questions: [],
            },
            exercise: null,
          },
          {
            id: 'arw-l6',
            title: 'Paraphrasing and Synthesizing Sources',
            durationMinutes: 15,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: {
              id: 'arw-w2',
              title: 'Paraphrasing Practice Worksheet',
              type: 'PDF',
              file: '',
            },
            quiz: null,
            exercise: null,
          },
        ],
      },
      {
        id: 'arw-m3',
        title: 'Writing and Academic Integrity',
        lessons: [
          {
            id: 'arw-l7',
            title: 'Developing Academic Arguments',
            durationMinutes: 12,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: null,
            exercise: null,
          },
          {
            id: 'arw-l8',
            title: 'Structuring Academic Writing',
            durationMinutes: 15,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: null,
            exercise: {
              id: 'arw-e2',
              title: 'Structure an Argument',
              scenario: '',
              task: '',
              modelAnswer: '',
              keyConsiderations: [],
            },
          },
          {
            id: 'arw-l9',
            title: 'Avoiding Plagiarism and Communicating Research Clearly',
            durationMinutes: 12,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: {
              id: 'arw-q3',
              title: 'Knowledge Check',
              questions: [],
            },
            exercise: null,
          },
        ],
      },
    ],

    finalAssessment: {
      id: 'arw-final',
      title: 'Academic Research Challenge',
      description: '',
      passingScore: 70,
      questions: [],
    },

    certificate: {
      title: 'Certificate of Completion',
      description:
        'Awarded after completing all required lessons, exercises and the final assessment.',
    },
  },

  /* ================================================================
   * COURSE 2 — PROFESSIONALS
   * ================================================================ */
  {
    slug: 'prompt-engineering',
    audience: 'professionals',
    title: 'Prompt Engineering for Workplace Productivity',
    subtitle: 'Turn better instructions into better AI outputs.',
    description:
      'Learn how to write clearer prompts, get better AI outputs, and apply prompt engineering to everyday professional tasks.',
    longDescription:
      'Learn the fundamentals of prompt engineering and apply them to everyday workplace tasks.',

    level: 'Beginner–Intermediate',
    duration: 'Approximately 3 hours',
    durationHours: 3,
    hasCertificate: true,

    outcomes: [
      'Write clearer and more specific prompts',
      'Provide relevant context',
      'Define objectives and constraints',
      'Control tone and output format',
      'Improve weak prompts',
      'Create reusable workplace prompts',
      'Evaluate AI outputs critically',
      'Apply prompting to realistic workplace situations',
    ],

    includes: [
      'Video lessons',
      'Knowledge checks',
      'Prompt worksheets',
      'Practical exercises',
      'Downloadable prompt workbook',
      'Final assessment',
      'Certificate of Completion',
    ],

    resources: [
      { id: 'pe-r1', title: 'Prompt Engineering Workbook', type: 'PDF', file: '' },
      { id: 'pe-r2', title: 'Prompt Template Library', type: 'PDF', file: '' },
      { id: 'pe-r3', title: 'Workplace Prompt Examples', type: 'PDF', file: '' },
      { id: 'pe-r4', title: 'Course Summary', type: 'PDF', file: '' },
    ],

    modules: [
      {
        id: 'pe-m1',
        title: 'Introduction to Prompt Engineering',
        lessons: [
          {
            id: 'pe-l1',
            title: 'What Is Prompt Engineering?',
            durationMinutes: 10,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: {
              id: 'pe-q0',
              title: 'Knowledge Check',
              questions: [],
            },
            exercise: {
              id: 'pe-e0',
              title: 'Rewrite a Vague Request',
              scenario: '',
              task: '',
              modelAnswer: '',
              keyConsiderations: [],
            },
          },
          {
            id: 'pe-l2',
            title: 'Why Word Choice Matters',
            durationMinutes: 12,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: {
              id: 'pe-q1',
              title: 'Knowledge Check',
              questions: [],
            },
            exercise: null,
          },
          {
            id: 'pe-l3',
            title: 'The Anatomy of a Strong Prompt',
            durationMinutes: 15,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: {
              id: 'pe-w1',
              title: 'Prompt Structure Worksheet',
              type: 'PDF',
              file: '',
            },
            quiz: null,
            exercise: null,
          },
        ],
      },
      {
        id: 'pe-m2',
        title: 'Building Better Prompts',
        lessons: [
          {
            id: 'pe-l4',
            title: 'Context and Specificity',
            durationMinutes: 12,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: null,
            exercise: {
              id: 'pe-e1',
              title: 'Improve This Prompt',
              scenario: '',
              task: '',
              modelAnswer: '',
              keyConsiderations: [],
            },
          },
          {
            id: 'pe-l5',
            title: 'Role, Task and Objective',
            durationMinutes: 12,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: {
              id: 'pe-q2',
              title: 'Knowledge Check',
              questions: [],
            },
            exercise: null,
          },
          {
            id: 'pe-l6',
            title: 'Tone, Audience and Constraints',
            durationMinutes: 15,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: {
              id: 'pe-w2',
              title: 'Tone and Audience Worksheet',
              type: 'PDF',
              file: '',
            },
            quiz: null,
            exercise: null,
          },
        ],
      },
      {
        id: 'pe-m3',
        title: 'Prompting at Work',
        lessons: [
          {
            id: 'pe-l7',
            title: 'Emails and Professional Writing',
            durationMinutes: 12,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: null,
            exercise: null,
          },
          {
            id: 'pe-l8',
            title: 'Reports, Presentations and Summaries',
            durationMinutes: 12,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: null,
            exercise: {
              id: 'pe-e2',
              title: 'Build a Reusable Workplace Prompt',
              scenario: '',
              task: '',
              modelAnswer: '',
              keyConsiderations: [],
            },
          },
          {
            id: 'pe-l9',
            title: 'Improving and Iterating Prompts',
            durationMinutes: 12,
            videoUrl: '',
            intro: '',
            objectives: [],
            takeaways: [],
            resource: null,
            quiz: {
              id: 'pe-q3',
              title: 'Knowledge Check',
              questions: [],
            },
            exercise: null,
          },
        ],
      },
    ],

    finalAssessment: {
      id: 'pe-final',
      title: 'Workplace Prompt Challenge',
      description:
        'Learners create and improve three prompts based on realistic workplace situations.',
      passingScore: 70,
      questions: [],
    },

    certificate: {
      title: 'Certificate of Completion',
      description:
        'Awarded after completing all required lessons, exercises and the final assessment.',
    },
  },
]
