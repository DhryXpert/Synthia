import { Bot, Sparkles } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-[#fcfbfc] flex flex-col items-center justify-center p-6 text-slate-800">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-md w-full text-center flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-violet-100 flex items-center justify-center text-primary mb-4 border border-violet-200">
          <Bot size={36} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Synthia AI</h1>
        <p className="text-sm text-slate-500 mb-6">
          Tailwind CSS & React setup is active and ready.
        </p>
        <div className="flex items-center gap-2 px-4 py-2 bg-violet-50 text-primary rounded-full text-xs font-medium">
          <Sparkles size={14} />
          <span>Tailwind CSS v4 & Violet Theme Ready</span>
        </div>
      </div>
    </div>
  );
}

export default App;
