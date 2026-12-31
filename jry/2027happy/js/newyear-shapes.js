(function (global) {
  const FW = global.FW;
  const COLOR = FW.COLOR;

  function buildShows(big) {
    const shows = [];
    const span = big ? 0.88 : 0.62;
    const digStep = big ? 3 : 4;
    const cnStep = big ? 3 : 5;
    const haloDig = big ? 1.06 : 0.92;
    const haloCn = big ? 1.08 : 0.98;
    const countDig = big ? 108 : 72;
    const countCn = big ? 120 : 84;

    const s2026 = FW.shapeFromText('2026', {
      fontSize: 112,
      step: digStep,
      span: span,
      weight: 900,
      font: '"Arial Black","Impact","Microsoft YaHei",sans-serif',
      palette: [COLOR.Gold, COLOR.White, COLOR.Gold, COLOR.Blue]
    });
    FW.addCrackleHalo(s2026, { radius: haloDig, count: countDig, colors: [COLOR.Blue, COLOR.Gold, COLOR.Purple] });
    shows.push({
      id: '2026',
      name: '2026',
      shape: s2026,
      spread: 385,
      life: 1500,
      comet: COLOR.Gold
    });

    const sKuainian = FW.shapeFromText('跨年快乐', {
      fontSize: 96,
      step: cnStep,
      span: span,
      weight: 900,
      palette: [COLOR.Gold, COLOR.Gold, COLOR.Gold, COLOR.Red]
    });
    FW.addCrackleHalo(sKuainian, { radius: haloCn, count: countCn, colors: [COLOR.Red, COLOR.Gold, COLOR.Purple, COLOR.Gold] });
    shows.push({
      id: 'kuainian',
      name: '跨年快乐',
      shape: sKuainian,
      spread: 400,
      life: 1550,
      comet: COLOR.Red
    });

    const s2027 = FW.shapeFromText('2027', {
      fontSize: 112,
      step: digStep,
      span: span,
      weight: 900,
      font: '"Arial Black","Impact","Microsoft YaHei",sans-serif',
      palette: [COLOR.Gold, COLOR.White, COLOR.Gold, COLOR.Red]
    });
    FW.addCrackleHalo(s2027, { radius: haloDig, count: countDig, colors: [COLOR.Red, COLOR.Gold, COLOR.Purple] });
    shows.push({
      id: '2027',
      name: '2027',
      shape: s2027,
      spread: 390,
      life: 1550,
      comet: COLOR.Gold
    });

    const sXinnian = FW.shapeFromText('新年快乐', {
      fontSize: 96,
      step: cnStep,
      span: span,
      weight: 900,
      palette: [COLOR.Red, COLOR.Gold, COLOR.Gold, COLOR.Gold, COLOR.White]
    });
    FW.addCrackleHalo(sXinnian, { radius: haloCn, count: countCn, colors: [COLOR.Red, COLOR.Gold, COLOR.Purple, COLOR.Gold] });
    shows.push({
      id: 'xinnian',
      name: '新年快乐',
      shape: sXinnian,
      spread: 400,
      life: 1550,
      comet: COLOR.Red
    });

    return shows;
  }

  global.NEWYEAR_SHOWS = buildShows(false);
  global.NEWYEAR_SHOWS_DEMO = buildShows(true);
})(typeof window !== 'undefined' ? window : this);
