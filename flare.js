/* Flare — AdFlare AI assistant. Lives in the nav bar: tap "Ask Flare" and the bar turns into an AI bar
   (waveform, type or talk with the mic). Speaks only when asked, and hosts the guided tour from the bar.
   Needs flare.css. Load AFTER tour.js. */
(function () {
  'use strict';
  var IS_HOME = !!document.getElementById('hero');
  /* Which page is she on? Each page type gets its own knowledge (see flare-kb.js): landing, afmeta or afpos.
     Set it with <html data-flare="..."> ; the fallbacks below only matter if the attribute is missing. */
  var SCOPE = (function () {
    var d = document.documentElement.getAttribute('data-flare') || (document.body && document.body.getAttribute('data-flare'));
    if (d === 'landing' || d === 'afmeta' || d === 'afpos') return d;
    if (/afpos/i.test(document.title)) return 'afpos';
    if (document.getElementById('aiScene')) return 'landing';
    return 'afmeta';
  })();
  var KB = (window.FLARE_KB || {})[SCOPE] || {};
  var VKEY = 'af_flare_voice', HKEY = 'af_flare_hint';
  var LINKS = {
    fb: 'https://www.facebook.com/adflaree',
    ig: 'https://www.instagram.com/ad_flaree/',
    wa: 'https://wa.me/9607862274',
    mail: 'mailto:adflare@gmail.com'
  };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  var reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };

  /* ---------- her face: red-haired line-art, every part is a separate group so CSS can swap expressions ---------- */
  var HAIR_DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="flHairG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a5c"/><stop offset=".55" stop-color="#ff2b2b"/><stop offset="1" stop-color="#b30f1e"/></linearGradient></defs></svg>';
  var INK = 'fill="none" stroke="#14080a" stroke-linecap="round" stroke-linejoin="round"';
  var POSE_R = 
    '<path fill="url(#flHairG)" d="M50 2C72 2 90 22 96 50C100 70 94 90 78 95C64 98 50 90 40 84L34 87L35 79C24 76 12 70 6 60C0 46 4 30 14 18C24 6 38 2 50 2Z"/>' +
    '<path fill="#fff" d="M64 30C70 34 76 38 79 41C84 52 83 64 76 72C70 78 58 81 45 81L41 80C34 78 28 76 24 73L25 54C34 54 44 53 52 50C60 47 65 40 64 30Z"/>' +
    '<g class="blush"><ellipse cx="36" cy="66" rx="5" ry="3" fill="#ff6b6b" opacity=".4"/><ellipse cx="73" cy="66" rx="4" ry="2.6" fill="#ff6b6b" opacity=".4"/></g>' +
    '<path d="M24 53.5C17 52 14 57 15 63C16 68 19 70 23 71" ' + INK + ' stroke-width="4.4"/>' +
    '<g class="eyes">' +
      '<path class="fx eL" d="M46 59C48 54 51 51 54 53C56 55 57 58 58 61" ' + INK + ' stroke-width="4.4"/>' +
      '<path class="fx eR" d="M71 52L69 62" ' + INK + ' stroke-width="4.4"/>' +
      '<path class="fx hL" d="M46 59Q51.5 51.5 57 59" ' + INK + ' stroke-width="4.2"/>' +
      '<path class="fx hR" d="M64 59Q69.5 51.5 75 59" ' + INK + ' stroke-width="4.2"/>' +
    '</g>' +
    '<path d="M79 41C85 54 80 70 66 77C60 80 52 81 45 81M52 82L52 90" ' + INK + ' stroke-width="4.4"/>' +
    '<path class="fx m-n" d="M57 70Q62 72.5 67 70" ' + INK + ' stroke-width="3.4"/>' +
    '<path class="fx m-smile" d="M55 68.5Q62 75 69 68.5" ' + INK + ' stroke-width="3.4"/>' +
    '<g class="fx m-big"><path d="M54.5 67.5Q62 69 69.5 67.5Q68.5 76 62 76Q55.5 76 54.5 67.5Z" fill="#7a0f1b"/><ellipse cx="62" cy="73.6" rx="3.6" ry="1.8" fill="#ff7a8a"/></g>' +
    '<ellipse class="fx m-o" cx="62" cy="71.5" rx="3" ry="3.6" fill="#7a0f1b"/>' +
    '<path class="fx m-flat" d="M58 71.5L67 70" ' + INK + ' stroke-width="3.4"/>' +
    '<path class="fx m-sad" d="M56.5 73.5Q62 68.5 67.5 73.5" ' + INK + ' stroke-width="3.4"/>' +
    '<g class="fx m-talk"><g class="mt-in"><path d="M55.5 68Q62 69.2 68.5 68Q67.5 75.5 62 75.5Q56.5 75.5 55.5 68Z" fill="#7a0f1b"/><ellipse cx="62" cy="73.3" rx="3.2" ry="1.6" fill="#ff7a8a"/></g></g>' +
    '';
  var POSE_F =
    '<path fill="url(#flHairG)" d="M50 3C76 3 95 22 95 50C95 72 88 88 74 94L68 85C60 89 40 89 32 85L26 94C12 88 5 72 5 50C5 22 24 3 50 3Z"/>' +
    '<path fill="#fff" d="M24 54C32 46 42 40 50 33C58 40 68 46 76 54C77 68 72 79 62 83C56 86 44 86 38 83C28 79 23 68 24 54Z"/>' +
    '<g class="blush"><ellipse cx="33" cy="68" rx="4.5" ry="2.8" fill="#ff6b6b" opacity=".4"/><ellipse cx="67" cy="68" rx="4.5" ry="2.8" fill="#ff6b6b" opacity=".4"/></g>' +
    '<path d="M24 55C18 54 15 59 16 64C17 69 20 71 24 71M76 55C82 54 85 59 84 64C83 69 80 71 76 71" ' + INK + ' stroke-width="4.4"/>' +
    '<g class="eyes">' +
      '<path class="fx eL" d="M41 54.5L40 63.5" ' + INK + ' stroke-width="4.4"/>' +
      '<path class="fx eR" d="M59 54.5L60 63.5" ' + INK + ' stroke-width="4.4"/>' +
      '<path class="fx hL" d="M34.5 62Q40.5 54 46.5 62" ' + INK + ' stroke-width="4.2"/>' +
      '<path class="fx hR" d="M53.5 62Q59.5 54 65.5 62" ' + INK + ' stroke-width="4.2"/>' +
    '</g>' +
    '<path d="M27 70C29 80 38 87 50 87C62 87 71 80 73 70M50 88L50 93" ' + INK + ' stroke-width="4.4"/>' +
    '<path class="fx m-n" d="M45 72Q50 74.5 55 72" ' + INK + ' stroke-width="3.4"/>' +
    '<path class="fx m-smile" d="M43.5 70.5Q50 77 56.5 70.5" ' + INK + ' stroke-width="3.4"/>' +
    '<g class="fx m-big"><path d="M43 69.5Q50 71 57 69.5Q56 78 50 78Q44 78 43 69.5Z" fill="#7a0f1b"/><ellipse cx="50" cy="75.6" rx="3.6" ry="1.8" fill="#ff7a8a"/></g>' +
    '<ellipse class="fx m-o" cx="50" cy="73.5" rx="3" ry="3.6" fill="#7a0f1b"/>' +
    '<path class="fx m-flat" d="M45.5 73L54.5 73" ' + INK + ' stroke-width="3.4"/>' +
    '<path class="fx m-sad" d="M44.5 75.5Q50 70.5 55.5 75.5" ' + INK + ' stroke-width="3.4"/>' +
    '<g class="fx m-talk"><g class="mt-in"><path d="M43.5 70Q50 71.2 56.5 70Q55.5 77.5 50 77.5Q44.5 77.5 43.5 70Z" fill="#7a0f1b"/><ellipse cx="50" cy="75.3" rx="3.2" ry="1.6" fill="#ff7a8a"/></g></g>';
  // three poses of the same girl: looking right (drawn), front, and left (the right pose mirrored) so she can glance around
  var FACE = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g class="fl-idle"><g class="fl-head"><g transform="translate(50 50) scale(.82) translate(-50 -50)">' +
    '<g class="pose pose-r">' + POSE_R + '</g><g class="pose pose-f">' + POSE_F + '</g><g class="pose pose-l" transform="translate(100 0) scale(-1 1)">' + POSE_R + '</g>' +
    '</g></g></g></svg>';

  /* ---------- expressions: picked from what she is saying ---------- */
  var EXR = [
    [/sorry|can't|cannot|unable|don't have|not sure|unfortunately|hmm|blocked|didn't catch/i, 'sorry'],
    [/\?\s*$/, 'curious'],
    [/i'm flare|i am flare|virtual assistant|ai assistant/i, 'wink'],
    [/wow|amazing|awesome|great|love|welcome|congrat|most popular|happy to help|sit back|fast|quickly|scale|sure!/i, 'excited'],
    [/thank|you're welcome|bye|see you|\bhi\b|hello|!/i, 'happy'],
    [/step|first|then|here's how|how we work|process|settings|click|choose|search|confirm|budget|report|data|packages/i, 'think']
  ];
  function exprFromText(t) { t = t || ''; for (var i = 0; i < EXR.length; i++) if (EXR[i][0].test(t)) return EXR[i][1]; return 'neutral'; }
  function exTrack(text) {
    var parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text], out = [], n = 0;
    parts.forEach(function (p) { n += p.length; out.push([n, exprFromText(p)]); });
    return out;
  }
  var I_VOL = '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  var I_MUTE = '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/></svg>';
  var I_X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var I_SEND = '<svg viewBox="0 0 24 24"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>';

  /* ---------- what she knows (all taken from this site) ---------- */
  var TIPS = { pricing: '#pricing', samples: '#samples', contact: '#contact', process: '#process', why: '#why', services: '#services', about: '#about' };
  var A = {
    price: { l: 'See pricing', go: '#pricing', main: 1 }, wa: { l: 'Message on WhatsApp', href: LINKS.wa, main: 1 },
    contact: { l: 'Contact form', go: '#contact' }, access: { l: 'How to give access', go: 'access.html', main: 1 },
    tour: { l: 'Take the tour', run: 'tour', main: 1 }, samples: { l: 'See samples', go: '#samples', main: 1 },
    process: { l: 'See the process', go: '#process' }, mail: { l: 'Email us', href: LINKS.mail },
    fb: { l: 'Facebook', href: LINKS.fb, main: 1 }, ig: { l: 'Instagram', href: LINKS.ig, main: 1 }
  };
  function Q(t) { return { l: t, ask: t }; }

  var INTENTS_META = [
    { id: 'greet', w: 1, k: [/\b(hi|hello|hey|hiya|yo|hola|kumusta|kamusta)\b/, /\bgood (morning|afternoon|evening)\b/],
      a: "Hi there! I'm Flare, AdFlare's assistant. I can tell you about our packages, how we work, or how to give us access to your Page. What would you like to know?",
      acts: [Q('What are your packages?'), Q('How does it work?'), Q('How do I give access?')] },
    { id: 'bot', w: 3, k: [/\bare you (a |an )?(bot|ai|robot|real|human|person)\b/, /\bwho are you\b/, /\byour name\b/, /\bflare\b/],
      a: "I'm Flare, AdFlare's virtual assistant. I answer from the information on this site, and for anything custom I'll point you to the real team.",
      acts: [A.wa, Q('What do you offer?')] },
    { id: 'about', w: 2, k: [/\bwhat is adflare\b/, /\bwho is adflare\b/, /\babout (adflare|you|us|the agency)\b/, /\btell me about\b/, /\bwho are (you|they|adflare)\b/, /\bwhat (do|does) (you|adflare|you guys) do\b/, /\bsino kayo\b/, /\bano ang adflare\b/],
      a: "AdFlare is a dedicated Meta Ads agency focused only on Facebook and Instagram advertising. We handle full campaign management: setup, testing and scaling, with transparent reporting so you can see exactly what's working.",
      acts: [Q('What are your packages?'), A.samples] },
    { id: 'services', w: 1, k: [/\bservices?\b/, /\boffer(s|ing)?\b/, /\bprovide\b/, /\bserbisyo\b/, /\bcampaigns?\b/, /\bmanage(ment)?\b/, /\bwhat can you do\b/, /\bhelp (me|my)\b/],
      a: "We run Facebook and Instagram campaigns end to end: setup, testing and scaling, plus the content behind them like posts, reels, stories and captions, ads management and reporting. Packages start at $99 a month.",
      say: "We run Facebook and Instagram campaigns end to end: setup, testing and scaling, plus the content behind them, like posts, reels, stories and captions. Packages start at 99 dollars a month.",
      acts: [A.price, A.process] },
    { id: 'pricing', w: 2, k: [/\b(price|prices|pricing|cost|costs|rates?|fees?|packages?|plans?)\b/, /\bhow much\b/, /\b(magkano|presyo|bayad)\b/, /\b(cheap|affordable)\b/],
      a: "We have three monthly packages:\n• Starter, $99/month: 10 posts, 3 reels, basic design and captions\n• Basic, $249/month (most popular): 12 posts, 10 reels, stories, and Facebook and Instagram ads management\n• Growth, $399/month: full social media management, 20 posts, 15 reels, ads optimization and scaling, and a monthly performance report\nAd budget is paid separately.",
      say: "We have three monthly packages. Starter is 99 dollars, Basic is 249 dollars, and Growth is 399 dollars. Ad budget is paid separately. Tap a plan on the pricing section to see everything it includes.",
      acts: [A.price, Q('Tell me about Starter'), Q('Tell me about Growth'), Q('Any add-ons?')] },
    { id: 'starter', w: 3, k: [/\bstarter\b/, /\$?\b99\b/],
      a: "Starter is $99/month, for brands just getting started on social: 10 high-quality posts, 3 reels, basic graphic design, caption writing, and page posting and scheduling.",
      say: "Starter is 99 dollars a month, for brands just getting started: 10 high quality posts, 3 reels, basic graphic design, caption writing, and page posting and scheduling.",
      acts: [A.price, Q('Tell me about Basic')] },
    { id: 'basic', w: 3, k: [/\bbasic\b/, /\b249\b/, /\bmost popular\b/],
      a: "Basic is $249/month and our most popular plan, for growing brands ready to run real ad campaigns: 12 professional posts, 10 reels or short videos, stories, custom graphics, caption and content strategy, onsite shooting if needed, Facebook and Instagram ads management, audience targeting and basic boosting support.",
      say: "Basic is 249 dollars a month, and our most popular plan. You get 12 professional posts, 10 reels, stories, custom graphics, and Facebook and Instagram ads management with audience targeting.",
      acts: [A.price, Q('Tell me about Growth')] },
    { id: 'growth', w: 3, k: [/\bgrowth\b/, /\bgrowth (plan|package)\b/, /\b399\b/, /\btell me about growth\b/, /\bfull (social media )?management\b/],
      a: "Growth is $399/month, our full-scale management plan: 20 posts, 15 reels or promo videos, daily stories, advanced video editing, campaign planning, ads optimization and scaling, competitor analysis and market research, community management, copywriting and CTA strategy, lead generation strategy, and a monthly performance report and strategy review.",
      say: "Growth is 399 dollars a month. It's our full-scale plan: 20 posts, 15 reels, daily stories, campaign planning, ads optimization and scaling, lead generation strategy, and a monthly performance report and strategy review.",
      acts: [A.price, A.wa] },
    { id: 'addons', w: 3, k: [/\badd[- ]?ons?\b/, /\bextras?\b/, /\blogo\b/, /\bposter\b/, /\bbranding\b/, /\bweb(site| development)\b/, /\blink[- ]in[- ]bio\b/, /\bphoto editing\b/, /\bcontent calendar\b/],
      a: "Add-ons: extra reel editing from $25, custom poster design from $10, product photo editing from $15, Meta Ads setup and optimization from $20, caption writing from $5 per post, monthly content calendar from $30, product promotion campaigns from $40, logo design and branding from $50, basic website or link-in-bio setup from $40, and an analytics and insights report from $25. On-site shooting is custom priced, and web development is coming soon.",
      say: "We have add-ons like extra reel editing from 25 dollars, custom poster design from 10 dollars, logo design from 50 dollars, and more. You can see the full list on the pricing section.",
      acts: [A.price, A.wa] },
    { id: 'budget', w: 3, k: [/\bad (budget|spend)\b/, /\bads budget\b/, /\bboost(ing)?\b/, /\bspend\b/, /\bmonthly budget\b/],
      a: "The ad budget is paid separately by you, on top of our package. In the contact form you can pick your monthly ad budget range, or say you're not sure yet.",
      acts: [A.contact, A.price] },
    { id: 'process', w: 2, k: [/\bprocess\b/, /\bhow (does|do) (it|this|you|adflare) work\b/, /\bhow it works\b/, /\bsteps?\b/, /\btimeline\b/, /\bonboarding\b/, /\bshoot\b/, /\bworkflow\b/, /\b(get|getting) started\b/, /\bproseso\b/],
      a: "Here's how we work, in 4 steps:\n1. Onboarding: we learn your business, goals and who you want to reach.\n2. One-day shoot: we capture the photos and videos your ads need.\n3. Deliverables for approval: we edit the ads and captions, and you review and approve.\n4. Run ads and feedback report: your ads go live and you get a clear report on the results.",
      acts: [A.process, A.contact] },
    { id: 'industries', w: 2, k: [/\bindustr(y|ies)\b/, /\bniche\b/, /\bclients?\b/, /\bwho do you work with\b/, /\b(restaurants?|catering|dental|clinics?|real estate|travel|tour|automotive|car|cars|franchis(e|ing)|distribution|supply|construction|aesthetic)\b/],
      a: "We've run campaigns for distribution and supply, catering and restaurants, franchising, travel and tour agencies, real estate, dental clinics, car and automotive, aesthetic clinics, and home and construction. Not on that list? Message the team and ask.",
      acts: [A.wa, A.samples] },
    { id: 'why', w: 2, k: [/\bwhy (adflare|you|choose|should)\b/, /\bwhat makes you different\b/, /\bdifferent\b/, /\bspecial(ist|ize|ise)\b/, /\bgeneral agency\b/, /\badvantage\b/, /\bbetter than\b/],
      a: "AdFlare only does Meta ads, so 100% of our expertise is Facebook and Instagram. We're data-first, transparent about reporting and fees, and fast: campaigns go live quickly and we scale the winners.",
      acts: [{ l: 'Why AdFlare', go: '#why' }, A.contact] },
    { id: 'strategy', w: 3, k: [/\bstrategy call\b/, /\bfree call\b/, /\bbooking\b/, /\bcall booking\b/, /\bconsult(ation)?\b/, /\bbook( a)?\b/, /\bappointment\b/, /\bschedule\b/, /\bmeeting\b/],
      a: "Call booking isn't live yet, so the quickest way is to message us on WhatsApp or use the contact form. Share your goal and a rough budget, and the team will reply with next steps.",
      acts: [A.wa, A.contact] },
    { id: 'contact', w: 2, k: [/\bcontact\b/, /\bphone\b/, /\bcall (you|us|the team)\b/, /\bnumber\b/, /\be-?mail\b/, /\bwhatsapp\b/, /\breach\b/, /\btalk to\b/, /\bspeak to\b/, /\bhuman\b/, /\bteam\b/, /\binquir(y|e)\b/, /\bkausapin\b/, /\btawag\b/],
      a: "You can reach the team by:\n• WhatsApp or phone: +960 7862274\n• Email: adflare@gmail.com\n• The contact form on this site\nThey reply with next steps.",
      say: "You can reach the team on WhatsApp or phone at +960 7862274, by email at adflare@gmail.com, or through the contact form.",
      acts: [A.wa, A.mail, A.contact] },
    { id: 'access', early: 1, w: 5, k: [/\bgive access\b/, /\b(facebook|fb|meta) (page )?(access|admin)\b/, /\bhow (do|can|to) .{0,20}access\b/, /\b(paano|pano) .{0,12}access\b/, /\baccess\b/, /\bpage access\b/, /\badmin\b/, /\binvite\b/, /\bpermission\b/, /\bfull control\b/, /\bbusiness manager\b/, /\badd (you|adflare|us)\b/, /\bmanage my page\b/, /\bgive you\b/],
      a: "Sure! To give us access, you need to be an admin of your Facebook Page. Open your Page, go to Settings, then Page access, click Add new, search for AF DESK, choose Full control and click Give access, then confirm with your password. Facebook keeps the password private; we never see it. Tap the button below to open the animated step-by-step guide.",
      say: "Sure! You need to be an admin of your Page. Go to Settings, then Page access, click Add new, search for AF DESK, choose Full control, click Give access, and confirm with your password. We never see your password. Tap the button to open the animated guide.",
      acts: [A.access, A.wa] },
    { id: 'samples', w: 2, k: [/\bsamples?\b/, /\bportfolio\b/, /\bexamples?\b/, /\breels?\b/, /\bposters?\b/, /\b(our|your|past|previous) work\b/, /\bdesigns?\b/, /\bads? you (made|created)\b/],
      a: "You can browse sample ads, reels and websites in the Samples section. Switch tabs to see each type, and tap an image to enlarge it.",
      acts: [A.samples, A.price] },
    { id: 'tour', w: 4, k: [/\btour\b/, /\bshow me around\b/, /\bguide me\b/, /\bwalk ?through\b/, /\bwalk me through\b/, /\bdemo\b/],
      a: IS_HOME ? "Sure! I'll walk you through the site. Sit back and watch." : "The tour is on the home page. Want me to take you there?",
      acts: IS_HOME ? [A.tour] : [{ l: 'Go to home page', go: 'index.html', main: 1 }] },
    { id: 'social', w: 4, k: [/\binstagram\b/, /\binsta\b/, /\big\b/, /\bsocmed\b/, /\bsocials\b/, /\bsocial (media )?(links?|accounts?|pages?|handles?|platforms?|sites?)\b/, /\bsoc ?med\b/, /\bfollow\b/, /\byour (facebook|fb) (page|account|link)\b/, /\b(facebook|fb|instagram|ig|insta|tiktok|twitter) (link|profile|handle|username|url)\b/, /\b(link|page|account|profile) (of|ng|for|sa|to) (the |your |nyo |niyo )?(facebook|fb|instagram|ig|insta|tiktok)\b/, /\bare you (on|in) (facebook|fb|instagram|ig|tiktok|twitter|x)\b/, /\bwhere (can|do) (i|we) (find|see|follow|message) you\b/, /\bfind you (online|on)\b/, /\b(fb|facebook|ig|instagram) (nyo|niyo|n[ií]nyo)\b/, /\bsaan (ang|po ang) (fb|ig|facebook|instagram)\b/, /\bpa[- ]?link\b/, /\bsend (me )?(the )?(fb|facebook|ig|instagram) (link|page)\b/],
      a: "You can find us on Facebook and Instagram:\n• Facebook: facebook.com/adflaree\n• Instagram: instagram.com/ad_flaree\nTikTok and X aren't live yet, so those two are the only ones for now.", say: "You can find AdFlare on Facebook at facebook dot com slash adflaree, and on Instagram as ad underscore flaree.", acts: [A.fb, A.ig] },
    { id: 'results', w: 2, k: [/\bresults?\b/, /\bguarantee\b/, /\broi\b/, /\bproof\b/, /\btestimonials?\b/, /\breviews?\b/, /\beffective\b/, /\bdoes it work\b/],
      a: "I can't promise specific numbers here, but every package comes with reporting so you can see what's working, and the Growth plan includes a monthly performance report and strategy review. For specifics, the team can walk you through it on a free strategy call.",
      acts: [A.wa, A.contact] },
    { id: 'where', w: 2, k: [/\bwhere (are you|is adflare|do you)\b/, /\blocation\b/, /\boffice\b/, /\baddress\b/, /\bbased\b/],
      a: "I don't have an office address on file. Message the team on WhatsApp or email adflare@gmail.com and they'll tell you.", acts: [A.wa, A.mail] },
    { id: 'voice', w: 3, k: [/\bvoice\b/, /\bmute\b/, /\bspeak(ing)?\b/, /\bsound\b/, /\bloud(er)?\b/],
      a: "You can turn my voice on or off with the speaker button at the top of this chat. You can also drag me anywhere on the screen, and I'll step aside when I'm covering your reading.", acts: [] },
    { id: 'thanks', w: 1, k: [/\b(thanks|thank you|thx|ty|salamat|great|awesome|cool|nice|perfect)\b/],
      a: "You're welcome! Anything else you'd like to know?", acts: [Q('What are your packages?'), A.wa] },
    { id: 'bye', w: 2, k: [/\b(bye|goodbye|see you|paalam)\b/], a: "Bye for now! I'm here whenever you need me.", acts: [] }
  ];
  var FALLBACK = {
    a: "Hmm, I'm not sure about that one. I can help with packages and pricing, how we work, giving us Page access, or reaching the team. For anything else, the team is happy to help on WhatsApp.",
    acts: [Q('What are your packages?'), Q('How does it work?'), A.wa]
  };
  var INTENTS = SCOPE === 'afmeta' ? INTENTS_META.concat(KB.intents || []) : (KB.intents || INTENTS_META);
  var NOTFOUND = KB.fallback || FALLBACK;

  /* Taglish helper: the Filipino word stays in the question, and the English meaning is added next to it */
  var SYN = [
    [/\bmagkano\b/g, 'how much price'], [/\bpresyo\b/g, 'price'], [/\bbayad\b/g, 'payment'], [/\bmagbayad\b/g, 'pay payment'],
    [/\bpaano\b/g, 'how'], [/\bpano\b/g, 'how'], [/\bano (ang|po ang|yung)\b/g, 'what is'], [/\bbakit\b/g, 'why'], [/\bsaan\b/g, 'where'],
    [/\bpwede\b/g, 'can'], [/\bmagrehistro\b/g, 'register sign up'], [/\bmagsimula\b/g, 'start'], [/\bnakalimutan\b/g, 'forgot'],
    [/\bpasword\b/g, 'password'], [/\bpassord\b/g, 'password'], [/\bbenta\b/g, 'sales sell'], [/\btindahan\b/g, 'shop store'],
    [/\bsangay\b/g, 'branch outlet'], [/\bimbentaryo\b/g, 'inventory'], [/\bkasama\b/g, 'included']
  ];
  var STOP = { your: 1, this: 1, that: 1, what: 1, does: 1, with: 1, have: 1, from: 1, they: 1, them: 1, will: 1, would: 1, should: 1, there: 1, their: 1, about: 1, which: 1, where: 1, when: 1, much: 1, many: 1, some: 1, more: 1, than: 1, then: 1, here: 1, into: 1, only: 1, also: 1, just: 1, like: 1, need: 1, want: 1 };
  function lev(a, b) {
    var m = a.length, n = b.length, i, j, p, c, t;
    if (Math.abs(m - n) > 2) return 9;
    p = []; for (j = 0; j <= n; j++) p[j] = j;
    for (i = 1; i <= m; i++) {
      c = [i];
      for (j = 1; j <= n; j++) { t = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1; c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + t); }
      p = c;
    }
    return p[n];
  }
  function vocab(it) {      // words people use for this topic, taken from its patterns (cached)
    if (it._v) return it._v;
    var seen = {}, out = [];
    it.k.forEach(function (re) { (re.source.replace(/\\[a-zA-Z]/g, ' ').match(/[a-z]{4,}/g) || []).forEach(function (w) { if (!STOP[w] && !seen[w]) { seen[w] = 1; out.push(w); } }); });
    return (it._v = out);
  }
  function answer(text) {
    var q = text.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9$@+.\s'-]/g, ' ').replace(/\s+/g, ' ').trim();
    SYN.forEach(function (x) { q = q.replace(x[0], function (m) { return m + ' ' + x[1]; }); });
    q = ' ' + q + ' ';
    var best = null, bs = 0;
    INTENTS.forEach(function (it) {
      var s = 0; it.k.forEach(function (re) { if (re.test(q)) s += it.w; });
      if (s > bs) { bs = s; best = it; }
    });
    if (best) return best;
    /* nothing matched: maybe a typo ("pricng", "inventry", "pasword") */
    var toks = q.split(' ').filter(function (t) { return t.length >= 5 && !STOP[t]; });
    INTENTS.forEach(function (it) {
      var words = vocab(it), s = 0;
      toks.forEach(function (t) {
        var lim = t.length >= 9 ? 2 : 1;
        for (var i = 0; i < words.length; i++) if (lev(t, words[i]) <= lim) { s += it.w; break; }
      });
      if (s > bs) { bs = s; best = it; }
    });
    return best || NOTFOUND;
  }

  /* ---------- her voice: one female English voice, best available on the device ---------- */
  var synth = window.speechSynthesis, voice = null, voiceOn = ls('af_sfx_off') !== '1', speaking = false, sid = 0, unlocked = false, watchdog = 0;
  var PREFER = [/aria/i, /jenny/i, /sonia/i, /libby/i, /samantha/i, /google us english/i, /ava\b/i, /allison/i, /zira/i, /susan/i, /karen/i, /serena/i, /moira/i, /tessa/i, /hazel/i, /google uk english female/i, /female/i];
  var MALE = /\b(david|mark|daniel|alex|fred|guy|ryan|george|james|thomas|oliver|rishi|arthur|male|evan|tom|gordon|aaron|reed|eddy|rocko|ralph|bruce|junior|lee|nathan|christopher|eric|roger|steffan|brian|andrew|liam)\b/i;
  function pickVoice() {
    if (!synth) return null;
    var all = synth.getVoices() || [];
    var en = all.filter(function (v) { return /^en([-_]|$)/i.test(v.lang); });
    var pool = en.filter(function (v) { return !(MALE.test(v.name) && !/female/i.test(v.name)); });
    if (!pool.length) pool = en;
    var us = pool.filter(function (v) { return /^en[-_]us/i.test(v.lang); });
    var order = us.length ? us.concat(pool) : pool;
    for (var i = 0; i < PREFER.length; i++) for (var j = 0; j < order.length; j++) if (PREFER[i].test(order[j].name)) return (voice = order[j]);
    return (voice = order[0] || null);
  }
  if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', function () { voice = null; });
  function unlock() {
    if (unlocked || !synth) return; unlocked = true;
    try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) {}
  }
  function spoken(t) {
    return t.replace(/AdFlare/g, 'Ad Flare').replace(/AFMETA/g, 'A F Meta').replace(/AFPOS/g, 'A F P O S').replace(/adflare@gmail\.com/gi, 'adflare at gmail dot com').replace(/\+960\s?7862274/g, 'plus 9 6 0, 7 8 6 2 2 7 4')
      .replace(/\$(\d+)\s*\/\s*month/gi, '$1 dollars a month').replace(/from \$(\d+)/gi, 'from $1 dollars').replace(/\$(\d+)/g, '$1 dollars').replace(/\/month/gi, ' a month')
      .replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2022]/gu, '').replace(/&/g, ' and ').replace(/\n+/g, '. ').replace(/\s+/g, ' ').trim();
  }
  function chunks(t) {
    var parts = t.match(/[^.!?]+[.!?]*/g) || [t], out = [], cur = '';
    parts.forEach(function (p) { if (cur && (cur.length >= 48 || (cur + p).length > 170)) { out.push(cur); cur = p; } else cur += p; });
    if (cur.trim()) out.push(cur);
    return out;
  }
  /* ---------- shared state: voice + UI ---------- */
  var nav, bar, askBtn, hint, card, cardText, cardGhost, cardLive, cardActs, cardLabel, cardVoice, input, form, micBtn, avEl, ttl, ttSub, segs;
  var bubble, isOpen = false, mode = 'chat', tourOn = false, listening = false, thinking = false, typing = false, ttsOn = false;
  var curEx = 'neutral', exNow = 'neutral', exSeq = [], coverT = 0;
  var curLook = 'right', lookT = 0;
  function applyExpr() { var l = document.querySelectorAll('.flare-av'); for (var i = 0; i < l.length; i++) { l[i].setAttribute('data-ex', curEx); l[i].setAttribute('data-look', curLook); } }
  function setLook(n) { if (n === curLook) return; curLook = n; applyExpr(); }
  function lookLoop() {   // idle: she glances around (right / front / left); when the bar is open she faces you
    clearTimeout(lookT); if (isOpen || tourOn) return;
    if (!reduced() && !document.hidden) { var o = ['right', 'front', 'left'].filter(function (x) { return x !== curLook; }); setLook(o[Math.floor(Math.random() * o.length)]); }
    lookT = setTimeout(lookLoop, 2400 + Math.random() * 2600);
  }
  function setExpr(n) { if (n === curEx) return; curEx = n; applyExpr(); }
  function exAt(i) { for (var k = 0; k < exSeq.length; k++) if (i < exSeq[k][0]) return exSeq[k][1]; return exSeq.length ? exSeq[exSeq.length - 1][1] : 'neutral'; }
  var state = 'idle', typeTimer = 0, thinkTimer = 0, hintT = 0, recog = null, listenBoost = 0, tourLast = '';
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var PH = KB.ph || 'Ask about packages, pricing, access…';
  var I_MIC = '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var I_SPARK = '<svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z"/></svg>';
  var I_PREV = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
  var I_NEXT = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
  var I_MIN = '<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>';
  var I_ENTER = '<svg viewBox="0 0 24 24"><path d="M20 5v6a3 3 0 0 1-3 3H5m0 0 4-4m-4 4 4 4"/></svg>';

  function setTalking(on) { ttsOn = on; if (bubble) bubble.classList.toggle('is-talking', on); refresh(); }
  function stopSpeech() {
    sid++; clearTimeout(watchdog); speaking = false; setTalking(false);
    try { if (synth) synth.cancel(); } catch (e) {}
  }
  function speak(text, hk) {
    var busy = !!(synth && (synth.speaking || synth.pending));
    stopSpeech();
    if (!synth || !voiceOn || !text) return false;
    var my = sid, list = chunks(spoken(text)), i = 0, v = voice || pickVoice();
    if (!list.length) return false;
    hk = hk || {};
    var tot = 0, cum = []; list.forEach(function (c) { cum.push(tot); tot += c.length; });
    speaking = true;
    watchdog = setTimeout(function () { if (my === sid && !synth.speaking) { speaking = false; } }, 3000);
    function end() { if (my !== sid) return; speaking = false; setTalking(false); clearTimeout(watchdog); if (hk.end) hk.end(); }
    function next() {
      if (my !== sid) return;
      if (i >= list.length) { end(); return; }
      var k = i, cur = list[i++], u = new SpeechSynthesisUtterance(cur);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
      u.pitch = 1.12; u.rate = 1.05; u.volume = 1;
      u.onstart = function () {
        if (my !== sid) return;
        exNow = exprFromText(cur); setTalking(true); if (state === 'speak') setExpr(exNow);
        if (hk.chunk) hk.chunk(cum[k] / tot, (cum[k] + cur.length) / tot, cur.length);
      };
      u.onboundary = function (e) { if (my === sid && hk.bound && e && typeof e.charIndex === 'number') hk.bound((cum[k] + e.charIndex) / tot); };
      u.onend = function () { if (my !== sid) return; if (hk.cend) hk.cend(); next(); };
      u.onerror = end;
      try { synth.speak(u); } catch (e) { end(); }
    }
    setTimeout(next, busy ? 60 : 0);      // Chrome drops a speak() fired right after cancel(), so only wait when something was playing
    return true;
  }


  /* ---------- state machine: idle / think / speak / listen ---------- */
  function refresh() {
    if (!nav) return;
    var s = listening ? 'listen' : (typing || ttsOn) ? 'speak' : thinking ? 'think' : 'idle';
    if (!isOpen) s = 'idle';
    if (s !== state) {
      state = s;
      nav.classList.toggle('fl-listen', s === 'listen'); nav.classList.toggle('fl-speak', s === 'speak'); nav.classList.toggle('fl-think', s === 'think');
      avEl.classList.toggle('is-talking', s === 'speak');
      micBtn.classList.toggle('is-live', s === 'listen');
      setExpr(s === 'speak' ? exNow : s === 'listen' ? 'listen' : s === 'think' ? 'think' : 'neutral');
      setLook(s === 'think' ? 'left' : 'front');
    }
    var lbl = { listen: 'Flare is listening', think: 'Flare is thinking', speak: (voiceOn && synth) ? 'Flare is speaking' : 'Flare is answering', idle: 'Flare' }[state];
    if (cardLabel.textContent !== lbl) cardLabel.textContent = lbl;
    card.classList.toggle('is-live', state !== 'idle');
  }

  /* ---------- waveform (canvas, no libraries) ---------- */
  var NB = 38, bt = [], bv = [], dv = [], lastR = 0, raf = 0, waves = [];
  for (var wi = 0; wi < NB; wi++) { bt.push(Math.random()); bv.push(Math.random()); dv.push(.05); }
  function drawWave(c, t) {
    var w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    var g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    var step = w / NB, bw = Math.max(2, step * .56);
    for (var i = 0; i < NB; i++) {
      var tp = .55 + .45 * Math.sin(Math.PI * (i + .5) / NB), v = dv[i] * tp;
      var bh = Math.max(3, v * h), x = i * step + (step - bw) / 2, y = (h - bh) / 2, k = Math.min(1, v * 1.4);
      g.fillStyle = 'rgba(255,' + Math.round(255 - (1 - k) * 100) + ',' + Math.round(255 - (1 - k) * 100) + ',' + (.55 + .45 * k) + ')';
      g.beginPath(); if (g.roundRect) g.roundRect(x, y, bw, bh, bw / 2); else g.rect(x, y, bw, bh); g.fill();
    }
  }
  var lastF = 0;
  function loop(ts) {
    raf = requestAnimationFrame(loop);
    if (ts - lastF < 32) return;   // 30fps is plenty for the bars and halves the work
    lastF = ts;
    var t = ts / 1000;
    if (ts - lastR > 85) { lastR = ts; for (var i = 0; i < NB; i++) bt[i] = Math.random(); }
    if (listening) listenBoost = Math.max(.12, listenBoost * .975);
    var env = .45 + .55 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1));
    for (var j = 0; j < NB; j++) {
      bv[j] += (bt[j] - bv[j]) * .22;
      var v;
      if (state === 'speak') v = env * (.22 + .78 * bv[j]);
      else if (state === 'listen') v = (.1 + listenBoost * .85) * (.3 + .7 * bv[j]) + .04;
      else if (state === 'think') v = .1 + .3 * (Math.sin(t * 5 - j * .45) * .5 + .5);
      else v = .06 + .06 * (Math.sin(t * 1.6 + j * .5) * .5 + .5);
      dv[j] += (v - dv[j]) * .3;
    }
    waves.forEach(function (c) { drawWave(c, t); });
  }

  /* ---------- the answer card ---------- */
  /* scale.css zooms the page (html { zoom: .75 }): getBoundingClientRect() then returns on-screen pixels while
     style values are in zoomed CSS pixels, so every position we set must be divided by this ratio (1 when there is no zoom). */
  function zf() {
    var w = nav && nav.offsetWidth; if (!w) return 1;
    var z = nav.getBoundingClientRect().width / w;
    return (z > .4 && z < 2.5) ? z : 1;
  }
  function placeCard() {
    if (!nav) return;
    var r = nav.getBoundingClientRect(), vv = window.visualViewport, vh = vv ? vv.height : innerHeight;
    card.style.bottom = 'auto';
    var z = zf();
    card.style.top = ((r.bottom + 10) / z) + 'px'; card.style.maxHeight = Math.max(160, (vh - r.bottom - 24) / z) + 'px';
  }
  function showCard() {
    placeCard(); card.classList.add('on');
    /* nav / keyboard can still be settling on phones: re-pin right under the nav */
    requestAnimationFrame(placeCard); setTimeout(placeCard, 350); setTimeout(placeCard, 900);
  }
  function hideCard() { card.classList.remove('on'); }
  function setCardText(t, dots) {
    cardGhost.textContent = t || '';
    if (dots) cardLive.innerHTML = '<span class="fn-dots"><i></i><i></i><i></i></span>'; else cardLive.textContent = '';
  }
  function showActs(acts) {
    cardActs.classList.remove('on'); cardActs.innerHTML = '';
    if (!acts || !acts.length) return;
    acts.forEach(function (a, i) {
      var b;
      if (a.href) { b = el('a'); b.href = a.href; b.target = '_blank'; b.rel = 'noopener'; }
      else { b = el('button'); b.type = 'button'; b.addEventListener('click', function () { runAct(a); }); }
      b.textContent = a.l; b.style.setProperty('--i', i); if (a.main) b.className = 'go'; cardActs.appendChild(b);
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { cardActs.classList.add('on'); }); });
  }
  var cpsEst = 15;      // characters per second she speaks (learns from her own voice)
  function respond(r, o) {
    o = o || {};
    clearTimeout(thinkTimer); clearInterval(typeTimer); typing = false; thinking = true;
    cardActs.classList.remove('on'); cardActs.innerHTML = '';
    var talk = o.speak !== false && voiceOn && !!synth;
    var shown = (talk && r.say) ? r.say : r.a, text = shown;
    setCardText(shown, true); showCard(); refresh();
    var d = Math.min(o.delay != null ? o.delay : 120, 160);
    var tn = null, cr = null, shownN = 0, started = false, done = false, ch = null, actsDone = false;

    function prep() {
      exSeq = exTrack(text); exNow = exAt(0);
      cardLive.textContent = '';
      tn = document.createTextNode(''); cardLive.appendChild(tn); cr = el('i', 'fn-caret'); cardLive.appendChild(cr);
    }
    function paint(n) {                                   // show words, never half a word, never going backwards
      n = Math.min(text.length, Math.round(n));
      if (n > 0 && n < text.length && text.charAt(n - 1) !== ' ') { var sp = text.indexOf(' ', n); n = sp < 0 ? text.length : sp; }
      if (n <= shownN) return;
      shownN = n; tn.nodeValue = text.slice(0, n);
      if (!ttsOn) { var e2 = exAt(n); if (e2 !== exNow) { exNow = e2; if (state === 'speak') setExpr(exNow); } }
    }
    function begin() { if (started) return; started = true; thinking = false; typing = true; prep(); refresh(); if (r.early) { showActs(r.acts); actsDone = true; } }
    function finish() {
      if (done) return; done = true;
      clearInterval(typeTimer); begin(); paint(text.length);
      if (cr) cr.remove(); typing = false; thinking = false; refresh(); if (!actsDone) showActs(r.acts);
    }
    function plain() {                                    // no voice: type quickly, right away
      thinkTimer = setTimeout(function () {
        if (reduced()) { done = true; thinking = false; setCardText(text); typing = false; refresh(); showActs(r.acts); return; }
        begin();
        var per = Math.max(1, Math.ceil(text.length / 110));
        typeTimer = setInterval(function () { paint(shownN + per); if (shownN >= text.length) finish(); }, 20);
      }, d);
    }

    if (!talk) { plain(); return; }

    /* voice on: start talking immediately, and let the subtitle follow her voice chunk by chunk (and word by word where the browser reports it) */
    var hooks = {
      chunk: function (f0, f1, len) {
        clearTimeout(thinkTimer); begin();
        ch = { f0: f0, f1: f1, len: len, t0: Date.now(), bf: f0, hasB: false };
        paint(f0 * text.length);
        if (!typeTimer || !done) { clearInterval(typeTimer); typeTimer = setInterval(tick, 30); }
      },
      bound: function (f) { if (ch) { ch.hasB = true; ch.bf = Math.max(ch.bf, Math.min(f, ch.f1)); paint(ch.bf * text.length + 1); } },
      cend: function () {
        if (!ch) return;
        var secs = (Date.now() - ch.t0) / 1000;
        if (!ch.hasB && secs > .4 && ch.len > 12) cpsEst = Math.max(8, Math.min(26, cpsEst * .6 + (ch.len / secs) * .4));
        paint(ch.f1 * text.length); ch = null;
      },
      end: function () { finish(); }
    };
    function tick() {
      if (!ch || done) return;
      var f;
      if (ch.hasB) f = ch.bf;
      else f = ch.f0 + (ch.f1 - ch.f0) * Math.min(.96, ((Date.now() - ch.t0) / 1000) / (ch.len / cpsEst));
      paint(f * text.length);
    }
    var ok = speak(r.say || r.a, hooks);
    if (!ok) { plain(); return; }
    thinkTimer = setTimeout(function () {                 // safety: if the voice never starts, show the text anyway
      if (started || done) return;
      stopSpeech(); begin();
      var per = Math.max(1, Math.ceil(text.length / 110));
      typeTimer = setInterval(function () { paint(shownN + per); if (shownN >= text.length) finish(); }, 20);
    }, 1500);
  }
  function submitQ(text) {
    text = (text || '').trim(); if (!text) return;
    unlock(); stopSpeech(); stopListen();
    input.value = text; syncText();
    respond(answer(text));
  }
  function greet() {
    if (KB.greet) { respond({ a: KB.greet.a, say: KB.greet.say || KB.greet.a, acts: KB.greet.acts }, { speak: true, delay: 450 }); return; }
    var w = "Hi! I'm Flare, AdFlare's AI assistant. How can I help you today?";
    respond({ a: w, say: w, acts: [Q('What are your packages?'), Q('How does it work?'), Q('How do I give access?'), Q('Contact the team')] }, { speak: true, delay: 450 });
  }
  function runAct(a) {
    if (a.ask) { submitQ(a.ask); return; }
    if (a.run === 'tour') { if (window.afStartTour && IS_HOME) window.afStartTour(); else window.location.href = 'index.html'; return; }
    if (a.go) {
      var h = a.go;
      if (h.charAt(0) === '#') {
        var t = $(h);
        if (t) { if (window.afNavRelease) window.afNavRelease(); t.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }); hideCard(); }
        else window.location.href = 'index.html' + h;
      } else if (/(^|\/)access(\.html)?$/.test(h) && $('#vp')) {
        var g = $('#vp'); g.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }); hideCard();
      } else window.location.href = h;
    }
  }

  /* ---------- microphone (browser speech recognition) ---------- */
  function stopListen() {
    if (recog) { var r = recog; recog = null; r.onend = r.onresult = r.onerror = r.onspeechstart = r.onspeechend = r.onaudiostart = null; try { r.abort(); } catch (e) {} }
    listening = false; listenBoost = 0; if (input) input.placeholder = PH; refresh();
  }
  function say(msg) { respond({ a: msg, acts: [] }, { speak: false, delay: 150 }); }
  function startListen() {
    if (!SR || tourOn) return;
    wakeStop();
    stopSpeech(); clearTimeout(thinkTimer); clearInterval(typeTimer); typing = false; thinking = false;
    var r; try { r = new SR(); } catch (e) { return; }
    recog = r; r.lang = 'en-US'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    var heard = '', err = '';
    r.onaudiostart = function () { if (recog === r) listenBoost = .3; };
    r.onspeechstart = function () { if (recog === r) listenBoost = 1; };
    r.onspeechend = function () { if (recog === r) listenBoost = .12; };
    r.onresult = function (e) {
      if (recog !== r) return;
      var txt = '';
      for (var i = e.resultIndex; i < e.results.length; i++) txt += e.results[i][0].transcript;
      for (var k = 0; k < e.resultIndex; k++) txt = e.results[k][0].transcript + txt;
      heard = txt; input.value = txt; syncText(); listenBoost = 1;
    };
    r.onerror = function (e) { if (recog === r) err = e.error || 'error'; };
    r.onend = function () {
      if (recog !== r) return;
      recog = null; listening = false; listenBoost = 0; input.placeholder = PH; refresh();
      if (heard.trim()) { submitQ(heard); return; }
      if (err === 'not-allowed' || err === 'service-not-allowed') say('The microphone is blocked. Allow mic access for this site in your browser, or just type your question.');
      else if (err === 'network') say('Voice input needs an internet connection. You can type your question instead.');
      else if (err === 'aborted') hideCard();
      else say("I didn't catch that. Tap the mic and try again, or type your question.");
    };
    try {
      r.start(); listening = true; input.value = ''; input.placeholder = 'Listening…'; syncText();
      setCardText('Listening… go ahead and ask me.'); cardLive.textContent = 'Listening… go ahead and ask me.'; cardActs.innerHTML = ''; showCard(); refresh();
    } catch (e) { recog = null; listening = false; refresh(); }
  }
  function syncText() { form.classList.toggle('has-text', !!input.value.trim()); }

  /* ---------- "Hey Flare": say her name and she answers (opt-in, runs only while the toggle is on) ---------- */
  var wakeOn = false, wake = null, wakeT = 0, wakeBlock = 0, wakeFromClick = false, wakeBtns = [], wakeTick_ = 0;
  var WAKE_RE = /\b(flare|flair|flar|flere|fler|flaire)\b/i;
  var ACKS = ["Yes? I'm listening.", "I'm here! What do you need?", "Hi! How can I help?", "Yes, go ahead. I'm listening."];
  function wakeMatch(t) {
    var m = WAKE_RE.exec(t || ''); if (!m) return null;
    if (/\bad\s*$/i.test(t.slice(0, m.index))) return null;                 // "Ad Flare" (the brand) is not her name
    return t.slice(m.index + m[0].length).replace(/^[\s,.:;!?-]+/, '').trim();
  }
  function wakeStop() {
    if (wake) { var r = wake; wake = null; r.onend = r.onresult = r.onerror = r.onaudiostart = null; try { r.abort(); } catch (e) {} }
  }
  function paintWake() {
    wakeBtns.forEach(function (b) {
      b.classList.toggle('is-on', wakeOn); b.setAttribute('aria-pressed', wakeOn ? 'true' : 'false');
      b.title = wakeOn ? 'Hey Flare is on. Tap to turn it off' : 'Turn on Hey Flare (hands-free)';
      b.setAttribute('aria-label', b.title);
    });
  }
  function wakeSet(on) { wakeOn = on; paintWake(); if (!on) { wakeStop(); clearTimeout(wakeT); } }
  function wakeDenied() {
    wakeSet(false); if (!isOpen) openBar(true);
    say('The microphone is blocked. Allow mic access for this site in your browser to use Hey Flare, or just tap the mic when you want to talk.');
  }
  function whenQuiet(fn) {          // wait until she finishes talking, then run fn
    var n = 0;
    (function poll() {
      if ((thinking || typing || speaking || ttsOn) && ++n < 120) { setTimeout(poll, 60); return; }
      setTimeout(fn, 120);
    })();
  }
  function onWake(rest) {
    wakeStop(); clearTimeout(wakeT); wakeBlock = Date.now() + 1500; unlock();
    if (tourOn) return;
    if (!isOpen) { askBtn.setAttribute('aria-expanded', 'true'); openBar(true); }
    var words = (rest || '').split(/\s+/).filter(Boolean);
    if (words.length >= 2) { submitQ(rest); return; }                        // "hey flare, what are your packages?" -> answer right away
    var a = ACKS[Math.floor(Math.random() * ACKS.length)];
    respond({ a: a, say: a, acts: [] }, { speak: true, delay: 150 });
    whenQuiet(function () { if (isOpen && !tourOn && !listening && wakeOn) startListen(); });   // then she listens for your question
  }
  function wakeStart() {
    if (!SR || wake || !wakeOn) return;
    var r; try { r = new SR(); } catch (e) { return; }
    wake = r; r.lang = 'en-US'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    r.onaudiostart = function () { wakeFromClick = false; };
    r.onresult = function (e) {
      if (wake !== r) return;
      var last = null, fin = false;
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var rest = wakeMatch(e.results[i][0].transcript);
        if (rest !== null) { last = rest; fin = e.results[i].isFinal; }
      }
      if (last === null) return;
      clearTimeout(wakeT);
      if (fin || last.split(/\s+/).filter(Boolean).length >= 2) { onWake(last); return; }
      wakeT = setTimeout(function () { if (wake === r) onWake(last); }, 380);   // just her name: answer now, unless more words are still coming
    };
    r.onerror = function (e) {
      if (wake !== r) return;
      var er = e.error;
      if (er === 'not-allowed' || er === 'service-not-allowed') { var ask = wakeFromClick; wakeSet(false); if (ask) wakeDenied(); }
      else if (er === 'network') wakeBlock = Date.now() + 4000;
    };
    r.onend = function () { if (wake === r) wake = null; };                 // the tick below restarts it
    try { r.start(); } catch (e) { wake = null; }
  }
  function wakeTick() {
    if (!wakeOn || !SR) return;
    var busy = listening || speaking || ttsOn || typing || thinking || tourOn || document.hidden;   // never listen to herself
    if (busy) { wakeBlock = Date.now() + 900; wakeStop(); return; }
    if (!wake && Date.now() > wakeBlock) wakeStart();
  }
  function wakeToggle() {
    unlock();
    if (wakeOn) { wakeSet(false); if (isOpen) say('Hey Flare is off. Tap the mic icon whenever you want it back.'); return; }
    wakeSet(true); wakeBlock = 0; wakeFromClick = true; wakeStart();         // started inside the tap so the browser can ask for the mic
    if (!isOpen) { askBtn.setAttribute('aria-expanded', 'true'); openBar(true); }
    var m = "Hey Flare is on. Just say my name any time and I'll listen.";
    respond({ a: m, say: m, acts: [] }, { speak: true, delay: 300 });
  }

  /* pressing Ask Flare (or her hint) is the "on" switch: from then on, just saying her name makes her answer */
  function armWake() {
    if (!SR || wakeOn) return;
    wakeSet(true); wakeBlock = 0; wakeFromClick = true; wakeStart();   // inside the tap, so the browser can ask for the mic
  }

  /* ---------- open / close the AI bar ---------- */
  function setOrigin() {
    var z = zf(), r = askBtn.getBoundingClientRect(), b = nav.getBoundingClientRect(), bw = b.width / z, bh = b.height / z, rw = r.width / z, ox, oy;
    if (r.width) { ox = (r.left + r.width / 2 - b.left) / z; oy = (r.top + r.height / 2 - b.top) / z; } else { ox = bw / 2; oy = bh / 2; }
    var rad = Math.hypot(Math.max(ox, bw - ox), Math.max(oy, bh - oy)) + 30;
    var s0 = clamp(((rw || bh) / 2) / rad, .02, .6);   // starts exactly as big as the button
    bar.style.setProperty('--ox', ox + 'px'); bar.style.setProperty('--oy', oy + 'px'); bar.style.setProperty('--rad', rad + 'px'); bar.style.setProperty('--s0', s0);
  }
  function setInert(on) {
    Array.prototype.forEach.call(nav.children, function (c) { if (c === bar) return; if (on) c.setAttribute('inert', ''); else c.removeAttribute('inert'); });
  }
  function openBar(quiet) {
    if (isOpen) { if (!tourOn && quiet !== true) input.focus(); return; }
    isOpen = true; unlock(); hideHint();
    clearTimeout(lookT); setLook('front');
    nav.classList.remove('menu-open'); var hb = $('#hamburger'); if (hb) hb.classList.remove('active');
    setOrigin(); void bar.offsetWidth;                       // commit the start state so the circle really grows from the button
    nav.classList.add('fl-on'); bar.classList.add('is-on'); setInert(true);
    clearTimeout(coverT); coverT = setTimeout(function () { if (isOpen) nav.classList.add('fl-covered'); }, 540);   // drop the blur only once the bar fully covers it
    if (!tourOn) {
      if (quiet !== true) greet();
      if (!window.matchMedia || matchMedia('(hover: hover)').matches) setTimeout(function () { if (isOpen && !tourOn) input.focus(); }, 560);   // no auto-keyboard on phones: it jolts the animation
    }
  }
  function closeBar() {
    if (!isOpen) return;
    if (tourOn && window.afTour) { window.afTour.stop(); return; }
    clearTimeout(coverT); nav.classList.remove('fl-covered');   // blur comes back while the bar is still covering it
    setOrigin(); isOpen = false; setExpr('neutral');
    clearTimeout(lookT); lookT = setTimeout(lookLoop, 1200);
    stopSpeech(); stopListen(); clearTimeout(thinkTimer); clearInterval(typeTimer); typing = false; thinking = false;
    setInert(false); hideCard(); bar.classList.remove('is-on'); nav.classList.remove('fl-on', 'fl-listen', 'fl-speak', 'fl-think'); state = 'idle';
    avEl.classList.remove('is-talking'); micBtn.classList.remove('is-live'); input.blur();
    setTimeout(function () { if (!isOpen) cancelAnimationFrame(raf); }, 700);
  }
  window.flareOpen = openBar;

  function setMode(m) { mode = m; bar.setAttribute('data-mode', m); }
  function onTour(e) {
    var d = e.detail || {};
    if (d.state === 'start') {
      tourOn = true; tourLast = ''; setMode('tour'); stopSpeech(); stopListen(); clearTimeout(thinkTimer); clearInterval(typeTimer); typing = false; thinking = false; hideCard();
      segs.innerHTML = ''; for (var i = 0; i < d.total; i++) segs.appendChild(el('i', 'fn-seg'));
      document.body.classList.add('flare-tour');
      if (!isOpen) openBar();
    } else if (d.state === 'step') {
      var all = segs.children;
      for (var k = 0; k < all.length; k++) { all[k].classList.toggle('done', k < d.idx); all[k].classList.toggle('cur', k === d.idx); }
      ttSub.textContent = (d.idx + 1) + ' of ' + d.total + (d.label ? ' · ' + d.label : '');
      ttSub.classList.remove('swap'); void ttSub.offsetWidth; ttSub.classList.add('swap');
    } else if (d.state === 'stop') {
      tourOn = false; tourLast = ''; stopSpeech(); document.body.classList.remove('flare-tour');
      closeBar(); setTimeout(function () { if (!isOpen) setMode('chat'); }, 800);
    }
  }

  /* ---------- hint under the button (first visit) ---------- */
  function placeHint() {
    var r = askBtn.getBoundingClientRect(); if (!r.width) return false;
    var z = zf(), cx = (r.left + r.width / 2) / z, left = clamp(cx, 80, innerWidth / z - 80);
    hint.style.left = left + 'px'; hint.style.top = ((r.bottom + 12) / z) + 'px'; hint.style.setProperty('--ax', (cx - left + hint.offsetWidth / 2) + 'px');
    return true;
  }
  function showHint() {
    if (isOpen || tourOn || ls(HKEY)) return;
    if (!placeHint()) return;
    ls(HKEY, '1'); hint.classList.add('on'); hintT = setTimeout(hideHint, 7500);
  }
  function hideHint() { clearTimeout(hintT); hint.classList.remove('on'); }

  /* ---------- she hosts the guided tour (tour.js): her face + voice on every bubble ---------- */
  function hookTour() {
    var bub = $('.af-bubble'); if (!bub) return false;
    bubble = bub; bub.classList.add('has-flare');
    bub.insertBefore(el('div', 'flare-mini flare-av', FACE), bub.firstChild); applyExpr();
    var label = $('b', bub); if (label) label.textContent = 'Flare';
    new MutationObserver(function () {
      var span = $('span', bub), t = span ? span.textContent : '';
      if (tourOn && bub.classList.contains('on') && t && t !== tourLast) { tourLast = t; exNow = exprFromText(t); setExpr(exNow); speak(t); }
    }).observe(bub, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true, characterData: true });
    return true;
  }

  /* ---------- mount ---------- */
  function mount() {
    nav = $('#navbar'); if (!nav) return;
    document.body.classList.add('flare-nav');

    askBtn = el('button', 'fn-ask', '<span class="fn-ask-fx"></span><span class="fn-ask-av flare-av">' + FACE + '</span><span class="fn-ask-t">Ask Flare</span><i class="fn-ask-dot"></i>');
    askBtn.type = 'button'; askBtn.id = 'afAsk'; askBtn.setAttribute('aria-label', 'Ask Flare, the AdFlare AI assistant'); askBtn.setAttribute('aria-expanded', 'false');
    nav.insertBefore(askBtn, $('#afSfx', nav) || $('#themeWrap', nav) || $('#hamburger', nav));

    bar = el('div', 'fn-bar'); bar.setAttribute('data-mode', 'chat');
    bar.innerHTML =
      '<div class="fn-sheen"><i class="fn-reveal"></i><i class="fn-plate"></i></div>' +
      '<div class="fn-av flare-av">' + FACE + '</div>' +
      '<div class="fn-in">' +
        '<form class="fn-form" autocomplete="off" style="--i:1"><input type="text" placeholder="' + PH + '" aria-label="Ask Flare a question" enterkeyhint="send" maxlength="200"><button type="submit" class="fn-send" aria-label="Send"><span class="t">Enter</span>' + I_ENTER + '</button></form>' +
        '<button type="button" class="fn-btn fn-mic" aria-label="Ask with your voice" style="--i:2">' + I_MIC + '</button>' +
        '<button type="button" class="fn-btn fn-spark" aria-label="Take the site tour" title="Take the site tour" style="--i:3">' + I_SPARK + '</button>' +
        '<button type="button" class="fn-btn fn-x" aria-label="Close Flare" style="--i:4">' + I_X + '</button>' +
      '</div>' +
      '<div class="fn-tr">' +
        '<div class="fn-tt" style="--i:0"><strong>Site tour</strong><small></small></div>' +
        '<div class="fn-segs" style="--i:1"></div>' +
        '<button type="button" class="fn-btn fn-sfxb af-sfx-btn" aria-label="Sound" style="--i:2"></button>' +
        '<button type="button" class="fn-btn fn-prev" aria-label="Previous step" style="--i:3">' + I_PREV + '</button>' +
        '<button type="button" class="fn-btn fn-next" aria-label="Next step" style="--i:4">' + I_NEXT + '</button>' +
        '<button type="button" class="fn-skip" style="--i:5">Skip</button>' +
      '</div>';
    nav.appendChild(bar);
    if (SCOPE !== 'afmeta') { var spk = $('.fn-spark', bar); if (spk) spk.style.display = 'none'; }   // the tour lives on the AFMETA home page
    document.body.insertAdjacentHTML('beforeend', HAIR_DEFS); applyExpr();
    lookT = setTimeout(lookLoop, 1800);
    avEl = $('.fn-av', bar); form = $('.fn-form', bar); input = $('input', form); micBtn = $('.fn-mic', bar);
    ttSub = $('.fn-tt small', bar); segs = $('.fn-segs', bar);
    waves = Array.prototype.slice.call(bar.querySelectorAll('.fn-wave'));

    card = el('div', 'fn-card');
    card.setAttribute('role', 'region'); card.setAttribute('aria-label', 'Flare\'s answer');
    card.innerHTML =
      '<div class="fn-card-head"><span class="fn-eq"><i></i><i></i><i></i><i></i></span><span class="fn-label">Flare</span><button type="button" class="fn-vbtn" data-voice></button><button type="button" class="fn-vbtn" data-min aria-label="Minimize" title="Minimize">' + I_MIN + '</button></div>' +
      '<div class="fn-text" aria-live="polite"><div class="fn-ghost"></div><div class="fn-live" aria-hidden="true"></div></div>' +
      '<div class="fn-acts"></div>';
    document.body.appendChild(card);
    cardLabel = $('.fn-label', card); cardGhost = $('.fn-ghost', card); cardLive = $('.fn-live', card); cardActs = $('.fn-acts', card); cardVoice = $('[data-voice]', card);

    hint = el('div', 'fn-hint', 'Tap to talk to Flare'); document.body.appendChild(hint);

    /* "Hey Flare": no button. Pressing Ask Flare turns it on (see armWake). */
    wakeBtns = [];
    if (SR) wakeTick_ = setInterval(wakeTick, 400);

    if (!SR) micBtn.style.display = 'none';
    if (!synth) cardVoice.style.display = 'none';
    function paintVoice() {
      cardVoice.innerHTML = voiceOn ? I_VOL : I_MUTE;
      cardVoice.setAttribute('aria-label', voiceOn ? 'Turn my voice off' : 'Turn my voice on'); cardVoice.setAttribute('aria-pressed', voiceOn ? 'true' : 'false');
    }
    paintVoice();
    // one master switch: the site's sound button (tour.js) controls effects AND Flare's voice together
    function setSound(on) { voiceOn = on; paintVoice(); if (!on) stopSpeech(); refresh(); }
    window.addEventListener('af:sound', function (e) { setSound(!!(e.detail && e.detail.on)); });
    cardVoice.addEventListener('click', function () { var b = $('#afSfx'); if (b) b.click(); else setSound(!voiceOn); });

    $('[data-min]', card).addEventListener('click', hideCard);
    askBtn.addEventListener('click', function () { armWake(); askBtn.setAttribute('aria-expanded', 'true'); openBar(); });
    hint.addEventListener('click', function () { armWake(); openBar(); });
    $('.fn-x', bar).addEventListener('click', function () { askBtn.setAttribute('aria-expanded', 'false'); closeBar(); askBtn.focus({ preventScroll: true }); });
    $('.fn-spark', bar).addEventListener('click', function () { runAct({ run: 'tour' }); });
    micBtn.addEventListener('click', function () { unlock(); if (listening) { try { recog.stop(); } catch (e) {} } else startListen(); });
    form.addEventListener('submit', function (e) { e.preventDefault(); if (!input.value.trim()) { input.focus(); return; } submitQ(input.value); });
    input.addEventListener('input', function () { syncText(); });
    input.addEventListener('focus', function () { if (input.value) { try { input.select(); } catch (e) {} } });
    $('.fn-prev', bar).addEventListener('click', function () { if (window.afTour) window.afTour.back(); });
    $('.fn-next', bar).addEventListener('click', function () { if (window.afTour) window.afTour.next(); });
    $('.fn-skip', bar).addEventListener('click', function () { if (window.afTour) window.afTour.stop(); });
    $('.fn-sfxb', bar).addEventListener('click', function () { var b = $('#afSfx'); if (b) b.click(); });
    if (window.afPaintSfx) window.afPaintSfx();

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen && !tourOn && !$('.af-pal.is-on')) { closeBar(); askBtn.focus({ preventScroll: true }); }
    });
    window.addEventListener('af:tour', onTour);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { if (card.classList.contains('on')) placeCard(); });
    window.addEventListener('resize', function () { if (card.classList.contains('on')) placeCard(); if (hint.classList.contains('on')) placeHint(); });
    window.addEventListener('scroll', function () { if (hint.classList.contains('on')) hideHint(); }, { passive: true });

    setTimeout(showHint, 2800);
    var tries = 0;
    (function wait() { if (!hookTour() && ++tries < 30) setTimeout(wait, 300); })();
    window.afFlare = { speaking: function () { return speaking; }, open: openBar, close: closeBar, say: speak };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();


