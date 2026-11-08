import type { Metadata } from "next";
import { ArrowRight, Check, Clock, PackageOpen, ShieldCheck, Leaf, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { OrderTimeline } from "@/components/order-timeline";
import { ProductCard, type ProductCardData } from "@/components/product-card";
import { formatBDT } from "@/lib/format";
import { siteConfig } from "@/config/site";
import { CartDrawerDemo, StepperDemo, ToastDemo } from "./demos";

export const metadata: Metadata = {
  title: "Style guide",
  robots: { index: false, follow: false },
};

// Fixed reference date so the page can be fully prerendered.
const NOW = new Date("2026-11-08T09:00:00+06:00");

const sections = [
  ["colors", "Colors"],
  ["type", "Typography"],
  ["buttons", "Buttons"],
  ["forms", "Form inputs"],
  ["badges", "Badges"],
  ["cards", "Cards and categories"],
  ["table", "Table"],
  ["feedback", "Toasts, drawer, stepper"],
  ["states", "Loading and empty states"],
  ["timeline", "Order timeline"],
] as const;

function Section({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-8 border-t border-line-strong py-12 md:py-16">
      <div className="grid gap-8 md:grid-cols-[200px_1fr]">
        <div>
          <p className="text-sm tabular-nums text-ink-soft">{String(index).padStart(2, "0")}</p>
          <h2 className="text-3xl">{title}</h2>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

const handicrafts: ProductCardData[] = [
  { href: "#", name: "Nakshi kantha bedcover", price: 4800, unit: "piece", storeName: "Jamalpur Stitch House" },
  { href: "#", name: "Shital pati floor mat", price: 1650, unit: "piece", storeName: "Sylhet Reed Works", inStock: false },
  { href: "#", name: "Terracotta wall plate", price: 950, unit: "piece", storeName: "Bogura Clay Studio" },
];

const giProducts: ProductCardData[] = [
  { href: "#", name: "Dhakai jamdani saree", price: 18500, unit: "piece", storeName: "Rupganj Looms", originDistrict: "Narayanganj" },
  { href: "#", name: "Kalijira aromatic rice", price: 210, unit: "kg", storeName: "Netrokona Grain Co.", originDistrict: "Netrokona" },
  { href: "#", name: "Natore kacha golla", price: 750, unit: "kg", storeName: "Natore Sweets", originDistrict: "Natore" },
];

const freshFarm: ProductCardData[] = [
  { href: "#", name: "Fazli mango", price: 220, unit: "kg", storeName: "Barind Orchards", harvestDate: "2026-11-08" },
  { href: "#", name: "Free-range duck eggs", price: 260, unit: "dozen", storeName: "Haor Farm Fresh", harvestDate: "2026-11-07" },
  { href: "#", name: "Mustard oil, cold pressed", price: 340, unit: "litre", storeName: "Sirajganj Ghani", harvestDate: "2026-11-05" },
];

export default function StyleguidePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-24 md:px-8">
      <header className="py-12 md:py-20">
        <p className="mb-4 text-sm font-medium tracking-wide text-forest uppercase">
          {siteConfig.name} design system
        </p>
        <h1 className="max-w-3xl text-5xl leading-[1.05] md:text-7xl">
          Flat, three colors, and a serif with something to say.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
          Every component the marketplace uses, in one place. If it is not on this page, it should be
          built from what is. Rules live in DESIGN.md.
        </p>
        <nav aria-label="Style guide sections" className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {sections.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="underline-offset-4 hover:text-forest hover:underline">
              {label}
            </a>
          ))}
        </nav>
      </header>

      <Section id="colors" index={1} title="Colors">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { name: "Ink", hex: "#0A0A0A", cls: "bg-ink text-paper", use: "Text, outlines, GI sections" },
            { name: "Forest", hex: "#1B5E3B", cls: "bg-forest text-paper", use: "Actions, links, success" },
            { name: "Paper", hex: "#FFFFFF", cls: "bg-paper text-ink border border-line-strong", use: "Backgrounds" },
          ].map((c) => (
            <div key={c.name} className={`flex aspect-[4/3] flex-col justify-between rounded-md p-4 ${c.cls}`}>
              <span className="font-heading text-2xl">{c.name}</span>
              <span className="text-sm">
                <span className="block font-medium tabular-nums">{c.hex}</span>
                <span className="opacity-80">{c.use}</span>
              </span>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <div className="h-12 rounded-md border border-line" />
            <p className="text-sm">Line, ink at 10%. Dividers, skeletons.</p>
          </div>
          <div className="space-y-2">
            <div className="h-12 rounded-md border border-line-strong" />
            <p className="text-sm">Line strong, ink at 15%. Card borders.</p>
          </div>
          <div className="space-y-2">
            <p className="flex h-12 items-center text-ink-soft">Secondary text sample</p>
            <p className="text-sm">Ink soft, ink at 70%. Secondary text only.</p>
          </div>
        </div>
      </Section>

      <Section id="type" index={2} title="Typography">
        <div className="space-y-8">
          <div>
            <p className="mb-2 text-sm text-ink-soft">Display, Fraunces</p>
            <p className="font-heading text-5xl leading-[1.05] md:text-7xl">Made by hand in Jamalpur</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <h1 className="text-4xl md:text-5xl">Heading one</h1>
              <h2 className="text-3xl">Heading two</h2>
              <h3 className="text-xl">Heading three</h3>
            </div>
            <div className="space-y-3">
              <p className="text-sm text-ink-soft">Body, DM Sans</p>
              <p className="leading-relaxed">
                Jamdani is woven on a handloom, motif by motif, with the pattern held in the weaver&apos;s memory
                rather than drawn on paper. A single saree can take two months.
              </p>
              <p className="text-sm text-ink-soft">
                Small text for meta information, dates and store names.
              </p>
              <p>
                <a href="#type" className="text-forest underline underline-offset-4 hover:text-ink">
                  An inline link
                </a>
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section id="buttons" index={3} title="Buttons">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primary action</Button>
            <Button variant="outline">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Text link</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg">
              Place order <ArrowRight aria-hidden />
            </Button>
            <Button size="sm" variant="outline">Small</Button>
            <Button size="icon" variant="outline" aria-label="Search">
              <Search aria-hidden />
            </Button>
          </div>
          <div className="surface-ink flex flex-wrap items-center gap-3 rounded-md bg-ink p-6">
            <Button variant="inverse">On ink, inverse</Button>
            <Button>Primary on ink</Button>
          </div>
        </div>
      </Section>

      <Section id="forms" index={4} title="Form inputs">
        <form className="grid max-w-2xl gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="sg-name">Store name</Label>
            <Input id="sg-name" placeholder="Rangpur Weavers" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sg-phone">Phone</Label>
            <Input id="sg-phone" type="tel" placeholder="01XXXXXXXXX" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sg-district">District</Label>
            <Select>
              <SelectTrigger id="sg-district" className="w-full">
                <SelectValue placeholder="Choose a district" />
              </SelectTrigger>
              <SelectContent>
                {["Dhaka", "Chattogram", "Rajshahi", "Sylhet", "Khulna", "Rangpur"].map((d) => (
                  <SelectItem key={d} value={d.toLowerCase()}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sg-price">Price (BDT)</Label>
            <Input id="sg-price" inputMode="decimal" aria-invalid defaultValue="-20" />
            <p className="text-sm">Price must be more than 0.</p>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="sg-desc">Short description</Label>
            <Textarea id="sg-desc" placeholder="What you make, and where." />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="sg-stock" defaultChecked />
            <Label htmlFor="sg-stock">In stock only</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="sg-approval" />
            <Label htmlFor="sg-approval">Require approval for new products</Label>
          </div>
        </form>
      </Section>

      <Section id="badges" index={5} title="Badges">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>
            <Check aria-hidden /> Approved
          </Badge>
          <Badge variant="green">
            <Leaf aria-hidden /> Harvested today
          </Badge>
          <Badge variant="outline">
            <Clock aria-hidden /> Pending review
          </Badge>
          <Badge variant="ink">Suspended</Badge>
          <Badge variant="outline">
            <MapPin aria-hidden /> Origin: Rajshahi
          </Badge>
          <span className="surface-ink inline-flex rounded-md bg-ink p-2">
            <Badge variant="inverse">On ink</Badge>
          </span>
        </div>
      </Section>

      <Section id="cards" index={6} title="Cards and categories">
        <div className="space-y-12">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Pending stores</CardTitle>
                <CardDescription>Waiting for your review</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-heading text-5xl tabular-nums">7</p>
              </CardContent>
              <CardFooter>
                <Button variant="link">
                  Review applications <ArrowRight aria-hidden />
                </Button>
              </CardFooter>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <ShieldCheck className="size-5 text-forest" aria-hidden /> Verified store
                </CardTitle>
                <CardDescription>Rangpur Weavers, Rangpur</CardDescription>
              </CardHeader>
              <CardContent className="text-ink-soft">
                Shataranji rugs woven on pit looms by a cooperative of 40 families.
              </CardContent>
            </Card>
          </div>

          <div>
            <h3 className="mb-1 text-2xl">Handicraft</h3>
            <p className="mb-6 text-ink-soft">Gallery grid, tall images, minimal text.</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
              {handicrafts.map((p) => (
                <ProductCard key={p.name} product={p} category="handicraft" />
              ))}
            </div>
          </div>

          <div className="surface-ink -mx-4 bg-ink px-4 py-10 text-paper md:mx-0 md:rounded-md md:px-8">
            <h3 className="mb-1 text-2xl">GI Product</h3>
            <p className="mb-6 text-paper/70">Ink section, white text, origin label.</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
              {giProducts.map((p) => (
                <ProductCard key={p.name} product={p} category="gi_product" />
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-1 text-2xl">Fresh Farm</h3>
            <p className="mb-6 text-ink-soft">White, airy, green harvest badges.</p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3">
              {freshFarm.map((p) => (
                <ProductCard key={p.name} product={p} category="fresh_farm" now={NOW} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section id="table" index={7} title="Table">
        <Tabs defaultValue="pending">
          <TabsList variant="line" className="mb-4">
            <TabsTrigger value="pending">Pending (3)</TabsTrigger>
            <TabsTrigger value="approved">Approved</TabsTrigger>
            <TabsTrigger value="suspended">Suspended</TabsTrigger>
          </TabsList>
          <TabsContent value="pending">
            <div className="rounded-md border border-line-strong">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Store</TableHead>
                    <TableHead>District</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    ["Rangpur Weavers", "Rangpur", "6 Nov"],
                    ["Barind Orchards", "Rajshahi", "5 Nov"],
                    ["Sylhet Reed Works", "Sylhet", "2 Nov"],
                  ].map(([store, district, date]) => (
                    <TableRow key={store}>
                      <TableCell className="font-medium">{store}</TableCell>
                      <TableCell>{district}</TableCell>
                      <TableCell className="text-ink-soft">{date}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline">Pending</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          <TabsContent value="approved">
            <EmptyState
              icon={PackageOpen}
              title="No approved stores yet"
              description="Approved stores will be listed here once you review the pending applications."
            />
          </TabsContent>
          <TabsContent value="suspended">
            <EmptyState
              icon={ShieldCheck}
              title="Nothing suspended"
              description="Every store is in good standing."
            />
          </TabsContent>
        </Tabs>
        <p className="mt-4 text-sm text-ink-soft">
          Order total formatting: {formatBDT(4800)} &middot; {formatBDT(125000)} &middot; {formatBDT(659.5)}
        </p>
      </Section>

      <Section id="feedback" index={8} title="Toasts, drawer, stepper">
        <div className="space-y-8">
          <ToastDemo />
          <StepperDemo />
          <CartDrawerDemo />
        </div>
      </Section>

      <Section id="states" index={9} title="Loading and empty states">
        <div className="space-y-10">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4" aria-hidden>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-square w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
          <EmptyState
            icon={PackageOpen}
            title="Your cart is empty"
            description="Browse handicrafts, GI products and fresh farm goods from vendors across Bangladesh."
            action={<Button>Start shopping</Button>}
          />
          <EmptyState
            icon={Clock}
            title="Your store is under review"
            description="We check every application by hand, usually within two working days. You can add products as soon as the store is approved."
            action={<Button variant="outline">Edit application</Button>}
          />
        </div>
      </Section>

      <Section id="timeline" index={10} title="Order timeline">
        <div className="grid gap-10 md:grid-cols-2">
          <OrderTimeline
            status="shipped"
            timestamps={{
              pending: "2026-11-06T10:15:00+06:00",
              confirmed: "2026-11-06T14:40:00+06:00",
              shipped: "2026-11-07T09:05:00+06:00",
            }}
          />
          <OrderTimeline status="cancelled" />
        </div>
      </Section>
    </main>
  );
}
