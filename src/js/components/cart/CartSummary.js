import { formatPrice } from "../../utils/utils.js";

export default function CartSummary(pricing) {
  const disabled = pricing.itemCount === 0;

  return `
    <div class="summary-card">
      <h2>Order Summary</h2>
      <div class="summary-rows">
        <div class="summary-row">
          <span class="muted">Selected items (${pricing.itemCount})</span>
          <strong>${pricing.totalUnits} ${pricing.totalUnits === 1 ? "unit" : "units"}</strong>
        </div>
        <div class="summary-row">
          <span class="muted">Selected subtotal</span>
          <strong>${formatPrice(pricing.merchandiseSubtotal)}</strong>
        </div>
        <div class="summary-row">
          <span class="muted">Estimated shipping</span>
          <strong>${disabled ? "₱0.00" : formatPrice(pricing.shippingFee)}</strong>
        </div>
        ${
          pricing.totalSavings > 0
            ? `<div class="summary-row text-primary">
                 <span>Savings</span>
                 <strong>−${formatPrice(pricing.totalSavings)}</strong>
               </div>`
            : ""
        }
      </div>

      <hr>

      <div class="summary-total">
        <span>Estimated total</span>
        <strong>${formatPrice(pricing.finalTotal)}</strong>
      </div>

      ${
        disabled
          ? `<p class="summary-hint muted small">Select at least one item in your cart to proceed to checkout.</p>`
          : ""
      }

      <button type="button" id="proceed-checkout" class="btn btn-primary btn-block btn-lg" ${
        disabled ? "disabled" : ""
      }>
        Proceed to Checkout (${pricing.itemCount})
      </button>
    </div>`;
}
