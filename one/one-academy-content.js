/* ============================================================================
 * ONE Academy — shipped content library (offline-first)
 * ----------------------------------------------------------------------------
 * Why this file exists. The Academy catalogue is served by /academy/catalog and
 * a course by /academy/course/:slug — correct for long-form catalogue data, but
 * it means the flagship training product (the Small Talk program and its
 * "Improve Your Small Talk Quiz") only exists while the API answers. A learner
 * on a weak connection, a stale token, or a half-deployed backend got an empty
 * Academy.
 *
 * So the training PRODUCT ships with the app: the complete Small Talk course,
 * its stage structure, its scored quiz bank, and an end-of-course quiz for every
 * other ONE Academy course. The engine (one-academy.js) prefers the server when
 * the server has the slug, and falls back to THIS library when it does not, so
 * every course always opens and every course always has a quiz.
 *
 * Shape mirrors the server payload exactly (courses → modules → lessons), so no
 * renderer needs to know which source a lesson came from.
 *
 *   lesson body markup:  "## Heading" · "- bullet" · "> say it like this" · "do:" line
 *   quiz:                { title, blurb, pass, level, questions:[{q,opts,a,why}] }
 * ========================================================================== */
(function () {
  'use strict';
  if (window.ONE_ACADEMY_LIB) return;

  /* ---------------------------------------------------------------- lessons */
  /* Bite-sized on purpose: every lesson is one idea, one line to say out loud,
     and one thing to actually do — the Bitesy shape (bite-size → practise →
     prove it), which is what makes a lesson survivable on a phone. */
  const L = function (title, minutes, body, opts) {
    const o = opts || {};
    return { title: title, kind: o.kind || 'read', minutes: minutes, drill: o.drill || null, body: body };
  };

  /* ------------------------------------------------------- SMALL TALK COURSE */
  /* Three stages, six modules, eighteen lessons. Beginner → Improver → Advanced,
     each stage self-contained: a learner can stop after stage 1 and still hold a
     real conversation. This is the program the quiz below scores. */
  const SMALL_TALK_MODULES = [
    /* ============================ STAGE 1 · BEGINNER ===================== */
    { no: 1, title: 'Module 1 · Breaking the silence (beginner)', lessons: [
      L('Why small talk decides your career', 7,
        '## The thing nobody tells you\n' +
        '- Small talk is not filler. It is the room deciding, in ninety seconds, whether you are safe to work with.\n' +
        '- Hiring managers, clients and colleagues all use it to answer one silent question: will this person be easy to talk to on a bad day?\n' +
        '- Skill is not charm. It is three moves — open, hand back, close — and every one can be rehearsed.\n' +
        '- The fear drops when the target drops: you are not trying to be interesting, you are trying to be easy to answer.\n' +
        '> I am not here to entertain you. I am here so the next five minutes are easy for both of us.\n' +
        'do: Write one sentence you could say to a stranger tomorrow morning, and say it out loud three times.'),
      L('The four safe lanes', 8,
        '## Where small talk is allowed to go\n' +
        '- Lane one, the shared here: the queue, the room, the weather, the delay, the coffee.\n' +
        '- Lane two, the work itself: what they are building, what surprised them this week, what they wish was easier.\n' +
        '- Lane three, place: where they are from, where they live now, what that place is like at this time of year.\n' +
        '- Lane four, taste: food, sport, films, travel, podcasts — anything with a real answer and no scoreboard.\n' +
        '- The three avoid-lanes: salary, politics, and anyone else\'s body. Nothing good has ever started there.\n' +
        '> What is the busiest thing on your desk this week?\n' +
        'do: Name one true line for each lane about your own week. Four lines, ready to use.',
        { kind: 'lab' }),
      L('Openers that do not sound scripted', 9,
        '## Build the opener from what is already true\n' +
        '- The reliable opener is a plain observation plus a question: cold today — have you been out yet?\n' +
        '- Second shape, the useful one: what are you working on that I would not guess from your title?\n' +
        '- Third shape, the warm one: I have heard good things about your team — what is actually going well in there?\n' +
        '- Never open with a joke you have not tested, and never open with a compliment about appearance.\n' +
        '- Openers fail from length, not from content: two sentences maximum, then stop and let them answer.\n' +
        '> I have been trying to work out what your team actually owns. What is the busiest part?\n' +
        'do: Record the 45-second opener drill in ONE — one greeting, one true detail, one question.',
        { kind: 'drill', drill: 'small-talk-open' }),
    ]},
    { no: 2, title: 'Module 2 · Keep it going — the relay rule (beginner)', lessons: [
      L('The relay rule: always hand it back', 8,
        '## A conversation is a relay, not an interview\n' +
        '- Every answer you give should end with something they can pick up: a detail plus a question.\n' +
        '- The one-line addition rule: answer, add one detail, then ask. Never answer in a single word.\n' +
        '- If you only ask, you interrogate. If you only answer, you perform. Alternate.\n' +
        '- Hand back to THEIR last line rather than changing the subject — that is what being listened to feels like.\n' +
        '- Two relays in is already a conversation. Three is a good one.\n' +
        '> It took me three attempts. What was it like the first time you tried it?\n' +
        'do: Run the relay drill for 60 seconds and count how many questions you hand back. Target: two.',
        { kind: 'drill', drill: 'small-talk-relay' }),
      L('Questions that make people like you', 8,
        '## Say better, not more\n' +
        '- Ask the second question, not the first: not did you enjoy it, but what was the best part of it.\n' +
        '- Ask about the process, not the outcome: what was harder than you expected?\n' +
        '- Ask about a choice: how did you decide to do it that way? — people love explaining a decision.\n' +
        '- Avoid the question stack. One question, then silence; two at once reads as a form.\n' +
        '- Match their energy: if they answer in five words, take four, not fifty.\n' +
        '> What was harder than you expected with that one?\n' +
        'do: Rewrite three questions you normally ask into their "second question" version.'),
      L('Listening signals on a call', 7,
        '## Silence is not absence\n' +
        '- On a video call the other person cannot see you breathe, so the small signals carry the whole relationship.\n' +
        '- Use three: a short mm-hm, a single nod, and one spoken back-reference to their earlier point.\n' +
        '- The back-reference is the professional one: you said the queue cleared — did that hold all week?\n' +
        '- Never type while they talk about something that matters. It sounds like a keyboard, and it is heard as disinterest.\n' +
        '- Ending well: name one thing you will do, then say thank you and stop talking first.\n' +
        '> You said the queue cleared by Thursday — did that hold, or did it creep back?\n' +
        'do: In your next call, make one spoken back-reference to something they said earlier in the same call.'),
    ]},

    /* ============================ STAGE 2 · IMPROVER ===================== */
    { no: 3, title: 'Module 3 · Reading the room and matching tone (improver)', lessons: [
      L('Reading the room in the first ten seconds', 8,
        '## Diagnose before you talk\n' +
        '- Read three dials before you speak: pace, volume and how the room is standing or sitting.\n' +
        '- Busy room, fast pace, standing: match it with short lines and get to the point.\n' +
        '- Quiet room, low volume, seated: match it with one calm true line, and let the pause sit.\n' +
        '- Look for the third person: the one not talking is usually the one deciding. Bring them in with a question by name.\n' +
        '- Never open at a volume above the room. Volume that does not match reads as pressure.\n' +
        '> Sam, you have been quiet — what is your read on it?\n' +
        'do: Next meeting, notice pace and volume before you reply, then deliberately match them.'),
      L('Register: how to shift gears without changing character', 9,
        '## Same person, different room\n' +
        '- Register is the amount of ceremony you use. Boardroom, client call and team drinks are three registers, one you.\n' +
        '- The dials: contractions, slang, sentence length, and how precisely you name things.\n' +
        '- Going formal is easy: full sentences, full names, no shortcuts, one idea per sentence.\n' +
        '- Going relaxed is easier: contractions on, names shortened, one honest reaction before the business.\n' +
        '- The mistake is staying in one register all day: formal with your own team reads as distant; casual with a client reads as thin.\n' +
        '> Throwaway: 30 seconds, then we get into the numbers — is that alright with you?\n' +
        'do: Write your own one-sentence transition from small talk into business, formal and relaxed versions.'),
      L('Culture, countries and the honest question', 10,
        '## Work with everyone, insult nobody\n' +
        '- The world is the room now: forty accents in one call is normal, so the goal is warmth plus clarity, never mimicry.\n' +
        '- Ask about place with curiosity, not audit: what is it like where you are right now, at this hour?\n' +
        '- Names: repeat it once immediately, then use it, and if you are unsure, ask plainly and move on. Unsure is fine; pretending is not.\n' +
        '- Holidays, food and football travel everywhere. Politics, religion and local conflict do not.\n' +
        '- If you get it wrong, correct it in one sentence and continue. Over-apologising costs more than the slip.\n' +
        '> I want to get that right — is it Oko-n-jo, or O-ko-njo?\n' +
        'do: Learn to say three colleagues\' names exactly as they say them, and use them this week.',
        { kind: 'lab', drill: 'accent-clarity' }),
    ]},
    { no: 4, title: 'Module 4 · Stories, humour and the 30-second anecdote (improver)', lessons: [
      L('The 30-second anecdote', 9,
        '## Structure beats talent\n' +
        '- One anecdote, four beats: set the scene in one line, name the problem, give the turn, land the result.\n' +
        '- Set the scene with a time marker: last Thursday, second interview of the day.\n' +
        '- The turn is the whole point — the sentence where something changed. Build to it and say it plainly.\n' +
        '- Land with a number or a visible change, never with a morale lesson about yourself.\n' +
        '- Thirty seconds: long enough to be interesting, short enough that nobody checks their phone.\n' +
        '> The queue dropped from two hours to forty minutes because we stopped asking people to repeat themselves.\n' +
        'do: Write one real 30-second anecdote as four beats, then say it and time it.',
        { kind: 'lab' }),
      L('Humour that cannot misfire', 8,
        '## Light, never sharp\n' +
        '- The safe three: self-deprecation about effort, gentle recognition of a shared annoyance, and genuine understatement.\n' +
        '- Self-deprecation must be about the process, not your competence: I have rebuilt that formula four times.\n' +
        '- Shared annoyance works once per conversation and only about the weather, the software, or the traffic.\n' +
        '- Never joke about anyone\'s job security, salary, accent, family, or the thing they just said was hard.\n' +
        '- If a joke lands badly, do not explain it. Move on with a straight face and give them the next easy line.\n' +
        '> I spent an hour on that formula, and the answer was a missing comma.\n' +
        'do: Note one understated line you could use when something goes wrong, and use it once this week.'),
      L('Warmth on camera, and the moving parts', 9,
        '## Eyes, hands, energy\n' +
        '- Camera position: lens at eye level, face filling a quarter of the frame, light in front and never behind.\n' +
        '- Look at the lens when you make your point, look at the screen when you listen. That difference reads as presence.\n' +
        '- Energy on camera always looks lower than it feels: add ten percent and you land at true. Never shout.\n' +
        '- Hands visible and still between points. Fidgeting on camera is louder than on video it looks.\n' +
        '- Smile once, early, in the first five seconds. It sets the tone for everything you say afterwards.\n' +
        '> Let me take that in for a second, then I will give you the summary — is that okay?\n' +
        'do: Run the accent-clarity drill, recording on camera, and watch it back once with the sound off.',
        { kind: 'drill', drill: 'accent-clarity' }),
    ]},

    /* ============================ STAGE 3 · ADVANCED ===================== */
    { no: 5, title: 'Module 5 · Turning chat into opportunity (advanced)', lessons: [
      L('Networking without selling', 10,
        '## Give a reason to remember you\n' +
        '- Two things make you memorable in thirty seconds: what you are building, and who you can help.\n' +
        '- Name the specific, not the category: I run the support desk for a logistics platform — not I work in tech.\n' +
        '- The offer line is the whole game: if you are ever stuck on escalations, I am happy to look — that is how a card is earned.\n' +
        '- Ask what they are struggling with and listen for the noun. The noun is the opening for a follow-up.\n' +
        '- Leave one hook: an article, a template, an introduction — something small, sent tomorrow.\n' +
        '> I put together a two-page escalation template. May I send it to you?\n' +
        'do: Write your 30-second introduction with the what and the offer, then read it into the recorder.',
        { kind: 'lab' }),
      L('Follow-ups that get replies', 9,
        '## The second message decides it\n' +
        '- Send within twenty-four hours, while the conversation is still warm in their memory.\n' +
        '- Open with the thing THEY said, not with yourself: you mentioned the migration was dragging.\n' +
        '- Give before you ask: attach or summarise what you offered, in a form they can forward.\n' +
        '- One clear question, one clear ask, one line on how you met. Three sentences, no paragraphs.\n' +
        '- If they do not reply, one follow-up after five days, then stop. Silence with grace is a reputation too.\n' +
        '> No rush at all — I know quarter-end is heavy. The template is attached if it is useful.\n' +
        'do: Draft a follow-up to your most recent conversation using the four rules. Do not send it yet.'),
      L('Difficult conversations, warm but firm', 10,
        '## Disagree without friction\n' +
        '- Name the shared goal first: we both want the release out on Friday.\n' +
        '- Then the fact, unadorned: the QA window closes at two, not four.\n' +
        '- Then the question that hands back control: what would you trade to keep Friday?\n' +
        '- Never argue about the person; argue about the constraint. Constraints can be solved, people cannot.\n' +
        '- Close with one commitment and a time, said in a steady voice: I will have the list to you by noon.\n' +
        '> We both want it out on Friday. The window closes at two — what would you trade to keep the date?\n' +
        'do: Run the de-escalation drill and score your tone under pressure.',
        { kind: 'drill', drill: 'de-escalation' }),
    ]},
    { no: 6, title: 'Module 6 · Awkwardness, exits and recovery (advanced)', lessons: [
      L('Exits that leave people warmer', 8,
        '## End it on purpose\n' +
        '- The three-part exit: one warm line about the conversation, one honest reason, one thing for next time.\n' +
        '- Honest reason beats invented reason: I have to get back to the desk before the next slot, not I must run.\n' +
        '- Name something they said, so they can see you were listening: I am going to borrow that autosave idea.\n' +
        '- The professional version closes the loop: I will send that over tonight, and let us speak next week.\n' +
        '- Leave before the conversation decays. One good exchange beats three fading minutes.\n' +
        '> I am going to borrow the autosave idea — I will send over the template tonight.\n' +
        'do: Memorise one exit for colleagues, one for clients, one for events. Say each out loud once.'),
      L('Recovering a bad moment', 9,
        '## The wrong-footed, the unheard and the over-shared\n' +
        '- Forgot a name: be plain and light — your name has gone completely, remind me — then use it immediately.\n' +
        '- Talked too long: stop mid-sentence, name it once, hand it back: I have gone on. What is your read?\n' +
        '- Said something that landed wrong: correct the fact, not the tone; apologise in one clause and continue.\n' +
        '- Went blank: buy time with a real question. What is the part you are least sure about? is always available.\n' +
        '- Over-shared: do not chase it. Ask them something real, and let the earlier thing go quiet.\n' +
        '> I have gone on a bit. Tell me where I am wrong on this.\n' +
        'do: Write your recovery line for going blank, and practise it once with the timer running.'),
      L('Your 30-day small talk plan', 12,
        '## Turn the program into a habit\n' +
        '- Week one, open: one new conversation a day, thirty seconds, no goal beyond a name and one question.\n' +
        '- Week two, relay: in every conversation, hand back at least twice and count it.\n' +
        '- Week three, stories: land one 30-second anecdote in a real conversation, with a number in it.\n' +
        '- Week four, opportunity: one offer, one follow-up, one exit that leaves the door open.\n' +
        '- Score yourself on Sundays against the same three dials the quiz uses: warmth, clarity, control.\n' +
        '> Thirty days, four habits, one room at a time.\n' +
        'do: Write your week-one day-one conversation — who it is with, and your exact opening line.',
        { kind: 'lab' }),
    ]},
  ];

  /* ------------------------------------------------------------- QUIZZES --- */
  /* One quiz per course, always scored, always with a reason for every answer.
     The reason is the product: a learner who is told WHY remembers it, and the
     review screen turns a wrong answer into the next lesson. */
  function Q(q, opts, a, why) { return { q: q, opts: opts, a: a, why: why }; }

  const SMALL_TALK_QUIZ = {
    slug: 'small-talk',
    title: 'Small Talk Course | Improve Your Small Talk Quiz',
    blurb: 'Eighteen questions across the three stages. Scores are given with the reason — pass mark 80%. Retake it as many times as you like; your best score is kept.',
    pass: 80, level: 'all levels', course: 'small-talk-confidence',
    questions: [
      /* stage 1 — beginner */
      Q('It is 9:04am and you are standing next to a colleague you have never met. What is the strongest opener?',
        ['I love your shoes today.', 'That queue at the coffee machine is something else — have you braved it yet?', 'So, what do you do?', 'Do you know where I should sit?'], 1,
        'A shared here-and-now observation plus a light question gives them an easy, true answer. Compliments about appearance, "what do you do", and asking for directions all put work on them or cross a line.'),
      Q('You want to be seen as easy to talk to, not interesting. Which target is right?',
        ['Make them laugh at least once.', 'Have one impressive story ready.', 'Be easy to answer, so the conversation keeps moving.', 'Ask as many questions as possible.'], 2,
        'Interest is not the goal — ease is. People remember how light a conversation felt, not how clever the opening was.'),
      Q('Which of these is in one of the four safe lanes?',
        ['How much do you earn?', 'Food, travel, place and the work itself.', 'Which political party is right?', 'Whether they are planning a family.'], 1,
        'Salary, politics and personal life are the three avoid-lanes. The safe lanes are the shared here, the work itself, place, and taste.'),
      Q('Your opener has run to four sentences and their eyes have moved away. What went wrong?',
        ['The topic was boring.', 'It was too long — openers should be two sentences, then stop.', 'You did not smile enough.', 'They are simply rude.'], 1,
        'Openers fail from length far more often than content. Two sentences, then give them the floor.'),
      Q('The best way to stop small talk feeling like an interview is:',
        ['Only talk about yourself.', 'Answer, add one detail, then hand a question back.', 'Ask three questions in a row so they keep talking.', 'Change the subject often.'], 1,
        'That is the relay rule. All asking is interrogation; all answering is performance. Alternate.'),
      Q('On a video call, which signal shows they are being heard?',
        ['Typing notes while they talk.', 'A spoken back-reference to something they said earlier.', 'Nodding constantly.', 'Saying "yeah yeah yeah" repeatedly.'], 1,
        'A back-reference ("you said the queue cleared — did that hold?") proves listening, not performance. Typing is heard as disinterest.'),

      /* stage 2 — improver */
      Q('You walk into a busy, fast-talking room. What is the correct read?',
        ['Speak louder and faster to keep up.', 'Match the pace with short lines and get to the point quickly.', 'Wait in silence until they slow down.', 'Open with a long story to change the mood.'], 1,
        'Register is matching, not competing. Mismatched volume reads as pressure; the right move is short lines at their pace.'),
      Q('What is the right way to handle an unfamiliar name on a call?',
        ['Guess and hope.', 'Ask plainly how they say it, repeat it once, then use it.', 'Avoid using their name entirely.', 'Use their first name repeatedly to seem friendly.'], 1,
        'Asking plainly costs nothing and builds trust. Guessing or avoiding is heard as either carelessness or distance.'),
      Q('You are asked about a colleague\'s country. Which question is right?',
        ['What is it like where you are right now, at this hour?', 'Is it dangerous there?', 'Why did you leave?', 'Do you miss home?'], 0,
        'Curiosity about their now is warm. Danger, reasons for leaving, and homesickness turn a colleague into a case file.'),
      Q('Which is the correct structure for a 30-second anecdote?',
        ['Set the scene, name the problem, give the turn, land the result.', 'Start with the lesson, then tell it backwards.', 'Begin with how you felt, then explain the ending.', 'Tell every detail so nothing is missed.'], 0,
        'Four beats: scene, problem, turn, result — landing on a number or a visible change, not a morale.'),
      Q('Your joke landed badly in a meeting. What next?',
        ['Explain the joke so they understand it.', 'Apologise at length to show you meant no harm.', 'Move on with a straight face and give them the next easy line.', 'Make a second, safer joke immediately.'], 2,
        'Explaining and over-apologising both keep the discomfort alive. Correct quietly, then hand the room back.'),
      Q('On camera, energy almost always needs to be:',
        ['Reduced, so you seem calm.', 'Raised about ten percent above how it feels.', 'Doubled, to be memorable.', 'Left exactly as it feels.'], 1,
        'Cameras compress energy. Ten percent more lands at true — shouting lands at false.'),

      /* stage 3 — advanced */
      Q('In a thirty-second introduction at an event, what makes you memorable?',
        ['Your job title and company.', 'What you are building and who you can help.', 'A list of your qualifications.', 'A funny story about your week.'], 1,
        'The specific plus the offer. Categories are forgotten in seconds; a concrete thing you are building plus a way you can help is remembered and repeated.'),
      Q('A good follow-up message opens with:',
        ['Hi, just following up on our chat.', 'Apologies for the delay in writing.', 'The thing THEY said.', 'Your own CV highlights.'], 2,
        'Leading with their line proves the conversation mattered to you, not that you need something.'),
      Q('Nobody replied to your follow-up. What is the professional move?',
        ['Send three more messages over the week.', 'One further message after about five days, then stop.', 'Write it off and mark them as ignoring you.', 'Ask a colleague to chase them for you.'], 1,
        'One nudge, then grace. Silence handled well is part of your reputation.'),
      Q('You disagree with a colleague on timing. Which opening sentence is right?',
        ['We both want the release out on Friday.', 'You need to reduce scope, this is not possible.', 'I already told you the window closes at two.', 'Can we talk about this later?'], 0,
        'Name the shared goal, then the constraint, then ask what they would trade. Argue facts, never character.'),
      Q('The right way to exit a good conversation is:',
        ['Fade out while they are still talking.', 'Wait for them to leave first.', 'One warm line, one honest reason, one thing for next time.', 'Say "I should let you go" with no reason.'], 2,
        'All three parts matter, and the honest reason beats the invented one. Leaving before a conversation decays is a skill, not a snub.'),
      Q('You are halfway through a point and your mind goes blank. What is the best recovery?',
        ['Apologise for losing your train of thought.', 'Repeat your last sentence slowly.', 'Ask a real question: "What is the part you are least sure about?"', 'End the meeting early.'], 2,
        'A real question buys time and hands control back, and it never sounds like a stall because the answer is genuinely useful.'),
    ],
  };

  /* Quiz bank for the rest of the catalogue. Each one is five questions drawn
     from the actual course modules, with the reason attached, so "Improve Your
     … Quiz" exists for every professional course and not only the flagship. */
  const QUIZZES = {
    'small-talk': SMALL_TALK_QUIZ,

    'remote-foundations': { title: 'Remote Work Foundations Quiz', pass: 80, level: 'beginner',
      blurb: 'Five questions on the three screens every remote hiring manager runs, written clarity, and the setup that keeps you reliable.',
      questions: [
        Q('What three things decide a remote hiring decision?',
          ['Your degree, your years, your location.', 'Reliability, written clarity, ownership.', 'Your typing speed, your time zone, your accent.', 'Your salary expectation, your notice period, your references.'], 1,
          'Remote work is judged on those three because no one can see you work. Everything else is secondary.'),
        Q('The three-line daily update is:',
          ['Yesterday, today, blockers.', 'Hours worked, tasks touched, mood.', 'Greeting, status, goodbye.', 'A full meeting summary.'], 0,
          'Done, doing, blocked — readable in eight seconds, which is the only reason it gets read.'),
        Q('Async by default means:',
          ['Never meet.', 'Write it down, and call a meeting only when a decision needs a room.', 'Reply within five minutes at all times.', 'Work whenever you like.'], 1,
          'Asynchrony is a writing discipline, not an anti-meeting stance. Meetings are the exception for decisions, not the default for information.'),
        Q('A focus block works because:',
          ['It makes you look busy.', 'It protects one task from interruptions and ends with a shutdown ritual.', 'It fills the calendar for your manager.', 'It removes the need to plan the day.'], 1,
          'Protected time plus a defined end is what makes a deep-work day sustainable rather than heroic.'),
        Q('Your first 90-day remote plan should:',
          ['Promise shipping a major feature by day 30.', 'Prove reliability early, then take on visible scope.', 'Be kept private until the review.', 'Focus entirely on tooling.'], 1,
          'Trust first, scope second. Visible reliability is the currency that buys you the interesting work.'),
      ]},

    'comms-excellence': { title: 'Professional Communication Quiz', pass: 80, level: 'beginner',
      blurb: 'Five questions on openings, the relay rule, clean endings and disagreement that does not cost you the relationship.',
      questions: [
        Q('A greeting that does not sound scripted usually contains:',
          ['A compliment about appearance.', 'One true detail from right now.', 'A joke you have used before.', 'A direct question about their pay grade.'], 1,
          'One true detail is unhurried and unearned-proof — a script cannot fake the here and now.'),
        Q('The handoff question exists to:',
          ['Change the subject quickly.', 'Give the conversation back to them so it becomes a relay, not an interview.', 'Test whether they have time to talk.', 'Signal that you are about to leave.'], 1,
          'Handing back is what turns one-sided talk into conversation. Alternating is the whole technique.'),
        Q('How do you end a conversation cleanly?',
          ['Stop mid-sentence and walk away.', 'Wait for them to leave first.', 'One warm line, one honest reason, one thing for next time.', 'Say you have a meeting, whether or not you do.'], 2,
          'Warm, honest, forward-looking. Leaving on purpose beats waiting for the conversation to decay.'),
        Q('Disagreeing without friction starts with:',
          ['Naming the shared goal.', 'Stating exactly where they are wrong.', 'Asking for the decision to be escalated.', 'Suggesting you take it offline.'], 0,
          'The shared goal makes the constraint the problem, instead of the person.'),
        Q('When you apologise and recover, you should:',
          ['Correct the fact, apologise once, then continue.', 'Apologise repeatedly to show sincerity.', 'Explain in detail why you were misinformed.', 'Say nothing and hope it is forgotten.'], 0,
          'One correction, one apology, keep moving. Length turns a slip into an event.'),
      ]},

    'articulation-clarity': { title: 'Articulation & Voice Clarity Quiz', pass: 80, level: 'beginner',
      blurb: 'Five questions on pace, endings, fillers, numbers and keeping a steady voice when the room is difficult.',
      questions: [
        Q('A comfortable professional pace is roughly:',
          ['90-110 words per minute.', '130-155 words per minute.', '170-190 words per minute.', 'As fast as you can without stumbling.'], 1,
          '130-155 wpm is fast enough to hold attention and slow enough to finish your endings.'),
        Q('The fastest clarity win available to almost anyone is:',
          ['Slowing down overall.', 'Finishing your final consonants.', 'Lowering your pitch.', 'Speaking more quietly.'], 1,
          'Endings carry the meaning of the word. Swallowed endings are the single most common cause of being asked to repeat yourself.'),
        Q('Fillers should be replaced with:',
          ['A longer pause.', 'Silence.', 'A louder tone.', 'A hand gesture.'], 1,
          'Silence is heard as thinking, and it costs nothing. "Um" is heard as uncertainty and it costs the sentence.'),
        Q('Reading a reference number aloud, you should:',
          ['Say the digits slowly, one at a time.', 'Group digits in pairs and group the number again at the end.', 'Read it as one large figure.', 'Ask someone else to repeat it.'], 1,
          'Grouping gives the listener chunks to hold, and reading it back converts a risky number into a confirmed one.'),
        Q('Under pressure, a steady voice is protected by:',
          ['Speaking faster to get it over with.', 'Breath support and an unraised pitch, especially on the final number.', 'Raising your volume.', 'Apologising for being nervous.'], 1,
          'Pitch rises before volume does. Breath plus a deliberate pitch hold is what sounds senior.'),
      ]},

    'interview-mastery': { title: 'Interview Mastery Quiz', pass: 80, level: 'intermediate',
      blurb: 'Five questions on the 90-second introduction, STAR without waffle, gaps, salary and the questions you ask them.',
      questions: [
        Q('"Tell me about yourself" in 90 seconds should follow:',
          ['Past, present, personal history.', 'Present, past with one measured result, future tied to the role.', 'Education, hobbies, ambition.', 'Everything in your CV in order.'], 1,
          'Present first so they can place you, one proof, then why this specific role — and stop at ninety seconds.'),
        Q('A STAR answer is ruined most often by:',
          ['Too much situation and not enough result.', 'Naming the result first.', 'Using numbers.', 'Keeping it to 45 seconds.'], 0,
          'One sentence of situation. The value is in what YOU did and the measured result.'),
        Q('They say you lack experience with X. The professional response is:',
          ['Argue that X is not important.', 'Show the closest transferable thing you have done, with a number.', 'Promise to learn it quickly.', 'List the tools you have used instead.'], 1,
          'Nearest-neighbour evidence with a measured outcome beats a promise. Managers buy transfer, not intentions.'),
        Q('Asked about salary, you should:',
          ['Name your ideal figure immediately.', 'Ask for the budgeted band first, once, and give a researched range if pushed.', 'Refuse to answer.', 'Give a range starting far above your target.'], 1,
          'Ask once, calmly, and never with a raised pitch. Giving a researched range is fine; naming a wish is not.'),
        Q('The questions that make you look senior are about:',
          ['Salary and holiday entitlement.', 'How the team decides, what success looks like at 90 days, and what is currently hard.', 'Whether they offer remote work.', 'Their competitors.'], 1,
          'Those three show you are already thinking like the person doing the job.'),
      ]},

    'cv-profile': { title: 'CV & Profile Quiz', pass: 80, level: 'beginner',
      blurb: 'Five questions on the 30-second scan, bullets with numbers, keywords done honestly and a profile that matches the advert.',
      questions: [
        Q('In the first 30 seconds, a recruiter reads:',
          ['Your education in detail.', 'Your current title, the most recent bullets and the dates.', 'Your hobbies.', 'Your full employment gap history.'], 1,
          'The scan is title, recent evidence, dates. Everything else is read (or not) after that.'),
        Q('The strongest bullet shape is:',
          ['Responsible for the team\'s reporting.', 'Verb, object, number.', 'I was tasked with improving processes.', 'Hard-working professional with great communication skills.'], 1,
          'Verb, object, number. "Cut first response from two hours to forty minutes" survives the scan; adjectives do not.'),
        Q('Keywords should be handled by:',
          ['Repeating the advert\'s words in a white-on-white block.', 'Matching the advert honestly with the vocabulary of your real work.', 'Listing every tool you have ever opened.', 'Ignoring them entirely.'], 1,
          'Honest matching passes the filter and the interview. Stuffing fails both, and the white-text trick is a rejection in most ATS systems.'),
        Q('If you have a gap in your history, the right move is:',
          ['Leave it unexplained and hope.', 'Name it briefly with what you did during it — study, care, contract work.', 'Extend the previous role\'s dates.', 'Hide the dates altogether.'], 1,
          'A one-line honest account closes the question before it is asked. Invented dates are a dismissal risk.'),
        Q('Your profile headline should be:',
          ['Open to opportunities.', 'The role you want plus one proof point.', 'Your full name and phone number.', 'A quote you like.'], 1,
          'Targeting plus proof is what makes a recruiter search you out rather than skim past you.'),
      ]},

    'customer-support-pro': { title: 'Customer Support Pro Quiz', pass: 80, level: 'beginner',
      blurb: 'Five questions on first response, de-escalation, clarification, escalation and the metrics your manager reads.',
      questions: [
        Q('A customer\'s first message is angry and vague. Your first reply should:',
          ['Ask a short clarifying question AND state what you can do now.', 'Explain the policy in full.', 'Apologise for six lines.', 'Escalate to a manager.'], 0,
          'Two jobs at once: acknowledgement plus one piece of forward motion. Policy explanations read as defensiveness.'),
        Q('De-escalation order is:',
          ['Cause, then impact, then action.', 'Impact, then what you can do now, then a commitment with a time.', 'Apology, apology, apology, action.', 'Explain the delay first so they understand.'], 1,
          'Name the impact before the cause. The cause arrives when the customer is calm enough to hear it.'),
        Q('First response time is measured because:',
          ['It is easy to measure.', 'It is the strongest driver of satisfaction — the clock starts when they write, not when you reply.', 'It reduces ticket count.', 'It is required by law.'], 1,
          'Silence is read as being ignored. Even a holding reply with a time on it defends the relationship.'),
        Q('The clarifying question should be:',
          ['Closed, so they can answer in one word.', 'Specific and single, naming the thing you actually need.', 'A form with several fields.', 'Avoided, since it delays resolution.'], 1,
          'One precise question resolves more tickets than three round trips. Ambiguity is the main cause of reopen.'),
        Q('A good escalation includes:',
          ['A complaint summary and a demand.', 'Symptoms, what you have tried, the impact, and what you need from the next owner.', 'A copy of the whole thread.', 'An apology for failing.'], 1,
          'The next owner needs enough to act without asking. Warm handovers keep the customer from repeating themselves.'),
      ]},

    'va-mastery': { title: 'Virtual Assistant Mastery Quiz', pass: 80, level: 'beginner',
      blurb: 'Five questions on inbox ownership, calendar defence, scope, confidentiality and proving value to a client you never meet.',
      questions: [
        Q('The single fastest way to be trusted by a remote client is:',
          ['Reply within 30 seconds at all hours.', 'Close the loop on every task with one line of proof.', 'Send a weekly long report.', 'Say yes to every request.'], 1,
          'The loop is the proof: it is done, here it is, here is what I assumed. Silence is what ruins remote assistants.'),
        Q('Calendar defence means:',
          ['Rejecting meetings you dislike.', 'Protecting the client\'s focus blocks and protecting your own working windows.', 'Booking over everything.', 'Refusing all invitations on their behalf.'], 1,
          'Both sides of the same job: their deep-work time and your own capacity, defended without asking permission every time.'),
        Q('A request arrives outside your agreed scope. You should:',
          ['Do it silently to stay valuable.', 'Say yes, and name the trade: I can do this, which of these moves to next week?', 'Refuse without an alternative.', 'Do half of it.'], 1,
          'Naming the trade keeps the relationship honest and keeps the deadline real. Silent yes is how a good assistant burns out.'),
        Q('Confidentiality in practice looks like:',
          ['A signed agreement only.', 'Least access, separate folders, no forwarding outside, and no details in social posts.', 'Trusting the client\'s own security tools.', 'Hiding your screen from no one in particular.'], 1,
          'Agreements set expectations; habits protect the client. Least access plus deliberate forwarding discipline is the daily version.'),
        Q('Proving value monthly without a manager looking over your shoulder means:',
          ['Tracking hours meticulously.', 'Reporting outcomes: what changed, what was saved, what was fixed.', 'Sending an availability note.', 'Asking for more feedback.'], 1,
          'Hours are a cost; outcomes are value. A short outcome log is what renews a contract.'),
      ]},

    'spreadsheets-data': { title: 'Spreadsheets & Data Quiz', pass: 80, level: 'beginner',
      blurb: 'Five questions on clean tables, lookups, pivot tables, believable charts and a formula a colleague can inherit.',
      questions: [
        Q('The most valuable habit in a spreadsheet is:',
          ['Colour-coded cells.', 'One clean table: one header row, one record per row, no merged cells.', 'Freezing the top row.', 'Naming the file clearly.'], 1,
          'Every lookup, pivot and formula assumes that structure. Merged cells and blank rows break all three.'),
        Q('VLOOKUP fails mostly because:',
          ['It is old.', 'The key is not first, or the lookup text has stray spaces.', 'The numbers are too large.', 'The sheet is too wide.'], 1,
          'Trim and format the key, put it first, and VLOOKUP/XLOOKUP behaves. The tool is rarely the problem.'),
        Q('A pivot table gives you:',
          ['Charts only.', 'Grouped sums and counts without writing formulas by hand.', 'Formatting.', 'Email automation.'], 1,
          'Group-by and aggregate is a pivot table. It is the fastest way to answer "what does this data actually say?"'),
        Q('The chart that most often misleads people is:',
          ['A line chart with a labelled axis.', 'A bar chart truncated at zero.', 'A pie chart with four slices.', 'A scatter plot.'], 1,
          'Cutting the axis exaggerates differences. Start bars at zero, every time, or the chart is a claim, not evidence.'),
        Q('A formula a colleague can inherit has:',
          ['One long nested expression.', 'Named ranges or headers, no magic numbers, and a note on what it assumes.', 'Hidden helper columns.', 'Hard-coded dates.'], 1,
          'Named inputs and stated assumptions turn a formula into something the team can trust and change safely.'),
      ]},

    'cyber-essentials': { title: 'Cyber Essentials Quiz', pass: 80, level: 'beginner',
      blurb: 'Five questions on phishing patterns, MFA, password managers, the first hour after an incident, and what never leaves your machine.',
      questions: [
        Q('The four signals of a phishing email are:',
          ['Long, formal and from HR.', 'Mismatched domain, urgency, unexpected attachment or payment change.', 'An unfamiliar sender photo.', 'It arrived outside office hours.'], 1,
          'Domain, urgency, attachment or payment change. Check the domain character by character before anything else.'),
        Q('For accounts that matter, use:',
          ['A long password you reuse everywhere.', 'An app-based one-time code or a hardware key, plus a password manager.', 'A password based on a phrase.', 'SMS codes on every account.'], 1,
          'MFA defeats credential reuse, and a manager makes that practical. SMS is better than nothing and worse than an app code.'),
        Q('A supplier emails asking to change bank details urgently. You should:',
          ['Change them and confirm by reply.', 'Verify by phone on a number you already have, and never from the email.', 'Ask your finance team to decide.', 'Reply asking for the account name in writing.'], 1,
          'Payment-change fraud is social engineering, and a reply just confirms you are in. A known-good number is the control.'),
        Q('In the first hour after a suspected breach:',
          ['Delete the email immediately.', 'Contain, preserve, document, notify.', 'Rebuild the machine straight away.', 'Warn only your own team.'], 1,
          'Deleting destroys evidence, and rebuilding hides the cause. Contain access, keep the artefact, write the timeline, tell the right people.'),
        Q('What never goes into a general-purpose AI tool?',
          ['Public marketing copy.', 'Customer records, credentials, contracts and anything under an NDA.', 'Your own draft paragraph.', 'An anonymised problem statement.'], 1,
          'Anything confidential, identifying or contractual. Anonymise before you paste, or do not paste.'),
      ]},

    'cloud-foundations': { title: 'Cloud Foundations Quiz', pass: 80, level: 'beginner',
      blurb: 'Five questions on regions, object storage, the shared responsibility model, cost surprise and least privilege.',
      questions: [
        Q('A region is chosen mainly on:',
          ['Price alone.', 'Latency to users, data-residency rules, service availability and cost.', 'The provider\'s marketing.', 'Whatever the last project used.'], 1,
          'Four real constraints. Residency and latency decide the shortlist; availability and price pick the winner.'),
        Q('Object storage is the right choice for:',
          ['A live database.', 'Files, backups, media and logs — huge scale, cheap, served over HTTP.', 'A relational schema.', 'A message queue.'], 1,
          'Objects are cheap and durable, but they are not a filesystem and not a database.'),
        Q('In the shared responsibility model, the customer owns:',
          ['The physical data centre.', 'Their data, access and configuration.', 'The hypervisor.', 'Nothing, if they use managed services.'], 1,
          'The provider secures the cloud; you secure what is in it. Most breaches are configuration, which is the customer\'s side.'),
        Q('Cloud bills surprise teams mostly because of:',
          ['Storage costs.', 'Egress traffic, forgotten instances and unattached volumes.', 'Compute pricing.', 'Support plans.'], 1,
          'Data leaving and resources nobody remembers starting. Tag everything, and review orphaned resources monthly.'),
        Q('Least privilege means:',
          ['Everyone is an administrator for speed.', 'Each identity or service gets only the permissions its job needs.', 'Permissions are hidden from users.', 'Only the security team has access.'], 1,
          'Smallest permission set that still does the job, reviewed as roles change. It contains the blast radius of any leaked key.'),
      ]},

    'ai-productivity': { title: 'AI Productivity Quiz', pass: 80, level: 'beginner',
      blurb: 'Five questions on what AI is genuinely good at, the four-part prompt, verification and the workflows worth automating.',
      questions: [
        Q('AI tools are most reliable at:',
          ['Producing correct facts.', 'Drafting, reshaping and structuring text you already own.', 'Doing arithmetic on private records.', 'Making decisions for you.'], 1,
          'Language work, not truth work. Anything factual still needs verification against a source.'),
        Q('The four-part prompt is:',
          ['Please, thanks, quickly, kindly.', 'Role, task, context, check.', 'Question, answer, repeat, confirm.', 'Subject, body, tone, length.'], 1,
          'Role and context fix the voice; the check line ("flag anything you are unsure about") is what turns a draft into something usable.'),
        Q('Verification means:',
          ['Running it twice.', 'Checking every number, name and claim against a real source before it leaves your desk.', 'Asking the model if it is sure.', 'Reading it again carefully.'], 1,
          'Models are confident when wrong. A named source for every number is the only defence that survives contact with your manager.'),
        Q('Which workflow is worth automating first?',
          ['The meeting summary and the tone rewrite.', 'The whole quarterly report.', 'Anything involving customer data.', 'The parts you enjoy doing.'], 0,
          'High-volume, low-risk, text-only work. Start where a mistake is cheap and the repetition is real.'),
        Q('The red list — what never leaves your machine — includes:',
          ['Public blog drafts.', 'Credentials, customer data and anything under an NDA.', 'Your own meeting notes about public topics.', 'Generic code snippets.'], 1,
          'Confidential, identifying or contractual. Anonymise first, or keep it local.'),
      ]},

    'python-automation': { title: 'Python Automation Quiz', pass: 80, level: 'intermediate',
      blurb: 'Five questions on variables, lists and loops, files, pandas and making a script safe enough to hand over.',
      questions: [
        Q('Automation is essentially:',
          ['Writing hundreds of lines of code.', 'For each item: decide, then act.', 'Replacing people with scripts.', 'A type of database.'], 1,
          'A loop plus a condition. Everything else is plumbing.'),
        Q('The reason to use `with open(...)` is:',
          ['It is shorter.', 'It closes the file for you, even if the block fails.', 'It reads faster.', 'It converts the data for you.'], 1,
          'Guaranteed closure is what stops half-written files and locked handles.'),
        Q('For a messy spreadsheet, the first three pandas calls are usually:',
          ['read_excel, sort_values, plot.', 'read_excel, drop_duplicates, fillna.', 'read_excel, merge, export.', 'read_excel, describe, print.'], 1,
          'Read it, remove the duplicates, fill the holes. Group-by comes after.'),
        Q('A script is safe to hand over when it:',
          ['Works on your machine.', 'Reads secrets from the environment, logs its failures, and says in one line what it does.', 'Has comments on every line.', 'Runs without any arguments.'], 1,
          'No hard-coded credentials, visible failure handling, and a stated owner and purpose.'),
        Q('Scripts are usually scheduled with:',
          ['A calendar reminder.', 'Windows Task Scheduler or cron.', 'A shared spreadsheet.', 'Nothing — they run when opened.'], 1,
          'The scheduler makes the automation real. Anything that relies on somebody remembering is not yet automated.'),
      ]},
  };

  /* -------------------------------------------------- THE SMALL TALK COURSE  */
  const smallTalkCourse = {
    slug: 'small-talk-confidence',
    title: 'Small Talk Course',
    subtitle: 'Improve your small talk — from breaking the silence to turning a chat into an opportunity',
    category: 'Communication',
    level: 'All levels · 3 stages',
    icon: '💬',
    accent: 'linear-gradient(135deg,#7C6CF6,#22D3EE)',
    hours: 4,
    summary: 'The complete small talk program in three stages: beginner (breaking the silence and the relay rule), improver (reading the room, register, stories and warmth on camera) and advanced (networking, follow-ups, difficult conversations, exits and recovery). Eighteen bite-sized lessons, each with one line to say out loud and one thing to do, followed by the scored Improve Your Small Talk Quiz.',
    skills: ['Openers that land', 'The relay rule', 'Reading a room', 'Register shifting', '30-second anecdotes', 'Warmth on camera', 'Networking offers', 'Follow-ups that get replies', 'Difficult conversations', 'Clean exits and recovery'],
    outcomes: ['Open a conversation with anyone in two sentences and no script',
               'Keep it going by handing it back — twice, every time',
               'Match the register of any room without changing who you are',
               'Land a thirty-second anecdote with a number in it',
               'Turn small talk into one clear offer and one clean follow-up',
               'Handle blanks, bad jokes and awkward moments and keep your composure'],
    salary: 'Small talk is the entry gate to every referral, every warm lead and every promotion conversation. In remote and client-facing roles it is also the difference between being the person people ask for and the person they forget.',
    stages: ['Stage 1 · Beginner — breaking the silence', 'Stage 2 · Improver — holding a room', 'Stage 3 · Advanced — turning chat into opportunity'],
    modules: SMALL_TALK_MODULES,
  };

  /* Small talk drills already live in the server drill list; these are the
     extra levels those drills unlock in this program, keyed by drill slug. */
  const DRILL_PLANS = {
    'small-talk-open': { stage: 'beginner', rounds: 3, focus: 'Two sentences, one true detail, one question. Nothing about work targets.' },
    'small-talk-relay': { stage: 'intermediate', rounds: 3, focus: 'Hand the ball back at least twice in sixty seconds, without dead ends.' },
    'de-escalation': { stage: 'advanced', rounds: 2, focus: 'Impact first, one commitment with a time, steady pitch on the number.' },
    'accent-clarity': { stage: 'improver', rounds: 3, focus: 'Open mouth, finished endings, consistent volume, 135-155 wpm.' },
  };


  /* ========================================================================
   * ONE SELFDEV — THE HUMAN-SKILLS LIBRARY
   * ------------------------------------------------------------------------
   * Three courses, shipped like the Small Talk programme and structured from
   * the ONE SelfDev lesson sheets: bite-sized lessons, each one idea, one line
   * to say out loud, one thing to do.
   *
   *   unlock-your-charisma   fifteen lessons on presence, voice and influence
   *   corporate-english-28   twenty-eight daily ten-minute speaking challenges
   *   charisma-starter       the five-minute Bitesy entry point
   *
   * WHY SHIPPED, NOT SERVED: the same reason the Small Talk program is here —
   * a learner on a weak connection must still open the course they were sold.
   * The engine prefers the server catalogue and falls back to this library, so
   * adding a course here can never shadow a server one with the same slug.
   * ====================================================================== */

  /* -------------------------------------------------- UNLOCK YOUR CHARISMA */
  const CHARISMA_MODULES = [
    { no: 1, title: 'Module 1 · Presence — how a room reads you first', lessons: [
      L('First impression hacks', 15,
        '## The first four seconds are not a speech\n' +
        '- People read three things before you finish your name: your face at rest, your posture, and whether your voice lands on their name.\n' +
        '- The rest at the door: eyes soft, mouth neutral rather than flat, shoulders down and back, weight even on both feet.\n' +
        '- Land the NAME: repeat theirs once out loud in your first sentence. That is the whole trick — attention follows a name.\n' +
        '- Do not fill the pause that follows with a lecture. End on a question and let them take it.\n' +
        '> Good to meet you, Adaeze — thanks for making the time.\n' +
        'do: Practise your first sentence three times out loud, with a real name in it, before your next meeting.'),
      L('Build Trust with Your Voice', 11,
        '## Trust is a sound, not a feeling\n' +
        '- Four dials decide whether you sound believable: pace, pause, volume and finish. Fast speech reads as nervous, no pause reads as rehearsed.\n' +
        '- Speak on the exhale and finish your endings — swallowed word-endings are the single biggest credibility leak in a second language.\n' +
        '- Drop your volume slightly instead of raising it when somebody interrupts. A quieter voice makes a room lean in.\n' +
        '- One long pause per key point. The pause is not dead air: it is where the other person decides your sentence was true.\n' +
        '> Let me slow that down, because the number matters.\n' +
        'do: Record thirty seconds of your own update, then listen for endings you left unfinished.'),
      L('Confidence Wins', 10,
        '## Confidence is a checkpoint, not a mood\n' +
        '- You are not trying to feel confident. You are trying to be RELIABLE — say what you can do, by when, and then be right.\n' +
        '- Two sentences carry most of it: "Here is where we are" and "Here is what I need". Everything else is detail.\n' +
        '- The confidence killers, named: hedging ("just", "sort of", "maybe"), over-apologising, and answering a question nobody asked.\n' +
        '- When you do not know, say the small true sentence: "I do not have that number, I will have it by Thursday." That is confidence.\n' +
        '> Here is where we are. Here is what I need from you.\n' +
        'do: Write the two sentences for your current work, with a real date in the second one.'),
      L('Speak Up in Any Room', 10,
        '## Getting in, once, is enough\n' +
        '- Use a bridge, not a launch: "Building on that…", "Same question from the other side…", "The risk I see…".\n' +
        '- Two sentences or twelve seconds — the room grants commitment to short, sharp interventions and punishes monologues.\n' +
        '- Timing beats brilliance. Go early in a meeting, before the room has decided who talks.\n' +
        '- If you were passed over, do not chase the moment: say "I will pick that up" at the next natural pause, then speak in the next minute.\n' +
        '> Building on that — one number I want on the table.\n' +
        'do: Prepare your bridge sentence before your next meeting and use it in the first five minutes.'),
      L('Storytelling Secrets', 13,
        '## Twenty seconds, four beats\n' +
        '- Structure: situation, complication, turn, number. Four short beats, no scenery, no subplots.\n' +
        '- Name one person and one place; everything else stays abstract. Detail is what makes it real, but only one detail.\n' +
        '- End with the number — a result, a date, an amount. A story without a number is an anecdote.\n' +
        '- Ask for the response instead of landing a punchline: "Which part is closest to what you see?"\n' +
        '> We were three weeks late on deliveries. The fix cost us nothing — a Tuesday call. It took delivery to 96%.\n' +
        'do: Write one work story in four beats and say it out loud twice, timed under twenty-five seconds.'),
    ]},
    { no: 2, title: 'Module 2 · Signals — reading people and holding your line', lessons: [
      L('Body language', 15,
        '## The body you can actually control\n' +
        '- Face their words, not your screen: one turned torso does more for a conversation than any script.\n' +
        '- Hands visible and still. Fidgeting is read as uncertainty even when it is only habit; put a notebook under yours if needed.\n' +
        '- Mirror pace and volume, never posture. Copying somebody\'s lean reads as mockery; matching their tempo reads as attention.\n' +
        '- Watch three tells in others: feet pointing away, a second glance at the door, a smile that starts before the eyes. Then shorten your point.\n' +
        '> Let me finish this in one sentence, then you tell me where the doubt is.\n' +
        'do: Video-call yourself for sixty seconds and count how many times your hands move.'),
      L('Read People Like a Pro', 15,
        '## Read intent, not emotion\n' +
        '- Ask what a person needs in this conversation: a decision, a delay, an alibi, or credit. Most "difficult" behaviour is one of those four.\n' +
        '- Listen for what they repeat. The sentence said twice is the real agenda.\n' +
        '- Check the reading out loud: "You want this live before Friday — is that right?" A wrong guess corrected early is worth more than a right guess kept secret.\n' +
        '- Never read somebody in public. Read them, then behave as if you had not.\n' +
        '> Let me check I have this right: the deadline is the problem, not the design.\n' +
        'do: In your next meeting, say out loud one sentence you think describes what the other person wants.'),
      L('Give Tough Feedback Fast', 17,
        '## Impact, then one ask\n' +
        '- Start with the moment: "In the call this morning…". Not "you always", not "some people think".\n' +
        '- State the impact in one line, then stop talking. The silence after impact is where the change happens.\n' +
        '- Ask for one specific thing by a date: not "be better at updates" but "send the two-line update before the 10am call".\n' +
        '- Keep their dignity in the sentence: give feedback about the WORK in a room with two people, praise in the room with twelve.\n' +
        '> In the call this morning the client heard the number twice, differently. Next time, read the figure off the sheet.\n' +
        'do: Write feedback you owe somebody in three lines: moment, impact, one ask with a date.'),
      L('Handle Difficult People Smartly', 13,
        '## Nobody is difficult in the abstract\n' +
        '- The four hard types, and what they need: the interrupter needs limits, the martyr needs a receipt, the scrambler needs a structure, the silent one needs a written question.\n' +
        '- Buy time with one sentence instead of arguing: "Let me make sure I understand you."\n' +
        '- Take it offline in front of others, literally: "Two minutes after this, and we bring back one sentence." Public fights are won by whoever stays calm; private ones get fixed.\n' +
        '- Never match volume. Match brevity.\n' +
        '> Let me make sure I understand you — then we settle it in one minute.\n' +
        'do: Name the hard type in your week and choose the sentence you will use, before they speak.'),
      L('Say "No" and be likable', 10,
        '## A no with a door in it\n' +
        '- The shape: what you CAN do, the limit, and one alternative. Three sentences, no apology chain.\n' +
        '- No reasons. Reasons invite negotiation; a boundary does not.\n' +
        '- Offer the next best thing you will genuinely do: "I cannot take this today; I can give you an hour on Thursday."\n' +
        '- Then stay warm. The tone carries the message: steady, unhurried, no edge.\n' +
        '> I will not get to that this week. What I can do is review it Thursday at two.\n' +
        'do: Write your no for the next thing you plan to say yes to out of habit.'),
    ]},
    { no: 3, title: 'Module 3 · Command — pace, conflict and the perfect pause', lessons: [
      L('Interrupt Smoothly', 10,
        '## Interrupting is a skill, not a sin\n' +
        '- Use the name: a first name said once lands harder than a raised hand in a room of five.\n' +
        '- Bridge into the gap, do not climb over the sentence: "Before we leave that point…"\n' +
        '- Two sentences maximum, then hand the floor back by name. The room remembers who kept it civil.\n' +
        '- If you are interrupted, do not restart. Say "one more line", finish it, then stop. Volume is never the fix.\n' +
        '> Before we leave that point — one number, then back to you, Sam.\n' +
        'do: Pick the bridge you will use in your next meeting and use it once.'),
      L('Defuse Any Conflict', 15,
        '## Impact first, commitment second\n' +
        '- Name the impact on the work, not the wrongness of the person: "We have two versions of the date in the client\'s inbox."\n' +
        '- Then one commitment with a time, and who owns it.\n' +
        '- Do not use the phrase "I understand how you feel" unless you can name the feeling accurately. It is read as a technique.\n' +
        '- Keep your pitch down and steady on the number you are defending. The tone is the message at 1am.\n' +
        '> The client has two versions of the date. I will send one corrected note by 6pm — you approve the wording?\n' +
        'do: Write the impact sentence for a live conflict you are in, today, without naming a person.'),
      L('Listen Like a Leader', 11,
        '## Listening is visible work\n' +
        '- Take one visible note per person in a meeting. Not decoration: notes are replayed later as evidence that you heard.\n' +
        '- Reflect one line back before you answer: "So the blocker is the approval, not the build."\n' +
        '- Ask the second question. The first question gets the official answer; the second gets the real one.\n' +
        '- Say what you will do with what you heard — and the date. Listening without a commitment sounds like agreement.\n' +
        '> The blocker is the approval, not the build. I will chase it today and tell you by five.\n' +
        'do: Replay one person\'s point back to them this week before you answer it.'),
      L('Small Talk Magic', 12,
        '## Three lanes, one exit\n' +
        '- The safe lanes: the shared here, the work itself, place and taste. One sentence each, question attached.\n' +
        '- Give before you take: a small true detail about your week makes theirs easy to answer.\n' +
        '- Find the relay — hand the conversation back at least twice per minute. Being easy to answer is the whole ambition.\n' +
        '- Exit cleanly: "Good to catch you — I want to hear how the launch goes." A clean exit makes them willing to talk again.\n' +
        '> How has the launch week treated you? I spent mine rewriting one paragraph.\n' +
        'do: Prepare one true detail and one question for the next person you meet in a lift.'),
      L('The Power of a Perfect Pause', 12,
        '## The pause is the message\n' +
        '- Three pauses worth owning: after a question (let them fill it), after your key point (let it land), before your ask (let them breathe).\n' +
        '- One full breath per pause, never a filler sound. Filler is the pause leaking.\n' +
        '- Use the pause when challenged: answer the last word of their question first, then pause, then answer.\n' +
        '- In interviews and negotiations the pause is the strongest card, because most people are afraid of it.\n' +
        '> (pause) That is the number. There is no second version of it.\n' +
        'do: In one conversation today, hold a two-second silence after your key point instead of explaining it again.'),
    ]},
  ];

  /* ------------------------------------- 28-DAY CORPORATE ENGLISH CHALLENGE */
  /* Four weekly modules, one ten-minute task a day. Days 1-10 are the lesson
     sheet verbatim; the rest build the same skill on the days that follow it —
     because a speaking habit is made by the second week, not the first. */
  const CORP_ENGLISH_MODULES = [
    { no: 1, title: 'Week 1 · Stop freezing, start speaking', lessons: [
      L('Stop Freezing Mid-Meeting', 10,
        '## The freeze has a shape, and it is beatable\n' +
        '- Freezing is not a language gap — it is a search happening out loud. Buy time with a receipt: "That is a good question, let me give you the short version."\n' +
        '- Learn four fillers that sound like thinking, not panic: "Let me take that in two parts." / "The short answer is — " / "Right, so — " / "My view is — ".\n' +
        '- Then say the simplest true sentence you have. A small accurate sentence beats a big unfinished one, every time.\n' +
        '- Recover deliberately: if you lose the sentence, stop, breathe once, restart from the last word you said. Nobody counts your restarts.\n' +
        '> Let me take that in two parts. First the answer, then the caveat.\n' +
        'do: Say your four fillers out loud five times each, then use one in your next meeting.'),
      L('Speak Up Without Overthinking', 10,
        '## Ninety seconds of nerve beats ninety minutes of rehearsal\n' +
        '- The overthinker\'s trap: waiting for the perfect moment, then losing it and staying quiet for the whole meeting.\n' +
        '- Decide once, before the meeting: one contribution, first ten minutes. Nothing else is on the plan.\n' +
        '- Say the short version. You can always add; you cannot retract a monologue.\n' +
        '- Accept imperfection openly: "I am still forming this" is a legitimate position, and it keeps your credibility intact.\n' +
        '> I am still forming this, but I think the risk is in the second half.\n' +
        'do: Write your one contribution on paper before your next meeting and say it in the first ten minutes.'),
      L('Organise Your Thoughts Fast', 10,
        '## Three slots, in order\n' +
        '- Point, reason, ask. That is the whole structure; everything else is optional.\n' +
        '- Start with the point, never with the history. English business speech is front-loaded; the headline goes first.\n' +
        '- Number your parts out loud: "Two things." A numbered answer is easier to follow AND easier to deliver.\n' +
        '- Keep the ask last and make it concrete: a decision, a date, an approval.\n' +
        '> Two things. The timeline holds, and I need one approval by Thursday.\n' +
        'do: Take a real update you owe and write it in three numbered lines. Say it out loud once.'),
      L('Sound Polished, Not Textbook', 10,
        '## Natural, not correct-for-correct\'s sake\n' +
        '- Textbook tells: "I am agree", "How do you do, sir", over-formal requests, and perfect grammar in a voice that never varies.\n' +
        '- Natural workplace cuts: "I will" becomes "I\'ll", "cannot" becomes "can\'t", "let us" becomes "let\'s" — contraction is what makes spoken English sound native.\n' +
        '- Use soft openers instead of brute politeness: "Could we", "Shall we", "Would it work if".\n' +
        '- Keep one idiom in your pocket and use it once per meeting, not three times.\n' +
        '> Let\'s take the timeline first, then I\'ll show the risk.\n' +
        'do: Read one paragraph of your own writing and say it out loud using contractions throughout.'),
      L('Warm Up Before Any Call', 10,
        '## Two minutes, four moves\n' +
        '- Move one: open the mouth wide, say "ah" five times. Tension in the jaw is what makes the first sentence sound unsure.\n' +
        '- Move two: tongue twister, once — "the thirty-three thieves". Ninety percent of the clarity problems are articulation, not vocabulary.\n' +
        '- Move three: hum for twenty seconds. It warms the resonance you need for volume without shouting.\n' +
        '- Move four: say your first sentence aloud. The first sentence is the only one with no momentum behind it.\n' +
        '> Thanks for the time — I have one update and one question.\n' +
        'do: Run the four moves before your next call, then note which sentence came out cleanest.'),
      L('Small Talk with Senior Leaders', 10,
        '## Brief, real, and about the work\n' +
        '- Senior people give you seconds, so lead with something they can answer: what you are working on, or a decision they made that landed well.\n' +
        '- Prepare two lines: one about your work with a number, one genuine question about theirs. No weather, no flattery.\n' +
        '- Match their register — shorter sentences, less preamble, no throat-clearing.\n' +
        '- Close on a follow-up promise you will keep: "I will send the number this afternoon."\n' +
        '> The migration cut our report time to four minutes. Was that decision yours?\n' +
        'do: Write your two lines today and use one within the week.'),
      L('Day 7 · Review and record', 10,
        '## Proof, once a week\n' +
        '- Record sixty seconds of yourself answering: "What did I work on this week, and what do I need?"\n' +
        '- Listen for three things only: pace, endings, filler count. Do not judge accent — it is not the metric.\n' +
        '- Write down the one sentence that came out badly, and rewrite it in fewer words. Shorter is almost always right.\n' +
        '- Keep the recording. Week four sounds nothing like week one, and that comparison is the motivation.\n' +
        '> This week I shipped the report fix. Next week I need one approval to continue.\n' +
        'do: Record the sixty seconds and count your fillers. Write the number down.'),
    ]},
    { no: 2, title: 'Week 2 · Sound clear, ask sharp', lessons: [
      L('Give Clear, Confident Updates', 10,
        '## Three lines, thirty seconds\n' +
        '- Line one: where we are. Line two: the risk. Line three: the ask, with a date and an owner.\n' +
        '- Never open with the history. If they need it, they will ask — and then you give it in one sentence.\n' +
        '- Use numbers for status ("three of five done"), not adjectives ("mostly finished").\n' +
        '- End looking at the decision-maker, not the slides.\n' +
        '> Three of five are done. The risk is the vendor\'s reply. I need a yes on the fallback by Thursday.\n' +
        'do: Convert your current status into the three lines and say it in under thirty seconds.'),
      L('Ask Sharp Questions in Meetings', 10,
        '## Questions that move a decision\n' +
        '- The four useful shapes: what does done look like; who decides; what would change your mind; by when do we know.\n' +
        '- Avoid the question that is really a speech. If your question needs a second sentence, it is an opinion — say it as one.\n' +
        '- Ask the uncomfortable one early, when the room is still flexible.\n' +
        '- After the answer, repeat the commitment back: "So the yes comes Thursday, from Finance."\n' +
        '> What would change your mind on the timeline?\n' +
        'do: Take the four question shapes into your next meeting and use one.'),
      L('Disagree Politely and Clearly', 10,
        '## Warmth and a position, at the same time\n' +
        '- Name the agreement first: "We agree the launch moves." Then the difference: "Where I land differently is the date."\n' +
        '- Use "I" for positions and "we" for the problem. Ownership softens without weakening.\n' +
        '- Offer the test: "If we are wrong, we find out in two weeks — that is cheap." Data replaces volume.\n' +
        '- Never repeat the disagreement twice in a meeting. Once on record is a position; twice is a fight.\n' +
        '> We agree the launch moves. Where I land differently is the date.\n' +
        'do: Write the one disagreement you are carrying, in two sentences, and say it to one person this week.'),
      L('Handle Tough Client Calls', 11,
        '## Their anger first, your facts second\n' +
        '- Let them finish. Then name the impact in their words: "So the report went out with the old numbers."\n' +
        '- Give the fix and the date before the explanation. Clients hear timelines, not causes.\n' +
        '- One apology, once, without "but": "That is on us. Here is what happens now."\n' +
        '- Put the commitment in writing in the same hour. Words on a call are a rumour; a written line is a promise.\n' +
        '> That is on us. Here is what happens now, and I will confirm it in writing today.\n' +
        'do: Write your own tough-call opener and the follow-up line you will send within the hour.'),
      L('Own the Room Before You Speak', 10,
        '## The eight seconds before\n' +
        '- Feet flat, both hands visible, one breath before the first word. The room takes its cue from your body, not your slides.\n' +
        '- Say your first sentence to a person, not to the screen. Eye contact is what makes a room stop talking.\n' +
        '- Do not start with "so, um, basically". Start with the point.\n' +
        '- Stand still for the opening and the close; move only between points.\n' +
        '> Here is the decision I need today.\n' +
        'do: Rehearse your opening line standing still, out loud, three times.'),
      L('Say the Number, Own the Pause', 10,
        '## Numbers are the proof, pauses are the delivery\n' +
        '- Give the number, then stop. Adding three qualifiers around a figure makes the room doubt all of them.\n' +
        '- Round deliberately: "about two hundred" for scale, exact figures for money and dates.\n' +
        '- Say units out loud: "forty thousand dollars", not "forty K". Spoken abbreviations are where clarity dies.\n' +
        '- Let them ask for the precision. You will have it ready.\n' +
        '> We saved about forty thousand dollars. (pause) That is the verified figure.\n' +
        'do: Take one number you report and say it aloud with its unit, then hold a two-second pause after it.'),
      L('Day 14 · Review and record', 10,
        '## Same test, second week\n' +
        '- Record again: one update, thirty seconds, three lines, one number.\n' +
        '- Compare with day seven for pace and filler count. Two numbers, written down.\n' +
        '- Pick the sentence you still avoid — that is next week\'s work, and it is usually a NO or a disagreement.\n' +
        '- Send the recording to nobody. This practice is for your own ears.\n' +
        '> Three of five done, one risk, one ask — and here is the figure.\n' +
        'do: Record the thirty seconds and compare both numbers with week one.'),
    ]},
    { no: 3, title: 'Week 3 · Say hard things well', lessons: [
      L('Rewrite "Sorry" Out of Your Emails', 10,
        '## Apologise once, then act\n' +
        '- Delete the opening sorry. "Sorry to bother you" tells the reader the request is probably not worth their time.\n' +
        '- Keep the accountability sorry: "The file went out late; the corrected version is attached."\n' +
        '- Replace sorry-softeners with movement: "Following up on the attached" beats "Sorry to chase you again".\n' +
        '- One sorry per thread, maximum, and never next to a deadline you need.\n' +
        '> The corrected file is attached. It is live now, and the report is clean.\n' +
        'do: Open your last three emails and delete every sorry that is not accountability.'),
      L('Interrupt Without Apology', 10,
        '## Take the gap, give it back\n' +
        '- Use the name, then the bridge: "Aisha — before we leave that, one thing."\n' +
        '- Two sentences, then the floor is theirs again. Say so out loud: "Back to you."\n' +
        '- Never apologise for interrupting in a meeting you were invited to. You are not an intruder.\n' +
        '- If it is a status meeting and you were interrupted, ask for the time you need: "One line on that, then I am done."\n' +
        '> Aisha — before we leave that, one number. Back to you.\n' +
        'do: Interrupt once, cleanly, in the next meeting you attend. Note what happened.'),
      L('Ask for the Decision', 10,
        '## Meetings end with a yes, a no, or a date\n' +
        '- Say the ask out loud with a name attached: "Sam, I need a yes or a no on the fallback by Thursday."\n' +
        '- Offer the default so silence is still progress: "If I hear nothing by Thursday, we go with option B."\n' +
        '- Never leave a meeting without writing the decision in one line, even if you have to read it back.\n' +
        '- A deferred decision is fine; an unrecorded one is not.\n' +
        '> If I hear nothing by Thursday, we go with option B. That is your default.\n' +
        'do: Take one open decision and force a date on it today — in writing.'),
      L('Present One Slide in 60 Seconds', 10,
        '## Headline, three supports, ask\n' +
        '- Read the headline out loud — never the bullet text. The slide is for them; your voice is for the point.\n' +
        '- Three supports maximum, each one sentence, each one with a number if you have one.\n' +
        '- Then the ask. Do not wait for questions before stating what you want.\n' +
        '- Finish three seconds early. Under time is the strongest possible signal of command.\n' +
        '> This is the decision. Three reasons. Here is what I need.\n' +
        'do: Take any slide you own and deliver it in sixty seconds, timed, without reading the bullets.'),
      L('Take Feedback Without Shrinking', 10,
        '## Receive, check, commit\n' +
        '- Three moves: "Thank you — let me check I have it." Then repeat the point in your own words. Then one commitment with a date.\n' +
        '- Do not defend in the first thirty seconds, even when you are right. Understanding is not agreement.\n' +
        '- Ask one clarifying question: "Which moment did you see it in?"\n' +
        '- If the feedback is wrong, say so once, calmly, later — and in private.\n' +
        '> Let me check I have it: the update needs the number in the first line. I will do that from tomorrow.\n' +
        'do: Next time you are corrected, use the three moves in order and count how the tone changes.'),
      L('Say No to a Senior Stakeholder', 10,
        '## Respect and a limit\n' +
        '- Lead with what you can do, then the limit: "I can take the review on Thursday; this week the launch takes everything."\n' +
        '- Name the trade-off in their language: "If this comes first, the launch date moves."\n' +
        '- Give the alternative in one line, and be specific.\n' +
        '- Keep the tone even and the volume down. Pressure is negotiated, not absorbed.\n' +
        '> I can take it Thursday. If it comes first, the launch moves — your call.\n' +
        'do: Write your no-with-a-door for the next request you expect from a senior stakeholder.'),
      L('Day 21 · Review and record', 10,
        '## Hard sentences, third week\n' +
        '- Record a hard conversation: the no, the disagreement, or the ask. Sixty seconds, played straight.\n' +
        '- Listen for hedging ("just", "sort of", "maybe") and count them. Target: zero in the hard sentence.\n' +
        '- Check your endings on the last three words — that is where authority leaks.\n' +
        '- Choose the one sentence you will reuse in a real conversation next week.\n' +
        '> I can take it Thursday. The launch moves if it comes first.\n' +
        'do: Record the hard version and count the hedges. Rewrite until the count is zero.'),
    ]},
    { no: 4, title: 'Week 4 · Prove it under pressure', lessons: [
      L('Handle an Angry Client', 11,
        '## Slow, specific, written\n' +
        '- Slow the tempo down as they speed up. Two slow sentences can end a five-minute escalation.\n' +
        '- Name what broke, in their words, before any cause.\n' +
        '- Give the next step and the time, in one line: "Corrected file by 4pm, then a call at 4:30."\n' +
        '- Confirm everything in writing within the hour, and never promise a time you have not checked.\n' +
        '> Here is what broke, and here is the next step at 4pm. I will put it in writing now.\n' +
        'do: Write the escalation script in three lines and keep it where you take calls.'),
      L('Run a Standup in Five Minutes', 10,
        '## Timeboxed, blocked-first\n' +
        '- Open with the clock: "Five minutes, blockers first."\n' +
        '- Each person: done, next, blocked — fifteen seconds each, no problem-solving in the standup.\n' +
        '- Park anything needing a discussion: "Take that offline with me after."\n' +
        '- Close by naming the one blocker that matters and who owns it.\n' +
        '> Five minutes, blockers first. Take the design issue offline with me.\n' +
        'do: Run your next standup with the clock announced out loud. Time it.'),
      L('Sell the Idea, Not the Slide', 10,
        '## The reason people say yes\n' +
        '- Name the audience\'s problem in their own words first. People buy the description of their own pain.\n' +
        '- One benefit, one proof, one ask. Three sentences, not three slides.\n' +
        '- Handle the first objection by agreeing with part of it: "You are right that the cost is real — that is why it is two weeks."\n' +
        '- Stop selling at the ask. Save the remaining evidence for the questions.\n' +
        '> You have described the cost twice. Here is the number that removes it.\n' +
        'do: Write the three sentences for one idea you want approved this month.'),
      L('Own a Mistake in Public', 10,
        '## Fast, specific, no theatre\n' +
        '- Say it first, before anyone else does: "The number in this morning\'s note was wrong."\n' +
        '- Name the impact and the fix in the same breath — one line each.\n' +
        '- Do not perform shame or over-apologise; the room wants correction, not a display.\n' +
        '- Move the conversation on in the same meeting. Recovery speed is the credibility.\n' +
        '> The figure in this morning\'s note was wrong. Corrected at noon, and the report is clean.\n' +
        'do: Practise the four-line version of any mistake you are currently hiding.'),
      L('Give a Status Update in 30 Seconds', 10,
        '## The three-line rhythm, under pressure\n' +
        '- Where we are, the risk, the ask. Numbers in the first line and the last line.\n' +
        '- Cut the walkthrough. If they want the journey, they will ask two questions and you already have the answers.\n' +
        '- Say "I will confirm by five" when you are unsure, then actually confirm.\n' +
        '- Land the last sentence looking up, not down at your notes.\n' +
        '> Three of five done, the vendor is the risk, and I need a yes by Thursday.\n' +
        'do: Deliver your update in thirty seconds, timed, to a colleague.'),
      L('Say the Hard Sentence Once', 10,
        '## Repetition weakens the position\n' +
        '- Say the uncomfortable sentence once, in the fewest words, then stop. Repeating it turns a position into a plea.\n' +
        '- Do not decorate it with reasons up front; the reason goes after the sentence if they ask.\n' +
        '- Keep your face and voice level. The sentence needs no emphasis.\n' +
        '- Give the other person room to answer; their first response is rarely their real one.\n' +
        '> I do not think we hit the date on the current plan.\n' +
        'do: Write the hard sentence you have been avoiding and say it out loud, once, without adding anything.'),
      L('Day 28 · Prove it', 12,
        '## Two minutes that show the four weeks\n' +
        '- Record a two-minute review: what you worked on, one number, one hard sentence, one ask.\n' +
        '- Use the structures, not the rules: three-line updates, the pause after the number, the no with a door.\n' +
        '- Compare with day one: pace, fillers, endings. Those three numbers are the whole result.\n' +
        '- Then send one real message using what you learned — a clearer update, a sharper question, a cleaner no. That is the proof.\n' +
        '> Four weeks ago I could not say this sentence without three restarts. Here it is twice.\n' +
        'do: Record the two minutes, write your three numbers, and send one clearer message today.'),
    ]},
  ];

  /* ------------------------------------------------ BITE-SIZE CHARISMA START */
  const STARTER_MODULES = [
    { no: 1, title: 'The five-minute start', lessons: [
      L('The First Sixty Seconds', 6,
        '## In, warm, out\n' +
        '- First second: face, posture, one slow breath. Nothing is said yet, and most of the impression is already made.\n' +
        '- First sentence: their name, plus one thing you are genuinely curious about.\n' +
        '- First question: something they can answer in one line and feel good about.\n' +
        '- After sixty seconds your only job is to be easy to answer. Not clever — easy.\n' +
        '> Good to meet you, Tom. What is keeping you busy this week?\n' +
        'do: Use the sixty-second opener with one real person today.'),
      L('The Voice Warm-Up', 5,
        '## Four moves, ninety seconds\n' +
        '- Open wide, five "ah"s. Then one tongue twister for articulation.\n' +
        '- Hum for twenty seconds to find resonance without volume.\n' +
        '- Say your first sentence out loud — the hardest one to get right.\n' +
        '- Finish your endings deliberately on the last practice line.\n' +
        '> Let me start with the one number that matters.\n' +
        'do: Warm up before your next call, then note whether your first sentence landed cleanly.'),
      L('The Eye-Contact Rule', 5,
        '## Triangles and three seconds\n' +
        '- Hold contact for about three seconds, then move to the other eye or the bridge of the nose. Never stare.\n' +
        '- In a room, sweep by sentence — one person per sentence. You look like a speaker instead of a scanner.\n' +
        '- On camera, look at the LENS for the key line, not at the picture of the person. That is what records as eye contact.\n' +
        '- Look away to think, then come back to deliver. Looking away while speaking reads as doubt.\n' +
        '> Here is the number. (look up, hold, then continue.)\n' +
        'do: Deliver one sentence at your camera lens today instead of at the image on screen.'),
      L('Say Their Name', 5,
        '## Once early, once at the close\n' +
        '- Say the name in your first two sentences and again when you close. Any more sounds like selling.\n' +
        '- If you miss it, ask and repeat it back once: "Adaeze — did I say that right?"\n' +
        '- Names carry attention and respect at the same time; they are the cheapest gift in any conversation.\n' +
        '> Good to meet you, Adaeze. (…and at the end:) Thanks, Adaeze — that was useful.\n' +
        'do: Meet someone new today and use their name twice.'),
      L('One Line That Sticks', 6,
        '## Be remembered for one sentence\n' +
        '- Choose one line that is true, short and yours: your work in a number, or the reason you do it.\n' +
        '- Keep it under twelve words. Long introductions are forgotten; short ones get quoted.\n' +
        '- Then hand it over to them — a line is an opener, not a badge.\n' +
        '- Repeat it the same way every time so it becomes the thing people say about you.\n' +
        '> I make small companies sound clear. What do you build?\n' +
        'do: Write your twelve-word line, say it out loud five times, and use it once this week.'),
    ]},
  ];

  const charismaCourse = {
    slug: 'unlock-your-charisma',
    title: 'Unlock Your Charisma',
    subtitle: 'First impressions, voice, storytelling and command — fifteen short lessons',
    category: 'Confidence',
    level: 'All levels · 3 modules',
    icon: '✨',
    accent: 'linear-gradient(135deg,#6C5CE7,#22D3EE)',
    hours: 3,
    summary: 'Fifteen bite-sized lessons across three modules: presence (how a room reads you in four seconds, and how to build trust with your voice), signals (body language, reading intent, tough feedback, holding a no) and command (interrupting cleanly, defusing conflict, listening like a leader and the pause that makes people listen). Every lesson is one idea, one line to say out loud and one thing to do.',
    skills: ['First impressions', 'Voice and pace control', 'Speaking up in any room', 'Four-beat storytelling', 'Body language', 'Reading intent', 'Tough feedback', 'Clean no', 'Handling difficult people', 'Smooth interruption', 'Conflict defusing', 'Active listening', 'The perfect pause'],
    outcomes: ['Open any meeting with a first sentence that carries your name and theirs',
               'Sound believable on the phone without raising your voice',
               'Read what a person actually wants in the conversation',
               'Give hard feedback in three lines and keep the relationship',
               'Say no with a door in it, and stay likable',
               'End a conflict with one commitment that has a date on it'],
    salary: 'Presence is what turns competence into visibility. The same work, said clearly, gets the budget, the promotion and the client — and it is the skill most people never rehearse.',
    stages: ['Module 1 · Presence', 'Module 2 · Signals', 'Module 3 · Command'],
    modules: CHARISMA_MODULES,
  };

  const corpEnglishCourse = {
    slug: 'corporate-english-28',
    title: '28-Day Corporate English Confidence Challenge',
    subtitle: 'One ten-minute speaking task a day — from freezing mid-meeting to owning the room',
    category: 'Business English',
    level: 'Intermediate → Executive · 4 weeks',
    icon: '🌍',
    accent: 'linear-gradient(135deg,#0F4C81,#00B4D8)',
    hours: 5,
    summary: 'Twenty-eight daily ten-minute challenges: week one stops the freeze (fillers, buying time, organising thoughts, warming up), week two makes you clear (updates, sharp questions, polite disagreement, tough client calls), week three handles hard sentences (no, interruption, decisions, own the mistake) and week four proves it under pressure (escalations, standups, selling an idea, the final two-minute review).',
    skills: ['Buying time without panic', 'Three-line updates', 'Front-loading the point', 'Natural contractions', 'Articulation warm-ups', 'Executive small talk', 'Sharp questions', 'Polite disagreement', 'Client escalations', 'Saying no upward', 'Running a standup', 'Two-minute reviews'],
    outcomes: ['Stop freezing mid-meeting and recover in one sentence',
               'Give any update in three lines and under thirty seconds',
               'Ask for the decision and leave with a date',
               'Disagree and say no without losing warmth',
               'Handle an angry client with a written follow-up the same hour',
               'Record a two-minute review that proves four weeks of work'],
    salary: 'Corporate English is the difference between being the person who understands the meeting and the person who runs it. In international teams it decides who presents, who negotiates and who is promoted.',
    stages: ['Week 1 · Stop freezing', 'Week 2 · Sound clear', 'Week 3 · Say hard things', 'Week 4 · Prove it'],
    modules: CORP_ENGLISH_MODULES,
  };

  const charismaStarterCourse = {
    slug: 'charisma-starter',
    title: 'Start Building Your Charisma Now',
    subtitle: 'The five-minute Bitesy start — first sixty seconds, voice, eye contact, names, one line',
    category: 'Confidence',
    level: 'Starter',
    icon: '▶',
    accent: 'linear-gradient(135deg,#B91C1C,#F59E0B)',
    hours: 1,
    summary: 'Five short lessons to start today: the first sixty seconds, the ninety-second voice warm-up, the eye-contact rule, how to use a name, and the one line people remember you for. Nothing here needs a course commit — each lesson is one line to say out loud and one thing to do today.',
    skills: ['Sixty-second opener', 'Voice warm-up', 'Eye contact', 'Using names', 'Your one line'],
    outcomes: ['Open a conversation in one sentence without rehearsing it for an hour',
               'Warm your voice in ninety seconds before any call',
               'Hold eye contact in a room and on camera',
               'Use a name twice, naturally',
               'Be remembered for one twelve-word sentence'],
    salary: 'The five-minute start exists because the first impression is charged to you either way. Practise it once and every introduction after that is cheaper.',
    stages: ['The five-minute start'],
    modules: STARTER_MODULES,
  };

  const CHARISMA_QUIZ = {
    slug: 'unlock-your-charisma',
    title: 'Unlock Your Charisma | Confidence Check',
    blurb: 'Eight questions across the three modules — presence, signals and command. Every answer comes with the reason, and the pass mark is 80%. Retake it as often as you like; your best score is kept.',
    pass: 80, level: 'all levels', course: 'unlock-your-charisma',
    questions: [
      Q('What does a room actually read in the first four seconds?',
        ['Your job title.', 'Your face at rest, your posture, and whether your voice lands on their name.', 'How good your slides are.', 'The length of your introduction.'], 1,
        'People read the resting face, the posture and the name before any content arrives. The rest of the conversation is spent confirming that first read.'),
      Q('Which four dials decide whether you sound believable?',
        ['Accent, vocabulary, speed and volume.', 'Pace, pause, volume and finishing your endings.', 'Grammar, formality, length and pitch.', 'Confidence, eye contact, gestures and smiles.'], 1,
        'Believability is a sound: pace, the pause after a key point, steady volume, and finishing your word endings.'),
      Q('You are interrupted in a meeting. What works?',
        ['Talk louder until you finish the point.', 'Start the whole point again from the beginning.', 'Say "one more line", finish it, then stop.', 'Say nothing for the rest of the meeting.'], 2,
        'One more line, then stop. Restarting loses the room and volume never wins the floor.'),
      Q('What is the right shape for tough feedback?',
        ['The person, the pattern, the personality.', 'The moment, the impact, then one specific ask with a date.', 'The feeling, the apology, the hope.', 'A private hint so nobody is embarrassed.'], 1,
        'Moment, impact, one ask. Impact without an ask is criticism; an ask without a moment is a rumour.'),
      Q('In a four-beat story, what makes it land?',
        ['A funny punchline.', 'A long setup so the twist works.', 'The number at the end — a result, a date or an amount.', 'Naming everyone involved.'], 2,
        'Situation, complication, turn, number. A story without a number is an anecdote.'),
      Q('What is the safest way to say no?',
        ['Give three detailed reasons why it is impossible.', 'Say you will try, then deliver late.', 'State what you can do, the limit, and one real alternative.', 'Say nothing and hope it is forgotten.'], 2,
        'A no with a door in it: what you can do, the limit, one alternative. Reasons invite negotiation; a boundary does not.'),
      Q('When are you allowed to repeat your position in a meeting?',
        ['Once more for emphasis.', 'As many times as needed until they agree.', 'Once on record — a second time reads as a fight.', 'Only after the chair asks for a vote.'], 2,
        'Once on record is a position; twice is a fight. Repeating it also makes the sentence sound like a plea.'),
      Q('What is the perfect pause for?',
        ['Filling silence so the room does not feel awkward.', 'Making a question land, a key point settle, and an ask breathe.', 'Showing that you know more than you said.', 'Giving yourself time to invent a number.'], 1,
        'The pause is not dead air: it is where the other person decides your sentence was true.'),
    ],
  };

  const CORP_ENGLISH_QUIZ = {
    slug: 'corporate-english-28',
    title: '28-Day Corporate English | Confidence Check',
    blurb: 'Six questions on the four weeks — buying time, three-line updates, sharp questions, hard sentences and escalation. Every answer comes with the reason, pass mark 80%.',
    pass: 80, level: 'intermediate', course: 'corporate-english-28',
    questions: [
      Q('You freeze mid-meeting. What is the fastest recovery?',
        ['Apologise for your English and stop.', 'Switch languages.', 'Buy time with a receipt, then give the short version.', 'Repeat the question back word for word.'], 2,
        '"Let me take that in two parts" turns a freeze into structure, and a small accurate sentence beats a big unfinished one.'),
      Q('What is the correct order for an update?',
        ['History, then the detail, then the point.', 'Point, risk, ask — with a number in the first line.', 'Apology, context, status.', 'Status, apology, hope.'], 1,
        'Point, risk, ask. Business English is front-loaded: the headline goes first and the history only if asked.'),
      Q('Which sentence sounds natural rather than textbook?',
        ['"I am agree with the plan."', '"Let us to take the timeline first."', '"Let\'s take the timeline first, then I\'ll show the risk."', '"How do you do, I am the analyst."'], 2,
        'Contractions and soft openers are what spoken business English actually sounds like. Textbook set phrases read as unsure.'),
      Q('A client is angry on the call. What comes first?',
        ['The cause, in technical detail.', 'Their impact, in their words, then the fix and the date.', 'A long apology.', 'A promise that it will never happen again.'], 1,
        'Their anger first, your facts second: name the impact in their words, then the fix with a time, then confirm it in writing within the hour.'),
      Q('How do you end a meeting with a decision?',
        ['Ask who is in favour.', 'Say the ask with a name and a default: "If I hear nothing by Thursday, we go with B."', 'Summarise every point made.', 'Send a general note later saying thanks.'], 1,
        'A name, a date and a default. A deferred decision is fine; an unrecorded one is not.'),
      Q('How many times should you repeat the uncomfortable sentence?',
        ['Twice, so it is remembered.', 'Once — repetition turns a position into a plea.', 'Three times for a senior audience.', 'Until the room reacts.'], 1,
        'Say it once in the fewest words, keep your voice level, and give them room. Their first response is rarely their real one.'),
    ],
  };

  QUIZZES['unlock-your-charisma'] = CHARISMA_QUIZ;
  QUIZZES['corporate-english-28'] = CORP_ENGLISH_QUIZ;

  window.ONE_ACADEMY_LIB = {
    built: 'one-academy-content.js',
    quizPass: 80,
    courses: [charismaCourse, corpEnglishCourse, charismaStarterCourse, smallTalkCourse],
    quizzes: QUIZZES,
    drillPlans: DRILL_PLANS,
    /* The default quiz for a course slug: an exact match, or the flagship. */
    quizFor: function (slug) {
      if (QUIZZES[slug]) return QUIZZES[slug];
      return null;
    },
    courseFor: function (slug) {
      for (let i = 0; i < window.ONE_ACADEMY_LIB.courses.length; i++) {
        if (window.ONE_ACADEMY_LIB.courses[i].slug === slug) return window.ONE_ACADEMY_LIB.courses[i];
      }
      return null;
    },
  };
})();
