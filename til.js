// Uch til: UZB, RU, ENG. Asosiy matn o'zbekcha yoziladi, shu yerdagi lug'at uni almashtiradi.
// Lug'atda yo'q matn (mas'ul yozgan matn, mijoz ismi) o'zgarmaydi. {n} o'rniga istalgan raqam tushadi.
const WORDS = {
  // Tepa va past
  "Eko servis": ['Эко-Сервис', 'Eko-Servis'],
  "Bo'limlar": ['Разделы', 'Sections'],
  "Bosh sahifa": ['Главная', 'Home'],
  "Tanishuv": ['О сервисе', 'About'],
  "Mening sahifam": ['Моя страница', 'My page'],
  "Ro'yxatdan o'tish": ['Регистрация', 'Sign up'],
  "Ishonch telefoni": ['Горячая линия', 'Hotline'],
  "Ishonch telefoni:": ['Горячая линия:', 'Hotline:'],
  "Mas'ul uchun": ['Для ответственного', 'For the manager'],
  "Sayt yangilangan:": ['Сайт обновлён:', 'Site updated:'],
  "Aloqa:": ['Контакты:', 'Contact:'],
  "Yopish": ['Закрыть', 'Close'],
  "Axmat": ['Ахмат', 'Axmat'],
  "Shahzot": ['Шахзот', 'Shahzot'],
  "Axmat, +998 77 444 64 04": ['Ахмат, +998 77 444 64 04', 'Axmat, +998 77 444 64 04'],
  "Shahzot, +998 88 916 34 64": ['Шахзот, +998 88 916 34 64', 'Shahzot, +998 88 916 34 64'],
  "Sinov rejimi: ma'lumot faqat shu telefonda saqlanadi. Haqiqiy raqamingizni yozmang.": ['Тестовый режим: данные хранятся только на этом телефоне. Не вводите настоящий номер.', 'Test mode: data stays on this phone only. Do not enter your real number.'],
  "Har 2 kunda maxsus xodimlar kelib, maishiy chiqindini eshigingiz oldidan olib ketadi. Ro'yxatdan o'ting va olib ketish kunlarini ko'ring.": ['Каждые 2 дня сотрудники забирают бытовой мусор прямо от вашей двери. Зарегистрируйтесь и посмотрите дни вывоза.', 'Every 2 days our staff collect household waste right from your door. Sign up and see your pickup days.'],

  // Bosh sahifa
  "Eko-Servis logotipi: chiqindi chiqarish xizmati. Toza shahar, sog'lom hayot!": ['Логотип Eko-Servis: служба вывоза мусора. Чистый город, здоровая жизнь!', 'Eko-Servis logo: waste collection service. Clean city, healthy life!'],
  "Chiqindini": ['Заберём', 'We collect'],
  "eshigingizdan": ['мусор от', 'trash from'],
  "olib": ['вашей', 'your'],
  "ketamiz": ['двери', 'door'],
  "Har 2 kunda maxsus xodimlarimiz belgilangan soatda keladi. Qaysi qavatda tursangiz ham o'zlari chiqib oladi, siz pastga tushmaysiz.": ['Каждые 2 дня наши сотрудники приходят в назначенный час. На каком бы этаже вы ни жили, они поднимутся сами, спускаться вам не нужно.', 'Every 2 days our staff come at a set hour. Whatever floor you live on, they come up to you, so you never have to go down.'],
  "Narxni bilish": ['Узнать цену', 'See the price'],
  "Olib ketish kunlarini ko'rish": ['Мои дни вывоза', 'My pickup days'],
  "Siz qaysi qavatdasiz?": ['На каком вы этаже?', 'Which floor are you on?'],
  "Qaysi qavat bo'lsa ham xodimning o'zi chiqadi. Qavatingizni bosing va ko'ring.": ['Сотрудник поднимется на любой этаж. Нажмите на свой и посмотрите.', 'Our staff will come up to any floor. Tap yours and watch.'],
  "Qavat": ['Этаж', 'Floor'],
  "Moshina keladi, xodim zinadan chiqib hamma qavatdan xaltalarni yig'adi, moshinaga soladi va moshina ketadi.": ['Подъезжает машина, сотрудник поднимается по лестнице, собирает пакеты со всех этажей, грузит их, и машина уезжает.', 'A truck arrives, a worker climbs the stairs, collects the bags from every floor, loads them and the truck leaves.'],
  "Keldik": ['Мы приехали', 'We are here'],
  "2 kun o'tdi, yana keldik": ['Прошло 2 дня, мы снова здесь', '2 days later, we are back'],
  "Xodim {n}-qavatga chiqyapti": ['Сотрудник идёт на {n}-й этаж', 'Going up to floor {n}'],
  "{n}-qavatdan oldi": ['Забрал с {n}-го этажа', 'Collected from floor {n}'],
  "Moshinaga soldi": ['Грузит в машину', 'Loading the truck'],
  "Har 2 kunda yana kelamiz": ['Приедем снова через 2 дня', 'Back again in 2 days'],
  "Xodim eshigingizgacha chiqadi": ['Сотрудник поднимется к вашей двери', 'We come up to your door'],
  "qadam,": ['шага,', 'steps,'],
  "uyingiz toza": ['и дома чисто', 'a clean home'],
  "Ro'yxatdan o'ting": ['Запишитесь', 'Sign up'],
  "Ism, telefon va manzilingizni qavati bilan yozasiz.": ['Укажите имя, телефон и адрес вместе с этажом.', 'Enter your name, phone and address, including the floor.'],
  "Kunni biling": ['Узнайте день', 'Know your day'],
  "Sayt sizga keyingi olib ketish kunlarini ko'rsatadi.": ['Сайт покажет ближайшие дни вывоза.', 'The site shows your next pickup days.'],
  "Eshikdan olib ketamiz": ['Заберём от двери', 'We pick up at your door'],
  "Xodimlar har 2 kunda qavatingizga chiqib, chiqindini o'zlari oladi.": ['Каждые 2 дня сотрудники поднимаются на ваш этаж и сами забирают мусор.', 'Every 2 days our staff come up to your floor and take the trash themselves.'],
  "Har 2 kunda bir marta": ['Раз в 2 дня', 'Once every 2 days'],
  "Oyiga 15 martacha kelamiz. Siz xaltani eshik oldiga qo'yasiz, qolgani bizning ish.": ['Приходим около 15 раз в месяц. Вы ставите пакет у двери, остальное сделаем мы.', 'We come about 15 times a month. You leave the bag at your door, we do the rest.'],
  "Olib ketamiz": ['День вывоза', 'Pickup day'],
  "Oradagi kun": ['День между вывозами', 'Day in between'],
  "Chiqindini bizga qoldiring": ['Оставьте мусор нам', 'Leave the trash to us'],

  // Maslahatlar
  "Xaltaga solishdan oldin": ['Прежде чем сложить в пакет', 'Before you bag it'],
  "{n} ta maslahat. Ochish uchun bosing": ['{n} советов. Нажмите, чтобы открыть', '{n} tips. Tap to open'],
  "Yopish uchun bosing": ['Нажмите, чтобы закрыть', 'Tap to close'],
  "Ovqat qoldig'i": ['Остатки еды', 'Food scraps'],
  "Suvini to'kib tashlang, xaltaga soling va og'zini mahkam bog'lang. Hid chiqmaydi, oqmaydi.": ['Слейте воду, сложите в пакет и крепко завяжите. Не будет ни запаха, ни подтёков.', 'Drain the liquid, bag it and tie it tight. No smell, no leaks.'],
  "Singan shisha": ['Битое стекло', 'Broken glass'],
  "Qalin qog'oz yoki matoga o'rang. Xalta yirtilmaydi, hech kimning qo'li kesilmaydi.": ['Заверните в плотную бумагу или ткань. Пакет не порвётся, и никто не порежется.', 'Wrap it in thick paper or cloth. The bag will not tear and nobody gets cut.'],
  "Karton quti": ['Картонная коробка', 'Cardboard box'],
  "Yassilab buklang. Xaltada va uyingizda kam joy oladi.": ['Сложите её плоско. Займёт меньше места и в пакете, и дома.', 'Fold it flat. It takes less room in the bag and at home.'],
  "Plastik idish": ['Пластиковая бутылка', 'Plastic bottle'],
  "Ichini bo'shating, havosini chiqarib ezing va qopqog'ini yoping.": ['Опустошите, сожмите, выпустив воздух, и закройте крышкой.', 'Empty it, squeeze the air out and put the cap back on.'],
  "Batareyka": ['Батарейки', 'Batteries'],
  "Umumiy xaltaga solmang. Uyda alohida quruq idishda saqlang, bolalar olmaydigan joyda.": ['Не кладите в общий пакет. Храните дома в отдельной сухой ёмкости, недоступной детям.', 'Keep them out of the general bag. Store them at home in a separate dry container, away from children.'],
  "O'tkir narsalar": ['Острые предметы', 'Sharp objects'],
  "Pichoq, ustara yoki ignani qattiq idishga soling va qopqog'ini yopishtirib qo'ying.": ['Нож, бритву или иглу положите в твёрдую ёмкость и заклейте крышку.', 'Put knives, razors or needles in a hard container and tape the lid shut.'],

  // Ro'yxatdan o'tish
  "4 ta katakni to'ldirasiz, xolos": ['Всего 4 поля', 'Just 4 fields to fill in'],
  "Zo'r, yana 3 ta qoldi": ['Отлично, осталось 3', 'Great, 3 to go'],
  "Yarmi tayyor, yana 2 ta": ['Половина готова, ещё 2', 'Halfway there, 2 to go'],
  "Oxirgi bitta katak qoldi": ['Осталось последнее поле', 'One last field'],
  "Hammasi tayyor, endi tugmani bosing": ['Всё готово, нажмите кнопку', 'All set, now press the button'],
  "Ism va familiya": ['Имя и фамилия', 'First and last name'],
  "Telefon raqam": ['Номер телефона', 'Phone number'],
  "Tuman": ['Район', 'District'],
  "Tumanni tanlang": ['Выберите район', 'Choose your district'],
  "Tumaningizni tanlang": ['Выберите ваш район', 'Choose your district'],
  "Ko'cha, uy, qavat va xonadon": ['Улица, дом, этаж и квартира', 'Street, building, floor and flat'],
  "12-uy, 5-qavat, 35-xonadon": ['дом 12, этаж 5, кв. 35', 'building 12, floor 5, flat 35'],
  "Bir oyga": ['В месяц', 'Per month'],
  "Kuting...": ['Подождите...', 'Please wait...'],
  "Bektemir": ['Бектемирский', 'Bektemir'],
  "Chilonzor": ['Чиланзарский', 'Chilonzor'],
  "Mirobod": ['Мирабадский', 'Mirobod'],
  "Mirzo Ulug'bek": ['Мирзо-Улугбекский', "Mirzo Ulug'bek"],
  "Olmazor": ['Алмазарский', 'Olmazor'],
  "Sergeli": ['Сергелийский', 'Sergeli'],
  "Shayxontohur": ['Шайхантахурский', 'Shayxontohur'],
  "Uchtepa": ['Учтепинский', 'Uchtepa'],
  "Yakkasaroy": ['Яккасарайский', 'Yakkasaroy'],
  "Yangihayot": ['Янгихаётский', 'Yangihayot'],
  "Yashnobod": ['Яшнабадский', 'Yashnobod'],
  "Yunusobod": ['Юнусабадский', 'Yunusobod'],

  // Xatolar (serverdan o'zbekcha keladi)
  "Ism va familiyangizni yozing.": ['Напишите имя и фамилию.', 'Enter your first and last name.'],
  "Raqamni to'liq yozing, masalan +998 90 123 45 67.": ['Введите номер полностью, например +998 90 123 45 67.', 'Enter the full number, for example +998 90 123 45 67.'],
  "Tumanni yozing.": ['Выберите район.', 'Choose your district.'],
  "Ko'cha, uy va xonadonni yozing.": ['Напишите улицу, дом и квартиру.', 'Enter the street, building and flat.'],
  "Ko'cha, uy, qavat va xonadonni yozing.": ['Напишите улицу, дом, этаж и квартиру.', 'Enter the street, building, floor and flat.'],
  "Bu raqam allaqachon ro'yxatdan o'tgan. Telefoningizni almashtirgan bo'lsangiz, Eko servisga murojaat qiling.": ['Этот номер уже зарегистрирован. Если вы сменили телефон, обратитесь в Эко-Сервис.', 'This number is already registered. If you have changed your phone, please contact Eko-Servis.'],
  "Hozir juda ko'p odam ro'yxatdan o'tyapti. {n} daqiqadan keyin qayta urinib ko'ring.": ['Сейчас регистрируется очень много людей. Попробуйте через {n} минут.', 'Too many people are signing up right now. Try again in {n} minutes.'],
  "Matn juda uzun, {n} belgidan oshmasin.": ['Слишком длинный текст, не больше {n} символов.', 'The text is too long, {n} characters at most.'],
  "Serverda xatolik yuz berdi. Keyinroq qayta urinib ko'ring.": ['Ошибка на сервере. Попробуйте позже.', 'Server error. Please try again later.'],
  "Serverga ulanib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.": ['Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.', 'Could not reach the server. Check your internet and try again.'],
  "Xatolik yuz berdi.": ['Произошла ошибка.', 'Something went wrong.'],
  "Topilmadi.": ['Не найдено.', 'Not found.'],
  "Bunday bo'lim yo'q.": ['Такого раздела нет.', 'No such section.'],
  "Avval ro'yxatdan o'ting.": ['Сначала зарегистрируйтесь.', 'Please sign up first.'],

  // Mijoz sahifasi
  "Eko servis bilan tanishuv": ['Знакомство с Эко-Сервис', 'Meet Eko-Servis'],
  "Xush kelibsiz,": ['Добро пожаловать,', 'Welcome,'],
  "Keyingi olib ketish:": ['Ближайший вывоз:', 'Next pickup:'],
  "Chiqindi olib ketiladigan kunlar": ['Дни вывоза мусора', 'Your pickup days'],
  "Manzil:": ['Адрес:', 'Address:'],
  "Telefon:": ['Телефон:', 'Phone:'],
  "Kalendarga eslatma qo'yish": ['Добавить в календарь', 'Add to calendar'],
  "Eko-Servis: chiqindi olib ketiladi": ['Эко-Сервис: вывоз мусора', 'Eko-Servis: trash pickup'],
  "Eko servis haqida": ['Об Эко-Сервис', 'About Eko-Servis'],
  "Maishiy chiqindini eshigingiz oldidan olib ketamiz.": ['Забираем бытовой мусор прямо от вашей двери.', 'We collect household waste right from your door.'],
  "Olib ketish tartibi": ['Как проходит вывоз', 'How pickup works'],
  "Har 2 kunda maxsus xodimlar belgilangan soatda kelib, chiqindini eshigingiz oldidan o'zlari olib ketadi. Qaysi qavatda turishingizdan qat'i nazar, chiqib olishadi.": ['Каждые 2 дня сотрудники приходят в назначенный час и сами забирают мусор от вашей двери. Они поднимутся на любой этаж.', 'Every 2 days our staff come at a set hour and take the trash from your door themselves. They come up to any floor.'],
  "Chiqindini tayyorlash": ['Как подготовить мусор', 'Preparing your trash'],
  "To'lov va aloqa": ['Оплата и контакты', 'Payment and contact'],
  "Xizmat narxi: bir oyga": ['Стоимость услуги в месяц:', 'Service price per month:'],
  "✓ O'qildi": ['✓ Прочитано', '✓ Read'],
  "O'qib chiqdim": ['Прочитал(а)', 'Mark as read'],
  "Bo'limlar soni {n}, o'qildi": ['Разделов: {n}, прочитано', 'Sections: {n}, read'],
  "Qo'shnilarga ulashish": ['Поделиться с соседями', 'Share with neighbours'],
  "Havola nusxalandi": ['Ссылка скопирована', 'Link copied'],
  "Chiqindini har 2 kunda eshik oldidan olib ketishadi. Ro'yxatdan o'ting:": ['Мусор забирают прямо от двери каждые 2 дня. Регистрируйтесь:', 'They collect your trash from the door every 2 days. Sign up:'],

  // Narx
  "so'm": ['сум', "so'm"],
  "Xizmat narxi": ['Цена услуги', 'Service price'],
  "Tashqarida qor, sovuq...": ['На улице снег и холод...', 'Snow and cold outside...'],
  "Yana musor to'lib qoldi...": ['Мусор снова накопился...', 'The trash is full again...'],
  "Musorni kim olib tushadi?": ['Кто вынесет мусор?', 'Who takes the trash out?'],
  "Siz emas. Biz!": ['Не вы. Мы!', 'Not you. We do!'],
  "Bir oyga atigi": ['Всего за месяц', 'A month for only'],
  "Qishda musor deb sovuqqa chiqmaysiz. Har 2 kunda o'zimiz eshigingizdan olib ketamiz.": ['Зимой не придётся выходить на холод с мусором. Каждые 2 дня мы сами заберём его от двери.', 'No more going out in the cold with the trash. Every 2 days we collect it from your door.'],
  "Musor deb pastga tushmaysiz. Har 2 kunda o'zimiz eshigingizdan olib ketamiz.": ['Не нужно спускаться с мусором. Каждые 2 дня мы сами заберём его от двери.', 'No more going down with the trash. Every 2 days we collect it from your door.'],
  "Oyiga 15 martacha kelamiz. Har safari 10 000 so'mga to'g'ri keladi.": ['Приходим около 15 раз в месяц. Один визит выходит в 10 000 сум.', "We come about 15 times a month. That is 10 000 so'm per visit."],
  "Hop, ro'yxatdan o'taman": ['Хорошо, регистрируюсь', 'OK, sign me up'],

  // Mas'ul sahifasi
  "Eko servis, mas'ul sahifasi": ['Эко-Сервис, страница ответственного', 'Eko-Servis, manager page'],
  "Mas'ul uchun kirish": ['Вход для ответственного', 'Manager sign-in'],
  "Parol": ['Пароль', 'Password'],
  "Kirish": ['Войти', 'Sign in'],
  "Chiqish": ['Выйти', 'Sign out'],
  "Ro'yxatdan o'tganlar": ['Клиенты', 'Customers'],
  "Saytdagi ma'lumotlarni yozish": ['Тексты на сайте', 'Edit site information'],
  "Bu yerga yozilgan matn saytning Tanishuv sahifasida ko'rinadi. Bo'sh qolgan joy saytda ko'rsatilmaydi.": ['Этот текст появится на странице «О сервисе». Пустые поля на сайте не показываются. Текст виден на всех языках так, как вы его написали.', 'This text appears on the About page. Empty fields are not shown. The text appears in every language exactly as you typed it.'],
  "Xodimlar keladigan soat va tartib": ['Время прихода сотрудников и порядок', 'Arrival hour and procedure'],
  "Chiqindini qayerga qo'yish, nimalar olinmaydi": ['Куда ставить мусор и что не забираем', 'Where to leave trash and what is not collected'],
  "Narx va to'lov usuli": ['Цена и способ оплаты', 'Price and payment method'],
  "Aloqa telefoni": ['Контактный телефон', 'Contact phone'],
  "Saqlash": ['Сохранить', 'Save'],
  "Saqlandi.": ['Сохранено.', 'Saved.'],
  "Olib ketish kuni": ['День вывоза', 'Pickup day'],
  "Hammasi": ['Все', 'All'],
  "Bugun": ['Сегодня', 'Today'],
  "Ertaga": ['Завтра', 'Tomorrow'],
  "Ism, telefon yoki manzil bo'yicha qidirish": ['Поиск по имени, телефону или адресу', 'Search by name, phone or address'],
  "Ro'yxatni nusxalash": ['Скопировать список', 'Copy the list'],
  "Bugunga o'tkazish": ['Перенести на сегодня', 'Move to today'],
  "Ertaga o'tkazish": ['Перенести на завтра', 'Move to tomorrow'],
  "O'chirish": ['Удалить', 'Delete'],
  "Ha, butunlay o'chirilsin": ['Да, удалить навсегда', 'Yes, delete for good'],
  "Jami manzil:": ['Всего адресов:', 'Total addresses:'],
  "Bugun:": ['Сегодня:', 'Today:'],
  "Ertaga:": ['Завтра:', 'Tomorrow:'],
  "Hech kim topilmadi.": ['Никого не найдено.', 'Nobody found.'],
  "Hali hech kim ro'yxatdan o'tmagan.": ['Пока никто не зарегистрировался.', 'Nobody has signed up yet.'],
  "Nusxalangan manzillar:": ['Скопировано адресов:', 'Addresses copied:'],
  "Nusxalab bo'lmadi.": ['Не удалось скопировать.', 'Could not copy.'],
  "Ro'yxat bo'sh.": ['Список пуст.', 'The list is empty.'],
  "Mas'ul paroli hali o'rnatilmagan.": ['Пароль ответственного ещё не задан.', 'The manager password is not set yet.'],
  "Juda ko'p urinish bo'ldi. {n} daqiqadan keyin qayta urinib ko'ring.": ['Слишком много попыток. Попробуйте через {n} минут.', 'Too many attempts. Try again in {n} minutes.'],
  "Parol noto'g'ri.": ['Неверный пароль.', 'Wrong password.'],
  "Mijoz topilmadi.": ['Клиент не найден.', 'Customer not found.'],
};
const LANGS = ['uz', 'ru', 'en'];
const DAYS = {
  uz: ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'],
  ru: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};
