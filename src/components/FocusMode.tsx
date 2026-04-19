import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { useFocusTimer } from '../hooks/useTimer';
import { useFaceDetection } from '../hooks/useFaceDetection';
import { useNotificationSound } from '../hooks/useAudio';
import { useNavigate } from 'react-router-dom';

export const FocusMode = () => {
  const { currentTask, preferredDuration, focusMode, isDevMode } = useStore();
  const { playSound } = useNotificationSound();
  const navigate = useNavigate();

  // Detect away / back
  const { permissionDenied, isAway, isLoading, stream, activeModel, currentScore, boundingBox, meshPoints, videoDims, headPose } = useFaceDetection({
    scoreThreshold: focusMode === 'desk' ? 0.3 : 0.5
  });

  useEffect(() => {
    let interval: any;
    if (isAway) {
      playSound();
      interval = setInterval(() => {
        playSound();
      }, 8000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAway, playSound]);

  // Periodic Nudge for Desk Mode (every 3 minutes)
  useEffect(() => {
    if (focusMode !== 'desk') return;
    
    // Nudge every 3 minutes to snap them out of potential hyperfocus 
    // on phone while in "Desk Mode" blind spot
    const nudgeInterval = setInterval(() => {
      if (!isAway) {
        playSound();
      }
    }, 180000); // 3 minutes

    return () => clearInterval(nudgeInterval);
  }, [focusMode, isAway, playSound]);

  // Timer
  const { minutes, seconds } = useFocusTimer(
    preferredDuration,
    () => {
      playSound();
      setTimeout(() => navigate('/completion'), 3000);
    }
  );

  return (
    <div className="h-screen w-full bg-[#2B2927] text-[#EBE6E0] font-sans overflow-hidden flex flex-col justify-between relative p-12 md:p-14">
      
      {/* Header */}
      <header className="flex justify-between items-start z-10 w-full relative">
        <div className="flex flex-col">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#A39E98] mb-2">正在执行的任务 | Current Intent</div>
          <h1 className="text-3xl font-light tracking-tight text-[#EBE6E0]">{currentTask}</h1>
          <div className="text-[10px] uppercase tracking-[0.1em] text-[#635E59] mt-2">
            当前模式: {focusMode === 'screen' ? '屏幕专注 (SCREEN)' : '台面专注 (DESK)'}
          </div>
        </div>
        <div className="text-[96px] md:text-[140px] font-extralight tabular-nums leading-[0.9] text-[#3D3935] text-right">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </header>

      {/* Sidebar Info (absolute) */}
      <div className="hidden md:block absolute left-[60px] top-1/2 -translate-y-1/2 w-[2px] h-[200px] bg-gradient-to-b from-[#3D3935] via-[#635E59] to-[#3D3935]">
        <div className="absolute left-[15px] top-0" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
          <span className="text-[10px] text-[#635E59] whitespace-nowrap tracking-[0.3em]">PROXIMITY DETECTION ACTIVE</span>
        </div>
      </div>

      {/* Main Presence */}
      <main className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center">
        <div className={`transition-all duration-1000 ${isAway ? 'opacity-20 scale-95 grayscale' : 'opacity-100 scale-100'}`}>
          <div className="w-[320px] h-[320px] border border-[#635E59] rounded-full flex items-center justify-center relative">
            <div className="absolute w-[260px] h-[260px] border border-[#EBE6E0]/10 rounded-full"></div>
            <div className="absolute w-[100px] h-[100px] rounded-full bg-[radial-gradient(circle,rgba(235,230,224,0.15)_0%,transparent_70%)] animate-pulse"></div>
          </div>
        </div>
        
        <div className="mt-10 text-center">
           <span className={`inline-block w-[6px] h-[6px] rounded-full mr-[10px] align-middle ${isAway ? 'bg-[#D9776C] shadow-[0_0_10px_rgba(217,119,108,0.4)]' : 'bg-[#A6C38A] shadow-[0_0_10px_rgba(166,195,138,0.4)]'}`}></span>
           <span className="text-[12px] text-[#A39E98] tracking-[0.1em] uppercase">
             {isAway ? '您离开了，对吗？ | PAUSED' : '观测者已就位 | Observer Present'}
           </span>
        </div>
      </main>

      {/* Footer */}
      <footer className="flex justify-between items-end z-10 w-full relative">
         <div className="text-[10px] text-[#635E59] max-w-[200px] leading-[1.6] uppercase tracking-[0.05em]">
            本地加密环境<br/>
            NO NETWORK TRAFFIC<br/>
            LOCAL INFERENCE ONLY
         </div>
         <button
           className="bg-transparent border border-[#635E59] text-[#A39E98] px-6 py-3 text-[12px] tracking-[0.1em] uppercase cursor-pointer rounded-[4px] transition-colors hover:text-[#EBE6E0] hover:border-[#A39E98]"
           onClick={() => navigate('/completion')}
         >
           结束专注 | TERMINATE
         </button>
      </footer>

      {/* Downgrade/Loading Notice overlay */}
      {(isLoading && !permissionDenied) && (
         <div className="absolute top-[30%] left-1/2 -translate-x-1/2 text-[#635E59] text-[10px] tracking-widest text-center uppercase">
           INITIALIZING OBSERVER NODE...
         </div>
      )}
      {permissionDenied && (
         <div className="absolute top-[30%] left-1/2 -translate-x-1/2 text-[#D9776C] text-[10px] tracking-widest text-center uppercase">
           VISUAL DETECTION OFFLINE
         </div>
      )}

      {/* Developer Mode Floating Panel */}
      {isDevMode && stream && (
        <div className="fixed bottom-4 right-4 z-50 bg-[#2B2927] border border-[#635E59] p-4 rounded-lg shadow-xl w-[280px]">
          <div className="text-[10px] uppercase text-[#A39E98] mb-2 flex justify-between">
            <span>Dev Mode</span>
            <span className={isAway ? 'text-[#D9776C]' : 'text-[#A6C38A]'}>{isAway ? 'AWAY' : 'PRESENT'}</span>
          </div>
          
          {/* Debug Video Canvas */}
          <div className="relative w-full bg-black rounded overflow-hidden" style={{ aspectRatio: `${videoDims.width}/${videoDims.height}` }}>
            <video
              autoPlay muted playsInline
              ref={node => { if (node && !node.srcObject) node.srcObject = stream }}
              className="absolute inset-0 w-full h-full object-fill"
            />
            {boundingBox && activeModel === 'BlazeFace' && !isAway && (
              <div 
                className="absolute border border-[#A6C38A] bg-[#A6C38A]/20"
                style={{
                  left: `${(boundingBox.x / videoDims.width) * 100}%`,
                  top: `${(boundingBox.y / videoDims.height) * 100}%`,
                  width: `${(boundingBox.width / videoDims.width) * 100}%`,
                  height: `${(boundingBox.height / videoDims.height) * 100}%`,
                }}
              />
            )}
            {meshPoints.length > 0 && activeModel === 'FaceMesh' && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox={`0 0 1 1`} preserveAspectRatio="none">
                 {/* Only draw key points to save React render drops: Nose(1), Top(10), Bottom(152), LeftEye(33), RightEye(263) */}
                 {[1, 10, 152, 33, 263].map(idx => (
                   <circle key={idx} cx={meshPoints[idx].x} cy={meshPoints[idx].y} r="0.015" fill="#D9776C" />
                 ))}
                 <line x1={meshPoints[1].x} y1={meshPoints[1].y} x2={meshPoints[10].x} y2={meshPoints[10].y} stroke="#D9776C" strokeWidth="0.005" />
                 <line x1={meshPoints[1].x} y1={meshPoints[1].y} x2={meshPoints[152].x} y2={meshPoints[152].y} stroke="#D9776C" strokeWidth="0.005" />
              </svg>
            )}
          </div>

          {/* Dev Stats */}
          <div className="text-[10px] text-[#A39E98] mt-3 space-y-1 font-mono">
             <p>Mode: {focusMode.toUpperCase()} (Thr: {focusMode === 'desk' ? 0.3 : 0.5})</p>
             <p>Engine: <span className="text-[#EBE6E0]">{activeModel}</span></p>
             <p>Pose: <span className={headPose === 'down' ? 'text-[#D9776C]' : 'text-[#A6C38A]'}>{headPose.toUpperCase()}</span></p>
             <p>Score: <span className={currentScore !== null && currentScore >= (focusMode === 'desk' ? 0.3 : 0.5) ? 'text-[#A6C38A]' : 'text-[#D9776C]'}>{currentScore ? currentScore.toFixed(3) : 'null'}</span></p>
          </div>
        </div>
      )}

    </div>
  );
};
