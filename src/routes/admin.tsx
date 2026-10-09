import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { loadCatalog, resolveImage } from "@/data/products";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin — Vice" },
      { name: "description", content: "Vice store admin: manage designs, bundles and orders." },
      { property: "og:title", content: "Admin — Vice" },
      { property: "og:description", content: "Vice store admin dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const input = "h-11 w-full border border-border bg-background px-3 text-sm outline-none focus:border-primary";
const label = "nav-link mb-1 block";

function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setIsAdmin(null); return; }
    supabase.rpc("has_role", { _user_id: session.user.id, _role: "admin" }).then(({ data }) => setIsAdmin(!!data));
  }, [session]);

  if (!ready) return <Shell><p className="text-sm text-muted-foreground">Loading…</p></Shell>;
  if (!session) return <Shell><Login /></Shell>;
  if (isAdmin === null) return <Shell><p className="text-sm text-muted-foreground">Checking access…</p></Shell>;
  if (!isAdmin) return (
    <Shell>
      <p className="text-sm">This account ({session.user.email}) is not the store admin.</p>
      <button className="btn btn-ghost mt-4" onClick={() => supabase.auth.signOut()}>Sign out</button>
    </Shell>
  );
  return <Dashboard email={session.user.email ?? ""} />;
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-5 py-20">
      <h1 className="mb-8 font-display text-4xl font-semibold uppercase">Admin</h1>
      {children}
    </div>
  );
}

function Login() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg("");
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      if (error) setMsg(error.message);
      else if (!data.session) setMsg("Check your email and tap the confirmation link, then sign in here.");
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="glass space-y-4 border border-border p-6">
      <div><label className={label}>Email</label><input className={input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div><label className={label}>Password</label><input className={input} type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
      {msg && <p className="text-sm text-primary">{msg}</p>}
      <button disabled={busy} className="btn btn-primary w-full">{mode === "in" ? "Sign in" : "Create admin account"}</button>
      <button type="button" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }} className="nav-link w-full text-center hover:text-foreground">
        {mode === "in" ? "First time? Create the admin account" : "Already have an account? Sign in"}
      </button>
    </form>
  );
}

type ProductRow = {
  id: string; name: string; price: number; images: string[]; colors: { name: string; hex: string }[]; sizes: string[];
  category: string; type: string; drop_name: string | null; in_stock: boolean; coming_soon: boolean; badge: string | null; sort: number;
};
type BundleRow = { id: string; name: string; product_ids: string[]; price: number; sort: number };
type OrderRow = { id: string; order_code: string; name: string; phone: string; governorate: string; address: string; notes: string | null; items: unknown; total: number; status: string; created_at: string };

function Dashboard({ email }: { email: string }) {
  const [tab, setTab] = useState<"products" | "bundles" | "orders">("orders");
  const [rk, setRk] = useState(0);
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-semibold uppercase">Admin</h1>
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground">{email}</span>
          <button className="btn btn-primary h-9" onClick={async () => { await loadCatalog(true); setRk((k) => k + 1); }}>↻ Refresh</button>
          <button className="btn btn-ghost h-9" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </div>
      <div className="mb-8 flex gap-2 border-b border-border">
        {(["orders", "products", "bundles"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`nav-link -mb-px border-b-2 px-4 py-3 ${tab === t ? "border-primary text-foreground" : "border-transparent"}`}>{t === "products" ? "Designs" : t}</button>
        ))}
      </div>
      {tab === "products" && <ProductsTab key={rk} />}
      {tab === "bundles" && <BundlesTab key={rk} />}
      {tab === "orders" && <OrdersTab key={rk} />}
    </div>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `item-${Date.now()}`;

