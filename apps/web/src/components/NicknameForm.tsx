import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Nickname } from "@rp/shared";
import { updateNicknameApi } from "../api/account";
import { describeNicknameError } from "../lib/errorMessages";

type Props = {
  current: string;
  onSaved: () => Promise<void>;
};

const Fields = z.object({ nickname: Nickname });

export function NicknameForm({ current, onSaved }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(Fields),
    defaultValues: { nickname: current },
  });
  const typed = useWatch({ control, name: "nickname" });
  const [serverError, setServerError] = useState<string | null>(null);

  const onSubmit = handleSubmit(async ({ nickname }) => {
    setServerError(null);
    try {
      const saved = await updateNicknameApi(nickname);
      reset({ nickname: saved });
      await onSaved();
    } catch (err) {
      setServerError(describeNicknameError(err));
    }
  });

  const shown = errors.nickname?.message ?? serverError;

  return (
    <form className="form" onSubmit={(e) => void onSubmit(e)} noValidate>
      <h2>Nickname</h2>
      <input {...register("nickname")} maxLength={20} />
      {shown && <p role="alert">{shown}</p>}
      <button
        className="btn"
        disabled={isSubmitting || typed.trim() === current}
      >
        Save
      </button>
    </form>
  );
}
