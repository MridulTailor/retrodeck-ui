import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  AtomicAccentColor,
  AtomicCircuit,
  AtomicPlasticFinish,
  AtomicShellColor,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Grid,
  Heading,
  HorizontalSlider,
  JogDial,
  LcdDisplay,
  PixelDigits,
  RetroDeckTheme,
  Stack,
  Switch,
  Text,
  Window,
} from 'retrodeck-ui';

interface AtomicLabArgs {
  shellColor: AtomicShellColor;
  accentColor: AtomicAccentColor;
  circuit: AtomicCircuit;
  plasticFinish: AtomicPlasticFinish;
  circuitOpacity: number;
}

const AtomicMaterialShowcase = ({
  shellColor,
  accentColor,
  circuit,
  plasticFinish,
  circuitOpacity: initialOpacity,
}: AtomicLabArgs) => {
  const [finish, setFinish] = useState<AtomicPlasticFinish>(plasticFinish);
  const [activeCircuit, setActiveCircuit] = useState<AtomicCircuit>(circuit);
  const [circuitOpacity, setCircuitOpacity] = useState(initialOpacity);
  const [jogVal, setJogVal] = useState(24);
  const [ledOn, setLedOn] = useState(true);

  useEffect(() => setFinish(plasticFinish), [plasticFinish]);
  useEffect(() => setActiveCircuit(circuit), [circuit]);
  useEffect(() => setCircuitOpacity(initialOpacity), [initialOpacity]);

  return (
    <RetroDeckTheme
      theme="atomic-plastic"
      shellColor={shellColor}
      accentColor={accentColor}
      circuit={activeCircuit}
      circuitOpacity={circuitOpacity / 100}
      plasticFinish={finish}
    >
      <div style={{ width: 640, maxWidth: '100%' }}>
        <Window title="ATOMIC PLASTIC // MATERIAL LAB" width="100%">
          <Stack direction="column" gap={12}>
            <Stack direction="row" gap={8} align="center" wrap>
              <Text size="xs" variant="muted">
                FINISH:
              </Text>
              {(['crystal', 'frosted', 'solid-abs'] as const).map((f) => (
                <Button
                  key={f}
                  size="sm"
                  variant={finish === f ? 'default' : 'outline'}
                  pressed={finish === f}
                  onClick={() => setFinish(f)}
                >
                  {f}
                </Button>
              ))}
              <Text size="xs" variant="muted" style={{ marginLeft: 8 }}>
                PCB:
              </Text>
              {(['handheld-pcb', 'audio-dsp', 'motherboard', 'none'] as const).map((pcb) => (
                <Button
                  key={pcb}
                  size="sm"
                  variant={activeCircuit === pcb ? 'default' : 'secondary'}
                  pressed={activeCircuit === pcb}
                  onClick={() => setActiveCircuit(pcb)}
                >
                  {pcb}
                </Button>
              ))}
            </Stack>

            <Stack direction="row" gap={12} align="center">
              <Text size="xs" variant="pixel">
                PCB {circuitOpacity}%
              </Text>
              <div style={{ flex: 1 }}>
                <HorizontalSlider
                  value={circuitOpacity}
                  min={0}
                  max={100}
                  onChange={setCircuitOpacity}
                  aria-label="PCB transparency"
                />
              </div>
              <Switch checked={ledOn} onCheckedChange={setLedOn} label="LED Rim" />
            </Stack>

            <Grid columns={2} gap={12}>
              <Card
                shellColor="glacier-blue"
                accentColor="amber"
                circuit="handheld-pcb"
                plasticFinish={finish}
              >
                <CardHeader>
                  <Stack direction="row" justify="between" align="center">
                    <CardTitle>Glacier + Amber</CardTitle>
                    <Badge variant="accent">{finish.toUpperCase()}</Badge>
                  </Stack>
                  <CardDescription>Per-card translucent override</CardDescription>
                </CardHeader>
                <CardContent>
                  <LcdDisplay style={{ padding: '6px 10px' }}>
                    <PixelDigits value="07:21" pixelSize={2} />
                  </LcdDisplay>
                </CardContent>
              </Card>

              <Card
                shellColor="atomic-grape"
                accentColor="mint"
                circuit="audio-dsp"
                plasticFinish={finish}
              >
                <CardHeader>
                  <Stack direction="row" justify="between" align="center">
                    <CardTitle>Grape + Mint</CardTitle>
                    <Badge variant="default">DSP-96K</Badge>
                  </Stack>
                  <CardDescription>Independent PCB + jog dial</CardDescription>
                </CardHeader>
                <CardContent>
                  <Stack direction="row" gap={12} align="center">
                    <JogDial value={jogVal} min={0} max={99} onChange={setJogVal} size={50} />
                    <Heading as="h4" size="sm" variant="oled">
                      STEP {String(jogVal).padStart(2, '0')}
                    </Heading>
                  </Stack>
                </CardContent>
                <CardFooter>
                  <Button size="sm" variant="outline" onClick={() => setJogVal(0)}>
                    Reset
                  </Button>
                </CardFooter>
              </Card>
            </Grid>
          </Stack>
        </Window>
      </div>
    </RetroDeckTheme>
  );
};

const meta: Meta<AtomicLabArgs> = {
  title: 'Themes/AtomicPlasticLab',
  component: AtomicMaterialShowcase,
  argTypes: {
    shellColor: {
      control: 'select',
      options: [
        'atomic-emerald',
        'atomic-grape',
        'glacier-blue',
        'lime-reactor',
        'tangerine',
        'smoke',
      ],
    },
    accentColor: {
      control: 'select',
      options: ['amber', 'mint', 'crimson', 'ice-blue', 'warm-white'],
    },
    circuit: {
      control: 'select',
      options: ['handheld-pcb', 'audio-dsp', 'motherboard', 'none'],
    },
    plasticFinish: {
      control: 'inline-radio',
      options: ['crystal', 'frosted', 'solid-abs'],
    },
    circuitOpacity: {
      control: { type: 'range', min: 0, max: 100, step: 5 },
    },
  },
  args: {
    shellColor: 'tangerine',
    accentColor: 'ice-blue',
    circuit: 'handheld-pcb',
    plasticFinish: 'crystal',
    circuitOpacity: 85,
  },
  parameters: {
    retroDeck: { fixedTheme: 'atomic-plastic' },
    docs: {
      description: {
        component:
          'Interactive playground demonstrating translucent shells, internal PCB visibility slider, `Crystal / Frosted / Solid ABS` molding finishes, and independent per-`Card` color tokens.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<AtomicLabArgs>;

export const InteractiveMaterialLab: Story = {
  render: (args) => <AtomicMaterialShowcase {...args} />,
};

export const FinishesComparison: Story = {
  render: () => (
    <Grid columns={3} gap={14} style={{ width: 760, maxWidth: '100%' }}>
      {(['crystal', 'frosted', 'solid-abs'] as const).map((finish) => (
        <Card
          key={finish}
          shellColor="glacier-blue"
          accentColor="amber"
          circuit="audio-dsp"
          plasticFinish={finish}
        >
          <CardHeader>
            <CardTitle>{finish.toUpperCase()}</CardTitle>
            <CardDescription>plasticFinish=&quot;{finish}&quot;</CardDescription>
          </CardHeader>
          <CardContent>
            <Text size="sm">Translucent molded housing with beveled corner bosses.</Text>
          </CardContent>
        </Card>
      ))}
    </Grid>
  ),
};
