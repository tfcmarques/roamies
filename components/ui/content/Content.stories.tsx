import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../actions/Button";
import { CheckIcon } from "../icons/icons";
import { Heading, Text } from "../typography/Typography";
import { Badge, Card, Chip, Stop } from "./Content";

const meta = {
  title: "Content/Cards, stops and badges",
  component: Card,
  args: { tone: "plain", children: null },
  argTypes: { tone: { control: "inline-radio", options: ["plain", "success", "highlight"] }, children: { control: false } },
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
  render: (args) => (
    <Card {...args}>
      <Heading>Invite friends</Heading>
      <Text>Share the link. Friends pick a name, an avatar and a PIN.</Text>
      <Button>Copy link</Button>
    </Card>
  ),
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {};
export const Success: Story = {
  args: { tone: "success" },
  render: (args) => (
    <Card {...args}>
      <Heading>Fits everyone</Heading>
      <Text>Priced stops in the plan: €161.00 per person</Text>
    </Card>
  ),
};
export const Highlight: Story = {
  args: { tone: "highlight" },
  render: (args) => (
    <Card {...args}>
      <Heading>Over someone&apos;s budget</Heading>
      <Text>Priced stops in the plan: €310.00 per person</Text>
    </Card>
  ),
};

export const Stops: StoryObj = {
  render: () => (
    <div className="flex items-center gap-4">
      <Stop size="sm">1</Stop>
      <Stop>2</Stop>
      <Stop size="lg">3</Stop>
      <Stop size="xl" color="var(--route-2)" current>4</Stop>
      <Stop color="var(--color-teal)"><CheckIcon className="size-4" /></Stop>
      <Stop color="#fff">6</Stop>
    </div>
  ),
};

export const Badges: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="success"><CheckIcon className="size-4" />Voted</Badge>
      <Badge tone="pending">No votes yet</Badge>
      <Badge tone="highlight">Want</Badge>
      <Badge>Eat</Badge>
      <Badge>€25.00</Badge>
    </div>
  ),
};

export const Chips: StoryObj = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Chip pressed>All cities</Chip>
      <Chip>Lisbon</Chip>
      <Chip>Sintra</Chip>
    </div>
  ),
};
