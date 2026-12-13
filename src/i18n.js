// الترجمة: العربية (الأصل) · Français · English
// تُترجم الواجهة تلقائياً بعد كل عرض، ويبقى نص القرآن والأذكار بالعربية.
import { S, save } from './store.js';

export const LANGS = [['ar', 'العربية'], ['fr', 'Français'], ['en', 'English']];
export const lang = () => S.lang || 'ar';
export const isAr = () => lang() === 'ar';
export const locale = () => ({ ar: 'ar', fr: 'fr-FR', en: 'en-GB' }[lang()]);

// "عربي|français|english"
const RAW = `
الرئيسية|Accueil|Home
المصحف|Coran|Quran
الختمة|Khatma|Khatma
الأذكار|Adhkar|Adhkar
المزيد|Plus|More
الفجر|Fajr|Fajr
الشروق|Lever du soleil|Sunrise
الظهر|Dhuhr|Dhuhr
العصر|Asr|Asr
المغرب|Maghrib|Maghrib
العشاء|Isha|Isha
الجمعة|Jumu'a|Jumu'ah
مصحف|Coran|Quran
مواقيت|Horaires|Prayer times
أذكار|Adhkar|Adhkar
صدقة جارية على روح والدي|Sadaqa jariya pour l'âme de mon père|Ongoing charity for my father's soul
اللهم اغفر له وارحمه، واجعل قبره روضة من رياض الجنة|Qu'Allah lui pardonne, lui fasse miséricorde et fasse de sa tombe un jardin du Paradis|May Allah forgive him, have mercy on him and make his grave a garden of Paradise
اللهم اغفر له وارحمه|Qu'Allah lui pardonne et lui fasse miséricorde|May Allah forgive him and have mercy on him
إنشاء|Créé par|Created by
شريف بوزيد|Chérif Bouzid|Chérif Bouzid
إنشاء شريف بوزيد|Créé par Chérif Bouzid|Created by Chérif Bouzid
إنشاء: شريف بوزيد|Créé par : Chérif Bouzid|Created by: Chérif Bouzid
رجوع|Retour|Back
حفص عن عاصم|Hafs 'an 'Asim|Hafs from 'Asim
ورش عن نافع|Warsh 'an Nafi'|Warsh from Nafi'
حدّد موقعك|Choisir ma position|Set my location
الصلاة القادمة|Prochaine prière|Next prayer
متبقٍّ|Restant|Remaining
رمضان كريم|Ramadan Moubarak|Ramadan Kareem
الإفطار بعد|Iftar dans|Iftar in
الإمساك|Imsak|Imsak
الإفطار|Iftar|Iftar
الإمساك بعد|Imsak dans|Imsak in
السحور – الإمساك بعد|Suhur – Imsak dans|Suhur – Imsak in
حفص وورش|Hafs et Warsh|Hafs & Warsh
ختمتي|Ma khatma|My khatma
ابدأ ختمة|Commencer|Start one
الصباح والمساء|Matin et soir|Morning & evening
القبلة|Qibla|Qibla
البوصلة|Boussole|Compass
المساجد|Mosquées|Mosques
القريبة منك|Près de chez vous|Near you
شاشة المسجد|Écran mosquée|Mosque screen
للتلفاز|Pour la TV|For TV
مسجدي|Ma mosquée|My mosque
وردك اليوم|Votre wird du jour|Today's portion
من الختمة|de la khatma|of the khatma
حدّد موقعك لعرض المواقيت|Choisissez votre position pour voir les horaires|Set your location to see prayer times
تنبيه|Alerte|Alert
تم تفعيل التنبيه|Alerte activée|Alert on
تم إيقاف التنبيه|Alerte désactivée|Alert off
تحديد موقعي بدقة (GPS)|Me localiser précisément (GPS)|Locate me precisely (GPS)
تحديد تلقائي عبر الإنترنت (للتلفاز)|Localisation par Internet (pour la TV)|Locate via Internet (for TV)
أو ابحث عن مدينتك أو بلديتك أو قريتك (أو الرمز البريدي)|Ou cherchez votre ville, commune ou village (ou code postal)|Or search your city, town or village (or postcode)
مثال: Créteil، 93200، وهران…|Ex. : Créteil, 93200, Oran…|E.g. Créteil, 93200, Oran…
الموقع|Position|Location
لا توجد نتائج|Aucun résultat|No results
جارٍ البحث على الإنترنت…|Recherche en ligne…|Searching online…
لا توجد نتائج دون إنترنت – جرّب الاسم بالحروف اللاتينية|Aucun résultat hors ligne – essayez le nom en lettres latines|No offline results – try the name in Latin letters
جارٍ تحديد موقعك بدقة…|Localisation précise en cours…|Locating you precisely…
موقعي الحالي|Ma position|My location
تم تحديد موقعك|Position trouvée|Location found
تعذّر GPS – جرّب التحديد عبر الإنترنت أو ابحث عن مدينتك|GPS indisponible – essayez par Internet ou cherchez votre ville|GPS unavailable – try via Internet or search your city
حاول مرة أخرى|Réessayer|Try again
جارٍ التحديد…|Localisation…|Locating…
موقعي|Ma position|My location
تعذّر التحديد – تحقق من الإنترنت أو ابحث عن مدينتك|Échec – vérifiez Internet ou cherchez votre ville|Failed – check Internet or search your city
مرحباً بك في مِشْكَاة|Bienvenue dans Mishkat|Welcome to Mishkat
مصحف كامل بروايتي حفص وورش، ومواقيت صلاة دقيقة، وأذكار، وشاشة للمسجد على التلفاز.|Le Coran complet (Hafs et Warsh), des horaires de prière précis, des adhkar et un écran de mosquée pour la TV.|The full Quran (Hafs & Warsh), accurate prayer times, adhkar and a mosque screen for TV.
لنبدأ بتحديد موقعك لحساب مواقيت الصلاة.|Commençons par votre position pour calculer les horaires.|Let's start with your location to calculate prayer times.
تحديد الموقع|Choisir ma position|Set location
أهلاً وسهلاً|Bienvenue|Welcome
يوماً|jours|days
ختمت القرآن الكريم|Vous avez terminé le Coran|You have completed the Quran
اللهم ارحمني بالقرآن، واجعله لي إماماً ونوراً وهدى ورحمة.|Ô Allah, fais-moi miséricorde par le Coran et fais-en pour moi un guide, une lumière et une miséricorde.|O Allah, have mercy on me through the Quran and make it my guide, light and mercy.
ابدأ ختمة جديدة|Nouvelle khatma|New khatma
ابدأ القراءة|Commencer la lecture|Start reading
تمّ|Fait|Done
أيام الختمة|Jours de la khatma|Khatma days
تقبّل الله منك|Qu'Allah l'accepte de vous|May Allah accept it from you
قراءة|Lire|Read
إلغاء الإنجاز|Annuler|Undo
تحديد كمقروء|Marquer comme lu|Mark as read
إعدادات الختمة|Réglages de la khatma|Khatma settings
تذكير يومي|Rappel quotidien|Daily reminder
حفظ التذكير|Enregistrer le rappel|Save reminder
حذف الختمة والبدء من جديد|Supprimer et recommencer|Delete and start over
تم حفظ التذكير|Rappel enregistré|Reminder saved
ختمة جديدة|Nouvelle khatma|New khatma
اختم القرآن في المدة التي تريد|Terminez le Coran dans le délai de votre choix|Complete the Quran in the time you choose
نقسّم لك المصحف (604 صفحات) على أيام متساوية، ونذكّرك بوردك كل يوم.|Nous divisons le Coran (604 pages) en parts égales et vous rappelons votre lecture chaque jour.|We split the Quran (604 pages) into equal daily parts and remind you every day.
المدة|Durée|Duration
أو عدد أيام مخصص|Ou un nombre de jours personnalisé|Or a custom number of days
مثال: 45|Ex. : 45|E.g. 45
الرواية|Riwaya|Riwaya
وقت التذكير اليومي|Heure du rappel|Reminder time
ابدأ الختمة|Commencer la khatma|Start khatma
بسم الله، بدأت ختمتك|Bismillah, votre khatma commence|Bismillah, your khatma has started
المساجد القريبة|Mosquées proches|Nearby mosques
القائمة|Liste|List
الخريطة|Carte|Map
بيانات المساجد والخرائط © مساهمو OpenStreetMap|Données des mosquées et cartes © contributeurs OpenStreetMap|Mosque data and maps © OpenStreetMap contributors
حدّد موقعك أولاً|Choisissez d'abord votre position|Set your location first
لم نجد مساجد مسجّلة قريبة منك على الخريطة.|Aucune mosquée enregistrée près de vous sur la carte.|No mosques found near you on the map.
البحث في مسافة أوسع (20 كم)|Chercher plus loin (20 km)|Search wider (20 km)
الاتجاهات|Itinéraire|Directions
اختر|Choisir|Choose
اختر كمسجدي|Choisir comme ma mosquée|Set as my mosque
تعذّر تحميل المساجد – تحقق من الاتصال بالإنترنت.|Impossible de charger les mosquées – vérifiez Internet.|Couldn't load mosques – check your connection.
إعادة المحاولة|Réessayer|Retry
الإقامة|Iqama|Iqama
يمكنك تعديل دقائق الإقامة حسب مسجدك|Ajustez les minutes d'iqama selon votre mosquée|Adjust iqama minutes for your mosque
أوقات الإقامة في مسجدي|Horaires d'iqama de ma mosquée|My mosque's iqama times
وقت صلاة الجمعة|Heure de la prière du vendredi|Friday prayer time
حفظ|Enregistrer|Save
إلغاء اختيار هذا المسجد|Retirer cette mosquée|Remove this mosque
تم الحفظ|Enregistré|Saved
تم الحفظ ✓|Enregistré ✓|Saved ✓
المصحف الشريف|Le Saint Coran|The Holy Quran
السور|Sourates|Surahs
الأجزاء|Juz|Juz
العلامات|Marque-pages|Bookmarks
ابحث عن سورة…|Chercher une sourate…|Search a surah…
لا توجد علامات بعد.|Aucun marque-page pour l'instant.|No bookmarks yet.
أثناء القراءة اضغط على أيقونة العلامة لحفظ الصفحة.|Pendant la lecture, touchez l'icône marque-page pour enregistrer la page.|While reading, tap the bookmark icon to save the page.
الصفحة التالية|Page suivante|Next page
الصفحة السابقة|Page précédente|Previous page
استماع|Écouter|Listen
ورش|Warsh|Warsh
حفص|Hafs|Hafs
المظهر|Apparence|Display
الفهرس|Index|Index
أحسنت! 🌙|Bravo ! 🌙|Well done! 🌙
تسجيل الورد كمقروء|Marquer le wird comme lu|Mark portion as read
💡 اضغط على أي آية ثم «توقفت هنا» لحفظ موضعك|💡 Touchez un verset puis « Je me suis arrêté ici » pour enregistrer votre position|💡 Tap any verse, then "I stopped here" to save your place
أزيلت العلامة|Marque-page retiré|Bookmark removed
حُفظت الصفحة في العلامات|Page ajoutée aux marque-pages|Page bookmarked
مظهر الصفحة|Apparence de la page|Page style
كريمي|Crème|Cream
أبيض|Blanc|White
أخضر هادئ|Vert doux|Soft green
ليلي|Nuit|Night
تعذّر تشغيل الصوت – تحقق من الاتصال بالإنترنت|Lecture audio impossible – vérifiez Internet|Can't play audio – check your connection
جارٍ التشغيل|Lecture en cours|Playing
الاستماع|Écoute|Listening
هذا هو موضع توقفك ✓|C'est votre position enregistrée ✓|This is your saved place ✓
توقفت هنا – احفظ هذه الآية|Je me suis arrêté ici – enregistrer ce verset|I stopped here – save this verse
نسخ|Copier|Copy
مشاركة|Partager|Share
استماع للسورة|Écouter la sourate|Listen to surah
تم النسخ|Copié|Copied
تعذّر النسخ|Copie impossible|Copy failed
تابع من حيث توقفت|Reprendre là où vous vous êtes arrêté|Continue where you stopped
متابعة القراءة|Reprendre la lecture|Continue reading
الإعدادات|Réglages|Settings
الموقع والحساب|Position et calcul|Location & calculation
طريقة الحساب|Méthode de calcul|Calculation method
صلاة العصر|Prière de Asr|Asr prayer
الجمهور (المالكي، الشافعي، الحنبلي)|Majorité (Maliki, Chafi'i, Hanbali)|Majority (Maliki, Shafi'i, Hanbali)
الحنفي|Hanafi|Hanafi
تصحيح التاريخ الهجري (أيام)|Correction de la date hégirienne (jours)|Hijri date correction (days)
نظام 12 ساعة|Format 12 heures|12-hour clock
تعديل المواقيت يدوياً (بالدقائق)|Ajuster les horaires (minutes)|Adjust times manually (minutes)
تنبيهات الأذان|Alertes d'adhan|Adhan alerts
🌙 ثيم رمضان|🌙 Thème Ramadan|🌙 Ramadan theme
يتغيّر شكل التطبيق والتلفاز تلقائياً عند دخول شهر رمضان|L'application et la TV changent d'apparence au début du Ramadan|The app and TV change their look when Ramadan begins
تلقائي|Automatique|Automatic
مفعّل دائماً|Toujours activé|Always on
متوقف|Désactivé|Off
فاتح|Clair|Light
داكن|Sombre|Dark
شاشة المسجد (التلفاز)|Écran mosquée (TV)|Mosque screen (TV)
خلفية شاشة التلفاز|Fond d'écran TV|TV wallpaper
اسم المسجد|Nom de la mosquée|Mosque name
مدة إطفاء الشاشة أثناء الصلاة (دقائق)|Écran noir pendant la prière (minutes)|Screen off during prayer (minutes)
إعلانات المسجد (سطر لكل إعلان)|Annonces (une par ligne)|Announcements (one per line)
تنبيه صوتي عند الأذان والإقامة|Son à l'adhan et à l'iqama|Sound at adhan and iqama
فتح شاشة المسجد عند تشغيل التطبيق|Ouvrir l'écran mosquée au démarrage|Open mosque screen on launch
حفظ الإعدادات|Enregistrer|Save settings
اتجاه القبلة|Direction de la qibla|Qibla direction
أمسك الهاتف بشكل أفقي وابتعد عن المعادن|Tenez le téléphone à plat, loin du métal|Hold the phone flat, away from metal
تفعيل البوصلة|Activer la boussole|Enable compass
أنت في اتجاه القبلة ✓|Vous êtes face à la qibla ✓|You are facing the qibla ✓
المسبحة|Tasbih|Tasbih
المجموع الكلي:|Total :|Total:
المساجد القريبة ومسجدي|Mosquées proches et ma mosquée|Nearby mosques & my mosque
المسبحة الإلكترونية|Tasbih électronique|Digital tasbih
غير محدد|non définie|not set
شارك التطبيق|Partager l'application|Share the app
البحث عن تحديث|Rechercher une mise à jour|Check for updates
عن التطبيق|À propos|About
عن مِشْكَاة|À propos de Mishkat|About Mishkat
نص المصحف وخطوطه (حفص وورش) من مجمع الملك فهد لطباعة المصحف الشريف. التلاوات الصوتية من موقع mp3quran.net. حساب المواقيت بمكتبة Adhan. قاعدة المدن من GeoNames (CC BY 4.0) والخرائط من OpenStreetMap.|Texte et polices du Coran (Hafs et Warsh) : Complexe du Roi Fahd. Récitations : mp3quran.net. Calcul des horaires : bibliothèque Adhan. Villes : GeoNames (CC BY 4.0). Cartes : OpenStreetMap.|Quran text and fonts (Hafs & Warsh): King Fahd Complex. Recitations: mp3quran.net. Prayer calculation: Adhan library. Cities: GeoNames (CC BY 4.0). Maps: OpenStreetMap.
صدقة جارية على روح والدي – اللهم اغفر له وارحمه، واجعل قبره روضة من رياض الجنة.|Sadaqa jariya pour l'âme de mon père – qu'Allah lui pardonne, lui fasse miséricorde et fasse de sa tombe un jardin du Paradis.|Ongoing charity for my father's soul – may Allah forgive him, have mercy on him and make his grave a garden of Paradise.
لا إعلانات ولا تتبّع.|Sans publicité ni pistage.|No ads, no tracking.
الخلفية|Fond|Wallpaper
خلفية الشاشة|Fond d'écran|Wallpaper
تم تغيير الخلفية|Fond d'écran modifié|Wallpaper changed
إعلان|Annonce|Notice
الصلاة قائمة|La prière a commencé|Prayer in progress
استووا واعتدلوا، وسدّوا الفُرَج|Alignez-vous et comblez les espaces|Straighten the rows and fill the gaps
يُرجى إغلاق الهواتف|Merci d'éteindre vos téléphones|Please switch off your phones
أذكار بعد الصلاة|Adhkar après la prière|Adhkar after prayer
حان الآن موعد|C'est l'heure de|It is time for
تلقائي|Automatique|Automatic
الزخرفة، وصورة رمضان في شهر رمضان|Motif, et image Ramadan pendant le Ramadan|Pattern, and Ramadan image during Ramadan
زخرفة إسلامية|Motif islamique|Islamic pattern
ليالي رمضان|Nuits de Ramadan|Ramadan nights
مسجد تحت القمر|Mosquée sous la lune|Mosque under the moon
مسجد الصحراء|Mosquée du désert|Desert mosque
مسجد التلّة|Mosquée de la colline|Hill mosque
الأذكار والأدعية|Adhkar et invocations|Adhkar & duas
مقترح الآن|Suggéré|Suggested
إعادة|Réinitialiser|Reset
عدّ|Compter|Count
أتممت الأذكار، تقبّل الله منك 🌿|Adhkar terminés, qu'Allah les accepte 🌿|Adhkar complete, may Allah accept 🌿
تمت إعادة العدّ|Compteur réinitialisé|Counter reset
أذكار الصباح|Adhkar du matin|Morning adhkar
أذكار المساء|Adhkar du soir|Evening adhkar
أذكار النوم|Adhkar du coucher|Bedtime adhkar
أذكار الاستيقاظ|Adhkar du réveil|Waking adhkar
أذكار المسجد|Adhkar de la mosquée|Mosque adhkar
أدعية من القرآن|Invocations du Coran|Duas from the Quran
آية الكرسي|Ayat al-Kursi|Ayat al-Kursi
سورة الإخلاص|Sourate Al-Ikhlas|Surah Al-Ikhlas
سورة الفلق|Sourate Al-Falaq|Surah Al-Falaq
سورة الناس|Sourate An-Nas|Surah An-Nas
سيد الاستغفار|Sayyid al-Istighfar|Sayyid al-Istighfar
خواتيم سورة البقرة|Fin de sourate Al-Baqara|End of Surah Al-Baqarah
عند الذهاب إلى المسجد|En allant à la mosquée|Going to the mosque
عند دخول المسجد|En entrant à la mosquée|Entering the mosque
عند الخروج من المسجد|En sortant de la mosquée|Leaving the mosque
بعد الأذان|Après l'adhan|After the adhan
متفق عليه|Al-Bukhari et Muslim|Al-Bukhari & Muslim
تمام المائة – رواه مسلم|Pour compléter la centaine – Muslim|Completing one hundred – Muslim
من قالها حين يصبح أُجير من الجن حتى يمسي – النسائي والحاكم|Celui qui la dit le matin est protégé des djinns jusqu'au soir – an-Nasa'i, al-Hakim|Whoever says it in the morning is protected from jinn until evening – an-Nasa'i, al-Hakim
من قرأهما في ليلة كفتاه – متفق عليه|Celui qui les lit la nuit, elles lui suffisent – al-Bukhari et Muslim|Whoever recites them at night, they suffice him – al-Bukhari & Muslim
كلمتان خفيفتان على اللسان، ثقيلتان في الميزان – متفق عليه|Deux paroles légères sur la langue, lourdes dans la balance – al-Bukhari et Muslim|Two phrases light on the tongue, heavy on the scale – al-Bukhari & Muslim
مرة|fois|times
تحديث جديد متوفر 🎉|Nouvelle mise à jour 🎉|Update available 🎉
التحديث مجاني، ويحافظ على إعداداتك وعلاماتك وختمتك.|La mise à jour est gratuite et garde vos réglages, marque-pages et khatma.|The update is free and keeps your settings, bookmarks and khatma.
تحميل التحديث وتثبيته|Télécharger et installer|Download and install
على التلفاز: إن لم يبدأ التحميل، افتح تطبيق Downloader واكتب رمز مشكاة.|Sur la TV : si le téléchargement ne démarre pas, ouvrez Downloader et tapez le code Mishkat.|On TV: if the download doesn't start, open Downloader and enter the Mishkat code.
بعد التحميل افتح الملف واضغط «تثبيت» (أو «تحديث»).|Une fois téléchargé, ouvrez le fichier et appuyez sur « Installer » (ou « Mettre à jour »).|Once downloaded, open the file and tap "Install" (or "Update").
لاحقاً|Plus tard|Later
تعذّر التحقق – تحقق من الإنترنت|Vérification impossible – vérifiez Internet|Couldn't check – check your connection
رابطة العالم الإسلامي|Ligue islamique mondiale|Muslim World League
المغرب – وزارة الأوقاف|Maroc – Ministère des Habous|Morocco – Ministry of Habous
الجزائر – وزارة الشؤون الدينية|Algérie – Ministère des Affaires religieuses|Algeria – Ministry of Religious Affairs
تونس|Tunisie|Tunisia
فرنسا – 12°|France – 12°|France – 12°
فرنسا – 15°|France – 15°|France – 15°
فرنسا – 18°|France – 18°|France – 18°
الهيئة المصرية العامة للمساحة|Autorité égyptienne de géodésie|Egyptian General Authority of Survey
أم القرى – مكة|Umm al-Qura – La Mecque|Umm al-Qura – Makkah
الإمارات|Émirats|UAE
الكويت|Koweït|Kuwait
قطر|Qatar|Qatar
جامعة العلوم الإسلامية – كراتشي|Université des sciences islamiques – Karachi|University of Islamic Sciences – Karachi
أمريكا الشمالية ISNA|Amérique du Nord ISNA|North America ISNA
تركيا – ديانت|Turquie – Diyanet|Turkey – Diyanet
اللغة|Langue|Language
اختر اللغة|Choisissez la langue|Choose language
المغرب (الإفطار)|Maghrib (iftar)|Maghrib (iftar)
فرنسا|France|France
صفحة تقريباً كل يوم ·|pages par jour environ ·|pages a day ·
يرجى إغلاق الهاتف أو وضعه على الصامت داخل المسجد|Merci d'éteindre votre téléphone ou de le mettre en silencieux dans la mosquée|Please switch off or silence your phone inside the mosque
ش|N|N
ق|E|E
ج|S|S
غ|O|W
`;
const DICT = {};
for (const line of RAW.trim().split('\n')) { const [a, f, e] = line.split('|'); if (a && f) DICT[a.trim()] = [f.trim(), (e || f).trim()]; }

