'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import AuthButton from '@/components/AuthButton';
import { getCurrentUser, saveProgress, loadProgress } from '@/lib/firebase/client';

// ─── Types ───
type ModuleName = 'alphabet' | 'numbers' | 'shapes' | 'colors' | 'language' | 'animals' | 'stories' | 'math' | 'music' | 'science';

// ─── Ripple effect on button click ───
function useRipple() {
  return (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    ripple.style.position = 'absolute';
    ripple.style.borderRadius = '50%';
    ripple.style.background = 'rgba(255,255,255,0.35)';
    ripple.style.transform = 'scale(0)';
    ripple.style.animation = 'ripple 0.5s ease-out';
    ripple.style.pointerEvents = 'none';
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 500);
  };
}

// ─── Animated counter hook ───
function useAnimatedCounter(target: number, duration = 600) {
  const [display, setDisplay] = useState(target);
  const prev = useRef(target);
  useEffect(() => {
    if (prev.current === target) return;
    const start = prev.current;
    const diff = target - start;
    const startTime = performance.now();
    let raf: number;
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    prev.current = target;
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return display;
}

// ─── Sound helper ───
function playSound(type: 'click' | 'correct' | 'wrong' | 'star') {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const sounds = {
      click: { freq: 600, dur: 0.1 },
      correct: { freq: 800, dur: 0.2 },
      wrong: { freq: 300, dur: 0.3 },
      star: { freq: 1000, dur: 0.15 },
    };
    const s = sounds[type];
    osc.frequency.value = s.freq;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + s.dur);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + s.dur);
  } catch { /* audio not supported */ }
}

function triggerConfetti() {
  const colors = ['#f0f', '#0ff', '#ff0', '#f00', '#0f0', '#00f', '#ff6b6b', '#ffd93d'];
  for (let i = 0; i < 25; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'confetti';
      el.style.left = Math.random() * 100 + 'vw';
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.animationDuration = (2 + Math.random() * 2) + 's';
      el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      el.style.width = (6 + Math.random() * 8) + 'px';
      el.style.height = (6 + Math.random() * 8) + 'px';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 4000);
    }, i * 40);
  }
}

function triggerFloatingEmoji(emoji: string = '⭐') {
  const el = document.createElement('div');
  el.className = 'emoji-float fixed text-4xl pointer-events-none z-[300]';
  el.textContent = emoji;
  el.style.left = '50%';
  el.style.top = '50%';
  el.style.marginLeft = '-20px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

// ─── Inline feedback banner ───
function FeedbackBanner({ message, type }: { message: string; type: 'correct' | 'wrong' }) {
  return (
    <div className={`animate-slide-up rounded-2xl p-4 mb-4 text-center text-xl font-bold shadow-lg backdrop-blur-sm ${
      type === 'correct'
        ? 'bg-green-500/20 text-green-300 border border-green-500/30 success-pulse'
        : 'bg-red-500/20 text-red-300 border border-red-500/30 shake'
    }`}>
      <span className={type === 'correct' ? 'inline-block animate-bounce-slow' : ''}>{message}</span>
    </div>
  );
}

// ─── Alphabet Module ───
function AlphabetModule({ onStars }: { onStars: (n: number) => void }) {
  const [idx, setIdx] = useState(0);
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const letter = letters[idx];

  const wordBank: Record<string, { emoji: string; text: string }[]> = {
    A: [{ emoji: '🍎', text: 'Apple' }, { emoji: '✈️', text: 'Airplane' }, { emoji: '🐜', text: 'Ant' }],
    B: [{ emoji: '🎈', text: 'Balloon' }, { emoji: '🐻', text: 'Bear' }, { emoji: '🍌', text: 'Banana' }],
    C: [{ emoji: '🐱', text: 'Cat' }, { emoji: '🚗', text: 'Car' }, { emoji: '🍪', text: 'Cookie' }],
    D: [{ emoji: '🐕', text: 'Dog' }, { emoji: '🦆', text: 'Duck' }, { emoji: '🍩', text: 'Donut' }],
    E: [{ emoji: '🐘', text: 'Elephant' }, { emoji: '🥚', text: 'Egg' }, { emoji: '👁️', text: 'Eye' }],
    F: [{ emoji: '🐸', text: 'Frog' }, { emoji: '🐟', text: 'Fish' }, { emoji: '🌸', text: 'Flower' }],
    G: [{ emoji: '🍇', text: 'Grapes' }, { emoji: '🦒', text: 'Giraffe' }, { emoji: '🎸', text: 'Guitar' }],
    H: [{ emoji: '🏠', text: 'House' }, { emoji: '🐴', text: 'Horse' }, { emoji: '❤️', text: 'Heart' }],
    I: [{ emoji: '🍦', text: 'Ice Cream' }, { emoji: '🦎', text: 'Iguana' }, { emoji: '🏝️', text: 'Island' }],
    J: [{ emoji: '🃏', text: 'Joker' }, { emoji: '🧃', text: 'Juice' }, { emoji: '👖', text: 'Jeans' }],
    K: [{ emoji: '🪁', text: 'Kite' }, { emoji: '🔑', text: 'Key' }, { emoji: '🦘', text: 'Kangaroo' }],
    L: [{ emoji: '🦁', text: 'Lion' }, { emoji: '🍋', text: 'Lemon' }, { emoji: '🍃', text: 'Leaf' }],
    M: [{ emoji: '🐵', text: 'Monkey' }, { emoji: '🌙', text: 'Moon' }, { emoji: '🍄', text: 'Mushroom' }],
    N: [{ emoji: '👃', text: 'Nose' }, { emoji: '🌙', text: 'Night' }, { emoji: '📰', text: 'Newspaper' }],
    O: [{ emoji: '🍊', text: 'Orange' }, { emoji: '🦉', text: 'Owl' }, { emoji: '🐙', text: 'Octopus' }],
    P: [{ emoji: '🐷', text: 'Pig' }, { emoji: '🍕', text: 'Pizza' }, { emoji: '🐧', text: 'Penguin' }],
    Q: [{ emoji: '👑', text: 'Queen' }, { emoji: '❓', text: 'Question' }, { emoji: '🦆', text: 'Quack' }],
    R: [{ emoji: '🐰', text: 'Rabbit' }, { emoji: '🌈', text: 'Rainbow' }, { emoji: '🤖', text: 'Robot' }],
    S: [{ emoji: '☀️', text: 'Sun' }, { emoji: '⭐', text: 'Star' }, { emoji: '🐍', text: 'Snake' }],
    T: [{ emoji: '🐯', text: 'Tiger' }, { emoji: '🌳', text: 'Tree' }, { emoji: '🐢', text: 'Turtle' }],
    U: [{ emoji: '☂️', text: 'Umbrella' }, { emoji: '🦄', text: 'Unicorn' }, { emoji: '⬆️', text: 'Up' }],
    V: [{ emoji: '🎻', text: 'Violin' }, { emoji: '🌋', text: 'Volcano' }, { emoji: '💜', text: 'Violet' }],
    W: [{ emoji: '🐋', text: 'Whale' }, { emoji: '🌊', text: 'Wave' }, { emoji: '⌚', text: 'Watch' }],
    X: [{ emoji: '🎸', text: 'Xylophone' }, { emoji: '❌', text: 'X-mark' }, { emoji: '🩻', text: 'X-ray' }],
    Y: [{ emoji: '💛', text: 'Yellow' }, { emoji: '🪀', text: 'Yo-yo' }, { emoji: '🥱', text: 'Yawn' }],
    Z: [{ emoji: '🦓', text: 'Zebra' }, { emoji: '⚡', text: 'Zap' }, { emoji: '🤐', text: 'Zipper' }],
  };

  const words = wordBank[letter] || [];

  function speakWord(word: string) {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(word);
      u.rate = 0.8;
      speechSynthesis.speak(u);
    }
    playSound('correct');
  }

  function next() {
    if (idx < letters.length - 1) {
      setIdx(idx + 1);
      if ((idx + 1) % 5 === 0) onStars(1);
      playSound('click');
    }
  }

  return (
    <div className="text-center">
      <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-3xl p-8 mb-6 inline-block shadow-2xl shadow-pink-500/20">
        <div className="text-[8rem] leading-none font-bold text-white animate-bounce-slow">{letter}</div>
        <div className="text-4xl text-white/80 mt-2">{letter.toLowerCase()}</div>
      </div>

      <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mb-8 stagger-children">
        {words.map(w => (
          <button key={w.text} onClick={() => speakWord(w.text)}
            className="glass-card rounded-2xl p-4 shadow-lg card-hover cursor-pointer">
            <div className="text-4xl mb-2">{w.emoji}</div>
            <div className="text-lg font-bold text-white">{w.text}</div>
          </button>
        ))}
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => { if (idx > 0) { setIdx(idx - 1); playSound('click'); } }}
          className={`bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all ${idx === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}>
          ← Previous
        </button>
        <button onClick={next}
          className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-pink-500/25 transition-all btn-glow">
          Next →
        </button>
      </div>

      <div className="mt-6 flex justify-center gap-1 flex-wrap max-w-xl mx-auto">
        {letters.map((l, i) => (
          <span key={l} onClick={() => { setIdx(i); playSound('click'); }}
            className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold cursor-pointer transition-all ${
              i === idx ? 'bg-pink-500 text-white scale-125 shadow-lg shadow-pink-500/30' : 'bg-white/10 text-white/60 hover:bg-white/20'
            }`}>{l}</span>
        ))}
      </div>
    </div>
  );
}

