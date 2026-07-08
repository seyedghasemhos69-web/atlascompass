// Shared layout primitive: constrains content width and applies consistent
// horizontal padding. Used by every homepage section so spacing stays
// consistent as new sections/pages are added.
export function Container({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`mx-auto w-full max-w-6xl px-6 sm:px-8 ${className}`}>{children}</div>;
}
