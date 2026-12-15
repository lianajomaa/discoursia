// Course 2: Prompt Engineering for Workplace Productivity (pe-l1 to pe-l9)
// Lesson text in English and Arabic. Running example: Noura, a project
// coordinator at a mid-sized logistics company in Kuwait City (fictional).

export const course = {
  en: {
    subtitle: "Write clear prompts that turn AI tools into reliable help for everyday work.",
    longDescription: "AI tools can draft emails, summarise reports and outline presentations in seconds, but only when they get clear instructions. This course shows you how to write those instructions: what to include, how to set tone and limits, and how to improve a weak result.\n\nYou follow a project coordinator in Kuwait City through realistic tasks, from status updates to bilingual announcements. Along the way you build reusable prompts, learn to protect confidential information, and practise checking every output before it carries your name.",
  },
  ar: {
    subtitle: "اكتب أوامر واضحة تجعل أدوات الذكاء الاصطناعي عونًا موثوقًا في عملك اليومي.",
    longDescription: "تستطيع أدوات الذكاء الاصطناعي أن تصوغ رسائل البريد وتلخّص التقارير وتخطّط للعروض التقديمية في ثوانٍ، لكن بشرط أن تتلقّى تعليمات واضحة. تعلّمك هذه الدورة كيف تكتب هذه التعليمات: ماذا تضمّن فيها، وكيف تحدّد النبرة والقيود، وكيف تحسّن نتيجة ضعيفة.\n\nسترافق منسّقة مشاريع في مدينة الكويت وهي تنجز مهام واقعية، من تقارير سير العمل إلى الإعلانات الموجّهة بالعربية والإنجليزية. وخلال ذلك ستبني أوامر قابلة لإعادة الاستخدام، وتتعلّم حماية المعلومات السرّية، وتتدرّب على مراجعة كل نتيجة قبل أن تحمل اسمك.",
  },
}

