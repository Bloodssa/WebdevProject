import { ORDER_STATUS_LABELS, ORDER_TIMELINE_STATUSES } from "../../services/orderService.js";

export default function OrderTimeline(currentStatus) {
  if (currentStatus === "cancelled" || currentStatus === "failed") {
    return `
      <div class="timeline-terminal status-${currentStatus}">
        <strong>Order ${ORDER_STATUS_LABELS[currentStatus]}</strong>
        <p class="small">This order is ${ORDER_STATUS_LABELS[currentStatus].toLowerCase()} and will not proceed further.</p>
      </div>`;
  }

  const currentIndex = ORDER_TIMELINE_STATUSES.indexOf(currentStatus);

  return `
    <ol class="order-timeline">
      ${ORDER_TIMELINE_STATUSES.map((status, index) => {
        const state = index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming";
        return `
          <li class="timeline-step is-${state}">
            <span class="timeline-dot" aria-hidden="true"></span>
            <span class="timeline-label">${ORDER_STATUS_LABELS[status]}</span>
          </li>`;
      }).join("")}
    </ol>`;
}
