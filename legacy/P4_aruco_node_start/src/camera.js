import { setStatus } from './dom.js';

export class CameraController {
  constructor({ video, select, status, processCanvas, overlayCanvas, processWidth }) {
    this.video = video;
    this.select = select;
    this.status = status;
    this.processCanvas = processCanvas;
    this.overlayCanvas = overlayCanvas;
    this.processWidth = processWidth;
    this.stream = null;
    this.running = false;
  }

  async listCameras() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const current = this.select.value;
      this.select.innerHTML = '';
      devices.filter((x) => x.kind === 'videoinput').forEach((camera, i) => {
        const option = document.createElement('option');
        option.value = camera.deviceId;
        option.textContent = camera.label || ('Kamera ' + (i + 1));
        this.select.appendChild(option);
      });
      if (current) this.select.value = current;
    } catch (_) {}
  }

  async start() {
    const constraints = {
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 } }
    };
    if (this.select.value) constraints.video.deviceId = { exact: this.select.value };

    try {
      if (this.stream) this.stream.getTracks().forEach((track) => track.stop());
      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.video.srcObject = this.stream;
      await this.video.play();
      await this.listCameras();

      const vw = this.video.videoWidth;
      const vh = this.video.videoHeight;
      this.processCanvas.width = this.processWidth;
      this.processCanvas.height = Math.round(this.processWidth * vh / vw);
      this.overlayCanvas.width = vw;
      this.overlayCanvas.height = vh;

      this.running = true;
      setStatus(this.status, `${vw}×${vh} — gatavs`, 'ok');
      return true;
    } catch (error) {
      setStatus(this.status, 'Kļūda: ' + error.message + ' (vajag HTTPS vai localhost)', 'warn');
      return false;
    }
  }
}
