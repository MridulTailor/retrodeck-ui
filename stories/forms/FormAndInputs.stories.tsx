import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Form,
  FormField,
  FormSubmit,
  Input,
  Label,
  OneTimePasswordField,
  PasswordToggleField,
  Stack,
  Text,
  Window,
} from 'retrodeck-ui';

const meta: Meta<typeof Form> = {
  title: 'Forms/Form & Auth Inputs',
  component: Form,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Form>;

export const ValidatedBroadcastForm: Story = {
  render: () => {
    const [saved, setSaved] = useState<Record<string, string> | null>(null);
    const [otp, setOtp] = useState('5501');

    return (
      <Window title="STREAM UPLINK AUTH" width={390}>
        <Form onSubmit={(values) => setSaved(values)}>
          <Stack direction="column" gap={10}>
            <FormField
              name="station"
              label="Station ID"
              defaultValue="classified-fm"
              rules={{
                required: 'Station ID is required',
                minLength: { value: 3, message: 'Must be at least 3 characters' },
              }}
            />

            <div>
              <Label htmlFor="stream-key-input" required>
                Stream Key
              </Label>
              <PasswordToggleField
                id="stream-key-input"
                defaultValue="retro-98-super-secret"
                aria-label="Stream Key"
              />
            </div>

            <div>
              <Label>Hardware OTP Pin ({otp.length}/6)</Label>
              <OneTimePasswordField value={otp} onChange={setOtp} length={6} />
            </div>

            <div>
              <Label htmlFor="relay-host">Backup Relay Host</Label>
              <Input id="relay-host" defaultValue="relay.local:8000" />
            </div>

            <Stack direction="row" gap={10} align="center" justify="between">
              <FormSubmit>Verify &amp; Save</FormSubmit>
              {saved && (
                <Text size="xs" variant="oled">
                  SAVED: {saved.station}
                </Text>
              )}
            </Stack>
          </Stack>
        </Form>
      </Window>
    );
  },
};
