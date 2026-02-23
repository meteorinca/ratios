/* ============================================
   ⚖️ MASTERING RATIOS & PROPORTIONS - APP
   Interactive quiz for learning ratios
   ============================================ */

// ==================== UTILITY FUNCTIONS ====================

// Generate random integer between min and max (inclusive)
function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Greatest Common Factor
function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { [a, b] = [b, a % b]; }
    return a;
}

// Least Common Multiple
function lcm(a, b) {
    return (a * b) / gcd(a, b);
}

// Safely parse a number from text
function parseNumSafe(text) {
    if (text === undefined || text === null) return null;
    const s = String(text).trim();
    if (s === '' || isNaN(s)) return null;
    const n = Number(s);
    return isFinite(n) ? n : null;
}

// Approximately equal
function approxEqual(a, b, tol = 0.01) {
    return Math.abs(a - b) <= tol;
}


// ==================== RATIO BAR RENDERER ====================

/**
 * Draw an animated ratio bar comparison on a canvas
 * @param {HTMLCanvasElement} canvas
 * @param {Object} opts - { a, b, labelA, labelB, colorA, colorB, showValues, maxBlocks }
 */
function drawRatioBars(canvas, opts = {}) {
    const {
        a = 3,
        b = 5,
        labelA = 'A',
        labelB = 'B',
        colorA = '#3b82f6',
        colorB = '#f472b6',
        showValues = true,
        maxBlocks = 20,
        highlightGCF = false,
        gcfVal = 1
    } = opts;

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const dpr = window.devicePixelRatio || 1;

    // Polyfill roundRect for older browsers
    if (!ctx.roundRect) {
        ctx.roundRect = function (x, y, w, h, r) {
            if (typeof r === 'number') r = [r, r, r, r];
            const [tl, tr, br, bl] = r;
            this.moveTo(x + tl, y);
            this.lineTo(x + w - tr, y);
            this.quadraticCurveTo(x + w, y, x + w, y + tr);
            this.lineTo(x + w, y + h - br);
            this.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
            this.lineTo(x + bl, y + h);
            this.quadraticCurveTo(x, y + h, x, y + h - bl);
            this.lineTo(x, y + tl);
            this.quadraticCurveTo(x, y, x + tl, y);
            this.closePath();
        };
    }

    // Clear
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.beginPath();
    ctx.roundRect(0, 0, W, H, 10);
    ctx.fill();

    const padding = 24 * dpr;
    const barHeight = 32 * dpr;
    const gap = 18 * dpr;
    const maxVal = Math.max(a, b);
    const barAreaWidth = W - padding * 2 - 50 * dpr;

    // Scale for blocks
    const blockWidth = Math.min(barAreaWidth / maxVal, 36 * dpr);
    const startX = padding + 40 * dpr;

    // Draw Bar A
    const yA = H / 2 - gap / 2 - barHeight;
    drawSingleBar(ctx, startX, yA, a, blockWidth, barHeight, colorA, labelA, showValues, dpr, highlightGCF, gcfVal);

    // Draw Bar B
    const yB = H / 2 + gap / 2;
    drawSingleBar(ctx, startX, yB, b, blockWidth, barHeight, colorB, labelB, showValues, dpr, highlightGCF, gcfVal);

    // Draw ratio label
    ctx.fillStyle = '#94a3b8';
    ctx.font = `${Math.round(12 * dpr)}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`${labelA} : ${labelB} = ${a} : ${b}`, W / 2, H - 8 * dpr);
}

function drawSingleBar(ctx, x, y, count, blockWidth, barHeight, color, label, showValues, dpr, highlightGCF, gcfVal) {
    // Label
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `bold ${Math.round(14 * dpr)}px Inter, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x - 10 * dpr, y + barHeight / 2);

    // Blocks
    for (let i = 0; i < count; i++) {
        const bx = x + i * (blockWidth + 2 * dpr);

        // GCF highlighting
        if (highlightGCF && gcfVal > 1) {
            const groupIndex = Math.floor(i / gcfVal);
            const alpha = groupIndex % 2 === 0 ? 1 : 0.6;
            ctx.globalAlpha = alpha;
        }

        // Block fill
        ctx.fillStyle = color;
        const radius = 4 * dpr;
        ctx.beginPath();
        ctx.roundRect(bx, y, blockWidth - 1 * dpr, barHeight, radius);
        ctx.fill();

        // Block border
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.globalAlpha = 1;

        // Block number
        if (showValues && blockWidth >= 18 * dpr) {
            ctx.fillStyle = 'rgba(255,255,255,0.8)';
            ctx.font = `bold ${Math.round(10 * dpr)}px Inter, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(i + 1), bx + blockWidth / 2, y + barHeight / 2);
        }
    }

    // Count label
    if (showValues) {
        const endX = x + count * (blockWidth + 2 * dpr) + 6 * dpr;
        ctx.fillStyle = color;
        ctx.font = `800 ${Math.round(14 * dpr)}px Inter, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(count), endX, y + barHeight / 2);
    }
}


