import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LockIcon, PlusIcon } from "../icons/icons";
import { Button, ButtonLink } from "./Button";

const meta = {
  title: "Actions/Button",
  component: Button,
  args: { children: "Add a pin", variant: "primary", size: "md" },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "quiet"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Secondary: Story = { args: { variant: "secondary", children: "Save dates" } };

export const Quiet: Story = { args: { variant: "quiet", children: "Not now" } };

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <Button size={size}>Primary {size}</Button>
          <Button size={size} variant="secondary">
            Secondary {size}
          </Button>
          <Button size={size} variant="quiet">
            Quiet {size}
          </Button>
        </div>
      ))}
    </div>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>
        <LockIcon />
        Lock these dates
      </Button>
      <Button variant="secondary">
        <PlusIcon />
        Add a day
      </Button>
    </div>
  ),
};

/** A main action with its alternative: same size, so they line up. */
export const Pair: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Use this plan</Button>
      <Button variant="secondary">Suggest again</Button>
      <Button variant="quiet">Not now</Button>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true, children: "Saving" } };

export const Link: Story = {
  render: () => (
    <ButtonLink href="/new" size="lg">
      Start a trip
    </ButtonLink>
  ),
};
