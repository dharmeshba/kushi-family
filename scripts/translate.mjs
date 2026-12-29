// Drafts the app's text in five languages with Sarvam's own models. Everything uses Sarvam 105B, told to write
// as people speak. Hindi voice lines after the intro are written fresh from HINDI_NOTES, not translated, because
// translations of them sounded like English. Usage: node scripts/translate.mjs [lang...]
// Existing lines are kept, so corrections from native speakers survive a rerun.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const NAMES = { ta: "Tamil", hi: "Hindi", te: "Telugu", kn: "Kannada", ml: "Malayalam" };
const file = (l) => new URL(`../src/i18n/${l}.json`, import.meta.url);
const en = JSON.parse(readFileSync(file("en"), "utf8"));
// Clearer English for lines the translator misreads, such as "Play" read as playing a game
const CLEARER = {
  f_mine: "I choose these", f_solo: "I will use it by myself", f_goals_solo: "You can choose up to 5.", f_both: "both of you chose it", f_yours: "you chose it", f_hers: "{name} chose it", f_win: "{n} days or more without drinking", f_lose: "Fewer than {n} days without drinking",
  f_filling: "{a} out of {b}", f_all: "The whole family moved forward", f_all_money: "The whole family moved forward. {amount} goes in the jar.", f_yellow: "You talked about it. Your family walked forward with you.", f_red: "You moved one step forward. Your family is waiting for you.",
  f_put: "Keep {amount} as a promise for your first week", h_hard: "It is still difficult", h_five: "Help me for the next 5 minutes", h_serious: "Talk to a trained counsellor", h_call_b: "Calls her phone", f_no_back: "No one goes backwards.",
  f_note_child: "Add your child's voice too", f_rest: "Kept for later: {goals}",
  st_play: "Watch", st_again: "Watch again", family_title: "You're doing this for them.", st_case: "Kodaikanal trip, 3 days",
  v_welcome: "Welcome to Kushi Family. I am glad you are here. If you want to hear me in this language, we can begin now.",
  v_who: "Please choose. Are you the husband or the wife in this family?",
  v_wife_first: "You opened this first. Your husband needs to finish his part first. Then he will send you a link. Do you want to send him the app now?",
  v_look: "This small picture is you. Pick your clothes and skin colour. You can also add a moustache or glasses.",
  v_drinks: "What do you usually drink? And how much do you drink on a normal evening?",
  v_when: "When do you get the strongest urge to drink? At what time, or on which days?",
  v_why: "You want to stop drinking. For which person, or for which reason? You can pick more than one.",
  v_daughter_age: "How old is your daughter? You can slide the bar. Watch the girl grow up on the screen.",
  v_s3: "After three months, the saved money is enough for one thing. It could be the school fees of one child, for one year. Or painting two rooms.",
  v_s5: "After one year, the saved money is enough for one thing. It could be the cost of a scooter for the first year. Or a year of college fees. Or a little gold.",
  v_s6: "After ten years, the bottle shelf is empty, and the tree is full of fruit. The saved money could be a down payment on a home. It is not the full price of the home.",
  n_dry_week: "In one week, {n} days without drinking", one_more: "{n} days without drinking, one more than now", dry_days: "Days without drinking",
  dry_of: "{n} of {target} days without drinking", put_body: "In the next 28 days, try for {n} days without drinking.", put_win: "{n} days or more without drinking", put_lose: "Fewer than {n} days",
  goal_note: "On each usual drinking day that you don't drink, {amount} goes in the jar. At one such day a week, the jar is full in about {n} weeks.",
  badge_family: "One who builds the home", badge_health: "One who wakes up early and fresh", badge_work: "One with steady hands",
  cost_body: "That is about {n} evenings a month, and {amount} on each evening. In one year it comes to {year}.", cost_note: "Worked out from the numbers you told Meena.",
  payday: "Salary day", hold_answer: "Hold and answer", pick_many: "You can pick more than one.", stopped_fully: "Stopped fully", a_vow: "Swore to stop", never_talk: "The things you tell Meena", never_tried: "Not tried yet", avoided_friends: "Stayed away from friends", temple_vow: "Vow at a temple",
  other: "Some other drink", my_children: "My kids", family_next: "Meet Meena, your companion", money_home: "Money for the home", better_sleep: "Good sleep", never_health: "Your answers about your health", pay_loan: "Repaying a loan", fill_for: "What are you saving for?",
  a_week: "{amount} in a week", already: "What is already going well", hard_hour: "When you most want to drink", nothing_against: "There are no wrong answers here.",
  shake_note: "For some people, stopping suddenly is dangerous. If that's you, please see a doctor before you stop. No one else can see this answer.",
  hospital: "Please go to a hospital today if any of this is true:",
  hospital_body: "You stopped drinking, and now you shake, sweat, have fits, or see things that aren't there.",
};
const source = (k) => CLEARER[k] || en[k];
const SCRIPT = { ta: "Tamil", hi: "Devanagari", te: "Telugu", kn: "Kannada", ml: "Malayalam" };
// Every word is in the language's own script, apart from names and words people write in English
const inScript = (lang, t) => (t.replace(/\{\w+\}|UPI|ID|SMS|WhatsApp|Tele MANAS|Kushi Family|SIP/gi, "").match(/\p{L}/gu) ?? []).every((c) => new RegExp(`\\p{Script=${SCRIPT[lang]}}`, "u").test(c));
const vars = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();

