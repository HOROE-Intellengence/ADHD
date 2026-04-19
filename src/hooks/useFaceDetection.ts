import { useState, useEffect, useRef } from 'react';
import { FaceDetector, FaceLandmarker, FilesetResolver, Detection, Math } from '@mediapipe/tasks-vision';
import { useStore } from '../store/useStore';

export const useFaceDetection = (options?: {
  scoreThreshold?: number;
}) => {
  const { focusMode } = useStore();
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModelReady, setIsModelReady] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isAway, setIsAway] = useState(false);
  
  // Dev panel stats
  const [activeModel, setActiveModel] = useState<'BlazeFace' | 'FaceMesh'>('BlazeFace');
  const [currentScore, setCurrentScore] = useState<number | null>(null);
  const [boundingBox, setBoundingBox] = useState<{x:number, y:number, width:number, height:number} | null>(null);
  const [meshPoints, setMeshPoints] = useState<{x:number, y:number}[]>([]);
  const [videoDims, setVideoDims] = useState({ width: 640, height: 480 });
  const [headPose, setHeadPose] = useState<'straight' | 'down' | 'unknown'>('unknown');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  
  // Models
  const detectorRef = useRef<FaceDetector | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  
  // Loop refs
  const requestRef = useRef<number>();
  const lastVideoTimeRef = useRef(-1);
  const emptyFramesTimerRef = useRef<number>(0);
  const lastRoutineTimerRef = useRef<number>(Date.now());
  const routineActiveUntilRef = useRef<number>(0);
  
  // Model loading
  useEffect(() => {
    let active = true;
    const loadModels = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        
        detectorRef.current = await FaceDetector.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
            delegate: "CPU"
          },
          runningMode: "VIDEO",
          minDetectionConfidence: 0.2 // Keep detector eager, we filter later
        });
        
        landmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "CPU"
          },
          runningMode: "VIDEO",
          numFaces: 1
        });
        
        if (active) {
          setIsModelReady(true);
          setIsLoading(false);
        }
      } catch (err) {
        console.error("Failed to load MediaPipe models", err);
        if (active) setError('双擎模型加载失败');
      }
    };
    loadModels();
    return () => { active = false; };
  }, []);

  // Camera stream
  useEffect(() => {
    if (!isModelReady) return;

    const getStream = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' }
        });
        setStream(mediaStream);
        
        if (!videoRef.current) {
          videoRef.current = document.createElement('video');
          videoRef.current.muted = true;
          videoRef.current.playsInline = true;
        }
        
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          if (videoRef.current) {
            setVideoDims({ width: videoRef.current.videoWidth, height: videoRef.current.videoHeight });
            videoRef.current.play();
          }
        };
      } catch (err) {
        console.error("Camera denied", err);
        setPermissionDenied(true);
      }
    };
    getStream();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isModelReady]);

  // Dual-mode processing loop
  useEffect(() => {
    if (!stream || !videoRef.current || !isModelReady) return;
    
    let isMounted = true;
    
    const analyzePose = (landmarks: {x:number, y:number}[]) => {
      const top = landmarks[10];
      const bottom = landmarks[152];
      const nose = landmarks[1];
      
      const noseToTop = nose.y - top.y;
      const noseToBottom = bottom.y - nose.y;
      
      // If nose is much closer to chin than to forehead (in 2D projection y-axis), head is pitched down
      const ratio = noseToTop / (noseToBottom || 0.01);
      return ratio > 1.8 ? 'down' : 'straight';
    };

    const loop = () => {
      if (!isMounted) return;
      
      const video = videoRef.current;
      if (video && video.readyState >= 2 && video.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = video.currentTime;
        const now = performance.now();
        const absoluteNow = Date.now();
        
        // 1. Determine active strategy
        let useMesh = false;
        
        // Strategy A: Suspected lost face for 3+ seconds
        if (emptyFramesTimerRef.current > 0 && (absoluteNow - emptyFramesTimerRef.current > 3000)) {
          useMesh = true; // Deep analysis
        }
        
        // Strategy B: 10s Routine Check for 1s
        if (absoluteNow - lastRoutineTimerRef.current > 10000) {
          routineActiveUntilRef.current = absoluteNow + 1000;
          lastRoutineTimerRef.current = absoluteNow;
        }
        if (absoluteNow < routineActiveUntilRef.current) {
          useMesh = true;
        }
        
        // 2. Execute detection
        let faceFound = false;
        
        if (useMesh && landmarkerRef.current) {
          setActiveModel('FaceMesh');
          const result = landmarkerRef.current.detectForVideo(video, now);
          
          if (result.faceLandmarks && result.faceLandmarks.length > 0) {
            faceFound = true;
            emptyFramesTimerRef.current = 0; // reset
            setCurrentScore(1.0); // Mesh doesn't give a single box score, assume high confidence if mesh fits
            
            const lms = result.faceLandmarks[0];
            setMeshPoints(lms);
            setBoundingBox(null);
            
            const pose = analyzePose(lms);
            setHeadPose(pose);
            
            // Logic based on mode
            if (focusMode === 'desk') {
               // In desk mode, down is expected. 
               setIsAway(false);
            } else {
               // In screen mode, down means distracted/phone
               if (pose === 'down') {
                 setIsAway(true);
               } else {
                 setIsAway(false);
               }
            }
          } else {
            // Mesh lost face completely
            setMeshPoints([]);
            setCurrentScore(null);
          }
        } else if (detectorRef.current) {
          setActiveModel('BlazeFace');
          const result = detectorRef.current.detectForVideo(video, now);
          setMeshPoints([]);
          
          if (result.detections && result.detections.length > 0) {
            const det = result.detections[0];
            const score = det.categories[0].score;
            setCurrentScore(score);
            
            // Apply Threshold
            const thr = options?.scoreThreshold || (focusMode === 'desk' ? 0.3 : 0.5);
            
            if (score >= thr && det.boundingBox) {
               faceFound = true;
               emptyFramesTimerRef.current = 0;
               setIsAway(false);
               setBoundingBox({
                 x: det.boundingBox.originX,
                 y: det.boundingBox.originY,
                 width: det.boundingBox.width,
                 height: det.boundingBox.height
               });
            } else {
               setBoundingBox(null);
            }
          } else {
            setCurrentScore(null);
            setBoundingBox(null);
          }
        }
        
        // 3. Update lost timer if nothing found in either mode
        if (!faceFound) {
          if (emptyFramesTimerRef.current === 0) {
            emptyFramesTimerRef.current = absoluteNow;
          } else if (absoluteNow - emptyFramesTimerRef.current > 4000) {
            // After 3s of blaze miss -> runs mesh for 1s. If still missing at 4s -> definitely away.
            setIsAway(true);
          }
        }
      }
      
      // Throttle loop for extreme battery saving (approx 4fps / 4Hz)
      setTimeout(() => {
        requestRef.current = requestAnimationFrame(loop);
      }, 250);
    };
    
    requestRef.current = requestAnimationFrame(loop);
    
    return () => {
      isMounted = false;
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [stream, isModelReady, focusMode, options?.scoreThreshold]);

  // Clean up
  useEffect(() => {
    return () => {
      if (detectorRef.current) detectorRef.current.close();
      if (landmarkerRef.current) landmarkerRef.current.close();
    };
  }, []);

  return { 
    isLoading, 
    error, 
    isModelReady, 
    permissionDenied, 
    isAway, 
    stream, 
    activeModel,
    currentScore, 
    boundingBox, 
    meshPoints,
    videoDims,
    headPose
  };
};
