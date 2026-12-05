import { icon } from "../../utils/utils.js";

export default function FeatureCard({ icon: iconName, title, text }) {
  return `
    <div class="feature">
      <span class="feature-icon">${icon(iconName, 20)}</span>
      <div>
        <h3>${title}</h3>
        <p>${text}</p>
      </div>
    </div>`;
}