// ==================== PROBLEM GENERATORS ====================

const DIFFICULTY_CONFIGS = {
    easy: { maxNum: 6, minNum: 1, allowLargeMultiplier: false },
    medium: { maxNum: 12, minNum: 1, allowLargeMultiplier: true },
    hard: { maxNum: 24, minNum: 2, allowLargeMultiplier: true }
};

/**
 * Generate a "Simplify Ratio" problem
 */
function generateSimplify(difficulty) {
    const cfg = DIFFICULTY_CONFIGS[difficulty];
    // Start with a simplified ratio, then multiply by a factor
    const simpA = randInt(1, Math.min(cfg.maxNum, 8));
    let simpB = randInt(1, Math.min(cfg.maxNum, 8));
    // Make sure they're coprime (simplified)
    while (gcd(simpA, simpB) > 1 || simpA === simpB) {
        simpB = randInt(1, Math.min(cfg.maxNum, 8));
    }

    const maxFactor = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 6 : 10;
    const factor = randInt(2, maxFactor);

    const a = simpA * factor;
    const b = simpB * factor;

    return {
        type: 'simplify',
        a, b,
        answerA: simpA,
        answerB: simpB,
        gcf: factor,
        display: `${a} : ${b}`
    };
}

/**
 * Generate an "Equivalent Ratios" problem
 */
function generateEquivalent(difficulty) {
    const cfg = DIFFICULTY_CONFIGS[difficulty];
    const a = randInt(cfg.minNum, Math.min(cfg.maxNum, 10));
    let b = randInt(cfg.minNum, Math.min(cfg.maxNum, 10));
    while (b === a) b = randInt(cfg.minNum, Math.min(cfg.maxNum, 10));

    const multiplier = randInt(2, difficulty === 'easy' ? 4 : difficulty === 'medium' ? 6 : 9);

    // Decide which part to hide
    const hideSecond = Math.random() < 0.5;
    const knownA = a * multiplier;
    const knownB = b * multiplier;

    // Missing value position: 0 = second ratio first part, 1 = second ratio second part
    if (hideSecond) {
        return {
            type: 'equivalent',
            origA: a, origB: b,
            shownA: knownA, shownB: null,
            answer: knownB,
            multiplier,
            missingPos: 'b',
            display: `${a} : ${b} = ${knownA} : ?`
        };
    } else {
        return {
            type: 'equivalent',
            origA: a, origB: b,
            shownA: null, shownB: knownB,
            answer: knownA,
            multiplier,
            missingPos: 'a',
            display: `${a} : ${b} = ? : ${knownB}`
        };
    }
}

/**
 * Generate a "Solve Proportions" problem (cross-multiplication)
 */
function generateProportion(difficulty) {
    const cfg = DIFFICULTY_CONFIGS[difficulty];
    // a/b = c/d, hide one of c or d
    const a = randInt(cfg.minNum, Math.min(cfg.maxNum, 10));
    let b = randInt(cfg.minNum, Math.min(cfg.maxNum, 10));
    while (b === a) b = randInt(cfg.minNum, Math.min(cfg.maxNum, 10));

    const multiplier = randInt(2, difficulty === 'easy' ? 5 : difficulty === 'medium' ? 7 : 10);

    // Cross multiply: a/b = c/d
    const c = a * multiplier;
    const d = b * multiplier;

    // Randomly hide c or d
    const hideC = Math.random() < 0.5;

    if (hideC) {
        return {
            type: 'proportion',
            a, b, c, d,
            hiddenVal: c,
            hiddenPos: 'c',
            display: `${a}/${b} = ?/${d}`,
            displayFraction: { numer1: a, denom1: b, numer2: '?', denom2: d }
        };
    } else {
        return {
            type: 'proportion',
            a, b, c, d,
            hiddenVal: d,
            hiddenPos: 'd',
            display: `${a}/${b} = ${c}/?`,
            displayFraction: { numer1: a, denom1: b, numer2: c, denom2: '?' }
        };
    }
}

/**
 * Generate a "Word Problem" about ratios
 */
function generateWord(difficulty) {
    const templates = getWordTemplates(difficulty);
    const template = templates[randInt(0, templates.length - 1)];
    return template;
}

