/**
 * Приём запросов со страницы ideas.html (новая идея или правка факта): проверяет
 * секретный код, записывает запрос в эту таблицу и отправляет письмо владельцу.
 *
 * Код и почта хранятся в свойствах скрипта, а не здесь: файл лежит в открытом репозитории.
 * Чтобы задать или поменять их, откройте таблицу: меню «Идеи» → «Настроить».
 *
 * @OnlyCurrentDoc
 */
const SHEET = 'Идеи';
const HEADERS = ['Дата', 'Тип', 'Тема', 'Как сейчас на сайте', 'Что предлагает', 'Подробности', 'Статус', 'Номер', 'Ответ'];
const STATUS_COLUMN = 7;
const ID_COLUMN = 8;
// Статус в таблице → что видно на странице. Любой другой текст показывается как «получено».
// «Ответ»: для «на сайте» это раздел вида #dark-earth, для «не делаем» короткое объяснение.
const STATUSES = { 'в работе': 'making', 'на проверке': 'checking', 'на сайте': 'live', 'не делаем': 'no' };
const MAX_LIST = 50;
const MIN_CODE = 8;
const MAX_TEXT = 1500;
const MAX_IDEAS_PER_DAY = 30;
const MAX_WRONG_CODES = 20; // за 10 минут, на всех сразу: адрес отправителя Google не сообщает
const TEN_MINUTES = 10 * 60 * 1000;

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Идеи').addItem('Настроить', 'setup').addToUi();
}

function setup() {
  const ui = SpreadsheetApp.getUi();
  const answer = ui.prompt('Секретный код',
    'Придумайте код не короче ' + MIN_CODE + ' символов, например два слова и число. Большие и маленькие буквы не различаются.',
    ui.ButtonSet.OK_CANCEL);
  if (answer.getSelectedButton() !== ui.Button.OK) return;
  const code = normalizeCode(answer.getResponseText());
  if (code.length < MIN_CODE) {
    ui.alert('Код слишком короткий. Откройте «Настроить» ещё раз.');
    return;
  }
  const own = Session.getEffectiveUser().getEmail();
  const mail = ui.prompt('Куда присылать письма',
    'Впишите почту или оставьте поле пустым, тогда письма придут на ' + own + '.',
    ui.ButtonSet.OK_CANCEL);
  if (mail.getSelectedButton() !== ui.Button.OK) return;
  const email = mail.getResponseText().trim() || own;

  ideasSheet();
  MailApp.sendEmail(email, 'Проверка: идеи для сайта', 'Всё работает. Сюда будут приходить новые идеи и правки фактов.');
  PropertiesService.getScriptProperties().setProperties({ code: code, email: email });
  ui.alert('Готово! Проверочное письмо отправлено на ' + email + '.');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    return reply(handle(JSON.parse(e.postData.contents)));
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

function handle(request) {
  const props = PropertiesService.getScriptProperties();
  const code = props.getProperty('code');
  if (!code) return { ok: false, error: 'setup' };

  const period = String(Math.floor(Date.now() / TEN_MINUTES));
  if (countIn(props, 'wrong', period) >= MAX_WRONG_CODES) return { ok: false, error: 'locked' };
  if (normalizeCode(request.code) !== code) {
    addTo(props, 'wrong', period);
    return { ok: false, error: 'code' };
  }
  if (request.action === 'check') return { ok: true };
  if (request.action === 'list') return { ok: true, ideas: listIdeas() };

  const isFact = request.kind === 'fact';
  const topic = clean(request.topic);
  const before = isFact ? clean(request.before) : '';
  const text = clean(request.text);
  const details = clean(request.details);
  const id = clean(request.id).slice(0, 60);
  if (!topic || !id || (isFact && !text)) return { ok: false, error: 'empty' };

  const sheet = ideasSheet();
  const rows = sheet.getLastRow() - 1;
  // Повторная отправка после обрыва связи не создаёт вторую строку
  if (rows > 0 && sheet.getRange(2, ID_COLUMN, rows, 1).getValues().some(row => row[0] === id)) return { ok: true };

  const today = new Date().toISOString().slice(0, 10);
  if (countIn(props, 'ideas', today) >= MAX_IDEAS_PER_DAY) return { ok: false, error: 'limit' };

  // Апостроф заставляет таблицу хранить ввод как текст, а не как формулу
  const asText = value => value && "'" + value;
  sheet.appendRow([new Date(), isFact ? 'правка факта' : 'новая идея', asText(topic), asText(before),
    asText(text), asText(details), 'новое', asText(id)]);
  addTo(props, 'ideas', today);

  try {
    MailApp.sendEmail(props.getProperty('email'),
      (isFact ? 'Правка факта: ' : 'Новая идея: ') + topic.replace(/\s+/g, ' ').slice(0, 80),
      [(isFact ? 'Раздел: ' : 'Что будет, если… ') + topic,
        before && 'Сейчас на сайте: ' + before,
        text && (isFact ? 'Как должно быть: ' : 'Что, по-твоему, случится: ') + text,
        details && (isFact ? 'Откуда это известно: ' : 'Что должно двигаться: ') + details,
        'Все запросы: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()].filter(Boolean).join('\n\n'));
  } catch (err) {
    console.error(err);
    sheet.getRange(sheet.getLastRow(), STATUS_COLUMN).setValue('новое, письмо не ушло');
  }
  return { ok: true };
}

// Новые сверху
function listIdeas() {
  const sheet = ideasSheet();
  const last = sheet.getLastRow();
  if (last < 2) return [];
  const first = Math.max(2, last - MAX_LIST + 1);
  return sheet.getRange(first, 1, last - first + 1, HEADERS.length).getValues()
    .filter(row => row[2])
    .map(row => ({
      kind: row[1] === 'правка факта' ? 'fact' : 'idea',
      topic: String(row[2]),
      text: String(row[4]),
      status: STATUSES[String(row[STATUS_COLUMN - 1]).trim().toLowerCase()] || 'new',
      answer: String(row[8]).trim()
    }))
    .reverse();
}

function ideasSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET);
  if (!sheet) {
    sheet = book.insertSheet(SHEET, 0);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setColumnWidths(3, 4, 260);
    sheet.getRange('C:F').setWrap(true);
  }
  return sheet;
}

// Счётчик хранится как «период|число» и обнуляется, когда начинается новый период
function countIn(props, name, period) {
  const saved = (props.getProperty(name) || '').split('|');
  return saved[0] === period ? Number(saved[1]) : 0;
}
function addTo(props, name, period) {
  props.setProperty(name, period + '|' + (countIn(props, name, period) + 1));
}

function normalizeCode(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}
function clean(value) {
  return String(value || '').trim().slice(0, MAX_TEXT);
}
function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
