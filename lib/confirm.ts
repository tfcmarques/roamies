/**
 * Asks before something that's hard to undo. Our own dialog because some browsers, such as in-app
 * ones, silently answer "no" to window.confirm.
 */
export function confirmAction(message: string): Promise<boolean> {
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.className =
      "m-auto w-[calc(100%-2rem)] max-w-md rounded-card bg-white p-6 text-ink backdrop:bg-ink/50";
    dialog.setAttribute("aria-label", message);

    const text = document.createElement("p");
    text.className = "pb-5 text-lg whitespace-pre-line break-words";
    text.textContent = message;

    const form = document.createElement("form");
    form.method = "dialog";
    form.className = "flex flex-wrap justify-end gap-3";
    // Cancel comes first so it has the focus
    for (const [value, label, look] of [
      ["no", "Cancel", "min-h-11 rounded-full bg-sunshine px-5 font-medium"],
      ["yes", "Yes", "rounded-full bg-coral px-7 py-2 text-xl font-bold text-white"],
    ]) {
      const button = document.createElement("button");
      button.value = value;
      button.textContent = label;
      button.className = look;
      form.append(button);
    }

    dialog.append(text, form);
    // also runs on Escape, without a value
    dialog.addEventListener("close", () => {
      resolve(dialog.returnValue === "yes");
      dialog.remove();
    });
    document.body.append(dialog);
    dialog.showModal();
  });
}
