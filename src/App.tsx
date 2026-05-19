import { useState } from 'react'
import { Toaster, toast } from 'sonner'
import {
  Button,
  Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter,
  Input, Textarea, Label,
  Badge,
  Separator,
  Avatar, AvatarImage, AvatarFallback,
  Checkbox,
  Switch,
  RadioGroup, RadioGroupItem,
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem, SelectGroup, SelectLabel,
  Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose,
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut,
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
  Tabs, TabsList, TabsTrigger, TabsContent,
  Accordion, AccordionItem, AccordionTrigger, AccordionContent,
  Progress,
  Popover, PopoverTrigger, PopoverContent,
  Alert,
} from '@/components/ui'
import {
  PersonIcon,
  MagnifyingGlassIcon,
  BellIcon,
  GearIcon,
  ExitIcon,
  DotsHorizontalIcon,
  DownloadIcon,
  Share1Icon,
  PlusIcon,
  TrashIcon,
} from '@radix-ui/react-icons'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-16">
      <h2 className="text-lg font-semibold text-[var(--gray-12)] mb-1">{title}</h2>
      <Separator className="mb-6" />
      {children}
    </section>
  )
}

function App() {
  const [loading, setLoading] = useState(false)
  const [checked, setChecked] = useState(false)
  const [switched, setSwitched] = useState(false)
  const [radio, setRadio] = useState('option-a')
  const [progress, setProgress] = useState(60)
  const [inputError, setInputError] = useState(false)

  const simulateLoading = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      toast.success('Action completed!', { description: 'Your request was processed.' })
    }, 2000)
  }

  return (
    <TooltipProvider>
      <Toaster position="top-right" richColors />
      <div className="min-h-screen bg-[var(--color-background)] text-[var(--gray-12)] font-sans">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-[var(--gray-6)] bg-[var(--color-background)]/80 backdrop-blur-md">
          <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
            <p className="text-sm font-semibold text-[var(--gray-12)]">Azzet UI</p>
            <div className="flex items-center gap-2">
              <Badge variant="soft">v1.0.0</Badge>
              <Badge variant="success">Stable</Badge>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-6 py-12">
          <div className="mb-12">
            <h1 className="text-3xl font-bold tracking-tight text-[var(--gray-12)] mb-2">Component Library</h1>
            <p className="text-[var(--gray-10)]">Built with Radix UI primitives, Tailwind CSS v4, and Real Text font.</p>
          </div>

          {/* ---- BUTTONS ---- */}
          <Section title="Button">
            {/* Variants */}
            <p className="text-xs text-[var(--gray-9)] font-medium mb-3 uppercase tracking-widest">Variants</p>
            <div className="flex flex-wrap gap-3 mb-6">
              <Button variant="solid">Solid</Button>
              <Button variant="soft">Soft</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="surface">Surface</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="link">Link</Button>
            </div>

            {/* Sizes */}
            <p className="text-xs text-[var(--gray-9)] font-medium mb-3 uppercase tracking-widest">Sizes</p>
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <Button size="1">Size 1</Button>
              <Button size="2">Size 2</Button>
              <Button size="3">Size 3</Button>
              <Button size="4">Size 4</Button>
            </div>

            {/* States */}
            <p className="text-xs text-[var(--gray-9)] font-medium mb-3 uppercase tracking-widest">States</p>
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <Button onClick={simulateLoading} loading={loading}>
                {loading ? 'Processing…' : 'Click to Load'}
              </Button>
              <Button disabled>Disabled</Button>
              <Button variant="outline" disabled>Disabled Outline</Button>
            </div>

            {/* With Icons */}
            <p className="text-xs text-[var(--gray-9)] font-medium mb-3 uppercase tracking-widest">With Icons</p>
            <div className="flex flex-wrap items-center gap-3">
              <Button leftIcon={<PlusIcon />}>New Item</Button>
              <Button variant="outline" rightIcon={<DownloadIcon />}>Download</Button>
              <Button variant="ghost" leftIcon={<Share1Icon />}>Share</Button>
              <Button size="icon" variant="outline"><DotsHorizontalIcon /></Button>
              <Button size="icon-sm" variant="ghost"><BellIcon /></Button>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="icon" variant="destructive"><TrashIcon /></Button>
                </TooltipTrigger>
                <TooltipContent>Delete item</TooltipContent>
              </Tooltip>
            </div>
          </Section>

          {/* ---- CARD ---- */}
          <Section title="Card">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Account Overview</CardTitle>
                  <CardDescription>Manage your workspace settings and preferences.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src="" />
                      <AvatarFallback>JD</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium text-[var(--gray-12)]">John Doe</p>
                      <p className="text-xs text-[var(--gray-10)]">john@azzet.io</p>
                    </div>
                    <Badge variant="soft" className="ml-auto">Admin</Badge>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" size="2" className="w-full">Edit Profile</Button>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Storage Usage</CardTitle>
                  <CardDescription>You are using 60% of your allocated storage.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <Progress value={progress} />
                  <div className="flex justify-between text-xs text-[var(--gray-10)]">
                    <span>6.0 GB used</span>
                    <span>10 GB total</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="1" variant="soft" onClick={() => setProgress(Math.max(0, progress - 10))}>−</Button>
                    <span className="text-sm font-medium text-[var(--gray-12)] w-10 text-center">{progress}%</span>
                    <Button size="1" variant="soft" onClick={() => setProgress(Math.min(100, progress + 10))}>+</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </Section>

          {/* ---- INPUTS ---- */}
          <Section title="Input & Textarea">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Input label="Full Name" placeholder="John Doe" leftIcon={<PersonIcon />} />
              <Input label="Search" placeholder="Search anything…" leftIcon={<MagnifyingGlassIcon />} />
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                error={inputError}
                errorMessage="Please enter a valid email address."
                hint="We'll never share your email."
                onChange={(e) => setInputError(!e.target.value.includes('@'))}
              />
              <Input label="Password" type="password" placeholder="••••••••" />
              <Input label="Disabled" placeholder="Cannot edit" disabled />
              <div className="flex flex-col gap-1.5">
                <Label>Custom Label</Label>
                <Input placeholder="Without built-in label" />
              </div>
              <div className="md:col-span-2">
                <Textarea label="Notes" placeholder="Write something…" hint="Markdown supported." />
              </div>
            </div>
          </Section>

          {/* ---- BADGES ---- */}
          <Section title="Badge">
            <div className="flex flex-wrap gap-2">
              <Badge variant="solid">Solid</Badge>
              <Badge variant="soft">Soft</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="surface">Surface</Badge>
              <Badge variant="gray">Gray</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="error">Error</Badge>
            </div>
          </Section>

          {/* ---- ALERT ---- */}
          <Section title="Alert">
            <div className="flex flex-col gap-3">
              <Alert variant="info" title="Info">Your account will be reviewed within 24 hours.</Alert>
              <Alert variant="success" title="Success">Your profile has been updated successfully.</Alert>
              <Alert variant="warning" title="Warning">Your subscription expires in 3 days.</Alert>
              <Alert variant="error" title="Error">Failed to process your payment. Please try again.</Alert>
              <Alert variant="default" title="Note">This action cannot be undone.</Alert>
            </div>
          </Section>

          {/* ---- CHECKBOX / SWITCH / RADIO ---- */}
          <Section title="Checkbox, Switch & Radio">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="flex flex-col gap-4">
                <p className="text-xs font-semibold text-[var(--gray-10)] uppercase tracking-widest">Checkbox</p>
                <Checkbox
                  label="Email notifications"
                  hint="Receive updates via email"
                  checked={checked}
                  onCheckedChange={(v: boolean | 'indeterminate') => setChecked(v === true)}
                />
                <Checkbox label="Checked" defaultChecked />
                <Checkbox label="Indeterminate" checked="indeterminate" />
                <Checkbox label="Disabled" disabled />
                <Checkbox label="Disabled checked" disabled defaultChecked />
              </div>

              <div className="flex flex-col gap-4">
                <p className="text-xs font-semibold text-[var(--gray-10)] uppercase tracking-widest">Switch</p>
                <Switch
                  label="Dark Mode"
                  hint="Toggle appearance"
                  checked={switched}
                  onCheckedChange={setSwitched}
                />
                <Switch label="Checked" defaultChecked />
                <Switch label="Disabled" disabled />
                <Switch label="Disabled On" disabled defaultChecked />
              </div>

              <div className="flex flex-col gap-4">
                <p className="text-xs font-semibold text-[var(--gray-10)] uppercase tracking-widest">Radio Group</p>
                <RadioGroup value={radio} onValueChange={setRadio}>
                  <RadioGroupItem value="option-a" label="Option A" hint="First option" />
                  <RadioGroupItem value="option-b" label="Option B" />
                  <RadioGroupItem value="option-c" label="Option C" />
                  <RadioGroupItem value="option-d" label="Disabled" disabled />
                </RadioGroup>
              </div>
            </div>
          </Section>

          {/* ---- SELECT ---- */}
          <Section title="Select">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Select>
                <SelectTrigger label="Country">
                  <SelectValue placeholder="Select a country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Asia</SelectLabel>
                    <SelectItem value="id">🇮🇩 Indonesia</SelectItem>
                    <SelectItem value="sg">🇸🇬 Singapore</SelectItem>
                    <SelectItem value="jp">🇯🇵 Japan</SelectItem>
                  </SelectGroup>
                  <SelectGroup>
                    <SelectLabel>Europe</SelectLabel>
                    <SelectItem value="de">🇩🇪 Germany</SelectItem>
                    <SelectItem value="fr">🇫🇷 France</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              <Select disabled>
                <SelectTrigger label="Disabled">
                  <SelectValue placeholder="Cannot select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="x">Option</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Section>

          {/* ---- AVATAR ---- */}
          <Section title="Avatar">
            <div className="flex items-end gap-4">
              <Avatar size="sm"><AvatarFallback>S</AvatarFallback></Avatar>
              <Avatar size="md"><AvatarFallback>MD</AvatarFallback></Avatar>
              <Avatar size="lg"><AvatarFallback>LG</AvatarFallback></Avatar>
              <Avatar size="xl"><AvatarFallback>XL</AvatarFallback></Avatar>
              <Avatar size="lg">
                <AvatarImage src="https://github.com/shadcn.png" alt="User" />
                <AvatarFallback>GH</AvatarFallback>
              </Avatar>
            </div>
          </Section>

          {/* ---- TABS ---- */}
          <Section title="Tabs">
            <Tabs defaultValue="overview">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
                <TabsTrigger value="disabled" disabled>Disabled</TabsTrigger>
              </TabsList>
              <TabsContent value="overview">
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-[var(--gray-11)]">Overview content goes here. Build your dashboard metrics, charts, and KPIs.</p>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="analytics">
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-[var(--gray-11)]">Analytics content. Display charts and trends.</p>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="settings">
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-sm text-[var(--gray-11)]">Settings content. Manage configuration here.</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </Section>

          {/* ---- ACCORDION ---- */}
          <Section title="Accordion">
            <Accordion type="single" collapsible>
              <AccordionItem value="item-1">
                <AccordionTrigger>What is Azzet OS?</AccordionTrigger>
                <AccordionContent>
                  Azzet OS is a modern, multi-tenant B2B platform for managing enterprise workflows and financial operations at scale.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>How does billing work?</AccordionTrigger>
                <AccordionContent>
                  Billing is handled on a per-seat or usage-based model, with invoices generated monthly and accessible in your billing dashboard.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger>Can I export my data?</AccordionTrigger>
                <AccordionContent>
                  Yes. You can export all workspace data in CSV, JSON, or PDF formats from the Settings panel at any time.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Section>

          {/* ---- DIALOG / POPOVER / DROPDOWN ---- */}
          <Section title="Overlay Components">
            <div className="flex flex-wrap gap-3">
              {/* Dialog */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">Open Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Confirm Action</DialogTitle>
                    <DialogDescription>
                      Are you sure you want to delete this item? This action cannot be undone and all associated data will be permanently removed.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="ghost">Cancel</Button>
                    </DialogClose>
                    <Button variant="destructive" onClick={() => toast.error('Item deleted')}>Delete</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Popover */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline">Open Popover</Button>
                </PopoverTrigger>
                <PopoverContent showClose>
                  <p className="text-sm font-medium text-[var(--gray-12)] mb-1">Quick Actions</p>
                  <p className="text-xs text-[var(--gray-10)] mb-3">Select an action to perform on the selected item.</p>
                  <div className="flex flex-col gap-1">
                    <Button variant="ghost" size="2" className="justify-start" leftIcon={<DownloadIcon />}>Download</Button>
                    <Button variant="ghost" size="2" className="justify-start" leftIcon={<Share1Icon />}>Share</Button>
                    <Button variant="ghost" size="2" className="justify-start text-red-600 hover:text-red-700" leftIcon={<TrashIcon />}>Delete</Button>
                  </div>
                </PopoverContent>
              </Popover>

              {/* Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" rightIcon={<DotsHorizontalIcon />}>Dropdown</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem><PersonIcon className="h-4 w-4" />Profile<DropdownMenuShortcut>⌘P</DropdownMenuShortcut></DropdownMenuItem>
                  <DropdownMenuItem><BellIcon className="h-4 w-4" />Notifications</DropdownMenuItem>
                  <DropdownMenuItem><GearIcon className="h-4 w-4" />Settings<DropdownMenuShortcut>⌘,</DropdownMenuShortcut></DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem destructive><ExitIcon className="h-4 w-4" />Log out<DropdownMenuShortcut>⌘Q</DropdownMenuShortcut></DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Tooltip */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon"><BellIcon /></Button>
                </TooltipTrigger>
                <TooltipContent side="top">View notifications</TooltipContent>
              </Tooltip>
            </div>
          </Section>

          {/* ---- SONNER TOAST ---- */}
          <Section title="Toast (Sonner)">
            <div className="flex flex-wrap gap-3">
              <Button variant="solid" onClick={() => toast.success('Success!', { description: 'Operation was successful.' })}>Success Toast</Button>
              <Button variant="outline" onClick={() => toast.error('Error!', { description: 'Something went wrong.' })}>Error Toast</Button>
              <Button variant="ghost" onClick={() => toast.warning('Warning', { description: 'Please review this.' })}>Warning Toast</Button>
              <Button variant="soft" onClick={() => toast.info('Info', { description: 'Here is some info.' })}>Info Toast</Button>
              <Button variant="surface" onClick={() => toast.loading('Loading…')}>Loading Toast</Button>
            </div>
          </Section>
        </main>
      </div>
    </TooltipProvider>
  )
}

export default App
