/**
 * Course 2: Prompt Engineering for Workplace Productivity
 * Knowledge checks (pe-q1, pe-q2, pe-q3), exercises (pe-e1, pe-e2) and the
 * final assessment (pe-final, "Workplace Prompt Challenge").
 * English and Arabic. Arabic options keep the same order; "correct" is shared.
 */

export const quizzes = {
  /* ---------------- Lesson pe-l1: What Is Prompt Engineering? ---------------- */
  'pe-q0': [
    {
      correct: 2,
      en: {
        prompt: "What is a prompt?",
        options: [
          "A setting that controls how quickly an AI tool replies",
          "A piece of code that programs how an AI tool works",
          "The instruction you give an AI tool, which is all it knows about your request",
          "A saved answer that an AI tool repeats every time you ask",
        ],
        explanation:
          "A prompt is whatever you type to the tool, from one line to several paragraphs. The tool treats it as everything it knows about your request.",
      },
      ar: {
        prompt: "ما الأمر؟",
        options: [
          "إعداد يتحكّم في سرعة ردّ أداة الذكاء الاصطناعي",
          "شيفرة برمجية تحدّد طريقة عمل أداة الذكاء الاصطناعي",
          "التعليمات التي تعطيها لأداة الذكاء الاصطناعي، وهي كل ما تعرفه عن طلبك",
          "إجابة محفوظة تكرّرها أداة الذكاء الاصطناعي كلما سألتها",
        ],
        explanation:
          "الأمر هو كل ما تكتبه للأداة، من سطر واحد إلى عدة فقرات. والأداة تعدّه كل ما تعرفه عن طلبك.",
      },
    },
    {
      correct: 0,
      en: {
        prompt:
          "Two colleagues use the same AI tool. One gets generic answers and the other gets answers that fit the task. What is the most likely reason?",
        options: [
          "The second colleague gives clearer and more specific instructions.",
          "The second colleague uses the tool at a quieter time of day.",
          "The first colleague has an older version of the same tool.",
          "The first colleague asks the tool too many questions each day.",
        ],
        explanation:
          "A short, general prompt tends to get a general answer. A specific prompt gives the tool more to work with, so the difference is usually the instruction, not the tool.",
      },
      ar: {
        prompt:
          "يستخدم زميلان أداة الذكاء الاصطناعي نفسها. يحصل أحدهما على إجابات عامة، ويحصل الآخر على إجابات تناسب المهمة. ما السبب الأرجح؟",
        options: [
          "أن الزميل الثاني يعطي تعليمات أوضح وأكثر تحديدًا.",
          "أن الزميل الثاني يستخدم الأداة في وقت أهدأ من اليوم.",
          "أن لدى الزميل الأول نسخة أقدم من الأداة نفسها.",
          "أن الزميل الأول يسأل الأداة أسئلة كثيرة جدًا كل يوم.",
        ],
        explanation:
          "الأمر القصير العام يأتي غالبًا بإجابة عامة. أما الأمر المحدّد فيمنح الأداة ما تعمل عليه، لذا يكون الفرق عادةً في التعليمات لا في الأداة.",
      },
    },
    {
      correct: 3,
      en: {
        prompt: "Which statement about AI tools is true?",
        options: [
          "They check every fact against reliable sources before they answer.",
          "They can read your inbox and project files once you sign in.",
          "They take responsibility for any text you send using their output.",
          "They can state wrong facts or figures with complete confidence.",
        ],
        explanation:
          "AI tools sometimes produce incorrect facts, dates or figures in a confident tone. They only know the context you give them, and you stay accountable for what you use.",
      },
      ar: {
        prompt: "أيّ العبارات التالية صحيحة عن أدوات الذكاء الاصطناعي؟",
        options: [
          "تتحقّق من كل معلومة في مصادر موثوقة قبل أن تجيب.",
          "تستطيع قراءة بريدك وملفات مشروعك بمجرد تسجيل الدخول.",
          "تتحمّل مسؤولية أي نص ترسله اعتمادًا على ما أنتجته.",
          "قد تذكر معلومات أو أرقامًا خاطئة بثقة تامة.",
        ],
        explanation:
          "تُنتج أدوات الذكاء الاصطناعي أحيانًا معلومات أو تواريخ أو أرقامًا خاطئة بنبرة واثقة. وهي لا تعرف إلا السياق الذي تقدّمه لها، وتبقى أنت المسؤول عمّا تستخدمه.",
      },
    },
    {
      correct: 1,
      en: {
        prompt: "You want an AI chat assistant to summarise a report that contains client names. What should you do first?",
        options: [
          "Translate the report into English so the tool understands it better.",
          "Check your organisation's AI policy and keep client data out of unapproved tools.",
          "Shorten the report so the tool can answer more quickly.",
          "Add a line asking the tool to keep the information private.",
        ],
        explanation:
          "Confidential, personal or client data should not go into tools your organisation has not approved. Asking the tool to keep a secret does not protect the data.",
      },
      ar: {
        prompt: "تريد من مساعد محادثة بالذكاء الاصطناعي أن يلخّص تقريرًا فيه أسماء عملاء. ماذا تفعل أولًا؟",
        options: [
          "تترجم التقرير إلى الإنجليزية لتفهمه الأداة بشكل أفضل.",
          "تراجع سياسة جهة عملك للذكاء الاصطناعي وتُبعد بيانات العملاء عن الأدوات غير المعتمدة.",
          "تختصر التقرير لتجيب الأداة بسرعة أكبر.",
          "تضيف سطرًا تطلب فيه من الأداة الحفاظ على سرية المعلومات.",
        ],
        explanation:
          "لا ينبغي إدخال البيانات السرية أو الشخصية أو بيانات العملاء في أدوات لم تعتمدها جهة عملك. وطلب السرية من الأداة لا يحمي البيانات.",
      },
    },
  ],

  /* ---------------- Lesson pe-l2: Why Word Choice Matters ---------------- */
  'pe-q1': [
    {
      correct: 2,
      en: {
        prompt:
          "You want an AI chat assistant to cut a long email down to about 150 words without losing any dates. Which instruction is the most precise?",
        options: [
          "Rewrite this email in a better way for the reader.",
          "Edit this email and make it shorter if you can.",
          "Shorten this email to about 150 words and keep every date and deadline.",
          "Improve this email and make it clear and concise.",
        ],
        explanation:
          "'Shorten' names the exact action, 'about 150 words' sets a measurable target, and 'keep every date' says what must stay. Broad verbs such as improve, edit or rewrite leave the AI to guess what you want.",
      },
      ar: {
        prompt:
          "تريد من مساعد محادثة يعمل بالذكاء الاصطناعي أن يختصر رسالة بريد طويلة إلى نحو 150 كلمة دون أن يحذف أي تاريخ. أيّ تعليمات هي الأدق؟",
        options: [
          "أعد كتابة هذه الرسالة بطريقة أفضل للقارئ.",
          "عدّل هذه الرسالة واجعلها أقصر إن أمكن.",
          "اختصر هذه الرسالة إلى نحو 150 كلمة واحتفظ بكل التواريخ والمواعيد النهائية.",
          "حسّن هذه الرسالة واجعلها واضحة وموجزة.",
        ],
        explanation:
          "كلمة «اختصر» تحدّد الفعل المطلوب بدقة، و«نحو 150 كلمة» هدف يمكن قياسه، و«احتفظ بكل التواريخ» توضّح ما يجب أن يبقى. أما الأفعال العامة مثل «حسّن» أو «عدّل» أو «أعد كتابة» فتترك الذكاء الاصطناعي يخمّن ما تريده.",
      },
    },
    {
      correct: 0,
      en: {
        prompt:
          "A colleague types: 'Write something about the new policy for staff.' What is the main problem with this prompt?",
        options: [
          "It is vague: 'something' and 'the new policy' leave the type of text and the topic unclear.",
          "It does not start with 'please', so the AI will give a less helpful answer.",
          "It is too short, and a longer prompt always produces a better result.",
          "It needs strong adjectives such as 'excellent' and 'engaging' to raise the quality.",
        ],
        explanation:
          "The AI only knows what you tell it. 'Something' does not say whether you want an email, a notice or a summary, and 'the new policy' does not say which policy or what it contains.",
      },
      ar: {
        prompt:
          "كتب زميل: «اكتب شيئًا عن السياسة الجديدة للموظفين». ما المشكلة الأساسية في هذا الأمر؟",
        options: [
          "إنه غامض: كلمتا «شيئًا» و«السياسة الجديدة» لا توضّحان نوع النص ولا موضوعه.",
          "لا يبدأ بكلمة «من فضلك»، لذا سيقدّم الذكاء الاصطناعي إجابة أقل فائدة.",
          "إنه قصير جدًا، والأمر الأطول يعطي دائمًا نتيجة أفضل.",
          "يحتاج إلى صفات قوية مثل «ممتاز» و«جذّاب» لرفع جودة النتيجة.",
        ],
        explanation:
          "لا يعرف الذكاء الاصطناعي إلا ما تخبره به. كلمة «شيئًا» لا تحدّد إن كنت تريد رسالة بريد أو إعلانًا أو ملخّصًا، و«السياسة الجديدة» لا تحدّد أيّ سياسة ولا مضمونها.",
      },
    },
    {
      correct: 3,
      en: {
        prompt:
          "Which instruction follows the advice to say what to do, not only what not to do?",
        options: [
          "Do not be too formal, and do not write too much.",
          "Avoid jargon and do not make it boring for readers.",
          "Do not use long sentences or any difficult words.",
          "Use plain, friendly language and keep it under 120 words.",
        ],
        explanation:
          "A positive instruction gives the AI a clear target: plain, friendly language and a word limit. A list of things to avoid tells it what is wrong but not what good looks like.",
      },
      ar: {
        prompt: "أيّ تعليمات تتبع النصيحة بأن تقول ما يجب فعله، لا ما يجب تجنّبه فقط؟",
        options: [
          "لا تكن رسميًا أكثر من اللازم، ولا تكتب كثيرًا.",
          "تجنّب المصطلحات المتخصصة ولا تجعل النص مملًّا للقرّاء.",
          "لا تستخدم جملًا طويلة ولا أي كلمات صعبة.",
          "استخدم لغة بسيطة وودودة، واجعل النص أقل من 120 كلمة.",
        ],
        explanation:
          "التعليمات الإيجابية تعطي الذكاء الاصطناعي هدفًا واضحًا: لغة بسيطة وودودة وحدًّا لعدد الكلمات. أما قائمة المحظورات فتخبره بما هو خطأ دون أن توضّح شكل النتيجة الجيدة.",
      },
    },
    {
      correct: 1,
      en: {
        prompt:
          "You ask for 'a short summary of the meeting'. Why can the word 'short' cause a problem?",
        options: [
          "Because an AI chat assistant is not able to summarise meetings.",
          "Because 'short' can mean one line or one page; 'five bullet points' removes the guess.",
          "Because summaries should always be long so that nothing important is lost.",
          "Because the word 'short' makes the AI ignore the rest of the prompt.",
        ],
        explanation:
          "Words like short, brief or detailed mean different things to different readers. A specific number or format, such as five bullet points, tells the AI exactly what you expect.",
      },
      ar: {
        prompt: "طلبت «ملخّصًا قصيرًا للاجتماع». لماذا قد تسبّب كلمة «قصير» مشكلة؟",
        options: [
          "لأن مساعد المحادثة الذي يعمل بالذكاء الاصطناعي لا يستطيع تلخيص الاجتماعات.",
          "لأن «قصير» قد تعني سطرًا واحدًا أو صفحة كاملة، أما «خمس نقاط» فلا تترك مجالًا للتخمين.",
          "لأن الملخّصات يجب أن تكون طويلة دائمًا حتى لا يضيع أي شيء مهم.",
          "لأن كلمة «قصير» تجعل الذكاء الاصطناعي يتجاهل بقية الأمر.",
        ],
        explanation:
          "كلمات مثل «قصير» أو «موجز» أو «مفصّل» يفهمها كل قارئ بطريقة مختلفة. أما الرقم أو الشكل المحدد، مثل خمس نقاط، فيوضّح للذكاء الاصطناعي ما تتوقعه بالضبط.",
      },
    },
  ],

  /* ---------------- Lesson pe-l5: Role, Task and Objective ---------------- */
  'pe-q2': [
    {
      correct: 1,
      en: {
        prompt:
          "What does giving the AI a role, such as 'You are an experienced HR officer', mainly do?",
        options: [
          "It gives the AI real HR qualifications, so its answers are guaranteed to be correct.",
          "It sets the perspective, vocabulary and level of expertise the answer should reflect.",
          "It replaces the need to describe the task, because the role already implies it.",
          "It lets the AI open your company's HR files and policies to answer accurately.",
        ],
        explanation:
          "A role shapes how the AI writes: the viewpoint, the words it chooses and the level of detail. It does not make the answer automatically correct, and you still need to state the task.",
      },
      ar: {
        prompt: "ما الفائدة الأساسية من إعطاء الذكاء الاصطناعي دورًا، مثل «أنت موظف موارد بشرية متمرّس»؟",
        options: [
          "يمنح الذكاء الاصطناعي مؤهلات حقيقية في الموارد البشرية، فتصبح إجاباته صحيحة بالضرورة.",
          "يحدّد زاوية النظر والمفردات ومستوى الخبرة التي يجب أن تظهر في الإجابة.",
          "يغني عن وصف المهمة، لأن الدور يدلّ عليها تلقائيًا.",
          "يتيح للذكاء الاصطناعي فتح ملفات الموارد البشرية وسياسات شركتك ليجيب بدقة.",
        ],
        explanation:
          "الدور يشكّل طريقة الكتابة: زاوية النظر والكلمات المختارة ومستوى التفصيل. لكنه لا يجعل الإجابة صحيحة تلقائيًا، وما زلت بحاجة إلى ذكر المهمة.",
      },
    },
    {
      correct: 3,
      en: {
        prompt: "Which line states the task as a clear action?",
        options: [
          "I have been thinking about our onboarding process for new hires lately.",
          "Onboarding for new members of the sales team in our Kuwait office.",
          "Something to help us with onboarding new staff would be really useful.",
          "Create a one-week onboarding checklist for new members of the sales team.",
        ],
        explanation:
          "A clear task starts with an action verb (create) and names the output (a one-week checklist) and who it is for. The other lines describe a topic or a wish, not something the AI should produce.",
      },
      ar: {
        prompt: "أيّ سطر يعبّر عن المهمة في صورة فعل واضح؟",
        options: [
          "كنت أفكر مؤخرًا في طريقة استقبال الموظفين الجدد وتهيئتهم.",
          "تهيئة الأعضاء الجدد في فريق المبيعات بمكتبنا في الكويت.",
          "سيكون مفيدًا جدًا لو وجدنا شيئًا يساعدنا في تهيئة الموظفين الجدد.",
          "أعدّ قائمة مهام لأسبوع التهيئة الأول للأعضاء الجدد في فريق المبيعات.",
        ],
        explanation:
          "المهمة الواضحة تبدأ بفعل (أعدّ) وتحدّد الناتج (قائمة مهام لأسبوع واحد) والجهة المستفيدة منه. أما الأسطر الأخرى فتصف موضوعًا أو أمنية، لا شيئًا محددًا يُطلب من الذكاء الاصطناعي إنتاجه.",
      },
    },
    {
      correct: 0,
      en: {
        prompt: "Which prompt includes an objective, not only a task?",
        options: [
          "Draft a reminder email for Thursday's training. Goal: staff register before Wednesday, so put the date and sign-up link at the top.",
          "Draft a reminder email for Thursday's training. Make it professional and well written, and check the spelling carefully.",
          "You are a communications officer. Draft a reminder email to all staff about the training session on Thursday.",
          "Draft a reminder email for Thursday's training. Write it in English and keep it to one short paragraph.",
        ],
        explanation:
          "The objective says what success looks like (staff register before Wednesday) and why the layout matters. The other prompts add a role, quality words or constraints, but none says what the email must achieve.",
      },
      ar: {
        prompt: "أيّ أمر يتضمّن هدفًا، لا مهمة فقط؟",
        options: [
          "اكتب مسودة رسالة تذكير بتدريب يوم الخميس. الهدف: أن يسجّل الموظفون قبل الأربعاء، لذا ضع التاريخ ورابط التسجيل في الأعلى.",
          "اكتب مسودة رسالة تذكير بتدريب يوم الخميس. اجعلها مهنية ومكتوبة جيدًا، وراجع الإملاء بعناية.",
          "أنت مسؤول اتصال مؤسسي. اكتب مسودة رسالة تذكير لجميع الموظفين بالجلسة التدريبية يوم الخميس.",
          "اكتب مسودة رسالة تذكير بتدريب يوم الخميس. اكتبها بالإنجليزية واجعلها فقرة واحدة قصيرة.",
        ],
        explanation:
          "الهدف يوضّح شكل النجاح (أن يسجّل الموظفون قبل الأربعاء) وسبب أهمية ترتيب الرسالة. أما الأوامر الأخرى فتضيف دورًا أو كلمات عن الجودة أو قيودًا، لكن لا يذكر أيّ منها ما يجب أن تحققه الرسالة.",
      },
    },
    {
      correct: 2,
      en: {
        prompt:
          "A manager writes: 'You are a finance analyst. Summarise this budget report.' What would improve this prompt the most?",
        options: [
          "Changing the role to 'a world-class genius analyst' to raise the quality of the answer.",
          "Adding 'please' and 'thank you' so the tone of the summary comes out friendlier.",
          "Adding the objective, such as 'so the board can decide which costs to cut', and a format.",
          "Removing the role, because roles tend to confuse an AI chat assistant.",
        ],
        explanation:
          "The prompt has a role and a task but no goal. Saying who the summary is for and what decision it supports tells the AI what to focus on, and a format makes the result easy to use.",
      },
      ar: {
        prompt:
          "كتب مدير: «أنت محلّل مالي. لخّص تقرير الميزانية هذا». ما الذي يحسّن هذا الأمر أكثر من غيره؟",
        options: [
          "تغيير الدور إلى «محلّل عبقري عالمي المستوى» لرفع جودة الإجابة.",
          "إضافة «من فضلك» و«شكرًا» حتى تأتي نبرة الملخّص أكثر ودًّا.",
          "إضافة الهدف، مثل «ليقرّر مجلس الإدارة أيّ التكاليف يخفّض»، مع تحديد الشكل.",
          "حذف الدور، لأن الأدوار تربك مساعد المحادثة الذي يعمل بالذكاء الاصطناعي عادة.",
        ],
        explanation:
          "في الأمر دور ومهمة، لكن لا هدف فيه. حين توضّح لمن الملخّص وأيّ قرار سيدعمه، يعرف الذكاء الاصطناعي على ماذا يركّز، والشكل المحدد يجعل النتيجة سهلة الاستخدام.",
      },
    },
  ],

  /* ---------------- Lesson pe-l9: Improving and Iterating Prompts ---------------- */
  'pe-q3': [
    {
      correct: 3,
      en: {
        prompt:
          "The AI's first draft of a client update is accurate but too formal for your audience. What is the best next step?",
        options: [
          "Open a new chat and paste exactly the same prompt, hoping for a different result.",
          "Accept the draft as it is, since the AI knows the right tone better than you do.",
          "Reply 'Wrong, try again' so the AI understands that the draft was not good.",
          "Follow up: 'Keep the content, but make the tone warmer and more conversational.'",
        ],
        explanation:
          "A good follow-up keeps what works and names exactly what to change. Repeating the same prompt or saying only 'wrong' gives the AI nothing new to work with.",
      },
      ar: {
        prompt:
          "جاءت المسودة الأولى لتحديث موجّه إلى عميل دقيقة، لكنها رسمية أكثر مما يناسب جمهورك. ما أفضل خطوة تالية؟",
        options: [
          "افتح محادثة جديدة والصق الأمر نفسه تمامًا، على أمل الحصول على نتيجة مختلفة.",
          "اقبل المسودة كما هي، فالذكاء الاصطناعي يعرف النبرة المناسبة أفضل منك.",
          "اكتب «خطأ، حاول مرة أخرى» حتى يفهم الذكاء الاصطناعي أن المسودة لم تكن جيدة.",
          "أرسل متابعة: «احتفظ بالمحتوى، لكن اجعل النبرة أكثر دفئًا وأقرب إلى الحديث».",
        ],
        explanation:
          "المتابعة الجيدة تحتفظ بما ينجح وتحدّد بدقة ما يجب تغييره. أما تكرار الأمر نفسه أو الاكتفاء بكلمة «خطأ» فلا يعطي الذكاء الاصطناعي أي معلومة جديدة يبني عليها.",
      },
    },
    {
      correct: 1,
      en: {
        prompt: "Why ask the AI to ask you clarifying questions before it starts?",
        options: [
          "It makes the AI work faster, because it can skip the first draft entirely.",
          "It brings out missing details, such as audience, purpose and limits, before the AI guesses.",
          "It proves the AI has understood, so you no longer need to check the output.",
          "It is required, because an AI chat assistant cannot answer without asking first.",
        ],
        explanation:
          "When the AI asks what it needs to know, gaps in your prompt become visible and you can fill them. You still need to review the final output.",
      },
      ar: {
        prompt: "لماذا تطلب من الذكاء الاصطناعي أن يطرح عليك أسئلة توضيحية قبل أن يبدأ؟",
        options: [
          "لأن ذلك يجعله يعمل أسرع، إذ يستطيع تجاوز المسودة الأولى بالكامل.",
          "لأن ذلك يكشف التفاصيل الناقصة، مثل الجمهور والغرض والقيود، قبل أن يلجأ إلى التخمين.",
          "لأن ذلك يثبت أنه فهم المطلوب، فلا تعود بحاجة إلى مراجعة النتيجة.",
          "لأن ذلك إلزامي، فمساعد المحادثة الذي يعمل بالذكاء الاصطناعي لا يجيب دون أن يسأل أولًا.",
        ],
        explanation:
          "حين يسأل الذكاء الاصطناعي عمّا يحتاج إلى معرفته، تظهر الثغرات في أمرك فتستطيع سدّها. ومع ذلك تبقى مراجعة النتيجة النهائية مسؤوليتك.",
      },
    },
    {
      correct: 2,
      en: {
        prompt:
          "A summary from the AI lists a deadline that does not appear anywhere in your source document. What should you do?",
        options: [
          "Keep it, since the AI probably found the date in another reliable place.",
          "Remove the source document and ask the AI to write the summary from memory.",
          "Check the source, correct or remove the date, and tell the AI to use only the document.",
          "Leave it in, since small errors in an internal summary rarely matter at work.",
        ],
        explanation:
          "An AI can produce details that sound right but are not in your material. Check every fact against the source, fix it, and add an instruction that limits the AI to the document you provided.",
      },
      ar: {
        prompt:
          "ذكر ملخّص أعدّه الذكاء الاصطناعي موعدًا نهائيًا لا يرد في أي مكان من المستند الأصلي. ماذا تفعل؟",
        options: [
          "تبقيه، فالأرجح أن الذكاء الاصطناعي وجد التاريخ في مصدر آخر موثوق.",
          "تحذف المستند الأصلي وتطلب من الذكاء الاصطناعي كتابة الملخّص من ذاكرته.",
          "تراجع المصدر، وتصحّح التاريخ أو تحذفه، وتطلب من الذكاء الاصطناعي الاعتماد على المستند وحده.",
          "تتركه كما هو، فالأخطاء الصغيرة في ملخّص داخلي نادرًا ما تهمّ في العمل.",
        ],
        explanation:
          "قد يقدّم الذكاء الاصطناعي تفاصيل تبدو صحيحة وهي غير موجودة في مادتك. راجع كل معلومة مقابل المصدر، وصحّحها، وأضف تعليمات تُلزمه بالمستند الذي قدّمته.",
      },
    },
    {
      correct: 0,
      en: {
        prompt: "You have two versions of a prompt for the same task. What is the most useful way to compare them?",
        options: [
          "Run both on the same task and judge the outputs against the same criteria: accuracy, fit and tone.",
          "Choose the longer prompt, because more words always lead to a better and fuller result.",
          "Choose the prompt you wrote most recently, because it reflects your latest thinking.",
          "Choose the version whose output sounds most confident, because confidence signals accuracy.",
        ],
        explanation:
          "A fair comparison uses the same task and the same yardstick. Length, recency and a confident tone do not tell you whether an output is accurate or fits its readers.",
      },
      ar: {
        prompt: "لديك صيغتان لأمر واحد للمهمة نفسها. ما أفيد طريقة للمقارنة بينهما؟",
        options: [
          "جرّب الصيغتين على المهمة نفسها وقيّم النتيجتين بالمعايير نفسها: الدقة والملاءمة والنبرة.",
          "اختر الأمر الأطول، لأن كثرة الكلمات تؤدي دائمًا إلى نتيجة أفضل وأشمل.",
          "اختر الأمر الذي كتبته أخيرًا، لأنه يعكس أحدث أفكارك.",
          "اختر الصيغة التي تبدو نتيجتها أكثر ثقة، لأن الثقة دليل على الدقة.",
        ],
        explanation:
          "المقارنة العادلة تستخدم المهمة نفسها والمقياس نفسه. أما الطول أو حداثة الكتابة أو النبرة الواثقة فلا تخبرك إن كانت النتيجة دقيقة أو مناسبة لقرّائها.",
      },
    },
  ],
}