function getWordTemplates(difficulty) {
    const cfg = DIFFICULTY_CONFIGS[difficulty];
    const templates = [];

    // Template 1: Mixing / Recipe
    {
        const a = randInt(1, difficulty === 'easy' ? 4 : 6);
        const b = randInt(1, difficulty === 'easy' ? 4 : 6);
        const mult = randInt(2, difficulty === 'easy' ? 3 : 5);
        const totalA = a * mult;
        templates.push({
            type: 'word',
            text: `A recipe calls for flour and sugar in a ratio of <span class="highlight-num">${a} : ${b}</span>. If you use <span class="highlight-num">${totalA} cups</span> of flour, how many cups of sugar do you need?`,
            answer: b * mult,
            unit: 'cups',
            hint: `The ratio is ${a} : ${b}. You used ${totalA} cups of flour, which is ${a} × ${mult}. So multiply sugar by ${mult} too: ${b} × ${mult} = ${b * mult}.`,
            ratioA: a, ratioB: b
        });
    }

    // Template 2: Groups / Division
    {
        const ratioA = randInt(2, difficulty === 'easy' ? 4 : 7);
        const ratioB = randInt(1, difficulty === 'easy' ? 4 : 7);
        const groups = randInt(2, difficulty === 'easy' ? 4 : 6);
        const total = (ratioA + ratioB) * groups;
        const answerA = ratioA * groups;
        templates.push({
            type: 'word',
            text: `A class of <span class="highlight-num">${total} students</span> is split into two groups in a ratio of <span class="highlight-num">${ratioA} : ${ratioB}</span>. How many students are in the larger group?`,
            answer: Math.max(answerA, ratioB * groups),
            unit: 'students',
            hint: `Total parts = ${ratioA} + ${ratioB} = ${ratioA + ratioB}. Each part = ${total} ÷ ${ratioA + ratioB} = ${groups}. Larger group = ${Math.max(ratioA, ratioB)} × ${groups} = ${Math.max(answerA, ratioB * groups)}.`,
            ratioA, ratioB
        });
    }

    // Template 3: Speed/Distance
    {
        const speed = randInt(2, difficulty === 'easy' ? 5 : 8) * 10;
        const hours = randInt(2, difficulty === 'easy' ? 3 : 5);
        const distance = speed * hours;
        templates.push({
            type: 'word',
            text: `A car travels at <span class="highlight-num">${speed} km/h</span>. How far will it go in <span class="highlight-num">${hours} hours</span>?`,
            answer: distance,
            unit: 'km',
            hint: `Distance = speed × time = ${speed} × ${hours} = ${distance} km.`,
            ratioA: speed, ratioB: 1
        });
    }

    // Template 4: Scale/Maps
    {
        const mapCm = randInt(2, difficulty === 'easy' ? 5 : 8);
        const scale = randInt(2, difficulty === 'easy' ? 5 : 10);
        const realDist = mapCm * scale;
        templates.push({
            type: 'word',
            text: `On a map, <span class="highlight-num">1 cm</span> represents <span class="highlight-num">${scale} km</span>. If two cities are <span class="highlight-num">${mapCm} cm</span> apart on the map, what is the real distance?`,
            answer: realDist,
            unit: 'km',
            hint: `Scale is 1 : ${scale}. So ${mapCm} cm on map = ${mapCm} × ${scale} = ${realDist} km in real life.`,
            ratioA: 1, ratioB: scale
        });
    }

    // Template 5: Sharing
    {
        const ratioA = randInt(1, difficulty === 'easy' ? 3 : 5);
        const ratioB = randInt(1, difficulty === 'easy' ? 3 : 5);
        const mult = randInt(2, difficulty === 'easy' ? 4 : 6);
        const total = (ratioA + ratioB) * mult;
        templates.push({
            type: 'word',
            text: `Two friends share <span class="highlight-num">$${total}</span> in the ratio <span class="highlight-num">${ratioA} : ${ratioB}</span>. How much does the first friend get?`,
            answer: ratioA * mult,
            unit: 'dollars',
            hint: `Total parts = ${ratioA} + ${ratioB} = ${ratioA + ratioB}. Each part = $${total} ÷ ${ratioA + ratioB} = $${mult}. First friend = ${ratioA} × $${mult} = $${ratioA * mult}.`,
            ratioA, ratioB
        });
    }

    return templates;
}


// ==================== PROBLEM BUILDER ====================

function getGenerator(mode) {
    switch (mode) {
        case 'simplify': return generateSimplify;
        case 'equivalent': return generateEquivalent;
        case 'proportion': return generateProportion;
        case 'word': return generateWord;
        default: return generateSimplify;
    }
}

/**
 * Build a visual problem card
 */
function buildProblem(index, problem, mode) {
    const card = document.createElement('div');
    card.className = 'problem';
    card.dataset.mode = mode;
    card.dataset.problem = JSON.stringify(problem);

    // Top bar
    const top = document.createElement('div');
    top.className = 'problem-top';

    const qnum = document.createElement('div');
    qnum.className = 'qnum';
    qnum.textContent = index;

    const prompt = document.createElement('div');
    prompt.className = 'prompt';
    prompt.textContent = getPromptText(mode, problem);

    top.appendChild(qnum);
    top.appendChild(prompt);
    card.appendChild(top);

    // Main content
    const main = document.createElement('div');
    main.className = 'problem-main';

    switch (mode) {
        case 'simplify': buildSimplify(main, problem); break;
        case 'equivalent': buildEquivalent(main, problem); break;
        case 'proportion': buildProportion(main, problem); break;
        case 'word': buildWord(main, problem); break;
    }

    card.appendChild(main);
    return card;
}

