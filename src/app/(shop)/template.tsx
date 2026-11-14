import { ViewTransition } from "react";

/*
 * A template remounts on every route change (not on filter or search-param changes),
 * so each new page fades the old one out and rises in. Styles: ".page" in globals.css.
 * Browsers without the View Transitions API simply switch pages instantly.
 * No wrapper element: the storefront's sections sit directly in <main>.
 */
export default function ShopTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