export const exercises = {
  /* ---------------- Lesson pe-l1: Rewrite a Vague Request ---------------- */
  'pe-e0': {
    en: {
      scenario:
        "You are an HR coordinator at a family-owned trading company in Kuwait. Office hours change during Ramadan, and you need to tell all staff by email. Your first prompt to an AI chat assistant was:\n\n'Write an email about Ramadan hours.'\n\nThe facts you are allowed to share (invented for practice):\n\n- Office hours during Ramadan: 9:00 to 14:00, Sunday to Thursday.\n- The customer service desk stays open until 15:00, with staff taking turns.\n- Staff agree their turn with their line manager by the end of this week.\n- Normal hours return after Eid.",
      task:
        "Rewrite the prompt so the tool can produce an email you could actually use. Include who you are, who the email is for, the facts, the tone, the length and the format. Then write two or three sentences on what you would check in the tool's answer before sending it.",
      modelAnswer:
        "Improved prompt:\n\nI am an HR coordinator at a family-owned trading company in Kuwait. Write a short email to all staff announcing our office hours during Ramadan. The facts: office hours will be 9:00 to 14:00, Sunday to Thursday. The customer service desk will stay open until 15:00, with staff taking turns. Staff should agree their turn with their line manager by the end of this week. Normal hours return after Eid. Start with a brief, warm Ramadan greeting and keep a professional tone. Keep it under 120 words, put the hours in a short list, and end by saying that questions can go to the HR team.\n\nBefore sending:\n\nI would check that every time and deadline matches the facts exactly, and that the tool has not added details I did not give, such as dates or exceptions. I would also make sure the greeting and tone suit our staff, then edit the text so it reads as my own.",
      keyPoints: [
        "Says who is writing and for which organisation.",
        "Names the audience: all staff.",
        "Gives every fact in the prompt instead of leaving the tool to guess.",
        "Sets the tone, the length and the format.",
        "Shares only information the company allows, with no personal data.",
        "Plans to check the facts and remove invented details before sending.",
      ],
    },
    ar: {
      scenario:
        "تعمل منسّقًا للموارد البشرية في شركة تجارية عائلية في الكويت. تتغيّر ساعات الدوام في رمضان، وعليك إبلاغ جميع الموظفين بالبريد الإلكتروني. كان أمرك الأول لمساعد المحادثة بالذكاء الاصطناعي:\n\n«اكتب رسالة عن دوام رمضان.»\n\nالمعلومات المسموح لك بمشاركتها (مُختلَقة لأغراض التدريب):\n\n- ساعات الدوام في رمضان: من 9:00 إلى 14:00، من الأحد إلى الخميس.\n- يبقى مكتب خدمة العملاء مفتوحًا حتى 15:00، ويتناوب عليه الموظفون.\n- يتفق كل موظف على دوره مع مديره المباشر قبل نهاية هذا الأسبوع.\n- يعود الدوام المعتاد بعد العيد.",
      task:
        "أعد كتابة الأمر بحيث تكتب الأداة رسالة يمكنك استخدامها فعلًا. اذكر من أنت، ولمن الرسالة، والمعلومات، والنبرة، والطول، والشكل. ثم اكتب جملتين أو ثلاثًا عمّا ستراجعه في إجابة الأداة قبل الإرسال.",
      modelAnswer:
        "الأمر المحسَّن:\n\nأنا منسّق موارد بشرية في شركة تجارية عائلية في الكويت. اكتب رسالة بريد إلكتروني قصيرة لجميع الموظفين تعلن ساعات الدوام في رمضان. المعلومات: ساعات الدوام من 9:00 إلى 14:00، من الأحد إلى الخميس. يبقى مكتب خدمة العملاء مفتوحًا حتى 15:00، ويتناوب عليه الموظفون. على كل موظف أن يتفق على دوره مع مديره المباشر قبل نهاية هذا الأسبوع. يعود الدوام المعتاد بعد العيد. ابدأ بتهنئة رمضانية قصيرة ودافئة، وحافظ على نبرة مهنية. اجعل الرسالة أقل من 120 كلمة، وضع الساعات في قائمة قصيرة، واختم بأن الأسئلة تُوجَّه إلى فريق الموارد البشرية.\n\nقبل الإرسال:\n\nسأتأكّد من أن كل وقت وموعد يطابق المعلومات تمامًا، وأن الأداة لم تُضف تفاصيل لم أذكرها مثل تواريخ أو استثناءات. وسأتأكّد كذلك من أن التهنئة والنبرة تناسبان موظفينا، ثم أعدّل النص ليعبّر عني.",
      keyPoints: [
        "يذكر من يكتب ولأي جهة.",
        "يحدّد الجمهور: جميع الموظفين.",
        "يقدّم كل المعلومات في الأمر بدل أن يترك الأداة تخمّن.",
        "يحدّد النبرة والطول والشكل.",
        "يشارك فقط ما تسمح به الشركة، دون بيانات شخصية.",
        "يخطّط لمراجعة المعلومات وحذف التفاصيل المُختلَقة قبل الإرسال.",
      ],
    },
  },

  /* ---------------- Lesson pe-l4: Improve This Prompt ---------------- */
  'pe-e1': {
    en: {
      scenario:
        "You are an administrative officer at an engineering consultancy in Kuwait City. Your manager has organised a half-day workshop on working safely in the summer heat. It runs next Tuesday from 9:00 to 12:30 in the main meeting room. Places are limited, so staff must register through the HR form by Sunday.\n\nThe invitation goes to two groups: site engineers, who mostly read messages on their phones between site visits, and office staff. Some colleagues prefer Arabic, others English. Your manager wants people to attend because they see the value, not because they feel forced, and asks you to keep the message free of technical jargon.\n\nA colleague has already tried an AI chat assistant with this prompt:\n\n- Write an email about the safety workshop.\n\nThe result was a long, generic email with no date, no time and no mention of registration.",
      task:
        "Rewrite the weak prompt so that it gives the AI the background, the audience, the purpose, and what to include and what to avoid. Then explain, in two or three sentences, the most important changes you made.",
      modelAnswer:
        "Here is one strong version of the prompt:\n\nYou are an internal communications officer at an engineering consultancy in Kuwait. Write an invitation email to staff for a half-day workshop on working safely in the summer heat.\n\nBackground: the workshop is next Tuesday, 9:00 to 12:30, in the main meeting room. Places are limited. Staff must register through the HR form by Sunday.\n\nAudience: site engineers who read on their phones between site visits, and office staff. Some prefer Arabic, some English.\n\nPurpose: encourage people to register because they see the benefit to their own health and safety.\n\nInclude: a clear subject line; the date, time, place and registration deadline near the top; one or two sentences on why the topic matters in summer.\n\nAvoid: technical jargon, alarming language and long paragraphs. Keep the email under 120 words, then give the same message in Arabic.\n\nWhy these changes help:\n\n- The role and the task tell the AI what kind of writer to be and exactly what to produce.\n- The background gives facts the AI could not know, so it does not invent a date or forget registration.\n- Naming the audience explains the phone-friendly length and the need for both languages.\n- The purpose shifts the tone from an order to an invitation.\n- The include and avoid lists turn your manager's wishes into clear instructions.\n\nBefore sending, check the draft against the real details, and ask a colleague whose first language is Arabic to review the Arabic version.",
      keyPoints: [
        "Give the background facts the AI cannot know: date, time, place and deadline.",
        "Name the audience and what they need: short enough for a phone, in Arabic and English.",
        "State the purpose so the tone fits: invite people, do not order them.",
        "Say what to include and what to avoid in specific terms.",
        "Set a length and a layout, such as a subject line with the key details first.",
        "Check the draft against the real details before it is sent.",
      ],
    },
    ar: {
      scenario:
        "تعمل موظفًا إداريًا في مكتب استشارات هندسية في مدينة الكويت. نظّم مديرك ورشة عمل لنصف يوم عن العمل بأمان في حرّ الصيف، تُعقد يوم الثلاثاء المقبل من 9:00 إلى 12:30 في قاعة الاجتماعات الرئيسية. المقاعد محدودة، لذا يجب على الموظفين التسجيل عبر نموذج الموارد البشرية قبل يوم الأحد.\n\nالدعوة موجّهة إلى فئتين: مهندسو المواقع الذين يقرؤون الرسائل غالبًا على هواتفهم بين زيارات المواقع، وموظفو المكتب. بعض الزملاء يفضّلون العربية وبعضهم الإنجليزية. يريد مديرك أن يحضر الناس لأنهم يرون الفائدة، لا لأنهم مجبرون، ويطلب منك أن تخلو الرسالة من المصطلحات التقنية.\n\nجرّب أحد زملائك مساعد محادثة يعمل بالذكاء الاصطناعي بهذا الأمر:\n\n- اكتب رسالة بريد إلكتروني عن ورشة السلامة.\n\nفجاءت النتيجة رسالة طويلة وعامة، بلا تاريخ ولا وقت ولا أي إشارة إلى التسجيل.",
      task:
        "أعد كتابة الأمر الضعيف بحيث يقدّم للذكاء الاصطناعي الخلفية والجمهور والغرض، وما يجب تضمينه وما يجب تجنّبه. ثم اشرح في جملتين أو ثلاث أهم التغييرات التي أجريتها.",
      modelAnswer:
        "إليك صيغة قوية للأمر:\n\nأنت مسؤول اتصال داخلي في مكتب استشارات هندسية في الكويت. اكتب رسالة بريد إلكتروني تدعو فيها الموظفين إلى ورشة عمل لنصف يوم عن العمل بأمان في حرّ الصيف.\n\nالخلفية: الورشة يوم الثلاثاء المقبل من 9:00 إلى 12:30 في قاعة الاجتماعات الرئيسية. المقاعد محدودة، والتسجيل عبر نموذج الموارد البشرية قبل يوم الأحد.\n\nالجمهور: مهندسو المواقع الذين يقرؤون على هواتفهم بين زيارات المواقع، وموظفو المكتب. بعضهم يفضّل العربية وبعضهم الإنجليزية.\n\nالغرض: تشجيع الموظفين على التسجيل لأنهم يرون فائدة الورشة لصحتهم وسلامتهم.\n\nضمّن الرسالة: عنوانًا واضحًا، والتاريخ والوقت والمكان وموعد التسجيل في أعلاها، وجملة أو جملتين عن أهمية الموضوع في الصيف.\n\nتجنّب: المصطلحات التقنية، واللغة المثيرة للقلق، والفقرات الطويلة. اجعل الرسالة أقل من 120 كلمة، ثم قدّم الرسالة نفسها بالإنجليزية.\n\nلماذا تساعد هذه التغييرات:\n\n- الدور والمهمة يحدّدان نوع الكاتب المطلوب وما يجب إنتاجه بالضبط.\n- الخلفية تقدّم حقائق لا يعرفها الذكاء الاصطناعي، فلا يخترع تاريخًا ولا ينسى التسجيل.\n- تحديد الجمهور يفسّر الحاجة إلى رسالة قصيرة تناسب الهاتف وبلغتين.\n- الغرض ينقل النبرة من الأمر إلى الدعوة.\n- قائمتا «ضمّن» و«تجنّب» تحوّلان رغبات مديرك إلى تعليمات واضحة.\n\nقبل الإرسال، راجع المسودة مقابل التفاصيل الحقيقية، واطلب من زميل يتقن الإنجليزية مراجعة النسخة الإنجليزية.",
      keyPoints: [
        "قدّم حقائق الخلفية التي لا يعرفها الذكاء الاصطناعي: التاريخ والوقت والمكان والموعد النهائي.",
        "حدّد الجمهور واحتياجاته: رسالة قصيرة تناسب الهاتف، بالعربية والإنجليزية.",
        "اذكر الغرض لتأتي النبرة مناسبة: ادعُ الناس ولا تأمرهم.",
        "حدّد ما يجب تضمينه وما يجب تجنّبه بعبارات واضحة.",
        "حدّد الطول والترتيب، مثل عنوان واضح تليه التفاصيل الأساسية أولًا.",
        "راجع المسودة مقابل التفاصيل الحقيقية قبل إرسالها.",
      ],
    },
  },

  /* ---------------- Lesson pe-l8: Build a Reusable Workplace Prompt ---------------- */
  'pe-e2': {
    en: {
      scenario:
        "You are a project coordinator at a construction company in Kuwait City. Every Thursday afternoon you send a weekly status update on your project to your director and to the client's representative. During the week you write rough notes, then paste them into an AI chat assistant and type a new prompt each time.\n\nThe results are uneven. Some weeks the update is one long block of text; other weeks it leaves out the risks or sounds too casual for the client. Once, the summary included a completion date that was not in your notes, and you only noticed after sending it.\n\nYour director now wants every update to look the same: short, structured and easy to read on a phone. Two other coordinators in your team also want to use whatever you build for their own projects.",
      task:
        "Build a reusable prompt template for the weekly status update. Use [PLACEHOLDERS] for everything that changes from week to week or from project to project. Include a role, the task, the readers, the output format, constraints and an instruction that protects accuracy. Add two or three short notes telling colleagues how to use it.",
      modelAnswer:
        "Here is one possible template:\n\nYou are a project coordinator writing the weekly status update for [PROJECT NAME].\n\nReaders: [DIRECTOR NAME] and the client's representative, [CLIENT CONTACT]. They read on their phones and want the essentials quickly.\n\nTask: turn my notes below into a status update for the week ending [DATE].\n\nFormat:\n\n- Subject line: [PROJECT NAME] status update, week ending [DATE]\n- Overall status in one sentence: on track, at risk or delayed\n- Progress this week: up to 4 bullet points\n- Next week: up to 3 bullet points\n- Risks and issues: each one with the action being taken\n- Decisions needed from the readers, if any\n\nConstraints: under 200 words; formal but friendly; plain English; no jargon.\n\nAccuracy: use only the information in my notes. Do not add dates, figures or names that are not in them. If something important seems missing, list it under 'To confirm' at the end instead of guessing.\n\nMy notes:\n[PASTE NOTES HERE]\n\nNotes for colleagues:\n\n- Fill in every placeholder before you run the prompt. Do not paste confidential contract details into a tool your company has not approved.\n- Read the result against your notes before sending. The 'To confirm' list shows you what to check.\n- If a reader prefers Arabic, add one line: 'Then give the same update in Arabic.'\n\nWhy it works: the fixed parts (role, format, constraints and the accuracy rule) keep every update consistent, while the placeholders hold only what changes. The accuracy rule deals directly with the invented completion date, and the 'To confirm' list makes gaps visible instead of hiding them.",
      keyPoints: [
        "The fixed parts (role, format, constraints) stay the same; only the placeholders change.",
        "Placeholders are clearly named in capitals, such as [PROJECT NAME] and [DATE].",
        "The format is spelled out section by section, so every update looks the same.",
        "An accuracy rule limits the AI to your notes and asks it to flag gaps, not guess.",
        "Short usage notes help colleagues use the template correctly and safely.",
        "A person still checks every update before it is sent.",
      ],
    },
    ar: {
      scenario:
        "تعمل منسّق مشاريع في شركة إنشاءات في مدينة الكويت. كل خميس بعد الظهر ترسل تحديثًا أسبوعيًا عن حالة مشروعك إلى مديرك وإلى ممثّل العميل. خلال الأسبوع تدوّن ملاحظات سريعة، ثم تلصقها في مساعد محادثة يعمل بالذكاء الاصطناعي وتكتب أمرًا جديدًا في كل مرة.\n\nالنتائج متفاوتة. في بعض الأسابيع يأتي التحديث كتلة نصية طويلة، وفي أسابيع أخرى يُغفل المخاطر أو تأتي نبرته غير رسمية بما لا يناسب العميل. وذات مرة تضمّن الملخّص موعد إنجاز لم يرد في ملاحظاتك، ولم تنتبه إلا بعد الإرسال.\n\nيريد مديرك الآن أن تأتي كل التحديثات بالشكل نفسه: قصيرة ومنظّمة وسهلة القراءة على الهاتف. كما يرغب منسّقان آخران في فريقك في استخدام ما ستعدّه لمشاريعهما.",
      task:
        "ابنِ قالب أمر قابلًا لإعادة الاستخدام للتحديث الأسبوعي. استخدم [عناصر قابلة للاستبدال] لكل ما يتغيّر من أسبوع إلى آخر أو من مشروع إلى آخر. ضمّن القالب دورًا، والمهمة، والقرّاء، وشكل المخرجات، والقيود، وتعليمات تحمي الدقة. ثم أضف ملاحظتين أو ثلاثًا قصيرة توضّح لزملائك طريقة استخدامه.",
      modelAnswer:
        "إليك قالبًا ممكنًا:\n\nأنت منسّق مشاريع تكتب التحديث الأسبوعي لمشروع [اسم المشروع].\n\nالقرّاء: [اسم المدير] وممثّل العميل [اسم ممثّل العميل]. يقرؤون على هواتفهم ويريدون الأساسيات بسرعة.\n\nالمهمة: حوّل ملاحظاتي أدناه إلى تحديث عن الأسبوع المنتهي في [التاريخ].\n\nالشكل:\n\n- العنوان: تحديث حالة [اسم المشروع]، الأسبوع المنتهي في [التاريخ]\n- الحالة العامة في جملة واحدة: في الموعد، أو معرّض للتأخير، أو متأخر\n- ما أُنجز هذا الأسبوع: 4 نقاط بحد أقصى\n- الأسبوع المقبل: 3 نقاط بحد أقصى\n- المخاطر والمشكلات: مع الإجراء المتخذ لكل منها\n- القرارات المطلوبة من القرّاء، إن وُجدت\n\nالقيود: أقل من 200 كلمة، نبرة رسمية وودودة، لغة واضحة بلا مصطلحات متخصصة.\n\nالدقة: اعتمد فقط على المعلومات الواردة في ملاحظاتي. لا تُضف تواريخ أو أرقامًا أو أسماء غير موجودة فيها. وإذا بدا أن شيئًا مهمًا ناقص، فاذكره تحت عنوان «للتأكيد» في النهاية بدل التخمين.\n\nملاحظاتي:\n[الصق الملاحظات هنا]\n\nملاحظات للزملاء:\n\n- املأ كل العناصر القابلة للاستبدال قبل تشغيل الأمر. ولا تلصق تفاصيل عقود سرّية في أداة لم تعتمدها شركتك.\n- راجع النتيجة مقابل ملاحظاتك قبل الإرسال، فقائمة «للتأكيد» تدلّك على ما يجب التحقق منه.\n- إذا كان القارئ يفضّل الإنجليزية، فأضف سطرًا واحدًا: «ثم قدّم التحديث نفسه بالإنجليزية».\n\nلماذا ينجح هذا القالب: الأجزاء الثابتة (الدور والشكل والقيود وقاعدة الدقة) تجعل كل التحديثات متّسقة، بينما تحمل العناصر القابلة للاستبدال ما يتغيّر فقط. وقاعدة الدقة تعالج مباشرة مشكلة موعد الإنجاز المختلَق، وقائمة «للتأكيد» تُظهر الثغرات بدل أن تخفيها.",
      keyPoints: [
        "الأجزاء الثابتة (الدور والشكل والقيود) تبقى كما هي، ولا يتغيّر إلا ما بين الأقواس.",
        "العناصر القابلة للاستبدال لها أسماء واضحة بين أقواس، مثل [اسم المشروع] و[التاريخ].",
        "الشكل موضّح قسمًا قسمًا، فيأتي كل تحديث بالترتيب نفسه.",
        "قاعدة الدقة تُلزم الذكاء الاصطناعي بملاحظاتك وتطلب منه الإشارة إلى الثغرات بدل التخمين.",
        "ملاحظات الاستخدام القصيرة تساعد الزملاء على استخدام القالب بطريقة صحيحة وآمنة.",
        "يراجع شخص كل تحديث قبل إرساله.",
      ],
    },
  },
}

