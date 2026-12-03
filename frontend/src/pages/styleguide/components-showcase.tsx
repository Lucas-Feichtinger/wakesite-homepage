import { useState } from "react";
import type { ReactNode } from "react";
import { Inbox, Waves } from "lucide-react";
import {
   Badge,
   Button,
   Card,
   Chip,
   EmptyState,
   FormField,
   Logo,
   SectionHeader,
   Sheet,
   Skeleton,
   StatCard,
   Tabs,
   ToastProvider,
   useToast,
} from "../../components/ui";
import type { BadgeStatus, ToastVariant } from "../../components/ui";

const BUTTON_VARIANTS = ["accent", "primary", "outline", "ghost"] as const;
const BUTTON_SIZES = ["sm", "md", "lg"] as const;
const STATUSES: BadgeStatus[] = ["free", "few", "full", "cancelled"];
const TOAST_VARIANTS: ToastVariant[] = ["success", "error", "info"];

const SWATCHES: { name: string; className: string }[] = [
   { name: "background", className: "bg-background" },
   { name: "foreground", className: "bg-foreground" },
   { name: "card", className: "bg-card" },
   { name: "muted", className: "bg-muted" },
   { name: "accent", className: "bg-accent" },
   { name: "primary", className: "bg-primary" },
   { name: "line", className: "bg-line" },
   { name: "on-dark", className: "bg-on-dark" },
   { name: "status-free", className: "bg-status-free-bg" },
   { name: "status-few", className: "bg-status-few-bg" },
   { name: "status-full", className: "bg-status-full-bg" },
   { name: "status-cancelled", className: "bg-status-cancelled-bg" },
];

function Group({ title, children }: { title: string; children: ReactNode }) {
   return (
      <section className="space-y-3">
         <h3 className="font-display text-lg font-bold uppercase tracking-wide">{title}</h3>
         {children}
      </section>
   );
}

function ButtonMatrix() {
   return (
      <div className="space-y-4">
         {BUTTON_VARIANTS.map((variant) => (
            <div
               key={variant}
               className={`flex flex-wrap items-center gap-3 p-3 ${variant === "ghost" ? "bg-primary" : ""}`}
            >
               <span
                  className={`w-16 text-sm font-semibold ${variant === "ghost" ? "text-on-dark" : ""}`}
               >
                  {variant}
               </span>
               {BUTTON_SIZES.map((size) => (
                  <Button key={size} variant={variant} size={size}>
                     {size}
                  </Button>
               ))}
               <Button variant={variant} disabled>
                  disabled
               </Button>
               <Button variant={variant} href="/styleguide">
                  as link
               </Button>
            </div>
         ))}
      </div>
   );
}

function ChipGroup() {
   const [selected, setSelected] = useState<string[]>(["wake"]);
   const toggle = (id: string, on: boolean) =>
      setSelected((prev) => (on ? [...prev, id] : prev.filter((x) => x !== id)));
   return (
      <div className="flex flex-wrap gap-2">
         {["wake", "cable", "kids"].map((id) => (
            <Chip
               key={id}
               selected={selected.includes(id)}
               onSelectedChange={(on) => toggle(id, on)}
            >
               {id}
            </Chip>
         ))}
         <Chip disabled>disabled</Chip>
      </div>
   );
}

function ToastButtons() {
   const { toast } = useToast();
   return (
      <div className="flex flex-wrap gap-3">
         {TOAST_VARIANTS.map((variant) => (
            <Button
               key={variant}
               variant="outline"
               size="sm"
               onClick={() => toast({ variant, message: `Toast ${variant}` })}
            >
               {variant}
            </Button>
         ))}
      </div>
   );
}

function SheetDemo() {
   const [open, setOpen] = useState(false);
   return (
      <>
         <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
            Open sheet
         </Button>
         <Sheet open={open} onClose={() => setOpen(false)} title="Sheet title" closeLabel="Close">
            <p className="text-muted-foreground">Sheet content.</p>
            <div className="mt-4">
               <Button size="sm" onClick={() => setOpen(false)}>
                  Done
               </Button>
            </div>
         </Sheet>
      </>
   );
}

function BadgeRow() {
   return (
      <div className="flex flex-wrap items-center gap-3">
         <Badge variant="accent">accent</Badge>
         <Badge variant="neutral">neutral</Badge>
         {STATUSES.map((status) => (
            <Badge key={status} variant="status" status={status}>
               {status}
            </Badge>
         ))}
      </div>
   );
}

