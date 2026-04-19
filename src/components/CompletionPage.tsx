import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';

export const CompletionPage = () => {
  const { clearCurrentTask } = useStore();
  const navigate = useNavigate();

  const handleRestart = () => {
    clearCurrentTask();
    navigate('/');
  };

  const handleEnd = () => {
    clearCurrentTask();
    // Simulate window close or go to home empty
    navigate('/');
  };

  return (
    <div className="h-screen w-full bg-[#2B2927] flex items-center justify-center p-12 md:p-14 font-sans relative">
      <div className="text-center space-y-16 max-w-lg w-full px-8 relative z-10 flex flex-col items-center">
        
        <div className="text-[11px] uppercase tracking-[0.2em] text-[#A39E98]">
          任务完成 | INTENT FULFILLED
        </div>

        <h1 className="text-[48px] md:text-[64px] font-light tracking-tight text-[#EBE6E0] leading-none">
          观测结束
        </h1>
        
        <div className="flex gap-6 justify-center pt-8">
          <button
            className="px-8 py-3 bg-transparent border border-[#635E59] text-[#EBE6E0] text-[12px] tracking-[0.1em] uppercase hover:bg-[#3D3935] hover:border-[#A39E98] transition-colors rounded-[4px]"
            onClick={handleRestart}
          >
            再次执行 | RESTART
          </button>
          <button
            className="px-8 py-3 bg-transparent border border-transparent text-[#A39E98] text-[12px] tracking-[0.1em] uppercase hover:text-[#EBE6E0] transition-colors rounded-[4px]"
            onClick={handleEnd}
          >
            退出 | EXIT
          </button>
        </div>
      </div>
      
      {/* Footer / Info */}
      <div className="absolute bottom-12 left-0 right-0">
         <p className="text-center text-[10px] text-[#635E59] uppercase tracking-[0.05em]">
          记录已清空 | SESSION CLEARED
         </p>
      </div>

    </div>
  );
};
