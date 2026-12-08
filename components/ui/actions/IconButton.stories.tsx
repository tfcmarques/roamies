import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CloseIcon, HelpIcon } from "../icons/icons";
import { IconButton } from "./Button";

const meta = {
  title: "Actions/IconButton",
  component: IconButton,
  args: { label: "How it works", icon: <HelpIcon />, size: "md" },
  argTypes: { icon: { control: false }, size: { control: "inline-radio", options: ["sm", "md"] } },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Close: Story = { args: { label: "Close", icon: <CloseIcon /> } };

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <IconButton label="Close, small" icon={<CloseIcon />} size="sm" />
      <IconButton label="Close, medium" icon={<CloseIcon />} />
    </div>
  ),
};
