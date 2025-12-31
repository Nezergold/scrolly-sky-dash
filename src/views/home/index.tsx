// Next, React
import { FC, useState, useEffect, useRef } from 'react';
import pkg from '../../../package.json';

// ❌ DO NOT EDIT ANYTHING ABOVE THIS LINE

export const HomeView: FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      {/* HEADER – fake Scrolly feed tabs */}
      <header className="flex items-center justify-center border-b border-white/10 py-3">
        <div className="flex items-center gap-2 rounded-full bg-white/5 px-2 py-1 text-[11px]">
          <button className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white">
            Feed
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Casino
          </button>
          <button className="rounded-full px-3 py-1 text-slate-400">
            Kids
          </button>
        </div>
      </header>

      {/* MAIN – central game area (phone frame) */}
      <main className="flex flex-1 items-center justify-center px-4 py-3">
        <div className="relative aspect-[9/16] w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 shadow-[0_0_40px_rgba(56,189,248,0.35)]">
          {/* Fake “feed card” top bar inside the phone */}
          <div className="flex items-center justify-between px-3 py-2 text-[10px] text-slate-400">
            <span className="rounded-full bg-white/5 px-2 py-1 text-[9px] uppercase tracking-wide">
              Scrolly Game
            </span>
            <span className="text-[9px] opacity-70">#NoCodeJam</span>
          </div>

          {/* The game lives INSIDE this phone frame */}
          <div className="flex h-[calc(100%-26px)] flex-col items-center justify-start px-3 pb-3 pt-1">
            <GameSandbox />
          </div>
        </div>
      </main>

      {/* FOOTER – tiny version text */}
      <footer className="flex h-5 items-center justify-center border-t border-white/10 px-2 text-[9px] text-slate-500">
        <span>Scrolly · v{pkg.version}</span>
      </footer>
    </div>
  );
};

// ✅ THIS IS THE ONLY PART YOU EDIT FOR THE JAM
// Replace this entire GameSandbox component with the one AI generates.
// Keep the name `GameSandbox` and the `FC` type.