function getPromptText(mode, problem) {
    switch (mode) {
        case 'simplify':
            return `Simplify the ratio ${problem.display}`;
        case 'equivalent':
            return `Find the missing value: ${problem.display}`;
        case 'proportion':
            return `Solve the proportion: ${problem.display}`;
        case 'word':
            return 'Solve the word problem below:';
        default:
            return '';
    }
}


// ==================== MODE-SPECIFIC BUILDERS ====================

/**
 * Create a ratio bar canvas
 */
function createBarCanvas(problem, width = 440, height = 130) {
    const dpr = window.devicePixelRatio || 1;
    const wrap = document.createElement('div');
    wrap.className = 'ratio-bar-wrap';

    const canvas = document.createElement('canvas');
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    wrap.appendChild(canvas);
    return { wrap, canvas };
}

/**
 * Build "Simplify Ratio" problem
 */
function buildSimplify(main, problem) {
    // Visual ratio bar
    const { wrap, canvas } = createBarCanvas(problem);
    drawRatioBars(canvas, {
        a: problem.a,
        b: problem.b,
        labelA: 'A',
        labelB: 'B',
        highlightGCF: true,
        gcfVal: problem.gcf
    });
    main.appendChild(wrap);

    // Ratio display
    const ratioDisp = document.createElement('div');
    ratioDisp.className = 'ratio-display';
    ratioDisp.innerHTML = `<span class="ratio-part-a">${problem.a}</span><span class="ratio-colon"> : </span><span class="ratio-part-b">${problem.b}</span>`;
    main.appendChild(ratioDisp);

    // Answer inputs
    const answerRow = document.createElement('div');
    answerRow.className = 'answerRow';

    const eqLabel = document.createElement('span');
    eqLabel.style.fontWeight = '700';
    eqLabel.style.color = '#94a3b8';
    eqLabel.textContent = 'Simplified:';

    const inputA = document.createElement('input');
    inputA.type = 'text';
    inputA.inputMode = 'numeric';
    inputA.placeholder = '?';
    inputA.className = 'ansA';
    inputA.style.width = '70px';

    const colon = document.createElement('span');
    colon.className = 'coord-label';
    colon.textContent = ' : ';

    const inputB = document.createElement('input');
    inputB.type = 'text';
    inputB.inputMode = 'numeric';
    inputB.placeholder = '?';
    inputB.className = 'ansB';
    inputB.style.width = '70px';

    const qfb = document.createElement('div');
    qfb.className = 'qfeedback';

    // Hint button
    const btnHint = document.createElement('button');
    btnHint.type = 'button';
    btnHint.className = 'smallBtn';
    btnHint.textContent = '💡 Hint';
    btnHint.addEventListener('click', () => {
        qfb.textContent = `Find the GCF of ${problem.a} and ${problem.b}. It's ${problem.gcf}. Divide both by ${problem.gcf}.`;
        qfb.style.color = '#94a3b8';
    });

    // Reset button
    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'smallBtn';
    btnReset.textContent = '↺ Reset';
    btnReset.addEventListener('click', () => {
        inputA.value = '';
        inputB.value = '';
        inputA.classList.remove('correct', 'wrong');
        inputB.classList.remove('correct', 'wrong');
        qfb.textContent = '';
        qfb.style.color = '';
    });

    // Clear feedback on input
    [inputA, inputB].forEach(inp => {
        inp.addEventListener('input', () => {
            inp.classList.remove('correct', 'wrong');
            qfb.textContent = '';
            qfb.style.color = '';
        });
    });

    answerRow.appendChild(eqLabel);
    answerRow.appendChild(inputA);
    answerRow.appendChild(colon);
    answerRow.appendChild(inputB);
    answerRow.appendChild(btnHint);
    answerRow.appendChild(btnReset);

    main.appendChild(answerRow);
    main.appendChild(qfb);
}

/**
 * Build "Equivalent Ratios" problem
 */
