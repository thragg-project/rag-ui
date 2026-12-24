import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useMe } from "./api";
type Translate = (ru: string, en: string) => string;
const ru: Translate = (value) => value;
const en: Translate = (_, value) => value;
const Language = createContext<Translate>(ru);
export const useT = () => useContext(Language);

export function Appearance({ children }: { children: ReactNode }) {
  const { data } = useMe();
  const locale = data?.preferences?.locale ?? "auto";
  const russian = locale === "ru" || (locale === "auto" && navigator.language.startsWith("ru"));
  const theme = data?.preferences?.theme || "system";
  useEffect(() => {
    document.documentElement.lang = russian ? "ru" : "en";
    document.documentElement.dataset.theme = theme;
  }, [russian, theme]);
  return <Language.Provider value={russian ? ru : en}>{children}</Language.Provider>;
}
