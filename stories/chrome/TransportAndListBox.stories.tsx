import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  ListBox,
  Stack,
  Text,
  TransportCluster,
  Window,
} from 'retrodeck-ui';

const meta: Meta<typeof TransportCluster> = {
  title: 'Chrome/TransportAndListBox',
  component: TransportCluster,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof TransportCluster>;

export const TransportControls: Story = {
  render: () => {
    const [status, setStatus] = useState<'playing' | 'paused' | 'stopped'>('playing');
    const [trackNo, setTrackNo] = useState(1);
    return (
      <Window title={`TRANSPORT // TRACK 0${trackNo}`} width={320}>
        <Stack direction="column" gap={12}>
          <TransportCluster
            status={status}
            onPrev={() => setTrackNo((n) => (n <= 1 ? 8 : n - 1))}
            onPlay={() => setStatus('playing')}
            onPause={() => setStatus('paused')}
            onStop={() => setStatus('stopped')}
            onNext={() => setTrackNo((n) => (n >= 8 ? 1 : n + 1))}
            onEject={() => setTrackNo(1)}
          />
          <Text size="xs" variant="muted">
            Current state: <strong>{status.toUpperCase()}</strong>
          </Text>
        </Stack>
      </Window>
    );
  },
};

export const ScrollableListBox: Story = {
  render: () => {
    const [selected, setSelected] = useState('item-2');
    const items = [
      { id: 'item-1', label: '01. Night Driver', subtitle: 'Cobalt Echo', meta: '05:22' },
      { id: 'item-2', label: '02. Phosphor Drift', subtitle: 'VFD Telemetry', meta: '04:08' },
      { id: 'item-3', label: '03. Mercury Transit', subtitle: 'Chrome Subchassis', meta: '03:14' },
      { id: 'item-4', label: '04. Clear Shell 98', subtitle: 'Atomic Oscillator', meta: '04:36' },
      { id: 'item-5', label: '05. Sub-Bass Sweep', subtitle: 'Reference Signal', meta: '02:51' },
      { id: 'item-6', label: '06. Analog Tape Hist', subtitle: 'Loop Master', meta: '06:04' },
    ];
    return (
      <Window title="PLAYLIST QUEUE" variant="tabbed" width={360}>
        <Stack direction="column" gap={8}>
          <ListBox
            items={items}
            value={selected}
            onValueChange={setSelected}
            height={118}
            aria-label="Audio tracks"
          />
          <Text size="xs" variant="muted">
            Selected item: {selected} (supports ArrowUp / ArrowDown navigation)
          </Text>
        </Stack>
      </Window>
    );
  },
};