function buildEquivalent(main, problem) {
    // Visual ratio bar (show original)
    const { wrap, canvas } = createBarCanvas(problem);
    drawRatioBars(canvas, {
        a: problem.origA,
        b: problem.origB,
        labelA: 'A',
        labelB: 'B'
    });
    main.appendChild(wrap);

    // Equivalent display
    const equivTable = document.createElement('div');
    equivTable.className = 'equiv-table';

    if (problem.missingPos === 'b') {
        equivTable.innerHTML = `
            <span class="eq-known">${problem.origA}</span>
            <span class="eq-arrow">:</span>
            <span class="eq-known">${problem.origB}</span>
            <span class="eq-arrow">=</span>
            <span class="eq-known">${problem.shownA}</span>
            <span class="eq-arrow">:</span>
            <span class="eq-unknown">?</span>
        `;
    } else {
        equivTable.innerHTML = `
            <span class="eq-known">${problem.origA}</span>
            <span class="eq-arrow">:</span>
            <span class="eq-known">${problem.origB}</span>
            <span class="eq-arrow">=</span>
            <span class="eq-unknown">?</span>
            <span class="eq-arrow">:</span>
            <span class="eq-known">${problem.shownB}</span>
        `;
    }
    main.appendChild(equivTable);

    // Answer input
    const answerRow = document.createElement('div');
    answerRow.className = 'answerRow';

    const label = document.createElement('span');
    label.style.fontWeight = '700';
    label.style.color = '#94a3b8';
    label.textContent = 'Missing value =';

    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'numeric';
    input.placeholder = '?';
    input.className = 'ansMissing';
    input.style.width = '80px';

    const qfb = document.createElement('div');
    qfb.className = 'qfeedback';

    const btnHint = document.createElement('button');
    btnHint.type = 'button';
    btnHint.className = 'smallBtn';
    btnHint.textContent = '💡 Hint';
    btnHint.addEventListener('click', () => {
        if (problem.missingPos === 'b') {
            qfb.textContent = `${problem.origA} × ${problem.multiplier} = ${problem.shownA}. So ${problem.origB} × ${problem.multiplier} = ?`;
        } else {
            qfb.textContent = `${problem.origB} × ${problem.multiplier} = ${problem.shownB}. So ${problem.origA} × ${problem.multiplier} = ?`;
        }
        qfb.style.color = '#94a3b8';
    });

    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'smallBtn';
    btnReset.textContent = '↺ Reset';
    btnReset.addEventListener('click', () => {
        input.value = '';
        input.classList.remove('correct', 'wrong');
        qfb.textContent = '';
        qfb.style.color = '';
    });

    input.addEventListener('input', () => {
        input.classList.remove('correct', 'wrong');
        qfb.textContent = '';
        qfb.style.color = '';
    });

    answerRow.appendChild(label);
    answerRow.appendChild(input);
    answerRow.appendChild(btnHint);
    answerRow.appendChild(btnReset);

    main.appendChild(answerRow);
    main.appendChild(qfb);
}

/**
 * Build "Solve Proportions" problem
 */
function buildProportion(main, problem) {
    // Visual ratio bar (show the first ratio)
    const { wrap, canvas } = createBarCanvas(problem, 440, 130);
    drawRatioBars(canvas, {
        a: problem.a,
        b: problem.b,
        labelA: 'P',
        labelB: 'Q'
    });
    main.appendChild(wrap);

    // Fraction display
    const propDisp = document.createElement('div');
    propDisp.className = 'proportion-display';

    const frac1 = document.createElement('span');
    frac1.className = 'proportion-fraction';
    frac1.innerHTML = `<span class="numer">${problem.displayFraction.numer1}</span><span class="denom">${problem.displayFraction.denom1}</span>`;

    const eq = document.createElement('span');
    eq.className = 'proportion-equals';
    eq.textContent = '=';

    const frac2 = document.createElement('span');
    frac2.className = 'proportion-fraction';
    const n2 = problem.displayFraction.numer2 === '?' ? '<span class="proportion-unknown">?</span>' : problem.displayFraction.numer2;
    const d2 = problem.displayFraction.denom2 === '?' ? '<span class="proportion-unknown">?</span>' : problem.displayFraction.denom2;
    frac2.innerHTML = `<span class="numer">${n2}</span><span class="denom">${d2}</span>`;

    propDisp.appendChild(frac1);
    propDisp.appendChild(eq);
    propDisp.appendChild(frac2);
    main.appendChild(propDisp);

    // Answer input
    const answerRow = document.createElement('div');
    answerRow.className = 'answerRow';

    const label = document.createElement('span');
    label.style.fontWeight = '700';
    label.style.color = '#94a3b8';
    label.textContent = '? =';

    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.placeholder = '?';
    input.className = 'ansProp';
    input.style.width = '80px';

    const qfb = document.createElement('div');
    qfb.className = 'qfeedback';

    const btnHint = document.createElement('button');
    btnHint.type = 'button';
    btnHint.className = 'smallBtn';
    btnHint.textContent = '💡 Hint';
    btnHint.addEventListener('click', () => {
        if (problem.hiddenPos === 'c') {
            qfb.textContent = `Cross multiply: ${problem.a} × ${problem.d} = ${problem.b} × ?. So ? = (${problem.a} × ${problem.d}) ÷ ${problem.b} = ${problem.a * problem.d} ÷ ${problem.b}`;
        } else {
            qfb.textContent = `Cross multiply: ${problem.a} × ? = ${problem.b} × ${problem.c}. So ? = (${problem.b} × ${problem.c}) ÷ ${problem.a} = ${problem.b * problem.c} ÷ ${problem.a}`;
        }
        qfb.style.color = '#94a3b8';
    });

    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'smallBtn';
    btnReset.textContent = '↺ Reset';
    btnReset.addEventListener('click', () => {
        input.value = '';
        input.classList.remove('correct', 'wrong');
        qfb.textContent = '';
        qfb.style.color = '';
    });

    input.addEventListener('input', () => {
        input.classList.remove('correct', 'wrong');
        qfb.textContent = '';
        qfb.style.color = '';
    });

    answerRow.appendChild(label);
    answerRow.appendChild(input);
    answerRow.appendChild(btnHint);
    answerRow.appendChild(btnReset);

    main.appendChild(answerRow);
    main.appendChild(qfb);
}

