/* SpineSafe Pro — 60fps Biomechanical Exercise Mini-Video Animation Engine (Canvas 2D) */
(function () {
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    const x = Math.max(0, Math.min(1, t));
    return x * x * (3 - 2 * x);
  }

  function interpPose(p1, p2, t) {
    const out = {};
    for (const k of Object.keys(p1)) {
      if (Array.isArray(p1[k])) {
        out[k] = [lerp(p1[k][0], p2[k][0], t), lerp(p1[k][1], p2[k][1], t)];
      } else {
        out[k] = lerp(p1[k], p2[k], t);
      }
    }
    return out;
  }

  // Normalized coordinates on a 360 x 210 stage
  // Joints: head, neck, hip, lSh, lEl, lHa, rSh, rEl, rHa, lKn, lFt, rKn, rFt
  const ANIMATIONS = {
    hip9090: {
      duration: 3.8,
      phases: ['وضعیت شروع ۹۰/۹۰', 'چرخش آرام لگن', 'مکث و باز شدن مفصل', 'برگشت کنترل‌شده'],
      prop: 'mat',
      highlight: ['hip', 'lKn', 'rKn'],
      spineGuide: true,
      poseA: { head: [180, 74], neck: [180, 94], hip: [180, 142], lSh: [162, 98], lEl: [148, 124], lHa: [138, 152], rSh: [198, 98], rEl: [212, 124], rHa: [222, 152], lKn: [142, 148], lFt: [152, 174], rKn: [214, 152], rFt: [244, 158] },
      poseB: { head: [180, 74], neck: [180, 94], hip: [180, 142], lSh: [162, 98], lEl: [148, 124], lHa: [138, 152], rSh: [198, 98], rEl: [212, 124], rHa: [222, 152], lKn: [146, 152], lFt: [116, 158], rKn: [218, 148], rFt: [208, 174] }
    },
    openBook: {
      duration: 4.0,
      phases: ['زانوها قفل به پهلو', 'باز کردن دست مثل کتاب', 'مکث (بالای کمر باز)', 'برگشت آرام'],
      prop: 'mat',
      highlight: ['neck', 'rSh', 'rEl'],
      spineGuide: true,
      poseA: { head: [122, 140], neck: [142, 144], hip: [206, 146], lSh: [146, 148], lEl: [132, 162], lHa: [114, 168], rSh: [146, 140], rEl: [132, 156], rHa: [114, 164], lKn: [238, 122], lFt: [256, 152], rKn: [236, 126], rFt: [254, 154] },
      poseB: { head: [124, 136], neck: [142, 144], hip: [206, 146], lSh: [146, 148], lEl: [132, 162], lHa: [114, 168], rSh: [148, 134], rEl: [176, 108], rHa: [206, 92], lKn: [238, 122], lFt: [256, 152], rKn: [236, 126], rFt: [254, 154] }
    },
    gluteBridge: {
      duration: 3.4,
      phases: ['کمر صاف روی زمین', 'فشار پاشنه و بالا بردن لگن', 'مکث ۲ ثانیه (خط صاف بدون قوس)', 'پایین آمدن آهسته'],
      prop: 'mat',
      highlight: ['hip', 'lKn'],
      spineGuide: true,
      poseA: { head: [98, 160], neck: [118, 164], hip: [192, 166], lSh: [124, 166], lEl: [154, 168], lHa: [186, 170], rSh: [122, 164], rEl: [152, 166], rHa: [184, 168], lKn: [232, 122], lFt: [262, 170], rKn: [236, 124], rFt: [266, 170] },
      poseB: { head: [98, 160], neck: [118, 164], hip: [190, 128], lSh: [124, 166], lEl: [156, 168], lHa: [192, 170], rSh: [122, 164], rEl: [154, 166], rHa: [190, 168], lKn: [236, 110], lFt: [262, 170], rKn: [240, 112], rFt: [266, 170] }
    },
    sideHip: {
      duration: 3.0,
      phases: ['پهلو صاف و لگن ثابت', 'بالا آوردن پا از بغل باسن', 'مکث ۱ ثانیه در اوج', 'پایین آوردن کنترل‌شده'],
      prop: 'mat',
      highlight: ['hip', 'rKn'],
      spineGuide: true,
      poseA: { head: [96, 146], neck: [116, 154], hip: [192, 158], lSh: [118, 160], lEl: [92, 164], lHa: [104, 148], rSh: [122, 150], rEl: [142, 166], rHa: [158, 168], lKn: [232, 166], lFt: [268, 168], rKn: [236, 158], rFt: [282, 160] },
      poseB: { head: [96, 146], neck: [116, 154], hip: [192, 158], lSh: [118, 160], lEl: [92, 164], lHa: [104, 148], rSh: [122, 150], rEl: [142, 166], rHa: [158, 168], lKn: [232, 166], lFt: [268, 168], rKn: [232, 128], rFt: [274, 102] }
    },
    suitcaseCarry: {
      duration: 2.2,
      phases: ['دمبل در یک دست — بدن کاملاً عمودی', 'قدم آرام با شکم قفل', 'شانه‌ها کاملاً هم‌تراز', 'ادامه بدون کج شدن به بغل'],
      prop: 'suitcaseDB',
      highlight: ['hip', 'lSh', 'rSh'],
      spineGuide: true,
      poseA: { head: [180, 38], neck: [180, 56], hip: [180, 110], lSh: [160, 62], lEl: [154, 92], lHa: [152, 120], rSh: [200, 62], rEl: [206, 94], rHa: [208, 124], lKn: [170, 144], lFt: [164, 178], rKn: [192, 142], rFt: [198, 174] },
      poseB: { head: [180, 36], neck: [180, 54], hip: [180, 108], lSh: [160, 60], lEl: [154, 90], lHa: [152, 118], rSh: [200, 60], rEl: [206, 92], rHa: [208, 122], lKn: [172, 140], lFt: [168, 172], rKn: [190, 144], rFt: [194, 178] }
    },
    farmersWalk: {
      duration: 2.2,
      phases: ['دو دمبل هم‌وزن — سینه بالا', 'قدم‌های منظم با کمر قفل', 'شانه‌ها عقب و پایین', 'تنفس منظم و ستون فقرات صاف'],
      prop: 'farmersDB',
      highlight: ['lSh', 'rSh', 'hip'],
      spineGuide: true,
      poseA: { head: [180, 38], neck: [180, 56], hip: [180, 110], lSh: [158, 62], lEl: [152, 94], lHa: [150, 124], rSh: [202, 62], rEl: [208, 94], rHa: [210, 124], lKn: [170, 144], lFt: [164, 178], rKn: [192, 142], rFt: [198, 174] },
      poseB: { head: [180, 36], neck: [180, 54], hip: [180, 108], lSh: [158, 60], lEl: [152, 92], lHa: [150, 122], rSh: [202, 60], rEl: [208, 92], rHa: [210, 122], lKn: [172, 140], lFt: [168, 172], rKn: [190, 144], rFt: [194, 178] }
    },
    inclinePress: {
      duration: 3.2,
      phases: ['کمر چسبیده به میز شیب ۳۰°', 'پایین آوردن دمبل با کنترل', 'پرس به بالا با بازدم', 'بدون قوس دادن به کمر'],
      prop: 'inclineBenchPress',
      highlight: ['rSh', 'rEl'],
      spineGuide: true,
      poseA: { head: [130, 74], neck: [142, 90], hip: [188, 134], lSh: [148, 96], lEl: [138, 122], lHa: [154, 102], rSh: [152, 98], rEl: [142, 124], rHa: [158, 104], lKn: [228, 138], lFt: [240, 176], rKn: [232, 140], rFt: [244, 176] },
      poseB: { head: [130, 74], neck: [142, 90], hip: [188, 134], lSh: [148, 96], lEl: [156, 72], lHa: [162, 46], rSh: [152, 98], rEl: [160, 74], rHa: [166, 48], lKn: [228, 138], lFt: [240, 176], rKn: [232, 140], rFt: [244, 176] }
    },
    chestRow: {
      duration: 3.2,
      phases: ['سینه کامل روی میز — صفر فشار کمر', 'کشیدن دمبل‌ها به سمت لگن', 'مکث ۱ ثانیه و جمع کردن کتف', 'پایین آوردن آهسته'],
      prop: 'inclineBenchRow',
      highlight: ['neck', 'rSh', 'rEl'],
      spineGuide: true,
      poseA: { head: [234, 72], neck: [218, 86], hip: [164, 128], lSh: [212, 92], lEl: [214, 126], lHa: [214, 156], rSh: [208, 94], rEl: [210, 128], rHa: [210, 158], lKn: [138, 154], lFt: [112, 176], rKn: [142, 156], rFt: [116, 176] },
      poseB: { head: [234, 72], neck: [218, 86], hip: [164, 128], lSh: [212, 92], lEl: [182, 106], lHa: [192, 124], rSh: [208, 94], rEl: [178, 108], rHa: [188, 126], lKn: [138, 154], lFt: [112, 176], rKn: [142, 156], rFt: [116, 176] }
    },
    latPulldown: {
      duration: 3.2,
      phases: ['دست‌ها باز روی میله — کمر صاف', 'کشیدن میله تا بالای سینه', 'مکث کوتاه بدون تاب دادن کمر', 'برگشت آهسته به بالا'],
      prop: 'latMachine',
      highlight: ['lSh', 'rSh', 'neck'],
      spineGuide: true,
      poseA: { head: [180, 74], neck: [180, 92], hip: [180, 140], lSh: [162, 98], lEl: [146, 66], lHa: [140, 36], rSh: [198, 98], rEl: [214, 66], rHa: [220, 36], lKn: [160, 144], lFt: [160, 178], rKn: [200, 144], rFt: [200, 178] },
      poseB: { head: [180, 76], neck: [180, 94], hip: [180, 140], lSh: [162, 100], lEl: [142, 122], lHa: [142, 92], rSh: [198, 100], rEl: [218, 122], rHa: [218, 92], lKn: [160, 144], lFt: [160, 178], rKn: [200, 144], rFt: [200, 178] }
    },
    lateralRaise: {
      duration: 3.0,
      phases: ['نشسته با کمر چسبیده به تکیه‌گاه', 'بالا آوردن دمبل تا سطح شانه', 'مکث کوتاه در بالا', 'پایین آوردن با کنترل'],
      prop: 'seatDB',
      highlight: ['lSh', 'rSh'],
      spineGuide: true,
      poseA: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [152, 114], lHa: [148, 138], rSh: [198, 86], rEl: [208, 114], rHa: [212, 138], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] },
      poseB: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [128, 88], lHa: [98, 88], rSh: [198, 86], rEl: [232, 88], rHa: [262, 88], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] }
    },
    pallofPress: {
      duration: 3.4,
      phases: ['دسته سیم‌کش جلوی سینه', 'پرس صاف به جلو (مقاومت ضدچرخش)', 'مکث ۲ ثانیه با شکم قفل', 'برگشت آهسته به سینه'],
      prop: 'pallofCable',
      highlight: ['hip', 'lSh', 'rSh'],
      spineGuide: true,
      poseA: { head: [196, 44], neck: [196, 62], hip: [196, 114], lSh: [182, 68], lEl: [176, 92], lHa: [188, 92], rSh: [210, 68], rEl: [214, 92], rHa: [196, 92], lKn: [184, 146], lFt: [178, 178], rKn: [208, 146], rFt: [214, 178] },
      poseB: { head: [196, 44], neck: [196, 62], hip: [196, 114], lSh: [182, 68], lEl: [172, 84], lHa: [162, 92], rSh: [210, 68], rEl: [196, 84], rHa: [168, 92], lKn: [184, 146], lFt: [178, 178], rKn: [208, 146], rFt: [214, 178] }
    },
    bicepCurl: {
      duration: 2.8,
      phases: ['آرنج‌ها ثابت کنار بدن', 'بالا آوردن دمبل با کنترل', 'انقباض جلوبازو (بدون تاب کمر)', 'پایین آوردن آهسته'],
      prop: 'standingDB',
      highlight: ['rEl', 'rHa'],
      spineGuide: true,
      poseA: { head: [176, 44], neck: [176, 62], hip: [176, 114], lSh: [174, 68], lEl: [176, 98], lHa: [180, 126], rSh: [178, 68], rEl: [180, 98], rHa: [184, 126], lKn: [174, 146], lFt: [172, 178], rKn: [180, 146], rFt: [182, 178] },
      poseB: { head: [176, 44], neck: [176, 62], hip: [176, 114], lSh: [174, 68], lEl: [178, 98], lHa: [202, 78], rSh: [178, 68], rEl: [182, 98], rHa: [206, 78], lKn: [174, 146], lFt: [172, 178], rKn: [180, 146], rFt: [182, 178] }
    },
    gobletSquat: {
      duration: 3.4,
      phases: ['دمبل جلو سینه — کمر صاف', 'پایین رفتن کنترل‌شده از لگن', 'مکث پایین (کمر بدون گرد شدن)', 'فشار پاشنه و ایستادن'],
      prop: 'gobletDB',
      highlight: ['hip', 'rKn', 'lKn'],
      spineGuide: true,
      poseA: { head: [180, 42], neck: [180, 60], hip: [176, 112], lSh: [178, 66], lEl: [192, 92], lHa: [206, 76], rSh: [182, 66], rEl: [196, 92], rHa: [210, 76], lKn: [180, 146], lFt: [178, 178], rKn: [184, 146], rFt: [182, 178] },
      poseB: { head: [190, 74], neck: [184, 92], hip: [152, 138], lSh: [182, 98], lEl: [198, 120], lHa: [212, 102], rSh: [186, 98], rEl: [202, 120], rHa: [216, 102], lKn: [204, 140], lFt: [178, 178], rKn: [208, 140], rFt: [182, 178] }
    },
    reverseLunge: {
      duration: 3.4,
      phases: ['ایستاده صاف با دمبل', 'گام کنترل‌شده به عقب', 'پایین رفتن با تنه صاف', 'فشار پاشنه پای جلو و برگشت'],
      prop: 'standingDB',
      highlight: ['hip', 'rKn'],
      spineGuide: true,
      poseA: { head: [186, 42], neck: [186, 60], hip: [184, 112], lSh: [182, 66], lEl: [182, 98], lHa: [182, 126], rSh: [188, 66], rEl: [188, 98], rHa: [188, 126], lKn: [184, 146], lFt: [182, 178], rKn: [188, 146], rFt: [188, 178] },
      poseB: { head: [194, 68], neck: [188, 86], hip: [176, 134], lSh: [184, 92], lEl: [184, 122], lHa: [184, 148], rSh: [190, 92], rEl: [190, 122], rHa: [190, 148], lKn: [216, 138], lFt: [214, 178], rKn: [148, 168], rFt: [118, 176] }
    },
    hamstringCurl: {
      duration: 3.2,
      phases: ['باسن چسبیده به تشک', 'خم کردن پا با پشت ران', 'مکث ۱ ثانیه در بالا', 'برگشت آهسته ۳ ثانیه‌ای'],
      prop: 'curlBench',
      highlight: ['rKn', 'hip'],
      spineGuide: true,
      poseA: { head: [108, 118], neck: [126, 124], hip: [188, 128], lSh: [130, 128], lEl: [122, 146], lHa: [110, 152], rSh: [132, 126], rEl: [124, 144], rHa: [112, 150], lKn: [236, 130], lFt: [278, 136], rKn: [238, 128], rFt: [280, 134] },
      poseB: { head: [108, 118], neck: [126, 124], hip: [188, 128], lSh: [130, 128], lEl: [122, 146], lHa: [110, 152], rSh: [132, 126], rEl: [124, 144], rHa: [112, 150], lKn: [236, 130], lFt: [204, 92], rKn: [238, 128], rFt: [206, 90] }
    },
    isoBackExt: {
      duration: 4.0,
      phases: ['تنظیم پد زیر استخوان لگن', 'بالا آمدن فقط تا خط صاف!', 'ثابت نگه داشتن ۲۵ ثانیه (بدون قوس!)', 'باسن و شکم کاملاً سفت'],
      prop: 'romanChair',
      highlight: ['hip', 'neck'],
      spineGuide: true,
      poseA: { head: [232, 74], neck: [216, 86], hip: [170, 118], lSh: [210, 90], lEl: [204, 108], lHa: [218, 100], rSh: [214, 92], rEl: [208, 110], rHa: [222, 102], lKn: [138, 142], lFt: [106, 168], rKn: [142, 144], rFt: [110, 170] },
      poseB: { head: [234, 72], neck: [218, 84], hip: [170, 118], lSh: [212, 88], lEl: [206, 106], lHa: [220, 98], rSh: [216, 90], rEl: [210, 108], rHa: [224, 100], lKn: [138, 142], lFt: [106, 168], rKn: [142, 144], rFt: [110, 170] }
    },
    boxingJab: {
      duration: 1.5,
      phases: ['گارد بسته — کمر صاف و خنثی', 'پرتاب جَب سریع با بازدم', 'بازگشت سریع دست به چانه', 'فوت‌ورک سبک روی پنجه'],
      prop: 'boxingGloves',
      highlight: ['rSh', 'rHa', 'hip'],
      spineGuide: true,
      poseA: { head: [174, 44], neck: [172, 62], hip: [168, 112], lSh: [162, 68], lEl: [174, 94], lHa: [192, 74], rSh: [182, 68], rEl: [194, 94], rHa: [208, 76], lKn: [146, 146], lFt: [138, 178], rKn: [190, 146], rFt: [200, 178] },
      poseB: { head: [178, 44], neck: [176, 62], hip: [172, 112], lSh: [164, 68], lEl: [176, 92], lHa: [190, 70], rSh: [188, 66], rEl: [224, 66], rHa: [258, 64], lKn: [150, 146], lFt: [140, 178], rKn: [194, 146], rFt: [204, 178] }
    },
    boxingCross: {
      duration: 1.8,
      phases: ['گارد بسته — شکم سفت', 'چرخش از پاشنه پای عقب و لگن', 'ضربه کراس صاف (بدون قوس کمر)', 'برگشت فوری به گارد'],
      prop: 'boxingGloves',
      highlight: ['hip', 'lSh', 'lHa', 'lFt'],
      spineGuide: true,
      poseA: { head: [172, 44], neck: [170, 62], hip: [166, 112], lSh: [158, 68], lEl: [170, 94], lHa: [186, 72], rSh: [182, 68], rEl: [196, 92], rHa: [208, 76], lKn: [144, 146], lFt: [134, 178], rKn: [190, 146], rFt: [202, 178] },
      poseB: { head: [184, 46], neck: [182, 64], hip: [178, 112], lSh: [190, 66], lEl: [228, 66], lHa: [266, 64], rSh: [172, 68], rEl: [182, 90], rHa: [192, 70], lKn: [158, 148], lFt: [142, 176], rKn: [194, 144], rFt: [204, 178] }
    },
    mcgillCurl: {
      duration: 3.6,
      phases: ['یک پا صاف، یک پا خم — دست زیر کمر', 'بلند کردن فقط سر و شانه (۳ سانت)', 'نگه‌داشتن ۱۰ ثانیه بدون گرد کردن کمر', 'برگشت آرام به زمین'],
      prop: 'mat',
      highlight: ['neck', 'hip'],
      spineGuide: true,
      poseA: { head: [102, 162], neck: [122, 166], hip: [192, 166], lSh: [126, 166], lEl: [154, 168], lHa: [174, 168], rSh: [126, 166], rEl: [154, 168], rHa: [174, 168], lKn: [238, 166], lFt: [284, 168], rKn: [232, 126], rFt: [262, 168] },
      poseB: { head: [108, 146], neck: [128, 154], hip: [192, 166], lSh: [132, 156], lEl: [156, 166], lHa: [174, 168], rSh: [132, 156], rEl: [156, 166], rHa: [174, 168], lKn: [238, 166], lFt: [284, 168], rKn: [232, 126], rFt: [262, 168] }
    },
    sidePlank: {
      duration: 3.6,
      phases: ['آرنج دقیقاً زیر شانه', 'بالا بردن لگن تا خط کاملاً صاف', 'ثابت نگه داشتن با انقباض پهلو و باسن', 'تنفس آرام بدون افتادن لگن'],
      prop: 'mat',
      highlight: ['hip', 'lSh'],
      spineGuide: true,
      poseA: { head: [110, 108], neck: [126, 118], hip: [192, 138], lSh: [128, 124], lEl: [126, 164], lHa: [156, 166], rSh: [132, 112], rEl: [164, 116], rHa: [192, 132], lKn: [234, 152], lFt: [274, 168], rKn: [236, 150], rFt: [276, 166] },
      poseB: { head: [110, 104], neck: [126, 114], hip: [192, 132], lSh: [128, 120], lEl: [126, 164], lHa: [156, 166], rSh: [132, 108], rEl: [164, 112], rHa: [192, 126], lKn: [234, 148], lFt: [274, 168], rKn: [236, 146], rFt: [276, 166] }
    },
    briskWalk: {
      duration: 1.4,
      phases: ['سینه بالا و نگاه رو به جلو', 'قدم‌های تند و منظم', 'حرکت آزاد دست‌ها', 'خون‌رسانی عالی و چربی‌سوزی'],
      prop: 'ground',
      highlight: ['hip', 'lKn', 'rKn'],
      spineGuide: true,
      poseA: { head: [182, 42], neck: [180, 60], hip: [176, 112], lSh: [176, 66], lEl: [160, 94], lHa: [150, 112], rSh: [182, 66], rEl: [198, 92], rHa: [212, 108], lKn: [160, 146], lFt: [142, 178], rKn: [196, 146], rFt: [212, 176] },
      poseB: { head: [182, 40], neck: [180, 58], hip: [176, 110], lSh: [176, 64], lEl: [196, 90], lHa: [210, 106], rSh: [182, 64], rEl: [160, 94], rHa: [150, 112], lKn: [196, 146], lFt: [212, 176], rKn: [160, 146], rFt: [142, 178] }
    },
    floorPress: {
      duration: 3.0,
      phases: ['کمر کاملاً تخت روی مت', 'آرنج‌ها تا تماس با زمین', 'پرس صاف به سمت سقف', 'کاملاً ایمن برای کمر'],
      prop: 'floorPressDB',
      highlight: ['rSh', 'rEl'],
      spineGuide: true,
      poseA: { head: [104, 158], neck: [124, 164], hip: [194, 166], lSh: [130, 164], lEl: [138, 168], lHa: [142, 134], rSh: [134, 162], rEl: [142, 166], rHa: [146, 132], lKn: [234, 126], lFt: [262, 168], rKn: [238, 128], rFt: [266, 168] },
      poseB: { head: [104, 158], neck: [124, 164], hip: [194, 166], lSh: [130, 164], lEl: [134, 128], lHa: [136, 94], rSh: [134, 162], rEl: [138, 126], rHa: [140, 92], lKn: [234, 126], lFt: [262, 168], rKn: [238, 128], rFt: [266, 168] }
    },
    halfKneelRow: {
      duration: 3.0,
      phases: ['حالت نیمه‌زانو — کمر عمودی', 'کشیدن دسته به سمت پهلو', 'بدون چرخاندن تنه', 'برگشت کنترل‌شده'],
      prop: 'lowCable',
      highlight: ['rSh', 'rEl', 'hip'],
      spineGuide: true,
      poseA: { head: [204, 66], neck: [204, 84], hip: [204, 134], lSh: [200, 90], lEl: [170, 98], lHa: [142, 102], rSh: [208, 90], rEl: [212, 118], rHa: [208, 132], lKn: [166, 138], lFt: [166, 176], rKn: [206, 174], rFt: [242, 174] },
      poseB: { head: [204, 66], neck: [204, 84], hip: [204, 134], lSh: [200, 90], lEl: [224, 114], lHa: [202, 122], rSh: [208, 90], rEl: [212, 118], rHa: [208, 132], lKn: [166, 138], lFt: [166, 176], rKn: [206, 174], rFt: [242, 174] }
    },
    facePull: {
      duration: 3.0,
      phases: ['گرفتن طناب هم‌سطح پیشانی', 'کشیدن به سمت گوش‌ها و باز کردن', 'مکث ۲ ثانیه و جمع کردن کتف', 'برگشت آهسته'],
      prop: 'highCable',
      highlight: ['neck', 'lSh', 'rSh'],
      spineGuide: true,
      poseA: { head: [214, 46], neck: [214, 64], hip: [214, 114], lSh: [210, 70], lEl: [176, 66], lHa: [144, 60], rSh: [218, 70], rEl: [182, 68], rHa: [150, 62], lKn: [204, 146], lFt: [198, 178], rKn: [222, 146], rFt: [226, 178] },
      poseB: { head: [214, 46], neck: [214, 64], hip: [214, 114], lSh: [210, 70], lEl: [232, 62], lHa: [210, 50], rSh: [218, 70], rEl: [238, 64], rHa: [216, 52], lKn: [204, 146], lFt: [198, 178], rKn: [222, 146], rFt: [226, 178] }
    },
    tricepPush: {
      duration: 2.6,
      phases: ['آرنج‌ها قفل کنار بدن', 'فشار به پایین تا صاف شدن دست', 'مکث ۱ ثانیه در پایین', 'برگشت کنترل‌شده'],
      prop: 'tricepCable',
      highlight: ['lEl', 'rEl'],
      spineGuide: true,
      poseA: { head: [208, 44], neck: [208, 62], hip: [208, 114], lSh: [206, 68], lEl: [202, 96], lHa: [174, 84], rSh: [210, 68], rEl: [206, 96], rHa: [178, 84], lKn: [202, 146], lFt: [198, 178], rKn: [214, 146], rFt: [216, 178] },
      poseB: { head: [208, 44], neck: [208, 62], hip: [208, 114], lSh: [206, 68], lEl: [202, 96], lHa: [198, 130], rSh: [210, 68], rEl: [206, 96], rHa: [202, 130], lKn: [202, 146], lFt: [198, 178], rKn: [214, 146], rFt: [216, 178] }
    },
    deadBug: {
      duration: 4.0,
      phases: ['کمر محکم چسبیده به زمین', 'باز کردن دست و پای مخالف آهسته', 'مکث نزدیک زمین بدون قوس کمر', 'برگشت و تعویض سمت'],
      prop: 'mat',
      highlight: ['hip', 'lSh', 'rKn'],
      spineGuide: true,
      poseA: { head: [104, 160], neck: [124, 166], hip: [192, 166], lSh: [130, 164], lEl: [130, 134], lHa: [130, 104], rSh: [134, 164], rEl: [134, 134], rHa: [134, 104], lKn: [196, 124], lFt: [232, 124], rKn: [200, 124], rFt: [236, 124] },
      poseB: { head: [104, 160], neck: [124, 166], hip: [192, 166], lSh: [130, 164], lEl: [98, 152], lHa: [68, 146], rSh: [134, 164], rEl: [134, 134], rHa: [134, 104], lKn: [196, 124], lFt: [232, 124], rKn: [236, 152], rFt: [278, 158] }
    },
    legPress: {
      duration: 3.4,
      phases: ['باسن و کمر قفل روی صندلی', 'پایین آوردن تا ۹۰ درجه زانو', 'باسن اصلاً بلند نشود!', 'هل دادن با پاشنه پا'],
      prop: 'legPressMachine',
      highlight: ['lKn', 'rKn', 'hip'],
      spineGuide: true,
      poseA: { head: [108, 108], neck: [124, 122], hip: [164, 152], lSh: [130, 126], lEl: [148, 146], lHa: [164, 156], rSh: [132, 128], rEl: [150, 148], rHa: [166, 158], lKn: [188, 114], lFt: [224, 92], rKn: [192, 116], rFt: [228, 94] },
      poseB: { head: [108, 108], neck: [124, 122], hip: [164, 152], lSh: [130, 126], lEl: [148, 146], lHa: [164, 156], rSh: [132, 128], rEl: [150, 148], rHa: [166, 158], lKn: [212, 116], lFt: [256, 76], rKn: [216, 118], rFt: [260, 78] }
    },
    splitSquat: {
      duration: 3.4,
      phases: ['پای عقب روی میز — کمر صاف', 'پایین رفتن کنترل‌شده', 'فشار پاشنه پای جلو', 'عضله‌سازی عالی باسن و ران'],
      prop: 'splitBench',
      highlight: ['hip', 'rKn'],
      spineGuide: true,
      poseA: { head: [204, 42], neck: [202, 60], hip: [196, 112], lSh: [198, 66], lEl: [198, 96], lHa: [198, 126], rSh: [204, 66], rEl: [204, 96], rHa: [204, 126], lKn: [166, 138], lFt: [134, 136], rKn: [208, 146], rFt: [212, 178] },
      poseB: { head: [210, 68], neck: [204, 86], hip: [190, 136], lSh: [200, 92], lEl: [200, 122], lHa: [200, 150], rSh: [206, 92], rEl: [206, 122], rHa: [206, 150], lKn: [164, 162], lFt: [134, 136], rKn: [222, 140], rFt: [212, 178] }
    },
    seatedRow: {
      duration: 3.0,
      phases: ['تنه کاملاً عمودی مثل مجسمه', 'کشیدن دسته به سمت ناف', 'مکث و جمع کردن کتف‌ها', 'برگشت آهسته بدون خم کردن کمر'],
      prop: 'seatedRowMachine',
      highlight: ['neck', 'lSh', 'rSh'],
      spineGuide: true,
      poseA: { head: [216, 68], neck: [216, 86], hip: [216, 140], lSh: [212, 92], lEl: [182, 108], lHa: [152, 120], rSh: [220, 92], rEl: [188, 110], rHa: [158, 122], lKn: [176, 144], lFt: [142, 168], rKn: [180, 146], rFt: [146, 170] },
      poseB: { head: [216, 68], neck: [216, 86], hip: [216, 140], lSh: [212, 92], lEl: [236, 118], lHa: [208, 124], rSh: [220, 92], rEl: [242, 120], rHa: [214, 126], lKn: [176, 144], lFt: [142, 168], rKn: [180, 146], rFt: [146, 170] }
    },
    pushup: {
      duration: 3.0,
      phases: ['دست روی میز — بدن یک خط صاف', 'پایین بردن سینه با شکم قفل', 'بدون افتادن کمر به پایین', 'فشار به بالا با بازدم'],
      prop: 'pushupBench',
      highlight: ['rSh', 'rEl', 'hip'],
      spineGuide: true,
      poseA: { head: [224, 62], neck: [210, 74], hip: [156, 116], lSh: [206, 78], lEl: [216, 102], lHa: [226, 124], rSh: [208, 80], rEl: [218, 104], rHa: [228, 126], lKn: [122, 146], lFt: [92, 174], rKn: [124, 148], rFt: [94, 176] },
      poseB: { head: [236, 86], neck: [220, 96], hip: [162, 130], lSh: [216, 100], lEl: [198, 114], lHa: [226, 124], rSh: [218, 102], rEl: [200, 116], rHa: [228, 126], lKn: [126, 152], lFt: [92, 174], rKn: [128, 154], rFt: [94, 176] }
    },
    bike: {
      duration: 1.2,
      phases: ['دوچرخه ثابت — کمر کمی رو به جلو', 'رکاب منظم بدون ضربه به مهره', 'مفاصل کمر کاملاً باز و راحت', 'چربی‌سوزی بالا و ایمن'],
      prop: 'bikeProp',
      highlight: ['hip', 'lKn', 'rKn'],
      spineGuide: true,
      poseA: { head: [194, 48], neck: [184, 66], hip: [156, 110], lSh: [186, 72], lEl: [208, 84], lHa: [230, 80], rSh: [188, 72], rEl: [210, 84], rHa: [232, 80], lKn: [196, 116], lFt: [196, 148], rKn: [186, 140], rFt: [212, 166] },
      poseB: { head: [194, 48], neck: [184, 66], hip: [156, 110], lSh: [186, 72], lEl: [208, 84], lHa: [230, 80], rSh: [188, 72], rEl: [210, 84], rHa: [232, 80], lKn: [186, 140], lFt: [212, 166], rKn: [196, 116], rFt: [196, 148] }
    },
    catCamel: {
      duration: 3.8,
      phases: ['حالت چهار دست‌وپا — کمر خنثی', 'گرد کردن آرام پشت به سمت سقف', 'مکث و باز کردن مهره‌ها', 'برگشت فقط تا حالت صاف (گود نکن!)'],
      prop: 'mat',
      highlight: ['neck', 'hip'],
      spineGuide: true,
      poseA: { head: [240, 108], neck: [220, 114], hip: [148, 116], lSh: [216, 118], lEl: [216, 146], lHa: [216, 172], rSh: [220, 118], rEl: [220, 146], rHa: [220, 172], lKn: [148, 170], lFt: [112, 172], rKn: [152, 170], rFt: [116, 172] },
      poseB: { head: [238, 120], neck: [216, 102], hip: [150, 104], lSh: [216, 114], lEl: [216, 144], lHa: [216, 172], rSh: [220, 114], rEl: [220, 144], rHa: [220, 172], lKn: [148, 170], lFt: [112, 172], rKn: [152, 170], rFt: [116, 172] }
    },
    hipFlexor: {
      duration: 4.0,
      phases: ['زانو روی تشک — باسن را سفت کن', 'حرکت آرام ۵ سانت به جلو (بدون قوس!)', 'کشش جلوی ران و لگن ۳۰ ثانیه', 'کمر کاملاً عمودی و قفل'],
      prop: 'mat',
      highlight: ['hip', 'rKn'],
      spineGuide: true,
      poseA: { head: [176, 56], neck: [176, 74], hip: [176, 126], lSh: [174, 80], lEl: [174, 108], lHa: [176, 126], rSh: [178, 80], rEl: [178, 108], rHa: [180, 126], lKn: [218, 130], lFt: [218, 172], rKn: [174, 172], rFt: [134, 172] },
      poseB: { head: [192, 58], neck: [192, 76], hip: [192, 128], lSh: [190, 82], lEl: [190, 110], lHa: [192, 128], rSh: [194, 82], rEl: [194, 110], rHa: [196, 128], lKn: [228, 132], lFt: [220, 172], rKn: [170, 172], rFt: [130, 172] }
    },
    birdDog: {
      duration: 4.0,
      phases: ['چهار دست‌وپا — شکم سفت و کمر صاف', 'هل دادن پاشنه مستقیم به عقب (نه بالا!)', 'مکث ۳ ثانیه با ثبات کامل کمر', 'برگشت آهسته و تعویض سمت'],
      prop: 'mat',
      highlight: ['hip', 'rSh', 'lFt'],
      spineGuide: true,
      poseA: { head: [238, 108], neck: [218, 114], hip: [148, 116], lSh: [214, 118], lEl: [214, 146], lHa: [214, 172], rSh: [218, 118], rEl: [218, 146], rHa: [218, 172], lKn: [148, 170], lFt: [112, 172], rKn: [152, 170], rFt: [116, 172] },
      poseB: { head: [238, 108], neck: [218, 114], hip: [148, 116], lSh: [214, 118], lEl: [214, 146], lHa: [214, 172], rSh: [218, 114], rEl: [252, 110], rHa: [286, 108], lKn: [112, 116], lFt: [74, 116], rKn: [152, 170], rFt: [116, 172] }
    },
    seatedLegCurl: {
      duration: 3.2,
      phases: ['نشسته با کمر قفل روی پشتی', 'خم کردن پاها به زیر صندلی', 'مکث ۱ ثانیه در اوج انقباض همسترینگ', 'برگشت آهسته ۳ ثانیه‌ای'],
      prop: 'seatedLegMachine',
      highlight: ['lKn', 'rKn'],
      spineGuide: true,
      poseA: { head: [134, 62], neck: [138, 80], hip: [148, 130], lSh: [140, 86], lEl: [154, 114], lHa: [168, 128], rSh: [144, 86], rEl: [158, 114], rHa: [172, 128], lKn: [200, 128], lFt: [248, 130], rKn: [204, 130], rFt: [252, 132] },
      poseB: { head: [134, 62], neck: [138, 80], hip: [148, 130], lSh: [140, 86], lEl: [154, 114], lHa: [168, 128], rSh: [144, 86], rEl: [158, 114], rHa: [172, 128], lKn: [200, 128], lFt: [184, 174], rKn: [204, 130], rFt: [188, 176] }
    },
    legExt: {
      duration: 3.0,
      phases: ['نشسته با کمر چسبیده به پشتی', 'صاف کردن کامل زانو با چهارسر', 'مکث ۱ تا ۲ ثانیه در بالا', 'پایین آوردن با کنترل'],
      prop: 'seatedLegMachine',
      highlight: ['lKn', 'rKn'],
      spineGuide: true,
      poseA: { head: [134, 62], neck: [138, 80], hip: [148, 130], lSh: [140, 86], lEl: [154, 114], lHa: [168, 128], rSh: [144, 86], rEl: [158, 114], rHa: [172, 128], lKn: [200, 128], lFt: [194, 174], rKn: [204, 130], rFt: [198, 176] },
      poseB: { head: [134, 62], neck: [138, 80], hip: [148, 130], lSh: [140, 86], lEl: [154, 114], lHa: [168, 128], rSh: [144, 86], rEl: [158, 114], rHa: [172, 128], lKn: [200, 128], lFt: [250, 124], rKn: [204, 130], rFt: [254, 126] }
    },
    shoulderPress: {
      duration: 3.0,
      phases: ['پشت کامل روی صندلی — دنده‌ها پایین', 'پرس صاف به بالا با بازدم', 'بدون هیچ قوس در پایین کمر!', 'پایین آوردن تا هم‌سطح گوش'],
      prop: 'seatDB',
      highlight: ['lSh', 'rSh', 'rEl'],
      spineGuide: true,
      poseA: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [136, 94], lHa: [138, 66], rSh: [198, 86], rEl: [224, 94], rHa: [222, 66], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] },
      poseB: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [156, 56], lHa: [162, 28], rSh: [198, 86], rEl: [204, 56], rHa: [198, 28], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] }
    },
    skullcrusher: {
      duration: 3.0,
      phases: ['پاها روی میز — کمر ۱۰۰٪ تخت و ایمن', 'خم کردن فقط از آرنج کنار سر', 'باز کردن کامل پشت بازو', 'شانه و کمر کاملاً بی‌حرکت'],
      prop: 'flatBenchFeetUp',
      highlight: ['rEl', 'rHa'],
      spineGuide: true,
      poseA: { head: [106, 126], neck: [126, 132], hip: [194, 134], lSh: [132, 132], lEl: [132, 98], lHa: [132, 64], rSh: [136, 130], rEl: [136, 96], rHa: [136, 62], lKn: [226, 98], lFt: [252, 134], rKn: [230, 100], rFt: [256, 134] },
      poseB: { head: [106, 126], neck: [126, 132], hip: [194, 134], lSh: [132, 132], lEl: [128, 98], lHa: [102, 114], rSh: [136, 130], rEl: [132, 96], rHa: [106, 112], lKn: [226, 98], lFt: [252, 134], rKn: [230, 100], rFt: [256, 134] }
    },
    pecDeck: {
      duration: 3.0,
      phases: ['پشت کامل چسبیده به دستگاه', 'بستن دست‌ها روبه‌روی سینه', 'مکث ۱ ثانیه در اوج انقباض سینه', 'باز کردن آهسته و کنترل‌شده'],
      prop: 'seatDB',
      highlight: ['lSh', 'rSh'],
      spineGuide: true,
      poseA: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [124, 92], lHa: [116, 72], rSh: [198, 86], rEl: [236, 92], rHa: [244, 72], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] },
      poseB: { head: [180, 62], neck: [180, 80], hip: [180, 132], lSh: [162, 86], lEl: [160, 96], lHa: [176, 86], rSh: [198, 86], rEl: [200, 96], rHa: [184, 86], lKn: [164, 140], lFt: [164, 178], rKn: [196, 140], rFt: [196, 178] }
    },
    stepUp: {
      duration: 3.2,
      phases: ['یک پا کامل روی جعبه — تنه کمی جلو', 'فشار پاشنه پای بالا و بلند شدن', 'توقف بالا با باسن سفت', 'پایین آمدن آهسته و کنترل‌شده'],
      prop: 'boxStep',
      highlight: ['hip', 'rKn'],
      spineGuide: true,
      poseA: { head: [152, 50], neck: [152, 68], hip: [150, 118], lSh: [148, 74], lEl: [148, 102], lHa: [148, 126], rSh: [154, 74], rEl: [154, 102], rHa: [154, 126], lKn: [150, 150], lFt: [148, 180], rKn: [192, 118], rFt: [204, 142] },
      poseB: { head: [206, 26], neck: [206, 44], hip: [204, 92], lSh: [200, 50], lEl: [200, 78], lHa: [200, 104], rSh: [208, 50], rEl: [208, 78], rHa: [208, 104], lKn: [194, 122], lFt: [186, 140], rKn: [206, 118], rFt: [204, 142] }
    },
    calfRaise: {
      duration: 2.6,
      phases: ['نشسته — صفر فشار روی ستون فقرات', 'بالا آوردن کامل پاشنه پا', 'مکث ۱ ثانیه در اوج انقباض ساق', 'پایین آمدن کامل برای کشش ساق'],
      prop: 'seatedLegMachine',
      highlight: ['lFt', 'rFt'],
      spineGuide: true,
      poseA: { head: [134, 62], neck: [138, 80], hip: [148, 130], lSh: [140, 86], lEl: [164, 108], lHa: [192, 122], rSh: [144, 86], rEl: [168, 108], rHa: [196, 122], lKn: [200, 130], lFt: [200, 178], rKn: [204, 132], rFt: [204, 178] },
      poseB: { head: [134, 62], neck: [138, 80], hip: [148, 130], lSh: [140, 86], lEl: [164, 104], lHa: [192, 114], rSh: [144, 86], rEl: [168, 104], rHa: [196, 114], lKn: [200, 116], lFt: [204, 174], rKn: [204, 118], rFt: [208, 174] }
    },
    rkcPlank: {
      duration: 3.6,
      phases: ['ساعد روی تشک — بدن کاملاً خط صاف', 'انقباض محکم باسن و شکم', 'اجازه نده کمر به سمت زمین گود شود!', 'تنفس کوتاه و کنترل‌شده'],
      prop: 'mat',
      highlight: ['hip', 'neck'],
      spineGuide: true,
      poseA: { head: [248, 116], neck: [230, 122], hip: [162, 134], lSh: [226, 128], lEl: [226, 168], lHa: [256, 168], rSh: [230, 128], rEl: [230, 168], rHa: [260, 168], lKn: [118, 152], lFt: [84, 170], rKn: [122, 152], rFt: [88, 170] },
      poseB: { head: [248, 114], neck: [230, 120], hip: [162, 128], lSh: [226, 126], lEl: [226, 168], lHa: [256, 168], rSh: [230, 126], rEl: [230, 168], rHa: [260, 168], lKn: [118, 150], lFt: [84, 170], rKn: [122, 150], rFt: [88, 170] }
    },
    cooldown9090: {
      duration: 4.5,
      phases: ['پوزیشن ۹۰-۹۰ — ساق پاها روی نیمکت', 'تنفس عمیق شکمی (۴ ثانیه دم)', 'بازدم طولانی (۶ ثانیه) — رها کردن کمر', 'تخلیه کامل فشار مفصل سمت راست'],
      prop: 'bench9090',
      highlight: ['hip'],
      spineGuide: true,
      poseA: { head: [96, 162], neck: [116, 166], hip: [188, 166], lSh: [124, 166], lEl: [152, 168], lHa: [176, 156], rSh: [126, 164], rEl: [154, 166], rHa: [178, 154], lKn: [194, 116], lFt: [254, 118], rKn: [198, 118], rFt: [258, 120] },
      poseB: { head: [96, 162], neck: [116, 166], hip: [188, 166], lSh: [124, 166], lEl: [152, 168], lHa: [176, 150], rSh: [126, 164], rEl: [154, 166], rHa: [178, 148], lKn: [194, 116], lFt: [254, 118], rKn: [198, 118], rFt: [258, 120] }
    }
  };

  function drawProp(ctx, prop, pose, accent) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Floor line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 182);
    ctx.lineTo(336, 182);
    ctx.stroke();

    if (prop === 'mat' || prop === 'floorPressDB') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(60, 172, 240, 10, 5);
      ctx.fill();
      ctx.stroke();
    }

    if (prop === 'inclineBenchPress') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(126, 104); ctx.lineTo(186, 146); ctx.lineTo(222, 146);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(148, 120); ctx.lineTo(148, 180);
      ctx.moveTo(206, 146); ctx.lineTo(206, 180);
      ctx.stroke();
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent);
    }

    if (prop === 'inclineBenchRow') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(220, 98); ctx.lineTo(162, 140);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(194, 118); ctx.lineTo(194, 180);
      ctx.moveTo(164, 140); ctx.lineTo(164, 180);
      ctx.stroke();
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent);
    }

    if (prop === 'latMachine') {
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(180, 14); ctx.lineTo(180, pose.lHa[1]);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(pose.lHa[0] - 12, pose.lHa[1]); ctx.lineTo(pose.rHa[0] + 12, pose.rHa[1]);
      ctx.stroke();
      // Seat
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(156, 148); ctx.lineTo(204, 148);
      ctx.moveTo(180, 148); ctx.lineTo(180, 180);
      ctx.stroke();
    }

    if (prop === 'seatDB') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(164, 140); ctx.lineTo(196, 140);
      ctx.moveTo(180, 140); ctx.lineTo(180, 180);
      ctx.stroke();
      drawDumbbell(ctx, pose.lHa[0], pose.lHa[1], accent);
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent);
    }

    if (prop === 'pallofCable' || prop === 'lowCable' || prop === 'highCable' || prop === 'tricepCable' || prop === 'seatedRowMachine') {
      const anchorY = prop === 'highCable' ? 58 : prop === 'tricepCable' ? 20 : prop === 'seatedRowMachine' ? 124 : prop === 'lowCable' ? 104 : 92;
      const anchorX = prop === 'tricepCable' ? 170 : 72;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(anchorX, 16); ctx.lineTo(anchorX, 180);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.lineTo(pose.lHa[0], pose.lHa[1]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (prop === 'seatedRowMachine') {
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(194, 148); ctx.lineTo(240, 148);
        ctx.moveTo(216, 148); ctx.lineTo(216, 180);
        ctx.stroke();
      }
    }

    if (prop === 'suitcaseDB') {
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1] + 4, accent, 14);
    }
    if (prop === 'farmersDB') {
      drawDumbbell(ctx, pose.lHa[0], pose.lHa[1] + 4, accent, 12);
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1] + 4, accent, 12);
    }
    if (prop === 'standingDB' || prop === 'floorPressDB') {
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent, 11);
    }
    if (prop === 'gobletDB') {
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent, 13);
    }
    if (prop === 'curlBench') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(106, 138); ctx.lineTo(240, 138);
      ctx.moveTo(132, 138); ctx.lineTo(132, 180);
      ctx.moveTo(222, 138); ctx.lineTo(222, 180);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(pose.rFt[0], pose.rFt[1], 7, 0, Math.PI * 2);
      ctx.fill();
    }
    if (prop === 'romanChair') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(104, 174); ctx.lineTo(166, 128);
      ctx.moveTo(162, 132); ctx.lineTo(174, 180);
      ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(156, 120, 22, 12, 4);
      ctx.fill();
    }
    if (prop === 'legPressMachine') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(104, 118); ctx.lineTo(162, 160); ctx.lineTo(188, 160);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(pose.rFt[0] + 6, pose.rFt[1] - 24);
      ctx.lineTo(pose.rFt[0] + 18, pose.rFt[1] + 20);
      ctx.stroke();
    }
    if (prop === 'splitBench' || prop === 'pushupBench') {
      const bx = prop === 'pushupBench' ? 216 : 100;
      const bw = prop === 'pushupBench' ? 60 : 54;
      const by = prop === 'pushupBench' ? 128 : 138;
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 10, 4);
      ctx.fill();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx + 10, by + 10); ctx.lineTo(bx + 10, 180);
      ctx.moveTo(bx + bw - 10, by + 10); ctx.lineTo(bx + bw - 10, 180);
      ctx.stroke();
    }
    if (prop === 'boxingGloves') {
      // Subtle punch bag silhouette on the right
      ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(274, 24, 34, 106, 14);
      ctx.fill();
      ctx.stroke();
    }
    if (prop === 'bikeProp') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(142, 178); ctx.lineTo(246, 178);
      ctx.moveTo(156, 118); ctx.lineTo(192, 158); ctx.lineTo(234, 82);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(204, 156, 20, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (prop === 'seatedLegMachine') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(130, 82); ctx.lineTo(140, 138); ctx.lineTo(202, 138);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(148, 138); ctx.lineTo(148, 180);
      ctx.moveTo(194, 138); ctx.lineTo(194, 180);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(pose.rFt[0], pose.rFt[1], 7, 0, Math.PI * 2);
      ctx.fill();
    }
    if (prop === 'flatBenchFeetUp') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(100, 140); ctx.lineTo(264, 140);
      ctx.moveTo(122, 140); ctx.lineTo(122, 180);
      ctx.moveTo(244, 140); ctx.lineTo(244, 180);
      ctx.stroke();
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent, 10);
    }
    if (prop === 'boxStep') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(184, 144, 72, 36, 6);
      ctx.fill();
      ctx.stroke();
      drawDumbbell(ctx, pose.rHa[0], pose.rHa[1], accent, 10);
    }
    if (prop === 'bench9090') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(60, 172, 240, 10, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(204, 122, 74, 50, 6);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDumbbell(ctx, x, y, color, r = 10) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x - r, y - 5, r * 2, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawLimb(ctx, a, b, width, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }

  function drawFigure(ctx, pose, animDef, accent) {
    const backLimb = '#64748b';
    const frontLimb = '#e2e8f0';
    const torsoColor = '#f8fafc';

    // Back limbs
    drawLimb(ctx, pose.hip, pose.lKn, 8, backLimb);
    drawLimb(ctx, pose.lKn, pose.lFt, 7, backLimb);
    drawLimb(ctx, pose.lSh, pose.lEl, 6.5, backLimb);
    drawLimb(ctx, pose.lEl, pose.lHa, 5.5, backLimb);

    // Torso (spine)
    drawLimb(ctx, pose.neck, pose.hip, 11, torsoColor);

    // Green Neutral-Spine alignment guide line!
    if (animDef.spineGuide) {
      ctx.save();
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(pose.neck[0], pose.neck[1]);
      ctx.lineTo(pose.hip[0], pose.hip[1]);
      ctx.stroke();
      ctx.restore();
    }

    // Front limbs
    drawLimb(ctx, pose.hip, pose.rKn, 8.5, frontLimb);
    drawLimb(ctx, pose.rKn, pose.rFt, 7.5, frontLimb);
    drawLimb(ctx, pose.rSh, pose.rEl, 7, frontLimb);
    drawLimb(ctx, pose.rEl, pose.rHa, 6, frontLimb);

    // Head
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(pose.head[0], pose.head[1], 11, 0, Math.PI * 2);
    ctx.fill();

    // Boxing gloves highlight
    if (animDef.prop === 'boxingGloves') {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(pose.lHa[0], pose.lHa[1], 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(pose.rHa[0], pose.rHa[1], 8.5, 0, Math.PI * 2); ctx.fill();
    }

    // Active muscle glow pulses
    if (animDef.highlight) {
      for (const j of animDef.highlight) {
        const pt = pose[j];
        if (!pt) continue;
        ctx.save();
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  class ExercisePlayer {
    constructor(canvas, animKey, accentColor, onPhaseChange) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.animDef = ANIMATIONS[animKey] || ANIMATIONS.gobletSquat;
      this.accent = accentColor || '#22c55e';
      this.onPhaseChange = onPhaseChange;
      this.playing = true;
      this.speed = 1;
      this.elapsed = 0;
      this.lastTs = null;
      this.rafId = null;
      this.lastPhase = -1;
      this.start();
    }

    start() {
      const loop = (ts) => {
        if (this.lastTs === null) this.lastTs = ts;
        const dt = Math.min(0.1, (ts - this.lastTs) / 1000);
        this.lastTs = ts;
        if (this.playing) {
          this.elapsed = (this.elapsed + dt * this.speed) % this.animDef.duration;
        }
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    setPlaying(p) {
      this.playing = p;
    }

    setSpeed(s) {
      this.speed = s;
    }

    getProgress() {
      return this.elapsed / this.animDef.duration;
    }

    render() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle gym studio background grid
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#090d16');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(148,163,184,0.06)';
      ctx.lineWidth = 1;
      for (let x = 30; x < w; x += 30) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 30; y < h; y += 30) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      const u = this.getProgress(); // 0..1
      // Smooth 4-stage motion: 0-0.15 start, 0.15-0.45 move to B, 0.45-0.62 hold B, 0.62-0.95 return to A
      let blend = 0;
      let phaseIdx = 0;
      if (u < 0.12) {
        blend = 0; phaseIdx = 0;
      } else if (u < 0.46) {
        blend = smoothstep((u - 0.12) / 0.34); phaseIdx = 1;
      } else if (u < 0.64) {
        blend = 1; phaseIdx = 2;
      } else {
        blend = 1 - smoothstep((u - 0.64) / 0.36); phaseIdx = 3;
      }

      const pose = interpPose(this.animDef.poseA, this.animDef.poseB, blend);
      drawProp(ctx, this.animDef.prop, pose, this.accent);
      drawFigure(ctx, pose, this.animDef, this.accent);

      // Spine-safe indicator pill top-left
      ctx.save();
      ctx.fillStyle = 'rgba(34, 197, 94, 0.16)';
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(10, 10, 106, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 10px Tahoma, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('کمر خنثی و ایمن ✓', 63, 24);
      ctx.restore();

      // Progress bar at bottom of video frame
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(0, h - 4, w, 4);
      ctx.fillStyle = this.accent;
      ctx.fillRect(0, h - 4, w * u, 4);

      if (phaseIdx !== this.lastPhase) {
        this.lastPhase = phaseIdx;
        if (this.onPhaseChange) {
          this.onPhaseChange(this.animDef.phases[phaseIdx] || '', u);
        }
      }
    }

    destroy() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  window.ExercisePlayer = ExercisePlayer;
})();
