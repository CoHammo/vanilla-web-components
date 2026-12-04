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
      <div part="underline" id="underline"></div>
      <div id="menu" part="menu">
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
      position: relative;
      background: none;
      border: none;
      anchor-name: --anchor;
    }

    #underline {
      display: none;
    }

    #underline.allow {
      display: block;
      position: absolute;
      width: 100%;
      border-top: 4px solid black;
      transition: transform 0.3s;
      transform: scaleX(0);
      transform-origin: var(--from, center);
      position-anchor: --anchor;
      position-area: center;
      margin-bottom: 2px;
      align-self: end;
      &.show {
        transform: scaleX(1);
      }
    }

    #menu {
      display: none;
      position: absolute;
      position-anchor: --anchor;
      position-area: bottom center;
      justify-self: start;
      opacity: 0;
      box-sizing: border-box;
      flex-direction: column;
      gap: 6px;
      border-radius: 4px;
      background-color: lightgray;
      padding: 8px 10px;
      transition:
        opacity 0.3s,
        display 0.3s allow-discrete;
      &.show {
        display: flex;
        opacity: 1;
        @starting-style { opacity: 0; }
      }
    }
  `);
  }
}

/**
 * Vanilla Web Components MultiLink.
 * This component includes the following custom attributes:
 */
export class VWCRichLink extends Component {
  static observedAttributes: string[] = ["underline"];
  #main: HTMLButtonElement;
  #menu: HTMLDivElement;
  #underline: HTMLDivElement;

  constructor() {
    super();
    if (client) {
      init();
      const shadow = this.attachShadow({
        mode: "open",
      });
      shadow.adoptedStyleSheets = [sheet];
      shadow.appendChild(template.content.cloneNode(true));
      this.#main = shadow.querySelector("button");
      this.#menu = shadow.querySelector('div[id="menu"]');
      this.#underline = shadow.querySelector('div[id="underline"]');
    }
  }

  connectedCallback(): void {
    this.onmouseenter = () => {
      this.#underline.classList.add("show");
      this.#menu.classList.add("show");
    };
    this.onmouseleave = () => {
      this.#underline.classList.remove("show");
      this.#menu.classList.remove("show");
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
      case "underline":
        if (newValue === null) {
          this.#underline.classList.remove("allow");
        } else {
          this.#underline.classList.add("allow");
          this.#underline.style.setProperty("--from", newValue);
        }
        break;
      default:
        console.log(`Invalid VWCRichLink attribute: ${name}="${newValue}"`);
    }
  }
}
