"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import CommandPalette from "./CommandPalette";

const NAV: Array<{
  section: string;
  items: Array<{ label: string; href: string }>;
}> = [
  {
    section: "EDITORIAL",
    items: [
      { label: "Today's Work",   href: "/admin/editorial"              },
    ],
  },
  {
    section: "DATA",
    items: [
      { label: "Hospitals",         href: "/admin/hospitals"               },
      { label: "Departments",       href: "/admin/departments"             },
      { label: "Doctors",           href: "/admin/doctors"                 },
      { label: "Facilities",        href: "/admin/facilities"              },
      { label: "Guides",            href: "/admin/guides"                  },
      { label: "OPD Schedules",     href: "/admin/opd-schedules"           },
      { label: "Reg. Guidance",     href: "/admin/registration-guidance"   },
      { label: "Medical Knowledge", href: "/admin/medical-knowledge"       },
    ],
  },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [cmdOpen, setCmdOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCmdOpen(open => !open);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function isActive(href: string) {
    if (href === "/admin/editorial") {
      return pathname === href || pathname.startsWith("/admin/editorial/");
    }
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f9fafb" }}>
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside style={{
        width: 216,
        flexShrink: 0,
        background: "#0f172a",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        top: 0, left: 0,
        height: "100vh",
        overflowY: "auto",
        zIndex: 40,
      }}>
        {/* Wordmark */}
        <div style={{
          padding: "18px 16px 14px",
          borderBottom: "1px solid #1e293b",
          display: "flex", alignItems: "baseline", gap: 7,
        }}>
          <span style={{ fontWeight: 800, fontSize: 15, color: "#f8fafc", letterSpacing: "-0.01em" }}>
            ATLAS
          </span>
          <span style={{
            fontSize: 9, fontWeight: 600, letterSpacing: "0.1em",
            color: "#475569", textTransform: "uppercase",
          }}>
            Editorial
          </span>
        </div>

        {/* Command palette trigger */}
        <div style={{ padding: "10px 12px 6px" }}>
          <button
            onClick={() => setCmdOpen(true)}
            title="Search (⌘K)"
            style={{
              width: "100%",
              display: "flex", alignItems: "center", gap: 8,
              background: "#1e293b",
              border: "1px solid #334155",
              borderRadius: 7,
              padding: "7px 10px",
              cursor: "pointer",
              color: "#64748b",
              fontSize: 12,
              textAlign: "left",
              transition: "border-color 0.1s",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <circle cx="6.5" cy="6.5" r="5" stroke="#64748b" strokeWidth="1.5" />
              <path d="M10.5 10.5L14 14" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span style={{ flex: 1 }}>Search…</span>
            <kbd style={{
              fontSize: 10, color: "#334155",
              background: "#0f172a", border: "1px solid #1e293b",
              borderRadius: 3, padding: "1px 5px",
              fontFamily: "ui-monospace, monospace",
            }}>
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: "6px 8px 8px" }}>
          {NAV.map(group => (
            <div key={group.section} style={{ marginBottom: 18 }}>
              <div style={{
                fontSize: 10, fontWeight: 700, letterSpacing: "0.08em",
                color: "#334155", padding: "4px 8px 3px",
                textTransform: "uppercase",
              }}>
                {group.section}
              </div>
              {group.items.map(item => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    style={{
                      display: "block",
                      padding: "6px 10px",
                      borderRadius: 5,
                      fontSize: 13,
                      fontWeight: active ? 600 : 400,
                      color: active ? "#e2e8f0" : "#94a3b8",
                      background: active ? "#1e3a5f" : "transparent",
                      textDecoration: "none",
                      marginBottom: 1,
                      transition: "background 0.1s, color 0.1s",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {active && (
                      <span style={{
                        display: "inline-block",
                        width: 4, height: 4, borderRadius: "50%",
                        background: "#3b82f6",
                        marginRight: 8, marginBottom: 1,
                        verticalAlign: "middle",
                      }} />
                    )}
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div style={{
          padding: "10px 16px 14px",
          borderTop: "1px solid #1e293b",
          fontSize: 10, color: "#334155",
          letterSpacing: "0.04em",
        }}>
          Atlas Healthcare Platform
        </div>
      </aside>

      {/* ── Main content ────────────────────────────────────────────────── */}
      <div style={{ flex: 1, marginLeft: 216, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        {children}
      </div>

      {/* ── Command Palette ─────────────────────────────────────────────── */}
      {cmdOpen && <CommandPalette onClose={() => setCmdOpen(false)} />}
    </div>
  );
}
