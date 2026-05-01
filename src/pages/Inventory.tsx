import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, AlertTriangle, Package, Wrench, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { inventory, tools } from "@/lib/mock-data";

export default function Inventory() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory</h1>
          <p className="text-sm text-muted-foreground">Anti-theft control center · every part tracked, every issue logged</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><ArrowDownToLine className="h-4 w-4 mr-2" />Restock</Button>
          <Button size="sm" className="bg-gradient-primary"><Plus className="h-4 w-4 mr-2" />Add part</Button>
        </div>
      </div>

      <Tabs defaultValue="stock">
        <TabsList>
          <TabsTrigger value="stock">Stock Overview</TabsTrigger>
          <TabsTrigger value="issue">Issue Parts</TabsTrigger>
          <TabsTrigger value="restock">Restock</TabsTrigger>
          <TabsTrigger value="tools">Tools Tracking</TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="mt-4 space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search by name or SKU…" className="pl-9" />
          </div>
          <Card>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                  <th className="p-3">Part</th>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Location</th>
                  <th className="p-3 text-right">Qty</th>
                  <th className="p-3 text-right">Min</th>
                  <th className="p-3 text-right">Price</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map(p => {
                  const low = p.qty < p.min;
                  return (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-muted/40">
                      <td className="p-3 font-medium flex items-center gap-2"><Package className="h-4 w-4 text-muted-foreground" />{p.name}</td>
                      <td className="p-3 font-mono text-xs text-muted-foreground">{p.sku}</td>
                      <td className="p-3 text-muted-foreground">{p.location}</td>
                      <td className="p-3 text-right font-bold">{p.qty}</td>
                      <td className="p-3 text-right text-muted-foreground">{p.min}</td>
                      <td className="p-3 text-right">KSh {p.price.toLocaleString()}</td>
                      <td className="p-3 text-right">
                        {low ? (
                          <Badge className="bg-destructive text-destructive-foreground"><AlertTriangle className="h-3 w-3 mr-1" />Low</Badge>
                        ) : (
                          <Badge variant="secondary">OK</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        <TabsContent value="issue" className="mt-4">
          <Card className="p-6 max-w-2xl space-y-4">
            <h3 className="font-semibold flex items-center gap-2"><ArrowUpFromLine className="h-4 w-4 text-primary" />Issue parts to a job</h3>
            <p className="text-sm text-muted-foreground">Parts can only leave the store when linked to an active Job Card.</p>
            <div className="grid gap-3 md:grid-cols-2">
              <div><label className="text-xs">Job Card #</label><Input placeholder="JOB-0444" /></div>
              <div><label className="text-xs">Requested by</label><Input placeholder="Mechanic name" /></div>
              <div className="md:col-span-2"><label className="text-xs">Part</label><Input placeholder="Search part…" /></div>
              <div><label className="text-xs">Qty</label><Input type="number" defaultValue={1} /></div>
              <div><label className="text-xs">Approved by</label><Input placeholder="Storekeeper name" /></div>
            </div>
            <div className="flex justify-end"><Button className="bg-gradient-primary">Issue & deduct stock</Button></div>
          </Card>
        </TabsContent>

        <TabsContent value="restock" className="mt-4">
          <Card className="p-6 max-w-2xl space-y-4">
            <h3 className="font-semibold flex items-center gap-2"><ArrowDownToLine className="h-4 w-4 text-primary" />Restock / Add stock</h3>
            <div className="grid gap-3 md:grid-cols-2">
              <div><label className="text-xs">Part name</label><Input placeholder="e.g. Brake Pads" /></div>
              <div><label className="text-xs">Supplier</label><Input placeholder="AutoSpares Ltd" /></div>
              <div><label className="text-xs">Qty</label><Input type="number" placeholder="20" /></div>
              <div><label className="text-xs">Unit cost</label><Input type="number" placeholder="2800" /></div>
            </div>
            <div className="flex justify-end"><Button className="bg-gradient-primary">Save restock</Button></div>
          </Card>
        </TabsContent>

        <TabsContent value="tools" className="mt-4">
          <Card>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                  <th className="p-3">Tool</th>
                  <th className="p-3">Holder</th>
                  <th className="p-3">Since</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {tools.map(t => (
                  <tr key={t.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="p-3 font-medium flex items-center gap-2"><Wrench className="h-4 w-4 text-muted-foreground" />{t.name}</td>
                    <td className="p-3">{t.holder}</td>
                    <td className="p-3 text-muted-foreground">{t.since}</td>
                    <td className="p-3 text-right">
                      {t.status === "missing" ? (
                        <Badge className="bg-destructive text-destructive-foreground">Missing</Badge>
                      ) : t.status === "in-use" ? (
                        <Badge className="bg-status-repair text-primary-foreground">In use</Badge>
                      ) : (
                        <Badge variant="secondary">Available</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
