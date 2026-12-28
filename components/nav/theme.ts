"use client";

import { usePathname } from "next/navigation";

/** The landing page uses the white header; every other page keeps the dark one. */
export const useNavTheme = (): "light" | undefined => (usePathname() === "/" ? "light" : undefined);
