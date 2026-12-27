// Drafts the app's text in five languages with Sarvam's own models. Hindi lines spoken aloud (v_*) use Mayura's
// casual style; the other languages use Sarvam 105B, told to write as people speak. All on-screen text uses
// Sarvam 105B, because Mayura breaks {placeholders}. Usage: node scripts/translate.mjs [lang...]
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
  ta: "spoken verb endings such as பண்றேன், இருக்கு, பாருங்க, respectful நீங்க, never செந்தமிழ் such as வேண்டும், செய்கிறீர்கள். Use அவங்க for the wife and Meena, never அவள். Write Meena as மீனா. Use words like குடும்பம், மொழி, பையன், பொண்ணு, செடி, வீடு, வாரம், பணம்",
  te: "spoken verb forms such as చేస్తాను, ఉంది, చూడండి, respectful మీరు, never గ్రాంథికం. Use words like కుటుంబం, భాష, అబ్బాయి, అమ్మాయి, మొక్క, ఇల్లు, వారం, డబ్బు",
  kn: "spoken verb forms such as ಮಾಡ್ತೀನಿ, ಇದೆ, ನೋಡಿ, respectful ನೀವು, never ಗ್ರಾಂಥಿಕ. Use words like ಕುಟುಂಬ, ಭಾಷೆ, ಮಗ, ಮಗಳು, ಗಿಡ, ಮನೆ, ವಾರ, ದುಡ್ಡು, and ಗಂಡ for husband, never ಗಂಡಸು",
  ml: "spoken verb forms such as ചെയ്യാം, ഉണ്ട്, നോക്കൂ, respectful നിങ്ങൾ, never literary Malayalam. Use words like കുടുംബം, ഭാഷ, മോൻ, മോള്, ചെടി, വീട്, ആഴ്ച, പണം",
};
const spokenPrompt = (lang) => `Translate a phone app's voice lines into spoken ${NAMES[lang]}, in ${NAMES[lang]} script. The voice is Meena, a warm, calm woman friend, speaking to a married man in a small town. The app helps him drink less alcohol, for his family. She speaks v_wife, v_wife_first, v_f_goals_her, v_f_join and v_f_note to his wife.
Write it the way ${NAMES[lang]} people talk at home: ${SPOKEN[lang]}, wherever people have an ordinary word. Keep an English word only where people really say it at home, such as app, doctor, gift, school fees, link, written in ${NAMES[lang]} script.
Translate the meaning, not word by word, and keep each line short and natural to say aloud. Do not add or leave out anything. v_shake and v_doctor are health lines and must be exact and unmistakable. Write every word in ${NAMES[lang]} script, including Kushi Family and Meena. Return a JSON object with the same keys.`;

async function ask(lang, batch, spoken) {
  const string = { type: "string" };
  const res = await fetch("https://api.sarvam.ai/v2/chat/completions", {
    method: "POST",
    headers: { "api-subscription-key": process.env.SARVAM_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({
      model: "sarvam-105b-conversations", temperature: spoken ? 0.4 : 0.3, max_tokens: 16000,
      messages: [
        { role: "system", content: spoken ? spokenPrompt(lang) : `Translate the text of a phone app into ${NAMES[lang]}, in ${NAMES[lang]} script.
The app helps an Indian husband drink less alcohol, together with his wife. The tone is a warm, respectful friend.
Write what a person in a small city would really say at home${SPOKEN[lang] ? `: ${SPOKEN[lang]}` : ""}. Translate the meaning, not the words. No formal, literary or bookish words. English words people use anyway (UPI, WhatsApp, link, app, doctor) are fine; keep UPI, UPI ID, WhatsApp, Tele MANAS and Kushi Family in English letters. Everything else must be in ${NAMES[lang]} script.
Meaning of terms: "dry day" = a day he did not drink alcohol. "I stayed dry" = "I didn't drink today". "I drank" = he drank alcohol. "Green" and "red" are the colours of squares on a board. "Jar" = a savings jar for money. "Keep" with money = the money stays with that person. "Your evenings cost" = what his drinking evenings cost. "Daughter" = one girl child of his. "Goal" = what the family is saving for. "Knows his hard hour" = he knows when he feels like drinking. "Already going for you" = what already works in his favour. "Put ₹100 on yourself" = he pays a deposit as a promise to himself. "Hold to ..." = press and hold the button while speaking.
Who reads each line: the husband, except these keys, which the wife reads: join*, hear_him, jar_for, he_chose, suggest*, meena_is, keep_goal, your_upi, upi_why, our_board, day_*, others_count, he_left_message, hold_send_him, voice_sent, not_safe, sent_*, you_now_have, yes_received, not_yet, leave*, v_wife, push_green, push_sent, women_line*, wife_first*, f_goals_her, f_join*, f_note*, f_his_phone.
Use the respectful form for the reader and for the husband and the wife. Never call the wife with a disrespectful pronoun. Keep every line as short as the English. Buttons and choices are one to three short words. She/her about the wife is always the respectful pronoun. Use digits 0-9.
Copy every {placeholder} exactly as it is. {name} is a person's name: arrange the sentence so no suffix has to attach to it. {weekday} is the day of the week.
Meena is the voice companion, a woman.
The safety lines (shake_note, doctor_*, hospital*, emergency*, help_*) must be exact and unmistakable.
Return a JSON object with the same keys.` },
        { role: "user", content: `Translate every value into ${NAMES[lang]}:\n${JSON.stringify(batch)}` },
      ],
      response_format: { type: "json_schema", json_schema: { name: "t", strict: true, schema: { type: "object", properties: Object.fromEntries(Object.keys(batch).map((k) => [k, string])), required: Object.keys(batch), additionalProperties: false } } },
    }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return JSON.parse((await res.json()).choices[0].message.content);
}

// Mayura's casual spoken style, written in the language's own script
async function speak(lang, text, tries = 6) {
  const res = await fetch("https://api.sarvam.ai/translate", {
    method: "POST",
    headers: { "api-subscription-key": process.env.SARVAM_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({ input: text, source_language_code: "en-IN", target_language_code: `${lang}-IN`, model: "mayura:v1", mode: "modern-colloquial", output_script: "spoken-form-in-native", speaker_gender: "Female" }),
  });
  if (res.status === 429 && tries) {
    await new Promise((r) => setTimeout(r, 15000));
    return speak(lang, text, tries - 1);
  }
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return (await res.json()).translated_text.trim();
}

async function run(lang) {
  const have = existsSync(file(lang)) ? JSON.parse(readFileSync(file(lang), "utf8")) : {};
  for (let round = 0; round < 4; round++) {
    const missing = Object.keys(en).filter((k) => !have[k]);
    const voice = missing.filter((k) => k.startsWith("v_"));
    if (lang === "hi")
      for (const k of voice) try { have[k] = await speak(lang, source(k)); } catch (e) { console.error(lang, k, String(e).slice(0, 200)); }
    const fill = async (keys, spoken) => {
      const batch = Object.fromEntries(keys.map((k) => [k, source(k)]));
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
      ...(lang === "hi" ? [] : batches(voice, 12).map((keys) => fill(keys, true))),
    ]);
  }
  writeFileSync(file(lang), JSON.stringify(Object.fromEntries(Object.keys(en).filter((k) => have[k]).map((k) => [k, have[k]])), null, 2) + "\n");
  console.log(lang, "missing:", Object.keys(en).filter((k) => !have[k]).join(" ") || "none");
}
const only = process.argv.slice(2);
// One language at a time, to stay under the rate limit
for (const l of Object.keys(NAMES)) if (!only.length || only.includes(l)) await run(l);
