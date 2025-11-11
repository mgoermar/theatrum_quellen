/*
  Based on SimpleRange v1.0.13 - https://github.com/maxshuty/accessible-web-components
*/

const constants = Object.freeze({
    MIN: 'min',
    MAX: 'max',
    SLIDER_ID: 'minMaxSlider',
    MIN_LABEL_ID: `minLabel`,
    MAX_LABEL_ID: `maxLabel`,
    RANGE_STOPPED_EVENTS: ['mouseup', 'touchend', 'keyup'],
    CUSTOM_EVENT_TO_EMIT_NAME: 'range-changed',
    RANGE_INPUT_DATA_LABEL_MIN: 'data-range-input-label-min',
    RANGE_INPUT_DATA_LABEL_MAX: 'data-range-input-label-max',
});

const template = document.createElement('template');
template.innerHTML = `
    <style> 
      :host {
        --sliderColor: #cccccc;
        --sliderCircleSize: 15px;
        --sliderCircleColor: #1c2cdf;
        --sliderBorderColor: #8b8b8b;
        --sliderFocusBorderColor: #0074cc;
        --sliderCircleBorder: 1px solid var(--sliderBorderColor);
        --sliderCircleFocusBorder: 2px solid var(--sliderFocusBorderColor);
        --labelBeforeContent: '';
        --labelAfterContent: '';
        --labelFontSize: 16px;
        --labelFontWeight: bold;
      }
      
      .min-max-slider { 
        position: relative;
        width: 100%;
        text-align: center;
      }
         
      .min-max-slider > label {
        position: absolute;
        left: -10000px;
        top: auto;
        width: 1px;
        height: 1px;
        overflow: hidden;
      }
        
      .min-max-slider > .range-input {
        cursor: pointer;
        position: absolute;
        -webkit-appearance: none;
        appearance: none;
        outline: none !important;
        background: transparent;
        background-image: linear-gradient(to bottom, transparent 0%, transparent 30%, var(--sliderColor) 30%, var(--sliderColor) 60%, transparent 60%, transparent 100%)
      }
        
      .min-max-slider > .range-input::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: var(--sliderCircleSize);
        height: var(--sliderCircleSize);
        background-color: var(--sliderCircleColor);
        cursor: pointer;
        border: var(--sliderCircleBorder);
        border-radius: 100%;
      }
      
      .min-max-slider > .range-input::-moz-range-thumb {
        width: var(--sliderCircleSize);
        height: var(--sliderCircleSize);
        background-color: var(--sliderCircleColor);
        cursor: pointer;
        border: var(--sliderCircleBorder);
        border-radius: 100%;
      } 
        
      .min-max-slider > .range-input::-webkit-slider-runnable-track,  
      .min-max-slider > .range-input::-moz-range-track {
        cursor: pointer;
      }
        
      .min-max-slider > .range-input:focus::-webkit-slider-thumb {
        /* Accessible border on focus */
        border: var(--sliderCircleFocusBorder);
      }

      .min-max-slider > .range-input:focus::-moz-range-thumb {
          /* Accessible border on focus */
          border: var(--sliderCircleFocusBorder);
      }
        
      span.value {
        font-size: var(--labelFontSize);
        font-weight: var(--labelFontWeight);
        height: auto;
        display: inline-block;
      }

      span.value::before {
        content: var(--labelBeforeContent);
      }

      span.value::after {
        content: var(--labelAfterContent);
      }

      .range-input-dash-icon {
        padding: 0 0.5em;
      }

      .range-input-label {
          border: 1px solid #8b8b8b;
          border-radius: 4px;
          padding: 0.5em;
      }
    </style>
    
    <div id="${constants.SLIDER_ID}" class="min-max-slider"></div>
`;

class InputRange extends HTMLElement {
    constructor() {
        super();

        // Setting these variables so that we can clean up the event listeners
        // on the disconnectedCallback, you can't just remove an anonymous function
        // otherwise
        // this.emitRangeSelection = () => this.emitRange();
        this.onRangeInput = (el) => this.update(el.target);

        // Setting up the shadow DOM
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.appendChild(template.content.cloneNode(true));
    }

    get sliderId() {
        return this.getAttribute('id');
    }

    get minRange() {
        return (
            parseInt(this.getAttribute('min')) ||
            0
        );
    }
    set minRange(minimumRange) {
        this.setAttribute('min', minimumRange);
    }

    get maxRange() {
        return (
            parseInt(this.getAttribute('max')) ||
            1
        );
    }
    set maxRange(maximumRange) {
        this.setAttribute('max', maximumRange);
    }

    get selectedMin() {
        return (
            parseInt(this.getAttribute('selected-min')) ||
            -1
        );
    }

