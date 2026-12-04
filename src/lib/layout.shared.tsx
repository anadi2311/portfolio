import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { EmptyNavTitle } from "@/components/learn/EmptyNavTitle";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: "Learn",
      url: "/learn",
      enabled: false,
    },
    links: [],
    themeSwitch: { enabled: false },
    searchToggle: { enabled: false },
    slots: {
      navTitle: EmptyNavTitle,
    },
  };
}
