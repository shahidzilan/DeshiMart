import { Fragment } from "react";

/**
 * Renders a headline whose words rise out of their masks one after another on page load
 * (the hero's entrance). The words stay real text in reading order, so screen readers and
 * search engines read the sentence once.
 */
export function SplitWords({ text, start = 0 }: { text: string; start?: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span className="word">
            <span style={{ "--i": start + i } as React.CSSProperties}>{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
