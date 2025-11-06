// calibration/applyCalibration.js
// Usage: const y = applyCalibration('PF', surveyRaw, config); // returns calibrated value
export function applyCalibration(domain, surveyRaw, config, method) {
  const dom = config[domain];
  if (!dom) return surveyRaw;
  const preferred = method || dom.apply?.preferred || 'linear';
  if (preferred === 'linear') {
    const a = dom.linear.a, b = dom.linear.b || 1;
    return (surveyRaw - a) / b;
  } else if (preferred === 'bias_only') {
    const bias = dom.bias_only.bias || 0;
    return surveyRaw - bias;
  }
  return surveyRaw;
}
