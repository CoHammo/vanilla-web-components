import { VWCMultiLink } from "./VWCMultiLink";
import { client } from "../util";

if (client && !customElements.get("multi-link")) {
  customElements.define("multi-link", VWCMultiLink);
}

export { VWCMultiLink };

export interface HTMLElementTagNameMap {
  "multi-link": VWCMultiLink;
}
