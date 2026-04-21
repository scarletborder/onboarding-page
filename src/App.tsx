import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { X } from 'lucide-react';
import { blocksConfig, museumLogs, BlockConfig } from './config';

type ThemeMode = 'light' | 'dark';

function CameraController({ scrollTarget }: { scrollTarget: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  const currentScroll = useRef(0);

  useEffect(() => {
    camera.position.set(0, 8, 22);
    camera.lookAt(0, -2, 0);
  }, [camera]);

  useFrame(() => {
    // Smoothly interpolate current scroll towards target
    currentScroll.current = THREE.MathUtils.lerp(currentScroll.current, scrollTarget.current, 0.05);

    // Move camera horizontally based on scroll
    camera.position.x = currentScroll.current;
    camera.lookAt(currentScroll.current, -2, 0);
  });

  return null;
}

function Block({ data }: { data: BlockConfig; key?: React.Key }) {
  const [hovered, setHovered] = useState(false);
  const hoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickCount = useRef(0);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handlePointerEnter = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerLeave = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    hoverTimeout.current = setTimeout(() => {
      setHovered(false);
      document.body.style.cursor = 'auto';
    }, 100);
  };

  const handleMeshClick = (e: any) => {
    e.stopPropagation();
    clickCount.current += 1;

    if (clickTimer.current) {
      clearTimeout(clickTimer.current);
      clickTimer.current = null;
    }

    if (clickCount.current >= 2) {
      clickCount.current = 0;
      data.callback();
      return;
    }

    clickTimer.current = setTimeout(() => {
      clickCount.current = 0;
    }, 350);
  };

  // Use a fixed max height in world units to prevent resizing during scroll
  const maxHeight = 13.2;
  const actualHeight = maxHeight * data.heightRatio;

  // Calculate Y position so the bottom of the block rests on the ground (y = -7)
  const groupY = actualHeight / 2 - 7;

  const textX = -data.width / 2 + 1.0;
  const textTopY = actualHeight / 2 - 0.9;
  const titleCharacters = Array.from(data.text);

  return (
    <group position={[data.offset[0], groupY, data.offset[2]]} rotation={data.rotation}>
      <mesh
        castShadow
        receiveShadow
        onClick={handleMeshClick}
        onPointerOver={(e) => { e.stopPropagation(); handlePointerEnter(); }}
        onPointerOut={(e) => { e.stopPropagation(); handlePointerLeave(); }}
      >
        <boxGeometry args={[data.width, actualHeight, data.depth]} />
        <meshStandardMaterial color={data.color} roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Main Title */}
      <Html
        position={[textX, textTopY, data.depth / 2 + 0.01]}
        transform
        occlude
        wrapperClass="pointer-events-none"
        style={{
          zIndex: 10,
          color: 'var(--td-text-color-primary)',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        <div
          style={{
            position: 'relative',
            display: 'inline-block',
            overflow: 'visible',
            transform: 'translate(50%, 50%)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              fontSize: data.fontSize,
              fontWeight: 'bold',
              lineHeight: 1,
              gap: '0.18rem',
              whiteSpace: 'nowrap',
            }}
          >
            {titleCharacters.map((character, index) => (
              <span key={`${data.id}-title-${index}`} style={{ display: 'block' }}>
                {character}
              </span>
            ))}
          </div>
          {data.subText ? (
            <div
              style={{
                position: 'absolute',
                left: '100%',
                bottom: 0,
                marginLeft: '0.35rem',
                fontSize: '0.7rem',
                fontWeight: 600,
                letterSpacing: '0.08rem',
                whiteSpace: 'nowrap',
                writingMode: 'horizontal-tb',
                textOrientation: 'mixed',
              }}
            >
              {data.subText}
            </div>
          ) : null}
        </div>
      </Html>

      {/* Hover Description */}
      <Html
        position={[0, -actualHeight / 2 + 3.5, data.depth / 2 + 0.01]}
        transform
        style={{
          zIndex: 20,
          opacity: hovered ? 1 : 0,
          transition: 'opacity 0.2s ease',
          color: 'var(--td-text-color-primary)',
          width: '180px',
          pointerEvents: hovered ? 'auto' : 'none',
          userSelect: 'none',
        }}
      >
        <div
          className="backdrop-blur-md p-4 rounded-lg shadow-xl"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--td-bg-color-container) 75%, transparent)',
            border: '1px solid color-mix(in srgb, var(--td-component-border) 50%, transparent)',
          }}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
        >
          {data.hoverHtml}
        </div>
      </Html>
    </group>
  );
}

