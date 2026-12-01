import { MultiLink } from "./MultiLink";
import { client } from "../util";

if (client && !customElements.get("multi-link")) {
  customElements.define("multi-link", MultiLink);
}

export { MultiLink };

export interface HTMLElementTagNameMap {
  "multi-link": MultiLink;
}
