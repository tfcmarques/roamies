import tailwindcss from "@tailwindcss/vite";
import remarkGfm from "remark-gfm";
import { defineMain } from "@storybook/nextjs-vite/node";

export default defineMain({
  // listed in sidebar order: foundations first, then components by group
  stories: [
    "../components/ui/foundations/Introduction.mdx",
    "../components/ui/foundations/Colors.mdx",
    "../components/ui/typography/*.@(mdx|stories.tsx)",
    "../components/ui/foundations/Spacing.mdx",
    "../components/ui/icons/*.@(mdx|stories.tsx)",
    "../components/ui/actions/*.@(mdx|stories.tsx)",
    "../components/ui/forms/*.@(mdx|stories.tsx)",
    "../components/ui/content/*.@(mdx|stories.tsx)",
    "../components/brand/*.@(mdx|stories.tsx)",
  ],
  addons: [
    "@storybook/addon-a11y",
    // tables in the docs pages
    { name: "@storybook/addon-docs", options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } },
  ],
  framework: "@storybook/nextjs-vite",
  // the app runs Tailwind through Turbopack; Storybook builds with Vite
  async viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    return config;
  },
});