// Everyday words to prefer when a line is spoken aloud
const SPOKEN = {
  hi: "respectful आप, never bookish words such as कृपया, सहायता, चयन, आयु. Use words like परिवार, भाषा, पति, पत्नी, उम्र, बेटा, बेटी, कपड़े, रंग, मूँछ, चश्मा, मदद, दोस्त",
  ta: "spoken verb endings such as பண்றேன், இருக்கு, பாருங்க, respectful நீங்க, never செந்தமிழ் such as வேண்டும், செய்கிறீர்கள். Use அவங்க for the wife and Meena, never அவள். Write Meena as மீனா. Use words like குடும்பம், மொழி, பையன், பொண்ணு, செடி, வீடு, வாரம், பணம்",
  te: "spoken verb forms such as చేస్తాను, ఉంది, చూడండి, respectful మీరు, never గ్రాంథికం. Use words like కుటుంబం, భాష, అబ్బాయి, అమ్మాయి, మొక్క, ఇల్లు, వారం, డబ్బు",
  kn: "spoken verb forms such as ಮಾಡ್ತೀನಿ, ಇದೆ, ನೋಡಿ, respectful ನೀವು, never ಗ್ರಾಂಥಿಕ. Use words like ಕುಟುಂಬ, ಭಾಷೆ, ಮಗ, ಮಗಳು, ಗಿಡ, ಮನೆ, ವಾರ, ದುಡ್ಡು, and ಗಂಡ for husband, never ಗಂಡಸು",
  ml: "spoken verb forms such as ചെയ്യാം, ഉണ്ട്, നോക്കൂ, respectful നിങ്ങൾ, never literary Malayalam. Use words like കുടുംബം, ഭാഷ, മോൻ, മോള്, ചെടി, വീട്, ആഴ്ച, പണം",
};
const spokenPrompt = (lang) => `Translate a phone app's voice lines into spoken ${NAMES[lang]}, in ${NAMES[lang]} script. The voice is Meena, a warm, calm woman friend, speaking to a married man in a small town. The app helps him drink less alcohol, for his family. She speaks v_wife, v_wife_first, v_f_goals_her, v_f_join and v_f_note to his wife.
Write it the way ${NAMES[lang]} people talk at home: ${SPOKEN[lang]}, wherever people have an ordinary word. Keep an English word only where people really say it at home, such as app, doctor, gift, school fees, link, written in ${NAMES[lang]} script.
Translate the meaning, not word by word, and keep each line short and natural to say aloud. Do not add or leave out anything. v_shake and v_doctor are health lines and must be exact and unmistakable. Write every word in ${NAMES[lang]} script, including Kushi Family and Meena. Return a JSON object with the same keys.`;

