import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Collapsible,
  ScrollArea,
  Stack,
  Text,
  Window,
} from 'retrodeck-ui';

const meta: Meta<typeof Accordion> = {
  title: 'Layout/Accordion, Collapsible & ScrollArea',
  component: Accordion,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Accordion>;

export const HardwarePanels: Story = {
  render: () => (
    <Window title="SIGNAL ROUTING & LOGS" width={420}>
      <Stack direction="column" gap={12}>
        <Accordion type="single" defaultValue="routing" collapsible>
          <AccordionItem value="routing">
            <AccordionTrigger>Signal Routing Matrix</AccordionTrigger>
            <AccordionContent>
              <Text size="sm">Input -&gt; Preamp Stage -&gt; 10-Band EQ -&gt; Master Bus</Text>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="themes">
            <AccordionTrigger>Included Material Themes</AccordionTrigger>
            <AccordionContent>
              <Text size="sm">
                Classified Chrome, Liquid Mint, Studio Hi-Fi, and Atomic Plastic.
              </Text>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="zero-deps">
            <AccordionTrigger>Zero Runtime Dependencies</AccordionTrigger>
            <AccordionContent>
              <Text size="sm">
                Pure React + scoped CSS tokens with native keyboard navigation.
              </Text>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <Collapsible title="Hardware Notes" defaultOpen>
          <Text size="xs">
            Every primitive reads CSS custom properties injected by RetroDeckTheme.
          </Text>
        </Collapsible>

        <ScrollArea height={90}>
          <Stack direction="column" gap={4} style={{ padding: '4px 8px' }}>
            {Array.from({ length: 12 }, (_, idx) => (
              <Text key={idx} size="xs" variant="muted">
                [{String(idx + 1).padStart(2, '0')}] INIT_CHANNEL_DSP :: 44100 Hz OK
              </Text>
            ))}
          </Stack>
        </ScrollArea>
      </Stack>
    </Window>
  ),
};
