import { colors } from "../theme/theme";
import { Chart, Chip, Engagement, Figure, Funnel, Panel, Ring } from "./GameNightVisual.styles";

// Example figures from the design, not live data.
const FUNNEL = [
  { label: "In the arena", value: 687, width: "100%", color: "rgba(255, 255, 255, 0.28)" },
  { label: "Played the quiz", value: 412, width: "60%", color: colors.tealBar },
  { label: "Signed up as fans", value: 138, width: "20%", color: colors.lime },
];

const GAMES = [
  { date: "10 Oct", players: 265, x: "7.5%", y: 103.6 },
  { date: "24 Oct", players: 301, x: "36%", y: 84.6 },
  { date: "7 Nov", players: 338, x: "64%", y: 65.1 },
  { date: "21 Nov", players: 412, x: "92.5%", y: 26 },
];

// The line in its own box: one unit per step between games, stretched to the card's width.
const LINE = "M0 77.6L1 58.6L2 39.1L3 0";

/** What a club sees after a game night: the hero picture of the clubs page. */
export function GameNightVisual() {
  return (
    <Figure aria-label="Example of what a club sees after a game night">
      <Funnel>
        <Chip>+138 new fans on your list</Chip>
        <p>One game night</p>
        <ul>
          {FUNNEL.map(({ label, value, width, color }) => (
            <li key={label}>
              <p>
                {label} <b>{value}</b>
              </p>
              <span aria-hidden>
                <span style={{ width, backgroundColor: color }} />
              </span>
            </li>
          ))}
        </ul>
      </Funnel>

      <Engagement>
        <p>Engagement</p>
        <Ring>
          <svg viewBox="0 0 100 100" aria-hidden>
            <circle cx="50" cy="50" r="45" stroke="rgba(255, 255, 255, 0.1)" />
            <circle cx="50" cy="50" r="45" stroke={colors.lime} pathLength="100" strokeDasharray="60 100" transform="rotate(-90 50 50)" />
          </svg>
          <b>60%</b>
        </Ring>
        <p>
          of the arena <br />
          played the quiz
        </p>
      </Engagement>

      <Panel>
        <p>Players, game by game</p>
        <Chart
          width="100%"
          height="160"
          role="img"
          aria-label={`Players per game: ${GAMES.map((g) => `${g.players} on ${g.date}`).join(", ")}`}
        >
          <defs>
            <linearGradient id="players-area" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor={colors.tealBright} stopOpacity="0.32" />
              <stop offset="1" stopColor={colors.tealBright} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[61, 95, 130].map((y) => (
            <rect key={y} y={y} width="100%" height="1" fill="rgba(255, 255, 255, 0.08)" />
          ))}
          <svg x="7.5%" y="26" width="85%" height="104" viewBox="0 0 3 104" preserveAspectRatio="none" overflow="visible">
            <path d={`${LINE}V104H0Z`} fill="url(#players-area)" />
            <path
              d={LINE}
              fill="none"
              stroke={colors.tealBright}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {GAMES.map((game, i) => (
            <g key={game.date}>
              {i === GAMES.length - 1 ? (
                <circle cx={game.x} cy={game.y} r="7" fill={colors.lime} />
              ) : (
                <circle cx={game.x} cy={game.y} r="3.5" fill={colors.ink} stroke={colors.tealBright} strokeWidth="3" />
              )}
              <text x={game.x} y={game.y - 12}>
                {game.players}
              </text>
              <text data-date x={game.x} y="155">
                {game.date}
              </text>
            </g>
          ))}
        </Chart>
        <p>188 fans came back for 2+ games</p>
      </Panel>
    </Figure>
  );
}
