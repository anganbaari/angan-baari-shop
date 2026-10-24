"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import "@/styles/popups.css";
import type { Product, SellingUnit } from "@/lib/types";
import { formatWeight, type AddOptions } from "@/lib/cart";
import { useModal } from "@/lib/useModal";

type WeightUnit = "kg" | "gram";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"] as const;
const MAX_LENGTH = 7;

/** Whole multiples only: a quick-pick that isn't a multiple of the step
 * would be rejected by the server's weight check. */
const isMultiple = (kg: number, step: number) => Math.abs(kg / step - Math.round(kg / step)) < 1e-6;

function trimNumber(n: number): string {
  return String(Number(n.toFixed(3)));
}

/**
 * Quantity picker for the Add button, in the POS look (dark green + gold,
 * keypad, unit chips). variable_weight products are weighed (kg / gram,
 * always stored in kg); fixed_quantity products count whole selling units.
 * The price shown is an estimate — the cart shows the exact server price.
 * fixed_weight (individual animals) never opens this.
 */
export default function QuantityPopup({
  product,
  onClose,
  onAdd,
}: {
  product: Product;
  onClose: () => void;
  onAdd: (options: AddOptions) => void;
}) {
  const weighed = product.pricing_mode === "variable_weight";

  // ── weighed ──
  const rawStep = Number(product.step_quantity ?? product.weight_step);
  const step = rawStep > 0 ? rawStep : 0.5;
  const [weightUnit, setWeightUnit] = useState<WeightUnit>("kg");

  // ── counted ──
  const units = product.selling_units ?? [];
  const minCount = Math.max(1, product.min_quantity ?? 1);
  const [unitId, setUnitId] = useState<number | null>(
    () => (units.find((u) => u.is_default) ?? units[0])?.id ?? null,
  );
  const unit: SellingUnit | null = units.find((u) => u.id === unitId) ?? null;
  const baseLabel = (product.base_unit_label ?? product.price_unit ?? "unit").replace(/^per\s+/i, "");

  const [value, setValue] = useState(() => (weighed ? trimNumber(step) : String(minCount)));

  useModal(onClose);

  function press(key: (typeof KEYS)[number] | string) {
    setValue((prev) => {
      if (key === "back") return prev.slice(0, -1);
      if (key === ".") {
        if (!weighed || prev.includes(".")) return prev;
        return prev === "" ? "0." : prev + ".";
      }
      if (!/^\d$/.test(key)) return prev;
      if (prev.length >= MAX_LENGTH) return prev;
      return prev === "0" ? key : prev + key;
    });
  }

  // Physical keyboard works too (desktop).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Backspace") press("back");
      else if (e.key === "." || e.key === ",") press(".");
      else if (/^\d$/.test(e.key)) press(e.key);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weighed]);

  function switchWeightUnit(next: WeightUnit) {
    if (next === weightUnit) return;
    const n = Number(value);
    if (value && Number.isFinite(n)) {
      setValue(trimNumber(next === "gram" ? n * 1000 : n / 1000));
    }
    setWeightUnit(next);
  }

  const quickPicks = useMemo(() => {
    if (!weighed) return [1, 2, 3, 5, 10].filter((n) => n >= minCount).map((n) => ({ label: String(n), value: String(n) }));
    if (weightUnit === "kg") {
      const picks = [step, 1, 2, 5].filter((kg) => isMultiple(kg, step));
      return [...new Set(picks)].map((kg) => ({ label: `${trimNumber(kg)} kg`, value: trimNumber(kg) }));
    }
    const picks = [100, 250, 500, 750].filter((g) => isMultiple(g / 1000, step));
    const list = picks.length ? picks : [Math.round(step * 1000)];
    return list.map((g) => ({ label: `${g} g`, value: String(g) }));
  }, [weighed, weightUnit, step, minCount]);

  // ── what Add will do, and the estimate ──
  const entered = Number(value);
  let valid = false;
  let estimate = 0;
  let snapNote: string | null = null;
  let addOptions: AddOptions = {};

  if (weighed) {
    const kg = weightUnit === "kg" ? entered : entered / 1000;
    if (kg > 0) {
      const snapped = formatWeight(kg, step);
      valid = true;
      estimate = Number(snapped) * Number(product.price);
      if (Math.abs(Number(snapped) - kg) > 1e-6) {
        snapNote = `Will be added as ${snapped} kg (sold in steps of ${trimNumber(step)} kg)`;
      }
      addOptions = { weight: snapped, qty: 1 };
    }
  } else {
    const count = Math.floor(entered);
    if (count >= minCount) {
      valid = true;
      // The chosen unit's OWN price × count — never base price × factor.
      estimate = Number(unit ? unit.price : product.price) * count;
      addOptions = { unit, qty: count };
    }
  }

  const display = value === "" ? "0" : value;
  const displayUnit = weighed ? (weightUnit === "kg" ? "kg" : "g") : (unit?.label ?? baseLabel);

  return createPortal(
    <div
      className="pop-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pop-dialog pop-qty" role="dialog" aria-modal="true" aria-label={`Choose quantity for ${product.name}`}>
        <div className="pop-title">{product.name}</div>

        <div className="pop-units" role="group" aria-label="Unit">
          {weighed
            ? (["kg", "gram"] as const).map((u) => (
                <button
                  type="button"
                  key={u}
                  className={`pop-chip${weightUnit === u ? " active" : ""}`}
                  onClick={() => switchWeightUnit(u)}
                >
                  {u}
                </button>
              ))
            : units.length > 0
              ? units.map((u) => (
                  <button
                    type="button"
                    key={u.id}
                    className={`pop-chip${unitId === u.id ? " active" : ""}`}
                    onClick={() => setUnitId(u.id)}
                  >
                    {u.label}
                  </button>
                ))
              : (
                  <button type="button" className="pop-chip active">
                    {baseLabel}
                  </button>
                )}
        </div>

        <div className="pop-display" aria-live="polite">
          <span className="pop-display-num">{display}</span>
          <span className="pop-display-unit">{displayUnit}</span>
        </div>

        <div className="pop-quick">
          {quickPicks.map((pick) => (
            <button type="button" key={pick.label} className="pop-chip pop-chip-quick" onClick={() => setValue(pick.value)}>
              {pick.label}
            </button>
          ))}
        </div>

        <div className="pop-keypad">
          {KEYS.map((key) => (
            <button
              type="button"
              key={key}
              className="pop-key"
              disabled={key === "." && !weighed}
              aria-label={key === "back" ? "Backspace" : key === "." ? "Decimal point" : key}
              onClick={() => press(key)}
            >
              {key === "back" ? <i className="fas fa-delete-left" /> : key}
            </button>
          ))}
        </div>

        <div className="pop-estimate">
          {valid ? (
            <>
              Estimate: <b>Rs. {Math.round(estimate)}</b>
              <span className="pop-estimate-note"> — the cart shows the exact price</span>
              {snapNote && <div className="pop-snap">{snapNote}</div>}
            </>
          ) : weighed ? (
            "Enter a weight"
          ) : (
            `Enter at least ${minCount}`
          )}
        </div>

        <div className="pop-actions">
          <button type="button" className="pop-btn pop-btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="pop-btn pop-btn-primary"
            disabled={!valid}
            onClick={() => {
              onAdd(addOptions);
              onClose();
            }}
          >
            <i className="fas fa-cart-plus" /> Add to cart
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
