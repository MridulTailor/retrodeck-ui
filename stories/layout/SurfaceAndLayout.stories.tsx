import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  AspectRatio,
  Avatar,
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
  PixelDigits,
  Progress,
  Separator,
  Stack,
  Text,
  Window,
} from 'retrodeck-ui';

const meta: Meta<typeof Card> = {
  title: 'Layout/Surfaces, Cards & Alerts',
  component: Card,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Card>;

export const CardsBadgesAndAlerts: Story = {
  render: () => (
    <div style={{ width: 620, maxWidth: '100%' }}>
      <Stack direction="column" gap={14}>
        <Grid columns={2} gap={12}>
          <Card interactive>
            <CardHeader>
              <Stack direction="row" justify="between" align="center">
                <CardTitle>Telemetry Bus</CardTitle>
                <Badge variant="accent">ONLINE</Badge>
              </Stack>
              <CardDescription>Zero CSS overrides required</CardDescription>
            </CardHeader>
            <CardContent>
              <Stack direction="row" gap={8} align="center" wrap>
                <Badge variant="default">Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
              </Stack>
            </CardContent>
            <CardFooter>
              <Button size="sm" variant="secondary">
                Inspect Bus
              </Button>
            </CardFooter>
          </Card>

          <Card variant="lcd" interactive>
            <CardHeader>
              <Stack direction="row" justify="between" align="center">
                <CardTitle>OLED Monitor Card</CardTitle>
                <Badge variant="accent">48 KHZ</Badge>
              </Stack>
              <CardDescription>Curved dot-matrix Card variant</CardDescription>
            </CardHeader>
            <CardContent>
              <Stack direction="row" gap={12} align="center">
                <PixelDigits value="02:19" pixelSize={2} />
                <Text variant="oled" size="xs">
                  RMS -11.4 dBFS
                </Text>
              </Stack>
            </CardContent>
            <CardFooter>
              <Button size="sm" variant="outline">
                Snapshot
              </Button>
            </CardFooter>
          </Card>
        </Grid>

        <Grid columns={2} gap={12}>
          <Alert variant="info">
            <AlertTitle>DSP Engine Active</AlertTitle>
            <AlertDescription>24-bit floating-point pipeline synchronized cleanly.</AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <AlertTitle>Buffer Underrun</AlertTitle>
            <AlertDescription>Increase ASIO latency from 128 to 256 samples.</AlertDescription>
          </Alert>
        </Grid>
      </Stack>
    </div>
  ),
};

export const TypographyAvatarsAndProgress: Story = {
  render: () => (
    <Window title="IDENTITY, METERS & TYPOGRAPHY" width={460}>
      <Stack direction="column" gap={12}>
        <Stack direction="row" gap={12} align="center" justify="between">
          <Stack direction="row" gap={10} align="center">
            <Avatar alt="Cobalt Echo" size="sm" status="online" />
            <Avatar alt="Studio Operator" size="md" status="online" />
            <Avatar alt="Offline Deck" size="lg" status="offline" />
          </Stack>
          <Stack direction="column" gap={2}>
            <Heading as="h3" size="md">
              RetroDeck Hardware UI
            </Heading>
            <Text size="xs" variant="muted">
              Clean sans body + crisp pixel headers
            </Text>
          </Stack>
        </Stack>

        <Separator />

        <Stack direction="column" gap={6}>
          <Text size="xs" variant="pixel">
            CACHE FILL 72%
          </Text>
          <Progress value={72} segmented aria-label="Cache fill" />
          <Progress value={48} aria-label="Continuous meter" />
        </Stack>

        <AspectRatio ratio={16 / 5}>
          <div
            style={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
            }}
          >
            <PixelDigits value="16:05" pixelSize={2} />
            <Text size="xs" variant="oled">
              LOCKED ASPECT FRAME
            </Text>
          </div>
        </AspectRatio>
      </Stack>
    </Window>
  ),
};
