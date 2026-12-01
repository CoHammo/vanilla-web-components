import { Component, client } from "../util";

let template: HTMLTemplateElement | null = null;
let sheet: CSSStyleSheet | null = null;

function init(): void {
  if (template === null) {
    template = document.createElement("template");
    template.innerHTML = `
      <button>
        <slot name="text"></slot>
        <div part="links">
          <slot name="links"></slot>
        </div>
      </button>
  `;
  }
  if (sheet === null) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(`
    :host {
      position: relative;
      box-sizing: border-box;
      transition: all 0.2s ease-in;
    }
    :host(:hover) {
      background-color: lightgray;
      div {
        display: block;
        opacity: 1;

        @starting-style {
          opacity: 0;
        }
      }
    }

    button {
      background: none;
      border: none;
      cursor: pointer;
      anchor-name: --links-anchor;
    }

    div {
      position: absolute;
      position-anchor: --links-anchor;
      display: none;
      opacity: 0;
      background-color: lightgray;
      padding: 3px 6px;
      transition: all 0.2s ease-in allow-discrete;
      min-width: anchor-size(width);
      top: anchor(bottom);
      left: anchor(left);
    }
  `);
  }
}

/**
 * Vanilla Web Components MultiLink.
 * This component includes the following custom attributes:
 */
export class MultiLink extends Component {
  static observedAttributes: string[] = [];
  textSlot: HTMLSlotElement;
  linkSlot: HTMLSlotElement;
  href: string = "";

  constructor() {
    super();
    if (client) {
      init();
      const shadow = this.attachShadow({
        mode: "open",
        slotAssignment: "manual",
      });
      shadow.adoptedStyleSheets = [sheet];
      shadow.appendChild(template.content.cloneNode(true));
      this.textSlot = shadow.querySelector('slot[name="text"]');
      this.linkSlot = shadow.querySelector('slot[name="links"]');
    }
  }

  connectedCallback(): void {
    let links: HTMLElement[] = [];
    let nodes: Text[] = [];
    for (const child of this.childNodes) {
      if (child instanceof HTMLElement) {
        links.push(child);
      } else if (child instanceof Text) {
        nodes.push(child);
      }
    }
    this.textSlot.assign(...nodes);
    this.linkSlot.assign(...links);
  }

  disconnectedCallback(): void {}

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue === newValue) return;
    switch (name) {
      default:
        console.log(`Invalid MultiLink attribute: ${name}, ${newValue}`);
    }
  }
}
