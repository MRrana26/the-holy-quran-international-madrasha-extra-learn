const quizData = [
  {
    level: 1,
    pattern: "I go",
    title: "Level 1: I go (আমি যাই)",
    sentences: [
      { en: "I go to school every day.", bn: "আমি প্রতিদিন স্কুলে যাই।" },
      { en: "I go home in the afternoon.", bn: "আমি বিকেলে বাড়ি যাই।" },
      { en: "I go to the market with my father.", bn: "আমি আমার বাবার সাথে বাজারে যাই।" },
      { en: "I go to bed early at night.", bn: "আমি রাতে তাড়াতাড়ি ঘুমাতে যাই।" },
      { en: "I go to the park in the morning.", bn: "আমি সকালে পার্কে যাই।" }
    ],
    vocab: [
      { word: "Every day", meaning: "প্রতিদিন" },
      { word: "Afternoon", meaning: "বিকেল" },
      { word: "Market", meaning: "বাজার" },
      { word: "Early", meaning: "তাড়াতাড়ি" },
      { word: "Morning", meaning: "সকাল" }
    ]
  },
  {
    level: 2,
    pattern: "I write",
    title: "Level 2: I write (আমি লিখি)",
    sentences: [
      { en: "I write a letter to my friend.", bn: "আমি আমার বন্ধুকে একটি চিঠি লিখি।" },
      { en: "I write in my notebook daily.", bn: "আমি প্রতিদিন আমার খাতায় লিখি।" },
      { en: "I write poems in my free time.", bn: "আমি আমার অবসর সময়ে কবিতা লিখি।" },
      { en: "I write my homework neatly.", bn: "আমি পরিষ্কারভাবে আমার বাড়ির কাজ লিখি।" },
      { en: "I write important notes in class.", bn: "আমি ক্লাসে গুরুত্বপূর্ণ নোট লিখি।" }
    ],
    vocab: [
      { word: "Letter", meaning: "চিঠি" },
      { word: "Notebook", meaning: "খাতা" },
      { word: "Poems", meaning: "কবিতা" },
      { word: "Neatly", meaning: "পরিষ্কারভাবে / সুন্দর করে" },
      { word: "Important", meaning: "গুরুত্বপূর্ণ" }
    ]
  },
  {
    level: 3,
    pattern: "I eat",
    title: "Level 3: I eat (আমি খাই)",
    sentences: [
      { en: "I eat rice and fish for lunch.", bn: "আমি দুপুরের খাবারে ভাত ও মাছ খাই।" },
      { en: "I eat fresh fruits every morning.", bn: "আমি প্রতিদিন সকালে তাজা ফল খাই।" },
      { en: "I eat breakfast at eight o'clock.", bn: "আমি আটটার সময় সকালের নাশতা খাই।" },
      { en: "I eat light food at night.", bn: "আমি রাতে হালকা খাবার খাই।" },
      { en: "I eat mangoes in summer.", bn: "আমি গ্রীষ্মকালে আম খাই।" }
    ],
    vocab: [
      { word: "Lunch", meaning: "দুপুরের খাবার" },
      { word: "Fresh fruits", meaning: "তাজা ফল" },
      { word: "Breakfast", meaning: "সকালের নাশতা" },
      { word: "Light food", meaning: "হালকা খাবার" },
      { word: "Summer", meaning: "গ্রীষ্মকাল" }
    ]
  },
  {
    level: 4,
    pattern: "I run",
    title: "Level 4: I run (আমি দৌড়াই)",
    sentences: [
      { en: "I run in the field every morning.", bn: "আমি প্রতিদিন সকালে মাঠে দৌড়াই।" },
      { en: "I run fast to catch the bus.", bn: "আমি বাস ধরার জন্য দ্রুত দৌড়াই।" },
      { en: "I run with my friends in the evening.", bn: "আমি সন্ধ্যায় আমার বন্ধুদের সাথে দৌড়াই।" },
      { en: "I run to stay healthy and fit.", bn: "আমি সুস্থ ও সবল থাকতে দৌড়াই।" },
      { en: "I run around the park.", bn: "আমি পার্কের চারপাশে দৌড়াই।" }
    ],
    vocab: [
      { word: "Field", meaning: "মাঠ" },
      { word: "Fast", meaning: "দ্রুত" },
      { word: "Catch", meaning: "ধরা" },
      { word: "Healthy", meaning: "সুস্থ" },
      { word: "Around", meaning: "চারপাশে" }
    ]
  },
  {
    level: 5,
    pattern: "I do",
    title: "Level 5: I do (আমি করি)",
    sentences: [
      { en: "I do my homework regularly.", bn: "আমি নিয়মিত আমার বাড়ির কাজ করি।" },
      { en: "I do exercise every morning.", bn: "আমি প্রতিদিন সকালে ব্যায়াম করি।" },
      { en: "I do my best in every exam.", bn: "আমি প্রতিটি পরীক্ষায় আমার সর্বোচ্চ চেষ্টা করি।" },
      { en: "I do household chores to help my mother.", bn: "আমি মাকে সাহায্য করতে ঘরের কাজ করি।" },
      { en: "I do yoga for peace of mind.", bn: "আমি মনের শান্তির জন্য যোগব্যায়াম করি।" }
    ],
    vocab: [
      { word: "Regularly", meaning: "নিয়মিত" },
      { word: "Exercise", meaning: "ব্যায়াম" },
      { word: "Household chores", meaning: "ঘরের টুকিটাকি কাজ" },
      { word: "Peace of mind", meaning: "মনের শান্তি" },
      { word: "Exam", meaning: "পরীক্ষা" }
    ]
  },
  {
    level: 6,
    pattern: "I talk",
    title: "Level 6: I talk (আমি কথা বলি)",
    sentences: [
      { en: "I talk to my parents every day.", bn: "আমি প্রতিদিন আমার বাবা-মায়ের সাথে কথা বলি।" },
      { en: "I talk politely with my teachers.", bn: "আমি আমার শিক্ষকদের সাথে ভদ্রভাবে কথা বলি।" },
      { en: "I talk to my friends on the phone.", bn: "আমি ফোনে আমার বন্ধুদের সাথে কথা বলি।" },
      { en: "I talk softly in the library.", bn: "আমি লাইব্রেরিতে আস্তে কথা বলি।" },
      { en: "I talk about my plans with my brother.", bn: "আমি আমার ভাইয়ের সাথে আমার পরিকল্পনা নিয়ে কথা বলি।" }
    ],
    vocab: [
      { word: "Parents", meaning: "বাবা-মা" },
      { word: "Politely", meaning: "ভদ্রভাবে" },
      { word: "Softly", meaning: "আস্তে / নরম সুরে" },
      { word: "Library", meaning: "গ্রন্থাগার / পাঠাগার" },
      { word: "Plans", meaning: "পরিকল্পনা" }
    ]
  },
  {
    level: 7,
    pattern: "I walk",
    title: "Level 7: I walk (আমি হাঁটি)",
    sentences: [
      { en: "I walk to school when the weather is nice.", bn: "আবহাওয়া ভালো থাকলে আমি হেঁটে স্কুলে যাই।" },
      { en: "I walk in the garden in the evening.", bn: "আমি সন্ধ্যায় বাগানে হাঁটি।" },
      { en: "I walk slowly after dinner.", bn: "আমি রাতের খাবারের পর ধীরে ধীরে হাঁটি।" },
      { en: "I walk with my grandfather.", bn: "আমি আমার দাদার সাথে হাঁটি।" },
      { en: "I walk for thirty minutes every day.", bn: "আমি প্রতিদিন ত্রিশ মিনিট হাঁটি।" }
    ],
    vocab: [
      { word: "Weather", meaning: "আবহাওয়া" },
      { word: "Garden", meaning: "বাগান" },
      { word: "Slowly", meaning: "ধীরে ধীরে" },
      { word: "Dinner", meaning: "রাতের খাবার" },
      { word: "Grandfather", meaning: "দাদা / নানা" }
    ]
  },
  {
    level: 8,
    pattern: "I read",
    title: "Level 8: I read (আমি পড়ি)",
    sentences: [
      { en: "I read storybooks before going to sleep.", bn: "আমি ঘুমাতে যাওয়ার আগে গল্পের বই পড়ি।" },
      { en: "I read the newspaper every morning.", bn: "আমি প্রতিদিন সকালে সংবাদপত্র পড়ি।" },
      { en: "I read English lessons carefully.", bn: "আমি মনোযোগ দিয়ে ইংরেজি পাঠ পড়ি।" },
      { en: "I read in a quiet room.", bn: "আমি একটি নিরিবিলি ঘরে পড়ি।" },
      { en: "I read articles online.", bn: "আমি অনলাইনে প্রবন্ধ পড়ি।" }
    ],
    vocab: [
      { word: "Storybooks", meaning: "গল্পের বই" },
      { word: "Newspaper", meaning: "সংবাদপত্র" },
      { word: "Carefully", meaning: "মনোযোগ দিয়ে / সাবধানে" },
      { word: "Quiet", meaning: "নিরিবিলি / শান্ত" },
      { word: "Articles", meaning: "প্রবন্ধ / নিবন্ধ" }
    ]
  },
  {
    level: 9,
    pattern: "I come",
    title: "Level 9: I come (আমি আসি)",
    sentences: [
      { en: "I come back home at four o'clock.", bn: "আমি চারটার সময় বাড়ি ফিরে আসি।" },
      { en: "I come to class on time.", bn: "আমি সময়মতো ক্লাসে আসি।" },
      { en: "I come here to learn English.", bn: "আমি এখানে ইংরেজি শিখতে আসি।" },
      { en: "I come to visit my grandmother on Fridays.", bn: "আমি শুক্রবারে আমার দাদিকে দেখতে আসি।" },
      { en: "I come inside when it rains.", bn: "বৃষ্টি হলে আমি ভেতরে চলে আসি।" }
    ],
    vocab: [
      { word: "Come back", meaning: "ফিরে আসা" },
      { word: "On time", meaning: "সময়মতো" },
      { word: "Learn", meaning: "শেখা" },
      { word: "Visit", meaning: "দেখতে যাওয়া / বেড়াতে যাওয়া" },
      { word: "Inside", meaning: "ভেতরে" }
    ]
  },
  {
    level: 10,
    pattern: "I take",
    title: "Level 10: I take (আমি নিই)",
    sentences: [
      { en: "I take an umbrella when I go out.", bn: "আমি বাইরে যাওয়ার সময় একটি ছাতা নিই।" },
      { en: "I take notes during the lecture.", bn: "আমি লেকচার চলাকালীন নোট নিই।" },
      { en: "I take a short rest in the afternoon.", bn: "আমি বিকেলে অল্প বিশ্রাম নিই।" },
      { en: "I take my bag before leaving home.", bn: "আমি বাড়ি থেকে বের হওয়ার আগে আমার ব্যাগ নিই।" },
      { en: "I take advice from my elders.", bn: "আমি বড়দের কাছ থেকে উপদেশ নিই।" }
    ],
    vocab: [
      { word: "Umbrella", meaning: "ছাতা" },
      { word: "During", meaning: "চলাকালীন" },
      { word: "Short rest", meaning: "অল্প বিশ্রাম" },
      { word: "Leaving", meaning: "ছেড়ে যাওয়া / বের হওয়া" },
      { word: "Advice", meaning: "উপদেশ / পরামর্শ" }
    ]
  },
  {
    level: 11,
    pattern: "I sit",
    title: "Level 11: I sit (আমি বসি)",
    sentences: [
      { en: "I sit on the front bench in class.", bn: "আমি ক্লাসে সামনের বেঞ্চে বসি।" },
      { en: "I sit on a chair to study.", bn: "আমি পড়াশোনা করার জন্য চেয়ারে বসি।" },
      { en: "I sit by the window and enjoy the breeze.", bn: "আমি জানালার পাশে বসি এবং মৃদু বাতাস উপভোগ করি।" },
      { en: "I sit with my family at dinner.", bn: "আমি রাতের খাবারের সময় পরিবারের সাথে বসি।" },
      { en: "I sit under the tree for shade.", bn: "আমি ছায়ার জন্য গাছের নিচে বসি।" }
    ],
    vocab: [
      { word: "Front bench", meaning: "সামনের বেঞ্চ" },
      { word: "Window", meaning: "জানালা" },
      { word: "Breeze", meaning: "মৃদু বাতাস" },
      { word: "Family", meaning: "পরিবার" },
      { word: "Shade", meaning: "ছায়া" }
    ]
  },
  {
    level: 12,
    pattern: "I drink",
    title: "Level 12: I drink (আমি পান করি)",
    sentences: [
      { en: "I drink plenty of water every day.", bn: "আমি প্রতিদিন প্রচুর পানি পান করি।" },
      { en: "I drink a glass of milk at night.", bn: "আমি রাতে এক গ্লাস দুধ পান করি।" },
      { en: "I drink tea in the morning.", bn: "আমি সকালে চা পান করি।" },
      { en: "I drink fresh juice after playing.", bn: "আমি খেলার পর তাজা জুস পান করি।" },
      { en: "I drink warm water when I have a sore throat.", bn: "আমার গলা ব্যথা হলে আমি হালকা গরম পানি পান করি।" }
    ],
    vocab: [
      { word: "Plenty of", meaning: "প্রচুর পরিমাণে" },
      { word: "Milk", meaning: "দুধ" },
      { word: "Juice", meaning: "ফলের রস / জুস" },
      { word: "Warm water", meaning: "হালকা গরম পানি" },
      { word: "Sore throat", meaning: "গলা ব্যথা" }
    ]
  }
];