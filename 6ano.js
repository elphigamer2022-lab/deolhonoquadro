/*! © 2026 De Olho no Quadro — Samuel da Silva Correia. Todos os direitos reservados. Software proprietário protegido pelas Leis nº 9.610/98 e nº 9.609/98. Proibida a cópia, redistribuição, engenharia reversa ou criação de obras derivadas sem autorização expressa. Contato: deolhonoquadro@gmail.com */
// =========================================
// SOMA E SUBTRAÇÃO (LÓGICA INTACTA)
// =========================================
function handleBasicKeydown(e) {
    if (['Tab', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        activeCalcState.activeRow = activeCalcState.activeRow === 'top' ? 'bottom' : (activeCalcState.activeRow === 'bottom' ? 'result' : 'top');
        updateCalcOverlay();
        return;
    }
    if (['ArrowUp'].includes(e.key)) {
        e.preventDefault();
        activeCalcState.activeRow = activeCalcState.activeRow === 'top' ? 'result' : (activeCalcState.activeRow === 'result' ? 'bottom' : 'top');
        updateCalcOverlay();
        return;
    }

    let val = activeCalcState.activeRow === 'top' ? activeCalcState.topVal : (activeCalcState.activeRow === 'bottom' ? activeCalcState.bottomVal : activeCalcState.resultVal);

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        val = activeCalcState.activeRow === 'result' ? e.key + val : val + e.key; 
    } else if (e.key === ',' || e.key === '.') {
        // PERMITE VÍRGULA MANUAL (CENTAVOS)
        e.preventDefault();
        if (!val.includes(',')) {
            val = val + ',';
        }
    } else if (e.key === '-') {
        // PERMITE NÚMEROS NEGATIVOS NA SUBTRAÇÃO
        e.preventDefault();
        if (!val.includes('-')) val = '-' + val;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = activeCalcState.activeRow === 'result' ? val.substring(1) : val.slice(0, -1);
        if (activeCalcState.activeRow === 'top') activeCalcState.borrows = {}; 
    } else return;

    if (activeCalcState.activeRow === 'top') activeCalcState.topVal = val;
    else if (activeCalcState.activeRow === 'bottom') activeCalcState.bottomVal = val;
    else activeCalcState.resultVal = val;
    
    updateCalcOverlay();
}

// Formata a parte inteira com pontos de milhar e preserva os centavos/decimais digitados manualmente
function formatNumberWithDots(str) {
    if (!str || str.trim() === '') return str;
    
    let isNegative = str.startsWith('-');
    
    // Separa a parte inteira da parte decimal (caso o utilizador tenha digitado vírgula)
    const parts = str.split(',');
    let integerPart = parts[0].replace(/\D/g, ''); // Isso remove o '-' temporariamente
    
    // Aplica pontos de milhar apenas na parte inteira
    if (integerPart.length > 3) {
        integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }
    
    // Devolve o sinal de menos se o número era negativo
    if (isNegative) integerPart = '-' + integerPart;
    
    // Se o utilizador digitou vírgula, junta a parte inteira formatada com os decimais
    if (parts.length > 1) {
        return integerPart + ',' + parts[1].replace(/\D/g, '');
    }
    
    return integerPart;
}

function renderBasicOverlay() {
    let carries = {};
    const maxLen = Math.max(activeCalcState.topVal.length, activeCalcState.bottomVal.length);
    const tPad = activeCalcState.topVal.padStart(maxLen, '0');
    const bPad = activeCalcState.bottomVal.padStart(maxLen, '0');

    if (activeCalcState.operator === '+') {
        let carry = 0;
        for (let i = maxLen - 1; i >= 0; i--) {
            const sum = parseInt(tPad[i] || 0) + parseInt(bPad[i] || 0) + carry;
            carry = Math.floor(sum / 10);
            if (carry > 0 && i > 0 && activeCalcState.resultVal.length >= (maxLen - i)) {
                carries[i - 1] = carry;
            }
        }
    }

    let html = `<div class="math-grid">`;
    
    // Top (Formatado com pontos e vírgula manual)
    html += `<div class="math-row top-row" style="${activeCalcState.activeRow === 'top' ? 'border-bottom: 2px solid #D1D5DB;' : ''}" data-part="top">`;
    const formattedTop = formatNumberWithDots(activeCalcState.topVal);
    const charsTop = formattedTop.split('');
    if(charsTop.length === 0) html += `<div class="math-digit">&nbsp;</div>`;
    
    let origTopIdx = 0;
    charsTop.forEach((char) => {
        if (char === '.') {
            html += `<div class="math-digit" style="color: #60A5FA; font-weight: 600; width: 10px;">.</div>`;
        } else if (char === ',') {
            html += `<div class="math-digit" style="color: #10B981; font-weight: 600; width: 10px;">,</div>`;
        } else {
            const isCrossed = activeCalcState.borrows[origTopIdx] !== undefined;
            // Verifica se o vizinho da esquerda emprestou para cá
            const receivedBorrow = activeCalcState.borrows[origTopIdx - 1] !== undefined;
            
            let displayChar = char;
            
            if (isCrossed) {
                if (receivedBorrow) {
                    // Se recebeu emprestado (ex: o 0 virou 10) e agora foi cortado para emprestar à direita:
                    // Matematicamente: char + 10 - 1 (se for 0, vira 9. Se for 2, vira 11).
                    displayChar = (parseInt(char) + 9).toString(); 
                } else {
                    // Se cortou normalmente
                    displayChar = (parseInt(char) - 1).toString();
                }
            }
            
            const carryBadge = carries[origTopIdx] ? `<div class="math-small-note">+${carries[origTopIdx]}</div>` : '';
            
            // Badge central com o número riscado (o 9, por exemplo)
            const borrowBadge = isCrossed ? `<div class="math-small-note" style="color: #EF4444;">${displayChar}</div>` : '';
            
            // O pequeno '1' ao lado só aparece se ele recebeu o empréstimo MAS AINDA NÃO foi riscado.
            const extraTenBadge = (receivedBorrow && !isCrossed) ? `<div class="math-small-note" style="left: 0px; transform: none; color: #EF4444;">1</div>` : ''; 
            
            const classes = isCrossed ? 'math-digit math-crossed' : 'math-digit';
            html += `<div class="math-digit-container" style="position: relative;">
                        ${activeCalcState.operator === '+' ? carryBadge : borrowBadge + extraTenBadge}
                        <div class="${classes}" data-index="${origTopIdx}">${char}</div>
                     </div>`;
            origTopIdx++;
        }
    });
    html += `</div>`;

    // Bottom (Formatado com pontos e vírgula manual)
    html += `<div class="math-row bottom-row" style="${activeCalcState.activeRow === 'bottom' ? 'border-bottom: 2px solid #D1D5DB;' : ''}" data-part="bottom">
                <div class="math-sign">${activeCalcState.operator}</div>`;
    const formattedBot = formatNumberWithDots(activeCalcState.bottomVal);
    const charsBot = formattedBot.split('');
    if(charsBot.length === 0) html += `<div class="math-digit">&nbsp;</div>`;
    charsBot.forEach(char => {
        if (char === '.') {
            html += `<div class="math-digit" style="color: #60A5FA; font-weight: 600; width: 10px;">.</div>`;
        } else if (char === ',') {
            html += `<div class="math-digit" style="color: #10B981; font-weight: 600; width: 10px;">,</div>`;
        } else {
            html += `<div class="math-digit">${char}</div>`;
        }
    });
    html += `</div>`;
    html += `<div class="math-grid-line"></div>`;
    
    // Expected Result
    const topNum = parseFloat((activeCalcState.topVal || '0').replace(',', '.')) || 0;
    const botNum = parseFloat((activeCalcState.bottomVal || '0').replace(',', '.')) || 0;
    const rawExpectedResultNum = activeCalcState.operator === '+' ? (topNum + botNum) : (topNum - botNum);
    const rawExpectedResultStr = rawExpectedResultNum.toString().replace('.', ',');
    const expectedResultStr = formatNumberWithDots(rawExpectedResultStr);

    // Result (Formatado com pontos e vírgula manual)
    html += `<div class="math-row result-row" style="${activeCalcState.activeRow === 'result' ? 'border-bottom: 2px solid #D1D5DB;' : ''}" data-part="result">`;
    const formattedRes = formatNumberWithDots(activeCalcState.resultVal);
    const charsRes = formattedRes.split('');
    
    if(charsRes.length === 0) {
        html += `<div class="math-digit">&nbsp;</div>`;
    } else {
        charsRes.forEach((char, index) => {
            if (char === '.') {
                html += `<div class="math-digit" style="color: #10B981; font-weight: 600; width: 10px;">.</div>`;
            } else if (char === ',') {
                html += `<div class="math-digit" style="color: #10B981; font-weight: 600; width: 10px;">,</div>`;
            } else {
                const expectedIndex = expectedResultStr.length - charsRes.length + index;
                const expectedChar = expectedIndex >= 0 ? expectedResultStr[expectedIndex] : '';
                const colorStyle = char === expectedChar ? 'color: #10B981; font-weight: 600;' : 'color: #EF4444; font-weight: 600;';
                html += `<div class="math-digit" style="${colorStyle}">${char}</div>`;
            }
        });
    }
    html += `</div></div>`;
    activeCalcState.el.innerHTML = html;
}

// =========================================
// DIVISÃO (LÓGICA PASSO A PASSO FINALIZADA)
// =========================================
function handleDivKeydown(e) {
    if (['Tab', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.activePart === 'dividend') activeCalcState.activePart = 'divisor';
        else if (activeCalcState.activePart === 'divisor') activeCalcState.activePart = 'quotient';
        else if (activeCalcState.activePart === 'quotient') {
            if (activeCalcState.steps.length > 0) activeCalcState.activePart = `step-rem-${activeCalcState.steps.length - 1}`;
        }
        else if (activeCalcState.activePart.startsWith('step-sub-')) {
            const idx = activeCalcState.activePart.split('-')[2];
            activeCalcState.activePart = `step-rem-${idx}`;
        }
        else if (activeCalcState.activePart.startsWith('step-rem-')) {
            activeCalcState.activePart = 'quotient';
        }
        updateCalcOverlay();
        return;
    }

    let val = '';
    let targetObj = activeCalcState;
    let targetProp = activeCalcState.activePart;
    let isResultLogic = activeCalcState.activePart.startsWith('step-rem-');

    if (activeCalcState.activePart.startsWith('step-')) {
        const parts = activeCalcState.activePart.split('-');
        targetObj = activeCalcState.steps[parseInt(parts[2])];
        targetProp = parts[1];
    }
    val = targetObj[targetProp] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        
        if (activeCalcState.activePart === 'quotient') {
            val = val + e.key;
            targetObj[targetProp] = val;
            
            const divisor = parseInt(activeCalcState.divisor || '0', 10);
            
            let stepIdx = Math.max(0, activeCalcState.steps.length - 1);
            if (activeCalcState.steps.length === 0) {
                activeCalcState.steps.push({ sub: '', rem: '', borrows: {} });
            }
            if (activeCalcState.steps[stepIdx].rem !== '') {
                activeCalcState.steps.push({ sub: '', rem: '', borrows: {} });
                stepIdx++;
            }
            if (activeCalcState.steps[stepIdx].multiplier === undefined) {
                activeCalcState.steps[stepIdx].multiplier = e.key;
            } else {
                activeCalcState.steps[stepIdx].multiplier += e.key;
            }
            
            const currentMultiplier = parseInt(activeCalcState.steps[stepIdx].multiplier, 10);
            activeCalcState.steps[stepIdx].sub = (currentMultiplier * divisor).toString();
            
        } else {
            val = isResultLogic ? e.key + val : val + e.key; 
            targetObj[targetProp] = val;
        }
    } else if (e.key === ',' || e.key === '.') {
        e.preventDefault();
        if (activeCalcState.activePart === 'quotient' && !val.includes(',')) {
            val = val + ',';
            targetObj[targetProp] = val;
        }
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        if (val === '') return; 

        let deletedChar = isResultLogic ? val.charAt(0) : val.slice(-1);
        
        val = isResultLogic ? val.substring(1) : val.slice(0, -1);
        targetObj[targetProp] = val;
        
        if (activeCalcState.activePart === 'quotient') {
            if (deletedChar !== ',') {
                let stepIdx = activeCalcState.steps.length - 1;
                if (stepIdx >= 0 && activeCalcState.steps[stepIdx].multiplier !== undefined) {
                    activeCalcState.steps[stepIdx].multiplier = activeCalcState.steps[stepIdx].multiplier.slice(0, -1);
                    
                    if (activeCalcState.steps[stepIdx].multiplier === '') {
                        if (stepIdx > 0) {
                            activeCalcState.steps.pop(); 
                        } else {
                            activeCalcState.steps[stepIdx].sub = '';
                            activeCalcState.steps[stepIdx].multiplier = undefined;
                        }
                    } else {
                        const divisor = parseInt(activeCalcState.divisor || '0', 10);
                        const digit = parseInt(activeCalcState.steps[stepIdx].multiplier, 10);
                        activeCalcState.steps[stepIdx].sub = (digit * divisor).toString();
                    }
                }
            }
        }
    } else return;

    updateCalcOverlay();
}

function renderDivOverlay() {
    const s = activeCalcState;
    const dividendStr = s.dividend || '';
    const divisorNum = parseInt(s.divisor || '0', 10);
    
    let expQuotient = '';
    let virtualDividendStr = dividendStr;

    if (divisorNum > 0 && dividendStr.length > 0) {
        let rawQuotient = parseInt(dividendStr, 10) / divisorNum;
        expQuotient = parseFloat(rawQuotient.toFixed(5)).toString().replace('.', ',');
        
        if (expQuotient.includes(',')) {
            const decimalPlaces = expQuotient.split(',')[1].length;
            for(let i=0; i < decimalPlaces + 2; i++) virtualDividendStr += '0';
        }
    }

    let simSteps = [];
    if (divisorNum > 0 && dividendStr.length > 0) {
        let currentVal = '';
        let idx = 0;
        
        while (idx < virtualDividendStr.length) {
            currentVal += virtualDividendStr[idx];
            if (parseInt(currentVal, 10) >= divisorNum || idx === virtualDividendStr.length - 1) break;
            idx++;
        }

        while (idx < virtualDividendStr.length) {
            let num = parseInt(currentVal, 10);
            let q = Math.floor(num / divisorNum);
            let sub = q * divisorNum;
            let rem = num - sub;
            
            let remExpected = rem.toString();
            let nextIdx = idx + 1;

            if (rem === 0 && nextIdx >= dividendStr.length) {
                simSteps.push({ sub: sub.toString(), remExpected: remExpected, rightPadSub: dividendStr.length - 1 - idx, rightPadRem: dividendStr.length - 1 - idx });
                break; 
            }

            if (nextIdx < virtualDividendStr.length) {
                remExpected += virtualDividendStr[nextIdx];
                while (parseInt(remExpected, 10) < divisorNum && nextIdx + 1 < virtualDividendStr.length) {
                    nextIdx++;
                    remExpected += virtualDividendStr[nextIdx];
                }
            }
            
            simSteps.push({
                sub: sub.toString(),
                remExpected: remExpected,
                rightPadSub: dividendStr.length - 1 - idx,
                rightPadRem: dividendStr.length - 1 - nextIdx
            });
            
            currentVal = remExpected;
            idx = nextIdx;
        }
    }

    let html = `<div class="math-div-container" style="outline:none;">`;
    html += `<div class="math-div-left">`;
    html += `<div class="math-row ${s.activePart === 'dividend' ? 'math-div-active' : ''}" data-part="dividend">`;
    
    const charsDiv = dividendStr.split('');
    if(charsDiv.length===0) html += `<div class="math-digit">&nbsp;</div>`;
    charsDiv.forEach((char, cIdx) => {
        const borrows = s.steps[0] ? s.steps[0].borrows : null;
        const isCrossed = borrows && borrows[cIdx];
        const receivedBorrow = borrows && borrows[cIdx - 1]; 
        
        let displayChar = char;
        if (isCrossed) {
            if (receivedBorrow) displayChar = (parseInt(char) + 9).toString(); 
            else displayChar = (parseInt(char) - 1).toString();
        }
        
        const borrowBadge = isCrossed ? `<div class="math-small-note" style="color: #EF4444;">${displayChar}</div>` : '';
        const extraTenBadge = (receivedBorrow && !isCrossed) ? `<div class="math-small-note" style="left: 0px; transform: none; color: #EF4444;">1</div>` : ''; 
        const classes = isCrossed ? 'math-digit math-crossed' : 'math-digit';
        
        html += `<div class="math-digit-container" style="position: relative;">
                    ${borrowBadge + extraTenBadge}
                    <div class="${classes}" data-index="${cIdx}" data-borrow-target="0">${char}</div>
                 </div>`;
    });
    html += `</div>`;

    s.steps.forEach((step, idx) => {
        const sim = simSteps[idx] || { sub: step.sub, remExpected: '', rightPadSub: 0, rightPadRem: 0 };
        const padSub = sim.rightPadSub * 33;
        const padRem = sim.rightPadRem * 33;

        html += `<div class="math-div-step">`;
        html += `<div style="display: flex; flex-direction: column; align-items: flex-end; margin-right: ${padSub}px;">`;
        html += `<div class="math-row math-step-target ${s.activePart === `step-sub-${idx}` ? 'math-div-active' : ''}" data-step-index="${idx}" data-part="step-sub-${idx}">`;
        html += `<div class="math-sign" style="position:relative; left:0; margin-right: 5px;">-</div>`;
        
        const charsSub = step.sub.split('');
        if(charsSub.length===0) html += `<div class="math-digit">&nbsp;</div>`;
        charsSub.forEach(char => html += `<div class="math-digit">${char}</div>`);
        html += `</div>`;
        
        html += `<div class="math-div-subline" style="width: 100%;"></div>`;
        html += `</div>`;
        
        html += `<div class="math-row ${s.activePart === `step-rem-${idx}` ? 'math-div-active' : ''}" data-part="step-rem-${idx}" style="margin-right: ${padRem}px;">`;
        const charsRem = step.rem.split('');
        if(charsRem.length===0) html += `<div class="math-digit">&nbsp;</div>`;
        charsRem.forEach((char, cIdx) => {
            const expectedIndex = sim.remExpected.length - charsRem.length + cIdx;
            const expectedChar = expectedIndex >= 0 ? sim.remExpected[expectedIndex] : '';
            const color = char === expectedChar ? '#10B981' : '#EF4444';
            
            const nextIdx = idx + 1;
            const borrows = s.steps[nextIdx] ? s.steps[nextIdx].borrows : null;
            const isCrossed = borrows && borrows[cIdx];
            const receivedBorrow = borrows && borrows[cIdx - 1]; 
            
            let displayChar = char;
            if (isCrossed) {
                if (receivedBorrow) displayChar = (parseInt(char) + 9).toString(); 
                else displayChar = (parseInt(char) - 1).toString();
            }

            const borrowBadge = isCrossed ? `<div class="math-small-note" style="color: #EF4444;">${displayChar}</div>` : '';
            const extraTenBadge = (receivedBorrow && !isCrossed) ? `<div class="math-small-note" style="left: 0px; transform: none; color: #EF4444;">1</div>` : ''; 
            const classes = isCrossed ? 'math-digit math-crossed' : 'math-digit';

            html += `<div class="math-digit-container" style="position: relative;">
                        ${borrowBadge + extraTenBadge}
                        <div class="${classes}" style="color: ${color}; font-weight:600;" data-index="${cIdx}" data-borrow-target="${nextIdx}">${char}</div>
                     </div>`;
        });
        html += `</div></div>`;
    });
    html += `</div>`;

    html += `<div class="math-div-right">`;
    html += `<div class="math-chave ${s.activePart === 'divisor' ? 'math-div-active' : ''}" data-part="divisor">`;
    const charsDvr = (s.divisor||'').split('');
    if(charsDvr.length===0) html += `<div class="math-digit">&nbsp;</div>`;
    charsDvr.forEach(char => html += `<div class="math-digit">${char}</div>`);
    html += `</div>`;

    html += `<div class="math-quotient ${s.activePart === 'quotient' ? 'math-div-active' : ''}" data-part="quotient">`;
    const charsQuo = (s.quotient||'').split('');
    if(charsQuo.length===0) {
        html += `<div class="math-digit">&nbsp;</div>`;
    } else {
        // CORREÇÃO: Validação da Esquerda para a Direita no Quociente
        charsQuo.forEach((char, idx) => {
            const expectedChar = idx < expQuotient.length ? expQuotient[idx] : '';
            const color = char === expectedChar ? '#10B981' : '#EF4444';
            
            if (char === ',') {
                html += `<div class="math-digit" style="color: ${color}; font-weight:600;">,</div>`;
            } else {
                html += `<div class="math-digit" style="color: ${color}; font-weight:600;">${char}</div>`;
            }
        });
    }
    html += `</div>`;
    html += `</div></div>`;
    
    activeCalcState.el.innerHTML = html;
}

// A função updateCalcOverlay() foi movida para o script.js (Motor Central)

    

// =========================================
// MULTIPLICAÇÃO (LÓGICA EXCLUSIVA)
// =========================================
function handleMulKeydown(e) {
    const bottomLen = activeCalcState.bottomVal.length || 1;

    if (['Tab', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.activeRow === 'top') activeCalcState.activeRow = 'bottom';
        else if (activeCalcState.activeRow === 'bottom') activeCalcState.activeRow = 'partial-0';
        else if (activeCalcState.activeRow.startsWith('partial-')) {
            const pIdx = parseInt(activeCalcState.activeRow.split('-')[1]);
            if (pIdx < bottomLen - 1) activeCalcState.activeRow = `partial-${pIdx + 1}`;
            else if (bottomLen > 1) activeCalcState.activeRow = 'result';
            else activeCalcState.activeRow = 'top';
        }
        else if (activeCalcState.activeRow === 'result') activeCalcState.activeRow = 'top';
        updateCalcOverlay();
        return;
    }

    if (['ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.activeRow === 'bottom') activeCalcState.activeRow = 'top';
        else if (activeCalcState.activeRow === 'partial-0') activeCalcState.activeRow = 'bottom';
        else if (activeCalcState.activeRow.startsWith('partial-')) {
            const pIdx = parseInt(activeCalcState.activeRow.split('-')[1]);
            activeCalcState.activeRow = `partial-${pIdx - 1}`;
        }
        else if (activeCalcState.activeRow === 'result') activeCalcState.activeRow = `partial-${bottomLen - 1}`;
        else if (activeCalcState.activeRow === 'top') {
            activeCalcState.activeRow = bottomLen > 1 ? 'result' : 'partial-0';
        }
        updateCalcOverlay();
        return;
    }

    let val = '';
    if (activeCalcState.activeRow === 'top') val = activeCalcState.topVal;
    else if (activeCalcState.activeRow === 'bottom') val = activeCalcState.bottomVal;
    else if (activeCalcState.activeRow === 'result') val = activeCalcState.resultVal;
    else if (activeCalcState.activeRow.startsWith('partial-')) {
        const pIdx = parseInt(activeCalcState.activeRow.split('-')[1]);
        val = activeCalcState.partials[pIdx] || '';
    }

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        val = (activeCalcState.activeRow === 'top' || activeCalcState.activeRow === 'bottom') ? val + e.key : e.key + val;
    } else if (e.key === ',' || e.key === '.') {
        // PERMITE VÍRGULA MANUAL (CENTAVOS)
        e.preventDefault();
        if (!val.includes(',')) {
            val = (activeCalcState.activeRow === 'top' || activeCalcState.activeRow === 'bottom') ? val + ',' : ',' + val;
        }
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = (activeCalcState.activeRow === 'top' || activeCalcState.activeRow === 'bottom') ? val.slice(0, -1) : val.substring(1);
    } else return;

    if (activeCalcState.activeRow === 'top') activeCalcState.topVal = val;
    else if (activeCalcState.activeRow === 'bottom') activeCalcState.bottomVal = val;
    else if (activeCalcState.activeRow === 'result') activeCalcState.resultVal = val;
    else if (activeCalcState.activeRow.startsWith('partial-')) {
        const pIdx = parseInt(activeCalcState.activeRow.split('-')[1]);
        activeCalcState.partials[pIdx] = val;
    }

    updateCalcOverlay();
}

function renderMulOverlay() {
    const topNumStr = activeCalcState.topVal || '';
    const botNumStr = activeCalcState.bottomVal || '';
    const topNum = parseInt(topNumStr.replace(/\D/g, '') || '0', 10);
    const botNum = parseInt(botNumStr.replace(/\D/g, '') || '0', 10);
    const bottomLen = Math.max(1, botNumStr.replace(/\D/g, '').length);

    // Cálculo dos produtos parciais esperados
    let expectedPartials = [];
    const cleanBotNumStr = botNumStr.replace(/\D/g, '');
    for (let i = 0; i < cleanBotNumStr.length; i++) {
        const digit = parseInt(cleanBotNumStr[cleanBotNumStr.length - 1 - i], 10);
        expectedPartials.push((topNum * digit).toString());
    }
    const rawExpectedResultStr = (topNum * botNum).toString();
    const expectedResultStr = formatNumberWithDots(rawExpectedResultStr);

    // Lógica do Elevado ("Vai um") da Multiplicação
    let carries = {};
    const cleanTopNumStr = topNumStr.replace(/\D/g, '');
    if (activeCalcState.activeRow.startsWith('partial-') && cleanTopNumStr.length > 0) {
        const pIdx = parseInt(activeCalcState.activeRow.split('-')[1]);
        const userPartialStr = activeCalcState.partials[pIdx] || '';
        if (pIdx < cleanBotNumStr.length) {
            const multiplierDigit = parseInt(cleanBotNumStr[cleanBotNumStr.length - 1 - pIdx], 10);
            let carry = 0;
            for (let i = cleanTopNumStr.length - 1; i >= 0; i--) {
                const prod = (parseInt(cleanTopNumStr[i]) * multiplierDigit) + carry;
                carry = Math.floor(prod / 10);
                const colFromRight = cleanTopNumStr.length - i;
                if (carry > 0 && i > 0 && userPartialStr.length >= colFromRight) {
                    carries[i - 1] = carry;
                }
            }
        }
    }

    // Lógica do Elevado da Soma ("Vai um") para a linha de Resultado Final
    let sumCarries = {};
    if (activeCalcState.activeRow === 'result' && bottomLen > 1) {
        const userResultStr = activeCalcState.resultVal || '';
        let carry = 0;
        for (let i = 0; i < rawExpectedResultStr.length; i++) {
            let columnSum = carry;
            for (let p = 0; p < bottomLen; p++) {
                const partialStr = expectedPartials[p] || '0';
                const digitIndex = partialStr.length - 1 - (i - p);
                if (digitIndex >= 0 && digitIndex < partialStr.length) {
                    columnSum += parseInt(partialStr[digitIndex], 10);
                }
            }
            carry = Math.floor(columnSum / 10);
            if (carry > 0 && userResultStr.length >= (i + 1)) {
                sumCarries[i + 1] = carry;
            }
        }
    }

    let html = `<div class="math-grid">`;

    // Multiplicando (Top)
    html += `<div class="math-row top-row" style="${activeCalcState.activeRow === 'top' ? 'border-bottom: 2px solid #D1D5DB;' : ''}" data-part="top">`;
    const formattedTop = formatNumberWithDots(topNumStr);
    const charsTop = formattedTop.split('');
    if (charsTop.length === 0) html += `<div class="math-digit">&nbsp;</div>`;
    
    let origTopIdx = 0;
    charsTop.forEach((char) => {
        if (char === '.') {
            html += `<div class="math-digit" style="color: #60A5FA; font-weight: 600; width: 10px;">.</div>`;
        } else if (char === ',') {
            html += `<div class="math-digit" style="color: #10B981; font-weight: 600; width: 10px;">,</div>`;
        } else {
            const carryBadge = carries[origTopIdx] ? `<div class="math-small-note">+${carries[origTopIdx]}</div>` : '';
            html += `<div class="math-digit-container" style="position: relative;">${carryBadge}<div class="math-digit">${char}</div></div>`;
            origTopIdx++;
        }
    });
    html += `</div>`;

    // Multiplicador (Bottom)
    html += `<div class="math-row bottom-row" style="${activeCalcState.activeRow === 'bottom' ? 'border-bottom: 2px solid #D1D5DB;' : ''}" data-part="bottom">`;
    html += `<div class="math-sign">x</div>`;
    const formattedBot = formatNumberWithDots(botNumStr);
    const charsBot = formattedBot.split('');
    if (charsBot.length === 0) html += `<div class="math-digit">&nbsp;</div>`;
    charsBot.forEach(char => {
        if (char === '.') {
            html += `<div class="math-digit" style="color: #60A5FA; font-weight: 600; width: 10px;">.</div>`;
        } else if (char === ',') {
            html += `<div class="math-digit" style="color: #10B981; font-weight: 600; width: 10px;">,</div>`;
        } else {
            html += `<div class="math-digit">${char}</div>`;
        }
    });
    html += `</div>`;
    html += `<div class="math-grid-line"></div>`;

    const isTypingFactors = activeCalcState.activeRow === 'top' || activeCalcState.activeRow === 'bottom';

    if (!isTypingFactors) {
        const firstPartialStr = activeCalcState.partials[0] || '';

        // Produtos Parciais
        for (let i = 0; i < bottomLen; i++) {
            const rawExpectedPartialStr = expectedPartials[i] || '0';
            const expectedPartialStr = formatNumberWithDots(rawExpectedPartialStr);
            const userPartialStr = activeCalcState.partials[i] || '';
            const formattedUserPartialStr = formatNumberWithDots(userPartialStr);
            const isRowActive = activeCalcState.activeRow === `partial-${i}`;
            
            html += `<div class="math-row" style="${isRowActive ? 'border-bottom: 2px solid #D1D5DB;' : ''}" data-part="partial-${i}">`;
            
            if (bottomLen > 1 && i === bottomLen - 1 && firstPartialStr.length > 0) {
                html += `<div class="math-sign">+</div>`;
            }

            const charsPart = formattedUserPartialStr.split('');
            
            if (i === 0 && activeCalcState.activeRow === 'result' && bottomLen > 1) {
                const maxCarryCol = Math.max(...Object.keys(sumCarries).map(Number), -1);
                const expectedPartLen = rawExpectedPartialStr.length;
                for (let c = maxCarryCol; c >= expectedPartLen; c--) {
                    if (sumCarries[c]) {
                        html += `<div class="math-digit-container" style="position: relative;"><div class="math-small-note">+${sumCarries[c]}</div><div class="math-digit" style="color: transparent;">0</div></div>`;
                    }
                }
            }

            if (charsPart.length === 0) {
                html += `<div class="math-digit">&nbsp;</div>`;
            } else {
                let digitIndexCounter = 0;
                charsPart.forEach((char, index) => {
                    if (char === '.') {
                        html += `<div class="math-digit" style="color: #10B981; font-weight: 600; width: 10px;">.</div>`;
                    } else if (char === ',') {
                        html += `<div class="math-digit" style="color: #10B981; font-weight: 600; width: 10px;">,</div>`;
                    } else {
                        const expectedIndex = expectedPartialStr.length - charsPart.length + index;
                        const expectedChar = expectedIndex >= 0 ? expectedPartialStr[expectedIndex] : '';
                        const colorStyle = char === expectedChar ? 'color: #10B981; font-weight: 600;' : 'color: #EF4444; font-weight: 600;';
                        
                        let sumCarryBadge = '';
                        if (i === 0 && activeCalcState.activeRow === 'result' && bottomLen > 1) {
                            const colFromRight = rawExpectedPartialStr.length - 1 - digitIndexCounter;
                            if (sumCarries[colFromRight]) {
                                sumCarryBadge = `<div class="math-small-note">+${sumCarries[colFromRight]}</div>`;
                            }
                        }

                        html += `<div class="math-digit-container" style="position: relative;">${sumCarryBadge}<div class="math-digit" style="${colorStyle}">${char}</div></div>`;
                        digitIndexCounter++;
                    }
                });
            }
            
            for (let shift = 0; shift < i; shift++) {
                html += `<div class="math-digit" style="color: transparent;">0</div>`;
            }
            html += `</div>`;
        }

        // Resultado Final
        if (bottomLen > 1) {
            html += `<div class="math-grid-line"></div>`;
            html += `<div class="math-row result-row" style="${activeCalcState.activeRow === 'result' ? 'border-bottom: 2px solid #D1D5DB;' : ''}" data-part="result">`;
            const formattedRes = formatNumberWithDots(activeCalcState.resultVal || '');
            const charsRes = formattedRes.split('');
            
            if (charsRes.length === 0) {
                html += `<div class="math-digit">&nbsp;</div>`;
            } else {
                charsRes.forEach((char, index) => {
                    if (char === '.') {
                        html += `<div class="math-digit" style="color: #10B981; font-weight: 600; width: 10px;">.</div>`;
                    } else if (char === ',') {
                        html += `<div class="math-digit" style="color: #10B981; font-weight: 600; width: 10px;">,</div>`;
                    } else {
                        const expectedIndex = expectedResultStr.length - charsRes.length + index;
                        const expectedChar = expectedIndex >= 0 ? expectedResultStr[expectedIndex] : '';
                        const colorStyle = char === expectedChar ? 'color: #10B981; font-weight: 600;' : 'color: #EF4444; font-weight: 600;';
                        html += `<div class="math-digit" style="${colorStyle}">${char}</div>`;
                    }
                });
            }
            html += `</div>`;
        }
    }

    html += `</div>`;
    activeCalcState.el.innerHTML = html;
}

function finalizeCalc() {
    if (!activeCalcState || !activeCalcState.el) return;
    const el = activeCalcState.el;
    
    // Tira o foco do elemento e garante que ele não fique selecionado após carimbar
    el.blur();
    el.classList.remove('selected');
    
    // NOVO: Verifica se o objeto já tem a funcionalidade da Mãozinha. 
    // Só adiciona se for novo (para não duplicar funcionalidades de arrasto ao reativar várias vezes).
    if (!el.classList.contains('floating-obj')) {
        makeObjectSelectable(el);
    }

    // O sistema "esquece" o cálculo ativo (mas os dados ficam a dormir dentro do elemento para o acordarmos mais tarde)
    activeCalcState = null;
}

// =========================================
// POTENCIAÇÃO (NOVA LÓGICA)
// =========================================
function handlePowKeydown(e) {
    if (['Tab', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.activePart === 'base') activeCalcState.activePart = 'exp';
        else if (activeCalcState.activePart === 'exp') activeCalcState.activePart = 'result';
        else activeCalcState.activePart = 'base';
        updateCalcOverlay();
        return;
    }
    if (['ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.activePart === 'base') activeCalcState.activePart = 'result';
        else if (activeCalcState.activePart === 'exp') activeCalcState.activePart = 'base';
        else activeCalcState.activePart = 'exp';
        updateCalcOverlay();
        return;
    }

    let val = activeCalcState[activeCalcState.activePart + 'Val'] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        val = val + e.key; 
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    activeCalcState[activeCalcState.activePart + 'Val'] = val;
    updateCalcOverlay();
}

function renderPowOverlay() {
    const s = activeCalcState;
    const baseStr = s.baseVal || '';
    const expStr = s.expVal || '';
    const resStr = s.resultVal || '';

    // Lógica para validar a cor Verde/Vermelho do resultado
    let expectedResStr = '';
    if (baseStr !== '' && expStr !== '') {
        const baseNum = parseInt(baseStr, 10);
        const expNum = parseInt(expStr, 10);
        // Previne travamentos com expoentes muito gigantescos digitados sem querer
        if (expNum <= 100) { 
             let resNum = Math.pow(baseNum, expNum);
             expectedResStr = formatNumberWithDots(resNum.toString()); 
        }
    }

    let html = `<div style="display: flex; align-items: baseline; gap: 5px;">`;
    
    // Campo da Base
    const isBaseActive = s.activePart === 'base';
    html += `<div data-part="base" style="display: flex; border-bottom: 2px solid ${isBaseActive ? '#D1D5DB' : 'transparent'}; cursor: pointer;">`;
    if (baseStr === '') html += `<div class="math-digit">&nbsp;</div>`;
    else {
        baseStr.split('').forEach(char => {
            html += `<div class="math-digit" style="font-size: 50px; width: auto; min-width: 30px;">${char}</div>`;
        });
    }
    html += `</div>`;

    // Campo do Expoente (Menor e elevado ao topo)
    const isExpActive = s.activePart === 'exp';
    html += `<div data-part="exp" style="display: flex; align-self: flex-start; margin-top: -15px; border-bottom: 2px solid ${isExpActive ? '#D1D5DB' : 'transparent'}; cursor: pointer;">`;
    if (expStr === '') html += `<div class="math-digit" style="font-size: 25px; width: auto; min-width: 20px; color: #60A5FA;">&nbsp;</div>`;
    else {
        expStr.split('').forEach(char => {
            html += `<div class="math-digit" style="font-size: 25px; width: auto; min-width: 15px; color: #60A5FA;">${char}</div>`;
        });
    }
    html += `</div>`;

    // Sinal de Igual
    html += `<div class="math-sign" style="position: relative; left: 0; font-size: 40px; margin: 0 10px;">=</div>`;
    
    // Campo do Resultado Final (Validação Estrita)
    const isResActive = s.activePart === 'result';
    html += `<div data-part="result" style="display: flex; border-bottom: 2px solid ${isResActive ? '#D1D5DB' : 'transparent'}; cursor: pointer;">`;
    
    const formattedResStr = formatNumberWithDots(resStr);
    if (formattedResStr === '') html += `<div class="math-digit">&nbsp;</div>`;
    else {
        const charsRes = formattedResStr.split('');
        let isExact = formattedResStr === expectedResStr; 
        charsRes.forEach((char) => {
            if (char === '.') {
                html += `<div class="math-digit" style="color: #60A5FA; font-weight: 600; width: 15px; font-size: 50px;">.</div>`;
            } else {
                let colorStyle = isExact ? '#10B981' : '#EF4444';
                html += `<div class="math-digit" style="color: ${colorStyle}; font-weight: 600; font-size: 50px; width: auto; min-width: 30px;">${char}</div>`;
            }
        });
    }
    html += `</div>`;

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// RADICIAÇÃO (NOVA LÓGICA)
// =========================================
function handleRootKeydown(e) {
    if (['Tab', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.activePart === 'radicand') activeCalcState.activePart = 'index';
        else if (activeCalcState.activePart === 'index') activeCalcState.activePart = 'result';
        else activeCalcState.activePart = 'radicand';
        updateCalcOverlay();
        return;
    }
    if (['ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.activePart === 'radicand') activeCalcState.activePart = 'result';
        else if (activeCalcState.activePart === 'index') activeCalcState.activePart = 'radicand';
        else activeCalcState.activePart = 'index';
        updateCalcOverlay();
        return;
    }

    let val = activeCalcState[activeCalcState.activePart + 'Val'] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        val = val + e.key; 
    } else if (e.key === ',' || e.key === '.') {
        e.preventDefault();
        if (!val.includes(',')) val = val + ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    activeCalcState[activeCalcState.activePart + 'Val'] = val;
    updateCalcOverlay();
}

function renderRootOverlay() {
    const s = activeCalcState;
    const indexStr = s.indexVal || '';
    const radicandStr = s.radicandVal || '';
    const resStr = s.resultVal || '';

    // Lógica para validar a cor
    let expectedResStr = '';
    if (radicandStr !== '') {
        const radicandNum = parseFloat(radicandStr.replace(',', '.'));
        const indexNum = indexStr === '' ? 2 : parseInt(indexStr, 10);
        if (indexNum > 0) { 
            let resNum = Math.pow(radicandNum, 1 / indexNum);
            resNum = parseFloat(resNum.toFixed(5)); // Evita bugs como 2.9999 na raiz cúbica de 27
            expectedResStr = resNum.toString().replace('.', ','); 
        }
    }

    let html = `<div style="display: flex; align-items: baseline; gap: 2px;">`;
    
    // Campo do Índice (Ex: 3 na Raiz Cúbica)
    const isIndexActive = s.activePart === 'index';
    html += `<div data-part="index" style="display: flex; align-self: flex-start; margin-top: 5px; margin-right: -10px; z-index: 2; border-bottom: 2px solid ${isIndexActive ? '#D1D5DB' : 'transparent'}; cursor: pointer;">`;
    if (indexStr === '') html += `<div class="math-digit" style="font-size: 20px; width: auto; min-width: 15px; color: #9CA3AF;" title="Vazio = Raiz Quadrada">2</div>`;
    else {
        indexStr.split('').forEach(char => html += `<div class="math-digit" style="font-size: 20px; width: auto; min-width: 15px; color: #60A5FA;">${char}</div>`);
    }
    html += `</div>`;

    // Símbolo da Raiz (Baseado em texto/CSS)
    html += `<div style="font-size: 60px; font-weight: 300; color: #60A5FA; line-height: 0.8; padding-top: 15px;">&radic;</div>`;

    // Campo do Radicando (com barra por cima)
    const isRadicandActive = s.activePart === 'radicand';
    html += `<div data-part="radicand" style="display: flex; border-top: 3px solid #60A5FA; padding-top: 5px; margin-top: 12px; border-bottom: 2px solid ${isRadicandActive ? '#D1D5DB' : 'transparent'}; cursor: pointer;">`;
    if (radicandStr === '') html += `<div class="math-digit" style="font-size: 50px; width: auto; min-width: 30px;">&nbsp;</div>`;
    else {
        radicandStr.split('').forEach(char => {
            if (char === ',') html += `<div class="math-digit" style="color: #60A5FA; font-weight: 600; width: 15px; font-size: 50px;">,</div>`;
            else html += `<div class="math-digit" style="font-size: 50px; width: auto; min-width: 30px;">${char}</div>`;
        });
    }
    html += `</div>`;

    // Sinal de Igual
    html += `<div class="math-sign" style="position: relative; left: 0; font-size: 40px; margin: 0 10px;">=</div>`;
    
    // Campo do Resultado (Validação Estrita)
    const isResActive = s.activePart === 'result';
    html += `<div data-part="result" style="display: flex; border-bottom: 2px solid ${isResActive ? '#D1D5DB' : 'transparent'}; cursor: pointer;">`;
    
    if (resStr === '') html += `<div class="math-digit" style="font-size: 50px; width: auto; min-width: 30px;">&nbsp;</div>`;
    else {
        const charsRes = resStr.split('');
        let isExact = resStr === expectedResStr;
        charsRes.forEach((char) => {
            if (char === ',') {
                html += `<div class="math-digit" style="color: #60A5FA; font-weight: 600; width: 15px; font-size: 50px;">,</div>`;
            } else {
                let colorStyle = isExact ? '#10B981' : '#EF4444';
                html += `<div class="math-digit" style="color: ${colorStyle}; font-weight: 600; font-size: 50px; width: auto; min-width: 30px;">${char}</div>`;
            }
        });
    }
    html += `</div></div>`;
    s.el.innerHTML = html;
}

// =========================================
// TEORIA DOS NÚMEROS: MÚLTIPLOS
// =========================================
function handleMultiplesKeydown(e) {
    if (['Tab', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.phase === 1) return;
        let idx = parseInt(activeCalcState.activePart.split('-')[1]);
        if (idx < 9) activeCalcState.activePart = `ans-${idx + 1}`;
        else activeCalcState.activePart = 'ans-0';
        updateCalcOverlay();
        return;
    }
    if (['ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.phase === 1) return;
        let idx = parseInt(activeCalcState.activePart.split('-')[1]);
        if (idx > 0) activeCalcState.activePart = `ans-${idx - 1}`;
        else activeCalcState.activePart = 'ans-9';
        updateCalcOverlay();
        return;
    }

    let val = '';
    if (activeCalcState.activePart === 'base') val = activeCalcState.baseVal;
    else if (activeCalcState.activePart.startsWith('ans-')) {
        let idx = parseInt(activeCalcState.activePart.split('-')[1]);
        val = activeCalcState.answers[idx];
    }

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        val += e.key; 
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    if (activeCalcState.activePart === 'base') activeCalcState.baseVal = val;
    else {
        let idx = parseInt(activeCalcState.activePart.split('-')[1]);
        activeCalcState.answers[idx] = val;
    }
    updateCalcOverlay();
}

function renderMultiplesOverlay() {
    const s = activeCalcState;
    const baseStr = s.baseVal || '';

    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 8px; font-family: 'Poppins', sans-serif; font-size: 28px; line-height: 1.2;">`;

    if (s.phase === 1) {
        html += `<div style="display: flex; align-items: baseline; gap: 10px;">`;
        html += `<div class="math-digit" style="width: auto;">Múltiplos de: </div>`;
        html += `<div data-part="base" style="display: flex; border-bottom: 2px solid #D1D5DB; min-width: 50px; justify-content: center; padding: 0 5px;">`;
        if (baseStr === '') html += `<div class="math-digit">&nbsp;</div>`;
        else baseStr.split('').forEach(c => html += `<div class="math-digit">${c}</div>`);
        html += `</div></div>`;
        html += `<div style="font-size: 14px; color: #6B7280; margin-top: 5px;">(Digite um número e pressione Enter)</div>`;
    } else {
        const baseNum = parseInt(baseStr, 10);
        
        // Título bloqueado (mas stampável no Canvas)
        html += `<div style="display: flex; margin-bottom: 5px;">`;
        html += `<div class="math-digit" style="font-weight: 600; color: #4F46E5; width: auto;">Calculando os Múltiplos de ${baseNum}:</div>`;
        html += `</div>`;

        // Bloco da Tabuada
        html += `<div style="display: flex; flex-direction: column; gap: 8px; margin-left: 20px;">`;
        for (let i = 0; i < 5; i++) {
            const expAns = (baseNum * i).toString();
            const userAns = s.answers[i] || '';
            const isActive = s.activePart === `ans-${i}`;

            html += `<div style="display: flex; align-items: baseline; gap: 8px;">`;
            
            // Lógica (N x i =)
            html += `<div style="display: flex; width: 120px; justify-content: flex-end; gap: 8px;">`;
            html += `<div class="math-digit" style="width: auto;">${baseNum}</div>`;
            html += `<div class="math-sign" style="position: relative; left: 0; color: inherit;">x</div>`;
            html += `<div class="math-digit" style="width: auto;">${i}</div>`;
            html += `<div class="math-sign" style="position: relative; left: 0; color: inherit;">=</div>`;
            html += `</div>`;

            // Resposta do Aluno (Validação Estrita)
            html += `<div data-part="ans-${i}" style="display: flex; border-bottom: 2px solid ${isActive ? '#D1D5DB' : 'transparent'}; min-width: 40px; justify-content: center;">`;
            if (userAns === '') html += `<div class="math-digit">&nbsp;</div>`;
            else {
                let isExact = userAns === expAns; 
                userAns.split('').forEach((c) => {
                    let col = isExact ? '#10B981' : '#EF4444';
                    html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
                });
            }
            html += `</div></div>`;
        }
        html += `</div>`;

        // Linha Divisória
        html += `<div class="math-grid-line" style="width: 100%; height: 2px; background-color: #60A5FA; margin: 15px 0;"></div>`;

        // Bloco do Conjunto
        html += `<div style="display: flex; align-items: baseline; gap: 5px;">`;
        html += `<div class="math-digit" style="font-weight: 600; width: auto;">M(${baseNum})</div>`;
        html += `<div class="math-sign" style="position: relative; left: 0; color: inherit;">=</div>`;
        html += `<div class="math-digit" style="font-weight: 600; width: auto;">{</div>`;
        
        for (let i = 0; i < 5; i++) {
            const expAns = (baseNum * i).toString();
            const userAns = s.answers[i + 5] || '';
            const isActive = s.activePart === `ans-${i+5}`;

            // Resposta do Aluno (Validação Estrita)
            html += `<div data-part="ans-${i+5}" style="display: flex; border-bottom: 2px solid ${isActive ? '#D1D5DB' : 'transparent'}; min-width: 30px; justify-content: center;">`;
            if (userAns === '') html += `<div class="math-digit">&nbsp;</div>`;
            else {
                let isExact = userAns === expAns;
                userAns.split('').forEach((c) => {
                    let col = isExact ? '#10B981' : '#EF4444';
                    html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
                });
            }
            html += `</div>`;
            if (i < 4) html += `<div class="math-sign" style="position: relative; left: 0; margin-right: 5px; color: inherit;">,</div>`;
        }
        html += `<div class="math-sign" style="position: relative; left: 0; margin-left: 5px; color: inherit;">, ... }</div>`;
        html += `</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// TEORIA DOS NÚMEROS: DIVISORES (6º ANO+)
// =========================================

// Função que calcula a grelha perfeita de antemão
function buildDivisorsGrid(num) {
    let n = num;
    let primes = [];
    let lefts = [n];
    let d = 2;
    
    // Fatoração
    while (n > 1) {
        while (n % d === 0) { primes.push(d); n /= d; lefts.push(n); }
        d++; if (d * d > n && n > 1) { primes.push(n); lefts.push(1); break; }
    }
    
    // Cálculos da Direita (Divisores)
    let rights = [];
    let currentDivs = [1];
    let lastPrime = -1;
    let lastAdded = [];

    for (let i = 0; i < primes.length; i++) {
        let p = primes[i];
        let newAdded = [];
        let sourceList = (p === lastPrime) ? lastAdded : currentDivs;
        
        for (let val of sourceList) {
            let mult = val * p;
            newAdded.push(mult);
        }
        rights.push(newAdded);
        currentDivs = currentDivs.concat(newAdded);
        lastPrime = p;
        lastAdded = newAdded;
    }

    // Estado para o aluno preencher (Corrigido o tamanho do array userLeft)
    activeCalcState.grid = {
        lefts: lefts, primes: primes, rights: rights,
        userMid: new Array(primes.length).fill(''),
        userLeft: new Array(primes.length + 1).fill(''),
        userRights: rights.map(row => new Array(row.length).fill(''))
    };
}

function moveToNextDivisorCell() {
    const s = activeCalcState;
    const g = s.grid;
    let parts = s.activePart.split('-');
    let col = parts[0], rIdx = parseInt(parts[1]), cIdx = parseInt(parts[2] || '0');

    // Navegação corrigida: Primo -> Resultado à Esquerda -> Divisores à Direita
    if (col === 'mid') {
        s.activePart = `left-${rIdx + 1}`; 
    }
    else if (col === 'left') {
        let prevRIdx = rIdx - 1;
        if (prevRIdx >= 0 && g.rights[prevRIdx] && g.rights[prevRIdx].length > 0) {
            s.activePart = `right-${prevRIdx}-0`;
        } else if (rIdx < g.primes.length) {
            s.activePart = `mid-${rIdx}`;
        } else {
            finalizeCalc();
        }
    }
    else if (col === 'right') {
        if (cIdx + 1 < g.rights[rIdx].length) s.activePart = `right-${rIdx}-${cIdx + 1}`;
        else if (rIdx + 1 < g.primes.length) s.activePart = `mid-${rIdx + 1}`;
        else finalizeCalc(); // Fim!
    }
}

function handleDivisorsKeydown(e) {
    if (['Tab', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); return; } // Usamos o Enter para navegar
    let val = '';
    const s = activeCalcState;
    if (s.phase === 1) val = s.baseVal;
    else {
        let parts = s.activePart.split('-');
        if (parts[0] === 'mid') val = s.grid.userMid[parts[1]];
        else if (parts[0] === 'left') val = s.grid.userLeft[parts[1]];
        else if (parts[0] === 'right') val = s.grid.userRights[parts[1]][parts[2]];
    }

    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); val += e.key; } 
    else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); } 
    else return;

    if (s.phase === 1) s.baseVal = val;
    else {
        let parts = s.activePart.split('-');
        if (parts[0] === 'mid') s.grid.userMid[parts[1]] = val;
        else if (parts[0] === 'left') s.grid.userLeft[parts[1]] = val;
        else if (parts[0] === 'right') s.grid.userRights[parts[1]][parts[2]] = val;
    }
    updateCalcOverlay();
}

function renderDivisorsOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 8px; font-family: 'Poppins', sans-serif; font-size: 28px; line-height: 1.2;">`;

    if (s.phase === 1) {
        html += `<div style="display: flex; align-items: baseline; gap: 10px;"><div class="math-digit" style="width: auto;">Divisores de: </div>`;
        html += `<div data-part="base" style="display: flex; border-bottom: 2px solid #D1D5DB; min-width: 50px; justify-content: center;">`;
        if ((s.baseVal||'') === '') html += `<div class="math-digit">&nbsp;</div>`;
        else s.baseVal.split('').forEach(c => html += `<div class="math-digit">${c}</div>`);
        html += `</div></div><div style="font-size: 14px; color: #6B7280;">(Digite e pressione Enter)</div>`;
    } else {
        const g = s.grid;
        html += `<div style="display: grid; grid-template-columns: auto 4px auto 4px auto; gap: 5px 15px; position: relative; margin-top: 20px;">`;
        
        const totalRows = g.primes.length + 2; 

        // Linhas verticais do traço 
        html += `<div class="math-vline" style="grid-column: 2; grid-row: 2 / span ${totalRows - 1}; background-color: #4F46E5; width: 3px; height: 100%;"></div>`;
        html += `<div class="math-vline" style="grid-column: 4; grid-row: 1 / span ${totalRows}; background-color: #10B981; width: 3px; height: 100%;"></div>`;

        // Linha 1 (O '1' fixo na direita)
        html += `<div style="grid-column: 5; grid-row: 1; margin-bottom: 5px; display: flex; justify-content: flex-start; padding-left: 8px;"><div class="math-digit" style="font-weight: 600;">1</div></div>`;

        // Linhas iterativas
        for (let i = 0; i < g.primes.length; i++) {
            const currentRow = i + 2;

            // Coluna 1 (Esquerda)
            if (i === 0) {
                html += `<div style="grid-column: 1; grid-row: ${currentRow}; display: flex; justify-content: flex-end; align-items: flex-start; padding-top: 2px;">`;
                g.lefts[0].toString().split('').forEach(c => html += `<div class="math-digit" style="font-weight: 600;">${c}</div>`);
                html += `</div>`;
            } else {
                let eLeft = g.lefts[i].toString();
                let uLeft = g.userLeft[i] || '';
                let aLeft = s.activePart === `left-${i}` ? 'border-bottom: 2px solid #D1D5DB;' : '';
                html += `<div data-part="left-${i}" style="grid-column: 1; grid-row: ${currentRow}; display: flex; ${aLeft} min-width: 40px; justify-content: flex-end; cursor: pointer; align-items: flex-start; padding-top: 2px;">`;
                if (uLeft === '') html += `<div class="math-digit">&nbsp;</div>`;
                else uLeft.split('').forEach((c) => {
                    let col = (uLeft === eLeft) ? '#10B981' : '#EF4444'; // VALIDAÇÃO ESTRITA
                    html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
                });
                html += `</div>`;
            }

            // Coluna 2 (Primos no meio)
            let eMid = g.primes[i].toString();
            let uMid = g.userMid[i] || '';
            let aMid = s.activePart === `mid-${i}` ? 'border-bottom: 2px solid #D1D5DB;' : '';
            html += `<div data-part="mid-${i}" style="grid-column: 3; grid-row: ${currentRow}; display: flex; ${aMid} min-width: 30px; justify-content: center; cursor: pointer; align-items: flex-start; padding-top: 2px;">`;
            if (uMid === '') html += `<div class="math-digit">&nbsp;</div>`;
            else uMid.split('').forEach((c) => {
                let col = (uMid === eMid) ? '#10B981' : '#EF4444'; // VALIDAÇÃO ESTRITA
                html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
            });
            html += `</div>`;

            // Coluna 3 (Divisores)
            html += `<div style="grid-column: 5; grid-row: ${currentRow}; display: flex; gap: 15px; flex-wrap: nowrap; align-items: flex-start; padding-top: 2px;">`;
            for (let j = 0; j < g.rights[i].length; j++) {
                let eRight = g.rights[i][j].toString();
                let uRight = g.userRights[i][j] || '';
                let aRight = s.activePart === `right-${i}-${j}` ? 'border-bottom: 2px solid #D1D5DB;' : '';
                html += `<div data-part="right-${i}-${j}" style="display: flex; ${aRight} min-width: 30px; justify-content: center; cursor: pointer;">`;
                if (uRight === '') html += `<div class="math-digit">&nbsp;</div>`;
                else uRight.split('').forEach((c) => {
                    let col = (uRight === eRight) ? '#10B981' : '#EF4444'; // VALIDAÇÃO ESTRITA
                    html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
                });
                html += `</div>`;
            }
            html += `</div>`;
        }

        // A ÚLTIMA LINHA (Onde fica o '1' final na esquerda)
        let lastI = g.primes.length;
        let currentRow = lastI + 2;
        let eLeftLast = g.lefts[lastI].toString(); 
        let uLeftLast = g.userLeft[lastI] || '';
        let aLeftLast = s.activePart === `left-${lastI}` ? 'border-bottom: 2px solid #D1D5DB;' : '';
        html += `<div data-part="left-${lastI}" style="grid-column: 1; grid-row: ${currentRow}; display: flex; ${aLeftLast} min-width: 40px; justify-content: flex-end; cursor: pointer; align-items: flex-start; padding-top: 2px;">`;
        if (uLeftLast === '') html += `<div class="math-digit">&nbsp;</div>`;
        else uLeftLast.split('').forEach((c) => {
            let col = (uLeftLast === eLeftLast) ? '#10B981' : '#EF4444'; // VALIDAÇÃO ESTRITA
            html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
        });
        html += `</div>`;

        html += `</div>`;
    }
    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// TEORIA DOS NÚMEROS: CRITÉRIOS DE DIVISIBILIDADE
// =========================================
function handleDivisibilityKeydown(e) {
    if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.phase === 1) return;
        let idx = parseInt(activeCalcState.activePart.split('-')[1]);
        if (idx < activeCalcState.correctSet.length - 1) activeCalcState.activePart = `ans-${idx + 1}`;
        else activeCalcState.activePart = 'ans-0';
        updateCalcOverlay();
        return;
    }
    if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.phase === 1) return;
        let idx = parseInt(activeCalcState.activePart.split('-')[1]);
        if (idx > 0) activeCalcState.activePart = `ans-${idx - 1}`;
        else activeCalcState.activePart = `ans-${activeCalcState.correctSet.length - 1}`;
        updateCalcOverlay();
        return;
    }

    let val = '';
    if (activeCalcState.phase === 1) {
        val = activeCalcState.baseVal;
        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); val += e.key; } 
        else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
        activeCalcState.baseVal = val;
    } else {
        let idx = parseInt(activeCalcState.activePart.split('-')[1]);
        val = activeCalcState.answers[idx] || '';

        // Limite dinâmico: o divisor pode ter até o tamanho do próprio número
        const maxLen = activeCalcState.baseVal.length + 1;

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < maxLen) val += e.key; 
            activeCalcState.answers[idx] = val;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
            activeCalcState.answers[idx] = val;
        }
    }
    updateCalcOverlay();
}

function renderDivisibilityOverlay() {
    const s = activeCalcState;
    const baseStr = s.baseVal || '';

    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 8px; font-family: 'Poppins', sans-serif; font-size: 28px; line-height: 1.2;">`;

    if (s.phase === 1) {
        html += `<div style="display: flex; align-items: baseline; gap: 10px;">`;
        html += `<div class="math-digit" style="width: auto;">Conjunto dos Divisores de: </div>`;
        html += `<div data-part="base" style="display: flex; border-bottom: 2px solid #D1D5DB; min-width: 50px; justify-content: center; padding: 0 5px;">`;
        if (baseStr === '') html += `<div class="math-digit">&nbsp;</div>`;
        else baseStr.split('').forEach(c => html += `<div class="math-digit">${c}</div>`);
        html += `</div></div>`;
        html += `<div style="font-size: 14px; color: #6B7280; margin-top: 5px;">(Digite um número e pressione Enter)</div>`;
    } else {
        const baseNum = parseInt(baseStr, 10);
        
        // Permite quebrar a linha (flex-wrap) caso o número tenha muitos divisores
        html += `<div style="display: flex; align-items: baseline; gap: 5px; flex-wrap: wrap;">`;
        
        html += `<div class="math-digit" style="font-weight: 600; color: #4F46E5; width: auto;">D(${baseNum})</div>`;
        html += `<div class="math-sign" style="position: relative; left: 0; color: inherit;">=</div>`;
        html += `<div class="math-digit" style="font-weight: 600; width: auto; margin-left: 5px;">{</div>`;

        if (s.correctSet.length === 0) {
            html += `<div class="math-digit" style="color: #9CA3AF; width: auto; margin: 0 5px;">Nenhum</div>`;
        } else {
            for (let i = 0; i < s.correctSet.length; i++) {
                const expAns = s.correctSet[i].toString();
                const userAns = s.answers[i] || '';
                const isActive = s.activePart === `ans-${i}`;

                html += `<div data-part="ans-${i}" style="display: flex; border-bottom: 2px solid ${isActive ? '#D1D5DB' : 'transparent'}; min-width: 30px; justify-content: center;">`;
                if (userAns === '') html += `<div class="math-digit">&nbsp;</div>`;
                else {
                    // Validação Estrita! (Verde apenas se a string for 100% igual ao divisor esperado)
                    let isExact = userAns === expAns;
                    userAns.split('').forEach((c) => {
                        let col = isExact ? '#10B981' : '#EF4444';
                        html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
                    });
                }
                html += `</div>`;
                
                // Vírgula separadora
                if (i < s.correctSet.length - 1) {
                    html += `<div class="math-sign" style="position: relative; left: 0; margin-right: 5px; color: inherit;">,</div>`;
                }
            }
        }
        
        html += `<div class="math-digit" style="font-weight: 600; width: auto; margin-left: 5px;">}</div>`;
        html += `</div>`;
        
        if (s.correctSet.length > 0) {
             html += `<div style="font-size: 14px; color: #6B7280; margin-top: 5px;">(Preencha com todos os divisores em ordem crescente. Pressione Enter para avançar)</div>`;
        }
    }

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// TEORIA DOS NÚMEROS: PRIMOS E COMPOSTOS
// =========================================
function handlePrimesKeydown(e) {
    if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.phase === 1) return;
        let idx = parseInt(activeCalcState.activePart.split('-')[1]);
        if (idx < activeCalcState.correctSet.length - 1) activeCalcState.activePart = `ans-${idx + 1}`;
        else activeCalcState.activePart = 'ans-0';
        updateCalcOverlay();
        return;
    }
    if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.phase === 1) return;
        let idx = parseInt(activeCalcState.activePart.split('-')[1]);
        if (idx > 0) activeCalcState.activePart = `ans-${idx - 1}`;
        else activeCalcState.activePart = `ans-${activeCalcState.correctSet.length - 1}`;
        updateCalcOverlay();
        return;
    }

    let val = '';
    if (activeCalcState.phase === 1) {
        val = activeCalcState.baseVal;
        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); val += e.key; } 
        else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
        activeCalcState.baseVal = val;
    } else {
        let idx = parseInt(activeCalcState.activePart.split('-')[1]);
        val = activeCalcState.answers[idx] || '';
        
        const maxLen = activeCalcState.baseVal.length + 1;

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < maxLen) val += e.key; 
            activeCalcState.answers[idx] = val;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
            activeCalcState.answers[idx] = val;
        }
    }
    updateCalcOverlay();
}

function renderPrimesOverlay() {
    const s = activeCalcState;
    const baseStr = s.baseVal || '';

    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 8px; font-family: 'Poppins', sans-serif; font-size: 28px; line-height: 1.2;">`;

    if (s.phase === 1) {
        html += `<div style="display: flex; align-items: baseline; gap: 10px;">`;
        html += `<div class="math-digit" style="width: auto;">Analisar número: </div>`;
        html += `<div data-part="base" style="display: flex; border-bottom: 2px solid #D1D5DB; min-width: 50px; justify-content: center; padding: 0 5px;">`;
        if (baseStr === '') html += `<div class="math-digit">&nbsp;</div>`;
        else baseStr.split('').forEach(c => html += `<div class="math-digit">${c}</div>`);
        html += `</div></div>`;
        html += `<div style="font-size: 14px; color: #6B7280; margin-top: 5px;">(Digite um número e pressione Enter)</div>`;
    } else {
        const baseNum = parseInt(baseStr, 10);
        
        html += `<div style="display: flex; align-items: baseline; gap: 5px; flex-wrap: wrap;">`;
        html += `<div class="math-digit" style="font-weight: 600; color: #4F46E5; width: auto;">D(${baseNum})</div>`;
        html += `<div class="math-sign" style="position: relative; left: 0; color: inherit;">=</div>`;
        html += `<div class="math-digit" style="font-weight: 600; width: auto; margin-left: 5px;">{</div>`;

        let allCorrect = true;

        for (let i = 0; i < s.correctSet.length; i++) {
            const expAns = s.correctSet[i].toString();
            const userAns = s.answers[i] || '';
            const isActive = s.activePart === `ans-${i}`;

            if (userAns !== expAns) allCorrect = false;

            html += `<div data-part="ans-${i}" style="display: flex; border-bottom: 2px solid ${isActive ? '#D1D5DB' : 'transparent'}; min-width: 30px; justify-content: center;">`;
            if (userAns === '') html += `<div class="math-digit">&nbsp;</div>`;
            else {
                let isExact = userAns === expAns;
                userAns.split('').forEach((c) => {
                    let col = isExact ? '#10B981' : '#EF4444';
                    html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
                });
            }
            html += `</div>`;
            
            if (i < s.correctSet.length - 1) {
                html += `<div class="math-sign" style="position: relative; left: 0; margin-right: 5px; color: inherit;">,</div>`;
            }
        }
        
        if (s.isSpecial) {
            if (allCorrect) html += `<div class="math-digit" style="font-weight: 600; width: auto; margin-left: 5px;">}</div>`;
        } else if (allCorrect) {
            if (s.isPrime) {
                html += `<div class="math-digit" style="font-weight: 600; width: auto; margin-left: 5px;">}</div>`; 
            } else {
                html += `<div class="math-digit" style="font-weight: 600; width: auto; margin-left: 5px;">, ... }</div>`; 
            }
        }

        html += `</div>`;
        
        if (allCorrect) {
            html += `<div style="display: flex; align-items: baseline; gap: 8px; margin-top: 10px;">`;
            html += `<div class="math-digit" style="font-weight: 600; width: auto; color: #374151;">Portanto, ${baseNum} é</div>`;
            if (s.isSpecial) {
                html += `<div class="math-digit" style="font-weight: 600; width: auto; color: #EF4444; background: rgba(239, 68, 68, 0.1); border: 2px dashed #EF4444; padding: 2px 10px; border-radius: 6px;">NEM PRIMO, NEM COMPOSTO</div>`;
            } else if (s.isPrime) {
                html += `<div class="math-digit" style="font-weight: 600; width: auto; color: #10B981; background: rgba(16, 185, 129, 0.1); border: 2px dashed #10B981; padding: 2px 10px; border-radius: 6px;">PRIMO</div>`;
            } else {
                html += `<div class="math-digit" style="font-weight: 600; width: auto; color: #F59E0B; background: rgba(245, 158, 11, 0.1); border: 2px dashed #F59E0B; padding: 2px 10px; border-radius: 6px;">COMPOSTO</div>`;
            }
            html += `</div>`;
            html += `<div style="font-size: 14px; color: #6B7280; margin-top: 5px;">(Pressione Enter para registar no quadro)</div>`;
        } else {
            html += `<div style="font-size: 14px; color: #6B7280; margin-top: 5px;">(Encontre o menor divisor, em ordem crescente)</div>`;
        }
    }

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// TEORIA DOS NÚMEROS: MMC (MÍNIMO MÚLTIPLO COMUM)
// =========================================
function buildMmcGrid(initialNums) {
    let lefts = [[...initialNums]]; // Ex: [ [12, 15] ]
    let rights = []; 
    let currentNums = [...initialNums];

    // Enquanto houver algum número maior que 1, continua a fatorar
    while (currentNums.some(n => n > 1)) {
        let p = 2;
        // Encontra o menor primo que divide pelo menos um dos números
        while (!currentNums.some(n => n % p === 0)) { p++; }
        rights.push(p);

        // Divide quem der, repete quem não der
        let nextNums = currentNums.map(n => (n % p === 0) ? (n / p) : n);
        lefts.push([...nextNums]);
        currentNums = nextNums;
    }

    activeCalcState.grid = {
        initialNums,
        lefts,       // As linhas da esquerda
        rights,      // A coluna da direita (primos)
        userLefts: lefts.map(row => row.map(() => '')),
        userRights: rights.map(() => ''),
        userResult: '',
        mmcExpected: rights.reduce((a, b) => a * b, 1).toString() // Multiplica todos os primos
    };
}

function moveToNextMmcCell() {
    const s = activeCalcState;
    const g = s.grid;
    
    // Se estava na direita (primo), vai para o primeiro número da esquerda na próxima linha
    if (s.activePart.startsWith('right-')) {
        let rIdx = parseInt(s.activePart.split('-')[1]);
        s.activePart = `left-${rIdx + 1}-0`;
    } 
    // Se estava na esquerda, avança para o próximo número da esquerda
    else if (s.activePart.startsWith('left-')) {
        let parts = s.activePart.split('-');
        let rIdx = parseInt(parts[1]);
        let cIdx = parseInt(parts[2]);
        
        if (cIdx + 1 < g.lefts[rIdx].length) {
            s.activePart = `left-${rIdx}-${cIdx + 1}`;
        } else {
            // Chegou ao fim da linha da esquerda. 
            // Se for a última linha (tudo 1), vai pro resultado. Senão, vai pedir o próximo primo.
            if (rIdx === g.lefts.length - 1) s.activePart = 'result';
            else s.activePart = `right-${rIdx}`;
        }
    } else if (s.activePart === 'result') {
        finalizeCalc();
    }
}

function handleMmcKeydown(e) {
    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        return; // No MMC o Enter é obrigatório para não saltar os passos lógicos
    }

    let val = '';
    if (activeCalcState.phase === 1) {
        val = activeCalcState.baseVal;
        // Na fase 1, aceita números, vírgula e espaço (Ex: "12, 15, 20")
        if (/^[0-9, ]$/.test(e.key)) { e.preventDefault(); val += e.key; } 
        else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
        activeCalcState.baseVal = val;
    } else {
        if (activeCalcState.activePart === 'result') val = activeCalcState.grid.userResult || '';
        else if (activeCalcState.activePart.startsWith('right-')) {
            let rIdx = parseInt(activeCalcState.activePart.split('-')[1]);
            val = activeCalcState.grid.userRights[rIdx] || '';
        } else if (activeCalcState.activePart.startsWith('left-')) {
            let parts = activeCalcState.activePart.split('-');
            let rIdx = parseInt(parts[1]);
            let cIdx = parseInt(parts[2]);
            val = activeCalcState.grid.userLefts[rIdx][cIdx] || '';
        }

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;

        if (activeCalcState.activePart === 'result') activeCalcState.grid.userResult = val;
        else if (activeCalcState.activePart.startsWith('right-')) {
            let rIdx = parseInt(activeCalcState.activePart.split('-')[1]);
            activeCalcState.grid.userRights[rIdx] = val;
        } else if (activeCalcState.activePart.startsWith('left-')) {
            let parts = activeCalcState.activePart.split('-');
            let rIdx = parseInt(parts[1]);
            let cIdx = parseInt(parts[2]);
            activeCalcState.grid.userLefts[rIdx][cIdx] = val;
        }
    }
    updateCalcOverlay();
}

function renderMmcOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 8px; font-family: 'Poppins', sans-serif; font-size: 28px; line-height: 1.2;">`;

    if (s.phase === 1) {
        html += `<div style="display: flex; align-items: baseline; gap: 10px;">`;
        html += `<div class="math-digit" style="width: auto;">Calcular MMC de: </div>`;
        html += `<div data-part="base" style="display: flex; border-bottom: 2px solid #D1D5DB; min-width: 100px; justify-content: center; padding: 0 5px;">`;
        if ((s.baseVal||'') === '') html += `<div class="math-digit">&nbsp;</div>`;
        else s.baseVal.split('').forEach(c => html += `<div class="math-digit">${c}</div>`);
        html += `</div></div>`;
        html += `<div style="font-size: 14px; color: #6B7280; margin-top: 5px;">(Separe os números por vírgula. Ex: 12, 15)</div>`;
    } else {
        const g = s.grid;
        html += `<div style="display: grid; grid-template-columns: auto 4px auto; gap: 5px 15px; position: relative; margin-top: 20px;">`;
        
        const totalRows = g.lefts.length;

        // Linha vertical do traço (sempre visível)
        html += `<div class="math-vline" style="grid-column: 2; grid-row: 1 / span ${totalRows}; background-color: #10B981; width: 3px; height: 100%;"></div>`;

        for (let i = 0; i < totalRows; i++) {
            // --- ESQUERDA (NÚMEROS) ---
            html += `<div style="grid-column: 1; grid-row: ${i + 1}; display: flex; justify-content: flex-end; align-items: flex-start; gap: 10px;">`;
            for (let j = 0; j < g.lefts[i].length; j++) {
                let eLeft = g.lefts[i][j].toString();
                
                if (i === 0) {
                    // 1ª Linha é estática (Os números que o aluno escolheu no início)
                    html += `<div style="display: flex;">`;
                    eLeft.split('').forEach(c => html += `<div class="math-digit" style="font-weight: 600;">${c}</div>`);
                    html += `</div>`;
                } else {
                    // Linhas interativas
                    let uLeft = g.userLefts[i][j] || '';
                    let aLeft = s.activePart === `left-${i}-${j}` ? 'border-bottom: 2px solid #D1D5DB;' : '';
                    html += `<div data-part="left-${i}-${j}" style="display: flex; ${aLeft} min-width: 30px; justify-content: center;">`;
                    if (uLeft === '') html += `<div class="math-digit">&nbsp;</div>`;
                    else uLeft.split('').forEach(c => {
                        let col = (uLeft === eLeft) ? '#10B981' : '#EF4444';
                        html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
                    });
                    html += `</div>`;
                }
                
                // Coloca a vírgula, exceto no último número
                if (j < g.lefts[i].length - 1) {
                    html += `<div class="math-sign" style="position: relative; left: 0; color: inherit;">,</div>`;
                }
            }
            html += `</div>`;

            // --- DIREITA (FATORES PRIMOS) ---
            if (i < g.rights.length) {
                let eRight = g.rights[i].toString();
                let uRight = g.userRights[i] || '';
                let aRight = s.activePart === `right-${i}` ? 'border-bottom: 2px solid #D1D5DB;' : '';
                html += `<div data-part="right-${i}" style="grid-column: 3; grid-row: ${i + 1}; display: flex; ${aRight} min-width: 30px; justify-content: flex-start;">`;
                if (uRight === '') html += `<div class="math-digit">&nbsp;</div>`;
                else uRight.split('').forEach(c => {
                    let col = (uRight === eRight) ? '#10B981' : '#EF4444';
                    html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
                });
                html += `</div>`;
            }
        }
        html += `</div>`;

        // --- LINHA FINAL: RESULTADO DO MMC ---
        html += `<div class="math-grid-line" style="width: 100%; height: 2px; background-color: #60A5FA; margin: 15px 0;"></div>`;
        html += `<div style="display: flex; align-items: baseline; gap: 10px;">`;
        html += `<div class="math-digit" style="font-weight: 600; width: auto; color: #4F46E5;">MMC = </div>`;
        
        let uRes = g.userResult || '';
        let aRes = s.activePart === 'result' ? 'border-bottom: 2px solid #D1D5DB;' : '';
        html += `<div data-part="result" style="display: flex; ${aRes} min-width: 50px; justify-content: center;">`;
        if (uRes === '') html += `<div class="math-digit">&nbsp;</div>`;
        else {
            let isExact = (uRes === g.mmcExpected);
            uRes.split('').forEach(c => {
                let col = isExact ? '#10B981' : '#EF4444';
                html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
            });
        }
        html += `</div></div>`;
        html += `<div style="font-size: 14px; color: #6B7280; margin-top: 5px;">(Pressione Enter a cada passo para resolver e carimbar)</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// TEORIA DOS NÚMEROS: MDC (MÁXIMO DIVISOR COMUM)
// =========================================
function buildMdcGrid(initialNums) {
    // Garante que só processa números reais e válidos
    const validNums = initialNums.filter(n => !isNaN(n) && n > 0);
    if (validNums.length === 0) return;

    let lefts = [[...validNums]]; 
    let rights = []; 
    let commonFlags = []; 
    let currentNums = [...validNums];

    // Enquanto algum número puder ser dividido (for maior que 1)
    while (currentNums.some(n => n > 1)) {
        let p = 2;
        // Encontra o menor primo que consiga dividir pelo menos um dos números
        while (!currentNums.some(n => n % p === 0)) { p++; }
        
        // Regra do MDC: Verifica se o primo escolhido dividiu TODOS os números nesta linha
        let isCommon = currentNums.every(n => n % p === 0);
        
        rights.push(p);
        commonFlags.push(isCommon);

        // Divide quem for divisível, os restantes repetem na próxima linha
        let nextNums = currentNums.map(n => (n % p === 0) ? (n / p) : n);
        lefts.push([...nextNums]);
        currentNums = nextNums;
    }

    // Calcula o MDC esperado multiplicando os primos marcados (isCommon)
    let mdc = 1;
    let foundCommon = false;
    for (let i = 0; i < rights.length; i++) {
        if (commonFlags[i]) {
            mdc *= rights[i];
            foundCommon = true;
        }
    }
    
    // Se nenhum primo dividiu todos ao mesmo tempo, o MDC é 1 (números primos entre si)
    if (!foundCommon) mdc = 1;

    activeCalcState.grid = {
        initialNums: validNums,
        lefts: lefts,       
        rights: rights,      
        commonFlags: commonFlags, 
        userLefts: lefts.map(row => row.map(() => '')),
        userRights: rights.map(() => ''),
        userResult: '',
        mdcExpected: mdc.toString() 
    };
}

function moveToNextMdcCell() {
    const s = activeCalcState;
    if (!s || !s.grid) return;
    
    const g = s.grid;
    
    if (s.activePart.startsWith('right-')) {
        let rIdx = parseInt(s.activePart.split('-')[1]);
        s.activePart = `left-${rIdx + 1}-0`;
    } 
    else if (s.activePart.startsWith('left-')) {
        let parts = s.activePart.split('-');
        let rIdx = parseInt(parts[1]);
        let cIdx = parseInt(parts[2]);
        
        if (cIdx + 1 < g.lefts[rIdx].length) {
            s.activePart = `left-${rIdx}-${cIdx + 1}`;
        } else {
            // Se chegou ao fim da linha, decide se vai para a direita (pedir primo) ou se acabou
            if (rIdx === g.lefts.length - 1) s.activePart = 'result';
            else s.activePart = `right-${rIdx}`;
        }
    } else if (s.activePart === 'result') {
        finalizeCalc();
    }
}

function handleMdcKeydown(e) {
    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        return; 
    }

    let val = '';
    if (activeCalcState.phase === 1) {
        val = activeCalcState.baseVal;
        // Na primeira fase, permite números, vírgulas e espaços
        if (/^[0-9, ]$/.test(e.key)) { 
            e.preventDefault(); 
            val += e.key; 
        } else if (e.key === 'Backspace' || e.key === 'Delete') { 
            e.preventDefault(); 
            val = val.slice(0, -1); 
        }
        activeCalcState.baseVal = val;
    } else {
        // Se a grelha não estiver criada por algum motivo, não faz nada
        if (!activeCalcState.grid) return;

        if (activeCalcState.activePart === 'result') {
            val = activeCalcState.grid.userResult || '';
        } else if (activeCalcState.activePart.startsWith('right-')) {
            let rIdx = parseInt(activeCalcState.activePart.split('-')[1]);
            val = activeCalcState.grid.userRights[rIdx] || '';
        } else if (activeCalcState.activePart.startsWith('left-')) {
            let parts = activeCalcState.activePart.split('-');
            let rIdx = parseInt(parts[1]);
            let cIdx = parseInt(parts[2]);
            val = activeCalcState.grid.userLefts[rIdx][cIdx] || '';
        }

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else {
            return;
        }

        // Guarda o valor no lugar certo
        if (activeCalcState.activePart === 'result') {
            activeCalcState.grid.userResult = val;
        } else if (activeCalcState.activePart.startsWith('right-')) {
            let rIdx = parseInt(activeCalcState.activePart.split('-')[1]);
            activeCalcState.grid.userRights[rIdx] = val;
        } else if (activeCalcState.activePart.startsWith('left-')) {
            let parts = activeCalcState.activePart.split('-');
            let rIdx = parseInt(parts[1]);
            let cIdx = parseInt(parts[2]);
            activeCalcState.grid.userLefts[rIdx][cIdx] = val;
        }
    }
    updateCalcOverlay();
}

function renderMdcOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 8px; font-family: 'Poppins', sans-serif; font-size: 28px; line-height: 1.2;">`;

    if (s.phase === 1) {
        html += `<div style="display: flex; align-items: baseline; gap: 10px;">`;
        html += `<div class="math-digit" style="width: auto;">Calcular MDC de: </div>`;
        html += `<div data-part="base" style="display: flex; border-bottom: 2px solid #D1D5DB; min-width: 100px; justify-content: center; padding: 0 5px;">`;
        if ((s.baseVal||'') === '') html += `<div class="math-digit">&nbsp;</div>`;
        else s.baseVal.split('').forEach(c => html += `<div class="math-digit">${c}</div>`);
        html += `</div></div>`;
        html += `<div style="font-size: 14px; color: #6B7280; margin-top: 5px;">(Separe os números por vírgula. Ex: 12, 18)</div>`;
    } else if (s.phase === 2 && s.grid) {
        const g = s.grid;
        html += `<div style="display: grid; grid-template-columns: auto 4px auto; gap: 5px 15px; position: relative; margin-top: 20px;">`;
        
        const totalRows = g.lefts.length;

        // Linha do traço de decomposição
        html += `<div class="math-vline" style="grid-column: 2; grid-row: 1 / span ${totalRows}; background-color: #10B981; width: 3px; height: 100%;"></div>`;

        for (let i = 0; i < totalRows; i++) {
            // Lado Esquerdo (Os números)
            html += `<div style="grid-column: 1; grid-row: ${i + 1}; display: flex; justify-content: flex-end; align-items: flex-start; gap: 10px; min-height: 35px;">`;
            for (let j = 0; j < g.lefts[i].length; j++) {
                let eLeft = g.lefts[i][j].toString();
                
                if (i === 0) {
                    html += `<div style="display: flex; align-items: center;">`;
                    eLeft.split('').forEach(c => html += `<div class="math-digit" style="font-weight: 600;">${c}</div>`);
                    html += `</div>`;
                } else {
                    let uLeft = g.userLefts[i][j] || '';
                    let aLeft = s.activePart === `left-${i}-${j}` ? 'border-bottom: 2px solid #D1D5DB;' : '';
                    html += `<div data-part="left-${i}-${j}" style="display: flex; align-items: center; ${aLeft} min-width: 30px; justify-content: center;">`;
                    if (uLeft === '') html += `<div class="math-digit">&nbsp;</div>`;
                    else uLeft.split('').forEach(c => {
                        let col = (uLeft === eLeft) ? '#10B981' : '#EF4444';
                        html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
                    });
                    html += `</div>`;
                }
                
                if (j < g.lefts[i].length - 1) {
                    html += `<div class="math-sign" style="position: relative; left: 0; color: inherit;">,</div>`;
                }
            }
            html += `</div>`;

            // Lado Direito (Os Fatores Primos)
            if (i < g.rights.length) {
                let isCommon = g.commonFlags[i];
                let eRight = g.rights[i].toString();
                let uRight = g.userRights[i] || '';
                let aRight = s.activePart === `right-${i}` ? 'border-bottom: 2px solid #D1D5DB;' : '';
                
                html += `<div data-part="right-${i}" style="grid-column: 3; grid-row: ${i + 1}; display: flex; align-items: center; justify-content: flex-start; ${aRight} min-width: 30px;">`;
                if (uRight === '') html += `<div class="math-digit">&nbsp;</div>`;
                else {
                    let isExact = (uRight === eRight);
                    // A CORREÇÃO ESTÁ AQUI: Agora a caixa interna mantém o 'display: flex' mesmo sem círculo
                    let circleStyle = (isCommon && isExact) ? 'border: 2px solid #F59E0B; border-radius: 50%; padding: 0 4px;' : '';
                    
                    html += `<div style="display: flex; align-items: center; justify-content: center; ${circleStyle}">`;
                    uRight.split('').forEach(c => {
                        let col = isExact ? (isCommon ? '#F59E0B' : '#10B981') : '#EF4444';
                        html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
                    });
                    html += `</div>`;
                }
                html += `</div>`;
            }
        }
        html += `</div>`;

        // Linha final do resultado
        html += `<div class="math-grid-line" style="width: 100%; height: 2px; background-color: #60A5FA; margin: 15px 0;"></div>`;
        html += `<div style="display: flex; align-items: baseline; gap: 10px;">`;
        html += `<div class="math-digit" style="font-weight: 600; width: auto; color: #F59E0B;">MDC = </div>`;
        
        let uRes = g.userResult || '';
        let aRes = s.activePart === 'result' ? 'border-bottom: 2px solid #D1D5DB;' : '';
        html += `<div data-part="result" style="display: flex; ${aRes} min-width: 50px; justify-content: center;">`;
        if (uRes === '') html += `<div class="math-digit">&nbsp;</div>`;
        else {
            let isExact = (uRes === g.mdcExpected);
            uRes.split('').forEach(c => {
                let col = isExact ? '#10B981' : '#EF4444';
                html += `<div class="math-digit" style="color: ${col}; font-weight: 600;">${c}</div>`;
            });
        }
        html += `</div></div>`;
        html += `<div style="font-size: 14px; color: #6B7280; margin-top: 5px;">(Apenas os números circulados a <strong style="color: #F59E0B;">laranja</strong> fazem parte do MDC)</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// SISTEMA ROMANO (NOVA FUNÇÃO)
// =========================================
function handleRomanKeydown(e) {
    if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.phase === 1) return;
        if (activeCalcState.activePart.startsWith('ans-')) {
            let idx = parseInt(activeCalcState.activePart.split('-')[1]);
            if (idx < activeCalcState.decomposed.length - 1) activeCalcState.activePart = `ans-${idx + 1}`;
            else activeCalcState.activePart = 'result';
        } else if (activeCalcState.activePart === 'result') {
            activeCalcState.activePart = 'ans-0';
        }
        updateCalcOverlay();
        return;
    }
    
    let val = '';
    if (activeCalcState.phase === 1) {
        val = activeCalcState.baseVal;
        if (/^[0-9]$/.test(e.key) && val.length < 4) { 
            e.preventDefault(); val += e.key; 
        } else if (e.key === 'Backspace' || e.key === 'Delete') { 
            e.preventDefault(); val = val.slice(0, -1); 
        } else {
            return; // Impede que teclas inválidas recarreguem a interface
        }
        activeCalcState.baseVal = val;
    } else {
        let isResult = activeCalcState.activePart === 'result';
        let idx = isResult ? -1 : parseInt(activeCalcState.activePart.split('-')[1]);
        val = isResult ? activeCalcState.userFinal : activeCalcState.userParts[idx];

        if (/^[ivxlcdmIVXLCDM]$/.test(e.key)) {
            e.preventDefault();
            val += e.key.toUpperCase();
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else {
            return; // Impede números e teclas inválidas na fase das letras
        }

        if (isResult) activeCalcState.userFinal = val;
        else activeCalcState.userParts[idx] = val;
    }
    updateCalcOverlay();
}

function renderRomanOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 12px; font-family: 'Poppins', sans-serif; font-size: 28px; line-height: 1.2;">`;

    if (s.phase === 1) {
        html += `<div style="display: flex; align-items: baseline; gap: 10px;">`;
        html += `<div class="math-digit" style="width: auto;">Converter para Romano: </div>`;
        html += `<div data-part="base" style="display: flex; border-bottom: 2px solid #D1D5DB; min-width: 80px; justify-content: center; padding: 0 5px;">`;
        if (s.baseVal === '') html += `<div class="math-digit">&nbsp;</div>`;
        else s.baseVal.split('').forEach(c => html += `<div class="math-digit">${c}</div>`);
        html += `</div></div>`;
        html += `<div style="font-size: 14px; color: #6B7280; margin-top: 5px;">(Digite um número até 3999 e pressione Enter)</div>`;
    } else {
        const num = parseInt(s.baseVal, 10);
        
        html += `<div style="display: flex; align-items: baseline; margin-bottom: 10px;">`;
        html += `<div class="math-digit" style="font-weight: 600; color: #4F46E5; width: auto;">Decomposição de ${num}:</div>`;
        html += `</div>`;

        html += `<div style="display: flex; align-items: baseline; flex-wrap: wrap; margin-left: 20px;">`;
        s.decomposed.forEach((part, idx) => {
            part.toString().split('').forEach(c => html += `<div class="math-digit" style="width:auto; min-width:18px;">${c}</div>`);
            if (idx < s.decomposed.length - 1) {
                html += `<div class="math-sign" style="position: relative; left: 0; margin: 0 15px; color: #10B981;">+</div>`;
            }
        });
        html += `</div>`;

        html += `<div style="display: flex; align-items: baseline; flex-wrap: wrap; margin-left: 20px; gap: 10px;">`;
        s.decomposed.forEach((part, idx) => {
            let uAns = s.userParts[idx] || '';
            let eAns = s.expectedParts[idx];
            let isActive = s.activePart === `ans-${idx}`;
            
            let hint = '';
            if (uAns === eAns) {
                if (part === 900) hint = '1000-100';
                else if (part === 400) hint = '500-100';
                else if (part === 90) hint = '100-10';
                else if (part === 40) hint = '50-10';
                else if (part === 9) hint = '10-1';
                else if (part === 4) hint = '5-1';
            }

            html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">`;
            if (hint) {
                html += `<div class="math-small-note" style="color: #6B7280; font-size: 14px; top: -20px; white-space: nowrap;">${hint}</div>`;
            }
            
            html += `<div data-part="ans-${idx}" style="display: flex; border-bottom: 2px solid ${isActive ? '#D1D5DB' : 'transparent'}; min-width: ${part.toString().length * 18}px; justify-content: center; padding: 2px 5px;">`;
            
            if (uAns === '') html += `<div class="math-digit">&nbsp;</div>`;
            else {
                let isExact = uAns === eAns;
                uAns.split('').forEach(c => {
                    let col = isExact ? '#10B981' : '#EF4444';
                    html += `<div class="math-digit" style="color: ${col}; font-weight: 600; width:auto; min-width:18px;">${c}</div>`;
                });
            }
            html += `</div></div>`;
            
            if (idx < s.decomposed.length - 1) {
                html += `<div class="math-sign" style="position: relative; left: 0; margin: 0 5px; color: transparent;">+</div>`;
            }
        });
        html += `</div>`;

        html += `<div class="math-grid-line" style="width: 100%; height: 2px; background-color: #60A5FA; margin: 20px 0;"></div>`;

        html += `<div style="display: flex; align-items: baseline; gap: 10px;">`;
        html += `<div class="math-digit" style="font-weight: 600; width: auto;">Juntando tudo: </div>`;
        
        let uFinal = s.userFinal || '';
        let isFinalActive = s.activePart === 'result';
        
        html += `<div data-part="result" style="display: flex; border-bottom: 2px solid ${isFinalActive ? '#D1D5DB' : 'transparent'}; min-width: 100px; justify-content: center; padding: 0 10px;">`;
        if (uFinal === '') html += `<div class="math-digit">&nbsp;</div>`;
        else {
            let isExact = uFinal === s.expectedFinal;
            uFinal.split('').forEach(c => {
                let col = isExact ? '#10B981' : '#EF4444';
                html += `<div class="math-digit" style="color: ${col}; font-weight: 600; width:auto; min-width:20px;">${c}</div>`;
            });
        }
        html += `</div></div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;
}

// COVAR AS DUAS NOVAS FUNÇÕES AQUI
function handleDecimalKeydown(e) {
    if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        if (activeCalcState.phase === 1) return;
        
        let parts = activeCalcState.activePart.split('-');
        let type = parts[0];
        let idx = parseInt(parts[1]);
        
        if (type === 'add') {
            if (idx < activeCalcState.baseVal.length - 1) activeCalcState.activePart = `add-${idx + 1}`;
            else activeCalcState.activePart = 'mult-0';
        } else if (type === 'mult') {
            if (idx < activeCalcState.baseVal.length - 1) activeCalcState.activePart = `mult-${idx + 1}`;
            else finalizeCalc();
        }
        updateCalcOverlay();
        return;
    }

    let val = '';
    if (activeCalcState.phase === 1) {
        val = activeCalcState.baseVal;
        if (/^[0-9]$/.test(e.key) && val.length < 7) { 
            e.preventDefault(); val += e.key; 
        } else if (e.key === 'Backspace' || e.key === 'Delete') { 
            e.preventDefault(); val = val.slice(0, -1); 
        } else return;
        activeCalcState.baseVal = val;
    } else {
        let parts = activeCalcState.activePart.split('-');
        let type = parts[0];
        let idx = parseInt(parts[1]);
        
        val = type === 'add' ? (activeCalcState.addAnswers[idx] || '') : (activeCalcState.multAnswers[idx] || '');

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;

        if (type === 'add') activeCalcState.addAnswers[idx] = val;
        else activeCalcState.multAnswers[idx] = val;
    }
    updateCalcOverlay();
}

function renderDecimalOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 12px; font-family: 'Poppins', sans-serif; font-size: 28px; line-height: 1.2;">`;

    if (s.phase === 1) {
        html += `<div style="display: flex; align-items: baseline; gap: 10px;">`;
        html += `<div class="math-digit" style="width: auto;">Valor Posicional de: </div>`;
        html += `<div data-part="base" style="display: flex; border-bottom: 2px solid #D1D5DB; min-width: 80px; justify-content: center; padding: 0 5px;">`;
        if (s.baseVal === '') html += `<div class="math-digit">&nbsp;</div>`;
        else s.baseVal.split('').forEach(c => html += `<div class="math-digit">${c}</div>`);
        html += `</div></div>`;
        html += `<div style="font-size: 14px; color: #6B7280; margin-top: 5px;">(Digite um número e pressione Enter)</div>`;
    } else {
        const numStr = s.baseVal;
        const len = numStr.length;
        
        html += `<div style="display: flex; align-items: baseline; margin-bottom: 10px;">`;
        html += `<div class="math-digit" style="font-weight: 600; color: #4F46E5; width: auto;">Decomposição de ${numStr}:</div>`;
        html += `</div>`;

        // Bloco 1: Decomposição Aditiva
        html += `<div style="display: flex; align-items: baseline; flex-wrap: wrap; margin-left: 20px; gap: 10px;">`;
        for (let i = 0; i < len; i++) {
            let digit = numStr[i];
            
            // ==========================================
            // A CORREÇÃO ESTÁ AQUI: Se for zero, a resposta é só '0'
            // ==========================================
            let expAns = digit === '0' ? '0' : digit + '0'.repeat(len - 1 - i);
            
            let uAns = s.addAnswers[i] || '';
            let isActive = s.activePart === `add-${i}`;
            
            html += `<div data-part="add-${i}" style="display: flex; border-bottom: 2px solid ${isActive ? '#D1D5DB' : 'transparent'}; min-width: ${expAns.length * 18}px; justify-content: center; padding: 2px 5px;">`;
            if (uAns === '') html += `<div class="math-digit">&nbsp;</div>`;
            else {
                let isExact = uAns === expAns;
                uAns.split('').forEach(c => {
                    let col = isExact ? '#10B981' : '#EF4444';
                    html += `<div class="math-digit" style="color: ${col}; font-weight: 600; width:auto; min-width:18px;">${c}</div>`;
                });
            }
            html += `</div>`;
            if (i < len - 1) html += `<div class="math-sign" style="position: relative; left: 0; color: #6B7280; margin: 0 5px;">+</div>`;
        }
        html += `</div>`;

        html += `<div class="math-grid-line" style="width: 100%; height: 2px; background-color: #60A5FA; margin: 15px 0;"></div>`;

        // Bloco 2: Decomposição Multiplicativa
        html += `<div style="display: flex; flex-direction: column; gap: 10px; margin-left: 20px;">`;
        for (let i = 0; i < len; i++) {
            let expAns = numStr[i];
            let multiplier = '1' + '0'.repeat(len - 1 - i);
            let uAns = s.multAnswers[i] || '';
            let isActive = s.activePart === `mult-${i}`;

            html += `<div style="display: flex; align-items: baseline; gap: 8px;">`;
            html += `<div data-part="mult-${i}" style="display: flex; border-bottom: 2px solid ${isActive ? '#D1D5DB' : 'transparent'}; min-width: 25px; justify-content: center; padding: 2px 5px;">`;
            if (uAns === '') html += `<div class="math-digit">&nbsp;</div>`;
            else {
                let isExact = uAns === expAns;
                uAns.split('').forEach(c => {
                    let col = isExact ? '#10B981' : '#EF4444';
                    html += `<div class="math-digit" style="color: ${col}; font-weight: 600; width:auto; min-width:18px;">${c}</div>`;
                });
            }
            html += `</div>`;
            html += `<div class="math-sign" style="position: relative; left: 0; color: inherit;">x</div>`;
            html += `<div class="math-digit" style="font-weight: 600; width: auto;">${formatNumberWithDots(multiplier)}</div>`;
            
            // Ordem Posicional
            let ordem = '';
            let pot = len - 1 - i;
            if(pot===0) ordem = 'Unidades';
            else if(pot===1) ordem = 'Dezenas';
            else if(pot===2) ordem = 'Centenas';
            else if(pot===3) ordem = 'Unid. de Milhar';
            else if(pot===4) ordem = 'Dez. de Milhar';
            else if(pot===5) ordem = 'Cent. de Milhar';
            else if(pot===6) ordem = 'Unid. de Milhão';
            
            html += `<div class="math-small-note" style="position: relative; top: 0; left: 0; transform: none; font-size: 16px; color: #9CA3AF; margin-left: 15px; font-weight: 500;">(${ordem})</div>`;
            html += `</div>`;
        }
        html += `</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// SELETOR GLOBAL DE ANO LETIVO (Filtro da Barra Lateral)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const yearSelector = document.getElementById('year-selector');

    if (yearSelector) {
        yearSelector.addEventListener('change', (e) => {
            const selectedYear = e.target.value;
            
            // 1. Vai buscar todas as caixas de ano e esconde-as
            const allYearContents = document.querySelectorAll('.year-content');
            allYearContents.forEach(content => {
                content.style.display = 'none';
            });
            
            // 2. Mostra APENAS a caixa do ano selecionado
            const targetContent = document.getElementById(`content-${selectedYear}`);
            if (targetContent) {
                targetContent.style.display = 'block';
            }
            
            // 3. Limpa a vista e recarrega as aulas gravadas (para mostrar as do ano certo)
            if (typeof currentFolderView !== 'undefined') currentFolderView = null;
            if (typeof renderLessonsSidebar === 'function') {
                renderLessonsSidebar();
            }
        });
    }
});

// =========================================
// TOGGLE DA BARRA LATERAL (Ocultar / Mostrar)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
    const sidebar = document.getElementById('sidebar');

    if (btnToggleSidebar && sidebar) {
        btnToggleSidebar.addEventListener('click', () => {
            // Adiciona ou remove a classe que desliza a barra
            sidebar.classList.toggle('collapsed');
            
            // Troca o ícone do botão consoante o estado
            const icon = btnToggleSidebar.querySelector('i');
            if (sidebar.classList.contains('collapsed')) {
                icon.className = 'fas fa-chevron-right'; // Seta para a direita quando fechado
            } else {
                icon.className = 'fas fa-bars'; // Ícone de menu quando aberto
            }
            
            // Removido o resizeCanvas() daqui! O quadro agora é imóvel.
        });
    }
});

// =========================================
// SISTEMA DA MÃOZINHA (MOVER E REDIMENSIONAR)
// =========================================
let selectedObject = null;
let isDraggingObj = false;
let isResizingObj = false;
let objStartX, objStartY, mouseStartX, mouseStartY;
let originalScale = 1;

// Unificação da lógica de ferramentas
drawingTools.forEach(tool => {
    if (!tool.el) return; // PROTEÇÃO: Evita congelamento se faltar algum botão no HTML

    tool.el.addEventListener('click', () => {
        // 1. Finaliza textos e cálculos antes de trocar de ferramenta
        if (typeof activeCalcState !== 'undefined' && activeCalcState) finalizeCalc(); 
        if (textInput) finalizeText(); 
        
        // 2. Regista qual é a ferramenta ativa agora
        currentTool = tool.name;
        
        // 3. Atualiza o visual (Muda o fundo azul para o botão clicado)
        drawingTools.forEach(t => { if (t.el) t.el.classList.remove('active'); });
        tool.el.classList.add('active');
        
        // 4. Lógica de clique: Mãozinha vs Restantes (Lápis, etc)
        if (currentTool === 'hand') {
            workspace.classList.add('workspace-hand');
            canvas.style.pointerEvents = 'none'; // Deixa os cliques passarem para os objetos flutuantes
        } else {
            workspace.classList.remove('workspace-hand');
            canvas.style.pointerEvents = 'auto'; // O Canvas volta a receber desenho
            if (typeof deselectObject === 'function') deselectObject(); // Tira a seleção do objeto se houver
            updateContextStyle(); // Atualiza a cor/espessura do lápis
        }
    });
});

function deselectObject() {
    if (selectedObject) {
        selectedObject.classList.remove('selected');
        selectedObject = null;
    }
}

function makeObjectSelectable(el) {
    el.classList.add('floating-obj');
    
    // Adiciona a bolinha se ela ainda não existir
    if (!el.querySelector('.resize-handle')) {
        const resizer = document.createElement('div');
        resizer.className = 'resize-handle';
        el.appendChild(resizer);
    }

    // PROTEÇÃO: Garante que não adicionamos a mesma ação de Mãozinha repetidamente ao acordar a conta
    if (el.dataset.handEventSet) return;
    el.dataset.handEventSet = "true";

    el.addEventListener('mousedown', (e) => {
        if (currentTool !== 'hand') return;
        e.stopPropagation();
        
        deselectObject();
        selectedObject = el;
        selectedObject.classList.add('selected');

        // CORREÇÃO MÁGICA: Agora valida pela "classe" (nome) e não pelo objeto físico.
        // Assim, mesmo que o sistema redesenhe a bolinha, a Mãozinha consegue sempre encontrá-la!
        if (e.target.classList.contains('resize-handle')) {
            isResizingObj = true;
        } else {
            isDraggingObj = true;
        }

        objStartX = selectedObject.offsetLeft;
        objStartY = selectedObject.offsetTop;
        mouseStartX = e.clientX;
        mouseStartY = e.clientY;
        
        const transform = window.getComputedStyle(selectedObject).transform;
        if (transform !== 'none') {
            const matrix = new DOMMatrixReadOnly(transform);
            originalScale = matrix.a;
        } else {
            originalScale = 1;
        }
    });
}

window.addEventListener('mousemove', (e) => {
    if (currentTool !== 'hand' || !selectedObject) return;

    if (isDraggingObj) {
        const dx = e.clientX - mouseStartX;
        const dy = e.clientY - mouseStartY;
        selectedObject.style.left = `${objStartX + dx}px`;
        selectedObject.style.top = `${objStartY + dy}px`;
    } 
    else if (isResizingObj) {
        const dx = e.clientX - mouseStartX;
        const baseWidth = selectedObject.offsetWidth;
        const scaleFactor = 1 + (dx / baseWidth);
        const newScale = Math.max(0.5, originalScale * scaleFactor); 
        
        selectedObject.style.transform = `scale(${newScale})`;
        selectedObject.style.transformOrigin = 'top left';
    }
});

window.addEventListener('mouseup', () => {
    isDraggingObj = false;
    isResizingObj = false;
});

// CORREÇÃO GLOBAL DE CLIQUES: Se clicar em qualquer lado no fundo, tira seleções e fecha cálculos abertos
window.addEventListener('mousedown', (e) => {
    // Se não clicou num objeto flutuante nem numa ferramenta do menu superior
    if (e.target === workspace || e.target === overlaysContainer || e.target === canvas) {
        if (typeof activeCalcState !== 'undefined' && activeCalcState) finalizeCalc();
        if (currentTool === 'hand') deselectObject();
    }
});

// =========================================
// GRÁFICO DE SEGMENTOS (6º ANO)
// =========================================
function handleGrafSegmentoKeydown(e) {
    if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        const s = activeCalcState;
        if (s.phase === 1) {
            if (s.activePart === 'title') s.activePart = 'categories';
            else if (s.activePart === 'categories') s.activePart = 'values';
            else s.activePart = 'title';
        } else if (s.phase === 2) {
            let idx = parseInt(s.activePart.split('-')[1]);
            if (idx < s.scaleExpected.length - 1) s.activePart = `scale-${idx + 1}`;
        }
        updateCalcOverlay();
        return;
    }

    if (e.key === 'Enter') {
        e.preventDefault();
        const s = activeCalcState;
        if (s.phase === 1 && s.activePart === 'values') {
            s.parsedCats = s.categoriesStr.split(',').map(v => v.trim()).filter(v => v !== '');
            s.parsedVals = s.valuesStr.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
            if (s.parsedCats.length > 0 && s.parsedCats.length === s.parsedVals.length) {
                let maxVal = Math.max(...s.parsedVals);
                
                // Lógica da escala inteligente
                let rawTick = maxVal / 4;
                let tickVal = 1;
                if (rawTick > 0) {
                    let p = Math.pow(10, Math.floor(Math.log10(rawTick)));
                    let norm = rawTick / p;
                    if (norm <= 1) tickVal = 1 * p;
                    else if (norm <= 2) tickVal = 2 * p;
                    else if (norm <= 2.5) tickVal = 2.5 * p;
                    else if (norm <= 5) tickVal = 5 * p;
                    else tickVal = 10 * p;
                    if (tickVal !== Math.floor(tickVal)) tickVal = Math.ceil(tickVal);
                }

                s.scaleExpected = [tickVal*1, tickVal*2, tickVal*3, tickVal*4];
                s.scaleAnswers = ['', '', '', ''];
                s.phase = 2;
                s.activePart = 'scale-0';
            }
        } else if (s.phase === 2) {
            let idx = parseInt(s.activePart.split('-')[1]);
            if (idx < s.scaleExpected.length - 1) {
                s.activePart = `scale-${idx + 1}`;
            } else { 
                s.phase = 3; 
                s.activePart = 'done';
                setTimeout(() => finalizeCalc(), 100); 
            }
        } else if (s.phase === 3) {
            finalizeCalc();
        }
        updateCalcOverlay();
        return;
    }

    const s = activeCalcState;
    let val = '';
    
    if (s.phase === 1) {
        if (s.activePart === 'title') val = s.chartTitle;
        else if (s.activePart === 'categories') val = s.categoriesStr;
        else if (s.activePart === 'values') val = s.valuesStr;

        if (/^[a-zA-Z0-9, \u00C0-\u017F]$/.test(e.key)) { val += e.key; }
        else if (e.key === 'Backspace' || e.key === 'Delete') { val = val.slice(0, -1); }
        
        if (s.activePart === 'title') s.chartTitle = val;
        else if (s.activePart === 'categories') s.categoriesStr = val;
        else if (s.activePart === 'values') s.valuesStr = val;
        
    } else if (s.phase === 2) {
        let idx = parseInt(s.activePart.split('-')[1]);
        val = s.scaleAnswers[idx] || '';

        if (/^[0-9]$/.test(e.key)) { val += e.key; }
        else if (e.key === 'Backspace' || e.key === 'Delete') { val = val.slice(0, -1); }

        s.scaleAnswers[idx] = val;
    }
    updateCalcOverlay();
}

function renderGrafSegmentoOverlay() {
    const s = activeCalcState;
    let html = `<div class="math-chart-container" style="width: max-content; min-width: 450px; padding: 10px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:22px; margin-bottom:10px;">Configurar Gráfico de Segmentos</div>`;
        
        const fields = [
            { id: 'title', label: 'Título:', val: s.chartTitle },
            { id: 'categories', label: 'Categorias (Eixo X):', val: s.categoriesStr, hint: '(Separe por vírgula)' },
            { id: 'values', label: 'Valores (Eixo Y):', val: s.valuesStr, hint: '(Separe por vírgula)' }
        ];

        fields.forEach(f => {
            let isActive = s.activePart === f.id;
            html += `<div class="math-chart-input-row">`;
            html += `<div class="math-digit" style="width:auto; font-size:16px;">${f.label}</div>`;
            html += `<div data-part="${f.id}" class="math-chart-input ${isActive ? 'active' : ''}">`;
            if (f.val === '') html += `<div class="math-digit" style="font-size:18px;">&nbsp;</div>`;
            else html += `<div style="font-size:18px; font-weight:600;">${f.val}</div>`;
            html += `</div></div>`;
            if (f.hint) html += `<div style="font-size:12px; color:#9CA3AF; margin-top:-5px; margin-bottom:10px;">${f.hint}</div>`;
        });
    } else {
        html += `<div style="text-align:center; font-weight:600; font-size:20px; margin-bottom: 20px;">${s.chartTitle}</div>`;
        
        html += `<div class="math-chart-area" style="position: relative; height: 220px; margin-bottom: 40px; margin-right: 30px;">`;
        
        // Eixo Y
        html += `<div class="math-chart-y-axis" style="position: absolute; left: 0; top: 0; bottom: 0; width: 60px; border-right: 3px solid #111827; box-sizing: border-box;">`;
        let maxExpected = s.scaleExpected[3];
        for (let i = 3; i >= 0; i--) {
            let uAns = s.scaleAnswers[i] || '';
            let eAns = s.scaleExpected[i].toString();
            let isActive = s.activePart === `scale-${i}`;
            
            let bottomPos = (i + 1) * 25; 
            let borderStyle = s.phase === 3 ? 'transparent' : (isActive ? '#D1D5DB' : 'transparent');
            
            html += `<div data-part="scale-${i}" class="math-chart-input ${isActive ? 'active' : ''}" style="position: absolute; bottom: calc(${bottomPos}% - 12px); right: 10px; min-width: 30px; height: 24px; margin: 0; padding: 0; border: none; border-bottom: 2px solid ${borderStyle}; display: flex; justify-content: flex-end; align-items: center;">`;
            if (uAns === '') html += `<div class="math-digit" style="font-size:14px;">&nbsp;</div>`;
            else {
                let col = uAns === eAns ? '#10B981' : '#EF4444';
                if(s.phase === 3 && uAns === eAns) col = 'var(--pencil-color)'; // Fica neutro no carimbo
                html += `<div style="color:${col}; font-weight:600; font-size:14px;">${uAns}</div>`;
            }
            html += `</div>`;
        }
        html += `<div style="position: absolute; bottom: -10px; right: 15px; font-size:14px; font-weight:600;">0</div>`;
        html += `</div>`;

        // Linhas Horizontais do Gráfico
        html += `<div class="math-chart-grid" style="position: absolute; left: 60px; right: 0; top: 0; bottom: 0;">`;
        for(let i=0; i<=4; i++) {
            let bottomPos = i * 25; 
            let lineStyle = i === 0 ? "border-top: 3px solid #111827;" : "border-top: 1px dashed #9CA3AF;";
            html += `<div class="math-chart-grid-line" style="position: absolute; bottom: ${bottomPos}%; width: 100%; height: 1px; background-color: transparent; ${lineStyle} box-sizing: border-box;"></div>`;
        }
        html += `</div>`;

        // SVG (Motor para as Linhas de Segmento)
        let catsLen = s.parsedCats.length;
        let chartWidth = catsLen * 80;
        if(chartWidth < 300) chartWidth = 300; 
        
        let pointCoords = [];
        html += `<div style="position:absolute; left: 60px; top: 0; bottom: 0; width: ${chartWidth}px;">`;
        
        // As coordenadas são percentagens matemáticas (0 a 100% de X e Y)
        let svgHtml = `<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute; top:0; left:0; overflow:visible; z-index:1;">`;
        
        for (let i = 0; i < catsLen; i++) {
            let xPos = ((i + 0.5) / catsLen) * 100;
            let yPos = s.phase >= 3 ? 100 - ((s.parsedVals[i] / maxExpected) * 100) : 100;
            if (yPos < 0) yPos = 0;
            pointCoords.push({x: xPos, y: yPos});
        }
        
        // Traça as linhas entre os pontos na Fase 3
        if (s.phase >= 3 && pointCoords.length > 1) {
            svgHtml += `<polyline points="`;
            pointCoords.forEach(p => { svgHtml += `${p.x},${p.y} `; });
            svgHtml += `" fill="none" stroke="#4F46E5" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" />`;
        }
        svgHtml += `</svg>`;
        html += svgHtml;
        
        // Eixo X, Rótulos e os Pontos (Círculos) em HTML/CSS (Z-Index maior para interatividade clara)
        html += `<div style="display:flex; height:100%; width: 100%; position:relative; align-items:flex-end;">`;
        for (let i = 0; i < catsLen; i++) {
            let yPos = s.phase >= 3 ? ((s.parsedVals[i] / maxExpected) * 100) : 0;
            if (yPos > 100) yPos = 100;

            html += `<div class="math-chart-col-wrapper" style="height: 100%; flex: 1; position: relative; display: flex; flex-direction: column; justify-content: flex-end; align-items: center;">`;
            
            if (s.phase >= 3) {
                // Ponto (Bolinha)
                html += `<div style="position:absolute; bottom: ${yPos}%; width: 14px; height: 14px; background-color: #4F46E5; border: 2px solid white; border-radius: 50%; z-index: 2; transform: translateY(50%); box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`;
                // Valor Dinâmico do Ponto
                html += `<div style="position:absolute; bottom: calc(${yPos}% + 14px); color: #4F46E5; font-weight: 600; font-size: 13px; z-index: 2;">${s.parsedVals[i]}</div>`;
            }

            // Etiqueta do Eixo X (Categoria)
            html += `<div class="math-chart-label" style="position: absolute; top: 100%; padding-top: 10px; font-size: 14px; font-weight: 600; color: #374151; white-space: nowrap;">${s.parsedCats[i]}</div>`;
            
            html += `</div>`; 
        }
        html += `</div>`; 
        html += `</div>`; 
        html += `</div>`; 
        
        if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280; text-align:center; margin-top: 15px;">Complete a escala do Eixo Y (de baixo para cima) e pressione Enter</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;

    // Remove as bordas do carimbo se a fase estiver terminada e perfeitamente validada
    if (s.phase === 3) {
        s.el.style.border = 'none';
        s.el.style.background = 'transparent';
        s.el.style.boxShadow = 'none';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

// =========================================
// GRÁFICO DE COLUNAS (6º ANO)
// =========================================
function handleGrafColunaKeydown(e) {
    if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        const s = activeCalcState;
        if (s.phase === 1) {
            if (s.activePart === 'title') s.activePart = 'categories';
            else if (s.activePart === 'categories') s.activePart = 'values';
            else s.activePart = 'title';
        } else if (s.phase === 2) {
            let idx = parseInt(s.activePart.split('-')[1]);
            if (idx < s.scaleExpected.length - 1) s.activePart = `scale-${idx + 1}`;
        }
        updateCalcOverlay();
        return;
    }

    if (e.key === 'Enter') {
        e.preventDefault();
        const s = activeCalcState;
        if (s.phase === 1 && s.activePart === 'values') {
            s.parsedCats = s.categoriesStr.split(',').map(v => v.trim()).filter(v => v !== '');
            s.parsedVals = s.valuesStr.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
            if (s.parsedCats.length > 0 && s.parsedCats.length === s.parsedVals.length) {
                let maxVal = Math.max(...s.parsedVals);
                
                // ==========================================
                // NOVO: LÓGICA DE ESCALA INTELIGENTE 
                // Cria escalas bonitas (ex: 5, 10, 20, 50, 100...)
                // ==========================================
                let rawTick = maxVal / 4;
                let tickVal = 1;
                if (rawTick > 0) {
                    let p = Math.pow(10, Math.floor(Math.log10(rawTick)));
                    let norm = rawTick / p;
                    if (norm <= 1) tickVal = 1 * p;
                    else if (norm <= 2) tickVal = 2 * p;
                    else if (norm <= 2.5) tickVal = 2.5 * p;
                    else if (norm <= 5) tickVal = 5 * p;
                    else tickVal = 10 * p;
                    
                    if (tickVal !== Math.floor(tickVal)) tickVal = Math.ceil(tickVal);
                }

                s.scaleExpected = [tickVal*1, tickVal*2, tickVal*3, tickVal*4];
                s.scaleAnswers = ['', '', '', ''];
                s.phase = 2;
                s.activePart = 'scale-0';
            }
        } else if (s.phase === 2) {
            let idx = parseInt(s.activePart.split('-')[1]);
            if (idx < s.scaleExpected.length - 1) {
                s.activePart = `scale-${idx + 1}`;
            } else { 
                s.phase = 3; 
                s.activePart = 'done';
                setTimeout(() => finalizeCalc(), 100); 
            }
        } else if (s.phase === 3) {
            finalizeCalc();
        }
        updateCalcOverlay();
        return;
    }

    const s = activeCalcState;
    let val = '';
    
    if (s.phase === 1) {
        if (s.activePart === 'title') val = s.chartTitle;
        else if (s.activePart === 'categories') val = s.categoriesStr;
        else if (s.activePart === 'values') val = s.valuesStr;

        if (/^[a-zA-Z0-9, \u00C0-\u017F]$/.test(e.key)) { val += e.key; }
        else if (e.key === 'Backspace' || e.key === 'Delete') { val = val.slice(0, -1); }
        
        if (s.activePart === 'title') s.chartTitle = val;
        else if (s.activePart === 'categories') s.categoriesStr = val;
        else if (s.activePart === 'values') s.valuesStr = val;
        
    } else if (s.phase === 2) {
        let idx = parseInt(s.activePart.split('-')[1]);
        val = s.scaleAnswers[idx] || '';

        if (/^[0-9]$/.test(e.key)) { val += e.key; }
        else if (e.key === 'Backspace' || e.key === 'Delete') { val = val.slice(0, -1); }

        s.scaleAnswers[idx] = val;
    }
    updateCalcOverlay();
}

function renderGrafColunaOverlay() {
    const s = activeCalcState;
    let html = `<div class="math-chart-container" style="width: max-content; min-width: 450px; padding: 10px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:22px; margin-bottom:10px;">Configurar Gráfico</div>`;
        
        const fields = [
            { id: 'title', label: 'Título:', val: s.chartTitle },
            { id: 'categories', label: 'Categorias (Eixo X):', val: s.categoriesStr, hint: '(Separe por vírgula)' },
            { id: 'values', label: 'Valores (Eixo Y):', val: s.valuesStr, hint: '(Separe por vírgula)' }
        ];

        fields.forEach(f => {
            let isActive = s.activePart === f.id;
            html += `<div class="math-chart-input-row">`;
            html += `<div class="math-digit" style="width:auto; font-size:16px;">${f.label}</div>`;
            html += `<div data-part="${f.id}" class="math-chart-input ${isActive ? 'active' : ''}">`;
            if (f.val === '') html += `<div class="math-digit" style="font-size:18px;">&nbsp;</div>`;
            else html += `<div style="font-size:18px; font-weight:600;">${f.val}</div>`;
            html += `</div></div>`;
            if (f.hint) html += `<div style="font-size:12px; color:#9CA3AF; margin-top:-5px; margin-bottom:10px;">${f.hint}</div>`;
        });
    } else {
        html += `<div style="text-align:center; font-weight:600; font-size:20px; margin-bottom: 20px;">${s.chartTitle}</div>`;
        
        html += `<div class="math-chart-area" style="position: relative; height: 220px; margin-bottom: 40px; margin-right: 30px;">`;
        
        html += `<div class="math-chart-y-axis" style="position: absolute; left: 0; top: 0; bottom: 0; width: 60px; border-right: 3px solid #111827; box-sizing: border-box;">`;
        let maxExpected = s.scaleExpected[3];
        for (let i = 3; i >= 0; i--) {
            let uAns = s.scaleAnswers[i] || '';
            let eAns = s.scaleExpected[i].toString();
            let isActive = s.activePart === `scale-${i}`;
            
            let bottomPos = (i + 1) * 25; 
            
            html += `<div data-part="scale-${i}" class="math-chart-input ${isActive ? 'active' : ''}" style="position: absolute; bottom: calc(${bottomPos}% - 12px); right: 10px; min-width: 30px; height: 24px; margin: 0; padding: 0; border: none; border-bottom: 2px solid ${isActive ? '#D1D5DB' : 'transparent'}; display: flex; justify-content: flex-end; align-items: center;">`;
            if (uAns === '') html += `<div class="math-digit" style="font-size:14px;">&nbsp;</div>`;
            else {
                let col = uAns === eAns ? '#10B981' : '#EF4444';
                html += `<div style="color:${col}; font-weight:600; font-size:14px;">${uAns}</div>`;
            }
            html += `</div>`;
        }
        html += `<div style="position: absolute; bottom: -10px; right: 15px; font-size:14px; font-weight:600;">0</div>`;
        html += `</div>`;

        html += `<div class="math-chart-grid" style="position: absolute; left: 60px; right: 0; top: 0; bottom: 0;">`;
        for(let i=0; i<=4; i++) {
            let bottomPos = i * 25; 
            let lineStyle = i === 0 ? "border-top: 3px solid #111827;" : "border-top: 1px dashed #9CA3AF;";
            html += `<div class="math-chart-grid-line" style="position: absolute; bottom: ${bottomPos}%; width: 100%; height: 1px; background-color: transparent; ${lineStyle} box-sizing: border-box;"></div>`;
        }
        html += `</div>`;

        html += `<div style="display:flex; height:100%; position:absolute; left: 60px; top: 0; bottom: 0; padding: 0 20px 0 30px; gap: 40px; align-items:flex-end;">`;
        
        for (let i = 0; i < s.parsedCats.length; i++) {
            let barHeight = s.phase >= 3 ? (s.parsedVals[i] / maxExpected) * 100 : 0;
            if (barHeight > 100) barHeight = 100;

            html += `<div class="math-chart-col-wrapper" style="height: 100%; min-width: 80px; position: relative; display: flex; flex-direction: column; justify-content: flex-end; align-items: center;">`;
            
            if (s.phase >= 3) {
                html += `<div style="color: #10B981; font-weight: 600; font-size: 14px; margin-bottom: 5px;">${s.parsedVals[i]}</div>`;
            }

            html += `<div class="math-chart-bar" style="height:${barHeight}%; width: 35px; background: linear-gradient(to top, #4F46E5, #818CF8); border-radius: 4px 4px 0 0; transition: height 0.5s ease-out; border: 1px solid #312E81; border-bottom: none; z-index: 2;"></div>`;
            
            html += `<div class="math-chart-label" style="position: absolute; top: 100%; padding-top: 10px; font-size: 14px; font-weight: 600; color: #374151; white-space: nowrap;">${s.parsedCats[i]}</div>`;
            
            html += `</div>`; 
        }
        html += `</div>`; 
        html += `</div>`; 
        
        if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280; text-align:center; margin-top: 15px;">Complete a escala do Eixo Y (de baixo para cima)</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// ARREDONDAMENTO / APROXIMAÇÃO (6º ANO)
// =========================================

// Função para formatar o número com pontos de milhar no padrão BR
function formatPTBR(str) {
    let clean = str.replace(/[^0-9,]/g, '');
    if (!clean) return str;
    let parts = clean.split(',');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    if (parts.length > 2) parts = [parts[0], parts.slice(1).join('')];
    return parts.join(',');
}

// Descobre o peso matemático (unidade, dezena, etc.) ignorando os pontos
function getPower(str, idx) {
    let commaIdx = str.indexOf(',');
    let power = 0;
    if (commaIdx === -1) {
        for (let i = idx + 1; i < str.length; i++) {
            if (/[0-9]/.test(str[i])) power++;
        }
    } else {
        if (idx < commaIdx) {
            for (let i = idx + 1; i < commaIdx; i++) {
                if (/[0-9]/.test(str[i])) power++;
            }
        } else {
            for (let i = commaIdx + 1; i <= idx; i++) {
                if (/[0-9]/.test(str[i])) power--;
            }
        }
    }
    return power;
}

function addMath(str, power, sign) {
    let chars = str.split('');
    let commaIdx = chars.indexOf(',');
    
    let cleanStr = str.replace(/[^0-9]/g, '');
    let numDecimals = 0;
    
    if (commaIdx !== -1) {
        let decPart = str.substring(commaIdx + 1);
        numDecimals = decPart.replace(/[^0-9]/g, '').length;
    }

    let shift = power + numDecimals; 
    
    while (shift < 0) {
        cleanStr += '0';
        numDecimals++;
        shift++;
    }
    
    let digits = cleanStr.split('').map(Number);
    let pos = digits.length - 1 - shift;
    
    if (pos < 0) {
        let addZeros = -pos;
        for(let k=0; k<addZeros; k++) digits.unshift(0);
        pos = 0;
    }
    
    let carry = sign; 
    let i = pos;
    while (i >= 0 && carry !== 0) {
        let v = digits[i] + carry;
        if (v > 9) { digits[i] = 0; carry = 1; }
        else if (v < 0) { digits[i] = 9; carry = -1; }
        else { digits[i] = v; carry = 0; }
        i--;
    }
    if (carry === 1) digits.unshift(1);
    else if (carry === -1) return str; 
    
    let resStr = digits.join('');
    
    while (resStr.length > numDecimals + 1 && resStr.startsWith('0')) {
        resStr = resStr.substring(1);
    }
    
    if (commaIdx !== -1 || numDecimals > 0) {
        while (resStr.length <= numDecimals) resStr = '0' + resStr;
        let insertPos = resStr.length - numDecimals;
        resStr = resStr.substring(0, insertPos) + ',' + resStr.substring(insertPos);
        if (resStr.startsWith(',')) resStr = '0' + resStr;
    }
    
    return formatPTBR(resStr);
}

function getRoundedExpected(str, targetIdx) {
    let chars = str.split('');
    let neighborIdx = -1;
    for (let i = targetIdx + 1; i < chars.length; i++) {
        if (/[0-9]/.test(chars[i])) { neighborIdx = i; break; }
    }
    if (neighborIdx === -1) return str;
    
    let nVal = parseInt(chars[neighborIdx]);
    let add = nVal >= 5 ? 1 : 0;
    
    let carry = add;
    let currIdx = targetIdx;
    while (carry > 0 && currIdx >= 0) {
        if (/[0-9]/.test(chars[currIdx])) {
            let val = parseInt(chars[currIdx]) + carry;
            if (val > 9) { chars[currIdx] = '0'; carry = 1; }
            else { chars[currIdx] = val.toString(); carry = 0; }
        }
        currIdx--;
    }
    
    if (carry > 0) {
        chars.unshift('1');
        targetIdx++;
    }

    let commaIdx = chars.indexOf(',');

    let result = '';
    for (let i = 0; i <= targetIdx; i++) {
        result += chars[i];
    }

    if (commaIdx !== -1 && targetIdx < commaIdx) {
        for (let i = targetIdx + 1; i < commaIdx; i++) {
            if (/[0-9]/.test(chars[i])) result += '0';
            else result += chars[i]; 
        }
    } else if (commaIdx === -1) {
        for (let i = targetIdx + 1; i < chars.length; i++) {
            if (/[0-9]/.test(chars[i])) result += '0';
            else result += chars[i]; 
        }
    }
    return result;
}

function handleArredondamentoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal.length > 0) {
            s.baseVal = formatPTBR(s.baseVal); 
            s.phase = 2;
            s.cursorIdx = s.baseVal.length - 1;
            for (let i = s.baseVal.length - 1; i >= 0; i--) {
                if (/[0-9]/.test(s.baseVal[i])) { s.cursorIdx = i; break; }
            }
            s.currentVal = s.baseVal;
        } else if (s.phase === 2 || s.phase === 3) {
            if (s.phase === 2) {
                s.expectedFinal = s.baseVal; 
            }
            s.phase = 4;
            // Atraso para dar tempo de pintar a Fase 4 antes de trancar a caixa!
            setTimeout(() => finalizeCalc(), 100);
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        let val = s.baseVal;
        if (/^[0-9,.]$/.test(e.key)) val += e.key;
        else if (e.key === 'Backspace' || e.key === 'Delete') val = val.slice(0, -1);
        s.baseVal = val;
    } else if (s.phase === 2 || s.phase === 3) {
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            if (s.cursorIdx > 0) s.cursorIdx--;
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            if (s.cursorIdx < s.currentVal.length - 1) s.cursorIdx++;
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            if (/[0-9]/.test(s.currentVal[s.cursorIdx])) {
                
                if (s.phase === 2) {
                    s.targetIndex = s.cursorIdx;
                    s.expectedFinal = getRoundedExpected(s.baseVal, s.targetIndex);
                    s.phase = 3;
                    s.posDeltas = {};
                }

                let p = getPower(s.currentVal, s.cursorIdx);
                if (e.key === 'ArrowUp') {
                    if ((s.posDeltas[p] || 0) < 1) {
                        s.posDeltas[p] = (s.posDeltas[p] || 0) + 1;
                        let oldLen = s.currentVal.length;
                        s.currentVal = addMath(s.currentVal, p, 1);
                        s.cursorIdx += (s.currentVal.length - oldLen);
                    }
                } else {
                    if ((s.posDeltas[p] || 0) > -1) {
                        s.posDeltas[p] = (s.posDeltas[p] || 0) - 1;
                        let oldLen = s.currentVal.length;
                        s.currentVal = addMath(s.currentVal, p, -1);
                        s.cursorIdx += (s.currentVal.length - oldLen);
                    }
                }
            }
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            if (s.phase === 2) {
                s.targetIndex = s.cursorIdx;
                s.expectedFinal = getRoundedExpected(s.baseVal, s.targetIndex);
                s.phase = 3;
                s.posDeltas = {};
            }
            if (s.currentVal.length > 0) {
                s.currentVal = s.currentVal.slice(0, s.cursorIdx) + s.currentVal.slice(s.cursorIdx + 1);
                if (s.cursorIdx >= s.currentVal.length && s.cursorIdx > 0) s.cursorIdx--;
            }
        }
    }
    updateCalcOverlay();
}

function renderArredondamentoOverlay() {
    const s = activeCalcState;
    let html = `<div class="math-arred-container">`;
    html += `<div style="font-weight:600; color:#4F46E5; font-size:22px; margin-bottom:5px;">Laboratório de Arredondamento</div>`;

    if (s.phase === 1) {
        html += `<div class="math-arred-final-input active" style="margin-top:20px;">`;
        if (s.baseVal === '') html += `<div class="math-digit">&nbsp;</div>`;
        else s.baseVal.split('').forEach(c => html += `<div class="math-digit" style="width:auto;">${c}</div>`);
        html += `</div>`;
        html += `<div style="font-size:14px; color:#6B7280; margin-top:10px;">(Digite o número original e pressione Enter)</div>`;
    } else {
        html += `<div class="math-arred-number-row" style="align-items: center; margin-top: 20px; justify-content: center; width: 100%; display: flex; gap: 4px;">`;
        
        let displayStr = s.currentVal || s.baseVal;
        let activeIdx = s.cursorIdx;
        
        displayStr.split('').forEach((c, idx) => {
            let isTarget = idx === activeIdx;
            let digClass = "math-arred-digit";
            if (isTarget && s.phase !== 4) digClass += " math-arred-target";
            
            let col = "inherit";
            if (s.phase === 4) {
                let expChar = s.expectedFinal[idx] || '';
                col = (c === expChar) ? '#10B981' : '#EF4444';
            }

            html += `<div class="${digClass}" style="color: ${col}; width: auto; min-width: 15px; padding: 0 1px;">${c}</div>`;
        });
        html += `</div>`;

        if (s.phase === 2 || s.phase === 3) {
            html += `<div style="font-size:14px; color:#6B7280; text-align:center; margin-top: 25px;"><strong>Molde o número livremente!</strong></div>`;
            html += `<div style="font-size:12px; color:#9CA3AF; text-align:center; margin-top:5px;">Setas &uarr; &darr; alteram o valor<br>Setas &larr; &rarr; movem o cursor<br>Backspace / Delete apaga o excesso</div>`;
            html += `<div style="font-size:14px; color:#4F46E5; font-weight: 600; margin-top:10px;">Pressione Enter para validar</div>`;
        } else if (s.phase === 4) {
            let isCorrect = s.currentVal === s.expectedFinal;
            let msg = isCorrect ? "Arredondamento Perfeito!" : `Incorreto! O resultado exato era: ${s.expectedFinal}`;
            let msgCol = isCorrect ? "#10B981" : "#EF4444";
            html += `<div style="font-size:16px; font-weight:600; color:${msgCol}; margin-top: 15px;">${msg}</div>`;
        }
    }
    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// EXPRESSÕES NUMÉRICAS E ALGÉBRICAS
// =========================================
function evaluateExpression(expr) {
    try {
        let sanitized = expr.replace(/[\[\{]/g, '(').replace(/[\]\}]/g, ')');
        sanitized = sanitized.replace(/:|÷/g, '/');
        sanitized = sanitized.replace(/,/g, '.'); 
        
        // Se a expressão não tem letras (exceto 'x' minúsculo ou maiúsculo usado como vezes)
        if (!/[a-wyzA-WYZ]/.test(sanitized)) {
            sanitized = sanitized.replace(/x/gi, '*');
        }
        
        // Barreira: Se contiver letras agora, é álgebra, falha de propósito para ativar o modo livre
        if (!/^[0-9+\-*/().\s]+$/.test(sanitized)) return null;
        
        let res = new Function('return ' + sanitized)();
        return typeof res === 'number' && !isNaN(res) ? res : null;
    } catch (e) {
        return null;
    }
}

function handleExpressaoKeydown(e) {
    const s = activeCalcState;
    
    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal.trim().length > 0) {
            let res = evaluateExpression(s.baseVal);
            if (res !== null) {
                s.expectedResult = res; 
                s.isMath = true; // É matemática exata, ativa correção de cor
            } else {
                s.expectedResult = null;
                s.isMath = false; // Tem letras/álgebra, desativa a correção de cor
            }
            s.phase = 2;
            s.lines.push('');
            s.activePart = 'line-0';
        } else if (s.phase === 2) {
            let idx = parseInt(s.activePart.split('-')[1]);
            let currentLineVal = s.lines[idx];
            
            if (s.isMath) {
                if (currentLineVal.trim() !== '') {
                    let res = evaluateExpression(currentLineVal);
                    let isSingleNumber = /^-?[0-9]+([.,][0-9]+)?$/.test(currentLineVal.trim());
                    
                    if (res !== null && Math.abs(res - s.expectedResult) < 0.000001) {
                        if (isSingleNumber) finalizeCalc(); // Terminou a conta
                        else {
                            s.lines.push('');
                            s.activePart = `line-${idx + 1}`;
                        }
                    }
                }
            } else {
                // Modo Álgebra (Lousa Livre)
                if (currentLineVal.trim() === '') {
                    s.lines.pop(); // Remove a linha vazia
                    finalizeCalc(); // Selar se der Enter em linha vazia
                } else {
                    s.lines.push('');
                    s.activePart = `line-${idx + 1}`;
                }
            }
        }
        updateCalcOverlay();
        return;
    }
    
    let val = s.phase === 1 ? s.baseVal : (s.lines[parseInt(s.activePart.split('-')[1])] || '');
    
    // Permite Letras, Números e Sinais
    if (e.key.length === 1 && /^[a-zA-Z0-9+\-*/.,()[\]{} =:÷^]$/.test(e.key)) {
        e.preventDefault();
        val += e.key;
    } else if (e.key === ' ') {
        e.preventDefault();
        val += ' ';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        return;
    } else return;
    
    if (s.phase === 1) s.baseVal = val;
    else s.lines[parseInt(s.activePart.split('-')[1])] = val;
    
    updateCalcOverlay();
}

function renderExpressaoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 8px; font-family: 'Poppins', sans-serif; font-size: 28px; line-height: 1.2; padding: 10px; min-width: 300px;">`;
    
    html += `<div style="font-weight:600; color:#4F46E5; font-size:22px; margin-bottom:10px;">Expressões e Álgebra</div>`;

    if (s.phase === 1) {
        html += `<div style="display: flex; align-items: center;">`;
        html += `<div data-part="base" style="display: flex; border-bottom: 2px solid #D1D5DB; min-width: 250px; padding: 5px;">`;
        
        if (s.baseVal === '') html += `<div class="math-digit" style="width: auto;">&nbsp;</div>`;
        else s.baseVal.split('').forEach(c => {
            let isSpace = c === ' ';
            html += `<div class="math-digit" style="width: auto; min-width: ${isSpace ? '10px' : 'auto'};">${isSpace ? '&nbsp;' : c}</div>`;
        });
        
        html += `</div></div>`;
        html += `<div style="font-size:14px; color:#6B7280; margin-top:5px;">(Digite a expressão. Aceita letras e números)</div>`;
    } else {
        html += `<div style="display: flex; padding: 5px; color: #374151; font-weight: 600;">`;
        html += `<div style="margin-right: 15px; color: transparent;">=</div>`; 
        s.baseVal.split('').forEach(c => {
            let isSpace = c === ' ';
            html += `<div class="math-digit" style="width: auto; min-width: ${isSpace ? '10px' : 'auto'};">${isSpace ? '&nbsp;' : c}</div>`;
        });
        html += `</div>`;

        s.lines.forEach((line, idx) => {
            let isActive = s.activePart === `line-${idx}`;
            let isLastAndNotActive = (idx < s.lines.length - 1);
            
            let lineColor = 'inherit';
            if (s.isMath) {
                if (isLastAndNotActive) {
                    lineColor = '#10B981'; 
                } else if (line.trim() !== '') {
                    let res = evaluateExpression(line);
                    if (res !== null && Math.abs(res - s.expectedResult) > 0.000001) {
                        lineColor = '#EF4444'; 
                    }
                }
            }

            html += `<div style="display: flex; padding: 5px; border-bottom: 2px solid ${isActive ? '#D1D5DB' : 'transparent'};">`;
            html += `<div style="margin-right: 15px; color: #9CA3AF;">=</div>`; 
            html += `<div data-part="line-${idx}" style="display: flex; min-width: 150px;">`;
            
            if (line === '') html += `<div class="math-digit" style="width: auto;">&nbsp;</div>`;
            else line.split('').forEach(c => {
                let isSpace = c === ' ';
                html += `<div class="math-digit" style="width: auto; min-width: ${isSpace ? '10px' : 'auto'}; color: ${lineColor};">${isSpace ? '&nbsp;' : c}</div>`;
            });
            
            html += `</div></div>`;
        });
        
        if (s.activePart.startsWith('line-')) {
            if (s.isMath) {
                html += `<div style="font-size:12px; color:#6B7280; margin-top: 15px;">Resolva o passo a passo. Cor <span style="color:#EF4444; font-weight:bold;">Vermelha</span> indica erro de conta. Enter valida.</div>`;
            } else {
                html += `<div style="font-size:12px; color:#6B7280; margin-top: 15px;"><span style="color:#F59E0B; font-weight:bold;">Modo Livre Ativado.</span> Enter cria nova linha. Enter numa linha vazia finaliza.</div>`;
            }
        }
    }

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// PONTO, RETA, PLANO E RETA NUMÉRICA
// =========================================
function handleGeoBasicaKeydown(e) {
    const s = activeCalcState;
    
    if (s.geoTypes && !s.geoTypes.includes('Reta Numérica')) {
        s.geoTypes.push('Reta Numérica');
    }
    
    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            s.phase = 2; 
            s.activePart = 'label';
            if (s.geoTypes[s.geoSelected] === 'Reta Numérica') s.baseVal = '0';
        } else if (s.phase === 2) {
            if (s.baseVal.trim() !== '') {
                if (s.geoTypes[s.geoSelected] === 'Reta Numérica') {
                    s.phase = 2.5; // Fase exclusiva para definir o tamanho da reta
                    s.activePart = 'range';
                    s.rangeVal = '4'; // Distância padrão (4 para a esquerda, 4 para a direita)
                } else {
                    s.phase = 3; 
                    setTimeout(() => finalizeCalc(), 100); 
                }
            }
        } else if (s.phase === 2.5) {
            if ((s.rangeVal || '').trim() !== '') {
                s.phase = 3; 
                setTimeout(() => finalizeCalc(), 100); 
            }
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            s.geoSelected = (s.geoSelected + 1) % s.geoTypes.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            s.geoSelected = (s.geoSelected - 1 + s.geoTypes.length) % s.geoTypes.length;
        }
    } else if (s.phase === 2) {
        let val = s.baseVal;
        
        if (/^[a-zA-Z0-9\u0370-\u03FF .,\-]$/.test(e.key) && val.length < 8) {
            e.preventDefault();
            val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            return;
        }
        s.baseVal = val;
    } else if (s.phase === 2.5) {
        let val = s.rangeVal || '';
        
        // Limita a 2 dígitos (até 99 para cada lado)
        if (/^[0-9]$/.test(e.key) && val.length < 2) {
            e.preventDefault();
            val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            return;
        }
        s.rangeVal = val;
    }
    updateCalcOverlay();
}

function renderGeoBasicaOverlay() {
    const s = activeCalcState;
    // CRÍTICO: Adicionado pointer-events: auto para o overlay capturar o clique do mouse e não deixar vazar pro canvas
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 10px; pointer-events: auto;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:18px;">Selecione o Elemento</div>`;
        html += `<div style="display:flex; gap:10px; margin-top:10px; flex-wrap: wrap; justify-content: center; max-width: 400px;">`;
        s.geoTypes.forEach((type, idx) => {
            let isActive = idx === s.geoSelected;
            let bg = isActive ? '#4F46E5' : 'transparent';
            let col = isActive ? 'white' : 'var(--pencil-color)';
            let border = isActive ? 'border-color: #4F46E5;' : 'border-color: #D1D5DB;';
            // CRÍTICO: Adicionada a classe 'geo-btn-click' e data-index para capturar o evento de mouse abaixo
            html += `<div class="geo-btn-click" data-index="${idx}" style="padding: 5px 10px; border: 2px solid; ${border} border-radius: 6px; background: ${bg}; color: ${col}; font-weight: 600; font-size: 14px; transition: all 0.2s; cursor: pointer;">${type}</div>`;
        });
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:5px;">(Use as setas &larr; &rarr; e pressione Enter ou clique na opção)</div>`;
        
    } else if (s.phase === 2) {
        let isRetaNum = s.geoTypes[s.geoSelected] === 'Reta Numérica';
        let titulo = isRetaNum ? "Qual o número central?" : "Nomeie o Elemento";
        let dica = isRetaNum ? "(Ex: -4, 0, 10. Pressione Enter para continuar)" : "(Pressione Enter para carimbar no quadro)";
        
        html += `<div style="font-weight:600; color:#4F46E5; font-size:18px;">${titulo}</div>`;
        html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 10px;">`;
        if (!isRetaNum) html += `<div style="font-size: 16px; font-weight: 500; color: var(--pencil-color);">${s.geoTypes[s.geoSelected]}:</div>`;
        html += `<div style="border-bottom: 2px solid #4F46E5; min-width: 50px; text-align: center; font-size: 24px; font-weight: bold; min-height: 36px; color: var(--pencil-color); padding: 0 5px;">${s.baseVal || '&nbsp;'}</div>`;
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:5px;">${dica}</div>`;
        
    } else if (s.phase === 2.5) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:18px;">Qual a distância para cada lado?</div>`;
        html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 10px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: var(--pencil-color);">Quantidade:</div>`;
        html += `<div style="border-bottom: 2px solid #4F46E5; min-width: 50px; text-align: center; font-size: 24px; font-weight: bold; min-height: 36px; color: var(--pencil-color); padding: 0 5px;">${s.rangeVal || '&nbsp;'}</div>`;
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:5px;">(Ex: Digite 10 para ter 10 na esquerda e 10 na direita. Pressione Enter para carimbar)</div>`;
        
    } else {
        let type = s.geoTypes[s.geoSelected];
        let label = s.baseVal;
        
        html += `<div style="display: flex; align-items: center; justify-content: center; padding: 10px; color: var(--pencil-color);">`;

        if (type === 'Reta Numérica') {
            let startVal = parseFloat(label.replace(',', '.'));
            if (isNaN(startVal)) startVal = 0; 

            let range = parseInt(s.rangeVal, 10) || 4;
            let numTicks = (range * 2) + 1; 

            // Escalonamento Dinâmico Inteligente
            let tickSpacing = 65; 
            let fontSize = 18;
            if (range > 20) { tickSpacing = 20; fontSize = 11; }
            else if (range > 12) { tickSpacing = 30; fontSize = 13; }
            else if (range > 7) { tickSpacing = 45; fontSize = 15; }

            let lineW = (numTicks - 1) * tickSpacing + (range > 12 ? 40 : 80); 

            html += `<div style="display: flex; align-items: center; justify-content: center; width: ${lineW + 40}px; padding-bottom: 30px;">`;
            html += `<i class="fas fa-caret-left" style="font-size: 20px; margin-right: -4px;"></i>`;
            html += `<div style="height: 2px; width: ${lineW}px; background-color: currentColor; position: relative;">`;
            
            // Reticências esquerda adaptadas ao tamanho
            html += `<div style="position: absolute; left: ${range > 12 ? 2 : 10}px; top: 15px; font-size: ${fontSize}px; font-weight: 600;">...</div>`;
            
            for (let i = 0; i < numTicks; i++) {
                let tickX = (range > 12 ? 20 : 40) + i * tickSpacing;
                let currentVal = startVal + (i - range); // Centraliza matematicamente o número inicial
                let valStr = currentVal.toString().replace('.', ',');
                
                html += `<div style="position: absolute; left: ${tickX}px; top: -8px; width: 2px; height: 18px; background-color: currentColor;"></div>`;
                html += `<div style="position: absolute; left: ${tickX}px; top: 18px; transform: translateX(-50%); font-size: ${fontSize}px; font-weight: 600;">${valStr}</div>`;
            }

            // Reticências direita adaptadas ao tamanho
            html += `<div style="position: absolute; right: ${range > 12 ? 2 : 10}px; top: 15px; font-size: ${fontSize}px; font-weight: 600;">...</div>`;
            
            html += `</div>`;
            html += `<i class="fas fa-caret-right" style="font-size: 20px; margin-left: -4px;"></i>`;
            html += `</div>`;
            
        } else {
            if (type === 'Ponto') label = label.toUpperCase();
            if (type === 'Reta' && /^[a-zA-Z]$/.test(label)) label = label.toLowerCase();
            
            let lineW = Math.max(100, label.length * 20 + 30);

            if (type === 'Ponto') {
                html += `<div style="display: flex; align-items: center; gap: 8px;">`;
                html += `<div style="width: 12px; height: 12px; background-color: currentColor; border-radius: 50%;"></div>`;
                html += `<div style="font-weight: bold; font-size: 32px; white-space: nowrap;">${label}</div>`;
                html += `</div>`;
                
            } else if (type === 'Reta') {
                html += `<div style="display: flex; flex-direction: column; align-items: center; width: ${lineW + 20}px;">`;
                html += `<div style="font-style: italic; font-weight: 600; font-size: 24px; display: flex; justify-content: center; width: 100%; white-space: nowrap; margin-bottom: 2px;">${label}</div>`;
                html += `<div style="display: flex; align-items: center; width: 100%; justify-content: center;">`;
                html += `<i class="fas fa-caret-left" style="font-size: 20px; margin-right: -4px;"></i>`;
                html += `<div style="height: 2px; width: ${lineW}px; background-color: currentColor;"></div>`;
                html += `<i class="fas fa-caret-right" style="font-size: 20px; margin-left: -4px;"></i>`;
                html += `</div></div>`;
                
            } else if (type === 'Semirreta') {
                html += `<div style="display: flex; flex-direction: column; align-items: center; width: ${lineW + 20}px;">`;
                html += `<div style="font-weight: 600; font-size: 24px; display: flex; justify-content: center; width: 100%; white-space: nowrap; margin-bottom: 2px;">${label}</div>`;
                html += `<div style="display: flex; align-items: center; width: 100%; justify-content: center;">`;
                html += `<div style="width: 8px; height: 8px; background-color: currentColor; border-radius: 50%; margin-right: -2px;"></div>`;
                html += `<div style="height: 2px; width: ${lineW}px; background-color: currentColor;"></div>`;
                html += `<i class="fas fa-caret-right" style="font-size: 20px; margin-left: -4px;"></i>`;
                html += `</div></div>`;
                
            } else if (type === 'Segmento') {
                html += `<div style="display: flex; flex-direction: column; align-items: center; width: ${lineW + 20}px;">`;
                html += `<div style="font-weight: 600; font-size: 24px; display: flex; justify-content: center; width: 100%; white-space: nowrap; margin-bottom: 2px;">${label}</div>`;
                html += `<div style="display: flex; align-items: center; width: 100%; justify-content: center;">`;
                html += `<div style="width: 8px; height: 8px; background-color: currentColor; border-radius: 50%; margin-right: -2px;"></div>`;
                html += `<div style="height: 2px; width: ${lineW}px; background-color: currentColor;"></div>`;
                html += `<div style="width: 8px; height: 8px; background-color: currentColor; border-radius: 50%; margin-left: -2px;"></div>`;
                html += `</div></div>`;
                
            } else if (type === 'Plano') {
                html += `<div style="width: 120px; height: 70px; border: 2px solid currentColor; transform: skewX(-20deg); position: relative; background: rgba(0,0,0,0.02);">`;
                html += `<div style="position: absolute; bottom: 2px; right: 8px; transform: skewX(20deg); font-weight: bold; font-style: italic; font-size: 24px;">${label}</div>`;
                html += `</div>`;
            }
        }
        html += `</div>`;
    }
    
    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 3) {
        s.el.style.border = 'none';
        s.el.style.background = 'transparent';
        s.el.style.boxShadow = 'none';
        s.el.style.padding = '0';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
    
    // =========================================================================
    // INSERÇÃO DE EVENTOS DE MOUSE PÓS-RENDERIZAÇÃO (Apenas na Fase 1)
    // =========================================================================
    if (s.phase === 1) {
        const btns = s.el.querySelectorAll('.geo-btn-click');
        btns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation(); // Impede o clique de interagir com o Canvas atrás
                
                // Pega o índice do botão clicado
                const clickedIndex = parseInt(btn.getAttribute('data-index'));
                s.geoSelected = clickedIndex;
                
                // Dispara a mesma lógica do 'Enter' do teclado
                s.phase = 2;
                s.activePart = 'label';
                if (s.geoTypes[s.geoSelected] === 'Reta Numérica') s.baseVal = '0';
                
                updateCalcOverlay();
            });
        });
    }
}

// =========================================
// GERADOR DE SÓLIDOS GEOMÉTRICOS (3D)
// =========================================
function handleSolidos3DKeydown(e) {
    const s = activeCalcState;
    
    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            s.phase = 3; // Sela automaticamente a escolha
            setTimeout(() => finalizeCalc(), 100); 
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            s.solidSelected = (s.solidSelected + 1) % s.solids.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            s.solidSelected = (s.solidSelected - 1 + s.solids.length) % s.solids.length;
        }
    }
    updateCalcOverlay();
}

// Permite clicar diretamente no sólido para ser mais rápido (Mouse/Touch UX)
window.selectSolid3D = function(idx) {
    if (activeCalcState && activeCalcState.operator === 'solidos-3d') {
        activeCalcState.solidSelected = idx;
        activeCalcState.phase = 3;
        updateCalcOverlay();
        setTimeout(() => finalizeCalc(), 100);
    }
};

function renderSolidos3DOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Carimbos de Sólidos (3D)</div>`;
        html += `<div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; max-width: 550px; margin-top: 10px;">`;
        
        s.solids.forEach((type, idx) => {
            let isActive = idx === s.solidSelected;
            let bg = isActive ? '#4F46E5' : 'transparent';
            let col = isActive ? 'white' : 'var(--pencil-color)';
            let border = isActive ? 'border-color: #4F46E5;' : 'border-color: #D1D5DB;';
            
            // Botão clicável para desenhar na hora
            html += `<div onclick="selectSolid3D(${idx})" style="padding: 8px 12px; border: 2px solid; ${border} border-radius: 8px; background: ${bg}; color: ${col}; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.2s; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">${type}</div>`;
        });
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Clique num sólido ou use as setas + Enter para carimbar)</div>`;
    } else {
        let type = s.solids[s.solidSelected];
        let svgCode = getSolidSVG(type);
        
        html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 10px;">`;
        html += svgCode;
        // Título discreto por baixo do sólido
        html += `<div style="font-weight: 600; font-size: 16px; margin-top: 10px; color: var(--pencil-color); opacity: 0.8;">${type}</div>`;
        html += `</div>`;
    }
    
    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 3) {
        s.el.style.border = 'none';
        s.el.style.background = 'transparent';
        s.el.style.boxShadow = 'none';
        s.el.style.padding = '0';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 15px 30px rgba(0,0,0,0.15)';
    }
}

// MOTOR DE DESENHO VETORIAL 3D
function getSolidSVG(type) {
    const fLight = 'rgba(156, 163, 175, 0.15)';
    const fDark = 'rgba(156, 163, 175, 0.3)';
    const fMid = 'rgba(156, 163, 175, 0.2)';
    const stroke = 'currentColor'; // Pinta com a cor do lápis selecionado!
    const sw = '2.5';
    
    let svg = `<svg viewBox="0 0 100 100" width="160" height="160" style="display: block; overflow: visible;">`;
    
    switch(type) {
        case 'Cubo':
            svg += `<polygon points="50,15 85,30 50,45 15,30" fill="${fLight}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="15,30 50,45 50,85 15,70" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="50,45 85,30 85,70 50,85" fill="${fDark}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            break;
            
        case 'Paralelepípedo':
            svg += `<polygon points="50,20 90,35 60,50 20,35" fill="${fLight}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="20,35 60,50 60,85 20,70" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="60,50 90,35 90,70 60,85" fill="${fDark}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            break;
            
        case 'Cilindro':
            svg += `<path d="M15,75 A35,15 0 0,1 85,75" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5"/>`;
            svg += `<path d="M15,25 L15,75 A35,15 0 0,0 85,75 L85,25 Z" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}"/>`;
            svg += `<ellipse cx="50" cy="25" rx="35" ry="15" fill="${fLight}" stroke="${stroke}" stroke-width="${sw}"/>`;
            break;
            
        case 'Esfera':
            svg += `<circle cx="50" cy="50" r="40" fill="${fLight}" stroke="${stroke}" stroke-width="${sw}"/>`;
            svg += `<path d="M10,50 A40,15 0 0,1 90,50" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5"/>`;
            svg += `<path d="M10,50 A40,15 0 0,0 90,50" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;
            svg += `<path d="M50,10 A15,40 0 0,0 50,90" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5" opacity="0.5"/>`;
            break;
            
        case 'Meia Esfera':
            svg += `<path d="M10,60 A40,40 0 0,0 90,60 Z" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}"/>`;
            svg += `<ellipse cx="50" cy="60" rx="40" ry="15" fill="${fLight}" stroke="${stroke}" stroke-width="${sw}"/>`;
            break;
            
        case 'Cone':
            svg += `<path d="M15,80 A35,15 0 0,1 85,80" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5"/>`;
            svg += `<path d="M15,80 A35,15 0 0,0 85,80 L50,15 Z" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            break;
            
        case 'Pirâmide':
            svg += `<polygon points="20,65 50,45 80,65" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5"/>`;
            svg += `<line x1="50" y1="10" x2="50" y2="45" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5"/>`;
            svg += `<polygon points="50,10 20,65 50,85" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="50,10 50,85 80,65" fill="${fDark}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            break;
            
        case 'Prisma Triangular':
            svg += `<polygon points="20,80 60,90 40,20" fill="${fLight}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="60,90 90,70 70,10 40,20" fill="${fDark}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            break;
            
        case 'Prisma Hexagonal':
            svg += `<polyline points="15,75 35,65 65,65 85,75" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5"/>`;
            svg += `<line x1="35" y1="25" x2="35" y2="65" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5"/>`;
            svg += `<line x1="65" y1="25" x2="65" y2="65" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5"/>`;
            svg += `<polygon points="35,25 65,25 85,35 65,45 35,45 15,35" fill="${fLight}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="15,35 35,45 35,85 15,75" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="35,45 65,45 65,85 35,85" fill="${fDark}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="65,45 85,35 85,75 65,85" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            break;
            
        case 'Octaedro':
            svg += `<line x1="20" y1="50" x2="50" y2="35" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5"/>`;
            svg += `<line x1="80" y1="50" x2="50" y2="35" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5"/>`;
            svg += `<line x1="50" y1="10" x2="50" y2="35" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5"/>`;
            svg += `<line x1="50" y1="90" x2="50" y2="35" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="5,5"/>`;
            svg += `<polygon points="50,10 20,50 50,65" fill="${fLight}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="50,10 80,50 50,65" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="50,90 20,50 50,65" fill="${fDark}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="50,90 80,50 50,65" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            break;
            
       case 'Dodecaedro':
            // Face central perfeita
            svg += `<polygon points="50,28 65,40 60,62 40,62 35,40" fill="${fLight}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            // Faces laterais projetadas em 3D
            svg += `<polygon points="50,5 90,32 65,40 50,28" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="90,32 75,85 60,62 65,40" fill="${fDark}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="75,85 25,85 40,62 60,62" fill="${fDark}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="25,85 10,32 35,40 40,62" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="10,32 50,5 50,28 35,40" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            break;
            
        case 'Icosaedro':
            svg += `<polygon points="50,5 90,25 90,75 50,95 10,75 10,25" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<polygon points="50,70 25,35 75,35" fill="${fLight}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            svg += `<line x1="50" y1="5" x2="25" y2="35" stroke="${stroke}" stroke-width="${sw}"/>`;
            svg += `<line x1="50" y1="5" x2="75" y2="35" stroke="${stroke}" stroke-width="${sw}"/>`;
            svg += `<line x1="90" y1="25" x2="75" y2="35" stroke="${stroke}" stroke-width="${sw}"/>`;
            svg += `<line x1="90" y1="75" x2="75" y2="35" stroke="${stroke}" stroke-width="${sw}"/>`;
            svg += `<line x1="90" y1="75" x2="50" y2="70" stroke="${stroke}" stroke-width="${sw}"/>`;
            svg += `<line x1="50" y1="95" x2="50" y2="70" stroke="${stroke}" stroke-width="${sw}"/>`;
            svg += `<line x1="10" y1="75" x2="50" y2="70" stroke="${stroke}" stroke-width="${sw}"/>`;
            svg += `<line x1="10" y1="75" x2="25" y2="35" stroke="${stroke}" stroke-width="${sw}"/>`;
            svg += `<line x1="10" y1="25" x2="25" y2="35" stroke="${stroke}" stroke-width="${sw}"/>`;
            break;
            
       case 'Toroide':
            // Estrutura geométrica clássica de uma rosquinha (donut)
            // Sem cor (transparent), apenas o esqueleto 3D desenhado a linha
            
            // 1. Contorno exterior (a borda de fora da rosquinha)
            svg += `<ellipse cx="50" cy="50" rx="45" ry="25" fill="transparent" stroke="${stroke}" stroke-width="${sw}"/>`;
            
            // 2. Linha interna da frente (a curva que desce e forma a "boca" do buraco)
            svg += `<path d="M 23,48 Q 50,72 77,48" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`;
            
            // 3. Linha interna de trás (a curva que sobe, cruza a primeira e dá a profundidade)
            svg += `<path d="M 27,53 Q 50,35 73,53" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`;
            break;

        case 'Anel':
            // Extrusão exterior direita (profundidade)
            svg += `<path d="M 40,10 L 60,10 A 25,40 0 0,1 60,90 L 40,90 A 25,40 0 0,0 40,10 Z" fill="${fDark}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            // Furo interior (a parede visível de dentro do tubo)
            svg += `<path d="M 40,30 A 12,20 0 0,1 40,70 L 48,70 A 12,20 0 0,0 48,30 Z" fill="${fMid}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
            // Face frontal com buraco (Regra evenodd cria o donut vertical perfeito)
            svg += `<path d="M 40,10 A 25,40 0 1,0 40,90 A 25,40 0 1,0 40,10 Z M 40,30 A 12,20 0 1,1 40,70 A 12,20 0 1,1 40,30 Z" fill="${fLight}" stroke="${stroke}" stroke-width="${sw}" fill-rule="evenodd"/>`;
            break
   }

 svg += `</svg>`;
    return svg;
}

// =========================================
// CONCEITO FRAÇÃO (REPRESENTAÇÕES VISUAIS)
// =========================================
function handleFracaoKeydown(e) {
    const s = activeCalcState;
    
    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            // Só avança se os dois campos estiverem preenchidos e denominador não for zero
            if (s.topVal !== '' && s.bottomVal !== '' && s.bottomVal !== '0') {
                s.phase = 2;
                s.fracSelected = 0;
            }
        } else if (s.phase === 2) {
            s.phase = 3;
            setTimeout(() => finalizeCalc(), 100);
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        if (['Tab', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.activeRow = s.activeRow === 'top' ? 'bottom' : 'top';
            updateCalcOverlay();
            return;
        }
        
        let val = s.activeRow === 'top' ? s.topVal : s.bottomVal;
        
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 3) val += e.key; // Limita a 3 dígitos para manter visuais limpos
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;
        
        if (s.activeRow === 'top') s.topVal = val;
        else s.bottomVal = val;
        
    } else if (s.phase === 2) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            s.fracSelected = (s.fracSelected + 1) % s.fracModels.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            s.fracSelected = (s.fracSelected - 1 + s.fracModels.length) % s.fracModels.length;
        }
    }
    updateCalcOverlay();
}

window.selectFracaoModel = function(idx) {
    if (activeCalcState && activeCalcState.operator === 'fracao') {
        activeCalcState.fracSelected = idx;
        activeCalcState.phase = 3;
        updateCalcOverlay();
        setTimeout(() => finalizeCalc(), 100);
    }
};

function renderFracaoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Definir Fração</div>`;
        
        // Caixa de construção da fração
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div data-part="top" style="display: flex; justify-content: center; min-width: 60px; padding: 5px; border-radius: 6px; border: 2px solid ${s.activeRow === 'top' ? '#4F46E5' : 'transparent'}; background: ${s.activeRow === 'top' ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 40px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">`;
        html += s.topVal === '' ? '&nbsp;' : s.topVal;
        html += `</div>`;
        
        html += `<div style="width: 80px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        
        html += `<div data-part="bottom" style="display: flex; justify-content: center; min-width: 60px; padding: 5px; border-radius: 6px; border: 2px solid ${s.activeRow === 'bottom' ? '#4F46E5' : 'transparent'}; background: ${s.activeRow === 'bottom' ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 40px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">`;
        html += s.bottomVal === '' ? '&nbsp;' : s.bottomVal;
        html += `</div>`;
        html += `</div>`;
        
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Use setas para cima/baixo. Pressione Enter)</div>`;
        
    } else if (s.phase === 2) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Escolha a Representação Visual</div>`;
        html += `<div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; max-width: 550px; margin-top: 10px;">`;
        
        s.fracModels.forEach((type, idx) => {
            let isActive = idx === s.fracSelected;
            let bg = isActive ? '#4F46E5' : 'transparent';
            let col = isActive ? 'white' : 'var(--pencil-color)';
            let border = isActive ? 'border-color: #4F46E5;' : 'border-color: #D1D5DB;';
            html += `<div onclick="selectFracaoModel(${idx})" style="padding: 8px 12px; border: 2px solid; ${border} border-radius: 8px; background: ${bg}; color: ${col}; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.2s;">${type}</div>`;
        });
        html += `</div>`;
        
        html += `<div style="margin-top: 20px; padding: 15px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white;">`;
        html += getFracaoSVG(s.fracModels[s.fracSelected], parseInt(s.topVal, 10), parseInt(s.bottomVal, 10));
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Pressione Enter para carimbar no quadro)</div>`;
        
    } else {
        html += `<div style="padding: 10px;">`;
        html += getFracaoSVG(s.fracModels[s.fracSelected], parseInt(s.topVal, 10), parseInt(s.bottomVal, 10));
        html += `</div>`;
    }
    
    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 3) {
        s.el.style.border = 'none';
        s.el.style.background = 'transparent';
        s.el.style.boxShadow = 'none';
        s.el.style.padding = '0';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 15px 30px rgba(0,0,0,0.15)';
    }
}

// MOTOR SVG DE FRAÇÕES MATEMÁTICAS 2D
function getFracaoSVG(type, num, den) {
    const stroke = 'currentColor'; // Cor do lápis atual
    const sw = '2';
    let html = '';
    
    // Frações impróprias requerem mais de um inteiro (ex: 5/4 = 2 figuras)
    let units = Math.max(1, Math.ceil(num / den)); 
    let fillCol = 'currentColor';
    let emptyCol = 'rgba(156, 163, 175, 0.15)'; // Fundo ligeiramente acinzentado para partes vazias

    if (type === 'Numérica') {
        html += `<div style="display:flex; flex-direction:column; align-items:center; color:${stroke}; font-family: 'Poppins', sans-serif; font-size: 40px; font-weight: bold; line-height: 1.1;">`;
        html += `<div>${num}</div>`;
        html += `<div style="width: 100%; height: 4px; background-color: ${stroke}; margin: 2px 0;"></div>`;
        html += `<div>${den}</div>`;
        html += `</div>`;
        return html;
    }

    if (type === 'Barra') {
        let w = 150; let h = 40;
        html += `<svg width="${units * (w + 15)}" height="${h + 10}" style="display:block; overflow:visible;">`;
        for (let u = 0; u < units; u++) {
            let offsetX = u * (w + 15) + 2;
            let sliceW = w / den;
            for (let i = 0; i < den; i++) {
                let isFilled = (u * den + i) < num;
                // Transparência suave aplicada APENAS ao preenchimento, deixando a borda nítida
                let opacity = isFilled ? '0.4' : '1'; 
                html += `<rect x="${offsetX + i * sliceW}" y="2" width="${sliceW}" height="${h}" fill="${isFilled ? fillCol : emptyCol}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`;
            }
        }
        html += `</svg>`;
        return html;
    }

    if (type === 'Círculo') {
        let r = 45; let cx = 50; let cy = 50;
        html += `<svg width="${units * 105}" height="100" style="display:block; overflow:visible;">`;
        for (let u = 0; u < units; u++) {
            let offsetX = u * 105;
            if (den === 1) {
                let isFilled = u < num;
                let opacity = isFilled ? '0.4' : '1';
                html += `<circle cx="${offsetX + cx}" cy="${cy}" r="${r}" fill="${isFilled ? fillCol : emptyCol}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="${sw}" />`;
            } else {
                for (let i = 0; i < den; i++) {
                    let isFilled = (u * den + i) < num;
                    let opacity = isFilled ? '0.4' : '1';
                    // Calcula os ângulos (menos Math.PI/2 para começar do topo norte)
                    let startAngle = (i * 2 * Math.PI) / den - Math.PI / 2;
                    let endAngle = ((i + 1) * 2 * Math.PI) / den - Math.PI / 2;
                    
                    let x1 = offsetX + cx + r * Math.cos(startAngle);
                    let y1 = cy + r * Math.sin(startAngle);
                    let x2 = offsetX + cx + r * Math.cos(endAngle);
                    let y2 = cy + r * Math.sin(endAngle);
                    
                    let largeArc = (endAngle - startAngle > Math.PI + 0.01) ? 1 : 0;
                    
                    html += `<path d="M ${offsetX + cx},${cy} L ${x1},${y1} A ${r},${r} 0 ${largeArc},1 ${x2},${y2} Z" fill="${isFilled ? fillCol : emptyCol}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`;
                }
            }
        }
        html += `</svg>`;
        return html;
    }

    if (type === 'Reta Numérica') {
        let unitW = 150;
        let w = units * unitW;
        let h = 80;
        html += `<svg width="${w + 40}" height="${h}" style="display:block; overflow:visible;">`;
        
        // Linha Principal
        html += `<line x1="20" y1="40" x2="${w + 20}" y2="40" stroke="${stroke}" stroke-width="${sw}" />`;
        // Setas nas pontas
        html += `<polygon points="20,40 28,35 28,45" fill="${stroke}" />`;
        html += `<polygon points="${w + 20},40 ${w + 12},35 ${w + 12},45" fill="${stroke}" />`;

        for (let u = 0; u <= units; u++) {
            let px = 20 + u * unitW;
            
            // Marcações Inteiras (0, 1, 2...)
            html += `<line x1="${px}" y1="30" x2="${px}" y2="50" stroke="${stroke}" stroke-width="3" />`;
            html += `<text x="${px}" y="70" fill="${stroke}" font-family="'Poppins', sans-serif" font-size="18" font-weight="bold" text-anchor="middle">${u}</text>`;

            if (u < units) {
                // Segmentos da fração entre os inteiros
                for (let i = 1; i < den; i++) {
                    let fx = px + i * (unitW / den);
                    html += `<line x1="${fx}" y1="35" x2="${fx}" y2="45" stroke="${stroke}" stroke-width="2" />`;
                }
            }
        }
        
        // O Ponto que assinala a fração exata
        let pointX = 20 + (num / den) * unitW;
        html += `<circle cx="${pointX}" cy="40" r="7" fill="${fillCol}" stroke="#fff" stroke-width="2" />`;
        
        // Curva tracejada a saltar do 0 até ao ponto da fração
        if (num > 0) {
            html += `<path d="M 20,35 Q ${20 + (pointX-20)/2},5 ${pointX},35" fill="none" stroke="${fillCol}" stroke-width="2" stroke-dasharray="5 5" />`;
        }

        html += `</svg>`;
        return html;
    }
}

// =========================================
// FRAÇÕES EQUIVALENTES (LIVRE E BIDIRECIONAL)
// =========================================

// Controlos isolados de rato (Ignoram a regra global do quadro)
window.clickEquiv = function(part, event) {
    if(activeCalcState && activeCalcState.operator === 'equiv') {
        event.stopPropagation(); // Bloqueia o clique de se espalhar
        activeCalcState.activePart = part;
        if(activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

window.addEquivStep = function(side, event) {
    if(activeCalcState && activeCalcState.operator === 'equiv') {
        event.stopPropagation();
        if(side === 'left') {
            activeCalcState.leftChain.push({ op: '', factor: '', top: '', bottom: '' });
            activeCalcState.activePart = `left-${activeCalcState.leftChain.length - 1}-op`;
        } else {
            activeCalcState.rightChain.push({ op: '', factor: '', top: '', bottom: '' });
            activeCalcState.activePart = `right-${activeCalcState.rightChain.length - 1}-op`;
        }
        updateCalcOverlay();
    }
};

function handleEquivKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            if (s.topVal !== '' && s.bottomVal !== '' && s.bottomVal !== '0') {
                s.phase = 2; 
                s.activePart = ''; // Tira o foco para mostrar os botões +
            }
        } else if (s.phase === 2) {
            finalizeCalc(); // Pressionar Enter sem estar a editar carimba a conta no quadro
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        if (['Tab', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.activeRow = s.activeRow === 'top' ? 'bottom' : 'top';
            s.activePart = s.activeRow;
            updateCalcOverlay();
            return;
        }
        
        let val = s.activeRow === 'top' ? s.topVal : s.bottomVal;
        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); val += e.key; }
        else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
        else return;
        
        if (s.activeRow === 'top') s.topVal = val;
        else s.bottomVal = val;
        
    } else if (s.phase === 2) {
        if (!s.activePart) return;

        let parts = s.activePart.split('-');
        let side = parts[0]; 
        let idx = parseInt(parts[1]);
        let field = parts[2];

        if (side !== 'left' && side !== 'right') return;

        let step = side === 'left' ? s.leftChain[idx] : s.rightChain[idx];
        let val = step[field];

        if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            if (field === 'op') s.activePart = `${side}-${idx}-factor`;
            else if (field === 'factor') s.activePart = `${side}-${idx}-top`;
            else if (field === 'top') s.activePart = `${side}-${idx}-bottom`;
            updateCalcOverlay();
            return;
        }
        if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            if (field === 'bottom') s.activePart = `${side}-${idx}-top`;
            else if (field === 'top') s.activePart = `${side}-${idx}-factor`;
            else if (field === 'factor') s.activePart = `${side}-${idx}-op`;
            updateCalcOverlay();
            return;
        }

        if (field === 'op') {
            if (['*', 'x', 'X'].includes(e.key)) { e.preventDefault(); step.op = '*'; }
            else if (['/', ':', '÷'].includes(e.key)) { e.preventDefault(); step.op = '/'; }
            else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); step.op = ''; }
        } else {
            if (/^[0-9]$/.test(e.key)) { e.preventDefault(); step[field] = val + e.key; }
            else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); step[field] = val.slice(0, -1); }
        }
    }
    updateCalcOverlay();
}

function renderEquivOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none;">`;

    const getGCD = (a, b) => {
        a = Math.abs(a); b = Math.abs(b);
        while (b) { let t = b; b = a % b; a = t; }
        return a;
    };

    // Função auxiliar para gerar o texto do número fantasma
    const getGhostText = (step) => {
        if (step && step.op !== '' && step.factor !== '') {
            return `${step.op === '*' ? '×' : '÷'} ${step.factor}`;
        }
        return '';
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Fração Inicial</div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div onclick="clickEquiv('top', event)" style="display: flex; justify-content: center; min-width: 60px; padding: 5px; border-radius: 6px; border: 2px solid ${s.activeRow === 'top' ? '#4F46E5' : 'transparent'}; background: ${s.activeRow === 'top' ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 40px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">${s.topVal === '' ? '&nbsp;' : s.topVal}</div>`;
        html += `<div style="width: 80px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += `<div onclick="clickEquiv('bottom', event)" style="display: flex; justify-content: center; min-width: 60px; padding: 5px; border-radius: 6px; border: 2px solid ${s.activeRow === 'bottom' ? '#4F46E5' : 'transparent'}; background: ${s.activeRow === 'bottom' ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 40px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">${s.bottomVal === '' ? '&nbsp;' : s.bottomVal}</div>`;
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Insira a fração base e pressione Enter)</div>`;
    } else {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Corrente de Equivalência</div>`;
        html += `<div style="display: flex; align-items: center; justify-content: center; flex-wrap: nowrap;">`;
        
        let lTop = parseInt(s.topVal); let lBot = parseInt(s.bottomVal); let leftValid = true;
        for (let i = 0; i < s.leftChain.length; i++) {
            let step = s.leftChain[i]; let f = parseInt(step.factor) || 0;
            let expTop = step.op === '*' ? lTop * f : (step.op === '/' && lTop % f === 0 ? lTop / f : null);
            let expBot = step.op === '*' ? lBot * f : (step.op === '/' && lBot % f === 0 ? lBot / f : null);
            step._expTop = expTop; step._expBot = expBot;
            if (expTop !== null && parseInt(step.top) === expTop && expBot !== null && parseInt(step.bottom) === expBot) {
                lTop = expTop; lBot = expBot;
            } else { leftValid = false; }
        }

        let rTop = parseInt(s.topVal); let rBot = parseInt(s.bottomVal); let rightValid = true;
        for (let i = 0; i < s.rightChain.length; i++) {
            let step = s.rightChain[i]; let f = parseInt(step.factor) || 0;
            let expTop = step.op === '*' ? rTop * f : (step.op === '/' && rTop % f === 0 ? rTop / f : null);
            let expBot = step.op === '*' ? rBot * f : (step.op === '/' && rBot % f === 0 ? rBot / f : null);
            step._expTop = expTop; step._expBot = expBot;
            if (expTop !== null && parseInt(step.top) === expTop && expBot !== null && parseInt(step.bottom) === expBot) {
                rTop = expTop; rBot = expBot;
            } else { rightValid = false; }
        }

        // --- RENDERIZAÇÃO DA ESQUERDA ---
        if (leftValid) {
            let lastLeftOp = s.leftChain.length > 0 ? s.leftChain[s.leftChain.length - 1].op : '';
            if (lTop > 0 && lBot > 0 && getGCD(lTop, lBot) === 1 && lastLeftOp === '/') {
                html += `<div style="font-size: 13px; font-weight: bold; color: #10B981; background: #D1FAE5; padding: 6px 12px; border-radius: 8px; border: 2px solid #34D399; margin-right: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); white-space: nowrap;">Irredutível</div>`;
            } else {
                html += `<div onclick="addEquivStep('left', event)" style="width: 30px; height: 30px; border-radius: 50%; background: #EEF2FF; color: #4F46E5; display: flex; justify-content: center; align-items: center; cursor: pointer; font-size: 18px; font-weight: bold; border: 2px solid #C7D2FE; margin-right: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">+</div>`;
            }
        }

        for (let i = s.leftChain.length - 1; i >= 0; i--) {
            let step = s.leftChain[i];
            let opActive = s.activePart === `left-${i}-op`; let factorActive = s.activePart === `left-${i}-factor`;
            let topActive = s.activePart === `left-${i}-top`; let botActive = s.activePart === `left-${i}-bottom`;
            let opDisplay = step.op === '*' ? '×' : (step.op === '/' ? '÷' : '&nbsp;');
            let topCol = 'var(--pencil-color)'; let botCol = 'var(--pencil-color)';
            
            // O fantasma desta fração vem do PRÓXIMO passo na corrente (i + 1)
            let nextStep = i + 1 < s.leftChain.length ? s.leftChain[i + 1] : null;
            let ghostText = getGhostText(nextStep);

            if (step.op !== '' && step.factor !== '') {
                if (step.top !== '') topCol = (step._expTop !== null && parseInt(step.top) === step._expTop) ? '#10B981' : '#EF4444';
                if (step.bottom !== '') botCol = (step._expBot !== null && parseInt(step.bottom) === step._expBot) ? '#10B981' : '#EF4444';
            }

            let stepHtml = `<div style="display: flex; align-items: center;">`;
            stepHtml += `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">`;
            
            // Fantasmas da Esquerda (Posicionados à Esquerda da Fração Atual)
            if (ghostText) {
                stepHtml += `<div style="position: absolute; right: 100%; top: 5px; font-size: 16px; color: #9CA3AF; font-weight: 600; white-space: nowrap; margin-right: 12px; opacity: 0.7;">${ghostText}</div>`;
                stepHtml += `<div style="position: absolute; right: 100%; bottom: 5px; font-size: 16px; color: #9CA3AF; font-weight: 600; white-space: nowrap; margin-right: 12px; opacity: 0.7;">${ghostText}</div>`;
            }

            stepHtml += `<div onclick="clickEquiv('left-${i}-top', event)" style="display: flex; justify-content: center; min-width: 50px; padding: 2px 5px; border-radius: 6px; border: 2px solid ${topActive ? '#4F46E5' : 'transparent'}; background: ${topActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 35px; font-weight: bold; color: ${topCol}; cursor: pointer;">${step.top === '' ? '&nbsp;' : step.top}</div>`;
            stepHtml += `<div style="width: 50px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
            stepHtml += `<div onclick="clickEquiv('left-${i}-bottom', event)" style="display: flex; justify-content: center; min-width: 50px; padding: 2px 5px; border-radius: 6px; border: 2px solid ${botActive ? '#4F46E5' : 'transparent'}; background: ${botActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 35px; font-weight: bold; color: ${botCol}; cursor: pointer;">${step.bottom === '' ? '&nbsp;' : step.bottom}</div>`;
            stepHtml += `</div>`;
            
            stepHtml += `<div style="display: flex; flex-direction: column; align-items: center; position: relative; margin: 0 15px;">`;
            stepHtml += `<div style="display: flex; gap: 5px; margin-bottom: 5px;">`;
            stepHtml += `<div onclick="clickEquiv('left-${i}-factor', event)" style="min-width: 35px; height: 30px; display: flex; justify-content: center; align-items: center; border: 2px solid ${factorActive ? '#4F46E5' : '#D1D5DB'}; background: ${factorActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; border-radius: 6px; font-weight: bold; font-size: 20px; cursor: pointer; color: var(--pencil-color);">${step.factor === '' ? '&nbsp;' : step.factor}</div>`;
            stepHtml += `<div onclick="clickEquiv('left-${i}-op', event)" style="width: 30px; height: 30px; display: flex; justify-content: center; align-items: center; border: 2px solid ${opActive ? '#4F46E5' : '#D1D5DB'}; background: ${opActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; border-radius: 6px; font-weight: bold; font-size: 20px; cursor: pointer; color: #4F46E5;" title="Prima 'x' ou '/'">${opDisplay}</div>`;
            stepHtml += `</div>`;
            stepHtml += `<div style="font-size: 24px; color: #9CA3AF; margin-top: -5px;">&larr;</div>`;
            stepHtml += `</div>`;
            stepHtml += `</div>`;

            html += stepHtml;
        }

        // --- FRAÇÃO CENTRAL (BASE) ---
        // O fantasma da Fração Base vem do Passo 0 de cada lado
        let baseLeftGhost = s.leftChain.length > 0 ? getGhostText(s.leftChain[0]) : '';
        let baseRightGhost = s.rightChain.length > 0 ? getGhostText(s.rightChain[0]) : '';

        html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative; z-index: 10;">`;
        
        if (baseLeftGhost) {
            html += `<div style="position: absolute; right: 100%; top: 5px; font-size: 16px; color: #9CA3AF; font-weight: 600; white-space: nowrap; margin-right: 12px; opacity: 0.7;">${baseLeftGhost}</div>`;
            html += `<div style="position: absolute; right: 100%; bottom: 5px; font-size: 16px; color: #9CA3AF; font-weight: 600; white-space: nowrap; margin-right: 12px; opacity: 0.7;">${baseLeftGhost}</div>`;
        }
        if (baseRightGhost) {
            html += `<div style="position: absolute; left: 100%; top: 5px; font-size: 16px; color: #9CA3AF; font-weight: 600; white-space: nowrap; margin-left: 12px; opacity: 0.7;">${baseRightGhost}</div>`;
            html += `<div style="position: absolute; left: 100%; bottom: 5px; font-size: 16px; color: #9CA3AF; font-weight: 600; white-space: nowrap; margin-left: 12px; opacity: 0.7;">${baseRightGhost}</div>`;
        }

        html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 2px 5px;">${s.topVal}</div>`;
        html += `<div style="width: 50px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 2px 5px;">${s.bottomVal}</div>`;
        html += `</div>`;

        // --- RENDERIZAÇÃO DA DIREITA ---
        for (let i = 0; i < s.rightChain.length; i++) {
            let step = s.rightChain[i];
            let opActive = s.activePart === `right-${i}-op`; let factorActive = s.activePart === `right-${i}-factor`;
            let topActive = s.activePart === `right-${i}-top`; let botActive = s.activePart === `right-${i}-bottom`;
            let opDisplay = step.op === '*' ? '×' : (step.op === '/' ? '÷' : '&nbsp;');
            let topCol = 'var(--pencil-color)'; let botCol = 'var(--pencil-color)';
            
            // O fantasma desta fração vem do PRÓXIMO passo na corrente (i + 1)
            let nextStep = i + 1 < s.rightChain.length ? s.rightChain[i + 1] : null;
            let ghostText = getGhostText(nextStep);

            if (step.op !== '' && step.factor !== '') {
                if (step.top !== '') topCol = (step._expTop !== null && parseInt(step.top) === step._expTop) ? '#10B981' : '#EF4444';
                if (step.bottom !== '') botCol = (step._expBot !== null && parseInt(step.bottom) === step._expBot) ? '#10B981' : '#EF4444';
            }

            html += `<div style="display: flex; align-items: center;">`;
            html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative; margin: 0 15px;">`;
            html += `<div style="display: flex; gap: 5px; margin-bottom: 5px;">`;
            html += `<div onclick="clickEquiv('right-${i}-op', event)" style="width: 30px; height: 30px; display: flex; justify-content: center; align-items: center; border: 2px solid ${opActive ? '#4F46E5' : '#D1D5DB'}; background: ${opActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; border-radius: 6px; font-weight: bold; font-size: 20px; cursor: pointer; color: #4F46E5;" title="Prima 'x' ou '/'">${opDisplay}</div>`;
            html += `<div onclick="clickEquiv('right-${i}-factor', event)" style="min-width: 35px; height: 30px; display: flex; justify-content: center; align-items: center; border: 2px solid ${factorActive ? '#4F46E5' : '#D1D5DB'}; background: ${factorActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; border-radius: 6px; font-weight: bold; font-size: 20px; cursor: pointer; color: var(--pencil-color);">${step.factor === '' ? '&nbsp;' : step.factor}</div>`;
            html += `</div>`;
            html += `<div style="font-size: 24px; color: #9CA3AF; margin-top: -5px;">&rarr;</div>`;
            html += `</div>`;
            
            html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">`;
            
            // Fantasmas da Direita (Posicionados à Direita da Fração Atual)
            if (ghostText) {
                html += `<div style="position: absolute; left: 100%; top: 5px; font-size: 16px; color: #9CA3AF; font-weight: 600; white-space: nowrap; margin-left: 12px; opacity: 0.7;">${ghostText}</div>`;
                html += `<div style="position: absolute; left: 100%; bottom: 5px; font-size: 16px; color: #9CA3AF; font-weight: 600; white-space: nowrap; margin-left: 12px; opacity: 0.7;">${ghostText}</div>`;
            }

            html += `<div onclick="clickEquiv('right-${i}-top', event)" style="display: flex; justify-content: center; min-width: 50px; padding: 2px 5px; border-radius: 6px; border: 2px solid ${topActive ? '#4F46E5' : 'transparent'}; background: ${topActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 35px; font-weight: bold; color: ${topCol}; cursor: pointer;">${step.top === '' ? '&nbsp;' : step.top}</div>`;
            html += `<div style="width: 50px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
            html += `<div onclick="clickEquiv('right-${i}-bottom', event)" style="display: flex; justify-content: center; min-width: 50px; padding: 2px 5px; border-radius: 6px; border: 2px solid ${botActive ? '#4F46E5' : 'transparent'}; background: ${botActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 35px; font-weight: bold; color: ${botCol}; cursor: pointer;">${step.bottom === '' ? '&nbsp;' : step.bottom}</div>`;
            html += `</div>`;
            html += `</div>`;
        }

        if (rightValid) {
            let lastRightOp = s.rightChain.length > 0 ? s.rightChain[s.rightChain.length - 1].op : '';
            if (rTop > 0 && rBot > 0 && getGCD(rTop, rBot) === 1 && lastRightOp === '/') {
                html += `<div style="font-size: 13px; font-weight: bold; color: #10B981; background: #D1FAE5; padding: 6px 12px; border-radius: 8px; border: 2px solid #34D399; margin-left: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); white-space: nowrap;">Irredutível</div>`;
            } else {
                html += `<div onclick="addEquivStep('right', event)" style="width: 30px; height: 30px; border-radius: 50%; background: #EEF2FF; color: #4F46E5; display: flex; justify-content: center; align-items: center; cursor: pointer; font-size: 18px; font-weight: bold; border: 2px solid #C7D2FE; margin-left: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">+</div>`;
            }
        }
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:25px; text-align: center;">Clique nos botões <strong style="color: #4F46E5;">+</strong> para expandir a corrente.<br>Clique nas caixas para as preencher ou navegue com as setas. Pressione Enter fora da edição para carimbar.</div>`;
    }
    
    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// SOMA E SUBTRAÇÃO DE FRAÇÕES (MÉTODO DA BORBOLETA)
// =========================================

window.clickFracAddSub = function(part, event) {
    if(activeCalcState && activeCalcState.operator === 'frac-add-sub') {
        event.stopPropagation();
        if (activeCalcState.phase === 1 && part === 'op') {
            activeCalcState.op = activeCalcState.op === '+' ? '-' : '+';
        } else {
            activeCalcState.activePart = part;
        }
        if(activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

function handleFracAddSubKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            if (s.f1Top && s.f1Bot && s.f2Top && s.f2Bot && s.f1Bot !== '0' && s.f2Bot !== '0') {
                if (s.f1Bot === s.f2Bot) {
                    s.phase = 3; // Denominadores iguais: avança para o resultado direto
                    s.newBot = s.f1Bot;
                    s.wing1 = s.f1Top;
                    s.wing2 = s.f2Top;
                    s.activePart = 'resTop';
                } else {
                    s.phase = 2; // Denominadores diferentes: ativa o Método da Borboleta
                    s.activePart = 'wing1';
                }
            }
        } else if (s.phase === 2) {
            let expW1 = parseInt(s.f1Top) * parseInt(s.f2Bot);
            let expW2 = parseInt(s.f2Top) * parseInt(s.f1Bot);
            let expBot = parseInt(s.f1Bot) * parseInt(s.f2Bot);
            
            if (parseInt(s.wing1) === expW1 && parseInt(s.wing2) === expW2 && parseInt(s.newBot) === expBot) {
                s.phase = 3;
                s.activePart = 'resTop';
            }
        } else if (s.phase === 3) {
            let w1 = parseInt(s.wing1);
            let w2 = parseInt(s.wing2);
            let expTop = s.op === '+' ? w1 + w2 : w1 - w2;
            let expBot = parseInt(s.newBot);
            
            if (parseInt(s.resTop) === expTop && parseInt(s.resBot) === expBot) {
                finalizeCalc();
            }
        }
        updateCalcOverlay();
        return;
    }

    // Navegação e Digitação
    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        const map = {
            1: ['f1Top', 'f1Bot', 'f2Top', 'f2Bot'],
            2: ['wing1', 'wing2', 'newBot'],
            3: ['resTop', 'resBot']
        };
        let currentArray = map[s.phase];
        let idx = currentArray.indexOf(s.activePart);
        if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
            s.activePart = currentArray[(idx + 1) % currentArray.length];
        } else {
            s.activePart = currentArray[(idx - 1 + currentArray.length) % currentArray.length];
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1 && (e.key === '+' || e.key === '-')) {
        e.preventDefault();
        s.op = e.key;
        updateCalcOverlay();
        return;
    }

    // Adicionada a permissão para e.key === '-'
    if (/^[0-9]$/.test(e.key) || e.key === '-' || e.key === 'Backspace' || e.key === 'Delete') {
        let val = s[s.activePart] || '';
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault(); val += e.key;
        } else if (e.key === '-') {
            e.preventDefault();
            if (!val.includes('-')) val = '-' + val; // Força o sinal de menos a ficar na frente
        } else {
            e.preventDefault(); val = val.slice(0, -1);
        }
        s[s.activePart] = val;
        updateCalcOverlay();
    }
}

function renderFracAddSubOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none;">`;

    const getBox = (part, val, isCorrect = null, hint = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? 'transparent' : (isCorrect ? '#10B981' : '#EF4444'));
        
        // Bordas subtis nas fases 2 e 3 para ver onde preencher
        if (!active && isCorrect === null && s.phase > 1) border = '#D1D5DB';

        return `<div onclick="clickFracAddSub('${part}', event)" style="display: flex; justify-content: center; min-width: 50px; padding: 2px 5px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 35px; font-weight: bold; color: ${col}; cursor: pointer; position: relative;">
            ${hint ? `<div style="position:absolute; top:-20px; font-size:12px; color:#9CA3AF; white-space:nowrap;">${hint}</div>` : ''}
            ${val === '' ? '&nbsp;' : val}
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Adição e Subtração</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        
        // Fração 1
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += getBox('f1Top', s.f1Top);
        html += `<div style="width: 60px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += getBox('f1Bot', s.f1Bot);
        html += `</div>`;

        // Operador
        html += `<div onclick="clickFracAddSub('op', event)" style="font-size: 40px; font-weight: bold; color: #4F46E5; cursor: pointer; padding: 10px; border-radius: 8px; transition: background 0.2s;" onmouseover="this.style.background='rgba(79, 70, 229, 0.1)'" onmouseout="this.style.background='transparent'">${s.op}</div>`;

        // Fração 2
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += getBox('f2Top', s.f2Top);
        html += `<div style="width: 60px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += getBox('f2Bot', s.f2Bot);
        html += `</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Preencha as frações, clique no sinal para trocar e pressione Enter)</div>`;
    
    } else if (s.phase === 2) {
        // MÉTODO DA BORBOLETA
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Método da Borboleta</div>`;
        
        let expW1 = parseInt(s.f1Top) * parseInt(s.f2Bot);
        let expW2 = parseInt(s.f2Top) * parseInt(s.f1Bot);
        let expBot = parseInt(s.f1Bot) * parseInt(s.f2Bot);

        let w1Correct = s.wing1 !== '' ? parseInt(s.wing1) === expW1 : null;
        let w2Correct = s.wing2 !== '' ? parseInt(s.wing2) === expW2 : null;
        let botCorrect = s.newBot !== '' ? parseInt(s.newBot) === expBot : null;

        html += `<div style="position: relative; display: flex; align-items: center; justify-content: center; gap: 15px; margin-top: 90px;">`;
        
        // SVGs das Asas Cruzadas (Ficam atrás)
        html += `<svg width="150" height="120" style="position: absolute; top: -10px; left: 50%; transform: translateX(-50%); z-index: 0; pointer-events: none;">
            <path d="M 20,20 Q 75,60 130,100" fill="none" stroke="${w1Correct ? '#10B981' : '#E5E7EB'}" stroke-width="20" stroke-linecap="round" opacity="0.4"/>
            <path d="M 130,20 Q 75,60 20,100" fill="none" stroke="${w2Correct ? '#10B981' : '#E5E7EB'}" stroke-width="20" stroke-linecap="round" opacity="0.4"/>
            <path d="M 30,110 Q 75,130 120,110" fill="none" stroke="${botCorrect ? '#10B981' : '#E5E7EB'}" stroke-width="15" stroke-linecap="round" opacity="0.4"/>
        </svg>`;

        // Antenas (Produtos Cruzados)
        html += `<div style="position: absolute; top: -65px; left: 50%; transform: translateX(-50%); display: flex; gap: 50px; z-index: 2;">`;
        html += getBox('wing1', s.wing1, w1Correct, `${s.f1Top} × ${s.f2Bot}`);
        html += getBox('wing2', s.wing2, w2Correct, `${s.f2Top} × ${s.f1Bot}`);
        html += `</div>`;

        // Frações Base (Estáticas e Sobrepostas nas Asas)
        html += `<div style="display: flex; flex-direction: column; align-items: center; z-index: 1;">`;
        html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 2px 5px;">${s.f1Top}</div>`;
        html += `<div style="width: 50px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 2px 5px;">${s.f1Bot}</div>`;
        html += `</div>`;

        html += `<div style="font-size: 40px; font-weight: bold; color: #4F46E5; z-index: 1;">${s.op}</div>`;

        html += `<div style="display: flex; flex-direction: column; align-items: center; z-index: 1;">`;
        html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 2px 5px;">${s.f2Top}</div>`;
        html += `<div style="width: 50px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 2px 5px;">${s.f2Bot}</div>`;
        html += `</div>`;

        html += `</div>`;

        // Novo Denominador (Produto dos de baixo)
        html += `<div style="margin-top: 25px; z-index: 2;">`;
        html += getBox('newBot', s.newBot, botCorrect, `${s.f1Bot} × ${s.f2Bot}`);
        html += `</div>`;
        
        html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Multiplique cruzado para os números de cima.<br>Multiplique os denominadores para o número de baixo. Pressione Enter)</div>`;

    } else if (s.phase === 3) {
        // FASE FINAL: FRAÇÃO ÚNICA
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Resultado Final</div>`;
        
        let w1 = parseInt(s.wing1);
        let w2 = parseInt(s.wing2);
        let expTop = s.op === '+' ? w1 + w2 : w1 - w2;
        let expBot = parseInt(s.newBot);

        let topCorrect = s.resTop !== '' ? parseInt(s.resTop) === expTop : null;
        let botCorrect = s.resBot !== '' ? parseInt(s.resBot) === expBot : null;

        html += `<div style="display: flex; align-items: center; gap: 20px;">`;
        
        // Expressão gerada no passo anterior
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="display: flex; gap: 10px; font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 2px 5px;">
                    <div>${s.wing1}</div><div style="color: #4F46E5;">${s.op}</div><div>${s.wing2}</div>
                 </div>`;
        html += `<div style="width: 100%; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 2px 5px;">${s.newBot}</div>`;
        html += `</div>`;

        html += `<div style="font-size: 40px; font-weight: bold; color: #4F46E5;">=</div>`;

        // Input Final
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += getBox('resTop', s.resTop, topCorrect);
        html += `<div style="width: 60px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += getBox('resBot', s.resBot, botCorrect);
        html += `</div>`;

        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Resolva a operação de cima e repita o denominador. Pressione Enter)</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// NÚMERO MISTO
// =========================================
window.clickMisto = function(part, event) {
    if(activeCalcState && activeCalcState.operator === 'numero-misto') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if(activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

function handleMistoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            if (s.intVal && s.topVal && s.botVal && s.botVal !== '0') {
                s.phase = 2;
                s.activePart = 'p2Int';
            }
        } else if (s.phase === 2) {
            // Aceita tanto (Inteiro x Denominador) como (Denominador x Inteiro)
            let multMatch = (s.p2Int === s.intVal && s.p2Bot1 === s.botVal) || (s.p2Int === s.botVal && s.p2Bot1 === s.intVal);
            if (multMatch && s.p2Top === s.topVal && s.p2Bot2 === s.botVal) {
                s.phase = 3;
                s.activePart = 'resTop';
            }
        } else if (s.phase === 3) {
            let expTop = parseInt(s.intVal) * parseInt(s.botVal) + parseInt(s.topVal);
            let expBot = parseInt(s.botVal);
            if (parseInt(s.resTop) === expTop && parseInt(s.resBot) === expBot) {
                finalizeCalc();
            }
        }
        updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        const map = {
            1: ['intVal', 'topVal', 'botVal'],
            2: ['p2Int', 'p2Bot1', 'p2Top', 'p2Bot2'],
            3: ['resTop', 'resBot']
        };
        let currentArray = map[s.phase];
        let idx = currentArray.indexOf(s.activePart);
        if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
            s.activePart = currentArray[(idx + 1) % currentArray.length];
        } else {
            s.activePart = currentArray[(idx - 1 + currentArray.length) % currentArray.length];
        }
        updateCalcOverlay();
        return;
    }

    if (/^[0-9]$/.test(e.key) || e.key === 'Backspace' || e.key === 'Delete') {
        let val = s[s.activePart] || '';
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault(); val += e.key;
        } else {
            e.preventDefault(); val = val.slice(0, -1);
        }
        s[s.activePart] = val;
        updateCalcOverlay();
    }
}

function renderMistoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none;">`;

    const getBox = (part, val, isCorrect = null, hint = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? 'transparent' : (isCorrect ? '#10B981' : '#EF4444'));
        if (!active && isCorrect === null && s.phase > 1) border = '#D1D5DB';

        return `<div onclick="clickMisto('${part}', event)" style="display: flex; justify-content: center; min-width: 45px; padding: 2px 5px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 35px; font-weight: bold; color: ${col}; cursor: pointer; position: relative;">
            ${hint ? `<div style="position:absolute; top:-20px; font-size:12px; color:#9CA3AF; white-space:nowrap;">${hint}</div>` : ''}
            ${val === '' ? '&nbsp;' : val}
        </div>`;
    };

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Número Misto para Fração</div>`;
    html += `<div style="display: flex; align-items: center; gap: 15px;">`;

    // 1ª Etapa (O Problema)
    if (s.phase === 1) {
        html += `<div style="display: flex; align-items: center; gap: 5px;">`;
        html += getBox('intVal', s.intVal, null, 'Inteiro');
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += getBox('topVal', s.topVal);
        html += `<div style="width: 50px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 3px 0;"></div>`;
        html += getBox('botVal', s.botVal);
        html += `</div></div>`;
    } else {
        html += `<div style="display: flex; align-items: center; gap: 5px;">`;
        html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.intVal}</div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.topVal}</div>`;
        html += `<div style="width: 40px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
        html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.botVal}</div>`;
        html += `</div></div>`;
        html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
    }

    // 2ª Etapa (Problema Organizado)
    if (s.phase === 2) {
        let multMatch = (s.p2Int === s.intVal && s.p2Bot1 === s.botVal) || (s.p2Int === s.botVal && s.p2Bot1 === s.intVal);
        
        let iCorr = null;
        if (s.p2Int !== '') {
            if (s.p2Bot1 !== '') iCorr = multMatch;
            else iCorr = (s.p2Int === s.intVal || s.p2Int === s.botVal);
        }
        
        let b1Corr = null;
        if (s.p2Bot1 !== '') {
            if (s.p2Int !== '') b1Corr = multMatch;
            else b1Corr = (s.p2Bot1 === s.intVal || s.p2Bot1 === s.botVal);
        }

        let tCorr = s.p2Top !== '' ? s.p2Top === s.topVal : null;
        let b2Corr = s.p2Bot2 !== '' ? s.p2Bot2 === s.botVal : null;

        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="display: flex; align-items: center; gap: 5px;">`;
        html += getBox('p2Int', s.p2Int, iCorr);
        html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color);"> &middot; </div>`;
        html += getBox('p2Bot1', s.p2Bot1, b1Corr);
        html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color);"> + </div>`;
        html += getBox('p2Top', s.p2Top, tCorr);
        html += `</div>`;
        html += `<div style="width: 100%; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += getBox('p2Bot2', s.p2Bot2, b2Corr);
        html += `</div>`;
    } else if (s.phase > 2) {
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="display: flex; align-items: center; gap: 5px;">`;
        html += `<div style="font-size: 30px; font-weight: bold; color: #10B981;">${s.p2Int}</div>`;
        html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color);"> &middot; </div>`;
        html += `<div style="font-size: 30px; font-weight: bold; color: #10B981;">${s.p2Bot1}</div>`;
        html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color);"> + </div>`;
        html += `<div style="font-size: 30px; font-weight: bold; color: #10B981;">${s.p2Top}</div>`;
        html += `</div>`;
        html += `<div style="width: 100%; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 3px 0;"></div>`;
        html += `<div style="font-size: 30px; font-weight: bold; color: #10B981;">${s.p2Bot2}</div>`;
        html += `</div>`;
        html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
    }

    // 3ª Etapa (Problema Resolvido)
    if (s.phase === 3) {
        let expTop = parseInt(s.intVal) * parseInt(s.botVal) + parseInt(s.topVal);
        let expBot = parseInt(s.botVal);
        let tCorr = s.resTop !== '' ? parseInt(s.resTop) === expTop : null;
        let bCorr = s.resBot !== '' ? parseInt(s.resBot) === expBot : null;

        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += getBox('resTop', s.resTop, tCorr);
        html += `<div style="width: 60px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += getBox('resBot', s.resBot, bCorr);
        html += `</div>`;
    }

    html += `</div>`;

    if (s.phase === 1) {
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Preencha o inteiro, numerador e denominador. Pressione Enter)</div>`;
    } else if (s.phase === 2) {
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Mapeie os valores: Inteiro &middot; Denominador + Numerador. Pressione Enter)</div>`;
    } else if (s.phase === 3) {
html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Resolva a operação para encontrar a fração imprópria. Pressione Enter)</div>`;        
    }

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// MULTIPLICAÇÃO E DIVISÃO DE FRAÇÕES
// =========================================
window.clickFracMultDiv = function(part, event) {
    if(activeCalcState && activeCalcState.operator === 'frac-mult-div') {
        event.stopPropagation();
        if (activeCalcState.phase === 1 && part === 'op') {
            activeCalcState.op = activeCalcState.op === '*' ? '/' : '*';
        } else {
            activeCalcState.activePart = part;
        }
        if(activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

function handleFracMultDivKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            if (s.f1Top && s.f1Bot && s.f2Top && s.f2Bot && s.f1Bot !== '0' && s.f2Bot !== '0') {
                s.phase = 2;
                s.activePart = 'p2T1';
            }
        } else if (s.phase === 2) {
            let p2Valid = false;
            if (s.op === '*') {
                p2Valid = (s.p2T1 === s.f1Top && s.p2T2 === s.f2Top && s.p2B1 === s.f1Bot && s.p2B2 === s.f2Bot);
            } else if (s.op === '/') {
                p2Valid = (s.p2T1 === s.f1Top && s.p2B1 === s.f1Bot && s.p2T2 === s.f2Bot && s.p2B2 === s.f2Top);
            }
            
            if (p2Valid) {
                s.phase = 3;
                s.activePart = 'resTop';
            }
        } else if (s.phase === 3) {
            let expTop = parseInt(s.p2T1) * parseInt(s.p2T2);
            let expBot = parseInt(s.p2B1) * parseInt(s.p2B2);
            if (parseInt(s.resTop) === expTop && parseInt(s.resBot) === expBot) {
                finalizeCalc();
            }
        }
        updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        const map = {
            1: ['f1Top', 'f1Bot', 'f2Top', 'f2Bot'],
            2: ['p2T1', 'p2T2', 'p2B1', 'p2B2'],
            3: ['resTop', 'resBot']
        };
        let currentArray = map[s.phase];
        let idx = currentArray.indexOf(s.activePart);
        if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
            s.activePart = currentArray[(idx + 1) % currentArray.length];
        } else {
            s.activePart = currentArray[(idx - 1 + currentArray.length) % currentArray.length];
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1 && (e.key === '*' || e.key === '/')) {
        e.preventDefault();
        s.op = e.key;
        updateCalcOverlay();
        return;
    }

    if (/^[0-9]$/.test(e.key) || e.key === 'Backspace' || e.key === 'Delete') {
        let val = s[s.activePart] || '';
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault(); val += e.key;
        } else {
            e.preventDefault(); val = val.slice(0, -1);
        }
        s[s.activePart] = val;
        updateCalcOverlay();
    }
}

function renderFracMultDivOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none;">`;

    const getBox = (part, val, isCorrect = null) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? 'transparent' : (isCorrect ? '#10B981' : '#EF4444'));
        if (!active && isCorrect === null && s.phase > 1) border = '#D1D5DB';

        return `<div onclick="clickFracMultDiv('${part}', event)" style="display: flex; justify-content: center; min-width: 50px; padding: 2px 5px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 35px; font-weight: bold; color: ${col}; cursor: pointer;">
            ${val === '' ? '&nbsp;' : val}
        </div>`;
    };

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">${s.op === '*' ? 'Multiplicação' : 'Divisão'} de Frações</div>`;
    html += `<div style="display: flex; align-items: center; justify-content: center; flex-wrap: nowrap; gap: 15px;">`;

    if (s.phase === 1) {
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += getBox('f1Top', s.f1Top);
        html += `<div style="width: 60px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += getBox('f1Bot', s.f1Bot);
        html += `</div>`;
        
        let opDisp = s.op === '*' ? '×' : '÷';
        html += `<div onclick="clickFracMultDiv('op', event)" style="font-size: 40px; font-weight: bold; color: #4F46E5; cursor: pointer; padding: 10px; border-radius: 8px;" onmouseover="this.style.background='rgba(79,70,229,0.1)'" onmouseout="this.style.background='transparent'">${opDisp}</div>`;
        
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += getBox('f2Top', s.f2Top);
        html += `<div style="width: 60px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += getBox('f2Bot', s.f2Bot);
        html += `</div>`;
    } else {
        let opDisp = s.op === '*' ? '×' : '÷';
        html += `<div style="display: flex; align-items: center; gap: 15px; opacity: 0.6;">`;
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.f1Top}</div>`;
        html += `<div style="width: 50px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
        html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.f1Bot}</div>`;
        html += `</div>`;
        html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color);">${opDisp}</div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.f2Top}</div>`;
        html += `<div style="width: 50px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
        html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.f2Bot}</div>`;
        html += `</div>`;
        html += `</div>`;
        html += `<div style="font-size: 40px; font-weight: bold; color: #4F46E5;"> = </div>`;
    }

    if (s.phase === 2) {
        let t1C = s.p2T1 !== '' ? s.p2T1 === s.f1Top : null;
        let b1C = s.p2B1 !== '' ? s.p2B1 === s.f1Bot : null;
        let t2C = null; let b2C = null;
        
        if (s.op === '*') {
            t2C = s.p2T2 !== '' ? s.p2T2 === s.f2Top : null;
            b2C = s.p2B2 !== '' ? s.p2B2 === s.f2Bot : null;
        } else {
            t2C = s.p2T2 !== '' ? s.p2T2 === s.f2Bot : null;
            b2C = s.p2B2 !== '' ? s.p2B2 === s.f2Top : null;
        }

        if (s.op === '*') {
            html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">`;
            html += `<div style="position: absolute; top: 15px; width: 80%; height: 4px; background: rgba(16, 185, 129, 0.2); z-index: 0;"></div>`;
            html += `<div style="position: absolute; bottom: 15px; width: 80%; height: 4px; background: rgba(16, 185, 129, 0.2); z-index: 0;"></div>`;
            
            html += `<div style="display: flex; align-items: center; gap: 10px; z-index: 1;">`;
            html += getBox('p2T1', s.p2T1, t1C);
            html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color);">×</div>`;
            html += getBox('p2T2', s.p2T2, t2C);
            html += `</div>`;
            html += `<div style="width: 100%; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0; z-index: 1;"></div>`;
            html += `<div style="display: flex; align-items: center; gap: 10px; z-index: 1;">`;
            html += getBox('p2B1', s.p2B1, b1C);
            html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color);">×</div>`;
            html += getBox('p2B2', s.p2B2, b2C);
            html += `</div>`;
            html += `</div>`;
        } else {
            html += `<div style="display: flex; align-items: center; gap: 15px;">`;
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            html += getBox('p2T1', s.p2T1, t1C);
            html += `<div style="width: 60px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
            html += getBox('p2B1', s.p2B1, b1C);
            html += `</div>`;
            html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color);">×</div>`;
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            html += getBox('p2T2', s.p2T2, t2C);
            html += `<div style="width: 60px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
            html += getBox('p2B2', s.p2B2, b2C);
            html += `</div>`;
            html += `</div>`;
        }
    } else if (s.phase > 2) {
        if (s.op === '*') {
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            html += `<div style="display: flex; align-items: center; gap: 10px; font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">`;
            html += `<div>${s.p2T1}</div><div style="font-size: 30px;">×</div><div>${s.p2T2}</div>`;
            html += `</div>`;
            html += `<div style="width: 100%; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="display: flex; align-items: center; gap: 10px; font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">`;
            html += `<div>${s.p2B1}</div><div style="font-size: 30px;">×</div><div>${s.p2B2}</div>`;
            html += `</div>`;
            html += `</div>`;
        } else {
            html += `<div style="display: flex; align-items: center; gap: 15px;">`;
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.p2T1}</div>`;
            html += `<div style="width: 50px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.p2B1}</div>`;
            html += `</div>`;
            html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color);">×</div>`;
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            html += `<div style="font-size: 35px; font-weight: bold; color: #10B981; padding: 0 5px;">${s.p2T2}</div>`;
            html += `<div style="width: 50px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 35px; font-weight: bold; color: #10B981; padding: 0 5px;">${s.p2B2}</div>`;
            html += `</div>`;
            html += `</div>`;
        }
        html += `<div style="font-size: 40px; font-weight: bold; color: #4F46E5;"> = </div>`;
    }

    if (s.phase === 3) {
        let expTop = parseInt(s.p2T1) * parseInt(s.p2T2);
        let expBot = parseInt(s.p2B1) * parseInt(s.p2B2);
        let rTC = s.resTop !== '' ? parseInt(s.resTop) === expTop : null;
        let rBC = s.resBot !== '' ? parseInt(s.resBot) === expBot : null;

        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += getBox('resTop', s.resTop, rTC);
        html += `<div style="width: 60px; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
        html += getBox('resBot', s.resBot, rBC);
        html += `</div>`;
    }
    
    html += `</div>`;
    
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Clique no operador para alternar entre multiplicação e divisão. Pressione Enter)</div>`;
    else if (s.phase === 2 && s.op === '*') html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Una as frações multiplicando em linha reta. Pressione Enter)</div>`;
    else if (s.phase === 2 && s.op === '/') html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Mantenha a primeira e multiplique pelo inverso da segunda. Pressione Enter)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Resolva a multiplicação para encontrar o resultado final. Pressione Enter)</div>`;

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// RETA NUMÉRICA DECIMAL (DINÂMICA E LIVRE)
// =========================================
window.clickRetaDecimalPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'reta-decimal') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

window.clickRetaDecimalLine = function(event) {
    if (!activeCalcState || activeCalcState.operator !== 'reta-decimal' || activeCalcState.phase !== 2) return;
    event.stopPropagation();

    const s = activeCalcState;
    const svgEl = event.currentTarget;
    const rect = svgEl.getBoundingClientRect();
    const clickX = event.clientX - rect.left;

    const startVal = parseFloat(s.leftVal.replace(',', '.'));
    const endVal = parseFloat(s.rightVal.replace(',', '.'));
    const diff = Math.round((endVal - startVal) * 100) / 100;
    const step = 0.1;
    const totalTicks = Math.round(diff / step);

    const padX = 35;
    const maxAvailableWidth = Math.min(window.innerWidth * 0.75, 650);
    const tickSpacing = Math.max(4, Math.min(32, (maxAvailableWidth - padX * 2) / totalTicks));
    const relX = clickX - padX;

    let tickIdx = Math.round(relX / tickSpacing);
    if (tickIdx < 0) tickIdx = 0;
    if (tickIdx > totalTicks) tickIdx = totalTicks;

    let calcNum = parseFloat((startVal + tickIdx * step).toFixed(1));
    if (Math.abs(calcNum) < 0.0001) calcNum = 0;

    let expectedStr = calcNum.toString().replace('.', ',');

    s.currentPoint = {
        tickIdx: tickIdx,
        expected: expectedStr,
        userVal: '',
        isCorrect: null
    };

    if (s.el) s.el.focus();
    updateCalcOverlay();
};

function handleRetaDecimalKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            const startVal = parseFloat(s.leftVal.replace(',', '.'));
            const endVal = parseFloat(s.rightVal.replace(',', '.'));
            // Remove a trava de <= 6, permitindo intervalos bem maiores como de -4 até 5
            if (!isNaN(startVal) && !isNaN(endVal) && endVal > startVal) {
                s.phase = 2;
                s.points = [];
                s.currentPoint = null;
                s.activePart = '';
            }
        } else if (s.phase === 2) {
            if (s.currentPoint) {
                // Valida o ponto atual
                if (s.currentPoint.userVal.trim() === s.currentPoint.expected) {
                    s.points.push({
                        tickIdx: s.currentPoint.tickIdx,
                        val: s.currentPoint.expected
                    });
                    s.currentPoint = null;
                } else {
                    s.currentPoint.isCorrect = false;
                }
            } else {
                // Se nenhum ponto estiver aberto para digitação, carimba a reta no quadro
                finalizeCalc();
            }
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.activePart = s.activePart === 'leftVal' ? 'rightVal' : 'leftVal';
            updateCalcOverlay();
            return;
        }

        let val = s[s.activePart] || '';
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 5) val += e.key;
        } else if (e.key === ',' || e.key === '.') {
            e.preventDefault();
            if (!val.includes(',') && val.length > 0) val += ',';
        } else if (e.key === '-') {
            e.preventDefault();
            if (!val.includes('-')) val = '-' + val;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        }
        s[s.activePart] = val;
        updateCalcOverlay();
        return;
    }

    if (s.phase === 2 && s.currentPoint) {
        let val = s.currentPoint.userVal;
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 6) val += e.key;
            s.currentPoint.isCorrect = null;
        } else if (e.key === ',' || e.key === '.') {
            e.preventDefault();
            if (!val.includes(',') && val.length > 0) val += ',';
            s.currentPoint.isCorrect = null;
        } else if (e.key === '-') {
            e.preventDefault();
            if (!val.includes('-')) val = '-' + val;
            s.currentPoint.isCorrect = null;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
            s.currentPoint.isCorrect = null;
        } else if (e.key === 'Escape') {
            e.preventDefault();
            s.currentPoint = null; // Cancela o ponto aberto
        }
        s.currentPoint.userVal = val;
        updateCalcOverlay();
    }
}

function renderRetaDecimalOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px; font-family: 'Poppins', sans-serif; padding: 10px; outline: none; max-width: 90vw;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:18px; margin-bottom:5px;">Configurar Reta Decimal</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px; margin-top: 10px;">`;

        const getBox = (part, val, label) => {
            let active = s.activePart === part;
            return `<div style="display: flex; flex-direction: column; align-items: center;">
                <div style="font-size: 12px; color: #6B7280; font-weight: 500; margin-bottom: 4px;">${label}</div>
                <div onclick="clickRetaDecimalPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 42px; padding: 0 8px; border-radius: 6px; border: 2px solid ${active ? '#4F46E5' : '#D1D5DB'}; background: ${active ? 'rgba(79, 70, 229, 0.08)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">
                    ${val === '' ? '&nbsp;' : val}
                </div>
            </div>`;
        };

        html += getBox('leftVal', s.leftVal, 'Ponta Esquerda');
        html += `<div style="font-size: 22px; color: #9CA3AF; margin-top: 18px;">&rarr;</div>`;
        html += getBox('rightVal', s.rightVal, 'Ponta Direita');
        html += `</div>`;

        html += `<div style="font-size:12px; color:#6B7280; margin-top:10px; text-align: center;">(Digite os valores inicial e final. Ex: -10 e 10. Pressione Enter)</div>`;

    } else {
        const startVal = parseFloat(s.leftVal.replace(',', '.'));
        const endVal = parseFloat(s.rightVal.replace(',', '.'));
        const diff = Math.round((endVal - startVal) * 100) / 100;
        const step = 0.1;
        const totalTicks = Math.round(diff / step);

        const padX = 35;
        const maxAvailableWidth = Math.min(window.innerWidth * 0.75, 650);
        const tickSpacing = Math.max(4, Math.min(32, (maxAvailableWidth - padX * 2) / totalTicks));
        const lineWidth = totalTicks * tickSpacing;
        const svgW = lineWidth + padX * 2;
        const svgH = 135;
        const axisY = 75;

        let labelFontSize = 14;
        if (totalTicks > 120) labelFontSize = 9;
        else if (totalTicks > 60) labelFontSize = 11;

        html += `<div style="font-weight:600; color:#4F46E5; font-size:18px; margin-bottom:2px;">Reta Numérica Decimal</div>`;
        html += `<div style="position: relative; display: flex; justify-content: center; cursor: crosshair; overflow-x: auto; max-width: 100%;">`;

        let svg = `<svg width="${svgW}" height="${svgH}" onclick="clickRetaDecimalLine(event)" style="display: block; overflow: visible;">`;

        // Linha principal
        svg += `<line x1="${padX - 20}" y1="${axisY}" x2="${padX + lineWidth + 20}" y2="${axisY}" stroke="currentColor" stroke-width="2" />`;

        // Setas nas extremidades
        svg += `<polygon points="${padX - 20},${axisY} ${padX - 12},${axisY - 5} ${padX - 12},${axisY + 5}" fill="currentColor" />`;
        svg += `<polygon points="${padX + lineWidth + 20},${axisY} ${padX + lineWidth + 12},${axisY - 5} ${padX + lineWidth + 12},${axisY + 5}" fill="currentColor" />`;

        // Subdivisões decimais
        for (let i = 0; i <= totalTicks; i++) {
            const x = padX + i * tickSpacing;
            let valNum = parseFloat((startVal + i * step).toFixed(1));
            if (Math.abs(valNum) < 0.0001) valNum = 0;

            const isInteger = Math.abs(valNum - Math.round(valNum)) < 0.001;
            const isEnd = (i === 0 || i === totalTicks);

            if (isInteger || isEnd) {
                svg += `<line x1="${x}" y1="${axisY - 9}" x2="${x}" y2="${axisY + 9}" stroke="currentColor" stroke-width="1.8" />`;
                let labelStr = valNum.toString().replace('.', ',');
                svg += `<text x="${x}" y="${axisY + 23}" fill="currentColor" font-family="'Poppins', sans-serif" font-size="${labelFontSize}" font-weight="600" text-anchor="middle">${labelStr}</text>`;
            } else {
                svg += `<line x1="${x}" y1="${axisY - 4}" x2="${x}" y2="${axisY + 4}" stroke="currentColor" stroke-width="1" opacity="0.45" />`;
            }
        }

        // Pontos salvos
        s.points.forEach(pt => {
            const px = padX + pt.tickIdx * tickSpacing;
            svg += `<circle cx="${px}" cy="${axisY}" r="4.5" fill="#111827" stroke="#FFFFFF" stroke-width="1.5" />`;
            svg += `<g transform="translate(${px}, ${axisY - 26})">
                <rect x="-18" y="-13" width="36" height="20" rx="4" fill="#D1FAE5" stroke="#10B981" stroke-width="1.2" />
                <text x="0" y="0" dy="4" fill="#047857" font-family="'Poppins', sans-serif" font-size="11" font-weight="bold" text-anchor="middle">${pt.val}</text>
            </g>`;
        });

        // Ponto em edição
        if (s.currentPoint) {
            const px = padX + s.currentPoint.tickIdx * tickSpacing;
            const isWrong = s.currentPoint.isCorrect === false;
            const borderCol = isWrong ? '#EF4444' : '#4F46E5';
            const bgCol = isWrong ? '#FEE2E2' : '#EEF2FF';
            const textCol = isWrong ? '#DC2626' : '#4F46E5';
            const displayVal = s.currentPoint.userVal === '' ? '?' : s.currentPoint.userVal;

            svg += `<circle cx="${px}" cy="${axisY}" r="5" fill="#111827" stroke="#4F46E5" stroke-width="2" />`;
            svg += `<g transform="translate(${px}, ${axisY - 32})">
                <line x1="0" y1="10" x2="0" y2="24" stroke="${borderCol}" stroke-width="1.2" stroke-dasharray="2,2" />
                <rect x="-22" y="-13" width="44" height="22" rx="4" fill="${bgCol}" stroke="${borderCol}" stroke-width="1.5" />
                <text x="0" y="0" dy="4" fill="${textCol}" font-family="'Poppins', sans-serif" font-size="12" font-weight="bold" text-anchor="middle">${displayVal}</text>
            </g>`;
        }

        svg += `</svg>`;
        html += svg;
        html += `</div>`;

        if (s.currentPoint) {
            html += `<div style="font-size:12px; color:#4F46E5; margin-top:6px; font-weight:600;">Digite o valor decimal do ponto e pressione Enter</div>`;
        } else {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:6px; text-align: center;">Clique em qualquer lugar da reta para marcar um ponto.<br>Pressione Enter sem pontos abertos para carimbar.</div>`;
        }
    }

    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// PORCENTAGEM (TRADICIONAL E CORTE DE ZEROS)
// =========================================
window.clickPorcentagemPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'porcentagem') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

window.togglePorcMethod = function(method, event) {
    if (activeCalcState && activeCalcState.operator === 'porcentagem' && activeCalcState.phase === 1) {
        event.stopPropagation();
        activeCalcState.method = method;
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

window.crossZero = function(type, idx, event) {
    if (activeCalcState && activeCalcState.operator === 'porcentagem' && activeCalcState.phase === 2 && activeCalcState.method === 'corte') {
        event.stopPropagation();
        let arr = activeCalcState.crossedZeros[type];
        let pos = arr.indexOf(idx);
        if (pos === -1) arr.push(idx); else arr.splice(pos, 1);
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

function handlePorcentagemKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            if (s.percVal !== '' && s.baseVal !== '') {
                s.phase = 2;
                s.activePart = s.method === 'tradicional' ? 'p2Top' : '';
            }
        } else if (s.phase === 2) {
            if (s.method === 'tradicional') {
                let expTop = parseInt(s.percVal) * parseInt(s.baseVal);
                if (s.p2Top !== '' && parseInt(s.p2Top) === expTop) {
                    s.phase = 3;
                    s.activePart = 'res';
                }
            } else if (s.method === 'corte') {
                let totalCrossedTop = s.crossedZeros.perc.length + s.crossedZeros.base.length;
                let totalCrossedBot = s.crossedZeros.bot.length;
                // Só avança se cortou os zeros aos pares (cima e baixo iguais)
                if (totalCrossedTop === totalCrossedBot) {
                    s.phase = 3;
                    s.activePart = 'res';
                }
            }
        } else if (s.phase === 3) {
            let expRes = (parseInt(s.percVal) * parseInt(s.baseVal)) / 100;
            if (s.res !== '' && parseFloat(s.res.replace(',','.')) === expRes) {
                finalizeCalc();
            }
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1 && ['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        s.activePart = s.activePart === 'percVal' ? 'baseVal' : 'percVal';
        updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault(); return;
    }

    let val = s[s.activePart] || '';
    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 6) val += e.key;
    } else if ((e.key === ',' || e.key === '.') && s.activePart === 'res') {
        e.preventDefault();
        if (!val.includes(',')) val += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    if (s.activePart) {
        s[s.activePart] = val;
        updateCalcOverlay();
    }
}

function renderPorcentagemOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 350px;">`;

    const getBox = (part, val, isCorrect = null) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));

        return `<div onclick="clickPorcentagemPart('${part}', event)" style="display: flex; justify-content: center; min-width: 60px; padding: 2px 5px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 35px; font-weight: bold; color: ${col}; cursor: pointer;">
            ${val === '' ? '&nbsp;' : val}
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Cálculo de Porcentagem</div>`;
        
        // Seletor de Métodos
        html += `<div style="display:flex; gap:10px; margin-bottom: 15px;">`;
        html += `<div onclick="togglePorcMethod('tradicional', event)" style="padding: 5px 12px; border-radius: 6px; border: 2px solid ${s.method==='tradicional'?'#4F46E5':'#D1D5DB'}; background: ${s.method==='tradicional'?'#4F46E5':'transparent'}; color: ${s.method==='tradicional'?'white':'var(--pencil-color)'}; cursor:pointer; font-size:14px; font-weight:600; transition: all 0.2s;">Método Tradicional</div>`;
        html += `<div onclick="togglePorcMethod('corte', event)" style="padding: 5px 12px; border-radius: 6px; border: 2px solid ${s.method==='corte'?'#4F46E5':'#D1D5DB'}; background: ${s.method==='corte'?'#4F46E5':'transparent'}; color: ${s.method==='corte'?'white':'var(--pencil-color)'}; cursor:pointer; font-size:14px; font-weight:600; transition: all 0.2s;">Corte de Zeros</div>`;
        html += `</div>`;

        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        html += getBox('percVal', s.percVal);
        html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color);">% de</div>`;
        html += getBox('baseVal', s.baseVal);
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Insira os valores e pressione Enter)</div>`;
    } else {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:15px;">${s.percVal}% de ${s.baseVal}</div>`;
        
        let expTop = parseInt(s.percVal) * parseInt(s.baseVal);
        let expRes = expTop / 100;
        let expResStr = expRes.toString().replace('.',',');

        if (s.method === 'tradicional') {
            html += `<div style="display: flex; align-items: center; gap: 15px;">`;
            html += `<div style="display: flex; flex-direction: column; align-items: center; opacity: 0.6;">`;
            html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.percVal}</div>`;
            html += `<div style="width: 100%; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">100</div>`;
            html += `</div>`;
            html += `<div style="font-size: 25px; font-weight: bold; color: var(--pencil-color); opacity: 0.6;">×</div>`;
            html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color); opacity: 0.6;">${s.baseVal}</div>`;
            
            html += `<div style="font-size: 30px; font-weight: bold; color: #4F46E5; margin-left: 10px;">=</div>`;
            
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            if (s.phase === 2) {
                let isTopCorr = s.p2Top !== '' ? parseInt(s.p2Top) === expTop : null;
                html += getBox('p2Top', s.p2Top, isTopCorr);
            } else {
                html += `<div style="font-size: 35px; font-weight: bold; color: #10B981; padding: 0 5px;">${s.p2Top}</div>`;
            }
            html += `<div style="width: 100%; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
            html += `<div style="font-size: 35px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">100</div>`;
            html += `</div>`;

            if (s.phase === 3) {
                html += `<div style="font-size: 30px; font-weight: bold; color: #4F46E5; margin-left: 10px;">=</div>`;
                let isResCorr = s.res !== '' ? s.res === expResStr : null;
                html += getBox('res', s.res, isResCorr);
            }
            html += `</div>`;
            
            if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Multiplique ${s.percVal} por ${s.baseVal}. Pressione Enter)</div>`;
            else html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Faça a divisão por 100. Pressione Enter)</div>`;
        } 
        else if (s.method === 'corte') {
            const renderInteractiveNum = (numStr, type, canClick) => {
                let res = `<div style="display:flex;">`;
                numStr.split('').forEach((c, idx) => {
                    let isCrossed = s.crossedZeros[type].includes(idx);
                    let isZero = c === '0';
                    let crossClass = isCrossed ? 'math-crossed' : '';
                    let cursor = (canClick && isZero) ? 'cursor:pointer;' : '';
                    let col = isCrossed ? '#EF4444' : (canClick && isZero ? '#10B981' : 'var(--pencil-color)');
                    
                    let onClick = (canClick && isZero) ? `onclick="crossZero('${type}', ${idx}, event)"` : '';
                    
                    res += `<div ${onClick} class="math-digit ${crossClass}" style="${cursor} font-size:35px; font-weight:bold; color:${col}; width:auto; padding: 0 2px; transition: color 0.2s;">${c}</div>`;
                });
                res += `</div>`;
                return res;
            };

            html += `<div style="display: flex; align-items: center; gap: 15px;">`;
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            html += renderInteractiveNum(s.percVal, 'perc', s.phase === 2);
            html += `<div style="width: 100%; height: 4px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += renderInteractiveNum('100', 'bot', s.phase === 2);
            html += `</div>`;
            html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color);">×</div>`;
            html += renderInteractiveNum(s.baseVal, 'base', s.phase === 2);
            
            if (s.phase === 3) {
                html += `<div style="font-size: 30px; font-weight: bold; color: #4F46E5; margin-left: 10px;">=</div>`;
                let isResCorr = s.res !== '' ? s.res === expResStr : null;
                html += `<div style="display:flex; flex-direction:column; align-items:center;">`;
                html += getBox('res', s.res, isResCorr);
                html += `</div>`;
            }
            html += `</div>`;

            if (s.phase === 2) {
                let totalCrossedTop = s.crossedZeros.perc.length + s.crossedZeros.base.length;
                let totalCrossedBot = s.crossedZeros.bot.length;
                
                if (totalCrossedTop !== totalCrossedBot) {
                    html += `<div style="font-size:13px; color:#EF4444; margin-top:15px; font-weight:600;">(Atenção: Corte a mesma quantidade de zeros em cima e em baixo!)</div>`;
                } else if (totalCrossedTop > 0 && totalCrossedTop === totalCrossedBot) {
                    html += `<div style="font-size:13px; color:#10B981; margin-top:15px; font-weight:600;">(Zeros cortados corretamente! Pressione Enter para continuar)</div>`;
                } else {
                    html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Clique nos zeros que deseja cortar, depois pressione Enter)</div>`;
                }
            } else {
                html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Multiplique os números que sobraram. Pressione Enter)</div>`;
            }
        }
    }
    html += `</div>`;
    s.el.innerHTML = html;
}

// =========================================
// MEDIDA DE ÂNGULOS E CLASSIFICAÇÃO
// =========================================
function handleAngulosKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '') {
            let ang = parseInt(s.baseVal, 10);
            if (ang >= 0 && ang <= 360) {
                s.phase = 2;
                // Lógica Matemática de Classificação
                if (ang === 0) s.expectedClass = 'Nulo';
                else if (ang > 0 && ang < 90) s.expectedClass = 'Agudo';
                else if (ang === 90) s.expectedClass = 'Reto';
                else if (ang > 90 && ang < 180) s.expectedClass = 'Obtuso';
                else if (ang === 180) s.expectedClass = 'Raso';
                else if (ang > 180 && ang < 360) s.expectedClass = 'Côncavo';
                else if (ang === 360) s.expectedClass = 'Completo';
            }
        } else if (s.phase === 2) {
            if (s.options[s.selectedIndex] === s.expectedClass) {
                s.isCorrect = true;
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            } else {
                s.isCorrect = false;
            }
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        let val = s.baseVal;
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            // Garante que o valor não passe de 360
            if (val.length < 3 || (val.length === 3 && parseInt(val + e.key) <= 360)) {
                if (parseInt(val + e.key) <= 360) val += e.key;
            }
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            return;
        }
        s.baseVal = val;
        updateCalcOverlay();
    } else if (s.phase === 2) {
        if (['ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            s.selectedIndex = (s.selectedIndex + 1) % s.options.length;
            s.isCorrect = null; // Reseta a cor caso tenha errado antes
            updateCalcOverlay();
        } else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.selectedIndex = (s.selectedIndex - 1 + s.options.length) % s.options.length;
            s.isCorrect = null;
            updateCalcOverlay();
        }
    }
}

function renderAngulosOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 320px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Construtor de Ângulos</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">Graus:</div>`;
        html += `<div style="display: flex; justify-content: center; min-width: 80px; padding: 5px; border-radius: 6px; border: 2px solid #4F46E5; background: rgba(79, 70, 229, 0.1); font-size: 35px; font-weight: bold; color: var(--pencil-color);">`;
        html += s.baseVal === '' ? '&nbsp;' : s.baseVal + '°';
        html += `</div></div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Digite um valor entre 0 e 360 e pressione Enter)</div>`;
    } else {
        let ang = parseInt(s.baseVal, 10);
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Ângulo de ${ang}°</div>`;

        // Área do Desenho SVG
        html += `<div style="margin: 15px 0; padding: 20px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; display: flex; justify-content: center; align-items: center;">`;

        let svgW = 200, svgH = 200;
        let cx = 100, cy = 100, r = 70;
        
        // Matemética do círculo (O eixo Y no SVG é invertido, daí o sinal negativo)
        let rad = (ang * Math.PI) / 180;
        let endX = cx + r * Math.cos(-rad);
        let endY = cy + r * Math.sin(-rad);

        let stroke = 'currentColor'; 
        let arcR = 30;
        let arcEndX = cx + arcR * Math.cos(-rad);
        let arcEndY = cy + arcR * Math.sin(-rad);
        
        // Define se o arco passa de 180 graus (para desenhar o caminho pelo lado maior)
        let largeArcFlag = ang > 180 ? 1 : 0;

        let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 200 200" style="overflow:visible;">`;

        // Desenhar o arco ou círculo indicador
        if (ang === 360) {
            svg += `<circle cx="${cx}" cy="${cy}" r="${arcR}" fill="rgba(79, 70, 229, 0.2)" stroke="#4F46E5" stroke-width="2"/>`;
        } else if (ang > 0) {
            svg += `<path d="M ${cx + arcR},${cy} A ${arcR},${arcR} 0 ${largeArcFlag},0 ${arcEndX},${arcEndY} L ${cx},${cy} Z" fill="rgba(79, 70, 229, 0.2)" stroke="#4F46E5" stroke-width="2" stroke-linejoin="round"/>`;
            
            // Desenha o símbolo de ângulo reto (o quadradinho com o ponto) se for exatamente 90º
            if (ang === 90) {
                svg += `<rect x="${cx}" y="${cy - 20}" width="20" height="20" fill="none" stroke="#4F46E5" stroke-width="2"/>`;
                svg += `<circle cx="${cx + 10}" cy="${cy - 10}" r="2" fill="#4F46E5"/>`;
            }
        }

        // Reta Base
        svg += `<line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
        
        // Reta Móvel (Abertura do ângulo)
        if (ang > 0 && ang < 360) {
            svg += `<line x1="${cx}" y1="${cy}" x2="${endX}" y2="${endY}" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
        }
        
        // Ponto central do Vértice
        svg += `<circle cx="${cx}" cy="${cy}" r="4" fill="${stroke}"/>`;
        svg += `</svg>`;
        
        html += svg;
        html += `</div>`;

        // Zona de Classificação
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: var(--pencil-color);">Classificação:</div>`;

        let col = s.isCorrect === null ? 'var(--pencil-color)' : (s.isCorrect ? '#10B981' : '#EF4444');
        let border = s.isCorrect === null ? '#4F46E5' : (s.isCorrect ? '#10B981' : '#EF4444');
        let bg = s.isCorrect === null ? 'rgba(79, 70, 229, 0.1)' : (s.isCorrect ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)');

        if (s.phase === 3) { border = 'transparent'; }

        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        if (s.phase === 2) html += `<div style="font-size: 20px; color: #9CA3AF;">&larr;</div>`;

        html += `<div style="padding: 5px 20px; border-radius: 8px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; transition: all 0.2s;">`;
        html += s.options[s.selectedIndex];
        html += `</div>`;

        if (s.phase === 2) html += `<div style="font-size: 20px; color: #9CA3AF;">&rarr;</div>`;
        html += `</div>`;

        if (s.phase === 2) {
            if (s.isCorrect === false) {
                 html += `<div style="font-size:13px; color:#EF4444; margin-top:5px; font-weight:600;">(Incorreto! Tente de novo.)</div>`;
            } else {
                 html += `<div style="font-size:13px; color:#6B7280; margin-top:5px;">(Use as setas &larr; &rarr; para escolher e pressione Enter)</div>`;
            }
        }
        html += `</div>`;
    }
    
    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 3) {
        s.el.style.border = 'none';
        s.el.style.background = 'transparent';
        s.el.style.boxShadow = 'none';
        s.el.style.padding = '0';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

// =========================================
// RETAS: POSIÇÕES RELATIVAS (CARIMBO E PROVA)
// =========================================
window.clickRetasPosPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'retas-pos' && activeCalcState.phase === 1) {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

window.selectRetasPos = function(idx) {
    if (activeCalcState && activeCalcState.operator === 'retas-pos' && activeCalcState.phase === 2) {
        activeCalcState.relIdx = idx;
        activeCalcState.phase = 3;
        updateCalcOverlay();
    }
};

function handleRetasPosKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            if (s.line1.trim() !== '' && s.line2.trim() !== '') {
                s.phase = 2;
                s.activePart = '';
            }
        } else if (s.phase === 2) {
            s.phase = 3; // Exibe o desenho e a notação
        } else if (s.phase === 3) {
            s.showProof = true;
            s.phase = 4; // Revela as propriedades geométricas
        } else if (s.phase === 4) {
            finalizeCalc(); // Carimba no quadro
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.activePart = s.activePart === 'line1' ? 'line2' : 'line1';
            updateCalcOverlay();
            return;
        }

        let val = s[s.activePart] || '';
        // Aceita apenas uma letra (preferencialmente minúscula para retas)
        if (/^[a-zA-Z]$/.test(e.key) && val.length < 1) {
            e.preventDefault();
            s[s.activePart] = e.key.toLowerCase();
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s[s.activePart] = '';
        }
        updateCalcOverlay();
    } else if (s.phase === 2) {
        if (['ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            s.relIdx = (s.relIdx + 1) % s.relations.length;
            updateCalcOverlay();
        } else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.relIdx = (s.relIdx - 1 + s.relations.length) % s.relations.length;
            updateCalcOverlay();
        }
    }
}

function renderRetasPosOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 380px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Nomear as Retas</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        
        ['line1', 'line2'].forEach((part, index) => {
            let active = s.activePart === part;
            let val = s[part];
            html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 5px;">`;
            html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Reta ${index + 1}</div>`;
            html += `<div onclick="clickRetasPosPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; width: 60px; height: 60px; border-radius: 8px; border: 2px solid ${active ? '#4F46E5' : '#D1D5DB'}; background: ${active ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 30px; font-weight: bold; font-style: italic; color: var(--pencil-color); cursor: pointer;">`;
            html += val === '' ? '&nbsp;' : val;
            html += `</div></div>`;
            
            if (index === 0) {
                html += `<div style="font-size: 20px; color: #9CA3AF; margin-top: 25px;">e</div>`;
            }
        });
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Insira uma letra minúscula para cada reta e pressione Enter)</div>`;
        
    } else if (s.phase === 2) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Posição Relativa</div>`;
        html += `<div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 10px;">`;
        
        s.relations.forEach((rel, idx) => {
            let isActive = idx === s.relIdx;
            let bg = isActive ? '#4F46E5' : 'transparent';
            let col = isActive ? 'white' : 'var(--pencil-color)';
            let border = isActive ? '#4F46E5' : '#D1D5DB';
            html += `<div onclick="selectRetasPos(${idx})" style="padding: 8px 15px; border: 2px solid ${border}; border-radius: 8px; background: ${bg}; color: ${col}; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.2s;">${rel}</div>`;
        });
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Use as setas para escolher e pressione Enter)</div>`;
        
    } else {
        const relName = s.relations[s.relIdx];
        let symbol = '';
        if (relName === 'Paralelas') symbol = '&parallel;';
        else if (relName === 'Perpendiculares') symbol = '&perp;';
        else symbol = '&times;';

        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Retas ${relName}</div>`;

        // SVG Drawing Box
        html += `<div style="margin: 15px 0; padding: 20px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; display: flex; justify-content: center; align-items: center;">`;
        
        const stroke = 'currentColor';
        let svg = `<svg width="250" height="150" viewBox="0 0 300 200" style="overflow:visible;">`;
        // Rotação subtil global para evitar o viés da folha de papel sempre horizontal
        svg += `<g transform="rotate(-10, 150, 100)">`; 

        if (relName === 'Paralelas') {
            svg += `<line x1="40" y1="70" x2="260" y2="70" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
            svg += `<line x1="40" y1="130" x2="260" y2="130" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
            svg += `<text x="30" y="65" font-family="'Poppins', sans-serif" font-style="italic" font-weight="bold" font-size="20" fill="${stroke}">${s.line1}</text>`;
            svg += `<text x="270" y="145" font-family="'Poppins', sans-serif" font-style="italic" font-weight="bold" font-size="20" fill="${stroke}">${s.line2}</text>`;
            
            if (s.showProof) {
                // Linha de distância
                svg += `<line x1="150" y1="70" x2="150" y2="130" stroke="#10B981" stroke-width="2" stroke-dasharray="6,4"/>`;
                svg += `<polygon points="150,70 146,78 154,78" fill="#10B981"/>`;
                svg += `<polygon points="150,130 146,122 154,122" fill="#10B981"/>`;
                svg += `<text x="160" y="105" font-family="'Poppins', sans-serif" font-style="italic" font-weight="bold" font-size="16" fill="#10B981">d</text>`;
            }
        } 
        else if (relName === 'Perpendiculares') {
            svg += `<line x1="50" y1="100" x2="250" y2="100" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
            svg += `<line x1="150" y1="20" x2="150" y2="180" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
            svg += `<text x="40" y="90" font-family="'Poppins', sans-serif" font-style="italic" font-weight="bold" font-size="20" fill="${stroke}">${s.line1}</text>`;
            svg += `<text x="160" y="30" font-family="'Poppins', sans-serif" font-style="italic" font-weight="bold" font-size="20" fill="${stroke}">${s.line2}</text>`;
            
            if (s.showProof) {
                // Símbolo de 90 graus
                svg += `<rect x="150" y="80" width="20" height="20" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" stroke-width="2"/>`;
                svg += `<circle cx="160" cy="90" r="3" fill="#10B981"/>`;
            }
        } 
        else { // Concorrentes Oblíquas
            svg += `<line x1="50" y1="100" x2="250" y2="100" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
            svg += `<line x1="80" y1="30" x2="220" y2="170" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
            svg += `<text x="40" y="90" font-family="'Poppins', sans-serif" font-style="italic" font-weight="bold" font-size="20" fill="${stroke}">${s.line1}</text>`;
            svg += `<text x="70" y="25" font-family="'Poppins', sans-serif" font-style="italic" font-weight="bold" font-size="20" fill="${stroke}">${s.line2}</text>`;
            
            if (s.showProof) {
                // Arco de ângulo não reto
                svg += `<path d="M 150,80 A 20,20 0 0,1 170,100" fill="none" stroke="#F59E0B" stroke-width="3"/>`;
                svg += `<text x="175" y="85" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14" fill="#F59E0B">&alpha; &ne; 90&deg;</text>`;
            }
        }
        
        svg += `</g></svg>`;
        html += svg;
        html += `</div>`;

        // Notação Formal
        html += `<div style="display: flex; align-items: center; gap: 10px; font-size: 36px; font-weight: bold; color: var(--pencil-color);">`;
        html += `<span style="font-style: italic;">${s.line1}</span>`;
        html += `<span style="color: #4F46E5; margin: 0 5px;">${symbol}</span>`;
        html += `<span style="font-style: italic;">${s.line2}</span>`;
        html += `</div>`;

        if (s.phase === 3) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Pressione Enter para revelar as propriedades geométricas da relação)</div>`;
        } else if (s.phase === 4) {
            html += `<div style="font-size:13px; color:#10B981; margin-top:15px; font-weight: 600;">(Propriedades reveladas! Pressione Enter para carimbar no quadro)</div>`;
        }
    }
    
    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 4) {
        // Ao carimbar, limpa os fundos e bordas do overlay flutuante
        s.el.style.border = 'none';
        s.el.style.background = 'transparent';
        s.el.style.boxShadow = 'none';
        s.el.style.padding = '0';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

// =========================================
// LABORATÓRIO DE POLÍGONOS E TRIÂNGULOS
// =========================================
window.clickPolyPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'poligonos-triang' && activeCalcState.mode === 'poly' && activeCalcState.phase === 3) {
        event.stopPropagation();
        activeCalcState.polyPart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

window.clickTriPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'poligonos-triang' && activeCalcState.mode === 'tri' && activeCalcState.phase === 3) {
        event.stopPropagation();
        activeCalcState.triPart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

function handlePoligonosTriangKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            s.mode = s.menuIdx === 0 ? 'poly' : 'tri';
            s.phase = 2;
        } 
        else if (s.mode === 'poly') {
            if (s.phase === 2 && s.polySidesInput !== '') {
                let val = parseInt(s.polySidesInput);
                if (val >= 3 && val <= 10) {
                    s.phase = 3;
                    s.polyPart = 'name';
                }
            } else if (s.phase === 3) {
                let n = parseInt(s.polySidesInput);
                let expName = s.polyNames[n - 3];
                let nameOk = s.polyNames[s.polyNameIdx] === expName;
                let sidesOk = s.polyAnsSides === n.toString();
                let vertsOk = s.polyAnsVerts === n.toString();
                
                if (nameOk && sidesOk && vertsOk) {
                    s.phase = 4;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        }
        else if (s.mode === 'tri') {
            if (s.phase === 2) {
                s.phase = 3;
                s.triPart = 'classSides';
            } else if (s.phase === 3) {
                let t = s.triData[s.triSelected];
                let sidesOk = s.triSideNames[s.triSideIdx] === t.s;
                let angsOk = s.triAngNames[s.triAngIdx] === t.a;
                
                if (sidesOk && angsOk) {
                    s.phase = 4;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        }
        updateCalcOverlay();
        return;
    }

    // Navegação Geral
    if (s.phase === 1) {
        if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.menuIdx = s.menuIdx === 0 ? 1 : 0;
            updateCalcOverlay();
        }
    } 
    else if (s.mode === 'poly') {
        if (s.phase === 2) {
            let val = s.polySidesInput;
            if (/^[0-9]$/.test(e.key) && val.length < 2) {
                e.preventDefault();
                let num = parseInt(val + e.key);
                if (num <= 10) s.polySidesInput = val + e.key;
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                s.polySidesInput = val.slice(0, -1);
            }
        } else if (s.phase === 3) {
            if (['Tab', 'ArrowDown'].includes(e.key)) {
                e.preventDefault();
                if (s.polyPart === 'name') s.polyPart = 'ansSides';
                else if (s.polyPart === 'ansSides') s.polyPart = 'ansVerts';
                else s.polyPart = 'name';
            } else if (['ArrowUp'].includes(e.key)) {
                e.preventDefault();
                if (s.polyPart === 'name') s.polyPart = 'ansVerts';
                else if (s.polyPart === 'ansSides') s.polyPart = 'name';
                else s.polyPart = 'ansSides';
            } else if (s.polyPart === 'name') {
                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    s.polyNameIdx = (s.polyNameIdx + 1) % s.polyNames.length;
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    s.polyNameIdx = (s.polyNameIdx - 1 + s.polyNames.length) % s.polyNames.length;
                }
            } else {
                let propName = s.polyPart === 'ansSides' ? 'polyAnsSides' : 'polyAnsVerts';
                let val = s[propName] || '';
                if (/^[0-9]$/.test(e.key) && val.length < 2) {
                    e.preventDefault(); s[propName] = val + e.key;
                } else if (e.key === 'Backspace' || e.key === 'Delete') {
                    e.preventDefault(); s[propName] = val.slice(0, -1);
                }
            }
        }
        updateCalcOverlay();
    }
    else if (s.mode === 'tri') {
        if (s.phase === 2) {
            if (['ArrowRight', 'ArrowDown'].includes(e.key)) {
                e.preventDefault();
                s.triSelected = (s.triSelected + 1) % s.triData.length;
            } else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
                e.preventDefault();
                s.triSelected = (s.triSelected - 1 + s.triData.length) % s.triData.length;
            }
        } else if (s.phase === 3) {
            if (['Tab', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
                e.preventDefault();
                s.triPart = s.triPart === 'classSides' ? 'classAngles' : 'classSides';
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                if (s.triPart === 'classSides') s.triSideIdx = (s.triSideIdx + 1) % s.triSideNames.length;
                else s.triAngIdx = (s.triAngIdx + 1) % s.triAngNames.length;
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                if (s.triPart === 'classSides') s.triSideIdx = (s.triSideIdx - 1 + s.triSideNames.length) % s.triSideNames.length;
                else s.triAngIdx = (s.triAngIdx - 1 + s.triAngNames.length) % s.triAngNames.length;
            }
        }
        updateCalcOverlay();
    }
}

function renderPoligonosTriangOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 350px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Laboratório de Geometria</div>`;
        html += `<div style="display: flex; gap: 15px; margin-top: 10px;">`;
        
        let m1Act = s.menuIdx === 0;
        let m2Act = s.menuIdx === 1;
        html += `<div style="padding: 10px 20px; border-radius: 8px; border: 2px solid ${m1Act ? '#4F46E5' : '#D1D5DB'}; background: ${m1Act ? '#4F46E5' : 'transparent'}; color: ${m1Act ? 'white' : 'var(--pencil-color)'}; font-weight: 600; font-size: 16px;">Polígonos Gerais</div>`;
        html += `<div style="padding: 10px 20px; border-radius: 8px; border: 2px solid ${m2Act ? '#4F46E5' : '#D1D5DB'}; background: ${m2Act ? '#4F46E5' : 'transparent'}; color: ${m2Act ? 'white' : 'var(--pencil-color)'}; font-weight: 600; font-size: 16px;">Estudo dos Triângulos</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Use as setas para escolher e pressione Enter)</div>`;
    } 
    else if (s.mode === 'poly') {
        if (s.phase === 2) {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Criar Polígono</div>`;
            html += `<div style="display: flex; align-items: center; gap: 15px;">`;
            html += `<div style="font-size: 18px; font-weight: 500; color: var(--pencil-color);">Nº de lados (3 a 10):</div>`;
            html += `<div style="display: flex; justify-content: center; min-width: 60px; padding: 5px; border-radius: 6px; border: 2px solid #4F46E5; background: rgba(79, 70, 229, 0.1); font-size: 30px; font-weight: bold; color: var(--pencil-color);">`;
            html += s.polySidesInput === '' ? '&nbsp;' : s.polySidesInput;
            html += `</div></div>`;
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Digite o número e pressione Enter)</div>`;
        } else {
            let n = parseInt(s.polySidesInput);
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Análise de Polígono</div>`;
            
            // SVG Generator for Regular Polygons
            html += `<div style="margin: 10px 0; padding: 10px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white;">`;
            let svgW = 160, svgH = 160;
            let cx = 80, cy = 80, r = 70;
            let pts = [];
            for (let i = 0; i < n; i++) {
                let ang = (i * 2 * Math.PI / n) - Math.PI / 2;
                pts.push(`${cx + r * Math.cos(ang)},${cy + r * Math.sin(ang)}`);
            }
            html += `<svg width="${svgW}" height="${svgH}" viewBox="0 0 160 160"><polygon points="${pts.join(' ')}" fill="rgba(79, 70, 229, 0.1)" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`;
            html += `</div>`;

            let expName = s.polyNames[n - 3];
            let nameCorr = s.phase === 4 || s.polyPart !== 'name' ? (s.polyNames[s.polyNameIdx] === expName) : null;
            let sidesCorr = s.phase === 4 || s.polyPart !== 'ansSides' ? (s.polyAnsSides === n.toString()) : null;
            let vertsCorr = s.phase === 4 || s.polyPart !== 'ansVerts' ? (s.polyAnsVerts === n.toString()) : null;

            const getBox = (part, val, isCorr, isText) => {
                let act = s.polyPart === part && s.phase === 3;
                let c = isCorr === null ? 'var(--pencil-color)' : (isCorr ? '#10B981' : '#EF4444');
                let b = act ? '#4F46E5' : (isCorr === null ? '#D1D5DB' : (isCorr ? '#10B981' : '#EF4444'));
                let bg = act ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
                
                let inner = '';
                if (isText) {
                    inner = `<div style="display:flex; align-items:center; gap:10px;">${act?'<span style="color:#9CA3AF; font-size:14px;">&larr;</span>':''} ${val} ${act?'<span style="color:#9CA3AF; font-size:14px;">&rarr;</span>':''}</div>`;
                } else {
                    inner = val === '' ? '&nbsp;' : val;
                }
                
                return `<div onclick="clickPolyPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; padding: 4px 10px; border-radius: 6px; border: 2px solid ${b}; background: ${bg}; font-size: ${isText ? '18px' : '24px'}; font-weight: bold; color: ${c}; cursor: pointer; transition: all 0.2s;">${inner}</div>`;
            };

            html += `<div style="display: flex; flex-direction: column; gap: 8px; width: 100%;">`;
            html += `<div style="display: flex; align-items: center; justify-content: space-between;">`;
            html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Nome:</div>`;
            html += getBox('name', s.polyNames[s.polyNameIdx], nameCorr, true);
            html += `</div>`;
            
            html += `<div style="display: flex; align-items: center; justify-content: space-between;">`;
            html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Nº de Lados:</div>`;
            html += getBox('ansSides', s.polyAnsSides, sidesCorr, false);
            html += `</div>`;
            
            html += `<div style="display: flex; align-items: center; justify-content: space-between;">`;
            html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Nº de Vértices:</div>`;
            html += getBox('ansVerts', s.polyAnsVerts, vertsCorr, false);
            html += `</div>`;
            html += `</div>`;

            if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align:center;">(Use setas &larr;&rarr; para o nome. Digite os números. Pressione Enter)</div>`;
            else html += `<div style="font-size:13px; color:#10B981; margin-top:15px; font-weight:600;">(Correto! Pressione Enter para carimbar)</div>`;
        }
    }
    else if (s.mode === 'tri') {
        if (s.phase === 2) {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Escolher Triângulo</div>`;
            html += `<div style="display: flex; align-items: center; gap: 15px; margin-top: 10px;">`;
            html += `<div style="font-size: 24px; color: #9CA3AF;">&larr;</div>`;
            
            let t = s.triData[s.triSelected];
            html += `<div style="width: 140px; height: 140px; display: flex; justify-content: center; align-items: center; border: 2px solid #4F46E5; background: rgba(79, 70, 229, 0.1); border-radius: 8px;">`;
            
            let svg = `<svg width="120" height="120" viewBox="0 0 200 200">`;
            svg += `<polygon points="${t.pts}" fill="rgba(79, 70, 229, 0.2)" stroke="var(--pencil-color)" stroke-width="4" stroke-linejoin="round"/>`;
            if (t.ret) {
                svg += `<rect x="${t.rx}" y="${t.ry}" width="20" height="20" fill="none" stroke="var(--pencil-color)" stroke-width="2"/>`;
                svg += `<circle cx="${t.rx+10}" cy="${t.ry+10}" r="2" fill="var(--pencil-color)"/>`;
            }
            if (t.obt) {
                svg += `<path d="M 120,40 A 30,30 0 0,1 150,70" fill="none" stroke="#F59E0B" stroke-width="3"/>`;
            }
            svg += `</svg>`;
            
            html += svg;
            html += `</div>`;
            html += `<div style="font-size: 24px; color: #9CA3AF;">&rarr;</div>`;
            html += `</div>`;
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Use setas &larr;&rarr; e pressione Enter)</div>`;
        } else {
            let t = s.triData[s.triSelected];
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Classificar Triângulo</div>`;
            
            html += `<div style="margin: 10px 0; padding: 10px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white;">`;
            let svg = `<svg width="120" height="120" viewBox="0 0 200 200">`;
            svg += `<polygon points="${t.pts}" fill="rgba(79, 70, 229, 0.2)" stroke="var(--pencil-color)" stroke-width="4" stroke-linejoin="round"/>`;
            if (t.ret) {
                svg += `<rect x="${t.rx}" y="${t.ry}" width="20" height="20" fill="none" stroke="var(--pencil-color)" stroke-width="2"/>`;
                svg += `<circle cx="${t.rx+10}" cy="${t.ry+10}" r="2" fill="var(--pencil-color)"/>`;
            }
            if (t.obt) {
                svg += `<path d="M 120,40 A 30,30 0 0,1 150,70" fill="none" stroke="#F59E0B" stroke-width="3"/>`;
            }
            svg += `</svg></div>`;
            html += svg;

            let sCorr = s.phase === 4 || s.triPart !== 'classSides' ? (s.triSideNames[s.triSideIdx] === t.s) : null;
            let aCorr = s.phase === 4 || s.triPart !== 'classAngles' ? (s.triAngNames[s.triAngIdx] === t.a) : null;

            const getSelBox = (part, val, isCorr) => {
                let act = s.triPart === part && s.phase === 3;
                let c = isCorr === null ? 'var(--pencil-color)' : (isCorr ? '#10B981' : '#EF4444');
                let b = act ? '#4F46E5' : (isCorr === null ? '#D1D5DB' : (isCorr ? '#10B981' : '#EF4444'));
                let bg = act ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
                
                return `<div onclick="clickTriPart('${part}', event)" style="display: flex; align-items: center; justify-content: center; gap:10px; min-width: 180px; padding: 6px 10px; border-radius: 6px; border: 2px solid ${b}; background: ${bg}; font-size: 16px; font-weight: bold; color: ${c}; cursor: pointer; transition: all 0.2s;">
                    ${act?'<span style="color:#9CA3AF;">&larr;</span>':''} ${val} ${act?'<span style="color:#9CA3AF;">&rarr;</span>':''}
                </div>`;
            };

            html += `<div style="display: flex; flex-direction: column; gap: 8px; width: 100%;">`;
            html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">`;
            html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Quanto aos Lados:</div>`;
            html += getSelBox('classSides', s.triSideNames[s.triSideIdx], sCorr);
            html += `</div>`;
            
            html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px; margin-top: 5px;">`;
            html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Quanto aos Ângulos:</div>`;
            html += getSelBox('classAngles', s.triAngNames[s.triAngIdx], aCorr);
            html += `</div>`;
            html += `</div>`;

            if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align:center;">(Use setas &larr;&rarr; para escolher as opções. Tab para descer. Enter para validar)</div>`;
            else html += `<div style="font-size:13px; color:#10B981; margin-top:15px; font-weight:600;">(Correto! Pressione Enter para carimbar)</div>`;
        }
    }
    
    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 4) {
        s.el.style.border = 'none';
        s.el.style.background = 'transparent';
        s.el.style.boxShadow = 'none';
        s.el.style.padding = '0';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

// =========================================
// LABORATÓRIO DO PLANO CARTESIANO
// =========================================
window.clickCartesianoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'cartesiano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

window.addCartesianPoint = function(event) {
    if (activeCalcState && activeCalcState.operator === 'cartesiano' && activeCalcState.phase === 1) {
        event.stopPropagation();
        const s = activeCalcState;
        if (s.pts.length < 5) {
            const nextName = String.fromCharCode(65 + s.pts.length);
            s.pts.push({name: nextName, x: '', y: ''});
            s.activePart = `pt-${s.pts.length - 1}-x`;
            if (s.el) s.el.focus();
            updateCalcOverlay();
        }
    }
};

window.clickCartesianGrid = function(event) {
    const s = activeCalcState;
    if (!s || s.operator !== 'cartesiano' || s.phase !== 3) return;
    if (s.targetPtIdx >= s.pts.length) return; // Terminado

    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    const unit = 20;
    const cx = 200;
    const cy = 200;

    let gridX = Math.round((clickX - cx) / unit);
    let gridY = Math.round((cy - clickY) / unit); // Y inverte para cima

    // Limites da grelha
    if (gridX < -10) gridX = -10; if (gridX > 10) gridX = 10;
    if (gridY < -10) gridY = -10; if (gridY > 10) gridY = 10;

    let f = parseInt(s.fator) || 1;
    let expectedX = parseInt(s.pts[s.targetPtIdx].x) * f;
    let expectedY = parseInt(s.pts[s.targetPtIdx].y) * f;

    let isCorrect = (gridX === expectedX && gridY === expectedY);
    let labelText = isCorrect ? `${s.pts[s.targetPtIdx].name}${f>1?"'":""}` : `(${gridX}, ${gridY})`;

    // Apaga marcações erradas anteriores
    s.gridClicks = s.gridClicks.filter(c => c.correct);

    s.gridClicks.push({
        x: gridX, y: gridY,
        px: cx + gridX * unit,
        py: cy - gridY * unit,
        correct: isCorrect,
        label: labelText
    });

    if (isCorrect) s.targetPtIdx++;

    if (s.el) s.el.focus();
    updateCalcOverlay();
};

function handleCartesianoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            let valid = s.pts.every(p => p.x !== '' && p.y !== '' && !isNaN(p.x) && !isNaN(p.y));
            if (valid) {
                let f = parseInt(s.fator) || 1;
                if (f > 1) {
                    s.phase = 2;
                    s.studentPts = s.pts.map(() => ({x: '', y: ''}));
                    s.activePart = 'spt-0-x';
                } else {
                    s.phase = 3;
                    s.targetPtIdx = 0;
                    s.activePart = '';
                }
            }
        } else if (s.phase === 2) {
            let f = parseInt(s.fator) || 1;
            let allCorrect = true;
            s.pts.forEach((p, i) => {
                if (parseInt(s.studentPts[i].x) !== parseInt(p.x) * f) allCorrect = false;
                if (parseInt(s.studentPts[i].y) !== parseInt(p.y) * f) allCorrect = false;
            });
            if (allCorrect) {
                s.phase = 3;
                s.targetPtIdx = 0;
                s.activePart = '';
            }
        } else if (s.phase === 3) {
            if (s.targetPtIdx >= s.pts.length) finalizeCalc();
        }
        updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.phase === 1) {
            s.pts.forEach((p, i) => { fields.push(`pt-${i}-x`, `pt-${i}-y`); });
            fields.push('fator');
        } else if (s.phase === 2) {
            s.pts.forEach((p, i) => { fields.push(`spt-${i}-x`, `spt-${i}-y`); });
        }

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
            updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
    let parts = s.activePart.split('-');
    let val = '';
    
    if (parts[0] === 'pt') val = s.pts[parts[1]][parts[2]];
    else if (parts[0] === 'fator') val = s.fator;
    else if (parts[0] === 'spt') val = s.studentPts[parts[1]][parts[2]];

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 3) val += e.key;
    } else if (e.key === '-') {
        e.preventDefault();
        if (!val.includes('-')) val = '-' + val;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    if (parts[0] === 'pt') s.pts[parts[1]][parts[2]] = val;
    else if (parts[0] === 'fator') s.fator = val;
    else if (parts[0] === 'spt') s.studentPts[parts[1]][parts[2]] = val;

    updateCalcOverlay();
}

function renderCartesianoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 350px;">`;

    const getBox = (part, val, isCorrect = null, label = null) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        
        let labelHtml = label ? `<div style="position: absolute; top: -16px; font-size: 12px; color: #6B7280; font-weight: 600;">${label}</div>` : '';

        return `<div onclick="clickCartesianoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; min-width: 45px; padding: 2px 5px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 20px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
            ${labelHtml}
            ${val === '' ? '&nbsp;' : val}
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Configurar Laboratório</div>`;
        html += `<div style="display: flex; flex-direction: column; gap: 14px; align-items: center; margin-top: 5px;">`;
        
        s.pts.forEach((p, i) => {
            let labelX = i === 0 ? 'x' : null;
            let labelY = i === 0 ? 'y' : null;
            
            html += `<div style="display: flex; align-items: center; gap: 10px;">`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); width: 25px;">${p.name} = (</div>`;
            html += getBox(`pt-${i}-x`, p.x, null, labelX);
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">,</div>`;
            html += getBox(`pt-${i}-y`, p.y, null, labelY);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">)</div>`;
            html += `</div>`;
        });
        
        if (s.pts.length < 5) {
            html += `<div onclick="addCartesianPoint(event)" style="margin-top: 5px; padding: 4px 15px; border-radius: 20px; background: #EEF2FF; color: #4F46E5; font-size: 14px; font-weight: bold; cursor: pointer; border: 1px dashed #C7D2FE;">+ Adicionar Ponto</div>`;
        }

        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
        html += `<div style="display: flex; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Fator de Ampliação (Opcional):</div>`;
        html += `<div style="font-size: 18px; font-weight: bold; color: #4F46E5;">×</div>`;
        html += getBox('fator', s.fator);
        html += `</div>`;
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Insira valores de -10 a 10. Pressione Enter para continuar)</div>`;
    } 
    else if (s.phase === 2) {
        let f = parseInt(s.fator) || 1;
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Transformação Algébrica (×${f})</div>`;
        html += `<div style="display: flex; flex-direction: column; gap: 16px; align-items: center; margin-top: 5px;">`;
        
        s.pts.forEach((p, i) => {
            let eX = parseInt(p.x) * f;
            let eY = parseInt(p.y) * f;
            let uX = s.studentPts[i].x;
            let uY = s.studentPts[i].y;
            let cX = uX !== '' ? parseInt(uX) === eX : null;
            let cY = uY !== '' ? parseInt(uY) === eY : null;
            
            let labelX = i === 0 ? 'x' : null;
            let labelY = i === 0 ? 'y' : null;

            html += `<div style="display: flex; align-items: center; gap: 10px;">`;
            html += `<div style="font-size: 16px; font-weight: 500; color: #9CA3AF; width: 60px; text-align: right;">${p.name}(${p.x}, ${p.y})</div>`;
            html += `<div style="font-size: 20px; color: #4F46E5; margin: 0 10px;">&rarr;</div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${p.name}' (</div>`;
            html += getBox(`spt-${i}-x`, uX, cX, labelX);
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">,</div>`;
            html += getBox(`spt-${i}-y`, uY, cY, labelY);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">)</div>`;
            html += `</div>`;
        });
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Multiplique as coordenadas e pressione Enter)</div>`;
    } 
    else if (s.phase === 3) {
        let f = parseInt(s.fator) || 1;
        let isDone = s.targetPtIdx >= s.pts.length;
        let targetName = isDone ? '' : `${s.pts[s.targetPtIdx].name}${f>1?"'":""}`;
        
        if (isDone) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:10px;">Missão Cumprida!</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Localize o Ponto ${targetName}</div>`;
        
        // Área do Gráfico SVG
        html += `<div style="margin: 10px 0; padding: 5px; border: 2px solid #D1D5DB; border-radius: 8px; background: white;">`;
        let svg = `<svg width="400" height="400" onclick="clickCartesianGrid(event)" style="overflow:visible; cursor: crosshair; display: block;">`;
        
        // Grid Lines
        for(let i=0; i<=20; i++) {
            let pos = i * 20;
            let isCenter = i === 10;
            let stroke = isCenter ? '#111827' : '#E5E7EB';
            let strokeW = isCenter ? '2' : '1';
            svg += `<line x1="${pos}" y1="0" x2="${pos}" y2="400" stroke="${stroke}" stroke-width="${strokeW}"/>`;
            svg += `<line x1="0" y1="${pos}" x2="400" y2="${pos}" stroke="${stroke}" stroke-width="${strokeW}"/>`;
            
            // Números guia nos eixos
            if (i % 2 === 0 && i !== 10) {
                let num = i - 10;
                svg += `<text x="${pos}" y="215" font-family="'Poppins', sans-serif" font-size="10" fill="#9CA3AF" text-anchor="middle">${num}</text>`;
                svg += `<text x="185" y="${pos + 4}" font-family="'Poppins', sans-serif" font-size="10" fill="#9CA3AF" text-anchor="end">${-num}</text>`; // Y invertido
            }
        }
        
        // Pontos de Clique do Aluno
        s.gridClicks.forEach(c => {
            let col = c.correct ? '#10B981' : '#EF4444';
            svg += `<circle cx="${c.px}" cy="${c.py}" r="5" fill="${col}"/>`;
            svg += `<rect x="${c.px + 8}" y="${c.py - 16}" width="${c.label.length * 9}" height="20" rx="4" fill="${col}" opacity="0.9"/>`;
            svg += `<text x="${c.px + 12}" y="${c.py - 2}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="12" fill="white">${c.label}</text>`;
        });

        // Desenhar Polígono se estiver acabado e houver mais de 2 pontos
        if (isDone && s.pts.length > 2) {
            let polyPts = s.pts.map(p => {
                let vx = parseInt(p.x) * f;
                let vy = parseInt(p.y) * f;
                return `${200 + vx*20},${200 - vy*20}`;
            }).join(' ');
            svg += `<polygon points="${polyPts}" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" stroke-width="2" stroke-linejoin="round"/>`;
        }

        svg += `</svg></div>`;
        html += svg;
        
        if (isDone) html += `<div style="font-size:13px; color:#6B7280; margin-top:5px;">(Pressione Enter para carimbar o gráfico)</div>`;
        else html += `<div style="font-size:13px; color:#6B7280; margin-top:5px;">(Clique na grelha para descobrir as coordenadas)</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 4) {
        s.el.style.border = 'none';
        s.el.style.background = 'transparent';
        s.el.style.boxShadow = 'none';
        s.el.style.padding = '0';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

// =========================================
// PERÍMETRO E CONVERSÃO DE UNIDADES
// =========================================
window.clickPerimetroPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'perimetro') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

// =========================================
// ÁREA (SUPERFÍCIE) - 6º ANO
// =========================================
window.clickAreaPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'area-superficie') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

function handleAreaSuperficieKeydown(e) {
    const s = activeCalcState;
    const shape = s.shapes[s.shapeIdx];

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            let isValid = shape === 'Quadrado' ? (s.bVal !== '') : (s.bVal !== '' && s.hVal !== '');
            if (isValid) {
                s.phase = 2;
                s.activePart = 'f2B';
            }
        } else if (s.phase === 2) {
            let bOk = s.f2B === s.bVal;
            let hOk = shape === 'Quadrado' ? (s.f2H === s.bVal) : (s.f2H === s.hVal);
            if (bOk && hOk) {
                s.phase = 3;
                s.activePart = 'f3Res';
            }
        } else if (s.phase === 3) {
            let b = parseFloat(s.bVal.replace(',','.'));
            let h = shape === 'Quadrado' ? b : parseFloat(s.hVal.replace(',','.'));
            let multExpected = b * h;
            let f3Parsed = parseFloat(s.f3Res.replace(',','.'));

            if (f3Parsed === multExpected) {
                if (shape === 'Triângulo') {
                    s.phase = 4;
                    s.activePart = 'f4Res';
                } else {
                    finalizeCalc();
                }
            }
        } else if (s.phase === 4) {
            let b = parseFloat(s.bVal.replace(',','.'));
            let h = parseFloat(s.hVal.replace(',','.'));
            let finalExpected = (b * h) / 2;
            let f4Parsed = parseFloat(s.f4Res.replace(',','.'));
            if (f4Parsed === finalExpected) {
                finalizeCalc();
            }
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        let navParts = shape === 'Quadrado' ? ['shape', 'bVal', 'unit'] : ['shape', 'bVal', 'hVal', 'unit'];
        
        if (['Tab', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            let idx = navParts.indexOf(s.activePart);
            s.activePart = navParts[(idx + 1) % navParts.length];
            updateCalcOverlay(); return;
        }
        if (['ArrowUp'].includes(e.key)) {
            e.preventDefault();
            let idx = navParts.indexOf(s.activePart);
            s.activePart = navParts[(idx - 1 + navParts.length) % navParts.length];
            updateCalcOverlay(); return;
        }

        if (s.activePart === 'shape') {
            if (e.key === 'ArrowRight') { e.preventDefault(); s.shapeIdx = (s.shapeIdx + 1) % s.shapes.length; }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); s.shapeIdx = (s.shapeIdx - 1 + s.shapes.length) % s.shapes.length; }
        } else if (s.activePart === 'unit') {
            if (e.key === 'ArrowRight') { e.preventDefault(); s.unitIdx = (s.unitIdx + 1) % s.units.length; }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); s.unitIdx = (s.unitIdx - 1 + s.units.length) % s.units.length; }
        } else {
            let val = s[s.activePart] || '';
            if (/^[0-9]$/.test(e.key)) { e.preventDefault(); if (val.length < 5) val += e.key; }
            else if (e.key === ',' || e.key === '.') { e.preventDefault(); if (!val.includes(',')) val += ','; }
            else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
            s[s.activePart] = val;
        }
    } else if (s.phase === 2) {
        if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault(); s.activePart = s.activePart === 'f2B' ? 'f2H' : 'f2B';
            updateCalcOverlay(); return;
        }
        if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault(); s.activePart = s.activePart === 'f2H' ? 'f2B' : 'f2H';
            updateCalcOverlay(); return;
        }
        let val = s[s.activePart] || '';
        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); if (val.length < 5) val += e.key; }
        else if (e.key === ',' || e.key === '.') { e.preventDefault(); if (!val.includes(',')) val += ','; }
        else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
        s[s.activePart] = val;
    } else if (s.phase === 3 || s.phase === 4) {
        let val = s[s.activePart] || '';
        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); if (val.length < 8) val += e.key; }
        else if (e.key === ',' || e.key === '.') { e.preventDefault(); if (!val.includes(',')) val += ','; }
        else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
        s[s.activePart] = val;
    }
    updateCalcOverlay();
}

function renderAreaSuperficieOverlay() {
    const s = activeCalcState;
    const shape = s.shapes[s.shapeIdx];
    const unit = s.units[s.unitIdx];
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 320px;">`;

    const getBox = (part, val, isCorrect = null, label = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase >= 3 && part.startsWith('f2')) border = 'transparent';

        return `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">
            ${label ? `<div style="font-size: 12px; color: #6B7280; margin-bottom: 2px;">${label}</div>` : ''}
            <div onclick="clickAreaPart('${part}', event)" style="display: flex; justify-content: center; min-width: 50px; padding: 2px 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Cálculo de Área</div>`;
        
        // Shape selector
        let isShapeActive = s.activePart === 'shape';
        html += `<div style="display: flex; align-items: center; gap: 10px; margin-bottom: 5px;">`;
        html += `<div style="font-size: 16px; color: #9CA3AF;">&larr;</div>`;
        html += `<div onclick="clickAreaPart('shape', event)" style="padding: 5px 15px; border-radius: 6px; border: 2px solid ${isShapeActive ? '#4F46E5' : '#D1D5DB'}; background: ${isShapeActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 18px; font-weight: 600; color: var(--pencil-color); cursor: pointer; width: 130px; text-align: center;">${shape}</div>`;
        html += `<div style="font-size: 16px; color: #9CA3AF;">&rarr;</div>`;
        html += `</div>`;

        // Dimensions
        html += `<div style="display: flex; gap: 15px; align-items: flex-end; margin-bottom: 5px;">`;
        if (shape === 'Quadrado') {
            html += getBox('bVal', s.bVal, null, 'Lado (l)');
        } else {
            html += getBox('bVal', s.bVal, null, 'Base (b)');
            html += getBox('hVal', s.hVal, null, 'Altura (h)');
        }
        html += `</div>`;

        // Unit selector
        let isUnitActive = s.activePart === 'unit';
        html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 5px;">`;
        html += `<div style="font-size: 16px; color: #9CA3AF;">&larr;</div>`;
        html += `<div onclick="clickAreaPart('unit', event)" style="padding: 5px 15px; border-radius: 6px; border: 2px solid ${isUnitActive ? '#4F46E5' : '#D1D5DB'}; background: ${isUnitActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 18px; font-weight: 600; color: var(--pencil-color); cursor: pointer; min-width: 60px; text-align: center;">${unit}</div>`;
        html += `<div style="font-size: 16px; color: #9CA3AF;">&rarr;</div>`;
        html += `</div>`;
        
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Configure as medidas e a unidade. Pressione Enter)</div>`;

    } else {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Área do ${shape}</div>`;
        
        // Draw the SVG Shape
        html += `<div style="margin: 10px 0; display: flex; justify-content: center; position: relative;">`;
        let svg = `<svg width="160" height="120" style="overflow:visible;">`;
        const strokeCol = 'currentColor';
        const fillCol = 'rgba(79, 70, 229, 0.1)';

        if (shape === 'Quadrado') {
            svg += `<rect x="40" y="20" width="80" height="80" fill="${fillCol}" stroke="${strokeCol}" stroke-width="2"/>`;
            svg += `<text x="80" y="15" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="14" text-anchor="middle">${s.bVal} ${unit}</text>`;
            svg += `<text x="125" y="65" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="14">${s.bVal} ${unit}</text>`;
        } else if (shape === 'Retângulo') {
            svg += `<rect x="20" y="30" width="120" height="60" fill="${fillCol}" stroke="${strokeCol}" stroke-width="2"/>`;
            svg += `<text x="80" y="25" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="14" text-anchor="middle">${s.bVal} ${unit}</text>`;
            svg += `<text x="145" y="65" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="14">${s.hVal} ${unit}</text>`;
        } else if (shape === 'Triângulo') {
            svg += `<polygon points="20,100 140,100 80,20" fill="${fillCol}" stroke="${strokeCol}" stroke-width="2" stroke-linejoin="round"/>`;
            svg += `<line x1="80" y1="20" x2="80" y2="100" stroke="${strokeCol}" stroke-width="1.5" stroke-dasharray="4 4"/>`;
            svg += `<text x="80" y="115" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="14" text-anchor="middle">${s.bVal} ${unit}</text>`;
            svg += `<text x="85" y="65" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="14">${s.hVal} ${unit}</text>`;
        }
        svg += `</svg>`;
        html += svg;
        html += `</div>`;

        // Substitution and Calculation Phase
        let bNum = parseFloat(s.bVal.replace(',','.'));
        let hNum = shape === 'Quadrado' ? bNum : parseFloat(s.hVal.replace(',','.'));
        
        let isB2Ok = s.f2B !== '' ? s.f2B === s.bVal : null;
        let isH2Ok = s.f2H !== '' ? (shape === 'Quadrado' ? s.f2H === s.bVal : s.f2H === s.hVal) : null;
        
        let multRes = bNum * hNum;
        let multStr = multRes.toString().replace('.',',');
        let isMultOk = s.f3Res !== '' ? parseFloat(s.f3Res.replace(',','.')) === multRes : null;
        
        html += `<div style="display: flex; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">A =</div>`;
        
        if (shape === 'Triângulo') {
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            html += `<div style="display: flex; align-items: center; gap: 5px;">`;
            html += getBox('f2B', s.f2B, isB2Ok);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">×</div>`;
            html += getBox('f2H', s.f2H, isH2Ok);
            html += `</div>`;
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">2</div>`;
            html += `</div>`;
            
            if (s.phase >= 3) {
                html += `<div style="font-size: 26px; font-weight: bold; color: #4F46E5; margin: 0 5px;">=</div>`;
                html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
                html += getBox('f3Res', s.f3Res, isMultOk);
                html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">2</div>`;
                html += `</div>`;
            }
            if (s.phase >= 4) {
                let finalRes = multRes / 2;
                let isFinalOk = s.f4Res !== '' ? parseFloat(s.f4Res.replace(',','.')) === finalRes : null;
                
                html += `<div style="font-size: 26px; font-weight: bold; color: #4F46E5; margin: 0 5px;">=</div>`;
                html += `<div style="display: flex; align-items: baseline; gap: 5px;">`;
                html += getBox('f4Res', s.f4Res, isFinalOk);
                if (s.phase === 4 && isFinalOk === true) {
                    html += `<div style="font-size: 20px; font-weight: bold; color: #10B981;">${unit}²</div>`;
                }
                html += `</div>`;
            }

        } else {
            // Quadrado e Retângulo
            html += `<div style="display: flex; align-items: center; gap: 5px;">`;
            html += getBox('f2B', s.f2B, isB2Ok);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">×</div>`;
            html += getBox('f2H', s.f2H, isH2Ok);
            html += `</div>`;
            
            if (s.phase >= 3) {
                html += `<div style="font-size: 26px; font-weight: bold; color: #4F46E5; margin: 0 5px;">=</div>`;
                html += `<div style="display: flex; align-items: baseline; gap: 5px;">`;
                html += getBox('f3Res', s.f3Res, isMultOk);
                if (s.phase === 3 && isMultOk === true) {
                    html += `<div style="font-size: 20px; font-weight: bold; color: #10B981;">${unit}²</div>`;
                }
                html += `</div>`;
            }
        }
        
        html += `</div>`;

        // Hints
        if (s.phase === 2) {
            let formulaHint = shape === 'Quadrado' ? 'l &times; l' : (shape === 'Retângulo' ? 'b &times; h' : '(b &times; h) / 2');
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">Substitua as letras da fórmula (A = ${formulaHint})</div>`;
        } else if (s.phase === 3 && shape !== 'Triângulo') {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Calcule a multiplicação final e pressione Enter)</div>`;
        } else if (s.phase === 3 && shape === 'Triângulo') {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Calcule apenas a multiplicação do numerador e pressione Enter)</div>`;
        } else if (s.phase === 4) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Faça a divisão por 2 para a área final do Triângulo)</div>`;
        }
    }

    html += `</div>`;
    s.el.innerHTML = html;

    // Remove bordas e aplica transparência na fase final para selar no quadro como giz
    if ((s.phase === 3 && shape !== 'Triângulo') || s.phase === 4) {
        if ((shape !== 'Triângulo' && s.f3Res !== '' && parseFloat(s.f3Res.replace(',','.')) === parseFloat(s.bVal.replace(',','.')) * (shape === 'Quadrado' ? parseFloat(s.bVal.replace(',','.')) : parseFloat(s.hVal.replace(',','.')))) ||
            (shape === 'Triângulo' && s.f4Res !== '' && parseFloat(s.f4Res.replace(',','.')) === (parseFloat(s.bVal.replace(',','.')) * parseFloat(s.hVal.replace(',','.'))) / 2)) {
            s.el.style.border = 'none';
            s.el.style.background = 'transparent';
            s.el.style.boxShadow = 'none';
            s.el.style.padding = '0';
        }
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

// =========================================
// CÁLCULO DE VOLUME (6º ANO)
// =========================================
window.clickVolumePart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'volume') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

function handleVolumeKeydown(e) {
    const s = activeCalcState;
    const shape = s.shapes[s.shapeIdx];

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            let isValid = false;
            if (shape === 'Cubo' || shape === 'Esfera') isValid = (s.v1 !== '');
            else if (shape === 'Cilindro' || shape === 'Cone') isValid = (s.v1 !== '' && s.v2 !== '');
            else isValid = (s.v1 !== '' && s.v2 !== '' && s.v3 !== '');
            
            if (isValid) {
                s.phase = 2;
                s.activePart = 'f2_1';
            }
        } else if (s.phase === 2) {
            let ok1 = s.f2_1 === s.v1;
            let ok2 = true, ok3 = true;
            if (shape === 'Cubo') { ok2 = s.f2_2 === s.v1; ok3 = s.f2_3 === s.v1; }
            else if (shape === 'Esfera') { ok2 = true; ok3 = true; } 
            else if (shape === 'Cilindro' || shape === 'Cone') { ok2 = s.f2_2 === s.v2; } 
            else { ok2 = s.f2_2 === s.v2; ok3 = s.f2_3 === s.v3; } 
            
            if (ok1 && ok2 && ok3) {
                s.phase = 3;
                s.activePart = 'f3Res';
            }
        } else if (s.phase === 3) {
            let v1 = parseFloat(s.v1.replace(',','.'));
            let v2 = parseFloat(s.v2.replace(',','.'));
            let partialExp = 0;
            
            // Etapa 3 Exigente: Apenas multiplicações intermédias
            if (shape === 'Cubo') partialExp = v1 * v1; 
            else if (shape === 'Paralelepípedo') partialExp = v1 * v2; 
            else if (shape === 'Cilindro' || shape === 'Cone') partialExp = 3.14 * (v1 * v1); 
            else if (shape === 'Esfera') partialExp = v1 * v1 * v1; 

            let f3Parsed = parseFloat(s.f3Res.replace(',','.'));
            if (Math.abs(f3Parsed - partialExp) < 0.05) {
                s.phase = 4;
                s.activePart = 'f4Res';
            }
        } else if (s.phase === 4) {
            let v1 = parseFloat(s.v1.replace(',','.'));
            let v2 = parseFloat(s.v2.replace(',','.'));
            let v3 = parseFloat(s.v3.replace(',','.'));
            
            if (shape === 'Cubo' || shape === 'Paralelepípedo' || shape === 'Cilindro') {
                // Para formas simples, a Fase 4 é o fim.
                let finalExp = 0;
                if (shape === 'Cubo') finalExp = v1 * v1 * v1;
                else if (shape === 'Paralelepípedo') finalExp = v1 * v2 * v3;
                else if (shape === 'Cilindro') finalExp = (3.14 * (v1 * v1)) * v2;

                let f4Parsed = parseFloat(s.f4Res.replace(',','.'));
                if (Math.abs(f4Parsed - finalExp) < 0.05) finalizeCalc();
            } else {
                // CONE e ESFERA -> A Fase 4 é o cálculo do Numerador!
                let numExp = 0;
                if (shape === 'Cone') numExp = (3.14 * (v1 * v1)) * v2;
                else if (shape === 'Esfera') numExp = 4 * 3.14 * (v1 * v1 * v1);

                let f4Parsed = parseFloat(s.f4Res.replace(',','.'));
                if (Math.abs(f4Parsed - numExp) < 0.05) {
                    s.phase = 5;
                    s.f5Res = s.f5Res || '';
                    s.activePart = 'f5Res';
                }
            }
        } else if (s.phase === 5) {
            // Fase Exclusiva Cone/Esfera: Divisão por 3
            let v1 = parseFloat(s.v1.replace(',','.'));
            let v2 = parseFloat(s.v2.replace(',','.'));
            let finalExp = 0;
            if (shape === 'Cone') finalExp = ((3.14 * (v1 * v1)) * v2) / 3;
            else if (shape === 'Esfera') finalExp = (4/3) * 3.14 * (v1 * v1 * v1);

            let f5Parsed = parseFloat(s.f5Res.replace(',','.'));
            if (Math.abs(f5Parsed - finalExp) < 0.05) finalizeCalc();
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        let navParts = ['shape', 'v1', 'unit'];
        if (shape === 'Paralelepípedo') navParts = ['shape', 'v1', 'v2', 'v3', 'unit'];
        else if (shape === 'Cilindro' || shape === 'Cone') navParts = ['shape', 'v1', 'v2', 'unit'];
        
        if (['Tab', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            let idx = navParts.indexOf(s.activePart);
            s.activePart = navParts[(idx + 1) % navParts.length];
            updateCalcOverlay(); return;
        }
        if (['ArrowUp'].includes(e.key)) {
            e.preventDefault();
            let idx = navParts.indexOf(s.activePart);
            s.activePart = navParts[(idx - 1 + navParts.length) % navParts.length];
            updateCalcOverlay(); return;
        }

        if (s.activePart === 'shape') {
            if (e.key === 'ArrowRight') { e.preventDefault(); s.shapeIdx = (s.shapeIdx + 1) % s.shapes.length; }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); s.shapeIdx = (s.shapeIdx - 1 + s.shapes.length) % s.shapes.length; }
        } else if (s.activePart === 'unit') {
            if (e.key === 'ArrowRight') { e.preventDefault(); s.unitIdx = (s.unitIdx + 1) % s.units.length; }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); s.unitIdx = (s.unitIdx - 1 + s.units.length) % s.units.length; }
        } else {
            let val = s[s.activePart] || '';
            if (/^[0-9]$/.test(e.key)) { e.preventDefault(); if (val.length < 5) val += e.key; }
            else if (e.key === ',' || e.key === '.') { e.preventDefault(); if (!val.includes(',')) val += ','; }
            else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
            s[s.activePart] = val;
        }
    } else if (s.phase === 2) {
        if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            if (shape === 'Esfera') { s.activePart = 'f2_1'; }
            else if (shape === 'Cilindro' || shape === 'Cone') {
                if (s.activePart === 'f2_1') s.activePart = 'f2_2'; else s.activePart = 'f2_1';
            } else {
                if (s.activePart === 'f2_1') s.activePart = 'f2_2';
                else if (s.activePart === 'f2_2') s.activePart = 'f2_3';
                else s.activePart = 'f2_1';
            }
            updateCalcOverlay(); return;
        }
        if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            if (shape === 'Esfera') { s.activePart = 'f2_1'; }
            else if (shape === 'Cilindro' || shape === 'Cone') {
                if (s.activePart === 'f2_1') s.activePart = 'f2_2'; else s.activePart = 'f2_1';
            } else {
                if (s.activePart === 'f2_1') s.activePart = 'f2_3';
                else if (s.activePart === 'f2_3') s.activePart = 'f2_2';
                else s.activePart = 'f2_1';
            }
            updateCalcOverlay(); return;
        }
        let val = s[s.activePart] || '';
        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); if (val.length < 5) val += e.key; }
        else if (e.key === ',' || e.key === '.') { e.preventDefault(); if (!val.includes(',')) val += ','; }
        else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
        s[s.activePart] = val;
    } else if (s.phase >= 3) {
        let val = s[s.activePart] || '';
        if (/^[0-9]$/.test(e.key)) { e.preventDefault(); if (val.length < 8) val += e.key; }
        else if (e.key === ',' || e.key === '.') { e.preventDefault(); if (!val.includes(',')) val += ','; }
        else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
        s[s.activePart] = val;
    }
    updateCalcOverlay();
}

function renderVolumeOverlay() {
    const s = activeCalcState;
    const shape = s.shapes[s.shapeIdx];
    const unit = s.units[s.unitIdx];
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 380px;">`;

    const getBox = (part, val, isCorrect = null, label = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase >= 3 && part.startsWith('f2')) border = 'transparent';
        if (s.phase >= 4 && part.startsWith('f3')) border = 'transparent';
        if (s.phase >= 5 && part.startsWith('f4')) border = 'transparent';

        return `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">
            ${label ? `<div style="font-size: 12px; color: #6B7280; margin-bottom: 2px; font-weight: 500;">${label}</div>` : ''}
            <div onclick="clickVolumePart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 50px; height: 38px; padding: 0 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Cálculo de Volume</div>`;
        
        let isShapeActive = s.activePart === 'shape';
        html += `<div style="display: flex; align-items: center; gap: 10px; margin-bottom: 5px;">`;
        html += `<div style="font-size: 16px; color: #9CA3AF;">&larr;</div>`;
        html += `<div onclick="clickVolumePart('shape', event)" style="padding: 5px 15px; border-radius: 6px; border: 2px solid ${isShapeActive ? '#4F46E5' : '#D1D5DB'}; background: ${isShapeActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 18px; font-weight: 600; color: var(--pencil-color); cursor: pointer; width: 160px; text-align: center;">${shape}</div>`;
        html += `<div style="font-size: 16px; color: #9CA3AF;">&rarr;</div>`;
        html += `</div>`;

        html += `<div style="display: flex; gap: 15px; align-items: flex-end; margin-bottom: 5px;">`;
        if (shape === 'Cubo') {
            html += getBox('v1', s.v1, null, 'Aresta (a)');
        } else if (shape === 'Paralelepípedo') {
            html += getBox('v1', s.v1, null, 'Medida a');
            html += getBox('v2', s.v2, null, 'Medida b');
            html += getBox('v3', s.v3, null, 'Medida c');
        } else if (shape === 'Cilindro' || shape === 'Cone') {
            html += getBox('v1', s.v1, null, 'Raio (r)');
            html += getBox('v2', s.v2, null, 'Altura (h)');
        } else if (shape === 'Esfera') {
            html += getBox('v1', s.v1, null, 'Raio (r)');
        }
        html += `</div>`;

        let isUnitActive = s.activePart === 'unit';
        html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 5px;">`;
        html += `<div style="font-size: 16px; color: #9CA3AF;">&larr;</div>`;
        html += `<div onclick="clickVolumePart('unit', event)" style="padding: 5px 15px; border-radius: 6px; border: 2px solid ${isUnitActive ? '#4F46E5' : '#D1D5DB'}; background: ${isUnitActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 18px; font-weight: 600; color: var(--pencil-color); cursor: pointer; min-width: 60px; text-align: center;">${unit}</div>`;
        html += `<div style="font-size: 16px; color: #9CA3AF;">&rarr;</div>`;
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:10px; text-align:center;">(Configure as medidas e pressione Enter)</div>`;

    } else {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Volume do ${shape}</div>`;
        
        html += `<div style="margin: 10px 0; display: flex; justify-content: center; position: relative;">`;
        let svg = `<svg width="180" height="120" style="overflow:visible;" viewBox="0 0 100 100">`;
        const strokeCol = 'currentColor';
        const fLight = 'rgba(79, 70, 229, 0.1)';
        const fMid = 'rgba(79, 70, 229, 0.2)';
        const fDark = 'rgba(79, 70, 229, 0.3)';

        if (shape === 'Cubo') {
            svg += `<polygon points="50,15 85,30 50,45 15,30" fill="${fLight}" stroke="${strokeCol}" stroke-width="2" stroke-linejoin="round"/>`;
            svg += `<polygon points="15,30 50,45 50,85 15,70" fill="${fMid}" stroke="${strokeCol}" stroke-width="2" stroke-linejoin="round"/>`;
            svg += `<polygon points="50,45 85,30 85,70 50,85" fill="${fDark}" stroke="${strokeCol}" stroke-width="2" stroke-linejoin="round"/>`;
            svg += `<text x="25" y="25" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10">${s.v1}</text>`;
            svg += `<text x="28" y="94" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10">${s.v1}</text>`;
            svg += `<text x="75" y="85" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10">${s.v1}</text>`;
        } else if (shape === 'Paralelepípedo') {
            svg += `<polygon points="50,20 90,35 60,50 20,35" fill="${fLight}" stroke="${strokeCol}" stroke-width="2" stroke-linejoin="round"/>`;
            svg += `<polygon points="20,35 60,50 60,85 20,70" fill="${fMid}" stroke="${strokeCol}" stroke-width="2" stroke-linejoin="round"/>`;
            svg += `<polygon points="60,50 90,35 90,70 60,85" fill="${fDark}" stroke="${strokeCol}" stroke-width="2" stroke-linejoin="round"/>`;
            svg += `<text x="30" y="30" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10">${s.v2}</text>`;
            svg += `<text x="35" y="94" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10">${s.v1}</text>`;
            svg += `<text x="80" y="85" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10">${s.v3}</text>`;
        } else if (shape === 'Cilindro') {
            svg += `<path d="M20,75 A30,12 0 0,1 80,75" fill="none" stroke="${strokeCol}" stroke-width="2" stroke-dasharray="4,4"/>`;
            svg += `<path d="M20,25 L20,75 A30,12 0 0,0 80,75 L80,25 Z" fill="${fMid}" stroke="${strokeCol}" stroke-width="2"/>`;
            svg += `<ellipse cx="50" cy="25" rx="30" ry="12" fill="${fLight}" stroke="${strokeCol}" stroke-width="2"/>`;
            svg += `<line x1="50" y1="75" x2="80" y2="75" stroke="${strokeCol}" stroke-width="1" stroke-dasharray="2,2"/>`;
            svg += `<text x="60" y="72" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10">${s.v1}</text>`;
            svg += `<text x="85" y="55" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10">${s.v2}</text>`;
        } else if (shape === 'Esfera') {
            svg += `<circle cx="50" cy="50" r="35" fill="${fMid}" stroke="${strokeCol}" stroke-width="2"/>`;
            svg += `<path d="M15,50 A35,12 0 0,1 85,50" fill="none" stroke="${strokeCol}" stroke-width="1.5" stroke-dasharray="4,4"/>`;
            svg += `<path d="M15,50 A35,12 0 0,0 85,50" fill="none" stroke="${strokeCol}" stroke-width="1.5"/>`;
            svg += `<line x1="50" y1="50" x2="85" y2="50" stroke="${strokeCol}" stroke-width="1.5" stroke-dasharray="2,2"/>`;
            svg += `<text x="65" y="47" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10">${s.v1}</text>`;
        } else if (shape === 'Cone') {
            svg += `<path d="M20,80 A30,12 0 0,1 80,80" fill="none" stroke="${strokeCol}" stroke-width="2" stroke-dasharray="4,4"/>`;
            svg += `<path d="M20,80 A30,12 0 0,0 80,80 L50,15 Z" fill="${fMid}" stroke="${strokeCol}" stroke-width="2" stroke-linejoin="round"/>`;
            svg += `<line x1="50" y1="80" x2="80" y2="80" stroke="${strokeCol}" stroke-width="1" stroke-dasharray="2,2"/>`;
            svg += `<line x1="50" y1="15" x2="50" y2="80" stroke="${strokeCol}" stroke-width="1" stroke-dasharray="2,2"/>`;
            svg += `<text x="60" y="77" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10">${s.v1}</text>`;
            svg += `<text x="40" y="55" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10">${s.v2}</text>`;
        }
        svg += `</svg>`;
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">`;
        html += svg;
        html += `</div>`;
        html += `</div>`;

        let isV1Ok = s.f2_1 !== '' ? s.f2_1 === s.v1 : null;
        let isV2Ok = s.f2_2 !== '' ? (shape === 'Cubo' ? s.f2_2 === s.v1 : s.f2_2 === s.v2) : null;
        let isV3Ok = s.f2_3 !== '' ? (shape === 'Cubo' ? s.f2_3 === s.v1 : s.f2_3 === s.v3) : null;

        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">`;
        
        // Fase 2: Substituição na Fórmula
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">`;
        html += `<div style="display: flex; align-items: center; gap: 5px;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">V =</div>`;
        
        if (shape === 'Cubo' || shape === 'Paralelepípedo') {
            html += getBox('f2_1', s.f2_1, isV1Ok);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">×</div>`;
            html += getBox('f2_2', s.f2_2, isV2Ok);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">×</div>`;
            html += getBox('f2_3', s.f2_3, isV3Ok);
        } else if (shape === 'Cilindro' || shape === 'Cone') {
            if (shape === 'Cone') {
                html += `<div style="display: flex; flex-direction: column; align-items: center; line-height: 1.1; font-size: 18px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;"><div>1</div><div style="width: 100%; height: 2px; background-color: var(--pencil-color); margin: 2px 0;"></div><div>3</div></div>`;
                html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); margin-right: 5px;">×</div>`;
            }
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">3,14 ×</div>`;
            html += getBox('f2_1', s.f2_1, isV1Ok);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">² ×</div>`;
            html += getBox('f2_2', s.f2_2, isV2Ok);
        } else if (shape === 'Esfera') {
            html += `<div style="display: flex; flex-direction: column; align-items: center; line-height: 1.1; font-size: 18px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;"><div>4</div><div style="width: 100%; height: 2px; background-color: var(--pencil-color); margin: 2px 0;"></div><div>3</div></div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); margin-right: 5px;">×</div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">3,14 ×</div>`;
            html += getBox('f2_1', s.f2_1, isV1Ok);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">³</div>`;
        }
        html += `</div>`;

        // Fase 3: Cálculo Intermédio
        if (s.phase >= 3) {
            let num1 = parseFloat(s.v1.replace(',','.'));
            let num2 = parseFloat(s.v2.replace(',','.'));
            let num3 = parseFloat(s.v3.replace(',','.'));
            
            let partialExp = 0, finalExp = 0, numExp = 0;
            if (shape === 'Cubo') { partialExp = num1 * num1; finalExp = num1 * num1 * num1; }
            else if (shape === 'Paralelepípedo') { partialExp = num1 * num2; finalExp = num1 * num2 * num3; }
            else if (shape === 'Esfera') { partialExp = num1 * num1 * num1; numExp = 4 * 3.14 * partialExp; finalExp = numExp / 3; }
            else if (shape === 'Cilindro') { partialExp = 3.14 * (num1 * num1); finalExp = partialExp * num2; }
            else if (shape === 'Cone') { partialExp = 3.14 * (num1 * num1); numExp = partialExp * num2; finalExp = numExp / 3; }

            let isRes3Ok = s.f3Res !== '' ? Math.abs(parseFloat(s.f3Res.replace(',','.')) - partialExp) < 0.05 : null;

            // FASE 3 (Cálculos Horizontais Isolados numa Linha)
            html += `<div style="display: flex; align-items: center; gap: 5px;">`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">V =</div>`;
            
            if (shape === 'Cubo' || shape === 'Paralelepípedo') {
                html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">`;
                html += `<div style="position: absolute; top: -10px; width: 100%; height: 8px; border-bottom: 2px solid #9CA3AF; border-left: 2px solid #9CA3AF; border-right: 2px solid #9CA3AF; border-radius: 0 0 4px 4px;"></div>`;
                html += `<div style="position: absolute; top: -2px; width: 2px; height: 6px; background-color: #9CA3AF;"></div>`;
                html += getBox('f3Res', s.f3Res, isRes3Ok);
                html += `</div>`;
                html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">×</div>`;
                let alturaStr = shape === 'Cubo' ? s.v1 : s.v3;
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); padding: 0 10px;">${alturaStr}</div>`;
            } else if (shape === 'Cilindro') {
                html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">`;
                html += `<div style="position: absolute; top: -10px; width: 100%; height: 8px; border-bottom: 2px solid #9CA3AF; border-left: 2px solid #9CA3AF; border-right: 2px solid #9CA3AF; border-radius: 0 0 4px 4px;"></div>`;
                html += `<div style="position: absolute; top: -2px; width: 2px; height: 6px; background-color: #9CA3AF;"></div>`;
                html += getBox('f3Res', s.f3Res, isRes3Ok);
                html += `</div>`;
                html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">×</div>`;
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); padding: 0 10px;">${s.v2}</div>`;
            } else if (shape === 'Cone') {
                html += `<div style="display: flex; flex-direction: column; align-items: center; line-height: 1.1; font-size: 18px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;"><div>1</div><div style="width: 100%; height: 2px; background-color: var(--pencil-color); margin: 2px 0;"></div><div>3</div></div>`;
                html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); margin-right: 5px;">×</div>`;
                html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">`;
                html += `<div style="display: flex; align-items: center;">`;
                html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">`;
                html += `<div style="position: absolute; top: -10px; width: 100%; height: 8px; border-bottom: 2px solid #9CA3AF; border-left: 2px solid #9CA3AF; border-right: 2px solid #9CA3AF; border-radius: 0 0 4px 4px;"></div>`;
                html += `<div style="position: absolute; top: -2px; width: 2px; height: 6px; background-color: #9CA3AF;"></div>`;
                html += getBox('f3Res', s.f3Res, isRes3Ok);
                html += `</div>`;
                html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">×</div>`;
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); padding: 0 10px;">${s.v2}</div>`;
                html += `</div>`;
                if (s.phase >= 4) {
                    html += `<div style="position: absolute; bottom: -8px; width: 100%; height: 8px; border-bottom: 2px solid #9CA3AF; border-left: 2px solid #9CA3AF; border-right: 2px solid #9CA3AF; border-radius: 0 0 4px 4px;"></div>`;
                    html += `<div style="position: absolute; bottom: -14px; width: 2px; height: 6px; background-color: #9CA3AF;"></div>`;
                }
                html += `</div>`;
            } else if (shape === 'Esfera') {
                html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">`;
                html += `<div style="display: flex; align-items: center;">`;
                html += `<div style="display: flex; flex-direction: column; align-items: center; line-height: 1.1; font-size: 18px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;"><div>4</div><div style="width: 100%; height: 2px; background-color: var(--pencil-color); margin: 2px 0;"></div><div>3</div></div>`;
                html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); margin-right: 5px;">×</div>`;
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">3,14 ×</div>`;
                html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">`;
                html += `<div style="position: absolute; top: -10px; width: 100%; height: 8px; border-bottom: 2px solid #9CA3AF; border-left: 2px solid #9CA3AF; border-right: 2px solid #9CA3AF; border-radius: 0 0 4px 4px;"></div>`;
                html += `<div style="position: absolute; top: -2px; width: 2px; height: 6px; background-color: #9CA3AF;"></div>`;
                html += getBox('f3Res', s.f3Res, isRes3Ok);
                html += `</div>`;
                html += `</div>`;
                if (s.phase >= 4) {
                    html += `<div style="position: absolute; bottom: -8px; width: 100%; height: 8px; border-bottom: 2px solid #9CA3AF; border-left: 2px solid #9CA3AF; border-right: 2px solid #9CA3AF; border-radius: 0 0 4px 4px;"></div>`;
                    html += `<div style="position: absolute; bottom: -14px; width: 2px; height: 6px; background-color: #9CA3AF;"></div>`;
                }
                html += `</div>`;
            }
            html += `</div>`; // FECHA A LINHA DA FASE 3

            // FASE 4 (Nova linha vertical)
            if (s.phase >= 4) {
                if (shape === 'Cubo' || shape === 'Paralelepípedo' || shape === 'Cilindro') {
                    let isRes4Ok = s.f4Res !== '' ? Math.abs(parseFloat(s.f4Res.replace(',','.')) - finalExp) < 0.05 : null;

                    html += `<div style="display: flex; align-items: baseline; gap: 5px;">`;
                    html += `<div style="font-size: 26px; font-weight: bold; color: #4F46E5;">V =</div>`;
                    html += getBox('f4Res', s.f4Res, isRes4Ok);
                    if (s.phase === 4 && isRes4Ok) html += `<div style="font-size: 20px; font-weight: bold; color: #10B981;">${unit}³</div>`;
                    html += `</div>`;
                } else {
                    let isRes4Ok = s.f4Res !== '' ? Math.abs(parseFloat(s.f4Res.replace(',','.')) - numExp) < 0.05 : null;
                    
                    html += `<div style="display: flex; align-items: center; gap: 5px;">`;
                    html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">V =</div>`;
                    html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
                    html += getBox('f4Res', s.f4Res, isRes4Ok);
                    html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
                    html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">3</div>`;
                    html += `</div></div>`;
                }
            }
            
            // FASE 5 (Nova linha vertical, apenas Cone/Esfera)
            if (s.phase >= 5 && (shape === 'Cone' || shape === 'Esfera')) {
                let isRes5Ok = s.f5Res !== '' ? Math.abs(parseFloat(s.f5Res.replace(',','.')) - finalExp) < 0.05 : null;

                html += `<div style="display: flex; align-items: baseline; gap: 5px;">`;
                html += `<div style="font-size: 26px; font-weight: bold; color: #4F46E5;">V =</div>`;
                html += getBox('f5Res', s.f5Res, isRes5Ok);
                if (s.phase === 5 && isRes5Ok) html += `<div style="font-size: 20px; font-weight: bold; color: #10B981;">${unit}³</div>`;
                html += `</div>`;
            }
        }
        html += `</div>`;

        // Dicas Contextuais
        if (s.phase === 2) {
            let formula = shape === 'Cubo' ? 'V = a × a × a' : (shape === 'Paralelepípedo' ? 'V = a × b × c' : (shape === 'Cilindro' ? 'V = π × r² × h' : (shape === 'Esfera' ? 'V = 4/3 × π × r³' : 'V = 1/3 × π × r² × h')));
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">Substitua as letras da fórmula (${formula}) e pressione Enter</div>`;
        } else if (s.phase === 3 && (shape === 'Cubo' || shape === 'Paralelepípedo')) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Calcule primeiro a Área da Base multiplicando os dois primeiros valores)</div>`;
        } else if (s.phase === 3 && (shape === 'Cilindro' || shape === 'Cone')) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Calcule primeiro a Área da Base: 3,14 × r²)</div>`;
        } else if (s.phase === 3 && shape === 'Esfera') {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Calcule primeiro a potência do raio: r³)</div>`;
        } else if (s.phase === 4 && (shape === 'Cubo' || shape === 'Paralelepípedo' || shape === 'Cilindro')) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Calcule o Volume Final e pressione Enter)</div>`;
        } else if (s.phase === 4 && (shape === 'Cone' || shape === 'Esfera')) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Multiplique os valores de cima para encontrar o numerador. Pressione Enter)</div>`;
        } else if (s.phase === 5) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Divida por 3 para obter o Volume Final. Pressione Enter)</div>`;
        }
    }
    html += `</div>`;
    s.el.innerHTML = html;

    // Carimbo Final
    let isComplete = false;
    if (s.phase === 4 && ['Cubo', 'Paralelepípedo', 'Cilindro'].includes(shape)) {
        let f4Parsed = parseFloat(s.f4Res.replace(',','.'));
        let finalExpCheck = 0;
        let v1 = parseFloat(s.v1.replace(',','.'));
        let v2 = parseFloat(s.v2.replace(',','.'));
        let v3 = parseFloat(s.v3.replace(',','.'));
        if (shape === 'Cubo') finalExpCheck = v1 * v1 * v1;
        else if (shape === 'Paralelepípedo') finalExpCheck = v1 * v2 * v3;
        else if (shape === 'Cilindro') finalExpCheck = (3.14 * (v1 * v1)) * v2;
        if (Math.abs(f4Parsed - finalExpCheck) < 0.05) isComplete = true;
    } else if (s.phase === 5 && ['Cone', 'Esfera'].includes(shape)) {
        let f5Parsed = parseFloat(s.f5Res.replace(',','.'));
        let finalExpCheck = 0;
        let v1 = parseFloat(s.v1.replace(',','.'));
        let v2 = parseFloat(s.v2.replace(',','.'));
        if (shape === 'Cone') finalExpCheck = ((3.14 * (v1 * v1)) * v2) / 3;
        else if (shape === 'Esfera') finalExpCheck = (4/3) * 3.14 * (v1 * v1 * v1);
        if (Math.abs(f5Parsed - finalExpCheck) < 0.05) isComplete = true;
    }

    if (isComplete) {
        s.el.style.border = 'none';
        s.el.style.background = 'transparent';
        s.el.style.boxShadow = 'none';
        s.el.style.padding = '0';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

// =========================================
// TEMPO E TEMPERATURA (6º ANO)
// =========================================
window.clickTempoTempPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'tempo-temp') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

function handleTempoTempKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            s.mode = s.menuIdx === 0 ? 'tempo' : 'temp';
            s.phase = 2;
            s.activePart = s.mode === 'tempo' ? 'tVal' : 'tempMax';
        }
        else if (s.mode === 'tempo') {
            if (s.phase === 2 && s.tVal !== '') {
                s.phase = 3;
                s.activePart = 'tRes';
            } else if (s.phase === 3) {
                let from = s.uFromIdx;
                let to = s.uToIdx;
                let val = parseFloat(s.tVal.replace(',', '.'));
                let exp = val;
                
                if (from < to) {
                    exp *= Math.pow(60, to - from);
                } else if (from > to) {
                    exp /= Math.pow(60, from - to);
                }
                
                exp = parseFloat(exp.toFixed(5));
                let expStr = exp.toString().replace('.', ',');
                
                if (s.tRes !== '' && s.tRes === expStr) {
                    finalizeCalc();
                }
            }
        }
        else if (s.mode === 'temp') {
            if (s.phase === 2 && s.tempMax !== '' && s.tempMin !== '' && s.tempMax !== '-' && s.tempMin !== '-') {
                s.phase = 3;
                s.activePart = 'amp';
            } else if (s.phase === 3) {
                let max = parseInt(s.tempMax);
                let min = parseInt(s.tempMin);
                let expAmp = max - min;
                
                if (s.amp !== '' && parseInt(s.amp) === expAmp) {
                    finalizeCalc();
                }
            }
        }
        updateCalcOverlay();
        return;
    }

    // Navegação Geral
    if (s.phase === 1) {
        if (['ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault(); s.menuIdx = 1;
        } else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault(); s.menuIdx = 0;
        }
        updateCalcOverlay();
        return;
    }
    
    // Modo TEMPO
    if (s.mode === 'tempo') {
        if (s.phase === 2) {
            if (['Tab', 'ArrowDown'].includes(e.key)) {
                e.preventDefault();
                const parts = ['tVal', 'uFrom', 'uTo'];
                s.activePart = parts[(parts.indexOf(s.activePart) + 1) % 3];
            } else if (['ArrowUp'].includes(e.key)) {
                e.preventDefault();
                const parts = ['tVal', 'uFrom', 'uTo'];
                s.activePart = parts[(parts.indexOf(s.activePart) - 1 + 3) % 3];
            } else if (s.activePart === 'uFrom') {
                if (e.key === 'ArrowRight') { e.preventDefault(); s.uFromIdx = (s.uFromIdx + 1) % 3; }
                if (e.key === 'ArrowLeft') { e.preventDefault(); s.uFromIdx = (s.uFromIdx + 2) % 3; }
            } else if (s.activePart === 'uTo') {
                if (e.key === 'ArrowRight') { e.preventDefault(); s.uToIdx = (s.uToIdx + 1) % 3; }
                if (e.key === 'ArrowLeft') { e.preventDefault(); s.uToIdx = (s.uToIdx + 2) % 3; }
            } else if (s.activePart === 'tVal') {
                let val = s.tVal;
                if (/^[0-9]$/.test(e.key)) { e.preventDefault(); if (val.length < 5) val += e.key; }
                else if (e.key === ',' || e.key === '.') { e.preventDefault(); if (!val.includes(',')) val += ','; }
                else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
                s.tVal = val;
            }
        } else if (s.phase === 3) {
            let val = s.tRes;
            if (/^[0-9]$/.test(e.key)) { e.preventDefault(); if (val.length < 8) val += e.key; }
            else if (e.key === ',' || e.key === '.') { e.preventDefault(); if (!val.includes(',')) val += ','; }
            else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
            s.tRes = val;
        }
    } 
    // Modo TEMPERATURA
    else if (s.mode === 'temp') {
        if (s.phase === 2) {
            if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
                e.preventDefault();
                s.activePart = s.activePart === 'tempMax' ? 'tempMin' : 'tempMax';
            } else {
                let val = s[s.activePart];
                if (/^[0-9]$/.test(e.key)) { e.preventDefault(); if (val.length < 4) val += e.key; }
                else if (e.key === '-') { e.preventDefault(); if (!val.includes('-')) val = '-' + val; }
                else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
                s[s.activePart] = val;
            }
        } else if (s.phase === 3) {
            let val = s.amp;
            if (/^[0-9]$/.test(e.key)) { e.preventDefault(); if (val.length < 4) val += e.key; }
            else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
            s.amp = val;
        }
    }
    updateCalcOverlay();
}

function renderTempoTempOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 320px;">`;

    const getBox = (part, val, isCorrect = null, label = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase === 3 && part !== 'tRes' && part !== 'amp') border = 'transparent';

        return `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">
            ${label ? `<div style="font-size: 12px; color: #6B7280; font-weight: 500; margin-bottom: 4px;">${label}</div>` : ''}
            <div onclick="clickTempoTempPart('${part}', event)" style="display: flex; justify-content: center; min-width: 50px; padding: 2px 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Laboratório do Tempo & Temperatura</div>`;
        html += `<div style="display: flex; gap: 15px; margin-top: 5px;">`;
        
        let m1Act = s.menuIdx === 0;
        let m2Act = s.menuIdx === 1;
        html += `<div style="padding: 10px 20px; border-radius: 8px; border: 2px solid ${m1Act ? '#4F46E5' : '#D1D5DB'}; background: ${m1Act ? '#4F46E5' : 'transparent'}; color: ${m1Act ? 'white' : 'var(--pencil-color)'}; font-weight: 600; font-size: 14px; text-align: center;">Tempo<br>(Base 60)</div>`;
        html += `<div style="padding: 10px 20px; border-radius: 8px; border: 2px solid ${m2Act ? '#4F46E5' : '#D1D5DB'}; background: ${m2Act ? '#4F46E5' : 'transparent'}; color: ${m2Act ? 'white' : 'var(--pencil-color)'}; font-weight: 600; font-size: 14px; text-align: center;">Temperatura<br>(Termómetro)</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:15px;">(Use as setas para escolher e pressione Enter)</div>`;
    
    } else if (s.mode === 'tempo') {
        // --- MODO TEMPO ---
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Conversão de Tempo (Base 60)</div>`;
        
        if (s.phase === 2) {
            html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 15px;">`;
            html += getBox('tVal', s.tVal, null, 'Valor');
            
            let isUFromAct = s.activePart === 'uFrom';
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            html += `<div style="font-size: 12px; color: #6B7280; margin-bottom: 4px;">De:</div>`;
            html += `<div onclick="clickTempoTempPart('uFrom', event)" style="padding: 4px 10px; border-radius: 6px; border: 2px solid ${isUFromAct ? '#4F46E5' : '#D1D5DB'}; background: ${isUFromAct ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 20px; font-weight: bold; color: var(--pencil-color); cursor: pointer; min-width: 50px; text-align: center;">${s.tUnits[s.uFromIdx]}</div>`;
            html += `</div>`;
            
            html += `<div style="font-size: 20px; color: #9CA3AF; margin-top: 20px;">&rarr;</div>`;
            
            let isUToAct = s.activePart === 'uTo';
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            html += `<div style="font-size: 12px; color: #6B7280; margin-bottom: 4px;">Para:</div>`;
            html += `<div onclick="clickTempoTempPart('uTo', event)" style="padding: 4px 10px; border-radius: 6px; border: 2px solid ${isUToAct ? '#4F46E5' : '#D1D5DB'}; background: ${isUToAct ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 20px; font-weight: bold; color: var(--pencil-color); cursor: pointer; min-width: 50px; text-align: center;">${s.tUnits[s.uToIdx]}</div>`;
            html += `</div>`;
            html += `</div>`;
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align: center;">(Configure a conversão desejada e pressione Enter)</div>`;
        } else {
            let from = s.uFromIdx;
            let to = s.uToIdx;
            let val = parseFloat(s.tVal.replace(',', '.'));
            let exp = val;
            let opSymbol = '';
            let factor = 1;
            
            if (from < to) {
                factor = Math.pow(60, to - from);
                exp *= factor;
                opSymbol = '&times;';
            } else if (from > to) {
                factor = Math.pow(60, from - to);
                exp /= factor;
                opSymbol = '&divide;';
            }
            
            exp = parseFloat(exp.toFixed(5));
            let expStr = exp.toString().replace('.', ',');
            let isCorr = s.tRes !== '' ? s.tRes === expStr : null;

            html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 20px;">`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.tVal} <span style="font-size: 18px; color:#6B7280;">${s.tUnits[from]}</span></div>`;
            
            if (from !== to) {
                html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(79, 70, 229, 0.1); padding: 5px 15px; border-radius: 20px; border: 1px dashed #4F46E5; margin: 0 5px;">`;
                html += `<div style="font-size: 20px; font-weight: bold; color: #4F46E5;">${opSymbol} ${factor}</div>`;
                html += `</div>`;
            }
            
            html += `<div style="font-size: 26px; font-weight: bold; color: #4F46E5;">=</div>`;
            html += `<div style="display: flex; align-items: baseline; gap: 5px;">`;
            html += getBox('tRes', s.tRes, isCorr);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.tUnits[to]}</div>`;
            html += `</div>`;
            html += `</div>`;
            
            if (isCorr === true) {
                html += `<div style="font-size:13px; color:#10B981; font-weight:600; margin-top:15px;">Correto! Pressione Enter para carimbar.</div>`;
            } else {
                html += `<div style="font-size:12px; color:#6B7280; margin-top:15px;">(Resolva a operação na base 60. Pressione Enter)</div>`;
            }
        }
    } else {
        // --- MODO TEMPERATURA ---
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Amplitude Térmica</div>`;
        
        if (s.phase === 2) {
            html += `<div style="display: flex; align-items: center; gap: 20px; margin-top: 15px;">`;
            html += getBox('tempMax', s.tempMax, null, 'Temp. Máxima (ºC)');
            html += getBox('tempMin', s.tempMin, null, 'Temp. Mínima (ºC)');
            html += `</div>`;
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align: center;">(Pode usar números negativos ex: -5. Pressione Enter)</div>`;
        } else {
            let max = parseInt(s.tempMax);
            let min = parseInt(s.tempMin);
            let expAmp = max - min;
            let isCorr = s.amp !== '' ? parseInt(s.amp) === expAmp : null;

            html += `<div style="display: flex; align-items: center; gap: 30px; margin-top: 10px;">`;
            
            // Desenho do Termómetro Interativo
            html += `<div style="position: relative; width: 60px; height: 180px; display: flex; justify-content: center; align-items: center;">`;
            
            // Encontra limites dinâmicos para a escala
            let topScale = Math.max(max, 10);
            let botScale = Math.min(min, -10);
            let range = topScale - botScale;
            // Fator de px por grau
            let factor = 120 / range; 
            
            let yZero = 20 + (topScale * factor);
            let yMax = 20 + ((topScale - max) * factor);
            let yMin = 20 + ((topScale - min) * factor);

            let svg = `<svg width="100" height="180" style="overflow:visible;">`;
            // Tubo
            svg += `<rect x="25" y="10" width="10" height="140" rx="5" fill="#F3F4F6" stroke="var(--pencil-color)" stroke-width="2"/>`;
            svg += `<circle cx="30" cy="155" r="15" fill="#EF4444" stroke="var(--pencil-color)" stroke-width="2"/>`;
            
            // Liquido Vermelho
            svg += `<rect x="27" y="${yMax}" width="6" height="${155 - yMax}" fill="#EF4444" />`;
            
            // Marca de Zero (Gelo)
            svg += `<line x1="15" y1="${yZero}" x2="45" y2="${yZero}" stroke="#9CA3AF" stroke-width="2" stroke-dasharray="2,2"/>`;
            svg += `<text x="50" y="${yZero + 4}" font-family="'Poppins', sans-serif" font-size="10" font-weight="600" fill="#9CA3AF">0ºC</text>`;
            
            // Marca Max
            svg += `<line x1="20" y1="${yMax}" x2="40" y2="${yMax}" stroke="#111827" stroke-width="2"/>`;
            svg += `<text x="50" y="${yMax + 4}" font-family="'Poppins', sans-serif" font-size="12" font-weight="bold" fill="#EF4444">${max}ºC</text>`;
            
            // Marca Min
            svg += `<line x1="20" y1="${yMin}" x2="40" y2="${yMin}" stroke="#111827" stroke-width="2"/>`;
            svg += `<text x="50" y="${yMin + 4}" font-family="'Poppins', sans-serif" font-size="12" font-weight="bold" fill="#3B82F6">${min}ºC</text>`;
            
            // Bracket de Amplitude
            svg += `<path d="M -5,${yMax} L -15,${yMax} L -15,${yMin} L -5,${yMin}" fill="none" stroke="#4F46E5" stroke-width="2"/>`;
            
            svg += `</svg>`;
            html += svg;
            html += `</div>`;

            // Conta
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            html += `<div style="font-size: 14px; font-weight: 600; color: #6B7280; margin-bottom: 5px;">Cálculo da Amplitude</div>`;
            html += `<div style="display: flex; align-items: center; gap: 8px;">`;
            html += `<div style="font-size: 26px; font-weight: bold; color: #EF4444;">${max}</div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">-</div>`;
            
            let minDisplay = min < 0 ? `(${min})` : min;
            html += `<div style="font-size: 26px; font-weight: bold; color: #3B82F6;">${minDisplay}</div>`;
            
            html += `<div style="font-size: 26px; font-weight: bold; color: #4F46E5;">=</div>`;
            html += `<div style="display: flex; align-items: baseline; gap: 5px;">`;
            html += getBox('amp', s.amp, isCorr);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">ºC</div>`;
            html += `</div>`;
            html += `</div>`;
            
            if (isCorr === true) {
                html += `<div style="font-size:13px; color:#10B981; font-weight:600; margin-top:15px;">Correto! Pressione Enter para carimbar.</div>`;
            } else {
                html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Qual é a distância total entre a máxima e a mínima?)</div>`;
            }
            html += `</div>`;
            html += `</div>`;
        }
    }

    html += `</div>`;
    s.el.innerHTML = html;

    // Carimbo Final
    if ((s.mode === 'tempo' && s.phase === 3 && s.tRes !== '' && parseFloat(s.tRes.replace(',','.')) === parseFloat((s.uFromIdx < s.uToIdx ? parseFloat(s.tVal.replace(',','.')) * Math.pow(60, s.uToIdx - s.uFromIdx) : parseFloat(s.tVal.replace(',','.')) / Math.pow(60, s.uFromIdx - s.uToIdx)).toFixed(5))) || 
        (s.mode === 'temp' && s.phase === 3 && s.amp !== '' && parseInt(s.amp) === parseInt(s.tempMax) - parseInt(s.tempMin))) {
        s.el.style.border = 'none';
        s.el.style.background = 'transparent';
        s.el.style.boxShadow = 'none';
        s.el.style.padding = '0';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

// =========================================
// MASSA / CAPACIDADE: CONVERSÃO DE UNIDADES (A VÍRGULA SALTITANTE)
// =========================================
window.clickMassaPart = function(part, event) {
    if (activeCalcState && (activeCalcState.operator === 'massa-conversao' || activeCalcState.operator === 'capacidade-conversao') && activeCalcState.phase === 1) {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        updateCalcOverlay();
    }
};

function moveCommaRight(s) {
    let chars = s.currentStr.split('');
    let cIdx = chars.indexOf(',');
    // Se a vírgula está no fim, cria um zero para poder saltar
    if (cIdx === chars.length - 1) chars.push('0');
    // Troca a vírgula com o algarismo à direita
    let temp = chars[cIdx + 1];
    chars[cIdx + 1] = ',';
    chars[cIdx] = temp;
    
    // Limpeza inteligente de zeros (Esquerda e Direita)
    let newStr = chars.join('');
    let parts = newStr.split(',');
    parts[0] = parts[0].replace(/^0+/, ''); // Remove zeros vazios à esquerda
    if (parts[0] === '') parts[0] = '0';    // Mantém pelo menos um zero (ex: 0,5)
    if (parts[1]) parts[1] = parts[1].replace(/0{4,}$/, '000'); // Trava de no máximo 3 zeros na cauda
    s.currentStr = parts.join(',');
}

function moveCommaLeft(s) {
    let chars = s.currentStr.split('');
    let cIdx = chars.indexOf(',');
    // Se a vírgula está colada à esquerda, cria um zero
    if (cIdx === 0) { chars.unshift('0'); cIdx++; }
    // Troca a vírgula com o algarismo à esquerda
    let temp = chars[cIdx - 1];
    chars[cIdx - 1] = ',';
    chars[cIdx] = temp;
    // Se após a troca a vírgula ficou na ponta extrema, injeta '0'
    if (chars[0] === ',') chars.unshift('0');
    
    // Limpeza inteligente de zeros (Esquerda e Direita)
    let newStr = chars.join('');
    let parts = newStr.split(',');
    parts[0] = parts[0].replace(/^0+/, ''); // Remove zeros vazios à esquerda
    if (parts[0] === '') parts[0] = '0';
    if (parts[1]) parts[1] = parts[1].replace(/0{4,}$/, '000'); // Trava de no máximo 3 zeros na cauda
    s.currentStr = parts.join(',');
}

function handleMassaConversaoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal.length > 0) {
            s.phase = 2;
            let str = s.baseVal;
            // Prepara o número inteiro injetando a vírgula no fim para permitir o salto
            if (!str.includes(',')) str += ','; 
            s.currentStr = str;
            s.expectedJumps = s.uToIdx - s.uFromIdx; // Ex: kg(0) para g(3) = 3 saltos para a direita
            s.currentJumps = 0;
        } else if (s.phase === 2) {
            if (s.currentJumps === s.expectedJumps) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        if (['Tab', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            const parts = ['baseVal', 'uFrom', 'uTo'];
            s.activePart = parts[(parts.indexOf(s.activePart) + 1) % 3];
            updateCalcOverlay(); return;
        }
        if (['ArrowUp'].includes(e.key)) {
            e.preventDefault();
            const parts = ['baseVal', 'uFrom', 'uTo'];
            s.activePart = parts[(parts.indexOf(s.activePart) - 1 + 3) % 3];
            updateCalcOverlay(); return;
        }

        if (s.activePart === 'uFrom') {
            if (e.key === 'ArrowRight') { e.preventDefault(); s.uFromIdx = (s.uFromIdx + 1) % s.units.length; }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); s.uFromIdx = (s.uFromIdx - 1 + s.units.length) % s.units.length; }
        } else if (s.activePart === 'uTo') {
            if (e.key === 'ArrowRight') { e.preventDefault(); s.uToIdx = (s.uToIdx + 1) % s.units.length; }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); s.uToIdx = (s.uToIdx - 1 + s.units.length) % s.units.length; }
        } else if (s.activePart === 'baseVal') {
            let val = s.baseVal;
            if (/^[0-9]$/.test(e.key)) { e.preventDefault(); if (val.length < 8) val += e.key; }
            else if (e.key === ',' || e.key === '.') { e.preventDefault(); if (!val.includes(',')) val += ','; }
            else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); }
            s.baseVal = val;
        }
        updateCalcOverlay();
    } else if (s.phase === 2) {
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            moveCommaRight(s);
            s.currentJumps++;
            updateCalcOverlay();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            moveCommaLeft(s);
            s.currentJumps--;
            updateCalcOverlay();
        }
    }
}

function renderMassaConversaoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 15px; min-width: 400px; outline: none;">`;

    const getBox = (part, val, label = '') => {
        let active = s.activePart === part;
        return `<div style="display: flex; flex-direction: column; align-items: center;">
            ${label ? `<div style="font-size: 12px; color: #6B7280; font-weight: 500; margin-bottom: 4px;">${label}</div>` : ''}
            <div onclick="clickMassaPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 42px; padding: 0 10px; border-radius: 6px; border: 2px solid ${active ? '#4F46E5' : '#D1D5DB'}; background: ${active ? 'rgba(79, 70, 229, 0.08)' : 'transparent'}; font-size: 22px; font-weight: bold; color: var(--pencil-color); cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">${s.title}</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px; margin-top: 10px;">`;
        html += getBox('baseVal', s.baseVal, 'Valor');
        html += `<div style="font-size: 20px; color: #9CA3AF; margin-top: 18px;">em</div>`;
        html += getBox('uFrom', s.units[s.uFromIdx], 'Unid. Origem');
        html += `<div style="font-size: 20px; color: #9CA3AF; margin-top: 18px;">&rarr;</div>`;
        html += getBox('uTo', s.units[s.uToIdx], 'Unid. Destino');
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:10px; text-align: center;">(Utilize as setas para escolher as unidades. Pressione Enter)</div>`;
    } else {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom: 5px;">A Vírgula Saltitante</div>`;
        
        // Renderização da Escala Métrica Inteligente com Indicadores Multiplicadores
        html += `<div style="display: flex; gap: 2px; margin-bottom: 15px; align-items: center;">`;
        s.units.forEach((u, i) => {
            let isFrom = i === s.uFromIdx;
            let isTo = i === s.uToIdx;
            // Destaca a casa onde a vírgula se encontra virtualmente neste exato momento
            let isCurrentPos = i === (s.uFromIdx + s.currentJumps); 
            
            let bg = isCurrentPos ? '#4F46E5' : (isFrom || isTo ? 'rgba(79,70,229,0.1)' : 'transparent');
            let col = isCurrentPos ? 'white' : (isFrom || isTo ? '#4F46E5' : '#9CA3AF');
            let border = isCurrentPos ? '#4F46E5' : ((isFrom || isTo) ? '#4F46E5' : '#E5E7EB');
            
            html += `<div style="padding: 5px 10px; border: 2px solid ${border}; border-radius: 6px; background: ${bg}; color: ${col}; font-weight: 600; font-size: 14px; transition: all 0.3s;">${u}</div>`;
            
            // Injeta as setas de x10 e ÷10 entre cada unidade
            if (i < s.units.length - 1) {
                html += `<div style="display: flex; flex-direction: column; align-items: center; font-size: 9px; color: #9CA3AF; font-weight: 600; line-height: 1.1; margin: 0 4px;">
                            <div>&times;10&rarr;</div>
                            <div>&larr;&divide;10</div>
                         </div>`;
            }
        });
        html += `</div>`;

        // Renderização do Número Gigante com a vírgula deslocável
        let isCorrect = s.currentJumps === s.expectedJumps;
        let numColor = s.phase === 3 ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : 'var(--pencil-color)');

        html += `<div style="display: flex; align-items: baseline; gap: 10px;">`;
        if (s.phase === 3) {
            html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color); opacity: 0.6;">${s.baseVal} ${s.units[s.uFromIdx]} = </div>`;
        }

        html += `<div style="display: flex; justify-content: center; background: rgba(0,0,0,0.03); padding: 10px 20px; border-radius: 12px; border: 1px dashed #D1D5DB;">`;
        
        // Fase 3: Limpa e formata o resultado para carimbar
        if (s.phase === 3) {
            let cleanStr = s.currentStr;
            if (cleanStr.endsWith(',')) cleanStr = cleanStr.slice(0, -1);
            while (cleanStr.length > 1 && cleanStr.startsWith('0') && cleanStr[1] !== ',') {
                cleanStr = cleanStr.substring(1);
            }
            // Aplica a formatação de milhares
            cleanStr = formatNumberWithDots(cleanStr);
            
            html += `<div class="math-digit" style="font-size: 45px; font-weight: bold; color: ${numColor}; width: auto; letter-spacing: 2px;">${cleanStr} <span style="font-size: 30px;">${s.units[s.uToIdx]}</span></div>`;
        } else {
            // Fase 2: Letras separadas e vírgula vermelha (com Injeção Visual de Pontos de Milhar)
            let intPart = s.currentStr.split(',')[0] || '';
            let decPart = s.currentStr.split(',')[1] || '';
            
            let visualChars = [];
            let len = intPart.length;
            
            // Constrói array visual da parte inteira com pontos injetados
            for(let i = 0; i < len; i++) {
                visualChars.push({ char: intPart[i], type: 'digit' });
                let remaining = len - 1 - i;
                // Se faltarem grupos de 3 dígitos para chegar à vírgula, injeta um ponto
                if (remaining > 0 && remaining % 3 === 0) {
                    visualChars.push({ char: '.', type: 'dot' });
                }
            }
            
            // Adiciona a vírgula e a parte decimal
            visualChars.push({ char: ',', type: 'comma' });
            for(let i = 0; i < decPart.length; i++) {
                visualChars.push({ char: decPart[i], type: 'digit' });
            }

            // Renderiza o HTML respeitando o mapa visual
            visualChars.forEach(v => {
                if (v.type === 'dot') {
                    html += `<div class="math-digit" style="font-size: 45px; font-weight: bold; color: ${numColor}; width: auto; margin: 0 -5px;">.</div>`;
                } else if (v.type === 'comma') {
                    html += `<div class="math-digit" style="font-size: 45px; font-weight: bold; color: #EF4444; width: auto; min-width: 25px;">,</div>`;
                } else {
                    html += `<div class="math-digit" style="font-size: 45px; font-weight: bold; color: ${numColor}; width: auto; min-width: 25px;">${v.char}</div>`;
                }
            });
        }
        html += `</div>`;
        html += `</div>`;

        if (s.phase === 2) {
            if (isCorrect) {
                html += `<div style="font-size:13px; color:#10B981; margin-top:5px; font-weight: 600;">Conversão Concluída! Pressione Enter</div>`;
            } else {
                html += `<div style="font-size:13px; color:#6B7280; margin-top:5px;">(Use as Setas &larr; &rarr; para fazer a vírgula saltar pelas casas)</div>`;
            }
        }
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 3) {
        s.el.style.border = 'none';
        s.el.style.background = 'transparent';
        s.el.style.boxShadow = 'none';
        s.el.style.padding = '0';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

function handlePerimetroKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            let valid = s.sides.every(side => side.val.trim() !== '');
            if (valid) {
                // Expandir as instâncias dos lados conforme a figura
                s.sideInstances = [];
                if (s.shapeIdx === 0) { // Quadrado
                    s.sideInstances = [s.sides[0], s.sides[0], s.sides[0], s.sides[0]];
                } else if (s.shapeIdx === 1) { // Retângulo
                    s.sideInstances = [s.sides[0], s.sides[1], s.sides[0], s.sides[1]];
                } else if (s.shapeIdx === 2) { // Triângulo
                    s.sideInstances = [s.sides[0], s.sides[1], s.sides[2]];
                }
                
                // Calcular conversões esperadas nos bastidores
                s.expectedConvs = s.sideInstances.map(side => {
                    let v = parseFloat(side.val.replace(',', '.'));
                    let factor = s.unitFactors[side.uIdx] / s.unitFactors[s.targetUnitIdx];
                    let res = v * factor;
                    return parseFloat(res.toFixed(5)).toString().replace('.', ',');
                });

                // Se alguma unidade for diferente da unidade alvo, ativa a Fase 2 (Conversão). 
                // Se estiver tudo igual, salta para a Fase 3 (Soma).
                let needsConversion = s.sideInstances.some(side => side.uIdx !== s.targetUnitIdx);
                
                if (needsConversion) {
                    s.phase = 2;
                    s.convAns = s.sideInstances.map(() => '');
                    s.activePart = 'conv-0';
                } else {
                    s.phase = 3;
                    s.sumAns = s.sideInstances.map(() => '');
                    s.activePart = 'sum-0';
                }
            }
        } else if (s.phase === 2) {
            let allCorrect = s.convAns.every((ans, i) => ans === s.expectedConvs[i]);
            if (allCorrect) {
                s.phase = 3;
                s.sumAns = s.sideInstances.map(() => '');
                s.activePart = 'sum-0';
            }
        } else if (s.phase === 3) {
            // A ordem em que o aluno soma não importa, desde que todos os lados estejam lá
            let sortedExpected = [...s.expectedConvs].sort();
            let sortedUser = [...s.sumAns].sort();
            let flexibleCorrect = sortedExpected.every((val, i) => val === sortedUser[i]);

            if (flexibleCorrect) {
                s.phase = 4;
                s.activePart = 'res';
            }
        } else if (s.phase === 4) {
            let expectedTotal = s.expectedConvs.reduce((acc, val) => acc + parseFloat(val.replace(',','.')), 0);
            let expectedTotalStr = parseFloat(expectedTotal.toFixed(5)).toString().replace('.', ',');
            if (s.finalAns === expectedTotalStr) {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        
        if (s.phase === 1) {
            // Lógica para alternar opções da Fase 1 com setas
            if (s.activePart === 'shape' || s.activePart === 'targetUnit' || s.activePart.endsWith('-unit')) {
                if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                    if (s.activePart === 'shape') {
                        s.shapeIdx = (s.shapeIdx + 1) % s.shapes.length;
                        let reqSides = s.shapeIdx === 0 ? 1 : (s.shapeIdx === 1 ? 2 : 3);
                        while (s.sides.length < reqSides) s.sides.push({val: '', uIdx: s.targetUnitIdx});
                        while (s.sides.length > reqSides) s.sides.pop();
                    } else if (s.activePart === 'targetUnit') {
                        s.targetUnitIdx = (s.targetUnitIdx + 1) % s.units.length;
                    } else {
                        let parts = s.activePart.split('-');
                        let sIdx = parseInt(parts[1]);
                        s.sides[sIdx].uIdx = (s.sides[sIdx].uIdx + 1) % s.units.length;
                    }
                    updateCalcOverlay();
                    return;
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                    if (s.activePart === 'shape') {
                        s.shapeIdx = (s.shapeIdx - 1 + s.shapes.length) % s.shapes.length;
                        let reqSides = s.shapeIdx === 0 ? 1 : (s.shapeIdx === 1 ? 2 : 3);
                        while (s.sides.length < reqSides) s.sides.push({val: '', uIdx: s.targetUnitIdx});
                        while (s.sides.length > reqSides) s.sides.pop();
                    } else if (s.activePart === 'targetUnit') {
                        s.targetUnitIdx = (s.targetUnitIdx - 1 + s.units.length) % s.units.length;
                    } else {
                        let parts = s.activePart.split('-');
                        let sIdx = parseInt(parts[1]);
                        s.sides[sIdx].uIdx = (s.sides[sIdx].uIdx - 1 + s.units.length) % s.units.length;
                    }
                    updateCalcOverlay();
                    return;
                }
            }

            // Navegação Tab
            let fields = ['shape', 'targetUnit'];
            s.sides.forEach((_, i) => { fields.push(`s-${i}-val`, `s-${i}-unit`); });
            
            let idx = fields.indexOf(s.activePart);
            if (e.key === 'Tab') {
                if (e.shiftKey) s.activePart = fields[(idx - 1 + fields.length) % fields.length];
                else s.activePart = fields[(idx + 1) % fields.length];
            } else if (['ArrowRight', 'ArrowDown'].includes(e.key) && s.activePart.endsWith('-val')) {
                s.activePart = fields[(idx + 1) % fields.length];
            }
        } 
        else if (s.phase === 2) {
            let fields = s.convAns.map((_, i) => `conv-${i}`);
            let idx = fields.indexOf(s.activePart);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        }
        else if (s.phase === 3) {
            let fields = s.sumAns.map((_, i) => `sum-${i}`);
            let idx = fields.indexOf(s.activePart);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        }
        
        updateCalcOverlay();
        return;
    }

    let parts = s.activePart.split('-');
    let val = '';
    
    if (s.phase === 1 && parts[2] === 'val') val = s.sides[parseInt(parts[1])].val;
    else if (s.phase === 2) val = s.convAns[parseInt(parts[1])];
    else if (s.phase === 3) val = s.sumAns[parseInt(parts[1])];
    else if (s.phase === 4) val = s.finalAns;

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 6) val += e.key;
    } else if (e.key === ',' || e.key === '.') {
        e.preventDefault();
        if (!val.includes(',')) val += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    if (s.phase === 1 && parts[2] === 'val') s.sides[parseInt(parts[1])].val = val;
    else if (s.phase === 2) s.convAns[parseInt(parts[1])] = val;
    else if (s.phase === 3) s.sumAns[parseInt(parts[1])] = val;
    else if (s.phase === 4) s.finalAns = val;

    updateCalcOverlay();
}

function renderPerimetroOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 400px;">`;

    const getBox = (part, val, isCorrect = null, label = null) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        
        let labelHtml = label ? `<div style="position: absolute; top: -18px; font-size: 12px; color: #6B7280; font-weight: 600; white-space: nowrap;">${label}</div>` : '';

        return `<div onclick="clickPerimetroPart('${part}', event)" style="position: relative; display: flex; justify-content: center; min-width: 50px; padding: 2px 5px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 20px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
            ${labelHtml}
            ${val === '' ? '&nbsp;' : val}
        </div>`;
    };

    const getToggleBox = (part, val) => {
        let active = s.activePart === part;
        return `<div onclick="clickPerimetroPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; padding: 4px 10px; border-radius: 6px; border: 2px solid ${active ? '#4F46E5' : '#D1D5DB'}; background: ${active ? '#EEF2FF' : 'transparent'}; font-size: 14px; font-weight: 600; color: ${active ? '#4F46E5' : 'var(--pencil-color)'}; cursor: pointer;">
            ${active ? '<span style="color:#9CA3AF; margin-right:5px;">&larr;</span>' : ''}
            ${val}
            ${active ? '<span style="color:#9CA3AF; margin-left:5px;">&rarr;</span>' : ''}
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Configurar Figura e Unidades</div>`;
        
        html += `<div style="display: flex; flex-direction: column; gap: 15px; align-items: center; width: 100%;">`;
        
        // Seletor de Figura
        html += `<div style="display: flex; align-items: center; justify-content: space-between; width: 100%; max-width: 300px;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Figura:</div>`;
        html += getToggleBox('shape', s.shapes[s.shapeIdx]);
        html += `</div>`;

        // Seletor de Unidade Alvo
        html += `<div style="display: flex; align-items: center; justify-content: space-between; width: 100%; max-width: 300px;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Unidade Final:</div>`;
        html += getToggleBox('targetUnit', s.units[s.targetUnitIdx]);
        html += `</div>`;

        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 5px 0;"></div>`;
        
        // Lados
        s.sides.forEach((side, i) => {
            let label = s.shapeIdx === 0 ? 'Lado' : (s.shapeIdx === 1 ? (i===0 ? 'Base' : 'Altura') : `Lado ${i+1}`);
            html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 10px;">`;
            html += getBox(`s-${i}-val`, side.val, null, label);
            html += getToggleBox(`s-${i}-unit`, s.units[side.uIdx]);
            html += `</div>`;
        });
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align:center;">(Use setas &larr;&rarr; nos botões. Digite os valores nas caixas. Tab navega. Enter confirma.)</div>`;
    } 
    else {
        // Mapa visual do polígono
        html += `<div style="display:flex; justify-content:center; align-items:center; margin-bottom: 10px;">`;
        let svg = `<svg width="150" height="100" viewBox="0 0 150 100" style="overflow:visible;">`;
        let stroke = 'currentColor';
        let fill = 'rgba(79, 70, 229, 0.1)';
        
        const getDisplayStr = (idx) => {
            if (s.phase === 2) return s.sideInstances[idx].val + ' ' + s.units[s.sideInstances[idx].uIdx];
            return s.expectedConvs[idx] + ' ' + s.units[s.targetUnitIdx];
        };

        const getVal = (idx) => {
            if (!s.expectedConvs || !s.expectedConvs[idx]) return 10;
            let v = parseFloat(s.expectedConvs[idx].replace(',', '.'));
            return (isNaN(v) || v <= 0) ? 10 : v;
        };

        if (s.shapeIdx === 0) { // Quadrado
            let w = 60, h = 60;
            let x = 75 - w/2, y = 50 - h/2;
            svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
            svg += `<text x="75" y="${y - 8}" font-family="'Poppins', sans-serif" font-size="12" font-weight="600" fill="${stroke}" text-anchor="middle">${getDisplayStr(0)}</text>`;
            svg += `<text x="75" y="${y + h + 16}" font-family="'Poppins', sans-serif" font-size="12" font-weight="600" fill="${stroke}" text-anchor="middle">${getDisplayStr(2)}</text>`;
            svg += `<text x="${x - 8}" y="55" font-family="'Poppins', sans-serif" font-size="12" font-weight="600" fill="${stroke}" text-anchor="end">${getDisplayStr(3)}</text>`;
            svg += `<text x="${x + w + 8}" y="55" font-family="'Poppins', sans-serif" font-size="12" font-weight="600" fill="${stroke}" text-anchor="start">${getDisplayStr(1)}</text>`;
            
        } else if (s.shapeIdx === 1) { // Retângulo
            let base = getVal(0);
            let alt = getVal(1);
            let scale = Math.min(100 / base, 60 / alt);
            let w = base * scale;
            let h = alt * scale;
            if (w < 15) w = 15;
            if (h < 15) h = 15;
            let x = 75 - w/2, y = 50 - h/2;

            svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
            svg += `<text x="75" y="${y - 8}" font-family="'Poppins', sans-serif" font-size="12" font-weight="600" fill="${stroke}" text-anchor="middle">${getDisplayStr(0)}</text>`;
            svg += `<text x="75" y="${y + h + 16}" font-family="'Poppins', sans-serif" font-size="12" font-weight="600" fill="${stroke}" text-anchor="middle">${getDisplayStr(2)}</text>`;
            svg += `<text x="${x - 8}" y="55" font-family="'Poppins', sans-serif" font-size="12" font-weight="600" fill="${stroke}" text-anchor="end">${getDisplayStr(3)}</text>`;
            svg += `<text x="${x + w + 8}" y="55" font-family="'Poppins', sans-serif" font-size="12" font-weight="600" fill="${stroke}" text-anchor="start">${getDisplayStr(1)}</text>`;
            
        } else { // Triângulo
            let a = getVal(0); // Lado Esquerdo
            let b = getVal(1); // Lado Direito
            let c = getVal(2); // Base

            // Condição de Existência: Se os lados não formarem um triângulo real, usa valores fixos de segurança
            if (a + b <= c || a + c <= b || b + c <= a) {
                a = 10; b = 10; c = 10;
            }

            let tx = (c*c + a*a - b*b) / (2*c);
            let ty = Math.sqrt(Math.max(0, a*a - tx*tx));

            let drawW = Math.max(1, Math.max(0, c, tx) - Math.min(0, c, tx));
            let drawH = Math.max(1, ty);

            let scale = Math.min(100 / drawW, 60 / drawH);
            
            let sc = c * scale;
            let sx = tx * scale;
            let sy = ty * scale;

            let sMinX = Math.min(0, sc, sx);
            let actW = Math.max(0, sc, sx) - sMinX;

            let offsetX = 75 - (sMinX + actW/2);
            let offsetY = 50 + sy/2;

            let pt1 = `${offsetX},${offsetY}`; 
            let pt2 = `${offsetX + sc},${offsetY}`; 
            let pt3 = `${offsetX + sx},${offsetY - sy}`;

            svg += `<polygon points="${pt1} ${pt3} ${pt2}" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`;
            svg += `<text x="${offsetX + sx/2 - 6}" y="${offsetY - sy/2 - 4}" font-family="'Poppins', sans-serif" font-size="12" font-weight="600" fill="${stroke}" text-anchor="end">${getDisplayStr(0)}</text>`;
            svg += `<text x="${offsetX + (sc+sx)/2 + 6}" y="${offsetY - sy/2 - 4}" font-family="'Poppins', sans-serif" font-size="12" font-weight="600" fill="${stroke}" text-anchor="start">${getDisplayStr(1)}</text>`;
            svg += `<text x="${offsetX + sc/2}" y="${offsetY + 16}" font-family="'Poppins', sans-serif" font-size="12" font-weight="600" fill="${stroke}" text-anchor="middle">${getDisplayStr(2)}</text>`;
        }

        svg += `</svg></div>`;
        html += svg;

        if (s.phase === 2) {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:15px;">Converta tudo para ${s.units[s.targetUnitIdx]}</div>`;
            html += `<div style="display: flex; flex-direction: column; gap: 10px;">`;
            
            s.sideInstances.forEach((side, i) => {
                let eConv = s.expectedConvs[i];
                let uConv = s.convAns[i];
                let isCorr = uConv !== '' ? uConv === eConv : null;
                
                html += `<div style="display: flex; align-items: center; gap: 10px;">`;
                html += `<div style="font-size: 18px; font-weight: bold; color: var(--pencil-color); width: 80px; text-align: right;">${side.val} ${s.units[side.uIdx]}</div>`;
                html += `<div style="font-size: 18px; color: #9CA3AF;">=</div>`;
                html += getBox(`conv-${i}`, uConv, isCorr);
                html += `<div style="font-size: 18px; font-weight: bold; color: var(--pencil-color);">${s.units[s.targetUnitIdx]}</div>`;
                html += `</div>`;
            });
            html += `</div>`;
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align:center;">(Converta cada lado e pressione Enter)</div>`;
        }
        else if (s.phase === 3) {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:15px;">Fórmula do Perímetro</div>`;
            html += `<div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: center;">`;
            html += `<div style="font-size: 24px; font-weight: bold; color: #4F46E5;">P =</div>`;
            
            let sortedExpected = [...s.expectedConvs].sort();
            let sortedUser = [...s.sumAns].sort();

            s.sideInstances.forEach((side, i) => {
                let uAns = s.sumAns[i];
                
                // Validação inteligente: Fica verde se o valor digitado existir nos lados (independente da ordem)
                let isCorr = null;
                if (uAns !== '') {
                    let foundIdx = sortedExpected.indexOf(uAns);
                    if (foundIdx !== -1) {
                        isCorr = true;
                        sortedExpected.splice(foundIdx, 1);
                    } else {
                        isCorr = false;
                    }
                }
                
                html += getBox(`sum-${i}`, uAns, isCorr);
                if (i < s.sideInstances.length - 1) {
                    html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">+</div>`;
                }
            });
            html += `</div>`;
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align:center;">(Preencha a soma com as medidas em ${s.units[s.targetUnitIdx]}. Pressione Enter)</div>`;
        }
        else if (s.phase >= 4) {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:15px;">Soma Final</div>`;
            html += `<div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: center; opacity: 0.7;">`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">P =</div>`;
            s.sumAns.forEach((ans, i) => {
                html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${ans}</div>`;
                if (i < s.sumAns.length - 1) html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">+</div>`;
            });
            html += `</div>`;
            
            html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 15px;">`;
            html += `<div style="font-size: 28px; font-weight: bold; color: #4F46E5;">P =</div>`;
            
            let expectedTotal = s.expectedConvs.reduce((acc, val) => acc + parseFloat(val.replace(',','.')), 0);
            let expectedTotalStr = parseFloat(expectedTotal.toFixed(5)).toString().replace('.', ',');
            let isCorr = s.finalAns !== '' ? s.finalAns === expectedTotalStr : null;
            
            html += getBox('res', s.finalAns, isCorr);
            html += `<div style="font-size: 24px; font-weight: bold; color: #4F46E5;">${s.units[s.targetUnitIdx]}</div>`;
            html += `</div>`;

            if (s.phase === 4) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align:center;">(Calcule a soma final e pressione Enter)</div>`;
            else html += `<div style="font-size:13px; color:#10B981; margin-top:15px; font-weight:600; text-align:center;">(Perímetro calculado! Pressione Enter para carimbar)</div>`;
        }
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 5) {
        s.el.style.border = 'none';
        s.el.style.background = 'transparent';
        s.el.style.boxShadow = 'none';
        s.el.style.padding = '0';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.background = 'var(--tool-bg)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

