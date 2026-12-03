import { VWCLink } from "./VWCLink";
import { client } from "../util";

if (client && !customElements.get("vwc-link")) {
  customElements.define("vwc-link", VWCLink);
}

export { VWCLink };

export interface HTMLElementTagNameMap {
  "vwc-link": VWCLink;
}
