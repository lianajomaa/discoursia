// Course 1: Academic Research & Writing Fundamentals (keys arw-*)
// Knowledge checks, exercises and final assessment, English and Arabic.
// "correct" is the index of the right option and is shared by both languages.

export const quizzes = {
  /* ---------- arw-q0: lesson arw-l1, Developing and Narrowing a Research Topic ---------- */
  'arw-q0': [
    {
      correct: 1,
      en: {
        prompt: "Which of these is the best-narrowed topic for a short semester project?",
        options: [
          "Social media and its effects on society",
          "How parents in Kuwait describe the rules they set for their teenagers' social media use",
          "The role of technology in education around the world",
          "The full history of the internet from its beginnings to today",
        ],
        explanation:
          "It names a place, a group and an angle, so it can be covered well in a short project. The others are broad areas that would leave you summarising a huge field.",
      },
      ar: {
        prompt: "أيّ هذه الموضوعات هو الأفضل تضييقًا لمشروع قصير خلال فصل دراسي واحد؟",
        options: [
          "وسائل التواصل الاجتماعي وآثارها في المجتمع",
          "كيف يصف الآباء في الكويت القواعد التي يضعونها لاستخدام أبنائهم المراهقين لوسائل التواصل الاجتماعي",
          "دور التكنولوجيا في التعليم حول العالم",
          "التاريخ الكامل للإنترنت منذ بداياته حتى اليوم",
        ],
        explanation:
          "يحدّد هذا الموضوع مكانًا وفئة وزاوية، فيمكن تغطيته جيدًا في مشروع قصير. أما الخيارات الأخرى فهي مجالات واسعة ستجعلك تلخّص حقلًا ضخمًا.",
      },
    },
    {
      correct: 3,
      en: {
        prompt: "The lesson suggests adding limits one at a time to narrow a broad area. Which four limits are they?",
        options: [
          "Length, font, citation style and deadline",
          "Title, abstract, method and conclusion",
          "Sources, quotes, statistics and figures",
          "Place, group, time and angle",
        ],
        explanation:
          "Asking where, who, when and which angle cuts the material you need to cover and points you towards a clearer question.",
      },
      ar: {
        prompt: "يقترح الدرس إضافة حدود واحدًا تلو الآخر لتضييق مجال واسع. ما هذه الحدود الأربعة؟",
        options: [
          "الطول ونوع الخط وأسلوب التوثيق والموعد النهائي",
          "العنوان والملخص والمنهج والخاتمة",
          "المصادر والاقتباسات والإحصاءات والأرقام",
          "المكان والفئة والزمن والزاوية",
        ],
        explanation:
          "السؤال عن المكان والفئة والزمن والزاوية يقلّل المادة التي عليك تغطيتها ويقودك إلى سؤال أوضح.",
      },
    },
    {
      correct: 0,
      en: {
        prompt:
          "A student cannot find any related sources for her topic, even through her university library. What is the best next step?",
        options: [
          "Widen one of her limits slightly and search again",
          "Keep the topic and rely on her personal opinion",
          "Narrow the topic further so there is less to read",
          "Go back to a very broad area such as 'energy'",
        ],
        explanation:
          "A topic so narrow that nothing related has been written is a problem too. Widening one limit a little usually brings related sources back without losing focus.",
      },
      ar: {
        prompt:
          "لم تجد طالبة أي مصادر مرتبطة بموضوعها، حتى عبر مكتبة جامعتها. ما أفضل خطوة تالية؟",
        options: [
          "أن توسّع أحد حدود موضوعها قليلًا ثم تبحث من جديد",
          "أن تُبقي الموضوع كما هو وتعتمد على رأيها الشخصي",
          "أن تضيّق الموضوع أكثر حتى تقلّ القراءة المطلوبة",
          "أن تعود إلى مجال واسع جدًا مثل «الطاقة»",
        ],
        explanation:
          "الموضوع الضيّق إلى حدّ ألا يُكتب عنه شيء مشكلة أيضًا. وتوسيع أحد الحدود قليلًا يعيد عادةً المصادر المرتبطة دون أن يفقد الموضوع تركيزه.",
      },
    },
    {
      correct: 2,
      en: {
        prompt: "Why is 'Climate change in the Gulf' a poor topic for a short assignment?",
        options: [
          "It is too narrow, so almost nothing has been written about it.",
          "It has no connection to any subject taught at university.",
          "It is so large that you would summarise a field instead of saying something of your own.",
          "It can only be researched with expensive equipment.",
        ],
        explanation:
          "The topic sounds important but is far too big for a short piece. Without clear limits you end up repeating what others have said rather than building your own point.",
      },
      ar: {
        prompt: "لماذا يُعدّ «التغيّر المناخي في الخليج» موضوعًا غير مناسب لواجب قصير؟",
        options: [
          "لأنه ضيّق جدًا ولم يُكتب عنه شيء تقريبًا.",
          "لأنه لا يرتبط بأي مادة تُدرَّس في الجامعة.",
          "لأنه واسع إلى حد أنك ستلخّص حقلًا كاملًا بدل أن تقول شيئًا خاصًا بك.",
          "لأنه لا يمكن بحثه إلا بأجهزة باهظة الثمن.",
        ],
        explanation:
          "يبدو الموضوع مهمًا لكنه أكبر بكثير من واجب قصير. ومن دون حدود واضحة ستكرّر ما قاله غيرك بدل أن تبني فكرتك الخاصة.",
      },
    },
  ],

  /* ---------- arw-q1: lesson arw-l2, Formulating Research Questions ---------- */
  'arw-q1': [
    {
      correct: 2,
      en: {
        prompt: "Which of these is the most focused and researchable question?",
        options: [
          "What is the effect of technology on society?",
          "Is remote work a good thing or a bad thing?",
          "How do employees at private companies in Kuwait describe the effect of remote work on their work-life balance?",
          "Did any companies in Kuwait allow remote work last year?",
        ],
        explanation:
          "It names a clear group, place and issue, so you can realistically gather evidence and answer it. The others are too broad, too vague, or answered with a single fact.",
      },
      ar: {
        prompt: "أيّ هذه الأسئلة هو الأكثر تركيزًا والأكثر قابلية للبحث؟",
        options: [
          "ما أثر التكنولوجيا في المجتمع؟",
          "هل العمل عن بُعد أمر جيد أم سيئ؟",
          "كيف يصف موظفو الشركات الخاصة في الكويت أثر العمل عن بُعد في التوازن بين عملهم وحياتهم؟",
          "هل سمحت أي شركة في الكويت بالعمل عن بُعد في العام الماضي؟",
        ],
        explanation:
          "يحدّد هذا السؤال فئة ومكانًا وقضية واضحة، فيمكنك جمع أدلة واقعية للإجابة عنه. أما الخيارات الأخرى فهي واسعة جدًا أو غامضة أو تكفي للإجابة عنها معلومة واحدة.",
      },
    },
    {
      correct: 0,
      en: {
        prompt: "Which of these is an open research question?",
        options: [
          "Why do some students at your university prefer to study in the library rather than at home?",
          "Do students at your university use the library at least once a week?",
          "How many hours a day is your university library open during the semester?",
          "Is your university library open later during the exam period?",
        ],
        explanation:
          "An open question cannot be answered with yes, no or a single fact. Asking 'why' invites explanation and analysis.",
      },
      ar: {
        prompt: "أيّ هذه الأسئلة سؤال بحثي مفتوح؟",
        options: [
          "لماذا يفضّل بعض طلاب جامعتك المذاكرة في المكتبة بدلًا من المنزل؟",
          "هل يستخدم طلاب جامعتك المكتبة مرة واحدة على الأقل كل أسبوع؟",
          "كم ساعة تفتح مكتبة جامعتك يوميًا خلال الفصل الدراسي؟",
          "هل تفتح مكتبة جامعتك لساعات أطول خلال فترة الامتحانات؟",
        ],
        explanation:
          "السؤال المفتوح لا يُجاب عنه بنعم أو لا أو بمعلومة واحدة. والسؤال بـ«لماذا» يفتح الباب للشرح والتحليل.",
      },
    },
    {
      correct: 3,
      en: {
        prompt:
          "A student proposes this question: 'What colour are the chairs in the study rooms of the engineering building?' What is the main problem?",
        options: [
          "It is too broad to answer in a single paper.",
          "It relies on too many technical terms.",
          "It would need too many academic sources.",
          "It is too narrow and leaves no room for analysis.",
        ],
        explanation:
          "The answer is one simple fact you can check by looking. A good research question needs evidence and discussion, not just observation.",
      },
      ar: {
        prompt:
          "اقترح طالب هذا السؤال: «ما لون الكراسي في قاعات المذاكرة بمبنى كلية الهندسة؟» ما المشكلة الأساسية فيه؟",
        options: [
          "أنه واسع جدًا ولا يمكن الإجابة عنه في بحث واحد.",
          "أنه يعتمد على مصطلحات تقنية كثيرة.",
          "أنه يحتاج إلى عدد كبير جدًا من المصادر الأكاديمية.",
          "أنه ضيّق جدًا ولا يترك مجالًا للتحليل.",
        ],
        explanation:
          "إجابته معلومة بسيطة واحدة تعرفها بمجرد النظر. أما سؤال البحث الجيد فيحتاج إلى أدلة ونقاش، لا إلى ملاحظة فقط.",
      },
    },
    {
      correct: 1,
      en: {
        prompt: "What makes a research question 'arguable'?",
        options: [
          "It can be answered with one fact from a reference book.",
          "Reasonable people could answer it differently, so you need evidence.",
          "It includes an opinion that the writer feels strongly about.",
          "It is phrased as a yes/no question so the answer is clear.",
        ],
        explanation:
          "An arguable question has more than one reasonable answer. Your job is to support your answer with evidence and reasoning.",
      },
      ar: {
        prompt: "متى يكون سؤال البحث «قابلًا للنقاش»؟",
        options: [
          "عندما يمكن الإجابة عنه بمعلومة واحدة من كتاب مرجعي.",
          "عندما يمكن لأشخاص منطقيين أن يجيبوا عنه بطرق مختلفة، فتحتاج إلى أدلة.",
          "عندما يتضمّن رأيًا يتمسّك به الكاتب بقوة.",
          "عندما يُصاغ بصيغة نعم أو لا لتكون الإجابة واضحة.",
        ],
        explanation:
          "السؤال القابل للنقاش له أكثر من إجابة معقولة، ومهمتك أن تدعم إجابتك بالأدلة والتعليل.",
      },
    },
  ],

  /* ---------- arw-q2: lesson arw-l5, Reading and Organizing Academic Literature ---------- */
  'arw-q2': [
    {
      correct: 1,
      en: {
        prompt: "You have found twenty articles for your topic. What is the most efficient first step?",
        options: [
          "Read every article closely from beginning to end.",
          "Read each abstract, introduction and conclusion to decide which to read closely.",
          "Choose the longest articles, because they contain more detail.",
          "Copy the key paragraphs of each article into one document.",
        ],
        explanation:
          "Reading the abstract, introduction and conclusion first shows you quickly which sources are relevant, so you spend your close-reading time where it matters.",
      },
      ar: {
        prompt: "وجدت عشرين مقالًا حول موضوعك. ما الخطوة الأولى الأكثر كفاءة؟",
        options: [
          "أن تقرأ كل مقال قراءة متأنية من أوله إلى آخره.",
          "أن تقرأ الملخص والمقدمة والخاتمة لكل مقال لتقرّر ما يستحق القراءة المتأنية.",
          "أن تختار أطول المقالات لأنها تحتوي على تفاصيل أكثر.",
          "أن تنسخ الفقرات المهمة من كل مقال في ملف واحد.",
        ],
        explanation:
          "قراءة الملخص والمقدمة والخاتمة أولًا تكشف لك بسرعة أيّ المصادر مرتبطة بموضوعك، فتخصّص وقت القراءة المتأنية لما يستحقه.",
      },
    },
    {
      correct: 3,
      en: {
        prompt: "What is a synthesis matrix?",
        options: [
          "An alphabetical list of sources for your reference list.",
          "A summary of one article written in your own words.",
          "A diagram that shows the order of sections in your essay.",
          "A table showing how several sources treat the same themes.",
        ],
        explanation:
          "A synthesis matrix places sources in rows and themes in columns, so you can see where sources agree, disagree or leave gaps.",
      },
      ar: {
        prompt: "ما مصفوفة التأليف بين المصادر؟",
        options: [
          "قائمة مرتّبة أبجديًا بالمصادر لقائمة المراجع.",
          "ملخص لمقال واحد مكتوب بأسلوبك.",
          "مخطط يوضّح ترتيب أقسام مقالك.",
          "جدول يوضّح كيف تتناول عدة مصادر المحاور نفسها.",
        ],
        explanation:
          "تضع مصفوفة التأليف المصادر في الصفوف والمحاور في الأعمدة، فترى أين تتفق المصادر وأين تختلف وأين توجد فجوات.",
      },
    },
    {
      correct: 0,
      en: {
        prompt: "When is close reading the right choice rather than skimming?",
        options: [
          "When a source is clearly relevant and you plan to use its ideas or evidence.",
          "When a source is very long and you are short of time.",
          "When the abstract shows that the source is unrelated to your question.",
          "Before you have looked at the title and the abstract.",
        ],
        explanation:
          "Skimming helps you decide what is relevant. Close reading is for the sources you will actually use, so you understand them accurately.",
      },
      ar: {
        prompt: "متى تكون القراءة المتأنية هي الخيار الصحيح بدلًا من القراءة السريعة؟",
        options: [
          "عندما يكون المصدر مرتبطًا بموضوعك بوضوح وتنوي استخدام أفكاره أو أدلته.",
          "عندما يكون المصدر طويلًا جدًا ووقتك ضيّقًا.",
          "عندما يُظهر الملخص أن المصدر لا علاقة له بسؤالك.",
          "قبل أن تطّلع على العنوان والملخص.",
        ],
        explanation:
          "القراءة السريعة تساعدك على تحديد ما يهمّك، أما القراءة المتأنية فهي للمصادر التي ستستخدمها فعلًا لتفهمها فهمًا دقيقًا.",
      },
    },
    {
      correct: 2,
      en: {
        prompt: "Why is it worth using a reference manager or one consistent note system?",
        options: [
          "It automatically checks whether each source is reliable.",
          "It writes your paraphrases and summaries for you.",
          "It keeps source details and notes together so you can cite accurately later.",
          "It means you no longer need to read the sources yourself.",
        ],
        explanation:
          "Keeping full source details with your notes from the start saves time and prevents missing or wrong citations when you write.",
      },
      ar: {
        prompt: "لماذا يستحق الأمر استخدام برنامج لإدارة المراجع أو نظام ثابت لتدوين الملاحظات؟",
        options: [
          "لأنه يتحقّق تلقائيًا من موثوقية كل مصدر.",
          "لأنه يكتب عنك إعادة الصياغة والملخصات.",
          "لأنه يحفظ بيانات المصادر مع ملاحظاتك لتوثّق بدقة لاحقًا.",
          "لأنه يغنيك عن قراءة المصادر بنفسك.",
        ],
        explanation:
          "حفظ بيانات المصدر كاملة مع ملاحظاتك منذ البداية يوفّر الوقت ويمنع التوثيق الناقص أو الخاطئ عند الكتابة.",
      },
    },
  ],

  /* ---------- arw-q3: lesson arw-l9, Avoiding Plagiarism and Communicating Research Clearly ---------- */
  'arw-q3': [
    {
      correct: 3,
      en: {
        prompt: "Which of these is an example of self-plagiarism?",
        options: [
          "Quoting a source in quotation marks with a citation.",
          "Discussing your ideas with a classmate before you write.",
          "Paraphrasing a source in your own words and citing it.",
          "Submitting an essay from an earlier course as new work without permission.",
        ],
        explanation:
          "Reusing your own earlier work as if it were new, without your instructor's permission, is self-plagiarism. The other options are normal, honest practice.",
      },
      ar: {
        prompt: "أيّ مما يلي يُعدّ مثالًا على الانتحال الذاتي؟",
        options: [
          "أن تقتبس من مصدر بين علامتي تنصيص مع التوثيق.",
          "أن تناقش أفكارك مع زميل قبل أن تبدأ الكتابة.",
          "أن تعيد صياغة مصدر بأسلوبك وتوثّقه.",
          "أن تسلّم مقالًا كتبته لمقرر سابق على أنه عمل جديد دون إذن.",
        ],
        explanation:
          "إعادة استخدام عملك السابق كأنه جديد، دون إذن من أستاذك، انتحال ذاتي. أما الخيارات الأخرى فممارسات سليمة وأمينة.",
      },
    },
    {
      correct: 1,
      en: {
        prompt:
          "A student keeps the sentence structure of a source, swaps some words for synonyms and adds a citation. What is this?",
        options: [
          "An acceptable paraphrase, because the source is cited.",
          "Patchwriting, which can still count as plagiarism even with a citation.",
          "A direct quotation, because the meaning has not changed.",
          "A summary, because some of the words are different.",
        ],
        explanation:
          "A real paraphrase changes both the wording and the structure. Swapping words while keeping the original's shape is patchwriting, and a citation does not fix it.",
      },
      ar: {
        prompt:
          "أبقى طالب على بناء الجمل في المصدر، واستبدل بعض الكلمات بمرادفاتها، ثم أضاف التوثيق. ماذا يُسمّى هذا؟",
        options: [
          "إعادة صياغة مقبولة لأن المصدر موثّق.",
          "ترقيع نصّي، وقد يُعدّ انتحالًا حتى مع التوثيق.",
          "اقتباس مباشر لأن المعنى لم يتغيّر.",
          "تلخيص لأن بعض الكلمات مختلفة.",
        ],
        explanation:
          "إعادة الصياغة الحقيقية تغيّر الكلمات وبناء الجملة معًا. أما تبديل الكلمات مع الإبقاء على شكل النص الأصلي فهو ترقيع نصّي، ولا يعالجه التوثيق.",
      },
    },
    {
      correct: 2,
      en: {
        prompt: "You would like to use an AI chat assistant to help with an assignment. What should you do first?",
        options: [
          "Assume it is allowed, because the tool is easy to access.",
          "Use it only for the final draft so that it does not show.",
          "Check your university's and your course's policy on AI tools, and follow it.",
          "Ask a classmate whether they used one for the same task.",
        ],
        explanation:
          "Rules on AI tools differ between universities, courses and even assignments. Check the policy, follow it, and disclose your use if it asks you to.",
      },
      ar: {
        prompt: "تريد أن تستعين بمساعد محادثة يعمل بالذكاء الاصطناعي في أحد واجباتك. ما أول ما يجب أن تفعله؟",
        options: [
          "أن تفترض أنه مسموح لأن الأداة متاحة بسهولة.",
          "أن تستخدمه في المسودة النهائية فقط حتى لا يظهر أثره.",
          "أن تراجع سياسة جامعتك ومقررك بشأن أدوات الذكاء الاصطناعي وتلتزم بها.",
          "أن تسأل زميلًا هل استخدمه في الواجب نفسه.",
        ],
        explanation:
          "تختلف قواعد استخدام أدوات الذكاء الاصطناعي بين الجامعات والمقررات بل والواجبات. راجع السياسة والتزم بها، وأفصح عن استخدامك إن طُلب منك ذلك.",
      },
    },
    {
      correct: 0,
      en: {
        prompt: "Which sentence is written in the clearest academic style?",
        options: [
          "Participants said that flexible hours reduced the stress of their daily commute.",
          "It is kind of obvious that flexible hours are really good for basically everyone.",
          "Flexible hours, in many ways and for reasons to be explored, may perhaps reduce stress.",
          "Flexible hours are amazing, and every company should obviously adopt them now.",
        ],
        explanation:
          "Clear academic style is precise, neutral and direct. The other sentences are too casual, too wordy or too emotional.",
      },
      ar: {
        prompt: "أيّ الجمل التالية مكتوبة بأوضح أسلوب أكاديمي؟",
        options: [
          "ذكر المشاركون أن ساعات العمل المرنة خفّفت من ضغط تنقّلهم اليومي.",
          "من الواضح نوعًا ما أن ساعات العمل المرنة رائعة جدًا للجميع تقريبًا.",
          "ساعات العمل المرنة، بطرق كثيرة ولأسباب ستُناقش، ربما قد تخفّف الضغط.",
          "ساعات العمل المرنة مذهلة، ويجب على كل شركة أن تعتمدها فورًا بلا شك.",
        ],
        explanation:
          "الأسلوب الأكاديمي الواضح دقيق ومحايد ومباشر. أما الجمل الأخرى فعامّية أو مطوّلة أو عاطفية أكثر من اللازم.",
      },
    },
  ],
}

