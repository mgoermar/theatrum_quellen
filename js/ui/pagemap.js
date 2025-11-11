/*
  Based on pagemap v1.4.0 - https://larsjung.de/pagemap/
*/
class Pagemap {

    constructor(canvas, options) {
        this.canvas = canvas;
        this.body = document.querySelector('body');
        this.ctx = this.canvas.getContext('2d');

        const black = pc => `rgba(0,0,0,${pc / 100})`;
        this.settings = Object.assign({
            viewport: null,
            styles: {
                'header,footer,section,article': black(8),
                'h1,a': black(10),
                'h2,h3,h4': black(8)
            },
            markersLeft: {},
            markersRight: {},
            back: black(2),
            dragStrokeColor: black(50),
            dragStrokeWidth: 70
        }, options);

        this.viewport = this.settings.viewport;
        this.rootRect = null;
        this.viewRect = null;
        this.scaleX = 0;
        this.scaleY = 0;
        this.dragRx = 0;
        this.dragRy = 0;
    }

    listener = (el, method, types, fn) => {
        types.split(/\s+/).forEach(type => el[method](type, fn));
    }

    turnListenerOn = (el, types, fn) => {
        this.listener(el, 'addEventListener', types, fn);
    }

    turnListenerOff = (el, types, fn) => {
        this.listener(el, 'removeEventListener', types, fn);
    }

    getRect = (x, y, w, h) => {
        return {x, y, w, h};
    }

    calcRectRelTo = (rect, pos = {x: 0, y: 0}) => {
        return this.getRect(rect.x - pos.x, rect.y - pos.y, rect.w, rect.h);
    }

    getElOffset = el => {
        const br = el.getBoundingClientRect();
        return {x: br.left + window.scrollX, y: br.top + window.scrollY};
    }

    getRectOfEl = el => {
        const {x, y} = this.getElOffset(el);
        return this.getRect(x, y, el.offsetWidth, el.offsetHeight);
    }

    getRectOfViewport = el => {
        const {x, y} = this.getElOffset(el);
        return this.getRect(x + el.clientLeft, y + el.clientTop, el.clientWidth, el.clientHeight);
    }

    getRectOfContent = el => {
        const {x, y} = this.getElOffset(el);
        return this.getRect(x + el.clientLeft - el.scrollLeft, y + el.clientTop - el.scrollTop,
            el.scrollWidth, el.scrollHeight);
    }

    calcScale = (w, h) => {
        return this.canvas.clientHeight / h;
    }

    resizeCanvas = (w, h) => {
        this.canvas.width = w;
        this.canvas.height = h;
        this.canvas.style.width = `${w}px`;
        this.canvas.style.height = `${h}px`;
    }

    find = sel => {
        return Array.from((this.viewport || window.document).querySelectorAll(sel));
    }

    drawRect = (rect, col) => {
        if (col) {
            this.ctx.beginPath();
            this.ctx.rect(rect.x, rect.y, rect.w, rect.h);
            this.ctx.fillStyle = col;
            this.ctx.fill();
        }
    }

    drawStroke = (rect, col, width) => {
        this.ctx.beginPath();
        this.ctx.rect(rect.x, rect.y, rect.w, rect.h);
        this.ctx.lineWidth = width;
        this.ctx.strokeStyle = col;
        this.ctx.stroke();
    }

    drawMarker = (drawLeft, rect, col) => {
        const markerWidth= col.markerSize / this.scaleX;
        const markerHeight = col.markerSize / this.scaleY;

        let x;
        if (drawLeft) {
            x = markerWidth;
        } else {
            x = this.viewRect.w - markerWidth;
        }
        const y = rect.y + (rect.h / 2);
        this.ctx.beginPath();
        this.ctx.moveTo(x, y);
        if (drawLeft) {
            this.ctx.lineTo(0, y + (markerHeight / 2));
            this.ctx.lineTo(0, y - (markerHeight / 2));
            this.ctx.lineTo(x, y);
        } else {
            this.ctx.lineTo(x + markerWidth, y + (markerHeight / 2));
            this.ctx.lineTo(x + markerWidth, y - (markerHeight / 2));
            this.ctx.lineTo(x, y);
        }

        this.ctx.fillStyle = col.fillColor;
        this.ctx.strokeStyle = col.strokeColor;
        this.ctx.lineWidth = col.strokeWidth;
        this.ctx.fill();
        this.ctx.stroke();
    }

