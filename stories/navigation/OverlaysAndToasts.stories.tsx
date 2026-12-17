import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  AlertDialog,
  Button,
  ContextMenu,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  Dialog,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  HoverCard,
  LcdDisplay,
  Popover,
  Stack,
  Text,
  Tooltip,
  Window,
  useToast,
} from 'retrodeck-ui';

const OverlaysShowcase: React.FC = () => {
  const { toast } = useToast();
  const [status, setStatus] = useState('Idle');

  return (
    <Window title="PORTALS & OVERLAYS" width={500}>
      <Stack direction="column" gap={12}>
        <Stack direction="row" gap={8} wrap>
          <Dialog
            trigger={<Button size="sm">Open Dialog</Button>}
            title="RACK PREFERENCES"
            description="Floating portals automatically inherit RetroDeckTheme and Atomic Plastic tokens."
            footer={
              <Button
                size="sm"
                onClick={() => {
                  setStatus('Applied Preferences');
                  toast({ title: 'PREFERENCES', description: 'Settings committed.' });
                }}
              >
                Apply
              </Button>
            }
          />

          <AlertDialog
            trigger={
              <Button size="sm" variant="destructive">
                Reset DSP
              </Button>
            }
            title="RESET ALL PRESETS?"
            description="All custom EQ curves will return to flat 0 dB."
            confirmLabel="Reset Now"
            onConfirm={() => {
              setStatus('EQ Reset to Flat');
              toast({ title: 'RESET COMPLETE', description: '10-band curves cleared.' });
            }}
          />

          <DropdownMenu trigger={<Button size="sm" variant="secondary">Presets Menu</Button>}>
            <DropdownMenuLabel>EQ Curves</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => setStatus('Preset: Rock')}>Rock</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setStatus('Preset: Techno')}>Techno</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setStatus('Preset: Flat')}>Flat</DropdownMenuItem>
          </DropdownMenu>

          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              toast({
                title: 'TRACK QUEUED',
                description: 'Cobalt Echo - Night Driver added next.',
                actionLabel: 'Undo',
                onAction: () => setStatus('Queue Undone'),
              })
            }
          >
            Trigger Toast
          </Button>
        </Stack>

        <Stack direction="row" gap={10} align="center" wrap>
          <Tooltip content="Compact chrome tooltip badge">
            <Button size="sm" variant="ghost">
              Hover for Tooltip
            </Button>
          </Tooltip>

          <Popover
            trigger={<Button size="sm" variant="outline">Open Popover</Button>}
            title="SIGNAL SPEC"
            width={230}
          >
            <Text size="xs">192 kbps · 44 kHz Stereo · Zero Dropouts</Text>
          </Popover>

          <HoverCard
            trigger={<Button size="sm" variant="outline">Hover Preview Card</Button>}
            title="HARDWARE INFO"
          >
            <Text size="xs">Rendered outside parent clipping via FloatingPortal.</Text>
          </HoverCard>
        </Stack>

        <ContextMenu
          menu={
            <>
              <ContextMenuLabel>Signal Zone</ContextMenuLabel>
              <ContextMenuItem onSelect={() => setStatus('Copied Telemetry')}>
                Copy Telemetry
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem onSelect={() => setStatus('Cleared Zone')}>Clear</ContextMenuItem>
            </>
          }
        >
          <LcdDisplay style={{ padding: '10px 12px' }}>
            <Text size="xs" variant="oled">
              Right-click anywhere inside this LCD zone · Status: {status}
            </Text>
          </LcdDisplay>
        </ContextMenu>
      </Stack>
    </Window>
  );
};

const meta: Meta = {
  title: 'Navigation/Overlays & Toasts',
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

export const InteractivePortals: Story = {
  render: () => <OverlaysShowcase />,
};
