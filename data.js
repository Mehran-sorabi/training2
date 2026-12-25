/* SpineSafe Pro v2 — 5-Day Fast Fat-Loss, Muscle-Building & Extension-Intolerant Spine-Safe Program */
window.TRAINING_DATA = {
  profile: {
    heightCm: 191,
    weightKg: 98,
    age: 26,
    goalWeightKg: 87
  },

  warmup: {
    id: 'warmup',
    title: 'گرم کردن ۸ دقیقه‌ای + سرد کردن ۹۰-۹۰',
    subtitle: 'قبل از هر ۵ جلسه باشگاه (باز کردن قفل لگن و روشن کردن شکم/باسن بدون قوس کمر)',
    location: 'شروع و پایان هر جلسه',
    duration: '۸ دقیقه',
    badge: 'گرم کردن',
    color: '#10b981',
    exercises: [
      {
        id: 'w-bike',
        nameEn: 'Stationary Bike Warm-Up',
        nameFa: 'دوچرخه ثابت آرام (شروع بدون ضربه)',
        sets: 1,
        reps: '۳ دقیقه ریتم ملایم',
        minReps: 180,
        maxReps: 180,
        workSeconds: 180,
        restSeconds: 20,
        timed: true,
        muscles: ['خون‌رسانی کل بدن', 'باز شدن مفصل فاست'],
        anim: 'bike',
        steps: [
          'مقاومت دوچرخه را خیلی سبک بگذارید و ۳ دقیقه آرام رکاب بزنید.',
          'کمر را کمی متمایل به جلو و ریلکس نگه دارید (قوس به عقب ندهید).'
        ],
        spineTip: 'دوچرخه بهتر از تردمیل برای شروع است چون بدون ضربه، فضای مفاصل پشت کمر را باز می‌کند.'
      },
      {
        id: 'w-catcamel',
        nameEn: 'Modified Cat-Camel (No Lumbar Arch)',
        nameFa: 'گربه-شتر محدود (بدون گود کردن کمر)',
        sets: 1,
        reps: '۸ تکرار خیلی آرام',
        minReps: 8,
        maxReps: 10,
        restSeconds: 20,
        timed: false,
        muscles: ['روغن‌کاری دیسک و مهره‌ها', 'تحرک کمر'],
        anim: 'catCamel',
        steps: [
          'در حالت چهار دست‌وپا قرار بگیرید؛ آرام پشت را به سمت سقف گرد کنید (Cat).',
          'موقع برگشت، فقط تا حالت کاملاً صاف و خنثی برگردید — اصلاً کمر را به پایین گود نکنید!'
        ],
        spineTip: 'تکنیک اصلی دکتر مک‌گیل برای کمردرد حساس به قوس عقب: فقط گرد کردن ملایم و برگشت به خط صاف.'
      },
      {
        id: 'w-hipflexor',
        nameEn: 'Half-Kneeling Hip Flexor Stretch',
        nameFa: 'کشش جلوی لگن زانو روی زمین',
        sets: 2,
        reps: '۳۰ ثانیه هر طرف',
        workSeconds: 30,
        restSeconds: 15,
        timed: true,
        muscles: ['فلکسور لگن (Psoas)', 'جلوی ران'],
        anim: 'hipFlexor',
        steps: [
          'یک زانو روی تشک؛ باسن همان سمت را محکم منقبض کنید و لگن را زیر خودتان جمع کنید.',
          'فقط ۵ سانتی‌متر به جلو بروید تا کشش را در جلوی ران حس کنید — بدون قوس دادن به کمر!'
        ],
        spineTip: 'خشکی جلوی ران علت اصلی کشیده شدن کمر به عقب است؛ باز کردنش فشار مفصل سمت راست را نصف می‌کند.'
      },
      {
        id: 'w-openbook',
        nameEn: 'Open Book Thoracic Rotation',
        nameFa: 'باز کردن کتاب به پهلو (تحرک بالای کمر)',
        sets: 2,
        reps: '۵ تکرار هر طرف',
        minReps: 5,
        maxReps: 8,
        restSeconds: 20,
        timed: false,
        muscles: ['بالای کمر (Thoracic)', 'شانه'],
        anim: 'openBook',
        steps: [
          'به پهلو دراز بکشید و زانوها را ۹۰ درجه روی هم قفل کنید.',
          'دست بالایی را مثل کتاب به عقب باز کنید تا فقط قفسه سینه بچرخد (زانوها از زمین بلند نشوند!).'
        ],
        spineTip: 'وقتی بالای کمر نرم باشد، پایین کمر دیگر زیر فشار نمی‌چرخد.'
      },
      {
        id: 'w-deadbug',
        nameEn: 'Slow Controlled Dead Bug',
        nameFa: 'ددباگ آهسته (روشن کردن شکم عمقی)',
        sets: 1,
        reps: '۶ تکرار هر طرف',
        minReps: 6,
        maxReps: 8,
        restSeconds: 25,
        timed: false,
        muscles: ['شکم عمقی (TVA)', 'قفل طبیعی کمر'],
        anim: 'deadBug',
        steps: [
          'به پشت دراز بکشید و پایین کمر را کاملاً به تشک بچسبانید (هیچ فاصله‌ای نماند).',
          'دست و پای مخالف را با بازدم آهسته پایین ببرید و قبل از بلند شدن کمر برگردانید.'
        ],
        spineTip: 'به محض اینکه حس کردید گودی کمر ایجاد شد، پا را کمتر پایین ببرید.'
      },
      {
        id: 'w-bridge',
        nameEn: 'Neutral Glute Bridge',
        nameFa: 'پل باسن خنثی (بیدار کردن باسن)',
        sets: 1,
        reps: '۱۰ تکرار (۲ ثانیه مکث)',
        minReps: 10,
        maxReps: 12,
        restSeconds: 25,
        timed: false,
        muscles: ['باسن (Glutes)', 'همسترینگ'],
        anim: 'gluteBridge',
        steps: [
          'شکم را کمی سفت کنید و با فشار پاشنه‌ها باسن را تا خط صاف بالا بیاورید.',
          '۲ ثانیه باسن را منقبض کنید — اصلاً بالاتر از خط صاف نروید!'
        ],
        spineTip: 'وقتی باسن فعال باشد، در طول تمرین فشار روی کمر نمی‌افتد.'
      },
      {
        id: 'w-birddog',
        nameEn: 'McGill Bird-Dog',
        nameFa: 'سگ-پرنده مک‌گیل (ثبات مهره‌ها)',
        sets: 1,
        reps: '۵ تکرار هر طرف (۳ ثانیه مکث)',
        minReps: 5,
        maxReps: 6,
        restSeconds: 25,
        timed: false,
        muscles: ['ثبات ستون فقرات', 'باسن', 'شانه'],
        anim: 'birdDog',
        steps: [
          'در حالت چهار دست‌وپا، پاشنه پا را مستقیم به عقب هل بدهید (نه به سمت سقف!) و دست مخالف را جلو بیاورید.',
          '۳ ثانیه ثابت نگه دارید؛ کمر باید مثل میز کاملاً بی‌حرکت و صاف بماند.'
        ],
        spineTip: 'پا را بالاتر از ارتفاع باسن نبرید که کمر قوس بگیرد!'
      },
      {
        id: 'w-9090cool',
        nameEn: 'Post-Workout 90-90 Decompression',
        nameFa: 'سرد کردن ۹۰-۹۰ (۲ دقیقه پایان تمرین)',
        sets: 1,
        reps: '۲ دقیقه تنفس عمیق شکمی',
        workSeconds: 120,
        restSeconds: 10,
        timed: true,
        muscles: ['تخلیه فشار مفصل فاست', 'ریکاوری کمر'],
        anim: 'cooldown9090',
        steps: [
          'در پایان تمرین روی تشک به پشت بخوابید و ساق پاها را روی نیمکت یا جعبه بگذارید.',
          '۴ ثانیه دم عمیق و ۶ ثانیه بازدم آرام بکشید تا عضلات سمت راست کمر کامل رها شوند.'
        ],
        spineTip: 'این ۲ دقیقه طلایی جلوی خشکی و درد کمر در فردای باشگاه را می‌گیرد.'
      }
    ]
  },

  days: [
    {
      id: 'day1',
      dayNum: 1,
      dayName: 'روز ۱',
      weekday: 'بالاتنه A',
      title: 'بالاتنه قدرتی و چربی‌سوز (سوپرست سینه + پشت)',
      focus: 'سوپرست‌های متابولیک برای حداکثر کالری‌سوزی و عضله‌سازی با صفر فشار به کمر',
      location: 'باشگاه محلی',
      duration: '۵۵ دقیقه',
      color: '#38bdf8',
      exercises: [
        {
          id: 'd1-cs-row',
          superset: 'سوپرست A1',
          nameEn: 'Chest-Supported Machine Row',
          nameFa: 'زیربغل دستگاه با تکیه‌گاه سینه',
          sets: 4,
          reps: '۱۰ تا ۱۲ تکرار',
          minReps: 10,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 45,
          muscles: ['کل عضلات پشت', 'میانه پشت', 'جلوبازو'],
          anim: 'machineChestRow',
          steps: [
            'سینه را محکم به پد جلویی بچسبانید و پاها را ثابت روی زمین بگذارید.',
            'دستگیره‌ها را به سمت عقب بکشید، ۱ ثانیه کتف‌ها را به هم نزدیک کنید و آهسته (۲ ثانیه) برگردانید.'
          ],
          spineTip: 'تکیه‌گاه سینه ۱۰۰٪ بار را از روی پایین کمر برمی‌دارد — ایمن‌ترین حرکت سنگین برای پشت!'
        },
        {
          id: 'd1-incline-db',
          superset: 'سوپرست A2',
          nameEn: 'Incline Dumbbell Press (30°)',
          nameFa: 'پرس بالاسینه دمبل (شیب ۳۰ درجه)',
          sets: 4,
          reps: '۸ تا ۱۰ تکرار',
          minReps: 8,
          maxReps: 10,
          stepKg: 2,
          restSeconds: 60,
          defaultWeight: 18,
          muscles: ['بالاسینه', 'سرشانه جلو', 'پشت بازو'],
          anim: 'inclinePress',
          steps: [
            'میز را روی ۳۰ درجه بگذارید؛ کف پاها کامل روی زمین و کمر صاف روی پشتی باشد.',
            'دمبل‌ها را با زاویه ۴۵ درجه آرنج پایین بیاورید و با بازدم پرس کنید.'
          ],
          spineTip: 'در تکرارهای آخر کمر را از میز بلند نکنید و قوس ندهید!'
        },
        {
          id: 'd1-lat-pull',
          superset: 'سوپرست B1',
          nameEn: 'Neutral-Grip Lat Pulldown',
          nameFa: 'لت سیم‌کش دست جمع مچ موازی',
          sets: 3,
          reps: '۱۰ تا ۱۲ تکرار',
          minReps: 10,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 45,
          muscles: ['زیربغل (Lats)', 'پشت شانه', 'جلوبازو'],
          anim: 'latPulldown',
          steps: [
            'زانوها را محکم زیر پد قفل کنید؛ تنه تقریباً عمودی بماند (حداکثر ۱۰ درجه میل).',
            'دستگیره را تا بالای سینه بکشید و با کنترل بالا برگردانید.'
          ],
          spineTip: 'خیلی مهم: به عقب خم نشوید و تاب ندهید! قوس دادن کمر زیر وزنه لت، مفصل سمت راست را تحریک می‌کند.'
        },
        {
          id: 'd1-chest-mach',
          superset: 'سوپرست B2',
          nameEn: 'Seated Machine Chest Press',
          nameFa: 'پرس سینه دستگاه نشسته',
          sets: 3,
          reps: '۱۰ تا ۱۲ تکرار',
          minReps: 10,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 45,
          muscles: ['سینه میانی', 'پشت بازو'],
          anim: 'machineChestPress',
          steps: [
            'صندلی را طوری تنظیم کنید که دستگیره‌ها هم‌سطح وسط سینه باشند.',
            'پشت را کامل به تکیه‌گاه بچسبانید و با کنترل کامل پرس کنید.'
          ],
          spineTip: 'دستگاه نشسته ثبات کامل به کمر می‌دهد و اجازه می‌دهد با خیال راحت تا نزدیک ناتوانی بروید.'
        },
        {
          id: 'd1-facepull',
          superset: 'سوپرست C1',
          nameEn: 'Cable Face Pull',
          nameFa: 'فیس پول سیم‌کش با طناب',
          sets: 3,
          reps: '۱۵ تکرار',
          minReps: 12,
          maxReps: 15,
          stepKg: 2.5,
          restSeconds: 45,
          defaultWeight: 15,
          muscles: ['پشت شانه', 'بالای پشت', 'اصلاح قوز'],
          anim: 'facePull',
          steps: [
            'طناب را هم‌سطح پیشانی بگیرید و به سمت گوش‌ها بکشید در حالی که دو سر طناب را باز می‌کنید.',
            'دنده‌ها را پایین و شکم را کمی سفت نگه دارید تا کمر قوس نگیرد.'
          ],
          spineTip: 'قوز پشت میز را اصلاح می‌کند و فشار جبرانی روی پایین کمر را کم می‌کند.'
        },
        {
          id: 'd1-pallof',
          superset: 'سوپرست C2',
          nameEn: 'Cable Pallof Press',
          nameFa: 'پالوف پرس سیم‌کش (ضدچرخش کمر)',
          sets: 3,
          reps: '۱۲ تکرار هر طرف',
          minReps: 10,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 45,
          defaultWeight: 12.5,
          muscles: ['شکم عمقی', 'پهلو', 'ثبات کمر'],
          anim: 'pallofPress',
          steps: [
            'به پهلو کنار سیم‌کش بایستید، دسته را با دو دست جلوی سینه بگیرید و صاف به جلو پرس کنید.',
            '۲ ثانیه در برابر چرخیدن تنه مقاومت کنید و برگردید.'
          ],
          spineTip: 'یکی از بهترین حرکات دنیا برای مقاوم کردن کمر بدون هیچ خم‌شدن یا فشار به مهره‌ها.'
        },
        {
          id: 'd1-cardio',
          nameEn: 'Stationary Bike (Zone 2 Fat Burn)',
          nameFa: 'هوازی پایان: ۲۰ دقیقه دوچرخه ثابت',
          sets: 1,
          reps: '۲۰ دقیقه (ضربان ۱۳۰ تا ۱۴۵)',
          workSeconds: 1200,
          restSeconds: 30,
          timed: true,
          muscles: ['چربی‌سوزی', 'قلبی-عروقی', 'ضدفشار کمر'],
          anim: 'bike',
          steps: [
            '۲۰ دقیقه با ریتم تند-متوسط طوری رکاب بزنید که نفس‌نفس ملایم بزنید ولی بتوانید حرف بزنید.',
            'تنه کمی رو به جلو باشد تا مفاصل فاست پشت کمر کاملاً باز بمانند.'
          ],
          spineTip: 'بهترین هوازی چربی‌سوز برای کمردرد حساس به قوس عقب (صفر ضربه و بیشترین کالری‌سوزی).'
        }
      ]
    },

    {
      id: 'day2',
      dayNum: 2,
      dayName: 'روز ۲',
      weekday: 'پایین‌تنه A',
      title: 'پایین‌تنه ایمن برای کمر (چهارسر، باسن و شکم)',
      focus: 'عضله‌سازی قوی پا و باسن بدون فشار عمودی اسکات و ددلیفت',
      location: 'باشگاه محلی',
      duration: '۵۰ دقیقه',
      color: '#22c55e',
      exercises: [
        {
          id: 'd2-goblet-box',
          nameEn: 'Dumbbell Goblet Box Squat (Spine-Safe)',
          nameFa: 'اسکوات گابلت روی نیمکت (جایگزین ایمن پرس پا)',
          sets: 4,
          reps: '۱۰ تا ۱۲ تکرار',
          minReps: 10,
          maxReps: 12,
          stepKg: 2,
          restSeconds: 75,
          defaultWeight: 16,
          muscles: ['چهارسر ران', 'باسن', 'شکم عمقی', 'کالری‌سوزی بالا'],
          anim: 'gobletBoxSquat',
          steps: [
            'یک دمبل را عمودی جلوی سینه بگیرید و جلوی یک نیمکت بایستید.',
            'باسن را به عقب ببرید تا خیلی آرام باسن به نیمکت بخورد (کمر ۱۰۰٪ صاف بدون گرد شدن)، سپس با فشار پاشنه‌ها بلند شوید.'
          ],
          spineTip: 'نیمکت جلوی گرد شدن لگن (Butt Wink) را می‌گیرد و نگه داشتن دمبل جلو سینه شکم را قفل و کمر را کاملاً ایمن می‌کند!'
        },
        {
          id: 'd2-split',
          nameEn: 'Dumbbell Split Squat / Bulgarian Split Squat',
          nameFa: 'اسکات بلغاری یا لانج ثابت با دمبل',
          sets: 3,
          reps: '۱۰ تکرار هر پا',
          minReps: 8,
          maxReps: 12,
          stepKg: 2,
          restSeconds: 75,
          defaultWeight: 12,
          muscles: ['باسن', 'چهارسر ران', 'رفع عدم تقارن لگن'],
          anim: 'splitSquat',
          steps: [
            'یک پا جلو و پای عقب روی زمین یا نیمکت کوتاه؛ تنه را ۱۰ تا ۱۵ درجه رو به جلو متمایل کنید.',
            'آرام پایین بروید و با فشار پاشنه پای جلو بالا بیایید.'
          ],
          spineTip: 'میل ۱۰ درجه به جلو جلوی قوس کمر را می‌گیرد و یک‌سوم اسکات هالتر به ستون فقرات فشار می‌آورد!'
        },
        {
          id: 'd2-ball-curl',
          superset: 'سوپرست A1',
          nameEn: 'Stability Ball Hamstring Curl (No Back Arch)',
          nameFa: 'پشت پا روی توپ جیم‌بال (جایگزین پشت پا خوابیده)',
          sets: 3,
          reps: '۱۲ تا ۱۵ تکرار',
          minReps: 12,
          maxReps: 15,
          restSeconds: 60,
          muscles: ['همسترینگ (پشت ران)', 'باسن', 'شکم عمقی'],
          anim: 'ballLegCurl',
          steps: [
            'به پشت روی مت دراز بکشید و هر دو پاشنه را روی توپ جیم‌بال بگذارید (اگر توپ نبود، دو حوله زیر پاشنه روی کف صاف بگذارید).',
            'باسن را فقط تا خط صاف بالا بیاورید، سپس با پاشنه‌ها توپ را به سمت باسن جمع کنید و در ۳ ثانیه آرام صاف کنید.'
          ],
          spineTip: 'بهترین جایگزین برای باشگاه‌هایی که پشت پا نشسته ندارند — همسترینگ را شدید می‌سوزاند با صفر قوس به عقب روی کمر!'
        },
        {
          id: 'd2-leg-ext',
          superset: 'سوپرست A2',
          nameEn: 'Leg Extension',
          nameFa: 'جلوپا دستگاه نشسته',
          sets: 3,
          reps: '۱۲ تا ۱۵ تکرار',
          minReps: 12,
          maxReps: 15,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 45,
          muscles: ['چهارسر ران (Quads)'],
          anim: 'legExt',
          steps: [
            'باسن را تا انتها عقب ببرید و دستگیره‌های کناری را بگیرید تا لگن تکان نخورد.',
            'پا را تا بالا صاف کنید، ۱ ثانیه مکث کنید و آرام پایین بیاورید.'
          ],
          spineTip: 'صفر فشار روی مهره‌های کمر با بیشترین درگیری عضله ران.'
        },
        {
          id: 'd2-rkc-plank',
          nameEn: 'RKC Forearm Plank (Posterior Pelvic Tilt)',
          nameFa: 'پلانک ساعد قدرتی (ضدقوس کمر)',
          sets: 3,
          reps: '۳۰ تا ۴۰ ثانیه',
          minReps: 30,
          maxReps: 45,
          workSeconds: 35,
          restSeconds: 45,
          timed: true,
          muscles: ['شکم عمقی', 'باسن', 'ضدقوس کمر'],
          anim: 'rkcPlank',
          steps: [
            'روی ساعد قرار بگیرید، آرنج‌ها را به سمت پنجه‌ها بکشید (در ذهن) و باسن + شکم را با حداکثر قدرت سفت کنید.',
            'به محض اینکه حس کردید کمر شل می‌شود، ست را تمام کنید.'
          ],
          spineTip: 'انقباض هم‌زمان باسن و شکم کمر را از قوس بیرون می‌آورد و مثل زره محافظت می‌کند.'
        },
        {
          id: 'd2-incline-walk',
          nameEn: 'Incline Treadmill Walk (6–8% Grade) or Bike',
          nameFa: 'هوازی پایان: ۱۵ دقیقه پیاده‌روی شیب تردمیل',
          sets: 1,
          reps: '۱۵ دقیقه (شیب ۶–۸٪، سرعت ۴.۵)',
          workSeconds: 900,
          restSeconds: 30,
          timed: true,
          muscles: ['چربی‌سوزی ۲ برابری', 'باسن', 'ساق'],
          anim: 'inclineWalk',
          steps: [
            'شیب تردمیل را بین ۶ تا ۸ درصد و سرعت را ۴.۲ تا ۵ km/h بگذارید و بدون گرفتن دستگیره راه بروید.',
            'اگر کمرتان کوچک‌ترین سفتی حس کرد، فوراً جایش بروید روی دوچرخه ثابت.'
          ],
          spineTip: 'برعکس پیاده‌روی صاف، سربالایی لگن را کمی رو به جلو می‌آورد و فشار مفصل فاست کمر را کم می‌کند!'
        }
      ]
    },

    {
      id: 'day3',
      dayNum: 3,
      dayName: 'روز ۳',
      weekday: 'شانه + HIIT',
      title: 'شانه، بازو + انفجار چربی‌سوزی HIIT دوچرخه',
      focus: 'روز ریکاوری کامل ستون فقرات + فرم‌دهی بالاتنه + بالاترین چربی‌سوزی هفته',
      location: 'باشگاه محلی',
      duration: '۵۰ دقیقه',
      color: '#f59e0b',
      exercises: [
        {
          id: 'd3-sh-press',
          superset: 'سوپرست A1',
          nameEn: 'Seated Machine Shoulder Press',
          nameFa: 'پرس سرشانه دستگاه نشسته',
          sets: 4,
          reps: '۱۰ تا ۱۲ تکرار',
          minReps: 10,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 35,
          muscles: ['سرشانه جلو و میانی', 'پشت بازو'],
          anim: 'shoulderPress',
          steps: [
            'پشت را کامل به تکیه‌گاه بچسبانید، شکم را سفت و دنده‌ها را پایین نگه دارید.',
            'دستگیره‌ها را صاف بالا ببرید و با کنترل تا هم‌سطح گوش پایین بیاورید.'
          ],
          spineTip: 'اصلاً سرشانه ایستاده نزنید! مدل نشسته با تکیه‌گاه جلوی قوس خطرناک کمر را می‌گیرد.'
        },
        {
          id: 'd3-lat-raise',
          superset: 'سوپرست A2',
          nameEn: 'Seated Dumbbell Lateral Raise',
          nameFa: 'نشر جانب دمبل نشسته',
          sets: 4,
          reps: '۱۲ تا ۱۵ تکرار',
          minReps: 12,
          maxReps: 15,
          stepKg: 1,
          restSeconds: 60,
          defaultWeight: 8,
          muscles: ['سرشانه میانی (پهنای شانه)'],
          anim: 'lateralRaise',
          steps: [
            'روی میز با پشتی عمودی بنشینید و دمبل‌ها را با آرنج کمی خم تا سطح شانه بالا بیاورید.',
            '۱ ثانیه بالا مکث کنید و در ۲ ثانیه پایین بیاورید.'
          ],
          spineTip: 'نشسته بودن مانع تاب دادن کمر در تکرارهای آخر می‌شود.'
        },
        {
          id: 'd3-inc-curl',
          superset: 'سوپرست B1',
          nameEn: 'Incline Bench Dumbbell Curl',
          nameFa: 'جلوبازو دمبل روی میز شیب‌دار',
          sets: 3,
          reps: '۱۰ تا ۱۲ تکرار',
          minReps: 10,
          maxReps: 12,
          stepKg: 1,
          restSeconds: 45,
          defaultWeight: 10,
          muscles: ['جلوبازو (سر دراز Biceps)'],
          anim: 'inclineDbCurl',
          steps: [
            'روی میز شیب ۶۰ درجه تکیه دهید و بازوها را کنار بدن ثابت نگه دارید.',
            'بدون تکان دادن کمر و شانه، دمبل‌ها را بالا بیاورید و آرام پایین برگردانید.'
          ],
          spineTip: 'تکیه کامل به میز یعنی صفر فشار به کمر و حداکثر رشد جلوبازو.'
        },
        {
          id: 'd3-rope-push',
          superset: 'سوپرست B2',
          nameEn: 'Cable Triceps Rope Pushdown',
          nameFa: 'پشت بازو سیم‌کش با طناب',
          sets: 3,
          reps: '۱۲ تا ۱۵ تکرار',
          minReps: 12,
          maxReps: 15,
          stepKg: 2.5,
          restSeconds: 45,
          defaultWeight: 20,
          muscles: ['پشت بازو (Triceps)'],
          anim: 'tricepPush',
          steps: [
            'کمی رو به جلو متمایل شوید، شکم را قفل و آرنج‌ها را کنار پهلو ثابت نگه دارید.',
            'طناب را تا پایین فشار دهید و دو سرش را از هم باز کنید.'
          ],
          spineTip: 'کمر را صاف و ثابت نگه دارید — با وزن بدن روی طناب نیفتید.'
        },
        {
          id: 'd3-hammer',
          superset: 'سوپرست C1',
          nameEn: 'Seated Dumbbell Hammer Curl',
          nameFa: 'جلوبازو چکشی نشسته',
          sets: 3,
          reps: '۱۲ تکرار',
          minReps: 10,
          maxReps: 12,
          stepKg: 1,
          restSeconds: 45,
          defaultWeight: 10,
          muscles: ['جلوبازو', 'بازویی', 'ساعد'],
          anim: 'seatedHammerCurl',
          steps: [
            'روی نیمکت با تکیه‌گاه بنشینید، کف دست‌ها روبه‌روی هم و دمبل را صاف بالا بیاورید.'
          ],
          spineTip: 'هم ساعد را پر می‌کند و هم بدون تاب کمر اجرا می‌شود.'
        },
        {
          id: 'd3-skull',
          superset: 'سوپرست C2',
          nameEn: 'Flat Bench DB Skullcrusher (Feet Up)',
          nameFa: 'پشت بازو دمبل خوابیده (پاها روی میز)',
          sets: 3,
          reps: '۱۲ تکرار',
          minReps: 10,
          maxReps: 12,
          stepKg: 1,
          restSeconds: 45,
          defaultWeight: 9,
          muscles: ['سر دراز پشت بازو'],
          anim: 'skullcrusher',
          steps: [
            'به پشت روی میز صاف بخوابید و هر دو کف پا را روی میز بگذارید تا کمر کاملاً تخت شود.',
            'فقط از آرنج دمبل‌ها را کنار گوش پایین بیاورید و دوباره صاف کنید.'
          ],
          spineTip: 'گذاشتن پاها روی میز گودی کمر را ۱۰۰٪ صاف و بی‌فشار نگه می‌دارد!'
        },
        {
          id: 'd3-hiit-bike',
          nameEn: 'Low-Impact HIIT Stationary Bike (18 min)',
          nameFa: 'فینیشر انفجاری: ۱۸ دقیقه HIIT دوچرخه ثابت',
          sets: 1,
          reps: '۸–۱۰ دور (۳۰ث تند + ۶۰ث آرام)',
          workSeconds: 1080,
          restSeconds: 30,
          timed: true,
          muscles: ['چربی‌سوزی شدید (EPOC)', 'استقامت قلبی'],
          anim: 'bike',
          steps: [
            '۳ دقیقه آرام گرم کنید ← سپس ۸ تا ۱۰ دور: ۳۰ ثانیه رکاب خیلی سریع و سنگین + ۶۰ ثانیه آرام ← ۳ دقیقه سرد کردن.',
            'می‌توانید از تب «تایمر و HIIT» همین اپ برای شمارش خودکار دورها استفاده کنید!'
          ],
          spineTip: 'بالاترین چربی‌سوزی ممکن با صفر ضربه و صفر فشار روی مهره‌های کمر.'
        }
      ]
    },

    {
      id: 'day4',
      dayNum: 4,
      dayName: 'روز ۴',
      weekday: 'بالاتنه B',
      title: 'بالاتنه حجم و فرم (پهنای پشت، بالاسینه، اصلاح قامت)',
      focus: 'ساختن بالاتنه V-شکل + تقویت دو طرف کمر با پلانک پهلو',
      location: 'باشگاه محلی',
      duration: '۵۵ دقیقه',
      color: '#a855f7',
      exercises: [
        {
          id: 'd4-1arm-dbrow',
          superset: 'سوپرست A1',
          nameEn: 'Single-Arm Supported DB Row',
          nameFa: 'زیربغل تک‌دست دمبل روی میز (کمر صاف)',
          sets: 4,
          reps: '۱۰ تا ۱۲ تکرار هر دست',
          minReps: 10,
          maxReps: 12,
          stepKg: 2,
          restSeconds: 60,
          defaultWeight: 20,
          muscles: ['زیربغل', 'میانه پشت', 'ثبات ضدچرخش'],
          anim: 'singleArmDbRow',
          steps: [
            'یک دست و یک زانو را محکم روی میز بگذارید تا کمر کاملاً افقی و ثابت مثل میز بماند.',
            'دمبل را به سمت لگن عقب بکشید (نه عمودی به سمت شانه) و بدون چرخاندن کمر پایین بیاورید.'
          ],
          spineTip: 'تکیه دست آزاد روی میز فشار را از پایین کمر برمی‌دارد و تعادل چپ و راست پشت را می‌سازد.'
        },
        {
          id: 'd4-mach-inc',
          superset: 'سوپرست A2',
          nameEn: 'Machine Incline Chest Press',
          nameFa: 'پرس بالاسینه دستگاه',
          sets: 4,
          reps: '۱۰ تا ۱۲ تکرار',
          minReps: 10,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 40,
          muscles: ['بالاسینه', 'سرشانه جلو', 'پشت بازو'],
          anim: 'inclinePress',
          steps: [
            'پشت کامل به صندلی چسبیده باشد، کف پاها صاف روی زمین.',
            'با ریتم کنترل‌شده (۱ ثانیه فشار، ۲ ثانیه برگشت) اجرا کنید.'
          ],
          spineTip: 'عالی برای عضله‌سازی سنگین و ایمن بدون نیاز به تعادل کمر.'
        },
        {
          id: 'd4-assisted-pu',
          superset: 'سوپرست B1',
          nameEn: 'Assisted Pull-Up Machine (or 1-Arm Lat)',
          nameFa: 'بارفیکس کمکی دستگاه (یا لت تک‌دست)',
          sets: 3,
          reps: '۱۰ تا ۱۲ تکرار',
          minReps: 8,
          maxReps: 12,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 35,
          muscles: ['پهنای زیربغل (V-Taper)', 'جلوبازو'],
          anim: 'assistedPullup',
          steps: [
            'وزنه کمکی را طوری تنظیم کنید که ۱۰ تا ۱۲ تکرار تمیز بزنید (هرچه وزنه کمکی کمتر، سخت‌تر!).',
            'شکم را کمی سفت نگه دارید تا پاها به عقب تاب نخورند و کمر قوس نگیرد.'
          ],
          spineTip: 'آویزان شدن کنترل‌شده حتی کمی مهره‌های کمر را از هم باز (Decompress) می‌کند!'
        },
        {
          id: 'd4-pecdeck',
          superset: 'سوپرست B2',
          nameEn: 'Pec Deck Chest Fly',
          nameFa: 'پک‌دک / قفسه سینه دستگاه',
          sets: 3,
          reps: '۱۲ تا ۱۵ تکرار',
          minReps: 12,
          maxReps: 15,
          stepKg: 2.5,
          restSeconds: 60,
          defaultWeight: 35,
          muscles: ['سینه (تفکیک و حجم)'],
          anim: 'pecDeck',
          steps: [
            'کمر کامل روی پشتی؛ دست‌ها را با قوس ملایم آرنج روبه‌روی سینه به هم نزدیک کنید.',
            '۱ ثانیه در مرکز مکث کنید و آهسته باز کنید.'
          ],
          spineTip: 'کمر کاملاً تکیه دارد؛ به هیچ وجه سینه را با قوس کمر جلو ندهید.'
        },
        {
          id: 'd4-rev-pec',
          superset: 'سوپرست C1',
          nameEn: 'Reverse Pec Deck (Rear Delts)',
          nameFa: 'فلای معکوس دستگاه (پشت سرشانه)',
          sets: 3,
          reps: '۱۵ تکرار',
          minReps: 12,
          maxReps: 15,
          stepKg: 2.5,
          restSeconds: 45,
          defaultWeight: 25,
          muscles: ['پشت شانه', 'بالای پشت'],
          anim: 'reversePecDeck',
          steps: [
            'رو به دستگاه بنشینید، سینه کامل روی پد؛ دست‌ها را به طرفین و عقب باز کنید.',
            'حرکت را از پشت شانه بزنید و از کمر تاب ندهید.'
          ],
          spineTip: 'سینه روی پد = صفر فشار به پایین کمر.'
        },
        {
          id: 'd4-sideplank',
          superset: 'سوپرست C2',
          nameEn: 'McGill Side Plank',
          nameFa: 'پلانک پهلو مک‌گیل (چپ و راست)',
          sets: 3,
          reps: '۲۵ تا ۳۵ ثانیه هر طرف',
          minReps: 25,
          maxReps: 40,
          workSeconds: 30,
          restSeconds: 45,
          timed: true,
          muscles: ['عضله QL دو طرف کمر', 'پهلو', 'بغل باسن'],
          anim: 'sidePlank',
          steps: [
            'آرنج دقیقاً زیر شانه؛ باسن را بلند کنید تا بدن یک خط صاف شود.',
            'هر دو طرف را به زمان برابر نگه دارید تا عدم تعادل سمت راست کمر برطرف شود.'
          ],
          spineTip: 'ستون فقرات کاملاً خنثی می‌ماند و عضلات محافظ اطراف مهره سمت راست را قوی می‌کند.'
        },
        {
          id: 'd4-cardio',
          nameEn: 'Elliptical or Stationary Bike (20 min)',
          nameFa: 'هوازی پایان: ۲۰ دقیقه اسکی فضایی یا دوچرخه',
          sets: 1,
          reps: '۲۰ دقیقه ریتم تند-متوسط',
          workSeconds: 1200,
          restSeconds: 30,
          timed: true,
          muscles: ['چربی‌سوزی مداوم', 'ریکاوری فعال'],
          anim: 'bike',
          steps: [
            '۲۰ دقیقه بدون ضربه روی اسکی فضایی (بدون پیچاندن کمر) یا دوچرخه ثابت کار کنید.'
          ],
          spineTip: 'روی اسکی فضایی بالاتنه را ثابت نگه دارید و کمر را به چپ و راست نچرخانید.'
        }
      ]
    },

    {
      id: 'day5',
      dayNum: 5,
      dayName: 'روز ۵',
      weekday: 'پایین‌تنه B',
      title: 'پایین‌تنه پشت‌پا و باسن + متابولیک کل بدن',
      focus: 'تقویت زنجیره خلفی (محافظ اصلی کمر) + چربی‌سوزی نهایی هفته',
      location: 'باشگاه محلی',
      duration: '۵۵ دقیقه',
      color: '#ec4899',
      exercises: [
        {
          id: 'd5-hipthrust',
          nameEn: 'Machine Hip Thrust (Neutral Top)',
          nameFa: 'هیپ تراست دستگاه (بدون قوس کمر)',
          sets: 4,
          reps: '۱۰ تا ۱۲ تکرار',
          minReps: 10,
          maxReps: 12,
          stepKg: 5,
          restSeconds: 90,
          defaultWeight: 60,
          muscles: ['باسن (Glute Max)', 'همسترینگ'],
          anim: 'hipThrust',
          steps: [
            'پشت روی پد، چانه کمی به سمت سینه (چشم‌ها به جلو)، شکم سفت و با فشار پاشنه‌ها لگن را بالا ببرید.',
            'در خط کاملاً صاف ۱ ثانیه باسن را منقبض کنید — به هیچ وجه بالاتر نروید که کمر قوس بگیرد!'
          ],
          spineTip: 'باسن قوی بار را از روی کمر برمی‌دارد؛ قانون طلایی: چانه پایین و دنده‌ها قفل!'
        },
        {
          id: 'd5-stepup',
          nameEn: 'Controlled Dumbbell Step-Ups',
          nameFa: 'استپ‌آپ کنترل‌شده با دمبل روی جعبه',
          sets: 3,
          reps: '۱۰ تکرار هر پا',
          minReps: 8,
          maxReps: 12,
          stepKg: 2,
          restSeconds: 75,
          defaultWeight: 10,
          muscles: ['باسن', 'چهارسر', 'چربی‌سوزی وحشتناک'],
          anim: 'stepUp',
          steps: [
            'یک پا را کامل روی جعبه (ارتفاع تا زیر زانو) بگذارید؛ با پای بالا خودتان را بلند کنید (با پای پایین پرتاب نشوید!).',
            'تنه را کمی رو به جلو و کمر را کاملاً صاف نگه دارید.'
          ],
          spineTip: 'عدم تقارن پای راست و چپ را برطرف می‌کند و ضربان قلب را برای چربی‌سوزی بالا می‌برد.'
        },
        {
          id: 'd5-ball-curl',
          superset: 'سوپرست A1',
          nameEn: 'Stability Ball Leg Curl (Slow 3s Negative)',
          nameFa: 'پشت پا توپ جیم‌بال (برگشت آهسته ۳ ثانیه‌ای)',
          sets: 4,
          reps: '۱۰ تا ۱۲ تکرار',
          minReps: 10,
          maxReps: 12,
          restSeconds: 60,
          muscles: ['همسترینگ (پشت ران)', 'باسن', 'ثبات کمر'],
          anim: 'ballLegCurl',
          steps: [
            'پاشنه‌ها روی توپ جیم‌بال (یا سلایدر/حوله روی زمین)؛ باسن در خط صاف باشد.',
            'با قدرت توپ را به سمت باسن جمع کنید و در ۳ ثانیه کامل و آهسته پاها را صاف کنید (یا تک‌پا برای سخت‌تر شدن!).'
          ],
          spineTip: 'هیچ‌وقت سراغ Lying Leg Curl (پشت پا خوابیده) دوپا نروید؛ این حرکت با صفر قوس کمر، همسترینگ قوی‌تر می‌سازد.'
        },
        {
          id: 'd5-calf',
          superset: 'سوپرست A2',
          nameEn: 'Seated Calf Raise',
          nameFa: 'ساق پا دستگاه نشسته',
          sets: 3,
          reps: '۱۵ تکرار',
          minReps: 12,
          maxReps: 15,
          stepKg: 2.5,
          restSeconds: 45,
          defaultWeight: 30,
          muscles: ['ساق پا (Soleus & Gastroc)'],
          anim: 'calfRaise',
          steps: [
            'پاشنه‌ها را تا پایین بکشید، سپس تا حداکثر بالا ببرید و ۱ ثانیه مکث کنید.'
          ],
          spineTip: 'مدل نشسته برعکس ایستاده هیچ وزنه‌ای روی شانه‌ها و ستون فقرات نمی‌گذارد.'
        },
        {
          id: 'd5-suitcase',
          nameEn: 'Single-Arm Suitcase Carry',
          nameFa: 'راه‌رفتن چمدانی تک‌دست (ستاره ضدکمردرد)',
          sets: 3,
          reps: '۳۰ ثانیه هر دست',
          minReps: 25,
          maxReps: 35,
          workSeconds: 30,
          stepKg: 2,
          restSeconds: 45,
          timed: true,
          defaultWeight: 18,
          muscles: ['عضله QL کمر', 'پهلو', 'بغل باسن', 'چربی‌سوزی'],
          anim: 'suitcaseCarry',
          steps: [
            'فقط در یک دست دمبل بگیرید؛ شانه‌ها کاملاً هم‌تراز و ستون فقرات عمودی بماند.',
            '۳۰ ثانیه راه بروید (اجازه ندهید بدنتان کج شود) سپس دست را عوض کنید.'
          ],
          spineTip: 'قوی‌ترین حرکت علمی دکتر مک‌گیل برای رفع ضعف و گرفتگی یک‌طرفه سمت راست کمر.'
        },
        {
          id: 'd5-cardio',
          nameEn: 'Bike or Incline Walk Finisher (15–20 min)',
          nameFa: 'هوازی پایان: ۱۵–۲۰ دقیقه دوچرخه یا شیب تردمیل',
          sets: 1,
          reps: '۱۵ تا ۲۰ دقیقه چربی‌سوزی',
          workSeconds: 1080,
          restSeconds: 30,
          timed: true,
          muscles: ['چربی‌سوزی نهایی هفته'],
          anim: 'bike',
          steps: [
            'با دوچرخه ثابت یا پیاده‌روی شیب ۶ تا ۸ درصد جلسه را تمام کنید، سپس ۲ دقیقه پوزیشن ۹۰-۹۰ انجام دهید.'
          ],
          spineTip: 'بعد از اتمام هوازی حتماً ۲ دقیقه پوزیشن ۹۰-۹۰ را انجام دهید تا کمر کاملاً ریکاوری شود.'
        }
      ]
    }
  ],

  quickFoods: [
    { id: 'egg2', label: '🥚 ۲ تخم‌مرغ آب‌پز', protein: 12, kcal: 150 },
    { id: 'tuna', label: '🐟 ۱ قوطی تن ماهی در آب', protein: 17, kcal: 105 },
    { id: 'cottage', label: '🥣 نصف پنیر کاتیج (250g)', protein: 30, kcal: 210 },
    { id: 'yogurt', label: '🥛 ماست یونانی (250g)', protein: 22, kcal: 160 },
    { id: 'whey', label: '🥤 ۱ اسکوپ پروتئین وی', protein: 25, kcal: 120 },
    { id: 'home', label: '🍛 وعده غذای خانه (گوشت/مرغ)', protein: 35, kcal: 550 }
  ],

  forbidden: [
    { name: 'Lying Leg Curl (پشت پا دستگاه خوابیده)', why: 'باعث قوس شدید کمر زیر فشار همسترینگ می‌شود — حتماً جایش Stability Ball Leg Curl یا پشت پا سیم‌کش تک‌پا بزنید!' },
    { name: 'Heavy Deep Leg Press (پرس پا سنگین با بلند شدن باسن)', why: 'وقتی زانو زیادی به سینه نزدیک شود لگن گرد (Butt Wink) شده و دیسک و مهره ملتهب می‌شود — جایگزین: Goblet Box Squat و Split Squat' },
    { name: 'Outdoor Running / Jogging (دویدن روی زمین سفت)', why: 'با وزن ۹۸ کیلو هر کیلومتر حدود ۱۰۰۰ ضربه ۲۵۰ کیلویی به مهره سمت راست وارد می‌کند — جایگزین: دوچرخه ثابت، HIIT دوچرخه و اسکی فضایی' },
    { name: 'Standing Overhead Press (سرشانه ایستاده)', why: 'فشار عمودی + قوس به عقب کمر — جایگزین: Seated Machine Shoulder Press با تکیه‌گاه' },
    { name: 'Barbell Back Squat & Deadlift (اسکات هالتر و ددلیفت)', why: 'فشار عمودی و برشی سنگین روی مهره‌ها — جایگزین: Goblet Box Squat و Hip Thrust خنثی' },
    { name: 'Bent-Over Barbell Row (زیربغل هالتر خم)', why: 'نگه‌داشتن طولانی کمر در حالت خم زیر وزنه — جایگزین: Chest-Supported Machine Row' },
    { name: 'Back Extension / Cobra / Sit-Ups / Russian Twists', why: 'مستقیماً مفصل فاست سمت راست کمر را فشرده و ملتهب می‌کند — جایگزین: Dead Bug، RKC Plank و Pallof Press' }
  ]
};
