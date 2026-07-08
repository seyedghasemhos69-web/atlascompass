// TODO(architecture): once About/Privacy/Terms/Contact pages exist, replace
// these placeholder "#" anchors with real next/link routes. Also consider
// hoisting Footer into app/layout.tsx once more than one real page exists,
// so it renders site-wide instead of being homepage-only.
const footerLinks = ["About", "Privacy", "Terms", "Contact"] as const;

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between sm:px-8">
        <p>© {new Date().getFullYear()} Atlas. All rights reserved.</p>
        <nav aria-label="Footer">
          <ul className="flex items-center gap-6">
            {footerLinks.map((label) => (
              <li key={label}>
                <a href="#" className="hover:text-foreground">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