export const final = {
  // The English description already in the course is kept (only empty fields
  // are filled), so the Arabic says the same. "proposed" is suggested wording
  // that fits a multiple-choice test; it is listed in docs/content-review.md
  // for Jana to use in the admin if she agrees.
  description: {
    en: "Learners create and improve three prompts based on realistic workplace situations.",
    ar: "يكتب المتعلّمون ثلاثة أوامر ويحسّنونها انطلاقًا من مواقف عمل واقعية.",
  },
  proposed: {
    en: "Work through three realistic workplace situations: for each one, choose the strongest prompt and the best way to improve the result. A few questions also check the core ideas of the course.",
    ar: "تتناول ثلاثة مواقف عمل واقعية، وتختار في كل منها أقوى أمر وأفضل طريقة لتحسين النتيجة. وتتحقق بعض الأسئلة كذلك من الأفكار الأساسية في الدورة.",
  },
  questions: [
    /* ---- Situation 1: a delayed shipment (questions 1 to 3) ---- */
    {
      correct: 0,
      en: {
        prompt:
          "Situation 1: You coordinate projects at a logistics company in Kuwait City. A long-standing client's shipment will arrive one week late because of a customs check, and you need to email them. Which prompt is strongest?",
        options: [
          "You are a project coordinator. Draft an email telling a long-standing client their shipment is one week late due to a customs check. Goal: keep their trust. Give the new date and next steps; under 150 words; polite and direct.",
          "Write an email to a client about a delayed shipment. Make it professional, apologetic and really good, and make sure the client is not upset with our company in any way at all.",
          "You are a world-class communications expert. Write the best possible email about our delay. It must be perfect, impressive and persuasive, so take your time and do your very best work.",
          "Draft a client email about the shipment delay. Do not be too formal, do not make it too long, do not blame anyone, and do not forget to apologise for the trouble it causes them.",
        ],
        explanation:
          "The strongest prompt has a role, a clear task, the facts the AI cannot know, a goal, and constraints on length and tone. The others rely on vague quality words, praise for the AI or a list of things to avoid.",
      },
      ar: {
        prompt:
          "الموقف 1: تعمل منسّق مشاريع في شركة لوجستية في مدينة الكويت. ستتأخر شحنة عميل قديم أسبوعًا واحدًا بسبب تفتيش جمركي، وعليك مراسلته. أيّ أمر هو الأقوى؟",
        options: [
          "أنت منسّق مشاريع. اكتب مسودة رسالة تخبر فيها عميلًا قديمًا بأن شحنته ستتأخر أسبوعًا بسبب تفتيش جمركي. الهدف: الحفاظ على ثقته. اذكر الموعد الجديد والخطوات التالية، في أقل من 150 كلمة، بنبرة مهذّبة ومباشرة.",
          "اكتب رسالة إلى عميل عن شحنة متأخرة. اجعلها مهنية ومعتذرة وجيدة جدًا، وتأكّد من ألا يغضب العميل من شركتنا بأي شكل من الأشكال.",
          "أنت خبير اتصال عالمي المستوى. اكتب أفضل رسالة ممكنة عن تأخّرنا. يجب أن تكون مثالية ومبهرة ومقنعة، فخذ وقتك وقدّم أفضل ما لديك.",
          "اكتب مسودة رسالة للعميل عن تأخّر الشحنة. لا تكن رسميًا أكثر من اللازم، ولا تطِل، ولا تلُم أحدًا، ولا تنسَ الاعتذار عن الإزعاج الذي يسبّبه التأخير.",
        ],
        explanation:
          "الأمر الأقوى فيه دور ومهمة واضحة وحقائق لا يعرفها الذكاء الاصطناعي وهدف وقيود على الطول والنبرة. أما الأوامر الأخرى فتعتمد على كلمات عامة عن الجودة أو على مديح الذكاء الاصطناعي أو على قائمة محظورات.",
      },
    },
    {
      correct: 2,
      en: {
        prompt:
          "Situation 1, continued: The AI's draft is accurate, but it spends three paragraphs apologising before it mentions the new delivery date. What is the best follow-up prompt?",
        options: [
          "Start again with a completely new prompt that does not mention the delay at all.",
          "Make the email better and more professional this time, please.",
          "Keep the facts, but open with the new delivery date, cut the apology to one sentence and end with next steps.",
          "Remove every apology, because apologising to a client always looks like weakness.",
        ],
        explanation:
          "A good follow-up keeps what works (the accurate facts) and names exactly what to change: order, length of the apology and the ending. 'Make it better' gives the AI no direction.",
      },
      ar: {
        prompt:
          "تابع الموقف 1: جاءت المسودة دقيقة، لكنها تقضي ثلاث فقرات في الاعتذار قبل أن تذكر موعد التسليم الجديد. ما أفضل أمر متابعة؟",
        options: [
          "ابدأ من جديد بأمر مختلف تمامًا لا يذكر التأخير أبدًا.",
          "اجعل الرسالة أفضل وأكثر مهنية هذه المرة، من فضلك.",
          "احتفظ بالحقائق، لكن ابدأ بموعد التسليم الجديد، واختصر الاعتذار في جملة واحدة، واختم بالخطوات التالية.",
          "احذف كل عبارات الاعتذار، لأن الاعتذار للعميل يبدو دائمًا علامة ضعف.",
        ],
        explanation:
          "المتابعة الجيدة تحتفظ بما ينجح (الحقائق الدقيقة) وتحدّد بدقة ما يجب تغييره: الترتيب وطول الاعتذار والخاتمة. أما «اجعلها أفضل» فلا تعطي الذكاء الاصطناعي أي اتجاه.",
      },
    },
    {
      correct: 1,
      en: {
        prompt:
          "Situation 1, continued: You would like the AI to use details from the client's contract, which includes pricing and is marked confidential. What should you do?",
        options: [
          "Paste the full contract, because more context always produces a better email.",
          "Follow company policy: use an approved tool, or give only the facts needed without the confidential details.",
          "Paste the contract but add a line asking the AI to keep the information private.",
          "Paste the contract into a personal account so that it is not linked to your work.",
        ],
        explanation:
          "Confidential information should never go into a tool your organisation has not approved. Usually the email needs only a few facts, such as the new date, which you can give without sharing the contract.",
      },
      ar: {
        prompt:
          "تابع الموقف 1: تودّ أن يستخدم الذكاء الاصطناعي تفاصيل من عقد العميل، وهو يتضمّن الأسعار ومصنّف «سرّي». ماذا تفعل؟",
        options: [
          "تلصق العقد كاملًا، لأن المزيد من السياق يعطي دائمًا رسالة أفضل.",
          "تتبع سياسة الشركة: تستخدم أداة معتمدة، أو تقدّم الحقائق اللازمة فقط دون التفاصيل السرّية.",
          "تلصق العقد وتضيف سطرًا تطلب فيه من الذكاء الاصطناعي الحفاظ على سرّية المعلومات.",
          "تلصق العقد في حساب شخصي حتى لا يرتبط بعملك.",
        ],
        explanation:
          "لا تُدخل معلومات سرّية في أداة لم تعتمدها جهة عملك. وغالبًا لا تحتاج الرسالة إلا إلى بضع حقائق، مثل الموعد الجديد، ويمكنك تقديمها دون مشاركة العقد.",
      },
    },

    /* ---- Situation 2: Ramadan working hours (questions 4 and 5) ---- */
    {
      correct: 3,
      en: {
        prompt:
          "Situation 2: You work in HR at a family business in Kuwait whose staff speak Arabic or English. You need to announce the Ramadan working hours. Which prompt is strongest?",
        options: [
          "Write an announcement about the Ramadan hours for our staff. Make it nice and clear for everyone, and make sure that every single person understands it.",
          "You are an HR officer. Write about Ramadan for our staff. Use a festive tone, add many greetings, and make it long so that it feels warm and respectful.",
          "Take our usual summer hours memo, translate it into Arabic, and replace the word 'summer' with 'Ramadan' everywhere it appears in the text.",
          "You are an HR officer. Write a short staff notice of the Ramadan working hours listed below. Readers speak Arabic or English, so give both versions. Warm, respectful tone; under 100 words each.",
        ],
        explanation:
          "The strongest prompt gives a role, the exact task, the facts to include, the audience and its languages, the tone and a length limit. The others are vague, set the wrong goal or reuse a memo that may not fit.",
      },
      ar: {
        prompt:
          "الموقف 2: تعمل في الموارد البشرية لدى شركة عائلية في الكويت، يتحدث موظفوها العربية أو الإنجليزية. عليك الإعلان عن مواعيد الدوام في رمضان. أيّ أمر هو الأقوى؟",
        options: [
          "اكتب إعلانًا عن مواعيد الدوام في رمضان لموظفينا. اجعله لطيفًا وواضحًا للجميع، وتأكّد من أن كل شخص بلا استثناء سيفهمه.",
          "أنت موظف موارد بشرية. اكتب عن رمضان لموظفينا. استخدم نبرة احتفالية، وأضف كثيرًا من التهاني، واجعله طويلًا ليبدو دافئًا ومحترمًا.",
          "خذ تعميم دوام الصيف المعتاد، وترجمه إلى العربية، واستبدل كلمة «الصيف» بكلمة «رمضان» أينما وردت في النص.",
          "أنت موظف موارد بشرية. اكتب إعلانًا قصيرًا للموظفين بمواعيد الدوام في رمضان المذكورة أدناه. القرّاء يتحدثون العربية أو الإنجليزية، فقدّم النسختين. نبرة دافئة ومحترمة، وأقل من 100 كلمة لكل نسخة.",
        ],
        explanation:
          "الأمر الأقوى يحدّد الدور والمهمة بدقة والحقائق المطلوبة والجمهور ولغتيه والنبرة وحدًّا للطول. أما الأوامر الأخرى فغامضة، أو تضع هدفًا خاطئًا، أو تعيد استخدام تعميم قد لا يناسب.",
      },
    },
    {
      correct: 2,
      en: {
        prompt:
          "Situation 2, continued: A colleague's version reads: 'Write a formal Ramadan hours notice, under 100 words, with the new times.' What important element is missing?",
        options: [
          "A role, because a prompt without a role cannot produce any useful output.",
          "A request for emojis, so the notice looks more modern and more friendly.",
          "The audience: who will read it, and that they need it in both Arabic and English.",
          "A word limit, because otherwise the AI will write several pages of text.",
        ],
        explanation:
          "The prompt sets tone, length and content but never says who the readers are, so the AI cannot know it should write for a bilingual staff. The word limit is already there, and a role helps but is not essential.",
      },
      ar: {
        prompt:
          "تابع الموقف 2: كتب زميل: «اكتب إعلانًا رسميًا بمواعيد الدوام في رمضان، أقل من 100 كلمة، مع المواعيد الجديدة». ما العنصر المهم الناقص؟",
        options: [
          "الدور، لأن الأمر الذي لا دور فيه لا يمكن أن يعطي أي نتيجة مفيدة.",
          "طلب رموز تعبيرية، ليبدو الإعلان أكثر حداثة وودًّا.",
          "الجمهور: من سيقرأ الإعلان، وأنهم يحتاجونه بالعربية والإنجليزية معًا.",
          "حدّ لعدد الكلمات، وإلا سيكتب الذكاء الاصطناعي صفحات عدّة.",
        ],
        explanation:
          "يحدّد الأمر النبرة والطول والمحتوى، لكنه لا يذكر القرّاء أبدًا، فلا يعرف الذكاء الاصطناعي أنه يكتب لموظفين بلغتين. أما حدّ الكلمات فموجود أصلًا، والدور مفيد لكنه ليس ضروريًا.",
      },
    },

    /* ---- Situation 3: a report for management (questions 6 to 8) ---- */
    {
      correct: 0,
      en: {
        prompt:
          "Situation 3: You are an analyst at a retail company in Kuwait. Senior managers want the main points of a long customer feedback report for a short meeting. Which prompt is strongest?",
        options: [
          "You are a business analyst. Using only the attached report, create a 6-slide outline for senior managers: a title and 3 bullets per slide, biggest issues first, and a final slide of recommended actions.",
          "Summarise the attached report for management. Make it short, include everything that is important, and make it look like a proper professional presentation for them.",
          "You are a business analyst. Create a presentation about customer feedback in Kuwait, using your general knowledge of what customers in the region usually say.",
          "Read the attached report and tell me what you think about it. Be detailed and cover every page, so that management gets the full picture of everything.",
        ],
        explanation:
          "The strongest prompt limits the AI to the report, names the audience and sets a clear structure and order. The others are vague, ask for everything at once, or invite the AI to rely on general knowledge instead of your data.",
      },
      ar: {
        prompt:
          "الموقف 3: تعمل محلّلًا في شركة تجزئة في الكويت. يريد كبار المديرين أبرز ما في تقرير طويل عن آراء العملاء لاجتماع قصير. أيّ أمر هو الأقوى؟",
        options: [
          "أنت محلّل أعمال. اعتمادًا على التقرير المرفق فقط، أعدّ مخطّطًا لعرض من 6 شرائح لكبار المديرين: عنوان و3 نقاط لكل شريحة، والمشكلات الأكبر أولًا، وشريحة أخيرة بالإجراءات المقترحة.",
          "لخّص التقرير المرفق للإدارة. اجعله قصيرًا، وضمّنه كل ما هو مهم، واجعله يبدو عرضًا تقديميًا مهنيًا لائقًا بهم.",
          "أنت محلّل أعمال. أعدّ عرضًا تقديميًا عن آراء العملاء في الكويت، معتمدًا على معرفتك العامة بما يقوله العملاء في المنطقة عادة.",
          "اقرأ التقرير المرفق وأخبرني برأيك فيه. كن مفصّلًا وغطِّ كل صفحة، حتى تحصل الإدارة على الصورة الكاملة لكل شيء.",
        ],
        explanation:
          "الأمر الأقوى يُلزم الذكاء الاصطناعي بالتقرير، ويحدّد الجمهور، ويضع بنية وترتيبًا واضحين. أما الأوامر الأخرى فغامضة، أو تطلب كل شيء دفعة واحدة، أو تدفعه إلى الاعتماد على المعرفة العامة بدل بياناتك.",
      },
    },
    {
      correct: 3,
      en: {
        prompt:
          "Situation 3, continued: One slide says complaints 'doubled since last year', but you cannot find this anywhere in the report. What should you do?",
        options: [
          "Keep it, because a clear figure makes the slide more convincing for managers.",
          "Soften it to 'rose sharply', so that the claim no longer needs a source.",
          "Ask the AI whether it is sure, and keep the claim if it says yes.",
          "Check the report; if it is not there, remove it and tell the AI to use only the report.",
        ],
        explanation:
          "An AI can state things confidently that are not in your source. You are responsible for every fact you present, so verify it against the report and tighten the prompt to prevent it happening again.",
      },
      ar: {
        prompt:
          "تابع الموقف 3: تقول إحدى الشرائح إن الشكاوى «تضاعفت منذ العام الماضي»، لكنك لا تجد ذلك في أي مكان من التقرير. ماذا تفعل؟",
        options: [
          "تبقيها، لأن الرقم الواضح يجعل الشريحة أكثر إقناعًا للمديرين.",
          "تخفّفها إلى «ارتفعت بشكل ملحوظ»، حتى لا تعود العبارة بحاجة إلى مصدر.",
          "تسأل الذكاء الاصطناعي إن كان متأكدًا، وتبقي العبارة إن أجاب بنعم.",
          "تراجع التقرير، فإن لم تجدها فيه حذفتها وطلبت من الذكاء الاصطناعي الاعتماد على التقرير وحده.",
        ],
        explanation:
          "قد يذكر الذكاء الاصطناعي بثقة أمورًا لا ترد في مصدرك. وأنت مسؤول عن كل معلومة تعرضها، فتحقّق منها مقابل التقرير، وأحكم صياغة الأمر حتى لا يتكرر ذلك.",
      },
    },
    {
      correct: 1,
      en: {
        prompt:
          "Situation 3, continued: Your manager wants this outline every month. To turn your prompt into a reusable template, what should become placeholders?",
        options: [
          "The role and the instruction to use only the report, since those change every month.",
          "The details that change, such as [MONTH], [REPORT], [AUDIENCE] and [NUMBER OF SLIDES].",
          "Nothing at all; a reusable prompt is copied exactly as it is, with this month's details.",
          "Every word of the prompt, so that each colleague can write their own version freely.",
        ],
        explanation:
          "A good template keeps the parts that make it work (role, structure, accuracy rule) fixed and turns only the changing details into clearly named placeholders.",
      },
      ar: {
        prompt:
          "تابع الموقف 3: يريد مديرك هذا المخطّط كل شهر. لتحويل أمرك إلى قالب قابل لإعادة الاستخدام، ما الذي يجب أن يصبح عناصر قابلة للاستبدال؟",
        options: [
          "الدور وتعليمات الاعتماد على التقرير وحده، لأنهما يتغيّران كل شهر.",
          "التفاصيل التي تتغيّر، مثل [الشهر] و[التقرير] و[الجمهور] و[عدد الشرائح].",
          "لا شيء، فالأمر القابل لإعادة الاستخدام يُنسخ كما هو بتفاصيل هذا الشهر.",
          "كل كلمة في الأمر، حتى يكتب كل زميل صيغته الخاصة بحرية.",
        ],
        explanation:
          "القالب الجيد يُبقي الأجزاء التي تجعله ناجحًا (الدور والبنية وقاعدة الدقة) ثابتة، ولا يحوّل إلى عناصر قابلة للاستبدال إلا التفاصيل المتغيّرة، بأسماء واضحة.",
      },
    },

    /* ---- Core ideas (questions 9 and 10) ---- */
    {
      correct: 0,
      en: {
        prompt:
          "Two colleagues use the same AI chat assistant for the same task and get very different results. What is the most likely reason?",
        options: [
          "The output depends on the input: different wording, context and detail lead to different answers.",
          "The AI deliberately gives better answers to more senior employees in the organisation.",
          "One of them must be using the tool wrongly, since correct use always gives identical results.",
          "The AI checks company records to decide how detailed each person's answer should be.",
        ],
        explanation:
          "An AI works only with what it is given. A prompt with clearer wording, more context and a defined format will usually produce a more useful result than a vague one.",
      },
      ar: {
        prompt:
          "استخدم زميلان مساعد المحادثة نفسه الذي يعمل بالذكاء الاصطناعي للمهمة نفسها، فحصلا على نتيجتين مختلفتين جدًا. ما السبب الأرجح؟",
        options: [
          "النتيجة تتبع المدخلات: اختلاف الصياغة والسياق والتفاصيل يؤدي إلى إجابات مختلفة.",
          "الذكاء الاصطناعي يتعمّد تقديم إجابات أفضل للموظفين الأعلى منصبًا في المؤسسة.",
          "لا بد أن أحدهما يستخدم الأداة بطريقة خاطئة، فالاستخدام الصحيح يعطي دائمًا نتائج متطابقة.",
          "الذكاء الاصطناعي يراجع سجلات الشركة ليقرّر مقدار التفصيل في إجابة كل شخص.",
        ],
        explanation:
          "يعمل الذكاء الاصطناعي بما يُقدَّم له فقط. والأمر الذي فيه صياغة أوضح وسياق أكثر وشكل محدد يعطي في العادة نتيجة أنفع من الأمر الغامض.",
      },
    },
    {
      correct: 2,
      en: {
        prompt: "Which list best describes the parts of a strong prompt covered in this course?",
        options: [
          "A polite greeting, the task and a thank-you, since politeness is what drives quality.",
          "The task on its own, since extra parts such as format or examples mostly confuse the AI.",
          "Role, task, context, format, constraints and, where helpful, examples.",
          "A long list of rules about what the AI must never do, followed by the task.",
        ],
        explanation:
          "A strong prompt combines a role, a clear task, relevant context, the format you want, constraints such as length and tone, and examples when they help. Not every prompt needs all six, but each one adds clarity.",
      },
      ar: {
        prompt: "أيّ قائمة تصف أفضل وصف مكوّنات الأمر القوي التي تناولتها هذه الدورة؟",
        options: [
          "تحية مهذّبة، ثم المهمة، ثم الشكر، لأن التهذيب هو ما يرفع الجودة.",
          "المهمة وحدها، لأن الإضافات مثل الشكل أو الأمثلة تربك الذكاء الاصطناعي في الغالب.",
          "الدور، والمهمة، والسياق، والشكل، والقيود، والأمثلة عند الحاجة.",
          "قائمة طويلة بما يجب ألا يفعله الذكاء الاصطناعي أبدًا، تليها المهمة.",
        ],
        explanation:
          "الأمر القوي يجمع دورًا، ومهمة واضحة، وسياقًا مناسبًا، والشكل المطلوب، وقيودًا مثل الطول والنبرة، وأمثلة عند الحاجة. لا يحتاج كل أمر إلى المكوّنات الستة كلها، لكن كل واحد منها يزيد الوضوح.",
      },
    },
  ],
}
