import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Alert } from "@mui/material";
import { getFan } from "../../api/admin";
import type { FanDetail as Detail } from "../../api/admin";
import { useT } from "../../i18n";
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
  const t = useT().admin.fan;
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
      <BackLink to="/admin/fans">{t.all}</BackLink>

      {!data && (error ? <Alert severity="error">{error}</Alert> : <Note role="status">{t.loading}</Note>)}

      {data && (
        <>
          <Heading>
            <Eyebrow>{t.joined(dayLabel(data.fan.joinedAt), data.fan.games)}</Eyebrow>
            <Title>{data.fan.nickname}</Title>
          </Heading>

          <Stats>
            <Stat>
              <dt>{t.rank}</dt>
              <dd>{ordinal(data.fan.rank)}</dd>
            </Stat>
            <Stat>
              <dt>{t.points}</dt>
              <dd>{formatPoints(data.fan.points)}</dd>
            </Stat>
            <Stat>
              <dt>{t.right}</dt>
              <dd>
                {data.fan.right} / {data.fan.questions}
              </dd>
            </Stat>
          </Stats>

          <Card>
            <CardTitle>{t.games}</CardTitle>
            <Table>
              <thead>
                <tr>
                  <th scope="col">{t.colGame}</th>
                  <th scope="col">{t.colDate}</th>
                  <th scope="col">{t.colRight}</th>
                  <th scope="col">{t.colPoints}</th>
                  <th scope="col">{t.colFinish}</th>
                </tr>
              </thead>
              <tbody>
                {data.games.map((game) => (
                  <tr key={game.gameId}>
                    <td>vs {game.opponent}</td>
                    <td>
                      <Label>{t.colDate}</Label>
                      {dayLabel(game.playedAt, true)}
                    </td>
                    <td>
                      <Label>{t.colRight}</Label>
                      {game.right} / {game.questions}
                    </td>
                    <td>{formatPoints(game.points)}</td>
                    <td>
                      <Label>{t.colFinish}</Label>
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
