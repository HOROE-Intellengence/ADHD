import { useStore } from '../store/useStore';
import { useNotificationSound } from '../hooks/useAudio';

export default function IntroDialog() {
  const { setHasSeenIntro } = useStore();
  const { playSound } = useNotificationSound();

  const handleTestSound = () => {
    playSound();
  };

  const handleStart = () => {
    setHasSeenIntro(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2927]/90 p-4 font-sans">
      <div className="bg-transparent border border-[#635E59] p-12 max-w-lg w-full relative">
        <h2 className="text-[24px] text-[#EBE6E0] tracking-tight font-light mb-8 uppercase">ADHD Body-Double <span className="text-[#A39E98]">INITIALIZATION</span></h2>
        
        <div className="space-y-8 text-[#A39E98] text-[13px] leading-[1.6] mb-12">
          <div>
            <h3 className="text-[#EBE6E0] mb-2 text-[11px] uppercase tracking-[0.2em]">操作原理 | MECHANISM</h3>
            <p>
              利用"Body-Double"效应，提供温和的被注视环境。<br/>
              系统离座阈值设定为 60s，长时离座将以 8 秒为间隔发送柔和弱声波。
            </p>
          </div>
          
          <div>
            <h3 className="text-[#EBE6E0] mb-2 text-[11px] uppercase tracking-[0.2em]">隐私协议 | PRIVACY PROTOCOL</h3>
            <p>
              推理过程完全在本地沙盒运行。<br/>
              阻断一切网络传输，绝不截取、录像或上传数据。<br/>
              (OFFLINE MODULARITY SECURED)
            </p>
          </div>
          
          <div>
            <button 
              onClick={handleTestSound}
              className="text-[#A39E98] hover:text-[#EBE6E0] border-b border-[#635E59] pb-1 transition-colors uppercase tracking-[0.1em] text-[11px]"
            >
              声波探测器测试 | TEST AUDIO MARKER
            </button>
          </div>
        </div>

        <button
          onClick={handleStart}
          className="w-full bg-[#3D3935] text-[#EBE6E0] py-4 text-[12px] uppercase tracking-[0.2em] border border-[#635E59] hover:border-[#EBE6E0] transition-colors rounded-[4px]"
        >
          确认并进入环境 | ACKNOWLEDGE
        </button>
      </div>
    </div>
  );
}
