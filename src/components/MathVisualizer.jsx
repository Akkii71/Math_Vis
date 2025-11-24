// src/components/MathVisualizer.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Calculator, TrendingUp, Activity, GitBranch, Layers, BarChart3, Menu, X } from 'lucide-react';
import { evaluateFunction, derivative } from '../utils/math';
import { setupCanvas, toScreenX, toScreenY, drawAxes, drawFunction } from '../utils/canvas';

const MathVisualizer = () => {
  const [activeTab, setActiveTab] = useState('2d');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // 2D Graph State
  const [func2D, setFunc2D] = useState('sin(x)');
  const [functions2D, setFunctions2D] = useState(['sin(x)']);
  
  // 3D Graph State
  const [func3D, setFunc3D] = useState('sin(sqrt(x^2 + y^2))');
  const [rotate3D, setRotate3D] = useState({ x: 30, y: 45 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // Limits State
  const [limitFunc, setLimitFunc] = useState('(x^2 - 4)/(x - 2)');
  const [limitPoint, setLimitPoint] = useState(2);
  const [limitAnimation, setLimitAnimation] = useState(0);
  
  // Continuity State
  const [contFunc, setContFunc] = useState('1/(x-2)');
  
  // Derivative State
  const [derivFunc, setDerivFunc] = useState('x^2');
  const [derivPoint, setDerivPoint] = useState(1);
  const [showSecant, setShowSecant] = useState(false);
  const [secantH, setSecantH] = useState(1);
  
  // Integral State
  const [integralFunc, setIntegralFunc] = useState('x^2');
  const [integralA, setIntegralA] = useState(0);
  const [integralB, setIntegralB] = useState(2);
  const [integralN, setIntegralN] = useState(10);
  const [integralMethod, setIntegralMethod] = useState('left');
  
  const canvasRef = useRef(null);

  // 2D Graph Plotter
  const plot2D = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const setup = setupCanvas(canvas);
    if (!setup) return;
    const { ctx, width, height } = setup;
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    const xMin = -10, xMax = 10, yMin = -10, yMax = 10;
    
    drawAxes(ctx, width, height, xMin, xMax, yMin, yMax);
    
    const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];
    functions2D.forEach((func, idx) => {
      drawFunction(ctx, func, width, height, xMin, xMax, yMin, yMax, colors[idx % colors.length], 3);
    });
    
    // Legend
    ctx.font = '12px sans-serif';
    functions2D.forEach((func, idx) => {
      ctx.fillStyle = colors[idx % colors.length];
      ctx.fillRect(width - 150, 60 + idx * 25, 20, 3);
      ctx.fillStyle = '#374151';
      ctx.textAlign = 'left';
      ctx.fillText(func, width - 125, 65 + idx * 25);
    });
    
    // Title
    ctx.fillStyle = '#374151';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('2D Function Plotter', width / 2, 30);
  };

  // 3D Graph Plotter
  const plot3D = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const setup = setupCanvas(canvas);
    if (!setup) return;
    const { ctx, width, height } = setup;
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    const size = 30;
    const range = 5;
    const points = [];
    
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const x = -range + (2 * range * i) / (size - 1);
        const y = -range + (2 * range * j) / (size - 1);
        const z = evaluateFunction(func3D, x, y);
        if (isFinite(z) && Math.abs(z) < 100) {
          points.push({ x, y, z });
        }
      }
    }
    
    if (points.length === 0) return;
    
    // 3D projection
    const rotX = rotate3D.x * Math.PI / 180;
    const rotY = rotate3D.y * Math.PI / 180;
    
    const projected = points.map(p => {
      let x = p.x;
      let y = p.y;
      let z = p.z;
      
      // Rotate around X
      let y1 = y * Math.cos(rotX) - z * Math.sin(rotX);
      let z1 = y * Math.sin(rotX) + z * Math.cos(rotX);
      
      // Rotate around Y
      let x2 = x * Math.cos(rotY) + z1 * Math.sin(rotY);
      let z2 = -x * Math.sin(rotY) + z1 * Math.cos(rotY);
      
      const scale = 30;
      const screenX = width / 2 + x2 * scale;
      const screenY = height / 2 - y1 * scale;
      
      return { x: screenX, y: screenY, z: z2, originalZ: p.z };
    });
    
    // Sort by depth
    projected.sort((a, b) => a.z - b.z);
    
    // Draw points
    const zValues = points.map(p => p.z);
    const minZ = Math.min(...zValues);
    const maxZ = Math.max(...zValues);
    
    projected.forEach(p => {
      const t = (p.originalZ - minZ) / (maxZ - minZ);
      const r = Math.floor(255 * (1 - t));
      const g = Math.floor(100 * t);
      const b = Math.floor(255 * t);
      
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, 2 * Math.PI);
      ctx.fill();
    });
    
    // Title
    ctx.fillStyle = '#374151';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('3D Function Plotter', width / 2, 30);
    ctx.font = '12px sans-serif';
    ctx.fillText('Drag to rotate', width / 2, 50);
  };

  // Limits Visualizer
  const plotLimits = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const setup = setupCanvas(canvas);
    if (!setup) return;
    const { ctx, width, height } = setup;
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    const xMin = limitPoint - 5, xMax = limitPoint + 5;
    const yMin = -10, yMax = 10;
    
    drawAxes(ctx, width, height, xMin, xMax, yMin, yMax);
    
    // Main function
    drawFunction(ctx, limitFunc, width, height, xMin, xMax, yMin, yMax, '#3b82f6', 2);
    
    // Approaching regions
    const epsilon = 0.01 + limitAnimation * 2;
    
    // Left approach
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    let started = false;
    for (let x = limitPoint - epsilon; x < limitPoint - 0.01; x += 0.01) {
      const y = evaluateFunction(limitFunc, x);
      if (isFinite(y) && y >= yMin && y <= yMax) {
        const sx = toScreenX(x, width, xMin, xMax);
        const sy = toScreenY(y, height, yMin, yMax);
        if (!started) {
          ctx.moveTo(sx, sy);
          started = true;
        } else {
          ctx.lineTo(sx, sy);
        }
      }
    }
    ctx.stroke();
    
    // Right approach
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 4;
    ctx.beginPath();
    started = false;
    for (let x = limitPoint + 0.01; x <= limitPoint + epsilon; x += 0.01) {
      const y = evaluateFunction(limitFunc, x);
      if (isFinite(y) && y >= yMin && y <= yMax) {
        const sx = toScreenX(x, width, xMin, xMax);
        const sy = toScreenY(y, height, yMin, yMax);
        if (!started) {
          ctx.moveTo(sx, sy);
          started = true;
        } else {
          ctx.lineTo(sx, sy);
        }
      }
    }
    ctx.stroke();
    
    // Limit point
    const limitValue = evaluateFunction(limitFunc, limitPoint - 0.001);
    if (isFinite(limitValue) && limitValue >= yMin && limitValue <= yMax) {
      const sx = toScreenX(limitPoint, width, xMin, xMax);
      const sy = toScreenY(limitValue, height, yMin, yMax);
      
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(sx, sy, 8, 0, 2 * Math.PI);
      ctx.fill();
      
      ctx.fillStyle = '#374151';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`lim = ${limitValue.toFixed(3)}`, sx + 15, sy - 10);
    }
    
    // Title
    ctx.fillStyle = '#374151';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Limit as x → ${limitPoint}`, width / 2, 30);
  };

  // Continuity Checker
  const plotContinuity = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const setup = setupCanvas(canvas);
    if (!setup) return;
    const { ctx, width, height } = setup;
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    const xMin = -5, xMax = 5, yMin = -10, yMax = 10;
    
    drawAxes(ctx, width, height, xMin, xMax, yMin, yMax);
    
    // Draw function and detect discontinuities
    const discontinuities = [];
    let prevFinite = false;
    let prevX = xMin;
    
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    
    for (let px = 50; px <= width - 50; px += 1) {
      const x = xMin + ((px - 50) / (width - 100)) * (xMax - xMin);
      const y = evaluateFunction(contFunc, x);
      
      const isCurrentFinite = isFinite(y) && y >= yMin && y <= yMax;
      
      if (!prevFinite && isCurrentFinite && prevX !== xMin) {
        discontinuities.push((prevX + x) / 2);
      }
      
      prevFinite = isCurrentFinite;
      prevX = x;
    }
    
    drawFunction(ctx, contFunc, width, height, xMin, xMax, yMin, yMax, '#3b82f6', 3);
    
    // Mark discontinuities
    discontinuities.slice(0, 5).forEach(x => {
      const sx = toScreenX(x, width, xMin, xMax);
      const sy = toScreenY(0, height, yMin, yMax);
      
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx - 10, sy - 10);
      ctx.lineTo(sx + 10, sy + 10);
      ctx.moveTo(sx - 10, sy + 10);
      ctx.lineTo(sx + 10, sy - 10);
      ctx.stroke();
      
      ctx.fillStyle = '#ef4444';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Discontinuous', sx, sy + 30);
    });
    
    // Title
    ctx.fillStyle = '#374151';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Continuity Checker', width / 2, 30);
  };

  // Derivative Visualizer
  const plotDerivative = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const setup = setupCanvas(canvas);
    if (!setup) return;
    const { ctx, width, height } = setup;
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    const xMin = -5, xMax = 5, yMin = -10, yMax = 10;
    
    drawAxes(ctx, width, height, xMin, xMax, yMin, yMax);
    
    // Main function
    drawFunction(ctx, derivFunc, width, height, xMin, xMax, yMin, yMax, '#3b82f6', 3);
    
    const fx = evaluateFunction(derivFunc, derivPoint);
    const slope = derivative(derivFunc, derivPoint);
    
    if (isFinite(fx) && isFinite(slope)) {
      // Tangent line
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      
      const x1 = derivPoint - 2;
      const x2 = derivPoint + 2;
      const y1 = fx + slope * (x1 - derivPoint);
      const y2 = fx + slope * (x2 - derivPoint);
      
      if (isFinite(y1) && isFinite(y2)) {
        ctx.moveTo(toScreenX(x1, width, xMin, xMax), toScreenY(y1, height, yMin, yMax));
        ctx.lineTo(toScreenX(x2, width, xMin, xMax), toScreenY(y2, height, yMin, yMax));
        ctx.stroke();
      }
      ctx.setLineDash([]);
      
      // Secant line
      if (showSecant) {
        const fx2 = evaluateFunction(derivFunc, derivPoint + secantH);
        if (isFinite(fx2)) {
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(toScreenX(derivPoint, width, xMin, xMax), toScreenY(fx, height, yMin, yMax));
          ctx.lineTo(toScreenX(derivPoint + secantH, width, xMin, xMax), toScreenY(fx2, height, yMin, yMax));
          ctx.stroke();
          
          // Points
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.arc(toScreenX(derivPoint, width, xMin, xMax), toScreenY(fx, height, yMin, yMax), 5, 0, 2 * Math.PI);
          ctx.arc(toScreenX(derivPoint + secantH, width, xMin, xMax), toScreenY(fx2, height, yMin, yMax), 5, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
      
      // Point
      const sx = toScreenX(derivPoint, width, xMin, xMax);
      const sy = toScreenY(fx, height, yMin, yMax);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(sx, sy, 8, 0, 2 * Math.PI);
      ctx.fill();
      
      // Slope label
      ctx.fillStyle = '#374151';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`f'(${derivPoint.toFixed(2)}) = ${slope.toFixed(3)}`, sx + 15, sy - 10);
    }
    
    // Title
    ctx.fillStyle = '#374151';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Derivative Visualizer', width / 2, 30);
  };

  // Integral Visualizer
  const plotIntegral = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const setup = setupCanvas(canvas);
    if (!setup) return;
    const { ctx, width, height } = setup;
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    const xMin = -5, xMax = 5, yMin = -10, yMax = 10;
    
    drawAxes(ctx, width, height, xMin, xMax, yMin, yMax);
    
    // Riemann rectangles
    const dx = (integralB - integralA) / integralN;
    let sum = 0;
    
    ctx.fillStyle = 'rgba(59, 130, 246, 0.3)';
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 1;
    
    for (let i = 0; i < integralN; i++) {
      let xi, yi;
      
      if (integralMethod === 'left') {
        xi = integralA + i * dx;
        yi = evaluateFunction(integralFunc, xi);
        sum += yi * dx;
      } else if (integralMethod === 'right') {
        xi = integralA + (i + 1) * dx;
        yi = evaluateFunction(integralFunc, xi);
        sum += yi * dx;
      } else if (integralMethod === 'midpoint') {
        xi = integralA + (i + 0.5) * dx;
        yi = evaluateFunction(integralFunc, xi);
        sum += yi * dx;
      } else {
        const left = evaluateFunction(integralFunc, integralA + i * dx);
        const right = evaluateFunction(integralFunc, integralA + (i + 1) * dx);
        if (isFinite(left) && isFinite(right)) {
          sum += (left + right) / 2 * dx;
          
          const x1 = toScreenX(integralA + i * dx, width, xMin, xMax);
          const x2 = toScreenX(integralA + (i + 1) * dx, width, xMin, xMax);
          const y1 = toScreenY(left, height, yMin, yMax);
          const y2 = toScreenY(right, height, yMin, yMax);
          const y0 = toScreenY(0, height, yMin, yMax);
          
          ctx.beginPath();
          ctx.moveTo(x1, y0);
          ctx.lineTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x2, y0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        continue;
      }
      
      if (isFinite(yi)) {
        const x1 = toScreenX(integralA + i * dx, width, xMin, xMax);
        const x2 = toScreenX(integralA + (i + 1) * dx, width, xMin, xMax);
        const y = toScreenY(yi, height, yMin, yMax);
        const y0 = toScreenY(0, height, yMin, yMax);
        
        ctx.fillRect(x1, Math.min(y, y0), x2 - x1, Math.abs(y - y0));
        ctx.strokeRect(x1, Math.min(y, y0), x2 - x1, Math.abs(y - y0));
      }
    }
    
    // Function curve
    drawFunction(ctx, integralFunc, width, height, xMin, xMax, yMin, yMax, '#ef4444', 3);
    
    // Area label
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(width / 2 - 80, height - 80, 160, 40);
    ctx.fillStyle = '#374151';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Area ≈ ${sum.toFixed(4)}`, width / 2, height - 55);
    
    // Title
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`Integral Visualizer (${integralMethod})`, width / 2, 30);
  };

  useEffect(() => {
    const renderPlot = () => {
      if (!canvasRef.current) return;
      
      try {
        switch(activeTab) {
          case '2d': plot2D(); break;
          case '3d': plot3D(); break;
          case 'limits': plotLimits(); break;
          case 'continuity': plotContinuity(); break;
          case 'derivative': plotDerivative(); break;
          case 'integral': plotIntegral(); break;
          default: break;
        }
      } catch (error) {
        console.error('Rendering error:', error);
      }
    };

    renderPlot();
  }, [activeTab, func2D, functions2D, func3D, rotate3D, limitFunc, limitPoint, limitAnimation, 
      contFunc, derivFunc, derivPoint, showSecant, secantH, integralFunc, 
      integralA, integralB, integralN, integralMethod]);

  const handle3DMouseDown = (e) => {
    if (activeTab === '3d') {
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handle3DMouseMove = (e) => {
    if (isDragging && activeTab === '3d') {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      setRotate3D({
        x: rotate3D.x + dy * 0.5,
        y: rotate3D.y + dx * 0.5
      });
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handle3DMouseUp = () => {
    setIsDragging(false);
  };

  const addFunction2D = () => {
    if (func2D && !functions2D.includes(func2D)) {
      setFunctions2D([...functions2D, func2D]);
    }
  };

  const removeFunction2D = (func) => {
    setFunctions2D(functions2D.filter(f => f !== func));
  };

  const tabs = [
    { id: '2d', name: '2D Plotter', icon: TrendingUp },
    { id: '3d', name: '3D Plotter', icon: Layers },
    { id: 'limits', name: 'Limits', icon: Activity },
    { id: 'continuity', name: 'Continuity', icon: GitBranch },
    { id: 'derivative', name: 'Derivative', icon: Calculator },
    { id: 'integral', name: 'Integral', icon: BarChart3 }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-80' : 'w-0'} transition-all duration-300 bg-white border-r border-gray-200 overflow-hidden flex flex-col`}>
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">Math Visualizer</h1>
          <p className="text-sm text-gray-600 mt-1">Interactive Calculus Learning</p>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-4">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                  activeTab === tab.id 
                    ? 'bg-blue-50 text-blue-700 font-medium' 
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon size={20} />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-gray-200 text-xs text-gray-500">
          Universal Math Visualizer v1.0
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <h2 className="text-xl font-semibold text-gray-900">
            {tabs.find(t => t.id === activeTab)?.name}
          </h2>
          <div className="w-10"></div>
        </div>

        {/* Controls */}
        <div className="bg-white border-b border-gray-200 p-6">
          {activeTab === '2d' && (
            <div className="space-y-4">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={func2D}
                  onChange={(e) => setFunc2D(e.target.value)}
                  placeholder="e.g., sin(x), x^2, 1/x"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={addFunction2D}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Function
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {functions2D.map(func => (
                  <span key={func} className="px-3 py-1 bg-gray-100 rounded-full text-sm flex items-center space-x-2">
                    <span>{func}</span>
                    <button onClick={() => removeFunction2D(func)} className="text-red-500 hover:text-red-700 font-bold">×</button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {activeTab === '3d' && (
            <div>
              <input
                type="text"
                value={func3D}
                onChange={(e) => setFunc3D(e.target.value)}
                placeholder="e.g., sin(sqrt(x^2 + y^2)), x^2 + y^2"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-sm text-gray-600 mt-2">Drag on the canvas to rotate the 3D view</p>
            </div>
          )}

          {activeTab === 'limits' && (
            <div className="space-y-4">
              <input
                type="text"
                value={limitFunc}
                onChange={(e) => setLimitFunc(e.target.value)}
                placeholder="e.g., (x^2 - 4)/(x - 2)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">Limit Point:</label>
                <input
                  type="number"
                  value={limitPoint}
                  onChange={(e) => setLimitPoint(parseFloat(e.target.value) || 0)}
                  step="0.1"
                  className="px-4 py-2 border border-gray-300 rounded-lg w-24"
                />
                <label className="text-sm font-medium text-gray-700">Animation:</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={limitAnimation}
                  onChange={(e) => setLimitAnimation(parseFloat(e.target.value))}
                  className="flex-1"
                />
              </div>
            </div>
          )}

          {activeTab === 'continuity' && (
            <div>
              <input
                type="text"
                value={contFunc}
                onChange={(e) => setContFunc(e.target.value)}
                placeholder="e.g., 1/(x-2), abs(x)/x"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          )}

          {activeTab === 'derivative' && (
            <div className="space-y-4">
              <input
                type="text"
                value={derivFunc}
                onChange={(e) => setDerivFunc(e.target.value)}
                placeholder="e.g., x^2, sin(x)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">Point x:</label>
                <input
                  type="range"
                  min="-5"
                  max="5"
                  step="0.1"
                  value={derivPoint}
                  onChange={(e) => setDerivPoint(parseFloat(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm font-mono bg-gray-100 px-3 py-1 rounded">{derivPoint.toFixed(2)}</span>
              </div>
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={showSecant}
                    onChange={(e) => setShowSecant(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">Show Secant</span>
                </label>
                {showSecant && (
                  <>
                    <label className="text-sm font-medium text-gray-700">h:</label>
                    <input
                      type="range"
                      min="0.1"
                      max="2"
                      step="0.1"
                      value={secantH}
                      onChange={(e) => setSecantH(parseFloat(e.target.value))}
                      className="flex-1"
                    />
                    <span className="text-sm font-mono bg-gray-100 px-3 py-1 rounded">{secantH.toFixed(1)}</span>
                  </>
                )}
              </div>
            </div>
          )}

          {activeTab === 'integral' && (
            <div className="space-y-4">
              <input
                type="text"
                value={integralFunc}
                onChange={(e) => setIntegralFunc(e.target.value)}
                placeholder="e.g., x^2, sin(x)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">Lower Bound (a):</label>
                  <input
                    type="number"
                    value={integralA}
                    onChange={(e) => setIntegralA(parseFloat(e.target.value) || 0)}
                    step="0.5"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">Upper Bound (b):</label>
                  <input
                    type="number"
                    value={integralB}
                    onChange={(e) => setIntegralB(parseFloat(e.target.value) || 0)}
                    step="0.5"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">Partitions (n):</label>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={integralN}
                  onChange={(e) => setIntegralN(parseInt(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm font-mono bg-gray-100 px-3 py-1 rounded">{integralN}</span>
              </div>
              <div className="flex space-x-2">
                {['left', 'right', 'midpoint', 'trapezoidal'].map(method => (
                  <button
                    key={method}
                    onClick={() => setIntegralMethod(method)}
                    className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                      integralMethod === method
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Canvas Area */}
        <div className="flex-1 p-6 overflow-auto">
          <canvas
            ref={canvasRef}
            onMouseDown={handle3DMouseDown}
            onMouseMove={handle3DMouseMove}
            onMouseUp={handle3DMouseUp}
            onMouseLeave={handle3DMouseUp}
            className="w-full h-full bg-white rounded-lg shadow-sm"
            style={{ cursor: activeTab === '3d' && isDragging ? 'grabbing' : activeTab === '3d' ? 'grab' : 'default' }}
          />
        </div>
      </div>
    </div>
  );
};

export default MathVisualizer;