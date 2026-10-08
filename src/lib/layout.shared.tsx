import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="font-display text-[1.3rem] font-normal leading-none tracking-[-0.01em]">
          Anadi Pandharkar
        </span>
      ),
      url: "/",
      enabled: false,
    },
    links: [
      { url: "/", text: "Home" },
      { url: "/learn", text: "Learn" },
    ],
    themeSwitch: { enabled: false },
    searchToggle: { enabled: false },
  };
}
