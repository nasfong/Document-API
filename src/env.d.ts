declare namespace App {
  interface Locals {
    /** Page language, set by DocArticle for the components used inside MDX. */
    locale?: import("~/lib/i18n").Locale;
  }
}