// What Meena says in each Hindi voice line after the intro. Lines without a note here are translated.
const HINDI_NOTES = {
  v_name: "What should I call you? Which city do you live in?",
  v_drinks: "What do you usually drink, and how much on an ordinary evening?",
  v_spend: "How much money goes each time you drink? On which days of the week do you usually drink?",
  v_when: "When do you feel like drinking the most?",
  v_why: "You want to stop drinking. Who, or what, are you doing it for? You can choose more than one.",
  v_tried: "Have you tried to drink less before? If it did not last, that is all right.",
  v_shake: "On a day you do not drink, do your hands shake? Or do you sweat a lot? Tell me truthfully. Only you can see this answer.",
  v_doctor: "Your body needs help to stop drinking safely. Do not stop suddenly on your own. See a doctor first. You can also call a counsellor (काउंसलर) right now, free of charge.",
  v_checkin: "How was today? Tell me just as it was.",
  v_talk: "I am here. What is going on this evening?",
  v_wife: "Hello, I am Meena. Your husband talks to me on evenings that are hard for him. You do not need to keep watch over him. Just hearing your voice helps him a lot.",
  v_wife_first: "You opened the app first. Your husband has to fill in his part first, then he will send you a link. Do you want to send him the app now?",
  v_family: "This is your family on the screen: you, your wife and the children. You are doing all this for them.",
  v_s0: "Today there is a small plant above, and a shelf full of bottles below. Watch what happens when you stop drinking.",
  v_s1: "In one week you save enough for any one of these: a good meal out, or a film, or a small gift for someone at home.",
  v_s2: "In one month you save enough for any one of these: your child's books, or painting one room, or starting to put away a little money every month in an SIP (एस आई पी).",
  v_s3: "In three months you save enough for any one of these: one child's school fees for a year, or painting two rooms.",
  v_s4: "In six months you save enough for a train trip with the whole family.",
  v_s5: "In one year you save enough for any one of these: the first year's cost of a scooter, or one year of college fees, or a little gold.",
  v_s6: "After ten years the shelf of bottles is empty and the tree is full and green. The money you saved can be the down payment (डाउन पेमेंट) on a house, not the full price of the house.",
  v_s7: "Now you see a house. One day your family could have a house like this. It starts with one evening. Shall we begin?",
  v_cost: "This is how much your drinking evenings cost in one month. See what else this money could become.",
  v_low: "The money saved so far is still small. It grows a little with every evening you do not drink.",
  v_badge: "This badge (बैज) is yours. Some things in your life are already going well. You have a good start.",
  v_goal: "Choose what you want to save for, and how many days a week you will not drink. A small start is fine.",
  v_put: "If you like, you can put down one hundred rupees for four weeks, as a promise to yourself. If you complete the number of days without drinking that you have set, you get the money back. If not, खुशी फैमिली keeps it. It is your choice.",
  v_invite: "Next, you can invite your wife to the app. She will see your good days, your bad days and the savings jar (जार). She will never see what you told me.",
  v_f_invite: "Here you can invite your wife. She will see your days and the jars (जार). She will never see what you tell me.",
  v_f_goals: "What do you want for your family? You can choose up to five things.",
  v_f_goals_her: "Now it is your turn. What do you want for the family? You can choose up to five things.",
  v_f_join: "Hello, I am Meena. Your husband is trying to drink less, and he wants you with him in this. You do not have to keep watch on him or stop him.",
  v_f_note: "Here you can record a voice message for your husband. On a hard evening he can listen to your voice.",
  v_f_map: "This is your family's map (मैप). The first jar (जार) is the nearest. On a day you would usually drink, if you do not, this jar fills a little more.",
  v_f_put: "You can put down one hundred rupees on your first week. If you reach your goal, you get it back. If not, खुशी फैमिली keeps it. After that the app costs ninety-nine rupees a month, and we will ask you before that starts.",
  v_f_thanks: "Thank you for telling the truth. Do you want to talk about it?",
  v_h_title: "I am here with you. What would help you right now?",
  v_h_done: "Five minutes are over. How do you feel now?",
};
const hindiPrompt = (intro) => `You are Meena (मीना), a warm, calm woman friend in a phone app that helps a married man in a small Indian town drink less, for his family. For each key you get an English note on what to say. "I" is you, Meena; "you" is the person listening. Write the line you would say aloud to that person in Hindi, as people speak at home in Indore or Lucknow. Think in Hindi; the notes are not text to translate.
The listener is the husband, except in v_wife, v_wife_first, v_f_goals_her, v_f_join and v_f_note, where it is his wife. You have already said these lines to him. Go on in the same voice: ${intro}
One to four short sentences that flow into each other. Respectful आप for him and for her, and respectful plural verbs when you talk about either of them. Feminine forms for yourself. Everyday words such as शराब, पीना, शाम, हफ़्ता, महीना, पैसे, बचत, घर, पेड़, पौधा, बोतल, मदद, पत्नी, पति, बच्चे. English only where everyone says it, such as ऐप, लिंक, डॉक्टर, स्क्रीन, स्कूल, फ़ीस, in Devanagari. No bookish words such as कृपया, सहायता, चयन, स्वास्थ्य, इच्छा, लक्ष्य, निवेश. Write numbers as words.
Never blame him. v_shake and v_doctor are about health, and v_put and v_f_put are about money: keep them exact and unmistakable. Say everything in the note and add nothing. Every word in Devanagari. Return a JSON object with the same keys.`;

