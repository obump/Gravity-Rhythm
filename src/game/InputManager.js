export default class InputManager {
  constructor(onInput, onDoubleInput = null) {
    this.onInput = onInput;
    this.onDoubleInput = onDoubleInput;
    this.enabled = false;
    this.lastPointerInputAt = 0;
    this.doubleClickWindow = 260;
    this.usesPointerEvents = typeof window !== 'undefined' && 'PointerEvent' in window;
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleTouchStart = this.handleTouchStart.bind(this);
  }

  start() {
    if (this.enabled) return;
    this.enabled = true;
    window.addEventListener('keydown', this.handleKeyDown, { capture: true });
    if (this.usesPointerEvents) {
      window.addEventListener('pointerdown', this.handlePointerDown, { capture: true });
    } else {
      window.addEventListener('mousedown', this.handleMouseDown, { capture: true });
      window.addEventListener('touchstart', this.handleTouchStart, { capture: true, passive: false });
    }
  }

  stop() {
    this.enabled = false;
    window.removeEventListener('keydown', this.handleKeyDown, { capture: true });
    if (this.usesPointerEvents) {
      window.removeEventListener('pointerdown', this.handlePointerDown, { capture: true });
    } else {
      window.removeEventListener('mousedown', this.handleMouseDown, { capture: true });
      window.removeEventListener('touchstart', this.handleTouchStart, { capture: true });
    }
  }

  shouldIgnoreTarget(event) {
    const path = event.composedPath?.() ?? [];
    return path.some((target) => (
      target instanceof HTMLElement
      && target.closest?.('button, input, label')
    ));
  }

  emit(source, event) {
    if (!this.enabled) return;
    if (this.shouldIgnoreTarget(event)) return;

    const now = performance.now();
    event.preventDefault?.();
    console.log(`[Input] ${source}`);

    const isPointerLike = source !== 'spacebar';
    if (isPointerLike) {
      const isDouble = this.lastPointerInputAt > 0 && now - this.lastPointerInputAt <= this.doubleClickWindow;
      if (isDouble && this.onDoubleInput) {
        console.log(`[Input] double-${source}`);
        this.lastPointerInputAt = 0;
        const consumed = this.onDoubleInput(source);
        if (consumed) return;
      } else {
        this.lastPointerInputAt = now;
      }
    }

    this.onInput(source);
  }

  handleKeyDown(event) {
    if (event.code !== 'Space' || event.repeat) return;
    this.emit('spacebar', event);
  }

  handlePointerDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    this.emit(event.pointerType || 'pointer', event);
  }

  handleMouseDown(event) {
    if (event.button !== 0) return;
    this.emit('mouse', event);
  }

  handleTouchStart(event) {
    this.emit('touch', event);
  }
}
