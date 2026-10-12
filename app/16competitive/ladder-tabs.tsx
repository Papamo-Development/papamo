"use client";

import { useId, useRef, useState, type ReactNode } from "react";

type LadderTab = { value: string; label: string; content: ReactNode };

// Adapted from 16competitive-client's TabList: cyan underline and selected fill.
export function LadderTabs({ items, ariaLabel }: {
  items: readonly LadderTab[];
  ariaLabel: string;
}) {
  const [value, setValue] = useState(items[0].value);
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  return <div className="ladder-tabs">
    {items.length > 1 && <div role="tablist" aria-label={ariaLabel} className="ladder-tabs__list">
      {items.map((item, index) => <button
        key={item.value}
        ref={(button) => { buttons.current[index] = button; }}
        type="button"
        role="tab"
        id={`${id}-tab-${item.value}`}
        aria-selected={value === item.value}
        aria-controls={`${id}-panel-${item.value}`}
        tabIndex={value === item.value ? 0 : -1}
        onClick={() => setValue(item.value)}
        onKeyDown={(event) => {
          let next: number;
          if (event.key === "ArrowRight") next = (index + 1) % items.length;
          else if (event.key === "ArrowLeft") next = (index - 1 + items.length) % items.length;
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = items.length - 1;
          else return;
          event.preventDefault();
          setValue(items[next].value);
          buttons.current[next]?.focus();
        }}
      >{item.label}</button>)}
    </div>}
    <div className="ladder-tabs__panels">
      {items.map((item) => <div
        key={item.value}
        id={`${id}-panel-${item.value}`}
        role={items.length > 1 ? "tabpanel" : "region"}
        aria-labelledby={items.length > 1 ? `${id}-tab-${item.value}` : undefined}
        aria-label={items.length === 1 ? item.label : undefined}
        aria-hidden={value !== item.value}
        inert={value !== item.value}
        data-inactive={value !== item.value}
        tabIndex={0}
        className="ladder-tabs__panel"
      >{item.content}</div>)}
    </div>
  </div>;
}
