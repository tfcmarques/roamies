import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Archie, ArchieIcon } from "./Archie";
import { Avatar, avatars } from "./Avatar";

const meta = {
  title: "Brand/Archie",
  component: Archie,
  args: { mood: "wave", className: "w-40" },
  argTypes: { mood: { control: "inline-radio", options: ["wave", "sniff", "wiggle", "lead", "scared"] } },
} satisfies Meta<typeof Archie>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Moods: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-6 sm:grid-cols-5">
      {(["wave", "sniff", "wiggle", "lead", "scared"] as const).map((mood) => (
        <figure key={mood} className="flex flex-col items-center gap-2">
          <Archie mood={mood} className="w-32" />
          <figcaption className="font-medium">{mood}</figcaption>
        </figure>
      ))}
    </div>
  ),
};

export const Icon: Story = { render: () => <ArchieIcon className="size-16" /> };

export const Avatars: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {Object.keys(avatars).map((id) => (
        <Avatar key={id} id={id} />
      ))}
    </div>
  ),
};
