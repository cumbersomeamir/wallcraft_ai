
import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Settings2, 
  Download, 
  RefreshCcw, 
  ChevronLeft, 
  Maximize2, 
  AlertCircle, 
  X 
} from 'lucide-react';
import { 
  WallpaperImage, 
  AspectRatio, 
  GenerationSettings 
} from './types';
import { 
  ASPECT_RATIOS, 
  DEFAULT_SETTINGS, 
  LOADING_MESSAGES 
} from './constants';
import { generateWallpaper } from './services/geminiService';

const App: React.FC = () => {
  const [images, setImages] = useState<WallpaperImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState(LOADING_MESSAGES[0]);
  const [selectedImage, setSelectedImage] = useState<WallpaperImage | null>(null);
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(DEFAULT_SETTINGS.aspectRatio);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let interval: any;
    if (loading) {
      interval = setInterval(() => {
        setLoadingText(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const generateImagesBatch = async (customPrompt?: string, reference?: string) => {
    const targetPrompt = customPrompt || prompt;
    if (!targetPrompt.trim()) return;

    setLoading(true);
    setError(null);
    setImages([]); 
    
    try {
      // Generate 4 variations in parallel
      const generationPromises = Array(4).fill(null).map(() => 
        generateWallpaper({
          prompt: targetPrompt,
          aspectRatio,
          referenceImage: reference
        })
      );

      const results = await Promise.all(generationPromises);
      
      const newImages: WallpaperImage[] = results.map((url) => ({
        id: Math.random().toString(36).substr(2, 9),
        url,
        prompt: targetPrompt,
        aspectRatio
      }));

      setImages(newImages);
    } catch (err: any) {
      console.error("Generation error:", err);
      // Display the specific error message from our service
      setError(err.message || "An unexpected error occurred during generation.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (img: WallpaperImage) => {
    const link = document.createElement('a');
    link.href = img.url;
    link.download = `wallcraft-${img.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRemix = (img: WallpaperImage) => {
    setPrompt(img.prompt);
    setSelectedImage(null);
    generateImagesBatch(img.prompt, img.url);
  };

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto relative overflow-hidden bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="p-6 flex items-center justify-between z-10 sticky top-0 bg-slate-950/80 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Sparkles className="text-white w-4 h-4" />
          </div>
          <span className="font-bold text-xl tracking-tight">WallCraft</span>
        </div>
        <button className="p-2 rounded-xl hover:bg-slate-800 transition-colors text-slate-400">
          <Settings2 className="w-6 h-6" />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 px-4 overflow-y-auto pb-44 pt-4">
        {images.length === 0 && !loading && !error && (
          <div className="flex flex-col items-center justify-center h-full text-center py-20 opacity-40">
            <div className="w-24 h-24 mb-6 rounded-full bg-slate-800 flex items-center justify-center">
              <Maximize2 className="w-10 h-10 text-slate-600" />
            </div>
            <p className="text-lg font-medium text-slate-400 max-w-[250px]">Describe your vibe below to generate your first wallpaper batch.</p>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative w-20 h-20 mb-8">
                <div className="absolute inset-0 rounded-full border-4 border-blue-500/10"></div>
                <div className="absolute inset-0 rounded-full border-4 border-t-blue-500 animate-spin"></div>
            </div>
            <p className="text-blue-400 font-medium tracking-wide animate-pulse">{loadingText}</p>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 mb-6">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="text-xs uppercase font-bold text-red-500 mb-1">Generation Error</p>
              <p className="text-sm text-red-400/90 font-medium leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {images.map((img) => (
            <div 
              key={img.id}
              onClick={() => setSelectedImage(img)}
              className="group relative rounded-2xl overflow-hidden aspect-[9/16] bg-slate-900 cursor-pointer transition-all active:scale-[0.98] border border-white/5 hover:border-white/20 shadow-2xl"
            >
              <img 
                src={img.url} 
                alt={img.prompt} 
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                 <Maximize2 className="text-white w-8 h-8 drop-shadow-lg" />
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Control Panel */}
      <div className="fixed bottom-0 left-0 right-0 p-4 z-20 max-w-md mx-auto">
        <div className="glass-panel p-4 rounded-[2.5rem] shadow-2xl flex flex-col gap-4 border border-white/10">
          <div className="flex items-center justify-between px-2">
            <div className="flex gap-2">
              <select 
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                className="bg-slate-800/80 text-[10px] uppercase tracking-wider font-bold px-4 py-2 rounded-full border-none focus:ring-1 focus:ring-blue-500 text-slate-300 appearance-none text-center min-w-[80px]"
              >
                {ASPECT_RATIOS.map(ar => <option key={ar} value={ar}>{ar}</option>)}
              </select>
            </div>
          </div>

          <div className="relative flex items-center gap-2">
            <input 
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Cyberpunk rainy street lo-fi..."
              className="flex-1 bg-slate-900/50 text-white px-6 py-4 rounded-3xl outline-none ring-1 ring-white/10 focus:ring-blue-500 transition-all placeholder:text-slate-600 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && generateImagesBatch()}
            />
            <button 
              onClick={() => generateImagesBatch()}
              disabled={loading || !prompt.trim()}
              className="w-14 h-14 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-3xl flex items-center justify-center transition-all shadow-lg shadow-blue-600/20 active:scale-95 shrink-0"
            >
              {loading ? <RefreshCcw className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Preview Overlay */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex flex-col transition-all duration-300">
          <div className="p-4 flex items-center justify-between">
            <button 
              onClick={() => setSelectedImage(null)}
              className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-white"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="flex gap-2">
                <span className="bg-white/5 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest text-slate-400 uppercase">
                    HD • {selectedImage.aspectRatio}
                </span>
            </div>
            <button 
              onClick={() => setSelectedImage(null)}
              className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center p-6">
            <div 
              className="max-h-full max-w-full shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-[2rem] overflow-hidden ring-1 ring-white/10"
              style={{
                aspectRatio: selectedImage.aspectRatio.replace(':', '/'),
                width: 'auto',
                height: '65vh'
              }}
            >
              <img 
                src={selectedImage.url} 
                className="w-full h-full object-contain bg-slate-900" 
                alt="Wallpaper Preview" 
              />
            </div>
          </div>

          <div className="p-8 pb-14 flex flex-col gap-6">
            <p className="text-center text-slate-400 text-sm italic line-clamp-2 px-6 leading-relaxed">
              "{selectedImage.prompt}"
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => handleRemix(selectedImage)}
                className="flex-1 py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 text-white border border-white/5"
              >
                <RefreshCcw className="w-5 h-5" /> Remix
              </button>
              <button 
                onClick={() => handleDownload(selectedImage)}
                className="flex-1 py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-blue-600/20 text-white"
              >
                <Download className="w-5 h-5" /> Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
