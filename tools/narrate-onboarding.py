#!/usr/bin/env python3
"""Records the narration for OpenOnboarding: one MP3 per lesson and voice.json, which holds when each paragraph starts.

The words come from src/_data/onboarding.js, so change the text there and run this again for the lessons you changed:

    pip install qwen-tts faster-whisper librosa soundfile
    python tools/narrate-onboarding.py [lesson-id ...]

The voice is "the Texan". Nobody real was recorded: it was made from a written description with Qwen3-TTS (Apache-2.0,
https://github.com/QwenLM/Qwen3-TTS), and tools/onboarding-voice.flac is the clip that keeps it the same in every lesson.
Each part is transcribed again and compared with the text, and differences are printed. Listen to those, and record a part again with
another seed if it is wrong:  python tools/narrate-onboarding.py --seed 8 --part the-mix-02
Runs without a graphics card, at about three seconds of work for each second of speech. Needs ffmpeg and node. Parts are kept in .narration/.
"""
import argparse, difflib, hashlib, json, re, subprocess, tempfile
from pathlib import Path
import librosa, numpy as np, soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'onboarding' / 'voice'
WORK = ROOT / '.narration'
CLIP = ROOT / 'tools' / 'onboarding-voice.flac'
CLIP_WORDS = ("Each of those jobs asks for something different. A sidewalk has to survive winters. A bridge has to carry trucks. A tank has to hold "
              "water. So there isn't one concrete. There are thousands of mixtures, each worked out for a job.")
LOUDNESS = -16.5
# how a few things should be said, where the written form trips the voice up
SAY = [('Grade I.', 'Grade One.'), ('w/cm', 'W C M'), ('°F', 'degrees Fahrenheit'), ('1-800-321-6742', 'one, eight hundred, three two one, six seven four two'), ('(psi)', ''),
       ('psi', 'P.S.I.'), ('ACI’s', 'A.C. Eye’s'), ('ACI', 'A.C.I.'), ('ASTM', 'A.S.T.M.'), ('NRMCA', 'N.R.M.C.A.'), ('NPCA', 'N.P.C.A.'), ('PCI', 'P.C.I.'),
       ('EPDs', 'E.P.D.s'), ('EPD', 'E.P.D.'), ('SCMs', 'S.C.M.s'), ('OpenBatch', 'Open Batch'), ('OpenTerminology', 'Open Terminology'),
       ('OpenCalendar', 'Open Calendar'), ('OSHA', 'Osha'), ('“', '"'), ('”', '"'), ('’', "'")]
NUMBERS = {w: str(i) for i, w in enumerate('zero one two three four five six seven eight nine ten eleven twelve'.split())}


def spoken(t):
    for a, b in SAY:
        t = t.replace(a, b)
    t = t.strip()
    return t if t[-1] in '.?!"' else t + '.'


def parts(lesson):
    """The first line, then each heading with its paragraphs, then the line to remember."""
    say = [spoken(t) for t in lesson['say']]
    out, i = [say[:1]], 1
    for n in lesson['read']:
        out.append(say[i:i + 1 + n])
        i += 1 + n
    return [(f"{lesson['id']}-{k:02d}", p) for k, p in enumerate(out + [say[i:]])]


def tokens(s):
    s = s.lower().replace('’', "'").replace('%', ' percent ').replace('°f', ' degrees fahrenheit ')
    s = re.sub(r'(?<=\d),(?=\d{3})', '', s)
    s = re.sub(r"\b((?:[a-z]\.){2,})('?s)?", lambda m: m[1].replace('.', '') + (m[2] or '').replace("'", ''), s)
    return [NUMBERS.get(w, w) for w in (x.strip('.') for x in re.findall(r"[a-z0-9.]+(?:'[a-z]+)?", s.replace('-', ' '))) if w]


def check(whisper, wav, texts):
    """Returns when each text starts, in seconds, and what the transcript has that the script doesn't."""
    y, _ = librosa.load(wav, sr=16000)
    heard, when = [], []
    for seg in whisper.transcribe(y, word_timestamps=True, condition_on_previous_text=False)[0]:
        for w in seg.words:
            for x in tokens(w.word):
                heard.append(x)
                when.append(float(w.start))
    want, first, at, odd = [], [], {}, []
    for t in texts:
        first.append(len(want))
        want += tokens(t)
    for op, a, b, c, d in difflib.SequenceMatcher(None, want, heard, autojunk=False).get_opcodes():
        if op == 'equal':
            at.update({a + i: when[c + i] for i in range(b - a)})
        elif ''.join(want[a:b]) != ''.join(heard[c:d]):
            odd.append((' '.join(want[max(0, a - 1):b + 1]), ' '.join(heard[max(0, c - 1):d + 1])))
    return [at[min(k for k in at if k >= i)] for i in first], odd


