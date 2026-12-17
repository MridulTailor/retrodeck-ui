import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Checkbox,
  RadioGroup,
  RadioGroupItem,
  Select,
  Stack,
  Switch,
  Text,
  ToggleGroup,
  Window,
} from 'retrodeck-ui';

const meta: Meta = {
  title: 'Controls/Selection & Pickers',
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

export const AllSelectionControls: Story = {
  render: () => {
    const [crossfade, setCrossfade] = useState(true);
    const [replayGain, setReplayGain] = useState<boolean | 'indeterminate'>('indeterminate');
    const [limiter, setLimiter] = useState(true);
    const [sampleRate, setSampleRate] = useState('48k');
    const [driver, setDriver] = useState('directsound');
    const [flags, setFlags] = useState<string[]>(['dither', 'oversample']);

    return (
      <Window title="DSP ROUTING & SELECTION" width={420}>
        <Stack direction="column" gap={14}>
          <Stack direction="row" gap={18} wrap>
            <Checkbox
              checked={crossfade}
              onCheckedChange={setCrossfade}
              label="Gapless Crossfade"
            />
            <Checkbox
              checked={replayGain}
              onCheckedChange={(v) => setReplayGain(v)}
              label="ReplayGain (Tri-state)"
            />
            <Switch checked={limiter} onCheckedChange={setLimiter} label="Hard Limiter" />
          </Stack>

          <div>
            <Text size="xs" variant="muted" style={{ marginBottom: 6 }}>
              Output Driver (Select)
            </Text>
            <Select
              value={driver}
              onValueChange={setDriver}
              options={[
                { value: 'directsound', label: 'DirectSound Hardware 44.1 kHz' },
                { value: 'wasapi', label: 'WASAPI Exclusive Mode' },
                { value: 'coreaudio', label: 'CoreAudio Bit-Perfect DAC' },
                { value: 'spdif', label: 'Optical S/PDIF Pass-Through' },
              ]}
            />
          </div>

          <div>
            <Text size="xs" variant="muted" style={{ marginBottom: 6 }}>
              Master Clock Sample Rate (RadioGroup)
            </Text>
            <RadioGroup value={sampleRate} onValueChange={setSampleRate} orientation="horizontal">
              <RadioGroupItem value="44k" label="44.1 kHz" />
              <RadioGroupItem value="48k" label="48 kHz" />
              <RadioGroupItem value="96k" label="96 kHz" />
            </RadioGroup>
          </div>

          <div>
            <Text size="xs" variant="muted" style={{ marginBottom: 6 }}>
              DSP Stage Flags (Multi ToggleGroup)
            </Text>
            <ToggleGroup
              type="multiple"
              value={flags}
              onValueChange={(next) => setFlags(Array.isArray(next) ? next : [next])}
              options={[
                { value: 'dither', label: 'Dither' },
                { value: 'oversample', label: '4x Oversample' },
                { value: 'mono', label: 'Mono Sum' },
              ]}
            />
          </div>
        </Stack>
      </Window>
    );
  },
};
