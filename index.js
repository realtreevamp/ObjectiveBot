require("dotenv").config();
const { Bot, GrammyError, HttpError, InlineKeyboard } = require("grammy");

const token = process.env.BOT_TOKEN;

if (!token) {
  console.error("BOT_TOKEN не задан. Скопируйте .env.example в .env и укажите токен бота.");
  process.exit(1);
}

const bot = new Bot(token);

const mainMenu = new InlineKeyboard()
  .text("Сколько времени?", "time")
  .row()
  .text("Помощь", "help")
  .row()
  .text("О боте", "about");

bot.command("start", async (ctx) => {
  await ctx.reply(
    `Привет, ${ctx.from?.first_name || "друг"}! Я простой Telegram-бот.\nВыбери действие или отправь мне любое сообщение.`,
    { reply_markup: mainMenu },
  );
});

bot.command("help", async (ctx) => {
  await ctx.reply(
    [
      "Доступные команды:",
      "/start — главное меню",
      "/help — справка",
      "/time — текущее время",
      "/echo текст — повторить текст",
    ].join("\n"),
  );
});

bot.command("time", async (ctx) => {
  await ctx.reply(`Текущее время: ${new Date().toLocaleString("ru-RU")}`);
});

bot.command("echo", async (ctx) => {
  const text = ctx.match.trim();
  await ctx.reply(text || "Использование: /echo текст");
});

bot.callbackQuery("time", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply(`Текущее время: ${new Date().toLocaleString("ru-RU")}`);
});

bot.callbackQuery("help", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply(
    "Команды: /start, /help, /time и /echo текст.\nТакже можно просто написать боту любое сообщение.",
  );
});

bot.callbackQuery("about", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply("Я простой бот на Node.js и библиотеке Grammy.");
});

bot.on("message:text", async (ctx) => {
  await ctx.reply(`Вы сказали: ${ctx.message.text}`);
});

bot.catch((err) => {
  const context = err.ctx;
  console.error("Ошибка обработки обновления:", context?.update?.update_id);

  if (err.error instanceof GrammyError) {
    console.error("Ошибка Telegram API:", err.error.description);
  } else if (err.error instanceof HttpError) {
    console.error("Ошибка сети:", err.error);
  } else {
    console.error(err.error);
  }
});

bot.start({
  onStart: (botInfo) => {
    console.log(`Бот @${botInfo.username} запущен`);
  },
});
