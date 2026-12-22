// The legacy guide reuses the new guide's routes; they read the version from
// the URL. A static `legacy` segment wins over the dynamic `$lang` one.
export { default, loader } from "./guide.$lang";
