import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, LcdDisplay, PixelDigits, Stack, Text, Window } from 'retrodeck-ui';

const meta: Meta<typeof Window> = {
  title: 'Chrome/Window',
  component: Window,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['navy', 'tabbed'],
    },
    shaded: { control: 'boolean' },
    resizable: { control: 'boolean' },
    showMinimize: { control: 'boolean' },
    showShade: { control: 'boolean' },
    showClose: { control: 'boolean' },
  },
  args: {
    title: 'CHASSIS MONITOR',
    variant: 'navy',
    width: 340,
    shaded: false,
    resizable: false,
  },
};

export default meta;
type Story = StoryObj<typeof Window>;

export const NavyTitlebar: Story = {
  render: (args) => (
    <Window {...args}>
      <Stack direction="column" gap={10}>
        <LcdDisplay style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <PixelDigits value="12:34" pixelSize={2} />
          <Text size="xs" variant="oled">
            SIGNAL LOCKED
          </Text>
        </LcdDisplay>
        <Text size="sm" variant="muted">
          Brushed-steel frame adapting to the selected RetroDeck theme.
        </Text>
      </Stack>
    </Window>
  ),
};

export const TabbedVariant: Story = {
  args: {
    title: 'EQUALIZER',
    variant: 'tabbed',
    width: 340,
  },
  render: (args) => (
    <Window {...args}>
      <Text size="sm">Chamfered folder-tab titlebar for stacked sub-modules.</Text>
    </Window>
  ),
};

export const InteractiveShadeAndResize: Story = {
  render: () => {
    const [shaded, setShaded] = useState(false);
    const [height, setHeight] = useState(140);
    return (
      <Window
        title={`RESIZABLE RACK (${height}px)`}
        width={340}
        shaded={shaded}
        resizable
        minHeight={96}
        maxHeight={260}
        onToggleShade={() => setShaded((s) => !s)}
        onResizeHeight={setHeight}
      >
        <div style={{ minHeight: height - 48, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Text size="sm">Drag the corner grip or toggle windowshade mode.</Text>
          <div>
            <Button size="sm" onClick={() => setShaded((s) => !s)}>
              {shaded ? 'Expand' : 'Shade Window'}
            </Button>
          </div>
        </div>
      </Window>
    );
  },
};
