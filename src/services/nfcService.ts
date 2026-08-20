/**
 * NFC and Audio/Haptic Alert Service
 * Handles Web NFC API (NDEFReader) on supported Android Chrome browsers,
 * audio chimes / alarm synthesizers, and vibration.
 */

export interface NfcScanResult {
  rawText: string;
  callSign: string;
  serialNumber?: string;
}

// Audio tone synthesizer using Web Audio API
class SoundController {
  private audioCtx: AudioContext | null = null;

  private initCtx() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
  }

  public playAccessGranted() {
    try {
      this.initCtx();
      if (!this.audioCtx) return;
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';

      // Pleasant double high chime (523Hz -> 784Hz)
      osc1.frequency.setValueAtTime(523.25, now); // C5
      osc1.frequency.setValueAtTime(783.99, now + 0.12); // G5

      osc2.frequency.setValueAtTime(659.25, now); // E5
      osc2.frequency.setValueAtTime(1046.5, now + 0.12); // C6

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.45);
      osc2.stop(now + 0.45);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  public playAccessDenied() {
    try {
      this.initCtx();
      if (!this.audioCtx) return;
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sawtooth';
      // Low dual warning buzzer
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(180, now + 0.15);
      osc.frequency.setValueAtTime(220, now + 0.3);

      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.55);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  public speakArabic(text: string) {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ar-SA';
        utterance.rate = 1.05;
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.warn('Speech error:', e);
    }
  }

  public vibrate(pattern: number[] = [150, 80, 150]) {
    try {
      if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch (e) {
      // Ignored
    }
  }
}

export const sounds = new SoundController();

/**
 * Check if Web NFC is supported in the current browser/device
 */
export const isNfcSupported = (): boolean => {
  return typeof window !== 'undefined' && 'NDEFReader' in window;
};

/**
 * Extract clean Call Sign from raw NFC text record payload
 * If it contains prefixes like "RADA-SEC::" or "NFC::" it strips them
 */
export const cleanCallSignFromNfc = (raw: string): string => {
  if (!raw) return '';
  let cleaned = raw.trim();
  if (cleaned.startsWith('RADA-SEC::')) {
    cleaned = cleaned.replace('RADA-SEC::', '');
  } else if (cleaned.startsWith('RADA::')) {
    cleaned = cleaned.replace('RADA::', '');
  } else if (cleaned.startsWith('NFC::')) {
    cleaned = cleaned.replace('NFC::', '');
  }
  return cleaned.trim();
};

/**
 * Format Call Sign to write onto NFC card
 * Writes only the Call Sign text so that any normal phone scanner reading the card
 * only sees the code/callsign (e.g. "ردع-صقر-01") without any personal secrets!
 */
export const formatNfcWritePayload = (callSign: string): string => {
  return callSign.trim();
};

export class WebNfcManager {
  private ndefReader: any = null;
  private abortController: AbortController | null = null;
  private isScanning: boolean = false;

  public async startScanning(onRead: (result: NfcScanResult) => void, onError: (err: string) => void): Promise<boolean> {
    if (!isNfcSupported()) {
      onError('خاصية Web NFC غير مدعومة في هذا المتصفح. يرجى استخدام متصفح Chrome على هاتف أندرويد مع تفعيل الـ NFC، أو استخدام قارئ الكود اليدوي والمحاكي.');
      return false;
    }

    try {
      this.stopScanning();
      this.abortController = new AbortController();
      const NDEFReaderClass = (window as any).NDEFReader;
      this.ndefReader = new NDEFReaderClass();

      await this.ndefReader.scan({ signal: this.abortController.signal });
      this.isScanning = true;

      this.ndefReader.onreading = (event: any) => {
        try {
          const serialNumber = event.serialNumber || '';
          let rawText = '';

          if (event.message && event.message.records) {
            for (const record of event.message.records) {
              if (record.recordType === 'text') {
                const textDecoder = new TextDecoder(record.encoding || 'utf-8');
                rawText = textDecoder.decode(record.data);
                break;
              } else if (record.recordType === 'url') {
                const textDecoder = new TextDecoder();
                rawText = textDecoder.decode(record.data);
                break;
              } else if (record.data) {
                const textDecoder = new TextDecoder();
                rawText = textDecoder.decode(record.data);
                break;
              }
            }
          }

          const callSign = cleanCallSignFromNfc(rawText || serialNumber);
          onRead({
            rawText,
            callSign,
            serialNumber,
          });
        } catch (e: any) {
          console.error('Error decoding NFC record:', e);
          onError('خطأ في فك ترميز بيانات البطاقة');
        }
      };

      this.ndefReader.onreadingerror = () => {
        onError('حدث خطأ أثناء قراءة بطاقة الـ NFC. يرجى إعادة تقريب البطاقة بهدوء.');
      };

      return true;
    } catch (err: any) {
      this.isScanning = false;
      onError(`فشل بدء تشغيل لاقط الـ NFC: ${err.message || err}`);
      return false;
    }
  }

  public stopScanning(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    this.isScanning = false;
    this.ndefReader = null;
  }

  public async writeToCard(callSign: string): Promise<{ success: boolean; message: string }> {
    if (!isNfcSupported()) {
      return {
        success: false,
        message: 'خاصية Web NFC غير مدعومة في هذا المتصفح. لكتابة البطاقات يرجى استخدام متصفح Chrome على هاتف أندرويد يدعم NFC.',
      };
    }

    try {
      const NDEFReaderClass = (window as any).NDEFReader;
      const writer = new NDEFReaderClass();
      const payload = formatNfcWritePayload(callSign);

      // Writes plain NDEF text record containing only the Call Sign code
      await writer.write({
        records: [
          {
            recordType: 'text',
            data: payload,
          },
        ],
      });

      return {
        success: true,
        message: `تمت برمجة وكتابة النداء [ ${callSign} ] بنجاح على بطاقة الـ NFC!`,
      };
    } catch (err: any) {
      return {
        success: false,
        message: `فشل كتابة البيانات على البطاقة: ${err.message || 'يرجى ملامسة البطاقة باستمرار حتى اكتمال البرمجة'}`,
      };
    }
  }

  public getStatus(): boolean {
    return this.isScanning;
  }
}

export const nfcManager = new WebNfcManager();