    set selectedMin(selectedMin) {
        this.setAttribute('selected-min', selectedMin);
    }

    get selectedMax() {
        return (
            parseInt(this.getAttribute('selected-max')) ||
            -1
        );
    }

    set selectedMax(selectedMax) {
        this.setAttribute('selected-max', selectedMax);
    }

    get hideLabel() {
        return this.hasAttribute('hide-label');
    }

    get sliderColor() {
        return this.getAttribute('slider-color');
    }

    get circleColor() {
        return this.getAttribute('circle-color');
    }

    get circleBorderColor() {
        // Altering the circle border color only
        return this.getAttribute('circle-border-color');
    }

    get circleFocusBorderColor() {
        // Altering the circle focus border color only
        return this.getAttribute('circle-focus-border-color');
    }

    get circleBorder() {
        // Altering the whole border
        return this.getAttribute('circle-border');
    }

    get circleFocusBorder() {
        // Altering the whole focus border
        return this.getAttribute('circle-focus-border');
    }

    get circleSize() {
        return this.getAttribute('circle-size');
    }

    get labelAfterContent() {
        // CSS ::after
        return this.getAttribute('label-after');
    }

    get labelBeforeContent() {
        // CSS ::before
        return this.getAttribute('label-before');
    }

    get labelFontWeight() {
        return this.getAttribute('label-font-weight');
    }

    get labelFontSize() {
        return this.getAttribute('label-font-size');
    }

    get numberLocale() {
        return this.getAttribute('number-locale');
    }

    connectedCallback() {
        this.init();
        const resizeObserver = new ResizeObserver(this.onResize(this));
        resizeObserver.observe(this.shadowRoot.querySelector('.min-max-slider'));
    }

    disconnectedCallback() {
        const slider = this.getEl(constants.SLIDER_ID);
        const min = slider.querySelector(`#${constants.MIN}`);
        this.removeEventListeners(min, ['input'], this.onRangeInput, false);
        const max = slider.querySelector(`#${constants.MAX}`);
        this.removeEventListeners(max, ['input'], this.onRangeInput, false);
    }

    dispatchCustomEvent(el, event) {
        const objToDispatchFrom = el ? el : window;
        objToDispatchFrom.dispatchEvent(event);
    }

    // Helper method to add event listeners for multiple events
    addMultipleEventListeners(element, events, handler) {
        events.forEach((e) => element.addEventListener(e, handler));
    }

    // Helper method to remove listeners for multiple events
    removeEventListeners(element, events, callBack, useCapture) {
        events.forEach((event) => {
            element.removeEventListener(event, callBack, useCapture);
        });
    }

    getAverage(min, max) {
        return Math.floor((min + max) / 2);
    }

    getEl(id) {
        return this.shadowRoot.getElementById(id);
    }

    // Setting the initial state of the application
    init() {
        const slider = this.getEl(constants.SLIDER_ID);
        this.setInitialSliderState(slider);

        const min = slider.querySelector(`#${constants.MIN}`);
        const max = slider.querySelector(`#${constants.MAX}`);

        this.setupPresetValues(min, max);
        this.createLabels(slider, min);

        let average;

        if (this.selectedMin !== -1 && this.selectedMax !== -1) {
            average = this.getAverage(this.selectedMin, this.selectedMax);
        } else {
            average = this.getAverage(this.minRange, this.maxRange);
        }

        this.draw(
            slider,
            average
        );

        // Adding update event that updates the range selector
        min.addEventListener('input', this.onRangeInput);
        max.addEventListener('input', this.onRangeInput);
    }

    // We are using currying because the `ResizeObserver` will call whatever
    // function you pass into it passing an `entries` object and if you need
    // to access `this` then you need to pass that into the function as well
    onResize(localThis) {
        return function (entries) {
            const slider = entries[0].target;
            localThis.update(slider.querySelector('.range-input'));
        };
    }

    // Sets the initial inner HTML of the slider. This is necessary because the init()
    // function appends other elements downstream and if we don't reset it then things
    // will end up getting duplicated
    setInitialSliderState(slider) {
        slider.innerHTML = `
      <label id="${constants.MIN_LABEL_ID}" for="${constants.MIN}">Minimum</label> 
      <input id="${constants.MIN}" class="range-input" name="${constants.MIN}" type="range" step="1" />
      <label id="${constants.MAX_LABEL_ID}" for="${constants.MAX}">Maximum</label>
      <input id="${constants.MAX}" class="range-input" name="${constants.MAX}" type="range" step="1" />
    `;
    }

    setupPresetValues(min, max) {
        const minValue =
            this.selectedMin && this.selectedMin < this.selectedMax
                ? this.selectedMin
                : this.minRange;

        const maxValue =
            this.selectedMax && this.selectedMax > this.selectedMin
                ? this.selectedMax
                : this.maxRange;

        min.setAttribute('data-value', minValue);
        max.setAttribute('data-value', maxValue);

        min.value = minValue;
        max.value = maxValue;
    }

