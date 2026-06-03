/* camera.js — Camera access + Tesseract.js OCR pipeline */

const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

class CameraScanner {
  constructor(options = {}) {
    this.videoEl     = options.videoEl;
    this.canvasEl    = options.canvasEl || document.createElement('canvas');
    this.onText      = options.onText || (() => {});
    this.onStatus    = options.onStatus || (() => {});
    this.onError     = options.onError || (() => {});
    this.stream      = null;
    this.worker      = null;
    this.isReady     = false;
    this._loadTesseract();
  }

  async _loadTesseract() {
    if (window.Tesseract) { await this._initWorker(); return; }
    const script = document.createElement('script');
    script.src = TESSERACT_CDN;
    script.onload = () => this._initWorker();
    script.onerror = () => this.onError('Failed to load OCR engine');
    document.head.appendChild(script);
  }

  async _initWorker() {
    try {
      this.onStatus('Loading OCR engine…');
      this.worker = await Tesseract.createWorker('eng', 1, {
        logger: m => {
          if (m.status === 'recognizing text') {
            this.onStatus(`Scanning… ${Math.round(m.progress * 100)}%`);
          }
        }
      });
      this.isReady = true;
      this.onStatus('OCR ready');
    } catch (e) {
      this.onError('OCR init failed: ' + e.message);
    }
  }

  async startCamera() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      this.videoEl.srcObject = this.stream;
      await this.videoEl.play();
      return true;
    } catch (e) {
      const msg = e.name === 'NotAllowedError'
        ? 'Camera access denied. Please allow camera permissions.'
        : 'Camera not available on this device.';
      this.onError(msg);
      return false;
    }
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
    if (this.videoEl) this.videoEl.srcObject = null;
  }

  captureFrame() {
    const video = this.videoEl;
    if (!video || video.readyState < 2) {
      this.onError('Camera not ready yet');
      return null;
    }
    this.canvasEl.width  = video.videoWidth;
    this.canvasEl.height = video.videoHeight;
    const ctx = this.canvasEl.getContext('2d');
    ctx.drawImage(video, 0, 0);
    return this.canvasEl.toDataURL('image/png');
  }

  async scanFrame() {
    if (!this.isReady) { this.onError('OCR engine still loading, please wait…'); return; }
    const imageData = this.captureFrame();
    if (!imageData) return;

    this.onStatus('Recognizing ingredients…');
    try {
      const result = await this.worker.recognize(imageData);
      const rawText = result.data.text;
      const parsed  = this._parseIngredients(rawText);
      this.onText(rawText, parsed);
      return parsed;
    } catch (e) {
      this.onError('OCR recognition failed: ' + e.message);
    }
  }

  async scanImageFile(file) {
    if (!this.isReady) { this.onError('OCR engine still loading, please wait…'); return; }
    this.onStatus('Processing uploaded image…');
    try {
      const result = await this.worker.recognize(file);
      const rawText = result.data.text;
      const parsed  = this._parseIngredients(rawText);
      this.onText(rawText, parsed);
      return parsed;
    } catch (e) {
      this.onError('OCR recognition failed: ' + e.message);
    }
  }

  _parseIngredients(text) {
    // Remove noise words
    let clean = text
      .replace(/ingredients?[:\s]*/gi, '')
      .replace(/ingr[eé]dients?[:\s]*/gi, '')
      .replace(/contains?[:\s]*/gi, '')
      .replace(/\n+/g, ', ')
      .replace(/[;|/]+/g, ',')
      .replace(/\s{2,}/g, ' ')
      .trim();

    return clean
      .split(',')
      .map(s => s.trim().replace(/^[\d\.\)\-]+\s*/, ''))
      .filter(s => s.length > 2 && !/^\d+$/.test(s))
      .slice(0, 60); // cap at 60 ingredients
  }

  async destroy() {
    this.stopCamera();
    if (this.worker) await this.worker.terminate();
  }
}

window.CameraScanner = CameraScanner;
