import {
  BigScreen,
  Board,
  BoardRow,
  Caption,
  Gained,
  Phone,
  PhoneAnswer,
  PhoneBadge,
  PhoneBar,
  PhoneQuestion,
  PhoneTop,
  QuestionRow,
  QuestionText,
  Rank,
  Ring,
  ScreenAnswer,
  ScreenAnswers,
  ScreenBadge,
  ScreenBar,
  Visual,
} from "./HeroVisual.styles";

const QUESTION = "Who is our all-time leading scorer?";
const OPTIONS = ["Marek Väli", "Andres Ojala", "Rain Kütt", "Toomas Sepp"];

const BOARD = [
  { rank: "01", name: "indrekkask", points: "2 911", variant: "leader" },
  { rank: "02", name: "stoppagetime", points: "2 860" },
  { rank: "03", name: "penaltylegend", points: "2 802" },
  { rank: "04", name: "topcornerkadri", points: "2 744" },
  { rank: "12", name: "twelfthmanliis (you)", points: "2 623", variant: "me" },
];

/** Decorative picture of the big screen and a phone; the sample data is made up. */
export function HeroVisual() {
  return (
    <Visual aria-hidden>
      <BigScreen>
        <ScreenBar>
          <ScreenBadge>RP Instant</ScreenBadge>
          <Caption>86 answers in</Caption>
        </ScreenBar>
        <Caption>Question 3 of 10</Caption>
        <QuestionRow>
          <QuestionText>{QUESTION}</QuestionText>
          <Ring>9</Ring>
        </QuestionRow>
        <ScreenAnswers>
          {OPTIONS.map((name, i) => (
            <ScreenAnswer key={name}>
              <span>{"ABCD"[i]}</span>
              {name}
            </ScreenAnswer>
          ))}
        </ScreenAnswers>
      </BigScreen>

      <Phone>
        <PhoneTop>
          <div>
            <span>20:54</span>
            <span>4G ▮▮▮</span>
          </div>
          <div>
            <PhoneBadge>RP Instant</PhoneBadge>
          </div>
        </PhoneTop>
        <PhoneBar>
          <span>Q3/10</span>
          <span>twelfthmanliis</span>
          <b>2 623</b>
        </PhoneBar>
        <PhoneQuestion>{QUESTION}</PhoneQuestion>
        <PhoneAnswer>
          <span>A</span>
          {OPTIONS[0]}
          <b>✓</b>
        </PhoneAnswer>
        <Gained>+873</Gained>
        <Rank>You're 12th of 215 · up 9</Rank>
        <Board>
          <p>Live leaderboard</p>
          <div>
            {BOARD.map((row) => (
              <BoardRow key={row.rank} data-variant={row.variant}>
                <small>{row.rank}</small>
                <i>{row.name[0].toUpperCase()}</i>
                {row.name}
                {row.variant === "leader" && <em>Leader</em>}
                <b>{row.points}</b>
              </BoardRow>
            ))}
          </div>
        </Board>
      </Phone>
    </Visual>
  );
}
