"use client";

import { useActionState } from "react";
import { updateProfile } from "@/lib/actions/profile";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { Dict } from "@/lib/i18n";
import type { Profile } from "@/lib/auth";

type Opt = { value: string; label: string };

export function ProfileForm({ t, profile, detail }: { t: Dict; profile: Profile; detail: Record<string, unknown> }) {
  const [state, action] = useActionState(updateProfile, undefined);
  const v = (k: string) => (detail[k] == null ? "" : String(detail[k]));

  const text = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} defaultValue={v(name)} className="input" {...props} />
    </div>
  );
  const select = (name: string, label: string, options: Opt[]) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <select id={name} name={name} defaultValue={v(name)} className="input">
        <option value="">—</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
  const check = (name: string, label: string) => (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name={name} defaultChecked={Boolean(detail[name])} />
      {label}
    </label>
  );

  return (
    <form action={action} className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="display_name">{t.auth.name}</label>
          <input id="display_name" name="display_name" required maxLength={80} defaultValue={profile.display_name} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="display_name_en">{t.profile.displayNameEn}</label>
          <input id="display_name_en" name="display_name_en" maxLength={80} defaultValue={profile.display_name_en ?? ""} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="bio">{t.profile.bio}</label>
          <textarea id="bio" name="bio" rows={4} maxLength={2000} defaultValue={profile.bio ?? ""} className="input" />
        </div>
      </section>

      {profile.role === "player" ? (
        <section className="grid gap-4 sm:grid-cols-2">
          {select("gender", t.player.gender, [
            { value: "male", label: t.player.male },
            { value: "female", label: t.player.female },
          ])}
          {text("graduation_year", t.player.gradYear, { type: "number", min: 2020, max: 2040 })}
          {text("prefecture", t.player.prefecture, { maxLength: 20 })}
          {text("school", t.player.school, { maxLength: 120 })}
          {select("handedness", t.player.handedness, [
            { value: "right", label: t.player.right },
            { value: "left", label: t.player.left },
          ])}
          {select("backhand", t.player.backhand, [
            { value: "one", label: t.player.one },
            { value: "two", label: t.player.two },
          ])}
          {text("height_cm", t.player.height, { type: "number", min: 120, max: 230 })}
          {text("utr", t.player.utr, { type: "number", min: 1, max: 16.5, step: 0.01 })}
          {text("jta_ranking", t.player.jta, { maxLength: 120 })}
          {text("itf_ranking", t.player.itf, { type: "number", min: 1 })}
          {text("gpa", t.player.gpa, { type: "number", min: 0, max: 5, step: 0.01 })}
          {text("english_test", t.player.english, { maxLength: 120, placeholder: "TOEFL iBT 80 / 英検2級" })}
          {text("intended_major", t.player.major, { maxLength: 120 })}
          {text("video_url", t.player.video, { type: "url", placeholder: "https://" })}
          <div className="sm:col-span-2">
            <label className="label" htmlFor="achievements">{t.player.achievements}</label>
            <textarea id="achievements" name="achievements" rows={3} maxLength={3000} defaultValue={v("achievements")} className="input" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            {check("is_public", t.player.isPublic)}
            {check("allow_unverified_contact", t.player.allowUnverified)}
          </div>
        </section>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2">
          {text("university", t.recruiter.university, { maxLength: 160 })}
          {select("division", t.recruiter.division, ["NCAA D1", "NCAA D2", "NCAA D3", "NAIA", "NJCAA"].map((d) => ({ value: d, label: d })))}
          {select("team", t.recruiter.team, [
            { value: "men", label: t.recruiter.men },
            { value: "women", label: t.recruiter.women },
            { value: "both", label: t.recruiter.both },
          ])}
          {text("title", t.recruiter.title, { maxLength: 120 })}
          {text("state", t.recruiter.state, { maxLength: 40 })}
          {text("website", t.recruiter.website, { type: "url", placeholder: "https://" })}
          {!detail.verified && <p className="text-sm text-amber-700 sm:col-span-2">{t.recruiter.unverifiedNote}</p>}
          {detail.verified === true && <p className="text-sm text-stone-500 sm:col-span-2">{t.recruiter.universityChangeNote}</p>}
        </section>
      )}

      <div className="flex items-center gap-4">
        <SubmitButton>{t.common.save}</SubmitButton>
        <FormMessage state={state} okText={t.common.saved} />
      </div>
    </form>
  );
}
