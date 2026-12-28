import type { enAdmin } from "./en-admin";

const questionCount = (n: number) => `${n} ${n === 1 ? "küsimus" : "küsimust"}`;
const gameCount = (n: number) => `${n} ${n === 1 ? "mäng" : "mängu"}`;

/**
 * The manager cabinet in Estonian, from the Figma "ET ·" frames of the club admin.
 * Lines marked `// check` have no ET frame in Figma: translated here, they want a native speaker's look.
 */
export const etAdmin: typeof enAdmin = {
  questionCount,
  gameCount,
  about: (duration) => `umbes ${duration}`,
  tryAgain: "Proovi uuesti",
  cancel: "Loobu",
  save: "Salvesta",
  delete: "Kustuta",
  remove: "Eemalda",
  next: "Edasi",
  logOut: "Logi välja",
  gamePin: "Mängu PIN",
  bigScreen: "Suur ekraan",
  openBigScreen: "Ava suur ekraan",
  copied: (what) => `${what} kopeeritud`, // check
  copyFailed: "Lõikelauale kopeerimine ei õnnestunud", // check
  startConfirm: (seconds) =>
    `Kas alustada mängu kohe? Esimene küsimus läheb kõigis telefonides ja suurel ekraanil käima ${seconds} sekundi pärast.`, // check
  topics: { club: "Klubi", history: "Ajalugu", players: "Mängijad", opponents: "Vastased" },
  allTopics: "Kõik",
  sports: {
    football: "Jalgpall", // check
    basketball: "Korvpall",
    volleyball: "Võrkpall", // check
    handball: "Käsipall", // check
    floorball: "Saalihoki", // check
    ice_hockey: "Jäähoki", // check
  },
  locales: { et: "Eesti", en: "Inglise" },

  layout: {
    sections: "Halduse jaotised", // check
    accountMenu: "Konto menüü", // check
    tabs: { games: "Mängud", bank: "Küsimustepank", fans: "Fännid", analytics: "Statistika", settings: "Seaded" },
  },
  dashboard: {
    welcomeBack: (name) => (name ? `Tere taas, ${name}.` : "Tere taas."),
    createGame: "Loo mäng",
    howItWorks: "Kuidas see käib",
    showSteps: "Näita samme", // check
    hideSteps: "Peida sammud",
    steps: [
      { title: "Loo mäng", text: "Vajuta „Loo mäng“, lisa kohtumise andmed ja vali küsimused." },
      {
        title: "Pane suurele ekraanile",
        text: "Kopeeri suure ekraani link ja ava see brauseris, mis näitab pilti staadioni ekraanil. Suurt ekraani pole? Jaga mängu PIN-i, et fännid saaksid liituda.", // check
      },
      { title: "Alusta mängu", text: "Vajuta „Alusta“ ja mäng algab. Kindlale ajale määratud mängud algavad ise." },
    ],
    liveNow: "Käib praegu", // check
    starting: "Algab", // check
    manualStart: "Käsitsi alustamine", // check
    manualNote: "Vajutad „Alusta“, kui oled valmis", // check
    scheduledStart: "Algus kindlal ajal", // check
    notPublished: "Pole veel avaldatud", // check
    continueSetup: "Jätka seadistamist", // check
    continueSetupOf: (name) => `Jätka seadistamist: ${name}`, // check
    openGame: "Ava mäng", // check
    openOf: (name) => `Ava: ${name}`, // check
    edit: "Muuda", // check
    editOf: (name) => `Muuda: ${name}`, // check
    start: "Alusta",
    startOf: (name) => `Alusta: ${name}`, // check
    startsAutomatically: (time) => `Algab automaatselt kell ${time}`,
    startNowInstead: "Alusta hoopis kohe", // check
    startNowInsteadOf: (name) => `Alusta hoopis kohe: ${name}`, // check
    copyPin: (pin) => `Kopeeri mängu PIN ${pin}`, // check
    bigScreenLink: "Suure ekraani link", // check
    copyScreenLink: "Kopeeri suure ekraani link", // check
    results: "Tulemused",
    open: "Ava",
    cancelled: "Tühistatud", // check
    played: (n) => `${n} mängis`,
    upcoming: (n) => `Tulemas · ${n}`,
    noUpcoming: "Tulemas pole ühtegi mängu. Vajuta „Loo mäng“, et see planeerida.", // check
    previous: (n) => `Varasemad · ${n}`,
    allResults: "Kõik tulemused statistikas", // check
    loading: "Laadin mänge…", // check
  },
  wizard: {
    stepGame: "Mäng",
    stepQuestions: "Küsimused",
    loading: "Laadin…", // check
    deleteConfirm:
      "Kas kustutada see mäng? See kustutatakse koos küsimuste ja liitunud fännidega ning PIN lakkab töötamast. Seda ei saa tagasi võtta.", // check
    newGame: "Uus mäng.",
    setUp: "Seadista mäng.", // check
    editGame: "Muuda mängu.",
    gameTitle: "Mängu nimi",
    home: "Kodumeeskond",
    opponent: "Vastane",
    date: "Kuupäev",
    start: "Algus", // check
    atSetTime: "Kindlal ajal",
    manually: "Käsitsi",
    startsAt: "Mäng algab kell",
    manualHint:
      "Vajutad mänguõhtul „Alusta“. Suurel ekraanil on mängu PIN ja QR-kood kohe, kui selle avad.",
    timeHint: (time) =>
      `Mäng algab suurel ekraanil ${time ? `kell ${time}` : "valitud ajal"}. Fännid saavad enne seda PIN-i või QR-koodiga liituda.`,
    deleteGame: "Kustuta mäng",
    nextQuestions: "Edasi: küsimused →",
    saveGame: "Salvesta mäng",
    questions: "Küsimused.",
    perQuestion: (seconds) => `${seconds} sekundit küsimuse kohta`,
    writeOwn: "Sisesta ise",
    writeOwnText: "Sisesta küsimus ja neli vastust.",
    writeQuestion: "+ Sisesta küsimus",
    draftAi: "Koosta AI-ga",
    draftAiText: "Vali teema. Jäta alles mustandid, mis meeldivad.",
    bank: "Küsimustepank",
    pickFromBank: "Vali pangast →",
    savingDraft: "Salvestan mustandit…", // check
    draftSaved: "Mustand salvestatud.", // check
    draftFailed: "Mustandit ei õnnestunud salvestada. Kontrolli ühendust.", // check
    bankTag: "Pangas",
    saveToBank: "+ Salvesta panka",
    saveToBankOf: (n) => `Salvesta küsimus ${n} panka`, // check
    editOf: (n) => `Muuda küsimust ${n}`, // check
    removeOf: (n) => `Eemalda küsimus ${n}`, // check
    emptySlot: "Tühi koht", // check
    aiWarning: "AI võib fakte valesti esitada. Loe enne mängu iga küsimus läbi.",
    newQuestion: "Uus küsimus.", // check
    editQuestion: "Muuda küsimust.",
    questionNo: (number) => `Küsimus ${number}`,
    savedToBank: "Küsimustepanka salvestatud",
    promos: "Promoküsimused",
    optional: "valikuline",
    promosHint: "Enne esimest küsimust · punkte ei anna",
    promosEmpty: "Näidatakse enne esimest küsimust. Punkte ei anna. Sobib näiteks toetaja küsimuseks.",
    addPromo: "+ Lisa promoküsimus",
    promoTag: "Promo",
    editPromoOf: (n) => `Muuda promoküsimust ${n}`, // check
    removePromoOf: (n) => `Eemalda promoküsimus ${n}`, // check
    removePromoConfirm: "Kas eemaldada see promoküsimus? Selle logo kustutatakse ka.", // check
  },
  promo: {
    eyebrow: "Promoküsimus",
    add: "Lisa promoküsimus.",
    edit: "Muuda promoküsimust.", // check
    answersHint: "Õiget vastust ei ole. Punkte ei anna.",
    sponsor: "Toetaja · valikuline",
    sponsorName: "Toetaja nimi", // check
    logo: "Toetaja logo", // check
    upload: "Lae logo üles", // check
    replace: "Asenda",
    removeLogo: "Eemalda", // check
    logoHint: "Logo näidatakse selle küsimuse juures suurel ekraanil ja telefonis.",
    logoRule: (kb) => `PNG, JPEG, WebP või SVG, kuni ${kb} KB.`, // check
  },
  detail: {
    live: "Otse",
    quizOn: "mäng käib", // check
    pinOnScreen: "mängu PIN on juba suurel ekraanil nähtaval",
    manualHint: (seconds) =>
      `Suurel ekraanil on mängu PIN ja QR-kood, nii et fännid saavad juba liituda. Vajuta „Alusta“ ja esimene küsimus läheb käima ${seconds} sekundi pärast.`, // check
    startTheGame: "Alusta mängu",
    startsAutomatically: "mäng algab automaatselt",
    scheduledHint: (at) =>
      `Seni on suurel ekraanil mängu PIN ja QR-kood, nii et fännid saavad varem liituda. Kell ${at} läheb esimene küsimus ise käima.`,
    startNow: "Alusta kohe",
    quizBegins: "mäng algab", // check
    lastSeconds: "Suur ekraan ja telefonid loevad viimaseid sekundeid.", // check
    loading: "Laadin mängu…", // check
    tonight: "Täna õhtul",
    finished: "Mäng on läbi.",
    endConfirm: "Kas lõpetada mäng kohe? Mängijad näevad lõpptulemusi.", // check
    endGame: "Lõpeta mäng", // check
    cancelled: "See mäng tühistati.", // check
    played: "Mängis",
    newSignups: "Uued registreerujad",
    returning: "Tagasitulnud fännid",
    anonymous: "Anonüümsed",
    avgRight: "Keskm. õigeid",
    winnerRight: (right, questions) => ` · ${right}/${questions} õigesti`,
    topPlayers: "Parimad mängijad", // check
    noScores: "Selles mängus ei saanud keegi punkte.", // check
  },
  engagement: {
    title: "Kaasatus",
    ofArena: "areenil olijatest mängis kaasa",
    playedDidNot: (played, not) => `${played} mängis · ${not} ei mänginud`,
    attendance: "Pealtvaatajaid",
    hint: "Inimesi areenil. Saad seda igal ajal muuta, näitaja uueneb ise.",
  },
  question: {
    selectCorrect: "Vali õige vastus.", // check
    topic: "Teema",
    question: "Küsimus",
    answersAlways: (n) => `Vastused · alati ${n}`,
    answersHint: "Sisesta kõik. Märgi üks õigeks.", // check
    answer: (letter) => `Vastus ${letter}`,
    rightAnswer: "✓ Õige vastus",
    markRight: "Märgi õigeks", // check
    rightAria: (letter, right) => `Vastus ${letter}: ${right ? "õige vastus" : "märgi õigeks"}`, // check
  },
  ai: {
    title: "Koosta küsimused AI-ga", // check
    howMany: (max) => `Mitu küsimust (1–${max})`,
    note: "Küsimused on sinu klubi spordiala kohta ja sinu klubi keeles. AI võib eksida: kontrolli enne kasutamist iga küsimus ja vastus üle.", // check
    generate: "Koosta", // check
    add: (n) => `Lisa ${questionCount(n)}`,
    keep: "Jäta alles need, mis meeldivad.",
    eyebrow: (n) => `Koosta AI-ga · ${n} ${n === 1 ? "mustand" : "mustandit"}`,
    rightAnswer: (answer) => `Õige vastus: ${answer}`,
    editOf: (text) => `Muuda: ${text}`, // check
    noneLeft: "Küsimusi pole enam.", // check
    checkWarning: "◆ AI võib fakte valesti esitada. Kontrolli õiged vastused enne lisamist üle.",
    again: "Koosta uuesti",
  },
  picker: {
    title: "Vali küsimustepangast", // check
    allTopics: "Kõik teemad", // check
    search: "Otsi…", // check
    searchButton: "Otsi", // check
    loading: "Laadin…", // check
    none: "Küsimusi ei leitud.", // check
    noTopic: "teemata", // check
    answer: "vastus:", // check
    alreadyAdded: " · juba lisatud", // check
    previous: "Eelmine", // check
    addSelected: (n) => `Lisa valitud (${n})`, // check
  },
  bank: {
    removeConfirm: "Kas eemaldada see küsimus pangast?", // check
    removed: "Küsimus eemaldatud", // check
    added: (n) => `${questionCount(n)} lisatud`, // check
    found: (n) => `${n} leitud`, // check
    saved: (n) => `${n} salvestatud`,
    title: "Küsimustepank.",
    writeQuestion: "Sisesta küsimus",
    draftAi: "Koosta AI-ga",
    topic: "Teema",
    search: "Otsi küsimusi",
    loading: "Laadin küsimusi…", // check
    noMatch: "Sobivaid küsimusi pole.", // check
    none: "Küsimusi veel pole. Sisesta üks või loo mäng: iga seal salvestatud küsimus jõuab siia.", // check
    colQuestion: "Küsimus · õige vastus",
    colTopic: "Teema",
    colUsed: "Kasutatud",
    colLastUsed: "Viimati kasutatud", // check
    actions: "Toimingud", // check
    rightAnswer: "Õige vastus: ",
    editOf: (text) => `Muuda: ${text}`, // check
    removeOf: (text) => `Eemalda: ${text}`, // check
    foot: (n) => `${questionCount(n)} · iga mängu loomisel salvestatud küsimus jõuab siia`, // check
    newQuestion: "Uus panga küsimus.", // check
    editQuestion: "Muuda küsimust.",
    questionSaved: "Küsimus salvestatud", // check
    addToBank: "Lisa panka", // check
  },
  fans: {
    everyone: "Kõik",
    regulars: "Püsifännid · 3+ mängu",
    lastGame: "Viimases mängus",
    position: "Koht", // check
    joined: "Liitus",
    lastPlayed: "Viimati mängis",
    games: "Mänge", // check
    overallPoints: "Punkte kokku",
    bestFinish: "Parim koht",
    found: (n) => `${n} leitud`, // check
    signedUp: (n) => `${n} registreerunut`,
    title: "Fännid.",
    show: "Näita", // check
    search: "Otsi hüüdnime",
    loading: "Laadin fänne…", // check
    noMatch: "Sobivaid fänne pole.", // check
    none: "Fänne veel pole. Mängijad ilmuvad siia, kui nad pärast mängu registreeruvad.", // check
    showing: (shown, total) => `${shown}/${total} · Klõpsa fännil, et näha tema mänge.`,
  },
  fan: {
    all: "← Kõik fännid",
    loading: "Laadin fänni…", // check
    joined: (date, games) => `Liitus ${date} · ${gameCount(games)}`,
    rank: "Koht üldarvestuses",
    points: "Punkte kokku",
    right: "Õiged vastused",
    games: "Mängitud mängud",
    colGame: "Mäng",
    colDate: "Kuupäev",
    colRight: "Õigeid",
    colPoints: "Punktid",
    colFinish: "Koht",
  },
  analytics: {
    days30: "30 päeva", // check
    days90: "90 päeva", // check
    allTime: "Kogu aeg", // check
    pickDates: "Vali kuupäevad", // check
    noGames: "Sel perioodil mänge polnud.", // check
    loadingGames: "Laadin mänge…", // check
    hardest: "Raskeim",
    easiest: "Lihtsaim",
    gotRight: "vastas õigesti",
    rightAnswers: (opponent) => `Õiged vastused · vs ${opponent}`,
    players: (n, shown) => `${shown} ${n === 1 ? "mängija" : "mängijat"}`,
    loadingQuestions: "Laadin küsimusi…", // check
    noQuestions: "Selles mängus pole küsimusi.", // check
    promoAnswers: (sponsor) => `Promoküsimus${sponsor ? ` · ${sponsor}` : ""}`, // check
    reword: "◆ Küsimused, millele vastas õigesti alla 30%, tasub enne uuesti kasutamist ümber sõnastada.",
    title: "Statistika.",
    game: "Mäng",
    from: "Alates", // check
    to: "Kuni", // check
    view: "Statistika vaade", // check
    byGame: "Mängud",
    byDate: "Kuupäevad",
    byQuestion: "Küsimused",
    byPeople: "Fännid",
    truncated: "Sel perioodil on liiga palju mänge, näitan esimesed 200. Kitsenda kuupäevi.", // check
    colDate: "Kuupäev",
    colPlayed: "Mängis",
    colEngagement: "Kaasatus",
    colSignedUp: "Registreerus",
    colAvgRight: "Keskm. õigeid",
    addAttendance: "Lisa pealtvaatajad",
    total: "Kokku",
    countedOf: (counted, games) => `${counted} mängu ${games}-st`,
    showing: (first, last, games) => `${first}–${last} / ${games} mängust`, // check
    playersPerGame: "Mängijaid mängu kohta",
    averagePerGame: "Keskmiselt mängu kohta",
    sinceFirst: "Esimesest mängust",
    bestNight: "Parim õhtu",
    cameBack: "Tuli tagasi 2+ mängule (kogu aeg)", // check
    peopleHint: "◆ Mängijad ja registreerujad on valitud perioodi kohta, tagasitulijad kõigi mängude kohta.", // check
    seeEveryFan: "Vaata kõiki fänne →",
  },
  settings: {
    title: "Seaded.",
    loading: "Laadin seadeid…", // check
    saved: "Seaded salvestatud", // check
    club: "Klubi",
    clubText: "Kasutatakse sinu mängudes ja AI küsimuste mustandites.",
    clubName: "Klubi nimi",
    clubNameHelp: "Kasutatakse uutes mängudes kodumeeskonnana.",
    venue: "Mängupaik",
    venueHelp: "Kus kõik sinu mängud toimuvad.",
    sport: "Spordiala",
    sportHelp: "Kasutatakse AI küsimuste mustandites.",
    chooseSport: "Vali spordiala", // check
    language: "Keel",
    languageHelp: "AI küsimuste mustandite ja suure ekraani keel.", // check
    allSaved: "Kõik muudatused salvestatud",
    saveChanges: "Salvesta muudatused",
    account: "Sinu konto",
    signedInAs: "Sisse logitud kui",
    password: "Parool",
    passwordText: "Muuda seda turvalise lingiga. Vana parooli pole vaja.",
    linkTo: (email) => `Saadame lingi aadressile **${email}**.`,
    linkToYou: "Saadame lingi sinu aadressile.", // check
    linkStep2: "Ava see ja loo uus parool. Link kehtib 30 minutit.", // check
    linkStep3: "Seejärel logi kõigis seadmetes uue parooliga sisse.",
    sent: "Saatsime lingi sinu e-postile.", // check
    emailMe: "Saada mulle link",
  },
  reset: {
    ifAccount: (email) =>
      `Kui aadressiga ${email} on konto, saatsime lingi uue parooli määramiseks. See aegub peagi.`, // check
    title: "Lähtesta parool.", // check
    text: "Sisesta oma konto e-posti aadress ja saadame lingi uue parooli määramiseks.", // check
    send: "Saada link", // check
    updated: "Parool on uuendatud.", // check
    logInNew: "Logi sisse uue parooliga.", // check
    broken: "See link ei tööta.", // check
    brokenText: "See on aegunud või juba kasutatud. Küsi uus.", // check
    sendNew: "Saada uus link", // check
    newPassword: "Uus parool", // check
    repeat: "Korda uut parooli", // check
    update: "Uuenda parool", // check
    setNew: "Määra uus parool.", // check
  },
  errors: {
    generic: "Midagi läks valesti.", // check
    codes: {
      no_questions: "Lisa vähemalt üks küsimus.", // check
      start_in_past: "Algusaeg on minevikus. Mine tagasi 1. sammu juurde ja vali hilisem aeg.", // check
      game_locked: "Seda mängu ei saa enam muuta.", // check
      already_published: "See mäng on juba avaldatud.", // check
      code_unavailable: "Vaba PIN-i ei õnnestunud luua. Proovi uuesti.", // check
      already_started: "Mäng on juba alanud.", // check
      not_in_lobby: "Mängu saab varem alustada ainult siis, kui see on ootel.", // check
      not_running: "Lõpetada saab ainult avatud või käimasolevat mängu.", // check
      not_found: "Ei leitud.", // check
      forbidden: "Sul pole sellele ligipääsu.", // check
      no_club: "Sinu konto pole klubiga seotud.", // check
      bad_request: "Kontrolli sisestatud andmeid.", // check
      rate_limited: "Liiga palju päringuid. Proovi minuti pärast uuesti.", // check
      email_failed: "E-kirja ei õnnestunud saata. Proovi hiljem uuesti.", // check
      sport_required: "Vali kõigepealt seadetes oma klubi spordiala.", // check
      ai_unavailable: "AI mustandid pole serveris seadistatud.", // check
      ai_rate_limited: "AI teenus on hõivatud. Proovi minuti pärast uuesti.", // check
      ai_timeout: "AI teenus vastas liiga kaua. Proovi uuesti.", // check
      ai_bad_response: "AI ei andnud kasutatavaid küsimusi. Proovi uuesti.", // check
      network: "Serveriga puudub ühendus.", // check
      bad_logo: "Logo ei salvestatud: see peab olema PNG-, JPEG-, WebP- või SVG-pilt, kuni 512 KB.", // check
    },
  },
};
