// rulesEngine.js
// Automatic rule evaluator for Smart Rack Monitoring
// Uses combined rules from your uploaded docs. See: Combined exhaustive rule set & rules set PDF.
// Sources: Combined exhaustive rule set version 1.docx, rules set version 1 summary as table.pdf
// :contentReference[oaicite:4]{index=4} :contentReference[oaicite:5]{index=5}

const LEVEL = { OK: 'OK', WARNING: 'WARNING', ALERT: 'ALERT', CRITICAL: 'CRITICAL', FIRE: 'FIRE' };

// Single-sensor thresholds (mastered from Combined doc)
function evaluateTemperature(t) {
  if (t < 35) return { sensor: 'temperature', level: LEVEL.OK, action: 'Fan OFF' };
  if (t >= 35 && t <= 45) return { sensor: 'temperature', level: LEVEL.WARNING, action: 'Fan ON + SMS Medium' };
  if (t > 45) return { sensor: 'temperature', level: LEVEL.CRITICAL, action: 'Fan ON + SMS High + Dashboard Critical' };
}

function evaluateHumidity(h) {
  if (h < 30) return { sensor: 'humidity', level: LEVEL.WARNING, action: 'SMS Low Humidity' };
  if (h >= 30 && h <= 60) return { sensor: 'humidity', level: LEVEL.OK, action: 'Normal' };
  if (h > 60) return { sensor: 'humidity', level: LEVEL.ALERT, action: 'SMS High Humidity' };
}

function evaluateVibration(v) {
  if (v <= 3) return { sensor: 'vibration', level: LEVEL.OK, action: 'Normal' };
  if (v > 3 && v <= 7) return { sensor: 'vibration', level: LEVEL.WARNING, action: 'Dashboard Vibration Warning / SMS' };
  if (v > 7) return { sensor: 'vibration', level: LEVEL.CRITICAL, action: 'SMS + Dashboard Critical Alert' };
}

function evaluateNoise(n) {
  if (n <= 70) return { sensor: 'noise', level: LEVEL.OK, action: 'Normal' };
  if (n > 70 && n <= 90) return { sensor: 'noise', level: LEVEL.WARNING, action: 'Dashboard Noise Warning / SMS' };
  if (n > 90) return { sensor: 'noise', level: LEVEL.CRITICAL, action: 'SMS + Dashboard Critical Alert' };
}

function evaluateSmoke(s) {
  // smoke: "None", "Trace", "Dense" in mock data
  if (!s || s === 'None') return { sensor: 'smoke', level: LEVEL.OK, action: 'No Action' };
  if (s === 'Trace') return { sensor: 'smoke', level: LEVEL.WARNING, action: 'Dashboard Warning' };
  if (s === 'Dense' || s === 'Detected') return { sensor: 'smoke', level: LEVEL.FIRE, action: 'FIRE ALERT + SMS + Dashboard Critical' };
}

function evaluatePower(voltage, current) {
  // Using ranges from earlier pdf + combined doc: treat voltage out of 180-250 as problem, current >4 critical
  const v = voltage;
  const c = current;
  if ((v >= 180 && v <= 250) && c < 2) return { sensor: 'power', level: LEVEL.OK, action: 'Normal' };
  if ((v >= 200 && v <= 210) || (c >= 2 && c <= 4)) return { sensor: 'power', level: LEVEL.WARNING, action: 'Dashboard Load/Voltage Warning' };
  if (v < 180 || v > 250 || c > 4) return { sensor: 'power', level: LEVEL.CRITICAL, action: 'SMS Critical Voltage/Overload Alert' };
  // fallback
  return { sensor: 'power', level: LEVEL.WARNING, action: 'Power anomaly' };
}

// helper to pick worst level
const levelPriority = [LEVEL.OK, LEVEL.WARNING, LEVEL.ALERT, LEVEL.CRITICAL, LEVEL.FIRE];
function worstLevel(a,b){
  return (levelPriority.indexOf(a) > levelPriority.indexOf(b)) ? a : b;
}