function ProductsTab() {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const load = async () => {
    const { data } = await supabase.from("products").select("*").order("sort").order("created_at");
    setRows((data ?? []) as unknown as ProductRow[]);
  };
  useEffect(() => { load(); }, []);
  const after = async () => { await load(); await loadCatalog(true); };

  const toggle = async (p: ProductRow) => { await supabase.from("products").update({ in_stock: !p.in_stock }).eq("id", p.id); after(); };
  const remove = async (p: ProductRow) => { if (!confirm(`Remove ${p.name}?`)) return; await supabase.from("products").delete().eq("id", p.id); after(); };

  if (editing) return <ProductForm initial={editing} onDone={() => { setEditing(null); after(); }} />;
  return (
    <div>
      <button className="btn btn-primary mb-6" onClick={() => setEditing({ id: "", name: "", price: 0, images: [], colors: [{ name: "Black", hex: "#0d0d0d" }], sizes: ["S", "M", "L", "XL", "XXL"], category: "tee", type: "single", drop_name: null, in_stock: true, coming_soon: false, badge: null, sort: rows.length + 1 })}>+ Add design</button>
      <div className="grid gap-3">
        {rows.map((p) => (
          <div key={p.id} className="glass flex items-center gap-4 border border-border p-3">
            <img src={resolveImage(p.images[0] ?? "")} alt="" className="h-16 w-14 shrink-0 object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium uppercase">{p.name}</p>
              <p className="text-xs text-muted-foreground">${p.price} · {p.category} · {p.type}{p.drop_name ? ` (${p.drop_name})` : ""}</p>
            </div>
            <button onClick={() => toggle(p)} className={`btn h-9 px-3 text-[10px] ${p.in_stock ? "btn-ghost" : "btn-primary"}`}>{p.in_stock ? "In stock" : "Sold out"}</button>
            <button onClick={() => setEditing(p)} className="btn btn-ghost h-9 px-3 text-[10px]">Edit</button>
            <button onClick={() => remove(p)} className="btn btn-ghost h-9 px-3 text-[10px]">Remove</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductForm({ initial, onDone }: { initial: ProductRow; onDone: () => void }) {
  const isNew = !initial.id;
  const [p, setP] = useState(initial);
  const [colorsText, setColorsText] = useState(initial.colors.map((c) => `${c.name}:${c.hex}`).join(", "));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = <K extends keyof ProductRow>(k: K, v: ProductRow[K]) => setP((x) => ({ ...x, [k]: v }));

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setErr("");
    const urls: string[] = [];
    for (const f of Array.from(files)) {
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${f.name.split(".").pop()}`;
      const up = await supabase.storage.from("product-images").upload(path, f, { contentType: f.type });
      if (up.error) { setErr(up.error.message); continue; }
      const { data } = await supabase.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (data?.signedUrl) urls.push(data.signedUrl);
    }
    setP((x) => ({ ...x, images: [...x.images, ...urls] }));
    setBusy(false);
  };

  const save = async () => {
    if (!p.name.trim()) return setErr("Enter a name");
    setBusy(true); setErr("");
    const colors = colorsText.split(",").map((s) => s.trim()).filter(Boolean).map((s) => { const [name, hex] = s.split(":"); return { name: (name ?? "").trim(), hex: (hex ?? "#000000").trim() }; });
    const row = { ...p, id: isNew ? slug(p.name) : p.id, colors, price: Number(p.price), drop_name: p.type === "drop" ? p.drop_name || "Night Shift" : null, badge: p.badge || null };
    const { error } = isNew ? await supabase.from("products").insert(row) : await supabase.from("products").update(row).eq("id", p.id);
    setBusy(false);
    if (error) return setErr(error.message);
    onDone();
  };

  return (
    <div className="glass max-w-2xl space-y-4 border border-border p-6">
      <h2 className="font-display text-2xl font-semibold uppercase">{isNew ? "New design" : "Edit design"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={label}>Name</label><input className={input} value={p.name} onChange={(e) => set("name", e.target.value)} /></div>
        <div><label className={label}>Price (USD)</label><input className={input} type="number" min={0} value={p.price} onChange={(e) => set("price", Number(e.target.value))} /></div>
        <div><label className={label}>Category</label>
          <select className={input} value={p.category} onChange={(e) => set("category", e.target.value)}>
            <option value="tee">T-shirt</option><option value="hoodie">Hoodie</option><option value="cap">Cap</option><option value="accessory">Accessory</option>
          </select></div>
        <div><label className={label}>Type</label>
          <select className={input} value={p.type} onChange={(e) => set("type", e.target.value)}>
            <option value="single">Single</option><option value="drop">Drop</option>
          </select></div>
        {p.type === "drop" && <div><label className={label}>Drop name</label><input className={input} value={p.drop_name ?? ""} onChange={(e) => set("drop_name", e.target.value)} /></div>}
        <div><label className={label}>Badge (optional)</label><input className={input} value={p.badge ?? ""} placeholder="New" onChange={(e) => set("badge", e.target.value)} /></div>
        <div className="sm:col-span-2"><label className={label}>Sizes (comma separated)</label><input className={input} value={p.sizes.join(", ")} onChange={(e) => set("sizes", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} /></div>
        <div className="sm:col-span-2"><label className={label}>Colors (Name:#hex, comma separated)</label><input className={input} value={colorsText} onChange={(e) => setColorsText(e.target.value)} /></div>
      </div>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={p.in_stock} onChange={(e) => set("in_stock", e.target.checked)} /> In stock</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={p.coming_soon} onChange={(e) => set("coming_soon", e.target.checked)} /> Coming soon</label>
      </div>
      <div>
        <label className={label}>Photos</label>
        <div className="flex flex-wrap gap-2">
          {p.images.map((src, i) => (
            <div key={src + i} className="relative">
              <img src={resolveImage(src)} alt="" className="h-24 w-20 object-cover" />
              <button type="button" onClick={() => set("images", p.images.filter((_, j) => j !== i))} className="absolute right-0 top-0 bg-primary px-1.5 text-xs text-primary-foreground">×</button>
            </div>
          ))}
        </div>
        <input type="file" accept="image/*" multiple className="mt-3 text-sm" onChange={(e) => upload(e.target.files)} />
      </div>
      {err && <p className="text-sm text-primary">{err}</p>}
      <div className="flex gap-3">
        <button disabled={busy} onClick={save} className="btn btn-primary">{busy ? "Saving…" : "Save changes"}</button>
        <button onClick={onDone} className="btn btn-ghost">Cancel</button>
      </div>
    </div>
  );
}

function BundlesTab() {
  const [rows, setRows] = useState<BundleRow[]>([]);
  const [prods, setProds] = useState<{ id: string; name: string }[]>([]);
  const [editing, setEditing] = useState<BundleRow | null>(null);
  const [err, setErr] = useState("");
  const load = async () => {
    const [b, p] = await Promise.all([supabase.from("bundles").select("*").order("sort"), supabase.from("products").select("id,name").order("sort")]);
    setRows((b.data ?? []) as BundleRow[]); setProds(p.data ?? []);
  };
  useEffect(() => { load(); }, []);
  const after = async () => { await load(); await loadCatalog(true); };

  const save = async () => {
    if (!editing) return;
    if (!editing.name.trim() || editing.product_ids.length < 2) return setErr("Give it a name and pick at least 2 pieces");
    const isNew = !editing.id;
    const row = { ...editing, id: isNew ? slug(editing.name) : editing.id, price: Number(editing.price) };
    const { error } = isNew ? await supabase.from("bundles").insert(row) : await supabase.from("bundles").update(row).eq("id", editing.id);
    if (error) return setErr(error.message);
    setEditing(null); setErr(""); after();
  };
  const remove = async (b: BundleRow) => { if (!confirm(`Remove ${b.name}?`)) return; await supabase.from("bundles").delete().eq("id", b.id); after(); };

  if (editing) return (
    <div className="glass max-w-2xl space-y-4 border border-border p-6">
      <h2 className="font-display text-2xl font-semibold uppercase">{editing.id ? "Edit bundle" : "New bundle"}</h2>
      <div><label className={label}>Name</label><input className={input} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
      <div><label className={label}>Bundle price (USD)</label><input className={input} type="number" min={0} value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} /></div>
      <div>
        <label className={label}>Pieces</label>
        <div className="grid gap-2 sm:grid-cols-2">
          {prods.map((p) => (
            <label key={p.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={editing.product_ids.includes(p.id)} onChange={(e) => setEditing({ ...editing, product_ids: e.target.checked ? [...editing.product_ids, p.id] : editing.product_ids.filter((x) => x !== p.id) })} />
              {p.name}
            </label>
          ))}
        </div>
      </div>
      {err && <p className="text-sm text-primary">{err}</p>}
      <div className="flex gap-3"><button onClick={save} className="btn btn-primary">Save</button><button onClick={() => { setEditing(null); setErr(""); }} className="btn btn-ghost">Cancel</button></div>
    </div>
  );
  return (
    <div>
      <button className="btn btn-primary mb-6" onClick={() => setEditing({ id: "", name: "", product_ids: [], price: 0, sort: rows.length + 1 })}>+ Add bundle</button>
      <div className="grid gap-3">
        {rows.map((b) => (
          <div key={b.id} className="glass flex items-center gap-4 border border-border p-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium uppercase">{b.name} · ${b.price}</p>
              <p className="truncate text-xs text-muted-foreground">{b.product_ids.map((id) => prods.find((p) => p.id === id)?.name ?? id).join(" + ")}</p>
            </div>
            <button onClick={() => setEditing(b)} className="btn btn-ghost h-9 px-3 text-[10px]">Edit</button>
            <button onClick={() => remove(b)} className="btn btn-ghost h-9 px-3 text-[10px]">Remove</button>
          </div>
        ))}
      </div>
    </div>
  );
}

const STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered"];

function OrdersTab() {
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [filter, setFilter] = useState("All");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [updated, setUpdated] = useState("");
  const [savedId, setSavedId] = useState("");
  const load = async () => {
    setBusy(true);
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as OrderRow[]);
    setUpdated(new Date().toLocaleTimeString());
    setBusy(false);
  };
  useEffect(() => { load(); }, []);
  const norm = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  const saveStatus = async (o: OrderRow) => {
    const status = drafts[o.id];
    if (!status) return;
    const { error } = await supabase.from("orders").update({ status }).eq("id", o.id);
    if (error) return alert(error.message);
    setDrafts((d) => { const n = { ...d }; delete n[o.id]; return n; });
    setSavedId(o.id); setTimeout(() => setSavedId(""), 2000);
    load();
  };
  const shown = filter === "All" ? rows : rows.filter((o) => norm(o.status) === filter);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {["All", ...STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`btn h-9 px-3 text-[10px] ${filter === s ? "btn-primary" : "btn-ghost"}`}>
            {s} ({s === "All" ? rows.length : rows.filter((o) => norm(o.status) === s).length})
          </button>
        ))}
        <button onClick={load} disabled={busy} className="btn btn-primary h-9 px-3 text-[10px]">{busy ? "Refreshing…" : "↻ Refresh orders"}</button>
        {updated && <span className="text-xs text-muted-foreground">Last checked {updated}</span>}
      </div>
      {shown.length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
      <div className="grid gap-3">
        {shown.map((o) => {
          const items = Array.isArray(o.items) ? (o.items as { kind: string; qty: number; unitPrice: number; pieces: { name: string; size: string; color: string }[] }[]) : [];
          const current = drafts[o.id] ?? norm(o.status);
          const dirty = drafts[o.id] && drafts[o.id] !== norm(o.status);
          return (
            <div key={o.id} className="glass border border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-semibold">{o.order_code} · ${o.total}</p>
                  <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2">
                <select value={current} onChange={(e) => setDrafts((d) => ({ ...d, [o.id]: e.target.value }))} className="h-9 border border-border bg-background px-2 text-sm">
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                {dirty && <button onClick={() => saveStatus(o)} className="btn btn-primary h-9 px-3 text-[10px]">Save</button>}
                {savedId === o.id && <span className="text-xs text-primary">Saved ✓</span>}
                </div>
              </div>
              <div className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
                <p><span className="text-muted-foreground">Name:</span> {o.name}</p>
                <p><span className="text-muted-foreground">Phone:</span> <a className="underline" href={`https://wa.me/${o.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">{o.phone}</a></p>
                <p><span className="text-muted-foreground">Governorate:</span> {o.governorate}</p>
                <p><span className="text-muted-foreground">Address:</span> {o.address}</p>
                {o.notes && <p className="sm:col-span-2"><span className="text-muted-foreground">Notes:</span> {o.notes}</p>}
              </div>
              <ul className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
                {items.map((it, i) => (
                  <li key={i}>{it.qty} × {it.pieces.map((pc) => `${pc.name} (${[pc.color, pc.size].filter(Boolean).join(", ")})`).join(" + ")} — ${it.unitPrice * it.qty}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
