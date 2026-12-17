import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, TextField } from "@mui/material";
import { ClubDetails, LOCALES, SPORTS } from "@rp/shared";
import { getClub, LOCALE_LABELS, sendPasswordLink, SPORT_LABELS, updateClub } from "../../api/admin";
import type { Club } from "../../api/admin";
import checkIcon from "../../assets/icons/check.svg";
import chevron from "../../assets/icons/chevron-down-muted.svg";
import lockIcon from "../../assets/icons/lock.svg";
import logOutIcon from "../../assets/icons/log-out.svg";
import mailIcon from "../../assets/icons/mail.svg";
import { useAuth } from "../../auth/useAuth";
import { Toast } from "../../components/Toast.styles";
import type { SetClubName } from "../../layouts/AdminLayout";
import { describeAdminError } from "../../lib/adminErrors";
import { initialsOf } from "../../lib/format";
import {
  Avatar,
  Caps,
  Caption,
  Card,
  Columns,
  Divider,
  EmailButton,
  Field,
  Fields,
  Footer,
  FormCard,
  Heading,
  LogOut,
  Note,
  Page,
  Password,
  PasswordHead,
  Save,
  Saved,
  Signed,
  Steps,
  Who,
} from "./AdminSettings.styles";

const ClubFields = ClubDetails.extend({
  // A club that has not picked its sport yet shows "Choose a sport".
  sport: z.enum(SPORTS).or(z.literal("")),
});

const fieldsOf = ({ name, stadium, sport, locale }: Club) => ({ name, stadium, sport, locale });

/** The select's arrow: the design's chevron instead of MUI's triangle. */
function Chevron({ className }: { className?: string }) {
  return <img className={className} src={chevron} alt="" width={16} height={16} />;
}

const nativeSelect = { native: true, IconComponent: Chevron };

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
    <FormCard onSubmit={(e) => void onSubmit(e)} noValidate>
      <Heading>
        <h2>Club</h2>
        <p>Used in your games and in AI question drafts.</p>
      </Heading>
      <Fields>
        <Field>
          <Caption htmlFor="club-name">Club name</Caption>
          <TextField
            id="club-name"
            {...field("name")}
            helperText="Used as the home team in new games."
            slotProps={{ htmlInput: { maxLength: 60 } }}
          />
        </Field>
        <Field>
          <Caption htmlFor="club-venue">Venue</Caption>
          <TextField
            id="club-venue"
            {...field("stadium")}
            helperText="Where all your games are played."
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
        </Field>
        <Field>
          <Caption htmlFor="club-sport">Sport</Caption>
          <TextField
            id="club-sport"
            select
            {...field("sport")}
            helperText="Used for AI question drafts."
            slotProps={{ select: nativeSelect }}
          >
            <option value="">Choose a sport</option>
            {SPORTS.map((sport) => (
              <option key={sport} value={sport}>
                {SPORT_LABELS[sport]}
              </option>
            ))}
          </TextField>
        </Field>
        <Field>
          <Caption htmlFor="club-language">Language</Caption>
          <TextField
            id="club-language"
            select
            {...field("locale")}
            helperText="The language of AI question drafts."
            slotProps={{ select: nativeSelect }}
          >
            {LOCALES.map((locale) => (
              <option key={locale} value={locale}>
                {LOCALE_LABELS[locale]}
              </option>
            ))}
          </TextField>
        </Field>
      </Fields>
      {shown && <Alert severity="error">{shown}</Alert>}
      <Divider />
      <Footer>
        {!isDirty && (
          <Saved>
            <img src={checkIcon} alt="" width={16} height={16} />
            All changes saved
          </Saved>
        )}
        <Save type="submit" variant="contained" loading={isSubmitting} disabled={!isDirty}>
          Save changes
        </Save>
      </Footer>
    </FormCard>
  );
}

/** Who is signed in and the way out, then the password: it is changed by the link of an email. */
function AccountCard({ name, email, clubName }: { name: string; email: string; clubName: string }) {
  const { signOut } = useAuth();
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
    <Card>
      <Heading>
        <h2>Your account</h2>
      </Heading>
      <Signed>
        {/* An account with no name yet shows the club's first letters, as the header does. */}
        <Avatar aria-hidden>{initialsOf(name || clubName)}</Avatar>
        <Who>
          <Caps>Signed in as</Caps>
          <strong>{email || name}</strong>
        </Who>
        <LogOut
          variant="outlined"
          startIcon={<img src={logOutIcon} alt="" width={16} height={16} />}
          onClick={() => void signOut()}
        >
          Log out
        </LogOut>
      </Signed>
      <Divider />
      <Password
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <PasswordHead>
          <span aria-hidden>
            <img src={lockIcon} alt="" width={20} height={20} />
          </span>
          <div>
            <h3>Password</h3>
            <p>Change it with a secure link. No old password needed.</p>
          </div>
        </PasswordHead>
        <Steps>
          <li>
            <span>{email ? <>We email a link to <strong>{email}</strong>.</> : "We email a link to your address."}</span>
          </li>
          {/* The reset token lives 30 minutes: passwordResetToken.duration in the managers migration. */}
          <li>
            <span>Open it and create a new password. The link works for 30 minutes.</span>
          </li>
          <li>
            <span>Then sign in with the new password on every device.</span>
          </li>
        </Steps>
        {state === "sent" && (
          <Alert severity="success" role="status">
            We sent a link to your email.
          </Alert>
        )}
        {error && <Alert severity="error">{error}</Alert>}
        <EmailButton
          type="submit"
          variant="contained"
          loading={state === "sending"}
          startIcon={<img src={mailIcon} alt="" width={18} height={18} />}
        >
          Email me a link
        </EmailButton>
      </Password>
    </Card>
  );
}

/** Settings tab: the account (password, way out) and the club. */
export default function AdminSettings() {
  const setClubName = useOutletContext<SetClubName>();
  const { viewer } = useAuth();
  const manager = viewer?.kind === "manager" ? viewer.manager : null;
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
      <Columns>
        <AccountCard name={manager?.name ?? ""} email={manager?.email ?? ""} clubName={club?.name ?? ""} />
        {club && (
          <ClubCard
            club={club}
            onSaved={(saved) => {
              setClubName(saved.name);
              setToast({ open: true, text: "Settings saved" });
            }}
          />
        )}
      </Columns>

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
