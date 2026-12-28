import { NICKNAME_MAX, NICKNAME_MIN } from "@rp/shared";
import type { Strings } from "./en";
import { etAdmin } from "./et-admin";

const nicknameRule = `Hüüdnimi peab olema ${NICKNAME_MIN}–${NICKNAME_MAX} tähemärki.`; // check

/**
 * Estonian, from the Figma "ET ·" frames. Lines marked `// check` have no ET frame in Figma:
 * translated here, they want a native speaker's look.
 */
export const et: Strings = {
  language: "Keel",
  nickname: "Hüüdnimi",
  nicknameRule,
  email: "E-post",
  password: "Parool",
  logIn: "Logi sisse",
  createAccount: "Loo konto",
  cancel: "Tühista", // check
  close: "Sulge", // check
  back: "Tagasi",
  loading: "Laadin…", // check
  noAccess: "Sul pole sellele lehele ligipääsu.", // check
  noConnection: "Serveriga ei õnnestunud ühendust saada.", // check
  forClubs: "Klubidele",
  getInTouch: "Võta ühendust", // check
  winner: "Võitja",
  points: (points) => `${points} punkti`,
  presentedBy: "toetaja",
  googleUnavailable: "Google'iga sisselogimine pole saadaval.", // check
  validation: {
    nickname_length: nicknameRule,
    title_short: "Mängu nimi peab olema vähemalt 3 tähemärki.", // check
    home_team_required: "Sisesta kodumeeskond.", // check
    opponent_required: "Sisesta vastane.", // check
    club_name_required: "Sisesta klubi nimi.", // check
    password_short: "Parool peab olema vähemalt 8 tähemärki.", // check
    password_long: "Parool võib olla kuni 71 tähemärki.", // check
    answers_required: "Täida kõik neli vastust.", // check
    answers_distinct: "Vastused peavad olema erinevad.", // check
    question_short: "Küsimus peab olema vähemalt 3 tähemärki.", // check
    date_required: "Vali kuupäev.", // check
    time_required: "Vali algusaeg.", // check
    passwords_differ: "Paroolid ei kattu.", // check
  },
  admin: etAdmin,

  nav: {
    pages: "Lehed", // check
    forFans: "Fännidele", // check
    about: "Meist", // check
    signIn: "Logi sisse",
    joinGame: "Liitu mänguga",
    admin: "Admin", // check
  },
  footer: {
    tagline: "Mängupäeva viktoriin spordifännidele ja klubidele.", // check
    clubSignIn: "Klubi sisselogimine", // check
    rights: "© 2026 RoundPicks. Tehtud Eestis, saadaval kogu maailmas.", // check
  },
  menu: {
    yourGames: "Sinu mängud",
    settings: "Seaded",
    signOut: "Logi välja",
  },
  join: {
    title: "Sisesta mängu PIN.",
    lead: "Leiad selle mängu ajal suurelt ekraanilt.",
    pin: "Mängu PIN",
    join: "Liitu mänguga",
    tryAgain: "Proovi uuesti",
    joining: "Liitun mänguga…", // check
    pinAccepted: "PIN sobib",
    chooseNickname: "Vali hüüdnimi", // check
    asGuest: "Mängi külalisena",
    nicknameHint: `Hüüdnimi (${NICKNAME_MIN}–${NICKNAME_MAX} tähemärki)`, // check
    play: "Mängi", // check
    playAsGuest: "Mängi külalisena",
    logInLead: "Tänane mäng läheb hooaja edetabelis arvesse.",
  },
  auth: {
    fanTitle: "Logi sisse või registreeru.",
    adminTitle: "Admini sisselogimine.", // check
    or: "VÕI",
    emailRule: "Sisesta kehtiv e-posti aadress.", // check
    passwordRequired: "Sisesta parool.", // check
    passwordRule: "Parool peab olema vähemalt 8 tähemärki.", // check
    passwordTooLong: "Parool võib olla kuni 71 tähemärki.", // check
    consent: "Nõustun isikuandmete töötlemisega", // check
    consentRule: "Palun nõustu isikuandmete töötlemisega.", // check
    signUp: "Registreeru",
    haveAccount: "Mul on juba konto", // check
    forgot: "Unustasid parooli?",
    checkEmail: "Vaata oma postkasti.", // check
    sentLink: (email) => `Saatsime kinnituslingi aadressile ${email}. Ava see ja logi siis sisse.`, // check
    sentAgain: "Link on uuesti saadetud.", // check
    resend: "Saada uuesti", // check
    backToLogIn: "Tagasi sisselogimise juurde", // check
    finish: "Lõpeta registreerumine.", // check
    createAccount: "Loo konto",
    verifying: "Kontrollin…", // check
    verified: "E-post on kinnitatud. Nüüd saad sisse logida.", // check
    verifyFailed: "See link on vigane või aegunud. Logi sisse, et saada uus.", // check
  },
  lobby: {
    youreIn: (nickname) => `Oled mängus, ${nickname}.`,
    startsIn: "Mängu alguseni", // check
    startsSoon: "Mäng algab varsti",
    getReady: "Ole valmis.",
    playersIn: "Mängijat",
    questions: "Küsimust",
    note: "Hoia see sakk lahti. Silmad suurele ekraanile.",
  },
  game: {
    q: "K",
    warmUp: "SOOJENDUS",
    noPoints: "punkte ei anna",
    loadingQuestion: "Laadin küsimust…", // check
    yourPick: " · sinu valik",
    upTo: (points) => `Kuni ${points} punkti. Kiirem vastus annab rohkem.`,
    correct: "Õige vastus", // check
    yourWrong: "Sinu vastus, vale", // check
    liveLeaderboard: "Edetabel reaalajas",
    you: " (sina)",
    leader: "Liider",
  },
  final: {
    gameOver: "Mäng on läbi", // check
    final: "LÕPPTULEMUS",
    tonightsWinner: "Tänane võitja",
    rank: (players, points) => `${players}-st · **${points}** punkti`,
    table: "Lõpptabel",
    continue: "Jätka",
  },
  save: {
    title: "Ära jää punktidest ilma.",
    lead: (points) =>
      `Registreeru, et tänased **${points} punkti** alles jääksid ja **näeksid järgmisel korral kõiki oma mänge ühes kohas**.`,
    save: "Salvesta mu tulemus",
    clubLink: "Haldad klubi? Too RoundPicks oma mängudele",
    sisering: {
      title: "Toeta oma meeskonda.",
      text: "Liitu Bigbank/Kalevi Siseringiga ja anna klubile hoogu juurde.",
      link: "Liitu Siseringiga",
    },
    skipFailed: "Vahele jätmine ei õnnestunud. Proovi uuesti.", // check
    notNow: "Mitte praegu",
  },
  me: {
    niceOne: (nickname) => `Hästi tehtud, ${nickname}.`,
    pinTitle: "Sisesta mängu PIN",
    tonight: "Täna",
    lastGame: "Viimane mäng", // check
    ofPlayers: (players) => `${players} mängijast`,
    points: "punkti",
    history: "Eelmised mängud",
    noGames: "Mänge veel pole.",
    loadFailed: "Mänge ei õnnestunud laadida.", // check
    loadMore: "Näita rohkem", // check
    title: "Sinu mängud.",
    emptyText: "Skanni järgmisel kohtumisel suurel ekraanil olev QR-kood. Sinu mängud jõuavad siia.",
    pts: (points) => `${points} p`,
    status: {
      draft: "mustand", // check
      lobby: "ootel", // check
      live: "käib", // check
      ended: "lõppenud", // check
      cancelled: "tühistatud", // check
    },
  },
  settings: {
    back: "← Sinu mängud",
    title: "Seaded.",
    save: "Salvesta muudatused",
    deleteAccount: "Kustuta konto",
    deleteText:
      "Sinu konto ja e-posti aadress kustutatakse jäädavalt. Hüüdnimed ja punktid varasemates mängudes jäävad nende mängude tulemustesse, kuid pole enam sinuga seotud. Kinnita parooli või Google'iga.", // check
    deleteWithPassword: "Kustuta parooliga", // check
  },
  screen: {
    notFound: "Mängu ei leitud", // check
    playing: (players) => `${players} mängib`,
    qrTitle: "QR-kood mänguga liitumiseks", // check
    orGoTo: "Või mine aadressile",
    question: (number, count) => `Küsimus ${number}/${count}`,
    warmUp: "Soojendus · punkte ei anna",
    afterQuestion: (number, count) => `Pärast küsimust ${number}/${count}`,
    top5: "Hetke top 5",
    answersIn: (answers) => `${answers} vastust`,
    final: "Lõpptulemus",
    quizWinner: "Viktoriini võitja", // check
    keepPoints: "Salvesta oma punktid.",
    keepPointsText: "Registreeri oma konto, et tulemused salvestada ja oma edenemist jälgida.",
    noBetting: "Ei kihlvedusid, ei päris raha – lihtsalt koos mängimise rõõm.",
    wantThis: "Tahad seda mängu",
    atYourVenue: "ka oma areenile?",
    signUpAt: "Liitu aadressil",
  },
  errors: {
    generic: "Midagi läks valesti.", // check
    joinFailed: "Mänguga liitumine ebaõnnestus.", // check
    answerFailed: "Vastust ei õnnestunud saata.", // check
    common: {
      bad_origin: "Päring blokeeriti (päritolu).", // check
      forbidden: "Sul pole selleks õigust.", // check
      google_unavailable: "Google pole saadaval. Proovi hiljem uuesti.", // check
      invalid_google_token: "Google'iga sisselogimist ei õnnestunud kinnitada.", // check
      network: "Serveriga puudub ühendus.", // check
      no_session: "Sessioon on aegunud. Logi uuesti sisse.", // check
      rate_limited: "Liiga palju katseid. Proovi hiljem uuesti.", // check
    },
    auth: {
      bad_request: "Kontrolli sisestatud andmeid (parool peab olema vähemalt 8 tähemärki).", // check
      email_not_verified: "Kinnita kõigepealt oma e-post.", // check
      email_taken: "Selle e-posti aadressiga konto on juba olemas.", // check
      google_not_configured: "Google'iga sisselogimine pole seadistatud.", // check
      invalid_credentials: "Vale e-post või parool.", // check
      invalid_reset_token: "See link on vigane või aegunud.", // check
      invalid_token: "Sisselogimist ei õnnestunud kinnitada.", // check
      no_account: "Selle e-posti aadressiga kontot pole.", // check
      signup_expired: "Registreerumine aegus. Jätka uuesti Google'iga.", // check
    },
    join: {
      bad_nickname: nicknameRule,
      game_ended: "See mäng on juba lõppenud.", // check
      joining_locked: "Selle mänguga liitumine on suletud.", // check
      nickname_taken: "See hüüdnimi on juba võetud.", // check
      not_found: "Vale PIN. Vaata suurelt ekraanilt ja proovi uuesti.",
      rate_limited: "Liiga palju katseid. Proovi minuti pärast uuesti.", // check
    },
    answer: {
      closed: "Aeg on läbi.", // check
      wrong_question: "Aeg on läbi.", // check
      already_answered: "Sinu vastus on juba kirjas.", // check
      network: "Ühendus puudub. Vali uuesti.", // check
    },
    account: {
      invalid_credentials: "Sinu isikut ei õnnestunud kinnitada.", // check
    },
    nickname: {
      bad_request: nicknameRule,
    },
  },
};