const MONTHS = {
  uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

const menu = document.getElementById('tillar'), opener = document.querySelector('.dunyo'), choices = menu.querySelectorAll('button');
const SAVED = 'eko-til';
let lang = 'uz';
try { lang = localStorage.getItem(SAVED) ?? 'uz'; } catch { /* xotira yopiq: o'zbekcha ochiladi */ }
if (!LANGS.includes(lang)) lang = 'uz';

// O'zbekcha matnning tanlangan tildagi ko'rinishi
export function t(text) {
  const place = LANGS.indexOf(lang) - 1;
  if (place < 0 || !text) return text;
  if (Object.hasOwn(WORDS, text)) return WORDS[text][place];
  const number = text.match(/\d+/)?.[0], pattern = number && text.replace(number, '{n}');
  return pattern && Object.hasOwn(WORDS, pattern) ? WORDS[pattern][place].replace('{n}', number) : text;
}
// Tanlangan tilda yozilgan so'zning o'zbekchasi: jadvalga doim o'zbekchasi tushadi.
export const uzbek = (text, choices) => choices.find(word => word === text || WORDS[word]?.includes(text)) ?? text;

export const weekday = date => DAYS[lang][date.getUTCDay()];
export const dayMonth = date => date.getUTCDate() + (lang === 'uz' ? '-' : ' ') + MONTHS[lang][date.getUTCMonth()];
export function dayName(date, daysLeft) {
  const near = { uz: ['bugun', 'ertaga'], ru: ['сегодня', 'завтра'], en: ['today', 'tomorrow'] }[lang][daysLeft];
  return near ?? (lang === 'en' ? weekday(date) : weekday(date).toLowerCase());
}

// Kod yozadigan matn: o'zbekchasi eslab qolinadi, til almashganda qaytadan yoziladi.
const written = new Map();
export function write(element, text) {
  written.set(element, text);
  element.textContent = t(text);
}

// Sahifadagi tayyor matnlar. Har birining o'zbekchasi birinchi marta ko'rilganda eslab qolinadi.
const texts = new WeakMap(), attributes = new WeakMap();
const NAMES = ['placeholder', 'aria-label', 'alt', 'content'];
function translate() {
  document.documentElement.lang = lang;
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === 3) {
      const parent = node.parentElement;
      if (!node.data.trim() || written.has(parent) || /^(SCRIPT|STYLE|TEXTAREA)$/.test(parent.tagName)) continue;
      if (!texts.has(node)) texts.set(node, node.data);
      const original = texts.get(node), key = original.trim(), text = original.replace(key, () => t(key));
      if (node.data !== text) node.data = text;
      continue;
    }
    for (const name of NAMES) {
      if (!node.hasAttribute(name)) continue;
      if (!attributes.has(node)) attributes.set(node, {});
      const saved = attributes.get(node);
      saved[name] ??= node.getAttribute(name);
      if (Object.hasOwn(WORDS, saved[name])) node.setAttribute(name, t(saved[name]));
    }
  }
  for (const [element, text] of written) {
    if (element.isConnected) element.textContent = t(text);
    else written.delete(element);
  }
  for (const button of choices) button.setAttribute('aria-pressed', String(button.value === lang));
  opener.querySelector('i').textContent = lang.toUpperCase();
}

// Yumaloq tugma: bosilganda uchta til chiqadi. Tanlansa, boshqa joy bosilsa yoki Esc bosilsa yopiladi.
function openMenu(open) {
  menu.hidden = !open;
  opener.setAttribute('aria-expanded', String(open));
}
opener.addEventListener('click', () => {
  openMenu(menu.hidden);
  if (!menu.hidden) menu.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
});
document.addEventListener('pointerdown', event => { if (!event.target.closest('.til')) openMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || menu.hidden) return;
  openMenu(false);
  opener.focus();
});
for (const button of choices) {
  button.addEventListener('click', () => {
    openMenu(false);
    opener.focus({ preventScroll: true });
    if (button.value === lang) return;
    lang = button.value;
    try { localStorage.setItem(SAVED, lang); } catch { /* faqat shu safar ishlaydi */ }
    translate();
    document.dispatchEvent(new Event('til')); // hisoblab yoziladigan joylar o'zini yangilaydi
  });
}
translate();
