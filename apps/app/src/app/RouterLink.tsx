import type { NavLinkProps } from "@study/ui";
import { Link } from "@tanstack/react-router";

/** Адаптер посилання TanStack Router для навігації з @study/ui. */
export function RouterLink({ to, children, ...rest }: NavLinkProps) {
  return (
    <Link to={to} {...rest}>
      {children}
    </Link>
  );
}
