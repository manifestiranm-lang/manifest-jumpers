"use strict";
/* Manifest — online skydiver registration. Plain JavaScript, no libraries.
   The fields, lists and rules follow the skydiver form of the Manifest desktop app. */
const $ = (id) => document.getElementById(id);
let L = "fa";
try { const s = localStorage.getItem("reg.lang"); if (s === "fa" || s === "en") L = s; } catch (e) { /* storage may be blocked */ }

/* ---------- digits and calendars ---------- */
const FAD = "۰۱۲۳۴۵۶۷۸۹", ARD = "٠١٢٣٤٥٦٧٨٩";
const toLatin = (s) => String(s == null ? "" : s).replace(/[۰-۹]/g, (d) => FAD.indexOf(d)).replace(/[٠-٩]/g, (d) => ARD.indexOf(d));
const toFa = (s) => String(s == null ? "" : s).replace(/\d/g, (d) => FAD[+d]);
const shown = (s) => (L === "fa" ? toFa(s) : String(s == null ? "" : s));
/* Document numbers stay in Latin digits, as printed on the document */
const LATIN_KEYS = /^(passportNumber|licenseNumber|membershipNumber|insurancePolicyNumber)$/;
const idiv = (a, b) => Math.floor(a / b);
function j2g(jy, jm, jd) {
  jy += 1595; let days = -355668 + 365 * jy + idiv(jy, 33) * 8 + idiv((jy % 33) + 3, 4) + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * idiv(days, 146097); days %= 146097;
  if (days > 36524) { gy += 100 * idiv(--days, 36524); days %= 36524; if (days >= 365) days++; }
  gy += 4 * idiv(days, 1461); days %= 1461;
  if (days > 365) { gy += idiv(days - 1, 365); days = (days - 1) % 365; }
  let gd = days + 1; const sal = [0, 31, (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0; for (gm = 0; gm < 13 && gd > sal[gm]; gm++) gd -= sal[gm];
  return [gy, gm, gd];
}
function g2j(gy, gm, gd) {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]; const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + idiv(gy2 + 3, 4) - idiv(gy2 + 99, 100) + idiv(gy2 + 399, 400) + gd + gdm[gm - 1];
  let jy = -1595 + 33 * idiv(days, 12053); days %= 12053; jy += 4 * idiv(days, 1461); days %= 1461;
  if (days > 365) { jy += idiv(days - 1, 365); days = (days - 1) % 365; }
  const jm = days < 186 ? 1 + idiv(days, 31) : 7 + idiv(days - 186, 30); const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}
const p2 = (n) => String(n).padStart(2, "0");
const jLen = (y, m) => { if (m <= 6) return 31; if (m <= 11) return 30; const g = j2g(y, 12, 30); const b = g2j(g[0], g[1], g[2]); return b[0] === y && b[1] === 12 && b[2] === 30 ? 30 : 29; };
const isoOf = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const TODAY = isoOf(new Date());
const shiftYears = (n) => { const d = new Date(); return `${d.getFullYear() + n}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
function fmtDate(iso) {
  if (!iso) return ""; const [y, m, d] = iso.split("-").map(Number);
  if (L === "fa") { const [a, b, c] = g2j(y, m, d); return toFa(`${a}/${p2(b)}/${p2(c)}`); }
  return `${y}/${p2(m)}/${p2(d)}`;
}
const JMONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const GMONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/* ---------- texts ---------- */
const LBL = {
  title: ["ثبت‌نام", "Sign-up form"], tag: ["همین‌جا ثبت‌نام کنید؛ بعد از بررسی، حساب شما فعال می‌شود", "Register here; your account is activated after a review"],
  intro: ["اطلاعات خود را کامل و دقیق وارد کنید. پس از ارسال، مسئول Manifest آن را بررسی می‌کند و در صورت تأیید، حساب شما فعال می‌شود. فیلدهای دارای ستاره لازم هستند.", "Fill in your details completely and accurately. After you send them, the Manifest staff reviews them and, if everything is fine, activates your account. Fields marked with * are required."],
  send: ["ارسال ثبت‌نام", "Send registration"], sending: ["در حال ارسال…", "Sending…"], uploading: ["در حال بارگذاری مدارک…", "Uploading documents…"],
  sec_account: ["حساب کاربری", "Account"], sec_personal: ["اطلاعات شخصی", "Personal details"], sec_emerg: ["تماس اضطراری", "Emergency contact"],
  sec_cat: ["دسته‌بندی", "Category"], sec_lic: ["لایسنس و عضویت", "License and membership"], sec_mem: ["عضویت", "Membership"], sec_qual: ["صلاحیت‌ها و رشته‌ها", "Ratings and disciplines"], sec_exp: ["سابقه‌ی پرش", "Jump experience"],
  sec_gear: ["تجهیزات", "Equipment"], sec_med: ["پزشکی", "Medical"], sec_ins: ["بیمه‌نامه", "Insurance"], sec_docs: ["عکس و مدارک", "Photo and documents"],
  nationalityType: ["تابعیت", "Nationality"], nationalId: ["کد ملی", "National ID"], passportNumber: ["شماره‌ی پاسپورت", "Passport number"], nationalityCountry: ["کشور / ملیت", "Country / Nationality"],
  userIs: ["نام کاربری شما:", "Your username:"], userHint: ["نام کاربری شما همان کد ملی (یا شماره‌ی پاسپورت) است.", "Your username is your national ID (or passport number)."],
  dz: ["دراپ‌زون / رویداد", "Drop zone / event"], dzPick: ["انتخاب کنید…", "Choose…"], dzNeed: ["دراپ‌زون را انتخاب کنید.", "Choose your drop zone."],
  fixTitle: ["اصلاح ثبت‌نام", "Fix my registration"], fixUser: ["نام کاربری (کد ملی / پاسپورت)", "Username (national ID / passport)"], fixPass: ["رمز ورود", "Password"], fixGo: ["نمایش فرم برای اصلاح", "Show my form"],
  fixBad: ["نام کاربری یا رمز درست نیست، یا فرم شما برای اصلاح برگشت داده نشده است.", "Wrong username or password, or your form was not sent back."], fixIntro: ["مسئول موارد زیر را برای اصلاح علامت زده است. فقط همین موارد را درست کنید و دوباره ارسال کنید:", "The staff flagged the items below. Fix them and send again:"],
  fixNote: ["توضیح مسئول", "Staff note"], fixReup: ["این مدرک را دوباره بارگذاری کنید.", "Upload this file again."], fixSend: ["ارسال اصلاحیه", "Send corrections"], fixBack: ["بازگشت به برنامه", "Back to the app"],
  password: ["رمز ورود (به انتخاب خودتان)", "Password (your choice)"], password2: ["تکرار رمز ورود", "Repeat password"], passHint: ["حداقل ۶ نویسه. هرکس رمز را خودش انتخاب می‌کند و هیچ‌کس نمی‌تواند آن را ببیند.", "At least 6 characters. You choose it yourself and nobody can read it."],
  firstFa: ["نام (فارسی)", "First name (Persian)"], lastFa: ["نام خانوادگی (فارسی)", "Last name (Persian)"], fatherFa: ["نام پدر (فارسی)", "Father's name (Persian)"],
  firstEn: ["نام (انگلیسی)", "First name (English)"], lastEn: ["نام خانوادگی (انگلیسی)", "Last name (English)"], fatherEn: ["نام پدر (انگلیسی)", "Father's name (English)"],
  birthDate: ["تاریخ تولد", "Date of birth"], age: ["سن (خودکار)", "Age (auto)"], gender: ["جنسیت", "Gender"], bloodType: ["گروه خونی", "Blood type"],
  phone: ["تلفن همراه", "Mobile phone"], email: ["ایمیل", "Email"], heightCm: ["قد (سانتی‌متر)", "Height (cm)"], weightKg: ["وزن (کیلوگرم)", "Weight (kg)"], bmi: ["BMI (خودکار)", "BMI (auto)"],
  emergencyNameFa: ["نام شخص (فارسی)", "Contact name (Persian)"], emergencyNameEn: ["نام شخص (انگلیسی)", "Contact name (English)"], emergencyPhone: ["تلفن شخص", "Contact phone"], emergencyRelation: ["نسبت", "Relationship"],
  skydiverCategory: ["شما کدام هستید؟", "Which are you?"], chooseCat: ["ابتدا دسته‌ی خود را انتخاب کنید تا بقیه‌ی فرم نمایش داده شود.", "Choose your category first; the rest of the form appears after that."],
  studentTraining: ["نوع آموزش", "Student training"], tandemPurpose: ["نوع شرکت در تندم", "Tandem participation"],
  organization: ["سازمان", "Organization"], organizationM: ["سازمان", "Organization"], licenseType: ["نوع لایسنس", "License type"], licenseNumber: ["شماره‌ی لایسنس", "License number"],
  membershipNumber: ["شماره‌ی عضویت", "Membership number"], membershipExpiry: ["انقضای عضویت", "Membership expiry"], extraLicenses: ["لایسنس‌های دیگر", "Other licenses"],
  authority: ["سازمان", "Organization"], number: ["شماره‌ی لایسنس", "License number"], addMore: ["+ افزودن لایسنس", "+ Add license"], remove: ["حذف", "Remove"],
  g_coach: ["صلاحیت‌ها و ریتینگ", "Qualifications and ratings"], g_inst: ["ریتینگ اینستراکتور", "Instructor ratings"], g_exam: ["ریتینگ اگزامینر", "Examiner ratings"], disciplines: ["رشته‌های پرش (همه‌ی موارد مرتبط)", "Jump disciplines (select all that apply)"],
  qualHint: ["موارد اعلام‌شده تا زمانی که مسئول تأیید نکند، فقط اظهار خود شماست.", "Declared ratings and disciplines are self-reported until verified by a qualified operator."], camHint: ["رشته‌ی فیلم‌بردار از ۱۰۰ پرش به بالا فعال می‌شود.", "Camera Flyer is available from 100 jumps."],
  lastJumpDate: ["تاریخ آخرین پرش", "Last jump date"], totalJumps: ["تعداد کل پرش‌ها", "Total jumps"], jumpsLast12Months: ["پرش‌های ۱۲ ماه گذشته", "Jumps in last 12 months"],
  expHint: ["از لاگ‌بوک تأییدشده وارد کنید. پرش‌های ۱۲ ماه نمی‌تواند از کل پرش‌ها بیشتر باشد.", "Use verified logbook totals. Jumps in the last 12 months cannot exceed lifetime jumps."],
  wsExp: ["تجربه‌ی پرش وینگ‌سوت", "Wingsuit jump experience"], totalWingsuitJumps: ["کل پرش‌های وینگ‌سوت", "Total wingsuit jumps"], currentWingsuitJumps: ["پرش با وینگ‌سوت فعلی", "Jumps on current wingsuit"],
  wsHint: ["ثبت تجربه‌ی وینگ‌سوت حداقل ۲۰۰ پرش لازم دارد.", "At least 200 lifetime jumps are required to record wingsuit experience."],
  isWingsuitPilot: ["خلبان وینگ‌سوت", "Wingsuit pilot"], wingsuitModel: ["مدل وینگ‌سوت فعلی", "Current wingsuit model"],
  rigOwnership: ["مالکیت تجهیزات", "Rig ownership"], own: ["شخصی", "Own"], rental: ["کرایه‌ای", "Rental"],
  rigType: ["مدل کانتینر", "Rig / container model"], reserveModel: ["مدل کنوپی رزرو", "Reserve canopy model"], mainModel: ["مدل کنوپی اصلی فعلی", "Current main canopy model"], mainSize: ["سایز کنوپی اصلی فعلی (فوت مربع)", "Current main size (sq ft)"],
  ownCanopyJumps: ["پرش با کنوپی اصلی فعلی", "Jumps on current main canopy"], reserveRepackDate: ["آخرین پک رزرو", "Last reserve repack"], repackDue: ["موعد پک رزرو (۱۸۰ روز بعد)", "Reserve repack due (+180 days)"],
  repackLate: ["پک رزرو از ۱۸۰ روز گذشته است.", "Reserve repack exceeds the 180-day reminder interval."],
  rentalLastCanopyModel: ["مدل آخرین کنوپی", "Last flown canopy model"], rentalLastCanopySize: ["سایز آخرین کنوپی (فوت مربع)", "Last flown canopy size (sq ft)"], rentalLastCanopyJumps: ["پرش با آخرین کنوپی", "Jumps on last flown canopy"],
  wl: ["بارگذاری بال تخمینی (lb/ft²)", "Estimated wing loading (lb/ft²)"], wlNeed: ["وزن و سایز کنوپی را وارد کنید", "Enter weight and canopy size"], wlMain: ["کنوپی اصلی فعلی · ۱۱ کیلو تجهیزات", "Current main · +11 kg gear"], wlRent: ["آخرین کنوپی · ۱۱ کیلو تجهیزات", "Last flown canopy · +11 kg gear"],
  wlInfo: ["فقط برای اطلاع؛ تصمیم دربارهٔ تأیید کنوپی نیست.", "Informational only, not a canopy-approval decision."],
  typeModel: ["نام مدل را بنویسید", "Type the model name"],
  medicalType: ["نوع گواهی پزشکی", "Medical type"], medicalExpiry: ["انقضای گواهی پزشکی", "Medical certificate expiry"], medicalNotes: ["یادداشت پزشکی (حداقلی)", "Medical notes (minimal)"],
  insuranceProvider: ["شرکت بیمه", "Insurance provider"], insurancePolicyNumber: ["شماره‌ی بیمه‌نامه", "Policy number"], insuranceExpiry: ["انقضای بیمه", "Insurance expiry"],
  f_photo: ["عکس پرسنلی", "Profile photo"], f_nationalId: ["کارت ملی (روی کارت)", "National ID card (front)"], f_nationalIdBack: ["کارت ملی (پشت کارت)", "National ID card (back)"], f_passport: ["پاسپورت", "Passport"], f_license: ["عکس لایسنس / گواهینامه", "License / certificate photo"], f_logbook: ["آخرین صفحه‌ی لاگ‌بوک", "Logbook last page"],
  f_dataCard: ["عکس دیتا کارت ریگ", "Rig data card photo"], f_medical: ["عکس گواهی پزشکی", "Medical certificate photo"], f_insurance: ["عکس بیمه‌نامه", "Insurance policy photo"],
  n_medical: ["اختیاری", "Optional"], n_insurance: ["اختیاری", "Optional"],
  n_photo: ["الزامی", "Required"], n_nationalId: ["الزامی", "Required"], n_nationalIdBack: ["الزامی", "Required"], n_licenseX: ["الزامی اگر این لایسنس را دارید", "Required if you hold this license"], n_passport: ["الزامی", "Required"],
  n_license: ["الزامی اگر لایسنس دارید", "Required if you hold a license"], n_logbook: ["الزامی برای اسکای‌دایورها و هر کس سابقه‌ی پرش دارد", "Required for skydivers and anyone with jump history"],
  n_dataCard: ["اختیاری؛ بعد از هر ریپک رزرو، عکس جدید را بفرستید", "Optional; send a new photo after every reserve repack"],
  choose: ["انتخاب فایل", "Choose file"], noFile: ["فایلی انتخاب نشده", "No file chosen"], fileHint: ["عکس یا PDF، حداکثر ۵ مگابایت. اگر الان آماده نیست، بعداً هم می‌توانید به مسئول بدهید.", "Photo or PDF, up to 5 MB. If something is not ready now, you can hand it to the staff later."],
  select: ["انتخاب کنید...", "Select..."], other: ["سایر", "Other"], search: ["جستجو…", "Search…"], none: ["موردی پیدا نشد", "Nothing found"], today: ["امروز", "Today"], clear: ["پاک کردن", "Clear"], pickDate: ["انتخاب تاریخ", "Select date"],
  required: ["لازم است", "is required"], badDate: ["تاریخ درست نیست", "date is not valid"], badFile: ["فایل باید عکس یا PDF و حداکثر ۵ مگابایت باشد", "file must be a photo or PDF, up to 5 MB"],
  passShort: ["رمز باید حداقل ۶ نویسه باشد", "Password must be at least 6 characters"], passDiff: ["تکرار رمز با رمز یکی نیست", "Passwords do not match"], idBad: ["کد ملی باید ۱۰ رقم باشد (یا شماره‌ی پاسپورت درست نیست)", "National ID must be 10 digits (or the passport number is not valid)"],
  emailBad: ["ایمیل درست نیست (یا آن را خالی بگذارید)", "Email is not valid (or leave it empty)"], licE: ["لایسنس E فقط برای APF (استرالیا) است", "License E is only offered for APF (Australia)"],
  numBad: ["باید عدد صحیح و نامنفی باشد", "Enter a non-negative whole number"], cntLast: ["پرش‌های ۱۲ ماه نمی‌تواند از کل پرش‌ها بیشتر باشد", "Last 12 months cannot exceed total lifetime jumps"], cntTotal: ["اول کل پرش‌ها را وارد کنید", "Enter total lifetime jumps before the other jump counts"],
  cntWsTot: ["پرش‌های وینگ‌سوت نمی‌تواند از کل پرش‌ها بیشتر باشد", "Wingsuit jumps cannot exceed lifetime jumps"], cntWs200: ["تجربه‌ی وینگ‌سوت حداقل ۲۰۰ پرش لازم دارد", "Wingsuit experience requires at least 200 lifetime jumps"],
  cntWsFirst: ["اول کل پرش‌های وینگ‌سوت را وارد کنید", "Enter total wingsuit jumps first"], cntWsCur: ["پرش با وینگ‌سوت فعلی از کل وینگ‌سوت بیشتر نیست", "Jumps on current wingsuit cannot exceed total wingsuit jumps"],
  cntOwn: ["پرش با این کنوپی نمی‌تواند از کل پرش‌ها بیشتر باشد", "Jumps on this canopy cannot exceed total lifetime jumps"],
  dup: ["این کد ملی / شماره‌ی پاسپورت قبلاً ثبت‌نام شده است. اگر اشتباهی رخ داده، با مسئول Manifest تماس بگیرید.", "This national ID / passport number is already registered. If this is a mistake, contact the Manifest staff."],
  fail: ["ارسال انجام نشد. اینترنت را بررسی کنید و دوباره امتحان کنید.", "Could not send. Check your internet and try again."], failFiles: ["اطلاعات ثبت شد ولی بارگذاری بعضی مدارک انجام نشد. دوباره دکمه‌ی ارسال را بزنید.", "Your details were saved, but some documents did not upload. Press send again."],
  doneTitle: ["ثبت‌نام شما ارسال شد", "Your registration was sent"], doneText: ["اطلاعات شما برای بررسی ارسال شد. بعد از بررسی مسئول، نتیجه (تأیید، یا مواردی که باید اصلاح شوند) به ایمیل شما فرستاده می‌شود. این کد پیگیری را نگه دارید:", "Your details were sent for review. The result (approved, or what needs fixing) will be emailed to you. Keep this reference code:"], doneUser: ["نام کاربری شما:", "Your username:"], again: ["ثبت‌نام جدید", "New registration"], badDz: ["این دراپ‌زون پیدا نشد. صفحه را دوباره باز کنید و دراپ‌زون را انتخاب کنید.", "This drop zone was not found. Reload the page and choose the drop zone again."], busy: ["الان درخواست‌های زیادی رسیده است. چند دقیقهٔ دیگر دوباره بفرستید.", "Too many requests right now. Please try again in a few minutes."],
};
/* The second (own-language) name fields follow the language the person picked: Persian, Arabic, Russian or Chinese.
   Someone who picks English is asked for the English name only. */
const NL = () => window.MF_UL || (L === "fa" ? "fa" : "");
const NAT = {
  ar: { firstFa: "الاسم (بالعربية)", lastFa: "اسم العائلة (بالعربية)", fatherFa: "اسم الأب (بالعربية)", emergencyNameFa: "اسم الشخص (بالعربية)" },
  ru: { firstFa: "Имя (по-русски)", lastFa: "Фамилия (по-русски)", fatherFa: "Отчество / имя отца (по-русски)", emergencyNameFa: "Имя контакта (по-русски)" },
  zh: { firstFa: "名（中文）", lastFa: "姓（中文）", fatherFa: "父亲姓名（中文）", emergencyNameFa: "联系人姓名（中文）" },
};
const t = (k) => (NAT[NL()] && NAT[NL()][k]) || (LBL[k] ? LBL[k][L === "fa" ? 0 : 1] : k);

/* option lists: [value, fa, en] (the value is what the Manifest app stores) */
const O = (list) => list.map((x) => (Array.isArray(x) ? x : [x, x, x]));
const OPT = {
  gender: [["Male", "مرد", "Male"], ["Female", "زن", "Female"]],
  nationalityType: [["Iranian", "ایرانی", "Iranian"], ["Foreign", "خارجی", "Foreign"]],
  blood: O(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]).concat([["Unknown", "نمی‌دانم", "I don't know"]]),
  category: [["Skydiver", "اسکای دایور", "Skydiver"], ["Student", "شاگرد", "Student"], ["Tandem Passenger", "مسافر تندم", "Tandem Passenger"]],
  training: [["AFF Student", "AFF", "AFF"], ["Static Line Student", "استاتیک‌لاین (SL)", "Static Line (SL)"], ["IAD Student", "IAD", "IAD"], ["Tandem Student", "تندم", "Tandem"], ["Solo Student", "سولو", "Solo"]],
  tandem: [["Tandem Fun Jumper", "فان‌جامپر تندم", "Tandem Fun Jumper"], ["Tandem Student", "شاگرد تندم", "Tandem Student"]],
  org: [["USPA", "USPA", "USPA"], ["BPA", "BPA", "BPA"], ["FAI", "FAI", "FAI"], ["PASA (South Africa)", "PASA (آفریقای جنوبی)", "PASA (South Africa)"], ["CSPA (Canada)", "CSPA (کانادا)", "CSPA (Canada)"], ["APF (Australia)", "APF (استرالیا)", "APF (Australia)"],
    ["Iran Air Sports Federation", "انجمن ورزش‌های هوایی ایران", "Iran Air Sports Association"], ["Iran Civil Aviation Organization", "سازمان هواپیمایی کشوری ایران", "Iran Civil Aviation Organization"], ["Other", "سایر", "Other"]],
  medical: [["FAA Medical", "پزشکی FAA", "FAA Medical"], ["Iran CAO Medical", "پزشکی سازمان هواپیمایی کشوری", "Iran CAO Medical"], ["Medical Certificate", "گواهی پزشکی", "Medical Certificate"], ["Pre-Jump Medical Screening", "غربالگری پزشکی پیش از پرش", "Pre-Jump Medical Screening"], ["Self-Declaration", "اظهار شخصی", "Self-Declaration"], ["Other", "سایر", "Other"]],
  rel: [["Father", "پدر", "Father"], ["Mother", "مادر", "Mother"], ["Brother", "برادر", "Brother"], ["Sister", "خواهر", "Sister"], ["Wife", "همسر (زن)", "Wife"], ["Husband", "همسر (شوهر)", "Husband"], ["Friend", "دوست", "Friend"], ["Other", "سایر", "Other"]],
  rigs: [["Vector 3", "Vector 3", "Vector 3"], ["Javelin", "Javelin", "Javelin"], ["Icon A5", "Icon A5", "Icon A5"], ["Mirage", "Mirage", "Mirage"], ["Wings", "Wings", "Wings"], ["Infinity", "Infinity", "Infinity"], ["SWS", "SWS", "SWS"], ["Parachute de France", "Parachute de France", "Parachute de France"], ["ParAAvis", "ParAAvis", "ParAAvis"], ["Other", "سایر", "Other"]],
  disc: [["Belly", "بلی", "Belly"], ["Tracking", "ترکینگ", "Tracking"], ["Freefly", "فری‌فلای", "Freefly"], ["Wingsuit", "وینگ‌سوت", "Wingsuit"], ["Canopy Piloting", "کنوپی پایلوتینگ", "Canopy Piloting"], ["Canopy Formation", "کنوپی فرمیشن", "Canopy Formation"], ["Accuracy", "دقت", "Accuracy"], ["Camera Flyer", "فیلم‌بردار", "Camera Flyer"]],
  gCoach: [["coach", "کوچ", "Coach"], ["wingsuitCoach", "کوچ وینگ‌سوت", "Wingsuit Coach"], ["canopyCoach", "کوچ کنوپی", "Canopy Coach"], ["packer", "پکر", "Packer"], ["rigger", "ریگر", "Rigger"]],
  gInst: [["affInstructor", "AFF اینستراکتور", "AFF Instructor"], ["staticLineInstructor", "استاتیک‌لاین اینستراکتور", "Static Line Instructor"], ["iadInstructor", "IAD اینستراکتور", "IAD Instructor"], ["tandemInstructor", "تندم اینستراکتور", "Tandem Instructor"]],
  gExam: [["coachExaminer", "کوچ اگزامینر", "Coach Examiner"], ["affInstructorExaminer", "AFF اینستراکتور اگزامینر", "AFF Instructor Examiner"], ["staticLineInstructorExaminer", "استاتیک‌لاین اینستراکتور اگزامینر", "Static Line Instructor Examiner"], ["iadInstructorExaminer", "IAD اینستراکتور اگزامینر", "IAD Instructor Examiner"], ["tandemInstructorExaminer", "تندم اینستراکتور اگزامینر", "Tandem Instructor Examiner"]],
};
const IRAN_ORG = "Iran Air Sports Federation";
function licenseOpts() {
  const iranian = val("organization") === IRAN_ORG;
  const names = iranian ? { None: ["هیچ", "None"], A: ["مقدماتی", "Basic"], B: ["مبتدی", "Beginner"], C: ["متوسطه", "Intermediate"], D: ["پیشرفته", "Advanced"] } : { None: ["هیچ", "None"] };
  return ["None", "A", "B", "C", "D", "E"].filter((x) => x !== "E" || val("organization") === "APF (Australia)").map((x) => { const n = names[x]; return [x, n ? n[0] : x, n ? n[1] : x]; });
}
const ol = (arr, v) => { const r = arr.find((x) => x[0] === v); return r ? r[L === "fa" ? 1 : 2] : v; };
const canopyOpts = () => (window.REG_MODELS ? REG_MODELS.canopy : []).map((m) => [m, m, m, m.split(" — ")[0]]);
const containerOpts = () => (window.REG_MODELS ? REG_MODELS.container || [] : []).map((m) => [m, m, m, m.split(" — ")[0]]);
const reserveOpts = () => (window.REG_MODELS ? REG_MODELS.reserve || [] : []).map((m) => [m, m, m, m.split(" — ")[0]]);
const wingsuitOpts = () => (window.REG_MODELS ? REG_MODELS.wingsuit : []).map((m) => [m, m, m, m.split(" — ")[0]]);

/* ---------- state ---------- */
const FIX = new URLSearchParams(location.search).get("fix") === "1";
const FIXMAP = { name: ["firstFa", "lastFa", "firstEn", "lastEn"], father: ["fatherFa", "fatherEn"], birth: ["birthDate"], gender: ["gender"], blood: ["bloodType"], nat: ["nationalId", "passportNumber", "nationalityCountry", "nationalityType"], phone: ["phone"], email: ["email"], hw: ["heightCm", "weightKg"], emerg: ["emergencyNameFa", "emergencyNameEn", "emergencyPhone", "emergencyRelation"], cat: ["skydiverCategory", "studentTraining", "tandemPurpose"], lic: ["organization", "licenseType", "licenseNumber"], mem: ["membershipNumber", "membershipExpiry"], first: ["firstJumpDate"], jumps: ["totalJumps", "jumpsLast12Months", "lastJumpDate"], ws: ["wingsuitModel", "totalWingsuitJumps", "currentWingsuitJumps"], equip: ["rigOwnership", "rigType", "mainModel", "reserveModel", "mainSize", "ownCanopyJumps", "reserveRepackDate", "rentalLastCanopyModel", "rentalLastCanopySize", "rentalLastCanopyJumps"], med: ["medicalType", "medicalExpiry", "medicalNotes"], ins: ["insuranceProvider", "insurancePolicyNumber", "insuranceExpiry"], ratings: ["ratings"], disc: ["disciplines"] };
const FIXLAB = { name: ["نام", "Name"], father: ["نام پدر", "Father name"], birth: ["تاریخ تولد", "Birth date"], gender: ["جنسیت", "Gender"], blood: ["گروه خون", "Blood type"], nat: ["تابعیت / شناسه", "Nationality / ID"], phone: ["تلفن", "Phone"], email: ["ایمیل", "Email"], hw: ["قد / وزن", "Height / weight"], emerg: ["تماس اضطراری", "Emergency contact"], cat: ["دسته", "Category"], lic: ["لایسنس", "License"], mem: ["عضویت", "Membership"], first: ["اولین پرش", "First jump"], jumps: ["تعداد پرش", "Jumps"], ws: ["ویندسوت", "Wingsuit"], equip: ["تجهیزات", "Equipment"], med: ["پزشکی", "Medical"], ins: ["بیمه", "Insurance"], ratings: ["صلاحیت‌ها", "Ratings"], disc: ["رشته‌ها", "Disciplines"] };
const S = { dzList: [], dz: "", fix: null, v: { nationalityType: "Iranian", rigOwnership: "Rental", disciplines: [], ratings: {}, extraLicenses: [] }, files: {}, bad: new Set(), id: null, saved: false, other: {} };
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const val = (k) => (S.v[k] == null ? "" : S.v[k]);
const cat = () => val("skydiverCategory");
const NUMERIC = new Set(["heightCm", "weightKg", "totalJumps", "jumpsLast12Months", "totalWingsuitJumps", "currentWingsuitJumps", "ownCanopyJumps", "rentalLastCanopyJumps", "mainSize", "rentalLastCanopySize"]);
const DATEKEYS = new Set(["birthDate", "membershipExpiry", "lastJumpDate", "reserveRepackDate", "medicalExpiry", "insuranceExpiry"]);
const COUNT_KEYS = ["totalJumps", "jumpsLast12Months", "totalWingsuitJumps", "currentWingsuitJumps", "ownCanopyJumps", "rentalLastCanopyJumps"];
function dateRange(k) { // [min, max] ISO
  switch (k) {
    case "birthDate": return [shiftYears(-100), TODAY];
    case "lastJumpDate": return [shiftYears(-70), TODAY];
    case "reserveRepackDate": return [shiftYears(-5), TODAY];
    default: return [shiftYears(-5), shiftYears(15)];
  }
}

/* ---------- controls ---------- */
const DD = {}; // dropdown definitions for the current render
const vis = (o) => (o && o.vis ? ` data-vis="${o.vis}"` : "");
function IN(k, o) {
  o = o || {}; const bad = S.bad.has(k) ? " bad" : ""; const m = o.m || (NUMERIC.has(k) ? "int" : "");
  const v = LATIN_KEYS.test(k) ? toLatin(String(val(k))) : m || (k !== "email" && !/^password/.test(k)) ? shown(val(k)) : val(k);
  return `<label class="f${o.full ? " full" : ""}"${vis(o)}><span class="l${o.req ? " req" : ""}">${t(o.label || k)}</span><input type="${o.type || "text"}" data-k="${k}" data-m="${m}" class="${(o.ltr || m ? "ltr" : "") + bad}"${m ? ' inputmode="numeric"' : ""} value="${esc(v)}" autocomplete="${o.ac || "off"}"><small class="fe" id="fe-${k}"></small>${o.hint ? `<small class="hint">${t(o.hint)}</small>` : ""}</label>`;
}
function TA(k, o) { return `<label class="f full"><span class="l">${t(k)}</span><textarea data-k="${k}">${esc(val(k))}</textarea></label>`; }
function DDC(k, o) {
  DD[k] = { opts: o.opts, search: !!o.search, other: !!o.other, group: !!o.group };
  const cur = val(k); const isOther = o.other && (S.other[k] || (cur && !o.opts.some((x) => x[0] === cur)));
  const lab = isOther ? t("other") : (cur ? ol(o.opts, cur) : "");
  return `<div class="f${o.full ? " full" : ""}"${vis(o)}><span class="l${o.req ? " req" : ""}">${t(o.label || k)}</span><button type="button" class="dd-btn${S.bad.has(k) ? " bad" : ""}" data-dd="${k}"><span class="v${lab ? "" : " ph"}">${esc(lab || t("select"))}</span><i class="chev"></i></button>${isOther ? `<input type="text" class="ltr" data-k="${k}" data-m="" style="margin-top:8px" placeholder="${t("typeModel")}" value="${esc(cur)}">` : ""}<small class="fe" id="fe-${k}"></small></div>`;
}
function DATE(k, o) {
  o = o || {}; const txt = fmtDate(val(k));
  return `<div class="f"${vis(o)}><span class="l${o.req ? " req" : ""}">${t(k)}</span><button type="button" class="dd-btn${S.bad.has(k) ? " bad" : ""}" data-date="${k}"><span class="v${txt ? " dt" : " ph"}">${esc(txt || t("pickDate"))}</span><span class="cal-ic">📅</span></button><small class="fe" id="fe-${k}"></small></div>`;
}
const SEG = (k, opts) => `<div class="seg" role="group">${opts.map((x) => `<button type="button" class="${val(k) === x[0] ? "on" : ""}" data-seg="${k}" data-v="${esc(x[0])}">${esc(x[L === "fa" ? 1 : 2])}</button>`).join("")}</div>`;
const CHIPS = (name, opts) => `<div class="chips">${opts.map((x) => { const on = name === "rating" ? !!S.v.ratings[x[0]] : S.v.disciplines.includes(x[0]); return `<label class="chip${on ? " on" : ""}"><input type="checkbox" data-chip="${name}" data-v="${esc(x[0])}"${on ? " checked" : ""}>${esc(x[L === "fa" ? 1 : 2])}</label>`; }).join("")}</div>`;
const SEC = (ic, title, body) => `<section class="sec"><h2><span class="ic">${ic}</span>${t(title)}</h2>${body}</section>`;
const RO = (id, lab) => `<div class="ro-wrap" id="w-${id}"><span class="l" style="font-size:13.5px;color:#d5ddcb;display:block;margin-bottom:5px">${t(lab)}</span><div class="ro" id="ro-${id}"><strong>—</strong></div><small id="rs-${id}"></small></div>`;
function FILE(kind) { const f = S.files[kind]; return `<div class="file-row${f ? " has" : ""}" data-fr="${kind}"><div class="nm"><b>${flabel(kind)}</b> <small class="fnote">${fnote(kind)}</small><br><span class="fn">${f ? esc(f.name) : t("noFile")}</span></div><label class="btn" style="margin:0">${t("choose")}<input type="file" data-file="${kind}" accept="image/jpeg,image/png,image/webp,application/pdf" style="display:none"></label></div>`; }

const hasIns = () => ["insuranceProvider", "insurancePolicyNumber", "insuranceExpiry"].some((k) => String(val(k) || "").trim() !== "");
function refreshDocs() { /* the wizard draws each upload in its own step */ }
/* Documents to upload: both sides of the national ID card, one photo per license, and medical and insurance always offered (optional). */
const ORD = [["اول", "دوم", "سوم", "چهارم", "پنجم", "ششم"], ["1st", "2nd", "3rd", "4th", "5th", "6th"]];
function flabel(kind) {
  const m = /^license(\d*)$/.exec(kind);
  if (m) { const n = m[1] ? +m[1] : 1; if (n === 1 && !(cat() === "Skydiver" && S.v.extraLicenses.length)) return t("f_license"); return L === "fa" ? `عکس لایسنس ${ORD[0][n - 1]}` : `${ORD[1][n - 1]} license photo`; }
  return t("f_" + kind);
}
const fnote = (kind) => (/^license\d+$/.test(kind) ? t("n_licenseX") : t("n_" + kind));
function docKinds() {
  const c = cat(), k = ["photo"].concat(val("nationalityType") === "Iranian" ? ["nationalId", "nationalIdBack"] : ["passport"]); k.push("bloodTest");
  if (c === "Skydiver") { k.push("license"); S.v.extraLicenses.forEach((_, i) => k.push("license" + (i + 2))); }
  if (c && c !== "Tandem Passenger") { k.push("logbook"); (S.v.rigs || []).forEach((r) => { if (r.own) { k.push("dataCard:" + r.id, "rigPhoto:" + r.id); (r.canopies || []).forEach((cn) => k.push("canopyPhoto:" + cn.id)); } }); }
  if (c === "Skydiver" && S.v.isWingsuitPilot) (S.v.wingsuits || []).forEach((w) => { if (w.own) k.push("wingsuitPhoto:" + w.id); });
  return k.concat(["medical", "insurance", "signature"]);
}
/* ---------- step-by-step wizard ---------- */
Object.assign(LBL, {
  stepOf: ["قدم {a} از {b}", "Step {a} of {b}"], next: ["بعدی", "Next"], back: ["قبلی", "Back"], skipHint: ["موارد بدون ستاره را می‌توانید خالی بگذارید و «بعدی» را بزنید.", "Fields without a star can be left empty; just press Next."],
  st_personal: ["اطلاعات شخصی", "Personal details"], st_emerg: ["تماس اضطراری و گروه خونی", "Emergency contact and blood group"], st_type: ["شما کدام هستید؟", "Which are you?"],
  st_lic: ["لایسنس و عضویت", "License and membership"], st_hist: ["سابقه‌ی پرش", "Jump history"], st_qual: ["صلاحیت‌ها و رشته‌ها", "Ratings and disciplines"], st_gear: ["تجهیزات", "Equipment"],
  st_med: ["پزشکی و بیمه", "Medical and insurance"], st_student: ["آموزش و عضویت", "Training and membership"], st_consent: ["رضایت‌نامه و اظهارنامه‌ی سلامت", "Consent and health declaration"], st_account: ["ساخت حساب", "Create your account"],
  idUser: ["این شماره، نام کاربری شما برای ورود به برنامه می‌شود.", "This number becomes your username for signing in."],
  front: ["رو", "Front"], backSide: ["پشت", "Back"], f_photo: ["عکس ۳×۴", "3×4 photo"], f_bloodTest: ["آزمایش خون", "Blood test"],
  btHint: ["اگر جواب آزمایش خون دارید، عکسش را بگذارید؛ در شرایط اضطراری به تیم پزشکی کمک می‌کند گروه خون و وضعیت شما را سریع بدانند.", "If you have a blood test result, add a photo; in an emergency it helps the medical team know your blood group and condition quickly."],
  t_sky: ["اسکای‌دایور", "Skydiver"], t_sky_d: ["گواهی دارم یا خودم می‌پرم", "I hold a licence or jump on my own"], t_stu: ["دانشجو", "Student"], t_stu_d: ["در حال آموزش هستم", "I am in training"], t_tan: ["مسافر تندم", "Tandem passenger"], t_tan_d: ["همراه مربی تندم می‌پرم", "I jump with a tandem instructor"],
  hasMember: ["عضویت در سازمان دارید؟", "Are you a member of an organisation?"], yes: ["بله", "Yes"], no: ["خیر", "No"],
  trainMethod: ["نوع آموزش", "Training method"], instructorName: ["نام مربی (اختیاری)", "Your instructor (optional)"], instrNone: ["هیچ‌کدام / نمی‌دانم", "None / not sure"],
  rigN: ["ریگ {n}", "Rig {n}"], addRig: ["+ افزودن ریگ دیگر", "+ Add another rig"], addCanopy: ["+ کانوپی دیگر برای این ریگ", "+ Another canopy for this rig"], canopyN: ["کانوپی {n}", "Canopy {n}"],
  rentNote: ["اگر چتر کرایه‌ای می‌پرید، مدل و سایز آخرین کانوپی‌ای را که پریده‌اید بنویسید تا کانوپی مناسب به شما داده شود.", "If you jump a rented rig, give the model and size of the last canopy you flew so you get a suitable one."],
  f_dataCard: ["دیتاکارت ریگ", "Rig data card"], f_rigPhoto: ["عکس کامل ریگ", "Full rig photo"], f_canopyPhoto: ["عکس کانوپی", "Canopy photo"], f_wingsuitPhoto: ["عکس وینگ‌سوت", "Wingsuit photo"],
  dcNote: ["بعد از هر ریپک رزرو، عکس دیتاکارت جدید را بفرستید.", "Send a new data card photo after every reserve repack."],
  wsN: ["وینگ‌سوت {n}", "Wingsuit {n}"], addWs: ["+ افزودن وینگ‌سوت", "+ Add a wingsuit"], wsOwnQ: ["وینگ‌سوت", "Wingsuit"], wsLocked: ["وینگ‌سوت از ۲۰۰ پرش به بالا فعال می‌شود.", "Wingsuit opens from 200 jumps."],
  camApprove: ["فیلم‌برداری بین ۱۰۰ تا ۲۰۰ پرش با تأیید دراپ‌زون است؛ از ۲۰۰ پرش آزاد است.", "Camera flying from 100 to 200 jumps needs the drop zone's approval; from 200 jumps it is free."],
  consentRead: ["تا آخر متن را بخوانید؛ بعد می‌توانید تیک بزنید.", "Read to the end; then you can tick the box."], consentOk: ["همه‌ی متن را خواندم و می‌پذیرم.", "I have read all of it and I agree."],
  sign: ["امضا", "Signature"], signHint: ["با انگشت یا موس داخل کادر امضا کنید.", "Sign inside the box with your finger or mouse."], signClear: ["پاک کردن امضا", "Clear signature"], signDate: ["تاریخ", "Date"],
  needConsent: ["رضایت‌نامه را بخوانید، تیک بزنید و امضا کنید.", "Read the consent, tick the box and sign."], removeRig: ["حذف این ریگ", "Remove this rig"], logbookPage: ["عکس صفحه‌ی آخر لاگ‌بوک", "Photo of the last logbook page"],
});
function FILEX(kind, label, note, req) { const f = S.files[kind]; return `<div class="file-row${f ? " has" : ""}" data-fr="${kind}"><div class="nm"><b class="${req ? "req" : ""}">${esc(label)}</b>${note ? ` <small class="fnote">${esc(note)}</small>` : ""}<br><span class="fn">${f ? esc(f.name) : t("noFile")}</span></div><label class="btn" style="margin:0">${t("choose")}<input type="file" data-file="${kind}" accept="image/jpeg,image/png,image/webp,application/pdf" style="display:none"></label></div>`; }
const DOCREQ_DEFAULT = { photo: true, nationalId: true, passport: true, license: true, dataCard: true, logbook: true, bloodTest: false, medical: false, insurance: false, rigPhoto: false, canopyPhoto: false, wingsuitPhoto: false };
const docReq = (k) => { const c = S.docReq || DOCREQ_DEFAULT; return !!(k in c ? c[k] : DOCREQ_DEFAULT[k]); };
if (!S.v.rigs) S.v.rigs = [{ id: "r1", own: false, container: "", reserve: "", repack: "", canopies: [{ id: "c1", model: "", size: "" }] }];
if (!S.v.wingsuits) S.v.wingsuits = [];
S.step = 0;
const ICON = {
  sky: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 26C8 15 19 8 32 8s24 7 24 18" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M8 26l14 0 4 6m30-6H42l-4 6M26 32l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="44" r="5" fill="currentColor"/><path d="M32 49v7m-6-4 6-3 6 3" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/></svg>',
  stu: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 24 32 12l26 12-26 12z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M16 30v12c0 4 7 8 16 8s16-4 16-8V30" fill="none" stroke="currentColor" stroke-width="4"/><path d="M54 26v14" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
  tan: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 24C10 14 20 8 32 8s22 6 22 16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M10 24l13 8m31-8-13 8" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="38" r="5" fill="currentColor"/><circle cx="38" cy="42" r="5" fill="currentColor"/><path d="M27 43l-4 12m15-8 3 10M27 43l11 4" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/></svg>',
};
function stepList() {
  const c = cat(), L2 = [["personal", "st_personal"], ["emerg", "st_emerg"], ["type", "st_type"]];
  if (c === "Skydiver") L2.push(["lic", "st_lic"], ["hist", "st_hist"], ["qual", "st_qual"], ["gear", "st_gear"], ["med", "st_med"]);
  else if (c === "Student") L2.push(["student", "st_student"], ["hist", "st_hist"], ["gear", "st_gear"], ["med", "st_med"]);
  else if (c === "Tandem Passenger") L2.push(["med", "st_med"]);
  else L2.push(["more", ""], ["more2", ""], ["more3", ""], ["more4", ""], ["more5", ""]);
  L2.push(["consent", "st_consent"], ["account", "st_account"]);
  return L2;
}
function gearHtml() {
  const c = cat(), sky = c === "Skydiver", total = num("totalJumps");
  const rigs = S.v.rigs;
  let h = "";
  rigs.forEach((r, i) => {
    const can = r.canopies || [];
    h += `<div class="rigbox"><div class="rig-h"><b>${t("rigN").replace("{n}", shown(i + 1))}</b>${SEGX("rig:" + i, r.own ? "Own" : "Rental")}${i > 0 ? `<button type="button" class="btn sm" data-rmrig="${i}">${t("removeRig")}</button>` : ""}</div>`;
    if (r.own) {
      h += `<div class="grid">${DDX("container", i, null, r.container, containerOpts(), "rigType")}${DDX("reserve", i, null, r.reserve, reserveOpts(), "reserveModel")}${DATEX(i, r.repack)}</div>`;
      can.forEach((cn, j) => { h += `<div class="grid can"><span class="sub-t">${t("canopyN").replace("{n}", shown(j + 1))}</span>${DDX("main", i, j, cn.model, canopyOpts(), "mainModel")}<label class="f"><span class="l">${t("mainSize")}</span><input type="text" class="ltr" inputmode="decimal" data-rigk="size" data-ri="${i}" data-ci="${j}" value="${esc(shown(cn.size || ""))}"></label>${j > 0 ? `<button type="button" class="btn sm" data-rmcan="${i}:${j}">${t("remove")}</button>` : ""}</div>`;
        h += FILEX(`canopyPhoto:${cn.id}`, `${t("f_canopyPhoto")} · ${t("canopyN").replace("{n}", shown(j + 1))}`, docReq("canopyPhoto") ? "" : t("n_medical"), docReq("canopyPhoto")); });
      h += `<button type="button" class="btn" data-addcan="${i}">${t("addCanopy")}</button>`;
      h += FILEX(`dataCard:${r.id}`, t("f_dataCard"), docReq("dataCard") ? t("dcNote") : t("n_dataCard"), docReq("dataCard")) + FILEX(`rigPhoto:${r.id}`, t("f_rigPhoto"), docReq("rigPhoto") ? "" : t("n_medical"), docReq("rigPhoto"));
    } else {
      const cn = can[0] || { id: "c" + i, model: "", size: "" };
      h += `<small class="hint" style="margin:0 0 10px">${t("rentNote")}</small><div class="grid">${DDX("main", i, 0, cn.model, canopyOpts(), "rentalLastCanopyModel")}<label class="f"><span class="l">${t("rentalLastCanopySize")}</span><input type="text" class="ltr" inputmode="decimal" data-rigk="size" data-ri="${i}" data-ci="0" value="${esc(shown(cn.size || ""))}"></label></div>`;
    }
    h += `</div>`;
  });
  h += `<button type="button" class="btn" id="addRig">${t("addRig")}</button>${RO("wl", "wl")}`;
  if (sky) {
    const ok = total !== null && !Number.isNaN(total) && total >= 200;
    h += `<span class="sub-t">${t("wsOwnQ")}</span>`;
    if (!ok) h += `<small class="hint">${t("wsLocked")}</small>`;
    else {
      h += `<div class="chips"><label class="chip${S.v.isWingsuitPilot ? " on" : ""}" id="pilotChip"><input type="checkbox" data-bool="isWingsuitPilot"${S.v.isWingsuitPilot ? " checked" : ""}>${t("isWingsuitPilot")}</label></div>`;
      if (S.v.isWingsuitPilot) {
        if (!S.v.wingsuits.length) S.v.wingsuits.push({ id: "w1", own: true, model: "" });
        S.v.wingsuits.forEach((w, k) => { h += `<div class="rigbox"><div class="rig-h"><b>${t("wsN").replace("{n}", shown(k + 1))}</b>${SEGX("ws:" + k, w.own ? "Own" : "Rental")}${k > 0 ? `<button type="button" class="btn sm" data-rmws="${k}">${t("remove")}</button>` : ""}</div>${w.own ? `<div class="grid">${DDX("ws", k, null, w.model, wingsuitOpts(), "wingsuitModel")}</div>${FILEX(`wingsuitPhoto:${w.id}`, t("f_wingsuitPhoto"), docReq("wingsuitPhoto") ? "" : t("n_medical"), docReq("wingsuitPhoto"))}` : ""}</div>`; });
        h += `<button type="button" class="btn" id="addWs">${t("addWs")}</button><div class="grid">${IN("totalWingsuitJumps", {})}${IN("currentWingsuitJumps", {})}</div>`;
      }
    }
  }
  return h;
}
const SEGX = (key, cur) => `<div class="seg sm" role="group">${[["Own", t("own")], ["Rental", t("rental")]].map((x) => `<button type="button" class="${cur === x[0] ? "on" : ""}" data-segx="${key}" data-v="${x[0]}">${esc(x[1])}</button>`).join("")}</div>`;
function DDX(field, i, j, cur, opts, label) {
  const k = `rig_${field}_${i}_${j == null ? "" : j}`;
  DD[k] = { opts, search: true, other: true, group: true, rig: { field, i, j } };
  const lab = cur ? (opts.find((x) => x[0] === cur) ? ol(opts, cur) : cur) : "";
  const typed = S.other[k] || (cur && !opts.some((x) => x[0] === cur));
  return `<div class="f"><span class="l">${t(label)}</span><button type="button" class="dd-btn" data-dd="${k}"><span class="v${lab ? "" : " ph"}">${esc(typed ? t("other") : lab || t("select"))}</span><i class="chev"></i></button>${typed ? `<input type="text" class="ltr" style="margin-top:8px" placeholder="${t("typeModel")}" data-rigtxt="${field}" data-ri="${i}" data-ci="${j == null ? "" : j}" value="${esc(cur)}">` : ""}</div>`;
}
function DATEX(i, cur) { const k = `rig_repack_${i}`; const txt = fmtDate(cur); return `<div class="f"><span class="l">${t("reserveRepackDate")}</span><button type="button" class="dd-btn" data-date="${k}"><span class="v${txt ? " dt" : " ph"}">${esc(txt || t("pickDate"))}</span><span class="cal-ic">📅</span></button></div>`; }
function stepHtml(id) {
  const iran = val("nationalityType") === "Iranian", c = cat();
  switch (id) {
    case "personal": return `<span class="l" style="display:block;font-size:13.5px;color:#d5ddcb;margin-bottom:6px">${t("nationalityType")}</span>${SEG("nationalityType", OPT.nationalityType)}<div class="grid">${iran ? IN("nationalId", { req: 1, ltr: 1, m: "id", hint: "idUser" }) : IN("passportNumber", { req: 1, ltr: 1, m: "upper", hint: "idUser" }) + IN("nationalityCountry", { req: 1 })}</div>
      <div class="grid">${NL() ? IN("firstFa", { req: 1 }) + IN("lastFa", { req: 1 }) : ""}${IN("firstEn", { req: 1, ltr: 1 })}${IN("lastEn", { req: 1, ltr: 1 })}${NL() ? IN("fatherFa", { req: 1 }) : ""}${IN("fatherEn", { req: 1, ltr: 1 })}
      ${DDC("gender", { req: 1, opts: OPT.gender })}${DATE("birthDate", { req: 1 })}${RO("age", "age")}${IN("phone", { req: 1, type: "tel", ltr: 1, m: "tel", ac: "tel" })}${IN("email", { type: "email", ltr: 1, ac: "email", m: "" })}${IN("heightCm", { req: 1 })}${IN("weightKg", { req: 1 })}${RO("bmi", "bmi")}</div>
      <div class="file-grid">${FILEX("photo", t("f_photo"), "", docReq("photo"))}${iran ? `<div class="idpair"><span class="l${docReq("nationalId") ? " req" : ""}">${t("f_nationalId").replace(/\s*\(.*\)/, "")}</span><div class="idbtns">${FILEX("nationalId", t("front"), "", docReq("nationalId"))}${FILEX("nationalIdBack", t("backSide"), "", docReq("nationalId"))}</div></div>` : FILEX("passport", t("f_passport"), "", docReq("passport"))}</div>`;
    case "emerg": return `<div class="grid">${NL() ? IN("emergencyNameFa", { req: 1 }) : ""}${IN("emergencyNameEn", { req: 1, ltr: 1 })}${IN("emergencyPhone", { req: 1, type: "tel", ltr: 1, m: "tel" })}${DDC("emergencyRelation", { req: 1, opts: OPT.rel })}${DDC("bloodType", { req: 1, opts: OPT.blood })}</div>
      <small class="hint">${t("btHint")}</small><div class="file-grid">${FILEX("bloodTest", t("f_bloodTest"), docReq("bloodTest") ? "" : t("n_medical"), docReq("bloodTest"))}</div>`;
    case "type": return `<div class="typecards${c ? " picked" : ""}">${[["Skydiver", "sky", "t_sky"], ["Student", "stu", "t_stu"], ["Tandem Passenger", "tan", "t_tan"]].map(([v, ic, k]) => `<button type="button" class="tcard${c === v ? " on" : ""}" data-seg="skydiverCategory" data-v="${v}"><span class="tic">${ICON[ic]}</span><b>${t(k)}</b><small>${t(k + "_d")}</small></button>`).join("")}</div>`;
    case "lic": { const ext = S.v.extraLicenses.map((e, i) => `<div class="row2"><div class="f" style="margin:0"><span class="l">${t("authority")}</span><button type="button" class="dd-btn" data-ext-dd="${i}"><span class="v">${esc(ol(OPT.org, e.authority))}</span><i class="chev"></i></button></div><label class="f" style="margin:0"><span class="l">${t("number")}</span><input type="text" data-ext="${i}" data-f="number" class="ltr" value="${esc(e.number)}"></label><button type="button" class="btn" data-rm="${i}">${t("remove")}</button></div>${FILEX("license" + (i + 2), flabel("license" + (i + 2)), t("n_licenseX"), docReq("license"))}`).join("");
      return `<div class="grid">${DDC("organization", { opts: OPT.org })}${DDC("licenseType", { opts: licenseOpts() })}${IN("licenseNumber", { ltr: 1 })}${IN("membershipNumber", { ltr: 1 })}${DATE("membershipExpiry", {})}</div>${FILEX("license", flabel("license"), t("n_license"), docReq("license"))}
        <span class="sub-t">${t("extraLicenses")}</span>${ext}${S.v.extraLicenses.length < 5 ? `<button type="button" class="btn" id="addExt" style="margin:4px 0 14px">${t("addMore")}</button>` : ""}`; }
    case "student": { const m = val("studentTraining"); const meth = { "AFF Student": "AFF", "Static Line Student": "SL", "IAD Student": "IAD", "Tandem Student": "Tandem", "Solo Student": "Solo" }[m] || "";
      const list = (S.instr && S.instr[meth]) || []; if (meth && !S.instr[meth]) loadInstr(meth);
      return `<span class="l" style="display:block;font-size:13.5px;color:#d5ddcb;margin-bottom:6px">${t("hasMember")}</span>${SEG("hasMember", [["yes", t("yes"), t("yes")], ["no", t("no"), t("no")]])}
        ${val("hasMember") === "yes" ? `<div class="grid">${DDC("organization", { label: "organizationM", opts: OPT.org })}${IN("membershipNumber", { ltr: 1 })}${DATE("membershipExpiry", {})}</div>` : ""}
        <div class="grid">${DDC("studentTraining", { req: 1, label: "trainMethod", opts: OPT.training })}${meth ? DDC("instructorName", { opts: [["", t("instrNone"), t("instrNone")]].concat(list.map((n) => [n, n, n])) }) : ""}</div>`; }
    case "hist": return `<div class="grid">${DATE("lastJumpDate", {})}${IN("totalJumps", {})}${IN("jumpsLast12Months", {})}</div><small class="hint" style="margin:-6px 0 14px">${t("expHint")}</small><div class="file-grid">${FILEX("logbook", t("logbookPage"), "", docReq("logbook") && (c === "Skydiver" || (num("totalJumps") || 0) > 0))}</div>`;
    case "qual": return `<span class="sub-t">${t("g_coach")}</span>${CHIPS("rating", OPT.gCoach)}<span class="sub-t">${t("g_inst")}</span>${CHIPS("rating", OPT.gInst)}<span class="sub-t">${t("g_exam")}</span>${CHIPS("rating", OPT.gExam)}<span class="sub-t">${t("disciplines")}</span>${CHIPS("disc", OPT.disc)}<small class="hint" style="margin:-6px 0 12px">${t("camApprove")} ${t("qualHint")}</small>`;
    case "gear": return gearHtml();
    case "med": { const opt = c === "Tandem Passenger"; if (!["FAA Medical", "Iran CAO Medical", "Medical Certificate"].includes(val("medicalType")) && S.v.medicalExpiry) S.v.medicalExpiry = "";
      const validMed = ["FAA Medical", "Iran CAO Medical", "Medical Certificate"].includes(val("medicalType"));
      return `<div class="grid">${DDC("medicalType", { opts: OPT.medical })}${validMed ? DATE("medicalExpiry", {}) : ""}${IN("medicalNotes", {})}</div><div class="file-grid">${FILEX("medical", t("f_medical"), opt || !docReq("medical") ? t("n_medical") : "", !opt && docReq("medical"))}</div>
        <span class="sub-t">${t("sec_ins")}</span><div class="grid">${IN("insuranceProvider", {})}${IN("insurancePolicyNumber", { ltr: 1 })}${DATE("insuranceExpiry", {})}</div><div class="file-grid">${FILEX("insurance", t("f_insurance"), opt || !docReq("insurance") ? t("n_insurance") : "", !opt && docReq("insurance"))}</div>`; }
    case "consent": { const C = S.consent || window.CONSENT_DEFAULT; const parts = C[L] || C.en || C.fa;
      return `<div class="consent" id="consentBox">${parts.map(([h2, p]) => `<h3>${esc(h2)}</h3><p>${esc(p)}</p>`).join("")}<div id="consentEnd"></div></div><small class="hint" id="consentHint">${S.v.consentRead ? "" : t("consentRead")}</small>
        <label class="chip${S.v.consentOk ? " on" : ""}${S.v.consentRead ? "" : " off"}" id="consentChip"><input type="checkbox" data-bool="consentOk"${S.v.consentOk ? " checked" : ""}${S.v.consentRead ? "" : " disabled"}>${t("consentOk")}</label>
        <span class="sub-t">${t("sign")} <small>· ${t("signDate")}: ${fmtDate(TODAY)}</small></span><canvas id="signPad" class="signpad" width="600" height="180"></canvas><small class="hint">${t("signHint")}</small><button type="button" class="btn sm" id="signClear">${t("signClear")}</button>`; }
    case "account": return `<div class="userbox">${t("userIs")} <b id="ub">—</b><small class="hint" style="margin:0">${t("userHint")}</small></div><div class="grid">${IN("password", { req: 1, type: "password", ltr: 1, ac: "new-password", m: "" })}${IN("password2", { req: 1, type: "password", ltr: 1, ac: "new-password", m: "" })}</div><small class="hint" style="margin:-6px 0 12px">${t("passHint")}</small>`;
    default: return "";
  }
}
S.instr = {};
function loadInstr(m) { S.instr[m] = []; fetch(`${cfg().url}/rest/v1/rpc/reg_instructors`, { method: "POST", headers: hdr({ "Content-Type": "application/json" }), body: JSON.stringify({ p_method: m }) }).then((r) => (r.ok ? r.json() : [])).then((l) => { S.instr[m] = Array.isArray(l) ? l : []; if (S.steps && S.steps[S.step] && S.steps[S.step][0] === "student") rerender(); }).catch(() => {}); }

function render() {
  for (const k of Object.keys(DD)) delete DD[k];
  document.documentElement.lang = L; document.documentElement.dir = RTL() ? "rtl" : "ltr"; document.title = "Manifest — " + t("title");
  document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.l === (window.MF_UL || L)));
  $("title").textContent = t("title"); $("tag").textContent = t("tag"); $("intro").textContent = t("intro");
  const steps = stepList(); S.steps = steps; if (S.step >= steps.length) S.step = steps.length - 1;
  let h = "";
  if (S.fix) { // corrections: everything on one page, as before
    for (const [id, title] of steps) if (title && id !== "type") h += `<section class="sec"><h2>${t(title)}</h2>${stepHtml(id)}</section>`;
    $("send").textContent = t("fixSend"); $("send").style.display = "";
  } else {
    const [id, title] = steps[S.step];
    const n = steps.filter((x) => x[1]).length;
    h += `<div class="wiz-top"><div class="wiz-count">${t("stepOf").replace("{a}", shown(S.step + 1)).replace("{b}", shown(n))}</div><div class="wiz-bar"><i style="width:${Math.round(((S.step + 1) * 100) / n)}%"></i></div></div>`;
    h += `<section class="sec wiz-step rv in" data-step="${id}"><h2>${t(title)}</h2>${stepHtml(id)}<small class="hint wiz-skip">${id === "type" || id === "consent" || id === "account" ? "" : t("skipHint")}</small></section>`;
    h += `<div class="wiz-nav">${S.step > 0 ? `<button type="button" class="btn wiz-back" id="wizBack">${t("back")}</button>` : "<span></span>"}${id !== "account" ? `<button type="button" class="submit wiz-next" id="wizNext"${id === "type" && !cat() ? " disabled" : ""}>${t("next")}</button>` : ""}</div>`;
    $("send").textContent = t("send"); $("send").style.display = id === "account" ? "" : "none";
  }
  $("fields").innerHTML = h;
  if (document.getElementById("signPad")) setupSign();
  if (document.getElementById("consentBox")) setupConsent();
  refreshDyn();
}
const RTL = () => L === "fa" || L === "ar";
/* Checks only the current step; starred fields must be filled, the rest can stay empty. */
function stepProblems(id) {
  const P_ = []; S.bad = new Set(); const need = (k) => { if (!String(val(k)).trim()) { P_.push(`${t(k)}: ${t("required")}`); S.bad.add(k); } };
  const iran = val("nationalityType") === "Iranian", c = cat();
  const needFile = (k, label) => { if (!S.files[k] && !(S.fix && !S.fix.fixes["file:" + k])) P_.push(`${label}: ${t("required")}`); };
  if (id === "personal") {
    need(iran ? "nationalId" : "passportNumber"); if (!iran) need("nationalityCountry");
    const u = username(); if (u && (iran ? !/^\d{10}$/.test(u) : (u.length < 5 || u.length > 30))) { P_.push(t("idBad")); S.bad.add(iran ? "nationalId" : "passportNumber"); }
    (NL() ? ["firstFa", "lastFa", "fatherFa"] : []).concat(["firstEn", "lastEn", "fatherEn", "gender", "birthDate", "phone", "heightCm", "weightKg"]).forEach(need);
    if (val("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val("email")).trim())) { P_.push(`${t("email")}: ${t("emailBad")}`); S.bad.add("email"); }
    const hc = num("heightCm"), wk = num("weightKg");
    if (hc !== null && !(hc >= 50 && hc <= 260)) { P_.push(`${t("heightCm")}: 50 – 260`); S.bad.add("heightCm"); }
    if (wk !== null && !(wk >= 15 && wk <= 300)) { P_.push(`${t("weightKg")}: 15 – 300`); S.bad.add("weightKg"); }
    if (docReq("photo")) needFile("photo", t("f_photo"));
    if (iran && docReq("nationalId")) { needFile("nationalId", `${t("f_nationalId")}`); needFile("nationalIdBack", t("f_nationalIdBack")); }
    if (!iran && docReq("passport")) needFile("passport", t("f_passport"));
  }
  if (id === "emerg") { (NL() ? ["emergencyNameFa"] : []).concat(["emergencyNameEn", "emergencyPhone", "emergencyRelation", "bloodType"]).forEach(need); if (docReq("bloodTest")) needFile("bloodTest", t("f_bloodTest")); }
  if (id === "type" && !c) P_.push(`${t("skydiverCategory")}: ${t("required")}`);
  if (id === "lic") {
    if (val("licenseType") === "E" && val("organization") !== "APF (Australia)") { P_.push(t("licE")); S.bad.add("licenseType"); }
    if (docReq("license") && String(val("licenseNumber") || "").trim()) needFile("license", flabel("license"));
    S.v.extraLicenses.forEach((e, i) => { if (docReq("license") && String(e.number || "").trim()) needFile("license" + (i + 2), flabel("license" + (i + 2))); });
  }
  if (id === "student") need("studentTraining");
  if (id === "hist") { const E = countErrors(); for (const [k, m] of Object.entries(E)) if (/^(totalJumps|jumpsLast12Months)$/.test(k)) { P_.push(`${t(k)}: ${t(m)}`); S.bad.add(k); }
    if (docReq("logbook") && (c === "Skydiver" || (num("totalJumps") || 0) > 0)) needFile("logbook", t("logbookPage")); }
  if (id === "gear") { S.v.rigs.forEach((r) => { if (r.own && docReq("dataCard")) needFile(`dataCard:${r.id}`, t("f_dataCard")); if (r.own && docReq("rigPhoto")) needFile(`rigPhoto:${r.id}`, t("f_rigPhoto")); if (r.own && docReq("canopyPhoto")) (r.canopies || []).forEach((cn) => needFile(`canopyPhoto:${cn.id}`, t("f_canopyPhoto"))); });
    if (S.v.isWingsuitPilot && docReq("wingsuitPhoto")) S.v.wingsuits.forEach((w) => { if (w.own) needFile(`wingsuitPhoto:${w.id}`, t("f_wingsuitPhoto")); });
    const E = countErrors(); for (const [k, m] of Object.entries(E)) if (/Wingsuit/.test(k)) { P_.push(`${t(k)}: ${t(m)}`); S.bad.add(k); } }
  if (id === "med" && c !== "Tandem Passenger") { if (docReq("medical")) needFile("medical", t("f_medical")); if (docReq("insurance")) needFile("insurance", t("f_insurance")); }
  if (id === "consent" && !S.fix && !(S.v.consentOk && S.sign)) P_.push(t("needConsent"));
  if (id === "account") {
    const tokFix = !!(S.fix && S.fix.tok);
    if (!tokFix && (val("password") || "").length < 6) { P_.push(t("passShort")); S.bad.add("password"); }
    if (!tokFix && val("password") !== val("password2")) { P_.push(t("passDiff")); S.bad.add("password2"); }
  }
  for (const kind of Object.keys(S.files)) { const f = S.files[kind]; if (f && (!MIMES.includes(f.type) || f.size > MAXB)) P_.push(`${kind}: ${t("badFile")}`); }
  return P_;
}
function showBad(problems) { document.querySelectorAll(".bad").forEach((e) => e.classList.remove("bad")); S.bad.forEach((k) => document.querySelectorAll(`[data-k="${k}"],[data-dd="${k}"],[data-date="${k}"]`).forEach((e) => e.classList.add("bad"))); setErr(problems.join("\n")); }
function goStep(d) {
  closePop(); setErr("");
  if (d > 0) { const pr = stepProblems(S.steps[S.step][0]); if (pr.length) { showBad(pr); return; } }
  S.step = Math.max(0, Math.min(S.steps.length - 1, S.step + d));
  // skip the placeholder steps shown before a type is chosen
  while (S.steps[S.step] && !S.steps[S.step][1]) S.step += d > 0 ? 1 : -1;
  render(); window.scrollTo({ top: 0, behavior: "smooth" });
}
function setupConsent() {
  const box = $("consentBox"); const end = $("consentEnd");
  const done = () => { if (S.v.consentRead) return; S.v.consentRead = true; const ch = $("consentChip"); if (ch) { ch.classList.remove("off"); ch.querySelector("input").disabled = false; } const h = $("consentHint"); if (h) h.textContent = ""; };
  if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { done(); io.disconnect(); } }, { root: box, threshold: 1 }); io.observe(end); }
  box.addEventListener("scroll", () => { if (box.scrollTop + box.clientHeight >= box.scrollHeight - 8) done(); });
}
function setupSign() {
  const c = $("signPad"), g = c.getContext("2d"); let on = false, last = null, drawn = false;
  g.lineWidth = 3; g.lineCap = "round"; g.strokeStyle = "#0b1712";
  const bg = () => { g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); };
  bg(); if (S.sign) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0); im.src = S.sign; }
  const pos = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  c.addEventListener("pointerdown", (e) => { on = true; last = pos(e); c.setPointerCapture(e.pointerId); e.preventDefault(); });
  c.addEventListener("pointermove", (e) => { if (!on) return; const p = pos(e); g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); last = p; drawn = true; e.preventDefault(); });
  const up = () => { if (on && drawn) S.sign = c.toDataURL("image/png"); on = false; };
  c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
  $("signClear").addEventListener("click", () => { bg(); S.sign = ""; drawn = false; });
}

function rerender() { const y = window.scrollY; closePop(); render(); window.scrollTo(0, y); }

/* ---------- live values: age, BMI, wing loading, errors ---------- */
const num = (k) => { const s = toLatin(val(k)).trim(); if (s === "") return null; return /^\d+$/.test(s) ? Number(s) : NaN; };
function countErrors() {
  const E = {}; const sky = cat() === "Skydiver"; const total = num("totalJumps"), last = num("jumpsLast12Months"), wt = sky ? num("totalWingsuitJumps") : null, cur = sky ? num("currentWingsuitJumps") : null;
  const own = val("rigOwnership") === "Own" ? num("ownCanopyJumps") : null, rent = val("rigOwnership") === "Rental" ? num("rentalLastCanopyJumps") : null;
  for (const k of COUNT_KEYS) if (Number.isNaN(num(k)) && (sky || !/Wingsuit/.test(k))) E[k] = "numBad";
  if (total === null && [last, wt, cur, own, rent].some((n) => n !== null && n > 0)) E.totalJumps = "cntTotal";
  if (total !== null && last !== null && last > total) E.jumpsLast12Months = "cntLast";
  if (total !== null && wt > 0 && wt > total) E.totalWingsuitJumps = "cntWsTot";
  if (total !== null && cur > 0 && cur > total) E.currentWingsuitJumps = "cntWsTot";
  if (total !== null && own > total) E.ownCanopyJumps = "cntOwn";
  if (total !== null && rent > total) E.rentalLastCanopyJumps = "cntOwn";
  if (sky && (S.v.isWingsuitPilot || wt > 0 || cur > 0)) {
    if (wt > 0 && (total === null || total < 200)) E.totalWingsuitJumps = "cntWs200";
    if (cur > 0 && (total === null || total < 200)) E.currentWingsuitJumps = "cntWs200";
    if (wt === null && cur > 0 && !E.currentWingsuitJumps) E.totalWingsuitJumps = "cntWsFirst";
  }
  if (wt !== null && cur !== null && cur > wt && !E.currentWingsuitJumps) E.currentWingsuitJumps = "cntWsCur";
  return E;
}
const TIERS = [[50, 1.10, 190, "1–50"], [100, 1.29, 160, "51–100"], [500, 1.49, 139, "101–500"], [1000, 2.00, 119, "501–1000"], [1500, 2.40, 99, "1001–1500"], [Infinity, 3.00, 68, "1500+"]];
function setRO(id, text, level, sub, danger) {
  const ro = $("ro-" + id); if (!ro) return; ro.className = "ro" + (level ? " " + level : ""); ro.firstElementChild.textContent = text;
  const s = $("rs-" + id); if (s) s.textContent = sub || ""; const w = $("w-" + id); if (w) w.classList.toggle("danger", !!danger);
}
function refreshDyn() {
  const ub = $("ub"); if (ub) ub.textContent = shown(username()) || "—";
  // age
  if ($("ro-age")) { const b = val("birthDate"); let age = ""; if (b) { const [y, m, d] = b.split("-").map(Number); const n = new Date(); age = n.getFullYear() - y - ((n.getMonth() + 1 < m || (n.getMonth() + 1 === m && n.getDate() < d)) ? 1 : 0); } setRO("age", age === "" ? "—" : shown(age), ""); }
  // BMI
  const hc = num("heightCm"), wk = num("weightKg");
  if ($("ro-bmi")) { if (hc > 0 && wk > 0) { const b = wk / ((hc / 100) ** 2); const lv = b >= 18.5 && b < 25 ? "ok" : ((b >= 17 && b < 18.5) || (b >= 25 && b < 30)) ? "warn" : "bad"; setRO("bmi", shown(b.toFixed(1)), lv); } else setRO("bmi", "—", ""); }
  // reserve repack due
  if ($("ro-due")) { const r = val("reserveRepackDate"); if (r) { const d = new Date(r + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 180); const due = d.toISOString().slice(0, 10); const late = due < TODAY; setRO("due", fmtDate(due), late ? "bad" : "ok", late ? t("repackLate") : "", late); } else setRO("due", "—", ""); }
  // wing loading
  if ($("ro-wl")) {
    const r0 = (S.v.rigs || [])[0] || {}; const own = !!r0.own; const area = Number(toLatin(((r0.canopies || [])[0] || {}).size || "").trim());
    if (!(wk > 0) || !(area > 0)) setRO("wl", "—", "", t("wlNeed"));
    else { const loading = (wk + 11) * 2.20462262185 / area; const total = num("totalJumps"); let lv = "", sub = t(own ? "wlMain" : "wlRent");
      if (total !== null && !Number.isNaN(total)) { const tier = TIERS.find((x) => total <= x[0]) || TIERS[TIERS.length - 1]; const ok = loading <= tier[1] + 0.004 && area >= tier[2]; lv = ok ? "ok" : "bad"; sub += ` · ${shown(tier[3])} ${L === "fa" ? "پرش" : "jumps"}: ${L === "fa" ? "حداکثر" : "max"} ${shown(tier[1].toFixed(2))} lb/ft², ${L === "fa" ? "کنوپی حداقل" : "canopy ≥"} ${shown(tier[2])} ft²`; }
      setRO("wl", shown(loading.toFixed(2)), lv, sub + " · " + t("wlInfo")); }
  }
  // inline errors
  const E = countErrors();
  for (const k of COUNT_KEYS) { const fe = $("fe-" + k); if (fe) { fe.textContent = E[k] ? t(E[k]) : ""; fe.classList.toggle("on", !!E[k]); const inp = document.querySelector(`[data-k="${k}"]`); if (inp) inp.classList.toggle("bad", !!E[k]); } }
  // camera flyer (needs 100+ jumps), wingsuit parts (200+ jumps / pilot)
  const total = num("totalJumps"); const camOk = total !== null && !Number.isNaN(total) && total >= 100;
  if (!camOk) { const i = S.v.disciplines.indexOf("Camera Flyer"); if (i >= 0) S.v.disciplines.splice(i, 1); }
  document.querySelectorAll('[data-chip="disc"][data-v="Camera Flyer"]').forEach((el) => { el.disabled = !camOk; el.checked = S.v.disciplines.includes("Camera Flyer"); const chip = el.closest(".chip"); chip.classList.toggle("off", !camOk); chip.classList.toggle("on", el.checked); });
  const pilot = !!S.v.isWingsuitPilot;
  document.querySelectorAll('[data-vis="ws"]').forEach((el) => { el.hidden = !pilot || cat() !== "Skydiver"; });
  document.querySelectorAll('[data-bool="isWingsuitPilot"]').forEach((el) => { el.checked = pilot; el.closest(".chip").classList.toggle("on", pilot); });
}
function username() { return toLatin(val("nationalityType") === "Iranian" ? val("nationalId") : val("passportNumber")).trim(); }

/* ---------- pop-up (dropdowns and calendar) ---------- */
const POP = $("pop"), SCRIM = $("scrim"); let P = null;
const isSheet = () => window.innerWidth <= 700;
function placePop() {
  if (!P || POP.classList.contains("sheet")) return;
  const r = P.anchor.getBoundingClientRect(); if (P.kind === "dd") POP.style.width = Math.max(r.width, 240) + "px";
  const w = POP.offsetWidth, h = POP.offsetHeight; let top = r.bottom + 6;
  if (top + h > innerHeight - 8) top = (r.top - h - 6 > 8) ? r.top - h - 6 : Math.max(8, innerHeight - h - 8);
  let left = document.documentElement.dir === "rtl" ? r.right - w : r.left; left = Math.min(Math.max(8, left), innerWidth - w - 8);
  POP.style.top = top + "px"; POP.style.left = left + "px";
}
function showPop(anchor, kind, cls, html, state) {
  closePop(); P = Object.assign({ anchor, kind }, state); POP.className = "pop " + cls; POP.innerHTML = html; POP.dir = document.documentElement.dir; POP.style.width = "";
  const sec = anchor.closest(".sec"); POP.style.setProperty("--pc", sec ? getComputedStyle(sec).getPropertyValue("--c") : "#f28c28");
  POP.hidden = false; const sheet = isSheet(); POP.classList.toggle("sheet", sheet); SCRIM.hidden = !sheet; anchor.classList.add("open"); placePop();
}
function closePop() { if (P) P.anchor.classList.remove("open"); P = null; POP.hidden = true; SCRIM.hidden = true; POP.innerHTML = ""; }
document.addEventListener("pointerdown", (e) => { if (P && !POP.contains(e.target) && !P.anchor.contains(e.target)) closePop(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePop(); });
window.addEventListener("scroll", placePop, true); let lastW = innerWidth; window.addEventListener("resize", () => { if (P && innerWidth !== lastW) closePop(); lastW = innerWidth; });

function ddList(def, q, cur) {
  let items = def.opts; const needle = (q || "").trim().toLowerCase();
  if (needle) items = items.filter((x) => `${x[1]} ${x[2]} ${x[0]}`.toLowerCase().includes(needle));
  let h = "", last = null;
  for (const x of items) {
    if (def.group && x[3] !== last) { last = x[3]; h += `<div class="grp">${esc(last)}</div>`; }
    const show = def.group ? x[0].split(" — ").slice(1).join(" — ") : x[L === "fa" ? 1 : 2];
    h += `<button type="button" class="opt${cur === x[0] ? " on" : ""}" data-pick="${esc(x[0])}">${esc(show)}</button>`;
  }
  if (def.other && !needle) h += `<button type="button" class="opt${S.other[P.k] ? " on" : ""}" data-pick="__other">${t("other")}</button>`;
  if (!items.length && !(def.other && !needle)) h += `<div class="none">${t("none")}</div>`;
  return h;
}
function openDD(btn, k, ext) {
  const def = ext !== undefined ? { opts: OPT.org, search: false, other: false, group: false } : DD[k]; if (!def) return;
  const cur = ext !== undefined ? S.v.extraLicenses[ext].authority : val(k);
  showPop(btn, "dd", "dd", `${def.search ? `<div class="srch"><input type="text" data-q placeholder="${t("search")}" autocomplete="off"></div>` : ""}<div class="lst"></div>`, { k, ext, def, cur });
  POP.querySelector(".lst").innerHTML = ddList(def, "", cur); placePop();
  const sel = POP.querySelector(".opt.on"); if (sel) sel.scrollIntoView({ block: "nearest" });
  const q = POP.querySelector("[data-q]"); if (q && !isSheet()) q.focus();
}
function setBtnLabel(sel, text, ph) { const b = document.querySelector(sel); if (!b) return; const v = b.querySelector(".v"); v.textContent = text; v.classList.toggle("ph", !!ph); if (b.dataset.date) v.classList.toggle("dt", !ph); }
function pickDD(v) {
  const { k, ext, def } = P;
  if (def && def.rig) { const { field, i, j } = def.rig; const r = field === "ws" ? S.v.wingsuits[i] : S.v.rigs[i];
    const set = (x) => { if (field === "container") r.container = x; else if (field === "reserve") r.reserve = x; else if (field === "ws") r.model = x; else { r.canopies = r.canopies || []; r.canopies[j] = Object.assign({ id: "c" + Date.now().toString(36), model: "", size: "" }, r.canopies[j], { model: x }); } };
    if (v === "__other") { S.other[k] = true; set(""); } else { S.other[k] = false; set(v); }
    closePop(); rerender(); return; }
  if (ext !== undefined) { S.v.extraLicenses[ext].authority = v; closePop(); setBtnLabel(`[data-ext-dd="${ext}"]`, ol(OPT.org, v)); return; }
  const wasOther = !!S.other[k] || (def.other && val(k) && !def.opts.some((x) => x[0] === val(k)));
  if (v === "__other") { S.other[k] = true; S.v[k] = ""; } else { S.other[k] = false; S.v[k] = v; }
  S.bad.delete(k); closePop();
  if (k === "organization" && val("licenseType") && !licenseOpts().some((x) => x[0] === val("licenseType"))) S.v.licenseType = "";
  if (k === "organization" || def.other || wasOther) { rerender(); return; }
  setBtnLabel(`[data-dd="${k}"]`, ol(def.opts, v)); const b = document.querySelector(`[data-dd="${k}"]`); if (b) b.classList.remove("bad"); refreshDyn();
}

/* calendar */
const WEEK_J = ["ش", "ی", "د", "س", "چ", "پ", "ج"], WEEK_G = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const calParts = (iso) => { const [y, m, d] = iso.split("-").map(Number); return L === "fa" ? g2j(y, m, d) : [y, m, d]; };
const calIso = (y, m, d) => { if (L === "fa") { const g = j2g(y, m, d); return `${g[0]}-${p2(g[1])}-${p2(g[2])}`; } return `${y}-${p2(m)}-${p2(d)}`; };
function openCal(btn, k) {
  const [minI, maxI] = dateRange(k); let base = val(k) || (k === "birthDate" ? shiftYears(-25) : TODAY); if (base < minI) base = minI; if (base > maxI) base = maxI;
  const [vy, vm] = calParts(base); showPop(btn, "cal", "cal", "", { k, mode: "days", vy, vm, minI, maxI }); drawCal();
}
function drawCal() {
  const { k, mode, vy, vm, minI, maxI } = P; const fa = L === "fa"; const pd = (n) => (fa ? toFa(n) : String(n)); const MN = fa ? JMONTHS : GMONTHS; const cur = val(k);
  const rtl = document.documentElement.dir === "rtl"; const [y0] = calParts(minI), [y1] = calParts(maxI);
  let h = "";
  if (mode === "days") {
    const len = fa ? jLen(vy, vm) : new Date(Date.UTC(vy, vm, 0)).getUTCDate(); const dow = new Date(calIso(vy, vm, 1) + "T00:00:00Z").getUTCDay(); const lead = fa ? (dow + 1) % 7 : dow;
    h += `<div class="cal-head"><button type="button" class="cal-nav" data-nav="-1" aria-label="prev">${rtl ? "›" : "‹"}</button><button type="button" class="cal-title" data-ym>${MN[vm - 1]} ${pd(vy)} ▾</button><button type="button" class="cal-nav" data-nav="1" aria-label="next">${rtl ? "‹" : "›"}</button></div>`;
    h += `<div class="cal-grid wk">${(fa ? WEEK_J : WEEK_G).map((w) => `<span>${w}</span>`).join("")}</div><div class="cal-grid">`;
    for (let i = 0; i < lead; i++) h += "<span></span>";
    for (let d = 1; d <= len; d++) { const iso = calIso(vy, vm, d); const dis = iso < minI || iso > maxI; h += `<button type="button" data-day="${iso}" class="${dis ? "dis" : ""}${iso === cur ? " sel" : ""}${iso === TODAY ? " today" : ""}"${dis ? " disabled" : ""}>${pd(d)}</button>`; }
    h += `</div>`;
  } else {
    h += `<div class="cal-head"><button type="button" class="cal-title" data-ym>${MN[vm - 1]} ${pd(vy)} ▴</button></div><div class="cal-ym"><div class="months">${MN.map((n, i) => `<button type="button" data-m="${i + 1}" class="${i + 1 === vm ? "sel" : ""}">${n}</button>`).join("")}</div><div class="years">${Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i).map((y) => `<button type="button" data-y="${y}" class="${y === vy ? "sel" : ""}">${pd(y)}</button>`).join("")}</div></div>`;
  }
  h += `<div class="cal-foot"><button type="button" data-clr>${t("clear")}</button><button type="button" data-today${TODAY < minI || TODAY > maxI ? " disabled" : ""}>${t("today")}</button></div>`;
  POP.innerHTML = h; placePop();
  if (mode === "ym") { const s = POP.querySelector(".years .sel"); if (s) s.scrollIntoView({ block: "center" }); }
}
function setDate(k, iso) { if (/^rig_repack_/.test(k)) { S.v.rigs[+k.slice(11)].repack = iso || ""; closePop(); rerender(); return; } if (iso) S.v[k] = iso; else delete S.v[k]; S.bad.delete(k); if (k === "insuranceExpiry") refreshDocs(); const txt = fmtDate(iso); setBtnLabel(`[data-date="${k}"]`, txt || t("pickDate"), !txt); const b = document.querySelector(`[data-date="${k}"]`); if (b) b.classList.remove("bad"); closePop(); refreshDyn(); }
POP.addEventListener("click", (e) => {
  const el = e.target.closest("button"); if (!el || !P) return;
  if (P.kind === "dd" && el.dataset.pick !== undefined) return pickDD(el.dataset.pick);
  if (P.kind !== "cal") return;
  if (el.dataset.day) return setDate(P.k, el.dataset.day);
  if (el.dataset.clr !== undefined) return setDate(P.k, "");
  if (el.dataset.today !== undefined) return setDate(P.k, TODAY);
  if (el.dataset.ym !== undefined) { P.mode = P.mode === "days" ? "ym" : "days"; return drawCal(); }
  if (el.dataset.nav) { let m = P.vm + Number(el.dataset.nav), y = P.vy; if (m > 12) { m = 1; y++; } if (m < 1) { m = 12; y--; } P.vy = y; P.vm = m; return drawCal(); }
  if (el.dataset.m) { P.vm = Number(el.dataset.m); P.mode = "days"; return drawCal(); }
  if (el.dataset.y) { P.vy = Number(el.dataset.y); return drawCal(); }
});
POP.addEventListener("input", (e) => { if (e.target.matches("[data-q]") && P && P.kind === "dd") { POP.querySelector(".lst").innerHTML = ddList(P.def, e.target.value, P.cur); placePop(); } });

/* ---------- events ---------- */
// Phone photos are 2–5 MB; documents are read just as well at 1600 px, which keeps the cloud small.
async function shrinkFile(f) {
  if (!f || !/^image\/(jpeg|png|webp)$/.test(f.type) || f.__small) return f;
  try {
    const url = URL.createObjectURL(f); const im = new Image();
    await new Promise((ok, bad) => { im.onload = ok; im.onerror = bad; im.src = url; });
    URL.revokeObjectURL(url);
    const k = Math.min(1, 1600 / Math.max(im.width, im.height));
    if (k === 1 && f.size < 500000) return f;
    const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.8));
    if (!blob || blob.size >= f.size) return f;
    const out = new File([blob], String(f.name || "photo").replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" }); out.__small = true;
    return out;
  } catch (e) { return f; }
}
function setErr(msg) { const e = $("err"); e.textContent = msg || ""; e.style.display = msg ? "block" : "none"; if (msg) e.scrollIntoView({ block: "center", behavior: "smooth" }); }
const fields = $("fields");
fields.addEventListener("input", (ev) => {
  const el = ev.target; const k = el.dataset.k;
  if (el.dataset.rigk === "size") { const v = toLatin(el.value).replace(/[^\d.]/g, ""); const r = S.v.rigs[+el.dataset.ri]; r.canopies = r.canopies || []; r.canopies[+el.dataset.ci] = Object.assign({ id: "c" + Date.now().toString(36), model: "" }, r.canopies[+el.dataset.ci], { size: v }); refreshDyn(); return; }
  if (el.dataset.rigtxt) { const f = el.dataset.rigtxt, i = +el.dataset.ri, j = el.dataset.ci === "" ? null : +el.dataset.ci; const r = f === "ws" ? S.v.wingsuits[i] : S.v.rigs[i]; if (f === "container") r.container = el.value; else if (f === "reserve") r.reserve = el.value; else if (f === "ws") r.model = el.value; else { r.canopies[j] = Object.assign({}, r.canopies[j], { model: el.value }); } return; }
  if (el.dataset.ext !== undefined) { S.v.extraLicenses[+el.dataset.ext][el.dataset.f] = el.value; return; }
  if (!k) return;
  let v = el.value; const m = el.dataset.m;
  if (m === "int") v = toLatin(v).replace(/\D/g, ""); else if (m === "dec") v = toLatin(v).replace(/[^\d.]/g, ""); else if (m === "id") v = toLatin(v).replace(/\D/g, "").slice(0, 10); else if (m === "tel") v = toLatin(v).replace(/[^\d+]/g, ""); else if (m === "upper") v = toLatin(v).toUpperCase();
  if (m && m !== "upper") el.value = shown(v); else if (m === "upper") el.value = v;
  else if (LATIN_KEYS.test(k)) { const lat = toLatin(v); v = lat; if (el.value !== lat) { const pos = el.selectionStart; el.value = lat; try { el.setSelectionRange(pos, pos); } catch (_) {} } } else if (k !== "email" && !/^password/.test(k) && L === "fa") { const lat = toLatin(v); v = lat; const shownV = shown(lat); if (el.value !== shownV) { const pos = el.selectionStart; el.value = shownV; try { el.setSelectionRange(pos, pos); } catch (_) {} } }
  S.v[k] = v; S.bad.delete(k); el.classList.remove("bad");
  if (/^insurance/.test(k)) refreshDocs();
  if (k === "totalJumps" && /^\d+$/.test(v)) S.v.isWingsuitPilot = Number(v) >= 200;
  refreshDyn();
});
fields.addEventListener("change", (ev) => {
  const el = ev.target;
  if (el.dataset.file) {
    const picked = el.files && el.files[0]; const fk = el.dataset.file; el.value = "";
    if (!picked) return;
    // Photos open the cropper first, so only the document itself is sent (no table, floor or fingers around it).
    (window.cropImage ? window.cropImage(picked, L) : Promise.resolve(picked)).then((f) => {
      if (!f) return;
      S.files[fk] = f; shrinkFile(f).then((sf) => { if (S.files[fk] === f) S.files[fk] = sf; });
      const row = document.querySelector(`[data-fr="${fk}"]`); if (row) { row.classList.add("has"); row.querySelector(".fn").textContent = picked.name; }
    });
    return;
  }
  if (el.dataset.chip) { const v = el.dataset.v; if (el.dataset.chip === "rating") { if (el.checked) S.v.ratings[v] = true; else delete S.v.ratings[v]; } else { const a = S.v.disciplines; const i = a.indexOf(v); if (el.checked && i < 0) a.push(v); if (!el.checked && i >= 0) a.splice(i, 1); } el.closest(".chip").classList.toggle("on", el.checked); return; }
  if (el.dataset.bool) { S.v[el.dataset.bool] = el.checked; const ch = el.closest(".chip"); if (ch) ch.classList.toggle("on", el.checked); if (el.dataset.bool === "isWingsuitPilot") rerender(); else refreshDyn(); }
});
fields.addEventListener("click", (ev) => {
  const b = ev.target.closest("button"); if (!b) return;
  if (b.id === "wizNext") { goStep(1); return; }
  if (b.id === "wizBack") { goStep(-1); return; }
  if (b.dataset.seg) {
    if (b.dataset.seg === "skydiverCategory" && val("skydiverCategory") !== b.dataset.v) { delete S.v.studentTraining; if (b.dataset.v === "Tandem Passenger") S.v.rigs = [{ id: "r1", own: false, container: "", reserve: "", repack: "", canopies: [{ id: "c1", model: "", size: "" }] }]; }
    S.v[b.dataset.seg] = b.dataset.v; rerender(); return; }
  if (b.dataset.segx) { const [kind, i] = b.dataset.segx.split(":"); const own = b.dataset.v === "Own"; if (kind === "rig") S.v.rigs[+i].own = own; else S.v.wingsuits[+i].own = own; rerender(); return; }
  if (b.id === "addRig") { const n = S.v.rigs.length + 1; S.v.rigs.push({ id: "r" + n + Date.now().toString(36).slice(-3), own: true, container: "", reserve: "", repack: "", canopies: [{ id: "c" + Date.now().toString(36), model: "", size: "" }] }); rerender(); return; }
  if (b.dataset.rmrig !== undefined) { S.v.rigs.splice(+b.dataset.rmrig, 1); rerender(); return; }
  if (b.dataset.addcan !== undefined) { const r = S.v.rigs[+b.dataset.addcan]; r.canopies = (r.canopies || []).concat([{ id: "c" + Date.now().toString(36), model: "", size: "" }]); rerender(); return; }
  if (b.dataset.rmcan) { const [i, j] = b.dataset.rmcan.split(":").map(Number); S.v.rigs[i].canopies.splice(j, 1); rerender(); return; }
  if (b.id === "addWs") { S.v.wingsuits.push({ id: "w" + Date.now().toString(36), own: true, model: "" }); rerender(); return; }
  if (b.dataset.rmws !== undefined) { S.v.wingsuits.splice(+b.dataset.rmws, 1); rerender(); return; }
  if (b.dataset.dd) { if (P && P.anchor === b) closePop(); else openDD(b, b.dataset.dd); return; }
  if (b.dataset.extDd !== undefined) { if (P && P.anchor === b) closePop(); else openDD(b, "ext", Number(b.dataset.extDd)); return; }
  if (b.dataset.date) { if (P && P.anchor === b) closePop(); else openCal(b, b.dataset.date); return; }
  if (b.id === "addExt") { S.v.extraLicenses.push({ authority: "USPA", number: "" }); rerender(); return; }
  if (b.dataset.rm !== undefined) {
    const i = +b.dataset.rm, n = S.v.extraLicenses.length; S.v.extraLicenses.splice(i, 1);
    for (let j = i + 2; j <= n + 1; j++) { const nxt = S.files["license" + (j + 1)]; if (nxt) S.files["license" + j] = nxt; else delete S.files["license" + j]; }
    rerender();
  }
});
document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => {
  if (window.MF_SET_UL && window.MF_SET_UL(b.dataset.l)) return;
  L = b.dataset.l; try { localStorage.setItem("reg.lang", L); } catch (e) { /* ignore */ } rerender();
}));
// small ripple on clicks
document.addEventListener("pointerdown", (e) => {
  const host = e.target.closest(".seg button, .btn, .submit, .chip, .dd-btn, .lang button, .pop .opt"); if (!host || host.disabled) return;
  const r = host.getBoundingClientRect(); const size = Math.max(r.width, r.height); const s = document.createElement("span"); s.className = "rip";
  s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`; host.appendChild(s); setTimeout(() => s.remove(), 650);
});
setTimeout(() => { $("fields").classList.remove("fx"); }, 1500);

