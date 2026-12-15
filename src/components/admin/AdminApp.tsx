"use client";

import { useCallback, useEffect, useId, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import type { Lang } from "@/lib/site";
import { supabase } from "@/lib/supabase-browser";
import { ADMIN_TEXT, type AdminText } from "./admin-text";

// Owner's admin page: log in (Supabase Auth), then edit rates and product
// text/photos, feed values for the Feed Balancing tool, and ready formulas.
// Every write is checked by the database (only rows in public.admins may write).

type ProductRow = {
  id: string;
  sort: number;
  price: number;
  name_ur: string;
  name_en: string;
  purpose_ur: string;
  purpose_en: string;
  description_ur: string;
  description_en: string;
  photo: string | null;
};
type FeedRow = {
  id: string;
  sort: number;
  name_ur: string;
  name_en: string;
  forage: boolean;
  soon: boolean;
  active: boolean;
  dm: number;
  cp: number;
  tdn: number;
  ndf: number;
  price: number;
};
type FormulaRow = {
  id?: string;
  sort: number;
  name_ur: string;
  name_en: string;
  bw: number;
  milk: number;
  fat: number;
  rows: { id: string; kg: number }[];
};

const card = "rounded-[1.25rem] bg-white p-4 shadow-[0_4px_20px_-10px_rgba(17,28,45,0.2)] sm:p-5";
const field =
  "mt-1 h-11 w-full min-w-0 rounded-xl border border-st-outline-v bg-white px-3 font-semibold text-st-on focus:border-st-primary focus:outline-none focus:ring-2 focus:ring-st-primary";
const btn = "h-11 rounded-full px-5 font-bold disabled:opacity-50";

export function AdminApp({ lang }: { lang: Lang }) {
  const t = ADMIN_TEXT[lang];
  const sb = supabase();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<"products" | "feeds" | "formulas">("products");

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!sb || !session) return setIsAdmin(null);
    sb.from("admins")
      .select("user_id")
      .eq("user_id", session.user.id)
      .then(({ data }) => setIsAdmin(Boolean(data && data.length)));
  }, [sb, session]);

  if (!sb) return <Notice text={t.noKeys} />;
  if (!ready) return null;
  if (!session) return <Login sb={sb} t={t} />;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="latin text-sm text-st-variant">{session.user.email}</p>
        <button type="button" onClick={() => sb.auth.signOut()} className={`${btn} border border-st-outline-v text-st-variant hover:bg-st-low`}>
          {t.logout}
        </button>
      </div>
      {isAdmin === false && <Notice text={t.notAdmin} />}
      {isAdmin && (
        <>
          <div className="flex gap-1 overflow-x-auto rounded-full bg-st-cont p-1 [scrollbar-width:none]">
            {(
              [
                ["products", t.tabProducts],
                ["feeds", t.tabFeeds],
                ["formulas", t.tabFormulas],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={tab === k}
                onClick={() => setTab(k)}
                className={`h-10 shrink-0 flex-1 rounded-full px-4 text-sm font-bold ${tab === k ? "bg-st-primary text-white" : "text-st-variant hover:bg-white"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-sm text-st-variant ur-tight">{t.live}</p>
          {tab === "products" && <Products sb={sb} t={t} />}
          {tab === "feeds" && <Feeds sb={sb} t={t} lang={lang} />}
          {tab === "formulas" && <Formulas sb={sb} t={t} lang={lang} />}
        </>
      )}
    </div>
  );
}

/* ---------- small pieces ---------- */

function Notice({ text }: { text: string }) {
  return <p className="rounded-2xl bg-st-secondary-fixed p-4 text-st-on ur-tight">{text}</p>;
}

function Field({ label, children }: { label: string; children: (id: string) => React.ReactNode }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-xs font-semibold text-st-variant ur-tight">
        {label}
      </label>
      {children(id)}
    </div>
  );
}

function Text({ label, value, onChange, latin, area }: { label: string; value: string; onChange: (v: string) => void; latin?: boolean; area?: boolean }) {
  return (
    <Field label={label}>
      {(id) =>
        area ? (
          <textarea id={id} value={value} rows={2} onChange={(e) => onChange(e.target.value)} className={`${field} h-auto py-2 font-normal ${latin ? "latin" : ""}`} />
        ) : (
          <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${field} ${latin ? "latin" : ""}`} />
        )
      }
    </Field>
  );
}

function Num({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(value ?? ""));
  useEffect(() => setText(String(value ?? "")), [value]);
  return (
    <Field label={label}>
      {(id) => (
        <input
          id={id}
          inputMode="decimal"
          value={text}
          onChange={(e) => {
            const v = e.target.value.replace(/[^0-9.]/g, "");
            setText(v);
            onChange(Number(v) || 0);
          }}
          className={`${field} latin`}
        />
      )}
    </Field>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm font-semibold text-st-on">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-[#00362a]" />
      <span className="ur-tight">{label}</span>
    </label>
  );
}

type SaveState = "idle" | "saving" | "saved" | "failed";
function SaveBar({ t, state, onSave, onRemove }: { t: AdminText; state: SaveState; onSave: () => void; onRemove?: () => void }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <button type="button" onClick={onSave} disabled={state === "saving"} className={`${btn} bg-st-primary text-white hover:bg-st-primary-c`}>
        {state === "saving" ? t.saving : t.save}
      </button>
      {state === "saved" && <span className="text-sm font-bold text-st-primary-c">✓ {t.saved}</span>}
      {state === "failed" && <span className="text-sm font-bold text-st-error">{t.failed}</span>}
      {onRemove && (
        <button
          type="button"
          onClick={() => window.confirm(t.confirmRemove) && onRemove()}
          className={`${btn} ms-auto border border-st-outline-v text-st-error hover:bg-[#ffdad6]`}
        >
          {t.remove}
        </button>
      )}
    </div>
  );
}

