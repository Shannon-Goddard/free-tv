const R = 3958.8;
const toRad = d => d * Math.PI / 180;

export function analyzeStation(userLat, userLng, s) {
  const dLat = toRad(s.lat - userLat);
  const dLng = toRad(s.lng - userLng);
  const a = Math.sin(dLat/2)**2 +
    Math.cos(toRad(userLat)) * Math.cos(toRad(s.lat)) * Math.sin(dLng/2)**2;
  const distanceMiles = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  const y = Math.sin(dLng) * Math.cos(toRad(s.lat));
  const x = Math.cos(toRad(userLat)) * Math.sin(toRad(s.lat))
          - Math.sin(toRad(userLat)) * Math.cos(toRad(s.lat)) * Math.cos(dLng);
  const bearing = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;

  // TVFool-style effective range heuristic using ERP + HAAT
  const erp  = Math.max(s.erp  || 1,  1);
  const haat = Math.max(s.haat || 30, 30);
  const effectiveRange = 35 * Math.pow(erp / 50, 0.25) * Math.pow(haat / 300, 0.35);
  const ratio = distanceMiles / effectiveRange;

  const strength =
    ratio <= 0.65 ? 'strong' :
    ratio <= 1.05 ? 'moderate' :
    ratio <= 1.45 ? 'weak' : 'out_of_range';

  return {
    ...s,
    distanceMiles: +distanceMiles.toFixed(1),
    bearing: Math.round(bearing),
    strength,
  };
}

export function bearingLabel(deg) {
  return ['N','NE','E','SE','S','SW','W','NW'][Math.round(deg / 45) % 8];
}

export function antennaRecommendation(stations) {
  const majors = stations.filter(s => s.net && s.strength !== 'out_of_range');
  if (!majors.length) return null;
  const maxDist = Math.max(...majors.map(s => s.distanceMiles));
  if (maxDist <= 35) return {
    type: 'indoor',
    name: 'Channel Master FLATenna',
    desc: 'Indoor flat antenna — covers most homes within 35 miles.',
    url:  'https://link.amazon/B0d2J9fSw',
    price: '$35',
  };
  if (maxDist <= 60) return {
    type: 'outdoor',
    name: 'GE Outdoor HD Antenna',
    desc: 'Attic or outdoor — 70+ mile range, J-mount included.',
    url:  'https://link.amazon/B09nDeM1z',
    price: '$39',
  };
  return {
    type: 'outdoor-pro',
    name: 'Antennas Direct ClearStream MAX-XR',
    desc: 'Long-range outdoor system — UHF/VHF, amplifier, 3-way splitter.',
    url:  'https://link.amazon/B0hKVbXUe',
    price: '$120',
  };
}
