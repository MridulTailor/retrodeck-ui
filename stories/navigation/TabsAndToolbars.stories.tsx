import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Menubar,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Toolbar,
  ToolbarButton,
  ToolbarLink,
  ToolbarSeparator,
  Window,
} from 'retrodeck-ui';

const meta: Meta = {
  title: 'Navigation/Tabs, Menubar & Toolbars',
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

export const NavigationSuite: Story = {
  render: () => {
    const [lastAction, setLastAction] = useState('Ready');
    return (
      <Window title="WORKBENCH CHROME" width={480}>
        <Stack direction="column" gap={12}>
          <Stack direction="row" justify="between" align="center" wrap>
            <Menubar>
              <MenubarMenu id="file" label="Deck">
                <MenubarItem onSelect={() => setLastAction('Load Playlist')}>
                  Load Playlist
                </MenubarItem>
                <MenubarItem onSelect={() => setLastAction('Export Preset')}>
                  Export Preset
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem onSelect={() => setLastAction('Reset Rack')}>
                  Reset Rack
                </MenubarItem>
              </MenubarMenu>
              <MenubarMenu id="dsp" label="Modules">
                <MenubarItem onSelect={() => setLastAction('10-Band EQ')}>
                  10-Band EQ
                </MenubarItem>
                <MenubarItem onSelect={() => setLastAction('Jog Shuttle')}>
                  Jog Shuttle
                </MenubarItem>
              </MenubarMenu>
            </Menubar>

            <NavigationMenu>
              <NavigationMenuItem id="docs" label="Docs">
                <NavigationMenuLink href="#primitives" onClick={(e) => { e.preventDefault(); setLastAction('Opened Primitives'); }}>
                  Primitives API
                </NavigationMenuLink>
                <NavigationMenuLink href="#tokens" onClick={(e) => { e.preventDefault(); setLastAction('Opened CSS Tokens'); }}>
                  CSS Token Sheet
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenu>
          </Stack>

          <Toolbar aria-label="Playback tools">
            <ToolbarButton onClick={() => setLastAction('Preamp Boost')}>Preamp</ToolbarButton>
            <ToolbarButton onClick={() => setLastAction('Limiter Armed')}>Limiter</ToolbarButton>
            <ToolbarSeparator />
            <ToolbarLink href="#spec" onClick={(e) => { e.preventDefault(); setLastAction('Viewed Spec'); }}>
              Spec v1.3
            </ToolbarLink>
          </Toolbar>

          <Tabs defaultValue="controls">
            <TabsList aria-label="Workbench sections">
              <TabsTrigger value="controls">Controls</TabsTrigger>
              <TabsTrigger value="routing">Routing</TabsTrigger>
              <TabsTrigger value="telemetry">Telemetry</TabsTrigger>
            </TabsList>
            <TabsContent value="controls">
              <Text size="sm">Last action: {lastAction}</Text>
            </TabsContent>
            <TabsContent value="routing">
              <Text size="sm">Stereo bus locked at 44.1 kHz · 24-bit floating-point.</Text>
            </TabsContent>
            <TabsContent value="telemetry">
              <Text size="sm">Thermal nominal · Zero dropped frames.</Text>
            </TabsContent>
          </Tabs>
        </Stack>
      </Window>
    );
  },
};
