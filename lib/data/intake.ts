/** Answer options for the intake form. Values are what the database stores. */

export const GENDER_OPTIONS = [
  { value: "female", label: "أنثى" },
  { value: "male", label: "ذكر" },
] as const;

export const MARITAL_STATUS_OPTIONS = [
  { value: "single", label: "عازب/ة" },
  { value: "married", label: "متزوج/ة" },
  { value: "separated", label: "منفصل/ة" },
  { value: "widowed", label: "أرمل/ة" },
] as const;

export type GenderValue = (typeof GENDER_OPTIONS)[number]["value"];
export type MaritalStatusValue = (typeof MARITAL_STATUS_OPTIONS)[number]["value"];

export function labelOf<T extends string>(options: ReadonlyArray<{ value: T; label: string }>, value: T): string {
  return options.find((o) => o.value === value)?.label ?? value;
}