const GameSandbox: FC = () => {
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [playerLane, setPlayerLane] = useState(1); // 0: top, 1: middle, 2: bottom
  const [obstacles, setObstacles] = useState<Array<{ id: number; lane: number; position: number }>>([]);
  const [gameSpeed, setGameSpeed] = useState(1.0);
  const [playerHorizontalOffset, setPlayerHorizontalOffset] = useState(0);

  const lanes = [0, 1, 2];
  const lanePositions = ['top-[12%]', 'top-[50%]', 'top-[88%]']; // More spacing between lanes

  // Create airplane engine sound using Web Audio API
  const createEngineSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filterNode = audioContext.createBiquadFilter();

    oscillator.type = 'sawtooth';
    oscillator.frequency.value = 80;
    
    filterNode.type = 'lowpass';
    filterNode.frequency.value = 400;
    filterNode.Q.value = 1;

    gainNode.gain.value = 0.08;

    oscillator.connect(filterNode);
    filterNode.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();
    
    return { audioContext, oscillator, gainNode };
  };

  // Create swoosh sound
  const playSwooshSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.15);

      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.15);
    } catch (e) {
      // Fallback silent if audio fails
    }
  };

  // Create crash sound
  const playCrashSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.3);

      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
      // Fallback silent if audio fails
    }
  };

  // Create catchy looping background song
  const createBackgroundMusic = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const masterGain = audioContext.createGain();
      masterGain.gain.value = 0.25;
      masterGain.connect(audioContext.destination);

      const oscillators: OscillatorNode[] = [];
      let songPosition = 0;
      
      // Catchy melody sequence (16 beats that loop) - upbeat game theme
      // C D E F G A B C pattern with variations
      const melody = [
        523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50, // Ascending
        987.77, 880.00, 783.99, 698.46, 659.25, 587.33, 523.25, 493.88  // Descending with variation
      ];
      
      // Bass line following chord progression
      const bassPattern = [
        130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 174.61, 174.61, // C C D D E E F F
        130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 130.81, 130.81  // C C D D E E C C
      ];
      
      // Harmony chords for richness
      const harmonyPattern = [
        [261.63, 329.63], [261.63, 329.63], // C major
        [293.66, 349.23], [293.66, 349.23], // D minor
        [329.63, 392.00], [329.63, 392.00], // E minor
        [349.23, 440.00], [349.23, 440.00], // F major
        [261.63, 329.63], [261.63, 329.63], // C major
        [293.66, 349.23], [293.66, 349.23], // D minor
        [329.63, 392.00], [329.63, 392.00], // E minor
        [261.63, 329.63], [261.63, 329.63]  // C major
      ];

      const playNote = (freq: number, type: OscillatorType, duration: number, gainValue: number, filterFreq?: number) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();
        
        if (filterFreq) {
          filter.type = 'lowpass';
          filter.frequency.value = filterFreq;
        }
        
        osc.type = type;
        osc.frequency.value = freq;
        
        const now = audioContext.currentTime;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(gainValue, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        if (filterFreq) {
          osc.connect(filter);
          filter.connect(gain);
        } else {
          osc.connect(gain);
        }
        gain.connect(masterGain);
        
        osc.start(now);
        osc.stop(now + duration);
        oscillators.push(osc);
      };

      // Main song loop - plays the catchy melody
      const musicInterval = setInterval(() => {
        if (!gameStarted || gameOver) {
          clearInterval(musicInterval);
          return;
        }

        const beatIndex = songPosition % 16;
        const now = audioContext.currentTime;

        // Bass - on every beat
        playNote(bassPattern[beatIndex], 'sawtooth', 0.15, 0.35, 250);

        // Melody - catchy pattern
        if (beatIndex % 2 === 0) {
          playNote(melody[beatIndex], 'triangle', 0.25, 0.3, 2500);
          // Add harmony layer
          const [harm1, harm2] = harmonyPattern[beatIndex];
          playNote(harm1, 'sine', 0.3, 0.15, 1500);
          playNote(harm2, 'sine', 0.3, 0.15, 1500);
        } else {
          // Shorter notes on off-beats
          playNote(melody[beatIndex] * 0.5, 'sine', 0.15, 0.2, 2000);
        }

        // Accent notes for rhythm
        if (beatIndex % 4 === 0) {
          playNote(melody[beatIndex] * 2, 'square', 0.1, 0.25, 3000);
        }

        songPosition++;
      }, 250); // 240 BPM - fast and energetic

      return { audioContext, gainNode: masterGain, oscillators, musicInterval };
    } catch (e) {
      return null;
    }
  };

  const startGame = () => {
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
    setPlayerLane(1);
    previousLaneRef.current = 1;
    setObstacles([]);
    setGameSpeed(1.0);
    setPlayerHorizontalOffset(0);

    // Start engine sound
    try {
      const sound = createEngineSound();
      engineSoundRef.current = sound as any;
    } catch (e) {
      // Fallback if audio fails
    }

    // Start background music
    try {
      const music = createBackgroundMusic();
      backgroundMusicRef.current = music as any;
    } catch (e) {
      // Fallback if audio fails
    }
  };

  const handleLaneChange = (newLane: number) => {
    if (gameStarted && !gameOver) {
      if (newLane !== previousLaneRef.current) {
        playSwooshSound();
        previousLaneRef.current = newLane;
      }
      setPlayerLane(newLane);
    }
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        if (!gameStarted) {
          startGame();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (gameStarted && !gameOver && playerLane > 0) {
          handleLaneChange(playerLane - 1);
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (gameStarted && !gameOver && playerLane < 2) {
          handleLaneChange(playerLane + 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameStarted, gameOver, playerLane]);

  // Touch controls
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!gameStarted) {
      startGame();
      return;
    }
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!gameStarted || gameOver || touchStartYRef.current === null) return;
    
    const currentY = e.touches[0].clientY;
    const deltaY = touchStartYRef.current - currentY;
    const threshold = 30; // Minimum movement to trigger lane change

    if (Math.abs(deltaY) > threshold) {
      if (deltaY > 0 && playerLane > 0) {
        // Swiped up
        handleLaneChange(playerLane - 1);
        touchStartYRef.current = null;
      } else if (deltaY < 0 && playerLane < 2) {
        // Swiped down
        handleLaneChange(playerLane + 1);
        touchStartYRef.current = null;
      }
    }
  };

  const handleTouchEnd = () => {
    touchStartYRef.current = null;
  };

  const obstacleIdRef = useRef(0);
  const lastObstacleTimeRef = useRef(0);
  const engineSoundRef = useRef<HTMLAudioElement | null>(null);
  const swooshSoundRef = useRef<HTMLAudioElement | null>(null);
  const crashSoundRef = useRef<HTMLAudioElement | null>(null);
  const backgroundMusicRef = useRef<{ audioContext: AudioContext; gainNode: GainNode; oscillators: OscillatorNode[] } | null>(null);
  const previousLaneRef = useRef(1);
  const touchStartYRef = useRef<number | null>(null);

  // Horizontal movement animation for player (continuous horizontal motion)
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const moveInterval = setInterval(() => {
      // Subtle horizontal oscillation for more dynamic horizontal movement
      setPlayerHorizontalOffset(Math.sin(Date.now() / 800) * 2);
    }, 16);

    return () => clearInterval(moveInterval);
  }, [gameStarted, gameOver]);

  // Game loop effect
  useEffect(() => {
    if (!gameStarted || gameOver) {
      // Stop engine sound when game stops
      try {
        if (engineSoundRef.current && (engineSoundRef.current as any).oscillator) {
          (engineSoundRef.current as any).oscillator.stop();
          (engineSoundRef.current as any).audioContext.close();
          engineSoundRef.current = null;
        }
      } catch (e) {}
      // Stop background music when game stops
      try {
        if (backgroundMusicRef.current) {
          if ((backgroundMusicRef.current as any).musicInterval) {
            clearInterval((backgroundMusicRef.current as any).musicInterval);
          }
          if ((backgroundMusicRef.current as any).oscillators) {
            (backgroundMusicRef.current as any).oscillators.forEach((osc: OscillatorNode) => {
              try { osc.stop(); } catch (e) {}
            });
          }
          if ((backgroundMusicRef.current as any).audioContext) {
            (backgroundMusicRef.current as any).audioContext.close();
          }
          backgroundMusicRef.current = null;
        }
      } catch (e) {}
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      
      // Spawn obstacles with more breathing room (infinite continuous spawning)
      if (now - lastObstacleTimeRef.current > 3200) {
        lastObstacleTimeRef.current = now;
        
        // Create two obstacles in different lanes, leaving one gap for escape
        const availableLanes = [0, 1, 2];
        const gapLane = Math.floor(Math.random() * 3);
        const obstacleLanes = availableLanes.filter(l => l !== gapLane);
        
        obstacleLanes.forEach((lane) => {
          setObstacles(prev => [...prev, {
            id: obstacleIdRef.current++,
            lane,
            position: 100
          }]);
        });

        // Increase speed gradually but cap at moderate speed for infinite play
        setGameSpeed(prev => Math.min(prev + 0.04, 2.4));
      }

      // Move obstacles and check collisions (flexible movement with breathing room)
      setObstacles(prev => prev.map(obs => ({
        ...obs,
        position: obs.position - gameSpeed
      })).filter(obs => {
        // More forgiving collision detection - tighter hitbox for better escape flexibility
        // Player has more room to escape (smaller collision area)
        if (obs.lane === playerLane && obs.position > 10 && obs.position < 18) {
          // Stop engine sound and play crash
          try {
            if (engineSoundRef.current && (engineSoundRef.current as any).oscillator) {
              (engineSoundRef.current as any).oscillator.stop();
              (engineSoundRef.current as any).audioContext.close();
            }
          } catch (e) {}
          playCrashSound();
          setGameOver(true);
          setGameStarted(false);
          return false;
        }
        // Remove off-screen obstacles and increment score when they pass
        if (obs.position < -20) {
          // Score increases for each obstacle that passes (player successfully avoided)
          setScore(prev => prev + 1);
          return false;
        }
        return true;
      }));
    }, 16); // ~60fps

    return () => {
      clearInterval(interval);
      // Cleanup audio on unmount
      try {
        if (engineSoundRef.current && (engineSoundRef.current as any).oscillator) {
          (engineSoundRef.current as any).oscillator.stop();
          (engineSoundRef.current as any).audioContext.close();
        }
        if (backgroundMusicRef.current) {
          if ((backgroundMusicRef.current as any).musicInterval) {
            clearInterval((backgroundMusicRef.current as any).musicInterval);
          }
          if ((backgroundMusicRef.current as any).oscillators) {
            (backgroundMusicRef.current as any).oscillators.forEach((osc: OscillatorNode) => {
              try { osc.stop(); } catch (e) {}
            });
          }
          if ((backgroundMusicRef.current as any).audioContext) {
            (backgroundMusicRef.current as any).audioContext.close();
          }
        }
      } catch (e) {}
    };
  }, [gameStarted, gameOver, playerLane, gameSpeed]);

  if (!gameStarted) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent mb-2">
            Sky Dash ✈️
          </h2>
          <p className="text-sm text-slate-400 mb-2">Tap lanes, swipe, or use ↑↓ keys</p>
          <p className="text-xs text-slate-500 mb-6">Press SPACE or click to start</p>
        </div>
        <button
          onClick={startGame}
          className="rounded-full bg-gradient-to-r from-cyan-500 to-pink-500 px-8 py-3 font-bold text-white shadow-lg hover:shadow-cyan-500/50 transition-all hover:scale-105"
        >
          Start Game
        </button>
        {gameOver && (
          <div className="text-center mt-4">
            <p className="text-xl font-bold text-red-400 mb-2">Game Over!</p>
            <p className="text-sm text-slate-300">Final Score: {score}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      className="relative h-full w-full overflow-hidden bg-gradient-to-b from-sky-900 via-purple-900 to-indigo-900"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ touchAction: 'pan-y' }}
    >
      {/* Score Display */}
      <div className="absolute top-2 left-0 right-0 z-20 flex items-center justify-center">
        <div className="rounded-full bg-black/50 backdrop-blur-sm px-4 py-1.5 border border-white/20">
          <span className="text-lg font-bold text-white">Score: {score}</span>
        </div>
      </div>

      {/* Game Area - Lane Click Zones */}
      <div className="absolute inset-0 flex flex-col">
        {lanes.map((lane) => (
          <button
            key={lane}
            onClick={() => handleLaneChange(lane)}
            className={`flex-1 transition-all duration-200 ${
              playerLane === lane ? 'bg-white/5' : 'hover:bg-white/2'
            }`}
            style={{ touchAction: 'manipulation' }}
          >
            {/* Lane indicator on the left */}
            <div className={`absolute left-2 ${lanePositions[lane]} transform -translate-y-1/2 w-1 h-12 rounded-full ${
              playerLane === lane ? 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]' : 'bg-white/10'
            } transition-all duration-500 ease-in-out`} />
          </button>
        ))}
      </div>

      {/* Player Airplane */}
      <div
        className={`absolute ${lanePositions[playerLane]} transform -translate-y-1/2 z-10 transition-all duration-500 ease-in-out`}
        style={{ 
          left: `calc(12% + ${playerHorizontalOffset}%)`
        }}
      >
        <div className="relative">
          <div className="text-xl transform rotate-0" style={{ 
            filter: 'drop-shadow(0 2px 4px rgba(56, 189, 248, 0.5))',
            textShadow: '0 0 8px rgba(56, 189, 248, 0.8)',
            transition: 'transform 0.5s ease-in-out'
          }}>
            ✈️
          </div>
        </div>
      </div>

      {/* Obstacle Airplanes */}
      {obstacles.map((obstacle) => {
        // Subtle horizontal oscillation for obstacle planes
        const horizontalWave = Math.sin((obstacle.id * 0.5 + Date.now() / 600)) * 1.5;
        return (
          <div
            key={obstacle.id}
            className={`absolute ${lanePositions[obstacle.lane]} transform -translate-y-1/2 z-10`}
            style={{ 
              left: `calc(${obstacle.position}% + ${horizontalWave}%)`,
              transition: 'none',
              willChange: 'transform'
            }}
          >
            <div className="relative">
              <div className="text-xl transform rotate-180" style={{ 
                filter: 'drop-shadow(0 2px 4px rgba(239, 68, 68, 0.5))',
                textShadow: '0 0 8px rgba(239, 68, 68, 0.8)'
              }}>
                ✈️
              </div>
            </div>
          </div>
        );
      })}

      {/* Game Over Overlay */}
      {gameOver && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-30 flex flex-col items-center justify-center gap-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-red-400 mb-2">💥 Crashed!</h2>
            <p className="text-xl text-white mb-1">Final Score</p>
            <p className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent">
              {score}
            </p>
          </div>
          <button
            onClick={startGame}
            className="rounded-full bg-gradient-to-r from-cyan-500 to-pink-500 px-8 py-3 font-bold text-white shadow-lg hover:shadow-cyan-500/50 transition-all hover:scale-105"
          >
            Play Again
          </button>
        </div>
      )}

      {/* Moving background clouds for depth */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-16 h-16 bg-white/10 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0s', animationDuration: '3s' }} />
        <div className="absolute top-32 right-20 w-20 h-20 bg-white/10 rounded-full blur-xl animate-pulse" style={{ animationDelay: '1s', animationDuration: '4s' }} />
        <div className="absolute bottom-20 left-1/4 w-14 h-14 bg-white/10 rounded-full blur-xl animate-pulse" style={{ animationDelay: '2s', animationDuration: '3.5s' }} />
      </div>
    </div>
  );
};

