import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  HorizontalSlider,
  JogDial,
  LcdDisplay,
  PixelDigits,
  RangeSlider,
  Stack,
  Text,
  VerticalSlider,
  Window,
} from 'retrodeck-ui';

const meta: Meta<typeof HorizontalSlider> = {
  title: 'Controls/Sliders & JogDial',
  component: HorizontalSlider,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof HorizontalSlider>;

export const HorizontalAndRange: Story = {
  render: () => {
    const [gain, setGain] = useState(68);
    const [balance, setBalance] = useState(50);
    const [band, setBand] = useState<[number, number]>([24, 78]);
    return (
      <Window title="GAIN & BANDWIDTH" width={380}>
        <Stack direction="column" gap={14}>
          <div>
            <Text size="xs" variant="muted" style={{ marginBottom: 4 }}>
              Master Gain: {gain}%
            </Text>
            <HorizontalSlider value={gain} min={0} max={100} onChange={setGain} aria-label="Master gain" />
          </div>
          <div>
            <Text size="xs" variant="muted" style={{ marginBottom: 4 }}>
              Pan Center: {balance}% (fill off)
            </Text>
            <HorizontalSlider
              value={balance}
              min={0}
              max={100}
              showFill={false}
              onChange={setBalance}
              aria-label="Pan center"
            />
          </div>
          <div>
            <Text size="xs" variant="muted" style={{ marginBottom: 4 }}>
              Crossover Window: {band[0]} Hz — {band[1]} kHz
            </Text>
            <RangeSlider value={band} min={0} max={100} onChange={setBand} aria-label="Crossover window" />
          </div>
        </Stack>
      </Window>
    );
  },
};

export const GraphicEqFaders: Story = {
  render: () => {
    const labels = ['60', '170', '310', '600', '1K', '3K', '6K', '12K'];
    const [values, setValues] = useState([4, 2, 1, -2, -1, 2, 5, 3]);
    return (
      <Window title="8-BAND FADERS (DBL-CLICK TO ZERO)" variant="tabbed" width={380}>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', padding: '6px 0' }}>
          {labels.map((label, i) => (
            <VerticalSlider
              key={label}
              label={label}
              value={values[i]}
              min={-12}
              max={12}
              step={0.5}
              height={92}
              aria-label={`${label} Hz fader`}
              onChange={(next) =>
                setValues((prev) => prev.map((v, idx) => (idx === i ? next : v)))
              }
            />
          ))}
        </div>
      </Window>
    );
  },
};

export const JogDialAndCounter: Story = {
  render: () => {
    const [frame, setFrame] = useState(42);
    const formatted = `${String(Math.floor(frame / 60)).padStart(2, '0')}:${String(
      frame % 60
    ).padStart(2, '0')}`;
    return (
      <Window title="SHUTTLE JOG SCRUBBER" width={320}>
        <Stack direction="row" gap={16} align="center" justify="center">
          <JogDial
            value={frame}
            min={0}
            max={240}
            step={1}
            unitsPerRevolution={48}
            size={64}
            onChange={setFrame}
            aria-label="Timeline shuttle"
          />
          <Stack direction="column" gap={6}>
            <LcdDisplay style={{ padding: '8px 12px' }}>
              <PixelDigits value={formatted} pixelSize={2} />
            </LcdDisplay>
            <Text size="xs" variant="muted">
              Drag dial or use wheel / arrows
            </Text>
          </Stack>
        </Stack>
      </Window>
    );
  },
};
