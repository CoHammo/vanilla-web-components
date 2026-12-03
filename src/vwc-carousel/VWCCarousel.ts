import { Component, client } from "../util";

let template: HTMLTemplateElement | null = null;
let sheet: CSSStyleSheet | null = null;

function init(): void {
  if (template === null) {
    template = document.createElement("template");
    template.innerHTML = `
    <div id="view">
      <div id="track">
        <slot></slot>
      </div>
    </div>
    <button part="button prev-button" id="prev" aria-label="Previous">
      <svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
        <path d="M0 0h24v24H0z" fill="none" />
        <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m15 6l-6 6l6 6" />
      </svg>
    </button>
    <button part="button next-button" id="next" aria-label="Next">
      <svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
        <path d="M0 0h24v24H0z" fill="none" />
        <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m9 18l6-6l-6-6" />
      </svg>
    </button>
  `;
  }
  if (sheet === null) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(`
    :host {
      position: relative;
      display: flex;
      flex-direction: row;
      box-sizing: border-box;
    }

    #track {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: 100%;
      height: 100%;
      width: 100%;
      transition: var(--animation, transform var(--duration, 0.5s) ease-in-out);
      transform: translateX(calc(-100% * var(--index, 0)));
    }

    #view {
      width: 100%;
      height: 100%;
      overflow: hidden;
    }

    button {
      position: absolute;
      height: 100%;
      width: var(--button-width, 18%);
      outline: 2px solid transparent;
      border: none;
      cursor: pointer;
      transition: all 0.3s;
      opacity: 0.4;
      background-color: #00000000;
      &:hover, &:active, &:focus {
        opacity: 1;
      }
      &:focus {
        outline: 2px solid black;
      }
      &.outside {
        position: static;
        height: auto;
        opacity: 1;
      }
    }
    #prev {
      left: 0px;
      order: -1;
      background: linear-gradient(to right, #00000070, #00000000);
      &.outside {
        background: #00000000;
        &:hover, &:active {
          background: #00000048;
        }
      }
    }
    #next {
      right: 0px;
      background: linear-gradient(to left, #00000070, #00000000);
      &.outside {
        background: #00000000;
        &:hover, &:active {
          background: #00000048;
        }
      }
    }

    .icon {
      width: var(--icon-size, 36%);
      color: var(--icon-color, black);
    }
  `);
  }
}

/**
 * Vanilla Web Components Carousel.
 * This component includes the following custom attributes:
 *
 * outside: If present, buttons will sit next to the content, rather than overlaying it.
 *
 * autoslide: If present, the carousel will periodically change it's index after a set delay.
 * Default value is 5 seconds; accepts string integers in milliseconds for a custom delay.
 *
 * button-width: Controls the width of the buttons.
 *
 * icon-size: Controls the size of the icons in the buttons.
 *
 * icon-color: Controls the color of the icons in the buttons.
 *
 * animation: Controls the transition animation when the item index is changed.
 *
 * duration: Controls only the duration of the transition animation when the item index is changed.
 */
export class VWCCarousel extends Component {
  static observedAttributes: string[] = [
    "outside",
    "autoslide",
    "button-width",
    "icon-size",
    "icon-color",
    "animation",
    "duration",
  ];
  prev: HTMLButtonElement;
  next: HTMLButtonElement;
  track: HTMLDivElement;
  index: number = 0;
  private timer: number = 0;

  constructor() {
    super();
    if (client) {
      init();
      const shadow = this.attachShadow({ mode: "open" });
      shadow.adoptedStyleSheets = [sheet];
      shadow.appendChild(template.content.cloneNode(true));
      this.prev = shadow.querySelector('button[id="prev"]');
      this.next = shadow.querySelector('button[id="next"]');
      this.track = shadow.querySelector('div[id="track"]');
    }
  }

  setAuto(delay: number): void {
    clearInterval(this.timer);
    this.timer = setInterval(() => this.next.click(), delay);
  }

  connectedCallback(): void {
    let items = this.children;
    this.prev.onclick = () => {
      this.index = this.index <= 0 ? items.length - 1 : this.index - 1;
      this.style.setProperty("--index", `${this.index}`);
    };
    this.next.onclick = () => {
      this.index = this.index >= items.length - 1 ? 0 : this.index + 1;
      this.style.setProperty("--index", `${this.index}`);
    };
  }

  disconnectedCallback(): void {
    this.prev.onclick = null;
    this.next.onclick = null;
    clearInterval(this.timer);
  }

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue === newValue) return;
    switch (name) {
      case "outside":
        console.log(`outside attribute: ${newValue}`);
        if (newValue === "") {
          this.prev.classList.add("outside");
          this.next.classList.add("outside");
        } else {
          this.prev.classList.remove("outside");
          this.next.classList.remove("outside");
        }
        break;
      case "autoslide":
        if (newValue === "") {
          this.setAuto(5000);
        } else {
          let delay = parseInt(newValue, 10);
          this.setAuto(delay);
        }
        break;
      case "button-width":
        this.style.setProperty("--button-width", newValue);
        break;
      case "icon-size":
        this.style.setProperty("--icon-size", newValue);
        break;
      case "icon-color":
        this.style.setProperty("--icon-color", newValue);
        break;
      case "animation":
        this.style.setProperty("--animation", newValue);
        break;
      case "duration":
        this.style.setProperty("--duration", newValue);
        break;
      default:
        console.log(`Invalid VwcCarousel attribute: ${name}="${newValue}"`);
    }
  }
}
