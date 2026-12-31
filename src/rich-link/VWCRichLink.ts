import { Component, client } from "../util";

let template: HTMLTemplateElement | null = null;
let sheet: CSSStyleSheet | null = null;
let itemStyle: HTMLStyleElement | null = null;

function init(): void {
  if (template === null) {
    template = document.createElement("template");
    template.innerHTML = `
      <button part="main">
        <slot></slot>
        <div part="underline" id="underline"></div>
      </button>
      <div id="menu" part="menu">
        <slot id="menuslot" name="links"></slot>
      </div>
  `;
  }
  if (itemStyle === null) {
    itemStyle = document.createElement("style");
    itemStyle.textContent = `
      .rich-link-item {
        padding: 5px 10px;
        &:first-child {
          padding: 8px 10px 5px 10px;
        }
        &:nth-last-child(2) {
          padding: 5px 10px 8px 10px;
        }
        transition: background-color 0.4s;
        background-color: #00000000;
        &:hover {
          background-color: #00000040;
        }
      }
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

    button.clickable {
      cursor: pointer;
    }

    #underline {
      display: none;
    }

    #underline.allow {
      display: block;
      position: fixed;
      width: 100%;
      border-top: 4px solid black;
      transition: transform 0.3s;
      transform: scaleX(0);
      transform-origin: var(--direction, center);
      position-anchor: --anchor;
      position-area: center;
      margin-bottom: 2px;
      align-self: end;
      &.show {
        transform: scaleX(1);
      }
      &.stay {
        transform: scaleX(1);
      }
    }

    #menu {
      display: none;
    }

    #menu.allow {
      display: none;
      overflow: hidden;
      position: absolute;
      position-anchor: --anchor;
      position-area: bottom center;
      justify-self: start;
      opacity: 0;
      box-sizing: border-box;
      flex-direction: column;
      border-radius: 4px;
      background-color: lightgray;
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
  static observedAttributes: string[] = ["href", "underline"];
  href: string | undefined;
  hrefs: Map<URL, HTMLElement> = new Map<URL, HTMLElement>();
  #main!: HTMLButtonElement;
  #menu!: HTMLDivElement;
  #menuSlot!: HTMLSlotElement;
  #underline!: HTMLDivElement;
  #navListener: EventListener | undefined;

  constructor() {
    super();
    if (client) {
      init();
      const shadow = this.attachShadow({
        mode: "open",
      });
      this.appendChild(itemStyle!);
      shadow.adoptedStyleSheets = [sheet!];
      shadow.appendChild(template!.content.cloneNode(true));
      this.#main = shadow.querySelector("button")!;
      this.#menu = shadow.querySelector('div[id="menu"]')!;
      this.#menuSlot = shadow.querySelector('slot[id="menuslot"]')!;
      this.#underline = shadow.querySelector('div[id="underline"]')!;
    }
  }

  connectedCallback(): void {
    this.#checkMenuSlot();
    this.#menuSlot.addEventListener("slotchange", () => this.#checkMenuSlot());

    this.#checkPath(true);
    this.#navListener = () => this.#checkPath(false);
    window.navigation.addEventListener("navigatesuccess", this.#navListener);

    this.addEventListener("mouseenter", () => this.#showMore());
    this.addEventListener("mouseleave", () => this.#showLess());
    this.addEventListener("focusin", () => this.#showMore());
    this.addEventListener("focusout", (event) => {
      if (
        !((event.relatedTarget as any) instanceof Node) ||
        !this.contains(event.relatedTarget as Node)
      ) {
        this.#showLess();
      }
    });
  }

  disconnectedCallback(): void {
    if (this.#navListener !== undefined) {
      window.navigation.removeEventListener(
        "navigatesuccess",
        this.#navListener,
      );
    }
  }

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue === newValue) return;
    switch (name) {
      case "href":
        if (newValue === null) {
          this.href = undefined;
        } else {
          this.href = newValue;
          if (!this.href.startsWith("/")) {
            this.href = "/" + this.href;
          }
        }
        break;
      case "underline":
        if (newValue === null) {
          this.#underline.classList.remove("allow");
        } else {
          this.#underline.classList.add("allow");
          this.#underline.style.setProperty("--direction", newValue);
        }
        break;
      default:
        console.log(`Invalid VWCRichLink attribute: ${name}="${newValue}"`);
    }
  }

  #showMore() {
    this.#underline.classList.add("show");
    this.#menu.classList.add("show");
  }

  #showLess() {
    this.#underline.classList.remove("show");
    this.#menu.classList.remove("show");
  }

  #checkPath(first: boolean) {
    if (
      this.href !== undefined &&
      window.location.pathname.startsWith(this.href)
    ) {
      if (first) {
        setTimeout(() => this.#underline.classList.add("stay"));
      } else {
        this.#underline.classList.add("stay");
      }
    } else {
      this.#underline.classList.remove("stay");
    }
  }

  #checkMenuSlot() {
    if (this.#menuSlot.assignedElements().length > 0) {
      this.#main.onclick = null;
      this.#main.classList.remove("clickable");
      this.#menu.classList.add("allow");
      this.hrefs.clear();
      for (const el of this.#menuSlot.assignedElements()) {
        if (
          el instanceof HTMLElement &&
          "href" in el &&
          typeof el.href === "string"
        ) {
          let url = new URL(el.href);
          el.classList.add("rich-link-item");
          this.hrefs.set(url, el);
        }
      }
    } else if (this.#main.onclick == null) {
      this.#main.onclick = () => this.#nav();
      this.#main.classList.add("clickable");
      this.#menu.classList.remove("allow");
    }
  }

  #nav() {
    if (this.href !== undefined) {
      navigation.navigate(this.href);
    }
  }

  menuContentChanged() {
    this.#checkMenuSlot();
    this.#checkPath(false);
  }
}
