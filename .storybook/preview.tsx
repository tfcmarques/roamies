import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/nextjs-vite";
import "../app/globals.css";
import { rounded } from "../theme/fonts";

// The font's CSS variable lives on <html> in the app; docs pages need it too.
if (typeof document !== "undefined") document.documentElement.classList.add(rounded.variable);

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  decorators: [
    (Story) => (
      <div className="font-sans text-ink">
        <Story />
      </div>
    ),
  ],
  parameters: {
    backgrounds: {
      options: {
        cream: { name: "Cream (page)", value: "#fff6e5" },
        white: { name: "White (card)", value: "#ffffff" },
      },
    },
    a11y: { test: "error" },
  },
  initialGlobals: { backgrounds: { value: "cream" } },
});
