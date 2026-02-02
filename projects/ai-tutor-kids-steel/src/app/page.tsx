'use client';

import { useState, useEffect, useCallback } from 'react';
import AuthButton from '@/components/AuthButton';

// ─── Types ───
type ModuleName = 'alphabet' | 'numbers' | 'shapes' | 'colors' | 'language';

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
  const colors = ['#f0f', '#0ff', '#ff0', '#f00', '#0f0', '#00f'];
  for (let i = 0; i < 20; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'confetti';
      el.style.left = Math.random() * 100 + 'vw';
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.animationDuration = (2 + Math.random() * 2) + 's';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 4000);
    }, i * 50);
  }
}

// ─── Inline feedback banner (replaces alerts) ───
function FeedbackBanner({ message, type }: { message: string; type: 'correct' | 'wrong' }) {
  return (
    <div className={`animate-slide-up rounded-2xl p-4 mb-4 text-center text-xl font-bold shadow-lg ${
      type === 'correct'
        ? 'bg-green-100 text-green-700 border-2 border-green-300'
        : 'bg-red-100 text-red-700 border-2 border-red-300'
    }`}>
      {message}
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
      <div className="bg-gradient-to-br from-red-400 to-pink-500 rounded-3xl p-8 mb-6 inline-block shadow-xl">
        <div className="text-[8rem] leading-none font-bold text-white animate-bounce-slow">{letter}</div>
        <div className="text-4xl text-white/80 mt-2">{letter.toLowerCase()}</div>
      </div>

      <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mb-8">
        {words.map(w => (
          <button key={w.text} onClick={() => speakWord(w.text)}
            className="bg-white rounded-2xl p-4 shadow-lg card-hover cursor-pointer">
            <div className="text-4xl mb-2">{w.emoji}</div>
            <div className="text-lg font-bold text-gray-700">{w.text}</div>
          </button>
        ))}
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => { if (idx > 0) { setIdx(idx - 1); playSound('click'); } }}
          className={`bg-gray-400 hover:bg-gray-500 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all ${idx === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}>
          ← Previous
        </button>
        <button onClick={next}
          className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
          Next →
        </button>
      </div>

      <div className="mt-6 flex justify-center gap-1 flex-wrap max-w-xl mx-auto">
        {letters.map((l, i) => (
          <span key={l} onClick={() => { setIdx(i); playSound('click'); }}
            className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold cursor-pointer transition-all ${
              i === idx ? 'bg-pink-500 text-white scale-125' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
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
      // Auto-advance after 1.5 seconds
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
      <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-3xl p-8 mb-6 inline-block shadow-xl">
        <div className="text-[8rem] leading-none font-bold text-white animate-bounce-slow">{num}</div>
        <div className="text-2xl text-white/80 mt-2">{numberWords[num]}</div>
      </div>

      <div className="bg-white rounded-3xl p-6 mb-6 max-w-xl mx-auto shadow-lg">
        <p className="text-lg text-gray-600 mb-4">Count the {items.name}!</p>
        <div className="flex flex-wrap justify-center gap-2">
          {Array(num).fill(items.emoji).map((emoji, i) => (
            <span key={i} className="text-4xl animate-bounce-slow" style={{ animationDelay: `${i * 0.1}s` }}>{emoji}</span>
          ))}
        </div>
      </div>

      {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}

      <div className="bg-yellow-50 rounded-3xl p-6 mb-6 max-w-md mx-auto">
        <p className="text-lg font-bold text-gray-700 mb-4">How many {items.name} are there?</p>
        <div className="flex justify-center gap-3">
          {quizOptions.map(opt => (
            <button key={opt} onClick={() => checkAnswer(opt)}
              disabled={answered}
              className={`text-2xl font-bold px-6 py-3 rounded-full shadow-lg transition-all ${
                answered && opt === num
                  ? 'bg-green-400 text-white scale-110'
                  : answered
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-white hover:bg-blue-100 hover:scale-110'
              }`}>
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => { if (num > 1) { setNum(num - 1); playSound('click'); } }}
          className={`bg-gray-400 hover:bg-gray-500 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all ${num === 1 ? 'opacity-50' : ''}`}>
          ← Previous
        </button>
        <button onClick={() => { if (num < maxNumber) { setNum(num + 1); playSound('click'); } }}
          className={`bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all ${num === maxNumber ? 'opacity-50' : ''}`}>
          Next →
        </button>
      </div>

      <div className="mt-6 flex justify-center gap-1 flex-wrap max-w-xl mx-auto">
        {Array.from({ length: maxNumber }, (_, i) => i + 1).map(n => (
          <span key={n} onClick={() => { setNum(n); playSound('click'); }}
            className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold cursor-pointer transition-all ${
              n === num ? 'bg-blue-500 text-white scale-125' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
            }`}>{n}</span>
        ))}
      </div>
    </div>
  );
}

