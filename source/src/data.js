const catalog = `H 氫 Hydrogen 1.0080
He 氦 Helium 4.0026
Li 鋰 Lithium 6.94
Be 鈹 Beryllium 9.0122
B 硼 Boron 10.81
C 碳 Carbon 12.011
N 氮 Nitrogen 14.007
O 氧 Oxygen 15.999
F 氟 Fluorine 18.998
Ne 氖 Neon 20.180
Na 鈉 Sodium 22.990
Mg 鎂 Magnesium 24.305
Al 鋁 Aluminium 26.982
Si 矽 Silicon 28.085
P 磷 Phosphorus 30.974
S 硫 Sulfur 32.06
Cl 氯 Chlorine 35.45
Ar 氬 Argon 39.95
K 鉀 Potassium 39.098
Ca 鈣 Calcium 40.078
Sc 鈧 Scandium 44.956
Ti 鈦 Titanium 47.867
V 釩 Vanadium 50.942
Cr 鉻 Chromium 51.996
Mn 錳 Manganese 54.938
Fe 鐵 Iron 55.845
Co 鈷 Cobalt 58.933
Ni 鎳 Nickel 58.693
Cu 銅 Copper 63.546
Zn 鋅 Zinc 65.38
Ga 鎵 Gallium 69.723
Ge 鍺 Germanium 72.630
As 砷 Arsenic 74.922
Se 硒 Selenium 78.971
Br 溴 Bromine 79.904
Kr 氪 Krypton 83.798
Rb 銣 Rubidium 85.468
Sr 鍶 Strontium 87.62
Y 釔 Yttrium 88.906
Zr 鋯 Zirconium 91.222
Nb 鈮 Niobium 92.906
Mo 鉬 Molybdenum 95.95
Tc 鎝 Technetium —
Ru 釕 Ruthenium 101.07
Rh 銠 Rhodium 102.91
Pd 鈀 Palladium 106.42
Ag 銀 Silver 107.87
Cd 鎘 Cadmium 112.41
In 銦 Indium 114.82
Sn 錫 Tin 118.71
Sb 銻 Antimony 121.76
Te 碲 Tellurium 127.60
I 碘 Iodine 126.90
Xe 氙 Xenon 131.29
Cs 銫 Caesium 132.91
Ba 鋇 Barium 137.33
La 鑭 Lanthanum 138.91
Ce 鈰 Cerium 140.12
Pr 鐠 Praseodymium 140.91
Nd 釹 Neodymium 144.24
Pm 鉕 Promethium —
Sm 釤 Samarium 150.36
Eu 銪 Europium 151.96
Gd 釓 Gadolinium 157.25
Tb 鋱 Terbium 158.93
Dy 鏑 Dysprosium 162.50
Ho 鈥 Holmium 164.93
Er 鉺 Erbium 167.26
Tm 銩 Thulium 168.93
Yb 鐿 Ytterbium 173.05
Lu 鎦 Lutetium 174.97
Hf 鉿 Hafnium 178.49
Ta 鉭 Tantalum 180.95
W 鎢 Tungsten 183.84
Re 錸 Rhenium 186.21
Os 鋨 Osmium 190.23
Ir 銥 Iridium 192.22
Pt 鉑 Platinum 195.08
Au 金 Gold 196.97
Hg 汞 Mercury 200.59
Tl 鉈 Thallium 204.38
Pb 鉛 Lead 207.2
Bi 鉍 Bismuth 208.98
Po 釙 Polonium —
At 砈 Astatine —
Rn 氡 Radon —
Fr 鍅 Francium —
Ra 鐳 Radium —
Ac 錒 Actinium —
Th 釷 Thorium 232.04
Pa 鏷 Protactinium 231.04
U 鈾 Uranium 238.03
Np 錼 Neptunium —
Pu 鈽 Plutonium —
Am 鋂 Americium —
Cm 鋦 Curium —
Bk 鉳 Berkelium —
Cf 鉲 Californium —
Es 鑀 Einsteinium —
Fm 鐨 Fermium —
Md 鍆 Mendelevium —
No 鍩 Nobelium —
Lr 鐒 Lawrencium —
Rf 鑪 Rutherfordium —
Db 𨧀 Dubnium —
Sg 𨭎 Seaborgium —
Bh 𨨏 Bohrium —
Hs 𨭆 Hassium —
Mt 䥑 Meitnerium —
Ds 鐽 Darmstadtium —
Rg 錀 Roentgenium —
Cn 鎶 Copernicium —
Nh 鉨 Nihonium —
Fl 鈇 Flerovium —
Mc 鏌 Moscovium —
Lv 鉝 Livermorium —
Ts 鿬 Tennessine —
Og 鿫 Oganesson —`;