def loudness(f):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(r.split('Summary:')[-1].split('I:')[1].split()[0])


def join(lesson, checked):
    pieces, starts, at = [], [], 0.0
    for n, (key, texts) in enumerate(parts(lesson)):
        wav = WORK / f'{key}.wav'
        y, rate = sf.read(wav)
        loud = librosa.effects.split(y, top_db=42, frame_length=1024, hop_length=256)
        a, z = max(0, loud[0][0] - int(.03 * rate)), min(len(y), loud[-1][1] + int(.12 * rate))
        y = y[a:z] * 10 ** ((-19 - loudness(wav)) / 20)
        fade = int(.02 * rate)
        y[:fade] *= np.linspace(0, 1, fade)
        y[-fade:] *= np.linspace(1, 0, fade)
        starts += [round(at if i == 0 else at + s - a / rate - .05, 2) for i, s in enumerate(checked[key])]
        gap = np.zeros(int(rate * (.8 if n < len(lesson['read']) + 1 else .5)))
        pieces += [y, gap]
        at += (len(y) + len(gap)) / rate
    # the file name carries a stamp, so a browser never plays an old recording with new words
    name = f"{lesson['id']}-{hashlib.sha256(np.concatenate(pieces).tobytes()).hexdigest()[:8]}.mp3"
    for old in OUT.glob(f"{lesson['id']}-????????.mp3"):
        old.unlink()
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        sf.write(f.name, np.concatenate(pieces), rate)
        gain = LOUDNESS - loudness(f.name)
        for _ in range(3):
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-af', f'volume={gain:.2f}dB,aresample=96000,alimiter=limit=0.8:level=false,aresample=24000',
                            '-ac', '1', '-b:a', '64k', str(OUT / name)], check=True)
            off = LOUDNESS - loudness(OUT / name)
            if abs(off) < .25:
                break
            gain += off
    return {'file': name, 'seconds': round(at), 'starts': starts}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('lessons', nargs='*')
    ap.add_argument('--seed', type=int, default=7)
    ap.add_argument('--part', action='append', default=[], help='record only this part again, such as the-mix-02')
    o = ap.parse_args()
    import torch
    from faster_whisper import WhisperModel
    from qwen_tts import Qwen3TTSModel
    data = json.loads(subprocess.check_output(['node', '-p', "JSON.stringify(require('./src/_data/onboarding.js').lessons.map(l=>({id:l.id,say:l.say,read:l.read.map(r=>r.ps.length)})))"], cwd=ROOT))
    WORK.mkdir(exist_ok=True)
    voice = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cuda:0' if torch.cuda.is_available() else 'cpu', dtype=torch.bfloat16)
    like = voice.create_voice_clone_prompt(ref_audio=str(CLIP), ref_text=CLIP_WORDS)
    whisper = WhisperModel('small.en', device='cpu', compute_type='int8')
    book = OUT / 'voice.json'
    done = json.loads(book.read_text()) if book.exists() else {}
    for l in data:
        mine = parts(l)
        if o.part and not any(k in o.part for k, _ in mine) or o.lessons and l['id'] not in o.lessons:
            continue
        checked = {}
        for key, texts in mine:
            wav, text = WORK / f'{key}.wav', ' '.join(texts)
            note = WORK / f'{key}.txt'
            if key in o.part or not wav.exists() or not note.exists() or note.read_text() != text:
                torch.manual_seed(o.seed)
                y, rate = voice.generate_voice_clone(text=text, language='English', voice_clone_prompt=like, max_new_tokens=len(text.split()) * 9 + 80)
                sf.write(wav, y[0], rate)
                note.write_text(text)
            checked[key], odd = check(whisper, wav, texts)
            print(key, 'ok' if not odd else 'LISTEN: ' + '; '.join(f'"{a}" was heard as "{b}"' for a, b in odd), flush=True)
        done[l['id']] = join(l, checked)
        book.write_text(json.dumps(done, indent=1) + '\n')


main()
