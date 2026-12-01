import { VwcCarousel } from "./VwcCarousel";
import { client } from "../util";

if (client && !customElements.get("vwc-carousel")) {
  customElements.define("vwc-carousel", VwcCarousel);
}

export { VwcCarousel };

export interface HTMLElementTagNameMap {
  "vwc-carousel": VwcCarousel;
}