export const families = {
  alkali: { label: '鹼金屬', fill: '#f6dfea', ink: '#8d3f73', color: '#d380b4' },
  alkaline: { label: '鹼土金屬', fill: '#fbe6d9', ink: '#8b5232', color: '#e69c73' },
  transition: { label: '過渡金屬', fill: '#eee7fb', ink: '#624690', color: '#a889d3' },
  post: { label: '後過渡金屬', fill: '#e7e9fa', ink: '#4d5792', color: '#8a96d7' },
  metalloid: { label: '類金屬', fill: '#f9eed1', ink: '#765a22', color: '#d7ac4f' },
  nonmetal: { label: '其他非金屬', fill: '#d9f2e8', ink: '#235f4f', color: '#54b797' },
  halogen: { label: '鹵素', fill: '#d9eef9', ink: '#2b6383', color: '#65aed3' },
  noble: { label: '惰性氣體', fill: '#e7e1fb', ink: '#5a4695', color: '#9e85d9' },
  lanthanide: { label: '鑭系', fill: '#f5e4f5', ink: '#824f88', color: '#c68ac6' },
  actinide: { label: '錒系', fill: '#fae4db', ink: '#914e40', color: '#dc8e7f' },
};

const positions = [
  [1, 18],
  [1, 2, 13, 14, 15, 16, 17, 18],
  [1, 2, 13, 14, 15, 16, 17, 18],
  Array.from({ length: 18 }, (_, i) => i + 1),
  Array.from({ length: 18 }, (_, i) => i + 1),
  [1, 2, ...Array(15).fill(null), ...Array.from({ length: 15 }, (_, i) => i + 4)],
  [1, 2, ...Array(15).fill(null), ...Array.from({ length: 15 }, (_, i) => i + 4)],
].flatMap((groups, i) => groups.map((group) => ({ group, period: i + 1 })));

function familyFor(z, group, period) {
  if (group === null) return period === 6 ? 'lanthanide' : 'actinide';
  if (group === 18) return 'noble';
  if (group === 17) return 'halogen';
  if (group === 1 && z !== 1) return 'alkali';
  if (group === 2) return 'alkaline';
  if (group <= 12 && z !== 1) return 'transition';
  if ([5, 14, 32, 33, 51, 52].includes(z)) return 'metalloid';
  if ([1, 6, 7, 8, 15, 16, 34].includes(z)) return 'nonmetal';
  return 'post';
}

const notes = {
  H: '氫是原子序最小的元素。兩個氫原子能結合成氫分子（H₂）。',
  He: '氦屬於惰性氣體。液態氦可用於冷卻某些超導磁體。',
  C: '石墨和鑽石都由碳原子組成，原子的排列方式使它們呈現不同性質。',
  N: '氮氣（N₂）約占乾燥空氣體積的 78%，也是工業製造氨的原料。',
  O: '氧氣（O₂）約占乾燥空氣體積的 21%，參與多數生物的呼吸作用。',
  Ne: '電流通過低壓氖氣時會發出橘紅色光，常見於霓虹招牌。',
  Na: '鈉離子和氯離子構成氯化鈉，也就是食鹽的主要成分。',
  Si: '矽是常見的半導體材料，廣泛用於電子晶片與太陽能電池。',
  Cl: '次氯酸等含氯化合物常用於水的消毒。',
  Ca: '鈣是骨骼與牙齒中礦物質的重要組成元素。',
  Fe: '鐵是鋼的主要組成元素，也存在於運送氧氣的血紅素中。',
  Cu: '銅容易導電、延展性佳，常用在電線與電路。',
  Br: '在常溫常壓下，溴的單質是紅棕色液體。',
  Ag: '銀具有很高的導電率，可用於電子設備的電接點。',
  Au: '金的延展性高，也不易氧化，常見於珠寶與電子接點。',
  Hg: '在常溫常壓下，汞的單質是液態金屬。',
  U: '鈾是具放射性的錒系元素，在自然界中存在多種同位素。',
  Og: '鿫是原子序 118 的人工合成元素，目前只有極少數原子曾在實驗中被確認。',
};

export const elements = catalog.split('\n').map((row, index) => {
  const [symbol, name, english, mass] = row.split(' ');
  const z = index + 1;
  const { group, period } = positions[index];
  const family = familyFor(z, group, period);
  const seriesStart = period === 6 ? 57 : 89;
  return {
    z,
    symbol,
    name,
    english,
    mass,
    group,
    period,
    family,
    column: group ?? z - seriesStart + 3,
    row: group === null ? period + 3 : period,
    note:
      notes[symbol] ??
      `${name}在週期表中位於第 ${period} 週期${group ? `、第 ${group} 族` : `的${families[family].label}元素列`}，中性原子有 ${z} 個電子。`,
  };
});
