import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRecipes } from '@/hooks/useRecipes';
import { Recipe } from '@/types/recipe';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ChevronLeft, ChevronRight, Timer, Play, Pause, RotateCcw, ZoomIn, ZoomOut, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

// Detect time mentions in text (Portuguese and English)
const detectTime = (text: string): number | null => {
  const patterns = [
    /(\d+)\s*minuto/i,
    /(\d+)\s*min(?:ute)?s?\b/i,
    /(\d+)\s*hora/i,
    /(\d+)\s*hour/i,
    /(\d+)\s*segundo/i,
    /(\d+)\s*second/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const value = parseInt(match[1]);
      if (text.match(/hora|hour/i)) return value * 60;
      if (text.match(/segundo|second/i)) return Math.ceil(value / 60);
      return value;
    }
  }
  return null;
};

// Split preparation text into steps
const splitIntoSteps = (text: string): string[] => {
  if (!text) return [];

  // Try numbered steps first
  const numberedSteps = text.split(/\n\s*\d+[\.)]\s*/);
  if (numberedSteps.length > 2) {
    return numberedSteps.filter(s => s.trim()).map(s => s.trim());
  }

  // Try splitting by double newline
  const paragraphs = text.split(/\n\s*\n/);
  if (paragraphs.length > 1) {
    return paragraphs.filter(s => s.trim()).map(s => s.trim());
  }

  // Try splitting by single newline
  const lines = text.split(/\n/);
  if (lines.length > 1) {
    return lines.filter(s => s.trim()).map(s => s.trim());
  }

  // Try splitting by sentences with period
  const sentences = text.split(/\.\s+/);
  if (sentences.length > 1) {
    return sentences.filter(s => s.trim()).map(s => s.trim() + (s.trim().endsWith('.') ? '' : '.'));
  }

  return [text.trim()];
};

const formatTime = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const CookingMode = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { recipes } = useRecipes();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [fontSize, setFontSize] = useState(18);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerTotal, setTimerTotal] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const found = recipes.find(r => r.id === id);
    if (found) setRecipe(found);
    else if (recipes.length > 0) navigate('/');
  }, [id, recipes, navigate]);

  // Keep screen awake
  useEffect(() => {
    let wakeLock: WakeLockSentinel | null = null;
    const requestWake = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLock = await navigator.wakeLock.request('screen');
        }
      } catch { /* ignore */ }
    };
    requestWake();
    return () => { wakeLock?.release(); };
  }, []);

  // Timer logic
  useEffect(() => {
    if (timerRunning && timerSeconds > 0) {
      timerRef.current = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            setTimerRunning(false);
            playAlarm();
            toast({ title: '⏰ Timer finalizado!', description: 'O tempo deste passo acabou.' });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning, timerSeconds]);

  const playAlarm = useCallback(() => {
    try {
      const ctx = audioRef.current || new AudioContext();
      audioRef.current = ctx;
      // Play 3 beeps
      [0, 0.3, 0.6].forEach(delay => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 880;
        gain.gain.value = 0.3;
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.2);
      });
    } catch { /* audio not available */ }
  }, []);

  if (!recipe) return null;

  const steps = splitIntoSteps(recipe.preparation);
  const step = steps[currentStep] || '';
  const detectedMinutes = detectTime(step);
  const totalSteps = steps.length;

  const startTimer = (minutes: number) => {
    const total = minutes * 60;
    setTimerTotal(total);
    setTimerSeconds(total);
    setTimerRunning(true);
  };

  const toggleTimer = () => setTimerRunning(!timerRunning);

  const resetTimer = () => {
    setTimerRunning(false);
    setTimerSeconds(timerTotal);
  };

  const goToStep = (step: number) => {
    setCurrentStep(step);
    setTimerRunning(false);
    setTimerSeconds(0);
    setTimerTotal(0);
  };

  const progress = timerTotal > 0 ? ((timerTotal - timerSeconds) / timerTotal) * 100 : 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="border-b border-border bg-card px-4 py-3 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/recipe/${id}`)}>
          <X className="w-4 h-4 mr-1" />
          Sair
        </Button>
        <h2 className="font-semibold text-foreground text-sm truncate max-w-[200px]">{recipe.name}</h2>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setFontSize(Math.max(14, fontSize - 2))}>
            <ZoomOut className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setFontSize(Math.min(32, fontSize + 2))}>
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Recipe image */}
      {recipe.image && (
        <div className="h-32 overflow-hidden">
          <img src={recipe.image} alt={recipe.name} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Step indicator */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-center gap-2">
        <Badge variant="secondary" className="text-sm">
          Passo {currentStep + 1} de {totalSteps}
        </Badge>
      </div>

      {/* Step dots */}
      <div className="flex justify-center gap-1.5 px-4 pb-4">
        {steps.map((_, i) => (
          <button
            key={i}
            onClick={() => goToStep(i)}
            className={`h-2 rounded-full transition-all ${
              i === currentStep ? 'w-6 bg-primary' : i < currentStep ? 'w-2 bg-primary/40' : 'w-2 bg-muted-foreground/20'
            }`}
          />
        ))}
      </div>

      {/* Step content */}
      <div className="flex-1 px-4 pb-4 flex flex-col justify-center">
        <Card className="flex-1 flex flex-col justify-center">
          <CardContent className="py-8 px-6">
            <p
              className="text-foreground leading-relaxed text-center"
              style={{ fontSize: `${fontSize}px` }}
            >
              {step}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Timer section */}
      {(detectedMinutes || timerTotal > 0) && (
        <div className="px-4 pb-4">
          <Card>
            <CardContent className="py-4">
              {timerTotal > 0 ? (
                <div className="space-y-3">
                  {/* Progress bar */}
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-1000"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-mono font-bold text-foreground">
                      {formatTime(timerSeconds)}
                    </span>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" onClick={toggleTimer}>
                        {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </Button>
                      <Button variant="outline" size="icon" onClick={resetTimer}>
                        <RotateCcw className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => startTimer(detectedMinutes!)}
                >
                  <Timer className="w-4 h-4 mr-2" />
                  Iniciar timer {detectedMinutes} min
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Navigation */}
      <div className="border-t border-border bg-card px-4 py-3 flex gap-3">
        <Button
          variant="outline"
          className="flex-1"
          disabled={currentStep === 0}
          onClick={() => goToStep(currentStep - 1)}
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Anterior
        </Button>
        <Button
          className="flex-1"
          disabled={currentStep === totalSteps - 1}
          onClick={() => goToStep(currentStep + 1)}
        >
          Próximo
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );
};

export default CookingMode;
