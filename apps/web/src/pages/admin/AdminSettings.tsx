import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { GameDetails } from "@rp/shared";
import { getClub, updateStadium } from "../../api/admin";
import { describeAdminError } from "../../lib/adminErrors";

const Fields = GameDetails.pick({ stadium: true });

/** Вкладка Settings: значення клубу, що підставляються в нові ігри. */
export default function AdminSettings() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(Fields) });
  const [name, setName] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getClub()
      .then((club) => {
        if (cancelled) return;
        setName(club.name);
        reset({ stadium: club.stadium });
        setLoaded(true);
      })
      .catch((err) => {
        if (!cancelled) setError(describeAdminError(err));
      });
    return () => {
      cancelled = true;
    };
  }, [reset]);

  const onSubmit = handleSubmit(async ({ stadium }) => {
    setMessage(null);
    setError(null);
    try {
      const club = await updateStadium(stadium ?? "");
      reset({ stadium: club.stadium });
      setMessage("Saved.");
    } catch (err) {
      setError(describeAdminError(err));
    }
  });

  if (!loaded && !error) return <p>Loading…</p>;

  const shown = errors.stadium?.message ?? error;

  return (
    <div>
      <h1>Settings</h1>
      <form className="form wizard-form" onSubmit={onSubmit} noValidate>
        <p>
          Club: <strong>{name}</strong> (used as the home team in new games)
        </p>
        <label>
          Default stadium
          <input {...register("stadium")} maxLength={80} />
        </label>
        {shown && <p role="alert">{shown}</p>}
        {message && <p>{message}</p>}
        <button className="btn primary" disabled={isSubmitting}>
          Save
        </button>
      </form>
    </div>
  );
}