export const exercises = {
  /* ---------- arw-e0: lesson arw-l1, Narrow Your Own Topic ---------- */
  'arw-e0': {
    en: {
      scenario:
        "You are a first-year student at a university in Kuwait. Your course asks for a 1,500-word research project on a social issue, due in eight weeks. You have chosen a broad area that interests you: social media and families.\n\nRight now it is an area, not a topic. You need to narrow it before you start reading.",
      task:
        "Narrow 'social media and families' into a workable topic (100 to 200 words). Add one limit at a time (a place, a group, a time and an angle) and write the topic after each step. Then test your final topic against the brief, the word count and deadline, the sources available, how you will get information, and your own interest. End with one or two sentences on why it fits the assignment.",
      modelAnswer:
        "Broad area: social media and families.\n\nAdd a place: social media and families in Kuwait.\n\nAdd a group: how parents in Kuwait manage their teenagers' social media use.\n\nAdd a time: how parents in Kuwait manage their teenagers' social media use during the summer holidays.\n\nAdd an angle: how parents in Kuwait describe the rules they set for their teenagers' social media use during the summer holidays.\n\nTesting the topic:\n- The brief: it is a social issue, as the assignment asks.\n- Size: one group, one setting and one season can be covered in 1,500 words and eight weeks.\n- Sources: library searches on parents, teenagers and social media should give related reading, even if few studies look at Kuwait.\n- Information: I could talk to a small number of parents I can reach, with their permission.\n- Interest: I see this in my own family every summer, so it will hold my attention.\n\nWhy it fits: the topic is small enough to cover properly in the time I have, but it still connects to the wider question of how families live with social media. If I cannot find related sources, I will widen the time limit to the whole year.",
      keyPoints: [
        "Starts from the broad area and adds one limit at a time.",
        "Each step makes the topic clearly smaller: place, group, time, angle.",
        "The final topic is specific but still linked to a wider issue.",
        "Checks the topic against the brief, the word count and the deadline.",
        "Thinks about sources and information, and knows which limit to widen if needed.",
        "Gives a short, honest reason why the topic is manageable.",
      ],
    },
    ar: {
      scenario:
        "أنت طالب في السنة الأولى بإحدى الجامعات في الكويت. مطلوب منك مشروع بحثي من 1,500 كلمة عن قضية اجتماعية، موعد تسليمه بعد ثمانية أسابيع. وقد اخترت مجالًا واسعًا يثير اهتمامك: وسائل التواصل الاجتماعي والأسرة.\n\nهذا الآن مجال وليس موضوعًا، وعليك تضييقه قبل أن تبدأ القراءة.",
      task:
        "ضيّق مجال «وسائل التواصل الاجتماعي والأسرة» إلى موضوع قابل للتنفيذ (من 100 إلى 200 كلمة). أضف حدًا واحدًا في كل مرة (المكان، ثم الفئة، ثم الزمن، ثم الزاوية)، واكتب الموضوع بعد كل خطوة. ثم اختبر موضوعك النهائي مقابل المطلوب في الواجب، وعدد الكلمات والموعد النهائي، والمصادر المتاحة، وطريقة حصولك على المعلومات، ومدى اهتمامك به. واختم بجملة أو جملتين توضّح فيهما لماذا يناسب الموضوع الواجب.",
      modelAnswer:
        "المجال الواسع: وسائل التواصل الاجتماعي والأسرة.\n\nإضافة المكان: وسائل التواصل الاجتماعي والأسرة في الكويت.\n\nإضافة الفئة: كيف يدير الآباء في الكويت استخدام أبنائهم المراهقين لوسائل التواصل الاجتماعي.\n\nإضافة الزمن: كيف يدير الآباء في الكويت استخدام أبنائهم المراهقين لوسائل التواصل الاجتماعي خلال العطلة الصيفية.\n\nإضافة الزاوية: كيف يصف الآباء في الكويت القواعد التي يضعونها لاستخدام أبنائهم المراهقين لوسائل التواصل الاجتماعي خلال العطلة الصيفية.\n\nاختبار الموضوع:\n- المطلوب: إنه قضية اجتماعية كما يطلب الواجب.\n- الحجم: فئة واحدة وبيئة واحدة وموسم واحد، ويمكن تغطيتها في 1,500 كلمة وثمانية أسابيع.\n- المصادر: البحث في المكتبة عن الآباء والمراهقين ووسائل التواصل الاجتماعي سيعطي قراءات مرتبطة، حتى لو كانت الدراسات عن الكويت قليلة.\n- المعلومات: يمكنني التحدث مع عدد قليل من الآباء الذين أستطيع الوصول إليهم، بعد موافقتهم.\n- الاهتمام: أرى هذا في أسرتي كل صيف، لذا سيبقى الموضوع مثيرًا لاهتمامي.\n\nلماذا يناسب الواجب: الموضوع صغير بما يكفي لتغطيته جيدًا في الوقت المتاح، لكنه ما زال مرتبطًا بالسؤال الأوسع عن حياة الأسر مع وسائل التواصل الاجتماعي. وإن لم أجد مصادر مرتبطة، سأوسّع حدّ الزمن ليشمل السنة كلها.",
      keyPoints: [
        "يبدأ من المجال الواسع ويضيف حدًا واحدًا في كل مرة.",
        "كل خطوة تصغّر الموضوع بوضوح: المكان، الفئة، الزمن، الزاوية.",
        "الموضوع النهائي محدّد لكنه ما زال مرتبطًا بقضية أوسع.",
        "يختبر الموضوع مقابل المطلوب في الواجب وعدد الكلمات والموعد النهائي.",
        "يفكّر في المصادر والمعلومات، ويعرف أيّ حدّ يوسّعه عند الحاجة.",
        "يقدّم سببًا قصيرًا وصادقًا يوضّح أن الموضوع قابل للتنفيذ.",
      ],
    },
  },

  /* ---------- arw-e1: lesson arw-l4, Evaluate a Source ---------- */
  'arw-e1': {
    en: {
      scenario:
        "You are a second-year student at a university in Kuwait, writing an essay on how remote work is changing office life in the Gulf. While searching online, you find a report that looks useful. The source below is invented for practice.\n\n- Title: Working From Anywhere: The Future of the Gulf Office\n- Type: a 6-page report, free to download as a PDF\n- Author: 'The Insights Team', with no names or qualifications given\n- Publisher: a company that sells video-conferencing software to businesses\n- Date: published in 2016, with no later update\n- Evidence: claims that remote work 'always' makes teams more productive, but does not explain how this was measured. Most examples are short quotes from the company's own customers. There is no reference list.\n- Other features: the last page invites readers to sign up for a free trial of the company's software.\n\nThe report was not found through your library database and has not been peer reviewed.",
      task:
        "Write a short evaluation of this source (150 to 250 words). Judge it against currency, relevance, authority, accuracy and purpose. Then decide whether you would use it in your essay, and if so, how. Finish with one or two suggestions for where you would look for stronger sources.",
      modelAnswer:
        "Currency: the report was published in 2016 and has not been updated. Remote work in the Gulf has changed a great deal since then, so its picture of office life is likely to be out of date for an essay written today.\n\nRelevance: the topic matches my question closely, since it discusses remote work in Gulf offices. This is the report's main strength.\n\nAuthority: no named authors or qualifications are given, only 'The Insights Team'. I cannot tell whether the writers have any research training or expertise in the field.\n\nAccuracy: the claim that remote work 'always' improves productivity is very strong, and the report does not explain how productivity was measured. Its examples come from the company's own customers, and there is no reference list, so I cannot check any of its claims.\n\nPurpose: the publisher sells video-conferencing software, and the report ends with a free-trial offer. Its main purpose seems to be marketing, which gives it a clear reason to present remote work positively.\n\nDecision: I would not use this report as evidence for my argument. At most, I could mention it as an example of how technology companies promote remote work, clearly describing who published it and why.\n\nBetter sources: I would search my university library's databases with keywords such as 'remote work' AND 'Gulf' OR 'GCC', limit the results to peer-reviewed articles from the last few years, and ask a subject librarian for help if I find too few results.",
      keyPoints: [
        "Notes that the 2016 date makes the source likely out of date (currency).",
        "Recognises that the topic is relevant, so relevance alone is not enough.",
        "Points out that the authors are unnamed and have no stated expertise (authority).",
        "Questions the unsupported 'always' claim, the customer quotes and the missing references (accuracy).",
        "Identifies the commercial, marketing purpose and the conflict of interest (purpose).",
        "Makes a clear decision on use and suggests better places to search, such as peer-reviewed articles in library databases.",
      ],
    },
    ar: {
      scenario:
        "أنت طالب في السنة الثانية بإحدى الجامعات في الكويت، وتكتب مقالًا عن كيفية تغيير العمل عن بُعد لبيئة المكاتب في الخليج. وأثناء بحثك على الإنترنت وجدت تقريرًا يبدو مفيدًا. المصدر التالي مُختلَق لأغراض التدريب.\n\n- العنوان: العمل من أي مكان: مستقبل المكتب الخليجي\n- النوع: تقرير من 6 صفحات، متاح للتنزيل مجانًا بصيغة PDF\n- المؤلف: «فريق الرؤى»، دون ذكر أسماء أو مؤهلات\n- الناشر: شركة تبيع برامج الاجتماعات المرئية للشركات\n- التاريخ: نُشر عام 2016 ولم يُحدَّث بعد ذلك\n- الأدلة: يزعم أن العمل عن بُعد يرفع إنتاجية الفرق «دائمًا»، دون أن يوضّح كيف قِيست الإنتاجية. ومعظم أمثلته اقتباسات قصيرة من عملاء الشركة نفسها، ولا توجد فيه قائمة مراجع.\n- ملامح أخرى: تدعو الصفحة الأخيرة القرّاء إلى التسجيل في تجربة مجانية لبرنامج الشركة.\n\nلم تجد هذا التقرير عبر قاعدة بيانات المكتبة، ولم يخضع لتحكيم علمي.",
      task:
        "اكتب تقييمًا قصيرًا لهذا المصدر (من 150 إلى 250 كلمة). قيّمه وفق معايير الحداثة والصلة بالموضوع والمرجعية والدقة والغرض. ثم قرّر هل ستستخدمه في مقالك، وإن كان الجواب نعم فكيف. واختم باقتراح أو اقتراحين لأماكن تبحث فيها عن مصادر أقوى.",
      modelAnswer:
        "الحداثة: نُشر التقرير عام 2016 ولم يُحدَّث. وقد تغيّر العمل عن بُعد في الخليج كثيرًا منذ ذلك الحين، لذا يُرجَّح أن تكون صورته عن بيئة المكاتب قديمة بالنسبة لمقال يُكتب اليوم.\n\nالصلة بالموضوع: يتطابق موضوعه مع سؤالي إلى حد كبير لأنه يناقش العمل عن بُعد في مكاتب الخليج، وهذه أبرز نقاط قوته.\n\nالمرجعية: لا يذكر التقرير أسماء مؤلفين ولا مؤهلاتهم، بل يكتفي بـ«فريق الرؤى». ولا أستطيع أن أعرف هل لدى الكتّاب أي تدريب بحثي أو خبرة في هذا المجال.\n\nالدقة: الادعاء بأن العمل عن بُعد يرفع الإنتاجية «دائمًا» ادعاء قوي جدًا، والتقرير لا يوضّح كيف قِيست الإنتاجية. كما أن أمثلته مأخوذة من عملاء الشركة نفسها، ولا توجد قائمة مراجع، فلا أستطيع التحقق من أي ادعاء فيه.\n\nالغرض: الناشر يبيع برامج الاجتماعات المرئية، والتقرير ينتهي بعرض لتجربة مجانية. فغرضه الأساسي يبدو تسويقيًا، وهذا يمنحه دافعًا واضحًا لتقديم العمل عن بُعد بصورة إيجابية.\n\nالقرار: لن أستخدم هذا التقرير دليلًا يدعم حجّتي. وأقصى ما يمكن أن أفعله هو ذكره مثالًا على ترويج شركات التكنولوجيا للعمل عن بُعد، مع توضيح الجهة التي نشرته وسبب نشره.\n\nمصادر أفضل: سأبحث في قواعد بيانات مكتبة جامعتي بكلمات مفتاحية مثل 'remote work' AND 'Gulf' OR 'GCC'، وأحصر النتائج في المقالات المحكّمة المنشورة في السنوات الأخيرة، وأطلب مساعدة أمين المكتبة المختص إن وجدت نتائج قليلة.",
      keyPoints: [
        "يلاحظ أن تاريخ النشر (2016) يجعل المصدر قديمًا على الأرجح (الحداثة).",
        "يدرك أن الموضوع مرتبط بالسؤال، وأن الصلة بالموضوع وحدها لا تكفي.",
        "يشير إلى أن المؤلفين مجهولون ولا خبرة معلنة لهم (المرجعية).",
        "يشكّك في ادعاء «دائمًا» غير المدعوم، وفي اقتباسات العملاء، وفي غياب المراجع (الدقة).",
        "يحدّد الغرض التجاري التسويقي وتضارب المصالح (الغرض).",
        "يتخذ قرارًا واضحًا بشأن استخدام المصدر، ويقترح أماكن أفضل للبحث مثل المقالات المحكّمة في قواعد بيانات المكتبة.",
      ],
    },
  },

  /* ---------- arw-e2: lesson arw-l8, Structure an Argument ---------- */
  'arw-e2': {
    en: {
      scenario:
        "Noura is a first-year student at a university in Kuwait. She must write a 1,000-word argumentative essay on the question: 'Should universities in Kuwait offer more courses online?' She has done her research, but her first draft jumps between ideas and her tutor says it is hard to follow. The sources in her notes are invented for practice.\n\nHer notes:\n\n- Position: yes, universities should offer more online courses, as long as some face-to-face teaching remains.\n- Reason 1: flexibility for students who work or have family responsibilities (Hassan, 2022).\n- Reason 2: less daily travel, which helps during the hottest summer months and reduces time lost in traffic (Rahman, 2021).\n- Reason 3: recorded lectures that students can replay when revising (Karim, 2023).\n- Counterargument: some students feel less motivated and miss contact with classmates and tutors (Karim, 2023).\n- Possible response: a blended model, with regular on-campus sessions alongside online study.",
      task:
        "Turn Noura's notes into a clear essay outline (200 to 300 words). Include: a thesis statement; a short plan for the introduction; three body paragraphs, each with a topic sentence, the evidence to use, a note on the analysis and a link back to the thesis; one paragraph that presents the counterargument and a rebuttal; a plan for the conclusion; and at least three signposting phrases she could use.",
      modelAnswer:
        "Thesis: Universities in Kuwait should offer more courses online, within a blended model that keeps regular face-to-face teaching, because online study gives students more flexibility, saves travel time and supports revision.\n\nIntroduction:\n- Open with the growing use of online learning in higher education.\n- Briefly define 'online course' and 'blended model'.\n- End with the thesis and a one-line preview of the three reasons.\n\nBody paragraph 1: Flexibility\n- Topic sentence: Online courses let students fit study around work and family duties.\n- Evidence: Hassan (2022).\n- Analysis: explain why flexibility matters for students who cannot attend fixed class times.\n- Link: flexibility widens access to university study.\n\nBody paragraph 2: Less travel\n- Topic sentence: Studying online reduces daily travel to campus.\n- Evidence: Rahman (2021).\n- Analysis: show how saved travel time, especially in the summer heat, can be used for study and rest.\n- Link: this supports the practical case for more online courses.\n\nBody paragraph 3: Revision\n- Topic sentence: Recorded lectures help students revise at their own pace.\n- Evidence: Karim (2023).\n- Analysis: explain how replaying difficult sections supports understanding.\n- Link: online study can strengthen learning, not just convenience.\n\nCounterargument and rebuttal:\n- Some students feel less motivated and miss contact with classmates and tutors (Karim, 2023).\n- Rebuttal: a blended model keeps regular on-campus sessions, so students keep that contact while gaining flexibility.\n\nConclusion:\n- Restate the thesis in new words.\n- Sum up the three reasons and the answer to the objection.\n- End with a short recommendation for universities.\n\nSignposting phrases:\n- 'The first reason is...'\n- 'In addition...'\n- 'Some argue that... However...'\n- 'In conclusion...'",
      keyPoints: [
        "A clear, arguable thesis that answers the essay question and previews the reasons.",
        "Each body paragraph has one main point with a topic sentence, evidence, analysis and a link.",
        "Evidence is matched to the right reason and cited.",
        "The counterargument is stated fairly and followed by a reasoned rebuttal.",
        "The conclusion restates the thesis without adding new evidence.",
        "Signposting phrases guide the reader between sections.",
      ],
    },
    ar: {
      scenario:
        "نورة طالبة في السنة الأولى بإحدى الجامعات في الكويت. مطلوب منها كتابة مقال جدلي من 1,000 كلمة يجيب عن السؤال: «هل ينبغي للجامعات في الكويت أن تقدّم مقررات أكثر عبر الإنترنت؟» أنجزت بحثها، لكن مسودتها الأولى تتنقّل بين الأفكار، وأستاذها يقول إن متابعتها صعبة. المصادر الواردة في ملاحظاتها مُختلَقة لأغراض التدريب.\n\nملاحظاتها:\n\n- الموقف: نعم، ينبغي أن تقدّم الجامعات مقررات أكثر عبر الإنترنت، بشرط أن يبقى جزء من التدريس حضوريًا.\n- السبب 1: المرونة للطلاب الذين يعملون أو لديهم مسؤوليات أسرية (Hassan, 2022).\n- السبب 2: تقليل التنقل اليومي، وهذا مفيد في أشد أشهر الصيف حرارة ويقلّل الوقت الضائع في الزحام (Rahman, 2021).\n- السبب 3: محاضرات مسجّلة يمكن للطلاب إعادة مشاهدتها عند المراجعة (Karim, 2023).\n- الحجة المضادة: يشعر بعض الطلاب بدافعية أقل ويفتقدون التواصل مع زملائهم وأساتذتهم (Karim, 2023).\n- رد محتمل: نموذج مدمج يجمع بين لقاءات منتظمة في الحرم الجامعي والدراسة عبر الإنترنت.",
      task:
        "حوّل ملاحظات نورة إلى مخطط واضح للمقال (من 200 إلى 300 كلمة). يجب أن يتضمّن: أطروحة المقال؛ وخطة قصيرة للمقدمة؛ وثلاث فقرات للعرض، لكل منها جملة رئيسية والدليل المستخدم وملاحظة عن التحليل وربط بالأطروحة؛ وفقرة تعرض الحجة المضادة والرد عليها؛ وخطة للخاتمة؛ وثلاث عبارات انتقالية على الأقل يمكنها استخدامها.",
      modelAnswer:
        "الأطروحة: ينبغي للجامعات في الكويت أن تقدّم مقررات أكثر عبر الإنترنت ضمن نموذج مدمج يحافظ على التدريس الحضوري المنتظم، لأن الدراسة عبر الإنترنت تمنح الطلاب مرونة أكبر، وتوفّر وقت التنقل، وتدعم المراجعة.\n\nالمقدمة:\n- البدء بالانتشار المتزايد للتعلّم عبر الإنترنت في التعليم الجامعي.\n- تعريف موجز لـ«المقرر عبر الإنترنت» و«النموذج المدمج».\n- الختام بالأطروحة وتمهيد في سطر واحد للأسباب الثلاثة.\n\nفقرة العرض 1: المرونة\n- الجملة الرئيسية: تتيح المقررات عبر الإنترنت للطلاب أن يوفّقوا بين الدراسة والعمل والالتزامات الأسرية.\n- الدليل: Hassan (2022).\n- التحليل: توضيح أهمية المرونة للطلاب الذين لا يستطيعون حضور مواعيد ثابتة.\n- الربط: المرونة توسّع فرص الالتحاق بالدراسة الجامعية.\n\nفقرة العرض 2: تقليل التنقل\n- الجملة الرئيسية: الدراسة عبر الإنترنت تقلّل التنقل اليومي إلى الحرم الجامعي.\n- الدليل: Rahman (2021).\n- التحليل: بيان كيف يمكن استثمار وقت التنقل الموفَّر، خاصة في حرّ الصيف، في الدراسة والراحة.\n- الربط: هذا يدعم الحجة العملية لزيادة المقررات عبر الإنترنت.\n\nفقرة العرض 3: المراجعة\n- الجملة الرئيسية: تساعد المحاضرات المسجّلة الطلاب على المراجعة بالسرعة التي تناسبهم.\n- الدليل: Karim (2023).\n- التحليل: شرح كيف تدعم إعادة مشاهدة الأجزاء الصعبة الفهم.\n- الربط: الدراسة عبر الإنترنت يمكن أن تقوّي التعلّم، لا أن تكون مجرد وسيلة مريحة.\n\nالحجة المضادة والرد عليها:\n- يشعر بعض الطلاب بدافعية أقل ويفتقدون التواصل مع الزملاء والأساتذة (Karim, 2023).\n- الرد: النموذج المدمج يحافظ على لقاءات منتظمة في الحرم الجامعي، فيبقى التواصل قائمًا مع الاستفادة من المرونة.\n\nالخاتمة:\n- إعادة صياغة الأطروحة بكلمات جديدة.\n- تلخيص الأسباب الثلاثة والرد على الاعتراض.\n- الختام بتوصية قصيرة للجامعات.\n\nعبارات انتقالية:\n- «السبب الأول هو...»\n- «إضافة إلى ذلك...»\n- «يرى بعضهم أن... غير أن...»\n- «وخلاصة القول...»",
      keyPoints: [
        "أطروحة واضحة قابلة للنقاش تجيب عن سؤال المقال وتمهّد للأسباب.",
        "لكل فقرة عرض فكرة رئيسية واحدة مع جملة رئيسية ودليل وتحليل وربط.",
        "كل دليل في موضعه الصحيح مع السبب المناسب، وموثّق.",
        "تُعرض الحجة المضادة بإنصاف ويتبعها رد مدعوم بالتعليل.",
        "تعيد الخاتمة صياغة الأطروحة دون إضافة أدلة جديدة.",
        "عبارات انتقالية ترشد القارئ بين أجزاء المقال.",
      ],
    },
  },
}