// Evaluate 2-sensor combos (based on Combined doc list)
function evaluateTwoSensor(dt, s1, s2, results){
  const r1 = results[s1];
  const r2 = results[s2];
  // T + H: High T + High H => Fan ON + SMS High Risk
  if (s1==='temperature' && s2==='humidity' || s1==='humidity' && s2==='temperature'){
    if (dt.temperature > 45 && dt.humidity > 60) return {combo:'T+H', level: LEVEL.CRITICAL, action:'Fan ON + SMS High Risk'};
    if (dt.temperature >=35 && dt.humidity > 60) return {combo:'T+H', level: LEVEL.ALERT, action:'Fan ON + SMS Medium Risk'};
  }
  // T + V
  if ((s1==='temperature' && s2==='vibration') || (s1==='vibration' && s2==='temperature')){
    if (dt.temperature > 45 && dt.vibration > 7) return {combo:'T+V', level: LEVEL.CRITICAL, action:'Fan ON + SMS Critical'};
  }
  // T + N
  if ((s1==='temperature' && s2==='noise') || (s1==='noise' && s2==='temperature')){
    if (dt.temperature > 45 && dt.noise > 90) return {combo:'T+N', level: LEVEL.CRITICAL, action:'Fan ON + SMS Critical'};
  }
  // T + S
  if ((s1==='temperature' && s2==='smoke') || (s1==='smoke' && s2==='temperature')){
    if (dt.smoke && dt.smoke !== 'None') return {combo:'T+S', level: LEVEL.FIRE, action:'FIRE ALERT'};
  }
  // T + P
  if ((s1==='temperature' && s2==='power') || (s1==='power' && s2==='temperature')){
    if (dt.temperature > 45 && (dt.voltage < 180 || dt.voltage > 250 || dt.current > 4)) return {combo:'T+P', level: LEVEL.CRITICAL, action:'Fan ON + SMS Danger'};
  }
  // H + V
  if ((s1==='humidity' && s2==='vibration') || (s1==='vibration' && s2==='humidity')){
    if (dt.humidity > 60 && dt.vibration > 7) return {combo:'H+V', level: LEVEL.ALERT, action:'SMS'};
  }
  // H + N
  if ((s1==='humidity' && s2==='noise') || (s1==='noise' && s2==='humidity')){
    if (dt.humidity > 60 && dt.noise > 90) return {combo:'H+N', level: LEVEL.ALERT, action:'SMS'};
  }
  // H + S
  if ((s1==='humidity' && s2==='smoke') || (s1==='smoke' && s2==='humidity')){
    if (dt.smoke && dt.smoke !== 'None') return {combo:'H+S', level: LEVEL.FIRE, action:'FIRE ALERT'};
  }
  // H + P
  if ((s1==='humidity' && s2==='power') || (s1==='power' && s2==='humidity')){
    if (dt.humidity > 60 && (dt.voltage < 180 || dt.voltage > 250)) return {combo:'H+P', level: LEVEL.ALERT, action:'SMS Short-Circuit Risk'};
  }
  // V + N
  if ((s1==='vibration' && s2==='noise') || (s1==='noise' && s2==='vibration')){
    if (dt.vibration > 7 && dt.noise > 90) return {combo:'V+N', level: LEVEL.ALERT, action:'SMS'};
  }
  // V + S
  if ((s1==='vibration' && s2==='smoke') || (s1==='smoke' && s2==='vibration')){
    if (dt.smoke && dt.smoke !== 'None' && dt.vibration > 7) return {combo:'V+S', level: LEVEL.FIRE, action:'FIRE ALERT'};
  }
  // V + P
  if ((s1==='vibration' && s2==='power') || (s1==='power' && s2==='vibration')){
    if (dt.vibration > 7 && (dt.voltage < 180 || dt.voltage > 250)) return {combo:'V+P', level: LEVEL.ALERT, action:'SMS'};
  }
  // N + S
  if ((s1==='noise' && s2==='smoke') || (s1==='smoke' && s2==='noise')){
    if (dt.smoke && dt.smoke !== 'None' && dt.noise > 90) return {combo:'N+S', level: LEVEL.FIRE, action:'FIRE ALERT'};
  }
  // N + P
  if ((s1==='noise' && s2==='power') || (s1==='power' && s2==='noise')){
    if (dt.noise > 90 && (dt.voltage < 180 || dt.voltage > 250)) return {combo:'N+P', level: LEVEL.ALERT, action:'SMS'};
  }
  // S + P
  if ((s1==='smoke' && s2==='power') || (s1==='power' && s2==='smoke')){
    if (dt.smoke && dt.smoke !== 'None' && (dt.voltage < 180 || dt.voltage > 250)) return {combo:'S+P', level: LEVEL.FIRE, action:'FIRE + OVERLOAD ALERT'};
  }
  return null;
}

