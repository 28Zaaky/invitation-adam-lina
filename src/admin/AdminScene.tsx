import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Divider, Monogram } from "../components/Ornaments";
import { RevealProvider } from "../components/PageReveal";
import { coupleNames } from "../lib/format";
import { ApiError, call, rsvpIsLive } from "../lib/rsvp";

type Family = { id: number; name: string; createdAt: string; members: string[] };

const KEY = "rsvp-admin-token";
const store = {
  get: () => {
    try {
      return sessionStorage.getItem(KEY) ?? "";
    } catch {
      return "";
    }
  },
  set: (v: string) => {
    try {
      if (v) sessionStorage.setItem(KEY, v);
      else sessionStorage.removeItem(KEY);
    } catch {
      /* navigation privée : la session dure le temps de la page */
    }
  },
};

const dateFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const fmt = (iso: string) => dateFmt.format(new Date(iso));
const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

/** Espace des mariés : toutes les confirmations, par famille et par invité. */
export function AdminScene() {
  const [token, setToken] = useState(store.get);
  const logout = useCallback(() => {
    store.set("");
    setToken("");
  }, []);

  return (
    <RevealProvider value={{ play: true, instant: true }}>
      <div className="admin fixed inset-0 overflow-y-auto">
        {token ? (
          <Dashboard token={token} onLogout={logout} />
        ) : (
          <Login
            onLogin={(t) => {
              store.set(t);
              setToken(t);
            }}
          />
        )}
      </div>
    </RevealProvider>
  );
}