/**
 * Build "Word Problem" problem
 */
function buildWord(main, problem) {
    // Visual ratio bar
    const { wrap, canvas } = createBarCanvas(problem, 440, 130);
    drawRatioBars(canvas, {
        a: problem.ratioA,
        b: problem.ratioB,
        labelA: 'A',
        labelB: 'B'
    });
    main.appendChild(wrap);

    // Word problem text
    const textDiv = document.createElement('div');
    textDiv.className = 'word-problem-text';
    textDiv.innerHTML = problem.text;
    main.appendChild(textDiv);

    // Answer input
    const answerRow = document.createElement('div');
    answerRow.className = 'answerRow';

    const label = document.createElement('span');
    label.style.fontWeight = '700';
    label.style.color = '#94a3b8';
    label.textContent = 'Answer =';

    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.placeholder = '?';
    input.className = 'ansWord';
    input.style.width = '90px';

    const unitLabel = document.createElement('span');
    unitLabel.style.fontWeight = '600';
    unitLabel.style.color = '#94a3b8';
    unitLabel.textContent = problem.unit || '';

    const qfb = document.createElement('div');
    qfb.className = 'qfeedback';

    const btnHint = document.createElement('button');
    btnHint.type = 'button';
    btnHint.className = 'smallBtn';
    btnHint.textContent = '💡 Hint';
    btnHint.addEventListener('click', () => {
        qfb.textContent = problem.hint;
        qfb.style.color = '#94a3b8';
    });

    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'smallBtn';
    btnReset.textContent = '↺ Reset';
    btnReset.addEventListener('click', () => {
        input.value = '';
        input.classList.remove('correct', 'wrong');
        qfb.textContent = '';
        qfb.style.color = '';
    });

    input.addEventListener('input', () => {
        input.classList.remove('correct', 'wrong');
        qfb.textContent = '';
        qfb.style.color = '';
    });

    answerRow.appendChild(label);
    answerRow.appendChild(input);
    answerRow.appendChild(unitLabel);
    answerRow.appendChild(btnHint);
    answerRow.appendChild(btnReset);

    main.appendChild(answerRow);
    main.appendChild(qfb);
}


// ==================== ANSWER CHECKING ====================

/**
 * Check all problems
 */
function checkAll() {
    const rows = document.querySelectorAll('.problem');
    const globalFeedback = document.getElementById('globalFeedback');
    let correctCount = 0;

    rows.forEach(row => {
        const mode = row.dataset.mode;
        const problem = JSON.parse(row.dataset.problem);
        if (checkProblem(row, mode, problem)) correctCount++;
    });

    const total = rows.length;

    if (correctCount === total) {
        globalFeedback.textContent = `🌟 Perfect! All ${total} answers are correct! You're a ratio master!`;
        globalFeedback.style.color = '#34d399';
        globalFeedback.style.background = 'rgba(16, 185, 129, 0.1)';
        globalFeedback.style.borderColor = 'rgba(16, 185, 129, 0.3)';
        showFireworks();
    } else if (correctCount > 0) {
        globalFeedback.textContent = `✓ ${correctCount}/${total} correct. Keep going!`;
        globalFeedback.style.color = '#fbbf24';
        globalFeedback.style.background = 'rgba(245, 158, 11, 0.1)';
        globalFeedback.style.borderColor = 'rgba(245, 158, 11, 0.3)';
    } else {
        globalFeedback.textContent = `Not quite — review the hints and tips below!`;
        globalFeedback.style.color = '#f87171';
        globalFeedback.style.background = 'rgba(239, 68, 68, 0.1)';
        globalFeedback.style.borderColor = 'rgba(239, 68, 68, 0.3)';
    }
}

/**
 * Check a single problem
 */
function checkProblem(row, mode, problem) {
    switch (mode) {
        case 'simplify': return checkSimplify(row, problem);
        case 'equivalent': return checkEquivalent(row, problem);
        case 'proportion': return checkProportion(row, problem);
        case 'word': return checkWord(row, problem);
        default: return false;
    }
}

/**
 * Check "Simplify Ratio"
 */