/* ---------- validate and send ---------- */
const MAXB = 5 * 1024 * 1024, MIMES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const cfg = () => window.REG_CONFIG;
const hdr = (x) => Object.assign({ apikey: cfg().key, Authorization: "Bearer " + cfg().key }, x || {});
// New gear models added to the cloud catalogue (checked every 1 January) join the pick-lists.
try { fetch(`${cfg().url}/rest/v1/gear_catalog?select=kind,model`, { headers: hdr() }).then((r) => (r.ok ? r.json() : [])).then((rows) => { const map = { container: "container", main: "canopy", reserve: "reserve", wingsuit: "wingsuit" }; (rows || []).forEach((x) => { const k = map[x.kind], l = window.REG_MODELS && REG_MODELS[k]; if (l && x.model && !l.some((m) => m.toLowerCase() === String(x.model).toLowerCase())) { const b = String(x.model).split(" — ")[0].toLowerCase(), fam = (v) => String(v).toLowerCase().replace(/\s*\d+\+?$/, "").trim(), f = fam(x.model); let at = -1, atF = -1; l.forEach((m, i) => { if (m.split(" — ")[0].toLowerCase() === b) { at = i; if (fam(m) === f) atF = i; } }); if (atF >= 0) at = atF; if (at >= 0) l.splice(at + 1, 0, x.model); else l.push(x.model); } }); }).catch(() => {}); } catch (e) { /* lists stay as built in */ }
function validate() {
  if (S.fix) { const all = []; for (const [id] of S.steps) all.push(...stepProblems(id)); return all; }
  for (let i = 0; i < S.steps.length; i++) { const [id, title] = S.steps[i]; if (!title) continue; const pr = stepProblems(id); if (pr.length) { if (i !== S.step) { S.step = i; render(); } return pr; } }
  return [];
}
function buildData() {
  const c = cat(), d = {}; const SIZEKEYS = /^(phone|emergencyPhone|nationalId|passportNumber|mainSize|rentalLastCanopySize)$/;
  const put = (k) => { let v = S.v[k]; if (v === "" || v == null) return; if (typeof v === "string") { v = SIZEKEYS.test(k) ? toLatin(v).trim() : v.trim(); if (v === "") return; if (NUMERIC.has(k) && !SIZEKEYS.test(k)) v = Number(toLatin(v)); } d[k] = v; };
  ["nationalityType", "firstFa", "lastFa", "fatherFa", "firstEn", "lastEn", "fatherEn", "gender", "birthDate", "bloodType", "phone", "email", "heightCm", "weightKg", "emergencyNameFa", "emergencyNameEn", "emergencyPhone", "emergencyRelation", "skydiverCategory", "medicalType", "medicalExpiry", "medicalNotes", "insuranceProvider", "insurancePolicyNumber", "insuranceExpiry"].forEach(put);
  if (!NL()) { delete d.firstFa; delete d.lastFa; delete d.fatherFa; delete d.emergencyNameFa; }
  d.nameLang = NL();
  if (val("nationalityType") === "Iranian") put("nationalId"); else { put("passportNumber"); put("nationalityCountry"); }
  if (c === "Student") { put("studentTraining"); put("instructorName"); } if (c === "Tandem Passenger") d.tandemPurpose = "Tandem Fun Jumper";
  if (c !== "Tandem Passenger") {
    if (c === "Skydiver" || val("hasMember") === "yes") ["organization", "membershipNumber", "membershipExpiry"].forEach(put);
    ["lastJumpDate", "totalJumps", "jumpsLast12Months"].forEach(put);
    // Every rig (own or rental) with its canopies; the first one also fills the single-rig fields the desktop shows.
    const rigs = (S.v.rigs || []).map((r) => ({ id: r.id, own: !!r.own, container: r.own ? (r.container || "") : "", reserve: r.own ? (r.reserve || "") : "", repack: r.own ? (r.repack || "") : "",
      canopies: (r.canopies || []).filter((x) => x && (x.model || x.size)).map((x) => ({ id: x.id, model: x.model || "", size: toLatin(String(x.size || "")).trim() })) }));
    d.rigs = rigs; const r0 = rigs[0];
    if (r0) { d.rigOwnership = r0.own ? "Own" : "Rental"; const c0 = r0.canopies[0] || { model: "", size: "" };
      if (r0.own) { d.rigType = r0.container; d.reserveModel = r0.reserve; d.reserveRepackDate = r0.repack; d.mainModel = c0.model; d.mainSize = c0.size; } else { d.rentalLastCanopyModel = c0.model; d.rentalLastCanopySize = c0.size; } }
    if (c === "Skydiver") { d.isWingsuitPilot = !!S.v.isWingsuitPilot; if (d.isWingsuitPilot) { d.wingsuits = (S.v.wingsuits || []).filter((w) => w.model || !w.own).map((w) => ({ id: w.id, own: !!w.own, model: w.model || "" })); d.wingsuitModel = (d.wingsuits[0] || {}).model || ""; ["totalWingsuitJumps", "currentWingsuitJumps"].forEach(put); } }
  }
  try { const ref = new URLSearchParams(location.search).get("ref"); if (ref) d.ref = ref.slice(0, 20); } catch (e) { /* ignore */ }
  if (S.v.consentOk) d.consent = { at: new Date().toISOString(), version: (S.consent || window.CONSENT_DEFAULT || {}).version || "", name: `${val("firstFa") || val("firstEn")} ${val("lastFa") || val("lastEn")}`.trim(), lang: L };
  if (c === "Skydiver") {
    ["licenseType", "licenseNumber"].forEach(put); d.disciplines = S.v.disciplines.slice(); d.ratings = Object.assign({}, S.v.ratings);
    d.extraLicenses = S.v.extraLicenses.filter((e) => e.number.trim()).map((e) => ({ authority: e.authority, number: e.number.trim() }));
  }
  return d;
}
const safeName = (n) => String(n).replace(/[^A-Za-z0-9._-]/g, "_").slice(-60) || "file";
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === "x" ? r : (r & 3) | 8).toString(16); }));

