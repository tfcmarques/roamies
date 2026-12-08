import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Heading, headingSizes, Text, textSizes } from "./Typography";

const meta = {
  title: "Foundations/Typography",
  component: Heading,
  args: { children: "Plan a trip everyone can actually go on", size: "section", as: "h2" },
  argTypes: { size: { control: "inline-radio", options: Object.keys(headingSizes) } },
} satisfies Meta<typeof Heading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const HeadingScale: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Heading as="p" size="display">Display</Heading>
      <Heading as="p" size="title">Title: From &ldquo;we should go&rdquo; to day one</Heading>
      <Heading as="p" size="section">Section: Who&apos;s coming</Heading>
      <Heading as="p" size="item">Item: Day 2 · Tue 8 Dec</Heading>
    </div>
  ),
};

export const TextScale: Story = {
  render: () => (
    <div className="flex max-w-xl flex-col gap-4">
      {(Object.keys(textSizes) as (keyof typeof textSizes)[]).map((size) => (
        <Text key={size} size={size}>
          <strong className="font-semibold">{size}</strong>: Pin places together, vote, and get a day-by-day plan that fits everyone&apos;s budget.
        </Text>
      ))}
      <Text size="small" tone="muted">muted small: About 0.6 km, 10 min on foot</Text>
    </div>
  ),
};

export const Weights: Story = {
  render: () => (
    <div className="flex flex-col gap-2 text-2xl">
      <p className="font-normal">400 Regular: paragraphs and hints</p>
      <p className="font-medium">500 Medium: labels, chips, links</p>
      <p className="font-semibold">600 Semibold: headings and buttons</p>
      <p className="font-bold">700 Bold: large primary buttons only</p>
    </div>
  ),
};