function checkSimplify(row, problem) {
    const inputA = row.querySelector('.ansA');
    const inputB = row.querySelector('.ansB');
    const qfb = row.querySelector('.qfeedback');

    const ua = parseNumSafe(inputA.value);
    const ub = parseNumSafe(inputB.value);

    if (ua === null || ub === null) {
        if (ua === null) inputA.classList.add('wrong');
        if (ub === null) inputB.classList.add('wrong');
        qfb.textContent = 'Enter both parts of the simplified ratio';
        qfb.style.color = '#f87171';
        return false;
    }

    // Check if the ratio is correct (the answer must be in simplest form)
    const userGCD = gcd(ua, ub);
    const isSimplified = userGCD === 1;
    const isCorrectRatio = (ua / ub) === (problem.answerA / problem.answerB);

    if (isCorrectRatio && isSimplified && ua > 0 && ub > 0) {
        inputA.classList.add('correct');
        inputB.classList.add('correct');
        qfb.textContent = `✅ Perfect! ${problem.a} : ${problem.b} = ${ua} : ${ub}`;
        qfb.style.color = '#34d399';
        row.classList.add('correct');

        // Update bar to show simplified
        const canvas = row.querySelector('canvas');
        if (canvas) {
            drawRatioBars(canvas, {
                a: ua, b: ub,
                labelA: 'A', labelB: 'B',
                colorA: '#34d399', colorB: '#34d399'
            });
        }
        return true;
    } else {
        inputA.classList.add('wrong');
        inputB.classList.add('wrong');
        if (!isSimplified && isCorrectRatio) {
            qfb.textContent = `Almost! ${ua} : ${ub} is correct but can be simplified further. Divide by ${userGCD}.`;
        } else {
            qfb.textContent = `Not quite — the answer is ${problem.answerA} : ${problem.answerB}`;
        }
        qfb.style.color = '#f87171';
        return false;
    }
}

/**
 * Check "Equivalent Ratios"
 */
function checkEquivalent(row, problem) {
    const input = row.querySelector('.ansMissing');
    const qfb = row.querySelector('.qfeedback');
    const userVal = parseNumSafe(input.value);

    if (userVal === null) {
        input.classList.add('wrong');
        qfb.textContent = 'Enter the missing value';
        qfb.style.color = '#f87171';
        return false;
    }

    if (userVal === problem.answer) {
        input.classList.remove('wrong');
        input.classList.add('correct');
        qfb.textContent = `✅ Correct! The missing value is ${problem.answer}`;
        qfb.style.color = '#34d399';
        row.classList.add('correct');

        // Update bar to show the equivalent
        const canvas = row.querySelector('canvas');
        if (canvas) {
            drawRatioBars(canvas, {
                a: problem.origA * problem.multiplier,
                b: problem.origB * problem.multiplier,
                labelA: 'A', labelB: 'B',
                colorA: '#34d399', colorB: '#34d399'
            });
        }
        return true;
    } else {
        input.classList.add('wrong');
        qfb.textContent = `Not quite — the answer is ${problem.answer}`;
        qfb.style.color = '#f87171';
        return false;
    }
}

/**
 * Check "Solve Proportions"
 */
function checkProportion(row, problem) {
    const input = row.querySelector('.ansProp');
    const qfb = row.querySelector('.qfeedback');
    const userVal = parseNumSafe(input.value);

    if (userVal === null) {
        input.classList.add('wrong');
        qfb.textContent = 'Enter a number';
        qfb.style.color = '#f87171';
        return false;
    }

    if (approxEqual(userVal, problem.hiddenVal, 0.1)) {
        input.classList.remove('wrong');
        input.classList.add('correct');
        qfb.textContent = `✅ Correct! ? = ${problem.hiddenVal}`;
        qfb.style.color = '#34d399';
        row.classList.add('correct');
        return true;
    } else {
        input.classList.add('wrong');
        qfb.textContent = `Not quite — the answer is ${problem.hiddenVal}`;
        qfb.style.color = '#f87171';
        return false;
    }
}

/**
 * Check "Word Problems"
 */
function checkWord(row, problem) {
    const input = row.querySelector('.ansWord');
    const qfb = row.querySelector('.qfeedback');
    const userVal = parseNumSafe(input.value);

    if (userVal === null) {
        input.classList.add('wrong');
        qfb.textContent = 'Enter a number';
        qfb.style.color = '#f87171';
        return false;
    }

    if (approxEqual(userVal, problem.answer, 0.5)) {
        input.classList.remove('wrong');
        input.classList.add('correct');
        qfb.textContent = `✅ Correct! The answer is ${problem.answer} ${problem.unit}`;
        qfb.style.color = '#34d399';
        row.classList.add('correct');
        return true;
    } else {
        input.classList.add('wrong');
        qfb.textContent = `Not quite — the answer is ${problem.answer} ${problem.unit}`;
        qfb.style.color = '#f87171';
        return false;
    }
}


// ==================== QUIZ CONTROLLER ====================

let currentMode = 'simplify';

/**
 * Generate and display new problems
 */
function generateQuiz() {
    const count = parseInt(document.getElementById('count').value);
    const difficulty = document.getElementById('difficulty').value;
    const quizEl = document.getElementById('quiz');
    const globalFeedback = document.getElementById('globalFeedback');

    quizEl.innerHTML = '';
    globalFeedback.textContent = '';
    globalFeedback.style.color = '';
    globalFeedback.style.background = '';
    globalFeedback.style.borderColor = '';

    const generator = getGenerator(currentMode);

    for (let i = 1; i <= count; i++) {
        const problem = generator(difficulty);
        const card = buildProblem(i, problem, currentMode);
        card.style.animationDelay = `${(i - 1) * 0.1}s`;
        quizEl.appendChild(card);
    }
}

/**
 * Initialize mode switching
 */
function initModes() {
    const modeButtons = document.querySelectorAll('.mode-btn');
    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            modeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMode = btn.dataset.mode;
            generateQuiz();
        });
    });
}

