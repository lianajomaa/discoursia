// Lesson content for course 1: Academic Research & Writing Fundamentals (arw-l1 to arw-l9).
// Running example: Noura, a fictional second-year student at a university in Kuwait,
// researching household air-conditioning habits during the Kuwaiti summer.
// Every source, name and citation in the worked examples is invented for practice.

export const course = {
  en: {
    subtitle: 'Plan, research and write university work with structure, honesty and confidence.',
    longDescription: `This course takes you through a full research project, one clear step at a time. You will choose and narrow a topic, write a strong research question, pick a suitable approach, find and judge sources, and turn your reading into notes you can actually use.

You will then learn to paraphrase and combine sources, build an argument, structure your writing and cite honestly. One student example runs through every lesson, so you can see how each skill feeds the next. By the end, you will have a method you can repeat for any assignment.`,
  },
  ar: {
    subtitle: 'خطّط لعملك الجامعي وابحث واكتب بتنظيم وأمانة وثقة.',
    longDescription: `ترافقك هذه الدورة في مشروع بحثي كامل، خطوةً واضحة بعد أخرى. ستختار موضوعًا وتضيّق نطاقه، وتصوغ سؤالًا بحثيًا قويًا، وتختار المنهج المناسب، وتجد المصادر وتقيّمها، وتحوّل قراءتك إلى ملاحظات تستفيد منها فعلًا.

ثم تتعلّم إعادة صياغة المصادر والتأليف بينها، وبناء الحجّة، وتنظيم كتابتك، والتوثيق بأمانة. يرافقك مثال طالبة واحدة في كل الدروس، فترى كيف تمهّد كل مهارة للتي تليها. وفي النهاية، تملك طريقة عمل تكرّرها في أي واجب.`,
  },
}

