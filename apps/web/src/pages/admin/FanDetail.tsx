import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Alert } from "@mui/material";
import { getFan } from "../../api/admin";
import type { FanDetail as Detail } from "../../api/admin";
import { describeAdminError } from "../../lib/adminErrors";
import { dayLabel, formatPoints, ordinal } from "../../lib/format";
import {
  BackLink,
  Card,
  CardTitle,
  Eyebrow,
  FanPage,
  Heading,
  Label,
  Note,
  Stat,
  Stats,
  Table,
  Title,
} from "./FanDetail.styles";

export default function FanDetail() {
  const { id = "" } = useParams();
  const [data, setData] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    getFan(id)
      .then((res) => current && setData(res))
      .catch((err) => current && setError(describeAdminError(err)));
    return () => {
      current = false;
    };
  }, [id]);

  return (
    <FanPage>
      <BackLink to="/admin/fans">← All fans</BackLink>

      {!data && (error ? <Alert severity="error">{error}</Alert> : <Note role="status">Loading fan…</Note>)}

      {data && (
        <>
          <Heading>
            <Eyebrow>
              Joined {dayLabel(data.fan.joinedAt)} · {data.fan.games}{" "}
              {data.fan.games === 1 ? "game" : "games"}
            </Eyebrow>
            <Title>{data.fan.nickname}</Title>
          </Heading>

          <Stats>
            <Stat>
              <dt>Overall rank</dt>
              <dd>{ordinal(data.fan.rank)}</dd>
            </Stat>
            <Stat>
              <dt>Overall points</dt>
              <dd>{formatPoints(data.fan.points)}</dd>
            </Stat>
            <Stat>
              <dt>Right answers</dt>
              <dd>
                {data.fan.right} / {data.fan.questions}
              </dd>
            </Stat>
          </Stats>

          <Card>
            <CardTitle>Games played</CardTitle>
            <Table>
              <thead>
                <tr>
                  <th scope="col">Game</th>
                  <th scope="col">Date</th>
                  <th scope="col">Right</th>
                  <th scope="col">Points</th>
                  <th scope="col">Finish</th>
                </tr>
              </thead>
              <tbody>
                {data.games.map((game) => (
                  <tr key={game.gameId}>
                    <td>vs {game.opponent}</td>
                    <td>
                      <Label>Date</Label>
                      {dayLabel(game.playedAt, true)}
                    </td>
                    <td>
                      <Label>Right</Label>
                      {game.right} / {game.questions}
                    </td>
                    <td>{formatPoints(game.points)}</td>
                    <td>
                      <Label>Finish</Label>
                      {game.finish === null ? "—" : ordinal(game.finish)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </>
      )}
    </FanPage>
  );
}