// ─── Numbers Module (with auto-advance) ───
function NumbersModule({ onStars }: { onStars: (n: number) => void }) {
  const [num, setNum] = useState(1);
  const [feedback, setFeedback] = useState<{ msg: string; type: 'correct' | 'wrong' } | null>(null);
  const [quizOptions, setQuizOptions] = useState<number[]>([]);
  const [answered, setAnswered] = useState(false);
  const maxNumber = 20;

  const numberWords = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];

  const itemBank = [
    { emoji: '⭐', name: 'stars' }, { emoji: '🍎', name: 'apples' }, { emoji: '🐱', name: 'cats' },
    { emoji: '🌸', name: 'flowers' }, { emoji: '🐟', name: 'fish' }, { emoji: '🦋', name: 'butterflies' },
    { emoji: '🍪', name: 'cookies' }, { emoji: '🎈', name: 'balloons' },
  ];

  const generateOptions = useCallback((correct: number) => {
    const opts = new Set([correct]);
    while (opts.size < 3) {
      const rand = Math.max(1, Math.min(maxNumber, correct + Math.floor(Math.random() * 5) - 2));
      opts.add(rand);
    }
    return Array.from(opts).sort(() => Math.random() - 0.5);
  }, []);

  useEffect(() => {
    setQuizOptions(generateOptions(num));
    setFeedback(null);
    setAnswered(false);
  }, [num, generateOptions]);

  const items = itemBank[num % itemBank.length];

  function checkAnswer(selected: number) {
    if (answered) return;
    if (selected === num) {
      setAnswered(true);
      onStars(1);
      playSound('correct');
      triggerConfetti();
      setFeedback({ msg: '🎉 Correct! Great counting!', type: 'correct' });
      setTimeout(() => {
        if (num < maxNumber) setNum(n => n + 1);
      }, 1500);
    } else {
      playSound('wrong');
      setFeedback({ msg: `Not quite! Try again!`, type: 'wrong' });
    }
  }

  return (
    <div className="text-center">
      <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl p-8 mb-6 inline-block shadow-2xl shadow-blue-500/20">
        <div className="text-[8rem] leading-none font-bold text-white animate-bounce-slow">{num}</div>
        <div className="text-2xl text-white/80 mt-2">{numberWords[num]}</div>
      </div>

      <div className="glass-card rounded-3xl p-6 mb-6 max-w-xl mx-auto shadow-lg">
        <p className="text-lg text-white/70 mb-4">Count the {items.name}!</p>
        <div className="flex flex-wrap justify-center gap-2">
          {Array(num).fill(items.emoji).map((emoji, i) => (
            <span key={i} className="text-4xl animate-bounce-slow" style={{ animationDelay: `${i * 0.1}s` }}>{emoji}</span>
          ))}
        </div>
      </div>

      {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}

      <div className="glass-card rounded-3xl p-6 mb-6 max-w-md mx-auto">
        <p className="text-lg font-bold text-white mb-4">How many {items.name} are there?</p>
        <div className="flex justify-center gap-3">
          {quizOptions.map(opt => (
            <button key={opt} onClick={() => checkAnswer(opt)}
              disabled={answered}
              className={`text-2xl font-bold px-6 py-3 rounded-full shadow-lg transition-all ${
                answered && opt === num
                  ? 'bg-green-500 text-white scale-110 shadow-green-500/30'
                  : answered
                  ? 'bg-white/5 text-white/30 cursor-not-allowed'
                  : 'bg-white/10 text-white hover:bg-white/20 hover:scale-110'
              }`}>
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => { if (num > 1) { setNum(num - 1); playSound('click'); } }}
          className={`bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all ${num === 1 ? 'opacity-50' : ''}`}>
          ← Previous
        </button>
        <button onClick={() => { if (num < maxNumber) { setNum(num + 1); playSound('click'); } }}
          className={`bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-blue-500/25 transition-all btn-glow ${num === maxNumber ? 'opacity-50' : ''}`}>
          Next →
        </button>
      </div>

      <div className="mt-6 flex justify-center gap-1 flex-wrap max-w-xl mx-auto">
        {Array.from({ length: maxNumber }, (_, i) => i + 1).map(n => (
          <span key={n} onClick={() => { setNum(n); playSound('click'); }}
            className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold cursor-pointer transition-all ${
              n === num ? 'bg-blue-500 text-white scale-125 shadow-lg shadow-blue-500/30' : 'bg-white/10 text-white/60 hover:bg-white/20'
            }`}>{n}</span>
        ))}
      </div>
    </div>
  );
}

// ─── Shapes Module (with auto-advance) ───
const shapesData = [
  { name: 'Circle', emoji: '⭕', color: 'text-red-400', sides: 0, svg: '<circle cx="50" cy="50" r="40" fill="currentColor"/>' },
  { name: 'Square', emoji: '⬜', color: 'text-blue-400', sides: 4, svg: '<rect x="10" y="10" width="80" height="80" fill="currentColor"/>' },
  { name: 'Triangle', emoji: '🔺', color: 'text-green-400', sides: 3, svg: '<polygon points="50,10 90,90 10,90" fill="currentColor"/>' },
  { name: 'Rectangle', emoji: '▬', color: 'text-purple-400', sides: 4, svg: '<rect x="10" y="25" width="80" height="50" fill="currentColor"/>' },
  { name: 'Star', emoji: '⭐', color: 'text-yellow-400', sides: 10, svg: '<polygon points="50,5 61,40 98,40 68,62 79,97 50,75 21,97 32,62 2,40 39,40" fill="currentColor"/>' },
  { name: 'Heart', emoji: '❤️', color: 'text-pink-400', sides: 0, svg: '<path d="M50,88 C20,60 5,40 20,25 C35,10 50,25 50,25 C50,25 65,10 80,25 C95,40 80,60 50,88" fill="currentColor"/>' },
  { name: 'Diamond', emoji: '💎', color: 'text-cyan-400', sides: 4, svg: '<polygon points="50,5 95,50 50,95 5,50" fill="currentColor"/>' },
  { name: 'Oval', emoji: '⬭', color: 'text-orange-400', sides: 0, svg: '<ellipse cx="50" cy="50" rx="45" ry="30" fill="currentColor"/>' },
];

const shapeFacts: Record<string, string> = {
  Circle: 'A circle has no corners! Wheels are circles so they roll smoothly.',
  Square: 'All four sides of a square are the same length. Windows are often squares!',
  Triangle: 'Triangles are super strong! Bridges use triangles to stay up.',
  Rectangle: 'Rectangles have 2 long sides and 2 short sides. Doors are rectangles!',
  Star: "Stars twinkle in the night sky. You're a star too!",
  Heart: 'Hearts remind us of love and kindness. Share your heart with others!',
  Diamond: "Diamonds sparkle and shine. They're the hardest thing on Earth!",
  Oval: 'Ovals are like stretched circles. Eggs are oval shaped!',
};

function ShapesModule({ onStars }: { onStars: (n: number) => void }) {
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<{ msg: string; type: 'correct' | 'wrong' } | null>(null);
  const [quizOptions, setQuizOptions] = useState<typeof shapesData>([]);
  const [answered, setAnswered] = useState(false);

  const shape = shapesData[idx];

  const generateQuiz = useCallback((shapeIdx: number) => {
    const correct = shapesData[shapeIdx];
    const opts = [correct];
    const others = shapesData.filter(s => s.name !== correct.name);
    while (opts.length < 4 && others.length > 0) {
      const ri = Math.floor(Math.random() * others.length);
      opts.push(others.splice(ri, 1)[0]);
    }
    return opts.sort(() => Math.random() - 0.5);
  }, []);

  useEffect(() => {
    setQuizOptions(generateQuiz(idx));
    setFeedback(null);
    setAnswered(false);
  }, [idx, generateQuiz]);

  function checkShape(selected: string) {
    if (answered) return;
    if (selected === shape.name) {
      setAnswered(true);
      onStars(1);
      playSound('correct');
      triggerConfetti();
      setFeedback({ msg: `🎉 Amazing! You found the ${shape.name}!`, type: 'correct' });
      setTimeout(() => {
        setIdx(i => (i + 1) % shapesData.length);
      }, 1500);
    } else {
      playSound('wrong');
      setFeedback({ msg: `Oops! That's not a ${shape.name}. Try again!`, type: 'wrong' });
    }
  }

  return (
    <div className="text-center">
      <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-8 mb-6 inline-block shadow-2xl shadow-green-500/20">
        <svg viewBox="0 0 100 100" className={`w-32 h-32 ${shape.color} mx-auto`}
          dangerouslySetInnerHTML={{ __html: shape.svg }} />
        <div className="text-3xl font-bold text-white mt-4">{shape.name}</div>
        <div className="text-lg text-white/80">{shape.sides > 0 ? shape.sides + ' sides' : 'No corners!'}</div>
      </div>

      <div className="glass-card rounded-3xl p-6 mb-6 max-w-md mx-auto shadow-lg">
        <h3 className="text-xl font-bold text-white mb-2">Fun Facts!</h3>
        <p className="text-white/70">{shapeFacts[shape.name]}</p>
      </div>

      {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}

      <div className="glass-card rounded-3xl p-6 mb-6 max-w-xl mx-auto">
        <p className="text-lg font-bold text-white mb-4">Find the {shape.name}!</p>
        <div className="flex flex-wrap justify-center gap-4">
          {quizOptions.map((s) => (
            <button key={s.name} onClick={() => checkShape(s.name)}
              disabled={answered}
              className={`p-4 rounded-2xl shadow-lg transition-all ${
                answered && s.name === shape.name
                  ? 'bg-green-500/30 scale-110 border border-green-400'
                  : answered
                  ? 'bg-white/5 opacity-50 cursor-not-allowed'
                  : 'bg-white/10 hover:bg-white/20 hover:scale-110'
              }`}>
              <span className="text-5xl">{s.emoji}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => { setIdx((idx - 1 + shapesData.length) % shapesData.length); playSound('click'); }}
          className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
          ← Previous
        </button>
        <button onClick={() => { setIdx((idx + 1) % shapesData.length); playSound('click'); }}
          className="bg-gradient-to-r from-emerald-500 to-green-500 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-emerald-500/25 transition-all btn-glow">
          Next →
        </button>
      </div>

      <div className="mt-6 flex justify-center gap-2 flex-wrap">
        {shapesData.map((s, i) => (
          <span key={s.name} onClick={() => { setIdx(i); playSound('click'); }}
            className={`text-3xl cursor-pointer transition-all hover:scale-125 ${i === idx ? 'scale-125 animate-bounce-slow' : 'opacity-60'}`}>
            {s.emoji}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Colors Module (with auto-advance) ───
const colorsData = [
  { name: 'Red', hex: '#EF4444', emoji: '🔴', items: ['🍎', '🍓', '❤️', '🌹'] },
  { name: 'Orange', hex: '#F97316', emoji: '🟠', items: ['🍊', '🥕', '🎃', '🧡'] },
  { name: 'Yellow', hex: '#EAB308', emoji: '🟡', items: ['🌻', '🍋', '⭐', '🌙'] },
  { name: 'Green', hex: '#22C55E', emoji: '🟢', items: ['🌲', '🥒', '🐸', '💚'] },
  { name: 'Blue', hex: '#3B82F6', emoji: '🔵', items: ['🐟', '💎', '🌊', '💙'] },
  { name: 'Purple', hex: '#A855F7', emoji: '🟣', items: ['🍇', '🔮', '🦄', '💜'] },
  { name: 'Pink', hex: '#EC4899', emoji: '💗', items: ['🌸', '🎀', '🦩', '💕'] },
  { name: 'Brown', hex: '#A16207', emoji: '🟤', items: ['🐻', '🍫', '🌰', '🥜'] },
  { name: 'Black', hex: '#1F2937', emoji: '⚫', items: ['🐈‍⬛', '🎱', '🖤', '🕶️'] },
  { name: 'White', hex: '#F9FAFB', emoji: '⚪', items: ['☁️', '⛄', '🤍', '🦢'] },
];

function ColorsModule({ onStars }: { onStars: (n: number) => void }) {
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<{ msg: string; type: 'correct' | 'wrong' } | null>(null);
  const [quizOptions, setQuizOptions] = useState<typeof colorsData>([]);
  const [answered, setAnswered] = useState(false);

  const color = colorsData[idx];

  const generateQuiz = useCallback((colorIdx: number) => {
    const correct = colorsData[colorIdx];
    const opts = [correct];
    const others = colorsData.filter(c => c.name !== correct.name);
    while (opts.length < 4 && others.length > 0) {
      const ri = Math.floor(Math.random() * others.length);
      opts.push(others.splice(ri, 1)[0]);
    }
    return opts.sort(() => Math.random() - 0.5);
  }, []);

  useEffect(() => {
    setQuizOptions(generateQuiz(idx));
    setFeedback(null);
    setAnswered(false);
  }, [idx, generateQuiz]);

  function checkColor(selected: string) {
    if (answered) return;
    if (selected === color.name) {
      setAnswered(true);
      onStars(1);
      playSound('correct');
      triggerConfetti();
      setFeedback({ msg: `🎉 Wonderful! That's ${color.name}!`, type: 'correct' });
      setTimeout(() => {
        setIdx(i => (i + 1) % colorsData.length);
      }, 1500);
    } else {
      playSound('wrong');
      setFeedback({ msg: `Not quite! Look for ${color.name}. Try again!`, type: 'wrong' });
    }
  }

  return (
    <div className="text-center">
      <div className="rounded-3xl p-8 mb-6 inline-block shadow-2xl" style={{ background: `linear-gradient(135deg, ${color.hex}, ${color.hex}dd)`, boxShadow: `0 20px 40px ${color.hex}33` }}>
        <div className="text-[8rem] leading-none mb-4">{color.emoji}</div>
        <div className="text-4xl font-bold text-white drop-shadow-lg">{color.name}</div>
      </div>

      <div className="glass-card rounded-3xl p-6 mb-6 max-w-md mx-auto shadow-lg">
        <h3 className="text-xl font-bold text-white mb-4">Things that are {color.name}!</h3>
        <div className="flex justify-center gap-4">
          {color.items.map((item, i) => (
            <span key={i} className="text-5xl animate-bounce-slow">{item}</span>
          ))}
        </div>
      </div>

      {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}

      <div className="glass-card rounded-3xl p-6 mb-6 max-w-xl mx-auto">
        <p className="text-lg font-bold text-white mb-4">Which one is {color.name}?</p>
        <div className="flex flex-wrap justify-center gap-4">
          {quizOptions.map(c => (
            <button key={c.name} onClick={() => checkColor(c.name)}
              disabled={answered}
              className={`w-16 h-16 rounded-full shadow-lg transition-all border-4 ${
                answered && c.name === color.name
                  ? 'border-green-400 scale-125 ring-4 ring-green-400/30'
                  : answered
                  ? 'border-white/10 opacity-50 cursor-not-allowed'
                  : 'border-white/20 hover:scale-110 hover:border-white/40'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => { setIdx((idx - 1 + colorsData.length) % colorsData.length); playSound('click'); }}
          className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
          ← Previous
        </button>
        <button onClick={() => { setIdx((idx + 1) % colorsData.length); playSound('click'); }}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-purple-500/25 transition-all btn-glow">
          Next →
        </button>
      </div>

      <div className="mt-6 flex justify-center gap-2 flex-wrap">
        {colorsData.map((c, i) => (
          <span key={c.name} onClick={() => { setIdx(i); playSound('click'); }}
            className={`text-3xl cursor-pointer transition-all hover:scale-125 ${i === idx ? 'scale-125 animate-bounce-slow' : 'opacity-60'}`}>
            {c.emoji}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Language Module (with auto-advance) ───
const langWords = [
  { english: 'Hello', spanish: 'Hola', french: 'Bonjour', emoji: '👋' },
  { english: 'Goodbye', spanish: 'Adiós', french: 'Au revoir', emoji: '👋' },
  { english: 'Please', spanish: 'Por favor', french: "S'il vous plaît", emoji: '🙏' },
  { english: 'Thank you', spanish: 'Gracias', french: 'Merci', emoji: '🙏' },
  { english: 'Yes', spanish: 'Sí', french: 'Oui', emoji: '✅' },
  { english: 'No', spanish: 'No', french: 'Non', emoji: '❌' },
  { english: 'Friend', spanish: 'Amigo', french: 'Ami', emoji: '🤝' },
  { english: 'Family', spanish: 'Familia', french: 'Famille', emoji: '👨‍👩‍👧‍👦' },
  { english: 'Love', spanish: 'Amor', french: 'Amour', emoji: '❤️' },
  { english: 'Happy', spanish: 'Feliz', french: 'Heureux', emoji: '😊' },
  { english: 'Cat', spanish: 'Gato', french: 'Chat', emoji: '🐱' },
  { english: 'Dog', spanish: 'Perro', french: 'Chien', emoji: '🐕' },
  { english: 'Water', spanish: 'Agua', french: 'Eau', emoji: '💧' },
  { english: 'Food', spanish: 'Comida', french: 'Nourriture', emoji: '🍽️' },
  { english: 'Sun', spanish: 'Sol', french: 'Soleil', emoji: '☀️' },
  { english: 'Moon', spanish: 'Luna', french: 'Lune', emoji: '🌙' },
  { english: 'Star', spanish: 'Estrella', french: 'Étoile', emoji: '⭐' },
  { english: 'Book', spanish: 'Libro', french: 'Livre', emoji: '📚' },
  { english: 'School', spanish: 'Escuela', french: 'École', emoji: '🏫' },
  { english: 'Home', spanish: 'Casa', french: 'Maison', emoji: '🏠' },
];

function LanguageModule({ onStars }: { onStars: (n: number) => void }) {
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<{ msg: string; type: 'correct' | 'wrong' } | null>(null);
  const [quizOptions, setQuizOptions] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);

  const word = langWords[idx];

  const generateQuiz = useCallback((wordIdx: number) => {
    const correct = langWords[wordIdx];
    const opts = [correct.english];
    const others = langWords.filter(w => w.english !== correct.english);
    while (opts.length < 3 && others.length > 0) {
      const ri = Math.floor(Math.random() * others.length);
      opts.push(others.splice(ri, 1)[0].english);
    }
    return opts.sort(() => Math.random() - 0.5);
  }, []);

  useEffect(() => {
    setQuizOptions(generateQuiz(idx));
    setFeedback(null);
    setAnswered(false);
  }, [idx, generateQuiz]);

  function speak(text: string, lang: string) {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = 0.8;
      speechSynthesis.speak(u);
    }
    playSound('click');
  }

  function checkAnswer(selected: string) {
    if (answered) return;
    if (selected === word.english) {
      setAnswered(true);
      onStars(1);
      playSound('correct');
      triggerConfetti();
      setFeedback({ msg: "🎉 Excellent! You're learning so fast!", type: 'correct' });
      setTimeout(() => {
        setIdx(i => (i + 1) % langWords.length);
      }, 1500);
    } else {
      playSound('wrong');
      setFeedback({ msg: `Not quite! The answer is "${word.english}". Keep practicing!`, type: 'wrong' });
    }
  }

  return (
    <div className="text-center">
      <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl p-8 mb-6 inline-block shadow-2xl shadow-orange-500/20">
        <div className="text-[6rem] leading-none mb-4">{word.emoji}</div>
        <div className="text-4xl font-bold text-white">{word.english}</div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto mb-6 stagger-children">
        <button onClick={() => speak(word.spanish, 'es-ES')}
          className="glass-card rounded-3xl p-6 shadow-lg card-hover cursor-pointer text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-3xl">🇪🇸</span>
            <span className="text-sm font-bold text-white/50">Spanish</span>
          </div>
          <div className="text-3xl font-bold text-orange-400">{word.spanish}</div>
          <p className="text-sm text-white/40 mt-2">Tap to hear!</p>
        </button>

        <button onClick={() => speak(word.french, 'fr-FR')}
          className="glass-card rounded-3xl p-6 shadow-lg card-hover cursor-pointer text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-3xl">🇫🇷</span>
            <span className="text-sm font-bold text-white/50">French</span>
          </div>
          <div className="text-3xl font-bold text-blue-400">{word.french}</div>
          <p className="text-sm text-white/40 mt-2">Tap to hear!</p>
        </button>
      </div>

      <button onClick={() => speak(word.english, 'en-US')}
        className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-blue-500/25 mb-6 hover:scale-105 transition-all btn-glow">
        🔊 Hear in English
      </button>

      {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}

      <div className="glass-card rounded-3xl p-6 mb-6 max-w-md mx-auto">
        <p className="text-lg font-bold text-white mb-4">What is &ldquo;{word.spanish}&rdquo; in English?</p>
        <div className="flex flex-wrap justify-center gap-3">
          {quizOptions.map(w => (
            <button key={w} onClick={() => checkAnswer(w)}
              disabled={answered}
              className={`text-lg font-bold px-4 py-2 rounded-full shadow-lg transition-all ${
                answered && w === word.english
                  ? 'bg-green-500 text-white scale-110 shadow-green-500/30'
                  : answered
                  ? 'bg-white/5 text-white/30 cursor-not-allowed'
                  : 'bg-white/10 text-white hover:bg-white/20 hover:scale-105'
              }`}>
              {w}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => { setIdx((idx - 1 + langWords.length) % langWords.length); playSound('click'); }}
          className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
          ← Previous
        </button>
        <button onClick={() => { setIdx((idx + 1) % langWords.length); playSound('click'); }}
          className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-orange-500/25 transition-all btn-glow">
          Next →
        </button>
      </div>

      <div className="mt-6 text-center">
        <span className="text-white/60">Word {idx + 1} of {langWords.length}</span>
        <div className="w-full max-w-md mx-auto bg-white/10 rounded-full h-2 mt-2">
          <div className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all" style={{ width: `${((idx + 1) / langWords.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

// ─── Animals Module (NEW) ───
const animalsData = [
  { name: 'Lion', emoji: '🦁', habitat: 'Savanna', diet: 'Carnivore', fact: 'Lions are the only cats that live in groups called prides!', sound: 'ROAR!', category: 'Mammals' },
  { name: 'Elephant', emoji: '🐘', habitat: 'Savanna & Forest', diet: 'Herbivore', fact: 'Elephants never forget! They have amazing memories.', sound: 'TRUMPET!', category: 'Mammals' },
  { name: 'Dolphin', emoji: '🐬', habitat: 'Ocean', diet: 'Carnivore', fact: 'Dolphins sleep with one eye open!', sound: 'CLICK-CLICK!', category: 'Marine' },
  { name: 'Eagle', emoji: '🦅', habitat: 'Mountains', diet: 'Carnivore', fact: 'Eagles can see fish from 2 miles away!', sound: 'SCREECH!', category: 'Birds' },
  { name: 'Penguin', emoji: '🐧', habitat: 'Antarctic', diet: 'Carnivore', fact: "Penguins can't fly, but they're amazing swimmers!", sound: 'HONK!', category: 'Birds' },
  { name: 'Frog', emoji: '🐸', habitat: 'Ponds & Wetlands', diet: 'Carnivore', fact: 'Some frogs can freeze solid in winter and thaw in spring!', sound: 'RIBBIT!', category: 'Amphibians' },
  { name: 'Butterfly', emoji: '🦋', habitat: 'Gardens', diet: 'Herbivore', fact: 'Butterflies taste with their feet!', sound: '(silent flutter)', category: 'Insects' },
  { name: 'Shark', emoji: '🦈', habitat: 'Ocean', diet: 'Carnivore', fact: 'Sharks have been around longer than dinosaurs!', sound: '(silent swim)', category: 'Marine' },
  { name: 'Giraffe', emoji: '🦒', habitat: 'Savanna', diet: 'Herbivore', fact: 'Giraffes only need 30 minutes of sleep per day!', sound: 'HUM!', category: 'Mammals' },
  { name: 'Owl', emoji: '🦉', habitat: 'Forest', diet: 'Carnivore', fact: 'Owls can rotate their heads 270 degrees!', sound: 'HOO-HOO!', category: 'Birds' },
  { name: 'Octopus', emoji: '🐙', habitat: 'Ocean', diet: 'Carnivore', fact: 'Octopuses have 3 hearts and blue blood!', sound: '(silent squish)', category: 'Marine' },
  { name: 'Koala', emoji: '🐨', habitat: 'Forest', diet: 'Herbivore', fact: 'Koalas sleep up to 22 hours a day!', sound: 'GRUNT!', category: 'Mammals' },
  { name: 'Bee', emoji: '🐝', habitat: 'Gardens & Fields', diet: 'Herbivore', fact: 'Bees can communicate by dancing!', sound: 'BUZZ!', category: 'Insects' },
  { name: 'Turtle', emoji: '🐢', habitat: 'Ocean & Land', diet: 'Omnivore', fact: 'Some turtles can live over 100 years!', sound: '(quiet hiss)', category: 'Reptiles' },
  { name: 'Panda', emoji: '🐼', habitat: 'Bamboo Forest', diet: 'Herbivore', fact: 'Pandas spend 12 hours a day eating bamboo!', sound: 'BLEAT!', category: 'Mammals' },
  { name: 'Parrot', emoji: '🦜', habitat: 'Tropical Forest', diet: 'Omnivore', fact: 'Parrots can learn to speak human words!', sound: 'SQUAWK!', category: 'Birds' },
  { name: 'Whale', emoji: '🐋', habitat: 'Ocean', diet: 'Carnivore', fact: "Blue whales are the largest animals to ever live on Earth!", sound: 'WHOOOOO!', category: 'Marine' },
  { name: 'Cheetah', emoji: '🐆', habitat: 'Savanna', diet: 'Carnivore', fact: 'Cheetahs are the fastest land animal at 70 mph!', sound: 'CHIRP!', category: 'Mammals' },
  { name: 'Chameleon', emoji: '🦎', habitat: 'Tropical Forest', diet: 'Carnivore', fact: 'Chameleons can change color to match their mood!', sound: '(silent)', category: 'Reptiles' },
  { name: 'Flamingo', emoji: '🦩', habitat: 'Wetlands', diet: 'Omnivore', fact: 'Flamingos are pink because of the shrimp they eat!', sound: 'HONK!', category: 'Birds' },
];

function AnimalsModule({ onStars }: { onStars: (n: number) => void }) {
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<{ msg: string; type: 'correct' | 'wrong' } | null>(null);
  const [quizOptions, setQuizOptions] = useState<typeof animalsData>([]);
  const [answered, setAnswered] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const animal = animalsData[idx];

  const generateQuiz = useCallback((animalIdx: number) => {
    const correct = animalsData[animalIdx];
    const opts = [correct];
    const others = animalsData.filter(a => a.name !== correct.name);
    while (opts.length < 4 && others.length > 0) {
      const ri = Math.floor(Math.random() * others.length);
      opts.push(others.splice(ri, 1)[0]);
    }
    return opts.sort(() => Math.random() - 0.5);
  }, []);

  useEffect(() => {
    setQuizOptions(generateQuiz(idx));
    setFeedback(null);
    setAnswered(false);
    setShowDetails(false);
  }, [idx, generateQuiz]);

  function checkAnimal(selected: string) {
    if (answered) return;
    if (selected === animal.name) {
      setAnswered(true);
      setShowDetails(true);
      onStars(1);
      playSound('correct');
      triggerConfetti();
      setFeedback({ msg: `🎉 You found the ${animal.name}!`, type: 'correct' });
      setTimeout(() => {
        setIdx(i => (i + 1) % animalsData.length);
      }, 2500);
    } else {
      playSound('wrong');
      setFeedback({ msg: `That's not a ${animal.name}. Try again!`, type: 'wrong' });
    }
  }

  function speakAnimal() {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(`The ${animal.name}. ${animal.fact}`);
      u.rate = 0.8;
      speechSynthesis.speak(u);
    }
    playSound('click');
  }

  return (
    <div className="text-center">
      <div className="bg-gradient-to-br from-amber-500 to-yellow-600 rounded-3xl p-8 mb-6 inline-block shadow-2xl shadow-amber-500/20">
        <div className="text-[8rem] leading-none mb-2 animate-bounce-slow">{animal.emoji}</div>
        <div className="text-3xl font-bold text-white">{animal.name}</div>
        <div className="text-lg text-white/70 mt-1">{animal.sound}</div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 max-w-2xl mx-auto mb-6 stagger-children">
        <div className="glass-card rounded-2xl p-4 shadow-lg">
          <div className="text-2xl mb-1">🏠</div>
          <div className="text-sm text-white/50">Habitat</div>
          <div className="font-bold text-white">{animal.habitat}</div>
        </div>
        <div className="glass-card rounded-2xl p-4 shadow-lg">
          <div className="text-2xl mb-1">🍽️</div>
          <div className="text-sm text-white/50">Diet</div>
          <div className="font-bold text-white">{animal.diet}</div>
        </div>
        <div className="glass-card rounded-2xl p-4 shadow-lg">
          <div className="text-2xl mb-1">📂</div>
          <div className="text-sm text-white/50">Category</div>
          <div className="font-bold text-white">{animal.category}</div>
        </div>
      </div>

      <div className="glass-card rounded-3xl p-5 mb-6 max-w-lg mx-auto shadow-lg">
        <h3 className="text-lg font-bold text-white mb-2">Did You Know?</h3>
        <p className="text-white/70">{animal.fact}</p>
        <button onClick={speakAnimal}
          className="mt-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg hover:scale-105 transition-all">
          🔊 Listen
        </button>
      </div>

      {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}

      <div className="glass-card rounded-3xl p-6 mb-6 max-w-xl mx-auto">
        <p className="text-lg font-bold text-white mb-4">Which one is the {animal.name}?</p>
        <div className="flex flex-wrap justify-center gap-4">
          {quizOptions.map(a => (
            <button key={a.name} onClick={() => checkAnimal(a.name)}
              disabled={answered}
              className={`p-4 rounded-2xl shadow-lg transition-all ${
                answered && a.name === animal.name
                  ? 'bg-green-500/30 scale-110 border border-green-400'
                  : answered
                  ? 'bg-white/5 opacity-50 cursor-not-allowed'
                  : 'bg-white/10 hover:bg-white/20 hover:scale-110'
              }`}>
              <span className="text-5xl">{a.emoji}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => { setIdx((idx - 1 + animalsData.length) % animalsData.length); playSound('click'); }}
          className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
          ← Previous
        </button>
        <button onClick={() => { setIdx((idx + 1) % animalsData.length); playSound('click'); }}
          className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-amber-500/25 transition-all btn-glow">
          Next →
        </button>
      </div>

      <div className="mt-6 text-center">
        <span className="text-white/60">Animal {idx + 1} of {animalsData.length}</span>
        <div className="w-full max-w-md mx-auto bg-white/10 rounded-full h-2 mt-2">
          <div className="bg-gradient-to-r from-amber-500 to-yellow-500 h-2 rounded-full transition-all" style={{ width: `${((idx + 1) / animalsData.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

// ─── Story Time Module (NEW) ───
const storiesData = [
  {
    title: 'The Little Star',
    emoji: '⭐',
    pages: [
      { text: 'Once upon a time, there was a little star who lived in the sky.', emoji: '🌌' },
      { text: 'The little star wanted to shine the brightest of all the stars.', emoji: '✨' },
      { text: 'Every night, the star practiced twinkling as hard as it could.', emoji: '💫' },
      { text: 'One night, a little girl looked up and said, "That star is the brightest!"', emoji: '👧' },
      { text: 'The little star was so happy! It learned that trying your best always pays off.', emoji: '🎉' },
    ],
    moral: 'Always try your best!',
    question: 'What did the little star want to do?',
    options: ['Shine the brightest', 'Fall to Earth', 'Hide from the moon'],
    answer: 'Shine the brightest',
  },
  {
    title: 'The Brave Bunny',
    emoji: '🐰',
    pages: [
      { text: 'Bella the bunny was afraid of the dark forest.', emoji: '🌳' },
      { text: 'One day, her friend the bird got lost in the forest.', emoji: '🐦' },
      { text: 'Bella took a deep breath and hopped into the forest to help.', emoji: '💪' },
      { text: 'She found her friend by following the sound of singing.', emoji: '🎶' },
      { text: 'Bella learned that being brave means helping others even when you are scared.', emoji: '❤️' },
    ],
    moral: 'Being brave means doing the right thing even when scared!',
    question: 'Why did Bella go into the forest?',
    options: ['To help her friend', 'To find carrots', 'To take a nap'],
    answer: 'To help her friend',
  },
  {
    title: 'The Sharing Tree',
    emoji: '🌳',
    pages: [
      { text: 'There was a big apple tree in the middle of the park.', emoji: '🍎' },
      { text: 'One squirrel wanted to keep all the apples for himself.', emoji: '🐿️' },
      { text: 'But then winter came and the squirrel had too many apples to eat!', emoji: '❄️' },
      { text: 'He shared with all the other animals and made lots of new friends.', emoji: '🤝' },
      { text: 'The squirrel learned that sharing makes everyone happier, including yourself!', emoji: '😊' },
    ],
    moral: 'Sharing is caring!',
    question: 'What happened when the squirrel shared?',
    options: ['He made new friends', 'He lost all his apples', 'He fell asleep'],
    answer: 'He made new friends',
  },
  {
    title: 'The Rainbow Fish',
    emoji: '🐟',
    pages: [
      { text: 'Ruby was a fish with beautiful rainbow scales.', emoji: '🌈' },
      { text: 'The other fish asked if they could have one of her shiny scales.', emoji: '✨' },
      { text: 'At first Ruby said no, because she loved her beautiful scales.', emoji: '😤' },
      { text: 'But she felt lonely because no one wanted to play with her.', emoji: '😢' },
      { text: 'Ruby shared her scales and found something better than beauty - friendship!', emoji: '🥰' },
    ],
    moral: 'Friendship is more valuable than any treasure!',
    question: 'What did Ruby learn?',
    options: ['Friendship is more valuable', 'Scales are the best', 'Swimming is fun'],
    answer: 'Friendship is more valuable',
  },
  {
    title: 'The Tiny Seed',
    emoji: '🌱',
    pages: [
      { text: 'A tiny seed fell from a flower and landed on the ground.', emoji: '🌸' },
      { text: "The seed thought it was too small to become anything special.", emoji: '😔' },
      { text: "But the rain watered it, and the sun warmed it every day.", emoji: '☀️' },
      { text: "Slowly, the seed began to grow taller and taller.", emoji: '🌿' },
      { text: "It became the biggest, most beautiful sunflower in the whole garden!", emoji: '🌻' },
    ],
    moral: 'Great things start small! Never give up!',
    question: 'What did the tiny seed become?',
    options: ['A beautiful sunflower', 'A rock', 'A river'],
    answer: 'A beautiful sunflower',
  },
  {
    title: 'The Kind Robot',
    emoji: '🤖',
    pages: [
      { text: 'Robo was a robot who was programmed to build things.', emoji: '🔧' },
      { text: 'One day, Robo saw a bird with a broken wing.', emoji: '🐦' },
      { text: 'Robo carefully built a tiny splint to fix the wing.', emoji: '🩹' },
      { text: 'The bird healed and sang a beautiful song just for Robo.', emoji: '🎵' },
      { text: 'Robo learned that kindness is the most important thing you can build.', emoji: '💖' },
    ],
    moral: 'Kindness is the best thing you can build!',
    question: 'What did Robo build for the bird?',
    options: ['A tiny splint', 'A house', 'A car'],
    answer: 'A tiny splint',
  },
  {
    title: 'The Lost Puppy',
    emoji: '🐶',
    pages: [
      { text: 'Max the puppy wandered too far from home and got lost.', emoji: '😟' },
      { text: 'He was scared and cold in the big city.', emoji: '🌧️' },
      { text: 'A kind cat showed him the way back to his neighborhood.', emoji: '🐱' },
      { text: 'Max followed the cat through streets and parks.', emoji: '🏙️' },
      { text: 'Max found his way home and learned to always ask for help when lost!', emoji: '🏠' },
    ],
    moral: "It's okay to ask for help!",
    question: 'Who helped Max find his way home?',
    options: ['A kind cat', 'A bird', 'A fish'],
    answer: 'A kind cat',
  },
  {
    title: 'The Magic Paintbrush',
    emoji: '🖌️',
    pages: [
      { text: 'Luna found a magic paintbrush that could bring drawings to life!', emoji: '✨' },
      { text: 'She painted beautiful flowers that bloomed in the garden.', emoji: '🌺' },
      { text: 'She painted a rainbow bridge over the river.', emoji: '🌈' },
      { text: 'Then she painted a feast for everyone in her village.', emoji: '🍲' },
      { text: 'Luna used her magic to help others, and that was the most wonderful art of all.', emoji: '🎨' },
    ],
    moral: 'Use your talents to help others!',
    question: 'What did Luna use the paintbrush for?',
    options: ['To help others', 'To become rich', 'To paint herself'],
    answer: 'To help others',
  },
];

function StoriesModule({ onStars }: { onStars: (n: number) => void }) {
  const [storyIdx, setStoryIdx] = useState(0);
  const [pageIdx, setPageIdx] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [feedback, setFeedback] = useState<{ msg: string; type: 'correct' | 'wrong' } | null>(null);
  const [answered, setAnswered] = useState(false);

  const story = storiesData[storyIdx];
  const page = story.pages[pageIdx];
  const isLastPage = pageIdx === story.pages.length - 1;

  function speakPage() {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(page.text);
      u.rate = 0.8;
      speechSynthesis.speak(u);
    }
    playSound('click');
  }

  function nextPage() {
    if (isLastPage) {
      setShowQuiz(true);
    } else {
      setPageIdx(p => p + 1);
      playSound('click');
    }
  }

  function checkAnswer(selected: string) {
    if (answered) return;
    if (selected === story.answer) {
      setAnswered(true);
      onStars(2);
      playSound('correct');
      triggerConfetti();
      setFeedback({ msg: '🎉 Great job! You understood the story!', type: 'correct' });
      setTimeout(() => {
        setStoryIdx(i => (i + 1) % storiesData.length);
        setPageIdx(0);
        setShowQuiz(false);
        setFeedback(null);
        setAnswered(false);
      }, 2000);
    } else {
      playSound('wrong');
      setFeedback({ msg: 'Not quite! Think about the story again.', type: 'wrong' });
    }
  }

  function goToStory(i: number) {
    setStoryIdx(i);
    setPageIdx(0);
    setShowQuiz(false);
    setFeedback(null);
    setAnswered(false);
    playSound('click');
  }

  if (showQuiz) {
    return (
      <div className="text-center">
        <div className="bg-gradient-to-br from-teal-500 to-cyan-600 rounded-3xl p-8 mb-6 inline-block shadow-2xl shadow-teal-500/20">
          <div className="text-6xl mb-4">📝</div>
          <div className="text-2xl font-bold text-white">Story Quiz!</div>
        </div>

        <div className="glass-card rounded-3xl p-6 mb-6 max-w-lg mx-auto">
          <div className="text-lg text-white/50 mb-2">{story.title} {story.emoji}</div>
          <div className="text-sm text-white/40 italic mb-4">Moral: {story.moral}</div>
          <p className="text-xl font-bold text-white mb-6">{story.question}</p>

          {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}

          <div className="flex flex-col gap-3">
            {story.options.map(opt => (
              <button key={opt} onClick={() => checkAnswer(opt)}
                disabled={answered}
                className={`text-lg font-bold px-6 py-3 rounded-2xl shadow-lg transition-all ${
                  answered && opt === story.answer
                    ? 'bg-green-500 text-white scale-105 shadow-green-500/30'
                    : answered
                    ? 'bg-white/5 text-white/30 cursor-not-allowed'
                    : 'bg-white/10 text-white hover:bg-white/20 hover:scale-105'
                }`}>
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="bg-gradient-to-br from-teal-500 to-cyan-600 rounded-3xl p-8 mb-6 inline-block shadow-2xl shadow-teal-500/20">
        <div className="text-6xl mb-4">{story.emoji}</div>
        <div className="text-2xl font-bold text-white">{story.title}</div>
      </div>

      <div className="glass-card rounded-3xl p-8 mb-6 max-w-lg mx-auto shadow-lg animate-fade-in-up" key={`${storyIdx}-${pageIdx}`}>
        <div className="text-6xl mb-6">{page.emoji}</div>
        <p className="text-xl text-white leading-relaxed">{page.text}</p>
        <button onClick={speakPage}
          className="mt-4 bg-gradient-to-r from-teal-500 to-cyan-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg hover:scale-105 transition-all">
          🔊 Read Aloud
        </button>
      </div>

      <div className="flex justify-center gap-2 mb-6">
        {story.pages.map((_, i) => (
          <div key={i} className={`w-3 h-3 rounded-full transition-all ${i === pageIdx ? 'bg-teal-400 scale-125' : i < pageIdx ? 'bg-teal-400/50' : 'bg-white/20'}`} />
        ))}
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => { if (pageIdx > 0) { setPageIdx(p => p - 1); playSound('click'); } }}
          className={`bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all ${pageIdx === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}>
          ← Previous
        </button>
        <button onClick={nextPage}
          className="bg-gradient-to-r from-teal-500 to-cyan-500 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-teal-500/25 transition-all btn-glow">
          {isLastPage ? 'Take Quiz →' : 'Next Page →'}
        </button>
      </div>

      <div className="mt-6 flex justify-center gap-2 flex-wrap">
        {storiesData.map((s, i) => (
          <button key={s.title} onClick={() => goToStory(i)}
            className={`text-2xl cursor-pointer transition-all hover:scale-125 ${i === storyIdx ? 'scale-125 animate-bounce-slow' : 'opacity-50'}`}>
            {s.emoji}
          </button>
        ))}
      </div>

      <div className="mt-4 text-center">
        <span className="text-white/60">Story {storyIdx + 1} of {storiesData.length} &middot; Page {pageIdx + 1} of {story.pages.length}</span>
      </div>
    </div>
  );
}

// ─── Math Challenge Module (NEW) ───
function MathModule({ onStars }: { onStars: (n: number) => void }) {
  const [level, setLevel] = useState(1);
  const [problem, setProblem] = useState({ a: 0, b: 0, op: '+', answer: 0 });
  const [options, setOptions] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ msg: string; type: 'correct' | 'wrong' } | null>(null);
  const [answered, setAnswered] = useState(false);
  const [streak, setStreak] = useState(0);
  const [totalSolved, setTotalSolved] = useState(0);

  const generateProblem = useCallback((lvl: number) => {
    const ops = lvl <= 5 ? ['+'] : lvl <= 10 ? ['+', '-'] : ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a: number, b: number, answer: number;
    const maxNum = Math.min(5 + lvl * 2, 20);
    if (op === '+') {
      a = Math.floor(Math.random() * maxNum) + 1;
      b = Math.floor(Math.random() * maxNum) + 1;
      answer = a + b;
    } else if (op === '-') {
      a = Math.floor(Math.random() * maxNum) + 2;
      b = Math.floor(Math.random() * a) + 1;
      answer = a - b;
    } else {
      a = Math.floor(Math.random() * Math.min(lvl, 10)) + 1;
      b = Math.floor(Math.random() * 5) + 1;
      answer = a * b;
    }
    const opts = new Set([answer]);
    while (opts.size < 4) {
      const wrong = answer + Math.floor(Math.random() * 7) - 3;
      if (wrong !== answer && wrong >= 0) opts.add(wrong);
    }
    setProblem({ a, b, op, answer });
    setOptions(Array.from(opts).sort(() => Math.random() - 0.5));
    setFeedback(null);
    setAnswered(false);
  }, []);

  useEffect(() => {
    generateProblem(level);
  }, [level, generateProblem]);

  function checkAnswer(selected: number) {
    if (answered) return;
    if (selected === problem.answer) {
      setAnswered(true);
      onStars(1);
      playSound('correct');
      triggerConfetti();
      const newStreak = streak + 1;
      setStreak(newStreak);
      setTotalSolved(t => t + 1);
      const levelUp = newStreak % 3 === 0;
      setFeedback({ msg: levelUp ? `🎉 Level Up! You're on Level ${level + 1}!` : `🎉 Correct! ${problem.a} ${problem.op} ${problem.b} = ${problem.answer}`, type: 'correct' });
      setTimeout(() => {
        if (levelUp) setLevel(l => Math.min(l + 1, 20));
        else generateProblem(level);
      }, 1500);
    } else {
      playSound('wrong');
      setStreak(0);
      setFeedback({ msg: `Not quite! Try again!`, type: 'wrong' });
    }
  }

  const opEmoji = problem.op === '+' ? '➕' : problem.op === '-' ? '➖' : '✖️';

  return (
    <div className="text-center">
      <div className="flex justify-center gap-4 mb-6 stagger-children">
        <div className="glass-card rounded-2xl px-4 py-2 text-center">
          <div className="text-sm text-white/50">Level</div>
          <div className="text-2xl font-bold text-violet-400">{level}</div>
        </div>
        <div className="glass-card rounded-2xl px-4 py-2 text-center">
          <div className="text-sm text-white/50">Streak</div>
          <div className="text-2xl font-bold text-orange-400">🔥 {streak}</div>
        </div>
        <div className="glass-card rounded-2xl px-4 py-2 text-center">
          <div className="text-sm text-white/50">Solved</div>
          <div className="text-2xl font-bold text-green-400">{totalSolved}</div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-violet-500 to-fuchsia-600 rounded-3xl p-8 mb-6 inline-block shadow-2xl shadow-violet-500/20">
        <div className="text-white/60 text-lg mb-2">Solve this!</div>
        <div className="flex items-center justify-center gap-4">
          <span className="text-[5rem] leading-none font-bold text-white">{problem.a}</span>
          <span className="text-4xl">{opEmoji}</span>
          <span className="text-[5rem] leading-none font-bold text-white">{problem.b}</span>
          <span className="text-4xl text-white/60">=</span>
          <span className="text-[5rem] leading-none font-bold text-white/30">?</span>
        </div>
      </div>

      {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}

      <div className="glass-card rounded-3xl p-6 mb-6 max-w-md mx-auto">
        <p className="text-lg font-bold text-white mb-4">Pick the answer!</p>
        <div className="grid grid-cols-2 gap-3">
          {options.map(opt => (
            <button key={opt} onClick={() => checkAnswer(opt)}
              disabled={answered}
              className={`text-3xl font-bold py-4 rounded-2xl shadow-lg transition-all ${
                answered && opt === problem.answer
                  ? 'bg-green-500 text-white scale-105 shadow-green-500/30'
                  : answered
                  ? 'bg-white/5 text-white/30 cursor-not-allowed'
                  : 'bg-white/10 text-white hover:bg-white/20 hover:scale-105'
              }`}>
              {opt}
            </button>
          ))}
        </div>
      </div>

      <button onClick={() => generateProblem(level)}
        className="bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-violet-500/25 transition-all btn-glow hover:scale-105">
        Skip →
      </button>

      <div className="mt-6 text-center">
        <span className="text-white/60">Level {level} &middot; {totalSolved} problems solved</span>
        <div className="w-full max-w-md mx-auto bg-white/10 rounded-full h-2 mt-2">
          <div className="bg-gradient-to-r from-violet-500 to-fuchsia-500 h-2 rounded-full transition-all" style={{ width: `${Math.min((level / 20) * 100, 100)}%` }} />
        </div>
      </div>
    </div>
  );
}

// ─── Music & Rhythm Module (NEW) ───
const instruments = [
  { name: 'Piano', emoji: '🎹', freq: [262, 294, 330, 349, 392, 440, 494, 523], notes: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C\''] },
  { name: 'Xylophone', emoji: '🎵', freq: [523, 587, 659, 698, 784, 880, 988, 1047], notes: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C\''] },
];

const rhythmPatterns = [
  { name: 'Twinkle Twinkle', pattern: [0, 0, 4, 4, 5, 5, 4, -1, 3, 3, 2, 2, 1, 1, 0], emoji: '⭐' },
  { name: 'Hot Cross Buns', pattern: [2, 1, 0, -1, 2, 1, 0, -1, 0, 0, 1, 1, 2, 1, 0], emoji: '🍞' },
  { name: 'Mary Had a Lamb', pattern: [2, 1, 0, 1, 2, 2, 2, -1, 1, 1, 1, -1, 2, 4, 4], emoji: '🐑' },
  { name: 'Jingle Bells', pattern: [2, 2, 2, -1, 2, 2, 2, -1, 2, 4, 0, 1, 2], emoji: '🔔' },
  { name: 'Do Re Mi', pattern: [0, 1, 2, 0, 2, 0, 2, -1, 1, 2, 3, 3, 2, 1, 3], emoji: '🎶' },
];

function MusicModule({ onStars }: { onStars: (n: number) => void }) {
  const [instIdx, setInstIdx] = useState(0);
  const [patternIdx, setPatternIdx] = useState(0);
  const [playingIdx, setPlayingIdx] = useState(-1);
  const [mode, setMode] = useState<'free' | 'learn'>('free');
  const [learnStep, setLearnStep] = useState(0);
  const [feedback, setFeedback] = useState<{ msg: string; type: 'correct' | 'wrong' } | null>(null);

  const inst = instruments[instIdx];
  const pattern = rhythmPatterns[patternIdx];

  function playNote(noteIdx: number) {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = inst.freq[noteIdx];
      osc.type = instIdx === 0 ? 'triangle' : 'square';
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } catch { /* audio not supported */ }
    setPlayingIdx(noteIdx);
    setTimeout(() => setPlayingIdx(-1), 300);
  }

  function playPattern() {
    const notes = pattern.pattern;
    notes.forEach((noteIdx, i) => {
      setTimeout(() => {
        if (noteIdx >= 0) {
          playNote(noteIdx);
        }
      }, i * 400);
    });
  }

  function handleLearnNote(noteIdx: number) {
    if (mode !== 'learn') {
      playNote(noteIdx);
      return;
    }
    playNote(noteIdx);
    const expected = pattern.pattern[learnStep];
    if (expected < 0) {
      setLearnStep(s => s + 1);
      return;
    }
    if (noteIdx === expected) {
      const nextStep = learnStep + 1;
      // Skip rests
      let actualNext = nextStep;
      while (actualNext < pattern.pattern.length && pattern.pattern[actualNext] < 0) {
        actualNext++;
      }
      if (actualNext >= pattern.pattern.length) {
        onStars(2);
        triggerConfetti();
        playSound('star');
        setFeedback({ msg: `🎉 You played "${pattern.name}" perfectly!`, type: 'correct' });
        setLearnStep(0);
        setTimeout(() => {
          setFeedback(null);
          setPatternIdx(p => (p + 1) % rhythmPatterns.length);
        }, 2000);
      } else {
        setLearnStep(actualNext);
        setFeedback(null);
      }
    } else {
      playSound('wrong');
      setFeedback({ msg: `Try the ${inst.notes[expected]} key!`, type: 'wrong' });
    }
  }

  const noteColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500'];

  return (
    <div className="text-center">
      <div className="flex justify-center gap-3 mb-6">
        <button onClick={() => setMode('free')}
          className={`px-5 py-2 rounded-full font-bold transition-all ${mode === 'free' ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>
          🎹 Free Play
        </button>
        <button onClick={() => { setMode('learn'); setLearnStep(0); setFeedback(null); }}
          className={`px-5 py-2 rounded-full font-bold transition-all ${mode === 'learn' ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>
          🎵 Learn Songs
        </button>
      </div>

      <div className="flex justify-center gap-3 mb-6">
        {instruments.map((ins, i) => (
          <button key={ins.name} onClick={() => { setInstIdx(i); playSound('click'); }}
            className={`px-4 py-2 rounded-full font-bold transition-all ${i === instIdx ? 'bg-white/20 text-white shadow-lg scale-105' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}>
            {ins.emoji} {ins.name}
          </button>
        ))}
      </div>

      {mode === 'learn' && (
        <div className="glass-card rounded-3xl p-5 mb-6 max-w-lg mx-auto">
          <div className="flex justify-between items-center mb-3">
            <span className="text-lg font-bold text-white">{pattern.emoji} {pattern.name}</span>
            <button onClick={playPattern}
              className="bg-gradient-to-r from-rose-500 to-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg hover:scale-105 transition-all">
              ▶ Listen First
            </button>
          </div>
          <div className="flex justify-center gap-1 flex-wrap">
            {pattern.pattern.map((noteIdx, i) => (
              <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                i === learnStep ? 'ring-2 ring-white scale-125' : ''
              } ${i < learnStep ? 'bg-green-500/40 text-green-300' : noteIdx < 0 ? 'bg-white/5 text-white/20' : 'bg-white/10 text-white/60'}`}>
                {noteIdx >= 0 ? inst.notes[noteIdx] : '—'}
              </div>
            ))}
          </div>
        </div>
      )}

      {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}

      {/* Piano/Xylophone keys */}
      <div className="glass-card rounded-3xl p-6 mb-6 max-w-2xl mx-auto">
        <div className="flex justify-center gap-2">
          {inst.freq.map((_, i) => {
            const isTarget = mode === 'learn' && pattern.pattern[learnStep] === i;
            return (
              <button key={i} onClick={() => handleLearnNote(i)}
                className={`${noteColors[i]} w-14 h-24 md:w-16 md:h-28 rounded-xl shadow-lg transition-all font-bold text-white text-sm flex flex-col items-center justify-end pb-2 ${
                  playingIdx === i ? 'scale-110 brightness-125 shadow-xl' : 'hover:scale-105'
                } ${isTarget ? 'ring-2 ring-white animate-pulse-grow' : ''}`}>
                <span className="text-lg">{inst.notes[i]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'learn' && (
        <div className="flex justify-center gap-2 flex-wrap mb-4">
          {rhythmPatterns.map((p, i) => (
            <button key={p.name} onClick={() => { setPatternIdx(i); setLearnStep(0); setFeedback(null); playSound('click'); }}
              className={`text-2xl cursor-pointer transition-all hover:scale-125 ${i === patternIdx ? 'scale-125 animate-bounce-slow' : 'opacity-50'}`}>
              {p.emoji}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 text-center">
        <span className="text-white/60">{mode === 'free' ? 'Tap the keys to make music!' : `Song ${patternIdx + 1} of ${rhythmPatterns.length}`}</span>
      </div>
    </div>
  );
}

// ─── Science Lab Module (NEW) ───
const scienceData = [
  { topic: 'Water Cycle', emoji: '💧', category: 'Earth Science',
    fact: 'Water goes on a journey! It evaporates from oceans, forms clouds, and falls as rain.',
    steps: ['☀️ Sun heats water', '💨 Water evaporates', '☁️ Clouds form', '🌧️ Rain falls', '🌊 Water flows back'],
    question: 'What heats the water to start the water cycle?', options: ['The Sun', 'The Moon', 'The Wind'], answer: 'The Sun' },
  { topic: 'Dinosaurs', emoji: '🦕', category: 'Paleontology',
    fact: 'Dinosaurs lived on Earth for over 160 million years! Some were tiny and some were as tall as buildings.',
    steps: ['🥚 Dinos hatched from eggs', '🌿 Some ate plants', '🍖 Some ate meat', '☄️ An asteroid hit Earth', '🦴 Fossils remain'],
    question: 'How were baby dinosaurs born?', options: ['From eggs', 'From the ocean', 'From trees'], answer: 'From eggs' },
  { topic: 'Solar System', emoji: '🪐', category: 'Space',
    fact: 'Our solar system has 8 planets! Earth is the only one with liquid water on its surface.',
    steps: ['☀️ The Sun is a star', '🪨 4 rocky planets', '💨 4 gas giants', '🌍 Earth has life', '🌌 Billions of stars exist'],
    question: 'How many planets are in our solar system?', options: ['8', '12', '5'], answer: '8' },
  { topic: 'Volcanoes', emoji: '🌋', category: 'Earth Science',
    fact: 'Volcanoes are openings in Earth\'s surface. When they erupt, hot lava flows out!',
    steps: ['🌍 Earth has a hot core', '🔥 Magma rises up', '💥 Pressure builds', '🌋 Volcano erupts', '🪨 Lava cools to rock'],
    question: 'What comes out of a volcano?', options: ['Lava', 'Water', 'Ice'], answer: 'Lava' },
  { topic: 'Butterflies', emoji: '🦋', category: 'Biology',
    fact: 'Butterflies go through metamorphosis! They change from a caterpillar into a beautiful butterfly.',
    steps: ['🥚 Egg is laid', '🐛 Caterpillar hatches', '🍃 Caterpillar eats leaves', '🫘 Chrysalis forms', '🦋 Butterfly emerges'],
    question: 'What does a caterpillar become?', options: ['A butterfly', 'A bird', 'A fish'], answer: 'A butterfly' },
  { topic: 'Magnets', emoji: '🧲', category: 'Physics',
    fact: 'Magnets have two poles - north and south. Opposite poles attract, same poles repel!',
    steps: ['🧲 Magnets have 2 poles', '🔴 North pole', '🔵 South pole', '💕 Opposites attract', '🚫 Same poles repel'],
    question: 'What happens when opposite poles meet?', options: ['They attract', 'They repel', 'Nothing happens'], answer: 'They attract' },
  { topic: 'Rainbows', emoji: '🌈', category: 'Light & Color',
    fact: 'Rainbows happen when sunlight passes through raindrops and splits into 7 colors!',
    steps: ['☀️ Sunlight enters drops', '💧 Light bends inside', '🔴🟠🟡 Colors split apart', '🟢🔵🟣 7 colors appear', '🌈 Rainbow forms!'],
    question: 'How many colors are in a rainbow?', options: ['7', '3', '10'], answer: '7' },
  { topic: 'Plants', emoji: '🌱', category: 'Biology',
    fact: 'Plants make their own food using sunlight! This process is called photosynthesis.',
    steps: ['🌱 Seed is planted', '💧 Water helps it grow', '☀️ Sun gives energy', '🌿 Leaves make food', '🌸 Plant blooms!'],
    question: 'What do plants need to make food?', options: ['Sunlight', 'Music', 'Darkness'], answer: 'Sunlight' },
  { topic: 'Human Body', emoji: '🫀', category: 'Biology',
    fact: 'Your heart beats about 100,000 times every day! It pumps blood to every part of your body.',
    steps: ['🫀 Heart pumps blood', '🫁 Lungs breathe air', '🧠 Brain thinks', '💪 Muscles move you', '🦴 Bones support you'],
    question: 'How many times does your heart beat each day?', options: ['About 100,000', 'About 10', 'About 1 million'], answer: 'About 100,000' },
  { topic: 'Weather', emoji: '⛈️', category: 'Earth Science',
    fact: 'Lightning is super hot - 5 times hotter than the surface of the Sun!',
    steps: ['☀️ Sun heats the air', '☁️ Warm air rises', '💨 Wind moves clouds', '⚡ Lightning strikes', '🌦️ Weather changes daily'],
    question: 'Is lightning hotter or cooler than the Sun?', options: ['Hotter', 'Cooler', 'The same'], answer: 'Hotter' },
  { topic: 'Ocean', emoji: '🌊', category: 'Marine Science',
    fact: 'The ocean covers more than 70% of Earth! The deepest point is the Mariana Trench.',
    steps: ['🌊 Oceans cover 70% of Earth', '🐠 Millions of species live there', '🐋 Whales are the biggest', '🪸 Coral reefs are cities', '🌑 Deep sea is dark'],
    question: 'How much of Earth does the ocean cover?', options: ['More than 70%', 'About 10%', 'About 50%'], answer: 'More than 70%' },
  { topic: 'Gravity', emoji: '🍎', category: 'Physics',
    fact: 'Gravity is the force that keeps us on the ground! On the Moon, you could jump 6 times higher.',
    steps: ['🍎 Things fall down', '🌍 Earth pulls everything', '🌙 Moon has less gravity', '🚀 Rockets escape gravity', '🪐 All planets have gravity'],
    question: 'Where could you jump 6 times higher?', options: ['On the Moon', 'On Earth', 'On the Sun'], answer: 'On the Moon' },
];

function ScienceModule({ onStars }: { onStars: (n: number) => void }) {
  const [idx, setIdx] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [feedback, setFeedback] = useState<{ msg: string; type: 'correct' | 'wrong' } | null>(null);
  const [answered, setAnswered] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [showAllSteps, setShowAllSteps] = useState(false);

  const topic = scienceData[idx];

  useEffect(() => {
    setShowQuiz(false);
    setFeedback(null);
    setAnswered(false);
    setStepIdx(0);
    setShowAllSteps(false);
  }, [idx]);

  function checkAnswer(selected: string) {
    if (answered) return;
    if (selected === topic.answer) {
      setAnswered(true);
      onStars(1);
      playSound('correct');
      triggerConfetti();
      setFeedback({ msg: '🎉 Brilliant scientist! You got it!', type: 'correct' });
      setTimeout(() => {
        setIdx(i => (i + 1) % scienceData.length);
      }, 1500);
    } else {
      playSound('wrong');
      setFeedback({ msg: 'Not quite! Think about what you learned.', type: 'wrong' });
    }
  }

  function speakFact() {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(topic.fact);
      u.rate = 0.8;
      speechSynthesis.speak(u);
    }
    playSound('click');
  }

  return (
    <div className="text-center">
      <div className="bg-gradient-to-br from-lime-500 to-teal-600 rounded-3xl p-8 mb-6 inline-block shadow-2xl shadow-lime-500/20">
        <div className="text-[6rem] leading-none mb-2 animate-bounce-slow">{topic.emoji}</div>
        <div className="text-3xl font-bold text-white">{topic.topic}</div>
        <div className="text-sm text-white/70 mt-1">{topic.category}</div>
      </div>

      <div className="glass-card rounded-3xl p-6 mb-6 max-w-lg mx-auto shadow-lg">
        <h3 className="text-xl font-bold text-white mb-3">Did You Know?</h3>
        <p className="text-white/80 text-lg leading-relaxed">{topic.fact}</p>
        <button onClick={speakFact}
          className="mt-3 bg-gradient-to-r from-lime-500 to-teal-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg hover:scale-105 transition-all">
          🔊 Listen
        </button>
      </div>

      <div className="glass-card rounded-3xl p-6 mb-6 max-w-lg mx-auto shadow-lg">
        <h3 className="text-lg font-bold text-white mb-4">How It Works</h3>
        <div className="flex flex-col gap-3">
          {topic.steps.map((step, i) => (
            <div key={i}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-500 ${
                showAllSteps || i <= stepIdx
                  ? 'bg-white/10 opacity-100 translate-x-0'
                  : 'opacity-0 translate-x-4'
              }`}
              style={{ transitionDelay: `${i * 150}ms` }}>
              <div className="w-8 h-8 rounded-full bg-lime-500/20 flex items-center justify-center text-sm font-bold text-lime-400">{i + 1}</div>
              <span className="text-white text-left">{step}</span>
            </div>
          ))}
        </div>
        {!showAllSteps && stepIdx < topic.steps.length - 1 ? (
          <button onClick={() => { setStepIdx(s => s + 1); playSound('click'); }}
            className="mt-4 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full text-sm font-bold transition-all">
            Next Step →
          </button>
        ) : !showAllSteps ? (
          <button onClick={() => { setShowAllSteps(true); setShowQuiz(true); playSound('star'); }}
            className="mt-4 bg-gradient-to-r from-lime-500 to-teal-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg hover:scale-105 transition-all">
            Take the Quiz! 🧪
          </button>
        ) : null}
      </div>

      {showQuiz && (
        <div className="glass-card rounded-3xl p-6 mb-6 max-w-md mx-auto animate-fade-in-up">
          <p className="text-lg font-bold text-white mb-4">{topic.question}</p>
          {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}
          <div className="flex flex-col gap-3">
            {topic.options.map(opt => (
              <button key={opt} onClick={() => checkAnswer(opt)}
                disabled={answered}
                className={`text-lg font-bold px-6 py-3 rounded-2xl shadow-lg transition-all ${
                  answered && opt === topic.answer
                    ? 'bg-green-500 text-white scale-105 shadow-green-500/30'
                    : answered
                    ? 'bg-white/5 text-white/30 cursor-not-allowed'
                    : 'bg-white/10 text-white hover:bg-white/20 hover:scale-105'
                }`}>
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-center gap-4">
        <button onClick={() => { setIdx((idx - 1 + scienceData.length) % scienceData.length); playSound('click'); }}
          className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
          ← Previous
        </button>
        <button onClick={() => { setIdx((idx + 1) % scienceData.length); playSound('click'); }}
          className="bg-gradient-to-r from-lime-500 to-teal-500 text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-lime-500/25 transition-all btn-glow">
          Next →
        </button>
      </div>

      <div className="mt-6 text-center">
        <span className="text-white/60">Topic {idx + 1} of {scienceData.length}</span>
        <div className="w-full max-w-md mx-auto bg-white/10 rounded-full h-2 mt-2">
          <div className="bg-gradient-to-r from-lime-500 to-teal-500 h-2 rounded-full transition-all" style={{ width: `${((idx + 1) / scienceData.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

// ─── Achievement Badges ───
const badgeDefinitions: { id: string; emoji: string; title: string; description: string; condition: (stars: number, moduleStars: Record<string, number>, streak: number) => boolean }[] = [
  { id: 'first_star', emoji: '🌟', title: 'First Star!', description: 'Earn your very first star', condition: (s) => s >= 1 },
  { id: 'explorer', emoji: '🗺️', title: 'Explorer', description: 'Try 3 different modules', condition: (_, ms) => Object.keys(ms).length >= 3 },
  { id: 'all_rounder', emoji: '🎯', title: 'All-Rounder', description: 'Try all 10 modules', condition: (_, ms) => Object.keys(ms).length >= 10 },
  { id: 'star_10', emoji: '⭐', title: 'Rising Star', description: 'Earn 10 stars', condition: (s) => s >= 10 },
  { id: 'star_50', emoji: '🌠', title: 'Shooting Star', description: 'Earn 50 stars', condition: (s) => s >= 50 },
  { id: 'star_100', emoji: '💫', title: 'Superstar', description: 'Earn 100 stars', condition: (s) => s >= 100 },
  { id: 'star_200', emoji: '👑', title: 'Grand Master', description: 'Earn 200 stars', condition: (s) => s >= 200 },
  { id: 'streak_3', emoji: '🔥', title: 'On Fire', description: 'Visit 3 days in a row', condition: (_, __, st) => st >= 3 },
  { id: 'streak_7', emoji: '🏆', title: 'Weekly Warrior', description: 'Visit 7 days in a row', condition: (_, __, st) => st >= 7 },
  { id: 'math_master', emoji: '🧮', title: 'Math Whiz', description: 'Earn 10+ stars in Math', condition: (_, ms) => (ms['math'] || 0) >= 10 },
  { id: 'bookworm', emoji: '📚', title: 'Bookworm', description: 'Earn 10+ stars in Stories', condition: (_, ms) => (ms['stories'] || 0) >= 10 },
  { id: 'scientist', emoji: '🔬', title: 'Junior Scientist', description: 'Earn 10+ stars in Science', condition: (_, ms) => (ms['science'] || 0) >= 10 },
];

function AchievementBadges({ totalStars, moduleStars, streak, onClose }: { totalStars: number; moduleStars: Record<string, number>; streak: number; onClose: () => void }) {
  const earned = badgeDefinitions.filter(b => b.condition(totalStars, moduleStars, streak));
  const locked = badgeDefinitions.filter(b => !b.condition(totalStars, moduleStars, streak));

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative glass-card rounded-3xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto shadow-2xl border border-white/20"
        onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">🏅 Achievements</h2>
          <button onClick={onClose} className="text-white/60 hover:text-white text-2xl transition-colors">&times;</button>
        </div>
        <p className="text-white/60 text-sm mb-4">{earned.length} / {badgeDefinitions.length} unlocked</p>
        <div className="w-full bg-white/10 rounded-full h-2 mb-6">
          <div className="bg-gradient-to-r from-yellow-400 to-amber-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${(earned.length / badgeDefinitions.length) * 100}%` }} />
        </div>
        {earned.length > 0 && (
          <>
            <h3 className="text-sm font-bold text-yellow-400 mb-3 uppercase tracking-wider">Earned</h3>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {earned.map((b, i) => (
                <div key={b.id} className="badge-unlock bg-gradient-to-br from-yellow-500/20 to-amber-500/10 border border-yellow-500/30 rounded-2xl p-3 text-center"
                  style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="text-3xl mb-1">{b.emoji}</div>
                  <div className="text-sm font-bold text-white">{b.title}</div>
                  <div className="text-xs text-white/50">{b.description}</div>
                </div>
              ))}
            </div>
          </>
        )}
        {locked.length > 0 && (
          <>
            <h3 className="text-sm font-bold text-white/40 mb-3 uppercase tracking-wider">Locked</h3>
            <div className="grid grid-cols-2 gap-3">
              {locked.map(b => (
                <div key={b.id} className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center opacity-50">
                  <div className="text-3xl mb-1 grayscale">🔒</div>
                  <div className="text-sm font-bold text-white/60">{b.title}</div>
                  <div className="text-xs text-white/40">{b.description}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Main App ───
const modules: { key: ModuleName; title: string; emoji: string; gradient: string; label: string }[] = [
  { key: 'alphabet', title: '🔤 Alphabet Fun', emoji: '🔤', gradient: 'from-red-500 to-pink-600', label: 'A to Z Fun!' },
  { key: 'numbers', title: '🔢 Number Magic', emoji: '🔢', gradient: 'from-blue-500 to-indigo-600', label: 'Count & Learn!' },
  { key: 'shapes', title: '🔺 Shape Explorer', emoji: '🔺', gradient: 'from-green-500 to-emerald-600', label: 'Draw & Match!' },
  { key: 'colors', title: '🎨 Color World', emoji: '🎨', gradient: 'from-purple-500 to-pink-600', label: 'Paint & Play!' },
  { key: 'language', title: '🌍 World Languages', emoji: '🌍', gradient: 'from-orange-500 to-red-600', label: 'World Words!' },
  { key: 'animals', title: '🦁 Animal Kingdom', emoji: '🦁', gradient: 'from-amber-500 to-yellow-600', label: 'Explore Nature!' },
  { key: 'stories', title: '📖 Story Time', emoji: '📖', gradient: 'from-teal-500 to-cyan-600', label: 'Read & Learn!' },
  { key: 'math', title: '🧮 Math Challenge', emoji: '🧮', gradient: 'from-violet-500 to-fuchsia-600', label: 'Solve & Level Up!' },
  { key: 'music', title: '🎵 Music Lab', emoji: '🎵', gradient: 'from-rose-500 to-orange-600', label: 'Play & Create!' },
  { key: 'science', title: '🔬 Science Lab', emoji: '🔬', gradient: 'from-lime-500 to-teal-600', label: 'Discover & Explore!' },
];

export default function Home() {
  const [activeModule, setActiveModule] = useState<ModuleName | null>(null);
  const [totalStars, setTotalStars] = useState(0);
  const [moduleStars, setModuleStars] = useState<Record<string, number>>({});
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [dailyStreak, setDailyStreak] = useState(0);
  const [showMilestone, setShowMilestone] = useState<string | null>(null);
  const [showAchievements, setShowAchievements] = useState(false);
  const ripple = useRipple();
  const animatedStars = useAnimatedCounter(totalStars);

  useEffect(() => {
    const saved = localStorage.getItem('aiKidsTutor_totalStars');
    const savedModule = localStorage.getItem('aiKidsTutor_moduleStars');
    if (saved) setTotalStars(parseInt(saved, 10));
    if (savedModule) setModuleStars(JSON.parse(savedModule));

    // Daily streak tracking
    const today = new Date().toDateString();
    const lastVisit = localStorage.getItem('aiKidsTutor_lastVisit');
    const savedStreak = parseInt(localStorage.getItem('aiKidsTutor_streak') || '0', 10);
    if (lastVisit === today) {
      setDailyStreak(savedStreak);
    } else {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      const newStreak = lastVisit === yesterday ? savedStreak + 1 : 1;
      setDailyStreak(newStreak);
      localStorage.setItem('aiKidsTutor_streak', String(newStreak));
      localStorage.setItem('aiKidsTutor_lastVisit', today);
    }

    // Load cloud progress if logged in
    const user = getCurrentUser();
    if (user?.id) {
      loadProgress(user.id).then(cloud => {
        if (cloud && cloud.totalStars > (parseInt(localStorage.getItem('aiKidsTutor_totalStars') || '0', 10))) {
          setTotalStars(cloud.totalStars);
          setModuleStars(cloud.moduleStars);
          localStorage.setItem('aiKidsTutor_totalStars', String(cloud.totalStars));
          localStorage.setItem('aiKidsTutor_moduleStars', JSON.stringify(cloud.moduleStars));
        }
      });
    }
  }, []);

  const addStars = useCallback((moduleName: string, count: number) => {
    // Floating star effect
    triggerFloatingEmoji('⭐');

    setTotalStars(prev => {
      const next = prev + count;
      localStorage.setItem('aiKidsTutor_totalStars', String(next));
      // Milestone celebrations
      const milestones = [10, 25, 50, 75, 100, 150, 200];
      for (const m of milestones) {
        if (prev < m && next >= m) {
          setShowMilestone(`${m} Stars!`);
          triggerConfetti();
          playSound('star');
          setTimeout(() => setShowMilestone(null), 3000);
        }
      }
      return next;
    });
    setModuleStars(prev => {
      const next = { ...prev, [moduleName]: (prev[moduleName] || 0) + count };
      localStorage.setItem('aiKidsTutor_moduleStars', JSON.stringify(next));
      // Cloud sync
      const user = getCurrentUser();
      if (user?.id) {
        const stars = parseInt(localStorage.getItem('aiKidsTutor_totalStars') || '0', 10);
        saveProgress(user.id, { totalStars: stars, moduleStars: next, streak: dailyStreak });
      }
      return next;
    });
  }, [dailyStreak]);

  const currentModuleInfo = activeModule ? modules.find(m => m.key === activeModule) : null;

  return (
    <div className="container mx-auto px-4 py-6 relative">
      {/* Floating particles */}
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="particle" style={{
          left: `${Math.random() * 100}%`,
          animationDuration: `${8 + Math.random() * 12}s`,
          animationDelay: `${Math.random() * 8}s`,
          width: `${3 + Math.random() * 4}px`,
          height: `${3 + Math.random() * 4}px`,
          background: ['rgba(168,85,247,0.3)', 'rgba(59,130,246,0.3)', 'rgba(236,72,153,0.3)', 'rgba(234,179,8,0.3)'][i % 4],
        }} />
      ))}
      {/* Background blobs */}
      <div className="blob w-72 h-72 bg-purple-600 top-0 -left-20" style={{ animationDelay: '0s' }} />
      <div className="blob w-96 h-96 bg-blue-600 top-40 -right-20" style={{ animationDelay: '2s' }} />
      <div className="blob w-64 h-64 bg-pink-600 bottom-20 left-1/3" style={{ animationDelay: '4s' }} />

      {/* Achievement Badges Modal */}
      {showAchievements && (
        <AchievementBadges
          totalStars={totalStars}
          moduleStars={moduleStars}
          streak={dailyStreak}
          onClose={() => setShowAchievements(false)}
        />
      )}

      {/* Milestone Popup */}
      {showMilestone && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center pointer-events-none">
          <div className="animate-fade-in-up bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-500 rounded-3xl p-8 shadow-2xl text-center">
            <div className="text-6xl mb-2">🏆</div>
            <div className="text-3xl font-bold text-white">{showMilestone}</div>
            <div className="text-lg text-white/80">Amazing work!</div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="text-center mb-8 relative z-10">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            {dailyStreak > 0 && (
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/10 rounded-full px-4 py-2">
                <span className="text-xl">🔥</span>
                <span className="text-sm font-bold text-orange-400">{dailyStreak} day{dailyStreak > 1 ? 's' : ''}</span>
              </div>
            )}
            <button onClick={() => { setShowAchievements(true); playSound('click'); }}
              className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/10 rounded-full px-4 py-2 hover:bg-white/20 transition-all btn-press">
              <span className="text-xl">🏅</span>
              <span className="text-sm font-bold text-yellow-400">
                {badgeDefinitions.filter(b => b.condition(totalStars, moduleStars, dailyStreak)).length}/{badgeDefinitions.length}
              </span>
            </button>
          </div>
          <div className="ml-auto"><AuthButton /></div>
        </div>

        <div className="animate-float inline-block text-6xl mb-4">🦊</div>
        <h1 className="text-4xl md:text-6xl font-bold mb-2">
          <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-gradient">
            AI Kids Tutor
          </span>
        </h1>
        <p className="text-xl text-white/60 typewriter mx-auto">Learn, Play & Grow!</p>

        <div className="mt-6 max-w-md mx-auto gradient-border p-[2px]">
          <div className="bg-[#1a1740] rounded-[1.4rem] p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-white/70">Your Progress</span>
            <span className="text-sm text-yellow-400 font-bold animate-pulse-grow">{animatedStars} ⭐</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-4 overflow-hidden">
            <div className="bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-500 h-4 rounded-full transition-all duration-500 animate-shimmer progress-bar-glow"
              style={{ width: `${Math.min((animatedStars / 200) * 100, 100)}%` }} />
          </div>
          <div className="text-xs text-white/40 mt-1">{animatedStars} / 200 stars to master</div>
          </div>
        </div>
      </header>

      {/* Main Menu */}
      {!activeModule && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8 stagger-children relative z-10">
          {modules.map(m => (
            <button key={m.key} onClick={(e) => { ripple(e); setActiveModule(m.key); playSound('click'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`card-3d btn-press magnetic-btn bg-gradient-to-br ${m.gradient} p-6 rounded-3xl text-white text-center cursor-pointer shadow-lg relative overflow-hidden btn-glow ${moduleStars[m.key] ? 'pulse-ring neon-border' : ''}`}>
              <div className="text-5xl mb-2 icon-spin-hover">{m.emoji}</div>
              <h3 className="text-xl font-bold text-glow-hover">{m.key.charAt(0).toUpperCase() + m.key.slice(1)}</h3>
              <p className="text-sm opacity-80">{m.label}</p>
              {moduleStars[m.key] ? (
                <div className="absolute top-2 right-2 bg-black/20 rounded-full px-2 py-0.5 text-xs">
                  ⭐ {moduleStars[m.key]}
                </div>
              ) : null}
            </button>
          ))}
        </div>
      )}

      {/* Module Content */}
      {activeModule && (
        <div className="relative z-10 page-enter">
          <div className="flex justify-between items-center mb-6">
            <button onClick={() => { setActiveModule(null); playSound('click'); }}
              className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
              ← Back
            </button>
            <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">{currentModuleInfo?.title}</h2>
            <div className="text-2xl bg-white/10 px-3 py-1 rounded-full">⭐ {moduleStars[activeModule] || 0}</div>
          </div>

          {activeModule === 'alphabet' && <AlphabetModule onStars={(n) => addStars('alphabet', n)} />}
          {activeModule === 'numbers' && <NumbersModule onStars={(n) => addStars('numbers', n)} />}
          {activeModule === 'shapes' && <ShapesModule onStars={(n) => addStars('shapes', n)} />}
          {activeModule === 'colors' && <ColorsModule onStars={(n) => addStars('colors', n)} />}
          {activeModule === 'language' && <LanguageModule onStars={(n) => addStars('language', n)} />}
          {activeModule === 'animals' && <AnimalsModule onStars={(n) => addStars('animals', n)} />}
          {activeModule === 'stories' && <StoriesModule onStars={(n) => addStars('stories', n)} />}
          {activeModule === 'math' && <MathModule onStars={(n) => addStars('math', n)} />}
          {activeModule === 'music' && <MusicModule onStars={(n) => addStars('music', n)} />}
          {activeModule === 'science' && <ScienceModule onStars={(n) => addStars('science', n)} />}
        </div>
      )}

      {/* Daily Tip (home screen only) */}
      {!activeModule && (
        <div className="relative z-10 mt-4 mb-8 max-w-lg mx-auto">
          <div className="glass-card rounded-2xl p-4 text-center border border-white/10">
            <span className="text-sm text-white/50">💡 Tip of the Day</span>
            <p className="text-white/70 text-sm mt-1">
              {[
                'Practice a little every day — small steps lead to big learning!',
                'Try a module you haven\'t explored yet. You might discover something amazing!',
                'Making mistakes is part of learning. Keep going!',
                'Share what you learned with a friend or family member!',
                'Challenge yourself — try the Math module at a higher level!',
                'Listen carefully in the Language module. Can you say the words?',
                'Did you know? Reading stories helps you learn new words!',
              ][new Date().getDay()]}
            </p>
          </div>
        </div>
      )}

      {/* Sound Toggle */}
      <div className="fixed bottom-4 right-4 z-50">
        <button onClick={() => setSoundEnabled(!soundEnabled)}
          className="bg-white/10 backdrop-blur-md border border-white/20 text-white p-4 rounded-full shadow-lg hover:scale-110 transition-all hover:bg-white/20">
          {soundEnabled ? '🔊' : '🔇'}
        </button>
        <div className="text-center mt-2">
          <span className="text-xs bg-black/40 backdrop-blur-md text-white/70 px-2 py-1 rounded-full">
            {soundEnabled ? 'Sound On' : 'Sound Off'}
          </span>
        </div>
      </div>
    </div>
  );
}