// ─── Shapes Module (with auto-advance) ───
const shapesData = [
  { name: 'Circle', emoji: '⭕', color: 'text-red-500', sides: 0, svg: '<circle cx="50" cy="50" r="40" fill="currentColor"/>' },
  { name: 'Square', emoji: '⬜', color: 'text-blue-500', sides: 4, svg: '<rect x="10" y="10" width="80" height="80" fill="currentColor"/>' },
  { name: 'Triangle', emoji: '🔺', color: 'text-green-500', sides: 3, svg: '<polygon points="50,10 90,90 10,90" fill="currentColor"/>' },
  { name: 'Rectangle', emoji: '▬', color: 'text-purple-500', sides: 4, svg: '<rect x="10" y="25" width="80" height="50" fill="currentColor"/>' },
  { name: 'Star', emoji: '⭐', color: 'text-yellow-400', sides: 10, svg: '<polygon points="50,5 61,40 98,40 68,62 79,97 50,75 21,97 32,62 2,40 39,40" fill="currentColor"/>' },
  { name: 'Heart', emoji: '❤️', color: 'text-pink-500', sides: 0, svg: '<path d="M50,88 C20,60 5,40 20,25 C35,10 50,25 50,25 C50,25 65,10 80,25 C95,40 80,60 50,88" fill="currentColor"/>' },
  { name: 'Diamond', emoji: '💎', color: 'text-cyan-500', sides: 4, svg: '<polygon points="50,5 95,50 50,95 5,50" fill="currentColor"/>' },
  { name: 'Oval', emoji: '⬭', color: 'text-orange-500', sides: 0, svg: '<ellipse cx="50" cy="50" rx="45" ry="30" fill="currentColor"/>' },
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
      // Auto-advance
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
      <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-3xl p-8 mb-6 inline-block shadow-xl">
        <svg viewBox="0 0 100 100" className={`w-32 h-32 ${shape.color} mx-auto`}
          dangerouslySetInnerHTML={{ __html: shape.svg }} />
        <div className="text-3xl font-bold text-white mt-4">{shape.name}</div>
        <div className="text-lg text-white/80">{shape.sides > 0 ? shape.sides + ' sides' : 'No corners!'}</div>
      </div>

      <div className="bg-white rounded-3xl p-6 mb-6 max-w-md mx-auto shadow-lg">
        <h3 className="text-xl font-bold text-gray-700 mb-2">Fun Facts!</h3>
        <p className="text-gray-600">{shapeFacts[shape.name]}</p>
      </div>

      {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}

      <div className="bg-yellow-50 rounded-3xl p-6 mb-6 max-w-xl mx-auto">
        <p className="text-lg font-bold text-gray-700 mb-4">Find the {shape.name}!</p>
        <div className="flex flex-wrap justify-center gap-4">
          {quizOptions.map((s) => (
            <button key={s.name} onClick={() => checkShape(s.name)}
              disabled={answered}
              className={`p-4 rounded-2xl shadow-lg transition-all ${
                answered && s.name === shape.name
                  ? 'bg-green-200 scale-110'
                  : answered
                  ? 'bg-gray-100 opacity-50 cursor-not-allowed'
                  : 'bg-white hover:bg-green-100 hover:scale-110'
              }`}>
              <span className="text-5xl">{s.emoji}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => { setIdx((idx - 1 + shapesData.length) % shapesData.length); playSound('click'); }}
          className="bg-gray-400 hover:bg-gray-500 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
          ← Previous
        </button>
        <button onClick={() => { setIdx((idx + 1) % shapesData.length); playSound('click'); }}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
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
      // Auto-advance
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
      <div className="rounded-3xl p-8 mb-6 inline-block shadow-xl" style={{ background: `linear-gradient(135deg, ${color.hex}, ${color.hex}dd)` }}>
        <div className="text-[8rem] leading-none mb-4">{color.emoji}</div>
        <div className="text-4xl font-bold text-white drop-shadow-lg">{color.name}</div>
      </div>

      <div className="bg-white rounded-3xl p-6 mb-6 max-w-md mx-auto shadow-lg">
        <h3 className="text-xl font-bold text-gray-700 mb-4">Things that are {color.name}!</h3>
        <div className="flex justify-center gap-4">
          {color.items.map((item, i) => (
            <span key={i} className="text-5xl animate-bounce-slow">{item}</span>
          ))}
        </div>
      </div>

      {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}

      <div className="bg-yellow-50 rounded-3xl p-6 mb-6 max-w-xl mx-auto">
        <p className="text-lg font-bold text-gray-700 mb-4">Which one is {color.name}?</p>
        <div className="flex flex-wrap justify-center gap-4">
          {quizOptions.map(c => (
            <button key={c.name} onClick={() => checkColor(c.name)}
              disabled={answered}
              className={`w-16 h-16 rounded-full shadow-lg transition-all border-4 ${
                answered && c.name === color.name
                  ? 'border-green-400 scale-125 ring-4 ring-green-200'
                  : answered
                  ? 'border-gray-200 opacity-50 cursor-not-allowed'
                  : 'border-white hover:scale-110'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => { setIdx((idx - 1 + colorsData.length) % colorsData.length); playSound('click'); }}
          className="bg-gray-400 hover:bg-gray-500 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
          ← Previous
        </button>
        <button onClick={() => { setIdx((idx + 1) % colorsData.length); playSound('click'); }}
          className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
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
      // Auto-advance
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
      <div className="bg-gradient-to-br from-orange-400 to-red-500 rounded-3xl p-8 mb-6 inline-block shadow-xl">
        <div className="text-[6rem] leading-none mb-4">{word.emoji}</div>
        <div className="text-4xl font-bold text-white">{word.english}</div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto mb-6">
        <button onClick={() => speak(word.spanish, 'es-ES')}
          className="bg-white rounded-3xl p-6 shadow-lg card-hover cursor-pointer text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-3xl">🇪🇸</span>
            <span className="text-sm font-bold text-gray-500">Spanish</span>
          </div>
          <div className="text-3xl font-bold text-orange-500">{word.spanish}</div>
          <p className="text-sm text-gray-400 mt-2">Tap to hear!</p>
        </button>

        <button onClick={() => speak(word.french, 'fr-FR')}
          className="bg-white rounded-3xl p-6 shadow-lg card-hover cursor-pointer text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-3xl">🇫🇷</span>
            <span className="text-sm font-bold text-gray-500">French</span>
          </div>
          <div className="text-3xl font-bold text-blue-500">{word.french}</div>
          <p className="text-sm text-gray-400 mt-2">Tap to hear!</p>
        </button>
      </div>

      <button onClick={() => speak(word.english, 'en-US')}
        className="bg-blue-500 text-white px-6 py-3 rounded-full font-bold shadow-lg mb-6 hover:scale-105 transition-all">
        🔊 Hear in English
      </button>

      {feedback && <FeedbackBanner message={feedback.msg} type={feedback.type} />}

      <div className="bg-yellow-50 rounded-3xl p-6 mb-6 max-w-md mx-auto">
        <p className="text-lg font-bold text-gray-700 mb-4">What is &ldquo;{word.spanish}&rdquo; in English?</p>
        <div className="flex flex-wrap justify-center gap-3">
          {quizOptions.map(w => (
            <button key={w} onClick={() => checkAnswer(w)}
              disabled={answered}
              className={`text-lg font-bold px-4 py-2 rounded-full shadow-lg transition-all ${
                answered && w === word.english
                  ? 'bg-green-400 text-white scale-110'
                  : answered
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-white hover:bg-orange-100 hover:scale-105'
              }`}>
              {w}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={() => { setIdx((idx - 1 + langWords.length) % langWords.length); playSound('click'); }}
          className="bg-gray-400 hover:bg-gray-500 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
          ← Previous
        </button>
        <button onClick={() => { setIdx((idx + 1) % langWords.length); playSound('click'); }}
          className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
          Next →
        </button>
      </div>

      <div className="mt-6 text-center">
        <span className="text-gray-600">Word {idx + 1} of {langWords.length}</span>
        <div className="w-full max-w-md mx-auto bg-gray-200 rounded-full h-2 mt-2">
          <div className="bg-orange-500 h-2 rounded-full transition-all" style={{ width: `${((idx + 1) / langWords.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

// ─── Main App ───
const modules: { key: ModuleName; title: string; emoji: string; gradient: string; label: string }[] = [
  { key: 'alphabet', title: '🔤 Alphabet Fun', emoji: '🔤', gradient: 'from-red-400 to-pink-500', label: 'A to Z Fun!' },
  { key: 'numbers', title: '🔢 Number Magic', emoji: '🔢', gradient: 'from-blue-400 to-blue-600', label: 'Count & Learn!' },
  { key: 'shapes', title: '🔺 Shape Explorer', emoji: '🔺', gradient: 'from-green-400 to-emerald-500', label: 'Draw & Match!' },
  { key: 'colors', title: '🎨 Color World', emoji: '🎨', gradient: 'from-purple-400 to-pink-500', label: 'Paint & Play!' },
  { key: 'language', title: '🌍 World Languages', emoji: '🌍', gradient: 'from-orange-400 to-red-500', label: 'World Words!' },
];

export default function Home() {
  const [activeModule, setActiveModule] = useState<ModuleName | null>(null);
  const [totalStars, setTotalStars] = useState(0);
  const [moduleStars, setModuleStars] = useState<Record<string, number>>({});
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('aiKidsTutor_totalStars');
    const savedModule = localStorage.getItem('aiKidsTutor_moduleStars');
    if (saved) setTotalStars(parseInt(saved, 10));
    if (savedModule) setModuleStars(JSON.parse(savedModule));
  }, []);

  const addStars = useCallback((moduleName: string, count: number) => {
    setTotalStars(prev => {
      const next = prev + count;
      localStorage.setItem('aiKidsTutor_totalStars', String(next));
      return next;
    });
    setModuleStars(prev => {
      const next = { ...prev, [moduleName]: (prev[moduleName] || 0) + count };
      localStorage.setItem('aiKidsTutor_moduleStars', JSON.stringify(next));
      return next;
    });
  }, []);

  const currentModuleInfo = activeModule ? modules.find(m => m.key === activeModule) : null;

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <header className="text-center mb-8">
        <div className="flex justify-end items-center mb-4">
          <AuthButton />
        </div>

        <div className="animate-float inline-block text-6xl mb-4">🦊</div>
        <h1 className="text-4xl md:text-6xl font-bold text-blue-500 mb-2">AI Kids Tutor</h1>
        <p className="text-xl text-gray-600">Learn, Play & Grow! 🌟</p>

        <div className="mt-6 max-w-md mx-auto">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Your Progress</span>
            <span className="text-sm text-purple-500">{totalStars} ⭐</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div className="bg-gradient-to-r from-green-400 to-blue-500 h-4 rounded-full transition-all duration-500"
              style={{ width: `${Math.min((totalStars / 100) * 100, 100)}%` }} />
          </div>
        </div>
      </header>

      {/* Main Menu */}
      {!activeModule && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8">
          {modules.map(m => (
            <button key={m.key} onClick={() => { setActiveModule(m.key); playSound('click'); }}
              className={`card-hover bg-gradient-to-br ${m.gradient} p-6 rounded-3xl text-white text-center cursor-pointer shadow-lg`}>
              <div className="text-5xl mb-2">{m.emoji}</div>
              <h3 className="text-xl font-bold">{m.key.charAt(0).toUpperCase() + m.key.slice(1)}</h3>
              <p className="text-sm opacity-80">{m.label}</p>
            </button>
          ))}
        </div>
      )}

      {/* Module Content */}
      {activeModule && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <button onClick={() => { setActiveModule(null); playSound('click'); }}
              className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-full font-bold shadow-lg transition-all">
              ← Back
            </button>
            <h2 className="text-3xl font-bold text-blue-500">{currentModuleInfo?.title}</h2>
            <div className="text-2xl">⭐ {moduleStars[activeModule] || 0}</div>
          </div>

          {activeModule === 'alphabet' && <AlphabetModule onStars={(n) => addStars('alphabet', n)} />}
          {activeModule === 'numbers' && <NumbersModule onStars={(n) => addStars('numbers', n)} />}
          {activeModule === 'shapes' && <ShapesModule onStars={(n) => addStars('shapes', n)} />}
          {activeModule === 'colors' && <ColorsModule onStars={(n) => addStars('colors', n)} />}
          {activeModule === 'language' && <LanguageModule onStars={(n) => addStars('language', n)} />}
        </div>
      )}

      {/* Sound Toggle */}
      <div className="fixed bottom-4 right-4">
        <button onClick={() => setSoundEnabled(!soundEnabled)}
          className="bg-blue-500 text-white p-4 rounded-full shadow-lg hover:scale-110 transition-all">
          {soundEnabled ? '🔊' : '🔇'}
        </button>
        <div className="text-center mt-2">
          <span className="text-xs bg-white px-2 py-1 rounded-full shadow-sm">
            {soundEnabled ? 'Sound On' : 'Sound Off'}
          </span>
        </div>
      </div>
    </div>
  );
}