export default {
  /* ================================================================ */
  'arw-l1': {
    en: {
      intro: `Every research project starts with a topic, and most problems later on start there too. A topic that is too wide leaves you lost in reading; one that is too small leaves you with nothing to say.

In this lesson you will learn how to move from a general interest to a focused topic you can handle in the time and space you have. You will also meet Noura, a student whose project runs through the whole course.`,
      objectives: [
        'Turn a general interest into a possible research topic',
        'Narrow a topic by place, group, time and angle',
        'Test whether a topic fits your assignment and resources',
      ],
      body: `## Why your topic matters

Your topic decides what you read, what you collect and what you can argue. A clear, focused topic saves you weeks of unfocused reading. It also makes your writing sharper, because every paragraph has something specific to serve.

A good topic for a university assignment is interesting to you, connected to your course, small enough to cover properly, and supported by enough sources to work with.

## Start from genuine interest

Begin with what you already notice or wonder about. Look at your lecture notes, class discussions, the news, or everyday life around you. Ask yourself what puzzles you or what you would like to understand better.

At this stage, a broad area is fine. "Energy", "remote work" or "social media and families" are all reasonable starting points. They are not topics yet, but they give you somewhere to look.

## Narrow it down step by step

To turn a broad area into a workable topic, add limits one at a time. Useful questions include:

- Where? A country, city, or type of setting.
- Who? A particular group of people.
- When? A period, season or event.
- Which angle? A cause, an effect, an experience, or a comparison.

Each limit cuts the amount of material you need to cover and points you towards a clearer question.

## Worked example

> Noura is a second-year student at a university in Kuwait. Her course asks for a short research project on a social issue. She is interested in energy, because summer bills at home are a regular family conversation.
> Broad area: energy use in the Gulf.
> Add a place: electricity use in Kuwait.
> Add a setting and season: household air-conditioning use in Kuwait during the summer.
> Add a group and angle: how university students in Kuwait describe their families' air-conditioning habits in summer.
> Her final topic is narrow enough for a semester project and close to her own experience, yet it still connects to a wider issue.

## Common mistake to avoid

The most common mistake is keeping the topic too broad because it feels safer. "Climate change in the Gulf" sounds important, but it is far too large for a short assignment. You would end up summarising a huge field instead of saying anything of your own.

The opposite mistake also happens: a topic so narrow that almost nothing has been written about it and no information is available. If you cannot find any related sources at all, widen one of your limits slightly.

## Test your topic before you commit

Before you settle, check your topic against a few simple questions:

- Does it match what the assignment brief asks for?
- Can you cover it well within the word count and deadline?
- Can you find related sources through your university library?
- Do you have a way to get the information you need?
- Does it still interest you enough to work on for weeks?

If the answer to any of these is no, adjust one limit and test again. Narrowing is normal and often takes a few rounds.`,
      takeaways: [
        'A broad interest becomes a topic when you add clear limits',
        'Narrow by place, group, time and angle, one step at a time',
        'Too broad and too narrow are both problems',
        'Test your topic against the brief, the time you have and the sources available',
      ],
    },
    ar: {
      intro: `يبدأ كل مشروع بحثي بموضوع، ومعظم المشكلات اللاحقة تبدأ من هناك أيضًا. فالموضوع الواسع جدًا يُضيعك بين القراءات، والضيّق جدًا لا يترك لك ما تقوله.

ستتعلّم في هذا الدرس كيف تنتقل من اهتمام عام إلى موضوع مركّز يناسب الوقت والمساحة المتاحين لك. وستتعرّف إلى نورة، الطالبة التي يرافقنا مشروعها طوال الدورة.`,
      objectives: [
        'تحويل اهتمام عام إلى موضوع بحثي ممكن',
        'تضييق الموضوع بحسب المكان والفئة والزمن والزاوية',
        'التحقق من ملاءمة الموضوع للواجب وللموارد المتاحة',
      ],
      body: `## لماذا يهمّ اختيار الموضوع

موضوعك يحدّد ما تقرؤه، وما تجمعه من معلومات، وما يمكنك أن تحتجّ له. والموضوع الواضح المركّز يوفّر عليك أسابيع من القراءة المشتّتة، ويجعل كتابتك أدقّ، لأن لكل فقرة هدفًا محددًا تخدمه.

الموضوع الجيد لواجب جامعي يثير اهتمامك، ويرتبط بمقرّرك، ويكون صغيرًا بما يكفي لتغطيته جيدًا، وتتوافر حوله مصادر كافية للعمل.

## ابدأ من اهتمام حقيقي

ابدأ بما تلاحظه أو تتساءل عنه أصلًا. راجع ملاحظات المحاضرات، ونقاشات القاعة، والأخبار، وحياتك اليومية من حولك. واسأل نفسك: ما الذي يحيّرني؟ وما الذي أودّ أن أفهمه أكثر؟

لا بأس في هذه المرحلة بمجال واسع. فعبارات مثل "الطاقة" أو "العمل عن بُعد" أو "وسائل التواصل والأسرة" نقاط انطلاق معقولة. هي ليست موضوعات بعد، لكنها تدلّك على مكان البحث.

## ضيّق النطاق خطوة بخطوة

لتحويل مجال واسع إلى موضوع قابل للعمل، أضف حدًّا واحدًا في كل مرة. ومن الأسئلة المفيدة:

- أين؟ بلد أو مدينة أو نوع من البيئات.
- مَن؟ فئة محددة من الناس.
- متى؟ فترة أو موسم أو حدث.
- من أي زاوية؟ سبب، أو أثر، أو تجربة، أو مقارنة.

كل حدّ تضيفه يقلّل حجم المادة التي عليك تغطيتها، ويقرّبك من سؤال أوضح.

## مثال تطبيقي

> نورة طالبة في السنة الثانية في إحدى الجامعات في الكويت. يطلب منها مقرّرها مشروعًا بحثيًا قصيرًا عن قضية اجتماعية. وهي مهتمة بالطاقة، لأن فواتير الكهرباء في الصيف حديث متكرر في بيتها.
> المجال الواسع: استهلاك الطاقة في الخليج.
> إضافة المكان: استهلاك الكهرباء في الكويت.
> إضافة البيئة والموسم: استخدام التكييف في المنازل في الكويت خلال الصيف.
> إضافة الفئة والزاوية: كيف يصف طلاب الجامعات في الكويت عادات أسرهم في استخدام التكييف صيفًا.
> موضوعها النهائي ضيّق بما يكفي لمشروع فصل دراسي واحد، وقريب من تجربتها، ومع ذلك يرتبط بقضية أوسع.

## خطأ شائع يجب تجنّبه

الخطأ الأكثر شيوعًا هو إبقاء الموضوع واسعًا لأنه يبدو أكثر أمانًا. فعبارة "التغيّر المناخي في الخليج" تبدو مهمة، لكنها أكبر بكثير من واجب قصير، وستنتهي بتلخيص مجال ضخم بدل أن تقول شيئًا خاصًا بك.

ويقع الخطأ المعاكس أيضًا: موضوع ضيّق إلى حدّ أنه لا يكاد يوجد ما كُتب عنه، ولا تتوافر معلومات حوله. فإن لم تجد أي مصادر ذات صلة، فوسّع أحد الحدود قليلًا.

## اختبر موضوعك قبل أن تلتزم به

قبل أن تستقرّ على موضوعك، اعرضه على بضعة أسئلة بسيطة:

- هل يطابق ما تطلبه تعليمات الواجب؟
- هل يمكنك تغطيته جيدًا ضمن عدد الكلمات والموعد المحدد؟
- هل تجد مصادر ذات صلة عبر مكتبة جامعتك؟
- هل لديك طريقة للحصول على المعلومات التي تحتاجها؟
- هل ما زال يثير اهتمامك بما يكفي لتعمل عليه أسابيع؟

إن كانت الإجابة عن أيّ منها "لا"، فعدّل حدًّا واحدًا واختبر من جديد. التضييق أمر طبيعي، وكثيرًا ما يحتاج إلى أكثر من محاولة.`,
      takeaways: [
        'يصبح الاهتمام العام موضوعًا حين تضيف إليه حدودًا واضحة',
        'ضيّق بحسب المكان والفئة والزمن والزاوية، خطوة بعد خطوة',
        'الموضوع الواسع جدًا والضيّق جدًا كلاهما مشكلة',
        'اختبر موضوعك في ضوء تعليمات الواجب والوقت المتاح والمصادر المتوافرة',
      ],
    },
  },

  /* ================================================================ */
  'arw-l2': {
    en: {
      intro: `A topic tells you what area you are working in. A research question tells you exactly what you are trying to find out.

In this lesson you will turn a narrowed topic into a clear, focused question. You will learn the difference between open and closed questions, and a set of simple checks that show whether a question is ready to guide your research.`,
      objectives: [
        'Explain the difference between a topic and a research question',
        'Tell open questions from closed ones',
        'Recognise questions that are too broad or too narrow',
        'Check a question for focus, feasibility and value',
      ],
      body: `## From topic to question

A topic is a subject. A research question is a specific problem you will investigate within that subject. The question decides which sources are relevant, what information you collect and what your final answer must address.

A useful way to start is to write several questions about your topic using words like how, why, to what extent and what factors. Then compare them and keep the strongest one.

## Open and closed questions

A closed question can be answered with yes, no or a single fact. "Do families in Kuwait use air conditioning in summer?" is closed, and the answer is obvious. It leaves nothing to investigate or argue.

An open question needs explanation, analysis and evidence. "How do university students describe their families' air-conditioning habits?" is open. It invites you to gather information, look for patterns and interpret them. Research questions should almost always be open.

## Too broad and too narrow

A question that is too broad cannot be answered properly in one project. "How can the Gulf reduce its energy use?" would need a team of experts and years of work.

A question that is too narrow can be answered too quickly, or has too little to say. "What temperature does Noura's family set the air conditioner to?" is a single fact, not a research problem.

A good question sits between the two: specific enough to answer within your limits, but rich enough to need real analysis.

## Checks for a strong question

Before you commit, test your question against these checks:

- Focused: it names a clear group, place, time or issue.
- Researchable: you can realistically find or collect the information needed.
- Feasible: it fits your deadline, word count and skills.
- Arguable: reasonable people could answer it differently, so your answer adds something.
- Relevant: it matters to your course and to readers in your field.
- Ethical: answering it does not put participants at risk or invade their privacy.

## Worked example

> Noura drafts three questions for her topic.
> First draft: "Do students' families use a lot of air conditioning?" This is closed and vague: what counts as a lot?
> Second draft: "How can Kuwait solve its energy problems?" This is open but far too broad.
> Third draft: "How do university students in Kuwait describe their families' air-conditioning habits in summer, and what reasons do they give for them?"
> The third question is open, names a group, place and season, can be answered by talking to students, and leaves room for interpretation. Noura keeps it.

## Common mistake to avoid

A common mistake is writing a question that already contains its answer, such as "Why do students waste electricity?" The word "waste" assumes a conclusion before any research. Keep your question neutral so the evidence, not your expectation, shapes the answer.

It is also normal to revise your question as you read. Refining it is a sign of progress, not failure.`,
      takeaways: [
        'A research question states exactly what you want to find out',
        'Good research questions are open, not answerable with yes or no',
        'Avoid questions that are too broad to answer or too narrow to discuss',
        'Check that your question is focused, researchable, feasible, arguable, relevant and ethical',
      ],
    },
    ar: {
      intro: `الموضوع يخبرك بالمجال الذي تعمل فيه، أما سؤال البحث فيخبرك بالضبط بما تحاول أن تكتشفه.

ستحوّل في هذا الدرس موضوعًا ضيّقته إلى سؤال واضح ومركّز. ستتعلّم الفرق بين الأسئلة المفتوحة والمغلقة، ومجموعة من الفحوص البسيطة التي تبيّن لك إن كان سؤالك جاهزًا لتوجيه بحثك.`,
      objectives: [
        'توضيح الفرق بين الموضوع وسؤال البحث',
        'التمييز بين الأسئلة المفتوحة والمغلقة',
        'التعرّف إلى الأسئلة الواسعة جدًا أو الضيّقة جدًا',
        'فحص السؤال من حيث التركيز وإمكانية التنفيذ والقيمة',
      ],
      body: `## من الموضوع إلى السؤال

الموضوع مجال، أما سؤال البحث فمشكلة محددة ستدرسها داخل هذا المجال. والسؤال هو الذي يحدّد المصادر ذات الصلة، والمعلومات التي تجمعها، وما يجب أن تتناوله إجابتك النهائية.

من الطرق المفيدة للبدء أن تكتب عدة أسئلة عن موضوعك مستخدمًا كلمات مثل: كيف، ولماذا، وإلى أي مدى، وما العوامل التي. ثم قارن بينها واحتفظ بأقواها.

## الأسئلة المفتوحة والمغلقة

السؤال المغلق يُجاب عنه بنعم أو لا أو بمعلومة واحدة. فسؤال "هل تستخدم الأسر في الكويت التكييف صيفًا؟" مغلق، وإجابته معروفة، ولا يترك شيئًا للبحث أو النقاش.

أما السؤال المفتوح فيحتاج إلى شرح وتحليل وأدلة. فسؤال "كيف يصف طلاب الجامعات عادات أسرهم في استخدام التكييف؟" مفتوح، ويدعوك إلى جمع المعلومات والبحث عن الأنماط وتفسيرها. وينبغي أن تكون أسئلة البحث مفتوحة في الغالب.

## السؤال الواسع جدًا والضيّق جدًا

السؤال الواسع جدًا لا يمكن الإجابة عنه جيدًا في مشروع واحد. فسؤال "كيف يمكن للخليج أن يقلّل استهلاكه للطاقة؟" يحتاج إلى فريق من الخبراء وسنوات من العمل.

والسؤال الضيّق جدًا يُجاب عنه بسرعة، أو لا يحتمل نقاشًا يُذكر. فسؤال "على أي درجة حرارة تضبط أسرة نورة المكيّف؟" معلومة واحدة، وليس مشكلة بحثية.

السؤال الجيد يقع بين الاثنين: محدد بما يكفي لتجيب عنه ضمن حدودك، وغنيّ بما يكفي ليحتاج إلى تحليل حقيقي.

## فحوص السؤال القوي

قبل أن تلتزم بسؤالك، اعرضه على هذه الفحوص:

- مركّز: يحدّد فئة أو مكانًا أو زمنًا أو قضية بوضوح.
- قابل للبحث: يمكنك فعلًا أن تجد المعلومات اللازمة أو تجمعها.
- قابل للتنفيذ: يناسب موعدك وعدد الكلمات ومهاراتك.
- قابل للنقاش: قد يجيب عنه أشخاص عقلاء إجابات مختلفة، فتضيف إجابتك شيئًا.
- ذو صلة: يهمّ مقرّرك والقرّاء في مجالك.
- أخلاقي: لا تعرّض الإجابة عنه المشاركين للخطر ولا تنتهك خصوصيتهم.

## مثال تطبيقي

> تكتب نورة ثلاث صيغ لسؤالها.
> الصيغة الأولى: "هل تستخدم أسر الطلاب التكييف كثيرًا؟" سؤال مغلق وغامض: ما المقصود بكثيرًا؟
> الصيغة الثانية: "كيف تستطيع الكويت حلّ مشكلات الطاقة لديها؟" سؤال مفتوح، لكنه واسع جدًا.
> الصيغة الثالثة: "كيف يصف طلاب الجامعات في الكويت عادات أسرهم في استخدام التكييف صيفًا، وما الأسباب التي يذكرونها لها؟"
> السؤال الثالث مفتوح، ويحدّد الفئة والمكان والموسم، ويمكن الإجابة عنه بالحديث مع الطلاب، ويترك مجالًا للتفسير. فتحتفظ به نورة.

## خطأ شائع يجب تجنّبه

من الأخطاء الشائعة كتابة سؤال يحمل إجابته في داخله، مثل "لماذا يهدر الطلاب الكهرباء؟" فكلمة "يهدر" تفترض نتيجة قبل أي بحث. اجعل سؤالك محايدًا، لتكون الأدلة، لا توقعاتك، هي ما يشكّل الإجابة.

ومن الطبيعي أيضًا أن تعدّل سؤالك وأنت تقرأ. فتحسينه علامة تقدّم، لا علامة فشل.`,
      takeaways: [
        'سؤال البحث يحدّد بالضبط ما تريد أن تكتشفه',
        'أسئلة البحث الجيدة مفتوحة، لا يُجاب عنها بنعم أو لا',
        'تجنّب الأسئلة الواسعة جدًا على الإجابة أو الضيّقة جدًا على النقاش',
        'تأكّد أن سؤالك مركّز وقابل للبحث والتنفيذ والنقاش، وذو صلة، وأخلاقي',
      ],
    },
  },

  /* ================================================================ */
  'arw-l3': {
    en: {
      intro: `Once you have a research question, you need a way to answer it. That way is your research approach.

In this lesson you will meet the three basic approaches: qualitative, quantitative and mixed methods. You will also learn the difference between primary and secondary sources, and how to choose the approach that fits your question rather than the one that feels most familiar.`,
      objectives: [
        'Describe qualitative, quantitative and mixed-methods approaches',
        'Tell primary sources from secondary sources',
        'Match a research approach to a research question',
      ],
      body: `Your research approach is the overall strategy you use to answer your question. It shapes what kind of information you collect, how you collect it and how you analyse it. The right approach depends on your question, not on personal preference.

## Qualitative research

Qualitative research explores experiences, meanings, opinions and reasons. It usually works with words rather than numbers. Common methods include interviews, focus groups, open-ended questionnaires and analysis of texts or images.

It suits questions that begin with how or why, especially when you want depth and detail from a smaller number of people. Its strength is rich understanding; its limit is that findings from a few participants cannot simply be generalised to everyone.

## Quantitative research

Quantitative research measures things and looks for patterns in numbers. Common methods include surveys with closed questions, experiments and analysis of existing data sets.

It suits questions about how much, how often, or whether two things are related across a larger group. Its strength is comparison and breadth; its limit is that numbers alone rarely explain why people think or act as they do.

## Mixed methods

Mixed-methods research combines the two. For example, you might run a short survey to see broad patterns, then interview a few respondents to understand the reasons behind them. Mixed methods can give a fuller picture, but they take more time, so make sure your project can support both parts.

## Primary and secondary sources

Primary sources are first-hand material: your own interviews or survey results, original data, official documents, or a study's own report of its findings. Secondary sources discuss, summarise or interpret primary material, such as review articles, textbooks and commentary.

Most student projects use both. Secondary sources show what is already known; primary sources let you add something of your own.

## Worked example

> Noura's question asks how students describe their families' air-conditioning habits and what reasons they give. The words describe and reasons point to experience and meaning, so a qualitative approach fits best.
> She plans short interviews with a small number of fellow students. These interviews will be her primary source.
> She will also read published research and official information on household energy use in the Gulf as secondary sources, to place her findings in context.
> She considers adding a short survey for a mixed-methods design, but decides her deadline only allows one method done well.

## Common mistake to avoid

A common mistake is choosing a survey by default because numbers feel more scientific. If your question asks why or how people experience something, a survey of closed questions may not capture the answer at all. Let the wording of your question guide your choice.

When you are ready, use the Research Approach Worksheet with this lesson to work through these decisions. Write your question at the top, underline its key words, and use the prompts to choose an approach, a method and your main sources.`,
      takeaways: [
        'Qualitative research explores meanings in words; quantitative research measures in numbers',
        'Mixed methods combine both but need more time',
        'Primary sources are first-hand; secondary sources interpret them',
        'Let the wording of your question choose the approach',
      ],
    },
    ar: {
      intro: `بعد أن يصبح لديك سؤال بحثي، تحتاج إلى طريقة للإجابة عنه. هذه الطريقة هي منهج بحثك.

ستتعرّف في هذا الدرس إلى المناهج الأساسية الثلاثة: النوعي، والكمّي، والمختلط. وستتعلّم الفرق بين المصادر الأولية والثانوية، وكيف تختار المنهج الذي يناسب سؤالك، لا المنهج الذي تألفه أكثر.`,
      objectives: [
        'وصف المنهج النوعي والكمّي والمختلط',
        'التمييز بين المصادر الأولية والمصادر الثانوية',
        'مطابقة منهج البحث مع سؤال البحث',
      ],
      body: `منهج البحث هو الاستراتيجية العامة التي تتبعها للإجابة عن سؤالك. وهو يحدّد نوع المعلومات التي تجمعها، وطريقة جمعها، وطريقة تحليلها. والمنهج المناسب يتوقف على سؤالك، لا على تفضيلك الشخصي.

## البحث النوعي

يستكشف البحث النوعي التجارب والمعاني والآراء والأسباب، ويعمل في الغالب بالكلمات لا بالأرقام. ومن أدواته الشائعة: المقابلات، ومجموعات النقاش، والاستبانات ذات الأسئلة المفتوحة، وتحليل النصوص أو الصور.

وهو يناسب الأسئلة التي تبدأ بكيف أو لماذا، خصوصًا حين تريد عمقًا وتفصيلًا من عدد أقل من الأشخاص. قوّته في الفهم العميق، وحدّه أن نتائج عدد قليل من المشاركين لا يمكن تعميمها ببساطة على الجميع.

## البحث الكمّي

يقيس البحث الكمّي الظواهر ويبحث عن الأنماط في الأرقام. ومن أدواته الشائعة: الاستبانات ذات الأسئلة المغلقة، والتجارب، وتحليل مجموعات بيانات موجودة.

وهو يناسب الأسئلة عن الكمّ أو التكرار، أو عن وجود علاقة بين أمرين لدى مجموعة أكبر. قوّته في المقارنة والاتساع، وحدّه أن الأرقام وحدها نادرًا ما تفسّر لماذا يفكّر الناس أو يتصرفون كما يفعلون.

## المنهج المختلط

يجمع المنهج المختلط بين الاثنين. فقد تُجري استبانة قصيرة لترى الأنماط العامة، ثم تقابل بعض المشاركين لتفهم الأسباب وراءها. يمنحك هذا المنهج صورة أشمل، لكنه يحتاج إلى وقت أطول، فتأكّد أن مشروعك يتّسع للجزأين.

## المصادر الأولية والثانوية

المصادر الأولية مادة من المصدر المباشر: مقابلاتك أو نتائج استبانتك، والبيانات الأصلية، والوثائق الرسمية، أو تقرير دراسة عن نتائجها هي. أما المصادر الثانوية فتناقش المادة الأولية أو تلخّصها أو تفسّرها، مثل المقالات المراجِعة والكتب المنهجية والتعليقات.

ومعظم مشاريع الطلاب تستخدم النوعين. فالمصادر الثانوية تبيّن ما هو معروف، والأولية تتيح لك إضافة شيء خاص بك.

## مثال تطبيقي

> يسأل سؤال نورة كيف يصف الطلاب عادات أسرهم في استخدام التكييف وما الأسباب التي يذكرونها. وكلمتا "يصف" و"الأسباب" تشيران إلى التجربة والمعنى، فالمنهج النوعي هو الأنسب.
> تخطّط نورة لإجراء مقابلات قصيرة مع عدد قليل من زملائها الطلاب، وستكون هذه المقابلات مصدرها الأولي.
> وستقرأ أيضًا أبحاثًا منشورة ومعلومات رسمية عن استهلاك الطاقة في المنازل في الخليج بوصفها مصادر ثانوية، لتضع نتائجها في سياقها.
> تفكّر في إضافة استبانة قصيرة لتصميم مختلط، لكنها تقرّر أن موعد التسليم لا يسمح إلا بأداة واحدة تُنفَّذ جيدًا.

## خطأ شائع يجب تجنّبه

من الأخطاء الشائعة اختيار الاستبانة تلقائيًا لأن الأرقام تبدو أكثر علمية. فإن كان سؤالك عن لماذا أو كيف يعيش الناس تجربة ما، فقد لا تلتقط استبانة ذات أسئلة مغلقة الإجابة أصلًا. دع صياغة سؤالك توجّه اختيارك.

وحين تكون مستعدًا، استعن بورقة عمل مناهج البحث المرفقة بهذا الدرس، فهي ترشدك في هذه القرارات. اكتب سؤالك في أعلاها، وضع خطًا تحت كلماته المفتاحية، واستعن بالأسئلة الإرشادية لتختار المنهج والأداة ومصادرك الرئيسية.`,
      takeaways: [
        'البحث النوعي يستكشف المعاني بالكلمات، والبحث الكمّي يقيس بالأرقام',
        'المنهج المختلط يجمع الاثنين لكنه يحتاج إلى وقت أطول',
        'المصادر الأولية مباشرة، والثانوية تفسّرها',
        'دع صياغة سؤالك تختار المنهج',
      ],
    },
  },

  /* ================================================================ */
  'arw-l4': {
    en: {
      intro: `Not everything you find online belongs in an academic assignment. Your work is only as strong as the sources behind it.

In this lesson you will learn where to search, how to build search terms that return useful results, and how to judge whether a source deserves a place in your work. You will then practise these skills in the Evaluate a Source exercise.`,
      objectives: [
        'Search your library databases with focused keywords',
        'Use AND, OR, NOT, quotation marks and truncation',
        'Explain what peer review is and why it matters',
        'Evaluate a source for currency, relevance, authority, accuracy and purpose',
      ],
      body: `## Where to search

Start with your university library. Its search page and subject databases give you access to journal articles, books and reports that are often not freely available elsewhere. Many libraries also offer subject guides and librarians who can help you search; using them is a smart move, not a weakness.

General web search engines can help you explore a topic, but they mix academic work with advertising, opinion and outdated pages. Use them for ideas, then confirm through academic sources.

## Build your search terms

Break your research question into its key concepts, then list synonyms for each. Databases match words, so a concept with several names needs all of them.

- AND narrows a search: both terms must appear.
- OR widens a search: either term may appear. Use it for synonyms.
- NOT removes a term you do not want. Use it carefully.
- Quotation marks keep a phrase together, such as "air conditioning".
- An asterisk often finds word endings, so behavio* can match behaviour, behavior and behaviours.

Check your database's help page, because symbols can vary slightly.

## Peer review

A peer-reviewed article has been checked by other experts in the field before publication. Reviewers look at the methods, the evidence and the reasoning. Peer review does not make a source perfect, but it is an important quality filter. Most library databases let you limit results to peer-reviewed or scholarly journals.

## Judge every source

For each source you find, ask five questions:

- Currency: when was it published, and is that recent enough for your topic?
- Relevance: does it actually help answer your question, or is it only loosely related?
- Authority: who wrote or published it, and what are their qualifications?
- Accuracy: is the evidence clear, referenced and consistent with other sources?
- Purpose: was it written to inform, to persuade, or to sell something?

## Worked example

> Noura breaks her question into three concepts and searches her library database with:
> ("air conditioning" OR cooling) AND (household OR home OR family) AND (Kuwait OR Gulf)
> Among her results, two stand out. One is a peer-reviewed journal article on household energy behaviour in a hot climate, published a few years ago by university researchers, with a clear method section. The other is a web page from a company selling air conditioners, claiming its units will cut bills.
> She keeps the article as a core source. The company page fails on purpose, since it is written to sell, and on authority and accuracy, since it gives no evidence. She leaves it out.

## Common mistake to avoid

A common mistake is stopping at the first page of results, or keeping a source simply because its title matches your keywords. Read the abstract before you save anything. A matching title does not guarantee a relevant or reliable source.

When you are ready, open the Evaluate a Source exercise and apply the five questions to a source of your own.`,
      takeaways: [
        'Start your search in your university library, not a general search engine',
        'Combine key concepts with AND, synonyms with OR, and use quotation marks for phrases',
        'Peer review is an important quality filter, but not a guarantee',
        'Check every source for currency, relevance, authority, accuracy and purpose',
      ],
    },
    ar: {
      intro: `ليس كل ما تجده على الإنترنت يصلح لواجب أكاديمي. فقوة عملك من قوة المصادر التي يستند إليها.

ستتعلّم في هذا الدرس أين تبحث، وكيف تبني كلمات بحث تعطيك نتائج مفيدة، وكيف تحكم إن كان المصدر يستحق مكانًا في عملك. ثم تتدرّب على هذه المهارات في تمرين "قيّم مصدرًا".`,
      objectives: [
        'البحث في قواعد بيانات المكتبة بكلمات مفتاحية مركّزة',
        'استخدام AND وOR وNOT وعلامات التنصيص والبتر',
        'توضيح معنى التحكيم العلمي وسبب أهميته',
        'تقييم المصدر من حيث الحداثة والصلة والمرجعية والدقة والغرض',
      ],
      body: `## أين تبحث

ابدأ بمكتبة جامعتك. فصفحة البحث فيها وقواعد البيانات المتخصصة تتيح لك الوصول إلى مقالات علمية وكتب وتقارير لا تتوافر غالبًا مجانًا في مكان آخر. وكثير من المكتبات تقدّم أدلة للتخصصات وأمناء مكتبات يساعدونك في البحث، والاستعانة بهم تصرّف ذكي لا ضعف.

قد تساعدك محركات البحث العامة في استكشاف الموضوع، لكنها تخلط العمل الأكاديمي بالإعلانات والآراء والصفحات القديمة. استخدمها لتوليد الأفكار، ثم تحقّق منها عبر المصادر الأكاديمية.

## ابنِ كلمات البحث

قسّم سؤال بحثك إلى مفاهيمه الرئيسية، ثم اكتب المرادفات لكل مفهوم. فقواعد البيانات تطابق الكلمات، والمفهوم الذي له أكثر من اسم يحتاج إلى أسمائه كلها. ومعظم قواعد البيانات الأكاديمية بالإنجليزية، فاكتب كلماتك بها أيضًا.

- AND تضيّق البحث: يجب أن يظهر المصطلحان معًا.
- OR توسّع البحث: يكفي ظهور أحدهما، وتُستخدم للمرادفات.
- NOT تستبعد مصطلحًا لا تريده، فاستخدمها بحذر.
- علامات التنصيص تُبقي العبارة متصلة، مثل "air conditioning".
- النجمة تجد نهايات الكلمات غالبًا، فكلمة behavio* قد تطابق behaviour وbehavior وbehaviours.

راجع صفحة المساعدة في قاعدة البيانات، لأن الرموز قد تختلف قليلًا.

## التحكيم العلمي

المقال المحكَّم راجعه خبراء آخرون في المجال قبل نشره، فنظروا في منهجه وأدلته واستدلاله. لا يجعل التحكيم المصدر كاملًا، لكنه مصفاة مهمة للجودة. وتتيح لك معظم قواعد بيانات المكتبات حصر النتائج في المجلات المحكّمة أو العلمية.

## احكم على كل مصدر

اطرح خمسة أسئلة على كل مصدر تجده:

- الحداثة: متى نُشر، وهل هو حديث بما يكفي لموضوعك؟
- الصلة: هل يساعد فعلًا في الإجابة عن سؤالك، أم أن صلته به بعيدة؟
- المرجعية: مَن كتبه أو نشره، وما مؤهلاته؟
- الدقة: هل أدلته واضحة وموثّقة ومتّسقة مع المصادر الأخرى؟
- الغرض: هل كُتب ليُعلِم، أم ليُقنِع، أم ليبيع شيئًا؟

## مثال تطبيقي

> تقسّم نورة سؤالها إلى ثلاثة مفاهيم، وتبحث في قاعدة بيانات المكتبة بهذه الصيغة:
> ("air conditioning" OR cooling) AND (household OR home OR family) AND (Kuwait OR Gulf)
> يبرز من نتائجها مصدران. الأول مقال في مجلة محكّمة عن سلوك استهلاك الطاقة في المنازل في مناخ حار، نشره باحثون جامعيون قبل بضع سنوات، وفيه قسم واضح للمنهج. والثاني صفحة على موقع شركة تبيع المكيّفات، تزعم أن أجهزتها تخفّض الفواتير.
> تحتفظ نورة بالمقال مصدرًا أساسيًا. أما صفحة الشركة فتسقط في معيار الغرض لأنها مكتوبة للبيع، وفي معياري المرجعية والدقة لأنها لا تقدّم أي دليل، فتستبعدها.

## خطأ شائع يجب تجنّبه

من الأخطاء الشائعة التوقف عند الصفحة الأولى من النتائج، أو الاحتفاظ بمصدر لمجرد أن عنوانه يطابق كلماتك المفتاحية. اقرأ الملخّص قبل أن تحفظ أي شيء، فتطابق العنوان لا يضمن أن المصدر ذو صلة أو موثوق.

وحين تكون مستعدًا، افتح تمرين "قيّم مصدرًا" وطبّق الأسئلة الخمسة على مصدر من اختيارك.`,
      takeaways: [
        'ابدأ بحثك في مكتبة جامعتك، لا في محرك بحث عام',
        'اربط المفاهيم الرئيسية بـ AND، والمرادفات بـ OR، واستخدم علامات التنصيص للعبارات',
        'التحكيم العلمي مصفاة مهمة للجودة، لكنه ليس ضمانًا',
        'افحص كل مصدر من حيث الحداثة والصلة والمرجعية والدقة والغرض',
      ],
    },
  },

  /* ================================================================ */
  'arw-l5': {
    en: {
      intro: `Finding good sources is only half the job. You also need to read them efficiently and keep track of what each one says.

In this lesson you will learn how to read academic texts strategically, how to take notes you can trust later, and how to organise your reading by theme so that writing becomes much easier.`,
      objectives: [
        'Read an academic article strategically rather than from start to finish',
        "Take clear notes that separate your words from the author's",
        'Build a synthesis matrix to organise sources by theme',
        'Describe how a reference manager can help',
      ],
      body: `## Read strategically

You do not need to read every article from the first word to the last. Start with the parts that tell you the most in the least time:

- Title and abstract: what the study is about and what it found.
- Introduction: the problem, the gap and the aim.
- Conclusion or discussion: the main findings and what they mean.
- Headings, figures and tables: how the argument is organised.

After this first pass, decide: is this source central, useful in part, or not relevant? Read central sources in full, including the methods. For sources useful in part, read only the sections you need.

## Take notes you can trust

Good notes save you from rereading and protect you from accidental plagiarism. For each source, record:

- Full source details, so you can cite it later.
- The main argument or question.
- The method, in one or two lines.
- Key findings, written in your own words.
- Exact quotations in quotation marks, with page numbers.
- Your own reactions, questions and links to other sources, clearly labelled as yours.

Keep the author's words, your paraphrase and your own ideas visibly separate. Mixing them is how many students copy without meaning to.

## Organise with a synthesis matrix

A synthesis matrix is a grid. Each row is a source, and each column is a theme or question that matters to your project. In each cell you note what that source says about that theme. Reading down a column shows you where sources agree, disagree or leave gaps. That column then becomes a paragraph or section in your writing.

## Use a reference manager

A reference manager is software that stores your sources, attaches your notes and files, and formats citations and reference lists in styles such as APA or Harvard. Your library may recommend one. It saves time, but always check its output, because imported details are sometimes incomplete or wrong.

## Worked example

> The sources in this example are invented for practice.
> Noura has read five sources. She sets up a matrix with four columns: comfort, cost, family routine and awareness of energy use.
> Under comfort, Source A and Source C both stress that extreme summer heat makes cooling feel essential, not optional.
> Under cost, Source B argues that low bills reduce the motivation to save, while Source D finds cost still matters to some households.
> Under awareness, only Source E has anything to say. That empty space tells Noura where her own interviews can add something.

## Common mistake to avoid

A common mistake is organising notes source by source and then writing the same way: one paragraph per article. This produces a list of summaries, not an argument. Organise by theme from the start, and your writing will compare and connect sources naturally.`,
      takeaways: [
        'Read the abstract, introduction and conclusion first, then decide how much more to read',
        'Keep quotations, paraphrases and your own ideas clearly separate in your notes',
        'A synthesis matrix organises sources by theme and reveals gaps',
        'A reference manager helps, but always check what it produces',
      ],
    },
    ar: {
      intro: `العثور على مصادر جيدة نصف المهمة فقط. فأنت تحتاج أيضًا إلى قراءتها بكفاءة وتتبّع ما يقوله كل منها.

ستتعلّم في هذا الدرس كيف تقرأ النصوص الأكاديمية قراءة استراتيجية، وكيف تدوّن ملاحظات تثق بها لاحقًا، وكيف تنظّم قراءاتك بحسب المحاور، فتصبح الكتابة أسهل بكثير.`,
      objectives: [
        'قراءة المقال الأكاديمي قراءة استراتيجية لا من أوله إلى آخره',
        'تدوين ملاحظات واضحة تفصل كلماتك عن كلمات المؤلف',
        'بناء مصفوفة تأليف لتنظيم المصادر بحسب المحاور',
        'توضيح كيف يساعدك برنامج إدارة المراجع',
      ],
      body: `## اقرأ قراءة استراتيجية

لست بحاجة إلى قراءة كل مقال من أول كلمة إلى آخرها. ابدأ بالأجزاء التي تخبرك بأكثر قدر في أقل وقت:

- العنوان والملخّص: موضوع الدراسة وما توصّلت إليه.
- المقدمة: المشكلة والفجوة والهدف.
- الخاتمة أو المناقشة: النتائج الرئيسية ومعناها.
- العناوين الفرعية والأشكال والجداول: طريقة تنظيم الحجّة.

بعد هذه القراءة الأولى، قرّر: هل المصدر أساسي، أم مفيد في جزء منه، أم لا صلة له؟ اقرأ المصادر الأساسية كاملة، بما فيها المنهج. أما المفيدة جزئيًا فاقرأ منها الأقسام التي تحتاجها فقط.

## دوّن ملاحظات تثق بها

الملاحظات الجيدة توفّر عليك إعادة القراءة، وتحميك من الانتحال غير المقصود. سجّل لكل مصدر:

- بيانات المصدر كاملة، لتوثّقه لاحقًا.
- الحجّة أو السؤال الرئيسي.
- المنهج في سطر أو سطرين.
- النتائج الرئيسية بكلماتك أنت.
- الاقتباسات الحرفية بين علامتي تنصيص مع أرقام الصفحات.
- تعليقاتك وأسئلتك وروابطك بالمصادر الأخرى، مع وسمها بوضوح على أنها لك.

افصل بوضوح بين كلمات المؤلف وإعادة صياغتك وأفكارك الخاصة. فالخلط بينها هو الطريق الذي ينسخ منه كثير من الطلاب دون قصد.

## نظّم بمصفوفة التأليف

مصفوفة التأليف شبكة: كل صف فيها مصدر، وكل عمود محور أو سؤال يهمّ مشروعك. وفي كل خانة تدوّن ما يقوله ذلك المصدر عن ذلك المحور. وحين تقرأ عمودًا من أعلاه إلى أسفله، ترى أين تتفق المصادر وأين تختلف وأين تترك فجوات. ثم يصبح ذلك العمود فقرة أو قسمًا في كتابتك.

## استخدم برنامجًا لإدارة المراجع

برنامج إدارة المراجع يحفظ مصادرك، ويربط بها ملاحظاتك وملفاتك، وينسّق الاقتباسات وقوائم المراجع بأنماط مثل APA وHarvard. وقد توصيك مكتبتك ببرنامج معيّن. هو يوفّر الوقت، لكن راجع ما ينتجه دائمًا، لأن البيانات المستوردة قد تكون ناقصة أو خاطئة أحيانًا.

## مثال تطبيقي

> المصادر في هذا المثال مختلقة لغرض التدريب.
> قرأت نورة خمسة مصادر، وأنشأت مصفوفة من أربعة أعمدة: الراحة، والتكلفة، والروتين الأسري، والوعي باستهلاك الطاقة.
> تحت الراحة، يؤكد المصدران أ وج أن حرّ الصيف الشديد يجعل التبريد ضرورة لا خيارًا.
> وتحت التكلفة، يرى المصدر ب أن انخفاض الفواتير يُضعف الدافع إلى التوفير، بينما يجد المصدر د أن التكلفة ما زالت تهمّ بعض الأسر.
> وتحت الوعي، لا يقول شيئًا إلا المصدر هـ. وهذا الفراغ يدلّ نورة على المكان الذي يمكن أن تضيف فيه مقابلاتها شيئًا جديدًا.

## خطأ شائع يجب تجنّبه

من الأخطاء الشائعة تنظيم الملاحظات مصدرًا بعد مصدر، ثم الكتابة بالطريقة نفسها: فقرة لكل مقال. والنتيجة قائمة ملخّصات لا حجّة. نظّم بحسب المحاور من البداية، وستقارن كتابتك بين المصادر وتربطها بشكل طبيعي.`,
      takeaways: [
        'اقرأ الملخّص والمقدمة والخاتمة أولًا، ثم قرّر كم تقرأ بعد ذلك',
        'افصل بوضوح في ملاحظاتك بين الاقتباسات وإعادة الصياغة وأفكارك',
        'مصفوفة التأليف تنظّم المصادر بحسب المحاور وتكشف الفجوات',
        'برنامج إدارة المراجع مفيد، لكن راجع ما ينتجه دائمًا',
      ],
    },
  },

  /* ================================================================ */
  'arw-l6': {
    en: {
      intro: `Academic writing is a conversation with other writers. To join it, you need to bring their ideas into your work accurately and in your own voice.

In this lesson you will learn when to quote, paraphrase or summarise, how to avoid patchwriting, and how to synthesise several sources so your writing does more than repeat what others said.`,
      objectives: [
        'Choose between quotation, paraphrase and summary',
        'Write a paraphrase that changes both words and structure',
        'Recognise and avoid patchwriting',
        'Combine several sources into one synthesised point',
      ],
      body: `## Three ways to use a source

- Quotation: the author's exact words, in quotation marks, with a citation and usually a page number. Use it when the precise wording matters, such as a definition or a striking phrase.
- Paraphrase: one specific idea restated fully in your own words and sentence structure, at about the same level of detail. It still needs a citation.
- Summary: the main points of a longer passage or a whole source, in your own words and much shorter. It also needs a citation.

In most academic writing, paraphrase and summary should do most of the work. Too many quotations make it look as if you have not understood the material.

## How to paraphrase well

A reliable method:

- Read the passage until you understand it fully.
- Close or cover the source.
- Write the idea from memory, as you would explain it to a classmate.
- Compare with the original to check accuracy and make sure you have not borrowed phrases.
- Add the citation.

## What patchwriting is

Patchwriting means keeping the original sentence structure and swapping in a few synonyms. Even with a citation, it is not acceptable paraphrasing, and plagiarism checkers and markers often notice it. If your sentence follows the original word by word, start again from memory.

## From sources to synthesis

Synthesis means combining several sources to make a point of your own. Instead of "Source A says this. Source B says that", you show how they relate: they agree, one extends the other, or they disagree and you explain why. Your synthesis matrix from the previous lesson is the starting point: each theme column holds the material for one synthesised paragraph.

Useful phrases include "Both ... and ... suggest", "While ... argues ..., ... finds ...", and "Taken together, these studies indicate".

## Worked example

> The sources in this example are invented for practice.
> Original (Hassan, 2022): "In very hot climates, households tend to treat continuous cooling as a basic need rather than a choice, which makes reductions in use difficult to achieve."
> Patchwriting: In extremely hot climates, families often see constant cooling as a basic necessity instead of an option, making cuts in usage hard to reach (Hassan, 2022).
> Paraphrase: Hassan (2022) argues that when summers are extremely hot, people stop seeing air conditioning as optional, so persuading them to use less is a real challenge.
> Synthesis: Both Hassan (2022) and Rahman (2021) suggest that extreme heat turns cooling into a necessity, although Rahman adds that newer households are more open to energy-saving settings.

## Common mistake to avoid

A common mistake is believing that changing a few words is enough, or that a paraphrase does not need a citation because the words are now yours. The idea still belongs to the original author. Every paraphrase and summary needs a citation, just like a quotation.

The Paraphrasing Practice Worksheet with this lesson gives you short passages to paraphrase and summarise, with space to compare your version against the original.`,
      takeaways: [
        'Quote for exact wording, paraphrase for one idea, summarise for main points',
        'Paraphrase from memory, then check against the original',
        'Swapping synonyms into the original structure is patchwriting, not paraphrasing',
        'Synthesis shows how sources relate and builds your own point',
      ],
    },
    ar: {
      intro: `الكتابة الأكاديمية حوار مع كتّاب آخرين. ولتشارك فيه، تحتاج إلى أن تنقل أفكارهم إلى عملك بدقة وبصوتك أنت.

ستتعلّم في هذا الدرس متى تقتبس، ومتى تعيد الصياغة، ومتى تلخّص، وكيف تتجنّب الترقيع، وكيف تؤلّف بين عدة مصادر لتقدّم كتابتك أكثر من مجرد تكرار ما قاله غيرك.`,
      objectives: [
        'الاختيار بين الاقتباس وإعادة الصياغة والتلخيص',
        'كتابة إعادة صياغة تغيّر الكلمات والتركيب معًا',
        'التعرّف إلى الترقيع وتجنّبه',
        'دمج عدة مصادر في فكرة واحدة مؤلَّفة',
      ],
      body: `## ثلاث طرق لاستخدام المصدر

- الاقتباس: كلمات المؤلف نفسها بين علامتي تنصيص، مع التوثيق ورقم الصفحة عادةً. استخدمه حين تهمّ الصياغة الدقيقة، كتعريف أو عبارة لافتة.
- إعادة الصياغة: فكرة محددة واحدة تعيد قولها كاملة بكلماتك وتركيب جملك، وبمستوى التفصيل نفسه تقريبًا. وتحتاج أيضًا إلى توثيق.
- التلخيص: النقاط الرئيسية لمقطع طويل أو لمصدر كامل، بكلماتك وبحجم أصغر بكثير. ويحتاج كذلك إلى توثيق.

في معظم الكتابة الأكاديمية، ينبغي أن تحمل إعادة الصياغة والتلخيص الجزء الأكبر من العمل. فكثرة الاقتباسات توحي بأنك لم تفهم المادة.

## كيف تعيد الصياغة جيدًا

طريقة يمكن الاعتماد عليها:

- اقرأ المقطع حتى تفهمه تمامًا.
- أغلق المصدر أو غطّه.
- اكتب الفكرة من ذاكرتك، كما لو كنت تشرحها لزميل.
- قارن بالأصل لتتأكد من الدقة ومن أنك لم تستعِر عبارات منه.
- أضف التوثيق.

## ما الترقيع؟

الترقيع أن تُبقي تركيب الجملة الأصلية وتستبدل بعض كلماتها بمرادفات. وحتى مع التوثيق، لا يُعدّ هذا إعادة صياغة مقبولة، وكثيرًا ما تلاحظه برامج كشف الانتحال والمصحّحون. فإن كانت جملتك تتبع الأصل كلمة بكلمة، فابدأ من جديد من ذاكرتك.

## من المصادر إلى التأليف

التأليف بين المصادر يعني أن تجمع عدة مصادر لتصل إلى فكرة خاصة بك. فبدل أن تكتب "يقول المصدر أ كذا، ويقول المصدر ب كذا"، تبيّن العلاقة بينها: هل تتفق، أم يبني أحدها على الآخر، أم تختلف وتشرح أنت السبب؟ ومصفوفة التأليف التي أعددتها في الدرس السابق هي نقطة البداية: فكل عمود محور يحمل مادة فقرة مؤلَّفة واحدة.

ومن العبارات المفيدة: "يشير كلٌّ من ... و... إلى أن"، و"بينما يرى ... أن ...، يجد ... أن ..."، و"إذا جُمعت هذه الدراسات معًا، فإنها تدلّ على".

## مثال تطبيقي

> المصادر في هذا المثال مختلقة لغرض التدريب.
> النص الأصلي (Hassan, 2022): "في المناخات شديدة الحرارة، تميل الأسر إلى عدّ التبريد المتواصل حاجة أساسية لا خيارًا، مما يجعل خفض الاستهلاك صعب التحقيق."
> ترقيع: في الأجواء بالغة الحرارة، كثيرًا ما ترى العائلات التبريد الدائم ضرورة أساسية بدل أن يكون اختيارًا، مما يجعل تقليل الاستعمال عسير الوصول (Hassan, 2022).
> إعادة صياغة: يرى حسن (Hassan, 2022) أن الناس حين يكون الصيف شديد الحرارة يكفّون عن عدّ التكييف أمرًا اختياريًا، ولذلك يصبح إقناعهم بالتقليل منه تحدّيًا حقيقيًا.
> تأليف: يشير كلٌّ من حسن (Hassan, 2022) ورحمن (Rahman, 2021) إلى أن الحرّ الشديد يحوّل التبريد إلى ضرورة، وإن كان رحمن يضيف أن الأسر الأحدث أكثر انفتاحًا على إعدادات توفير الطاقة.

## خطأ شائع يجب تجنّبه

من الأخطاء الشائعة الاعتقاد أن تغيير بضع كلمات يكفي، أو أن إعادة الصياغة لا تحتاج إلى توثيق لأن الكلمات صارت كلماتك. فالفكرة ما زالت ملكًا لمؤلفها الأصلي، وكل إعادة صياغة وكل تلخيص يحتاجان إلى توثيق تمامًا كالاقتباس.

تقدّم لك ورقة عمل للتدرّب على إعادة الصياغة المرفقة بهذا الدرس مقاطع قصيرة لتعيد صياغتها وتلخّصها، مع مساحة لمقارنة نسختك بالأصل.`,
      takeaways: [
        'اقتبس للصياغة الدقيقة، وأعد الصياغة لفكرة واحدة، ولخّص للنقاط الرئيسية',
        'أعد الصياغة من ذاكرتك، ثم قارن بالأصل',
        'استبدال المرادفات مع إبقاء تركيب الأصل ترقيع، لا إعادة صياغة',
        'التأليف بين المصادر يبيّن العلاقة بينها ويبني فكرتك الخاصة',
      ],
    },
  },

  /* ================================================================ */
  'arw-l7': {
    en: {
      intro: `An academic argument is not a fight. It is a reasoned case for a position, supported by evidence and fair to other views.

In this lesson you will learn the parts of an academic argument and how they fit together, from a clear thesis statement to a fair response to counterarguments.`,
      objectives: [
        'Identify the claim, reasons and evidence in an argument',
        'Write a clear, arguable thesis statement',
        'Respond fairly to a counterargument',
      ],
      body: `## What an academic argument is

In academic writing, to argue means to take a position on your research question and support it with reasons and evidence. Your reader should finish your work knowing exactly what you think and why it is reasonable to think it. Even a report built on your own interviews needs an argument: your interpretation of what the information shows.

## The building blocks

- Claim: the main position you are arguing for. In a full paper this is your thesis.
- Reasons: the main points that support the claim. Each reason often becomes a section or paragraph.
- Evidence: what backs up each reason, such as findings from sources, your own data, or examples.
- Analysis: your explanation of how the evidence supports the reason. Evidence never speaks for itself.
- Counterargument and response: a reasonable objection, followed by your answer to it.

## Writing a thesis statement

A thesis statement is one or two sentences, usually at the end of your introduction, that state your answer to the research question. A strong thesis is:

- Specific: it names what, who and where.
- Arguable: someone could reasonably disagree with it.
- Supportable: you have, or can get, the evidence to back it up.
- Directional: it hints at the main reasons your paper will develop.

A statement of fact is not a thesis. "Air conditioning is used in Kuwait" is true but gives you nothing to argue.

## Counterarguments make you stronger

Addressing an opposing view shows that you have thought carefully and are being fair. Present the strongest version of the objection, then respond. You can show that the evidence for it is limited, that it applies only in some cases, or that it is valid but does not change your main conclusion.

Careful language also helps. Words such as suggests, appears and in this sample show that you are claiming what your evidence supports, and no more.

## Worked example

> After her interviews, Noura drafts her thesis:
> "The students interviewed describe their families' air-conditioning habits as shaped mainly by comfort expectations and household routine, rather than by cost, which suggests that information about bills alone may do little to change behaviour."
> Reason 1: participants describe cooling as a basic need in summer heat.
> Reason 2: habits such as cooling empty rooms are described as long-standing family routines.
> Counterargument: some sources find that cost does influence households.
> Response: Noura accepts this, but notes that her participants rarely mentioned cost, and limits her claim to the students she interviewed.

## Common mistake to avoid

A common mistake is presenting evidence and expecting the reader to see the point. Quoting a source or an interview and moving straight on leaves the argument to the reader. After each piece of evidence, add at least one sentence explaining what it shows and how it supports your claim.`,
      takeaways: [
        'An academic argument is a reasoned position supported by evidence',
        'Claim, reasons, evidence and analysis work together',
        'A strong thesis is specific, arguable, supportable and directional',
        'Responding fairly to counterarguments strengthens your case',
      ],
    },
    ar: {
      intro: `الحجّة الأكاديمية ليست شجارًا، بل عرض منطقي لموقف تدعمه الأدلة، ويُنصف الآراء الأخرى.

ستتعلّم في هذا الدرس أجزاء الحجّة الأكاديمية وكيف يتكامل بعضها مع بعض، من عبارة أطروحة واضحة إلى ردّ منصف على الحجج المضادة.`,
      objectives: [
        'تحديد الادّعاء والأسباب والأدلة في الحجّة',
        'كتابة عبارة أطروحة واضحة وقابلة للنقاش',
        'الردّ بإنصاف على حجّة مضادة',
      ],
      body: `## ما الحجّة الأكاديمية؟

في الكتابة الأكاديمية، أن تحتجّ يعني أن تتخذ موقفًا من سؤال بحثك وتدعمه بالأسباب والأدلة. وينبغي أن ينهي القارئ عملك وهو يعرف بالضبط ما تراه، ولماذا يُعدّ رأيك معقولًا. وحتى التقرير المبني على مقابلاتك يحتاج إلى حجّة: تفسيرك لما تدلّ عليه المعلومات.

## مكوّنات الحجّة

- الادّعاء: الموقف الرئيسي الذي تدافع عنه، وهو في البحث الكامل أطروحتك.
- الأسباب: النقاط الرئيسية التي تدعم الادّعاء، وكثيرًا ما يصبح كل سبب قسمًا أو فقرة.
- الأدلة: ما يسند كل سبب، كنتائج من المصادر، أو بياناتك الخاصة، أو أمثلة.
- التحليل: شرحك لكيفية دعم الدليل للسبب، فالدليل لا يتحدث عن نفسه أبدًا.
- الحجّة المضادة والردّ عليها: اعتراض معقول، يتبعه جوابك عنه.

## كتابة عبارة الأطروحة

عبارة الأطروحة جملة أو جملتان، تأتي عادة في نهاية المقدمة، وتعرض إجابتك عن سؤال البحث. والأطروحة القوية:

- محددة: تذكر ماذا ومَن وأين.
- قابلة للنقاش: قد يخالفها شخص ما بشكل معقول.
- قابلة للدعم: لديك الأدلة التي تسندها، أو يمكنك الحصول عليها.
- موجِّهة: تلمّح إلى الأسباب الرئيسية التي سيطوّرها بحثك.

العبارة الخبرية ليست أطروحة. فجملة "يُستخدم التكييف في الكويت" صحيحة، لكنها لا تعطيك شيئًا تحتجّ له.

## الحجج المضادة تقوّيك

تناول الرأي المخالف يُظهر أنك فكّرت بعناية وأنك منصف. اعرض أقوى صيغة للاعتراض، ثم ردّ عليه. ويمكنك أن تبيّن أن أدلته محدودة، أو أنه لا ينطبق إلا في بعض الحالات، أو أنه صحيح لكنه لا يغيّر نتيجتك الرئيسية.

وتساعدك اللغة الحذرة أيضًا. فعبارات مثل "يشير إلى" و"يبدو أن" و"في هذه العيّنة" تبيّن أنك لا تدّعي أكثر مما تدعمه أدلتك.

## مثال تطبيقي

> بعد مقابلاتها، تكتب نورة مسودة أطروحتها:
> "يصف الطلاب الذين أُجريت معهم المقابلات عادات أسرهم في استخدام التكييف بأنها تتشكّل أساسًا بتوقّعات الراحة وروتين البيت، لا بالتكلفة، مما يشير إلى أن المعلومات عن الفواتير وحدها قد لا تغيّر السلوك كثيرًا."
> السبب الأول: يصف المشاركون التبريد بأنه حاجة أساسية في حرّ الصيف.
> السبب الثاني: يصفون عادات مثل تبريد الغرف الفارغة بأنها روتين أسري قديم.
> الحجّة المضادة: تجد بعض المصادر أن التكلفة تؤثر فعلًا في الأسر.
> الردّ: تقبل نورة ذلك، لكنها تلاحظ أن المشاركين نادرًا ما ذكروا التكلفة، وتحصر ادّعاءها في الطلاب الذين قابلتهم.

## خطأ شائع يجب تجنّبه

من الأخطاء الشائعة تقديم الدليل وانتظار أن يفهم القارئ المقصود وحده. فإن اقتبست من مصدر أو مقابلة ثم انتقلت مباشرة إلى غيره، تركت الحجّة للقارئ. أضف بعد كل دليل جملة واحدة على الأقل تشرح ما يدلّ عليه وكيف يدعم ادّعاءك.`,
      takeaways: [
        'الحجّة الأكاديمية موقف منطقي تدعمه الأدلة',
        'الادّعاء والأسباب والأدلة والتحليل تعمل معًا',
        'الأطروحة القوية محددة وقابلة للنقاش والدعم وموجِّهة',
        'الردّ المنصف على الحجج المضادة يقوّي موقفك',
      ],
    },
  },

  /* ================================================================ */
  'arw-l8': {
    en: {
      intro: `A strong argument can still lose a reader if it is hard to follow. Structure is what turns your ideas into writing that people can read easily.

In this lesson you will learn what belongs in an introduction, body and conclusion, how to build a clear paragraph, and how to guide your reader from one point to the next. You will then practise in the Structure an Argument exercise.`,
      objectives: [
        'Plan an introduction, body and conclusion',
        'Build paragraphs with a topic sentence, evidence, analysis and link',
        'Use signposting to guide the reader',
      ],
      body: `Most academic texts, from short essays to research reports, share one basic shape. Your department may ask for extra sections, such as methods or results, so always check your assignment brief. The core logic stays the same.

## The introduction

A good introduction moves from general to specific. It usually:

- Sets the context: why the topic matters.
- Narrows to the problem or gap your work addresses.
- States your research question or aim.
- Gives your thesis statement.
- Briefly outlines how the work is organised.

Keep it proportionate. For a short essay, one paragraph is often enough.

## Body paragraphs

Each body paragraph develops one main point. A reliable pattern is:

- Topic sentence: the point of the paragraph, linked to your thesis.
- Evidence: material from sources or your own data.
- Analysis: your explanation of what the evidence shows and why it matters.
- Link: a closing sentence that connects back to the thesis or leads to the next point.

Order your paragraphs so each one builds on the last. Your synthesis matrix themes and your argument's reasons usually give you this order.

## The conclusion

A conclusion moves from specific back to general. Restate your answer in fresh words, draw together your main points, note the limits of your work, and suggest what it means or what could be studied next. Do not introduce new evidence in the conclusion.

## Signposting

Signposting is language that tells the reader where they are in your argument. Examples include "This section examines", "In contrast", "A second reason is", "As a result" and "Overall". Good signposting is short and does not replace clear thinking, but it makes the path through your work easy to see.

## Worked example

> The sources in this example are invented for practice.
> Here is one body paragraph from Noura's report.
> Topic sentence: A second pattern in the interviews is that many cooling habits are described as family routine rather than individual choice.
> Evidence: Several participants said the air conditioning in their home is never switched off during summer, including in rooms nobody is using. This fits Karim's (2023) observation that household energy habits often pass between generations.
> Analysis: These accounts suggest that change may depend less on individual students and more on shared household practices.
> Link: This focus on routine helps explain why cost, discussed in the next section, was rarely mentioned.

## Common mistake to avoid

A common mistake is writing paragraphs that each contain several half-developed ideas. If a paragraph has two main points, split it. If it has no clear topic sentence, the reader has to guess what it is for.

When you are ready, open the Structure an Argument exercise and arrange a set of points into a clear plan.`,
      takeaways: [
        'Introductions move from general to specific and end with the thesis',
        'Each body paragraph has a topic sentence, evidence, analysis and a link',
        'Conclusions restate, connect and reflect, with no new evidence',
        'Signposting shows the reader where they are in your argument',
      ],
    },
    ar: {
      intro: `قد تُفقِد الحجّة القوية قارئها إن كان تتبّعها صعبًا. والهيكلة هي ما يحوّل أفكارك إلى كتابة يقرؤها الناس بسهولة.

ستتعلّم في هذا الدرس ما يوضع في المقدمة والعرض والخاتمة، وكيف تبني فقرة واضحة، وكيف ترشد قارئك من نقطة إلى أخرى. ثم تتدرّب في تمرين "ابنِ هيكل حجّة".`,
      objectives: [
        'التخطيط للمقدمة والعرض والخاتمة',
        'بناء فقرات تتضمّن جملة مفتاحية ودليلًا وتحليلًا وربطًا',
        'استخدام العبارات الإرشادية لتوجيه القارئ',
      ],
      body: `تشترك معظم النصوص الأكاديمية، من المقالات القصيرة إلى تقارير البحث، في شكل أساسي واحد. وقد يطلب قسمك أقسامًا إضافية، كالمنهج أو النتائج، فراجع تعليمات الواجب دائمًا. لكن المنطق الأساسي يبقى واحدًا.

## المقدمة

تنتقل المقدمة الجيدة من العام إلى الخاص. وهي عادة:

- تعرض السياق: لماذا يهمّ الموضوع.
- تضيّق إلى المشكلة أو الفجوة التي يتناولها عملك.
- تذكر سؤال بحثك أو هدفه.
- تقدّم عبارة أطروحتك.
- تعرض باختصار طريقة تنظيم العمل.

اجعلها متناسبة مع حجم العمل، ففي المقال القصير تكفي غالبًا فقرة واحدة.

## فقرات العرض

تطوّر كل فقرة من فقرات العرض نقطة رئيسية واحدة. وإليك نمطًا يمكن الاعتماد عليه:

- الجملة المفتاحية: فكرة الفقرة، مرتبطة بأطروحتك.
- الدليل: مادة من المصادر أو من بياناتك الخاصة.
- التحليل: شرحك لما يدلّ عليه الدليل ولماذا يهمّ.
- الربط: جملة ختامية تعود إلى الأطروحة أو تمهّد للنقطة التالية.

رتّب فقراتك بحيث تبني كل فقرة على سابقتها. وغالبًا ما تمنحك محاور مصفوفة التأليف وأسباب حجّتك هذا الترتيب.

## الخاتمة

تنتقل الخاتمة من الخاص عائدةً إلى العام. أعد عرض إجابتك بكلمات جديدة، واجمع نقاطك الرئيسية، واذكر حدود عملك، واقترح ما يعنيه أو ما يمكن دراسته لاحقًا. ولا تقدّم أدلة جديدة في الخاتمة.

## العبارات الإرشادية

العبارات الإرشادية لغة تخبر القارئ بموقعه في حجّتك، مثل: "يتناول هذا القسم"، و"في المقابل"، و"السبب الثاني هو"، و"نتيجةً لذلك"، و"إجمالًا". والعبارات الإرشادية الجيدة قصيرة، ولا تغني عن التفكير الواضح، لكنها تجعل الطريق عبر عملك سهل الرؤية.

## مثال تطبيقي

> المصادر في هذا المثال مختلقة لغرض التدريب.
> هذه فقرة من فقرات العرض في تقرير نورة.
> الجملة المفتاحية: النمط الثاني في المقابلات أن كثيرًا من عادات التبريد توصف بأنها روتين أسري لا اختيار فردي.
> الدليل: ذكر عدد من المشاركين أن التكييف في بيوتهم لا يُطفأ أبدًا في الصيف، حتى في الغرف التي لا يستخدمها أحد. ويتوافق هذا مع ملاحظة كريم (Karim, 2023) أن عادات الطاقة المنزلية كثيرًا ما تنتقل بين الأجيال.
> التحليل: توحي هذه الروايات بأن التغيير قد يتوقف على الممارسات المشتركة في البيت أكثر من توقّفه على الطلاب أفرادًا.
> الربط: ويساعد هذا التركيز على الروتين في تفسير ندرة ذكر التكلفة، وهو ما يناقشه القسم التالي.

## خطأ شائع يجب تجنّبه

من الأخطاء الشائعة كتابة فقرات تحمل كل منها عدة أفكار غير مكتملة. فإن كانت في الفقرة نقطتان رئيسيتان، فقسّمها. وإن لم تكن لها جملة مفتاحية واضحة، اضطر القارئ إلى تخمين الغرض منها.

وحين تكون مستعدًا، افتح تمرين "ابنِ هيكل حجّة" ورتّب مجموعة من النقاط في خطة واضحة.`,
      takeaways: [
        'تنتقل المقدمة من العام إلى الخاص وتنتهي بالأطروحة',
        'لكل فقرة عرض جملة مفتاحية ودليل وتحليل وربط',
        'الخاتمة تعيد العرض وتربط وتتأمل، دون أدلة جديدة',
        'العبارات الإرشادية تُري القارئ موقعه في حجّتك',
      ],
    },
  },

  /* ================================================================ */
  'arw-l9': {
    en: {
      intro: `Academic integrity means being honest about where your ideas and words come from. Clear communication means making those ideas easy for your reader to understand.

In this final lesson you will learn the main forms of plagiarism, how citation protects you, how to think about AI tools responsibly, and how to write in a clear academic style.`,
      objectives: [
        'Recognise the main types of plagiarism, including self-plagiarism',
        'Know what needs a citation and what does not',
        "Apply your university's rules on AI tools responsibly",
        'Revise sentences into clear academic style',
      ],
      body: `## What plagiarism is

Plagiarism is presenting someone else's words, ideas or work as your own, whether on purpose or by accident. Common forms include:

- Copying text without quotation marks and a citation.
- Patchwriting: keeping a source's structure and swapping in synonyms.
- Using someone's idea, data or argument without crediting them.
- Submitting work that someone else wrote for you.
- Self-plagiarism: reusing your own earlier assignment without permission.

Universities treat plagiarism seriously, and penalties can be significant. Most cases, though, come from rushed notes and missing citations, which good habits prevent.

## What needs a citation

Cite every quotation, paraphrase and summary, as well as specific facts, data, images and distinctive ideas taken from others. You do not need to cite common knowledge, meaning facts that are widely known and easy to find in many general sources. If you are unsure, cite.

A citation has two parts: a short in-text reference and a full entry in your reference list. Use one style consistently, such as APA, MLA or Harvard, as your course requires.

## AI tools and academic integrity

Rules on AI chat assistants and writing tools differ between universities, courses and even assignments. Before you use one, check your university's policy and your assignment brief. If use is allowed, follow any instructions on how to acknowledge it.

Whatever the rules, three habits protect you. Do not present AI-generated text as your own writing. Check every fact, because these tools can produce confident but wrong statements. And never cite a source you have not found and read yourself, because AI tools can invent references that do not exist.

## Write in clear academic style

Clear academic writing is precise, not complicated:

- Prefer short, direct sentences to long, tangled ones.
- Choose the exact word over the impressive one.
- Define key terms once and use them consistently.
- Use careful language that matches the strength of your evidence.
- Remove filler such as "it is important to note that".

## Worked example

> The sources in this example are invented for practice.
> Noura's first draft: "It is a well-known fact that everybody in Kuwait definitely wastes huge amounts of electricity on air conditioning all the time because they do not care."
> Problems: no evidence or citation, overgeneralisation, judgmental wording.
> Revised: "Several participants described cooling empty rooms as a normal household routine, a pattern also noted in earlier research on hot climates (Hassan, 2022)."
> The revision is shorter, cited, limited to her evidence and neutral in tone.

## Common mistake to avoid

A common mistake is placing one citation at the end of a long paragraph that draws on several sources. The reader cannot tell which idea came from where. Cite each source at the point where you use it, and make clear where your own analysis begins.`,
      takeaways: [
        'Plagiarism includes copying, patchwriting, uncredited ideas and self-plagiarism',
        'Cite every quotation, paraphrase, summary and specific fact from others',
        "Check your university's AI policy and verify everything an AI tool produces",
        'Clear academic style is precise, consistent and matched to your evidence',
      ],
    },
    ar: {
      intro: `النزاهة الأكاديمية تعني أن تكون صادقًا في بيان مصدر أفكارك وكلماتك. والتواصل الواضح يعني أن تجعل هذه الأفكار سهلة الفهم على قارئك.

ستتعلّم في هذا الدرس الأخير الأشكال الرئيسية للانتحال العلمي، وكيف يحميك التوثيق، وكيف تتعامل مع أدوات الذكاء الاصطناعي بمسؤولية، وكيف تكتب بأسلوب أكاديمي واضح.`,
      objectives: [
        'التعرّف إلى الأنواع الرئيسية للانتحال العلمي، ومنها الانتحال الذاتي',
        'معرفة ما يحتاج إلى توثيق وما لا يحتاج',
        'تطبيق قواعد جامعتك بشأن أدوات الذكاء الاصطناعي بمسؤولية',
        'تحرير الجمل لتصبح بأسلوب أكاديمي واضح',
      ],
      body: `## ما الانتحال العلمي؟

الانتحال العلمي أن تقدّم كلمات غيرك أو أفكاره أو عمله على أنها لك، عن قصد أو دون قصد. ومن أشكاله الشائعة:

- نسخ نص دون علامتي تنصيص ودون توثيق.
- الترقيع: إبقاء تركيب المصدر واستبدال بعض كلماته بمرادفات.
- استخدام فكرة أحد أو بياناته أو حجّته دون نسبتها إليه.
- تسليم عمل كتبه لك شخص آخر.
- الانتحال الذاتي: إعادة استخدام واجب سابق لك دون إذن.

تتعامل الجامعات مع الانتحال بجدية، وقد تكون العقوبات كبيرة. لكن معظم الحالات تنشأ من ملاحظات متعجّلة وتوثيق ناقص، وهو ما تمنعه العادات الجيدة.

## ما الذي يحتاج إلى توثيق

وثّق كل اقتباس وإعادة صياغة وتلخيص، وكذلك الحقائق المحددة والبيانات والصور والأفكار المميزة التي تأخذها من غيرك. ولا تحتاج إلى توثيق المعرفة العامة، أي الحقائق المعروفة على نطاق واسع والتي تجدها بسهولة في مصادر عامة كثيرة. وإن لم تكن متأكدًا، فوثّق.

للتوثيق جزآن: إشارة قصيرة داخل النص، ومدخل كامل في قائمة المراجع. والتزم بنمط واحد، مثل APA أو MLA أو Harvard، بحسب ما يطلبه مقرّرك.

## أدوات الذكاء الاصطناعي والنزاهة الأكاديمية

تختلف قواعد استخدام مساعدات الدردشة بالذكاء الاصطناعي وأدوات الكتابة بين الجامعات والمقرّرات، بل بين الواجبات أحيانًا. فقبل أن تستخدم أيًا منها، راجع سياسة جامعتك وتعليمات واجبك. وإن كان الاستخدام مسموحًا، فاتّبع أي تعليمات عن طريقة الإفصاح عنه.

ومهما كانت القواعد، تحميك ثلاث عادات: لا تقدّم نصًا أنتجه الذكاء الاصطناعي على أنه من كتابتك. وتحقّق من كل معلومة، لأن هذه الأدوات قد تقدّم عبارات واثقة لكنها خاطئة. ولا توثّق أبدًا مصدرًا لم تجده وتقرأه بنفسك، لأن أدوات الذكاء الاصطناعي قد تختلق مراجع لا وجود لها.

## اكتب بأسلوب أكاديمي واضح

الكتابة الأكاديمية الواضحة دقيقة لا معقّدة:

- فضّل الجمل القصيرة المباشرة على الطويلة المتشابكة.
- اختر الكلمة الدقيقة لا الكلمة الرنّانة.
- عرّف المصطلحات الرئيسية مرة واحدة واستخدمها باتّساق.
- استخدم لغة حذرة تناسب قوة أدلتك.
- احذف الحشو مثل "من المهم الإشارة إلى أن".

## مثال تطبيقي

> المصادر في هذا المثال مختلقة لغرض التدريب.
> مسودة نورة الأولى: "من المعروف للجميع أن كل الناس في الكويت يهدرون بالتأكيد كميات هائلة من الكهرباء على التكييف طوال الوقت لأنهم لا يهتمون."
> المشكلات: لا دليل ولا توثيق، وتعميم مبالغ فيه، وصياغة تحمل حكمًا.
> بعد التحرير: "وصف عدد من المشاركين تبريد الغرف الفارغة بأنه روتين منزلي معتاد، وهو نمط لاحظته أيضًا أبحاث سابقة عن المناخات الحارة (Hassan, 2022)."
> النسخة المحرّرة أقصر، وموثّقة، ومحصورة في أدلتها، ومحايدة في نبرتها.

## خطأ شائع يجب تجنّبه

من الأخطاء الشائعة وضع توثيق واحد في نهاية فقرة طويلة تعتمد على عدة مصادر، فلا يعرف القارئ أي فكرة جاءت من أين. وثّق كل مصدر في الموضع الذي تستخدمه فيه، ووضّح أين يبدأ تحليلك أنت.`,
      takeaways: [
        'يشمل الانتحال العلمي النسخ والترقيع ونسبة أفكار الغير إلى نفسك والانتحال الذاتي',
        'وثّق كل اقتباس وإعادة صياغة وتلخيص وكل معلومة محددة من غيرك',
        'راجع سياسة جامعتك بشأن الذكاء الاصطناعي، وتحقّق من كل ما تنتجه أدواته',
        'الأسلوب الأكاديمي الواضح دقيق ومتّسق ومتناسب مع أدلتك',
      ],
    },
  },
}
