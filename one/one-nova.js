/* ============================================================================
 * ONE Nova — the live AI communicator
 * ----------------------------------------------------------------------------
 * Nova is the Academy's speaking coach, and she is LIVE: she talks, she
 * listens, she corrects mid-sentence, she models the better line back, and she
 * scores every turn against the same measures the rest of the Academy uses
 * (pace, fillers, hedges, sentence length, curiosity).
 *
 * How a session runs
 *   brief      Nova sets the scene, names the one skill this round is about
 *   exchange   a character speaks -> you answer -> Nova analyses what you said
 *              -> Nova coaches (one praise, one fix, a model line) -> back in
 *   curveball  one hard line you did not plan for, on purpose
 *   debrief    score, radar, the three things to fix, one line to reuse, XP
 *
 * Everything runs on the device (Web Speech for ears and voice, a rule-based
 * coaching engine for the brain). No provider is required for a session to
 * work, and if a model route IS reachable (ONE AI's language half, or the
 * IONOS relay behind it) Nova uses it for the open-ended half — see
 * ONE_NOVA.setProvider below. Nothing in a session is ever sent anywhere a
 * user did not ask for.
 * ========================================================================== */
(function () {
  'use strict';
  if (window.ONE_NOVA) return;

  const E = window.esc || function (s) { return String(s == null ? '' : s); };
  const $ = function (id) { return document.getElementById(id); };
  const ic = function (n, s, c, w) { return (window.ic || function () { return ''; })(n, s, c, w || 1.8); };
  const AC = function () { return window.ONE_ACADEMY || null; };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const SYNTH = window.speechSynthesis || null;
  const voiceOn = () => !!SYNTH;

  /* ------------------------------------------------------------ persistence */
  /* Practice history lives in the ACCOUNT now (ONE_STORE → user_prefs), so a
     learner's streak and best score follow them to any device. It is read
     lazily: this module is evaluated before the boot payload (which carries the
     account's prefs) has landed, so a load-time read could only ever see an
     empty object. */
  const LSKEY = 'oneNovaV1';
  var _store = null;
  function STORE_() {
    if (_store) return _store;
    var s = {};
    try { s = JSON.parse(ONE_STORE.getItem(LSKEY)) || {}; } catch (e) { s = {}; }
    s.sessions = s.sessions || [];        // { at, scenario, score, turns, wpm, fillers }
    s.habits = s.habits || {};            // issue key -> how many turns it appeared in
    s.best = s.best || 0;                 // best session score
    _store = s;
    return s;
  }
  function persist() {
    try {
      /* No isLoaded() gate: ONE_STORE merges two JSON objects (local fields win),
         so a session finished before the account's copy arrived is still saved
         and the account's other fields are preserved. */
      var s = STORE_();
      s.sessions = s.sessions.slice(-40);
      ONE_STORE.setItem(LSKEY, JSON.stringify(s));
    } catch (e) {}
  }
  /* The store lands a moment after this file runs — drop the memo the instant it
     does so every later read is the account's real history. */
  ONE_STORE.whenReady(function () { _store = null; });

  /* ============================================================== LANGUAGE ==
   * The word lists behind every correction. They are deliberately plain,
   * explainable English — a learner must be able to see WHY a line was flagged.
   * ======================================================================== */
  const FILLERS = ['um', 'uh', 'erm', 'hmm', 'like', 'basically', 'literally', 'actually', 'honestly', 'you know', 'i mean', 'right', 'okay so', 'so yeah'];
  const HEDGES = ['maybe', 'i think', 'i guess', 'probably', 'possibly', 'just', 'a bit', 'kind of', 'sort of', 'hopefully', 'i hope', 'if that is ok', 'if that\'s ok', 'i was wondering', 'i might'];
  /* Every alternative is a DROP-IN for the word it replaces: "a good thing"
     becomes "a clear detail", never "a clear the detail". An empty alternative
     means the word should simply go. */
  const WEAK = {
    'good': 'clear', 'nice': 'worthwhile', 'big': 'substantial', 'thing': 'detail',
    'stuff': 'work', 'a lot': 'a great deal', 'fine': 'solid', 'got': 'moved into',
    'very': '', 'really': '', 'amazing': 'notable', 'cool': 'useful', 'okay': 'fine'
  };
  const POWER_VERBS = ['led', 'built', 'shipped', 'launched', 'negotiated', 'fixed', 'taught', 'grew', 'saved', 'cut', 'ran', 'owned', 'designed', 'hired', 'trained', 'closed', 'delivered', 'rebuilt'];
  const OPEN_QUESTIONS = ['how did you get into', 'what do you do', 'how is your week going', 'what brought you here', 'what are you working on', 'how long have you been'];
  const NUMBER_RE = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|fifty|hundred|thousand|percent|%)\b/i;

  /* ======================================================= MANNER (attraction)
   * The half of attraction nobody teaches: the lines that end conversations.
   * These are checked ONLY in the social rooms — "you should" is ordinary
   * advice at work and a demand on a date, and a coach that cannot tell the
   * difference is not worth listening to. Each phrase carries the reason it
   * fails, because a rule you understand is a rule you keep.
   * ======================================================================== */
  const MANNER = [
    { key: 'pushy', why: 'that is pressure, not interest', phrases: [
      'send me a pic', 'send pics', 'send nudes', 'you owe me', 'why did you not reply', "why didn't you reply",
      'why are you ignoring me', 'answer me', 'come to my place', 'you are mine', 'dont ignore me', "don't ignore me",
      'text me back now', 'reply now', 'i know you saw it', 'do not play games', "don't play games"
    ] },
    { key: 'body', why: 'you complimented their body instead of their choice', phrases: [
      'you are so hot', "you're so hot", 'nice body', 'great body', 'nice legs', 'your body', 'so sexy',
      'damn girl', 'damn boy', "you're fine", 'you are fine', 'big bum', 'nice bum', 'what a body'
    ] },
    { key: 'demand', why: 'you told them what to do instead of asking', phrases: [
      'give me your number', 'send me your number', 'you have to', 'you must', 'i need you to',
      'you owe it to me', 'make time for me', 'i am taking you out', 'come with me now'
    ] }
  ];
  /* Chasing looks like punctuation before it looks like words: three question
     marks, five exclamation marks, or a demand for an answer right now. */
  const PRESSURE_RE = /(\?\s*){3,}|(!\s*){4,}|\b(asap|right now|immediately|this instant)\b/i;
  /* A line that leaves them an easy way to answer. This is what turns a
     compliment into a conversation, and it is measurable: a question, an
     opening for their opinion, or an offer they can accept in one word. */
  const EASY_IN_RE = /\b(what|how|where|when|which|who|why|would you|are you|do you|have you|your (favourite|favorite|best|take|opinion))\b/i;

  /* ================================================== LINES THAT ACTUALLY LAND
   * A working library, not a joke list. Every line is here because it gives the
   * other person something easy and true to answer, and every entry names the
   * version that fails — because the trap is the lesson.
   * ======================================================================== */
  const LINES_LIB = [
    { l: 'I had to come over — I am ' + 'not sure which is more interesting: your book or the fact you have ignored three messages to read it.', why: 'Playful, and it hands them something easy to answer.', trap: 'Any version that comments on the body instead of the choice.' },
    { l: 'You look like you know this place. What is the one thing I should order?', why: 'Gives them an easy job — advising you. Flattering without flattery.', trap: 'Asking a question you do not care about the answer to.' },
    { l: 'I am going to be brave for ten seconds: I am [your name]. What is your story?', why: 'Names the nerves out loud, so they stop being the elephant in the room.', trap: 'Apologising three times before you say your name.' },
    { l: 'You have been standing here as long as I have. Are you hiding from the queue too?', why: 'Shared situation — nothing invented, nothing to be embarrassed about.', trap: 'Inventing a reason to talk to them. They can always tell.' },
    { l: 'That is a strong opinion for someone who has not tried it.', why: 'Playful challenge. Invites a comeback instead of approval.', trap: 'Challenge about something they actually care about.' },
    { l: 'Straight to it: I would have regretted not saying hello. I am [your name].', why: 'Honest, calm, no pressure — they can take it or leave it.', trap: 'A speech. One sentence, then listen.' },
    { l: 'My friend bet me I would not come over. Either way I am buying your next drink with his money.', why: 'Removes the stakes and gives you both an easy exit after a minute.', trap: 'Making the joke do all the work and never asking anything real.' },
    { l: 'What is the best thing that happened to you this week?', why: 'A real question. Anyone can answer it in one line, and it goes somewhere.', trap: 'Interview mode — five questions in a row and no answer of your own.' },
    { l: 'I like your [jacket / playlist / mug] — what is the story behind it?', why: 'Compliments a choice they made, so it can never land as crude.', trap: 'Complimenting the body first. That is the whole difference.' },
    { l: 'I have two minutes before I have to go. What should I know about you?', why: 'Time-boxed courage: short, honest, and easy to say yes to.', trap: 'Using the two minutes as an excuse to be rude, then vanishing.' },
    { l: 'If I said I am terrible at this, would that make it easier or worse for you?', why: 'Self-aware, gives permission to be human, and invites their answer.', trap: 'Fishing for reassurance instead of talking to them.' },
    { l: 'You are the only person here who looks like they are enjoying the music. Am I wrong?', why: 'Notices their mood — interest in them as a person, not in their looks.', trap: 'Telling them how they feel instead of asking.' },
    { l: 'We met at [place] — you said you were going to try the thing you were scared of. How did it go?', why: 'Recall plus a call-back. This is the strongest message that exists, because it proves you listened.', trap: 'Sending it twice. One ask, then leave the ball with them.' },
    { l: 'No pressure at all — that conversation stuck with me. If you are up for a coffee this week, I am in.', why: 'One small ask with an easy no built into it.', trap: 'A paragraph, then "why are you ignoring me" three hours later.' }
  ];
  const LINES_TRAP = 'Body before brain. Telling them what to do. Asking three times. A paragraph where one line would do.';

  function words(text) { return String(text || '').trim().split(/\s+/).filter(Boolean); }
  /** Sentence split with no lookbehind (Safari before 16.4 has none). */
  function sentences(text) {
    return String(text || '')
      .replace(/([.!?])\s+/g, '$1\u0001')
      .split('\u0001')
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }
  function lower(text) { return String(text || '').toLowerCase(); }
  function countPhrase(text, phrase) {
    const t = ' ' + lower(text).replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
    const p = ' ' + phrase.replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
    let n = 0, i = 0;
    while ((i = t.indexOf(p, i)) !== -1) { n++; i += p.length; }
    return n;
  }
  function strip_phrase(text, phrase) {
    const re = new RegExp('\\b' + phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
    return String(text || '').replace(re, '').replace(/\s{2,}/g, ' ').replace(/\s+([,.!?])/g, '$1').trim();
  }
  function capitalise(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  /* ======================================================= SCENARIOS (11) ==
   * Each scenario is a real situation with a character who behaves, plus the
   * moves Nova looks for. `beats` are the character's planned lines; `probe`
   * lines keep the conversation alive when a beat does not fit.
   * ======================================================================== */
  const SCENARIOS = [
    {
      slug: 'kitchen', icon: 'profile', level: 1, stage: 'Stage 1 · Beginner',
      title: 'The office kitchen', place: 'Monday, 8:50am · someone you half-know',
      character: { name: 'Maya', role: 'colleague from another team' },
      goal: 'Open, warm up, hand the ball back once',
      beats: [
        'Morning! You are in early. Did the traffic get you too?',
        'I only came in this early because the coffee machine is finally fixed.',
        'So what is on your plate today — anything interesting, or is it one of those weeks?',
        'I have been meaning to ask: how is the new project going? I heard the deadline moved.'
      ],
      probes: ['Go on, tell me more.', 'What is the worst part of it?', 'And you? How are you finding it?'],
      look: 'warmer', curveball: 'I heard your team might be reorganised. Do you know anything about that?'
    },
    {
      slug: 'mixer', icon: 'people', level: 2, stage: 'Stage 2 · Improver',
      title: 'Networking mixer', place: 'Thursday evening · 60 people, one drink in your hand',
      character: { name: 'Daniel', role: 'founder of a small logistics company' },
      goal: 'Reach one clear offer and one follow-up inside the conversation',
      beats: [
        'I do not think we have met. I am Daniel — I run a small logistics company.',
        'Honestly, I came for the free wine. What about you, what brings you here?',
        'We are trying to fix our scheduling mess. It is eating two days a week, every week.',
        'Where does that usually go wrong for people? I am genuinely curious.'
      ],
      probes: ['That sounds relevant. Tell me how that works.', 'What would you do in my position?'],
      look: 'offers', curveball: 'So, could you actually help with that — or is that not your world?'
    },
    {
      slug: 'call', icon: 'video', level: 2, stage: 'Stage 2 · Improver',
      title: 'Video call warm-up', place: '9:00am call · the first ninety seconds before business',
      character: { name: 'Priya', role: 'client you have met twice' },
      goal: 'Warmth on camera: smile in the voice, use their name, ask one real question',
      beats: [
        'Hi! Good to see you again. How has your week been?',
        'Same here — we are in the middle of a big migration, so sleep is a luxury.',
        'Before we get into the agenda, how did the last release land with your team?',
        'One thing I want to flag: the timeline we agreed might need a small shift.'
      ],
      probes: ['Nice. Say more about that.', 'How is that landing with people around you?'],
      look: 'warmer', curveball: 'I might have to move our next session. Does that cause you a problem?'
    },
    {
      slug: 'interview', icon: 'building', level: 3, stage: 'Stage 3 · Advanced',
      title: 'Interview warm-up', place: 'Before the panel · the five minutes that set the tone',
      character: { name: 'Grace', role: 'hiring manager, warm but testing' },
      goal: 'Specifics: one number, one outcome, one sentence that lands',
      beats: [
        'Thanks for coming in. Before the panel arrives — tell me about yourself in two sentences.',
        'Good. Now: a project you are proud of, and what made it hard.',
        'What did it change, in numbers, for the business?',
        'And why this role, rather than the one you have now?'
      ],
      probes: ['Can you make that concrete for me?', 'What was your specific part in it?'],
      look: 'specifics', curveball: 'What would your last manager say is your weakest habit?'
    },
    {
      slug: 'sales', icon: 'globe', level: 3, stage: 'Stage 3 · Advanced',
      title: 'Cold opener', place: '10:15am · a procurement lead who has thirty seconds',
      character: { name: 'Tom', role: 'procurement lead, short on time' },
      goal: 'Open in one sentence with a fact, earn the next thirty seconds',
      beats: [
        'You have got about half a minute. What is this about?',
        'Right. And why would we move off what we already use?',
        'We tried something like that last year and it stalled. What makes this different?',
        'What would you need from us to prove it works before we commit?'
      ],
      probes: ['Keep going, but faster.', 'Numbers. What do we save?'],
      look: 'specifics', curveball: 'Honestly, the price feels high. Where is the money going?'
    },
    {
      slug: 'difficult', icon: 'warning', level: 3, stage: 'Stage 3 · Advanced',
      title: 'Difficult conversation', place: 'A Friday, one-to-one · a missed deadline',
      character: { name: 'Ana', role: 'teammate whose work landed late, twice' },
      goal: 'Impact first, no blame, one commitment with a date',
      beats: [
        'I think I know why you asked for this chat. Where do you want to start?',
        'I did flag that I was struggling. It is not like I did nothing.',
        'So what do you actually want to happen now?',
        'What if I need help next time — who do I go to?'
      ],
      probes: ['I am listening. What is the actual problem?', 'That feels a bit like a warning.'],
      look: 'composure', curveball: 'Are you saying I should not have taken the leave I took?'
    },
    {
      slug: 'recovery', icon: 'warning', level: 2, stage: 'Stage 2 · Improver',
      title: 'Recovering an awkward moment', place: 'A conference hallway · you have forgotten their name',
      character: { name: 'Jon', role: 'someone you met at the last event' },
      goal: 'Recover without apology theatre: name the blank, keep the momentum',
      beats: [
        'Hey! We met at the last one of these — you were telling me about the move.',
        'So, how did that go in the end?',
        'Do you keep in touch with anyone from the old place?',
        'Listen, I have to run in a second — what is the best way to reach you?'
      ],
      probes: ['And then what happened?', 'Do not worry about it — carry on, you were saying?'],
      look: 'composure', curveball: 'Sorry — your name has completely gone. Remind me?'
    },
    {
      slug: 'followup', icon: 'send', level: 2, stage: 'Stage 2 · Improver',
      title: 'The follow-up that gets a reply', place: 'Three days after meeting a recruiter',
      character: { name: 'Sofia', role: 'recruiter with eighty unread messages' },
      goal: 'Recall, value, one small ask with a time',
      beats: [
        'Hello — lots of messages here, remind me where we met?',
        'Got it. What was the role we discussed, in your words?',
        'I could put you forward for two things. Which one matters more to you?',
        'Send me one paragraph on why the first one, and a time for a short call.'
      ],
      probes: ['Make it easy for me — what do you want me to do next?'],
      look: 'offers', curveball: 'This is a lot of detail. Can you do it in one sentence?'
    },
    {
      slug: 'thirty', icon: 'ai', level: 1, stage: 'Stage 1 · Beginner',
      title: 'The thirty-second introduction', place: 'Elevator · a short ride, one chance',
      character: { name: 'Nina', role: 'director, curious and quick' },
      goal: 'Two sentences: what you do, one true detail, one question back',
      beats: [
        'You are in the data team, right? What do you actually do all day?',
        'That is not what I expected. Give me an example.',
        'And what does that change for the business?',
        'Interesting. Who should I talk to about it?'
      ],
      probes: ['Shorten it. One sentence.', 'What is the headline?'],
      look: 'specifics', curveball: 'You have ten seconds left. Pitch me.'
    },
    {
      slug: 'phone', icon: 'phone', level: 2, stage: 'Stage 2 · Improver',
      title: 'Voice-only call', place: 'No camera, no face — just your voice',
      character: { name: 'Ray', role: 'landlord, listens for confidence' },
      goal: 'Steady pace, finished endings, agreement with a date',
      beats: [
        'Hello? Yes, I got your message about the heating.',
        'The last person said the same thing and nothing happened. Why is this different?',
        'So what exactly are you asking me to do?',
        'When would you come and look at it?'
      ],
      probes: ['Slow down a second — I am writing this down.', 'Say that again, clearly.'],
      look: 'composure', curveball: 'I am not paying for that. What is your answer to that?'
    },
    {
      slug: 'dinner', icon: 'family', level: 1, stage: 'Stage 1 · Beginner',
      title: "Someone's dinner party", place: 'Saturday · people you have never met, nobody talking shop',
      character: { name: 'Lena', role: 'your host, keeps the table moving' },
      goal: 'Six minutes of small talk with no agenda at all',
      beats: [
        'Sit anywhere — how do you know the others here, or are you a plus-one?',
        'We were just arguing about the best way to spend a free Saturday. What do you think?',
        'Someone said you travelled recently. Where did you go?',
        'What is one thing you would happily never do again?'
      ],
      probes: ['Oh, tell me more about that.', 'What do you mean by that?'],
      look: 'warmer', curveball: 'I am going to put you on the spot: say something funny about yourself.'
    },
    {
      slug: 'spark', icon: 'people', level: 1, stage: 'Stage 1 · Beginner', social: true,
      title: 'The approach — someone you noticed', place: 'A cafe, Saturday · they are alone, reading',
      character: { name: 'Amara', role: 'a stranger you have decided to speak to' },
      goal: 'Open with something true about the moment, then hand it straight to them',
      beats: [
        'Oh — hi. Sorry, do we know each other, or are you about to say something else?',
        'Right. That is a better opening than the last three I have had this week, so you have my attention.',
        'So tell me — what made you pick me out of this entire room?',
        'And what are you doing for the rest of your day, or is that a dangerous question?'
      ],
      probes: ['Mm. Go on.', 'And what made you say that?', 'So what do you do when you are not here?'],
      look: 'warmer', curveball: 'Just so we are clear — are you talking to me for a reason, or are you just being friendly?'
    },
    {
      slug: 'lines', icon: 'ai', level: 2, stage: 'Stage 2 · Improver', social: true,
      title: 'Pickup lines that actually land', place: 'A party, loud room · one line, one chance',
      character: { name: 'Sam', role: 'someone who has heard every line there is tonight' },
      goal: 'One line with no pressure in it — and something easy for them to answer',
      beats: [
        'Go on then — what is your line? I have heard them all tonight, so surprise me.',
        'That was better than the last three. Why did you choose that one to say to me?',
        'Okay, you have my attention for one more. What else have you got?',
        'So what happens now — do you ask me something, or do you tell me something?'
      ],
      probes: ['Say that line again, exactly as you said it.', 'What were you hoping I would say back?'],
      look: 'offers', curveball: 'Someone used almost that exact line on me an hour ago. What do you say to that?'
    },
    {
      slug: 'dm', icon: 'send', level: 2, stage: 'Stage 2 · Improver', social: true,
      title: 'The message that gets a reply', place: 'Two days later · a thread that could go either way',
      character: { name: 'Nadia', role: 'eighty unread messages, remembers you vaguely' },
      goal: 'Remind them, give one hook, ask one easy question — no pressure',
      beats: [
        'Hi — sorry, remind me where we met?',
        'Okay, I remember now. What have you been up to since?',
        'Honestly, everyone opens with the same message. What made you choose that one?',
        'I am terrible at replying. What is the one thing you actually want to know?'
      ],
      probes: ['Make it easy for me to answer.', 'And what should I say back to that?'],
      look: 'offers', curveball: 'I am not looking for anything serious. Does that change what you wanted to say?'
    },
    {
      slug: 'signals', icon: 'warning', level: 3, stage: 'Stage 3 · Advanced', social: true,
      title: 'Greens, ambers and nos', place: 'Ten minutes in · you have to decide whether to ask',
      character: { name: 'Zara', role: 'interested, and deciding whether you are safe' },
      goal: 'Read the signal, say what you want in one sentence, take any answer well',
      beats: [
        'You have been looking at me like you are about to say something. Say it.',
        'I am listening. But I do not want the whole speech.',
        'That is a fair thing to ask. What would it look like if I said yes?',
        'And if I said no right now — what then?'
      ],
      probes: ['And what if I am not sure yet?', 'Say the honest version.'],
      look: 'composure', curveball: 'Your friend said something about you earlier. Should I believe it?'
    }
  ];

  /* =============================================================== ANALYSIS ==
   * The measurement half of the coach. Everything it reports is derived from
   * the transcript the learner actually produced.
   * ======================================================================== */
  function analyze(text, seconds, sc) {
    const t = String(text || '').trim();
    /* Manner is only policed where manner IS the subject: the attraction rooms.
       At work "you should" is ordinary advice; on a date it is an instruction,
       and a coach that cannot tell those apart is not worth listening to. */
    const social = !!(sc && sc.social);
    const w = words(t);
    const sents = sentences(t);
    const A = {
      text: t, words: w.length, sentences: sents.length,
      seconds: Math.max(1, Math.round(seconds || 0)),
      fillers: [], hedges: [], weak: [], long: [], repeats: [],
      questions: 0, numbers: 0, power: [], firstPerson: 0
    };
    A.wpm = Math.round(A.words * 60 / A.seconds);
    FILLERS.forEach(function (f) { const n = countPhrase(t, f); if (n) A.fillers.push({ word: f, n: n }); });
    HEDGES.forEach(function (h) { const n = countPhrase(t, h); if (n) A.hedges.push({ word: h, n: n }); });
    Object.keys(WEAK).forEach(function (k) { const n = countPhrase(t, k); if (n && WEAK[k]) A.weak.push({ word: k, alt: WEAK[k], n: n }); });
    POWER_VERBS.forEach(function (v) { if (countPhrase(t, v)) A.power.push(v); });
    sents.forEach(function (s) { const n = words(s).length; if (n > 28) A.long.push({ text: s, words: n }); });
    A.questions = (t.match(/\?/g) || []).length + OPEN_QUESTIONS.filter(function (q) { return lower(t).indexOf(q) !== -1; }).length;
    A.numbers = (t.match(NUMBER_RE) || []).length;
    A.firstPerson = countPhrase(t, 'i') + countPhrase(t, 'my') + countPhrase(t, 'me');
    /* Repeated content words: the same adjective twice in one short answer is
       the cheapest upgrade available, so it is worth naming. */
    const seen = {};
    w.forEach(function (x) {
      const k = lower(x).replace(/[^a-z]/g, '');
      if (k.length < 5) return;
      if (['about', 'really', 'actually', 'because', 'would', 'could', 'there', 'their', 'which'].indexOf(k) !== -1) return;
      seen[k] = (seen[k] || 0) + 1;
    });
    Object.keys(seen).forEach(function (k) { if (seen[k] > 1) A.repeats.push({ word: k, n: seen[k] }); });

    const fillerN = A.fillers.reduce(function (n, f) { return n + f.n; }, 0);
    const hedgeN = A.hedges.reduce(function (n, h) { return n + h.n; }, 0);
    A.fillerN = fillerN; A.hedgeN = hedgeN;

    /* ---- the four live measures, 0..100, each with a plain-English reason -- */
    let pace = 100;
    if (A.wpm > 175) pace = Math.max(35, 100 - (A.wpm - 175));
    else if (A.wpm < 105) pace = Math.max(40, 100 - (105 - A.wpm));
    const clarity = Math.max(20, 100 - fillerN * 9 - hedgeN * 7 - A.long.length * 6);
    const engagement = Math.max(15, Math.min(100, 40 + A.questions * 18 + (A.words > 25 ? 12 : 0) + A.power.length * 8));
    const specificity = Math.max(15, Math.min(100, 30 + A.numbers * 16 + (A.words > 40 ? 10 : 0)));
    const warmth = Math.max(20, Math.min(100, 50 + (/\byou\b/i.test(t) ? 15 : 0) + (A.questions ? 12 : 0) + (A.words > 18 ? 10 : 0) - (A.firstPerson > A.words / 3 ? 12 : 0)));

    /* ---- manner: what not to say, and why it fails --------------------- */
    A.manner = [];
    if (social) {
      MANNER.forEach(function (m) {
        const hits = m.phrases.filter(function (p) { return countPhrase(t, p); });
        if (hits.length) A.manner.push({ key: m.key, why: m.why, hits: hits });
      });
      if (PRESSURE_RE.test(t)) A.manner.push({ key: 'pressure', why: 'that reads as chasing, not interest', hits: [] });
    }
    const mannerPenalty = A.manner.reduce(function (n, m) { return n + (m.key === 'pressure' ? 15 : 35); }, 0);
    /* Respect leads in a social room and is left out everywhere else: a line
       with no pressure in it that still says what you actually want. */
    /* A line with pressure in it can never read as respectful, whatever else it
       does well — so the manner ceiling applies after the arithmetic, not
       instead of it. */
    const mannerCap = A.manner.length ? 70 : 100;
    const respect = social ? Math.max(10, Math.min(mannerCap, 100 - mannerPenalty + (/\b(would you|no pressure|if you (want|would like)|up for|whenever you|either way)\b/i.test(t) ? 6 : 0))) : 0;
    /* Easy to answer is the difference between a compliment and a conversation:
       a question, or an opening for their opinion or their story. */
    const ease = social ? Math.max(15, Math.min(100, 30 + (A.questions ? 34 : 0) + (EASY_IN_RE.test(t) ? 24 : 0) + (A.words > 14 ? 12 : 0) - (mannerPenalty ? 14 : 0))) : 0;
    A.metrics = { pace: pace, clarity: clarity, engagement: engagement, specificity: specificity, warmth: warmth, respect: respect, ease: ease };
    A.score = social
      ? Math.round(clarity * 0.26 + engagement * 0.2 + pace * 0.16 + warmth * 0.13 + specificity * 0.07 + respect * 0.12 + ease * 0.06)
      : Math.round((clarity * 0.3 + engagement * 0.25 + pace * 0.2 + warmth * 0.15 + specificity * 0.1));

    /* ---- the single most important fix, and the model line for it --------- */
    A.issues = [];
    /* A manner fault outranks a filler every time: "um" is a habit, pressure is
       the thing that ends the conversation before it starts. */
    A.manner.forEach(function (m) {
      A.issues.push({
        key: m.key,
        weight: m.key === 'pressure' ? 8 : 10,
        label: { pushy: 'pressure in the line', body: 'a compliment about the body', demand: 'telling them what to do', pressure: 'chasing' }[m.key] || m.key,
        detail: m.hits.length ? m.hits.map(function (h) { return '"' + h + '"'; }).join(', ') : 'the line pushes for an answer'
      });
    });
    if (fillerN >= 2) A.issues.push({ key: 'fillers', weight: fillerN * 3, label: 'filler words', detail: A.fillers.map(function (f) { return '"' + f.word + '"'; }).join(', ') });
    if (hedgeN >= 2) A.issues.push({ key: 'hedges', weight: hedgeN * 2.5, label: 'hedging', detail: A.hedges.map(function (h) { return '"' + h.word + '"'; }).join(', ') });
    if (A.long.length) A.issues.push({ key: 'long', weight: A.long.length * 3, label: 'sentences that ran long', detail: A.long.length + ' over 28 words' });
    if (A.questions === 0 && A.words > 12) A.issues.push({ key: 'noquestion', weight: 4, label: 'no question back', detail: 'you never handed the ball back' });
    if (A.words < 12) A.issues.push({ key: 'short', weight: 5, label: 'a one-line answer', detail: 'a dead end for the other person' });
    if (A.numbers === 0 && A.words >= 18) A.issues.push({ key: 'vague', weight: 3, label: 'no number', detail: 'nothing concrete for them to hold' });
    if (A.weak.length) A.issues.push({ key: 'weak', weight: A.weak.length * 2, label: 'soft words', detail: A.weak.map(function (x) { return '"' + x.word + '"'; }).join(', ') });
    if (A.repeats.length) A.issues.push({ key: 'repeat', weight: 2, label: 'the same word twice', detail: A.repeats.map(function (r) { return '"' + r.word + '" ×' + r.n; }).join(', ') });
    if (A.wpm > 178) A.issues.push({ key: 'fast', weight: 4, label: 'pace too fast', detail: A.wpm + ' wpm' });
    if (A.wpm < 100 && A.words > 20) A.issues.push({ key: 'slow', weight: 2, label: 'pace too slow', detail: A.wpm + ' wpm' });
    A.issues.sort(function (a, b) { return b.weight - a.weight; });
    A.top = A.issues[0] || null;
    /* When the correction cannot be quoted (a gutted sentence, or a fault that
       needs the learner's own facts) Nova gives an instruction instead of a
       fake line. "Add a number" can never be modelled for someone — they have
       to say their own. */
    const RETRY = {
      hedges: 'Say the decision first, then the reason — "We should move it. Here is why."',
      long: 'Say that again as two sentences. One idea in each.',
      vague: 'Say that again with one number in it: how many, how much, or how long.',
      repeat: 'Say it again and swap the repeated word for a different one.',
      fast: 'Say the same thing again, slower — land the endings of the words.',
      slow: 'Say it again with a little more energy in it.',
      weak: 'Say it again with the specific word where the soft one was.',
      pushy: 'Say it again with nothing demanded in it. Interest, then space: "I liked talking to you. No pressure either way."',
      body: 'Compliment a choice, never the body: "That jacket is a decision — I like it."',
      demand: 'Drop the "give me". Say what you want and let them decide: "I would like to see you again — coffee this week?"',
      pressure: 'One ask, once. Then leave the ball with them, and mean it.'
    };
    /* The most important fault that Nova can actually ask for — a turn can be
       flagged for a dead end AND no numbers, and the number is the one the
       learner must supply themselves. */
    A.retry = ''; A.retryKey = '';
    for (let i = 0; i < A.issues.length && !A.retry; i++) {
      A.retry = RETRY[A.issues[i].key] || '';
      if (A.retry) A.retryKey = A.issues[i].key;
    }
    A.good = [];
    if (A.questions) A.good.push('you handed the ball back with a question');
    if (A.numbers) A.good.push('you gave them something concrete');
    if (A.power.length) A.good.push('strong verbs: ' + A.power.slice(0, 3).join(', '));
    if (A.metrics.pace >= 80) A.good.push('your pace sat in a natural range');
    if (!A.fillers.length) A.good.push('not a single filler');
    if (social && !A.manner.length) A.good.push('nothing in that line pushed them');
    if (social && EASY_IN_RE.test(t)) A.good.push('you left them an easy way to answer');
    if (social && /\b(no pressure|either way|whenever you|if you want)\b/i.test(t)) A.good.push('you gave them room to say no, which is what makes a yes real');
    A.model = modelLine(A);
    return A;
  }

  /** Push a stripped sentence back into readable shape: no doubled commas,
   *  no empty fragments left where a filler used to be. */
  function tidy(s) {
    return String(s)
      .replace(/\s*,\s*,+/g, ', ')
      .replace(/\s*,\s*(?=[.!?]|$)/g, '')
      .replace(/^\.\s*/, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([,.!?])/g, '$1')
      .replace(/^\s*[,;]\s*/, '')
      .trim();
  }

  /** The corrected version of what they said — the line Nova reads back.
   *  It only ever removes THE fault this turn is about, and if the correction
   *  leaves a wreck (stripping hedges can gut a sentence) it returns nothing
   *  rather than quoting a mangled line back at the learner — the retry
   *  instruction in A.retry is used instead. */
  function modelLine(A) {
    if (!A || !A.text) return '';
    let t = String(A.text);
    A.fillers.forEach(function (f) { t = strip_phrase(t, f.word); });
    if (A.top && A.top.key === 'hedges') A.hedges.forEach(function (h) { t = strip_phrase(t, h.word); });
    if (A.top && A.top.key === 'weak') {
      A.weak.forEach(function (w) {
        if (!w.alt) { t = strip_phrase(t, w.word); return; }
        t = t.replace(new RegExp('\\b' + w.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'), w.alt);
      });
    }
    t = tidy(t);
    if (A.top && A.top.key === 'long' && A.long[0]) {
      const long = tidy(A.long[0].text);
      const parts = long.split(/,\s*|\s+and\s+|\s+because\s+/i).map(function (p) { return tidy(p); }).filter(function (p) { return words(p).length > 3; });
      if (parts.length > 1) {
        const rest = tidy(t.replace(long, parts[0]));
        t = parts[0] + '. ' + capitalise(parts.slice(1).join(', ')) + '.' + (rest && rest !== parts[0] ? ' ' + rest : '');
      }
    }
    if (A.top && (A.top.key === 'short' || A.top.key === 'noquestion')) {
      const core = capitalise(t.replace(/[.!?]+$/, ''));
      t = core + '. What about you — how is your week going?';
    }
    /* Quality gate: a "say it like this" line must be worth saying out loud. */
    const kept = words(t).length, had = words(A.text).length;
    if (kept < Math.max(4, Math.round(had * 0.45))) return '';
    if (!/[.!?]$/.test(t)) t += '.';
    return capitalise(t);
  }

  /* ============================================== THE COACHING RESPONSES ==
   * What Nova actually says. Short, specific, and always in this order:
   * what worked, what to change, the better line, then back to the room.
   * ======================================================================== */
  function coachLines(A, ctx) {
    const out = [];
    const praise = A.good.length ? A.good[Math.floor(Math.random() * A.good.length)] : null;
    if (praise) out.push('Good — ' + praise + '.');
    if (!A.top) {
      out.push('That was clean. Nothing to fix on that one.');
    } else {
      const top = A.top;
      const why = {
        fillers: 'Fillers buy you a second and cost you the room. Silence does the same job and keeps the authority.',
        hedges: 'Hedging makes a decision sound like a hope. Say the decision, then the reason.',
        long: 'One idea per sentence. Long sentences are where listeners leave.',
        noquestion: 'You answered and stopped. Hand it back and the conversation keeps going without you carrying it.',
        short: 'That answered the question and closed the door. Give one detail and one question back.',
        vague: 'Add one number. Numbers are what people remember and repeat for you.',
        weak: 'Soft words make good work sound ordinary. Trade them for the specific one.',
        repeat: 'You leaned on the same word twice. Swap the second one — variety is what sounds fluent.',
        fast: 'That was ' + A.wpm + ' words a minute. Anything above 180 loses the listener; land the endings.',
        slow: 'That was ' + A.wpm + ' words a minute. A little more pace keeps the energy up.',
        pushy: 'Pressure is the opposite of attraction. Someone who feels pushed has to defend themselves instead of liking you — interest plus space is the whole technique.',
        body: 'Complimenting the body tells them that is all you noticed. Compliment a choice — what they picked, made or said — and it can never land as crude.',
        demand: 'You gave an instruction. An instruction turns their answer into a test of obedience. Say what you want, then let them choose.',
        pressure: 'Chasing reads as scarcity. One ask, once — if they want it, they already know how to find you.'
      }[top.key] || 'Tighten that line.';
      out.push('Your one fix is ' + top.label + ' — ' + why);
    }
    const model = A.model && lower(A.model) !== lower(A.text) ? A.model : '';
    if (model) out.push('Say it like this: ' + model);
    /* A second ask, but only when it is a DIFFERENT fault from the one the
       model line just fixed — a turn can be a dead end and have no number in
       it, and the number is the thing the learner has to supply themselves. */
    if (A.retry && (!model || A.retryKey !== (A.top && A.top.key))) out.push(A.retry);
    if (ctx && ctx.phase === 'warm' && A.words > 14 && !A.retry) out.push('Now hold that shape for the rest of the session.');
    return out;
  }

  /** What Nova says before the first exchange. */
  function briefLines(sc, me) {
    const lv = (me && me.level) || 1;
    return [
      'Nova here. I am your speaking coach, and this is live — I listen, I correct, we go again.',
      'Today: ' + sc.title + '. ' + sc.place + '.',
      'You are talking to ' + sc.character.name + ', ' + sc.character.role + '.',
      'Your one job this round: ' + sc.goal + '.',
      lv >= 4 ? 'I will be hard on the details today. Start when you are ready.' : 'Take your time. When you are ready, just start talking.'
    ];
  }

  /** A continuation line from the character when a planned beat is used up. */
  function characterLine(beat, sc, turn) {
    if (beat) return beat;
    const pool = (sc.probes || []).concat([
      'Mm. And then what?',
      'What did that change for you?',
      'Interesting — say more.',
      'How did that feel at the time?'
    ]);
    return pool[turn % pool.length];
  }

  /** Nova's reaction when the user freezes: a way back in, never a judgement. */
  function rescueLine(sc) {
    const pool = [
      'Take a breath. Answer in one sentence, and add one question back.',
      'Start with the smallest true thing: what is on your mind right now?',
      'If it helps, begin with "The honest answer is" and finish the sentence.'
    ];
    return pool[Math.floor(Math.random() * pool.length)] + ' ' + sc.character.name + ' is still listening.';
  }

  /* ================================================================== VOICE ==
   * Ears and mouth. Both degrade honestly: no recognition means typing, no
   * synthesis means subtitles.
   * ======================================================================== */
  const VOICE = {
    on: true, rate: 1, pitch: 1, name: null, ready: false,
    list: [],
    load: function () {
      if (!SYNTH) return;
      try {
        VOICE.list = SYNTH.getVoices() || [];
        if (VOICE.list.length) VOICE.ready = true;
      } catch (e) {}
    },
    pick: function (gender) {
      if (!VOICE.list.length) return null;
      const en = VOICE.list.filter(function (v) { return /^en[-_]/i.test(v.lang || '') || /english/i.test(v.name || ''); });
      const pool = en.length ? en : VOICE.list;
      const female = pool.filter(function (v) { return /female|serena|samantha|karen|moira|tessa|fiona|zira|aria|jenny|emma|amelie/i.test(v.name || ''); });
      const male = pool.filter(function (v) { return /male|daniel|alex|fred|oliver|thomas|guy|george|ryan|arthur|brian/i.test(v.name || ''); });
      const wanted = gender === 'f' ? (female.length ? female : pool) : (male.length ? male : pool);
      if (VOICE.name) { const keep = pool.filter(function (v) { return v.name === VOICE.name; })[0]; if (keep) return keep; }
      return wanted[0] || pool[0] || null;
    },
    say: function (text, gender, opts) {
      return new Promise(function (resolve) {
        if (!text) return resolve();
        if (!SYNTH || !VOICE.on) return resolve();
        opts = opts || {};
        try { SYNTH.cancel(); } catch (e) {}
        const u = new SpeechSynthesisUtterance(text.replace(/[""]/g, ''));
        const phoneVoice = VOICE.pick(gender);
        if (phoneVoice) u.voice = phoneVoice;
        u.rate = opts.rate || VOICE.rate;
        u.pitch = opts.pitch || (gender === 'f' ? 1.06 : 0.95);
        u.volume = 1;
        let done = false;
        const finish = function () { if (!done) { done = true; FACE.talk(false); FACE.look('you'); resolve(); } };
        /* The mouth starts with the voice and stops with it, because both are
           driven by the same engine — they cannot drift apart. */
        u.onstart = function () { FACE.talk(true); };
        u.onboundary = function () { FACE.talk(true); };
        u.onend = finish;
        u.onerror = finish;
        SPEECH.current = u;
        try { SYNTH.speak(u); FACE.talk(true); } catch (e) { finish(); }
        /* Belt and braces: some engines never fire onend. */
        const ms = Math.min(24000, 900 + text.length * 62 / Math.max(0.6, u.rate));
        setTimeout(function () { if (!done && (!SPEECH.current || SPEECH.current === u) && !(SYNTH && SYNTH.speaking)) finish(); }, ms);
      });
    },
    hush: function () { try { if (SYNTH) SYNTH.cancel(); } catch (e) {} SPEECH.current = null; FACE.talk(false); }
  };
  const SPEECH = { current: null, pending: '' };

  if (SYNTH) {
    VOICE.load();
    try { SYNTH.onvoiceschanged = function () { VOICE.load(); paintVoicePicker(); }; } catch (e) {}
  }

  /* ============================================================ SESSION ==
   * One live session: the state machine, the transcript, the score, the report.
   * ======================================================================== */
  let S = null;
  function freshSession(scenario, me) {
    return {
      sc: scenario, me: me || {}, mode: 'idle',     // idle | live | ended
      phase: 'warm',                                   // warm | rounds | curveball | debrief
      turn: 0, beat: 0, started: 0,
      msgs: [], turns: [], fillers: 0, hedges: 0, words: 0, wpm: 0,
      listening: false, speaking: false, typed: [],
      history: []                                       // for a model provider
    };
  }

  const ROUNDS = 4;

  function scenarioBy(slug) {
    for (let i = 0; i < SCENARIOS.length; i++) if (SCENARIOS[i].slug === slug) return SCENARIOS[i];
    return SCENARIOS[0];
  }

  /* -------------------------------------------------------------- STYLES */
  function ensureStyles() {
    if ($('oneNovaStyles')) return;
    const s = document.createElement('style');
    s.id = 'oneNovaStyles';
    s.textContent = [
      '.nv-stage{position:fixed;inset:0;z-index:10040;background:var(--bg);overflow-y:auto;overscroll-behavior:contain}',
      '.nv-wrap{max-width:1120px;margin:0 auto;padding:14px 16px calc(28px + env(safe-area-inset-bottom))}',
      '.nv-bar{display:flex;align-items:center;gap:10px;margin-bottom:12px}',
      '.nv-bar h3{margin:0;font-size:15px;font-weight:900;letter-spacing:-.3px}',
      '.nv-bar small{display:block;font-size:10.5px;color:var(--text3);font-weight:700}',
      '.nv-x{width:38px;height:38px;border-radius:50%;border:none;background:var(--bg3);color:var(--text);cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0}',
      '.nv-live{display:inline-flex;align-items:center;gap:6px;font-size:9.5px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;color:#fff;background:linear-gradient(135deg,#E21836,#B0102A);padding:5px 11px;border-radius:100px}',
      '.nv-hero{position:relative;overflow:hidden;border-radius:22px;padding:20px;background:linear-gradient(135deg,#0A50B4 0%,#6C5CE7 58%,#22D3EE 100%);color:#fff;margin-bottom:14px}',
      '.nv-hero h2{margin:10px 0 6px;font-size:clamp(20px,3.6vw,30px);font-weight:900;letter-spacing:-.8px;line-height:1.08}',
      '.nv-hero p{margin:0;font-size:13px;line-height:1.6;color:rgba(255,255,255,.93);max-width:640px}',
      '.nv-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:14px}',
      '@media(max-width:900px){.nv-grid{grid-template-columns:1fr}}',
      '.nv-card{background:var(--card);border:1px solid var(--bg4);border-radius:20px;padding:16px;margin-bottom:14px}',
      '.nv-face{display:flex;align-items:center;gap:12px;margin-bottom:12px}',
      '.nv-name{font-size:15px;font-weight:900}',
      '.nv-role{font-size:11px;color:var(--text3);font-weight:700}',
      '.nv-wave{display:flex;align-items:flex-end;gap:3px;height:26px;margin-left:auto}',
      '.nv-wave i{width:3px;border-radius:3px;background:linear-gradient(180deg,#22D3EE,#0A50B4);height:6px;transition:height .12s}',
      '.nv-wave.on i{animation:nvBar .9s ease-in-out infinite}',
      '.nv-wave i:nth-child(2){animation-delay:.1s}.nv-wave i:nth-child(3){animation-delay:.2s}.nv-wave i:nth-child(4){animation-delay:.3s}.nv-wave i:nth-child(5){animation-delay:.15s}.nv-wave i:nth-child(6){animation-delay:.25s}.nv-wave i:nth-child(7){animation-delay:.05s}',
      '@keyframes nvBar{0%,100%{height:5px}50%{height:24px}}',
      '.nv-say{font-size:15.5px;line-height:1.6;font-weight:600;min-height:52px}',
      '.nv-sub{font-size:11.5px;color:var(--text3);margin-top:8px;line-height:1.55}',
      '.nv-you{font-size:13px;line-height:1.6;color:var(--text2);background:var(--bg3);border-radius:14px;padding:11px 13px;margin-top:10px;min-height:44px}',
      '.nv-mic{width:64px;height:64px;border-radius:50%;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0A50B4,#6C5CE7);color:#fff;box-shadow:0 14px 34px -14px rgba(10,80,180,.85);flex-shrink:0}',
      '.nv-mic.rec{background:linear-gradient(135deg,#E21836,#B0102A);animation:nvPulse 1.5s infinite}',
      '@keyframes nvPulse{0%,100%{box-shadow:0 0 0 0 rgba(226,24,54,.5)}50%{box-shadow:0 0 0 14px rgba(226,24,54,0)}}',
      '.nv-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px}',
      '.nv-btn{border:none;border-radius:100px;padding:11px 20px;font-size:13px;font-weight:900;cursor:pointer;font-family:inherit;background:linear-gradient(135deg,#0A50B4,#6C5CE7);color:#fff}',
      '.nv-btn.ghost{background:var(--bg3);color:var(--text);border:1px solid var(--bg4)}',
      '.nv-btn.sm{padding:8px 14px;font-size:11.5px}',
      '.nv-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:10px}',
      '.nv-metric{background:var(--bg3);border:1px solid var(--bg4);border-radius:14px;padding:10px 11px}',
      '.nv-metric span{font-size:9.5px;font-weight:900;letter-spacing:1px;text-transform:uppercase;color:var(--text3)}',
      '.nv-metric b{display:block;font-size:19px;font-weight:900;letter-spacing:-.5px;margin-top:2px}',
      '.nv-metric i{display:block;height:4px;border-radius:100px;background:var(--bg4);margin-top:7px;overflow:hidden}',
      '.nv-metric i u{display:block;height:100%;background:linear-gradient(90deg,#16C79A,#22D3EE);text-decoration:none}',
      '.nv-msg{display:flex;gap:9px;margin-bottom:11px}',
      '.nv-msg.me{flex-direction:row-reverse;text-align:left}',
      '.nv-av{width:30px;height:30px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;color:#fff;background:linear-gradient(135deg,#0A50B4,#6C5CE7)}',
      '.nv-msg.me .nv-av{background:linear-gradient(135deg,#16C79A,#22D3EE);color:#04150C}',
      '.nv-bub{background:var(--bg3);border-radius:14px;padding:10px 12px;font-size:12.5px;line-height:1.6;max-width:min(92%,560px)}',
      '.nv-msg.me .nv-bub{background:rgba(10,80,180,.12)}',
      '.nv-fix{display:flex;gap:8px;font-size:12px;line-height:1.55;background:rgba(255,179,0,.12);border:1px solid rgba(255,179,0,.3);border-radius:12px;padding:9px 11px;margin-bottom:8px}',
      '.nv-fix.good{background:rgba(22,199,154,.12);border-color:rgba(22,199,154,.32)}',
      '.nv-chips{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px}',
      '.nv-chip{font-size:11.5px;font-weight:800;padding:8px 14px;border-radius:100px;border:1px solid var(--bg4);background:var(--card);color:var(--text2);cursor:pointer;font-family:inherit}',
      '.nv-chip.on{background:linear-gradient(135deg,#0A50B4,#6C5CE7);border-color:transparent;color:#fff}',
      '.nv-score{display:flex;align-items:center;gap:16px;flex-wrap:wrap}',
      '.nv-ring{position:relative;width:104px;height:104px;flex-shrink:0}',
      '.nv-ring svg{transform:rotate(-90deg)}',
      '.nv-ring b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900;letter-spacing:-1px}',
      '.nv-bar2{display:flex;align-items:center;gap:10px;margin-bottom:9px}',
      '.nv-bar2 span{font-size:11.5px;font-weight:800;width:106px;flex-shrink:0;color:var(--text2)}',
      '.nv-bar2 i{flex:1;height:7px;border-radius:100px;background:var(--bg3);overflow:hidden}',
      '.nv-bar2 i u{display:block;height:100%;background:linear-gradient(90deg,#0A50B4,#22D3EE);text-decoration:none}',
      '.nv-bar2 b{font-size:11.5px;font-weight:900;width:34px;text-align:right}',
      '.nv-input{width:100%;border-radius:14px;padding:12px;font-size:13.5px;font-family:inherit;background:var(--bg3);border:1px solid var(--bg4);color:var(--text)}',
      '.nv-note{font-size:10.5px;line-height:1.65;color:var(--text3)}',
      /* ---- the live frame: Nova's face, and your own picture beside her ---- */
      '.nv-video{display:grid;grid-template-columns:1.55fr 1fr;gap:12px;margin-bottom:14px}',
      '@media(max-width:640px){.nv-video{grid-template-columns:1fr}}',
      '.nv-cam{position:relative;border-radius:20px;overflow:hidden;background:linear-gradient(160deg,#101a33,#1B2540 58%,#2A2140);border:1px solid var(--bg4);aspect-ratio:16/10;display:flex;align-items:center;justify-content:center}',
      '.nv-faceSvg{width:min(72%,290px);height:auto;display:block}',
      '.nv-head{animation:nvBreathe 4.8s ease-in-out infinite;transform-origin:100px 132px}',
      '@keyframes nvBreathe{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-2.5px) scale(1.012)}}',
      '.nv-pupil{transition:transform .2s ease}',
      '.nv-camTop{position:absolute;top:10px;left:11px;right:11px;display:flex;align-items:center;justify-content:space-between;gap:8px}',
      '.nv-camTag{font-size:10px;font-weight:900;letter-spacing:.5px;color:rgba(255,255,255,.86);background:rgba(0,0,0,.36);padding:4px 9px;border-radius:100px}',
      '.nv-camBot{position:absolute;left:12px;right:12px;bottom:10px;display:flex;align-items:center;gap:9px}',
      '.nv-camBot .nv-name{color:#fff}',
      '.nv-camBot .nv-role{color:rgba(255,255,255,.82)}',
      '.nv-self{position:relative;border-radius:20px;overflow:hidden;background:var(--bg3);border:1px solid var(--bg4);aspect-ratio:4/3;display:flex;align-items:center;justify-content:center}',
      '.nv-self video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1);display:none}',
      '.nv-self.on video{display:block}',
      '.nv-selfBtn{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:1px solid var(--bg4);background:var(--card);color:var(--text);border-radius:100px;padding:9px 14px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:7px;white-space:nowrap}',
      '.nv-self.on .nv-selfBtn{top:auto;bottom:8px;left:8px;transform:none;padding:6px 10px;font-size:10.5px}',
      '.nv-selfNote{position:absolute;top:9px;right:10px;font-size:9.5px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:var(--text3)}',
      '.nv-self.on .nv-selfNote{color:rgba(255,255,255,.86);text-shadow:0 1px 3px rgba(0,0,0,.6)}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* --------------------------------------------------------------- SHELL */
  function stage() { return $('novaStage'); }

  function open(opts) {
    opts = opts || {};
    ensureStyles();
    let el = stage();
    if (!el) {
      el = document.createElement('div');
      el.id = 'novaStage';
      el.className = 'nv-stage';
      document.body.appendChild(el);
    }
    S = freshSession(scenarioBy(opts.scenario || (STORE_().last ? STORE_().last : 'kitchen')), opts.me || (AC() && AC().me));
    S.voice = opts.voice !== false;
    renderLobby();
    el.scrollTop = 0;
  }
  function close() {
    stopAll();
    const el = stage();
    if (el) el.remove();
  }

  function stopAll() {
    VOICE.hush();
    stopCamera();
    stopRec();
    if (S) { S.listening = false; S.mode = S.mode === 'ended' ? 'ended' : 'idle'; }
  }

  /* ------------------------------------------------------------- LOBBY */
  function renderLobby() {
    const el = stage(); if (!el) return;
    const sc = S.sc;
    const me = S.me || {};
    const stats = STORE_().sessions;
    const avg = stats.length ? Math.round(stats.reduce(function (n, s) { return n + (s.score || 0); }, 0) / stats.length) : 0;
    el.innerHTML =
      '<div class="nv-wrap">' +
        bar('Nova · ONE AI communicator', 'Live speaking coach · small talk and articulation') +
        '<div class="nv-hero">' +
          '<span class="nv-live"><span class="nv-dot" style="width:7px;height:7px;border-radius:50%;background:#fff"></span> Live voice engine</span>' +
          '<h2>I listen, I correct, we go again.</h2>' +
          '<p>Every session is a real conversation with a character who talks back. Mid-turn I pick the single most important thing to fix, say why, then read you the better line. Your pace, fillers, hedges, sentence length and how often you hand the ball back are measured on every turn — nothing is invented, and nothing leaves your device.</p>' +
        '</div>' +
        '<div class="nv-card">' +
          '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:10px">' + (SR ? 'Your engine' : 'Your engine — typing mode') + '</div>' +
          '<div class="nv-metrics">' +
            metric('Ears', SR ? 'Live' : 'Typing', SR ? 100 : 40) +
            metric('Voice', voiceOn() ? 'Ready' : 'Text only', voiceOn() ? 100 : 30) +
            metric('Sessions', String(stats.length), Math.min(100, stats.length * 12)) +
            metric('Your average', avg ? avg + '/100' : '—', avg) +
          '</div>' +
          '<div class="nv-note" style="margin-top:11px">' + (SR
            ? 'Nova uses the browser\'s speech recognition for your side and the device voice for hers. Both stay in the browser session.'
            : 'This browser cannot listen live, so you type your lines and Nova still speaks hers. Every measure below still applies.') + '</div>' +
        '</div>' +
        '<div class="nv-card">' +
          '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:10px">Pick a room — ' + SCENARIOS.length + ' real situations</div>' +
          '<div class="nv-chips">' + SCENARIOS.map(function (s) {
            return '<button class="nv-chip' + (s.slug === sc.slug ? ' on' : '') + '" onclick="ONE_NOVA.pick(' + JSON.stringify(s.slug).replace(/"/g, '&quot;') + ')">' +
              s.stage.split(' · ')[1] + ' · ' + E(s.title) + '</button>';
          }).join('') + '</div>' +
          '<div class="nv-face">' +
            '<span style="display:flex">' + ic(sc.icon, 30, 'url(#dgB)', 1.9) + '</span>' +
            '<div style="min-width:0"><div class="nv-name">' + E(sc.title) + '</div><div class="nv-role">' + E(sc.place) + ' · you are talking to ' + E(sc.character.name) + ', ' + E(sc.character.role) + '</div></div>' +
          '</div>' +
          '<div style="background:var(--bg3);border-radius:14px;padding:12px 13px;font-size:12.5px;line-height:1.6">' +
            '<b>Your one job:</b> ' + E(sc.goal) + '<div class="nv-note" style="margin-top:6px">Nova will push on this first, then on whatever else she hears. ' + ROUNDS + ' exchanges, one curveball, then your debrief.</div>' +
          '</div>' +
          '<div class="nv-row">' +
            '<button class="nv-btn" onclick="ONE_NOVA.start()">' + ic('mic', 17, '#fff', 2) + ' Start the session</button>' +
            '<label class="nv-chip" style="cursor:pointer;display:inline-flex;align-items:center;gap:7px"><input type="checkbox" id="nvVoiceBox"' + (voiceOn() ? ' checked' : '') + (voiceOn() ? '' : ' disabled') + ' onchange="ONE_NOVA.toggleVoice(this.checked)" style="width:auto"> Nova speaks out loud</label>' +
            (stats.length ? '<button class="nv-btn ghost" onclick="ONE_NOVA.openReport()">Last debrief · ' + (stats[stats.length - 1].score || 0) + '/100</button>' : '') +
          '</div>' +
        '</div>' +
        linesCard(sc) +
        habitsCard() +
      '</div>';
  }

  /* The attraction rooms are only half teaching unless the LINES themselves are
     on the page. Fourteen openers, each with the reason it works and the trap
     that kills it — because the trap is the lesson. "Use it" loads the line into
     the room so the learner says it out loud and Nova scores that exact line. */
  function linesCard(sc) {
    if (!sc || !sc.social) return '';
    return '<div class="nv-card">' +
      '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:6px">Lines that actually land — ' + LINES_LIB.length + ' openers</div>' +
      '<div class="nv-note" style="margin-bottom:11px">Every one of these works for the same reason: it gives the other person something easy and true to answer. Tap one to load it into the room and say it out loud — Nova scores that line like anything else you say.</div>' +
      LINES_LIB.map(function (x, i) {
        return '<div style="display:flex;gap:10px;align-items:flex-start;padding:11px 12px;border-radius:14px;background:var(--bg3);border:1px solid var(--bg4);margin-bottom:8px">' +
          '<span style="font-size:11px;font-weight:900;color:var(--text3);flex-shrink:0;min-width:16px">' + (i + 1) + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:700;line-height:1.5">' + E(x.l) + '</div>' +
          '<div class="nv-note" style="margin-top:5px">Why it works: ' + E(x.why) + '</div>' +
          '<div class="nv-note" style="margin-top:3px;color:#FFB300">Trap: ' + E(x.trap) + '</div></div>' +
          '<button class="nv-btn ghost sm" style="flex-shrink:0" onclick="ONE_NOVA.useLine(' + i + ')">Use it</button>' +
        '</div>';
      }).join('') +
      '<div class="nv-note">' + E(LINES_TRAP) + '</div>' +
    '</div>';
  }

  /* The same library, compact, inside the room — six lines on screen while the
     conversation is live, so a line can be tried without leaving the session. */
  function lineChips(sc) {
    if (!sc || !sc.social) return '';
    const which = [0, 3, 7, 8, 11, 12];
    return '<div class="nv-card">' +
      '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:10px">Line bank — tap to load one</div>' +
      '<div class="nv-chips">' + which.map(function (i) {
        const x = LINES_LIB[i]; if (!x) return '';
        const short = x.l.length > 46 ? x.l.slice(0, 44) + '…' : x.l;
        return '<button class="nv-chip" title="' + E(x.trap) + '" onclick="ONE_NOVA.useLine(' + i + ')">' + E(short) + '</button>';
      }).join('') + '</div>' +
      '<div class="nv-note">The words are only half of it — say it slowly, look at them, and stop talking after.</div>' +
    '</div>';
  }

  /** Load a library line into the room's text box, ready to say out loud. */
  function useLine(i) {
    const x = LINES_LIB[i];
    if (!x) return false;
    const box = $('nvType');
    if (!box) {
      if (window.toast) toast('Start the session first — then the line loads straight into the room.', 'err');
      return false;
    }
    box.value = String(x.l).replace(/\[your name\]/g, '').trim();
    try { box.focus(); } catch (e) {}
    if (window.toast) toast('Line loaded — say it out loud, then press Enter.', 'ok');
    return true;
  }

  function bi(s, icon, color, sw) { return '<span style="display:flex;flex-shrink:0">' + ic(icon, s, color || 'currentColor', sw || 2) + '</span>'; }

  function bar(title, sub) {
    return '<div class="nv-bar">' +
      '<button class="nv-x" onclick="ONE_NOVA.close()" title="Close">' + ic('back', 20, 'currentColor', 2.4) + '</button>' +
      '<div style="flex:1;min-width:0"><h3>' + E(title) + '</h3><small>' + E(sub) + '</small></div>' +
      '</div>';
  }
  function metric(label, value, pct) {
    return '<div class="nv-metric"><span>' + E(label) + '</span><b>' + E(value) + '</b>' +
      '<i><u style="width:' + Math.max(2, Math.min(100, pct || 0)) + '%"></u></i></div>';
  }
  function habitsCard() {
    const keys = Object.keys(STORE_().habits || {});
    if (!keys.length) return '';
    keys.sort(function (a, b) { return STORE_().habits[b] - STORE_().habits[a]; });
    const top = keys.slice(0, 3).map(function (k) { return '<span class="nv-chip">' + E(HABIT_LABEL[k] || k) + ' · ' + STORE_().habits[k] + '×</span>'; }).join('');
    return '<div class="nv-card"><div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:10px">What Nova keeps catching — across your sessions</div>' +
      '<div class="nv-chips">' + top + '</div>' +
      '<div class="nv-note">These are counted from your own transcripts. When one of them stops appearing, it is fixed — that is the whole point of practising live.</div></div>';
  }
  const HABIT_LABEL = {
    fillers: 'Filler words', hedges: 'Hedging', long: 'Run-on sentences', noquestion: 'Not handing the ball back',
    short: 'Dead-end answers', vague: 'No numbers', weak: 'Soft words', repeat: 'Repeated words', fast: 'Talking too fast', slow: 'Talking too slowly',
    pushy: 'Pressure in the line', body: 'Complimenting the body first', demand: 'Telling them what to do', pressure: 'Chasing'
  };

  /* ============================================================== PRESENCE ==
   * Nova's face, on screen, live. A synthetic presence with real behaviour: she
   * breathes, blinks, looks at you when you speak and moves her mouth with
   * every word — driven by the same speech engine that reads her lines, so the
   * voice and the face cannot drift apart. It IS an AI face and the frame says
   * so; nothing here pretends a human joined the call.
   * ======================================================================== */
  const MOUTHS = [
    'M -13 0 Q 0 4 13 0',
    'M -13 0 Q 0 13 13 0 Q 0 5 -13 0',
    'M -12 -1 Q 0 20 12 -1 Q 0 6 -12 -1',
    'M -11 -2 Q 0 26 11 -2 Q 0 4 -11 -2'
  ];
  const FACE = {
    mood: 'neutral', frame: 0, talkTimer: null, blinkTimer: null,
    html: function () {
      return '<svg class="nv-faceSvg" id="nvFace" viewBox="0 0 200 200" role="img" aria-label="Nova, your AI speaking coach">' +
        '<defs><radialGradient id="nvSkin" cx="50%" cy="40%" r="72%"><stop offset="0%" stop-color="#F8DAC8"/><stop offset="100%" stop-color="#DFA98F"/></radialGradient>' +
        '<linearGradient id="nvHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2A2140"/><stop offset="100%" stop-color="#4A3A66"/></linearGradient></defs>' +
        '<path d="M56 200c0-27 19-44 44-44s44 17 44 44z" fill="#1B2540"/>' +
        '<g class="nv-head" id="nvHeadG">' +
          '<ellipse cx="100" cy="96" rx="45" ry="53" fill="url(#nvSkin)"/>' +
          '<path d="M55 94c0-31 20-53 45-53s45 22 45 53c-2-17-12-26-24-28-11-15-38-15-42 0-10 4-19 13-24 28z" fill="url(#nvHair)"/>' +
          '<ellipse class="nv-eye" id="nvEyeL" cx="82" cy="95" rx="8" ry="9.2" fill="#FBF7F4"/>' +
          '<ellipse class="nv-eye" id="nvEyeR" cx="118" cy="95" rx="8" ry="9.2" fill="#FBF7F4"/>' +
          '<circle class="nv-pupil" id="nvPupL" cx="82" cy="96" r="4.2" fill="#2A2140"/>' +
          '<circle class="nv-pupil" id="nvPupR" cx="118" cy="96" r="4.2" fill="#2A2140"/>' +
          '<path class="nv-brow" id="nvBrowL" d="M72 80 q10-5 20-1" stroke="#2A2140" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
          '<path class="nv-brow" id="nvBrowR" d="M108 79 q10-4 20 1" stroke="#2A2140" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
          '<path d="M100 105 q4 8 -4 10" stroke="rgba(120,70,50,.45)" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
          '<path class="nv-mouth" id="nvMouth" d="' + MOUTHS[0] + '" transform="translate(100 132)" stroke="#8C3B3B" stroke-width="4" fill="#B4525A" stroke-linejoin="round"/>' +
        '</g>' +
      '</svg>';
    },
    mouth: function () { return $('nvMouth'); },
    /** Live after every paint: the head exists before anything is said. */
    attach: function () {
      clearInterval(this.blinkTimer);
      const self = this;
      /* Blinking is what separates a face from a picture. Slightly irregular,
         because a metronome blink reads as a machine. */
      this.blinkTimer = setInterval(function () {
        const L = $('nvEyeL'), R = $('nvEyeR');
        if (!L || !R) { clearInterval(self.blinkTimer); self.blinkTimer = null; return; }
        L.setAttribute('ry', '1.4'); R.setAttribute('ry', '1.4');
        setTimeout(function () { L.setAttribute('ry', '9.2'); R.setAttribute('ry', '9.2'); }, 110);
      }, 2400 + Math.random() * 2600);
    },
    /** Lip-sync, driven by the same engine that is speaking the words. */
    talk: function (on) {
      const m = this.mouth();
      if (!on) {
        clearInterval(this.talkTimer); this.talkTimer = null;
        if (m) m.setAttribute('d', MOUTHS[0]);
        return;
      }
      if (this.talkTimer) return;
      this.frame = 0;
      this.talkTimer = setInterval(function () {
        const mm = FACE.mouth(); if (!mm) return;
        FACE.frame = (FACE.frame + 1) % MOUTHS.length;
        mm.setAttribute('d', MOUTHS[FACE.frame]);
      }, 118);
    },
    /** A short burst of talking for text-only sessions, so the face still moves. */
    pulse: function (ms) {
      this.talk(true);
      const self = this;
      setTimeout(function () { self.talk(false); }, Math.max(500, Math.min(9000, ms || 1400)));
    },
    /** Eyes and brows: where she is looking, and what just happened. */
    look: function (where) {
      const L = $('nvPupL'), R = $('nvPupR');
      if (!L || !R) return;
      const dx = where === 'you' ? 0 : where === 'up' ? -1.6 : 1.6;
      const dy = where === 'up' ? -1.8 : 0.2;
      L.setAttribute('transform', 'translate(' + dx + ' ' + dy + ')');
      R.setAttribute('transform', 'translate(' + dx + ' ' + dy + ')');
    },
    express: function (kind) {
      this.mood = kind || 'neutral';
      const L = $('nvBrowL'), R = $('nvBrowR');
      if (!L || !R) return this.mood;
      const shapes = {
        pleased: ['M72 78 q10-6 20-2', 'M108 76 q10-5 20 2'],
        concerned: ['M72 76 q10 2 20 4', 'M108 80 q10-2 20-4'],
        thinking: ['M72 74 q10-6 20-3', 'M108 78 q10-3 20 1'],
        neutral: ['M72 80 q10-5 20-1', 'M108 79 q10-4 20 1']
      }[this.mood] || ['M72 80 q10-5 20-1', 'M108 79 q10-4 20 1'];
      L.setAttribute('d', shapes[0]);
      R.setAttribute('d', shapes[1]);
      return this.mood;
    }
  };

  /* Your own picture beside her — a real camera, never leaving the device. It
     is the presence half of the training: seeing yourself speak is the fastest
     way to fix the things you cannot hear. */
  const SELF = { stream: null };
  function camera() {
    const box = $('nvSelfBox'), v = $('nvSelf'), note = $('nvSelfNote');
    if (!box || !v) { if (window.toast) toast('Open a room first — the self-view lives inside it.', 'err'); return false; }
    if (SELF.stream) {
      try { SELF.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      SELF.stream = null;
      try { v.srcObject = null; } catch (e) {}
      box.classList.remove('on');
      if (note) note.textContent = 'Local only';
      const b = $('nvSelfBtn'); if (b) b.innerHTML = ic('video', 15, 'currentColor', 2) + ' Your camera';
      return false;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (note) note.textContent = 'No camera here';
      if (window.toast) toast('This browser cannot open a camera — you can still practise with the mic or by typing.', 'err');
      return false;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false }).then(function (st) {
      SELF.stream = st;
      try { v.srcObject = st; const p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
      box.classList.add('on');
      if (note) note.textContent = 'Local only';
      const b = $('nvSelfBtn'); if (b) b.innerHTML = ic('video', 14, 'currentColor', 2) + ' Hide';
    }).catch(function () {
      if (note) note.textContent = 'Camera blocked';
      if (window.toast) toast('The camera was blocked — everything else in the room still works.', 'err');
    });
    return true;
  }
  function stopCamera() {
    if (!SELF.stream) return;
    try { SELF.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    SELF.stream = null;
  }

  /* ------------------------------------------------------------ THE ROOM */
  function renderRoom() {
    const el = stage(); if (!el) return;
    const sc = S.sc;
    el.innerHTML =
      '<div class="nv-wrap">' +
        '<div class="nv-bar">' +
          '<button class="nv-x" onclick="ONE_NOVA.end()" title="End and score">' + ic('back', 20, 'currentColor', 2.4) + '</button>' +
          '<div style="flex:1;min-width:0"><h3>' + E(sc.character.name) + ' · ' + E(sc.title) + '</h3><small>' + E(sc.place) + '</small></div>' +
          '<span class="nv-live"><span style="width:7px;height:7px;border-radius:50%;background:#fff"></span> Live</span>' +
        '</div>' +
        '<div class="nv-grid">' +
          '<div>' +
            '<div class="nv-card">' +
              /* The room opens on a live frame, the way a call does: her face
                 fills it, and your own picture sits beside her the moment you
                 allow the camera. */
              '<div class="nv-video">' +
                '<div class="nv-cam" id="nvCam">' + FACE.html() +
                  '<div class="nv-camTop"><span class="nv-live"><span style="width:6px;height:6px;border-radius:50%;background:#fff"></span> Live</span>' +
                  '<span class="nv-camTag">Nova · ONE AI</span></div>' +
                  '<div class="nv-camBot"><span class="nv-name">Nova</span>' +
                  '<span class="nv-role">' + E(S.phase === 'curveball' ? 'curveball round' : 'round ' + Math.min(ROUNDS, S.turn + 1) + ' of ' + ROUNDS) + '</span>' +
                  '<div class="nv-wave' + (S.listening || S.speaking ? ' on' : '') + '" id="nvWave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>' +
                '</div>' +
                '<div class="nv-self" id="nvSelfBox">' +
                  '<video id="nvSelf" playsinline muted></video>' +
                  '<button class="nv-selfBtn" id="nvSelfBtn" onclick="ONE_NOVA.camera()">' + ic('video', 15, 'currentColor', 2) + ' Your camera</button>' +
                  '<div class="nv-selfNote" id="nvSelfNote">Local only</div>' +
                '</div>' +
              '</div>' +
              '<div class="nv-say" id="nvSay">Ready when you are.</div>' +
              '<div class="nv-sub" id="nvSub">Tap the mic to start listening. Nova stops talking the moment you speak.</div>' +
              '<div class="nv-you" id="nvYou">Your side will appear here as you speak.</div>' +
              /* The box is always here, not just when the browser cannot listen:
                 a noisy room, a denied microphone or a library line all need it,
                 and typing a line is a real rehearsal of saying it. */
              '<div style="margin-top:10px"><input class="nv-input" id="nvType" placeholder="Type what you would say out loud, then press Enter" onkeydown="if(event.key===\'Enter\'){event.preventDefault();ONE_NOVA.submitTyped(this.value);this.value=\'\';}"></div>' +
              '<div class="nv-row">' +
                (SR ? '<button class="nv-mic' + (S.listening ? ' rec' : '') + '" id="nvMic" onclick="ONE_NOVA.mic()" title="' + (S.listening ? 'Stop listening' : 'Start listening') + '">' + ic(S.listening ? 'mic_off' : 'mic', 26, '#fff', 2) + '</button>' : '') +
                '<button class="nv-btn ghost sm" onclick="ONE_NOVA.pass()">Nova, you go</button>' +
                '<button class="nv-btn ghost sm" onclick="ONE_NOVA.hush()">Hush</button>' +
                '<button class="nv-btn ghost sm" onclick="ONE_NOVA.end()">End &amp; score</button>' +
              '</div>' +
            '</div>' +
            '<div class="nv-card">' +
              '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:10px">This turn, measured</div>' +
              '<div class="nv-metrics" id="nvLive">' +
                metric('Pace', '—', 0) + metric('Fillers', '0', 100) + metric('Clarity', '—', 0) + metric('Questions', '0', 0) +
              '</div>' +
              '<div id="nvFix" style="margin-top:12px"></div>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="nv-card">' +
              '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:10px">The conversation</div>' +
              '<div id="nvLog"><div class="nv-note">Nova will open the room. Everything either of you says lands here, in order.</div></div>' +
            '</div>' +
            '<div class="nv-card">' +
              '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:10px">Session so far</div>' +
              '<div id="nvSoFar" class="nv-note">No turns scored yet.</div>' +
            '</div>' +
            lineChips(sc) +
          '</div>' +
        '</div>' +
      '</div>';
    paintVoicePicker();
    /* The face exists from the first paint, before a single word is spoken. */
    FACE.attach();
    FACE.look('you');
  }

  function paintVoicePicker() { /* picker lives in the lobby; nothing to patch in the room */ }

  function logMsg(who, text) {
    const box = $('nvLog'); if (!box) return;
    if (box.querySelector('.nv-note')) box.innerHTML = '';
    const initials = who === 'me' ? 'You' : (who === 'nova' ? 'NV' : String(who || '?').slice(0, 1).toUpperCase());
    const div = document.createElement('div');
    div.className = 'nv-msg' + (who === 'me' ? ' me' : '');
    div.innerHTML = '<span class="nv-av">' + E(initials) + '</span><div class="nv-bub">' + E(text) + '</div>';
    box.appendChild(div);
    S.msgs.push({ who: who, text: text });
    const pane = box.closest('.nv-card');
    if (pane) pane.scrollTop = pane.scrollHeight;
    try { div.scrollIntoView({ block: 'nearest' }); } catch (e) {}
  }

  function say(text, opts) {
    opts = opts || {};
    const el = $('nvSay'); if (el) el.textContent = text;
    const sub = $('nvSub');
    if (sub) sub.textContent = opts.sub || '';
    if (opts.log !== false) logMsg(opts.who || 'nova', text);
    /* With no voice synthesis she is still on screen saying the line, so the
       face moves for the length of it. A mute face would read as broken. */
    if (!SYNTH || !VOICE.on) FACE.pulse(String(text).length * 62);
  }

  function setWave(on) {
    const w = $('nvWave'); if (w) w.classList.toggle('on', !!on);
  }

  /* ============================================================ LISTENING == */
  let rec = null, silTimer = null, turnStart = 0, turnText = '', interimText = '', restartTimer = null;

  function startRec() {
    if (!SR) return;
    if (S && S.paused) return;
    if (rec) return;
    try {
      rec = new SR();
      rec.lang = 'en-GB';
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = function (ev) {
        let inter = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const r = ev.results[i];
          if (r.isFinal) turnText += r[0].transcript + ' ';
          else inter += r[0].transcript;
        }
        interimText = inter;
        const you = $('nvYou');
        if (you) you.textContent = (turnText + interimText).trim() || 'Go ahead — Nova is listening.';
        /* Barge-in: the learner talking over Nova is a good habit, not a bug. */
        if (S && S.speaking) { VOICE.hush(); S.speaking = false; setWave(true); }
        clearTimeout(silTimer);
        silTimer = setTimeout(finishTurn, 1500);
      };
      rec.onerror = function (e) {
        const code = (e && e.error) || '';
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          if (window.toast) toast('Microphone blocked — allow it in the browser, or type your lines', 'err');
          if (S) S.listening = false;
          paintMic();
          return;
        }
        restartRecSoon();
      };
      rec.onend = function () {
        if (S && S.listening && !S.paused && rec) restartRecSoon();
      };
      rec.start();
      if (S) S.listening = true;
      paintMic();
    } catch (e) {
      /* Chrome throws if a recognition instance is already running. */
      rec = null;
      restartRecSoon();
    }
  }
  /** The ears close while a voice is talking. If the mic stayed open through
   *  playback the learner would be scored on Nova's words — the engine would be
   *  measuring its own voice. Hush is the deliberate way to cut her off. */
  function pauseMic() {
    clearTimeout(silTimer);
    clearTimeout(restartTimer);
    try { if (rec) rec.stop(); } catch (e) {}
    rec = null;
    if (S) { S.paused = true; S.listening = false; }
    paintMic();
  }

  function resumeMic() {
    if (!S || S.mode !== 'live') return;
    S.paused = false;
    if (S.listening) return;
    startRec();
    if (!SR) { const box = $('nvType'); if (box) box.focus(); }
  }

  function restartRecSoon() {
    if (!S || !S.listening || S.paused) return;
    try { if (rec && rec.stop) rec.stop(); } catch (e) {}
    rec = null;
    clearTimeout(restartTimer);
    restartTimer = setTimeout(function () { if (S && S.listening) { if (rec) { try { rec.abort(); } catch (e) {} rec = null; } startRec(); } }, 420);
  }
  function stopRec() {
    clearTimeout(silTimer);
    clearTimeout(restartTimer);
    if (S) S.listening = false;
    try { if (rec) rec.stop(); } catch (e) {}
    rec = null;
    paintMic();
  }
  function paintMic() {
    const b = $('nvMic'); if (!b || !S) return;
    b.classList.toggle('rec', !!S.listening);
    b.innerHTML = ic(S.listening ? 'mic_off' : 'mic', 26, '#fff', 2);
    b.title = S.listening ? 'Stop listening' : 'Start listening';
  }

  /* ============================================================== THE LOOP = */
  async function speak(text, gender, opts) {
    opts = opts || {};
    pauseMic();
    if (S) S.speaking = true;
    setWave(true);
    say(text, opts);
    await VOICE.say(text, gender, { rate: opts.rate || (gender === 'f' ? 1.02 : 1), pitch: opts.pitch });
    if (S) S.speaking = false;
    setWave(false);
    /* Every line the engine speaks ends with the learner holding the floor. */
    resumeMic();
    beginTurn();
  }

  function beginTurn() {
    turnStart = Date.now();
    turnText = '';
    interimText = '';
    const you = $('nvYou'); if (you) you.textContent = 'Go ahead — Nova is listening.';
  }

  async function start() {
    if (!S || S.mode === 'live') return;
    S.mode = 'live';
    S.phase = 'warm';
    S.started = Date.now();
    S.turn = 0; S.beat = 0;
    S.voice = S.voice !== false && voiceOn();
    VOICE.on = S.voice;
    renderRoom();
    await speak(briefLines(S.sc, S.me).join(' '), 'f', { who: 'nova', sub: 'Live session — answer whenever you are ready.' });
    nextBeat();
  }

  /** The character's line — the beat they had planned, or a probe. */
  async function nextBeat() {
    if (!S || S.mode !== 'live') return;
    const sc = S.sc;
    let line;
    if (S.phase === 'curveball') line = sc.curveball;
    else if (S.turn >= ROUNDS) line = null;
    else line = characterLine(sc.beats[S.beat] || null, sc, S.turn);
    if (S.phase === 'warm') { /* the first beat is the opener */ }
    if (!line) { await end(); return; }
    if (S.phase !== 'curveball' && S.beat < sc.beats.length) S.beat++;
    await speak(line, 'm', { who: sc.character.name, sub: 'Answer out loud — Nova is measuring every turn.' });
  }

  /** Ends the current turn, analyses it, coaches, then hands the room back. */
  async function finishTurn() {
    if (!S || S.mode !== 'live') return;
    const text = (turnText + ' ' + interimText).replace(/\s+/g, ' ').trim();
    if (!text) { return; }
    clearTimeout(silTimer);
    const seconds = Math.max(4, Math.round((Date.now() - turnStart) / 1000));
    turnText = ''; interimText = '';
    await handleTurn(text, seconds);
  }

  async function handleTurn(text, seconds) {
    const A = analyze(text, seconds, S.sc);
    S.turns.push(A);
    S.words += A.words;
    S.fillers += A.fillerN;
    S.hedges += A.hedgeN;
    S.wpm = Math.round(S.words * 60 / Math.max(5, Math.round((Date.now() - S.started) / 1000)));
    S.history.push({ who: 'user', text: text });
    logMsg('me', text);
    if (A.top) STORE_().habits[A.top.key] = (STORE_().habits[A.top.key] || 0) + 1;
    paintLive(A);
    /* Her face answers the turn the same way her words do: a manner fault gets
       the concerned look, a clean high turn gets the pleased one. */
    FACE.express(A.manner && A.manner.length ? 'concerned' : A.score >= 80 ? 'pleased' : A.score >= 60 ? 'neutral' : 'thinking');
    S.turn++;
    if (S.turn >= ROUNDS && S.phase === 'warm') S.phase = 'rounds';
    const coaching = coachLines(A, { phase: 'warm', turn: S.turn });
    await speak(coaching.join(' '), 'f', {
      who: 'nova',
      sub: A.top ? 'Fix: ' + A.top.label + ' — then straight back to the room.' : 'Clean turn. Back to the room.'
    });
    if (S.turn === ROUNDS && S.phase !== 'curveball') {
      S.phase = 'curveball';
      await speak('One curveball before we stop. ' + S.sc.character.name + ' is going to push you. Handle it the same way.', 'f', { who: 'nova', sub: 'Curveball round.' });
    } else if (S.turn === ROUNDS + 1) {
      await end();
      return;
    } else if (S.phase === 'curveball') {
      await end();
      return;
    }
    nextBeat();
  }

  /** Freeform provider hook: ONE AI / the relay can write the character's lines. */
  let PROVIDER = null;
  async function providerLine(A) {
    if (!PROVIDER) return null;
    try {
      const out = await PROVIDER({
        scenario: S.sc, character: S.sc.character, history: S.history.slice(-8),
        last: A.text, level: (S.me && S.me.level) || 1
      });
      const t = typeof out === 'string' ? out : (out && (out.text || out.reply)) || '';
      return t ? String(t).trim() : null;
    } catch (e) { return null; }
  }

  function paintLive(A) {
    const live = $('nvLive');
    if (live) live.innerHTML =
      metric('Pace', A.wpm + ' wpm', Math.min(100, Math.round(A.wpm * 100 / 165))) +
      metric('Fillers', String(A.fillerN), Math.max(0, 100 - A.fillerN * 18)) +
      metric('Clarity', String(A.metrics.clarity), A.metrics.clarity) +
      metric('Questions', String(A.questions), Math.min(100, A.questions * 34));
    const fix = $('nvFix');
    if (fix) {
      const good = A.good.slice(0, 2).map(function (g) { return '<div class="nv-fix good">' + bi(15, 'tasks') + '<span>' + E(g) + '</span></div>'; }).join('');
      const bad = A.top ? '<div class="nv-fix">' + bi(15, 'warning') + '<span><b>' + E(A.top.label) + '</b> — ' + E(A.top.detail) + '</span></div>' : '';
      const model = A.model && lower(A.model) !== lower(A.text) ? '<div class="nv-fix good">' + bi(15, 'ai') + '<span><b>Try:</b> ' + E(A.model) + '</span></div>' : '';
      fix.innerHTML = good + bad + model;
    }
    paintSoFar();
  }

  function paintSoFar() {
    const el = $('nvSoFar'); if (!el || !S) return;
    if (!S.turns.length) { el.textContent = 'No turns scored yet.'; return; }
    const avg = Math.round(S.turns.reduce(function (n, t) { return n + t.score; }, 0) / S.turns.length);
    el.innerHTML = '<div style="font-size:12.5px;line-height:1.7">' +
      '<b>' + S.turns.length + '</b> turn' + (S.turns.length === 1 ? '' : 's') + ' scored · running score <b>' + avg + '/100</b><br>' +
      'fillers ' + S.fillers + ' · hedges ' + S.hedges + ' · ' + S.words + ' words spoken · ' + S.wpm + ' wpm across the session</div>';
  }

  /* ---------------------------------------------------------- CONTROLS */
  function mic() {
    if (!S || S.mode !== 'live') return;
    if (S.listening) { pauseMic(); const you = $('nvYou'); if (you) you.textContent = 'Paused. Tap the mic to carry on.'; }
    else if (SR) { if (!turnStart) turnStart = Date.now(); resumeMic(); }
  }
  function pass() {
    if (!S || S.mode !== 'live') return;
    stopRec();
    speak(rescueLine(S.sc), 'f', { who: 'nova', sub: 'A way back in — one sentence is enough.' }).then(function () {
      const box = $('nvType'); if (box) box.focus();
    });
  }
  function hush() { VOICE.hush(); if (S) S.speaking = false; setWave(false); }
  function submitTyped(v) {
    if (!S || S.mode !== 'live') return;
    const text = String(v || '').trim();
    if (text.split(/\s+/).filter(Boolean).length < 3) { if (window.toast) toast('Give Nova a full sentence', 'ok'); return; }
    hush();
    const seconds = Math.max(4, Math.round((Date.now() - turnStart) / 1000));
    handleTurn(text, seconds);
  }
  function toggleVoice(on) {
    VOICE.on = !!on;
    if (S) S.voice = !!on;
    if (!on) VOICE.hush();
  }
  function pick(slug) {
    if (!S) return;
    S.sc = scenarioBy(slug);
    STORE_().last = S.sc.slug; persist();
    if (S.mode === 'live') { stopRec(); VOICE.hush(); S.mode = 'idle'; }
    renderLobby();
  }

  /* ============================================================== DEBRIEF == */
  function sessionAvg() {
    if (!S || !S.turns.length) return { score: 0, m: { pace: 0, clarity: 0, engagement: 0, specificity: 0, warmth: 0 }, habits: [] };
    const n = S.turns.length;
    const m = {};
    const social = !!(S.sc && S.sc.social);
    ['pace', 'clarity', 'engagement', 'specificity', 'warmth'].concat(social ? ['respect', 'ease'] : []).forEach(function (k) {
      m[k] = Math.round(S.turns.reduce(function (a, t) { return a + (t.metrics[k] || 0); }, 0) / n);
    });
    const score = social
      ? Math.round(m.clarity * 0.26 + m.engagement * 0.2 + m.pace * 0.16 + m.warmth * 0.13 + m.specificity * 0.07 + m.respect * 0.12 + m.ease * 0.06)
      : Math.round((m.clarity * 0.3 + m.engagement * 0.25 + m.pace * 0.2 + m.warmth * 0.15 + m.specificity * 0.1));
    const counts = {};
    S.turns.forEach(function (t) { if (t.top) counts[t.top.key] = (counts[t.top.key] || 0) + 1; });
    const habits = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).map(function (k) { return { key: k, n: counts[k] }; });
    return { score: score, m: m, habits: habits };
  }

  function bestLine() {
    if (!S || !S.turns.length) return '';
    const best = S.turns.slice().sort(function (a, b) { return b.score - a.score; })[0];
    return best ? best.model || best.text : '';
  }

  async function end() {
    if (!S) return;
    stopRec();
    VOICE.hush();
    S.mode = 'ended';
    const summary = sessionAvg();
    const rec = {
      at: Date.now(), scenario: S.sc.slug, title: S.sc.title,
      score: summary.score, turns: S.turns.length, wpm: S.wpm,
      fillers: S.fillers, hedges: S.hedges, words: S.words,
      metrics: summary.m, habits: summary.habits.map(function (h) { return h.key; }),
      social: !!(S.sc && S.sc.social)
    };
    STORE_().sessions.push(rec);
    STORE_().last = S.sc.slug;
    if (summary.score > (STORE_().best || 0)) STORE_().best = summary.score;
    persist();
    let xp = 0;
    if (summary.score) {
      const A = AC();
      xp = Math.max(8, Math.round(summary.score / 3));
      try { if (A && A.addXp) A.addXp(xp, 'Nova live session scored ' + summary.score + '/100'); } catch (e) {}
    }
    if (voiceOn() && S.voice !== false) {
      await speak('That is the room closed. ' + (rec.score >= 70 ? 'That was strong work' : 'Good effort') + ' — here is everything I measured.', 'f', { who: 'nova', sub: 'Building your debrief…' });
    }
    renderReport(rec, xp);
  }

  function renderReport(rec, xp) {
    const el = stage(); if (!el) return;
    const r = (rec && rec.metrics) || { pace: 0, clarity: 0, engagement: 0, specificity: 0, warmth: 0 };
    const sc = (S && S.sc) || scenarioBy(rec ? rec.scenario : 'kitchen');
    const habits = (rec && rec.habits) || [];
    const band = rec.score >= 85 ? 'Ready for the real thing' : rec.score >= 70 ? 'Solid' : rec.score >= 55 ? 'Getting there' : 'Early days';
    const tone = rec.score >= 85 ? '#16C79A' : rec.score >= 70 ? '#22D3EE' : rec.score >= 55 ? '#FFB300' : '#E21836';
    const total = STORE_().sessions.length;
    const avgAll = Math.round(STORE_().sessions.reduce(function (n, s) { return n + (s.score || 0); }, 0) / Math.max(1, total));
    const drift = total > 1 ? rec.score - Math.round(STORE_().sessions.slice(0, -1).reduce(function (n, s) { return n + (s.score || 0); }, 0) / Math.max(1, total - 1)) : 0;
    const ring = function (pct) {
      const C = 2 * Math.PI * 44;
      return '<div class="nv-ring"><svg width="104" height="104"><circle cx="52" cy="52" r="44" stroke="var(--bg3)" stroke-width="10" fill="none"></circle>' +
        '<circle cx="52" cy="52" r="44" stroke="' + tone + '" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - Math.max(0, Math.min(100, pct)) / 100)) + '"></circle></svg>' +
        '<b>' + Math.round(pct) + '</b></div>';
    };
    const fixList = (S && S.turns.length)
      ? (function () {
        const counts = {};
        S.turns.forEach(function (t) { if (t.top) (counts[t.top.key] = counts[t.top.key] || []).push(t.top.detail); });
        return Object.keys(counts).sort(function (a, b) { return counts[b].length - counts[a].length; }).slice(0, 3).map(function (k) {
          return '<div class="nv-fix">' + bi(15, 'warning') + '<span><b>' + E(HABIT_LABEL[k] || k) + '</b> — ' + counts[k].length + ' turn' + (counts[k].length === 1 ? '' : 's') + ' · ' + E(counts[k][0]) + '</span></div>';
        }).join('');
      })()
      : '';
    const goodList = (S && S.turns.length)
      ? (function () {
        const seen = {};
        S.turns.forEach(function (t) { t.good.forEach(function (g) { seen[g] = 1; }); });
        return Object.keys(seen).slice(0, 4).map(function (g) { return '<div class="nv-fix good">' + bi(15, 'tasks') + '<span>' + E(g) + '</span></div>'; }).join('');
      })()
      : '';
    el.innerHTML =
      '<div class="nv-wrap">' +
        bar('Debrief · ' + E(sc.title), 'Nova measured ' + rec.turns + ' live turn' + (rec.turns === 1 ? '' : 's')) +
        '<div class="nv-card">' +
          '<div class="nv-score">' + ring(rec.score) +
            '<div style="flex:1;min-width:220px">' +
              '<div style="font-size:17px;font-weight:900;letter-spacing:-.3px">' + E(band) + '</div>' +
              '<div class="nv-note" style="margin-top:5px">' + rec.words + ' words in ' + rec.turns + ' turn' + (rec.turns === 1 ? '' : 's') + ' · ' + rec.wpm + ' wpm overall · ' + rec.fillers + ' filler' + (rec.fillers === 1 ? '' : 's') + ' · ' + rec.hedges + ' hedge' + (rec.hedges === 1 ? '' : 's') +
              (total > 1 ? ' · session ' + total + ' · your average ' + avgAll + (drift ? ' · <b style="color:' + (drift > 0 ? '#16C79A' : '#E21836') + '">' + (drift > 0 ? '+' : '') + drift + '</b> vs your average' : '') : '') + '</div>' +
              (xp ? '<div class="nv-note" style="margin-top:7px">+' + xp + ' XP added to your Academy record, and it counts towards today\'s goal ring.</div>' : '') +
            '</div>' +
          '</div>' +
          '<div style="margin-top:16px">' +
            bar2('Pace', r.pace) + bar2('Clarity', r.clarity) + bar2('Engagement', r.engagement) + bar2('Specificity', r.specificity) + bar2('Warmth', r.warmth) +
            (rec.social ? bar2('Respect', r.respect) + bar2('Easy to answer', r.ease) : '') +
          '</div>' +
        '</div>' +
        '<div class="nv-grid">' +
          '<div class="nv-card">' +
            '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:10px">Fix these, in this order</div>' +
            (fixList || '<div class="nv-note">Nothing stood out — you held every turn.</div>') +
            '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin:14px 0 8px">What worked</div>' +
            (goodList || '<div class="nv-note">No turns recorded.</div>') +
          '</div>' +
          '<div>' +
            '<div class="nv-card">' +
              '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:10px">Your best line tonight</div>' +
              '<div style="font-size:13.5px;line-height:1.65;font-weight:600">' + E(bestLine() || '—') + '</div>' +
              '<div class="nv-note" style="margin-top:8px">Keep it. Use it three times this week in real conversations, then come back and we will build the next one.</div>' +
            '</div>' +
            '<div class="nv-card">' +
              '<div style="font-size:10px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:var(--text3);margin-bottom:10px">Homework · one action</div>' +
              '<div style="font-size:13px;line-height:1.65">' + E(homework(habits, sc)) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="nv-card">' +
          '<div class="nv-row" style="margin-top:0">' +
            '<button class="nv-btn" onclick="ONE_NOVA.start()">' + ic('mic', 17, '#fff', 2) + ' Run it again</button>' +
            '<button class="nv-btn ghost" onclick="ONE_NOVA.open()">Another room</button>' +
            '<button class="nv-btn ghost" onclick="ONE_NOVA.close()">Back to ONE Learn</button>' +
          '</div>' +
          '<div class="nv-note" style="margin-top:11px">Scored on ONE\'s own live speech engine (' + E('one-nova-v1') + '): pace, filler density, hedge load, sentence length, question count and concreteness were measured on your own words. ' + (SR ? 'Your audio never left the browser.' : 'You typed your lines, so only the text was measured.') + '</div>' +
        '</div>' +
      '</div>';
  }
  function bar2(label, v) {
    return '<div class="nv-bar2"><span>' + E(label) + '</span><i><u style="width:' + Math.max(2, Math.min(100, v || 0)) + '%"></u></i><b>' + Math.round(v || 0) + '</b></div>';
  }
  function homework(habits, sc) {
    const h = habits[0];
    if (!h) return 'Run the same room again at the next level up, and add one number to every answer.';
    const map = {
      fillers: 'For the next two days, whenever you feel a filler coming, stop talking instead. Silence reads as confidence; "um" reads as doubt.',
      hedges: 'Catch yourself before "I think" and "maybe". Say the sentence as a decision, then give the reason.',
      long: 'Practise one idea per sentence out loud for two minutes — record it, then count the sentences.',
      noquestion: 'This week, end every answer with a question. Two of them per conversation is the target.',
      short: 'Answer in two parts: one detail they did not have, then one question back.',
      vague: 'Before your next real conversation, write down one number you can use. Numbers are what get repeated for you.',
      weak: 'Swap three soft words this week: good→clear, nice→worthwhile, big→substantial. Say them out loud until they are automatic.',
      repeat: 'Pick three adjectives you overuse and three replacements. Use the replacements until they feel natural.',
      fast: 'Read one paragraph aloud at 150 words a minute, then again at 165. Land every ending.',
      slow: 'Practise a 30-second version of your answer at a quicker pace so the energy carries.',
      pushy: 'Write down the thing you actually want from them, in one sentence, with nothing demanded. Say it out loud three times before you ever send it.',
      body: 'For the next week, compliment one thing a person CHOSE — a jacket, a decision, a joke — every day. Never the body, not once.',
      demand: 'Rewrite your last five messages as questions instead of instructions. "Give me" becomes "would you".',
      pressure: 'Send one ask, then put the phone down for two hours. Chasing is a pace problem before it is a word problem.'
    };
    return (map[h.key] || 'Run this room again tomorrow — repetition is what moves the score.') + ' Then bring it back to "' + sc.title + '" and I will measure it.';
  }

  function openReport() {
    ensureStyles();
    if (!stage()) {
      const el = document.createElement('div');
      el.id = 'novaStage'; el.className = 'nv-stage';
      document.body.appendChild(el);
    }
    const last = STORE_().sessions[STORE_().sessions.length - 1];
    if (!last) return open();
    if (!S) S = freshSession(scenarioBy(last.scenario), {});
    renderReport(last, 0);
  }

  /* ============================================================== PUBLIC == */
  const N = {
    scenarios: SCENARIOS,
    lines: LINES_LIB,
    manner: MANNER,
    useLine: useLine,
    open: open,
    close: close,
    start: start,
    end: end,
    mic: mic,
    pass: pass,
    hush: hush,
    pick: pick,
    submitTyped: submitTyped,
    toggleVoice: toggleVoice,
    openReport: openReport,
    analyze: analyze,
    modelLine: modelLine,
    coach: coachLines,
    brief: briefLines,
    homework: homework,
    live: function () { return !!S && S.mode === 'live'; },
    transcript: function () { return S ? S.msgs.slice() : []; },
    stats: function () { return { sessions: STORE_().sessions.slice(), habits: Object.assign({}, STORE_().habits), best: STORE_().best }; },
    face: FACE,
    camera: camera,
    cameraOn: function () { return !!SELF.stream; },
    /** Wire ONE AI (or the IONOS relay behind it) in as the open-ended half. */
    setProvider: function (fn) { PROVIDER = typeof fn === 'function' ? fn : null; return true; },
    hasProvider: function () { return !!PROVIDER; }
  };
  /* Installed at load, not on open(): her room must never appear unstyled for
     the first frame, and the stage is built from scratch every time. */
  try { ensureStyles(); } catch (e) {}

  window.ONE_NOVA = N;
  try { console.log('%c ONE Nova ready ','background:#6C5CE7;color:#fff;border-radius:4px'); } catch (e) {}

  /* The Academy owns the entry points; wire them as soon as it is on the page. */
  let tries = 0;
  const wire = setInterval(function () {
    tries++;
    const A = AC();
    if (A) {
      try { A.openNova = function (opts) { open(opts || {}); return true; }; } catch (e) {}
      clearInterval(wire);
    } else if (tries > 120) clearInterval(wire);
  }, 500);

  /* If ONE AI is on the page, let it launch the room in plain language, and
     give it Nova as the open-ended brain when no other provider is wired. */
  let aiTries = 0;
  const wireAi = setInterval(function () {
    aiTries++;
    const AI = window.ONE_AI;      if (AI && AI.register) {
      try {
        AI.register({
          id: 'nova.room',
          label: 'Live speaking room with Nova', group: 'learning',
          words: ['nova', 'speak with nova', 'talk to nova', 'with nova', 'practise speaking', 'practice speaking', 'live tutor', 'live speaking', 'small talk practice', 'articulation practice', 'speaking coach', 'live room'],
          avoid: [/quiz/i],
          priority: 1.15,
          run: function (a) {
            const t = String((a && a.entityText) || '').toLowerCase();
            const hit = SCENARIOS.filter(function (s) { return t.indexOf(s.slug) >= 0 || t.indexOf(s.title.toLowerCase()) >= 0; })[0];
            open({ scenario: hit ? hit.slug : undefined });
            return { ok: true, say: 'Nova is live' + (hit ? ' in "' + hit.title + '"' : '') + ' — she listens, corrects and scores every turn.' };
          }
        });
      } catch (e) {}
      clearInterval(wireAi);
    } else if (aiTries > 120) clearInterval(wireAi);
  }, 500);
})();