// Ask the site to rebuild its pages now, so a save shows at once. If this
// fails, the save still stands and the site catches up within a minute.
async function refreshSite() {
  try {
    const { data } = (await supabase()?.auth.getSession()) ?? { data: { session: null } };
    const token = data.session?.access_token;
    if (!token) return;
    await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
  } catch {
    // ignore: the one-minute refresh still applies
  }
}

function useSave() {
  const [state, setState] = useState<SaveState>("idle");
  const run = async (fn: () => PromiseLike<{ error: unknown }>) => {
    setState("saving");
    const { error } = await fn();
    if (!error) await refreshSite();
    setState(error ? "failed" : "saved");
    if (!error) window.setTimeout(() => setState("idle"), 2500);
    return !error;
  };
  return { state, run, dirty: () => setState("idle") };
}

function useTable<T>(sb: SupabaseClient, table: string) {
  const [rows, setRows] = useState<T[] | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    const { data, error } = await sb.from(table).select("*").order("sort");
    setError(Boolean(error));
    setRows((data as T[]) ?? []);
  }, [sb, table]);
  useEffect(() => {
    load();
  }, [load]);
  return { rows, error, reload: load };
}

/* ---------- login ---------- */

function Login({ sb, t }: { sb: SupabaseClient; t: AdminText }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState(false);
  return (
    <form
      className={`${card} mx-auto grid w-full max-w-sm gap-4`}
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
        setBusy(false);
        setFail(Boolean(error));
      }}
    >
      <Field label={t.email}>
        {(id) => <input id={id} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} latin`} />}
      </Field>
      <Field label={t.password}>
        {(id) => (
          <input id={id} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`${field} latin`} />
        )}
      </Field>
      {fail && <p className="text-sm font-bold text-st-error">{t.loginFail}</p>}
      <button type="submit" disabled={busy} className={`${btn} bg-st-primary text-white hover:bg-st-primary-c`}>
        {t.login}
      </button>
    </form>
  );
}

/* ---------- products ---------- */

function Products({ sb, t }: { sb: SupabaseClient; t: AdminText }) {
  const { rows, error } = useTable<ProductRow>(sb, "products");
  if (error) return <Notice text={t.noTables} />;
  if (!rows) return null;
  return (
    <div className="grid gap-4">
      {rows.map((r) => (
        <ProductEditor key={r.id} sb={sb} t={t} initial={r} />
      ))}
    </div>
  );
}

function ProductEditor({ sb, t, initial }: { sb: SupabaseClient; t: AdminText; initial: ProductRow }) {
  const [p, setP] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const save = useSave();
  const set = (patch: Partial<ProductRow>) => {
    setP({ ...p, ...patch });
    save.dirty();
  };

  async function upload(file: File) {
    setUploading(true);
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `products/${p.id}-${Date.now()}.${ext}`;
    const { error } = await sb.storage.from("images").upload(path, file, { contentType: file.type, upsert: false });
    setUploading(false);
    if (!error) set({ photo: sb.storage.from("images").getPublicUrl(path).data.publicUrl });
  }

  return (
    <section className={card}>
      <h2 className="text-lg font-extrabold text-st-on">
        {p.name_ur} · <span className="latin">{p.name_en}</span>
      </h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
        <div className="grid gap-3 sm:grid-cols-2">
          <Num label={t.price} value={p.price} onChange={(v) => set({ price: v })} />
          <div className="hidden sm:block" />
          <Text label={t.nameUr} value={p.name_ur} onChange={(v) => set({ name_ur: v })} />
          <Text label={t.nameEn} value={p.name_en} onChange={(v) => set({ name_en: v })} latin />
          <Text label={t.purposeUr} value={p.purpose_ur} onChange={(v) => set({ purpose_ur: v })} />
          <Text label={t.purposeEn} value={p.purpose_en} onChange={(v) => set({ purpose_en: v })} latin />
          <Text label={t.descUr} value={p.description_ur} onChange={(v) => set({ description_ur: v })} area />
          <Text label={t.descEn} value={p.description_en} onChange={(v) => set({ description_en: v })} area latin />
        </div>
        <div className="grid content-start justify-items-center gap-2 rounded-2xl bg-st-low p-3 sm:w-48">
          <p className="text-xs font-semibold text-st-variant">{t.photo}</p>
          {p.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.photo} alt="" className="h-40 w-auto object-contain" />
          ) : (
            <p className="grid h-40 place-items-center text-center text-xs text-st-variant">{t.noPhoto}</p>
          )}
          <label className={`${btn} grid w-full cursor-pointer place-items-center bg-st-secondary-c text-sm text-st-on hover:brightness-95`}>
            {uploading ? t.uploading : t.upload}
            <input type="file" accept="image/png,image/webp,image/jpeg" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          {p.photo && (
            <button type="button" onClick={() => set({ photo: null })} className="text-xs font-bold text-st-error underline">
              {t.clearPhoto}
            </button>
          )}
          <p className="text-center text-[11px] text-st-variant ur-tight">{t.photoTip}</p>
        </div>
      </div>
      <SaveBar
        t={t}
        state={save.state}
        onSave={() => {
          const { id, ...rest } = p;
          save.run(() => sb.from("products").update({ ...rest, updated_at: new Date().toISOString() }).eq("id", id));
        }}
      />
    </section>
  );
}

/* ---------- feeds ---------- */

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || `feed-${Date.now()}`;

function Feeds({ sb, t, lang }: { sb: SupabaseClient; t: AdminText; lang: Lang }) {
  const { rows, error, reload } = useTable<FeedRow>(sb, "feeds");
  const [added, setAdded] = useState<FeedRow[]>([]);
  if (error) return <Notice text={t.noTables} />;
  if (!rows) return null;
  const all = [...rows, ...added];
  return (
    <div className="grid gap-3">
      <p className="text-sm text-st-variant ur-tight">{t.feedHelp}</p>
      {all.map((r, i) => (
        <FeedEditor
          key={r.id || `new-${i}`}
          sb={sb}
          t={t}
          lang={lang}
          initial={r}
          isNew={i >= rows.length}
          onDone={() => {
            setAdded([]);
            reload();
          }}
        />
      ))}
      <button
        type="button"
        onClick={() =>
          setAdded([
            ...added,
            { id: "", sort: all.length + 1, name_ur: "", name_en: "", forage: false, soon: false, active: true, dm: 0, cp: 0, tdn: 0, ndf: 0, price: 0 },
          ])
        }
        className={`${btn} border-[1.5px] border-dashed border-st-outline text-st-on hover:bg-white`}
      >
        + {t.addFeed}
      </button>
    </div>
  );
}

function FeedEditor({
  sb,
  t,
  lang,
  initial,
  isNew,
  onDone,
}: {
  sb: SupabaseClient;
  t: AdminText;
  lang: Lang;
  initial: FeedRow;
  isNew: boolean;
  onDone: () => void;
}) {
  const [f, setF] = useState(initial);
  const save = useSave();
  const set = (patch: Partial<FeedRow>) => {
    setF({ ...f, ...patch });
    save.dirty();
  };
  return (
    <section className={card}>
      <h3 className="font-extrabold text-st-on">{(lang === "ur" ? f.name_ur : f.name_en) || f.name_en || f.name_ur || t.addFeed}</h3>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Text label={t.nameUr} value={f.name_ur} onChange={(v) => set({ name_ur: v })} />
        <Text label={t.nameEn} value={f.name_en} onChange={(v) => set({ name_en: v })} latin />
        <Num label={t.feedPrice} value={f.price} onChange={(v) => set({ price: v })} />
        <Num label="DM %" value={f.dm} onChange={(v) => set({ dm: v })} />
        <Num label="CP %" value={f.cp} onChange={(v) => set({ cp: v })} />
        <Num label="TDN %" value={f.tdn} onChange={(v) => set({ tdn: v })} />
        <Num label="NDF %" value={f.ndf} onChange={(v) => set({ ndf: v })} />
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <Check label={t.forage} checked={f.forage} onChange={(v) => set({ forage: v })} />
        <Check label={t.soon} checked={f.soon} onChange={(v) => set({ soon: v })} />
        <Check label={t.active} checked={f.active} onChange={(v) => set({ active: v })} />
      </div>
      <SaveBar
        t={t}
        state={save.state}
        onSave={async () => {
          const row = { ...f, id: f.id || slug(f.name_en || f.name_ur), updated_at: new Date().toISOString() };
          if (await save.run(() => sb.from("feeds").upsert(row))) {
            setF(row);
            if (isNew) onDone();
          }
        }}
        onRemove={
          isNew
            ? undefined
            : async () => {
                if (await save.run(() => sb.from("feeds").delete().eq("id", f.id))) onDone();
              }
        }
      />
    </section>
  );
}

/* ---------- formulas ---------- */

function Formulas({ sb, t, lang }: { sb: SupabaseClient; t: AdminText; lang: Lang }) {
  const formulas = useTable<FormulaRow>(sb, "formulas");
  const feeds = useTable<FeedRow>(sb, "feeds");
  const [added, setAdded] = useState<FormulaRow[]>([]);
  if (formulas.error || feeds.error) return <Notice text={t.noTables} />;
  if (!formulas.rows || !feeds.rows) return null;
  const all = [...formulas.rows, ...added];
  return (
    <div className="grid gap-3">
      {!all.length && <p className="text-st-variant">{t.empty}</p>}
      {all.map((f, i) => (
        <FormulaEditor
          key={f.id ?? `new-${i}`}
          sb={sb}
          t={t}
          lang={lang}
          feeds={feeds.rows!}
          initial={f}
          onDone={() => {
            setAdded([]);
            formulas.reload();
          }}
        />
      ))}
      <button
        type="button"
        onClick={() => setAdded([...added, { sort: all.length + 1, name_ur: "", name_en: "", bw: 550, milk: 20, fat: 4, rows: [] }])}
        className={`${btn} border-[1.5px] border-dashed border-st-outline text-st-on hover:bg-white`}
      >
        + {t.addFormula}
      </button>
    </div>
  );
}

function FormulaEditor({
  sb,
  t,
  lang,
  feeds,
  initial,
  onDone,
}: {
  sb: SupabaseClient;
  t: AdminText;
  lang: Lang;
  feeds: FeedRow[];
  initial: FormulaRow;
  onDone: () => void;
}) {
  const [f, setF] = useState(initial);
  const save = useSave();
  const set = (patch: Partial<FormulaRow>) => {
    setF({ ...f, ...patch });
    save.dirty();
  };
  const feedName = (r: FeedRow) => (lang === "ur" ? r.name_ur : r.name_en) || r.name_en || r.id;
  const free = feeds.filter((x) => !f.rows.some((r) => r.id === x.id));
  return (
    <section className={card}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Text label={t.nameUr} value={f.name_ur} onChange={(v) => set({ name_ur: v })} />
        <Text label={t.nameEn} value={f.name_en} onChange={(v) => set({ name_en: v })} latin />
        <Num label={t.bw} value={f.bw} onChange={(v) => set({ bw: v })} />
        <Num label={t.milk} value={f.milk} onChange={(v) => set({ milk: v })} />
        <Num label={t.fat} value={f.fat} onChange={(v) => set({ fat: v })} />
      </div>
      <ul className="mt-3 grid gap-2">
        {f.rows.map((r, i) => {
          const feed = feeds.find((x) => x.id === r.id);
          return (
            <li key={r.id} className="grid grid-cols-[1fr_7rem_auto] items-end gap-2 rounded-xl bg-st-low p-2">
              <span className="pb-2.5 font-bold text-st-on">{feed ? feedName(feed) : r.id}</span>
              <Num label={t.kg} value={r.kg} onChange={(v) => set({ rows: f.rows.map((x, j) => (j === i ? { ...x, kg: v } : x)) })} />
              <button
                type="button"
                aria-label={t.remove}
                onClick={() => set({ rows: f.rows.filter((_, j) => j !== i) })}
                className="mb-0.5 grid size-10 place-items-center rounded-full text-st-error hover:bg-white"
              >
                ✕
              </button>
            </li>
          );
        })}
      </ul>
      {free.length > 0 && (
        <Field label={t.addRow}>
          {(id) => (
            <select
              id={id}
              value=""
              onChange={(e) => e.target.value && set({ rows: [...f.rows, { id: e.target.value, kg: 0 }] })}
              className={field}
            >
              <option value="">…</option>
              {free.map((x) => (
                <option key={x.id} value={x.id}>
                  {feedName(x)}
                </option>
              ))}
            </select>
          )}
        </Field>
      )}
      <SaveBar
        t={t}
        state={save.state}
        onSave={async () => {
          const row = { ...f, updated_at: new Date().toISOString() };
          if (await save.run(() => sb.from("formulas").upsert(row))) onDone();
        }}
        onRemove={
          f.id
            ? async () => {
                if (await save.run(() => sb.from("formulas").delete().eq("id", f.id!))) onDone();
              }
            : undefined
        }
      />
    </section>
  );
}
