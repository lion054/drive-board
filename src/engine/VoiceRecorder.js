export default class VoiceRecorder {
  constructor() {
    this.mediaRecorder = null;
    this.chunks = [];
    this.stream = null;
    this._recording = false;
  }

  get isRecording() {
    return this._recording;
  }

  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.chunks = [];
      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : "audio/webm",
        audioBitsPerSecond: 32000, // Low bitrate to fit localStorage
      });

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.chunks.push(e.data);
      };

      this.mediaRecorder.start(1000); // Collect chunks every second
      this._recording = true;
      return true;
    } catch (err) {
      console.warn("Microphone access denied:", err);
      return false;
    }
  }

  stop() {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === "inactive") {
        resolve(null);
        return;
      }

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: this.mediaRecorder.mimeType });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result.split(",")[1];
          // Clean up
          if (this.stream) {
            this.stream.getTracks().forEach((t) => t.stop());
            this.stream = null;
          }
          this._recording = false;
          resolve({
            audioData: base64,
            audioMimeType: this.mediaRecorder.mimeType,
          });
        };
        reader.readAsDataURL(blob);
      };

      this.mediaRecorder.stop();
    });
  }

  cancel() {
    if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
      this.mediaRecorder.stop();
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this._recording = false;
    this.chunks = [];
  }
}

// Audio playback helper for replay
export class AudioPlayer {
  constructor(base64Data, mimeType) {
    const binary = atob(base64Data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: mimeType });
    this.audio = new Audio(URL.createObjectURL(blob));
  }

  play(offset = 0) {
    this.audio.currentTime = offset;
    this.audio.play().catch(() => {});
  }

  pause() {
    this.audio.pause();
  }

  seekTo(pct) {
    if (this.audio.duration) {
      this.audio.currentTime = pct * this.audio.duration;
    }
  }

  setSpeed(rate) {
    this.audio.playbackRate = rate;
  }

  setMuted(muted) {
    this.audio.muted = muted;
  }

  destroy() {
    this.audio.pause();
    URL.revokeObjectURL(this.audio.src);
  }
}