function PopupListPanel({
  block,
  onClose,
}: {
  block: BlockConfig;
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-0 z-[140] pointer-events-auto">
      <div className="absolute inset-0" style={{ backgroundColor: 'var(--td-mask-active)' }} onClick={onClose} />

      <div className="relative h-full w-full flex items-center justify-center px-2 sm:px-3 py-3 sm:py-6">
        <div
          className="relative w-full md:w-[min(920px,calc(100vw-4rem))] max-h-full overflow-y-auto rounded-xl"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--td-bg-color-container) 92%, transparent)',
            border: '1px solid color-mix(in srgb, var(--td-component-border) 55%, transparent)',
            boxShadow: '0 20px 48px color-mix(in srgb, var(--shadow-color) 85%, transparent)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div className="sticky top-0 z-10 p-4 sm:p-5 border-b" style={{
            borderColor: 'color-mix(in srgb, var(--td-component-border) 45%, transparent)',
            backgroundColor: 'color-mix(in srgb, var(--td-bg-color-container) 96%, transparent)',
          }}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--td-text-color-secondary)' }}>
                  {block.subText}
                </p>
                <h3 className="text-lg sm:text-xl font-bold">{block.text} 列表</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: 'var(--td-bg-color-component)',
                  borderColor: 'var(--td-component-border)',
                  color: 'var(--td-text-color-primary)',
                }}
              >
                close
              </button>
            </div>
          </div>

          <div className="p-3 sm:p-5 space-y-3 sm:space-y-4">
            {block.popupItems.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[56px_1fr_auto] sm:grid-cols-[72px_1fr_auto] items-center gap-3 sm:gap-4 rounded-xl p-3 sm:p-4"
                style={{
                  backgroundColor: 'var(--td-bg-color-secondarycontainer)',
                  border: '1px solid color-mix(in srgb, var(--td-component-border) 45%, transparent)',
                }}
              >
                <div
                  className="h-14 w-14 sm:h-18 sm:w-18 rounded-lg flex items-center justify-center font-bold"
                  style={{
                    backgroundColor: 'var(--td-bg-color-secondarycontainer-active)',
                    color: 'var(--td-text-color-primary)',
                    boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--td-component-border) 45%, transparent)',
                  }}
                >
                  {item.cover}
                </div>

                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-semibold truncate">{item.title}</div>
                  <div className="text-xs sm:text-sm mt-1 leading-relaxed" style={{ color: 'var(--td-text-color-secondary)' }}>
                    {item.description}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={item.btn.callback}
                  className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--td-brand-color)',
                    color: 'var(--td-text-color-anti)',
                  }}
                >
                  {item.btn.text}
                </button>
              </div>
            ))}
          </div>

          <div className="p-4 sm:p-5 border-t flex justify-end" style={{
            borderColor: 'color-mix(in srgb, var(--td-component-border) 45%, transparent)',
          }}>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded-lg border text-sm"
              style={{
                backgroundColor: 'var(--td-bg-color-component)',
                borderColor: 'var(--td-component-border)',
                color: 'var(--td-text-color-primary)',
              }}
            >
              close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const POINTER_SCROLL_FACTOR = 0.05;
  const TOUCH_SCROLL_FACTOR = 0.14;
  const WHEEL_SCROLL_FACTOR = 0.05;
  const scrollTarget = useRef(0);
  const isDragging = useRef(false);
  const lastX = useRef(0);
  const activePointerType = useRef<'mouse' | 'touch' | 'pen'>('mouse');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [shouldRenderSidebar, setShouldRenderSidebar] = useState(false);
  const [activePopupBlockId, setActivePopupBlockId] = useState<string | null>(null);
  const [isGuideHidden, setGuideHidden] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const activePopupBlock = blocksConfig.find((item) => item.id === activePopupBlockId) ?? null;

  useEffect(() => {
    const hiddenState = window.localStorage.getItem('block-double-click-guide-hidden');
    setGuideHidden(hiddenState === '1');
  }, []);

  const closeGuide = () => {
    setGuideHidden(true);
    window.localStorage.setItem('block-double-click-guide-hidden', '1');
  };

  useEffect(() => {
    if (isSidebarOpen) {
      setShouldRenderSidebar(true);
      return;
    }

    const timer = window.setTimeout(() => setShouldRenderSidebar(false), 240);
    return () => window.clearTimeout(timer);
  }, [isSidebarOpen]);

  useEffect(() => {
    const storedMode = window.localStorage.getItem('theme-mode');
    if (storedMode === 'light' || storedMode === 'dark') {
      setThemeMode(storedMode);
      return;
    }

    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setThemeMode(prefersDark ? 'dark' : 'light');
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('theme-mode', themeMode);
    window.localStorage.setItem('theme-mode', themeMode);
  }, [themeMode]);

  const toggleThemeMode = () => {
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Max scroll is based on the last block's X offset plus some padding
  const maxScroll = Math.max(...blocksConfig.map(b => b.offset[0])) + 10;
  const blockColorsByTheme: Record<ThemeMode, string[]> = {
    light: ['#667a83', '#82969f', '#9db1ba', '#b9cdd7', '#4f626a', '#384b53'],
    dark: ['#8f8fb0', '#a4a4c6', '#c6c6e9', '#5b5b7a', '#434461', '#2d2f4a'],
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (activePopupBlock) return;
    isDragging.current = true;
    lastX.current = e.clientX;
    activePointerType.current = e.pointerType === 'touch' || e.pointerType === 'pen' ? e.pointerType : 'mouse';
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (activePopupBlock) return;
    if (isDragging.current) {
      const deltaX = lastX.current - e.clientX;
      const dragFactor = activePointerType.current === 'mouse' ? POINTER_SCROLL_FACTOR : TOUCH_SCROLL_FACTOR;
      scrollTarget.current += deltaX * dragFactor;
      scrollTarget.current = Math.max(0, Math.min(scrollTarget.current, maxScroll));
      lastX.current = e.clientX;
    }
  };

  const handlePointerUp = () => {
    isDragging.current = false;
    activePointerType.current = 'mouse';
  };

  // Keep wheel/touch as convenience
  const handleWheel = (e: React.WheelEvent) => {
    if (activePopupBlock) return;
    // Horizontal or vertical scroll control
    scrollTarget.current += (e.deltaX + e.deltaY) * WHEEL_SCROLL_FACTOR;
    scrollTarget.current = Math.max(0, Math.min(scrollTarget.current, maxScroll));
  };


  return (
    <div
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className="fixed inset-0 overflow-hidden font-sans cursor-grab active:cursor-grabbing"
      style={{
        backgroundColor: 'var(--td-bg-color-page)',
        color: 'var(--td-text-color-primary)',
      }}
    >
      {/* Canvas Wrapper bounding 3D content and its HTML overlays into a z-0 layer */}
      <div
        className="absolute inset-0 z-0"
        style={{
          top: -2,
          backgroundColor: themeMode === 'dark' ? '#1f1f24' : '#dfe1e8',
        }}
      >
        <Canvas
          shadows
          camera={{ fov: 45 }}
          gl={{ alpha: false }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: 'calc(100% + 2px)',
            display: 'block',
          }}
        >
          <color attach="background" args={[themeMode === 'dark' ? '#1f1f24' : '#dfe1e8']} />
          <CameraController scrollTarget={scrollTarget} />
          <ambientLight intensity={0.7} />
          <directionalLight
            position={[10, 20, 15]}
            intensity={1.2}
            castShadow
            shadow-mapSize={[2048, 2048]}
          >
            <orthographicCamera attach="shadow-camera" args={[-20, 60, 20, -20]} />
          </directionalLight>

          <group position={[0, 0, 0]}>
            {blocksConfig.map((block, index) => (
              <Block
                key={block.id}
                data={{
                  ...block,
                  color: blockColorsByTheme[themeMode][index] ?? block.color,
                  callback: () => {
                    if (block.popupItems.length > 0) {
                      setActivePopupBlockId(block.id);
                      return;
                    }
                    block.callback();
                  },
                }}
              />
            ))}

            {/* Ground Plane */}
            <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -7, 0]}>
              <planeGeometry args={[500, 500]} />
              <meshStandardMaterial color={themeMode === 'dark' ? '#1f1f24' : '#dfe1e8'} roughness={1} />
            </mesh>
          </group>
        </Canvas>
      </div>

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 z-10">
        <div className="flex justify-end pointer-events-auto">
          <button
            type="button"
            onClick={toggleThemeMode}
            className="px-4 py-2 rounded-full border transition-colors"
            style={{
              backgroundColor: 'var(--td-bg-color-container)',
              borderColor: 'var(--td-component-border)',
              color: 'var(--td-text-color-primary)',
              boxShadow: 'var(--td-shadow-1)',
            }}
          >
            {themeMode === 'dark' ? '切换亮色' : '切换暗色'}
          </button>
        </div>

        <div className="flex justify-end items-end pointer-events-auto">
          <div className="text-right leading-tight" style={{ color: 'var(--td-text-color-primary)' }}>
            <p className="font-bold text-lg tracking-widest">个人引导页</p>
            <p className="font-bold text-lg tracking-widest">Onboarding Page</p>
            <p className="text-xs tracking-wider mt-1 opacity-80">scarletborder.cn</p>
          </div>
        </div>
      </div>

      {/* Left semi-circle button */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 pointer-events-auto z-10">
        <button
          className="w-16 h-32 md:w-20 md:h-40 rounded-r-full flex items-center justify-center pl-2 transition-colors"
          style={{
            backgroundColor: 'var(--td-bg-color-container)',
            color: 'var(--td-text-color-primary)',
            borderRight: '1px solid var(--td-component-border)',
            borderTop: '1px solid var(--td-component-border)',
            borderBottom: '1px solid var(--td-component-border)',
            boxShadow: '5px 0 15px var(--shadow-color)',
          }}
          onClick={() => setSidebarOpen(true)}
        >
          <span className="font-bold text-base md:text-lg tracking-widest" style={{ writingMode: 'vertical-rl', textOrientation: 'upright' }}>
            日志
            <br />
            Log
          </span>
        </button>
      </div>

      {!isGuideHidden ? (
        <div
          className="absolute left-3 bottom-3 sm:left-5 sm:bottom-5 z-[120] pointer-events-auto max-w-[calc(100vw-1.5rem)] sm:max-w-[460px] p-3 sm:p-4 pr-9 rounded-lg"
          style={{
            border: '1px dashed color-mix(in srgb, var(--td-component-border) 65%, transparent)',
            backgroundColor: 'color-mix(in srgb, var(--td-bg-color-container) 82%, transparent)',
            color: 'var(--td-text-color-primary)',
            boxShadow: 'var(--td-shadow-1)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <button
            type="button"
            aria-label="close guide"
            onClick={closeGuide}
            className="absolute right-2 top-1 text-sm leading-none"
            style={{ color: 'var(--td-text-color-secondary)' }}
          >
            ×
          </button>
          <p className="text-sm sm:text-base leading-relaxed">
            双击方块跳转
            <br />
            Double click the block to navigate
          </p>
        </div>
      ) : null}

      {/* Sidebar */}
      {shouldRenderSidebar && (
        <>
          <div
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 backdrop-blur-sm z-[100] pointer-events-auto transition-opacity duration-200"
            style={{
              backgroundColor: 'var(--td-mask-active)',
              opacity: isSidebarOpen ? 1 : 0,
            }}
          />
          <div
            className="absolute left-0 top-0 bottom-0 w-80 max-w-[80vw] z-[101] shadow-2xl p-6 overflow-y-auto pointer-events-auto transition-transform duration-200 ease-out"
            style={{
              backgroundColor: 'var(--td-bg-color-container)',
              color: 'var(--td-text-color-primary)',
              borderRight: '1px solid var(--td-component-border)',
              transform: isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
            }}
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold tracking-widest">更新</h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-full transition-colors"
                style={{ backgroundColor: 'var(--td-bg-color-component)' }}
              >
                <X size={24} />
              </button>
            </div>
            <div className="space-y-6">
              {museumLogs.map(log => (
                <div
                  key={log.id}
                  className="border-b pb-4"
                  style={{ borderColor: 'color-mix(in srgb, var(--td-component-border) 55%, transparent)' }}
                >
                  <div className="text-sm mb-1" style={{ color: 'var(--td-text-color-secondary)' }}>{log.date}</div>
                  <div className="leading-relaxed">{log.content}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activePopupBlock ? (
        <PopupListPanel block={activePopupBlock} onClose={() => setActivePopupBlockId(null)} />
      ) : null}
    </div>
  );
}