/* ---------------------------------------------------------------------------
   Dark theme only: the two artwork pictures (dino + "we just fit" puzzle) come with a white background.
   This cuts that white out in the browser (only the white that touches the picture's edge, so white text /
   details INSIDE the artwork stay) so just a white + red glow surrounds them, like the logo in About.
   If the browser can't read the picture (opened as a plain file://), the white rounded plate stays as fallback.
   Delete this block to turn it off.
   --------------------------------------------------------------------------- */
(function () {
  'use strict';
  var SEL = '.ab-dino img, .fit-banner .promo-graphic img';
  var root = document.documentElement, cache = {};
  function isDark() { return root.getAttribute('data-theme') !== 'light'; }

  function cutPixels(p, w, h) {                       // p = RGBA bytes, edited in place
    var n = w * h, bg = new Uint8Array(n), st = new Int32Array(n), sp = 0, x, y, i, o;
    function white(k) { var q = k * 4; return p[q + 3] > 0 && p[q] >= 244 && p[q + 1] >= 244 && p[q + 2] >= 244; }
    function push(k) { if (!bg[k] && white(k)) { bg[k] = 1; st[sp++] = k; } }
    for (x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (sp) {
      i = st[--sp]; x = i % w;
      if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < n - w) push(i + w);
    }
    for (i = 0; i < n; i++) if (bg[i]) p[i * 4 + 3] = 0;
    function ring(lowest) {                           // soften the 1px edge: light anti-aliased pixels fade out instead of leaving a white fringe
      var list = [];
      for (i = 0; i < n; i++) {
        if (p[i * 4 + 3] === 0) continue;
        x = i % w;
        if ((x > 0 && p[(i - 1) * 4 + 3] === 0) || (x < w - 1 && p[(i + 1) * 4 + 3] === 0) || (i >= w && p[(i - w) * 4 + 3] === 0) || (i < n - w && p[(i + w) * 4 + 3] === 0)) list.push(i);
      }
      for (var j = 0; j < list.length; j++) {
        o = list[j] * 4;
        var m = Math.min(p[o], p[o + 1], p[o + 2]);
        if (m > lowest) p[o + 3] = Math.round(Math.max(0, Math.min(1, (255 - m) / (255 - lowest))) * p[o + 3]);
      }
    }
    ring(150); ring(215);
  }

  function cut(src, done) {
    var im = new Image();
    im.onload = function () {
      try {
        var s = Math.min(1, 1500 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * s), h = Math.round(im.naturalHeight * s);
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h);
        var d = g.getImageData(0, 0, w, h); cutPixels(d.data, w, h); g.putImageData(d, 0, 0);
        c.toBlob(function (b) { done(b ? URL.createObjectURL(b) : null); }, 'image/png');
      } catch (e) { done(null); }                     // tainted canvas (file://) or no canvas: keep the plate
    };
    im.onerror = function () { done(null); };
    im.src = src;
  }

  function apply(img) {
    var box = img.parentElement; if (!box) return;
    if (!img.getAttribute('data-af-src')) img.setAttribute('data-af-src', img.getAttribute('src') || '');
    var orig = img.getAttribute('data-af-src'); if (!orig) return;
    if (!isDark()) {
      if (img.getAttribute('data-af-cut') === '1') { img.src = orig; img.setAttribute('data-af-cut', ''); }
      box.classList.remove('af-cut'); return;
    }
    function use(url) { if (!url || !isDark()) return; img.src = url; img.setAttribute('data-af-cut', '1'); box.classList.add('af-cut'); }
    if (cache[orig]) { use(cache[orig]); return; }
    if (cache[orig] === false) return;
    cut(orig, function (url) { cache[orig] = url || false; use(url); });
  }
  function all() { Array.prototype.forEach.call(document.querySelectorAll(SEL), apply); }
  function start() {
    all();
    if (window.MutationObserver) new MutationObserver(all).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
