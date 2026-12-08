import { Avatar, avatars } from "./brand/Avatar";
import { Field, Input, PinInput } from "./ui";

/** Form fields: memberName, avatar, pin */
export function ProfileFields() {
  return (
    <>
      <Field label="Your name">
        <Input name="memberName" required maxLength={30} autoComplete="off" />
      </Field>
      <fieldset>
        <legend className="font-medium">Your avatar</legend>
        <div className="flex flex-wrap gap-2 pt-2">
          {Object.keys(avatars).map((id, i) => (
            <label
              key={id}
              className="cursor-pointer rounded-full border-4 border-transparent transition-colors hover:border-ink/30 has-checked:border-ink has-focus-visible:outline-4 has-focus-visible:outline-sunshine"
            >
              <input
                type="radio"
                name="avatar"
                value={id}
                aria-label={id}
                defaultChecked={i === 0}
                className="sr-only"
              />
              <Avatar id={id} />
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="A 4-digit PIN" hint="Gets you back in on another phone or laptop">
        <PinInput name="pin" />
      </Field>
    </>
  );
}
