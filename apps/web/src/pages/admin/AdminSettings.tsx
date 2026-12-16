import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, TextField } from "@mui/material";
import { ClubDetails, LOCALES, SPORTS } from "@rp/shared";
import { getClub, LOCALE_LABELS, sendPasswordLink, SPORT_LABELS, updateClub } from "../../api/admin";
import type { Club } from "../../api/admin";
import { useAuth } from "../../auth/useAuth";
import { Toast } from "../../components/Toast.styles";
import type { SetClubName } from "../../layouts/AdminLayout";
import { describeAdminError } from "../../lib/adminErrors";
import { Actions, Caption, Card, CardTitle, Field, Hint, LogOut, Note, Page } from "./AdminSettings.styles";

const ClubFields = ClubDetails.extend({
  // A club that has not picked its sport yet shows "Choose a sport".
  sport: z.enum(SPORTS).or(z.literal("")),
});

const fieldsOf = ({ name, stadium, sport, locale }: Club) => ({ name, stadium, sport, locale });

/** The club's name, venue, sport and language; one save writes all four. */
function ClubCard({ club, onSaved }: { club: Club; onSaved: (club: Club) => void }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({ resolver: zodResolver(ClubFields), defaultValues: fieldsOf(club) });
  const [serverError, setServerError] = useState<string | null>(null);

  const onSubmit = handleSubmit(async ({ sport, ...rest }) => {
    setServerError(null);
    try {
      const saved = await updateClub({ ...rest, ...(sport ? { sport } : {}) });
      reset(fieldsOf(saved));
      onSaved(saved);
    } catch (err) {
      setServerError(describeAdminError(err));
    }
  });

  const shown =
    errors.name?.message ?? errors.stadium?.message ?? errors.sport?.message ?? errors.locale?.message ?? serverError;

  /** RHF props for an MUI field: its ref goes to the input, and a failed rule turns it red. */
  function field(name: keyof ReturnType<typeof fieldsOf>) {
    const { ref, ...props } = register(name);
    return { ...props, inputRef: ref, error: !!errors[name], fullWidth: true };
  }

  return (
    <Card onSubmit={(e) => void onSubmit(e)} noValidate>
      <CardTitle>Club</CardTitle>
      <Field data-half>
        <Caption htmlFor="club-name">Club name</Caption>
        <TextField
          id="club-name"
          {...field("name")}
          helperText="Used as the home team in new games."
          slotProps={{ htmlInput: { maxLength: 60 } }}
        />
      </Field>
      <Field data-half>
        <Caption htmlFor="club-venue">Venue</Caption>
        <TextField
          id="club-venue"
          {...field("stadium")}
          helperText="Where all your games are played."
          slotProps={{ htmlInput: { maxLength: 80 } }}
        />
      </Field>
      <Field data-half>
        <Caption htmlFor="club-sport">Sport</Caption>
        <TextField
          id="club-sport"
          select
          {...field("sport")}
          helperText="Used for AI question drafts."
          slotProps={{ select: { native: true } }}
        >
          <option value="">Choose a sport</option>
          {SPORTS.map((sport) => (
            <option key={sport} value={sport}>
              {SPORT_LABELS[sport]}
            </option>
          ))}
        </TextField>
      </Field>
      <Field data-half>
        <Caption htmlFor="club-language">Language</Caption>
        <TextField
          id="club-language"
          select
          {...field("locale")}
          helperText="The language of AI question drafts."
          slotProps={{ select: { native: true } }}
        >
          {LOCALES.map((locale) => (
            <option key={locale} value={locale}>
              {LOCALE_LABELS[locale]}
            </option>
          ))}
        </TextField>
      </Field>
      {shown && <Alert severity="error">{shown}</Alert>}
      <Actions>
        <Button type="submit" variant="contained" loading={isSubmitting} disabled={!isDirty}>
          Save changes
        </Button>
      </Actions>
    </Card>
  );
}

/** The password is changed by the link of an email: the same road for one who forgot it. */
function PasswordCard() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setError(null);
    setState("sending");
    try {
      await sendPasswordLink();
      setState("sent");
    } catch (err) {
      setState("idle");
      setError(describeAdminError(err));
    }
  }

  return (
    <Card
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
    >
      <CardTitle>Password</CardTitle>
      <Hint>To set a new password we email you a link. After you set it, you log in again on every device.</Hint>
      {state === "sent" && (
        <Alert severity="success" role="status">
          We sent a link to your email.
        </Alert>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      <Actions>
        <Button type="submit" variant="contained" loading={state === "sending"}>
          Email me a link
        </Button>
      </Actions>
    </Card>
  );
}

/** Settings tab: the club, the manager's password, and the way out. */
export default function AdminSettings() {
  const setClubName = useOutletContext<SetClubName>();
  const { signOut } = useAuth();
  const [club, setClub] = useState<Club | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [toast, setToast] = useState({ open: false, text: "" });

  useEffect(() => {
    let cancelled = false;
    getClub().then(
      (found) => {
        if (!cancelled) setClub(found);
      },
      (err) => {
        if (!cancelled) setError(describeAdminError(err));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return (
    <Page>
      <h1>Settings.</h1>

      {error && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                setError(null);
                setAttempt((n) => n + 1);
              }}
            >
              Try again
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {!club && !error && <Note role="status">Loading settings…</Note>}
      {club && (
        <ClubCard
          club={club}
          onSaved={(saved) => {
            setClubName(saved.name);
            setToast({ open: true, text: "Settings saved" });
          }}
        />
      )}

      <PasswordCard />

      <LogOut variant="outlined" onClick={() => void signOut()}>
        Log out
      </LogOut>

      <Toast
        open={toast.open}
        autoHideDuration={2500}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        message={toast.text}
      />
    </Page>
  );
}
