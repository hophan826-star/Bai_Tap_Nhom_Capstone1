/* 
   Liquid Button - bản gốc của Tamino Martinius
   https://dribbble.com/TaminoMartinius
    */
(function () {
  "use strict";

  const DESKTOP_MIN = 1024;

  const LiquidButton = class LiquidButton {
    constructor(optionsParam) {
      const options = optionsParam || {};
      this.tension = options.tension || 0.4;
      this.width = options.width || 200;
      this.height = options.height || 50;
      this.margin = options.margin || 40;
      this.padding = options.padding || 14;
      this.hoverFactor = options.hoverFactor || -0.1;
      this.gap = options.gap || 5;
      this.forceFactor = options.forceFactor || 0.2;
      this.color1 = options.color1 || "#36DFE7";
      this.color2 = options.color2 || "#8F17E1";
      this.color3 = options.color3 || "#E509E6";
      this.textColor = options.textColor || "#FFFFFF";
      this.font = options.font || "600 %fpx 'Jost', sans-serif";
      this.layers = [
        { points: [], viscosity: 0.5, mouseForce: 100, forceLimit: 2 },
        { points: [], viscosity: 0.8, mouseForce: 150, forceLimit: 3 },
      ];
      this.text = options.text || "Button";
      this.canvas = options.canvas || document.createElement("canvas");
      this.context = this.canvas.getContext("2d");
      this.wrapperElement = options.wrapperElement || document.body;
      if (!this.canvas.parentElement) {
        this.wrapperElement.append(this.canvas);
      }
      this.touches = [];
      this.noise = options.noise || 0;
      this.running = true;
      this.canvas.addEventListener("mousemove", this.mousemove);
      this.canvas.addEventListener("mouseout", this.mouseout);
      this.initOrigins();
      this.animate();
    }

    get mousemove() {
      return (e) => {
        this.touches = [{ x: e.offsetX, y: e.offsetY, z: 0, force: 1 }];
      };
    }

    get mouseout() {
      return () => {
        this.touches = [];
      };
    }

    get raf() {
      return (
        this.__raf ||
        (this.__raf = (
          window.requestAnimationFrame ||
          window.webkitRequestAnimationFrame ||
          window.mozRequestAnimationFrame ||
          function (callback) {
            setTimeout(callback, 10);
          }
        ).bind(window))
      );
    }

    stop() {
      this.running = false;
    }

    distance(p1, p2) {
      return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
    }

    update() {
      for (let layerIndex = 0; layerIndex < this.layers.length; layerIndex++) {
        const layer = this.layers[layerIndex];
        const points = layer.points;
        for (let pointIndex = 0; pointIndex < points.length; pointIndex++) {
          const point = points[pointIndex];
          const dx = point.ox - point.x + (Math.random() - 0.5) * this.noise;
          const dy = point.oy - point.y + (Math.random() - 0.5) * this.noise;
          const d = Math.sqrt(dx * dx + dy * dy);
          const f = d * this.forceFactor;
          point.vx += f * (dx / d || 0);
          point.vy += f * (dy / d || 0);
          for (
            let touchIndex = 0;
            touchIndex < this.touches.length;
            touchIndex++
          ) {
            const touch = this.touches[touchIndex];
            let mouseForce = layer.mouseForce;
            if (
              touch.x > this.margin &&
              touch.x < this.margin + this.width &&
              touch.y > this.margin &&
              touch.y < this.margin + this.height
            ) {
              mouseForce *= -this.hoverFactor;
            }
            const mx = point.x - touch.x;
            const my = point.y - touch.y;
            const md = Math.sqrt(mx * mx + my * my);
            const mf = Math.max(
              -layer.forceLimit,
              Math.min(layer.forceLimit, (mouseForce * touch.force) / md),
            );
            point.vx += mf * (mx / md || 0);
            point.vy += mf * (my / md || 0);
          }
          point.vx *= layer.viscosity;
          point.vy *= layer.viscosity;
          point.x += point.vx;
          point.y += point.vy;
        }
        for (let pointIndex = 0; pointIndex < points.length; pointIndex++) {
          const prev = points[(pointIndex + points.length - 1) % points.length];
          const point = points[pointIndex];
          const next = points[(pointIndex + points.length + 1) % points.length];
          const dPrev = this.distance(point, prev);
          const dNext = this.distance(point, next);
          const line = { x: next.x - prev.x, y: next.y - prev.y };
          const dLine = Math.sqrt(line.x * line.x + line.y * line.y);
          point.cPrev = {
            x: point.x - (line.x / dLine) * dPrev * this.tension,
            y: point.y - (line.y / dLine) * dPrev * this.tension,
          };
          point.cNext = {
            x: point.x + (line.x / dLine) * dNext * this.tension,
            y: point.y + (line.y / dLine) * dNext * this.tension,
          };
        }
      }
    }

    animate() {
      if (!this.running) return;
      this.raf(() => {
        this.update();
        this.draw();
        this.animate();
      });
    }

    draw() {
      this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
      for (let layerIndex = 0; layerIndex < this.layers.length; layerIndex++) {
        const layer = this.layers[layerIndex];
        if (layerIndex === 1) {
          if (this.touches.length > 0) {
            const gx = this.touches[0].x;
            const gy = this.touches[0].y;
            layer.color = this.context.createRadialGradient(
              gx,
              gy,
              this.height * 2,
              gx,
              gy,
              0,
            );
            layer.color.addColorStop(0, this.color2);
            layer.color.addColorStop(1, this.color3);
          } else {
            layer.color = this.color2;
          }
        } else {
          layer.color = this.color1;
        }
        const points = layer.points;
        this.context.fillStyle = layer.color;
        this.context.beginPath();
        this.context.moveTo(points[0].x, points[0].y);
        for (let pointIndex = 1; pointIndex < points.length; pointIndex += 1) {
          this.context.bezierCurveTo(
            points[(pointIndex + 0) % points.length].cNext.x,
            points[(pointIndex + 0) % points.length].cNext.y,
            points[(pointIndex + 1) % points.length].cPrev.x,
            points[(pointIndex + 1) % points.length].cPrev.y,
            points[(pointIndex + 1) % points.length].x,
            points[(pointIndex + 1) % points.length].y,
          );
        }
        this.context.fill();
      }
      this.context.fillStyle = this.textColor;
      this.context.font = this.font.replace(
        "%f",
        this.height - this.padding * 2,
      );
      this.context.textAlign = "center";
      this.context.textBaseline = "middle";
      this.context.fillText(
        this.text,
        this.canvas.width / 2,
        this.canvas.height / 2,
        this.width - this.padding * 2,
      );
    }

    createPoint(x, y) {
      return { x: x, y: y, ox: x, oy: y, vx: 0, vy: 0 };
    }

    initOrigins() {
      this.canvas.width = this.width + this.margin * 2;
      this.canvas.height = this.height + this.margin * 2;
      for (let layerIndex = 0; layerIndex < this.layers.length; layerIndex++) {
        const layer = this.layers[layerIndex];
        const points = [];
        for (
          let x = ~~(this.height / 2);
          x < this.width - ~~(this.height / 2);
          x += this.gap
        ) {
          points.push(this.createPoint(x + this.margin, this.margin));
        }
        for (
          let alpha = ~~(this.height * 1.25);
          alpha >= 0;
          alpha -= this.gap
        ) {
          const angle = (Math.PI / ~~(this.height * 1.25)) * alpha;
          points.push(
            this.createPoint(
              (Math.sin(angle) * this.height) / 2 +
                this.margin +
                this.width -
                this.height / 2,
              (Math.cos(angle) * this.height) / 2 +
                this.margin +
                this.height / 2,
            ),
          );
        }
        for (
          let x = this.width - ~~(this.height / 2) - 1;
          x >= ~~(this.height / 2);
          x -= this.gap
        ) {
          points.push(
            this.createPoint(x + this.margin, this.margin + this.height),
          );
        }
        for (
          let alpha = 0;
          alpha <= ~~(this.height * 1.25);
          alpha += this.gap
        ) {
          const angle = (Math.PI / ~~(this.height * 1.25)) * alpha;
          points.push(
            this.createPoint(
              this.height -
                (Math.sin(angle) * this.height) / 2 +
                this.margin -
                this.height / 2,
              (Math.cos(angle) * this.height) / 2 +
                this.margin +
                this.height / 2,
            ),
          );
        }
        layer.points = points;
      }
    }
  };

  const VARIANTS = {
    primary: { color1: "#ffd0a1", color2: "#F7941E", color3: "#ED145B" },
    secondary: { color1: "#a6ede9", color2: "#1CBBB4", color3: "#0a6375" },
    green: { color1: "#c4e6ad", color2: "#73BE48", color3: "#1CBBB4" },
    destructive: { color1: "#ffb0c9", color2: "#ED145B", color3: "#F7941E" },
    original: { color1: "#36DFE7", color2: "#8F17E1", color3: "#E509E6" },
  };

  const registry = [];

  function buildOne(entry) {
    const { el } = entry;
    const rect = el.getBoundingClientRect();
    const height = Math.max(44, Math.round(rect.height));
    const width = Math.max(120, Math.round(rect.width));
    const margin = Math.round(height * 0.9);
    const colors = VARIANTS[entry.variant] || VARIANTS.primary;

    const canvas = document.createElement("canvas");
    canvas.className = "liquid-canvas";
    entry.holder.appendChild(canvas);

    const instance = new LiquidButton({
      canvas: canvas,
      wrapperElement: entry.holder,
      text: entry.text,
      width: width,
      height: height,
      margin: margin,
      color1: colors.color1,
      color2: colors.color2,
      color3: colors.color3,
      textColor: entry.textColor || "#FFFFFF",
    });

    canvas.style.width = canvas.width + "px";
    canvas.style.height = canvas.height + "px";

    // Căn tâm canvas trùng tâm NÚT GỐC (không theo holder) để không lệch dọc.
    const rb = el.getBoundingClientRect();
    const rh = entry.holder.getBoundingClientRect();
    const cx = rb.left - rh.left + rb.width / 2;
    const cy = rb.top - rh.top + rb.height / 2;
    canvas.style.left = cx + "px";
    canvas.style.top = cy + "px";

    entry.canvas = canvas;
    entry.instance = instance;
    entry.holder.classList.add("is-liquid-on");
  }

  function destroyOne(entry) {
    if (entry.instance) {
      entry.instance.stop();
      entry.instance = null;
    }
    if (entry.canvas) {
      entry.canvas.remove();
      entry.canvas = null;
    }
    entry.holder.classList.remove("is-liquid-on");
  }

  function prepare(el) {
    if (el.dataset.liquidReady === "1") return null;
    el.dataset.liquidReady = "1";

    const text = (el.dataset.text || el.textContent || "Button").trim();
    const variant = el.dataset.variant || "primary";

    const holder = document.createElement("span");
    holder.className = "liquid-holder";
    el.parentNode.insertBefore(holder, el);
    holder.appendChild(el);
    el.classList.add("liquid-original");

    return {
      el,
      holder,
      canvas: null,
      instance: null,
      variant,
      text,
      textColor: el.dataset.textColor || "#FFFFFF",
    };
  }

  function isDesktop() {
    return window.innerWidth >= DESKTOP_MIN;
  }

  function syncState() {
    const desktop = isDesktop();
    registry.forEach((entry) => {
      const on = !!entry.instance;
      if (desktop && !on) buildOne(entry);
      else if (!desktop && on) destroyOne(entry);
    });
  }

  function initAll() {
    const nodes = document.querySelectorAll(".liquid-btn");
    nodes.forEach((el) => {
      const entry = prepare(el);
      if (entry) registry.push(entry);
    });
    syncState();

    let t = null;
    window.addEventListener("resize", () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (isDesktop()) {
          registry.forEach((entry) => {
            if (entry.instance) {
              destroyOne(entry);
              buildOne(entry);
            }
          });
        }
        syncState();
      }, 250);
    });
  }

  function boot() {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => setTimeout(initAll, 60));
    } else {
      setTimeout(initAll, 200);
    }
  }

  if (document.readyState === "complete") {
    boot();
  } else {
    window.addEventListener("load", boot);
  }

  window.LiquidButton = LiquidButton;
})();
