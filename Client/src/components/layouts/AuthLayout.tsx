import type { ReactNode } from 'react';
import { Bot, Sparkles } from 'lucide-react';

interface AuthLayoutProps {
  children: ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <div className="flex">
      <div className="w-screen h-screen md:w-[60vw] px-8 sm:px-12 pt-8 pb-12 relative flex flex-col">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center text-primary border border-violet-200">
            <Bot size={20} />
          </div>
          <h2 className="text-lg font-semibold text-black">Synthia AI</h2>
        </div>

        <div className="flex-1 flex flex-col justify-center">{children}</div>
      </div>

      <div className="hidden md:flex flex-col justify-between w-[40vw] h-screen bg-violet-50 overflow-hidden p-8 relative">
        <div className="w-48 h-48 rounded-[40px] bg-purple-600 absolute -top-7 -left-5" />
        <div className="w-48 h-48 rounded-[40px] border-[20px] border-fuchsia-600 absolute top-[30%] right-10" />
        <div className="w-48 h-48 rounded-[40px] bg-violet-500 absolute -bottom-7 -left-5" />

        {/* Top Stats Card */}
        <div className="relative z-10 flex items-center gap-5 bg-white p-4 rounded-xl shadow-md shadow-purple-400/10 border border-gray-200/50">
          <div className="w-12 h-12 flex items-center justify-center text-white bg-primary rounded-full shadow-lg">
            <Sparkles size={22} />
          </div>
          <div>
            <h6 className="text-xs text-gray-500 mb-1">
              Real-Time AI Assistant
            </h6>
            <span className="text-lg font-semibold text-slate-800">
              Powered by Gemini
            </span>
          </div>
        </div>

        {/* Bottom Chat Preview Card */}
        <div className="relative z-10 bg-white p-5 rounded-2xl shadow-lg shadow-purple-400/10 border border-gray-200/50 space-y-3 mb-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            <span>Synthia Preview</span>
          </div>
          <div className="bg-primary text-white text-xs px-3.5 py-2.5 rounded-xl rounded-tr-none ml-auto max-w-[80%]">
            How can you help me today?
          </div>
          <div className="bg-slate-50 text-slate-700 border border-slate-100 text-xs px-3.5 py-2.5 rounded-xl rounded-tl-none max-w-[85%]">
            I can answer questions, write code, brainstorm ideas, and save your
            chat history!
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