function BackOfficeBlock() {
   return (
      <div className="back-office space-y-4 border border-border bg-background p-4">
         <div className="flex flex-wrap items-center gap-3">
            {BUTTON_VARIANTS.map((variant) => (
               <Button key={variant} variant={variant}>
                  {variant}
               </Button>
            ))}
         </div>
         <BadgeRow />
         <Card className="p-4">Card (default) in the back office</Card>
         <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Normal" placeholder="Text" />
            <FormField label="Error" defaultValue="abc" error="This field is invalid" />
         </div>
      </div>
   );
}

/** Real components from src/components/ui on the real global tokens. Must not sit inside .sg-root. */
export function ComponentsShowcase() {
   return (
      <ToastProvider closeLabel="Close">
         <div className="bg-background text-foreground">
            <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6">
               <header>
                  <h2 className="section-heading">Components</h2>
                  <p className="text-muted-foreground">
                     Real components from src/components/ui on the global tokens.
                  </p>
               </header>

               <Group title="Tokens">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                     {SWATCHES.map((s) => (
                        <div key={s.name} className="text-xs font-semibold">
                           <div className={`h-12 border-2 border-line ${s.className}`} />
                           {s.name}
                        </div>
                     ))}
                  </div>
               </Group>

               <Group title="Button">
                  <ButtonMatrix />
               </Group>

               <Group title="Card">
                  <div className="grid gap-4 sm:grid-cols-3">
                     <Card className="p-4">default</Card>
                     <Card variant="dark" className="p-4">
                        dark
                     </Card>
                     <Card variant="flat" className="p-4">
                        flat
                     </Card>
                  </div>
               </Group>

               <Group title="Badge">
                  <BadgeRow />
               </Group>

               <Group title="SectionHeader">
                  <div className="grid gap-6 sm:grid-cols-2">
                     <SectionHeader
                        eyebrow="Eyebrow"
                        title="Plain title"
                        description="Description text"
                     />
                     <SectionHeader eyebrow="Eyebrow" title="Title with" highlight="highlight" />
                  </div>
               </Group>

               <Group title="FormField">
                  <div className="grid gap-4 sm:grid-cols-3">
                     <FormField label="Normal" placeholder="Text" />
                     <FormField label="Error" defaultValue="abc" error="This field is invalid" />
                     <FormField label="Disabled" defaultValue="Locked" disabled />
                  </div>
               </Group>

               <Group title="StatCard">
                  <div className="grid gap-4 sm:grid-cols-2">
                     <div className="bg-primary p-4">
                        <StatCard icon={Waves} label="Chip style" />
                     </div>
                     <StatCard icon={Waves} variant="tile" stat="12" label="Tile style" />
                  </div>
               </Group>

               <Group title="Logo">
                  <div className="flex flex-wrap items-center gap-6">
                     <Logo tone="light" />
                     <div className="bg-primary p-4">
                        <Logo tone="dark" />
                     </div>
                  </div>
               </Group>

               <Group title="Chip">
                  <ChipGroup />
               </Group>

               <Group title="Tabs">
                  <Tabs
                     aria-label="Demo tabs"
                     defaultValue="a"
                     tabs={[
                        { id: "a", label: "One", content: <p className="pt-3">First panel</p> },
                        { id: "b", label: "Two", content: <p className="pt-3">Second panel</p> },
                        {
                           id: "c",
                           label: "Three",
                           content: <p className="pt-3">Third</p>,
                           disabled: true,
                        },
                     ]}
                  />
               </Group>

               <Group title="Skeleton">
                  <div className="space-y-2" aria-busy="true">
                     <Skeleton className="h-6 w-48" />
                     <Skeleton className="h-4 w-full" />
                     <Skeleton className="h-4 w-2/3" />
                  </div>
               </Group>

               <Group title="EmptyState">
                  <EmptyState
                     icon={<Inbox className="h-8 w-8" />}
                     title="Nothing here"
                     text="There are no items yet."
                     action={<Button size="sm">Add item</Button>}
                  />
               </Group>

               <Group title="Sheet">
                  <SheetDemo />
               </Group>

               <Group title="Toast">
                  <ToastButtons />
               </Group>

               <Group title="Back office (.back-office)">
                  <BackOfficeBlock />
               </Group>
            </div>
         </div>
      </ToastProvider>
   );
}
