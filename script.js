const form = document.getElementById("relativity-form");
const speedInput = document.getElementById("speed");
const yearsInput = document.getElementById("years");

const speedError = document.getElementById("speed-error");
const yearsError = document.getElementById("years-error");

const resultGrid = document.getElementById("result-grid");
const resultPlaceholder = document.getElementById("result-placeholder");
const earthTimeOutput = document.getElementById("earth-time");
const shipTimeOutput = document.getElementById("ship-time");
const timeDifferenceOutput = document.getElementById("time-difference");
const gammaOutput = document.getElementById("gamma-value");
const chartCanvas = document.getElementById("time-chart");
const chartSummary = document.getElementById("chart-summary");

function clearErrors() {
  speedError.textContent = "";
  yearsError.textContent = "";
}

function formatYears(value) {
  return `${new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6
  }).format(value)} years`;
}

function validateInputs(speedPercent, shipYears) {
  let valid = true;

  if (!Number.isFinite(speedPercent) || speedPercent < 0 || speedPercent >= 100) {
    speedError.textContent = "Enter a valid speed from 0 up to (but not including) 100.";
    valid = false;
  }

  if (!Number.isFinite(shipYears) || shipYears < 0) {
    yearsError.textContent = "Enter a valid non-negative number of years.";
    valid = false;
  }

  return valid;
}

function calculateTimeDilation(speedPercent, shipYears) {
  const beta = speedPercent / 100;
  const gamma = 1 / Math.sqrt(1 - beta * beta);

  const earthYears = shipYears * gamma;
  const difference = earthYears - shipYears;

  return { gamma, earthYears, shipYears, difference };
}

function showResults({ gamma, earthYears, shipYears, difference }) {
  earthTimeOutput.textContent = formatYears(earthYears);
  shipTimeOutput.textContent = formatYears(shipYears);
  timeDifferenceOutput.textContent = formatYears(difference);
  gammaOutput.textContent = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 4,
    maximumFractionDigits: 6
  }).format(gamma);

  resultGrid.hidden = false;
  resultPlaceholder.hidden = true;
}

function formatNumber(value, maxFractionDigits = 3) {
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFractionDigits
  }).format(value);
}

function getChartShipYears() {
  const parsed = Number(yearsInput.value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 10;
  }

  return parsed;
}

function getChartData(shipYears) {
  const points = [];

  for (let speed = 0; speed <= 99.5; speed += 0.5) {
    const { earthYears } = calculateTimeDilation(speed, shipYears);
    points.push({ speed, earthYears });
  }

  for (const speed of [99.6, 99.7, 99.8, 99.9]) {
    const { earthYears } = calculateTimeDilation(speed, shipYears);
    points.push({ speed, earthYears });
  }

  return points;
}