/**
 * Build the demo ratio bars in the tips section
 */
function buildDemoRatioBars() {
    const demoEl = document.getElementById('demo-ratio-bars');
    if (!demoEl) return;

    const dpr = window.devicePixelRatio || 1;
    const canvas = document.createElement('canvas');
    const width = 340;
    const height = 120;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    canvas.style.borderRadius = '10px';
    canvas.style.border = '1px solid rgba(245, 158, 11, 0.2)';
    demoEl.appendChild(canvas);

    drawRatioBars(canvas, {
        a: 12,
        b: 8,
        labelA: 'Boys',
        labelB: 'Girls',
        colorA: '#3b82f6',
        colorB: '#f472b6',
        highlightGCF: true,
        gcfVal: 4
    });
}

/**
 * Initialize the app
 */
function init() {
    initModes();

    document.getElementById('btnNew').addEventListener('click', generateQuiz);
    document.getElementById('btnCheck').addEventListener('click', checkAll);

    // Fireworks close button
    document.getElementById('fireworksClose').addEventListener('click', hideFireworks);

    // Generate initial problems
    generateQuiz();

    // Build demo ratio bars in tips section
    buildDemoRatioBars();
}


// ==================== FIREWORKS (lightweight canvas) ====================

let _fwAnimId = null;
let _fwParticles = [];
let _fwAutoTimer = null;

const FW_COLORS = [
    '#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#54a0ff',
    '#5f27cd', '#01a3a4', '#ff6348', '#2ed573', '#ffa502',
    '#7bed9f', '#70a1ff', '#eccc68', '#a29bfe', '#fd79a8'
];

class FWParticle {
    constructor(x, y, color, vel, size) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.vx = vel.x;
        this.vy = vel.y;
        this.size = size || 2.5;
        this.alpha = 1;
        this.decay = 0.012 + Math.random() * 0.018;
        this.gravity = 0.04;
    }
    update() {
        this.vx *= 0.98;
        this.vy *= 0.98;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
    }
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

function createBurst(x, y, count) {
    const color1 = FW_COLORS[Math.random() * FW_COLORS.length | 0];
    const color2 = FW_COLORS[Math.random() * FW_COLORS.length | 0];
    for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 / count) * i + (Math.random() - 0.5) * 0.3;
        const speed = 2 + Math.random() * 4;
        const color = Math.random() < 0.5 ? color1 : color2;
        _fwParticles.push(new FWParticle(x, y, color, {
            x: Math.cos(angle) * speed,
            y: Math.sin(angle) * speed
        }, 1.5 + Math.random() * 2));
    }
    // Add sparkle ring
    for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 / 12) * i;
        const speed = 1 + Math.random() * 1.5;
        _fwParticles.push(new FWParticle(x, y, '#fff', {
            x: Math.cos(angle) * speed,
            y: Math.sin(angle) * speed
        }, 1));
    }
}

function fireworksLoop(canvas, ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = _fwParticles.length - 1; i >= 0; i--) {
        const p = _fwParticles[i];
        p.update();
        p.draw(ctx);
        if (p.alpha <= 0) _fwParticles.splice(i, 1);
    }

    _fwAnimId = requestAnimationFrame(() => fireworksLoop(canvas, ctx));
}

function autoLaunchBurst(canvas) {
    const x = canvas.width * (0.15 + Math.random() * 0.7);
    const y = canvas.height * (0.15 + Math.random() * 0.5);
    const count = 50 + Math.random() * 60 | 0;
    createBurst(x, y, count);
}

/**
 * Show the lightweight canvas fireworks
 */
function showFireworks() {
    const overlay = document.getElementById('fireworksOverlay');
    const canvas = document.getElementById('fireworksCanvas');
    const ctx = canvas.getContext('2d');

    // Size canvas to window
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Clear
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    _fwParticles = [];

    // Show overlay
    overlay.classList.add('active');

    // Start animation loop
    fireworksLoop(canvas, ctx);

    // Auto-launch bursts
    autoLaunchBurst(canvas);
    _fwAutoTimer = setInterval(() => {
        autoLaunchBurst(canvas);
        // Sometimes double-burst for extra wow
        if (Math.random() < 0.3) {
            setTimeout(() => autoLaunchBurst(canvas), 200);
        }
    }, 700);

    // Auto-stop after 8 seconds
    setTimeout(() => {
        if (overlay.classList.contains('active')) {
            hideFireworks();
        }
    }, 8000);
}

/**
 * Hide fireworks and cleanup
 */
function hideFireworks() {
    const overlay = document.getElementById('fireworksOverlay');
    overlay.classList.remove('active');
    if (_fwAnimId) {
        cancelAnimationFrame(_fwAnimId);
        _fwAnimId = null;
    }
    if (_fwAutoTimer) {
        clearInterval(_fwAutoTimer);
        _fwAutoTimer = null;
    }
    _fwParticles = [];
}


// ==================== START ====================
document.addEventListener('DOMContentLoaded', init);
