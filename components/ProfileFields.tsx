import { Avatar, avatars } from "./Avatar";
import { Field, inputClass, PinInput } from "./ui";

/** Form fields: memberName, avatar, pin */
export function ProfileFields() {
  return (
    <>
      <Field label="Your name">
        <input name="memberName" required maxLength={30} autoComplete="off" className={inputClass} />
      </Field>
      <fieldset>
        <legend className="mb-1 font-medium">Your avatar</legend>
        <div className="flex flex-wrap gap-2">
          {Object.keys(avatars).map((id, i) => (
            <label
              key={id}
              className="cursor-pointer rounded-full border-4 border-transparent has-checked:border-coral has-focus-visible:outline-2"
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
      <Field label="Pick a 4-digit PIN (to get back in on another device)">
        <PinInput name="pin" />
      </Field>
    </>
  );
}