async function ask(lang, batch, spoken) {
  const string = { type: "string" };
  const res = await fetch("https://api.sarvam.ai/v2/chat/completions", {
    method: "POST",
    headers: { "api-subscription-key": process.env.SARVAM_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({
      model: "sarvam-105b-conversations", temperature: spoken ? 0.4 : 0.3, max_tokens: 16000,
      messages: [
        { role: "system", content: spoken || `Translate the text of a phone app into ${NAMES[lang]}, in ${NAMES[lang]} script.
The app helps an Indian husband drink less alcohol, together with his wife. The tone is a warm, respectful friend.
Write what a person in a small city would really say at home${SPOKEN[lang] ? `: ${SPOKEN[lang]}` : ""}. Translate the meaning, not the words. No formal, literary or bookish words. English words people use anyway (UPI, WhatsApp, link, app, doctor) are fine; keep UPI, UPI ID, WhatsApp, Tele MANAS and Kushi Family in English letters. Everything else must be in ${NAMES[lang]} script.
Meaning of terms: "dry day" = a day he did not drink alcohol. "I stayed dry" = "I didn't drink today". "I drank" = he drank alcohol. "Green" and "red" are the colours of squares on a board. "Jar" = a savings jar for money. "Keep" with money = the money stays with that person. "Your evenings cost" = what his drinking evenings cost. "Daughter" = one girl child of his. "Goal" = what the family is saving for. "Knows his hard hour" = he knows when he feels like drinking. "Already going for you" = what already works in his favour. "Put ₹100 on yourself" = he pays a deposit as a promise to himself. "Hold to ..." = press and hold the button while speaking.
Who reads each line: the husband, except these keys, which the wife reads: join*, hear_him, jar_for, he_chose, suggest*, meena_is, keep_goal, your_upi, upi_why, our_board, day_*, others_count, he_left_message, hold_send_him, voice_sent, not_safe, sent_*, you_now_have, yes_received, not_yet, leave*, v_wife, push_green, push_sent, women_line*, wife_first*, f_goals_her, f_join*, f_note*, f_his_phone.
Use the respectful form for the reader and for the husband and the wife. Never call the wife with a disrespectful pronoun. Keep every line as short as the English. Buttons and choices are one to three short words. She/her about the wife is always the respectful pronoun. Use digits 0-9.
Copy every {placeholder} exactly as it is. {name} is a person's name: arrange the sentence so no suffix has to attach to it. {weekday} is the day of the week.
Meena is the voice companion, a woman.
The safety lines (shake_note, doctor_*, hospital*, emergency*, help_*) must be exact and unmistakable.
Return a JSON object with the same keys.` },
        { role: "user", content: JSON.stringify(batch) },
      ],
      response_format: { type: "json_schema", json_schema: { name: "t", strict: true, schema: { type: "object", properties: Object.fromEntries(Object.keys(batch).map((k) => [k, string])), required: Object.keys(batch), additionalProperties: false } } },
    }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return JSON.parse((await res.json()).choices[0].message.content);
}

async function run(lang) {
  const have = existsSync(file(lang)) ? JSON.parse(readFileSync(file(lang), "utf8")) : {};
  for (let round = 0; round < 4; round++) {
    const missing = Object.keys(en).filter((k) => !have[k]);
    const voice = missing.filter((k) => k.startsWith("v_"));
    const fresh = lang === "hi" ? voice.filter((k) => HINDI_NOTES[k]) : [];
    const intro = Object.keys(have).filter((k) => k.startsWith("v_") && !HINDI_NOTES[k]).map((k) => have[k]).join(" ");
    const fill = async (keys, spoken, text = source) => {
      const batch = Object.fromEntries(keys.map((k) => [k, text(k)]));
      try {
        for (const [k, v] of Object.entries(await ask(lang, batch, spoken)))
          if (k in batch && inScript(lang, v) && vars(v) === vars(en[k])) have[k] = v.trim();
      } catch (e) {
        console.error(lang, String(e).slice(0, 200));
      }
    };
    const batches = (keys, size) => Array.from({ length: Math.ceil(keys.length / size) }, (_, n) => keys.slice(n * size, (n + 1) * size));
    await Promise.all([
      ...batches(missing.filter((k) => !k.startsWith("v_")), 40).map((keys) => fill(keys, false)),
      ...batches(voice.filter((k) => !fresh.includes(k)), 12).map((keys) => fill(keys, spokenPrompt(lang))),
      ...batches(fresh, 13).map((keys) => fill(keys, hindiPrompt(intro), (k) => HINDI_NOTES[k])),
    ]);
  }
  writeFileSync(file(lang), JSON.stringify(Object.fromEntries(Object.keys(en).filter((k) => have[k]).map((k) => [k, have[k]])), null, 2) + "\n");
  console.log(lang, "missing:", Object.keys(en).filter((k) => !have[k]).join(" ") || "none");
}
const only = process.argv.slice(2);
// One language at a time, to stay under the rate limit
for (const l of Object.keys(NAMES)) if (!only.length || only.includes(l)) await run(l);
