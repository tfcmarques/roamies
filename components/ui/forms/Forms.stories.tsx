import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { Checkbox, Choice, CompactSelect, ErrorText, Field, Input, PinInput, Select, Textarea } from "./Forms";

const meta = {
  title: "Forms/Fields",
  component: Field,
  args: { label: "Trip name", children: <Input name="tripName" /> },
  argTypes: { children: { control: false } },
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextInput: Story = {};

export const WithHint: Story = {
  args: { label: "Currency", hint: "Can't change later", children: <Select defaultValue="EUR"><option>EUR</option><option>GBP</option></Select> },
};

export const SelectBox: Story = {
  args: {
    label: "Country",
    children: (
      <Select defaultValue="">
        <option value="" disabled>Pick a country</option>
        <option>Portugal</option>
        <option>Japan</option>
      </Select>
    ),
  },
};

export const SmallSelect: Story = {
  render: function SmallSelect() {
    const [picked, setPicked] = useState("By car");
    return (
      <CompactSelect shown={picked} aria-label="How to get there" value={picked} onChange={(e) => setPicked(e.target.value)}>
        <option>By car</option>
        <option>On foot</option>
      </CompactSelect>
    );
  },
};

export const TextArea: Story = { args: { label: "Note", hint: "Optional", children: <Textarea rows={3} /> } };

export const Pin: Story = { args: { label: "A 4-digit PIN", hint: "Gets you back in on another phone or laptop", children: <PinInput name="pin" /> } };

export const CheckboxField: Story = {
  render: () => <Checkbox name="revealed" label="Show my number to the group" />,
};

export const ChoiceField: Story = {
  render: () => (
    <Choice
      name="budgets"
      legend="Keep an eye on spending budgets?"
      hint="You can change this later"
      options={{ yes: "Yes", no: "No" }}
      selected="yes"
    />
  ),
};

export const Error: Story = {
  render: () => <ErrorText>That didn&apos;t save. Check your connection and try again.</ErrorText>,
};

/** A whole form: labels above controls, one primary action at the end. */
export const Form: Story = {
  render: () => (
    <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
      <Field label="Your name"><Input name="memberName" /></Field>
      <Field label="Starts" hint="Optional, dates can wait"><Input type="date" name="starts" /></Field>
      <Choice name="type" legend="How much do you want it?" options={{ want: "Want", wouldnt_mind: "Wouldn't mind", personal: "Personal" }} selected="want" />
      <Checkbox name="splurge" label="Optional splurge, outside the core budget" />
    </form>
  ),
};