export const final = {
  description: {
    en: "Ten questions that bring together all nine lessons, from choosing a topic to presenting your research with integrity. Score 70% or more to pass.",
    ar: "عشرة أسئلة تجمع الدروس التسعة كلها، من اختيار الموضوع إلى عرض بحثك بأمانة علمية. تحتاج إلى 70% أو أكثر لتجتاز التقييم.",
  },
  questions: [
    /* 1. lesson l1: narrowing a topic */
    {
      correct: 0,
      en: {
        prompt: "Your starting topic is 'social media'. Which is the best narrowed version for a short research paper?",
        options: [
          "How university students in Kuwait use social media to look for internships",
          "The history of social media around the world since it began",
          "The good and bad sides of social media in modern life",
          "Social media, technology and how they shape today's society",
        ],
        explanation:
          "It focuses on one group, one place and one use, which makes it manageable. The other options are still far too wide for a short paper.",
      },
      ar: {
        prompt: "موضوعك المبدئي هو «وسائل التواصل الاجتماعي». أيّ الصيغ التالية هي الأفضل تضييقًا لبحث قصير؟",
        options: [
          "كيف يستخدم طلاب الجامعات في الكويت وسائل التواصل الاجتماعي للبحث عن فرص تدريب",
          "تاريخ وسائل التواصل الاجتماعي حول العالم منذ نشأتها",
          "إيجابيات وسلبيات وسائل التواصل الاجتماعي في الحياة الحديثة",
          "وسائل التواصل الاجتماعي والتكنولوجيا ودورهما في تشكيل مجتمع اليوم",
        ],
        explanation:
          "تركّز هذه الصيغة على فئة واحدة ومكان واحد واستخدام واحد، فيسهل التعامل معها. أما الخيارات الأخرى فما زالت واسعة جدًا لبحث قصير.",
      },
    },
    /* 2. lesson l2: research questions */
    {
      correct: 2,
      en: {
        prompt: "Which of these research questions is too broad?",
        options: [
          "How do first-year students at your university plan their study time during Ramadan?",
          "What methods do small family businesses in Kuwait use to train new staff?",
          "How has education changed across the world over time?",
          "How do commuters in Kuwait City decide between driving and taking a taxi?",
        ],
        explanation:
          "It has no limits of place, group or time period, so no single paper could answer it well. The others each focus on a specific group and setting.",
      },
      ar: {
        prompt: "أيّ أسئلة البحث التالية واسع أكثر من اللازم؟",
        options: [
          "كيف يخطّط طلاب السنة الأولى في جامعتك لوقت المذاكرة في رمضان؟",
          "ما الأساليب التي تستخدمها الشركات العائلية الصغيرة في الكويت لتدريب موظفيها الجدد؟",
          "كيف تغيّر التعليم حول العالم عبر الزمن؟",
          "كيف يختار المتنقّلون في مدينة الكويت بين قيادة سياراتهم وركوب سيارة أجرة؟",
        ],
        explanation:
          "لا حدود لهذا السؤال من حيث المكان أو الفئة أو الفترة الزمنية، فلا يمكن لبحث واحد أن يجيب عنه جيدًا. أما الأسئلة الأخرى فيركّز كل منها على فئة وسياق محدّدين.",
      },
    },
    /* 3. lesson l3: research approaches (scenario) */
    {
      correct: 1,
      en: {
        prompt:
          "You want to understand how working parents in Kuwait experience reduced Ramadan working hours, in their own words. Which approach fits best?",
        options: [
          "Quantitative: a survey that measures hours worked on number scales",
          "Qualitative: in-depth interviews that explore their experiences",
          "Secondary data only: a review of published employment figures",
          "Mixed methods, because every question about people needs both",
        ],
        explanation:
          "Your question asks about experiences and meanings in people's own words, which is what qualitative methods such as interviews are designed to capture.",
      },
      ar: {
        prompt:
          "تريد أن تفهم كيف يعيش الآباء والأمهات العاملون في الكويت تجربة تقليص ساعات العمل في رمضان، بكلماتهم هم. أيّ المناهج أنسب؟",
        options: [
          "المنهج الكمّي: استبيان يقيس ساعات العمل بمقاييس رقمية",
          "المنهج النوعي: مقابلات معمّقة تستكشف تجاربهم",
          "البيانات الثانوية فقط: مراجعة أرقام التوظيف المنشورة",
          "المنهج المختلط، لأن كل سؤال عن البشر يحتاج إلى المنهجين",
        ],
        explanation:
          "سؤالك يدور حول التجارب والمعاني كما يرويها أصحابها، وهذا ما صُمّمت المناهج النوعية كالمقابلات لالتقاطه.",
      },
    },
    /* 4. lesson l4: Boolean search */
    {
      correct: 3,
      en: {
        prompt: "In a library database you search for: remote work AND Gulf. What does AND do?",
        options: [
          "It finds sources that mention either term, giving more results.",
          "It removes every source that mentions the Gulf.",
          "It searches only for the exact phrase 'remote work and Gulf'.",
          "It finds only sources that mention both terms, narrowing results.",
        ],
        explanation:
          "AND requires both terms to appear, so it narrows your search. OR widens it to either term, and NOT excludes a term.",
      },
      ar: {
        prompt: "بحثت في قاعدة بيانات المكتبة عن: remote work AND Gulf. ما وظيفة AND هنا؟",
        options: [
          "تجد المصادر التي تذكر أيًّا من المصطلحين، فتزيد النتائج.",
          "تستبعد كل مصدر يذكر الخليج.",
          "تبحث عن العبارة الحرفية «remote work and Gulf» فقط.",
          "تجد المصادر التي تذكر المصطلحين معًا فقط، فتضيّق النتائج.",
        ],
        explanation:
          "تشترط AND ظهور المصطلحين معًا، فتضيّق البحث. أما OR فتوسّعه ليشمل أيًّا منهما، وNOT تستبعد مصطلحًا.",
      },
    },
    /* 5. lesson l4: evaluating a source (scenario) */
    {
      correct: 2,
      en: {
        prompt:
          "You find a web article about summer electricity use in Kuwait. It has no author or date and is published by a company that sells air-conditioning units. What is the biggest concern?",
        options: [
          "Length: the article is probably too short to be useful.",
          "Language: it is written in English rather than Arabic.",
          "Authority and purpose: the author is unknown and the publisher has products to sell.",
          "Currency only: everything else is fine as long as it is recent.",
        ],
        explanation:
          "Without an author you cannot judge expertise, and a seller of air-conditioning units has a commercial reason to shape the message. Those are the most serious problems here.",
      },
      ar: {
        prompt:
          "وجدت مقالًا على الإنترنت عن استهلاك الكهرباء في الصيف في الكويت. لا يذكر مؤلفًا ولا تاريخًا، وتنشره شركة تبيع أجهزة التكييف. ما أكبر مصدر للقلق؟",
        options: [
          "الطول: المقال على الأرجح أقصر من أن يكون مفيدًا.",
          "اللغة: إنه مكتوب بالإنجليزية لا بالعربية.",
          "المرجعية والغرض: المؤلف مجهول والناشر لديه منتجات يبيعها.",
          "الحداثة فقط: كل شيء آخر مقبول ما دام المقال حديثًا.",
        ],
        explanation:
          "من دون مؤلف لا يمكنك الحكم على الخبرة، والشركة التي تبيع أجهزة التكييف لديها دافع تجاري لتوجيه الرسالة. وهاتان أخطر المشكلات هنا.",
      },
    },
    /* 6. lesson l5: notes */
    {
      correct: 0,
      en: {
        prompt: "You are taking notes on an article you will use in your essay. What should good notes include?",
        options: [
          "Full source details, key points in your own words, and any exact words in quotation marks with page numbers",
          "Long passages copied without quotation marks, so you can reword them later",
          "Only your opinion of the article, because the details are easy to find again",
          "Only the title and the year, because you can always reread the abstract",
        ],
        explanation:
          "Clear notes separate your words from the author's and keep the details you need to cite. Copying without marks is a common route to accidental plagiarism.",
      },
      ar: {
        prompt: "تدوّن ملاحظات عن مقال ستستخدمه في مقالك. ماذا ينبغي أن تتضمّن الملاحظات الجيدة؟",
        options: [
          "بيانات المصدر كاملة، والأفكار الرئيسية بأسلوبك، وأي كلمات حرفية بين علامتي تنصيص مع أرقام الصفحات",
          "فقرات طويلة منسوخة دون علامات تنصيص لتعيد صياغتها لاحقًا",
          "رأيك في المقال فقط، لأن التفاصيل يسهل العثور عليها مرة أخرى",
          "العنوان وسنة النشر فقط، لأنك تستطيع دائمًا إعادة قراءة الملخص",
        ],
        explanation:
          "الملاحظات الواضحة تفصل بين كلماتك وكلمات المؤلف، وتحفظ البيانات التي تحتاجها للتوثيق. أما النسخ دون علامات فطريق شائع إلى الانتحال غير المقصود.",
      },
    },
    /* 7. lesson l6: synthesis */
    {
      correct: 3,
      en: {
        prompt:
          "Which sentence synthesises sources rather than listing them? (The sources in this example are invented for practice.)",
        options: [
          "Hassan (2022) studied remote work. Karim (2023) also studied remote work.",
          "Remote work is discussed in many sources, which shows that it is important.",
          "Karim (2023) wrote a long and detailed article about remote work in offices.",
          "Hassan (2022) and Karim (2023) both link remote work to flexibility, but only Karim warns it can weaken team communication.",
        ],
        explanation:
          "Synthesis connects sources: it shows where they agree and where they differ. The other options only list or describe sources one at a time.",
      },
      ar: {
        prompt:
          "أيّ الجمل التالية تؤلّف بين المصادر بدلًا من سردها؟ (المصادر في هذا المثال مُختلَقة لأغراض التدريب.)",
        options: [
          "درس Hassan (2022) العمل عن بُعد. ودرس Karim (2023) أيضًا العمل عن بُعد.",
          "يُناقَش العمل عن بُعد في مصادر كثيرة، وهذا يدل على أهميته.",
          "كتب Karim (2023) مقالًا طويلًا ومفصّلًا عن العمل عن بُعد في المكاتب.",
          "يربط كل من Hassan (2022) وKarim (2023) العمل عن بُعد بالمرونة، لكن Karim وحده ينبّه إلى أنه قد يُضعف التواصل داخل الفريق.",
        ],
        explanation:
          "التأليف بين المصادر يصل بينها، فيبيّن أين تتفق وأين تختلف. أما الخيارات الأخرى فتسرد المصادر أو تصفها واحدًا تلو الآخر.",
      },
    },
    /* 8. lesson l7: counterargument and rebuttal */
    {
      correct: 1,
      en: {
        prompt: "Why include a counterargument followed by a rebuttal in an academic argument?",
        options: [
          "To show the reader that you are unsure about your own claim",
          "To recognise a reasonable objection and explain why your claim still holds",
          "To add an extra viewpoint so the essay reaches the word count",
          "To replace your thesis statement with a more balanced one",
        ],
        explanation:
          "Dealing fairly with an objection, and answering it with reasons and evidence, makes your argument more convincing.",
      },
      ar: {
        prompt: "لماذا تضمّن حجة مضادة يتبعها رد في الحجاج الأكاديمي؟",
        options: [
          "لتُظهر للقارئ أنك غير متأكد من ادعائك",
          "لتعترف باعتراض معقول وتوضّح لماذا يظل ادعاؤك صحيحًا",
          "لتضيف وجهة نظر أخرى حتى يبلغ المقال عدد الكلمات المطلوب",
          "لتستبدل بأطروحتك أطروحة أكثر توازنًا",
        ],
        explanation:
          "التعامل المنصف مع الاعتراض، والرد عليه بالتعليل والأدلة، يجعل حجّتك أكثر إقناعًا.",
      },
    },
    /* 9. lesson l8: paragraph structure (scenario) */
    {
      correct: 2,
      en: {
        prompt:
          "A classmate's body paragraph has a topic sentence followed by two quotations, and then it ends. What is it missing?",
        options: [
          "A second topic sentence that repeats the main point",
          "More quotations to make the evidence stronger",
          "Analysis that explains the evidence, and a link back to the thesis",
          "A counterargument, because every paragraph needs one",
        ],
        explanation:
          "Evidence does not speak for itself. A strong paragraph explains how the evidence supports the point and then links it back to the thesis.",
      },
      ar: {
        prompt:
          "فقرة العرض التي كتبها زميلك تبدأ بجملة رئيسية يتبعها اقتباسان، ثم تنتهي. ما الذي ينقصها؟",
        options: [
          "جملة رئيسية ثانية تكرّر الفكرة الأساسية",
          "مزيد من الاقتباسات لتقوية الأدلة",
          "تحليل يشرح الأدلة، وربط يعيدها إلى الأطروحة",
          "حجة مضادة، لأن كل فقرة تحتاج إلى واحدة",
        ],
        explanation:
          "الأدلة لا تتحدث عن نفسها. الفقرة القوية تشرح كيف يدعم الدليل الفكرة، ثم تربطها بالأطروحة.",
      },
    },
    /* 10. lesson l9: quoting and citing (scenario) */
    {
      correct: 1,
      en: {
        prompt:
          "A student copies two sentences from a report into her essay word for word. She adds a citation but no quotation marks. Is this acceptable?",
        options: [
          "Yes, because the citation shows where the words came from.",
          "No, exact words need quotation marks as well as a citation.",
          "Yes, as long as the copied text is shorter than a paragraph.",
          "No, because you may never use another writer's exact words.",
        ],
        explanation:
          "A citation shows where an idea came from, and quotation marks show that the words are not yours. Exact words need both.",
      },
      ar: {
        prompt:
          "نسخت طالبة جملتين من تقرير إلى مقالها حرفيًا، وأضافت التوثيق دون علامتي تنصيص. هل هذا مقبول؟",
        options: [
          "نعم، لأن التوثيق يبيّن مصدر الكلمات.",
          "لا، فالكلمات الحرفية تحتاج إلى علامتي تنصيص إضافة إلى التوثيق.",
          "نعم، ما دام النص المنسوخ أقصر من فقرة.",
          "لا، لأنه لا يجوز أبدًا استخدام كلمات كاتب آخر بحرفها.",
        ],
        explanation:
          "التوثيق يبيّن مصدر الفكرة، وعلامتا التنصيص تبيّنان أن الكلمات ليست كلماتك. والكلمات الحرفية تحتاج إلى الأمرين معًا.",
      },
    },
  ],
}