$("form").addEventListener("submit", async (ev) => {
  ev.preventDefault(); setErr("");
  const hp = ev.target.elements.website; if (hp && hp.value) return; // bot trap
  const problems = validate();
  if (problems.length) { showBad(problems); return; }
  const btn = $("send"); btn.disabled = true; btn.textContent = t("sending");
  try {
    const data = buildData(); if (!S.id) S.id = newId();
    for (const k of Object.keys(S.files)) S.files[k] = await shrinkFile(S.files[k]);
    if (S.fix) { const up = Object.entries(S.files).filter(([k]) => docKinds().includes(k)).map(([kind, f]) => ({ kind, path: `${S.id}/r${Date.now()}-${kind}-${safeName(f.name)}`, mime: f.type, name: f.name, size: f.size })); const keep = S.fix.files.filter((m) => !up.some((u) => u.kind === m.kind)); const r = S.fix.tok ? await fetch(`${cfg().url}/rest/v1/rpc/reg_resubmit_tok`, { method: "POST", headers: hdr({ "Content-Type": "application/json" }), body: JSON.stringify({ p_token: S.fix.tok, p_data: data, p_files: keep.concat(up) }) }) : await fetch(`${cfg().url}/rest/v1/rpc/reg_resubmit`, { method: "POST", headers: hdr({ "Content-Type": "application/json" }), body: JSON.stringify({ p_user: S.fix.user, p_pass: S.fix.pass, p_data: data, p_files: keep.concat(up) }) }); if (!r.ok) throw new Error("resubmit"); const failed2 = (await Promise.all(up.map((m) => fetch(`${cfg().url}/storage/v1/object/registration-docs/${m.path}`, { method: "POST", headers: hdr({ "Content-Type": m.mime, "x-upsert": "false" }), body: S.files[m.kind] }).then((rr) => (rr.ok ? 0 : 1), () => 1)))).reduce((a, b) => a + b, 0); if (failed2) { setErr(t("failFiles")); btn.disabled = false; btn.textContent = t("fixSend"); return; } $("form").style.display = "none"; $("intro").style.display = "none"; const d2 = $("done"); d2.style.display = "block"; document.body.classList.add("isdone"); d2.innerHTML = `<div class="done-ok" aria-hidden="true"><svg viewBox="0 0 96 96" width="76" height="76"><circle cx="48" cy="48" r="44" fill="#2a7a56" stroke="#44c592" stroke-width="4"/><path d="M28 50 L42 64 L69 34" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h2>${t("doneTitle")}</h2><p>${t("doneText")}</p><div class="ref">${String(S.id || "").slice(0, 8).toUpperCase()}</div>${S.fix.tok ? `<a class="submit" style="display:block;text-align:center;text-decoration:none;margin-top:14px" href="./">${t("fixBack")}</a>` : ""}`; if (S.fix.tok) try { sessionStorage.removeItem("manifest.fixtok"); } catch (x) { /* ignore */ } window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (S.sign && !S.files.signature) { const b = await (await fetch(S.sign)).blob(); S.files.signature = new File([b], "signature.png", { type: "image/png" }); }
    const metas = Object.entries(S.files).filter(([k]) => docKinds().includes(k)).map(([kind, f]) => ({ kind, path: `${S.id}/${kind.replace(/[^A-Za-z0-9_-]/g, "_")}-${safeName(f.name)}`, mime: f.type, name: f.name, size: f.size }));
    if (!S.saved) {
      const r = await fetch(`${cfg().url}/rest/v1/rpc/submit_registration`, { method: "POST", headers: hdr({ "Content-Type": "application/json" }), body: JSON.stringify({ p_id: S.id, p_lang: L, p_data: data, p_files: metas, p_password: val("password"), p_dz: null }) });
      if (!r.ok) { let m = ""; try { m = (await r.json()).message || ""; } catch (e) { /* ignore */ } if (/bad_dz|busy/.test(m)) { setErr(t(/bad_dz/.test(m) ? "badDz" : "busy")); btn.disabled = false; btn.textContent = t("send"); return; } if (/duplicate_username/.test(m)) { S.id = null; setErr(t("dup")); btn.disabled = false; btn.textContent = t("send"); return; } throw new Error("save " + r.status + " " + m); }
      S.saved = true;
    }
    btn.textContent = t("uploading");
    // All documents go up at the same time (much faster than one after another).
    // No overwrite (anonymous visitors may only add files). Already there from an earlier try = fine.
    const results = await Promise.all(metas.map(async (m) => {
      try { const r = await fetch(`${cfg().url}/storage/v1/object/registration-docs/${m.path}`, { method: "POST", headers: hdr({ "Content-Type": m.mime, "x-upsert": "false" }), body: S.files[m.kind] });
        if (r.ok) return 0; const txt = await r.text().catch(() => ""); return /duplicate|already exists|409/i.test(txt) ? 0 : 1; } catch (e) { return 1; }
    }));
    const failed = results.reduce((a, b) => a + b, 0);
    if (failed) { setErr(t("failFiles")); btn.disabled = false; btn.textContent = t("send"); return; }
    $("form").style.display = "none"; $("intro").style.display = "none"; const d = $("done"); d.style.display = "block"; document.body.classList.add("isdone");
    d.innerHTML = `<div class="done-ok" aria-hidden="true"><svg viewBox="0 0 96 96" width="76" height="76"><circle cx="48" cy="48" r="44" fill="#2a7a56" stroke="#44c592" stroke-width="4"/><path d="M28 50 L42 64 L69 34" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h2>${t("doneTitle")}</h2><p>${t("doneText")}</p><div class="ref">${S.id.slice(0, 8).toUpperCase()}</div><p class="sub">${t("doneUser")} <b dir="ltr">${esc(shown(username()))}</b></p><button class="submit" type="button" id="again" style="max-width:320px">${t("again")}</button>`;
    $("again").addEventListener("click", () => location.reload());
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (e) { console.error(e); setErr(t("fail")); btn.disabled = false; btn.textContent = t("send"); }
});
document.addEventListener("change", (ev) => { const el = ev.target; if (el && el.matches && el.matches("[data-dz]")) { S.dz = el.value; S.bad.delete("dz"); } });
/* Correction mode: the skydiver sees only the items the staff flagged, each with the staff's reason right under it.
   Everything already approved stays hidden so nothing is confusing. Hidden fields keep their values and are sent back unchanged. */
function fixMarks() {
  if (!S.fix) return;
  $("send").textContent = t("fixSend");
  const F = $("fields"); F.classList.add("fixmode");
  F.querySelectorAll(".fixwhy").forEach((e) => e.remove());
  F.querySelectorAll(".fixshow,.fixsec,.fixme").forEach((e) => e.classList.remove("fixshow", "fixsec", "fixme"));
  const lab = [];
  const show = (el) => { if (!el) return; el.classList.add("fixshow"); const sec = el.closest(".sec"); if (sec) sec.classList.add("fixsec"); };
  const why = (after, title, reason, extra) => { if (!after) return; const d = document.createElement("div"); d.className = "fixwhy"; d.innerHTML = `<b>⚠ ${esc(title)}</b>${esc(reason)}${extra ? `<small>${esc(extra)}</small>` : ""}`; after.insertAdjacentElement("afterend", d); show(d); };
  const wrapOf = (k) => {
    const out = [];
    F.querySelectorAll(`[data-k="${k}"],[data-dd="${k}"],[data-date="${k}"]`).forEach((e) => { const w = e.closest(".f"); if (w && !out.includes(w)) out.push(w); });
    const sg = F.querySelector(`[data-seg="${k}"]`); if (sg) { const seg = sg.closest(".seg"); const l = seg.previousElementSibling; if (l && l.classList.contains("l")) out.push(l); out.push(seg); }
    return out;
  };
  for (const [g, reason] of Object.entries(S.fix.fixes)) {
    if (g === "note") continue;
    if (g.startsWith("file:")) {
      const kind = g.slice(5), row = F.querySelector(`[data-fr="${kind}"]`);
      if (row) { row.classList.add("fixme"); show(row); why(row, flabel(kind), reason, t("fixReup")); }
      lab.push([flabel(kind), reason]); continue;
    }
    const title = (FIXLAB[g] || [g, g])[L === "fa" ? 0 : 1]; lab.push([title, reason]);
    let els = [];
    (FIXMAP[g] || []).forEach((k) => { els = els.concat(wrapOf(k)); });
    if (g === "ratings" || g === "disc") F.querySelectorAll(`[data-chip="${g === "ratings" ? "rating" : "disc"}"]`).forEach((c) => { const ch = c.closest(".chips"); if (ch && !els.includes(ch)) { const st = ch.previousElementSibling; if (st && st.classList.contains("sub-t")) els.push(st); els.push(ch); } });
    if (g === "lic") F.querySelectorAll(".row2,#addExt").forEach((e) => els.push(e));
    els.forEach((e) => { e.classList.add("fixme"); show(e); });
    if (els.length) why(els[els.length - 1], title, reason);
  }
  // Anything still invalid after the last send attempt is shown too, so the skydiver can always see what blocks sending.
  S.bad.forEach((k) => wrapOf(k).forEach(show));
  const box = $("intro"); box.innerHTML = `<b>${t("fixIntro")}</b><ul style="margin:8px 0 0;padding-inline-start:20px">${lab.map(([a, b]) => `<li><b>${esc(a)}</b>: ${esc(b)}</li>`).join("")}</ul>${S.fix.fixes.note ? `<p><b>${t("fixNote")}:</b> ${esc(S.fix.fixes.note)}</p>` : ""}`;
}
{ const _d = refreshDocs; refreshDocs = function () { _d(); fixMarks(); }; }
{ const _r = render; render = function () { _r(); fixMarks(); }; }
// Which documents are required (set by the drop zones) and the consent text (set by the developer).
fetch(`${cfg().url}/rest/v1/rpc/portal_config`, { method: "POST", headers: hdr({ "Content-Type": "application/json" }), body: "{}" }).then((r) => (r.ok ? r.json() : {})).then((j) => { if (j && j.docs) S.docReq = j.docs; if (j && j.consent && j.consent.fa) S.consent = j.consent; rerender(); }).catch(() => {});
if (FIX) {
  $("form").style.display = "none";
  const box = document.createElement("div"); box.className = "note-card"; box.id = "fixbox";
  box.innerHTML = `<h2 style="margin:0 0 8px">${t("fixTitle")}</h2><label class="f full"><span class="l">${t("fixUser")}</span><input id="fxu" type="text" class="ltr" autocapitalize="off" autocomplete="username"></label><label class="f full"><span class="l">${t("fixPass")}</span><input id="fxp" type="password" class="ltr" autocomplete="current-password"></label><div class="err" id="fxe" style="display:none"></div><button class="submit" id="fxg" type="button">${t("fixGo")}</button>`;
  $("form").parentNode.insertBefore(box, $("form"));
  $("fxg").addEventListener("click", async () => {
    const u = toLatin($("fxu").value).trim(), p = $("fxp").value, e = $("fxe"); e.style.display = "none";
    try {
      const r = await fetch(`${cfg().url}/rest/v1/rpc/reg_fetch`, { method: "POST", headers: hdr({ "Content-Type": "application/json" }), body: JSON.stringify({ p_user: u, p_pass: p }) });
      if (!r.ok) throw new Error("bad");
      const j = await r.json();
      Object.assign(S.v, j.data); S.v.password = p; S.v.password2 = p; S.id = j.id; S.saved = true; S.dz = j.dz || ""; S.v.dz = S.dz; S.fix = { user: u, pass: p, files: j.files || [], fixes: j.fixes || {} };
      if (j.lang === "fa" || j.lang === "en") L = j.lang;
      box.remove(); $("form").style.display = ""; $("send").textContent = t("fixSend"); render();
    } catch (x) { e.textContent = t("fixBad"); e.style.display = "block"; }
  });
  // Opened from the skydiver app while signed in: the session token opens the correction form, no password needed.
  try {
    const k2 = JSON.parse(sessionStorage.getItem("manifest.fixtok") || "null");
    if (k2 && k2.t) {
      box.style.display = "none";
      fetch(`${cfg().url}/rest/v1/rpc/reg_fetch_tok`, { method: "POST", headers: hdr({ "Content-Type": "application/json" }), body: JSON.stringify({ p_token: k2.t }) })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("bad"))))
        .then((j) => {
          Object.assign(S.v, j.data); S.id = j.id; S.saved = true; S.dz = j.dz || ""; S.v.dz = S.dz; S.fix = { tok: k2.t, user: j.user, files: j.files || [], fixes: j.fixes || {} };
          if (j.lang === "fa" || j.lang === "en") L = j.lang;
          box.remove(); $("form").style.display = ""; $("send").textContent = t("fixSend"); render();
        })
        .catch(() => { sessionStorage.removeItem("manifest.fixtok"); location.replace("./"); });
    }
  } catch (x) { /* ignore */ }
  // Came from the sign-in page with a sent-back registration: open the correction form straight away.
  try { const k = JSON.parse(sessionStorage.getItem("manifest.fix") || "null"); sessionStorage.removeItem("manifest.fix"); if (k && k.u && k.p) { $("fxu").value = k.u; $("fxp").value = k.p; $("fxg").click(); } } catch (x) { /* ignore */ }
}
render();
