#!/usr/bin/env python3
"""Records the narration for OpenOnboarding: one MP3 per lesson and voice.json, which holds when each paragraph starts.

The words come from src/_data/onboarding.js, so change the text there and run this again for the lessons you changed:

    pip install kokoro-onnx soundfile          (Kokoro, Apache-2.0, https://github.com/hexgrad/kokoro)
    python tools/narrate-onboarding.py MODEL.onnx VOICES.bin [lesson-id ...]

The model files are on https://github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0). Needs ffmpeg and node.
"""
import hashlib, json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'onboarding' / 'voice'
VOICE = 'af_heart'
# how a few things should be said, where the written form trips the voice up
SAY = [('w/cm', 'W C M'), ('°F', 'degrees Fahrenheit'), ('1-800-321-6742', '1 800, 3 2 1, 6 7 4 2'), ('(psi)', ''), ('or psi.', 'or P S I.'),
       ('psi', 'P S I'), ('ACI', 'A C I'), ('ASTM', 'A S T M'), ('NRMCA', 'N R M C A'), ('NPCA', 'N P C A'), ('PCI', 'P C I'), ('EPDs', 'E P Ds'), ('EPD', 'E P D'), ('SCMs', 'S C Ms'),
       ('OpenBatch', 'Open Batch'), ('OpenTerminology', 'Open Terminology'), ('OpenCalendar', 'Open Calendar'), ('OSHA', 'Osha'), ('“', '"'), ('”', '"'), ('’', "'")]


def spoken(t):
    for a, b in SAY:
        t = t.replace(a, b)
    return t


def main():
    model, voices, only = sys.argv[1], sys.argv[2], sys.argv[3:]
    data = json.loads(subprocess.check_output(['node', '-p', "JSON.stringify(require('./src/_data/onboarding.js').lessons.map(l=>({id:l.id,title:l.title,say:l.say})))"], cwd=ROOT))
    book = OUT / 'voice.json'
    done = json.loads(book.read_text()) if book.exists() else {}
    k = Kokoro(model, voices)
    for l in data:
        if only and l['id'] not in only:
            continue
        parts, starts, at, rate = [], [], 0.0, 24000
        for i, t in enumerate(l['say']):
            wav, rate = k.create(spoken(t), voice=VOICE, speed=1.0, lang='en-us')
            gap = np.zeros(int(rate * (.75 if i == 0 or i == len(l['say']) - 2 else .5)), dtype=wav.dtype)
            starts.append(round(at, 2))
            parts += [wav, gap]
            at += (len(wav) + len(gap)) / rate
        with tempfile.NamedTemporaryFile(suffix='.wav') as f:
            sf.write(f.name, np.concatenate(parts), rate)
            # the file name carries a stamp, so a browser never plays an old recording with new words
            name = f"{l['id']}-{hashlib.sha256(json.dumps([l['say'], VOICE, SAY]).encode()).hexdigest()[:8]}.mp3"
            for old in OUT.glob(f"{l['id']}-????????.mp3"):
                old.unlink()
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1', '-b:a', '56k', str(OUT / name)], check=True)
        done[l['id']] = {'file': name, 'seconds': round(at), 'starts': starts}
        print(l['id'], round(at), 's')
        book.write_text(json.dumps(done, indent=1) + '\n')


main()