export default {
  /* ------------------------------------------------------------------ */
  'pe-l1': {
    en: {
      intro: "Every time you ask an AI chat assistant for help, you are writing a prompt. The quality of what comes back depends heavily on what you put in.\n\nIn this lesson you meet Noura, a project coordinator at a mid-sized logistics company in Kuwait City. You will follow her through the course as she learns to get useful, reliable work from AI tools.",
      objectives: [
        "Explain what a prompt is and what prompt engineering means",
        "Describe why clear input leads to better output",
        "Name the main limits of AI tools, including errors and missing context",
        "Apply basic safe-use habits before you write a prompt",
      ],
      body: `## What a prompt is

A prompt is the instruction you give an AI tool. It can be one line, such as "Summarise this email", or several paragraphs with background, examples and a required format. Whatever you type, the tool treats it as everything it knows about your request.

Prompt engineering is the practice of writing those instructions deliberately. It is not coding, and it does not need technical training. It is closer to briefing a capable new colleague: you explain the task, the situation and what a good result looks like.

## Why the input shapes the output

An AI chat assistant produces text by predicting a likely response to what you wrote. When your prompt is short and general, the most likely response is also general. When your prompt is specific, the tool has more to work with, and the answer fits your situation better.

This is why two people can use the same tool and get very different value from it. The difference is usually not the tool. It is the instruction.

## What AI tools cannot do

AI tools are useful, but they have limits you need to keep in mind every time.

- They can be wrong. They sometimes state incorrect facts, dates or figures with complete confidence.
- They do not know your context. They have not read your inbox, your project plan or your company's policies unless you share that information in the prompt.
- They may be out of date. Their knowledge can stop at a certain point, so they may not know about recent changes.
- They do not take responsibility. You remain accountable for anything you send, publish or decide.

Before you share any material, check your organisation's AI policy. Do not paste confidential, personal or client data into tools your organisation has not approved.

## Worked example

Noura needs to update her manager on the rollout of a new warehouse scanning system. Her first attempt is short. Her second gives the tool what it needs.

> Weak prompt: Write a project update.
> Improved prompt: I am a project coordinator at a logistics company in Kuwait. Write a short status update for my manager on our new warehouse scanning system. Phase 1 (staff training) is complete. Phase 2 (installation at two sites) is one week behind because equipment arrived late. Phase 3 (go-live) is still planned for the end of next month. Keep it under 150 words, use a neutral professional tone, and end with one clear next step.

The first prompt gives the tool nothing to work with, so it will produce a generic update and may invent details. The second supplies the role, the audience, the facts and the format. Notice that Noura shares only project facts her organisation allows her to use, with no client names or contract figures. She still reads the result line by line before sending it, because she is the one who knows whether every detail is right.

## Common mistake to avoid

The most common mistake is treating the first answer as finished work. A fluent, confident reply can still contain errors or invented details, especially when the prompt was vague. Treat every output as a draft: check the facts, compare them with what you know, and edit the text before it carries your name.`,
      takeaways: [
        "A prompt is everything the AI tool knows about your request",
        "Specific input produces more useful, better-fitting output",
        "AI tools can be wrong and only know the context you give them",
        "Follow your organisation's AI policy and review every output before using it",
      ],
    },
    ar: {
      intro: "في كل مرة تطلب فيها المساعدة من مساعد محادثة يعمل بالذكاء الاصطناعي، فأنت تكتب أمرًا. وجودة ما تحصل عليه تعتمد إلى حدّ كبير على ما تكتبه.\n\nفي هذا الدرس تتعرّف إلى نورة، منسّقة مشاريع في شركة لوجستية متوسطة الحجم في مدينة الكويت. سترافقها طوال الدورة وهي تتعلّم كيف تحصل على عمل مفيد وموثوق من أدوات الذكاء الاصطناعي.",
      objectives: [
        "شرح معنى الأمر ومعنى هندسة الأوامر",
        "توضيح لماذا تؤدي المدخلات الواضحة إلى نتائج أفضل",
        "تحديد أبرز حدود أدوات الذكاء الاصطناعي، ومنها الأخطاء وغياب السياق",
        "تطبيق عادات أساسية للاستخدام الآمن قبل كتابة أي أمر",
      ],
      body: `## ما الأمر؟

الأمر هو التعليمات التي تعطيها لأداة الذكاء الاصطناعي. قد يكون سطرًا واحدًا مثل "لخّص هذه الرسالة"، وقد يكون عدة فقرات تتضمّن خلفية وأمثلة وشكلًا مطلوبًا للنتيجة. ومهما كتبت، فالأداة تتعامل معه على أنه كل ما تعرفه عن طلبك.

وهندسة الأوامر هي كتابة هذه التعليمات بقصد ووعي. إنها ليست برمجة، ولا تحتاج إلى تدريب تقني. هي أقرب إلى توجيه زميل جديد كفء: تشرح له المهمة والموقف، وتصف له شكل النتيجة الجيدة.

## لماذا تحدّد المدخلات جودة النتيجة؟

يُنتج مساعد المحادثة نصّه بتوقّع الردّ الأرجح على ما كتبته. فإذا كان أمرك قصيرًا وعامًّا، جاء الردّ الأرجح عامًّا كذلك. وإذا كان أمرك محدّدًا، وجدت الأداة ما تبني عليه، وجاءت الإجابة أنسب لموقفك.

لهذا قد يستخدم شخصان الأداة نفسها فيحصلان على قيمة مختلفة تمامًا. والفرق في الغالب ليس في الأداة، بل في التعليمات.

## ما الذي لا تستطيعه أدوات الذكاء الاصطناعي؟

أدوات الذكاء الاصطناعي مفيدة، لكن لها حدودًا عليك أن تتذكّرها في كل مرة.

- قد تخطئ. فهي أحيانًا تذكر حقائق أو تواريخ أو أرقامًا غير صحيحة بثقة تامة.
- لا تعرف سياقك. فهي لم تطّلع على بريدك ولا على خطة مشروعك ولا على سياسات شركتك ما لم تشاركها في الأمر.
- قد تكون معلوماتها قديمة. فمعرفتها تتوقف عند نقطة معيّنة، وقد لا تعلم بالتغييرات الحديثة.
- لا تتحمّل المسؤولية. فأنت المسؤول عن كل ما ترسله أو تنشره أو تقرّره.

قبل أن تشارك أي مادة، راجع سياسة مؤسستك في استخدام الذكاء الاصطناعي. ولا تُدخل بيانات سرّية أو شخصية أو خاصة بالعملاء في أدوات لم تعتمدها مؤسستك.

## مثال تطبيقي

تحتاج نورة إلى إطلاع مديرها على سير تطبيق نظام جديد لمسح البضائع في المستودعات. محاولتها الأولى قصيرة، أما الثانية فتعطي الأداة ما تحتاجه.

> أمر ضعيف: اكتب تقريرًا عن سير المشروع.
> أمر محسّن: أنا منسّقة مشاريع في شركة لوجستية في الكويت. اكتب تقريرًا قصيرًا لمديري عن سير نظام مسح البضائع الجديد في المستودعات. المرحلة 1 (تدريب الموظفين) اكتملت. المرحلة 2 (التركيب في موقعين) متأخرة أسبوعًا لأن المعدّات وصلت متأخرة. المرحلة 3 (التشغيل الفعلي) ما زالت مقرّرة في نهاية الشهر القادم. اجعله أقل من 150 كلمة، بنبرة مهنية محايدة، واختمه بخطوة تالية واحدة واضحة.

الأمر الأول لا يعطي الأداة شيئًا تبني عليه، فستكتب تقريرًا عامًّا وقد تخترع تفاصيل. أما الثاني فيحدّد الدور والجمهور والحقائق والشكل. لاحظ أن نورة شاركت فقط معلومات المشروع التي تسمح لها مؤسستها باستخدامها، من دون أسماء عملاء أو أرقام عقود. ومع ذلك تقرأ النتيجة سطرًا سطرًا قبل إرسالها، لأنها هي من يعرف إن كانت كل التفاصيل صحيحة. والبنية نفسها تنجح سواء كتبت الأمر بالعربية أو بالإنجليزية.

## خطأ شائع يجب تجنّبه

أكثر الأخطاء شيوعًا أن تعامل الإجابة الأولى على أنها عمل نهائي. فالردّ السلس الواثق قد يحتوي مع ذلك على أخطاء أو تفاصيل مختلَقة، خاصة حين يكون الأمر غامضًا. تعامل مع كل نتيجة على أنها مسودة: تحقّق من الحقائق، وقارنها بما تعرفه، وعدّل النص قبل أن يحمل اسمك.`,
      takeaways: [
        "الأمر هو كل ما تعرفه أداة الذكاء الاصطناعي عن طلبك",
        "المدخلات المحدّدة تُنتج نتائج أنفع وأنسب",
        "أدوات الذكاء الاصطناعي قد تخطئ، ولا تعرف إلا السياق الذي تعطيها إياه",
        "التزم بسياسة مؤسستك في استخدام الذكاء الاصطناعي، وراجع كل نتيجة قبل استخدامها",
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  'pe-l2': {
    en: {
      intro: "Small changes in wording can change an AI tool's answer completely. A vague verb or an unclear word leaves the tool to guess, and its guess may not match what you meant.\n\nIn this lesson you learn to choose words that leave less room for guessing.",
      objectives: [
        "Replace vague verbs with precise actions",
        "Spot and remove ambiguous words in a prompt",
        "Use specific nouns and numbers instead of general terms",
        "Write instructions that say what to do, not only what to avoid",
      ],
      body: `## Precise verbs beat vague ones

Verbs such as "look at", "help with", "improve" or "deal with" do not tell the tool what action you want. "Improve this report" could mean correct the grammar, shorten it, change the tone or restructure it.

Choose a verb that names the exact action:

- Summarise, when you want the main points in fewer words
- Rewrite, when you want the same content in a different style
- Proofread, when you want only spelling and grammar corrected
- Compare, list, extract, translate or outline, when those are the jobs you need done

## Remove ambiguity

Words like "short", "simple", "soon" and "professional" mean different things to different people. Short could be one line or one page. Replace them with something the tool can measure or follow: "under 100 words", "three bullet points", "written for staff who have never used the system".

Watch for words that point to something the tool cannot see, such as "the usual format" or "the issue we discussed". The tool was not in your meeting.

## Use specific nouns and numbers

"The team" is vague; "the six warehouse supervisors" is clear. "Some ideas" is vague; "five ideas" is clear. Specific nouns tell the tool who the text is for and what it is about. Numbers set the size of the answer, so you are not left with ten paragraphs when you wanted three points.

## Say what to do, not only what to avoid

A prompt full of "don't" instructions tells the tool what you dislike but not what you want. "Don't be too formal" leaves it guessing. "Write in a friendly, plain tone, as you would to a colleague you know well" gives it a target. Keep a negative instruction when it matters, such as "do not include prices", but pair it with a positive one.

## Worked example

Noura has rough notes from a weekly operations meeting and wants a clean summary to share.

> Weak prompt: Look at these meeting notes and make them better.
> Improved prompt: Rewrite the meeting notes below as a summary for the operations team. First list the three decisions we made. Then list each action with the person responsible and the deadline. Use plain English and keep the whole summary under 200 words.

"Make them better" could produce anything. The improved prompt names the action (rewrite), the audience (the operations team), the structure (decisions, then actions) and the length (under 200 words). Before pasting her notes, Noura replaces staff names with job titles, as her organisation's AI policy asks.

## Common mistake to avoid

Do not assume the tool understands your internal shorthand. Project code names, department abbreviations and company jargon are clear to you and your colleagues, but an AI tool will either guess or ignore them. Spell out what an abbreviation means the first time, or describe the project in plain words.`,
      takeaways: [
        "Choose verbs that name the exact action you want",
        "Replace words like short or soon with measurable limits",
        "Specific nouns and numbers shape the size and focus of the answer",
        "Pair every important don't with a clear do",
      ],
    },
    ar: {
      intro: "قد تغيّر تعديلات صغيرة في الصياغة إجابة أداة الذكاء الاصطناعي تمامًا. فالفعل المبهم أو الكلمة غير الواضحة تترك الأداة تخمّن، وقد لا يطابق تخمينها ما قصدته.\n\nفي هذا الدرس تتعلّم اختيار كلمات تقلّل مساحة التخمين.",
      objectives: [
        "استبدال الأفعال المبهمة بأفعال تحدّد الإجراء بدقة",
        "اكتشاف الكلمات الملتبسة في الأمر وإزالتها",
        "استخدام أسماء وأرقام محدّدة بدل التعبيرات العامة",
        "كتابة تعليمات تقول ماذا تفعل الأداة، لا ما تتجنّبه فقط",
      ],
      body: `## الفعل الدقيق أفضل من الفعل المبهم

أفعال مثل "انظر في" أو "ساعدني في" أو "حسّن" أو "تعامل مع" لا تخبر الأداة بالإجراء الذي تريده. فعبارة "حسّن هذا التقرير" قد تعني تصحيح القواعد، أو اختصاره، أو تغيير نبرته، أو إعادة ترتيبه.

اختر فعلًا يسمّي الإجراء بالضبط:

- لخّص، حين تريد النقاط الرئيسية في كلمات أقل
- أعد الصياغة، حين تريد المحتوى نفسه بأسلوب مختلف
- دقّق لغويًّا، حين تريد تصحيح الإملاء والقواعد فقط
- قارن، أو اسرد، أو استخرج، أو ترجم، أو ضع مخططًا، حين تكون هذه هي المهمة المطلوبة

## أزل الالتباس

كلمات مثل "قصير" و"بسيط" و"قريبًا" و"مهني" تعني أشياء مختلفة لأشخاص مختلفين. فالقصير قد يكون سطرًا واحدًا أو صفحة كاملة. استبدلها بما يمكن للأداة قياسه أو اتّباعه: "أقل من 100 كلمة"، أو "ثلاث نقاط"، أو "موجّه لموظفين لم يستخدموا النظام من قبل".

وانتبه للكلمات التي تشير إلى شيء لا تراه الأداة، مثل "الشكل المعتاد" أو "المشكلة التي ناقشناها". فالأداة لم تحضر اجتماعك.

## استخدم أسماء وأرقامًا محدّدة

"الفريق" تعبير مبهم، أما "مشرفو المستودعات الستة" فواضح. و"بعض الأفكار" مبهم، أما "خمس أفكار" فواضح. الأسماء المحدّدة تخبر الأداة لمن يُكتب النص وعمّ يتحدث. والأرقام تحدّد حجم الإجابة، فلا تجد أمامك عشر فقرات وأنت تريد ثلاث نقاط.

## قل ماذا تفعل الأداة، لا ما تتجنّبه فقط

الأمر المليء بعبارات "لا تفعل" يخبر الأداة بما لا تحبه، لكنه لا يخبرها بما تريده. فعبارة "لا تكن رسميًّا أكثر من اللازم" تتركها تخمّن، أما "اكتب بنبرة ودودة وبسيطة كما تكتب لزميل تعرفه جيدًا" فتعطيها هدفًا. احتفظ بالتعليمات السلبية حين تكون مهمة، مثل "لا تذكر الأسعار"، لكن أرفقها بتعليمات إيجابية.

## مثال تطبيقي

لدى نورة ملاحظات أولية من اجتماع العمليات الأسبوعي، وتريد ملخّصًا مرتّبًا لمشاركته.

> أمر ضعيف: انظر في ملاحظات الاجتماع هذه واجعلها أفضل.
> أمر محسّن: أعد صياغة ملاحظات الاجتماع أدناه في ملخّص موجّه لفريق العمليات. اسرد أولًا القرارات الثلاثة التي اتخذناها، ثم اسرد كل إجراء مع اسم المسؤول عنه وموعده النهائي. استخدم لغة واضحة وبسيطة، واجعل الملخّص كله أقل من 200 كلمة.

عبارة "اجعلها أفضل" قد تُنتج أي شيء. أما الأمر المحسّن فيسمّي الإجراء (أعد الصياغة)، والجمهور (فريق العمليات)، والبنية (القرارات ثم الإجراءات)، والطول (أقل من 200 كلمة). وقبل لصق ملاحظاتها، تستبدل نورة أسماء الموظفين بمسمّياتهم الوظيفية كما تطلب سياسة مؤسستها في استخدام الذكاء الاصطناعي.

## خطأ شائع يجب تجنّبه

لا تفترض أن الأداة تفهم اختصاراتك الداخلية. فالأسماء الرمزية للمشاريع واختصارات الأقسام ومصطلحات الشركة واضحة لك ولزملائك، لكن أداة الذكاء الاصطناعي إما أن تخمّن معناها أو تتجاهلها. اكتب معنى الاختصار كاملًا في أول مرة، أو صِف المشروع بكلمات بسيطة.`,
      takeaways: [
        "اختر أفعالًا تسمّي الإجراء المطلوب بالضبط",
        "استبدل كلمات مثل قصير أو قريبًا بحدود قابلة للقياس",
        "الأسماء والأرقام المحدّدة تضبط حجم الإجابة وتركيزها",
        "أرفق كل تعليمة مهمة بصيغة النفي بتعليمة واضحة بصيغة الإثبات",
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  'pe-l3': {
    en: {
      intro: "Strong prompts tend to share the same building blocks. Once you know them, you can build a clear prompt for almost any task in a minute or two.\n\nThis lesson introduces six parts: role, task, context, format, constraints and examples. Use the Prompt Structure Worksheet alongside it to practise.",
      objectives: [
        "Name the six building blocks of a strong prompt",
        "Explain what each block adds to the result",
        "Decide which blocks a given task needs",
        "Lay out a longer prompt so it is easy for the tool to follow",
      ],
      body: `## The six building blocks

Think of a strong prompt as a short brief made of up to six parts.

- Role: who the tool should act as, for example "an experienced operations trainer".
- Task: the exact action you want, starting with a clear verb.
- Context: the background the tool cannot know, such as the situation, the audience and the purpose.
- Format: the shape of the answer, such as a table, bullet points, an email or a numbered set of steps.
- Constraints: limits and rules, such as word count, tone, language or what to leave out.
- Examples: a sample of the style or structure you want, when describing it is hard.

## Not every prompt needs all six

A quick question, such as asking for a synonym, needs only a task. A document that others will read usually needs task, context, format and constraints. Add a role when expertise or perspective matters. Add an example when you have a house style the tool should copy.

Ask yourself one question: what would a new colleague need to know to do this well on the first try? Whatever they would need, the tool needs too.

## An order that works

There is no single correct order, but this one is easy to follow: role, task, context, format, constraints, examples. For longer prompts, put each part on its own line or start it with a short label such as "Context:" or "Format:". Clear layout helps the tool, and it helps you spot what is missing.

## Worked example

Noura's company is hosting a visit from a new packaging supplier, and she needs a checklist for the day.

> Weak prompt: Make a checklist for a supplier visit.
> Improved prompt:
> Role: Act as an experienced operations coordinator.
> Task: Create a checklist for hosting a half-day supplier visit at our warehouse.
> Context: We are a logistics company in Kuwait. The supplier is new, and the visit includes a site tour and a one-hour meeting about packaging quality.
> Format: Three sections (before, during, after the visit) with short bullet points.
> Constraints: No more than 20 items in total. Include safety and visitor-access steps.
> Example: Use short action lines such as "Confirm visitor names with security".

The weak prompt would return a generic list. The improved one produces a checklist Noura can almost use as it is. She still compares it with her company's own visitor and safety procedures, because the tool does not know them.

## Common mistake to avoid

Do not cram every part into one long, unbroken paragraph. When role, context and rules are mixed together, important details get lost, both for the tool and for you when you reuse the prompt later. Use labels or line breaks so each part is easy to find and easy to change.`,
      takeaways: [
        "A strong prompt can include role, task, context, format, constraints and examples",
        "Choose the blocks the task needs rather than always using all six",
        "Ask what a new colleague would need to know, and include it",
        "Labels and line breaks make long prompts easier to follow and reuse",
      ],
    },
    ar: {
      intro: "تشترك الأوامر القوية عادةً في المكوّنات نفسها. وحين تعرفها، تستطيع أن تبني أمرًا واضحًا لأي مهمة تقريبًا في دقيقة أو دقيقتين.\n\nيعرّفك هذا الدرس بستة مكوّنات: الدور، والمهمة، والسياق، والشكل، والقيود، والأمثلة. استخدم معه ورقة عمل بنية الأمر لتتدرّب عليها.",
      objectives: [
        "تسمية المكوّنات الستة للأمر القوي",
        "شرح ما يضيفه كل مكوّن إلى النتيجة",
        "تحديد المكوّنات التي تحتاجها مهمة معيّنة",
        "ترتيب الأمر الطويل بحيث يسهل على الأداة اتّباعه",
      ],
      body: `## المكوّنات الستة

انظر إلى الأمر القوي على أنه توجيه قصير يتكوّن من ستة أجزاء بحدّ أقصى.

- الدور: الشخصية التي تؤدّيها الأداة، مثل "مدرّب عمليات ذو خبرة".
- المهمة: الإجراء المطلوب بالضبط، ويبدأ بفعل واضح.
- السياق: الخلفية التي لا تعرفها الأداة، مثل الموقف والجمهور والغرض.
- الشكل: هيئة الإجابة، مثل جدول أو نقاط أو رسالة بريد أو خطوات مرقّمة.
- القيود: الحدود والقواعد، مثل عدد الكلمات أو النبرة أو اللغة أو ما يجب استبعاده.
- الأمثلة: نموذج للأسلوب أو البنية التي تريدها، حين يصعب وصفها بالكلمات.

## ليس كل أمر بحاجة إلى المكوّنات الستة

السؤال السريع، كطلب مرادف لكلمة، يحتاج إلى مهمة فقط. أما المستند الذي سيقرؤه الآخرون فيحتاج عادةً إلى المهمة والسياق والشكل والقيود. أضف الدور حين تهمّك الخبرة أو زاوية النظر، وأضف مثالًا حين يكون لديك أسلوب معتمد تريد أن تحاكيه الأداة.

اسأل نفسك سؤالًا واحدًا: ماذا يحتاج زميل جديد أن يعرف لينجز هذا جيدًا من المحاولة الأولى؟ كل ما يحتاجه هو، تحتاجه الأداة أيضًا.

## ترتيب يسهل اتّباعه

لا يوجد ترتيب صحيح واحد، لكن هذا الترتيب سهل: الدور، ثم المهمة، ثم السياق، ثم الشكل، ثم القيود، ثم الأمثلة. وفي الأوامر الطويلة، ضع كل جزء في سطر مستقل، أو ابدأه بعنوان قصير مثل "السياق:" أو "الشكل:". فالترتيب الواضح يساعد الأداة، ويساعدك أنت على ملاحظة ما ينقص.

## مثال تطبيقي

تستضيف شركة نورة زيارة من مورّد جديد لمواد التغليف، وتحتاج نورة إلى قائمة تحقّق ليوم الزيارة.

> أمر ضعيف: اعمل قائمة تحقّق لزيارة مورّد.
> أمر محسّن:
> الدور: تصرّف كمنسّق عمليات ذي خبرة.
> المهمة: أعدّ قائمة تحقّق لاستضافة زيارة مورّد لمدة نصف يوم في مستودعنا.
> السياق: نحن شركة لوجستية في الكويت. المورّد جديد، والزيارة تشمل جولة في الموقع واجتماعًا لمدة ساعة حول جودة التغليف.
> الشكل: ثلاثة أقسام (قبل الزيارة، وأثناءها، وبعدها) في نقاط قصيرة.
> القيود: لا تزيد على 20 بندًا إجمالًا، وتشمل خطوات السلامة ودخول الزوّار.
> المثال: استخدم سطورًا قصيرة تبدأ بفعل، مثل "أكّد أسماء الزوّار مع الأمن".

الأمر الضعيف سيعيد قائمة عامة. أما المحسّن فيُنتج قائمة تكاد نورة تستخدمها كما هي. ومع ذلك تقارنها بإجراءات الزوّار والسلامة المعتمدة في شركتها، لأن الأداة لا تعرفها. والبنية نفسها تصلح بالعربية أو بالإنجليزية.

## خطأ شائع يجب تجنّبه

لا تحشر كل الأجزاء في فقرة طويلة واحدة. فحين يختلط الدور بالسياق بالقواعد، تضيع تفاصيل مهمة، على الأداة وعليك أنت حين تعيد استخدام الأمر لاحقًا. استخدم العناوين أو الأسطر المنفصلة ليسهل العثور على كل جزء وتعديله.`,
      takeaways: [
        "قد يتضمّن الأمر القوي الدور والمهمة والسياق والشكل والقيود والأمثلة",
        "اختر المكوّنات التي تحتاجها المهمة بدل استخدام الستة دائمًا",
        "اسأل ماذا يحتاج زميل جديد أن يعرف، ثم ضمّنه في الأمر",
        "العناوين والأسطر المنفصلة تجعل الأوامر الطويلة أسهل في الاتّباع وإعادة الاستخدام",
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  'pe-l4': {
    en: {
      intro: "Context is the information an AI tool cannot know unless you tell it: your situation, your reader and your reason for writing. It is usually the biggest difference between a generic answer and a useful one.\n\nThis lesson shows you what context to give, how much is enough, and what to keep out. The exercise Improve This Prompt follows it.",
      objectives: [
        "Give the background a task needs in a few clear sentences",
        "State the audience and purpose of the output",
        "Decide what to include and what to leave out, including sensitive data",
        "Judge when a prompt has enough context",
      ],
      body: `## Background

Background answers the question "what is going on?". Who are you, what is the situation, and what has already happened? One to three sentences are often enough: "I coordinate projects at a logistics company. We are moving staff from paper expense forms to a new online system next month."

Without this, the tool fills the gap with assumptions, and those assumptions are usually generic.

## Audience and purpose

Tell the tool who will read the result and what it should achieve. The same information needs a different treatment for senior managers, new employees or external clients. Purpose matters just as much. Is the text meant to inform, persuade, reassure or ask for a decision?

A helpful pattern is: "This is for [audience] so that they can [purpose]."

## What to include and what to leave out

Specificity means choosing the right details, not adding every detail. Include the facts the output must contain, the points it must cover and anything the tool must avoid, such as "do not mention the vendor's name" or "avoid technical terms".

Leave out what does not change the answer. Above all, leave out anything sensitive. Do not paste confidential, personal or client data into tools your organisation has not approved. You can usually describe a situation without names: "a client in the retail sector" works as well as the real company name.

## How much context is enough

A simple test: if you handed the prompt to a capable colleague who knows nothing about your work, could they do the task well without asking you a question? If they would need to ask, add that information. If a sentence would not change what they produce, remove it.

## Worked example

Noura needs a short FAQ to help staff with the new online expense system.

> Weak prompt: Write an FAQ about the new expense system.
> Improved prompt: I coordinate projects at a logistics company in Kuwait. Next month, staff move from paper expense forms to a new online system. Write an FAQ for warehouse and office staff, many of whom are not confident with new software. The goal is to reduce worry and cut down on repeated questions to the finance team. Cover how to log in, how to submit a claim, what receipts are needed and who to contact for help. Write six questions with answers of two or three sentences each. Avoid technical terms. Do not include any policy limits, as finance will add those.

The improved prompt gives background, audience, purpose, content and limits. Noura then checks every answer against the finance team's guidance before sharing it.

## Common mistake to avoid

Do not paste everything you have and hope the tool sorts it out. Long, unfiltered material buries the important points, and it often carries names, figures or client details that should never leave your organisation. Choose the context deliberately, and summarise it in your own words when you can.`,
      takeaways: [
        "Give background, audience and purpose in a few clear sentences",
        "Specific means the right details, not every detail",
        "Describe situations without confidential, personal or client data",
        "Test your prompt: could a capable stranger do the task without asking you a question?",
      ],
    },
    ar: {
      intro: "السياق هو المعلومات التي لا تعرفها أداة الذكاء الاصطناعي ما لم تخبرها بها: موقفك، وقارئك، وسبب كتابتك. وهو في الغالب الفرق الأكبر بين إجابة عامة وإجابة مفيدة.\n\nيوضّح لك هذا الدرس أي سياق تقدّمه، وكم يكفي منه، وما الذي يجب استبعاده. ويليه تمرين حسّن هذا الأمر.",
      objectives: [
        "تقديم الخلفية التي تحتاجها المهمة في جمل قليلة وواضحة",
        "تحديد جمهور النتيجة والغرض منها",
        "تحديد ما يُضمَّن وما يُستبعَد، ومنه البيانات الحسّاسة",
        "الحكم على كفاية السياق في الأمر",
      ],
      body: `## الخلفية

تجيب الخلفية عن سؤال "ماذا يجري؟". من أنت، وما الموقف، وماذا حدث حتى الآن؟ تكفي في الغالب جملة إلى ثلاث جمل: "أنسّق المشاريع في شركة لوجستية. وسننقل الموظفين الشهر القادم من نماذج المصروفات الورقية إلى نظام إلكتروني جديد."

ومن دون ذلك تملأ الأداة الفراغ بافتراضات، وتكون هذه الافتراضات عامة في الغالب.

## الجمهور والغرض

أخبر الأداة من سيقرأ النتيجة وما الذي يجب أن تحقّقه. فالمعلومة نفسها تحتاج إلى معالجة مختلفة إذا كانت موجّهة إلى كبار المديرين، أو إلى موظفين جدد، أو إلى عملاء من خارج المؤسسة. والغرض لا يقلّ أهمية: هل النص للإبلاغ، أم للإقناع، أم للطمأنة، أم لطلب قرار؟

وهذه صيغة مفيدة: "هذا موجّه إلى [الجمهور] كي [الغرض]."

## ما يُضمَّن وما يُستبعَد

التحديد يعني اختيار التفاصيل المناسبة، لا إضافة كل التفاصيل. ضمّن الحقائق التي يجب أن تحتويها النتيجة، والنقاط التي يجب أن تغطّيها، وكل ما يجب أن تتجنّبه الأداة، مثل "لا تذكر اسم المورّد" أو "تجنّب المصطلحات التقنية".

واستبعد ما لا يغيّر الإجابة. وقبل كل شيء، استبعد أي معلومة حسّاسة. لا تُدخل بيانات سرّية أو شخصية أو خاصة بالعملاء في أدوات لم تعتمدها مؤسستك. ويمكنك عادةً وصف الموقف من دون أسماء، فعبارة "عميل في قطاع التجزئة" تؤدّي الغرض كاسم الشركة الحقيقي.

## كم يكفي من السياق؟

جرّب هذا الاختبار البسيط: لو أعطيت الأمر لزميل كفء لا يعرف شيئًا عن عملك، هل يستطيع إنجاز المهمة جيدًا من دون أن يسألك سؤالًا؟ إذا كان سيحتاج إلى السؤال، فأضف تلك المعلومة. وإذا كانت جملة ما لن تغيّر ما ينتجه، فاحذفها.

## مثال تطبيقي

تحتاج نورة إلى قائمة أسئلة شائعة قصيرة تساعد الموظفين على استخدام نظام المصروفات الإلكتروني الجديد.

> أمر ضعيف: اكتب أسئلة شائعة عن نظام المصروفات الجديد.
> أمر محسّن: أنسّق المشاريع في شركة لوجستية في الكويت. سينتقل الموظفون الشهر القادم من نماذج المصروفات الورقية إلى نظام إلكتروني جديد. اكتب قائمة أسئلة شائعة لموظفي المستودعات والمكاتب، وكثير منهم غير واثقين في التعامل مع البرامج الجديدة. الهدف تخفيف القلق وتقليل الأسئلة المتكرّرة الموجّهة إلى فريق المالية. غطِّ طريقة الدخول، وطريقة تقديم المطالبة، والإيصالات المطلوبة، وجهة التواصل للمساعدة. اكتب ستة أسئلة، وأجب عن كل منها في جملتين أو ثلاث. تجنّب المصطلحات التقنية، ولا تذكر أي حدود للمبالغ لأن فريق المالية سيضيفها.

يقدّم الأمر المحسّن الخلفية والجمهور والغرض والمحتوى والحدود. ثم تراجع نورة كل إجابة مقابل إرشادات فريق المالية قبل مشاركتها.

## خطأ شائع يجب تجنّبه

لا تلصق كل ما لديك وتأمل أن ترتّبه الأداة. فالمواد الطويلة غير المنقّحة تدفن النقاط المهمة، وكثيرًا ما تحمل أسماء أو أرقامًا أو تفاصيل عملاء لا ينبغي أن تخرج من مؤسستك أبدًا. اختر السياق بعناية، ولخّصه بكلماتك حين تستطيع.`,
      takeaways: [
        "قدّم الخلفية والجمهور والغرض في جمل قليلة وواضحة",
        "التحديد يعني التفاصيل المناسبة، لا كل التفاصيل",
        "صِف المواقف من دون بيانات سرّية أو شخصية أو خاصة بالعملاء",
        "اختبر أمرك: هل يستطيع شخص كفء لا يعرفك أن ينجز المهمة من دون أن يسألك؟",
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  'pe-l5': {
    en: {
      intro: "Three parts of a prompt do most of the steering: the role you give the tool, the task you ask for and the objective you want to reach.\n\nGet these three clear and the rest of the prompt has a solid frame to sit in.",
      objectives: [
        "Assign a role that fits the task and the audience",
        "State the task as a clear, single action",
        "Describe the objective and what success looks like",
        "Recognise the limits of what a role can do",
      ],
      body: `## Assigning a role

A role tells the tool which perspective, vocabulary and priorities to use. "Act as a procurement specialist" leads to different questions than "Act as a new employee". Good roles are specific and relevant: "an HR adviser who writes for frontline staff" is more useful than "an expert".

You can also give the tool a role relative to you: "Act as a critical reviewer of my draft" or "Act as a client reading this proposal for the first time".

## Stating the task as an action

The task is what the tool must produce. State it as one clear action with a clear output: "Draft five questions", "Rewrite this paragraph", "Compare these two options in a table". If you need several things, list them as separate steps rather than blending them into one long sentence. The tool handles "First do this, then do that" better than a single tangled request.

## Stating the objective and success criteria

The objective explains why you want the output and how you will judge it. This is often the missing piece. "Draft five questions" is a task. "Draft five questions that help me find out whether the vendor can recover the lost delivery time" is a task with a purpose.

Success criteria make the objective concrete. Useful ones include:

- Who must be able to use the output, and for what
- What it must include or answer
- What a good result would let you do next

## How the three work together

Role sets the viewpoint, task sets the output, and objective sets the direction. When an answer is technically correct but unhelpful, the objective is usually missing. When it uses the wrong level of detail or vocabulary, check the role.

## Worked example

Noura is preparing for a review meeting with a transport vendor whose deliveries have been late for several weeks.

> Weak prompt: Give me questions for a vendor meeting.
> Improved prompt: Act as an experienced procurement specialist. Draft eight questions for a review meeting with a transport vendor whose deliveries to our Kuwait warehouses have been late for several weeks. My objective is to understand the cause of the delays and agree a realistic recovery plan, while keeping a good working relationship. Good questions are open, specific and polite. Group them under three headings: causes, recovery plan, and communication.

The role gives the questions a professional angle, the task sets the number and grouping, and the objective keeps them focused on causes and recovery rather than blame.

## Common mistake to avoid

Do not confuse a role with real expertise. Asking the tool to "act as a lawyer" or "act as an accountant" changes its style, not its reliability. It can still give wrong or outdated information with confidence. For legal, financial, medical or policy questions, treat the answer as a starting point and confirm it with a qualified person or your organisation's official guidance.`,
      takeaways: [
        "A specific, relevant role sets the tool's viewpoint and vocabulary",
        "State the task as one clear action, or as separate steps",
        "An objective with success criteria keeps the output useful",
        "A role changes style, not accuracy, so verify expert-sounding answers",
      ],
    },
    ar: {
      intro: "ثلاثة أجزاء من الأمر تتولّى معظم التوجيه: الدور الذي تعطيه للأداة، والمهمة التي تطلبها، والهدف الذي تريد بلوغه.\n\nحين تتّضح هذه الأجزاء الثلاثة، يجد باقي الأمر إطارًا متينًا يستند إليه.",
      objectives: [
        "تحديد دور يناسب المهمة والجمهور",
        "صياغة المهمة إجراءً واحدًا واضحًا",
        "وصف الهدف وشكل النجاح",
        "إدراك حدود ما يمكن أن يحقّقه الدور",
      ],
      body: `## تحديد الدور

يخبر الدور الأداة بالزاوية والمفردات والأولويات التي تعتمدها. فعبارة "تصرّف كأخصائي مشتريات" تقود إلى أسئلة مختلفة عن عبارة "تصرّف كموظف جديد". والدور الجيد محدّد ومناسب: "مستشار موارد بشرية يكتب لموظفي الخطوط الأمامية" أنفع من "خبير".

ويمكنك أيضًا أن تعطي الأداة دورًا بالنسبة إليك: "تصرّف كمراجع ناقد لمسودتي"، أو "تصرّف كعميل يقرأ هذا العرض لأول مرة".

## صياغة المهمة إجراءً واضحًا

المهمة هي ما يجب أن تنتجه الأداة. صُغها إجراءً واحدًا واضحًا له ناتج واضح: "اكتب خمسة أسئلة"، "أعد صياغة هذه الفقرة"، "قارن بين هذين الخيارين في جدول". وإذا احتجت إلى عدة أمور، فاسردها خطوات منفصلة بدل دمجها في جملة طويلة واحدة. فالأداة تتعامل مع "افعل هذا أولًا، ثم افعل ذاك" أفضل من طلب واحد متشابك.

## صياغة الهدف ومعايير النجاح

يشرح الهدف لماذا تريد النتيجة وكيف ستحكم عليها، وهو كثيرًا ما يكون الجزء الناقص. فعبارة "اكتب خمسة أسئلة" مهمة، أما "اكتب خمسة أسئلة تساعدني على معرفة ما إذا كان المورّد قادرًا على تعويض وقت التسليم الضائع" فمهمة لها غاية.

ومعايير النجاح تجعل الهدف ملموسًا. ومن المعايير المفيدة:

- من يجب أن يستطيع استخدام النتيجة، ولأي غرض
- ما الذي يجب أن تتضمّنه أو تجيب عنه
- ما الذي ستتيح لك النتيجة الجيدة فعله بعد ذلك

## كيف تعمل الأجزاء الثلاثة معًا

الدور يحدّد الزاوية، والمهمة تحدّد الناتج، والهدف يحدّد الاتجاه. فإذا جاءت الإجابة صحيحة شكلًا لكنها غير مفيدة، فالهدف غائب في الغالب. وإذا جاءت بمستوى تفصيل أو مفردات غير مناسبة، فراجع الدور.

## مثال تطبيقي

تستعدّ نورة لاجتماع مراجعة مع مورّد نقل تتأخر شحناته منذ عدة أسابيع.

> أمر ضعيف: أعطني أسئلة لاجتماع مع مورّد.
> أمر محسّن: تصرّف كأخصائي مشتريات ذي خبرة. اكتب ثمانية أسئلة لاجتماع مراجعة مع مورّد نقل تتأخر شحناته إلى مستودعاتنا في الكويت منذ عدة أسابيع. هدفي أن أفهم سبب التأخير وأن نتّفق على خطة واقعية للتعافي، مع الحفاظ على علاقة عمل جيدة. الأسئلة الجيدة مفتوحة ومحدّدة ومهذّبة. صنّفها تحت ثلاثة عناوين: الأسباب، وخطة التعافي، والتواصل.

يمنح الدور الأسئلة زاوية مهنية، وتحدّد المهمة عددها وتصنيفها، ويُبقي الهدف تركيزها على الأسباب والحلول لا على اللوم. وتنجح البنية نفسها إن كتبت الأمر بالإنجليزية.

## خطأ شائع يجب تجنّبه

لا تخلط بين الدور والخبرة الحقيقية. فطلبك من الأداة أن "تتصرّف كمحامٍ" أو "كمحاسب" يغيّر أسلوبها لا موثوقيتها، وقد تقدّم مع ذلك معلومات خاطئة أو قديمة بثقة. وفي الأسئلة القانونية أو المالية أو الطبية أو المتعلقة بالسياسات، تعامل مع الإجابة على أنها نقطة بداية، وتأكّد منها لدى مختص مؤهّل أو من الإرشادات الرسمية لمؤسستك.`,
      takeaways: [
        "الدور المحدّد والمناسب يضبط زاوية الأداة ومفرداتها",
        "صُغ المهمة إجراءً واحدًا واضحًا، أو خطوات منفصلة",
        "الهدف المصحوب بمعايير نجاح يُبقي النتيجة مفيدة",
        "الدور يغيّر الأسلوب لا الدقة، فتحقّق من الإجابات التي تبدو صادرة عن خبير",
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  'pe-l6': {
    en: {
      intro: "The same message can land well or badly depending on how it is said. Tone, length and reading level decide whether your reader feels respected, informed or lost.\n\nIn Gulf workplaces you often write for bilingual teams and mixed audiences, so this lesson also covers language choice and cultural fit. Use the Tone and Audience Worksheet to practise.",
      objectives: [
        "Describe the tone you want in clear, concrete terms",
        "Set length and reading-level limits that suit the reader",
        "Prompt for bilingual Arabic and English audiences",
        "Check AI output for cultural appropriateness in a Gulf workplace",
      ],
      body: `## Choosing a tone

Single words such as "professional" or "friendly" give the tool only a rough idea. Describe the tone with two or three qualities and the relationship: "formal and respectful, as to a senior director", "warm and encouraging, as to a new team member", or "concise and direct, as to busy colleagues who need the facts".

If you have an example of the tone you want, such as a previous announcement, you can describe its style or share it, as long as it contains nothing confidential.

## Length and reading level

Constraints keep the output usable. Set a length that fits the channel: a few lines for a chat message, under 150 words for an email, one page for a briefing. State the reading level by describing the reader: "for staff who are not specialists", "short sentences and common words", or "suitable for readers whose first language is not English".

## Bilingual audiences

Many workplaces in Kuwait communicate in both Arabic and English. Tell the tool which language you need, and whether you want one language, two separate versions or both in the same message. If you want Arabic, say Modern Standard Arabic for formal communication. You can write the prompt itself in either language; the structure works the same way.

AI translation can be fluent yet still miss nuance, titles or terms your organisation uses. A fluent speaker should always review the Arabic and English versions before they go out.

## Cultural fit in Gulf workplaces

Ask the tool to respect local norms, then check that it did. Points to watch:

- Greetings and titles suited to the reader's seniority
- Respectful, accurate references to religious and national occasions
- Humour or idioms that may not translate well
- Dates, working hours and public holidays, which must match official announcements, not the tool's guess

## Worked example

Noura must tell all staff about reduced working hours during Ramadan.

> Weak prompt: Write an announcement about Ramadan hours.
> Improved prompt: Write a staff announcement for a logistics company in Kuwait about working hours during Ramadan. Office hours will be 9:00 to 14:00 and warehouse shifts will follow the schedules shared by supervisors. Tone: warm and respectful, with a suitable Ramadan greeting. Audience: all staff, office and warehouse. Write two versions, one in Modern Standard Arabic and one in English, each under 120 words. Do not add any dates or details I have not given.

The improved prompt sets tone, audience, languages, length and a clear limit on invented details. Noura checks the hours against the official HR notice and asks a colleague who writes formal Arabic to review that version.

## Common mistake to avoid

Do not translate when you should adapt. Asking for a word-for-word translation of an English message often produces Arabic that is correct but stiff or unnatural. Ask for a version written for Arabic-speaking readers with the same meaning, and have it reviewed by a fluent speaker.`,
      takeaways: [
        "Describe tone with concrete qualities and the relationship to the reader",
        "Set length and reading level to fit the channel and the audience",
        "Say which language or languages you need, and have each version reviewed",
        "Check greetings, titles, occasions and dates for cultural and factual fit",
      ],
    },
    ar: {
      intro: "قد تصل الرسالة نفسها بشكل حسن أو سيّئ بحسب طريقة قولها. فالنبرة والطول ومستوى اللغة تحدّد ما إذا كان القارئ يشعر بالاحترام، أو يفهم المقصود، أو يضيع.\n\nوفي بيئات العمل الخليجية تكتب كثيرًا لفرق ثنائية اللغة وجماهير متنوّعة، لذلك يتناول هذا الدرس أيضًا اختيار اللغة والملاءمة الثقافية. استخدم ورقة عمل النبرة والجمهور للتدرّب.",
      objectives: [
        "وصف النبرة المطلوبة بعبارات واضحة وملموسة",
        "تحديد حدود للطول ومستوى اللغة تناسب القارئ",
        "كتابة أوامر لجمهور يقرأ بالعربية والإنجليزية",
        "مراجعة مخرجات الذكاء الاصطناعي من حيث الملاءمة الثقافية في بيئة العمل الخليجية",
      ],
      body: `## اختيار النبرة

كلمات مفردة مثل "مهني" أو "ودود" لا تعطي الأداة إلا فكرة تقريبية. صِف النبرة بصفتين أو ثلاث، وبطبيعة العلاقة مع القارئ: "رسمية ومحترمة، كما تكتب لمدير تنفيذي"، أو "دافئة ومشجّعة، كما تكتب لعضو جديد في الفريق"، أو "موجزة ومباشرة، كما تكتب لزملاء مشغولين يريدون الحقائق".

وإذا كان لديك مثال على النبرة التي تريدها، كإعلان سابق، فيمكنك وصف أسلوبه أو مشاركته، بشرط ألّا يحتوي على شيء سرّي.

## الطول ومستوى اللغة

القيود تُبقي النتيجة قابلة للاستخدام. حدّد طولًا يناسب القناة: بضعة أسطر لرسالة محادثة، وأقل من 150 كلمة لرسالة بريد، وصفحة واحدة لموجز. وحدّد مستوى اللغة بوصف القارئ: "لموظفين غير متخصصين"، أو "جمل قصيرة وكلمات شائعة"، أو "مناسب لقرّاء لغتهم الأولى ليست الإنجليزية".

## الجمهور ثنائي اللغة

كثير من بيئات العمل في الكويت تتواصل بالعربية والإنجليزية معًا. أخبر الأداة باللغة التي تحتاجها، وهل تريد لغة واحدة، أم نسختين منفصلتين، أم اللغتين في رسالة واحدة. وإذا أردت العربية، فاطلب العربية الفصحى للمراسلات الرسمية. ويمكنك كتابة الأمر نفسه بأي من اللغتين، فالبنية تعمل بالطريقة ذاتها.

قد تأتي الترجمة الآلية سلسة لكنها تُغفل دقائق المعنى أو الألقاب أو المصطلحات المعتمدة في مؤسستك. لذلك يجب أن يراجع متحدّث متمكّن النسختين العربية والإنجليزية قبل إرسالهما.

## الملاءمة الثقافية في بيئة العمل الخليجية

اطلب من الأداة مراعاة الأعراف المحلية، ثم تأكّد أنها فعلت. ومن النقاط التي تستحق الانتباه:

- التحيّات والألقاب المناسبة لمكانة القارئ الوظيفية
- الإشارة إلى المناسبات الدينية والوطنية باحترام ودقة
- الدعابة أو التعابير التي قد لا تُنقل جيدًا بين اللغتين
- التواريخ وساعات العمل والعطلات الرسمية، ويجب أن تطابق الإعلانات الرسمية لا تخمين الأداة

## مثال تطبيقي

يجب أن تُبلغ نورة جميع الموظفين بتقليص ساعات العمل خلال شهر رمضان.

> أمر ضعيف: اكتب إعلانًا عن دوام رمضان.
> أمر محسّن: اكتب إعلانًا للموظفين في شركة لوجستية في الكويت عن ساعات العمل خلال شهر رمضان. ساعات المكاتب من 9:00 إلى 14:00، ونوبات المستودعات تتبع الجداول التي يرسلها المشرفون. النبرة: دافئة ومحترمة، مع تهنئة مناسبة بالشهر الكريم. الجمهور: جميع الموظفين في المكاتب والمستودعات. اكتب نسختين، واحدة بالعربية الفصحى وأخرى بالإنجليزية، كل منهما أقل من 120 كلمة. لا تُضف أي تواريخ أو تفاصيل لم أذكرها.

يحدّد الأمر المحسّن النبرة والجمهور واللغتين والطول، ويضع حدًّا واضحًا لاختلاق التفاصيل. ثم تراجع نورة الساعات مقابل التعميم الرسمي لإدارة الموارد البشرية، وتطلب من زميل يُحسن الكتابة بالعربية الفصحى مراجعة النسخة العربية.

## خطأ شائع يجب تجنّبه

لا تترجم حين ينبغي أن تكيّف. فطلب ترجمة حرفية لرسالة إنجليزية يُنتج غالبًا عربية صحيحة لكنها متكلّفة أو غير طبيعية. اطلب نسخة مكتوبة لقرّاء العربية تحمل المعنى نفسه، واجعل متحدّثًا متمكّنًا يراجعها.`,
      takeaways: [
        "صِف النبرة بصفات ملموسة وبطبيعة العلاقة مع القارئ",
        "حدّد الطول ومستوى اللغة بما يناسب القناة والجمهور",
        "اذكر اللغة أو اللغتين المطلوبتين، واجعل كل نسخة تُراجَع",
        "راجع التحيّات والألقاب والمناسبات والتواريخ من حيث الملاءمة الثقافية والدقة",
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  'pe-l7': {
    en: {
      intro: "Email is where many professionals first use AI tools, and where small mistakes are most visible. A good prompt can save you time on drafting, replying and polishing.\n\nThis lesson shows how to use AI help for emails while keeping your voice, your judgement and your reader's trust.",
      objectives: [
        "Prompt for a first draft of a new email",
        "Use AI tools to reply to and polish messages safely",
        "Adjust tone without losing the core message",
        "Review every AI-assisted email before sending it",
      ],
      body: `## Drafting a new email

For a new email, give the tool the essentials: who you are writing to, why, the key facts and what you want the reader to do. The call to action is often forgotten, yet it is what makes an email useful. "Ask them to confirm by Thursday" is clearer than hoping the reader works it out.

If you have rough notes, share them and ask the tool to turn them into an email. Your notes keep the content accurate; the tool handles the structure and wording.

## Replying and polishing

To reply to a message, you can describe it or paste it, but only in a tool your organisation has approved, and only after removing personal details such as names, phone numbers and account references. Use placeholders such as [customer name] instead.

Then tell the tool what your reply must say. Do not ask it to decide your position. Polishing is often the safest and most useful job: you write the draft, and the tool tightens the wording, fixes grammar or makes it clearer. Ask it to keep your meaning and to list what it changed.

## Adjusting tone

Tone requests work best when they are specific. "Make this firmer but still polite" or "make this warmer; the reader is a long-standing partner" gives clear direction. Ask the tool to keep every fact and commitment unchanged, so a change of tone does not change what you promise.

## Worked example

A customer has complained that a shipment arrived four days late. The delay was caused by customs clearance.

> Weak prompt: Reply to this angry customer.
> Improved prompt: I work for a logistics company in Kuwait. Draft a reply to a customer whose shipment arrived four days late because of a delay in customs clearance. Apologise sincerely without blaming the customs authority. Explain the cause in one sentence. Tell them we now confirm customs documents two days earlier on their shipments. Offer a call with their account manager. Use [customer name] and [account manager name] as placeholders. Tone: calm, respectful and warm. Length: under 150 words.

The improved prompt decides the content; the tool only shapes it. Noura checks that the new process really exists before sending, because promising it would commit her company.

## Before you press send

Read every AI-assisted email in full and check:

- Names, dates, figures and attachments are correct
- No placeholder text is left, such as [customer name]
- It promises nothing you cannot deliver
- It sounds like you and suits the relationship
- It contains nothing confidential that should not go to this reader

## Common mistake to avoid

Do not keep asking the tool to make an email "more professional". Each round tends to add length, formality and stock phrases until the message sounds stiff and impersonal. If a draft feels heavy, ask for the opposite: "Make this shorter and plainer, and keep it friendly."`,
      takeaways: [
        "Give the reader, the purpose, the facts and the action you need",
        "Remove personal details and use placeholders before sharing a message",
        "Tone changes should never change facts or commitments",
        "You are responsible for every email you send, so read it fully first",
      ],
    },
    ar: {
      intro: "البريد الإلكتروني هو المكان الذي يستخدم فيه كثير من المهنيين أدوات الذكاء الاصطناعي أول مرة، وهو أيضًا المكان الذي تظهر فيه الأخطاء الصغيرة بوضوح. والأمر الجيد يوفّر عليك وقتًا في الصياغة والردّ والتنقيح.\n\nيوضّح هذا الدرس كيف تستعين بالذكاء الاصطناعي في رسائل البريد مع الحفاظ على أسلوبك وحكمك وثقة قارئك.",
      objectives: [
        "كتابة أمر للحصول على مسودة أولى لرسالة جديدة",
        "استخدام أدوات الذكاء الاصطناعي للردّ على الرسائل وتنقيحها بأمان",
        "تعديل النبرة من دون فقدان جوهر الرسالة",
        "مراجعة كل رسالة كُتبت بمساعدة الذكاء الاصطناعي قبل إرسالها",
      ],
      body: `## صياغة رسالة جديدة

حين تكتب رسالة جديدة، أعطِ الأداة الأساسيات: لمن تكتب، ولماذا، والحقائق الرئيسية، وما الذي تريد من القارئ أن يفعله. فالمطلوب من القارئ كثيرًا ما يُنسى، مع أنه ما يجعل الرسالة مفيدة. وعبارة "اطلب منهم التأكيد قبل يوم الخميس" أوضح من انتظار أن يستنتج القارئ ذلك بنفسه.

وإذا كانت لديك ملاحظات أولية، فشاركها واطلب من الأداة تحويلها إلى رسالة. فملاحظاتك تحفظ دقة المحتوى، والأداة تتولّى البنية والصياغة.

## الردّ والتنقيح

للردّ على رسالة، يمكنك وصفها أو لصقها، لكن فقط في أداة اعتمدتها مؤسستك، وبعد إزالة البيانات الشخصية مثل الأسماء وأرقام الهواتف وأرقام الحسابات. واستخدم بدلًا منها عناصر مؤقتة مثل [اسم العميل].

ثم أخبر الأداة بما يجب أن يقوله ردّك، ولا تطلب منها أن تقرّر موقفك. والتنقيح كثيرًا ما يكون أكثر المهام أمانًا وفائدة: تكتب أنت المسودة، وتشدّ الأداة الصياغة، أو تصحّح القواعد، أو تزيد الوضوح. اطلب منها الحفاظ على معناك، وأن تسرد ما غيّرته.

## تعديل النبرة

تنجح طلبات النبرة أكثر حين تكون محدّدة. فعبارة "اجعلها أكثر حزمًا مع بقائها مهذّبة"، أو "اجعلها أكثر دفئًا، فالقارئ شريك قديم" تعطي توجيهًا واضحًا. واطلب من الأداة أن تُبقي كل الحقائق والالتزامات كما هي، كي لا يغيّر تعديل النبرة ما تَعِد به.

## مثال تطبيقي

اشتكى عميل من أن شحنته وصلت متأخرة أربعة أيام، وكان سبب التأخير التخليص الجمركي.

> أمر ضعيف: ردّ على هذا العميل الغاضب.
> أمر محسّن: أعمل في شركة لوجستية في الكويت. اكتب ردًّا على عميل وصلت شحنته متأخرة أربعة أيام بسبب تأخر في التخليص الجمركي. اعتذر بصدق من دون أن تُلقي اللوم على الجهة الجمركية. اشرح السبب في جملة واحدة. أخبره أننا صرنا نؤكّد المستندات الجمركية لشحناته قبل الموعد بيومين. اعرض عليه مكالمة مع مدير حسابه. استخدم [اسم العميل] و[اسم مدير الحساب] عناصر مؤقتة. النبرة: هادئة ومحترمة ودافئة. الطول: أقل من 150 كلمة.

الأمر المحسّن يحدّد المحتوى، والأداة تشكّله فقط. وتتأكّد نورة قبل الإرسال أن الإجراء الجديد مطبّق فعلًا، لأن الوعد به يُلزم شركتها.

## قبل أن تضغط زر الإرسال

اقرأ كل رسالة كُتبت بمساعدة الذكاء الاصطناعي كاملة، وتحقّق من أن:

- الأسماء والتواريخ والأرقام والمرفقات صحيحة
- لم يبقَ أي عنصر مؤقت مثل [اسم العميل]
- الرسالة لا تَعِد بشيء لا تستطيع تنفيذه
- الرسالة تشبه أسلوبك وتناسب طبيعة العلاقة
- الرسالة لا تحتوي على شيء سرّي لا ينبغي أن يصل إلى هذا القارئ

## خطأ شائع يجب تجنّبه

لا تكرّر طلب جعل الرسالة "أكثر مهنية". فكل جولة تضيف عادةً طولًا ورسمية وعبارات جاهزة، حتى تصبح الرسالة جامدة وباردة. وإذا شعرت أن المسودة ثقيلة، فاطلب العكس: "اجعلها أقصر وأبسط، وأبقِها ودودة."`,
      takeaways: [
        "حدّد القارئ والغرض والحقائق والإجراء المطلوب",
        "أزل البيانات الشخصية واستخدم عناصر مؤقتة قبل مشاركة أي رسالة",
        "تعديل النبرة يجب ألّا يغيّر الحقائق أو الالتزامات أبدًا",
        "أنت مسؤول عن كل رسالة ترسلها، فاقرأها كاملة أولًا",
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  'pe-l8': {
    en: {
      intro: "Summaries, reports and slide outlines take time, and AI tools can speed up the first draft. The risk is that a confident summary can quietly change a figure or add a point that was never in the source.\n\nThis lesson covers how to prompt for these documents and how to check them. The exercise Build a Reusable Workplace Prompt follows it.",
      objectives: [
        "Prompt for accurate summaries of long documents",
        "Generate clear outlines for presentations",
        "Request structured output such as tables and headed sections",
        "Build reusable prompt templates with placeholders",
      ],
      body: `## Summarising long documents

A good summary prompt says who the summary is for, what it is for and how long it should be. "Summarise this" gives you a generic shortening. "Summarise this report for the operations director in five bullet points, focusing on risks and decisions needed" gives you something you can use.

Ask the tool to stay close to the source: "Use only information from the document. If something is unclear, say so rather than guessing." Only share documents your organisation's AI policy allows you to share.

## Outlines for slides

AI tools are useful for a first structure. Give the audience, the time available and the main message, then ask for an outline: slide titles with two or three points each. Keep the number of slides realistic for the time. Treat the outline as a starting point; you know which points your audience cares about most.

## Asking for structured output

Structure makes output easier to read and reuse. Ask for exactly the shape you need: "a table with columns for task, owner, deadline and status", "three headed sections: progress, issues, next steps", or "a one-line summary followed by details". Naming the structure also makes it easier to spot when something is missing.

## Building reusable templates

If you write the same kind of document every week or month, turn your best prompt into a template. Keep the fixed parts, such as role, format and tone, and replace the parts that change with placeholders in square brackets, such as [month] or [key issues]. Save it where your team can find it.

## Worked example

Every month Noura writes a short progress report for her director. She turns her prompt into a template.

> Weak prompt: Summarise this month's project progress.
> Template: Act as a project coordinator at a logistics company. Write a monthly progress report for [audience] covering [project name] for [month]. Use three headed sections: Progress, Issues and risks, Next steps. Under each, write no more than four bullet points. Use only the information below. If anything is missing, write [MISSING] instead of guessing. Keep the tone factual and concise. Information: [paste approved notes here]

The template saves time and keeps reports consistent. The [MISSING] instruction stops the tool from filling gaps with invented content. Before sending, Noura checks every figure and date against her project tracker.

## Common mistake to avoid

Do not trust numbers in a summary without checking them. AI tools can round figures, mix up dates, merge two points into one or add a detail that sounds right but is not in the source. For anything you will share, compare each fact, figure and name in the output with the original document.`,
      takeaways: [
        "Say who a summary is for, why, and how long it should be",
        "Ask for the exact structure you need, such as a table or headed sections",
        "Turn repeated prompts into templates with placeholders in square brackets",
        "Check every fact and figure in a summary against the source",
      ],
    },
    ar: {
      intro: "تستهلك الملخّصات والتقارير ومخططات العروض وقتًا، ويمكن لأدوات الذكاء الاصطناعي أن تسرّع المسودة الأولى. لكن الخطر أن الملخّص الواثق قد يغيّر رقمًا بهدوء أو يضيف نقطة لم ترد في المصدر أصلًا.\n\nيتناول هذا الدرس كيف تكتب أوامر لهذه المستندات وكيف تراجعها. ويليه تمرين ابنِ أمرًا قابلًا لإعادة الاستخدام في العمل.",
      objectives: [
        "كتابة أوامر لتلخيص المستندات الطويلة بدقة",
        "إعداد مخططات واضحة للعروض التقديمية",
        "طلب مخرجات منظّمة مثل الجداول والأقسام ذات العناوين",
        "بناء قوالب أوامر قابلة لإعادة الاستخدام تتضمّن عناصر مؤقتة",
      ],
      body: `## تلخيص المستندات الطويلة

الأمر الجيد للتلخيص يحدّد لمن الملخّص، ولأي غرض، وكم يجب أن يكون طوله. فعبارة "لخّص هذا" تعطيك اختصارًا عامًّا، أما "لخّص هذا التقرير لمدير العمليات في خمس نقاط، مع التركيز على المخاطر والقرارات المطلوبة" فتعطيك شيئًا يمكنك استخدامه.

واطلب من الأداة أن تلتزم بالمصدر: "استخدم المعلومات الواردة في المستند فقط. وإذا كان شيء غير واضح، فقل ذلك بدل التخمين." ولا تشارك إلا المستندات التي تسمح سياسة مؤسستك في استخدام الذكاء الاصطناعي بمشاركتها.

## مخططات العروض التقديمية

أدوات الذكاء الاصطناعي مفيدة في وضع البنية الأولى. حدّد الجمهور، والوقت المتاح، والرسالة الرئيسية، ثم اطلب مخططًا: عناوين الشرائح مع نقطتين أو ثلاث لكل منها. واجعل عدد الشرائح واقعيًّا بالنسبة إلى الوقت. وتعامل مع المخطط على أنه نقطة بداية، فأنت تعرف أي النقاط تهمّ جمهورك أكثر.

## طلب مخرجات منظّمة

البنية تجعل النتيجة أسهل في القراءة وإعادة الاستخدام. اطلب الشكل الذي تحتاجه بالضبط: "جدول بأعمدة للمهمة والمسؤول والموعد النهائي والحالة"، أو "ثلاثة أقسام بعناوين: التقدّم، والمشكلات، والخطوات التالية"، أو "ملخّص في سطر واحد تليه التفاصيل". وتسمية البنية تسهّل أيضًا ملاحظة ما ينقص.

## بناء قوالب قابلة لإعادة الاستخدام

إذا كنت تكتب النوع نفسه من المستندات كل أسبوع أو شهر، فحوّل أفضل أمر لديك إلى قالب. أبقِ الأجزاء الثابتة كالدور والشكل والنبرة، واستبدل الأجزاء المتغيّرة بعناصر مؤقتة بين قوسين مربعين، مثل [الشهر] أو [أبرز المشكلات]. واحفظه حيث يستطيع فريقك الوصول إليه.

## مثال تطبيقي

تكتب نورة كل شهر تقريرًا قصيرًا عن سير العمل لمديرها، فحوّلت أمرها إلى قالب.

> أمر ضعيف: لخّص سير المشروع هذا الشهر.
> القالب: تصرّف كمنسّق مشاريع في شركة لوجستية. اكتب تقريرًا شهريًّا عن سير العمل موجّهًا إلى [الجمهور] عن [اسم المشروع] لشهر [الشهر]. استخدم ثلاثة أقسام بعناوين: التقدّم، والمشكلات والمخاطر، والخطوات التالية. لا تكتب تحت كل قسم أكثر من أربع نقاط. استخدم المعلومات الواردة أدناه فقط، وإذا نقص شيء فاكتب [غير متوفّر] بدل التخمين. اجعل النبرة موضوعية وموجزة. المعلومات: [الصق الملاحظات المسموح بمشاركتها هنا]

يوفّر القالب الوقت ويجعل التقارير متّسقة. وتعليمة [غير متوفّر] تمنع الأداة من ملء الفراغات بمحتوى مختلَق. وقبل الإرسال، تراجع نورة كل رقم وتاريخ مقابل أداة متابعة المشروع لديها. ويصلح القالب نفسه بالعربية أو بالإنجليزية.

## خطأ شائع يجب تجنّبه

لا تثق بالأرقام الواردة في الملخّص من دون التحقّق منها. فأدوات الذكاء الاصطناعي قد تقرّب الأرقام، أو تخلط التواريخ، أو تدمج نقطتين في نقطة واحدة، أو تضيف تفصيلًا يبدو صحيحًا لكنه غير موجود في المصدر. وفي كل ما ستشاركه، قارن كل حقيقة ورقم واسم في النتيجة بالمستند الأصلي.`,
      takeaways: [
        "حدّد لمن الملخّص، ولماذا، وكم يجب أن يكون طوله",
        "اطلب البنية التي تحتاجها بالضبط، مثل جدول أو أقسام بعناوين",
        "حوّل الأوامر المتكرّرة إلى قوالب تتضمّن عناصر مؤقتة بين قوسين مربعين",
        "راجع كل حقيقة ورقم في الملخّص مقابل المصدر",
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  'pe-l9': {
    en: {
      intro: "Even a well-built prompt does not always produce the right answer the first time. Skilled users treat prompting as a short conversation: they look at the result, work out what went wrong and refine.\n\nThis final lesson shows you how to improve output step by step and how to judge it critically before you use it.",
      objectives: [
        "Diagnose why an output missed the mark",
        "Use follow-up prompts to refine a result",
        "Ask the tool to ask you questions before it answers",
        "Evaluate output for accuracy, bias and fit",
      ],
      body: `## Diagnose before you rewrite

When an answer disappoints, name the problem before changing the prompt. Most weak outputs come from a small set of causes:

- Too generic: the prompt lacked context or audience
- Wrong shape: the format or length was not stated
- Wrong tone: the reader or relationship was not described
- Wrong content: a key fact was missing, or the task was unclear
- Invented details: the tool filled a gap you left open

Each cause points to the part of the prompt to fix, so you are not rewriting blindly.

## Refine with follow-up prompts

You rarely need to start again. In the same conversation, give targeted feedback: "Shorter, three bullet points only", "The audience is new staff, so remove the technical terms", "Keep the second paragraph and rewrite the rest". Specific feedback works far better than "try again".

For complex tasks, let the tool ask first: "Before you write anything, ask me up to five questions you need answered to do this well." Its questions often reveal context you forgot to give.

## Compare versions

When you are unsure which approach works best, ask for two or three versions with a clear difference, such as one formal and one warm, or one short and one detailed. Comparing them side by side helps you decide what you actually want, and you can then ask the tool to combine the best parts.

## Evaluate the output critically

Before you use any output, check three things.

- Accuracy: are the facts, figures, names and dates correct? Verify anything important against a reliable source.
- Bias: does it make assumptions about people, roles or groups, or present only one side of an issue?
- Fit: does it suit the audience, purpose, tone and your organisation's standards?

## Worked example

Noura asked for a short training note on the new scanning system for warehouse staff. The first result was long and full of technical terms.

> First prompt: Write a training note on the new scanning system.
> Follow-up prompt: This is too long and too technical. The readers are warehouse staff using the scanners for the first time. Rewrite it as five short steps, each one sentence, using everyday words. Before you rewrite it, ask me any questions you need answered about how the scanner works.

The tool asks which screen staff see after scanning and what to do if a label will not scan. Noura answers, and the second version is short, clear and accurate. She then asks a supervisor to test the steps on the warehouse floor.

## Common mistake to avoid

Do not keep adjusting wording when the real problem is missing information. If the tool does not know a fact, no amount of rephrasing will produce it, and it may simply invent one. When several rounds fail, stop and ask what the tool would need to know, then give it that information.`,
      takeaways: [
        "Name the problem first, then fix the matching part of the prompt",
        "Specific follow-up feedback beats starting again",
        "Letting the tool ask questions often reveals missing context",
        "Check every output for accuracy, bias and fit before you use it",
      ],
    },
    ar: {
      intro: "حتى الأمر المُحكم لا يُنتج دائمًا الإجابة الصحيحة من المرة الأولى. والمستخدمون المتمكّنون يتعاملون مع كتابة الأوامر على أنها حوار قصير: ينظرون في النتيجة، ويحدّدون موضع الخلل، ثم يحسّنون.\n\nيوضّح لك هذا الدرس الأخير كيف تحسّن النتائج خطوة بخطوة، وكيف تقيّمها بعين ناقدة قبل استخدامها.",
      objectives: [
        "تشخيص سبب ابتعاد النتيجة عن المطلوب",
        "استخدام أوامر المتابعة لتحسين النتيجة",
        "مطالبة الأداة بطرح أسئلة عليك قبل أن تجيب",
        "تقييم النتيجة من حيث الدقة والتحيّز والملاءمة",
      ],
      body: `## شخّص قبل أن تعيد الكتابة

حين تخيّب الإجابة ظنّك، سمِّ المشكلة قبل أن تغيّر الأمر. فمعظم النتائج الضعيفة ترجع إلى أسباب محدودة:

- عامة أكثر من اللازم: الأمر يفتقر إلى السياق أو الجمهور
- شكل غير مناسب: لم يُحدَّد الشكل أو الطول
- نبرة غير مناسبة: لم يُوصف القارئ أو طبيعة العلاقة
- محتوى غير صحيح: غابت حقيقة أساسية، أو كانت المهمة غير واضحة
- تفاصيل مختلَقة: ملأت الأداة فراغًا تركته مفتوحًا

كل سبب يدلّك على الجزء الذي يحتاج إلى إصلاح في الأمر، فلا تعيد الكتابة على غير هدى.

## حسّن بأوامر المتابعة

نادرًا ما تحتاج إلى البدء من جديد. في المحادثة نفسها، قدّم ملاحظات محدّدة: "أقصر، ثلاث نقاط فقط"، أو "الجمهور موظفون جدد، فاحذف المصطلحات التقنية"، أو "أبقِ الفقرة الثانية وأعد كتابة الباقي". فالملاحظات المحدّدة تنجح أكثر بكثير من "حاول مرة أخرى".

وفي المهام المعقّدة، دع الأداة تسأل أولًا: "قبل أن تكتب أي شيء، اطرح عليّ حتى خمسة أسئلة تحتاج إلى إجاباتها لتنجز هذا جيدًا." فأسئلتها كثيرًا ما تكشف سياقًا نسيت أن تقدّمه.

## قارن بين النسخ

حين لا تكون متأكدًا من الأسلوب الأنسب، اطلب نسختين أو ثلاثًا بينها فرق واضح، مثل نسخة رسمية وأخرى دافئة، أو نسخة قصيرة وأخرى مفصّلة. فالمقارنة بينها جنبًا إلى جنب تساعدك على تحديد ما تريده فعلًا، ثم يمكنك أن تطلب من الأداة الجمع بين أفضل ما فيها.

## قيّم النتيجة بعين ناقدة

قبل أن تستخدم أي نتيجة، تحقّق من ثلاثة أمور.

- الدقة: هل الحقائق والأرقام والأسماء والتواريخ صحيحة؟ تحقّق من كل ما هو مهم من مصدر موثوق.
- التحيّز: هل تفترض النتيجة أمورًا عن أشخاص أو أدوار أو فئات، أو تعرض جانبًا واحدًا فقط من المسألة؟
- الملاءمة: هل تناسب الجمهور والغرض والنبرة ومعايير مؤسستك؟

## مثال تطبيقي

طلبت نورة مذكّرة تدريبية قصيرة عن نظام المسح الجديد لموظفي المستودعات، فجاءت النتيجة الأولى طويلة ومليئة بالمصطلحات التقنية.

> الأمر الأول: اكتب مذكّرة تدريبية عن نظام المسح الجديد.
> أمر المتابعة: هذه طويلة وتقنية أكثر من اللازم. القرّاء موظفو مستودعات يستخدمون أجهزة المسح لأول مرة. أعد كتابتها في خمس خطوات قصيرة، كل خطوة جملة واحدة، بكلمات من الحياة اليومية. وقبل أن تعيد الكتابة، اطرح عليّ أي أسئلة تحتاجها عن طريقة عمل جهاز المسح.

تسأل الأداة عن الشاشة التي تظهر للموظف بعد المسح، وعمّا يفعله إذا تعذّر مسح الملصق. تجيب نورة، فتأتي النسخة الثانية قصيرة وواضحة ودقيقة. ثم تطلب من أحد المشرفين تجربة الخطوات في أرض المستودع.

## خطأ شائع يجب تجنّبه

لا تواصل تعديل الصياغة حين تكون المشكلة الحقيقية نقصًا في المعلومات. فإذا كانت الأداة لا تعرف حقيقة ما، فلن تُنتجها أي إعادة صياغة، وقد تختلقها ببساطة. وحين تفشل عدة محاولات، توقّف واسأل نفسك ماذا تحتاج الأداة أن تعرف، ثم أعطها تلك المعلومة.`,
      takeaways: [
        "سمِّ المشكلة أولًا، ثم أصلح الجزء المقابل لها في الأمر",
        "الملاحظات المحدّدة في أوامر المتابعة أفضل من البدء من جديد",
        "السماح للأداة بطرح الأسئلة يكشف غالبًا السياق الناقص",
        "راجع كل نتيجة من حيث الدقة والتحيّز والملاءمة قبل استخدامها",
      ],
    },
  },
}
