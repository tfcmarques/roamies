import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import * as icons from "./icons";

const meta = { title: "Foundations/Icons" } satisfies Meta;
export default meta;

export const All: StoryObj = {
  render: () => (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {Object.entries(icons).map(([name, Icon]) => (
        <li key={name} className="flex items-center gap-3 rounded-2xl bg-white p-4">
          <Icon />
          <span className="text-sm">{name}</span>
        </li>
      ))}
    </ul>
  ),
};
