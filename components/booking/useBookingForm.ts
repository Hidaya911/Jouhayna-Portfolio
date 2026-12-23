"use client";

import { useCallback, useState, type ChangeEvent } from "react";
import type { BookingFormValues } from "@/lib/types";

export const INITIAL_VALUES: BookingFormValues = {
  name: "",
  gender: "",
  age: "",
  occupation: "",
  maritalStatus: "",
  phone: "",
  reason: "",
  symptoms: "",
  previousCounseling: "",
  hasDiagnosis: "",
  diagnosis: "",
  takesMedication: "",
  medication: "",
  hasChronicCondition: "",
  chronicCondition: "",
  preferredTime: "",
  packageId: "",
  note: "",
  website: "",
};

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

export type BindField = (name: keyof BookingFormValues) => {
  id: string;
  name: string;
  value: string;
  onChange: (event: ChangeEvent<FieldElement>) => void;
};

/** Holds the booking answers across steps and binds inputs to them. */
export function useBookingForm(initialPackage = "") {
  const [values, setValues] = useState<BookingFormValues>({ ...INITIAL_VALUES, packageId: initialPackage });

  const onChange = (event: ChangeEvent<FieldElement>) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const bind: BindField = (name) => ({
    id: `booking-${name}`,
    name,
    value: values[name],
    onChange,
  });

  // Stable, so effects depending on it do not re-run on every render.
  const reset = useCallback(() => setValues({ ...INITIAL_VALUES, packageId: initialPackage }), [initialPackage]);

  return { values, bind, onChange, reset };
}