function drawChart(shipYears, highlightedSpeedPercent = null) {
  if (!(chartCanvas instanceof HTMLCanvasElement)) {
    return;
  }

  const displayWidth = Math.max(280, chartCanvas.clientWidth || 320);
  const displayHeight = Math.round(displayWidth * 0.56);
  const dpr = window.devicePixelRatio || 1;

  chartCanvas.width = Math.round(displayWidth * dpr);
  chartCanvas.height = Math.round(displayHeight * dpr);
  chartCanvas.style.height = `${displayHeight}px`;

  const ctx = chartCanvas.getContext("2d");
  if (!ctx) {
    return;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, displayWidth, displayHeight);

  const data = getChartData(shipYears);
  const maxY = Math.max(...data.map((point) => point.earthYears), shipYears, 1);

  const margin = { top: 20, right: 18, bottom: 45, left: 56 };
  const plotWidth = displayWidth - margin.left - margin.right;
  const plotHeight = displayHeight - margin.top - margin.bottom;

  const xToPx = (speed) => margin.left + (speed / 100) * plotWidth;
  const yToPx = (value) => margin.top + (1 - value / maxY) * plotHeight;

  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 5; i += 1) {
    const yValue = (maxY / 5) * i;
    const y = yToPx(yValue);
    ctx.beginPath();
    ctx.moveTo(margin.left, y);
    ctx.lineTo(displayWidth - margin.right, y);
    ctx.stroke();
  }

  for (const tick of [0, 20, 40, 60, 80, 100]) {
    const x = xToPx(tick);
    ctx.beginPath();
    ctx.moveTo(x, margin.top);
    ctx.lineTo(x, displayHeight - margin.bottom);
    ctx.stroke();
  }

  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(margin.left, margin.top);
  ctx.lineTo(margin.left, displayHeight - margin.bottom);
  ctx.lineTo(displayWidth - margin.right, displayHeight - margin.bottom);
  ctx.stroke();

  ctx.beginPath();
  data.forEach((point, index) => {
    const x = xToPx(point.speed);
    const y = yToPx(point.earthYears);

    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.lineWidth = 2.3;
  ctx.strokeStyle = "#0f766e";
  ctx.stroke();

  if (Number.isFinite(highlightedSpeedPercent) && highlightedSpeedPercent >= 0 && highlightedSpeedPercent < 100) {
    const clampedSpeed = Math.min(99.9, Math.max(0, highlightedSpeedPercent));
    const { earthYears } = calculateTimeDilation(clampedSpeed, shipYears);
    const x = xToPx(clampedSpeed);
    const y = yToPx(earthYears);

    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#b91c1c";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, displayHeight - margin.bottom);
    ctx.strokeStyle = "rgba(185, 28, 28, 0.4)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  ctx.fillStyle = "#334155";
  ctx.font = "12px Space Grotesk, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  for (const tick of [0, 20, 40, 60, 80, 100]) {
    const x = xToPx(tick);
    ctx.fillText(`${tick}`, x, displayHeight - margin.bottom + 18);
  }

  ctx.textAlign = "right";
  for (let i = 0; i <= 5; i += 1) {
    const yValue = (maxY / 5) * i;
    const y = yToPx(yValue);
    ctx.fillText(formatNumber(yValue, 2), margin.left - 8, y + 4);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "600 12px Space Grotesk, Segoe UI, sans-serif";
  ctx.fillText("Speed (% of c)", margin.left + plotWidth / 2, displayHeight - 8);

  ctx.save();
  ctx.translate(15, margin.top + plotHeight / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText("Earth years elapsed", 0, 0);
  ctx.restore();

  if (chartSummary) {
    if (Number.isFinite(highlightedSpeedPercent) && highlightedSpeedPercent >= 0 && highlightedSpeedPercent < 100) {
      const selected = calculateTimeDilation(highlightedSpeedPercent, shipYears);
      chartSummary.textContent = `At ${formatNumber(highlightedSpeedPercent, 3)}% of c, ${formatNumber(shipYears, 3)} ship years correspond to ${formatNumber(selected.earthYears, 3)} Earth years.`;
    } else {
      chartSummary.textContent = `Curve shown for ${formatNumber(shipYears, 3)} ship years across speeds from 0% to 99.9% of c.`;
    }
  }

  chartCanvas.setAttribute(
    "aria-label",
    `Line chart of Earth years versus speed for ${formatNumber(shipYears, 3)} ship years.`
  );
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors();

  const speedPercent = Number(speedInput.value);
  const shipYears = Number(yearsInput.value);

  if (!validateInputs(speedPercent, shipYears)) {
    return;
  }

  const result = calculateTimeDilation(speedPercent, shipYears);
  showResults(result);
  drawChart(shipYears, speedPercent);
});

form.addEventListener("reset", () => {
  clearErrors();
  resultGrid.hidden = true;
  resultPlaceholder.hidden = false;

  earthTimeOutput.textContent = "0 years";
  shipTimeOutput.textContent = "0 years";
  timeDifferenceOutput.textContent = "0 years";
  gammaOutput.textContent = "1.0000";

  drawChart(10, null);
});

window.addEventListener("resize", () => {
  drawChart(getChartShipYears(), Number(speedInput.value));
});

drawChart(getChartShipYears(), Number(speedInput.value));
