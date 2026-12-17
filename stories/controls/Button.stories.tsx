import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Button,
  PillToggle,
  PlayIcon,
  PlusIcon,
  Stack,
  StopIcon,
  Text,
  Toggle,
  Window,
} from 'retrodeck-ui';

const meta: Meta<typeof Button> = {
  title: 'Controls/Button & Toggle',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'default',
        'secondary',
        'outline',
        'destructive',
        'ghost',
        'pill',
        'round',
        'round-sm',
        'square',
      ],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg', 'icon'],
    },
    pressed: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    children: 'Engage DSP',
    variant: 'default',
    size: 'md',
    pressed: false,
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Playground: Story = {};

export const SemanticVariants: Story = {
  render: () => (
    <Window title="SEMANTIC BUTTONS" width={480}>
      <Stack direction="column" gap={12}>
        <Stack direction="row" gap={8} wrap>
          <Button variant="default">Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="ghost">Ghost</Button>
        </Stack>
        <Stack direction="row" gap={8} align="center" wrap>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Add track">
            <PlusIcon />
          </Button>
        </Stack>
      </Stack>
    </Window>
  ),
};

export const HardwareCapsAndToggles: Story = {
  render: () => {
    const [eqOn, setEqOn] = useState(true);
    const [shfOn, setShfOn] = useState(false);
    const [repOn, setRepOn] = useState(true);
    return (
      <Window title="HARDWARE CAPS & LED TOGGLES" width={440}>
        <Stack direction="column" gap={12}>
          <Stack direction="row" gap={8} align="center">
            <Button variant="pill">PILL CAP</Button>
            <Button variant="square">SQ</Button>
            <Button variant="round" aria-label="Play">
              <PlayIcon />
            </Button>
            <Button variant="round-sm" aria-label="Stop">
              <StopIcon />
            </Button>
            <Button variant="pill" pressed>
              PRESSED
            </Button>
          </Stack>
          <Stack direction="row" gap={10} align="center">
            <Toggle pressed={eqOn} onPressedChange={setEqOn} led>
              DSP EQ
            </Toggle>
            <PillToggle active={shfOn} onChange={setShfOn} led>
              SHUFFLE
            </PillToggle>
            <PillToggle active={repOn} onChange={setRepOn} led>
              REPEAT
            </PillToggle>
            <Text size="xs" variant="muted">
              {eqOn ? 'EQ Active' : 'EQ Bypassed'}
            </Text>
          </Stack>
        </Stack>
      </Window>
    );
  },
};
