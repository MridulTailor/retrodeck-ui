import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Button,
  EqCurveDisplay,
  LcdDisplay,
  LcdMarquee,
  PixelDigits,
  Stack,
  Text,
} from 'retrodeck-ui';

const meta: Meta<typeof LcdDisplay> = {
  title: 'Chrome/LcdDisplay',
  component: LcdDisplay,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof LcdDisplay>;

export const ClockAndMarquee: Story = {
  render: () => (
    <div style={{ width: 340 }}>
      <LcdDisplay style={{ padding: '10px 12px' }}>
        <Stack direction="row" gap={12} align="center">
          <PixelDigits value="04:20" pixelSize={2} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <LcdMarquee
              text="COBALT ECHO // NIGHT DRIVER (192 KBPS · 44 KHZ) *** STEREO"
              animate
            />
            <Text size="xs" variant="oled" style={{ opacity: 0.78, marginTop: 4 }}>
              OUTPUT DIRECTSOUND · BUFFER READY
            </Text>
          </div>
        </Stack>
      </LcdDisplay>
    </div>
  ),
};

export const DotMatrixClockSizes: Story = {
  render: () => (
    <LcdDisplay style={{ padding: 14 }}>
      <Stack direction="row" gap={20} align="center">
        <PixelDigits value="88:88" pixelSize={2} />
        <PixelDigits value="12:45" pixelSize={3} />
        <PixelDigits value="98%" pixelSize={2} />
      </Stack>
    </LcdDisplay>
  ),
};

export const EqualizerCurve: Story = {
  render: () => {
    const [enabled, setEnabled] = useState(true);
    const [bands, setBands] = useState([5, 3, 1, -2, -3, 0, 3, 6, 7, 4]);
    return (
      <Stack direction="column" gap={10} style={{ width: 300 }}>
        <LcdDisplay style={{ padding: 10 }}>
          <EqCurveDisplay bands={bands} preamp={1.5} enabled={enabled} />
        </LcdDisplay>
        <Stack direction="row" gap={8}>
          <Button size="sm" variant="outline" onClick={() => setEnabled((e) => !e)}>
            {enabled ? 'Bypass EQ' : 'Enable EQ'}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setBands((b) => b.map((v) => -v))}
          >
            Invert Curve
          </Button>
        </Stack>
      </Stack>
    );
  },
};