/* ── Connexion ────────────────────────────────────────────────────────── */
function Login({ onLogin }: { onLogin: (token: string) => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { token } = await call<{ token: string }>("login", { body: { password } });
      onLogin(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Serveur injoignable.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-full items-center justify-center p-4">
      <form onSubmit={submit} className="admin-card w-full max-w-[380px] px-7 py-9 text-center">
        <Monogram size="72px" />
        <h1 className="m-0 mt-3 font-script text-[2.3rem] font-normal leading-tight text-[var(--color-khaki-deep)]">{coupleNames}</h1>
        <p className="t-caps m-0 mt-1 text-[0.7rem] text-[var(--page-muted)]">Espace des mariés</p>
        <Divider className="mx-auto mt-4 w-32 text-[var(--color-gold)]" />
        {!rsvpIsLive() && <p className="rsvp-note mt-5">Aucune adresse d'API configurée dans wedding.ts.</p>}
        <div className="field mt-6 text-left">
          <label htmlFor="admin-password">Mot de passe</label>
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && (
          <p className="m-0 mt-3 text-[0.92rem] italic text-[#8a3b2e]" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn-ink mt-6 w-full" disabled={busy}>
          {busy ? "Connexion…" : "Entrer"}
        </button>
      </form>
    </main>
  );
}

/* ── Tableau de bord ──────────────────────────────────────────────────── */
function Dashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [families, setFamilies] = useState<Family[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"families" | "guests">("families");

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await call<{ families: Family[] }>("list", { token });
      setFamilies(data.families);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onLogout();
      setError(err instanceof ApiError ? err.message : "Serveur injoignable.");
    }
  }, [token, onLogout]);

  useEffect(() => {
    load();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [load]);

  const remove = async (id: number) => {
    try {
      await call("delete", { token, body: { id } });
      setFamilies((f) => f?.filter((x) => x.id !== id) ?? null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onLogout();
      setError(err instanceof ApiError ? err.message : "Suppression impossible.");
    }
  };

  const list = families ?? [];
  const guestsTotal = list.reduce((n, f) => n + f.members.length, 0);
  /** Familles ayant répondu plusieurs fois (même nom) : à vérifier. */
  const doubles = useMemo(() => {
    const seen = new Map<string, number>();
    list.forEach((f) => seen.set(norm(f.name), (seen.get(norm(f.name)) ?? 0) + 1));
    return new Set([...seen].filter(([, n]) => n > 1).map(([k]) => k));
  }, [list]);

  const q = norm(query);
  const shown = q ? list.filter((f) => norm(f.name).includes(q) || f.members.some((m) => norm(m).includes(q))) : list;
  const guests = shown
    .flatMap((f) => f.members.map((m) => ({ name: m, family: f.name, at: f.createdAt })))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));

  return (
    <main className="mx-auto w-full max-w-[1100px] px-4 pb-16 pt-6 sm:px-8 sm:pt-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="t-caps m-0 text-[0.7rem] text-[var(--page-muted)]">Espace des mariés</p>
          <h1 className="m-0 font-script text-[clamp(2rem,6vw,2.8rem)] font-normal leading-tight text-[var(--color-khaki-deep)]">
            {coupleNames}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="admin-btn" onClick={load}>
            Actualiser
          </button>
          <button type="button" className="admin-btn" onClick={() => exportCsv(list)} disabled={!list.length}>
            Exporter (Excel)
          </button>
          <button type="button" className="admin-btn" onClick={onLogout}>
            Déconnexion
          </button>
        </div>
      </header>

      <section className="mt-6 grid grid-cols-3 gap-3" aria-label="Résumé">
        <Stat label="Familles" value={families ? String(list.length) : "…"} />
        <Stat label="Personnes" value={families ? String(guestsTotal) : "…"} />
        <Stat label="Dernière réponse" value={list[0] ? fmt(list[0].createdAt) : "—"} small />
      </section>

      {error && (
        <p className="rsvp-note mt-4" role="alert">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="admin-tabs" role="tablist" aria-label="Affichage">
          {(
            [
              ["families", "Par famille"],
              ["guests", "Tous les invités"],
            ] as const
          ).map(([v, label]) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}>
              {label}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="admin-search min-w-0 flex-1"
          placeholder="Rechercher une famille ou un invité"
          aria-label="Rechercher une famille ou un invité"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {families && !list.length && <p className="mt-10 text-center italic text-[var(--page-muted)]">Aucune confirmation pour le moment.</p>}
      {families && list.length > 0 && !shown.length && (
        <p className="mt-10 text-center italic text-[var(--page-muted)]">Aucun résultat pour « {query} ».</p>
      )}

      {view === "families" ? (
        <ul className="m-0 mt-5 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((f) => (
            <FamilyCard key={f.id} family={f} double={doubles.has(norm(f.name))} onDelete={() => remove(f.id)} />
          ))}
        </ul>
      ) : (
        guests.length > 0 && (
          <div className="admin-card mt-5 overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Invité</th>
                  <th scope="col">Famille</th>
                  <th scope="col">Réponse</th>
                </tr>
              </thead>
              <tbody>
                {guests.map((g, i) => (
                  <tr key={`${g.family}-${g.name}-${i}`}>
                    <td className="lining-nums text-[var(--page-muted)]">{i + 1}</td>
                    <td>{g.name}</td>
                    <td>{g.family}</td>
                    <td className="whitespace-nowrap text-[var(--page-muted)]">{fmt(g.at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </main>
  );
}

function Stat({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="admin-card px-3 py-4 text-center sm:px-5">
      <p className="t-caps m-0 text-[0.62rem] text-[var(--color-gold-deep)] sm:text-[0.7rem]">{label}</p>
      <p
        className={`m-0 mt-1 font-display font-medium leading-tight text-[var(--color-khaki-deep)] lining-nums ${small ? "text-[0.95rem] sm:text-[1.15rem]" : "text-[2rem] sm:text-[2.6rem]"}`}
      >
        {value}
      </p>
    </div>
  );
}

function FamilyCard({ family, double, onDelete }: { family: Family; double: boolean; onDelete: () => void }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <li className="admin-card flex flex-col px-5 py-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="m-0 font-display text-[1.45rem] font-semibold leading-tight">Famille {family.name}</h2>
        <span className="admin-count lining-nums" aria-label={`${family.members.length} personnes`}>
          {family.members.length}
        </span>
      </div>
      <p className="m-0 mt-1 text-[0.85rem] italic text-[var(--page-muted)]">Réponse du {fmt(family.createdAt)}</p>
      {double && <p className="m-0 mt-2 text-[0.82rem] text-[#8a5a1e]">Cette famille a répondu plusieurs fois : à vérifier.</p>}
      <ol className="m-0 mt-3 grid gap-1 border-t border-[var(--color-gold)]/40 p-0 pt-3 pl-5 text-[1.02rem]">
        {family.members.map((m, i) => (
          <li key={i}>{m}</li>
        ))}
      </ol>
      <div className="mt-auto flex justify-end gap-3 pt-4 text-[0.8rem]">
        {confirm ? (
          <>
            <span className="self-center italic text-[var(--page-muted)]">Supprimer cette réponse ?</span>
            <button type="button" className="admin-link text-[#8a3b2e]" onClick={onDelete}>
              Oui
            </button>
            <button type="button" className="admin-link" onClick={() => setConfirm(false)}>
              Non
            </button>
          </>
        ) : (
          <button type="button" className="admin-link" onClick={() => setConfirm(true)}>
            Supprimer
          </button>
        )}
      </div>
    </li>
  );
}

/** Une ligne par invité, lisible directement dans Excel (séparateur « ; », accents conservés). */
function exportCsv(families: Family[]) {
  const cell = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = [["Famille", "Invité", "Personnes dans la famille", "Date de réponse"]];
  families.forEach((f) => f.members.forEach((m) => rows.push([f.name, m, String(f.members.length), fmt(f.createdAt)])));
  const csv = "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = "confirmations-mariage.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
