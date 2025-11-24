// src/utils/math.js

// Safe math evaluation
export const evaluateFunction = (expr, x, y = null) => {
    try {
      const xVal = x;
      const yVal = y;
      let processed = expr
        .replace(/\^/g, '**')
        .replace(/sin/g, 'Math.sin')
        .replace(/cos/g, 'Math.cos')
        .replace(/tan/g, 'Math.tan')
        .replace(/sqrt/g, 'Math.sqrt')
        .replace(/abs/g, 'Math.abs')
        .replace(/log/g, 'Math.log')
        .replace(/exp/g, 'Math.exp')
        .replace(/pi/g, 'Math.PI')
        .replace(/e(?![a-z])/g, 'Math.E');
      
      // Create a safe function scope
      const result = Function('x', 'y', `'use strict'; return (${processed})`)(xVal, yVal);
      return result;
    } catch (e) {
      return NaN;
    }
  };
  
  // Numerical derivative
  export const derivative = (f, x, h = 0.0001) => {
    const fxPlusH = evaluateFunction(f, x + h);
    const fxMinusH = evaluateFunction(f, x - h);
    return (fxPlusH - fxMinusH) / (2 * h);
  };