    draw(slider, splitValue) {
        const min = slider.querySelector(`#${constants.MIN}`);
        min.setAttribute(constants.MIN, this.minRange);
        min.setAttribute(constants.MAX, splitValue);

        const max = slider.querySelector(`#${constants.MAX}`);
        max.setAttribute(constants.MIN, splitValue);
        max.setAttribute(constants.MAX, this.maxRange);

        const rangeWidth = slider.offsetWidth;
        const thumbSize = 20;

        min.style.width = `${parseInt(
            thumbSize +
            ((splitValue - this.minRange) / (this.maxRange - this.minRange)) *
            (rangeWidth - 2 * thumbSize)
        )}px`;
        max.style.width = `${parseInt(
            thumbSize +
            ((this.maxRange - splitValue) / (this.maxRange - this.minRange)) *
            (rangeWidth - 2 * thumbSize)
        )}px`;
        min.style.left = '0px';
        max.style.left = `${parseInt(min.style.width)}px`;

        const lower = slider.querySelector('.lower');

        let sliderHeight = min.offsetHeight;
        if (!this.hideLabel) {
            const offsetHeight = lower.offsetHeight;
            min.style.top = `${offsetHeight}px`;
            max.style.top = `${offsetHeight}px`;

            sliderHeight += offsetHeight;
        }

        slider.style.height = `${sliderHeight}px`;

        max.value = max.getAttribute('data-value');
        min.value = min.getAttribute('data-value');

        if (!this.hideLabel) {
            const upper = slider.querySelector('.upper');

            if (this.numberLocale) {
                lower.innerHTML = parseInt(
                    min.getAttribute('data-value')
                ).toLocaleString(this.numberLocale);
                upper.innerHTML = parseInt(
                    max.getAttribute('data-value')
                ).toLocaleString(this.numberLocale);
            } else {
                lower.innerHTML = min.getAttribute('data-value');
                upper.innerHTML = max.getAttribute('data-value');
            }
        }
    }

    update(el) {
        const slider = el.parentElement;

        let minQuerySelector;
        let maxQuerySelector;
        if (
            el.hasAttribute(constants.RANGE_INPUT_DATA_LABEL_MIN) ||
            el.hasAttribute(constants.RANGE_INPUT_DATA_LABEL_MAX)
        ) {
            minQuerySelector = `[${constants.RANGE_INPUT_DATA_LABEL_MIN}]`;
            maxQuerySelector = `[${constants.RANGE_INPUT_DATA_LABEL_MAX}]`;
        } else {
            minQuerySelector = `#${constants.MIN}`;
            maxQuerySelector = `#${constants.MAX}`;
        }

        let min = slider.querySelector(minQuerySelector);
        let max = slider.querySelector(maxQuerySelector);

        let minValue = Math.floor(parseInt(min.value));
        let maxValue = Math.floor(parseInt(max.value));

        this.selectedMin = minValue;
        this.selectedMax = maxValue;

        // Setting the inactive values before drawing
        let minSliderInput = slider.querySelector(`#${constants.MIN}`);
        minSliderInput.setAttribute('data-value', minValue);

        let maxSliderInput = slider.querySelector(`#${constants.MAX}`);
        maxSliderInput.setAttribute('data-value', maxValue);

        this.draw(slider, this.getAverage(minValue, maxValue));
    }

    createLabels(slider, min) {
        if (this.hideLabel) {
            return;
        }

        const labelType = 'span';
        let lower = document.createElement(labelType);
        let upper = document.createElement(labelType);

        // range-input-label & range-span-label's are created here:
        lower.classList.add(`range-${labelType}-label`, 'lower', 'value');
        upper.classList.add(`range-${labelType}-label`, 'upper', 'value');

        lower.appendChild(document.createTextNode(this.minRange));
        upper.appendChild(document.createTextNode(this.maxRange));

        slider.insertBefore(lower, min.previousElementSibling);
        slider.insertBefore(upper, min.previousElementSibling);

        // Adding a "-" symbol between the range inputs and labels since you cannot do
        // this via CSS pseudo (before/after) selectors on an input element and
        // we already use the pseudo selectors as a customization option for the labels
        let dashIcon = document.createElement('i');
        dashIcon.classList.add('range-input-dash-icon');
        dashIcon.setAttribute('aria-hidden', true);
        dashIcon.innerHTML = '&#65123';
        slider.insertBefore(
            dashIcon,
            min.previousElementSibling.previousElementSibling
        );
    }
}

window.customElements.define('input-range', InputRange);