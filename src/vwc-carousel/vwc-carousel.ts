import { VWCCarousel } from "./VWCCarousel";
import { client } from "../util";

if (client && !customElements.get("vwc-carousel")) {
  customElements.define("vwc-carousel", VWCCarousel);
}

export { VWCCarousel };

export interface HTMLElementTagNameMap {
  "vwc-carousel": VWCCarousel;
}
