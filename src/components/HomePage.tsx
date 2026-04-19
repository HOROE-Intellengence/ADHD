import { useState, KeyboardEvent } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import IntroDialog from './IntroDialog';

export const HomePage = () => {
  const [task, setTask] = useState('');
  const [duration, setDuration] = useState<25 | 45 | 0>(25);
  const { setCurrentTask, setPreferredDuration, setFocusMode, focusMode: defaultFocusMode, hasSeenIntro, isDevMode, toggleDevMode } = useStore();
  const [mode, setMode] = useState<'screen' | 'desk'>(defaultFocusMode || 'screen');
  const navigate = useNavigate();

  const handleStart = () => {
    if (!task.trim()) return;
    setCurrentTask(task);
    setPreferredDuration(duration);
    setFocusMode(mode);
    navigate('/focus');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleStart();
    }
  };

  return (
    <div className="min-h-screen bg-[#2B2927] flex items-center justify-center p-12 md:p-14 font-sans relative">
      {!hasSeenIntro && <IntroDialog />}
      <div className="w-full max-w-2xl space-y-16 relative z-10">
        {/* Task Input */}
        <div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#A39E98] mb-4">设定意图 | SET INTENT</div>
          <input
            className="w-full bg-transparent border-b border-[#635E59] 
                       text-[#EBE6E0] text-3xl font-light py-4 focus:outline-none focus:border-[#A39E98]
                       placeholder:text-[#635E59] transition-colors"
            placeholder="接下来你要做什么？"
            maxLength={50}
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
          />
        </div>

        {/* Settings Group */}
        <div className="flex flex-col md:flex-row gap-12 md:gap-8 justify-between">
          {/* Timer Selection */}
          <div className="flex-1 space-y-4">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#A39E98] text-center md:text-left">专注时长 | DURATION</div>
            <div className="flex gap-4 justify-center md:justify-start">
              {(['25', '45', '0'] as const).map((val) => {
                const numVal = parseInt(val) as 25 | 45 | 0;
                const label = numVal === 0 ? '自由计时' : `${numVal}m`;
                return (
                  <button
                    key={val}
                    className={`flex-1 md:flex-none px-6 py-3 rounded-[4px] border text-[12px] tracking-[0.1em] uppercase transition-colors
                      ${
                        duration === numVal
                          ? 'border-[#A39E98] bg-[#3D3935] text-[#EBE6E0]'
                          : 'border-[#635E59] text-[#A39E98] bg-transparent hover:text-[#EBE6E0] hover:border-[#A39E98]'
                      }`}
                    onClick={() => setDuration(numVal)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode Selection */}
          <div className="flex-1 space-y-4">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#A39E98] text-center md:text-left">场景 | SCENE</div>
            <div className="flex gap-4 justify-center md:justify-start">
              {(['screen', 'desk'] as const).map((val) => {
                const label = val === 'screen' ? '屏幕专注' : '台面专注';
                return (
                  <button
                    key={val}
                    className={`flex-1 md:flex-none px-6 py-3 rounded-[4px] border text-[12px] tracking-[0.1em] uppercase transition-colors
                      ${
                        mode === val
                          ? 'border-[#A39E98] bg-[#3D3935] text-[#EBE6E0]'
                          : 'border-[#635E59] text-[#A39E98] bg-transparent hover:text-[#EBE6E0] hover:border-[#A39E98]'
                      }`}
                    onClick={() => setMode(val as 'screen' | 'desk')}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Start Button */}
        <div className="flex justify-center pt-8">
          <button
            onClick={handleStart}
            disabled={!task.trim()}
            className={`px-12 py-4 rounded-[4px] text-[12px] tracking-[0.2em] uppercase transition-all duration-300 border border-[#635E59]
              ${
                task.trim()
                  ? 'bg-transparent text-[#EBE6E0] hover:bg-[#3D3935] hover:border-[#A39E98]'
                  : 'bg-transparent text-[#635E59] border-[#3D3935] cursor-not-allowed'
              }`}
          >
            开始专注 | INITIATE
          </button>
        </div>

        {/* Privacy Note */}
        <div className="fixed bottom-12 left-0 right-0 flex justify-center items-center gap-4">
          <p className="text-center text-[10px] text-[#635E59] uppercase tracking-[0.05em]">
            本地加密环境 | LOCAL INFERENCE ONLY
          </p>
          <button 
            onClick={toggleDevMode}
            className={`text-[9px] px-2 py-0.5 border rounded uppercase tracking-wider transition-colors ${
              isDevMode 
                ? 'text-[#EBE6E0] border-[#EBE6E0] bg-[#3D3935]' 
                : 'text-[#635E59] border-[#635E59] hover:text-[#A39E98]'
            }`}
          >
            DEV
          </button>
        </div>
      </div>
    </div>
  );
};
