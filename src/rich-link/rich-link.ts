import { VWCRichLink } from "./VWCRichLink";
import { client } from "../util";

if (client && !customElements.get("rich-link")) {
  customElements.define("rich-link", VWCRichLink);
}

export { VWCRichLink };

export interface HTMLElementTagNameMap {
  "rich-link": VWCRichLink;
}
