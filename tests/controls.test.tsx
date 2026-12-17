import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertDialog,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DropdownMenu,
  DropdownMenuItem,
  Grid,
  Heading,
  ListBox,
  Modal,
  Popover,
  Progress,
  RadioGroup,
  RadioGroupItem,
  RetroDeckTheme,
  ScrollArea,
  Select,
  Separator,
  Stack,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  ToastProvider,
  Toggle,
  ToggleGroup,
  Tooltip,
  useToast,
} from '../src';

describe('Classified UI Interactive & Overlay Primitives', () => {
  it('handles Checkbox checked and indeterminate states', () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(
      <Checkbox checked="indeterminate" onCheckedChange={onCheckedChange} label="ReplayGain" />
    );
    const box = screen.getByRole('checkbox');
    expect(box).toHaveAttribute('aria-checked', 'mixed');
    fireEvent.click(box);
    expect(onCheckedChange).toHaveBeenCalledWith(true);

    rerender(<Checkbox checked={true} onCheckedChange={onCheckedChange} label="ReplayGain" />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'true');
  });

  it('toggles Switch and updates aria-checked', () => {
    const onCheckedChange = vi.fn();
    render(<Switch checked={false} onCheckedChange={onCheckedChange} label="Crossfade" />);
    const sw = screen.getByRole('switch');
    expect(sw).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(sw);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('selects RadioGroupItem inside RadioGroup', () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup value="wasapi" onValueChange={onValueChange} aria-label="Driver">
        <RadioGroupItem value="wasapi" label="WASAPI" />
        <RadioGroupItem value="asio" label="ASIO" />
      </RadioGroup>
    );
    expect(screen.getByRole('radio', { name: 'WASAPI' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByRole('radio', { name: 'ASIO' }));
    expect(onValueChange).toHaveBeenCalledWith('asio');
  });

  it('supports single and multiple ToggleGroup selection', () => {
    const onSingle = vi.fn();
    const { rerender } = render(
      <ToggleGroup
        type="single"
        value="a"
        onValueChange={onSingle}
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'B' }));
    expect(onSingle).toHaveBeenCalledWith('b');

    const onMulti = vi.fn();
    rerender(
      <ToggleGroup
        type="multiple"
        value={['a']}
        onValueChange={onMulti}
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'B' }));
    expect(onMulti).toHaveBeenCalledWith(['a', 'b']);
  });

  it('switches Tabs panels properly', () => {
    render(
      <Tabs defaultValue="t1">
        <TabsList>
          <TabsTrigger value="t1">First</TabsTrigger>
          <TabsTrigger value="t2">Second</TabsTrigger>
        </TabsList>
        <TabsContent value="t1">Panel One</TabsContent>
        <TabsContent value="t2">Panel Two</TabsContent>
      </Tabs>
    );

    expect(screen.getByText('Panel One')).toBeInTheDocument();
    expect(screen.queryByText('Panel Two')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Second' }));
    expect(screen.getByText('Panel Two')).toBeInTheDocument();
    expect(screen.queryByText('Panel One')).not.toBeInTheDocument();
  });

  it('expands and collapses Accordion items', () => {
    render(
      <Accordion type="single" defaultValue={['one']}>
        <AccordionItem value="one" title="Section One">Body One</AccordionItem>
        <AccordionItem value="two" title="Section Two">Body Two</AccordionItem>
      </Accordion>
    );
    expect(screen.getByText('Body One')).toBeInTheDocument();
    expect(screen.queryByText('Body Two')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Section Two' }));
    expect(screen.queryByText('Body One')).not.toBeInTheDocument();
    expect(screen.getByText('Body Two')).toBeInTheDocument();
  });

  it('opens Select listbox and picks an option', () => {
    const onValueChange = vi.fn();
    render(
      <Select
        value="44"
        onValueChange={onValueChange}
        aria-label="Sample rate"
        options={[
          { value: '44', label: '44.1 kHz' },
          { value: '48', label: '48.0 kHz' },
        ]}
      />
    );
    fireEvent.click(screen.getByRole('combobox', { name: 'Sample rate' }));
    fireEvent.click(screen.getByRole('option', { name: '48.0 kHz' }));
    expect(onValueChange).toHaveBeenCalledWith('48');
  });

  it('opens DropdownMenu, marks trigger open, and triggers item callback', () => {
    const onSelect = vi.fn();
    render(
      <DropdownMenu trigger={<button type="button">Menu</button>}>
        <DropdownMenuItem onSelect={onSelect}>Save</DropdownMenuItem>
      </DropdownMenu>
    );
    const triggerBtn = screen.getByRole('button', { name: 'Menu' });
    fireEvent.click(triggerBtn);
    expect(triggerBtn.parentElement).toHaveClass('wc-trigger--open');
    expect(triggerBtn.parentElement).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByRole('menuitem', { name: 'Save' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('renders Tooltip on hover and Popover on click', () => {
    render(
      <div>
        <Tooltip content="Tooltip Info">
          <button type="button">Hover Me</button>
        </Tooltip>
        <Popover title="DETAILS" trigger={<button type="button">Open Pop</button>}>
          <span>Popover Body</span>
        </Popover>
      </div>
    );

    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Hover Me' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Tooltip Info');

    fireEvent.click(screen.getByRole('button', { name: 'Open Pop' }));
    expect(screen.getByText('Popover Body')).toBeInTheDocument();
  });

  it('renders Dialog and AlertDialog with confirm/dismiss actions', () => {
    const onOpenChange = vi.fn();
    const onConfirm = vi.fn();
    const { rerender } = render(
      <Dialog open onOpenChange={onOpenChange} title="PREFS" description="Edit settings" />
    );
    expect(screen.getByRole('dialog', { name: 'PREFS' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenCalledWith(false);

    rerender(
      <AlertDialog
        open
        onOpenChange={onOpenChange}
        title="CONFIRM"
        description="Reset?"
        confirmLabel="Yes"
        onConfirm={onConfirm}
      />
    );
    expect(screen.getByRole('alertdialog', { name: 'CONFIRM' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Yes' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('renders Progress, Separator, and ScrollArea', () => {
    render(
      <div>
        <Progress value={65} segmented aria-label="Buffer" />
        <Separator decorative={false} />
        <ScrollArea height={60}>
          <div>Scrollable content</div>
        </ScrollArea>
      </div>
    );
    expect(screen.getByRole('progressbar', { name: 'Buffer' })).toHaveAttribute('aria-valuenow', '65');
    expect(screen.getByRole('separator')).toBeInTheDocument();
    expect(screen.getByText('Scrollable content')).toBeInTheDocument();
  });
});

import {
  AspectRatio,
  Avatar,
  Collapsible,
  ContextMenu,
  ContextMenuItem,
  Form,
  FormField,
  FormSubmit,
  HoverCard,
  Label,
  Menubar,
  MenubarItem,
  MenubarMenu,
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  OneTimePasswordField,
  PasswordToggleField,
  RangeSlider,
  Toolbar,
  ToolbarButton,
} from '../src';
import { act } from '@testing-library/react';

describe('Extended Classified UI Primitives', () => {
  it('supports arrow-key navigation in RadioGroup', () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup value="a" onValueChange={onValueChange} aria-label="Driver">
        <RadioGroupItem value="a" label="A" />
        <RadioGroupItem value="b" label="B" />
      </RadioGroup>
    );
    const group = screen.getByRole('radiogroup', { name: 'Driver' });
    fireEvent.keyDown(group, { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenCalledWith('b');
  });

  it('clamps dual-thumb RangeSlider values cleanly', () => {
    const onChange = vi.fn();
    render(<RangeSlider value={[20, 80]} min={0} max={100} step={5} onChange={onChange} aria-label="Band" />);
    const minThumb = screen.getByRole('slider', { name: 'Band minimum' });
    const maxThumb = screen.getByRole('slider', { name: 'Band maximum' });
    fireEvent.keyDown(minThumb, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith([25, 80]);
    fireEvent.keyDown(maxThumb, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenCalledWith([20, 75]);
  });

  it('renders AspectRatio, Avatar with fallback initials, and Collapsible', () => {
    render(
      <div>
        <AspectRatio ratio={16 / 9}>
          <span>Video Frame</span>
        </AspectRatio>
        <Avatar alt="Cobalt Echo" status="online" />
        <Collapsible title="Extra Panel">
          <span>Hidden Details</span>
        </Collapsible>
      </div>
    );
    expect(screen.getByText('Video Frame')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Cobalt Echo' })).toHaveTextContent('CE');
    expect(screen.queryByText('Hidden Details')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Extra Panel' }));
    expect(screen.getByText('Hidden Details')).toBeInTheDocument();
  });

  it('opens ContextMenu on right-click and selects item', () => {
    const onSelect = vi.fn();
    render(
      <ContextMenu menu={<ContextMenuItem onSelect={onSelect}>Copy</ContextMenuItem>}>
        <div>Right click target</div>
      </ContextMenu>
    );
    fireEvent.contextMenu(screen.getByText('Right click target'));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Copy' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('renders Menubar, NavigationMenu, and Toolbar', () => {
    const onSave = vi.fn();
    render(
      <div>
        <Menubar>
          <MenubarMenu id="file" label="File">
            <MenubarItem onSelect={onSave}>Save</MenubarItem>
          </MenubarMenu>
        </Menubar>
        <NavigationMenu>
          <NavigationMenuLink href="#home" active>Home</NavigationMenuLink>
          <NavigationMenuItem id="more" label="More">
            <span>Submenu Content</span>
          </NavigationMenuItem>
        </NavigationMenu>
        <Toolbar>
          <ToolbarButton>Play</ToolbarButton>
          <ToolbarButton>Stop</ToolbarButton>
        </Toolbar>
      </div>
    );

    fireEvent.click(screen.getByRole('menuitem', { name: 'File' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    expect(screen.getByText('Submenu Content')).toBeInTheDocument();

    const playBtn = screen.getByRole('button', { name: 'Play' });
    playBtn.focus();
    fireEvent.keyDown(screen.getByRole('toolbar'), { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: 'Stop' })).toHaveFocus();
  });

  it('renders HoverCard after hover delay and Toast via useToast', () => {
    vi.useFakeTimers();
    const ToastTrigger = () => {
      const { toast } = useToast();
      return (
        <button type="button" onClick={() => toast({ title: 'SAVED', description: 'Preset stored' })}>
          Fire Toast
        </button>
      );
    };

    render(
      <ToastProvider>
        <HoverCard trigger={<span>Hover Target</span>} title="CARD" openDelay={50}>
          <span>Card Body</span>
        </HoverCard>
        <ToastTrigger />
      </ToastProvider>
    );

    fireEvent.mouseEnter(screen.getByText('Hover Target'));
    act(() => {
      vi.advanceTimersByTime(60);
    });
    expect(screen.getByText('Card Body')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Fire Toast' }));
    expect(screen.getByRole('status')).toHaveTextContent('Preset stored');
    vi.useRealTimers();
  });

  it('validates Form fields, toggles Password visibility, and updates OTP slots', () => {
    const onSubmit = vi.fn();
    const onOtpChange = vi.fn();
    render(
      <div>
        <Form onSubmit={onSubmit}>
          <FormField
            name="station"
            label="Station"
            rules={{ required: 'Station required' }}
          />
          <Label htmlFor="pw">Secret</Label>
          <PasswordToggleField id="pw" defaultValue="abc" />
          <FormSubmit>Submit</FormSubmit>
        </Form>
        <OneTimePasswordField value="12" onChange={onOtpChange} length={4} aria-label="Pin" />
      </div>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Station required');
    expect(onSubmit).not.toHaveBeenCalled();

    const pwInput = screen.getByLabelText('Secret') as HTMLInputElement;
    expect(pwInput.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(pwInput.type).toBe('text');

    const slot3 = screen.getByLabelText('Pin character 3');
    fireEvent.change(slot3, { target: { value: '9' } });
    expect(onOtpChange).toHaveBeenCalledWith('129');
  });

  it('renders Card, Badge, Alert, Button, Toggle, and compound AccordionTrigger/Modal ergonomics', () => {
    render(
      <Card interactive>
        <CardHeader>
          <CardTitle>Album Card</CardTitle>
          <CardDescription>Digital Dusk</CardDescription>
        </CardHeader>
        <CardContent>
          <Stack direction="row" gap={6} align="center">
            <Badge variant="accent">Synthwave</Badge>
            <Toggle defaultPressed>Favorite</Toggle>
            <Button variant="secondary" size="sm">Play</Button>
          </Stack>
          <Grid columns={2} gap={4}>
            <Heading as="h4">Side A</Heading>
            <Text variant="muted">5 tracks</Text>
          </Grid>
          <Alert variant="info">
            <AlertTitle>Ready</AlertTitle>
            <AlertDescription>24-bit stream active</AlertDescription>
          </Alert>
          <Accordion type="single" defaultValue="routing">
            <AccordionItem value="routing">
              <AccordionTrigger>Compound Section</AccordionTrigger>
              <AccordionContent>Compound Body</AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
        <CardFooter>
          <Modal trigger={<Button>Open Modal</Button>} title="INFO" description="Uncontrolled dialog" />
        </CardFooter>
      </Card>
    );

    expect(screen.getByText('Album Card')).toBeInTheDocument();
    expect(screen.getByText('Synthwave')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Ready');
    expect(screen.getByText('Compound Body')).toBeInTheDocument();

    const fav = screen.getByRole('button', { name: 'Favorite' });
    expect(fav).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(fav);
    expect(fav).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(screen.getByRole('button', { name: 'Open Modal' }));
    expect(screen.getByRole('dialog', { name: 'INFO' })).toBeInTheDocument();
  });

  it('inherits caller RetroDeckTheme inside ToastProvider and supports rich ListBox items', () => {
    const ThemedCaller = () => {
      const { toast } = useToast();
      return (
        <Button onClick={() => toast({ title: 'HI-FI TOAST', description: 'Track queued' })}>
          Notify
        </Button>
      );
    };

    render(
      <ToastProvider>
        <RetroDeckTheme theme="studio-hifi">
          <ThemedCaller />
        </RetroDeckTheme>
        <ListBox
          items={[{ id: 'alb', label: 'Digital Dusk', subtitle: 'Midnight Vector', meta: '2024' }]}
          defaultValue="alb"
          aria-label="Albums"
        />
      </ToastProvider>
    );

    expect(screen.getByText('Midnight Vector')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Digital Dusk/ })).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Notify' }));
    const status = screen.getByRole('status');
    expect(status.closest('[data-retrodeck-theme]')).toHaveAttribute('data-retrodeck-theme', 'studio-hifi');
  });
});
