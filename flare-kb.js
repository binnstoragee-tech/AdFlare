/* Flare knowledge base. One set of answers per page type, so each page only knows its own topic.
     landing  -> landing.html          general questions about AdFlare, AFMETA and AFPOS (routes to the right page)
     afmeta   -> index.html, access.html   Meta Ads agency (extra answers; the core ones live in flare.js)
     afpos    -> pos.html              AFPOS point-of-sale system
   Pick the set with <html data-flare="landing|afmeta|afpos">. Load this file BEFORE flare.js.
   Only public, customer-safe information belongs here (no keys, no database or admin internals).
   To teach Flare something new: copy an intent below, change id / k (what people type) / a (the answer). */
(function () {
  'use strict';
  var LINKS = {
    wa: 'https://wa.me/9607862274',
    mail: 'mailto:adflare@gmail.com',
    fb: 'https://www.facebook.com/profile.php?id=61572123664215',
    ig: 'https://www.instagram.com/ad_flaree/'
  };
  function Q(t) { return { l: t, ask: t }; }
  var A = {
    wa:     { l: 'Message on WhatsApp', href: LINKS.wa, main: 1 },
    mail:   { l: 'Email us', href: LINKS.mail },
    fb:     { l: 'Facebook', href: LINKS.fb, main: 1 },
    ig:     { l: 'Instagram', href: LINKS.ig, main: 1 },
    meta:   { l: 'Open AFMETA', go: 'index.html', main: 1 },
    pos:    { l: 'Open AFPOS', go: 'pos.html', main: 1 },
    home:   { l: 'AdFlare home', go: 'landing.html' },
    access: { l: 'Open the guide', go: 'access.html', main: 1 },
    signup: { l: 'Sign up for AFPOS', go: 'pos.html#signup', main: 1 }
  };

  /* ====================================================================== LANDING (general) */
  var landing = {
    ph: 'Ask about AdFlare, AFMETA or AFPOS…',
    greet: {
      a: "Hi! I'm Flare, AdFlare's assistant. AdFlare has two things: AFMETA for Meta Ads (Facebook and Instagram) and AFPOS, a point-of-sale system for your shop. What would you like to know?",
      acts: [Q('What is AFMETA?'), Q('What is AFPOS?'), Q('Which one do I need?'), Q('Contact the team')]
    },
    fallback: {
      a: "Hmm, I'm not sure about that one. On this page I can explain what AdFlare, AFMETA and AFPOS are, help you pick between them, and point you to the team. For anything specific, open AFMETA or AFPOS and ask me there.",
      acts: [Q('What is AdFlare?'), Q('Which one do I need?'), A.wa]
    },
    intents: [
      { id: 'greet', w: 1, k: [/\b(hi|hello|hey|hiya|yo|hola|kumusta|kamusta)\b/, /\bgood (morning|afternoon|evening)\b/],
        a: "Hi there! I'm Flare, AdFlare's assistant. Ask me what AdFlare, AFMETA and AFPOS are, or which one fits your business.",
        acts: [Q('What is AFMETA?'), Q('What is AFPOS?'), Q('Which one do I need?')] },
      { id: 'bot', w: 3, k: [/\bare you (a |an )?(bot|ai|robot|real|human|person)\b/, /\bwho are you\b/, /\byour name\b/, /\bflare\b/, /\bai powered\b/],
        a: "I'm Flare, the virtual assistant on this site. I answer from the information on AdFlare's pages, and for anything custom I'll point you to the real team.",
        acts: [A.wa, Q('What is AdFlare?')] },
      { id: 'adflare', w: 3, k: [/\bwhat is adflare\b/, /\bwho is adflare\b/, /\babout (adflare|you|us|the company)\b/, /\bwho are (you|they|adflare)\b/, /\bwhat (do|does) (you|adflare|you guys) do\b/, /\bsino kayo\b/, /\bano ang adflare\b/, /\badflare\b/],
        a: "AdFlare helps businesses grow and run better. AFMETA is our Meta Ads service for Facebook and Instagram. AFPOS is our point-of-sale system for managing sales, inventory and reports. You can use one or both.",
        acts: [A.meta, A.pos] },
      { id: 'afmeta', w: 4, k: [/\bafmeta\b/, /\bmeta ads?\b/, /\bwhat is meta\b/],
        a: "AFMETA is AdFlare's Meta Ads service. We run Facebook and Instagram advertising for businesses, from setup to testing and scaling, with clear reporting. Open AFMETA to see packages, samples and how it works.",
        acts: [A.meta, A.wa] },
      { id: 'afpos', w: 4, k: [/\bafpos\b/, /\bpos\b/, /\bpoint of sale\b/, /\bpos system\b/],
        a: "AFPOS is AdFlare's point-of-sale system: one place for your store or shop to handle sales, inventory and reports. Open AFPOS to sign in, see the plans, or create an account.",
        acts: [A.pos, A.wa] },
      { id: 'which', w: 4, k: [/\bwhich (one|do i|should i|is (better|right))\b/, /\bdifference\b/, /\bcompare\b/, /\bboth\b/, /\bwhat should i (choose|pick|get)\b/, /\bpili\b/, /\bano ang (kailangan|bagay)\b/],
        a: "Pick AFMETA if you want more customers: we run your Facebook and Instagram ads. Pick AFPOS if you want to run your shop better: sales, stock and reports in one system. Many businesses use both, ads to bring people in and AFPOS to manage the sales.",
        acts: [A.meta, A.pos] },
      { id: 'start', w: 3, k: [/\b(get|getting) started\b/, /\bhow (do|can) i (start|begin|join)\b/, /\bsign ?up\b/, /\bregister\b/, /\bcreate (an )?account\b/, /\blog ?in\b/, /\bsign in\b/, /\bsimulan\b/],
        a: "Getting started depends on what you need. For Meta Ads, open AFMETA and message the team. For the POS system, open AFPOS to sign in or create an account.",
        acts: [A.meta, A.pos] },
      { id: 'pricing', w: 3, k: [/\b(price|prices|pricing|cost|costs|rates?|fees?|packages?|plans?)\b/, /\bhow much\b/, /\b(magkano|presyo|bayad)\b/, /\bcheap|affordable\b/],
        a: "AFMETA and AFPOS are priced separately, and each page shows its own pricing. Open the one you're interested in and ask me there, and I'll walk you through it.",
        acts: [A.meta, A.pos] },
      /* page-specific topics: answer briefly and send the person to the right page */
      { id: 'route_meta', w: 4, k: [/\b(reels?|samples?|portfolio|ad budget|boost(ing)?|campaigns?|page access|give access|roas|leads?)\b/],
        a: "That's part of AFMETA, our Meta Ads service. Open AFMETA and I can explain the packages, samples, process and how to give us access to your Page.",
        acts: [A.meta, A.wa] },
      { id: 'route_pos', w: 4, k: [/\b(starter|business plan|extra outlets?|inventory|stock|cashier|barcode|receipts?|outlets?|refunds?|supplier|customers? (profile|credit)|invoice|quotation|loyalty|gift cards?)\b/],
        a: "That's part of AFPOS, our point-of-sale system. Open AFPOS and I can explain the plans, sign-up, billing and what the system can do.",
        acts: [A.pos, A.wa] },
      { id: 'contact', w: 2, k: [/\bcontact\b/, /\bphone\b/, /\bcall (you|us|the team)\b/, /\bnumber\b/, /\be-?mail\b/, /\bwhatsapp\b/, /\breach\b/, /\btalk to\b/, /\bspeak to\b/, /\bhuman\b/, /\bteam\b/, /\binquir(y|e)\b/, /\bkausapin\b/, /\btawag\b/, /\bsupport\b/, /\bhelp\b/],
        a: "You can reach the team by:\n• WhatsApp or phone: +960 7862274\n• Email: adflare@gmail.com\nThey reply with next steps.",
        say: "You can reach the team on WhatsApp or phone at +960 7862274, or by email at adflare@gmail.com.",
        acts: [A.wa, A.mail] },
      { id: 'social', w: 3, k: [/\binstagram\b/, /\binsta\b/, /\bfollow\b/, /\byour (facebook|fb) page\b/, /\bsocial (media )?(links?|accounts?)\b/],
        a: "You can find AdFlare on Facebook and Instagram:", acts: [A.fb, A.ig] },
      { id: 'where', w: 2, k: [/\bwhere (are you|is adflare|do you)\b/, /\blocation\b/, /\boffice\b/, /\baddress\b/, /\bbased\b/],
        a: "I don't have an office address on file. Message the team on WhatsApp or email adflare@gmail.com and they'll tell you.", acts: [A.wa, A.mail] },
      { id: 'voice', w: 3, k: [/\bvoice\b/, /\bmute\b/, /\bspeak(ing)?\b/, /\bsound\b/, /\bloud(er)?\b/],
        a: "You can turn my voice on or off with the speaker button at the top of this chat. You can also drag me anywhere on the screen.", acts: [] },
      { id: 'thanks', w: 1, k: [/\b(thanks|thank you|thx|ty|salamat|great|awesome|cool|nice|perfect)\b/],
        a: "You're welcome! Anything else you'd like to know?", acts: [Q('Which one do I need?'), A.wa] },
      { id: 'bye', w: 2, k: [/\b(bye|goodbye|see you|paalam)\b/], a: "Bye for now! I'm here whenever you need me.", acts: [] }
    ]
  };

  /* ====================================================================== AFMETA (extra answers; core ones are in flare.js) */
  var afmeta = {
    intents: [
      { id: 'pos_pointer', w: 5, k: [/\bafpos\b/, /\bpos\b/, /\bpoint of sale\b/, /\b(inventory|barcode|cashier|receipts?|outlets?|retail system|sales system|stock)\b/],
        a: "That one is AFPOS, AdFlare's point-of-sale system, which is separate from our Meta Ads service. Open AFPOS and ask me there.",
        acts: [{ l: 'Open AFPOS', go: 'pos.html', main: 1 }, { l: 'Message on WhatsApp', href: LINKS.wa }] },
      { id: 'stats', w: 3, k: [/\bhow many (campaigns|clients)\b/, /\bad spend managed\b/, /\bsatisfaction\b/, /\broas\b/, /\bctr\b/, /\bcost per lead\b/, /\bconversion rate\b/, /\baverage (client )?results?\b/, /\bnumbers\b/, /\bstats\b/],
        a: "The site shows 50+ campaigns launched, $2M+ in ad spend managed and 98% client satisfaction, with average results of 3.8x return on ad spend and a 4.2% click-through rate. Results differ for every business, so I can't promise specific numbers. The team can talk through what's realistic for you.",
        say: "The site shows over 50 campaigns launched, over 2 million dollars in ad spend managed, and 98 percent client satisfaction. Results differ for every business, so I can't promise specific numbers.",
        acts: [{ l: 'Message on WhatsApp', href: LINKS.wa, main: 1 }, Q('What are your packages?')] },
      { id: 'story', w: 3, k: [/\b\$?50 (in )?ads?\b/, /\bcase study\b/, /\bsample story\b/, /\bboosted post\b/, /\bsuccess stor(y|ies)\b/],
        a: "The sample story on the site shows a small Maldives business that boosted one post with a $50 budget aimed at local buyers. In a week it reached 78.7K people and sent 8.9K clicks to the message button. It's an illustrative sample, not a promise of results.",
        acts: [{ l: 'Message on WhatsApp', href: LINKS.wa }, Q('What are your packages?')] },
      { id: 'terms', w: 3, k: [/\bcontract\b/, /\bminimum (term|months?|period)\b/, /\bcancel(lation)?\b/, /\brefund\b/, /\bpayment (method|options?)\b/, /\binvoice\b/, /\bhow (do|can) i pay\b/],
        a: "I don't have contract, cancellation or payment-method details on file. The team can confirm those directly on WhatsApp or by email.",
        acts: [{ l: 'Message on WhatsApp', href: LINKS.wa, main: 1 }, { l: 'Email us', href: LINKS.mail }] },
      { id: 'platforms', w: 3, k: [/\btiktok\b/, /\bgoogle ads?\b/, /\byoutube\b/, /\blinkedin\b/, /\bseo\b/, /\bother platforms?\b/, /\bsnapchat\b/, /\bx ads\b/],
        a: "AdFlare focuses only on Meta ads, which means Facebook and Instagram. We don't run other ad platforms, so all our expertise goes into Meta.",
        acts: [Q('Why AdFlare?'), { l: 'Message on WhatsApp', href: LINKS.wa }] },
      { id: 'boost', w: 3, k: [/\bboost(ed|ing)? (a )?post\b/, /\bads manager\b/, /\bboost vs\b/, /\bwhat is (a )?meta ad\b/, /\bwhat (are|is) meta ads\b/],
        a: "In general, boosting promotes an existing post with a few taps, while a full Meta ad campaign lets you choose the goal, audience, placements and creative, and measure results in more detail. We set up and manage the full campaigns, and can boost where it makes sense.",
        acts: [Q('What are your packages?'), { l: 'Message on WhatsApp', href: LINKS.wa }] },
      { id: 'terms_metrics', w: 5, k: [/\bwhat (is|does) (roas|ctr|cpl|cpc)\b/, /\bmean(s|ing)? (roas|ctr|cpl)\b/],
        a: "ROAS is return on ad spend: how much revenue you earn for each dollar spent on ads. CTR is click-through rate: the share of people who saw your ad and clicked it. CPL is cost per lead: what you pay, on average, for each enquiry or sign-up.",
        acts: [Q('What are your packages?')] },
      { id: 'timing', w: 3, k: [/\bhow (long|soon|fast|quickly)\b/, /\bwhen (will|do) (i|we) (see|get)\b/, /\bresults? (take|time)\b/, /\bgo live\b/],
        a: "I don't have a fixed timeline on file because it depends on your business, the shoot and approvals. The steps are onboarding, a one-day shoot, deliverables for your approval, then ads go live with a feedback report. The team can give you a realistic schedule.",
        acts: [Q('How does it work?'), { l: 'Message on WhatsApp', href: LINKS.wa }] }
    ]
  };

  /* ====================================================================== AFPOS */
  var P_PLANS = "Two plans, prices in US dollars per month:\n• Starter: $30 monthly, $26 on 6 months, $23 on yearly\n• Business: $50 monthly, $43 on 6 months, $38 on yearly\nLonger periods are paid upfront.";
  var afpos = {
    ph: 'Ask about plans, sign-up, billing, features…',
    greet: {
      a: "Hi! I'm Flare. I can help with AFPOS: plans and pricing, signing up, payment, logging in, and what the system can do. What would you like to know?",
      acts: [Q('What is AFPOS?'), Q('How much are the plans?'), Q('How do I sign up?'), Q('I forgot my password')]
    },
    fallback: {
      a: "Hmm, I'm not sure about that one. I can help with AFPOS plans and pricing, signing up, payment, logging in, passwords, outlets, staff accounts and features. For anything else, the AdFlare team is happy to help on WhatsApp.",
      acts: [Q('How much are the plans?'), Q('How do I sign up?'), Q('What can AFPOS do?'), A.wa]
    },
    intents: [
      { id: 'greet', w: 1, k: [/\b(hi|hello|hey|hiya|yo|hola|kumusta|kamusta)\b/, /\bgood (morning|afternoon|evening)\b/],
        a: "Hi there! I'm Flare. Ask me anything about AFPOS: plans, sign-up, billing, logging in, or features.",
        acts: [Q('What is AFPOS?'), Q('How much are the plans?'), Q('How do I sign up?')] },
      { id: 'bot', w: 3, k: [/\bare you (a |an )?(bot|ai|robot|real|human|person)\b/, /\bwho are you\b/, /\byour name\b/, /\bflare\b/],
        a: "I'm Flare, AdFlare's virtual assistant. On this page I answer questions about AFPOS from the information on this site, and for anything custom I'll point you to the real team.",
        acts: [A.wa, Q('What is AFPOS?')] },
      { id: 'meta_pointer', w: 5, k: [/\bmeta ads?\b/, /\bafmeta\b/, /\bfacebook ads?\b/, /\binstagram ads?\b/, /\bboost(ing)?\b/, /\breels?\b/, /\bad (budget|campaign)s?\b/, /\bpage access\b/, /\bgive access\b/, /\bmarketing\b/],
        a: "That's AFMETA, AdFlare's Meta Ads service for Facebook and Instagram, which is separate from AFPOS. Open AFMETA and ask me there.",
        acts: [{ l: 'Open AFMETA', go: 'index.html', main: 1 }, { l: 'Message on WhatsApp', href: LINKS.wa }] },
      { id: 'what', w: 3, k: [/\bwhat is afpos\b/, /\bwhat('s| is) (this|it)\b/, /\bwhat (does|do) afpos do\b/, /\babout afpos\b/, /\btell me about afpos\b/, /\bafpos\b/, /\bpos system\b/, /\bano (ang|po ang) afpos\b/],
        a: "AFPOS is one system for your store or shop: sales, inventory and reports in one place. You can scan barcodes at the till, track stock, keep customer profiles, record expenses, and see your sales, with everything syncing live across your devices.",
        acts: [Q('What can AFPOS do?'), Q('How much are the plans?'), Q('How do I sign up?')] },
      { id: 'features', w: 5, k: [/\bwhat can (afpos|it|i) do\b/, /\bfeatures?\b/, /\bfunctions?\b/, /\bmodules?\b/, /\bcapabilit(y|ies)\b/, /\bwhat('s| is) included\b/, /\bmay (feature|kaya)\b/],
        a: "AFPOS covers:\n• Point of sale with barcode scanning, registers and bill history\n• Products, inventory and stock counts\n• Customers, credit and loyalty\n• Expenses, reports and sales analytics\n• Live sync across all your devices\nBusiness adds purchasing, stock transfers, quotations, gift cards, online orders, backup and more.",
        acts: [Q('Starter or Business?'), Q('What does Business include?')] },
      { id: 'pricing', w: 3, k: [/\b(price|prices|pricing|cost|costs|rates?|fees?|plans?|packages?|subscription)\b/, /\bhow much\b/, /\b(magkano|presyo|bayad)\b/, /\b(cheap|affordable)\b/],
        a: P_PLANS + "\nEvery plan includes your first outlet. You can open the Plans & pricing section on this page to see everything.",
        say: "AFPOS has two plans. Starter is 30 dollars a month, and Business is 50 dollars a month. Six month and yearly billing are cheaper per month, and paid upfront.",
        acts: [Q('What does Starter include?'), Q('What does Business include?'), Q('Starter or Business?')] },
      { id: 'starter', w: 4, k: [/\bstarter\b/, /\bbasic plan\b/, /\b\$?30\b/],
        a: "Starter is for a single shop that wants fast selling and tidy stock: $30/month ($26 on 6 months, $23 on yearly).\n• 1 outlet and 2 staff accounts\n• Up to 1,000 products\n• Point of sale with barcode scanning\n• Inventory and stock counts\n• Customer profiles and credit\n• Expenses and daily sales reports\n• Live sync across your devices\nAdditional staff accounts are $6/month.",
        say: "Starter is 30 dollars a month, for a single shop. It includes one outlet, two staff accounts, up to 1,000 products, barcode scanning, inventory, customers, expenses and daily reports.",
        acts: [Q('What does Business include?'), Q('Starter or Business?')] },
      { id: 'business', w: 4, k: [/\bbusiness (plan|includes?)\b/, /\bbusiness\b/, /\b\$?50\b/, /\bmost popular\b/],
        a: "Business is for growing shops and anyone running more than one outlet: $50/month ($43 on 6 months, $38 on yearly).\n• Everything in Starter, with unlimited products\n• 3 outlets and 5 staff accounts included\n• Stock kept per outlet, with transfers between outlets\n• Purchase orders, suppliers and receiving stock\n• Quotations and invoices on your own PDF template\n• Loyalty points, gift cards and online orders\n• Refunds, voids and register sessions\n• Full reports, activity history, backup and restore\n• Bulk import of products and customers",
        say: "Business is 50 dollars a month. It includes three outlets, five staff accounts, unlimited products, purchasing, stock transfers, quotations, loyalty, gift cards, online orders, full reports, backup and bulk import.",
        acts: [Q('What does Starter include?'), Q('What are the extra outlets and accounts?')] },
      { id: 'compare', w: 6, k: [/\bstarter (or|vs|versus) business\b/, /\bbusiness (or|vs|versus) starter\b/, /\bwhich (plan|one)\b/, /\bdifference\b/, /\bcompare\b/, /\bshould i (choose|pick|get)\b/, /\bwhat plan\b/],
        a: "Choose Starter if you have one shop and need selling, stock, customers and daily reports. Choose Business if you run more than one outlet, buy from suppliers, want stock transfers, quotations, loyalty, gift cards or online orders, or have more than 1,000 products.",
        acts: [Q('What does Starter include?'), Q('What does Business include?')] },
      { id: 'cycles', w: 4, k: [/\bbilling (period|cycle)s?\b/, /\b(6|six) months?\b/, /\b(yearly|annual|annually)\b/, /\bmonthly\b/, /\bdiscount\b/, /\bpaid upfront\b/, /\bpay (for )?(a )?year\b/],
        a: "You can pay Monthly, every 6 months, or Yearly. The longer periods have a lower price per month: Starter $30, $26 or $23, and Business $50, $43 or $38. Prices are shown per month, and the 6 month and yearly periods are paid upfront.",
        acts: [Q('How much are the plans?'), Q('How do I pay?')] },
      { id: 'addons', w: 4, k: [/\bextra (outlets?|accounts?|staff|users?)\b/, /\badd[- ]?ons?\b/, /\badd (an )?(outlet|account|staff|user)\b/, /\bmore (outlets?|accounts?|staff|users?)\b/, /\bhow many (outlets?|accounts?|staff|users?)\b/],
        a: "Starter includes 1 outlet and 2 staff accounts. Business includes 3 outlets and 5 staff accounts. You can add more only when you need them:\n• Extra outlet (Business only): $20/month, or $17 on 6 months, $15 on yearly\n• Extra staff account: $6/month, or $5 on 6 months and yearly",
        acts: [Q('How much are the plans?'), Q('How do outlets work?')] },
      { id: 'outlets', w: 3, k: [/\boutlets?\b/, /\bbranch(es)?\b/, /\bmultiple (shops?|stores?|locations?)\b/, /\bmore than one (shop|store|outlet)\b/, /\bsangay\b/],
        a: "An outlet is one of your shops or branches. Starter has 1 outlet, and Business has 3 included with extra outlets available. Stock is kept per outlet, customers belong to one outlet, and each outlet has its own register. With Business you can transfer stock between outlets.",
        acts: [Q('What are the extra outlets and accounts?'), Q('Tell me about stock transfers')] },
      { id: 'roles', w: 3, k: [/\bstaff\b/, /\busers?\b/, /\broles?\b/, /\bpermissions?\b/, /\bsuper admin\b/, /\bowner\b/, /\boutlet admin\b/, /\bcashiers?\b/, /\bemployees?\b/],
        a: "There are two kinds of accounts. The owner (Super Admin) manages everything: products, stock, transfers, receiving stock, users, outlets and the invoice template. Staff accounts (outlet admins) work in their own outlet: they sell and can view the catalog, but cannot add or edit products or stock.",
        acts: [Q('What are the extra outlets and accounts?'), Q('How do outlets work?')] },
      { id: 'signup', w: 4, k: [/\bsign ?up\b/, /\bregister (an |my |a )?(account|business|company|shop|store)\b/, /\bregistration\b/, /\bcreate (an |my )?account\b/, /\bnew account\b/, /\bhow (do|can) i (join|start|get)\b/, /\bget started\b/, /\bsimulan\b/, /\bmag-?sign ?up\b/],
        a: "Sign-up has 4 steps:\n1. Your business: pick a plan, then your company name, a company login name, business type, country and number of outlets\n2. Your account: your name, username, business email, mobile number and password\n3. Payment: pay now or pay later\n4. Review and send\nYour sign-up goes to the AdFlare admin, and you can sign in once it is approved.",
        acts: [A.signup, Q('How do I pay?'), Q('How long does approval take?')] },
      { id: 'payment', w: 4, k: [/\bhow (do|can) i pay\b/, /\bpay (now|later)\b/, /\bpayment\b/, /\bbank (transfer|details)?\b/, /\btransfer\b/, /\bi already paid\b/, /\bunpaid\b/, /\bpaid\b/, /\bpaano magbayad\b/],
        a: "At sign-up you choose how to pay. Pay now: send the amount to the bank details shown, then enter the sender name, your bank, the transfer reference and the date, which makes approval faster. Pay later: your account is created and marked Unpaid, and AdFlare will contact you with how to pay. Until payment is confirmed, the account stays locked except for Plan & billing.",
        acts: [Q('How long does approval take?'), A.wa] },
      { id: 'approval', w: 4, k: [/\bapprov(al|ed|e)\b/, /\bwaiting\b/, /\bpending\b/, /\bhow long\b/, /\bwhen can i (log|sign)/, /\bcan'?t (log|sign) ?in\b/, /\bwaiting for approval\b/, /\bstatus\b/],
        a: "After you sign up, the AdFlare admin reviews your request. You can't sign in until it's approved, and the sign-up screen updates by itself when your payment is confirmed or your account is approved. I don't have a set approval time, so message the team on WhatsApp if you're waiting.",
        acts: [A.wa, Q('How do I pay?')] },
      { id: 'login', w: 4, k: [/\blog ?in\b/, /\bsign in\b/, /\bcompany login name\b/, /\bcompany name\b/, /\bwhat (do|should) i (type|enter|use)\b/, /\bremember me\b/, /\bpano mag-?login\b/],
        a: "To sign in, enter three things: your Company login name (set at sign-up, lowercase letters and numbers), your Username and your Password. Your team uses the same Company login name, each with their own username. Your account must be approved first.",
        acts: [Q('I forgot my password'), Q('How do I sign up?')] },
      { id: 'forgot', w: 5, k: [/\bforgot\b/, /\bforget\b/, /\breset (my )?password\b/, /\bchange (my )?password\b/, /\bnew password\b/, /\bwrong password\b/, /\blocked\b/, /\bnakalimutan\b/, /\bpassword\b/],
        a: "Use Forgot password on the sign-in page. Enter your Company login name, Username, full name as on the account and your current password, then choose a new one (at least 8 characters). After 5 wrong tries the account is locked for 15 minutes. If you no longer remember your current password, message the AdFlare team for help.",
        acts: [A.wa, Q('How do I sign in?')] },
      { id: 'rules', w: 3, k: [/\busername\b/, /\bcompany login\b/, /\bpassword (rules|length|requirements?)\b/, /\bcharacters?\b/, /\balready taken\b/, /\bnot allowed\b/],
        a: "Company login name: lowercase letters and numbers only, and it must be unique. Username: 3 to 30 characters using letters, numbers, dot, dash or underscore, and it must be unique. Password: at least 8 characters.",
        acts: [Q('How do I sign up?'), Q('How do I sign in?')] },
      { id: 'renew', w: 4, k: [/\brenew(al)?\b/, /\bupgrade\b/, /\bdowngrade\b/, /\bchange (my |the )?plan\b/, /\bswitch plan\b/, /\bplan (&|and) billing\b/, /\bexpire[sd]?\b/, /\bsubscription\b/],
        a: "The owner manages the subscription in Plan & billing from the profile menu: renew, change plan, switch billing period, or add outlets and staff accounts. A renewal or change waits for approval and payment before it applies, and a plan change must fit what you already use (outlets, staff accounts and products).",
        acts: [Q('Why is my account locked?'), Q('How much are the plans?')] },
      { id: 'locked', w: 5, k: [/\bpayment required\b/, /\bno active plan\b/, /\baccount (is )?locked\b/, /\bwhy is (my account|it) locked\b/, /\blocked\b/, /\bunlock\b/, /\bcan'?t (use|open|access)\b/, /\bexpired\b/],
        a: "An account is locked when payment isn't confirmed yet, when there is no active plan, or when the subscription has ended. While locked, only Plan & billing and Sign out work. Pay or renew in Plan & billing, and the account opens as soon as the payment is confirmed. If you've already paid, message the team with your reference.",
        acts: [A.wa, Q('How do I pay?')] },
      { id: 'products', w: 3, k: [/\bproducts?\b/, /\bbarcodes?\b/, /\bcatalog\b/, /\bsku\b/, /\bitems?\b/, /\bprice list\b/, /\bimport\b/, /\bcategories\b/],
        a: "Products hold the name, category, barcode, unit, cost price, sales price and a minimum-stock alert. Starter allows up to 1,000 products, and Business is unlimited and adds bulk import of products and customers. Only the owner can add, edit or delete products and categories.",
        acts: [Q('How does inventory work?'), Q('What does Business include?')] },
      { id: 'inventory', w: 3, k: [/\binventory\b/, /\bstock\b/, /\blow stock\b/, /\bstock counts?\b/, /\bstocktake\b/, /\bdays left\b/, /\bpurchase orders?\b/, /\bsuppliers?\b/, /\breceive stock\b/, /\blanded costs?\b/, /\bbodega\b/, /\bimbentaryo\b/],
        a: "Inventory shows stock health and recent movement, with stock kept per outlet and low-stock alerts per product. You can run physical stock counts and see variances. Business adds suppliers, purchase orders, receiving stock, landed costs and transfers between outlets. Only the owner can change stock.",
        acts: [Q('Tell me about stock transfers'), Q('What does Business include?')] },
      { id: 'transfers', w: 4, k: [/\btransfers?\b/, /\bmove stock\b/, /\bbetween outlets\b/],
        a: "Stock transfers move stock from one outlet to another, and both outlets can see the transfer. This is a Business feature, and only the owner can create transfers.",
        acts: [Q('How do outlets work?'), Q('Starter or Business?')] },
      { id: 'sell', w: 3, k: [/\bsell(ing)?\b/, /\bsales?\b/, /\bpos\b/, /\bcart\b/, /\bcheckout\b/, /\breceipts?\b/, /\bbills?\b/, /\bbill history\b/, /\brefunds?\b/, /\bvoids?\b/, /\bbenta\b/],
        a: "At the till you build a cart (scan barcodes or search), take payment and finish the sale. Bill history lets you search completed, pending and void bills. Refunds and voids are part of Business.",
        acts: [Q('How does the register work?'), Q('What are the reports?')] },
      { id: 'register', w: 4, k: [/\bregister\b/, /\bcash (drawer|in|out)\b/, /\bshift\b/, /\bsessions?\b/, /\bclose (the )?register\b/, /\bopen (the )?register\b/, /\bcash up\b/],
        a: "Open the register to start a shift, and close it to count the cash. Each outlet can have only one open register at a time, so a second device can't open an outlet that is already open. A closed session can't be reopened or changed. Register sessions are part of Business.",
        acts: [Q('How do outlets work?'), Q('What are the reports?')] },
      { id: 'customers', w: 3, k: [/\bcustomers?\b/, /\bcredit\b/, /\boutstanding\b/, /\bbirthday\b/, /\bloyalty\b/, /\bpoints\b/, /\bgift cards?\b/, /\bvouchers?\b/, /\bsuki\b/],
        a: "Customer profiles hold name, phone, email, birthday, notes, visits, outstanding balance and loyalty points. You can search by name, phone or email, filter by birthday or date added, and export the list. Each customer belongs to one outlet. Loyalty points and gift cards are part of Business.",
        acts: [Q('What does Business include?'), Q('What are the reports?')] },
      { id: 'quotes', w: 4, k: [/\bquotations?\b/, /\bquotes?\b/, /\binvoices?\b/, /\btemplate\b/, /\bpdf\b/, /\bletterhead\b/],
        a: "Quotations and invoices can use your own PDF template. Only the owner can edit the template, and it syncs to every outlet. Quotations and your own template are Business features.",
        acts: [Q('What does Business include?')] },
      { id: 'online', w: 4, k: [/\bonline (orders?|store|shop|payments?)\b/, /\becommerce\b/, /\be-commerce\b/, /\bwebsite orders?\b/, /\bpayment slips?\b/],
        a: "Online orders from your online store show up as pending, in progress and finished, and online payments appear with their payment slip. Online orders are part of Business. Some online-store features are still coming soon.",
        acts: [Q('What does Business include?')] },
      { id: 'reports', w: 3, k: [/\breports?\b/, /\banalytics\b/, /\bdashboard\b/, /\bprofit\b/, /\bexpenses?\b/, /\bbest sell(er|ing)\b/, /\bdaily sales\b/, /\bkita\b/],
        a: "The dashboard gives a clear view of today's sales. Expenses lets you record operating costs by category. Starter has daily sales reports, and Business adds full reports and analytics for sales and inventory, plus the activity history.",
        acts: [Q('What does Starter include?'), Q('What does Business include?')] },
      { id: 'backup', w: 4, k: [/\bbackup\b/, /\brestore\b/, /\bdeleted\b/, /\bactivity (history|log)\b/, /\bundo\b/, /\bexport\b/, /\bmawala\b/],
        a: "Business includes backup and restore of all your data, and an activity history from which you can restore deleted records. Customer lists can also be exported.",
        acts: [Q('What does Business include?')] },
      { id: 'sync', w: 3, k: [/\blive sync\b/, /\bsync\b/, /\bdevices?\b/, /\bphone\b/, /\btablet\b/, /\bcomputer\b/, /\blaptop\b/, /\boffline\b/, /\binternet\b/, /\bapp\b/, /\bdownload\b/, /\binstall\b/],
        a: "AFPOS runs in your web browser and syncs live across all your devices, so a change on one shows up on the others. I don't have details about offline use or a downloadable app, so please ask the team.",
        acts: [A.wa, Q('What can AFPOS do?')] },
      { id: 'hardware', w: 4, k: [/\bhardware\b/, /\bprinters?\b/, /\bscanners?\b/, /\bcash drawers?\b/, /\bthermal\b/, /\bcompatible\b/, /\bwhat (device|equipment)\b/],
        a: "AFPOS supports barcode scanning. I don't have a list of compatible printers, scanners or cash drawers on file, so please ask the team before you buy any hardware.",
        acts: [A.wa] },
      { id: 'security', w: 3, k: [/\bsecure\b/, /\bsecurity\b/, /\bsafe\b/, /\bprivacy\b/, /\bdata\b/, /\bprotected\b/, /\bhack(ed|ers?)?\b/],
        a: "Each company's data is kept separate, and staff only see their own outlet. Sign-in protects against guessing: repeated wrong passwords lock the account for 15 minutes. Only the owner can change products, stock and your invoice template.",
        acts: [Q('What are the staff and owner accounts?'), A.wa] },
      { id: 'trial', w: 4, k: [/\bfree\b/, /\btrial\b/, /\bdemo\b/, /\btry (it|afpos)\b/, /\btest (it|afpos)\b/, /\bsample account\b/],
        a: "I don't have information about a free trial or demo on file. Every plan includes your first outlet, and you can ask the team on WhatsApp whether a demo is possible.",
        acts: [A.wa, Q('How much are the plans?')] },
      { id: 'contact', w: 2, k: [/\bcontact\b/, /\bcall (you|us|the team)\b/, /\bnumber\b/, /\be-?mail\b/, /\bwhatsapp\b/, /\breach\b/, /\btalk to\b/, /\bspeak to\b/, /\bhuman\b/, /\bteam\b/, /\bsupport\b/, /\bhelp me\b/, /\bkausapin\b/],
        a: "You can reach the AdFlare team by:\n• WhatsApp or phone: +960 7862274\n• Email: adflare@gmail.com\nThey reply with next steps.",
        say: "You can reach the team on WhatsApp or phone at +960 7862274, or by email at adflare@gmail.com.",
        acts: [A.wa, A.mail] },
      { id: 'voice', w: 3, k: [/\bvoice\b/, /\bmute\b/, /\bspeak(ing)?\b/, /\bsound\b/, /\bloud(er)?\b/],
        a: "You can turn my voice on or off with the speaker button at the top of this chat. You can also drag me anywhere on the screen.", acts: [] },
      { id: 'thanks', w: 1, k: [/\b(thanks|thank you|thx|ty|salamat|great|awesome|cool|nice|perfect)\b/],
        a: "You're welcome! Anything else you'd like to know about AFPOS?", acts: [Q('How much are the plans?'), A.wa] },
      { id: 'bye', w: 2, k: [/\b(bye|goodbye|see you|paalam)\b/], a: "Bye for now! I'm here whenever you need me.", acts: [] }
    ]
  };

  window.FLARE_KB = { landing: landing, afmeta: afmeta, afpos: afpos };
})();