    applyStyles = styles => {
        Object.keys(styles).forEach(sel => {
            const col = styles[sel];
            this.find(sel).forEach(el => {

                // HACK: There is some issue since Safari 17.4 (other browsers?) where the height is incorrectly reported
                const rectOfEl = this.getRectOfEl(el);
                if (el.parentElement.offsetHeight < rectOfEl.h) {
                    return;
                }
                
                this.drawRect(this.calcRectRelTo(this.getRectOfEl(el), this.rootRect), col);
            });
        });
    }

    applyMarkers = (drawLeft, styles) => {
        Object.keys(styles).forEach(sel => {
            const col = styles[sel];
            this.find(sel).forEach(el => {
                this.drawMarker(drawLeft, this.calcRectRelTo(this.getRectOfEl(el), this.rootRect), col);
            });
        });
    }

    draw = () => {
        this.rootRect = this.getRectOfContent(this.viewport);
        this.viewRect = this.getRectOfViewport(this.viewport);

        const scale = this.calcScale(this.rootRect.w, this.rootRect.h);
        this.scaleX = scale;
        this.scaleY = scale;

        if (scale < 0.04) {
            this.scaleX = 0.04
        }

        this.resizeCanvas(this.rootRect.w * this.scaleX, this.rootRect.h * this.scaleY);
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.scale(this.scaleX, this.scaleY);
        this.drawRect(this.calcRectRelTo(this.rootRect, this.rootRect), this.settings.back);

        this.applyStyles(this.settings.styles);
        this.applyMarkers(true, this.settings.markersLeft);
        this.applyMarkers(false, this.settings.markersRight);
        this.drawStroke(this.calcRectRelTo(this.viewRect, this.rootRect), this.settings.dragStrokeColor,
            this.settings.dragStrokeWidth);
    }

    onDrag = ev => {
        ev.preventDefault();
        const cr = this.getRectOfViewport(this.canvas);
        const x = (ev.pageX - cr.x) / this.scaleX - this.viewRect.w * this.dragRx;
        const y = (ev.pageY - cr.y) / this.scaleY - this.viewRect.h * this.dragRy;

        if (this.viewport) {
            this.viewport.scrollLeft = x;
            this.viewport.scrollTop = y;
        } else {
            window.scrollTo(x, y);
        }
        this.draw();
    }

    onDragEnd = ev => {
        this.canvas.style.cursor = 'pointer';
        this.body.style.cursor = 'auto';
        this.turnListenerOff(window, 'mousemove', this.onDrag);
        this.turnListenerOff(window, 'mouseup', this.onDragEnd);
        this.onDrag(ev);
    }

    onDragStart = ev => {
        const cr = this.getRectOfViewport(this.canvas);
        const vr = this.calcRectRelTo(this.viewRect, this.rootRect);
        this.dragRx = ((ev.pageX - cr.x) / this.scaleX - vr.x) / vr.w;
        this.dragRy = ((ev.pageY - cr.y) / this.scaleY - vr.y) / vr.h;
        if (this.dragRx < 0 || this.dragRx > 1 || this.dragRy < 0 || this.dragRy > 1) {
            this.dragRx = 0.5;
            this.dragRy = 0.5;
        }

        this.canvas.style.cursor = 'crosshair';
        this.body.style.cursor = 'crosshair';
        this.turnListenerOn(window, 'mousemove', this.onDrag);
        this.turnListenerOn(window, 'mouseup', this.onDragEnd);
        this.onDrag(ev);
    }

    init() {
        this.canvas.style.cursor = 'pointer';
        this.turnListenerOn(this.canvas, 'mousedown', this.onDragStart);
        this.turnListenerOn(this.viewport || window, 'load resize scroll', this.draw);
        this.draw();

        // The size of the pagemap depends on the length of the source text and needs to be negotiated between the
        // source text div and the pagemap div. This can be tricky. A simple hack is to draw two times with a small
        // delay to fix small differences in size after the first pass. Not ideal but fine for now.
        setTimeout(() => {
            this.draw();
        }, 500);
    }
}

export { Pagemap }