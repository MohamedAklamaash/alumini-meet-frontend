import { getCountries, getCountryCallingCode, isValidPhoneNumber, parsePhoneNumberFromString } from "libphonenumber-js";
import type { CountryCode } from "libphonenumber-js";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const nameOf = (c: CountryCode) => regionNames.of(c) ?? c;

export const phoneCountries = getCountries()
  .map((c) => ({
    value: c as string,
    label: `${nameOf(c)} (+${getCountryCallingCode(c)})`,
    short: `${c} +${getCountryCallingCode(c)}`,
    name: nameOf(c),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const countryName = (c: string) => nameOf(c as CountryCode);

export function defaultCountry(): CountryCode {
  const region = (navigator.language || "").split("-")[1]?.toUpperCase();
  return region && getCountries().includes(region as CountryCode) ? (region as CountryCode) : "IN";
}

export function splitPhone(value?: string | null): { country: CountryCode; national: string } {
  const fallback = defaultCountry();
  if (!value) return { country: fallback, national: "" };
  const parsed = parsePhoneNumberFromString(value.startsWith("+") ? value : `+${value}`);
  if (!parsed) return { country: "IN", national: value.replace(/\D/g, "") };
  const shared = parsed.countryCallingCode === "44" && (!parsed.country || ["GG", "JE", "IM"].includes(parsed.country));
  const country = shared ? "GB" : parsed.country ?? getCountries().find((c) => getCountryCallingCode(c) === parsed.countryCallingCode) ?? fallback;
  return { country, national: parsed.nationalNumber };
}

export const joinPhone = (country: string, national: string) => {
  const digits = national.replace(/\D/g, "");
  return digits ? `+${getCountryCallingCode(country as CountryCode)}${digits}` : "";
};

export const isValidPhone = (value: string) => Boolean(value) && isValidPhoneNumber(value);

export const formatPhone = (value?: string | null) => (value ? parsePhoneNumberFromString(value.startsWith("+") ? value : `+${value}`)?.formatInternational() ?? value : "");
