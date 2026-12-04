import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface InputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  label: string;
  type: 'text' | 'email' | 'password';
}

const Input = ({ value, onChange, placeholder, label, type }: InputProps) => {
  const [showPassword, setShowPassword] = useState(false);

  const inputType =
    type === 'password' ? (showPassword ? 'text' : 'password') : type;

  return (
    <div>
      <label className="text-[13px] text-slate-800 dark:text-slate-300">
        {label}
      </label>

      <div className="w-full flex items-center justify-between gap-3 text-sm text-black dark:text-slate-100 bg-slate-100 dark:bg-[#252532] rounded px-4 py-3 mb-4 mt-2 border border-slate-200 dark:border-[#2e2e40] focus-within:border-primary focus-within:bg-white dark:focus-within:bg-[#1a1a24] transition-all">
        <input
          type={inputType}
          placeholder={placeholder}
          className="w-full bg-transparent outline-none"
          value={value}
          onChange={onChange}
        />

        {type === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="text-slate-400 hover:text-primary cursor-pointer"
          >
            {showPassword ? (
              <Eye size={20} className="text-primary" />
            ) : (
              <EyeOff size={20} />
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default Input;
