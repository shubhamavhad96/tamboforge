"use client";
import { useState, useCallback, useRef, useEffect } from "react";

interface GestureChartProps {
  title?: string;
  type?: "line" | "bar" | "sparkline";
  x?: string[];
  series?: Array<{ name: string; values: number[] }>;
  goal?: number;
  bands?: Array<{ from: number; to: number; label?: string }>;
  forecastPoints?: number;
  anomalies?: boolean;
  xLabel?: string;
  yLabel?: string;
  valueFormat?: "number" | "currency" | "percent";
  currency?: string;
  yTicks?: number;
  yMax?: number;
  showGrid?: boolean;
  description?: string;
  componentId?: string;
}

interface HandLandmarker {
  detectForVideo: (video: HTMLVideoElement, timestamp: number) => { landmarks?: unknown[] };
  close: () => void;
}

export default function GestureChart({
  title = "Manual-Controlled Chart",
  type = "line",
  x = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  series = [{ name: "Data", values: [10, 15, 8, 22, 18, 25, 20] }],
  goal,
  bands = [],
  xLabel = "",
  yLabel = "",
  valueFormat = "number",
  currency = "USD",
  yTicks = 4,
  yMax,
  showGrid = true,
  description = "",
  componentId
}: GestureChartProps) {
  // Chart state
  const [chartType, setChartType] = useState<"line" | "bar" | "sparkline">(type);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [gestureStatus, setGestureStatus] = useState("Manual controls available");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState<{
    value: number;
    index: number;
    x: number;
    y: number;
    label: string;
  } | null>(null);

  // MediaPipe refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);

  // Initialize MediaPipe
  const initializeHandLandmarker = useCallback(async () => {
    if (typeof window === 'undefined') {
      setGestureStatus("Gesture recognition unavailable - Use keyboard controls");
      return;
    }

    try {
      setGestureStatus("Loading gesture recognition...");
      
      const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision");
      
      const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
      
      const handLandmarkerOptions = {
        baseOptions: {
          modelAssetPath: "/mediapipe/hand_landmarker.task",
          delegate: "CPU" as const,
        },
        runningMode: "VIDEO" as const,
        numHands: 1,
      };

      const handLandmarker = await HandLandmarker.createFromOptions(vision, handLandmarkerOptions);
      handLandmarkerRef.current = handLandmarker;
      
      setGestureStatus("Gesture recognition ready - Use manual controls");
    } catch {
      setGestureStatus("Gesture recognition failed - Use manual controls");
    } finally {
      // Loading complete
    }
  }, []);

  // Start camera
  const startCamera = useCallback(async () => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      setGestureStatus("Camera not available - Use manual controls");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, frameRate: 15 }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
        setGestureStatus("Camera active - Use manual controls");
      }
    } catch {
      setGestureStatus("Camera access denied - Use manual controls");
    }
  }, []);

  // Detect gestures
  const detectGestures = useCallback((landmarks: unknown[]) => {
    if (!landmarks || landmarks.length === 0) return;

    const hand = landmarks[0] as Array<{x: number, y: number, z: number}>;
    if (!hand || hand.length < 21) return;

    const wrist = hand[0];
    const thumbTip = hand[4];
    const indexTip = hand[8];
    const middleTip = hand[12];

    // Calculate hand distance from camera (using wrist z-coordinate)
    const handDistance = Math.abs(wrist.z);
    const distanceThreshold = 0.3;

    // Calculate pinch distance (unused but kept for future use)
    // const pinchDistance = Math.sqrt(
    //   Math.pow(thumbTip.x - indexTip.x, 2) + 
    //   Math.pow(thumbTip.y - indexTip.y, 2)
    // );

    // Zoom based on hand distance
    if (handDistance < distanceThreshold) {
      setZoomLevel(prev => Math.min(prev * 1.1, 3));
    } else if (handDistance > distanceThreshold * 1.5) {
      setZoomLevel(prev => Math.max(prev * 0.9, 0.5));
    }

    // Pan based on hand movement
    const handCenterX = (thumbTip.x + indexTip.x + middleTip.x) / 3;
    const handCenterY = (thumbTip.y + indexTip.y + middleTip.y) / 3;
    
    const panSensitivity = 50;
    setPanOffset(prev => ({
      x: prev.x + (handCenterX - 0.5) * panSensitivity,
      y: prev.y + (handCenterY - 0.5) * panSensitivity
    }));
  }, []);

  // Process video frame
  const processFrame = useCallback(() => {
    if (!isCameraActive || !videoRef.current || !handLandmarkerRef.current) return;

    const video = videoRef.current;
    if (video.readyState !== video.HAVE_ENOUGH_DATA) return;

    try {
      const now = performance.now();
      const results = handLandmarkerRef.current.detectForVideo(video, now);
      
      if (results.landmarks && results.landmarks.length > 0) {
        detectGestures(results.landmarks);
      }
    } catch {
      // Silent error handling
    }
  }, [isCameraActive, detectGestures]);

  // Initialize on mount
  useEffect(() => {
    initializeHandLandmarker();
  }, [initializeHandLandmarker]);

  // Process frames
  useEffect(() => {
    if (!isCameraActive) return;

    const interval = setInterval(processFrame, 1000 / 15);
    return () => clearInterval(interval);
  }, [isCameraActive, processFrame]);

  // Calculate safe zoom level
  const safeZoomLevel = Math.max(0.5, Math.min(3, zoomLevel));
  const safePanOffset = {
    x: Math.max(-200, Math.min(200, panOffset.x)),
    y: Math.max(-200, Math.min(200, panOffset.y))
  };

  // Calculate zoomed values
  const primaryValues = series?.[0]?.values || [];
  const zoomedGoal = goal ? goal * safeZoomLevel : undefined;

  // Custom chart rendering with hover functionality
  const renderCustomChart = () => {
    const W = 640, H = 260, PAD_L = 48, PAD_B = 36, PAD_R = 12, PAD_T = 16;
    const innerW = W - PAD_L - PAD_R;
    const innerH = H - PAD_T - PAD_B;
    
    const n = Math.max(...series.map(s => s.values.length));
    const dataMax = yMax ?? Math.max(
      ...series.flatMap(s => s.values),
      goal ?? 0,
      ...(bands?.flatMap(b => [b.from, b.to]) ?? [])
    );
    
    const yScale = (v: number) => H - PAD_B - (v / dataMax) * innerH;
    const xScale = (i: number) => PAD_L + (i / (n - 1 || 1)) * innerW;
    
    const poly = (values: number[], offset = 0) => 
      values.map((v, i) => `${xScale(i + offset)},${yScale(v)}`).join(" ");

    return (
      <svg width={W} height={H} role="img" aria-label={`${title} chart`}>
        <defs>
          <clipPath id="chartClip">
            <rect x={PAD_L} y={PAD_T} width={innerW} height={innerH} />
          </clipPath>
        </defs>

        <g clipPath="url(#chartClip)">
          {/* Bands */}
          {bands.map((band, i) => {
            const y1 = yScale(band.to);
            const y2 = yScale(band.from);
            return (
              <rect
                key={i}
                x={PAD_L}
                y={y1}
                width={innerW}
                height={y2 - y1}
                fill="currentColor"
                opacity={0.1}
              />
            );
          })}

          {/* Grid */}
          {showGrid && Array.from({ length: yTicks }, (_, i) => {
            const t = (dataMax / (yTicks - 1)) * i;
            const y = yScale(t);
            return (
              <line
                key={i}
                x1={PAD_L}
                y1={y}
                x2={W - PAD_R}
                y2={y}
                stroke="currentColor"
                opacity={0.12}
              />
            );
          })}

          {/* Series */}
          {series.map((s, si) => (
            <g key={si}>
              {chartType !== "bar" ? (
                <>
                  <polyline
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.95 - si * 0.25}
                    points={poly(s.values)}
                  />
                  {/* Data points with hover */}
                  {s.values.map((value, i) => {
                    const cx = xScale(i);
                    const cy = yScale(value);
                    const isHovered = hoveredPoint?.index === i;
                    return (
                      <circle
                        key={i}
                        cx={cx}
                        cy={cy}
                        r={isHovered ? 6 : 4}
                        fill="#3b82f6"
                        stroke="white"
                        strokeWidth={isHovered ? 3 : 2}
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                          if (rect) {
                            setHoveredPoint({
                              value,
                              index: i,
                              x: rect.left + cx,
                              y: rect.top + cy,
                              label: (x && Array.isArray(x) && x[i]) ? x[i] : `Point ${i + 1}`
                            });
                          }
                        }}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    );
                  })}
                </>
              ) : (
                s.values.map((value, i) => {
                  const x = xScale(i);
                  const y = yScale(value);
                  const width = innerW / n * 0.8;
                  const height = H - PAD_B - y;
                  const isHovered = hoveredPoint?.index === i;
                  return (
                    <rect
                      key={i}
                      x={x - width / 2}
                      y={y}
                      width={width}
                      height={height}
                      fill="#3b82f6"
                      opacity={isHovered ? 0.8 : 0.6}
                      className="cursor-pointer transition-all duration-200"
                      onMouseEnter={(e) => {
                        const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                        if (rect) {
                          setHoveredPoint({
                            value,
                            index: i,
                            x: rect.left + x,
                            y: rect.top + y,
                            label: (x && Array.isArray(x) && x[i]) ? x[i] : `Bar ${i + 1}`
                          });
                        }
                      }}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                  );
                })
              )}
            </g>
          ))}

          {/* Goal line */}
          {zoomedGoal !== undefined && (
            <line
              x1={PAD_L}
              y1={yScale(zoomedGoal)}
              x2={W - PAD_R}
              y2={yScale(zoomedGoal)}
              stroke="currentColor"
              strokeWidth={2}
              strokeDasharray="4 4"
              opacity={0.7}
            />
          )}
        </g>

        {/* Axes */}
        <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={H - PAD_B} stroke="currentColor" opacity={0.3}/>
        <line x1={PAD_L} y1={H - PAD_B} x2={W - PAD_R} y2={H - PAD_B} stroke="currentColor" opacity={0.3}/>

        {/* Y tick labels */}
        {Array.from({ length: yTicks }, (_, i) => {
          const t = (dataMax / (yTicks - 1)) * i;
          const y = yScale(t);
          return (
            <text
              key={i}
              x={PAD_L - 8}
              y={y + 4}
              fontSize="11"
              textAnchor="end"
              opacity={0.8}
            >
              {valueFormat === "currency" ? `$${t.toFixed(0)}` : 
               valueFormat === "percent" ? `${t.toFixed(0)}%` : 
               t.toFixed(0)}
            </text>
          );
        })}

        {/* X labels */}
        {x && x.length > 0 && x.map((lbl, i) => (
          <text
            key={i}
            x={xScale(i)}
            y={H - PAD_B + 14}
            fontSize="11"
            textAnchor="middle"
            opacity={0.8}
          >
            {lbl}
          </text>
        ))}

        {/* Axis labels */}
        {xLabel && <text x={(PAD_L + W - PAD_R)/2} y={H - 6} textAnchor="middle" fontSize="12" opacity={0.9}>{xLabel}</text>}
        {yLabel && (
          <text x={12} y={(PAD_T + H - PAD_B)/2} fontSize="12" opacity={0.9}
                transform={`rotate(-90 12 ${(PAD_T + H - PAD_B)/2})`}>{yLabel}</text>
        )}
      </svg>
    );
  };

  return (
    <div className="p-4 rounded-2xl border shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">{title}</h3>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
            {gestureStatus}
          </span>
        </div>
      </div>

      {/* Manual Chart Controls */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setChartType(prev => prev === "line" ? "bar" : "line")}
          className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded"
        >
          Switch Chart
        </button>
        <button
          onClick={() => setZoomLevel(prev => Math.min(prev * 1.2, 3))}
          className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded"
        >
          Zoom In
        </button>
        <button
          onClick={() => setZoomLevel(prev => Math.max(prev * 0.8, 0.5))}
          className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded"
        >
          Zoom Out
        </button>
        <button
          onClick={() => {
            setZoomLevel(1);
            setPanOffset({ x: 0, y: 0 });
            setGestureStatus("Chart reset to default view");
          }}
          className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded"
        >
          Reset
        </button>
        <button
          onClick={startCamera}
          className="px-3 py-1 text-xs bg-blue-100 hover:bg-blue-200 text-blue-800 rounded"
        >
          {isCameraActive ? "Camera On" : "Start Camera"}
        </button>
      </div>

      {/* Chart Container - Fixed boundaries */}
      <div className="relative">
        <div 
          className="overflow-hidden rounded-lg border"
          style={{ 
            height: '300px',
            width: '100%',
            position: 'relative'
          }}
        >
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              transform: `scale(${safeZoomLevel}) translate(${safePanOffset.x / safeZoomLevel}px, ${safePanOffset.y / safeZoomLevel}px)`,
              transformOrigin: 'center center'
            }}
          >
            {renderCustomChart()}
          </div>
        </div>

        {/* Hidden video element for gesture recognition */}
        <video
          ref={videoRef}
          className="hidden"
          width={640}
          height={480}
          playsInline
          muted
        />
      </div>

      {/* Hover Tooltip */}
      {hoveredPoint && (
        <div
          className="fixed z-50 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg pointer-events-none"
          style={{
            left: hoveredPoint.x + 10,
            top: hoveredPoint.y - 40,
            transform: 'translateX(-50%)'
          }}
        >
          <div className="font-medium">{hoveredPoint.label}</div>
          <div className="text-gray-300">
            Value: {hoveredPoint.value.toLocaleString()}{valueFormat === "currency" ? ` ${currency}` : ""}
          </div>
          {zoomedGoal !== undefined && (
            <div className="text-gray-300">
              vs Goal: {hoveredPoint.value >= zoomedGoal ? "✅" : "❌"} 
              {((hoveredPoint.value - zoomedGoal) / zoomedGoal * 100).toFixed(1)}%
            </div>
          )}
        </div>
      )}

      {/* Chart Summary Section */}
      <div className="space-y-2">
        <div className="text-xs font-medium mb-2 text-gray-600 dark:text-gray-400">Chart Parameters</div>
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="font-medium">Type:</span> {chartType}
          </div>
          <div>
            <span className="font-medium">Zoom:</span> {(safeZoomLevel * 100).toFixed(0)}%
          </div>
          <div>
            <span className="font-medium">Data Points:</span> {primaryValues.length}
          </div>
          <div>
            <span className="font-medium">Max Value:</span> {Math.max(...primaryValues).toLocaleString()}
          </div>
          {goal && (
            <div>
              <span className="font-medium">Goal:</span> {goal.toLocaleString()}
            </div>
          )}
          {bands.length > 0 && (
            <div>
              <span className="font-medium">Bands:</span> {bands.length}
            </div>
          )}
        </div>
      </div>

      {/* Description Section */}
      {description && (
        <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            About this Chart
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {description}
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts */}
      <div className="text-xs text-gray-500 space-y-1">
        <div><strong>Keyboard Shortcuts:</strong></div>
        <div>L = Line Chart, B = Bar Chart, + = Zoom In, - = Zoom Out, R = Reset</div>
      </div>
    </div>
  );
}