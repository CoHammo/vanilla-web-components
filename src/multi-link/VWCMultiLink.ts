import { Component, client } from "../util";

let template: HTMLTemplateElement | null = null;
let sheet: CSSStyleSheet | null = null;

function init(): void {
  if (template === null) {
    template = document.createElement("template");
    template.innerHTML = `
      <button part="main">
        <slot></slot>
      </button>
      <div part="links">
        <slot name="links"></slot>
      </div>
  `;
  }
  if (sheet === null) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(`
    :host {
      display: contents;
    }

    button {
      background: none;
      border: none;
      cursor: pointer;
      anchor-name: --anchor;
    }

    div {
      opacity: 0;
      position: absolute;
      box-sizing: border-box;
      position-anchor: --anchor;
      display: none;
      flex-direction: column;
      gap: 6px;
      background-color: lightgray;
      padding: 8px 10px;
      transition: opacity 0.15s ease-in, display 0.15s ease-in allow-discrete;
      top: calc(anchor(bottom));
      left: anchor(left);
      border-radius: 4px;
    }
    div.show {
      display: flex;
      opacity: 1;
      @starting-style { opacity: 0; }
    }
  `);
  }
}

/**
 * Vanilla Web Components MultiLink.
 * This component includes the following custom attributes:
 */
export class VWCMultiLink extends Component {
  static observedAttributes: string[] = [];
  button: HTMLButtonElement;
  links: HTMLDivElement;

  constructor() {
    super();
    if (client) {
      init();
      const shadow = this.attachShadow({
        mode: "open",
      });
      shadow.adoptedStyleSheets = [sheet];
      shadow.appendChild(template.content.cloneNode(true));
      this.button = shadow.querySelector("button");
      this.links = shadow.querySelector("div");
    }
  }

  connectedCallback(): void {
    this.onmouseenter = () => {
      this.links.classList.add("show");
      setTimeout(() => {
        this.button.onclick = () => {
          this.links.classList.toggle("show");
        };
      }, 0);
    };
    this.onmouseleave = () => {
      this.links.classList.remove("show");
      this.button.onclick = undefined;
    };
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
        console.log(`Invalid MultiLink attribute: ${name}="${newValue}"`);
    }
  }

  toggleShow(): void {
    this.links.classList.toggle("show");
  }
}