const PR = { 'الفجر': ['Fajr', 'Fajr'], 'الظهر': ['Dhuhr', 'Dhuhr'], 'العصر': ['Asr', 'Asr'], 'المغرب': ['Maghrib', 'Maghrib'], 'العشاء': ['Isha', 'Isha'], 'الجمعة': ["Jumu'a", "Jumu'ah"], 'الشروق': ['Lever du soleil', 'Sunrise'] };
const NARR = { 'مسلم': 'Muslim', 'البخاري': 'al-Bukhari', 'أبو داود': 'Abu Dawud', 'الترمذي': 'at-Tirmidhi', 'النسائي': "an-Nasa'i", 'ابن ماجه': 'Ibn Majah', 'أحمد': 'Ahmad', 'الحاكم': 'al-Hakim', 'الطبراني': 'at-Tabarani' };
const I = () => (lang() === 'fr' ? 0 : 1);
const pick = (f, e) => (lang() === 'fr' ? f : e);
const pr = (n) => (PR[n] ? PR[n][I()] : n);

// قواعد للنصوص التي فيها أرقام أو أسماء
const RULES = [
  [/^(\d+) تسبيحة$/, (m) => pick(`${m[1]} tasbih`, `${m[1]} tasbih`)],
  [/^اليوم (\d+)\/(\d+)$/, (m) => pick(`Jour ${m[1]}/${m[2]}`, `Day ${m[1]}/${m[2]}`)],
  [/^اليوم (\d+) من رمضان$/, (m) => pick(`Jour ${m[1]} du Ramadan`, `Ramadan day ${m[1]}`)],
  [/^(\d+) ذكر( · أنجزت (\d+))?$/, (m) => pick(`${m[1]} adhkar${m[3] ? ` · ${m[3]} faits` : ''}`, `${m[1]} adhkar${m[3] ? ` · ${m[3]} done` : ''}`)],
  [/^(مكية|مدنية) · (\d+) آية$/, (m) => pick(`${m[1] === 'مكية' ? 'Mecquoise' : 'Médinoise'} · ${m[2]} versets`, `${m[1] === 'مكية' ? 'Meccan' : 'Medinan'} · ${m[2]} verses`)],
  [/^يبدأ من سورة (.+)$/, (m) => pick(`Commence à la sourate ${m[1]}`, `Starts at surah ${m[1]}`)],
  [/^الجزء (\d+) · صفحة (\d+)$/, (m) => pick(`Juz ${m[1]} · page ${m[2]}`, `Juz ${m[1]} · page ${m[2]}`)],
  [/^صفحة (\d+)$/, (m) => `page ${m[1]}`],
  [/^صفحة (\d+) – (ورش|حفص)$/, (m) => `page ${m[1]} – ${m[2] === 'ورش' ? 'Warsh' : 'Hafs'}`],
  [/^من صفحة (\d+) إلى (صفحة )?(\d+)$/, (m) => pick(`De la page ${m[1]} à ${m[3]}`, `From page ${m[1]} to ${m[3]}`)],
  [/^(\d+)% من الختمة$/, (m) => pick(`${m[1]} % de la khatma`, `${m[1]}% of the khatma`)],
  [/^(\d+) من (\d+) يوماً$/, (m) => pick(`${m[1]} sur ${m[2]} jours`, `${m[1]} of ${m[2]} days`)],
  [/^(\d+) يوماً$/, (m) => pick(`${m[1]} jours`, `${m[1]} days`)],
  [/^ورد اليوم (\d+)$/, (m) => pick(`Wird du jour ${m[1]}`, `Day ${m[1]} portion`)],
  [/^اليوم (\d+)$/, (m) => pick(`Jour ${m[1]}`, `Day ${m[1]}`)],
  [/^(\d+) صفحات · (.+?)( · متأخر (\d+) يوم)?$/, (m) => pick(`${m[1]} pages · ${tr(m[2])}${m[4] ? ` · ${m[4]} j de retard` : ''}`, `${m[1]} pages · ${tr(m[2])}${m[4] ? ` · ${m[4]} days behind` : ''}`)],
  [/^(\d+) صفحة تقريباً كل يوم · (\d+) يوماً$/, (m) => pick(`≈ ${m[1]} pages par jour · ${m[2]} jours`, `≈ ${m[1]} pages a day · ${m[2]} days`)],
  [/^الآية (\d+) · صفحة (\d+) · (حفص|ورش)$/, (m) => pick(`Verset ${m[1]} · page ${m[2]} · ${tr(m[3])}`, `Verse ${m[1]} · page ${m[2]} · ${tr(m[3])}`)],
  [/^(حفص|ورش) · اضغط على آية لتحفظ موضعك بدقة$/, (m) => pick(`${tr(m[1])} · touchez un verset pour enregistrer votre position`, `${tr(m[1])} · tap a verse to save your exact place`)],
  [/^أو آخر صفحة فتحتها: (\d+) \((حفص|ورش)\)$/, (m) => pick(`Ou la dernière page ouverte : ${m[1]} (${tr(m[2])})`, `Or the last page opened: ${m[1]} (${tr(m[2])})`)],
  [/^إقامة (\S+): (.+)$/, (m) => `Iqama ${pr(m[1])} : ${m[2]}`],
  [/^إقامة (\d[\d:]+)$/, (m) => `Iqama ${m[1]}`],
  [/^الإقامة$/, () => 'Iqama'],
  [/^إقامة (\S+)$/, (m) => `Iqama ${pr(m[1])}`],
  [/^إقامة صلاة (\S+)$/, (m) => pick(`Iqama de ${pr(m[1])}`, `${pr(m[1])} iqama`)],
  [/^أذان (\S+) بعد$/, (m) => pick(`Adhan de ${pr(m[1])} dans`, `${pr(m[1])} adhan in`)],
  [/^المغرب \(الإفطار\) بعد$/, () => pick('Maghrib (iftar) dans', 'Maghrib (iftar) in')],
  [/^الشروق بعد$/, () => pick('Lever du soleil dans', 'Sunrise in')],
  [/^أذان (\S+)$/, (m) => `Adhan ${pick('de ', '')}${pr(m[1])}`],
  [/^حان الآن موعد أذان (\S+)$/, (m) => pick(`C'est l'heure de l'adhan de ${pr(m[1])}`, `It's time for ${pr(m[1])} adhan`)],
  [/^سورة (.+) – (الآية|الآيات) (.+)$/, (m) => `${pick('Sourate', 'Surah')} ${m[1]} – ${pick('verset', 'verse')}${m[2] === 'الآيات' ? 's' : ''} ${m[3]}`],
  [/^سورة (.+) - الآية (\d+)$/, (m) => `${pick('Sourate', 'Surah')} ${m[1]} – ${pick('verset', 'verse')} ${m[2]}`],
  [/^رواه (.+)$/, (m) => pick('Rapporté par ', 'Narrated by ') + m[1].split(' و').map((x) => NARR[x.replace(/^و/, '').trim()] || x).join(pick(' et ', ' & '))],
  [/^من (.+):$/, (m) => pick(`Depuis ${m[1]} :`, `From ${m[1]}:`)],
  [/^(\d+) من (\d+)$/, (m) => `${m[1]} / ${m[2]}`],
  [/^من الشمال$/, () => pick('du nord', 'from north')],
  [/^أدر الهاتف (\d+)°$/, (m) => pick(`Tournez de ${m[1]}°`, `Turn ${m[1]}°`)],
  [/^لا توجد بوصلة في هذا الجهاز – اتجاه القبلة (\d+)° من الشمال$/, (m) => pick(`Pas de boussole – qibla à ${m[1]}° du nord`, `No compass – qibla is ${m[1]}° from north`)],
  [/^من (\d+)$/, (m) => `/ ${m[1]}`],
  [/^أتممت (\d+) ✓$/, (m) => pick(`${m[1]} terminés ✓`, `${m[1]} done ✓`)],
  [/^الإصدار (\S+) · إنشاء شريف بوزيد$/, (m) => pick(`Version ${m[1]} · Créé par Chérif Bouzid`, `Version ${m[1]} · Created by Chérif Bouzid`)],
  [/^الموقع: (.+)$/, (m) => pick(`Position : ${m[1] === 'غير محدد' ? 'non définie' : m[1]}`, `Location: ${m[1] === 'غير محدد' ? 'not set' : m[1]}`)],
  [/^الجمعة: (\S+) · يمكنك تعديل دقائق الإقامة حسب مسجدك$/, (m) => pick(`Vendredi : ${m[1]} · ajustez les minutes d'iqama selon votre mosquée`, `Friday: ${m[1]} · adjust iqama minutes for your mosque`)],
  [/^عدد الدقائق بين الأذان والإقامة في (.+)$/, (m) => pick(`Minutes entre l'adhan et l'iqama à ${m[1]}`, `Minutes between adhan and iqama at ${m[1]}`)],
  [/^جارٍ البحث عن المساجد حول (.*)…$/, (m) => pick(`Recherche des mosquées autour de ${m[1]}…`, `Searching mosques around ${m[1]}…`)],
  [/^([\d.]+) (م|كم)$/, (m) => `${m[1]} ${m[2] === 'م' ? 'm' : 'km'}`],
  [/^([\d.]+) (م|كم) · (.+)$/, (m) => `${m[1]} ${m[2] === 'م' ? 'm' : 'km'} · ${m[3]}`],
  [/^✓ (.+) أصبح مسجدك$/, (m) => pick(`✓ ${m[1]} est votre mosquée`, `✓ ${m[1]} is now your mosque`)],
  [/^📍 تم تحديث موقعك: (.+)$/, (m) => pick(`📍 Position mise à jour : ${m[1]}`, `📍 Location updated: ${m[1]}`)],
  [/^🔖 حُفظ موضعك: سورة (.+)، الآية (\d+)$/, (m) => pick(`🔖 Position enregistrée : sourate ${m[1]}, verset ${m[2]}`, `🔖 Place saved: surah ${m[1]}, verse ${m[2]}`)],
  [/^لديك آخر إصدار \((.+)\) ✓$/, (m) => pick(`Vous avez la dernière version (${m[1]}) ✓`, `You have the latest version (${m[1]}) ✓`)],
  [/^الإصدار $/, () => 'Version '],
  [/^ من مشكاة جاهز \(لديك (.+)\)\.$/, (m) => pick(` de Mishkat est disponible (vous avez ${m[1]}).`, ` of Mishkat is available (you have ${m[1]}).`)],
  [/^وصلت إلى نهاية وردك اليوم \(صفحة (\d+)\)\.$/, (m) => pick(`Vous avez terminé le wird du jour (page ${m[1]}).`, `You finished today's portion (page ${m[1]}).`)],
  [/^اختر القارئ \(رواية (.+)\)$/, (m) => pick(`Choisissez le récitateur (${tr(m[1])})`, `Choose a reciter (${tr(m[1])})`)],
  [/^رواية (.+)$/, (m) => tr(m[1])],
  [/^(.+) – (.+)$/, (m) => (DICT[m[2]] ? `${m[1]} – ${DICT[m[2]][I()]}` : null)],
  [/^قرب (.+)$/, (m) => pick(`près de ${m[1]}`, `near ${m[1]}`)],
  [/^مسجد$/, () => pick('Mosquée', 'Mosque')],
  [/^الجزء (.+)$/, (m) => { const i = JUZ.indexOf(m[1]); return i >= 0 ? `Juz ${i + 1}` : null; }],
];
const JUZ = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر', 'الثالث عشر', 'الرابع عشر', 'الخامس عشر', 'السادس عشر', 'السابع عشر', 'الثامن عشر', 'التاسع عشر', 'العشرون', 'الحادي والعشرون', 'الثاني والعشرون', 'الثالث والعشرون', 'الرابع والعشرون', 'الخامس والعشرون', 'السادس والعشرون', 'السابع والعشرون', 'الثامن والعشرون', 'التاسع والعشرون', 'الثلاثون'];