// evaluate three+ sensor combos (simplified: check "all high" and smoke cases per combined doc)
function evaluateHigherCombos(dt) {
  const res = [];
  // All-high check for T+H+V combinations etc.
  const tHigh = dt.temperature > 45;
  const hHigh = dt.humidity > 60;
  const vHigh = dt.vibration > 7;
  const nHigh = dt.noise > 90;
  const pBad = (dt.voltage < 180 || dt.voltage > 250 || dt.current > 4);
  const smoke = dt.smoke && dt.smoke !== 'None';

  // sample T+H+V
  if (tHigh && hHigh && vHigh) res.push({combo:'T+H+V', level: LEVEL.CRITICAL, action:'Critical SMS + Dashboard'});
  if (tHigh && hHigh && nHigh) res.push({combo:'T+H+N', level: LEVEL.CRITICAL, action:'Critical SMS'});
  if ( (tHigh || hHigh || vHigh || nHigh) && smoke ) res.push({combo:'*+S', level: LEVEL.FIRE, action:'FIRE ALERT'});
  if (tHigh && hHigh && pBad) res.push({combo:'T+H+P', level: LEVEL.ALERT, action:'Overheat + Overload Warning'});
  // many other combos in doc -> generalized checks:
  if ( (tHigh && vHigh && nHigh) || (hHigh && vHigh && nHigh) ) res.push({combo:'All-High-3', level: LEVEL.CRITICAL, action:'Critical'});
  if ( (vHigh && nHigh && pBad) ) res.push({combo:'V+N+P', level: LEVEL.CRITICAL, action:'Critical'});
  // 4-sensor critical pattern
  if ( (tHigh && hHigh && vHigh && smoke) || (tHigh && nHigh && pBad && smoke) || (hHigh && vHigh && pBad && smoke) ) {
    res.push({combo:'4-sensor-critical', level: LEVEL.FIRE, action:'FIRE ALERT + Dashboard Critical'});
  }
  // 5-sensor master rule
  if (tHigh && hHigh && vHigh && nHigh && smoke && pBad) {
    res.push({combo:'MASTER-5', level: LEVEL.FIRE, action:'Immediate Critical Alert + SMS to All + Dashboard RED'});
  }
  return res;
}

export function evaluateRules(dataPoint) {
  const dt = dataPoint;
  const single = {};
  const actions = [];
  // single sensor evals
  single.temperature = evaluateTemperature(dt.temperature);
  single.humidity = evaluateHumidity(dt.humidity);
  single.vibration = evaluateVibration(dt.vibration);
  single.noise = evaluateNoise(dt.noise);
  single.smoke = evaluateSmoke(dt.smoke);
  single.power = evaluatePower(dt.voltage, dt.current);
  // collect single actions
  Object.values(single).forEach(r => {
    if (r && r.level && r.level !== LEVEL.OK) actions.push({type:'single', ...r});
  });

  // two-sensor combos (iterate through pairs)
  const sensors = ['temperature','humidity','vibration','noise','smoke','power'];
  for (let i=0;i<sensors.length;i++){
    for (let j=i+1;j<sensors.length;j++){
      const combo = evaluateTwoSensor(dt, sensors[i], sensors[j], single);
      if (combo) actions.push({type:'double', ...combo});
    }
  }

  // three+ sensor combos
  const higher = evaluateHigherCombos(dt);
  higher.forEach(h => actions.push({type:'multi', ...h}));

  // determine overall level
  let overall = LEVEL.OK;
  actions.forEach(a => { overall = worstLevel(overall, a.level); });

  return {
    timestamp: dt.timestamp,
    data: dt,
    single,
    actions,
    overall
  };
}
