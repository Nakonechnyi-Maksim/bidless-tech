import { useEffect, type ReactElement } from "react";

interface TitleProps {
  title: string;
  suffix?: string;
}

export default function Title({
  title,
  suffix = "bidless.tech",
}: TitleProps): ReactElement | null {
  useEffect(() => {
    const prev = document.title;
    document.title = title ? `${title} | ${suffix}` : suffix;
    return () => {
      document.title = prev;
    };
  }, [title, suffix]);

  return null;
}