export function tr(s) {
  if (isAr() || !s) return s;
  const k = s.trim();
  if (!/[؀-ۿ]/.test(k)) return s;
  if (DICT[k]) return s.replace(k, DICT[k][I()]);
  for (const [re, fn] of RULES) { const m = k.match(re); if (m) { const r = fn(m); if (r != null) return s.replace(k, r); } }
  return s;
}
export const t = tr;

const SKIP = 'script,style,[lang="ar"],.pg-text,.q-hafs,.q-warsh,.aya-prev,.dhikr p,.t-phrase,.basmala,.sura-head,.sname b,.rc-main b,.sp-name,.sp-aya,.tk,.tv-msg p,.ov-after .ath,.ov-wait .dua,.city b,.city small,.minfo b,.minfo small:first-of-type,.my-mosque b,.tv-brand b,.cur-loc b,.leaflet-container';
function walk(root) {
  if (isAr() || !root) return;
  if (root.nodeType === 3) { fixText(root); return; }
  if (root.nodeType !== 1 || root.closest?.(SKIP)) return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) => (n.nodeType === 1 ? (n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP) : NodeFilter.FILTER_ACCEPT),
  });
  const list = []; let n; while ((n = tw.nextNode())) list.push(n);
  list.forEach(fixText);
  root.querySelectorAll?.('[placeholder],[aria-label],[title]').forEach((el) => {
    if (el.closest(SKIP)) return;
    for (const a of ['placeholder', 'aria-label', 'title']) { const v = el.getAttribute(a); if (v && /[؀-ۿ]/.test(v)) { const r = tr(v); if (r !== v) el.setAttribute(a, r); } }
  });
}
function fixText(n) {
  const v = n.nodeValue; if (!v || !/[؀-ۿ]/.test(v)) return;
  if (n.parentElement?.closest(SKIP)) return;
  const r = tr(v); if (r !== v) n.nodeValue = r;
}

export function applyLang() {
  const l = lang();
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
}
let obs = null;
export function startI18n() {
  applyLang();
  if (obs) obs.disconnect();
  obs = new MutationObserver((muts) => {
    if (isAr()) return;
    for (const m of muts) {
      if (m.type === 'characterData') fixText(m.target);
      else m.addedNodes.forEach((x) => walk(x));
    }
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  walk(document.body);
}
export function setLang(l) { S.lang = l; save(); applyLang(); }
