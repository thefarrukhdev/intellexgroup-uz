"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GlideSelectOption<T extends string = string> {
  value: T;
  label: string;
  tag?: string;
}

export interface GlideSelectProps<T extends string = string> {
  options: readonly GlideSelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  triggerLabel?: string;
  prefixIcon?: ReactNode;
  align?: "left" | "right";
  placement?: "auto" | "bottom" | "top";
  menuWidth?: number | "trigger";
  itemHeight?: number;
  fullWidth?: boolean;
  id?: string;
  className?: string;
  triggerClassName?: string;
}

type Phase = "closed" | "open" | "closing";

const POP_OUT_MS = 120;
const SWAP_MS = 240;

export function GlideSelect<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel,
  triggerLabel,
  prefixIcon,
  align = "right",
  placement = "auto",
  menuWidth = 176,
  itemHeight = 36,
  fullWidth = false,
  id,
  className,
  triggerClassName,
}: GlideSelectProps<T>) {
  const [phase, setPhase] = useState<Phase>("closed");
  const [side, setSide] = useState<"bottom" | "top">(placement === "top" ? "top" : "bottom");
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [instant, setInstant] = useState<boolean>(true);
  const [swapping, setSwapping] = useState<boolean>(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const pillRef = useRef<HTMLLIElement>(null);

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const swapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typeQueryRef = useRef<string>("");
  const typeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrubbingRef = useRef<boolean>(false);
  const scrubStartYRef = useRef<number>(0);

  const listId = useId();
  const isShown = phase !== "closed";
  const selectedIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value),
  );
  const selectedOption = options[selectedIndex];
  const displayLabel = triggerLabel ?? selectedOption?.label ?? value;

  const commit = useCallback(
    (nextValue: T) => {
      if (nextValue === value) return;
      onChange(nextValue);
      setSwapping(true);
      if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
      swapTimerRef.current = setTimeout(() => {
        setSwapping(false);
      }, SWAP_MS);
    },
    [onChange, value],
  );

  const close = useCallback(
    (restoreFocus = false) => {
      if (phase !== "open") return;
      setPhase("closing");
      if (restoreFocus) {
        triggerRef.current?.focus();
      }
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = setTimeout(() => {
        setPhase("closed");
      }, POP_OUT_MS);
    },
    [phase],
  );

  const open = useCallback(
    (initialActive?: number) => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);

      if (placement === "top" || placement === "bottom") {
        setSide(placement);
      } else if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const estimatedMenuHeight = options.length * itemHeight + 16;
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        setSide(spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow ? "top" : "bottom");
      }

      setInstant(true);
      setActiveIndex(initialActive ?? selectedIndex);
      setPhase("open");
    },
    [itemHeight, options.length, placement, selectedIndex],
  );

  const selectIndex = useCallback(
    (index: number, restoreFocus = true) => {
      const option = options[index];
      if (!option) return;
      commit(option.value);
      close(restoreFocus);
    },
    [close, commit, options],
  );

  // Trigger CSS pop-in transition cleanly whenever the menu opens
  useLayoutEffect(() => {
    if (phase !== "open") return;
    const menuEl = menuRef.current;
    if (!menuEl) return;
    menuEl.dataset.state = "closed";
    void menuEl.offsetHeight;
    menuEl.dataset.state = "open";
  }, [phase]);

  // Glide highlight pill position
  useLayoutEffect(() => {
    const pillEl = pillRef.current;
    if (!pillEl || !isShown) return;

    if (activeIndex < 0 || activeIndex >= options.length) {
      pillEl.style.opacity = "0";
      return;
    }

    pillEl.style.opacity = "1";
    pillEl.style.transform = `translate3d(0, ${activeIndex * itemHeight}px, 0)`;

    if (instant) {
      const raf = requestAnimationFrame(() => setInstant(false));
      return () => cancelAnimationFrame(raf);
    }
  }, [activeIndex, instant, isShown, itemHeight, options.length]);

  // Close on outside click or Escape key
  useEffect(() => {
    if (!isShown) return;

    const handlePointerDown = (event: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        close(false);
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close(true);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, [close, isShown]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
      if (typeTimerRef.current) clearTimeout(typeTimerRef.current);
    };
  }, []);

  const moveActive = (next: number) => {
    const clamped = Math.max(0, Math.min(options.length - 1, next));
    setInstant(false);
    setActiveIndex(clamped);
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isShown) {
        open(selectedIndex);
      } else {
        moveActive((activeIndex < 0 ? selectedIndex : activeIndex) + 1);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!isShown) {
        open(selectedIndex);
      } else {
        moveActive((activeIndex < 0 ? selectedIndex : activeIndex) - 1);
      }
      return;
    }

    if (event.key === "Home" && isShown) {
      event.preventDefault();
      moveActive(0);
      return;
    }

    if (event.key === "End" && isShown) {
      event.preventDefault();
      moveActive(options.length - 1);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!isShown) {
        open(selectedIndex);
      } else if (activeIndex >= 0) {
        selectIndex(activeIndex, true);
      }
      return;
    }

    if (event.key === "Tab" && isShown) {
      close(false);
      return;
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      typeQueryRef.current += event.key.toLowerCase();
      if (typeTimerRef.current) clearTimeout(typeTimerRef.current);
      typeTimerRef.current = setTimeout(() => {
        typeQueryRef.current = "";
      }, 500);

      const matchIdx = options.findIndex((opt) =>
        opt.label.toLowerCase().startsWith(typeQueryRef.current),
      );
      const matchOption = options[matchIdx];
      if (matchOption) {
        if (isShown) {
          moveActive(matchIdx);
        } else {
          commit(matchOption.value);
        }
      }
    }
  };

  const indexAtClientY = (clientY: number) => {
    const listEl = listRef.current;
    if (!listEl) return -1;
    const rect = listEl.getBoundingClientRect();
    const index = Math.floor((clientY - rect.top) / itemHeight);
    if (index < 0 || index >= options.length) return -1;
    return index;
  };

  const handleListPointerDown = (event: PointerEvent<HTMLUListElement>) => {
    if (event.button !== 0) return;
    scrubbingRef.current = true;
    scrubStartYRef.current = event.clientY;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events where pointer capture is unavailable
    }
    const idx = indexAtClientY(event.clientY);
    if (idx >= 0) {
      setInstant(false);
      setActiveIndex(idx);
    }
  };

  const handleListPointerMove = (event: PointerEvent<HTMLUListElement>) => {
    if (!scrubbingRef.current) return;
    const idx = indexAtClientY(event.clientY);
    if (idx >= 0 && idx !== activeIndex) {
      setInstant(false);
      setActiveIndex(idx);
    }
  };

  const handleListPointerUp = (event: PointerEvent<HTMLUListElement>) => {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events
    }
    const idx = indexAtClientY(event.clientY);
    if (idx >= 0) {
      selectIndex(idx, false);
    } else if (Math.abs(event.clientY - scrubStartYRef.current) < 4 && activeIndex >= 0) {
      selectIndex(activeIndex, false);
    }
  };

  const activeOptionId =
    isShown && activeIndex >= 0 && activeIndex < options.length
      ? `${listId}-opt-${activeIndex}`
      : undefined;

  const menuWidthStyle =
    menuWidth === "trigger" ? { width: "100%", minWidth: "100%" } : { width: `${menuWidth}px` };

  return (
    <div
      ref={rootRef}
      data-open={phase === "open"}
      className={cn("glide-select", fullWidth && "w-full", className)}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={phase === "open"}
        aria-controls={listId}
        aria-activedescendant={activeOptionId}
        onClick={() => (isShown ? close(false) : open(selectedIndex))}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "glide-select__trigger",
          fullWidth && "w-full",
          triggerClassName,
        )}
      >
        <span className="glide-select__value">
          {prefixIcon}
          <span
            data-swap={swapping || undefined}
            className="glide-select__label"
          >
            {displayLabel}
          </span>
        </span>
        <ChevronDown className="glide-select__chevron h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {isShown && (
        <div
          ref={menuRef}
          data-align={align}
          data-side={side}
          data-state={phase === "closing" ? "closing" : "open"}
          style={menuWidthStyle}
          className="glide-select__menu"
        >
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={ariaLabel}
            onPointerDown={handleListPointerDown}
            onPointerMove={handleListPointerMove}
            onPointerUp={handleListPointerUp}
            onPointerLeave={() => {
              if (!scrubbingRef.current) {
                setActiveIndex(-1);
              }
            }}
            className="glide-select__list"
          >
            <li
              ref={pillRef}
              role="presentation"
              aria-hidden="true"
              data-instant={instant}
              style={{ height: `${itemHeight}px` }}
              className="glide-select__pill"
            />
            {options.map((option, idx) => {
              const isSelected = option.value === value;
              const isActive = idx === activeIndex;

              return (
                <li
                  key={option.value}
                  id={`${listId}-opt-${idx}`}
                  role="option"
                  aria-selected={isSelected}
                  data-active={isActive}
                  data-selected={isSelected}
                  style={{ height: `${itemHeight}px` }}
                  onPointerEnter={() => {
                    if (!scrubbingRef.current) {
                      setInstant(false);
                      setActiveIndex(idx);
                    }
                  }}
                  onClick={() => selectIndex(idx, true)}
                  className="glide-select__option"
                >
                  <span className="glide-select__option-main">
                    {option.tag && <span className="glide-select__tag">{option.tag}</span>}
                    <span className="truncate">{option.label}</span>
                  </span>
                  <Check className="glide-select__check h-3.5 w-3.5" aria-hidden="true" />
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
