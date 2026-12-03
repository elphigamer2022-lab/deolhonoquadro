/*! © 2026 De Olho no Quadro — Samuel da Silva Correia. Todos os direitos reservados. Software proprietário protegido pelas Leis nº 9.610/98 e nº 9.609/98. Proibida a cópia, redistribuição, engenharia reversa ou criação de obras derivadas sem autorização expressa. Contato: deolhonoquadro@gmail.com */
// =========================================
// MÓDULO MATEMÁTICO: 7º ANO
// =========================================
console.log("Módulo 7º Ano carregado com sucesso.");

// Controlo de rato isolado
window.clickSeq7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'sequencias-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

// Lógica de Teclado
function handleSeq7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '') {
            // Processa a sequência introduzida pelo professor
            let nums = s.baseVal.split(',').map(n => parseInt(n.trim(), 10)).filter(n => !isNaN(n));
            
            if (nums.length >= 3) {
                s.parsedSeq = nums;
                let diff = nums[1] - nums[0];
                let isPA = nums.every((v, i) => i === 0 || v - nums[i-1] === diff);
                
                let ratio = nums[0] !== 0 ? nums[1] / nums[0] : 0;
                let isPG = nums[0] !== 0 && nums.every((v, i) => i === 0 || v === nums[i-1] * ratio);

                if (isPA) {
                    s.expectedPattern = diff >= 0 ? '+' + diff : diff.toString();
                } else if (isPG) {
                    s.expectedPattern = 'x' + ratio;
                }

                if (s.expectedPattern !== '') {
                    s.phase = 2;
                    s.patternAns = new Array(nums.length - 1).fill('');
                    s.activePart = 'pat-0';
                }
            }
        } 
        else if (s.phase === 2) {
            // Valida se o aluno acertou o salto/regra da sequência em todas as caixas
            let allCorrect = s.patternAns.every(ans => ans === s.expectedPattern);
            if (allCorrect) {
                s.phase = 3;
                let lastNum = s.parsedSeq[s.parsedSeq.length - 1];
                let isPA = s.expectedPattern.startsWith('+') || s.expectedPattern.startsWith('-');
                let step = parseInt(s.expectedPattern.replace('x', ''));
                
                // Calcula os próximos 3 termos para a Fase 3
                s.expectedNext = [];
                for (let i = 0; i < 3; i++) {
                    if (isPA) lastNum += step;
                    else lastNum *= step; // PG
                    s.expectedNext.push(lastNum.toString());
                }
                s.activePart = 'next-0';
            }
        } 
        else if (s.phase === 3) {
            // Valida se os 3 próximos termos estão corretos
            let allCorrect = s.nextAns.every((ans, i) => ans === s.expectedNext[i]);
            if (allCorrect) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        updateCalcOverlay();
        return;
    }

    // Navegação (Setas e Tab)
    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let prefix = s.phase === 2 ? 'pat' : (s.phase === 3 ? 'next' : null);
        if (prefix) {
            let max = s.phase === 2 ? s.patternAns.length : 3;
            let currentIdx = parseInt(s.activePart.split('-')[1] || 0);
            
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = `${prefix}-${(currentIdx + 1) % max}`;
            } else {
                s.activePart = `${prefix}-${(currentIdx - 1 + max) % max}`;
            }
            updateCalcOverlay();
        }
        return;
    }

    // Digitação e Validação de Caracteres
    let val = '';
    if (s.phase === 1) val = s.baseVal;
    else if (s.phase === 2) val = s.patternAns[parseInt(s.activePart.split('-')[1])];
    else if (s.phase === 3) val = s.nextAns[parseInt(s.activePart.split('-')[1])];

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault(); val += e.key;
    } else if (s.phase === 1 && (e.key === ',' || e.key === ' ' || e.key === '-')) {
        e.preventDefault(); val += e.key;
    } else if (s.phase === 2 && ['+', '-', 'x', 'X', '*'].includes(e.key)) {
        e.preventDefault(); 
        if (e.key === '*') val += 'x';
        else val += e.key.toLowerCase();
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault(); val = val.slice(0, -1);
    } else {
        return;
    }

    // Guarda o valor no estado correto
    if (s.phase === 1) s.baseVal = val;
    else if (s.phase === 2) s.patternAns[parseInt(s.activePart.split('-')[1])] = val;
    else if (s.phase === 3) s.nextAns[parseInt(s.activePart.split('-')[1])] = val;
    
    updateCalcOverlay();
}

// Renderização Visual
function renderSeq7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 400px;">`;

    const getBox = (part, val, isCorrect, hint) => {
        let active = s.activePart === part && s.phase < 4;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        
        if (s.phase === 4) border = 'transparent'; // Esconde bordas ao carimbar

        return `<div onclick="clickSeq7AnoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; min-width: 40px; padding: 2px 6px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 20px; font-weight: bold; color: ${col}; cursor: pointer;">
            ${hint ? `<div style="position:absolute; top:-18px; font-size:11px; color:#9CA3AF; white-space:nowrap;">${hint}</div>` : ''}
            ${val === '' ? '&nbsp;' : val}
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Criar Sequência Numérica</div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: center; width: 100%;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280; margin-bottom: 5px;">Digite pelo menos 3 números:</div>`;
        
        let active = s.activePart === 'baseVal';
        html += `<div onclick="clickSeq7AnoPart('baseVal', event)" style="display: flex; justify-content: center; min-width: 250px; padding: 5px 10px; border-radius: 8px; border: 2px solid ${active ? '#4F46E5' : '#D1D5DB'}; background: ${active ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 24px; font-weight: bold; color: var(--pencil-color); cursor: pointer; letter-spacing: 2px;">`;
        html += s.baseVal === '' ? '&nbsp;' : s.baseVal;
        html += `</div></div>`;
        
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Ex: 2, 4, 6, 8. Funciona para PA e PG. Pressione Enter)</div>`;
    } 
    else {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:20px;">Descubra o Padrão</div>`;
        
        html += `<div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap; justify-content: center;">`;
        
        // Renderiza os números com arcos entre eles
        for (let i = 0; i < s.parsedSeq.length; i++) {
            html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); margin-top: 25px;">${s.parsedSeq[i]}</div>`;
            
            if (i < s.parsedSeq.length - 1) {
                let ans = s.patternAns[i];
                let isCorr = ans !== '' ? ans === s.expectedPattern : null;
                if (s.phase >= 3) isCorr = true; // Força a verde na fase 3
                
                let svgCol = isCorr === null ? '#9CA3AF' : (isCorr ? '#10B981' : '#EF4444');
                
                html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">`;
                html += `<svg width="46" height="30" style="overflow:visible; position: absolute; top: -10px;">
                    <path d="M 0,25 Q 23,-5 46,25" fill="none" stroke="${svgCol}" stroke-width="2" />
                    <polygon points="46,25 40,20 49,18" fill="${svgCol}" />
                </svg>`;
                html += `<div style="margin-top: 30px;">`;
                html += getBox(`pat-${i}`, s.phase >= 3 ? s.expectedPattern : ans, isCorr);
                html += `</div></div>`;
            }
        }
        
        // Fase 3 e 4: Prever o futuro
        if (s.phase >= 3) {
            html += `<div style="font-size: 32px; font-weight: bold; color: #9CA3AF; margin-top: 25px; margin-left: 10px; margin-right: 10px;">...</div>`;
            
            for (let i = 0; i < 3; i++) {
                let ans = s.nextAns[i];
                let exp = s.expectedNext[i];
                let isCorr = ans !== '' ? ans === exp : null;
                
                html += `<div style="margin-top: 25px;">`;
                html += getBox(`next-${i}`, ans, isCorr);
                html += `</div>`;
            }
        }
        
        html += `</div>`; // Fim da flexbox da sequência

        // Mensagens de Rodapé
        if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:25px; text-align: center;">(Digite a regra usando +, -, ou x. Ex: +3 ou x2. Pressione Enter)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:13px; color:#4F46E5; font-weight:600; margin-top:25px; text-align: center;">Padrão Descoberto! Agora preencha os próximos 3 termos.</div>`;
        }
    }

    html += `</div>`;
    s.el.innerHTML = html;

    // Remove as bordas da caixa global quando a aula for selada no quadro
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
// DIVISORES (MÉTODO DA GRELHA - 7º ANO)
// =========================================
window.clickDivisores7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'divisores-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function buildDivisorsGrid7Ano(num) {
    let n = num;
    let primes = [];
    let lefts = [n];
    let d = 2;
    
    while (n > 1) {
        while (n % d === 0) { primes.push(d); n /= d; lefts.push(n); }
        d++; if (d * d > n && n > 1) { primes.push(n); lefts.push(1); break; }
    }
    
    let rights = [];
    let currentDivs = [1];
    let lastPrime = -1;
    let lastAdded = [];

    for (let i = 0; i < primes.length; i++) {
        let p = primes[i];
        let newAdded = [];
        let sourceList = (p === lastPrime) ? lastAdded : currentDivs;
        
        for (let val of sourceList) {
            newAdded.push(val * p);
        }
        rights.push(newAdded);
        currentDivs = currentDivs.concat(newAdded);
        lastPrime = p;
        lastAdded = newAdded;
    }

    let allDivisors = currentDivs.sort((a, b) => a - b);

    activeCalcState.grid = {
        lefts: lefts, primes: primes, rights: rights, allDivisors: allDivisors,
        userMid: new Array(primes.length).fill(''),
        userLeft: new Array(primes.length + 1).fill(''),
        userRights: rights.map(row => new Array(row.length).fill(''))
    };
}

function handleDivisores7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '') {
            let num = parseInt(s.baseVal, 10);
            if (num > 0) {
                if (num === 1) {
                    s.phase = 4;
                    buildDivisorsGrid7Ano(1); 
                    setTimeout(() => finalizeCalc(), 100);
                } else {
                    s.phase = 2;
                    buildDivisorsGrid7Ano(num);
                    s.activePart = 'mid-0';
                }
            }
        } else if (s.phase === 2 || s.phase === 3) {
            let parts = s.activePart.split('-');
            let col = parts[0], rIdx = parseInt(parts[1]), cIdx = parseInt(parts[2] || '0');
            const g = s.grid;
            
            let isCorrect = false;
            if (col === 'mid') isCorrect = g.userMid[rIdx] === g.primes[rIdx].toString();
            else if (col === 'left') isCorrect = g.userLeft[rIdx] === g.lefts[rIdx].toString();
            else if (col === 'right') isCorrect = g.userRights[rIdx][cIdx] === g.rights[rIdx][cIdx].toString();

            if (isCorrect) {
                if (s.phase === 2) {
                    if (col === 'mid') s.activePart = `left-${rIdx + 1}`; 
                    else if (col === 'left') {
                        if (rIdx < g.primes.length) s.activePart = `mid-${rIdx}`;
                        else {
                            s.phase = 3;
                            s.activePart = 'right-0-0';
                        }
                    }
                } else if (s.phase === 3) {
                    if (col === 'right') {
                        if (cIdx + 1 < g.rights[rIdx].length) s.activePart = `right-${rIdx}-${cIdx + 1}`;
                        else if (rIdx + 1 < g.primes.length) s.activePart = `right-${rIdx + 1}-0`;
                        else {
                            s.phase = 4;
                            setTimeout(() => finalizeCalc(), 100);
                        }
                    }
                }
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) { 
        e.preventDefault(); return; 
    } 

    let val = '';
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
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderDivisores7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 380px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Encontrar Divisores (Grelha)</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Número:</div>`;
        html += `<div onclick="clickDivisores7AnoPart('baseVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 80px; height: 45px; border-radius: 6px; border: 2px solid ${s.activePart === 'baseVal' ? '#4F46E5' : '#D1D5DB'}; background: ${s.activePart === 'baseVal' ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">`;
        html += s.baseVal === '' ? '&nbsp;' : s.baseVal;
        html += `</div></div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Digite o número e pressione Enter)</div>`;
    } else {
        const g = s.grid;
        if (s.phase === 4) {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Conjunto dos Divisores</div>`;
        }

        html += `<div style="display: grid; grid-template-columns: auto 4px auto 4px auto; gap: 5px 20px; position: relative; margin-top: 15px;">`;
        
        const totalRows = g.primes.length + 2; 

        html += `<div style="grid-column: 2; grid-row: 1 / span ${totalRows}; background-color: #4F46E5; width: 3px; height: 100%;"></div>`;
        
        let divLineColor = s.phase >= 3 ? '#10B981' : 'transparent';
        html += `<div style="grid-column: 4; grid-row: 1 / span ${totalRows}; background-color: ${divLineColor}; width: 3px; height: 100%; transition: background-color 0.3s;"></div>`;

        let oneColor = s.phase >= 3 ? 'var(--pencil-color)' : 'transparent';
        html += `<div style="grid-column: 5; grid-row: 1; display: flex; align-items: center; padding-left: 5px; color: ${oneColor}; transition: color 0.3s;"><div style="font-size: 24px; font-weight: 600;">1</div></div>`;

        for (let i = 0; i < g.primes.length; i++) {
            const row = i + 2;

            if (i === 0) {
                html += `<div style="grid-column: 1; grid-row: ${row}; display: flex; justify-content: flex-end; align-items: center;">`;
                html += `<div style="font-size: 24px; font-weight: 600; color: var(--pencil-color);">${g.lefts[0]}</div></div>`;
            } else {
                let eLeft = g.lefts[i].toString();
                let uLeft = g.userLeft[i] || '';
                let isAct = s.activePart === `left-${i}`;
                let isCorr = uLeft !== '' ? uLeft === eLeft : null;
                if (s.phase > 2) isCorr = true; 
                
                let col = isCorr === null ? 'var(--pencil-color)' : (isCorr ? '#10B981' : '#EF4444');
                if (s.phase === 4) col = 'var(--pencil-color)';
                let b = isAct ? '2px solid #4F46E5' : '2px solid transparent';
                
                html += `<div onclick="clickDivisores7AnoPart('left-${i}', event)" style="grid-column: 1; grid-row: ${row}; display: flex; justify-content: flex-end; align-items: center; min-width: 40px; border-bottom: ${b}; cursor: pointer; color: ${col}; font-size: 24px; font-weight: 600; padding: 0 5px;">`;
                html += uLeft === '' ? '&nbsp;' : uLeft;
                html += `</div>`;
            }

            let eMid = g.primes[i].toString();
            let uMid = g.userMid[i] || '';
            let isActMid = s.activePart === `mid-${i}`;
            let isCorrMid = uMid !== '' ? uMid === eMid : null;
            if (s.phase > 2) isCorrMid = true;
            
            let colMid = isCorrMid === null ? 'var(--pencil-color)' : (isCorrMid ? '#10B981' : '#EF4444');
            if (s.phase === 4) colMid = 'var(--pencil-color)';
            let bMid = isActMid ? '2px solid #4F46E5' : '2px solid transparent';
            
            html += `<div onclick="clickDivisores7AnoPart('mid-${i}', event)" style="grid-column: 3; grid-row: ${row}; display: flex; justify-content: center; align-items: center; min-width: 30px; border-bottom: ${bMid}; cursor: pointer; color: ${colMid}; font-size: 24px; font-weight: 600; padding: 0 5px;">`;
            html += uMid === '' ? '&nbsp;' : uMid;
            html += `</div>`;

            html += `<div style="grid-column: 5; grid-row: ${row}; display: flex; gap: 15px; flex-wrap: nowrap; align-items: center;">`;
            if (s.phase >= 3) {
                for (let j = 0; j < g.rights[i].length; j++) {
                    let eRight = g.rights[i][j].toString();
                    let uRight = g.userRights[i][j] || '';
                    let isActR = s.activePart === `right-${i}-${j}`;
                    let isCorrR = uRight !== '' ? uRight === eRight : null;
                    if (s.phase === 4) isCorrR = true;
                    
                    let colR = isCorrR === null ? 'var(--pencil-color)' : (isCorrR ? '#10B981' : '#EF4444');
                    if (s.phase === 4) colR = 'var(--pencil-color)';
                    let bR = isActR ? '2px solid #4F46E5' : '2px solid transparent';
                    
                    html += `<div onclick="clickDivisores7AnoPart('right-${i}-${j}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 35px; border-bottom: ${bR}; cursor: pointer; color: ${colR}; font-size: 24px; font-weight: 600; padding: 0 5px;">`;
                    html += uRight === '' ? '&nbsp;' : uRight;
                    html += `</div>`;
                }
            }
            html += `</div>`;
        }

        let lastI = g.primes.length;
        let rowLast = lastI + 2;
        let eLeftLast = g.lefts[lastI].toString(); 
        let uLeftLast = g.userLeft[lastI] || '';
        let isActLast = s.activePart === `left-${lastI}`;
        let isCorrLast = uLeftLast !== '' ? uLeftLast === eLeftLast : null;
        if (s.phase > 2) isCorrLast = true;
        
        let colLast = isCorrLast === null ? 'var(--pencil-color)' : (isCorrLast ? '#10B981' : '#EF4444');
        if (s.phase === 4) colLast = 'var(--pencil-color)';
        let bLast = isActLast ? '2px solid #4F46E5' : '2px solid transparent';
        
        html += `<div onclick="clickDivisores7AnoPart('left-${lastI}', event)" style="grid-column: 1; grid-row: ${rowLast}; display: flex; justify-content: flex-end; align-items: center; min-width: 40px; border-bottom: ${bLast}; cursor: pointer; color: ${colLast}; font-size: 24px; font-weight: 600; padding: 0 5px;">`;
        html += uLeftLast === '' ? '&nbsp;' : uLeftLast;
        html += `</div>`;

        html += `</div>`;

        if (s.phase === 4) {
            html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 15px 0;"></div>`;
            html += `<div style="display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 22px; font-weight: 600; color: var(--pencil-color);">`;
            html += `<span style="color: #4F46E5;">D(${s.baseVal})</span> = { ${g.allDivisors.join(', ')} }`;
            html += `</div>`;
        } else if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align:center;">(Fatore o número preenchendo o divisor primo e o resultado. Enter para validar cada passo)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align:center;">(Multiplique os fatores primos e descubra todos os divisores. Enter para validar)</div>`;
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
// CRITÉRIOS DE DIVISIBILIDADE (7º ANO)
// =========================================
window.clickCriterios7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'criterios-7ano' && activeCalcState.phase === 2) {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleCriterios7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '') {
            let num = parseInt(s.baseVal, 10);
            let lastDigit = s.baseVal.slice(-1);
            let sumDigits = s.baseVal.split('').reduce((a, b) => a + parseInt(b, 10), 0).toString();

            s.exp['2_1'] = lastDigit;
            s.exp['2_2'] = (parseInt(lastDigit) % 2 === 0) ? 'S' : 'N';
            
            s.exp['3_1'] = sumDigits;
            s.exp['3_2'] = (parseInt(sumDigits) % 3 === 0) ? 'S' : 'N';
            
            s.exp['5_1'] = lastDigit;
            s.exp['5_2'] = (parseInt(lastDigit) === 0 || parseInt(lastDigit) === 5) ? 'S' : 'N';
            
            s.exp['9_1'] = sumDigits;
            s.exp['9_2'] = (parseInt(sumDigits) % 9 === 0) ? 'S' : 'N';
            
            s.exp['10_1'] = lastDigit;
            s.exp['10_2'] = (parseInt(lastDigit) === 0) ? 'S' : 'N';

            s.phase = 2;
            s.activePart = '2_1';
        } else if (s.phase === 2) {
            // Verifica se TODAS as respostas batem certo com o esperado
            let allCorrect = true;
            const keys = ['2_1', '2_2', '3_1', '3_2', '5_1', '5_2', '9_1', '9_2', '10_1', '10_2'];
            keys.forEach(k => {
                if (s.ans[k] !== s.exp[k]) allCorrect = false;
            });

            if (allCorrect) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (s.baseVal.length < 8) s.baseVal += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s.baseVal = s.baseVal.slice(0, -1);
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.phase === 2) {
        const order = ['2_1', '2_2', '3_1', '3_2', '5_1', '5_2', '9_1', '9_2', '10_1', '10_2'];
        let idx = order.indexOf(s.activePart);

        if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            s.activePart = order[(idx + 1) % order.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }
        if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.activePart = order[(idx - 1 + order.length) % order.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        let isType2 = s.activePart.endsWith('_2'); // É caixa de Sim/Não
        let val = s.ans[s.activePart] || '';

        if (isType2) {
            if (['s', 'S', 'n', 'N'].includes(e.key)) {
                e.preventDefault();
                s.ans[s.activePart] = e.key.toUpperCase();
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                s.ans[s.activePart] = '';
            }
        } else { // É caixa de números (soma ou último algarismo)
            if (/^[0-9]$/.test(e.key)) {
                e.preventDefault();
                if (val.length < 3) s.ans[s.activePart] += e.key;
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                s.ans[s.activePart] = val.slice(0, -1);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
}

function renderCriterios7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 480px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Critérios de Divisibilidade</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Número:</div>`;
        html += `<div style="display: flex; justify-content: center; align-items: center; min-width: 100px; height: 45px; border-radius: 6px; border: 2px solid #4F46E5; background: rgba(79, 70, 229, 0.1); font-size: 26px; font-weight: bold; color: var(--pencil-color);">`;
        html += s.baseVal === '' ? '&nbsp;' : s.baseVal;
        html += `</div></div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Digite o número e pressione Enter)</div>`;
    } else {
        html += `<div style="display: flex; justify-content: space-between; width: 100%; border-bottom: 2px solid #E5E7EB; padding-bottom: 5px; margin-bottom: 10px;">`;
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Análise do Número:</div>`;
        html += `<div style="font-weight:bold; color:var(--pencil-color); font-size:24px;">${s.baseVal}</div>`;
        html += `</div>`;

        const getBox = (part, hintText) => {
            let active = s.activePart === part && s.phase === 2;
            let val = s.ans[part];
            let exp = s.exp[part];
            let isCorrect = val !== '' ? val === exp : null;
            if (s.phase === 3) isCorrect = true;

            let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
            let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
            let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
            if (s.phase === 3) border = 'transparent';

            let width = part.endsWith('_2') ? '40px' : '50px';

            return `<div onclick="clickCriterios7AnoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; align-items: center; width: ${width}; height: 35px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 20px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${hintText && active ? `<div style="position:absolute; top:-20px; font-size:11px; color:#9CA3AF; white-space:nowrap;">${hintText}</div>` : ''}
                ${val === '' ? '&nbsp;' : val}
            </div>`;
        };

        const renderRow = (num, text1, part1, hint1, text2, part2, hint2) => {
            let rowHtml = `<div style="display: flex; align-items: center; justify-content: space-between; width: 100%; gap: 15px; margin-bottom: 5px;">`;
            rowHtml += `<div style="display: flex; align-items: center; gap: 10px;">`;
            rowHtml += `<div style="width: 35px; height: 35px; border-radius: 50%; background: #EEF2FF; color: #4F46E5; display: flex; justify-content: center; align-items: center; font-weight: bold; font-size: 18px; border: 2px solid #C7D2FE;">${num}</div>`;
            rowHtml += `<div style="font-size: 16px; font-weight: 500; color: #4B5563;">${text1}</div>`;
            rowHtml += getBox(part1, hint1);
            rowHtml += `</div>`;
            
            rowHtml += `<div style="display: flex; align-items: center; gap: 10px;">`;
            rowHtml += `<div style="font-size: 16px; font-weight: 500; color: #4B5563;">${text2}</div>`;
            rowHtml += getBox(part2, hint2);
            rowHtml += `</div>`;
            rowHtml += `</div>`;
            return rowHtml;
        };

        html += renderRow('2', 'Termina em:', '2_1', 'Últ. alg.', 'Divisível?', '2_2', 'S ou N');
        html += renderRow('3', 'Soma alg.:', '3_1', 'Soma', 'Divisível?', '3_2', 'S ou N');
        html += renderRow('5', 'Termina em:', '5_1', 'Últ. alg.', 'Divisível?', '5_2', 'S ou N');
        html += renderRow('9', 'Soma alg.:', '9_1', 'Soma', 'Divisível?', '9_2', 'S ou N');
        html += renderRow('10', 'Termina em:', '10_1', 'Últ. alg.', 'Divisível?', '10_2', 'S ou N');

        if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; width: 100%; text-align: center;">(Preencha as regras e responda com S ou N. Pressione Enter para validar)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
            html += `<div style="font-size:16px; color:#10B981; font-weight: 600; text-align: center; width: 100%;">Critérios Perfeitos!</div>`;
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

// =========================================
// MÚLTIPLOS (7º ANO)
// =========================================
window.clickMultiplos7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'multiplos-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleMultiplos7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '') {
            s.phase = 2;
            s.activePart = 'ans-0';
        } else if (s.phase === 2) {
            // Valida se todas as 10 caixas estão corretas
            const baseNum = parseInt(s.baseVal, 10);
            let allCorrect = true;
            
            for (let i = 0; i < 5; i++) {
                let expAns = (baseNum * i).toString();
                if (s.answers[i] !== expAns) allCorrect = false;
                if (s.answers[i + 5] !== expAns) allCorrect = false;
            }

            if (allCorrect) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 2 && s.activePart.startsWith('ans-')) {
            let idx = parseInt(s.activePart.split('-')[1]);
            s.activePart = `ans-${(idx + 1) % 10}`;
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }
    
    if (['ArrowUp', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 2 && s.activePart.startsWith('ans-')) {
            let idx = parseInt(s.activePart.split('-')[1]);
            s.activePart = `ans-${(idx - 1 + 10) % 10}`;
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    let val = '';
    if (s.phase === 1) val = s.baseVal;
    else if (s.phase === 2) val = s.answers[parseInt(s.activePart.split('-')[1])];

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 5) val += e.key; 
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    if (s.phase === 1) s.baseVal = val;
    else if (s.phase === 2) s.answers[parseInt(s.activePart.split('-')[1])] = val;
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderMultiplos7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 8px; font-family: 'Poppins', sans-serif; font-size: 28px; line-height: 1.2; padding: 15px; min-width: 400px; outline: none;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Descobrir Múltiplos</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Múltiplos de:</div>`;
        
        let active = s.activePart === 'baseVal';
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : '#D1D5DB';
        
        html += `<div onclick="clickMultiplos7AnoPart('baseVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 80px; height: 45px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">`;
        html += s.baseVal === '' ? '&nbsp;' : s.baseVal;
        html += `</div></div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Digite um número e pressione Enter)</div>`;
    } else {
        const baseNum = parseInt(s.baseVal, 10);
        
        if (s.phase === 3) {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Múltiplos de ${baseNum}</div>`;
        } else {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:15px;">Calculando Múltiplos de ${baseNum}</div>`;
        }

        const getBox = (part, val, isCorrect) => {
            let active = s.activePart === part && s.phase === 2;
            let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
            let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
            let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
            
            if (s.phase === 3) border = 'transparent';

            return `<div onclick="clickMultiplos7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 45px; height: 35px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; padding: 0 5px;">
                ${val === '' ? '&nbsp;' : val}
            </div>`;
        };

        // Bloco 1: A Tabuada
        html += `<div style="display: flex; flex-direction: column; gap: 8px; margin-left: 20px;">`;
        for (let i = 0; i < 5; i++) {
            const expAns = (baseNum * i).toString();
            const userAns = s.answers[i] || '';
            let isCorrect = userAns !== '' ? userAns === expAns : null;
            if (s.phase === 3) isCorrect = true;

            html += `<div style="display: flex; align-items: center; gap: 10px;">`;
            html += `<div style="display: flex; width: 100px; justify-content: flex-end; align-items: center; gap: 8px; font-size: 24px; font-weight: 500; color: var(--pencil-color);">`;
            html += `<div>${baseNum}</div><div style="font-size: 20px;">×</div><div>${i}</div><div style="color: #4F46E5; margin-left: 5px;">=</div>`;
            html += `</div>`;
            html += getBox(`ans-${i}`, userAns, isCorrect);
            html += `</div>`;
        }
        html += `</div>`;

        // Divisória
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 15px 0;"></div>`;

        // Bloco 2: O Conjunto Matemático
        html += `<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">`;
        html += `<div style="font-size: 24px; font-weight: bold; color: #4F46E5;">M(${baseNum})</div>`;
        html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);"> = { </div>`;
        
        for (let i = 0; i < 5; i++) {
            const expAns = (baseNum * i).toString();
            const userAns = s.answers[i + 5] || '';
            let isCorrect = userAns !== '' ? userAns === expAns : null;
            if (s.phase === 3) isCorrect = true;

            html += getBox(`ans-${i+5}`, userAns, isCorrect);
            
            if (i < 4) {
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">,</div>`;
            }
        }
        
        html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">, ... }</div>`;
        html += `</div>`;

        if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align:center;">(Preencha as multiplicações e monte o conjunto matemático. Enter para validar)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:14px; color:#10B981; font-weight: 600; margin-top:15px; text-align:center;">Múltiplos calculados perfeitamente!</div>`;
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

// =========================================
// NÚMEROS PRIMOS E COMPOSTOS (7º ANO)
// =========================================
window.clickPrimes7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'primes-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handlePrimes7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '') {
            const num = parseInt(s.baseVal, 10);
            
            // Regra Matemática
            if (num <= 1) {
                s.correctSet = [num]; 
                s.isPrime = false;
                s.isSpecial = true;
            } else {
                let smallestFactor = num;
                for (let i = 2; i <= Math.sqrt(num); i++) {
                    if (num % i === 0) { smallestFactor = i; break; }
                }
                s.correctSet = [1, smallestFactor];
                s.isPrime = (smallestFactor === num); 
                s.isSpecial = false;
            }
            
            s.answers = new Array(s.correctSet.length).fill('');
            s.phase = 2;
            s.activePart = 'ans-0';
        } else if (s.phase === 2) {
            let allCorrect = true;
            for (let i = 0; i < s.correctSet.length; i++) {
                if (s.answers[i] !== s.correctSet[i].toString()) allCorrect = false;
            }
            if (allCorrect) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 2 && s.activePart.startsWith('ans-')) {
            let idx = parseInt(s.activePart.split('-')[1]);
            let max = s.correctSet.length;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = `ans-${(idx + 1) % max}`;
            } else {
                s.activePart = `ans-${(idx - 1 + max) % max}`;
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    let val = '';
    if (s.phase === 1) val = s.baseVal;
    else if (s.phase === 2) val = s.answers[parseInt(s.activePart.split('-')[1])] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault(); 
        if (s.phase === 1 && val.length < 6) val += e.key;
        else if (s.phase === 2 && val.length < 6) val += e.key;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault(); 
        val = val.slice(0, -1);
    } else return;

    if (s.phase === 1) s.baseVal = val;
    else if (s.phase === 2) s.answers[parseInt(s.activePart.split('-')[1])] = val;
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderPrimes7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 8px; font-family: 'Poppins', sans-serif; font-size: 28px; line-height: 1.2; padding: 15px; min-width: 350px; outline: none;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Analisar Número</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Testar:</div>`;
        
        let active = s.activePart === 'baseVal';
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : '#D1D5DB';
        
        html += `<div onclick="clickPrimes7AnoPart('baseVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 80px; height: 45px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">`;
        html += s.baseVal === '' ? '&nbsp;' : s.baseVal;
        html += `</div></div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Digite um número e pressione Enter)</div>`;
    } 
    else {
        const baseNum = parseInt(s.baseVal, 10);
        
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Encontrar Divisores</div>`;
        html += `<div style="display: flex; align-items: center; gap: 5px; flex-wrap: wrap;">`;
        html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">D(${baseNum}) = {</div>`;

        let allCorrect = true;

        for (let i = 0; i < s.correctSet.length; i++) {
            const expAns = s.correctSet[i].toString();
            const userAns = s.answers[i] || '';
            const isActive = s.activePart === `ans-${i}` && s.phase === 2;

            if (userAns !== expAns) allCorrect = false;

            let col = (userAns === expAns) ? '#10B981' : '#EF4444';
            if (userAns === '') col = 'var(--pencil-color)';
            if (s.phase === 3) col = 'var(--pencil-color)';
            
            let border = isActive ? '#4F46E5' : ((userAns === '' || s.phase === 3) ? 'transparent' : col);
            let bg = isActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent';

            html += `<div onclick="clickPrimes7AnoPart('ans-${i}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 40px; height: 35px; border-bottom: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; padding: 0 5px;">`;
            html += userAns === '' ? '&nbsp;' : userAns;
            html += `</div>`;
            
            if (i < s.correctSet.length - 1) {
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">,</div>`;
            }
        }
        
        if (s.isSpecial) {
            if (allCorrect) html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">}</div>`;
        } else if (allCorrect) {
            if (s.isPrime) html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">}</div>`; 
            else html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">, ... }</div>`; 
        }

        html += `</div>`;
        
        if (allCorrect) {
            html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 15px 0;"></div>`;
            html += `<div style="display: flex; align-items: center; gap: 10px;">`;
            html += `<div style="font-size: 16px; font-weight: 500; color: #4B5563;">Portanto, ${baseNum} é</div>`;
            
            if (s.isSpecial) {
                html += `<div style="padding: 4px 12px; border-radius: 8px; border: 2px dashed #EF4444; background: rgba(239, 68, 68, 0.1); font-size: 18px; font-weight: bold; color: #EF4444;">NEM PRIMO, NEM COMPOSTO</div>`;
            } else if (s.isPrime) {
                html += `<div style="padding: 4px 12px; border-radius: 8px; border: 2px dashed #10B981; background: rgba(16, 185, 129, 0.1); font-size: 18px; font-weight: bold; color: #10B981;">PRIMO</div>`;
            } else {
                html += `<div style="padding: 4px 12px; border-radius: 8px; border: 2px dashed #F59E0B; background: rgba(245, 158, 11, 0.1); font-size: 18px; font-weight: bold; color: #F59E0B;">COMPOSTO</div>`;
            }
            html += `</div>`;
            
            if (s.phase === 2) {
                html += `<div style="font-size:13px; color:#10B981; font-weight: 600; margin-top:15px; text-align: center;">Correto! Pressione Enter para registar no quadro.</div>`;
            }
        } else {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Encontre os primeiros divisores por ordem crescente. Enter para validar)</div>`;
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

// =========================================
// DECOMPOSIÇÃO EM FATORES PRIMOS (7º ANO)
// =========================================
window.clickFatoracao7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'fatoracao-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function buildFatoracaoGrid7Ano(num) {
    let n = num;
    let primes = [];
    let lefts = [n];
    let d = 2;
    
    while (n > 1) {
        while (n % d === 0) { primes.push(d); n /= d; lefts.push(n); }
        d++; if (d * d > n && n > 1) { primes.push(n); lefts.push(1); break; }
    }
    
    // Potências para o carimbo final
    let counts = {};
    primes.forEach(p => counts[p] = (counts[p] || 0) + 1);
    let finalStr = Object.keys(counts).map(p => counts[p] > 1 ? `${p}<sup style="font-size: 16px; margin-left: 2px;">${counts[p]}</sup>` : p).join(' &times; ');

    activeCalcState.grid = {
        lefts: lefts, primes: primes, finalStr: finalStr,
        userLeft: new Array(lefts.length).fill(''),
        userPrime: new Array(primes.length).fill('')
    };
}

function handleFatoracao7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '') {
            let num = parseInt(s.baseVal, 10);
            if (num > 1) {
                s.phase = 2;
                buildFatoracaoGrid7Ano(num);
                s.activePart = 'prime-0';
            }
        } else if (s.phase === 2) {
            let parts = s.activePart.split('-');
            let col = parts[0], rIdx = parseInt(parts[1]);
            const g = s.grid;
            
            let isCorrect = false;
            if (col === 'prime') isCorrect = g.userPrime[rIdx] === g.primes[rIdx].toString();
            else if (col === 'left') isCorrect = g.userLeft[rIdx] === g.lefts[rIdx].toString();

            if (isCorrect) {
                if (col === 'prime') {
                    s.activePart = `left-${rIdx + 1}`; 
                } else if (col === 'left') {
                    if (rIdx < g.primes.length) s.activePart = `prime-${rIdx}`;
                    else {
                        s.phase = 3;
                        setTimeout(() => finalizeCalc(), 100);
                    }
                }
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) { 
        e.preventDefault(); return; 
    } 

    let val = '';
    if (s.phase === 1) val = s.baseVal;
    else {
        let parts = s.activePart.split('-');
        if (parts[0] === 'prime') val = s.grid.userPrime[parts[1]];
        else if (parts[0] === 'left') val = s.grid.userLeft[parts[1]];
    }

    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); val += e.key; } 
    else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); val = val.slice(0, -1); } 
    else return;

    if (s.phase === 1) s.baseVal = val;
    else {
        let parts = s.activePart.split('-');
        if (parts[0] === 'prime') s.grid.userPrime[parts[1]] = val;
        else if (parts[0] === 'left') s.grid.userLeft[parts[1]] = val;
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderFatoracao7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 300px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Fatoração Prima</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Número:</div>`;
        html += `<div onclick="clickFatoracao7AnoPart('baseVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 80px; height: 45px; border-radius: 6px; border: 2px solid ${s.activePart === 'baseVal' ? '#4F46E5' : '#D1D5DB'}; background: ${s.activePart === 'baseVal' ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">`;
        html += s.baseVal === '' ? '&nbsp;' : s.baseVal;
        html += `</div></div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Digite um número maior que 1 e pressione Enter)</div>`;
    } else {
        const g = s.grid;
        if (s.phase === 3) html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Fatoração Completa</div>`;

        html += `<div style="display: grid; grid-template-columns: auto 4px auto; gap: 5px 20px; position: relative; margin-top: 15px;">`;
        
        const totalRows = g.primes.length + 1; 

        // Traço Vertical Central
        html += `<div style="grid-column: 2; grid-row: 1 / span ${totalRows}; background-color: #10B981; width: 3px; height: 100%;"></div>`;

        for (let i = 0; i < totalRows; i++) {
            // Coluna Esquerda (Quocientes)
            if (i === 0) {
                html += `<div style="grid-column: 1; grid-row: ${i + 1}; display: flex; justify-content: flex-end; align-items: center;">`;
                html += `<div style="font-size: 28px; font-weight: 600; color: var(--pencil-color); padding: 0 10px;">${g.lefts[0]}</div></div>`;
            } else {
                let eLeft = g.lefts[i].toString();
                let uLeft = g.userLeft[i] || '';
                let isAct = s.activePart === `left-${i}`;
                let isCorr = uLeft !== '' ? uLeft === eLeft : null;
                if (s.phase === 3) isCorr = true; 
                
                let col = isCorr === null ? 'var(--pencil-color)' : (isCorr ? '#10B981' : '#EF4444');
                if (s.phase === 3) col = 'var(--pencil-color)';
                let b = isAct ? '2px solid #4F46E5' : '2px solid transparent';
                
                html += `<div onclick="clickFatoracao7AnoPart('left-${i}', event)" style="grid-column: 1; grid-row: ${i + 1}; display: flex; justify-content: flex-end; align-items: center; min-width: 40px; border-bottom: ${b}; cursor: pointer; color: ${col}; font-size: 28px; font-weight: 600; padding: 0 10px;">`;
                html += uLeft === '' ? '&nbsp;' : uLeft;
                html += `</div>`;
            }

            // Coluna Direita (Primos)
            if (i < g.primes.length) {
                let ePrime = g.primes[i].toString();
                let uPrime = g.userPrime[i] || '';
                let isActPrime = s.activePart === `prime-${i}`;
                let isCorrPrime = uPrime !== '' ? uPrime === ePrime : null;
                if (s.phase === 3) isCorrPrime = true;
                
                let colPrime = isCorrPrime === null ? 'var(--pencil-color)' : (isCorrPrime ? '#10B981' : '#EF4444');
                if (s.phase === 3) colPrime = '#4F46E5'; // Destaca os fatores no final
                let bPrime = isActPrime ? '2px solid #4F46E5' : '2px solid transparent';
                
                html += `<div onclick="clickFatoracao7AnoPart('prime-${i}', event)" style="grid-column: 3; grid-row: ${i + 1}; display: flex; justify-content: flex-start; align-items: center; min-width: 40px; border-bottom: ${bPrime}; cursor: pointer; color: ${colPrime}; font-size: 28px; font-weight: 600; padding: 0 10px;">`;
                html += uPrime === '' ? '&nbsp;' : uPrime;
                html += `</div>`;
            }
        }
        html += `</div>`;

        // Fase Final (Carimbo)
        if (s.phase === 3) {
            html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 15px 0;"></div>`;
            html += `<div style="display: flex; align-items: center; gap: 8px; font-size: 26px; font-weight: 600; color: var(--pencil-color);">`;
            html += `${s.baseVal} = <span style="color: #4F46E5; display: flex; align-items: center;">${g.finalStr}</span>`;
            html += `</div>`;
        } else {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align:center;">(Insira o menor divisor primo à direita e o resultado à esquerda)</div>`;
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

// =========================================
// MÁXIMO DIVISOR COMUM - M.D.C. (7º ANO)
// =========================================
window.clickMdc7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'mdc-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function buildMdcGrid7Ano(nums) {
    let current = [...nums];
    let primes = [];
    let lefts = [[...current]];
    let isCommon = []; 

    let d = 2;
    while (current.some(n => n > 1)) {
        let dividesAny = false;
        let allDiv = true;
        
        for (let i = 0; i < current.length; i++) {
            if (current[i] % d === 0) dividesAny = true;
            else if (current[i] > 1) allDiv = false; 
            if (current[i] === 1) allDiv = false;
        }

        if (dividesAny) {
            let nextRow = [];
            for (let i = 0; i < current.length; i++) {
                if (current[i] % d === 0) nextRow.push(current[i] / d);
                else nextRow.push(current[i]);
            }
            primes.push(d);
            isCommon.push(allDiv);
            current = nextRow;
            lefts.push([...current]);
        } else {
            d++;
        }
    }

    let mdcVal = 1;
    let mdcFactors = [];
    for (let i = 0; i < primes.length; i++) {
        if (isCommon[i]) {
            mdcVal *= primes[i];
            mdcFactors.push(primes[i]);
        }
    }
    let finalStr = mdcFactors.length > 0 ? mdcFactors.join(' &times; ') + ' = ' + mdcVal : '1';

    activeCalcState.grid = {
        lefts: lefts, 
        primes: primes,
        isCommon: isCommon,
        finalStr: finalStr,
        userLeft: lefts.map(row => new Array(row.length).fill('')),
        userPrime: new Array(primes.length).fill('')
    };
}

function handleMdc7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '') {
            const nums = s.baseVal.split(',').map(n => parseInt(n.trim(), 10)).filter(n => !isNaN(n) && n > 0);
            if (nums.length > 1) {
                s.phase = 2;
                buildMdcGrid7Ano(nums);
                s.activePart = 'prime-0';
            }
        } else if (s.phase === 2) {
            let parts = s.activePart.split('-');
            let col = parts[0], rIdx = parseInt(parts[1]), cIdx = parseInt(parts[2] || '0');
            const g = s.grid;
            
            let isCorrect = false;
            if (col === 'prime') isCorrect = g.userPrime[rIdx] === g.primes[rIdx].toString();
            else if (col === 'left') isCorrect = g.userLeft[rIdx][cIdx] === g.lefts[rIdx][cIdx].toString();

            if (isCorrect) {
                if (col === 'prime') {
                    s.activePart = `left-${rIdx + 1}-0`; 
                } else if (col === 'left') {
                    if (cIdx + 1 < g.lefts[rIdx].length) {
                        s.activePart = `left-${rIdx}-${cIdx + 1}`;
                    } else {
                        if (rIdx < g.primes.length) s.activePart = `prime-${rIdx}`;
                        else {
                            s.phase = 3;
                            setTimeout(() => finalizeCalc(), 100);
                        }
                    }
                }
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) { 
        e.preventDefault(); return; 
    } 

    let val = '';
    if (s.phase === 1) val = s.baseVal;
    else {
        let parts = s.activePart.split('-');
        if (parts[0] === 'prime') val = s.grid.userPrime[parts[1]];
        else if (parts[0] === 'left') val = s.grid.userLeft[parts[1]][parts[2]];
    }

    if (/^[0-9]$/.test(e.key)) { 
        e.preventDefault(); 
        val += e.key; 
    } else if (s.phase === 1 && (e.key === ',' || e.key === ' ')) {
        e.preventDefault(); val += e.key;
    } else if (e.key === 'Backspace' || e.key === 'Delete') { 
        e.preventDefault(); val = val.slice(0, -1); 
    } else return;

    if (s.phase === 1) s.baseVal = val;
    else {
        let parts = s.activePart.split('-');
        if (parts[0] === 'prime') s.grid.userPrime[parts[1]] = val;
        else if (parts[0] === 'left') s.grid.userLeft[parts[1]][parts[2]] = val;
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderMdc7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 380px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Calcular M.D.C.</div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 5px; width: 100%;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Números (separados por vírgula):</div>`;
        html += `<div onclick="clickMdc7AnoPart('baseVal', event)" style="display: flex; align-items: center; width: 100%; min-height: 45px; border-radius: 6px; border: 2px solid ${s.activePart === 'baseVal' ? '#4F46E5' : '#D1D5DB'}; background: ${s.activePart === 'baseVal' ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px;">`;
        html += s.baseVal === '' ? '&nbsp;' : s.baseVal;
        html += `</div></div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Ex: 12, 18 e pressione Enter)</div>`;
    } else {
        const g = s.grid;
        if (s.phase === 3) html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Máximo Divisor Comum</div>`;

        html += `<div style="display: flex; position: relative; margin-top: 15px;">`;
        
        // Lado Esquerdo (Números)
        html += `<div style="display: flex; flex-direction: column; align-items: flex-end; padding-right: 15px; border-right: 3px solid #10B981; gap: 5px;">`;
        
        for (let i = 0; i < g.lefts.length; i++) {
            html += `<div style="display: flex; gap: 10px; height: 35px; align-items: center;">`;
            for (let j = 0; j < g.lefts[i].length; j++) {
                if (i === 0) {
                    html += `<div style="font-size: 26px; font-weight: 600; color: var(--pencil-color); min-width: 35px; text-align: center;">${g.lefts[0][j]}</div>`;
                } else {
                    let eLeft = g.lefts[i][j].toString();
                    let uLeft = g.userLeft[i][j] || '';
                    let isAct = s.activePart === `left-${i}-${j}`;
                    let isCorr = uLeft !== '' ? uLeft === eLeft : null;
                    if (s.phase === 3) isCorr = true; 
                    
                    let col = isCorr === null ? 'var(--pencil-color)' : (isCorr ? '#10B981' : '#EF4444');
                    if (s.phase === 3) col = 'var(--pencil-color)';
                    let b = isAct ? '2px solid #4F46E5' : '2px solid transparent';
                    
                    html += `<div onclick="clickMdc7AnoPart('left-${i}-${j}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 35px; border-bottom: ${b}; cursor: pointer; color: ${col}; font-size: 26px; font-weight: 600;">`;
                    html += uLeft === '' ? '&nbsp;' : uLeft;
                    html += `</div>`;
                }
            }
            html += `</div>`;
        }
        html += `</div>`;

        // Lado Direito (Primos)
        html += `<div style="display: flex; flex-direction: column; align-items: flex-start; padding-left: 15px; gap: 5px;">`;
        for (let i = 0; i < g.primes.length; i++) {
            let ePrime = g.primes[i].toString();
            let uPrime = g.userPrime[i] || '';
            let isActPrime = s.activePart === `prime-${i}`;
            let isCorrPrime = uPrime !== '' ? uPrime === ePrime : null;
            if (s.phase === 3) isCorrPrime = true;
            
            let colPrime = isCorrPrime === null ? 'var(--pencil-color)' : (isCorrPrime ? '#10B981' : '#EF4444');
            
            // Realçar se for divisor comum no final
            let bgPrime = 'transparent';
            let borderRadius = '0';
            if (s.phase === 3 && g.isCommon[i]) {
                colPrime = '#FFFFFF';
                bgPrime = '#4F46E5';
                borderRadius = '50%';
            } else if (s.phase === 3) {
                colPrime = '#9CA3AF'; // Primos não comuns ficam acinzentados
            }

            let bPrime = isActPrime ? '2px solid #4F46E5' : '2px solid transparent';
            
            html += `<div onclick="clickMdc7AnoPart('prime-${i}', event)" style="display: flex; justify-content: center; align-items: center; width: 35px; height: 35px; border-bottom: ${s.phase !== 3 ? bPrime : 'none'}; background: ${s.phase !== 3 && isActPrime ? 'rgba(79, 70, 229, 0.1)' : bgPrime}; border-radius: ${borderRadius}; cursor: pointer; color: ${colPrime}; font-size: 26px; font-weight: 600; transition: all 0.3s;">`;
            html += uPrime === '' ? '&nbsp;' : uPrime;
            html += `</div>`;
        }
        html += `</div>`;

        html += `</div>`;

        if (s.phase === 3) {
            html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 15px 0;"></div>`;
            html += `<div style="display: flex; align-items: center; gap: 8px; font-size: 24px; font-weight: 600; color: var(--pencil-color);">`;
            html += `M.D.C. = <span style="color: #4F46E5; display: flex; align-items: center;">${g.finalStr}</span>`;
            html += `</div>`;
        } else {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align:center;">(Fatore em simultâneo. O MDC será a multiplicação dos fatores que dividirem todos ao mesmo tempo.)</div>`;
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

// =========================================
// MÍNIMO MÚLTIPLO COMUM - M.M.C. (7º ANO)
// =========================================
window.clickMmc7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'mmc-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function buildMmcGrid7Ano(nums) {
    let current = [...nums];
    let primes = [];
    let lefts = [[...current]];

    let d = 2;
    // O MMC pára apenas quando TODOS os números forem reduzidos a 1
    while (current.some(n => n > 1)) {
        let dividesAny = false;
        
        for (let i = 0; i < current.length; i++) {
            if (current[i] % d === 0) dividesAny = true;
        }

        if (dividesAny) {
            let nextRow = [];
            for (let i = 0; i < current.length; i++) {
                if (current[i] % d === 0) nextRow.push(current[i] / d);
                else nextRow.push(current[i]);
            }
            primes.push(d);
            current = nextRow;
            lefts.push([...current]);
        } else {
            d++;
        }
    }

    let mmcVal = 1;
    primes.forEach(p => mmcVal *= p);
    
    // Potências para o carimbo final elegante
    let counts = {};
    primes.forEach(p => counts[p] = (counts[p] || 0) + 1);
    let finalStr = Object.keys(counts).map(p => counts[p] > 1 ? `${p}<sup style="font-size: 16px; margin-left: 2px;">${counts[p]}</sup>` : p).join(' &times; ');
    if (primes.length > 0) finalStr += ' = ' + mmcVal;

    activeCalcState.grid = {
        lefts: lefts, 
        primes: primes,
        finalStr: finalStr,
        userLeft: lefts.map(row => new Array(row.length).fill('')),
        userPrime: new Array(primes.length).fill('')
    };
}

function handleMmc7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '') {
            const nums = s.baseVal.split(',').map(n => parseInt(n.trim(), 10)).filter(n => !isNaN(n) && n > 0);
            if (nums.length > 1) {
                s.phase = 2;
                buildMmcGrid7Ano(nums);
                s.activePart = 'prime-0';
            }
        } else if (s.phase === 2) {
            let parts = s.activePart.split('-');
            let col = parts[0], rIdx = parseInt(parts[1]), cIdx = parseInt(parts[2] || '0');
            const g = s.grid;
            
            let isCorrect = false;
            if (col === 'prime') isCorrect = g.userPrime[rIdx] === g.primes[rIdx].toString();
            else if (col === 'left') isCorrect = g.userLeft[rIdx][cIdx] === g.lefts[rIdx][cIdx].toString();

            if (isCorrect) {
                if (col === 'prime') {
                    s.activePart = `left-${rIdx + 1}-0`; 
                } else if (col === 'left') {
                    if (cIdx + 1 < g.lefts[rIdx].length) {
                        s.activePart = `left-${rIdx}-${cIdx + 1}`;
                    } else {
                        if (rIdx < g.primes.length) s.activePart = `prime-${rIdx}`;
                        else {
                            s.phase = 3;
                            setTimeout(() => finalizeCalc(), 100);
                        }
                    }
                }
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) { 
        e.preventDefault(); return; 
    } 

    let val = '';
    if (s.phase === 1) val = s.baseVal;
    else {
        let parts = s.activePart.split('-');
        if (parts[0] === 'prime') val = s.grid.userPrime[parts[1]];
        else if (parts[0] === 'left') val = s.grid.userLeft[parts[1]][parts[2]];
    }

    if (/^[0-9]$/.test(e.key)) { 
        e.preventDefault(); 
        val += e.key; 
    } else if (s.phase === 1 && (e.key === ',' || e.key === ' ')) {
        e.preventDefault(); val += e.key;
    } else if (e.key === 'Backspace' || e.key === 'Delete') { 
        e.preventDefault(); val = val.slice(0, -1); 
    } else return;

    if (s.phase === 1) s.baseVal = val;
    else {
        let parts = s.activePart.split('-');
        if (parts[0] === 'prime') s.grid.userPrime[parts[1]] = val;
        else if (parts[0] === 'left') s.grid.userLeft[parts[1]][parts[2]] = val;
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderMmc7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 380px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Calcular M.M.C.</div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 5px; width: 100%;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Números (separados por vírgula):</div>`;
        html += `<div onclick="clickMmc7AnoPart('baseVal', event)" style="display: flex; align-items: center; width: 100%; min-height: 45px; border-radius: 6px; border: 2px solid ${s.activePart === 'baseVal' ? '#4F46E5' : '#D1D5DB'}; background: ${s.activePart === 'baseVal' ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px;">`;
        html += s.baseVal === '' ? '&nbsp;' : s.baseVal;
        html += `</div></div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Ex: 12, 15 e pressione Enter)</div>`;
    } else {
        const g = s.grid;
        if (s.phase === 3) html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Mínimo Múltiplo Comum</div>`;

        html += `<div style="display: flex; position: relative; margin-top: 15px;">`;
        
        // Lado Esquerdo (Números e Quocientes)
        html += `<div style="display: flex; flex-direction: column; align-items: flex-end; padding-right: 15px; border-right: 3px solid #10B981; gap: 5px;">`;
        
        for (let i = 0; i < g.lefts.length; i++) {
            html += `<div style="display: flex; gap: 10px; height: 35px; align-items: center;">`;
            for (let j = 0; j < g.lefts[i].length; j++) {
                if (i === 0) {
                    html += `<div style="font-size: 26px; font-weight: 600; color: var(--pencil-color); min-width: 35px; text-align: center;">${g.lefts[0][j]}</div>`;
                } else {
                    let eLeft = g.lefts[i][j].toString();
                    let uLeft = g.userLeft[i][j] || '';
                    let isAct = s.activePart === `left-${i}-${j}`;
                    let isCorr = uLeft !== '' ? uLeft === eLeft : null;
                    if (s.phase === 3) isCorr = true; 
                    
                    let col = isCorr === null ? 'var(--pencil-color)' : (isCorr ? '#10B981' : '#EF4444');
                    if (s.phase === 3) col = 'var(--pencil-color)';
                    let b = isAct ? '2px solid #4F46E5' : '2px solid transparent';
                    
                    html += `<div onclick="clickMmc7AnoPart('left-${i}-${j}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 35px; border-bottom: ${b}; cursor: pointer; color: ${col}; font-size: 26px; font-weight: 600;">`;
                    html += uLeft === '' ? '&nbsp;' : uLeft;
                    html += `</div>`;
                }
            }
            html += `</div>`;
        }
        html += `</div>`;

        // Lado Direito (Fatores Primos)
        html += `<div style="display: flex; flex-direction: column; align-items: flex-start; padding-left: 15px; gap: 5px;">`;
        for (let i = 0; i < g.primes.length; i++) {
            let ePrime = g.primes[i].toString();
            let uPrime = g.userPrime[i] || '';
            let isActPrime = s.activePart === `prime-${i}`;
            let isCorrPrime = uPrime !== '' ? uPrime === ePrime : null;
            if (s.phase === 3) isCorrPrime = true;
            
            let colPrime = isCorrPrime === null ? 'var(--pencil-color)' : (isCorrPrime ? '#10B981' : '#EF4444');
            if (s.phase === 3) colPrime = '#4F46E5'; // Fatores primos ganham a cor principal no MMC
            
            let bPrime = isActPrime ? '2px solid #4F46E5' : '2px solid transparent';
            let bgPrime = isActPrime && s.phase !== 3 ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
            
            html += `<div onclick="clickMmc7AnoPart('prime-${i}', event)" style="display: flex; justify-content: center; align-items: center; width: 35px; height: 35px; border-bottom: ${s.phase !== 3 ? bPrime : 'none'}; background: ${bgPrime}; cursor: pointer; color: ${colPrime}; font-size: 26px; font-weight: 600; transition: all 0.3s;">`;
            html += uPrime === '' ? '&nbsp;' : uPrime;
            html += `</div>`;
        }
        html += `</div>`;

        html += `</div>`;

        if (s.phase === 3) {
            html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 15px 0;"></div>`;
            html += `<div style="display: flex; align-items: center; gap: 8px; font-size: 24px; font-weight: 600; color: var(--pencil-color);">`;
            html += `M.M.C. = <span style="color: #4F46E5; display: flex; align-items: center;">${g.finalStr}</span>`;
            html += `</div>`;
        } else {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align:center;">(Fatore em simultâneo até que todos cheguem a 1. O MMC será o produto de todos os fatores.)</div>`;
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

// =========================================
// RETA NUMÉRICA E COMPARAÇÃO EM Z (7º ANO)
// =========================================
window.clickRetaZ7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'reta-z-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleRetaZ7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.val1 !== '' && s.val2 !== '' && s.val1 !== '-' && s.val2 !== '-') {
            s.phase = 2;
            s.activePart = 'sign';
        } else if (s.phase === 2) {
            let v1 = parseInt(s.val1, 10);
            let v2 = parseInt(s.val2, 10);
            let expectedSign = v1 < v2 ? '<' : (v1 > v2 ? '>' : '=');
            
            if (s.sign === expectedSign) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowLeft'].includes(e.key)) { 
        e.preventDefault();
        if (s.phase === 1) {
            s.activePart = s.activePart === 'val1' ? 'val2' : 'val1';
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return; 
    } 

    if (s.phase === 1) {
        let val = s[s.activePart];
        if (/^[0-9]$/.test(e.key)) { 
            e.preventDefault(); if (val.length < 5) val += e.key; 
        } else if (e.key === '-' && val === '') {
            e.preventDefault(); val = '-';
        } else if (e.key === 'Backspace' || e.key === 'Delete') { 
            e.preventDefault(); val = val.slice(0, -1); 
        }
        s[s.activePart] = val;
    } else if (s.phase === 2 && s.activePart === 'sign') {
        if (['<', '>', '='].includes(e.key)) {
            e.preventDefault(); s.sign = e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s.sign = '';
        }
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderRetaZ7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 400px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Comparar Inteiros</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        
        const getBox = (part) => {
            let active = s.activePart === part;
            return `<div onclick="clickRetaZ7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 70px; height: 45px; border-radius: 6px; border: 2px solid ${active ? '#4F46E5' : '#D1D5DB'}; background: ${active ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">${s[part] === '' ? '&nbsp;' : s[part]}</div>`;
        };
        
        html += getBox('val1');
        html += `<div style="font-size: 20px; color: #9CA3AF; font-weight: bold;">e</div>`;
        html += getBox('val2');
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Insira dois números, use '-' para negativos. Tab para alternar. Enter para avançar)</div>`;
    } else {
        if (s.phase === 3) {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Comparação Concluída</div>`;
        }
        
        html += `<div style="display: flex; align-items: center; gap: 15px; margin-top: 10px;">`;
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color);">${s.val1}</div>`;
        
        let isCorrect = null;
        if (s.sign !== '') {
            let v1 = parseInt(s.val1, 10);
            let v2 = parseInt(s.val2, 10);
            let expected = v1 < v2 ? '<' : (v1 > v2 ? '>' : '=');
            isCorrect = s.sign === expected;
            if (s.phase === 3) isCorrect = true;
        }
        
        let col = isCorrect === null ? '#4F46E5' : (isCorrect ? '#10B981' : '#EF4444');
        let border = s.phase === 3 ? 'none' : `2px solid ${col}`;
        
        html += `<div onclick="clickRetaZ7AnoPart('sign', event)" style="display: flex; justify-content: center; align-items: center; min-width: 50px; height: 50px; border-radius: 8px; border: ${border}; background: ${s.phase === 3 ? 'transparent' : 'rgba(79, 70, 229, 0.05)'}; font-size: 36px; font-weight: bold; color: ${col}; cursor: pointer;">`;
        html += s.sign === '' ? '&nbsp;' : s.sign;
        html += `</div>`;
        
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color);">${s.val2}</div>`;
        html += `</div>`;

        if (s.phase === 3) {
            // Desenhar Reta Numérica Visual (Escala Completa Dinâmica)
            let v1 = parseInt(s.val1, 10);
            let v2 = parseInt(s.val2, 10);
            let min = Math.min(v1, v2, 0);
            let max = Math.max(v1, v2, 0);
            
            // Determinar o "passo" ideal para os tracinhos
            let diff = max - min;
            let step = 1;
            if (diff >= 100) step = 20;
            else if (diff >= 50) step = 10;
            else if (diff >= 20) step = 5;
            else if (diff >= 10) step = 2;

            // Definir os limites da reta para dar espaço nas pontas (multiplos do passo)
            let rMin = Math.floor(min / step) * step - step;
            let rMax = Math.ceil(max / step) * step + step;
            let range = rMax - rMin;
            
            const getPos = (val) => ((val - rMin) / range) * 100;
            
            html += `<div style="position: relative; width: 100%; height: 70px; margin-top: 30px; display: flex; align-items: center;">`;
            // Linha base
            html += `<div style="position: absolute; left: 0; right: 0; height: 2px; background: var(--pencil-color);"></div>`;
            // Setas
            html += `<div style="position: absolute; left: -2px; width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-right: 10px solid var(--pencil-color);"></div>`;
            html += `<div style="position: absolute; right: -2px; width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 10px solid var(--pencil-color);"></div>`;
            
            // Desenhar todos os tracinhos intermediários baseados no passo
            for (let i = rMin + step; i <= rMax - step; i += step) {
                let pPos = getPos(i);
                let isTarget = i === v1 || i === v2;
                
                let color = isTarget ? '#4F46E5' : '#9CA3AF';
                let weight = isTarget ? 'bold' : 'normal';
                let size = isTarget ? '18px' : '13px';
                let h = isTarget ? '16px' : '10px';
                
                html += `<div style="position: absolute; left: ${pPos}%; top: 50%; transform: translate(-50%, -50%); width: 2px; height: ${h}; background: ${color};"></div>`;
                html += `<div style="position: absolute; left: ${pPos}%; top: 50%; transform: translate(-50%, 14px); font-size: ${size}; font-weight: ${weight}; color: ${color};">${i}</div>`;
            }

            // Garantir que os números de destaque (v1, v2 e o 0) aparecem mesmo se não caírem no passo
            [v1, v2, 0].forEach(pt => {
                if (pt % step !== 0) { // Se não foi desenhado no ciclo acima
                    let pPos = getPos(pt);
                    let isZero = pt === 0;
                    let color = isZero ? '#9CA3AF' : '#4F46E5';
                    let weight = isZero ? 'normal' : 'bold';
                    let size = isZero ? '14px' : '18px';
                    let h = isZero ? '10px' : '16px';
                    
                    html += `<div style="position: absolute; left: ${pPos}%; top: 50%; transform: translate(-50%, -50%); width: 2px; height: ${h}; background: ${color};"></div>`;
                    html += `<div style="position: absolute; left: ${pPos}%; top: 50%; transform: translate(-50%, 14px); font-size: ${size}; font-weight: ${weight}; color: ${color};">${pt}</div>`;
                }
            });
            
            html += `</div>`;
        } else {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Insira o sinal <, > ou =. Pressione Enter para validar)</div>`;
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

// =========================================
// MÓDULO E OPOSTOS EM Z (7º ANO)
// =========================================
window.clickModulo7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'modulo-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleModulo7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '' && s.baseVal !== '-') {
            s.phase = 2;
            s.activePart = 'ansMod';
        } else if (s.phase === 2) {
            let num = parseInt(s.baseVal, 10);
            let expMod = Math.abs(num).toString();
            let expOp = (num * -1).toString();
            
            // Só aceita sem o '+' se for positivo, e com '-' se for negativo, para simplificar. Mas 0 é 0.
            if (expOp === '-0') expOp = '0';
            
            if (s.ansMod === expMod && s.ansOp === expOp) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) { 
        e.preventDefault();
        if (s.phase === 2) {
            s.activePart = s.activePart === 'ansMod' ? 'ansOp' : 'ansMod';
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return; 
    } 

    let val = s[s.activePart];
    if (/^[0-9]$/.test(e.key)) { 
        e.preventDefault(); 
        if (val.length < 5) val += e.key; 
    } else if (e.key === '-' && val === '' && (s.phase === 1 || (s.phase === 2 && s.activePart === 'ansOp'))) {
        e.preventDefault(); val = '-';
    } else if (e.key === 'Backspace' || e.key === 'Delete') { 
        e.preventDefault(); val = val.slice(0, -1); 
    }
    s[s.activePart] = val;
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderModulo7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 400px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Módulo e Oposto</div>`;
        html += `<div style="display: flex; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Número Inteiro:</div>`;
        
        let active = s.activePart === 'baseVal';
        html += `<div onclick="clickModulo7AnoPart('baseVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 70px; height: 45px; border-radius: 6px; border: 2px solid ${active ? '#4F46E5' : '#D1D5DB'}; background: ${active ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">`;
        html += s.baseVal === '' ? '&nbsp;' : s.baseVal;
        html += `</div></div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Pode usar '-' para números negativos. Enter para testar)</div>`;
    } else {
        let num = parseInt(s.baseVal, 10);
        let expMod = Math.abs(num).toString();
        let expOp = (num === 0) ? '0' : (num * -1).toString();

        if (s.phase === 3) {
            html += `<div style="display: flex; justify-content: space-around; width: 100%; margin-top: 5px;">`;
            // Módulo
            html += `<div style="display: flex; align-items: center; gap: 8px;">`;
            html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); border-left: 3px solid var(--pencil-color); border-right: 3px solid var(--pencil-color); padding: 0 8px;">${s.baseVal}</div>`;
            html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            html += `<div style="font-size: 32px; font-weight: bold; color: #4F46E5;">${expMod}</div>`;
            html += `</div>`;
            
            // Oposto
            html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">`;
            html += `<div style="font-size: 14px; font-weight: 600; color: #6B7280; text-transform: uppercase; letter-spacing: 1px;">Oposto</div>`;
            html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${expOp}</div>`;
            html += `</div>`;
            html += `</div>`;

            // Reta Simétrica (Escala Completa Dinâmica)
            html += `<div style="position: relative; width: 100%; height: 70px; margin-top: 25px; display: flex; align-items: center;">`;
            html += `<div style="position: absolute; left: 0; right: 0; height: 2px; background: var(--pencil-color);"></div>`;
            html += `<div style="position: absolute; left: -2px; width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-right: 10px solid var(--pencil-color);"></div>`;
            html += `<div style="position: absolute; right: -2px; width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 10px solid var(--pencil-color);"></div>`;
            
            let maxAbs = Math.max(Math.abs(num), 1);
            let diff = maxAbs * 2;
            let step = 1;
            
            if (diff >= 100) step = 20;
            else if (diff >= 50) step = 10;
            else if (diff >= 20) step = 5;
            else if (diff >= 10) step = 2;

            let rMin = Math.floor(-maxAbs / step) * step - step;
            let rMax = Math.ceil(maxAbs / step) * step + step;
            let range = rMax - rMin;
            const getPos = (val) => ((val - rMin) / range) * 100;
            
            for (let i = rMin + step; i <= rMax - step; i += step) {
                let pPos = getPos(i);
                let isZero = i === 0;
                let isBase = i === num && !isZero;
                let isOp = i === (num * -1) && !isZero;
                
                let color = isZero ? '#9CA3AF' : (isBase ? 'var(--pencil-color)' : (isOp ? '#10B981' : '#9CA3AF'));
                let weight = (isBase || isOp) ? 'bold' : 'normal';
                let size = (isBase || isOp) ? '18px' : '13px';
                let h = (isBase || isOp) ? '16px' : '10px';
                
                html += `<div style="position: absolute; left: ${pPos}%; top: 50%; transform: translate(-50%, -50%); width: 2px; height: ${h}; background: ${color};"></div>`;
                html += `<div style="position: absolute; left: ${pPos}%; top: 50%; transform: translate(-50%, 14px); font-size: ${size}; font-weight: ${weight}; color: ${color};">${i}</div>`;
            }

            [0, num, num * -1].forEach(pt => {
                if (pt % step !== 0) {
                    let pPos = getPos(pt);
                    let isZero = pt === 0;
                    let isBase = pt === num && !isZero;
                    let isOp = pt === (num * -1) && !isZero;
                    
                    let color = isZero ? '#9CA3AF' : (isBase ? 'var(--pencil-color)' : '#10B981');
                    let weight = (isBase || isOp) ? 'bold' : 'normal';
                    let size = (isBase || isOp) ? '18px' : '13px';
                    let h = (isBase || isOp) ? '16px' : '10px';
                    
                    html += `<div style="position: absolute; left: ${pPos}%; top: 50%; transform: translate(-50%, -50%); width: 2px; height: ${h}; background: ${color};"></div>`;
                    html += `<div style="position: absolute; left: ${pPos}%; top: 50%; transform: translate(-50%, 14px); font-size: ${size}; font-weight: ${weight}; color: ${color};">${pt}</div>`;
                }
            });
            
            // Arco a demonstrar a distância (Módulo)
            if (num !== 0) {
                let zeroPos = getPos(0);
                let numPos = getPos(num);
                let leftPos = Math.min(zeroPos, numPos);
                let rightPos = Math.max(zeroPos, numPos);
                
                html += `<svg width="100%" height="30" style="position: absolute; top: -15px; left: 0; overflow: visible;">
                    <path d="M ${leftPos}%,25 Q ${(leftPos + rightPos)/2}%,-10 ${rightPos}%,25" fill="none" stroke="#4F46E5" stroke-width="2" stroke-dasharray="4 4" />
                    <text x="${(leftPos + rightPos)/2}%" y="5" font-family="Poppins" font-size="12" font-weight="bold" fill="#4F46E5" text-anchor="middle">Distância: ${expMod}</text>
                </svg>`;
            }
            html += `</div>`;

        } else {
            // Fase de Input do Aluno
            const getBox = (part, expVal) => {
                let active = s.activePart === part;
                let isCorrect = s[part] !== '' ? s[part] === expVal : null;
                let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
                let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
                let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
                
                return `<div onclick="clickModulo7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 45px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; padding: 0 5px;">${s[part] === '' ? '&nbsp;' : s[part]}</div>`;
            };

            html += `<div style="display: flex; flex-direction: column; gap: 15px; width: 100%; align-items: center;">`;
            
            // Fila do Módulo
            html += `<div style="display: flex; align-items: center; gap: 10px;">`;
            html += `<div style="font-size: 16px; font-weight: 500; color: #4B5563; min-width: 90px; text-align: right;">Módulo:</div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); border-left: 3px solid var(--pencil-color); border-right: 3px solid var(--pencil-color); padding: 0 6px;">${s.baseVal}</div>`;
            html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            html += getBox('ansMod', expMod);
            html += `</div>`;
            
            // Fila do Oposto
            html += `<div style="display: flex; align-items: center; gap: 10px;">`;
            html += `<div style="font-size: 16px; font-weight: 500; color: #4B5563; min-width: 90px; text-align: right;">Oposto de <b style="color:var(--pencil-color)">${s.baseVal}</b>:</div>`;
            html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            html += getBox('ansOp', expOp);
            html += `</div>`;
            
            html += `</div>`;
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(O módulo é a distância até zero. O oposto tem o sinal contrário. Enter para validar)</div>`;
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

// =========================================
// ADIÇÃO ALGÉBRICA (7º ANO)
// =========================================
window.clickAlgebrica7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'algebrica-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function safeEvalAlgebrica(expr) {
    try {
        // Apenas permite números, parênteses, mais e menos
        let clean = expr.replace(/[^-+()\d]/g, '');
        if (clean === '') return null;
        // Usa a função nativa avaliando matematicamente
        return new Function('return ' + clean)();
    } catch (e) {
        return null;
    }
}

function handleAlgebrica7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        let expResult = safeEvalAlgebrica(s.baseVal);

        if (s.phase === 1 && s.baseVal !== '' && expResult !== null) {
            s.phase = 2;
            s.activePart = 'stepVal';
        } 
        else if (s.phase === 2 && s.stepVal !== '') {
            let stepResult = safeEvalAlgebrica(s.stepVal);
            // Verifica se tirou os parênteses e manteve o valor matemático igual
            if (!s.stepVal.includes('(') && !s.stepVal.includes(')') && stepResult === expResult) {
                s.phase = 3;
                s.activePart = 'finalVal';
            }
        }
        else if (s.phase === 3 && s.finalVal !== '') {
            let finalUser = parseInt(s.finalVal, 10);
            if (finalUser === expResult) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp'].includes(e.key)) { 
        e.preventDefault(); return; 
    } 

    let val = s[s.activePart];
    
    // Permitir números e símbolos matemáticos básicos para construir a expressão
    if (/^[0-9]$/.test(e.key) || ['+', '-', '(', ')', ' '].includes(e.key)) { 
        e.preventDefault(); 
        if (val.length < 30) val += e.key; 
    } else if (e.key === 'Backspace' || e.key === 'Delete') { 
        e.preventDefault(); val = val.slice(0, -1); 
    }
    
    s[s.activePart] = val;
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderAlgebrica7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 400px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Adição Algébrica</div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 5px; width: 100%;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Expressão original:</div>`;
        html += `<div onclick="clickAlgebrica7AnoPart('baseVal', event)" style="display: flex; align-items: center; width: 100%; min-height: 45px; border-radius: 6px; border: 2px solid ${s.activePart === 'baseVal' ? '#4F46E5' : '#D1D5DB'}; background: ${s.activePart === 'baseVal' ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px;">`;
        html += s.baseVal === '' ? '&nbsp;' : s.baseVal;
        html += `</div></div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Ex: -5 + (-3) - (+2) e pressione Enter)</div>`;
    } else {
        if (s.phase === 4) {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Resolução Passo a Passo</div>`;
        }

        // Expressão Original
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); margin-bottom: 5px; margin-top: 10px;">${s.baseVal}</div>`;
        
        // Fase 2: Eliminar Parênteses
        let activeStep = s.activePart === 'stepVal' && s.phase === 2;
        let borderStep = activeStep ? '#4F46E5' : (s.phase > 2 ? 'transparent' : '#D1D5DB');
        let bgStep = activeStep ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        
        html += `<div style="display: flex; align-items: center; gap: 10px; width: 100%; margin-bottom: 5px;">`;
        html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">=</div>`;
        html += `<div onclick="clickAlgebrica7AnoPart('stepVal', event)" style="display: flex; align-items: center; width: 100%; min-height: 40px; border-radius: 6px; border: 2px solid ${borderStep}; background: ${bgStep}; font-size: 26px; font-weight: bold; color: ${s.phase > 2 ? 'var(--pencil-color)' : (activeStep ? 'var(--pencil-color)' : '#9CA3AF')}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">`;
        html += s.stepVal === '' ? '&nbsp;' : s.stepVal;
        html += `</div>`;
        html += `</div>`;
        
        // Fase 3: Resultado Final
        if (s.phase >= 3) {
            let activeFinal = s.activePart === 'finalVal' && s.phase === 3;
            let borderFinal = activeFinal ? '#4F46E5' : (s.phase === 4 ? 'transparent' : '#D1D5DB');
            let bgFinal = activeFinal ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
            let colFinal = s.phase === 4 ? '#10B981' : 'var(--pencil-color)';
            
            html += `<div style="display: flex; align-items: center; gap: 10px; width: 100%;">`;
            html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">=</div>`;
            html += `<div onclick="clickAlgebrica7AnoPart('finalVal', event)" style="display: flex; align-items: center; min-width: 100px; height: 45px; border-radius: 6px; border: 2px solid ${borderFinal}; background: ${bgFinal}; font-size: 32px; font-weight: bold; color: ${colFinal}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">`;
            html += s.finalVal === '' ? '&nbsp;' : s.finalVal;
            html += `</div>`;
            html += `</div>`;
        }

        if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Reescreva a expressão eliminando os parênteses. Ex: -5-3-2)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Calcule o resultado final. Enter para validar)</div>`;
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
// POTENCIAÇÃO EM Z (7º ANO)
// =========================================
window.clickPotenciaZ7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'potencia-z-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handlePotenciaZ7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '' && s.baseVal !== '-' && s.expVal !== '') {
            let exp = parseInt(s.expVal, 10);
            if (exp > 1 && exp <= 10) { // Limita expansão a 10 para caber no ecrã
                s.phase = 2;
                s.expansion = new Array(exp).fill('');
                s.activePart = 'expPart-0';
            } else {
                s.phase = 3;
                s.activePart = 'finalAns';
            }
        } 
        else if (s.phase === 2) {
            let allCorrect = true;
            for (let i = 0; i < s.expansion.length; i++) {
                if (s.expansion[i] !== s.baseVal) allCorrect = false;
            }
            if (allCorrect) {
                s.phase = 3;
                s.activePart = 'finalAns';
            } else {
                // Tenta avançar o foco na expansão se estiver parcialmente preenchida
                let parts = s.activePart.split('-');
                if (parts[0] === 'expPart') {
                    let idx = parseInt(parts[1], 10);
                    if (s.expansion[idx] === s.baseVal && idx + 1 < s.expansion.length) {
                        s.activePart = `expPart-${idx + 1}`;
                    }
                }
            }
        }
        else if (s.phase === 3 && s.finalAns !== '') {
            let b = parseInt(s.baseVal, 10);
            let p = parseInt(s.expVal, 10);
            let expectedAns = Math.pow(b, p).toString();
            
            if (s.finalAns === expectedAns) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowLeft'].includes(e.key)) { 
        e.preventDefault();
        if (s.phase === 1) {
            s.activePart = s.activePart === 'baseVal' ? 'expVal' : 'baseVal';
        } else if (s.phase === 2 && s.activePart.startsWith('expPart')) {
            let idx = parseInt(s.activePart.split('-')[1], 10);
            if (e.key === 'ArrowLeft' && idx > 0) s.activePart = `expPart-${idx - 1}`;
            else if ((e.key === 'ArrowRight' || e.key === 'Tab') && idx + 1 < s.expansion.length) s.activePart = `expPart-${idx + 1}`;
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return; 
    } 

    let val = '';
    if (s.phase === 1) val = s[s.activePart];
    else if (s.phase === 2) val = s.expansion[parseInt(s.activePart.split('-')[1], 10)];
    else if (s.phase === 3) val = s.finalAns;

    if (/^[0-9]$/.test(e.key)) { 
        e.preventDefault(); 
        if (val.length < 8) val += e.key; 
    } else if (e.key === '-' && val === '' && s.activePart !== 'expVal') {
        e.preventDefault(); val = '-';
    } else if (e.key === 'Backspace' || e.key === 'Delete') { 
        e.preventDefault(); val = val.slice(0, -1); 
    } else return;

    if (s.phase === 1) s[s.activePart] = val;
    else if (s.phase === 2) s.expansion[parseInt(s.activePart.split('-')[1], 10)] = val;
    else if (s.phase === 3) s.finalAns = val;
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderPotenciaZ7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 400px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Potenciação em Z</div>`;
        html += `<div style="display: flex; align-items: flex-end; gap: 5px;">`;
        
        let actBase = s.activePart === 'baseVal';
        html += `<div style="display: flex; align-items: center; gap: 2px;">`;
        html += `<div style="font-size: 32px; color: var(--pencil-color);">(</div>`;
        html += `<div onclick="clickPotenciaZ7AnoPart('baseVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 50px; height: 45px; border-bottom: 2px solid ${actBase ? '#4F46E5' : '#D1D5DB'}; background: ${actBase ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 32px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 5px;">${s.baseVal === '' ? '&nbsp;' : s.baseVal}</div>`;
        html += `<div style="font-size: 32px; color: var(--pencil-color);">)</div>`;
        html += `</div>`;
        
        let actExp = s.activePart === 'expVal';
        html += `<div onclick="clickPotenciaZ7AnoPart('expVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 30px; height: 30px; margin-bottom: 25px; border-bottom: 2px solid ${actExp ? '#4F46E5' : '#D1D5DB'}; background: ${actExp ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 22px; font-weight: bold; color: #4F46E5; cursor: pointer; padding: 0 5px;">${s.expVal === '' ? '&nbsp;' : s.expVal}</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Introduza a base e o expoente. Tab para alternar)</div>`;
    } else {
        if (s.phase === 4) {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Cálculo Concluído</div>`;
        }
        
        // Expressão Inicial Desenhada
        let isNeg = s.baseVal.includes('-');
        let displayBase = isNeg ? `(${s.baseVal})` : s.baseVal;
        
        html += `<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: center;">`;
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); display: flex; align-items: flex-start;">${displayBase}<sup style="font-size: 20px; color: #4F46E5; margin-left: 2px;">${s.expVal}</sup></div>`;
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;

        // Fase 2: Expansão (Apenas visível se expoente > 1)
        let exp = parseInt(s.expVal, 10);
        if (exp > 1 && exp <= 10) {
            html += `<div style="display: flex; align-items: center; gap: 5px; flex-wrap: wrap;">`;
            for (let i = 0; i < exp; i++) {
                let actExpPart = s.activePart === `expPart-${i}` && s.phase === 2;
                let isCorr = s.expansion[i] !== '' ? s.expansion[i] === s.baseVal : null;
                if (s.phase > 2) isCorr = true;
                
                let col = isCorr === null ? 'var(--pencil-color)' : (isCorr ? '#10B981' : '#EF4444');
                if (s.phase > 2) col = 'var(--pencil-color)';
                let border = actExpPart ? '#4F46E5' : (isCorr === null ? '#D1D5DB' : (isCorr ? '#10B981' : '#EF4444'));
                if (s.phase > 2) border = 'transparent';
                
                html += `<div style="display: flex; align-items: center; gap: 2px;">`;
                if (isNeg) html += `<div style="font-size: 24px; color: var(--pencil-color);">(</div>`;
                html += `<div onclick="clickPotenciaZ7AnoPart('expPart-${i}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 40px; height: 35px; border-bottom: 2px solid ${border}; background: ${actExpPart ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; padding: 0 5px;">${s.expansion[i] === '' ? '&nbsp;' : s.expansion[i]}</div>`;
                if (isNeg) html += `<div style="font-size: 24px; color: var(--pencil-color);">)</div>`;
                html += `</div>`;
                
                if (i < exp - 1) {
                    html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); margin: 0 4px;">&times;</div>`;
                }
            }
            html += `</div>`;
        }

        // Fase 3: Resposta Final
        if (s.phase >= 3) {
            if (exp > 1 && exp <= 10) html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            
            let actFinal = s.activePart === 'finalAns' && s.phase === 3;
            let expectedAns = Math.pow(parseInt(s.baseVal, 10), parseInt(s.expVal, 10)).toString();
            let isCorrFinal = s.finalAns !== '' ? s.finalAns === expectedAns : null;
            if (s.phase === 4) isCorrFinal = true;
            
            let colFinal = s.phase === 4 ? '#10B981' : (isCorrFinal === null ? 'var(--pencil-color)' : (isCorrFinal ? '#10B981' : '#EF4444'));
            let borderFinal = actFinal ? '#4F46E5' : (s.phase === 4 ? 'transparent' : (isCorrFinal === null ? '#D1D5DB' : (isCorrFinal ? '#10B981' : '#EF4444')));
            
            html += `<div onclick="clickPotenciaZ7AnoPart('finalAns', event)" style="display: flex; justify-content: center; align-items: center; min-width: 70px; height: 45px; border-radius: 6px; border: 2px solid ${borderFinal}; background: ${actFinal ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 32px; font-weight: bold; color: ${colFinal}; cursor: pointer; padding: 0 10px;">${s.finalAns === '' ? '&nbsp;' : s.finalAns}</div>`;
        }
        
        html += `</div>`;

        if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Desdobre a multiplicação preenchendo todos os fatores)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Calcule o resultado final tendo em atenção a regra dos sinais)</div>`;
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
// RAIZ QUADRADA EXATA EM Z (7º ANO)
// =========================================
window.clickRaizZ7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'raiz-z-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleRaizZ7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.radVal !== '' && s.radVal !== '-') {
            let rad = parseInt(s.radVal, 10);
            if (rad < 0) {
                // Radicando negativo não tem raiz em Z
                s.isNegativeRad = true;
                s.phase = 2;
                s.activePart = 'confirmNoSolution';
            } else {
                let root = Math.sqrt(rad);
                if (Number.isInteger(root)) {
                    s.isNegativeRad = false;
                    s.expectedRoot = root.toString();
                    s.phase = 2;
                    s.activePart = 'proofVal';
                }
            }
        } else if (s.phase === 2) {
            if (s.isNegativeRad) {
                // Carimba a inexistência em Z
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            } else {
                if (s.proofVal === s.expectedRoot) {
                    s.phase = 2.5;
                    s.activePart = 'ansVal';
                }
            }
        } else if (s.phase === 2.5) {
            if (s.ansVal === s.expectedRoot) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        return;
    }

    let val = '';
    if (s.phase === 1) val = s.radVal;
    else if (s.phase === 2 && !s.isNegativeRad) val = s.proofVal;
    else if (s.phase === 2.5) val = s.ansVal;

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 6) val += e.key;
    } else if (e.key === '-' && s.phase === 1 && val === '') {
        e.preventDefault();
        val = '-';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    if (s.phase === 1) s.radVal = val;
    else if (s.phase === 2 && !s.isNegativeRad) s.proofVal = val;
    else if (s.phase === 2.5) s.ansVal = val;

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderRaizZ7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 380px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Raiz Quadrada em ℤ</div>`;
        html += `<div style="display: flex; align-items: center; gap: 5px; margin-top: 10px;">`;
        html += `<div style="font-size: 55px; font-weight: 300; color: #4F46E5; line-height: 0.8; padding-top: 10px;">&radic;</div>`;
        
        let act = s.activePart === 'radVal';
        html += `<div onclick="clickRaizZ7AnoPart('radVal', event)" style="display: flex; align-items: center; justify-content: center; min-width: 65px; height: 42px; border-top: 3px solid #4F46E5; border-bottom: 2px solid ${act ? '#4F46E5' : '#D1D5DB'}; background: ${act ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 28px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 8px;">`;
        html += s.radVal === '' ? '&nbsp;' : s.radVal;
        html += `</div></div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Digite o número. Use '-' para números negativos. Enter para validar)</div>`;
    } else {
        if (s.phase === 3) {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Raiz Quadrada em ℤ</div>`;
        }

        if (s.isNegativeRad) {
            // CASO RADICANDO NEGATIVO
            html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 10px;">`;
            html += `<div style="display: flex; align-items: center;">`;
            html += `<div style="font-size: 55px; font-weight: 300; color: #EF4444; line-height: 0.8; padding-top: 10px;">&radic;</div>`;
            html += `<div style="font-size: 28px; font-weight: bold; color: #EF4444; border-top: 3px solid #EF4444; padding: 0 6px;">${s.radVal}</div>`;
            html += `</div>`;
            html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color);">&notin;</div>`;
            html += `<div style="font-size: 34px; font-weight: bold; color: #4F46E5;">ℤ</div>`;
            html += `</div>`;

            html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
            html += `<div style="padding: 8px 14px; border-radius: 8px; border: 2px dashed #EF4444; background: rgba(239, 68, 68, 0.08); font-size: 15px; font-weight: 600; color: #DC2626; text-align: center;">`;
            html += `Não existe raiz quadrada de número negativo em ℤ!`;
            html += `</div>`;
            html += `<div style="font-size: 13px; color: #6B7280; text-align: center;">Pois nenhum número inteiro elevado ao quadrado resulta num valor negativo.</div>`;

            if (s.phase === 2) {
                html += `<div style="font-size:12px; color:#4F46E5; margin-top:10px; font-weight: 600;">Pressione Enter para carimbar no quadro.</div>`;
            }
        } else {
            // CASO RADICANDO POSITIVO OU ZERO
            let rad = parseInt(s.radVal, 10);
            let root = s.expectedRoot;

            html += `<div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap; justify-content: center; margin-top: 5px;">`;
            
            // Raiz
            html += `<div style="display: flex; align-items: center;">`;
            html += `<div style="font-size: 55px; font-weight: 300; color: #4F46E5; line-height: 0.8; padding-top: 10px;">&radic;</div>`;
            html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); border-top: 3px solid #4F46E5; padding: 0 6px;">${s.radVal}</div>`;
            html += `</div>`;

            // Sinal = e Resposta Final
            html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">=</div>`;

            let isAnsAct = s.activePart === 'ansVal' && s.phase === 2.5;
            let isAnsCorr = s.ansVal !== '' ? s.ansVal === root : null;
            if (s.phase === 3) isAnsCorr = true;

            let colAns = isAnsCorr === null ? 'var(--pencil-color)' : (isAnsCorr ? '#10B981' : '#EF4444');
            let borderAns = isAnsAct ? '#4F46E5' : (s.phase === 3 ? 'transparent' : (isAnsCorr === null ? '#D1D5DB' : colAns));
            let bgAns = isAnsAct ? 'rgba(79, 70, 229, 0.1)' : 'transparent';

            html += `<div onclick="clickRaizZ7AnoPart('ansVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 55px; height: 42px; border-radius: 6px; border: 2px solid ${borderAns}; background: ${bgAns}; font-size: 30px; font-weight: bold; color: ${colAns}; cursor: pointer; padding: 0 6px;">`;
            html += s.ansVal === '' ? '&nbsp;' : s.ansVal;
            html += `</div>`;

            html += `</div>`;

            // Bloco de Prova / Justificação: pois (raiz)² = radicando
            html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
            html += `<div style="display: flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 600; color: #4B5563;">`;
            html += `<span>Pois:</span>`;

            let isProofAct = s.activePart === 'proofVal' && s.phase === 2;
            let isProofCorr = s.proofVal !== '' ? s.proofVal === root : null;
            if (s.phase > 2) isProofCorr = true;

            let colProof = isProofCorr === null ? 'var(--pencil-color)' : (isProofCorr ? '#10B981' : '#EF4444');
            let borderProof = isProofAct ? '#4F46E5' : (s.phase === 3 ? 'transparent' : (isProofCorr === null ? '#D1D5DB' : colProof));
            let bgProof = isProofAct ? 'rgba(79, 70, 229, 0.1)' : 'transparent';

            html += `<div style="display: flex; align-items: flex-start;">`;
            html += `<div onclick="clickRaizZ7AnoPart('proofVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 45px; height: 36px; border-radius: 6px; border: 2px solid ${borderProof}; background: ${bgProof}; font-size: 22px; font-weight: bold; color: ${colProof}; cursor: pointer; padding: 0 6px;">`;
            html += (s.phase > 2 ? root : (s.proofVal === '' ? '&nbsp;' : s.proofVal));
            html += `</div>`;
            html += `<sup style="font-size: 16px; color: #4F46E5; margin-left: 2px;">2</sup>`;
            html += `</div>`;

            html += `<span>=</span>`;
            html += `<span style="color: var(--pencil-color); font-weight: bold;">${rad}</span>`;
            html += `</div>`;

            if (s.phase === 2) {
                html += `<div style="font-size:12px; color:#6B7280; margin-top:8px;">(Qual número elevado ao quadrado dá ${rad}? Preencha e pressione Enter)</div>`;
            } else if (s.phase === 2.5) {
                html += `<div style="font-size:12px; color:#6B7280; margin-top:8px;">(Preencha o resultado da raiz e pressione Enter para carimbar)</div>`;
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

// =========================================
// SIMETRIA E TRANSFORMAÇÕES (7º ANO)
// =========================================
window.selectSimetria7Ano = function(idx) {
    if (activeCalcState && activeCalcState.operator === 'simetria-7ano' && activeCalcState.phase === 1) {
        activeCalcState.typeIdx = idx;
        activeCalcState.phase = 2;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleSimetria7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            s.phase = 2;
        } else if (s.phase === 2) {
            s.showLines = true;
            s.phase = 3;
            setTimeout(() => finalizeCalc(), 100);
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        if (['ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            s.typeIdx = (s.typeIdx + 1) % s.types.length;
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        } else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.typeIdx = (s.typeIdx - 1 + s.types.length) % s.types.length;
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
    }
}

function renderSimetria7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 420px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Estudo de Simetria</div>`;
        html += `<div style="font-size: 14px; color: #6B7280; margin-bottom: 10px;">Selecione o tipo de transformação:</div>`;
        html += `<div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; max-width: 420px;">`;

        s.types.forEach((type, idx) => {
            let isActive = idx === s.typeIdx;
            let bg = isActive ? '#4F46E5' : 'transparent';
            let col = isActive ? 'white' : 'var(--pencil-color)';
            let border = isActive ? '#4F46E5' : '#D1D5DB';
            html += `<div onclick="selectSimetria7Ano(${idx})" style="padding: 8px 14px; border: 2px solid ${border}; border-radius: 8px; background: ${bg}; color: ${col}; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.2s;">${type}</div>`;
        });

        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:15px;">(Use as setas para escolher e prima Enter)</div>`;
    } else {
        const type = s.types[s.typeIdx];
        if (s.phase === 3) {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Simetria: ${type}</div>`;
        } else {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Construção: ${type}</div>`;
        }

        // Desenho Geométrico SVG
        const stroke = 'var(--pencil-color)';
        let svgW = 340, svgH = 220;
        let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 340 220" style="overflow:visible; background: white; border: 1px dashed #D1D5DB; border-radius: 8px; margin-top: 5px;">`;

        // Grelha de fundo suave
        for (let x = 20; x < svgW; x += 20) {
            svg += `<line x1="${x}" y1="0" x2="${x}" y2="${svgH}" stroke="#F3F4F6" stroke-width="1"/>`;
        }
        for (let y = 20; y < svgH; y += 20) {
            svg += `<line x1="0" y1="${y}" x2="${svgW}" y2="${y}" stroke="#F3F4F6" stroke-width="1"/>`;
        }

        if (type.startsWith('Axial')) {
            // Eixo Vertical de Simetria (e)
            svg += `<line x1="170" y1="10" x2="170" y2="210" stroke="#4F46E5" stroke-width="2" stroke-dasharray="6,4"/>`;
            svg += `<text x="175" y="25" fill="#4F46E5" font-family="'Poppins', sans-serif" font-weight="bold" font-size="13">eixo</text>`;

            // Figura Original (Triângulo à esquerda)
            svg += `<polygon points="70,60 130,100 80,150" fill="rgba(79, 70, 229, 0.15)" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`;
            svg += `<text x="90" y="105" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14">F</text>`;

            // Linhas de correspondência perpendicular
            if (s.phase >= 2) {
                svg += `<line x1="70" y1="60" x2="270" y2="60" stroke="#10B981" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.7"/>`;
                svg += `<line x1="130" y1="100" x2="210" y2="100" stroke="#10B981" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.7"/>`;
                svg += `<line x1="80" y1="150" x2="260" y2="150" stroke="#10B981" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.7"/>`;
            }

            // Figura Refletida (Simétrica à direita)
            svg += `<polygon points="270,60 210,100 260,150" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" stroke-width="2.5" stroke-linejoin="round"/>`;
            svg += `<text x="245" y="105" fill="#10B981" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14">F'</text>`;

        } else if (type.startsWith('Central')) {
            // Ponto Central O
            svg += `<circle cx="170" cy="110" r="4.5" fill="#4F46E5"/>`;
            svg += `<text x="175" y="108" fill="#4F46E5" font-family="'Poppins', sans-serif" font-weight="bold" font-size="13">O</text>`;

            // Figura Original
            svg += `<polygon points="80,50 140,70 100,120" fill="rgba(79, 70, 229, 0.15)" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`;
            svg += `<text x="105" y="85" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14">F</text>`;

            // Linhas passantess pelo centro O
            if (s.phase >= 2) {
                svg += `<line x1="80" y1="50" x2="260" y2="170" stroke="#10B981" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.7"/>`;
                svg += `<line x1="140" y1="70" x2="200" y2="150" stroke="#10B981" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.7"/>`;
                svg += `<line x1="100" y1="120" x2="240" y2="100" stroke="#10B981" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.7"/>`;
            }

            // Figura Invertida (Refletida em relação a O)
            svg += `<polygon points="260,170 200,150 240,100" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" stroke-width="2.5" stroke-linejoin="round"/>`;
            svg += `<text x="230" y="145" fill="#10B981" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14">F'</text>`;

        } else if (type.startsWith('Translação')) {
            // Vetor de Translação (u)
            svg += `<line x1="100" y1="35" x2="220" y2="35" stroke="#4F46E5" stroke-width="2.5"/>`;
            svg += `<polygon points="220,35 212,30 212,40" fill="#4F46E5"/>`;
            svg += `<text x="160" y="27" fill="#4F46E5" font-family="'Poppins', sans-serif" font-weight="bold" font-size="13">vetor &rarr;</text>`;

            // Figura Original
            svg += `<polygon points="50,90 110,90 80,160" fill="rgba(79, 70, 229, 0.15)" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`;
            svg += `<text x="75" y="120" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14">F</text>`;

            // Trajetos de Translação
            if (s.phase >= 2) {
                svg += `<line x1="50" y1="90" x2="170" y2="90" stroke="#10B981" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.7"/>`;
                svg += `<line x1="110" y1="90" x2="230" y2="90" stroke="#10B981" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.7"/>`;
                svg += `<line x1="80" y1="160" x2="200" y2="160" stroke="#10B981" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.7"/>`;
            }

            // Figura Transladada
            svg += `<polygon points="170,90 230,90 200,160" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" stroke-width="2.5" stroke-linejoin="round"/>`;
            svg += `<text x="195" y="120" fill="#10B981" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14">F'</text>`;

        } else if (type.startsWith('Rotação')) {
            // Centro de Rotação O
            svg += `<circle cx="170" cy="140" r="4.5" fill="#4F46E5"/>`;
            svg += `<text x="175" y="155" fill="#4F46E5" font-family="'Poppins', sans-serif" font-weight="bold" font-size="13">O (90°)</text>`;

            // Arco do ângulo de rotação
            svg += `<path d="M 215,140 A 45,45 0 0,0 170,95" fill="none" stroke="#4F46E5" stroke-width="1.8" stroke-dasharray="4,3"/>`;
            svg += `<polygon points="170,95 174,103 166,103" fill="#4F46E5"/>`;

            // Figura Original (Braço horizontal)
            svg += `<polygon points="170,140 240,140 210,175" fill="rgba(79, 70, 229, 0.15)" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`;
            svg += `<text x="205" y="155" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14">F</text>`;

            // Figura Rodada a 90° (Braço vertical)
            svg += `<polygon points="170,140 170,70 135,100" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" stroke-width="2.5" stroke-linejoin="round"/>`;
            svg += `<text x="155" y="105" fill="#10B981" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14">F'</text>`;
        }

        svg += `</svg>`;
        html += svg;

        if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#4F46E5; font-weight:600; margin-top:10px; text-align:center;">Figura e imagem geométrica correspondente mapeadas!<br>Prima Enter para carimbar no quadro.</div>`;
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

// =========================================
// AMPLIAÇÃO E REDUÇÃO DE FIGURAS (7º ANO)
// =========================================
window.clickAmpliacao7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'ampliacao-7ano') {
        event.stopPropagation();
        const s = activeCalcState;
        if (s.phase === 1 && ['wVal', 'hVal', 'kVal'].includes(part)) {
            s.activePart = part;
        } else if (s.phase === 2 && part === 'newW') {
            s.activePart = part;
        } else if (s.phase === 3 && part === 'newH') {
            s.activePart = part;
        }
        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleAmpliacao7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            if (s.wVal !== '' && s.hVal !== '' && s.kVal !== '') {
                s.phase = 2;
                s.activePart = 'newW';
            }
        } else if (s.phase === 2) {
            let w = parseInt(s.wVal, 10);
            let k = parseFloat(s.kVal.replace(',', '.'));
            let expW = w * k;
            
            if (s.newW !== '' && parseFloat(s.newW.replace(',', '.')) === expW) {
                s.phase = 3;
                s.activePart = 'newH';
            }
        } else if (s.phase === 3) {
            let h = parseInt(s.hVal, 10);
            let k = parseFloat(s.kVal.replace(',', '.'));
            let expH = h * k;
            
            if (s.newH !== '' && parseFloat(s.newH.replace(',', '.')) === expH) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            const parts = ['wVal', 'hVal', 'kVal'];
            let idx = parts.indexOf(s.activePart);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = parts[(idx + 1) % 3];
            } else {
                s.activePart = parts[(idx - 1 + 3) % 3];
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    let val = s[s.activePart] || '';
    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 4) val += e.key;
    } else if (e.key === ',' || e.key === '.') {
        e.preventDefault();
        if ((s.activePart === 'kVal' || s.activePart === 'newW' || s.activePart === 'newH') && !val.includes(',')) {
            val += ',';
        }
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    s[s.activePart] = val;
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderAmpliacao7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 440px;">`;

    const getBox = (part, val, isCorrect, label) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 4) border = 'transparent'; 

        return `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">
            <div style="font-size: 13px; font-weight: 500; color: #6B7280;">${label}</div>
            <div onclick="clickAmpliacao7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 50px; height: 40px; padding: 0 10px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 22px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Ampliação / Redução</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px; margin-top: 10px;">`;
        html += getBox('wVal', s.wVal, null, 'Largura (b)');
        html += getBox('hVal', s.hVal, null, 'Altura (h)');
        html += `<div style="width: 2px; height: 50px; background-color: #E5E7EB; margin: 0 5px;"></div>`;
        html += getBox('kVal', s.kVal, null, 'Fator de Escala (k)');
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align:center;">(Preencha as medidas iniciais e a constante k. Pressione Enter)</div>`;
    } else {
        let w = parseInt(s.wVal, 10);
        let h = parseInt(s.hVal, 10);
        let k = parseFloat(s.kVal.replace(',', '.'));
        
        let typeStr = k > 1 ? 'Ampliação' : (k === 1 ? 'Isometria' : 'Redução');
        
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">${typeStr} (k = ${s.kVal})</div>`;

        // Renderização do SVG (Esquema comparativo com Grelha Alinhada)
        html += `<div style="margin: 10px 0; padding: 15px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; display: flex; align-items: flex-end; justify-content: center; gap: 30px;">`;
        
        const strokeCol = 'var(--pencil-color)';
        
        let expW = w * k;
        let expH = h * k;

        // Retângulo 1 (Original)
        let unit = 15; 
        let rect1W = w * unit;
        let rect1H = h * unit;
        
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">`;
        html += `<div style="font-size: 14px; font-weight: bold; color: ${strokeCol};">Original</div>`;
        html += `<svg viewBox="0 0 ${rect1W + 50} ${rect1H + 50}" width="${Math.min(rect1W + 50, 160)}" height="${Math.min(rect1H + 50, 160)}" style="overflow:visible;">`;
        
        // CORREÇÃO: O atributo patternTransform força a grelha a começar no exato ponto (25, 20)
        html += `<defs><pattern id="grid_orig" width="${unit}" height="${unit}" patternUnits="userSpaceOnUse" patternTransform="translate(25, 20)"><rect width="${unit}" height="${unit}" fill="none" stroke="#E5E7EB" stroke-width="1"/></pattern></defs>`;
        html += `<rect x="25" y="20" width="${rect1W}" height="${rect1H}" fill="url(#grid_orig)" stroke="${strokeCol}" stroke-width="2"/>`;
        html += `<text x="${25 + rect1W/2}" y="${rect1H + 40}" font-family="'Poppins', sans-serif" font-weight="600" font-size="${Math.max(12, unit*0.8)}" fill="${strokeCol}" text-anchor="middle">${s.wVal}</text>`;
        html += `<text x="10" y="${20 + rect1H/2}" font-family="'Poppins', sans-serif" font-weight="600" font-size="${Math.max(12, unit*0.8)}" fill="${strokeCol}" dominant-baseline="middle" text-anchor="middle">${s.hVal}</text>`;
        html += `</svg></div>`;

        html += `<div style="font-size: 24px; color: #9CA3AF; margin-bottom: 20px;">&rarr;</div>`;

        // Retângulo 2 (Imagem)
        let rect2W = expW * unit;
        let rect2H = expH * unit;

        let w2Corr = s.phase > 2 || (s.phase === 2 && s.newW !== '' && parseFloat(s.newW.replace(',','.')) === expW);
        let h2Corr = s.phase > 3 || (s.phase === 3 && s.newH !== '' && parseFloat(s.newH.replace(',','.')) === expH);

        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">`;
        html += `<div style="font-size: 14px; font-weight: bold; color: ${s.phase === 4 ? '#10B981' : '#4F46E5'};">Imagem</div>`;
        html += `<svg viewBox="0 0 ${rect2W + 50} ${rect2H + 50}" width="${Math.min(rect2W + 50, 200)}" height="${Math.min(rect2H + 50, 200)}" style="overflow:visible;">`;
        
        // CORREÇÃO GRELHA DA IMAGEM
        html += `<defs><pattern id="grid_img" width="${unit}" height="${unit}" patternUnits="userSpaceOnUse" patternTransform="translate(25, 20)"><rect width="${unit}" height="${unit}" fill="none" stroke="#E5E7EB" stroke-width="1"/></pattern></defs>`;
        html += `<rect x="25" y="20" width="${rect2W}" height="${rect2H}" fill="url(#grid_img)" stroke="${s.phase === 4 ? '#10B981' : '#4F46E5'}" stroke-width="2"/>`;
        
        let textW2 = s.newW === '' ? '?' : s.newW;
        let textH2 = s.newH === '' ? '?' : s.newH;
        let colW2 = s.phase === 4 ? '#10B981' : (s.phase > 2 || w2Corr ? '#10B981' : '#4F46E5');
        let colH2 = s.phase === 4 ? '#10B981' : (s.phase > 3 || h2Corr ? '#10B981' : '#4F46E5');

        html += `<text x="${25 + rect2W/2}" y="${rect2H + 40}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="${Math.max(12, unit*0.8)}" fill="${colW2}" text-anchor="middle">${textW2}</text>`;
        html += `<text x="10" y="${20 + rect2H/2}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="${Math.max(12, unit*0.8)}" fill="${colH2}" dominant-baseline="middle" text-anchor="middle">${textH2}</text>`;
        html += `</svg></div>`;
        
        html += `</div>`;

        // Zona de Cálculos Matemáticos
        if (s.phase === 4) {
            html += `<div style="display: flex; gap: 20px; margin-top: 5px;">`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">b' = ${s.wVal} &times; ${s.kVal} = <span style="color: #10B981;">${s.newW}</span></div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">h' = ${s.hVal} &times; ${s.kVal} = <span style="color: #10B981;">${s.newH}</span></div>`;
            html += `</div>`;
        } else {
            html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 300px;">`;
            
            let isWCorrect = s.newW !== '' ? parseFloat(s.newW.replace(',','.')) === expW : null;
            if (s.phase > 2) isWCorrect = true;
            html += `<div style="display: flex; align-items: center; justify-content: space-between;">`;
            html += `<div style="font-size: 18px; font-weight: 500; color: var(--pencil-color);">Nova Largura (b'):</div>`;
            html += getBox('newW', s.newW, isWCorrect, '');
            html += `</div>`;

            if (s.phase >= 3) {
                let isHCorrect = s.newH !== '' ? parseFloat(s.newH.replace(',','.')) === expH : null;
                html += `<div style="display: flex; align-items: center; justify-content: space-between;">`;
                html += `<div style="font-size: 18px; font-weight: 500; color: var(--pencil-color);">Nova Altura (h'):</div>`;
                html += getBox('newH', s.newH, isHCorrect, '');
                html += `</div>`;
            }
            html += `</div>`;
        }

        if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align:center;">(Multiplique a Largura pelo fator k. Pressione Enter)</div>`;
        else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align:center;">(Multiplique a Altura pelo fator k. Pressione Enter para carimbar)</div>`;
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
// LABORATÓRIO DO PLANO CARTESIANO E REFLEXÕES (7º ANO)
// =========================================
window.clickCartesiano7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'cartesiano-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.addCartesianPoint7Ano = function(event) {
    if (activeCalcState && activeCalcState.operator === 'cartesiano-7ano' && activeCalcState.phase === 1) {
        event.stopPropagation();
        const s = activeCalcState;
        if (s.pts.length < 5) {
            const nextName = String.fromCharCode(65 + s.pts.length);
            s.pts.push({name: nextName, x: '', y: ''});
            s.activePart = `pt-${s.pts.length - 1}-x`;
            if (s.el) s.el.focus();
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
    }
};

window.clickCartesianGrid7Ano = function(event) {
    const s = activeCalcState;
    if (!s || s.operator !== 'cartesiano-7ano' || s.phase !== 3) return;
    if (s.targetPtIdx >= s.pts.length) return; 

    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    const unit = 20;
    const cx = 200;
    const cy = 200;

    let gridX = Math.round((clickX - cx) / unit);
    let gridY = Math.round((cy - clickY) / unit); 

    if (gridX < -10) gridX = -10; if (gridX > 10) gridX = 10;
    if (gridY < -10) gridY = -10; if (gridY > 10) gridY = 10;

    let refl = s.reflOptions[s.reflIdx];
    let origX = parseInt(s.pts[s.targetPtIdx].x);
    let origY = parseInt(s.pts[s.targetPtIdx].y);
    
    let expectedX = origX;
    let expectedY = origY;

    if (refl === 'Eixo x') expectedY = -origY;
    else if (refl === 'Eixo y') expectedX = -origX;
    else if (refl === 'Origem') { expectedX = -origX; expectedY = -origY; }

    let isCorrect = (gridX === expectedX && gridY === expectedY);
    let labelText = isCorrect ? `${s.pts[s.targetPtIdx].name}${refl !== 'Nenhuma' ? "'" : ""}` : `(${gridX}, ${gridY})`;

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
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
};

function handleCartesiano7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            let valid = s.pts.every(p => p.x !== '' && p.y !== '' && !isNaN(p.x) && !isNaN(p.y));
            if (valid) {
                if (s.reflIdx > 0) {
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
            let refl = s.reflOptions[s.reflIdx];
            let allCorrect = true;
            
            s.pts.forEach((p, i) => {
                let eX = parseInt(p.x); let eY = parseInt(p.y);
                if (refl === 'Eixo x') eY = -eY;
                else if (refl === 'Eixo y') eX = -eX;
                else if (refl === 'Origem') { eX = -eX; eY = -eY; }

                // Se o resultado esperado for 0, permite '0' ou '-0'
                let uX = s.studentPts[i].x;
                let uY = s.studentPts[i].y;
                
                if (eX === 0 && (uX === '0' || uX === '-0')) { /* OK */ }
                else if (parseInt(uX) !== eX) allCorrect = false;

                if (eY === 0 && (uY === '0' || uY === '-0')) { /* OK */ }
                else if (parseInt(uY) !== eY) allCorrect = false;
            });

            if (allCorrect) {
                s.phase = 3;
                s.targetPtIdx = 0;
                s.activePart = '';
            }
        } else if (s.phase === 3) {
            if (s.targetPtIdx >= s.pts.length) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.phase === 1) {
            s.pts.forEach((p, i) => { fields.push(`pt-${i}-x`, `pt-${i}-y`); });
            fields.push('refl');
        } else if (s.phase === 2) {
            s.pts.forEach((p, i) => { fields.push(`spt-${i}-x`, `spt-${i}-y`); });
        }

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                if (s.activePart === 'refl') {
                    s.reflIdx = (s.reflIdx + 1) % s.reflOptions.length;
                } else {
                    s.activePart = fields[(idx + 1) % fields.length];
                }
            } else {
                if (s.activePart === 'refl') {
                    s.reflIdx = (s.reflIdx - 1 + s.reflOptions.length) % s.reflOptions.length;
                } else {
                    s.activePart = fields[(idx - 1 + fields.length) % fields.length];
                }
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
    let parts = s.activePart.split('-');
    let val = '';
    
    if (parts[0] === 'pt') val = s.pts[parts[1]][parts[2]];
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
    else if (parts[0] === 'spt') s.studentPts[parts[1]][parts[2]] = val;

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderCartesiano7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 380px;">`;

    const getBox = (part, val, isCorrect = null, label = null) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        
        let labelHtml = label ? `<div style="position: absolute; top: -16px; font-size: 12px; color: #6B7280; font-weight: 600;">${label}</div>` : '';

        return `<div onclick="clickCartesiano7AnoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; min-width: 45px; padding: 2px 5px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 20px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
            ${labelHtml}
            ${val === '' ? '&nbsp;' : val}
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Plano Cartesiano e Reflexão</div>`;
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
            html += `<div onclick="addCartesianPoint7Ano(event)" style="margin-top: 5px; padding: 4px 15px; border-radius: 20px; background: #EEF2FF; color: #4F46E5; font-size: 14px; font-weight: bold; cursor: pointer; border: 1px dashed #C7D2FE;">+ Adicionar Ponto</div>`;
        }

        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
        
        // Seletor de Reflexão
        let isReflActive = s.activePart === 'refl';
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 5px;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Aplicar Reflexão:</div>`;
        html += `<div style="display: flex; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 16px; color: #9CA3AF;">&larr;</div>`;
        html += `<div onclick="clickCartesiano7AnoPart('refl', event)" style="padding: 5px 15px; border-radius: 6px; border: 2px solid ${isReflActive ? '#4F46E5' : '#D1D5DB'}; background: ${isReflActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 16px; font-weight: 600; color: var(--pencil-color); cursor: pointer; min-width: 100px; text-align: center;">${s.reflOptions[s.reflIdx]}</div>`;
        html += `<div style="font-size: 16px; color: #9CA3AF;">&rarr;</div>`;
        html += `</div></div>`;
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Insira valores de -10 a 10. Tab para alternar, setas para a reflexão)</div>`;
    } 
    else if (s.phase === 2) {
        let refl = s.reflOptions[s.reflIdx];
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Transformação Algébrica</div>`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280; margin-bottom: 10px;">Reflexão em relação a: <span style="color: #4F46E5; font-weight: bold;">${refl}</span></div>`;
        html += `<div style="display: flex; flex-direction: column; gap: 16px; align-items: center;">`;
        
        s.pts.forEach((p, i) => {
            let eX = parseInt(p.x); let eY = parseInt(p.y);
            if (refl === 'Eixo x') eY = -eY;
            else if (refl === 'Eixo y') eX = -eX;
            else if (refl === 'Origem') { eX = -eX; eY = -eY; }

            let uX = s.studentPts[i].x; let uY = s.studentPts[i].y;
            
            let cX = null, cY = null;
            if (uX !== '') {
                if (eX === 0 && (uX === '0' || uX === '-0')) cX = true;
                else cX = parseInt(uX) === eX;
            }
            if (uY !== '') {
                if (eY === 0 && (uY === '0' || uY === '-0')) cY = true;
                else cY = parseInt(uY) === eY;
            }
            
            let labelX = i === 0 ? 'x' : null;
            let labelY = i === 0 ? 'y' : null;

            html += `<div style="display: flex; align-items: center; gap: 10px;">`;
            html += `<div style="font-size: 16px; font-weight: 500; color: #9CA3AF; width: 70px; text-align: right;">${p.name}(${p.x}, ${p.y})</div>`;
            html += `<div style="font-size: 20px; color: #4F46E5; margin: 0 5px;">&rarr;</div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${p.name}' (</div>`;
            html += getBox(`spt-${i}-x`, uX, cX, labelX);
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">,</div>`;
            html += getBox(`spt-${i}-y`, uY, cY, labelY);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">)</div>`;
            html += `</div>`;
        });
        
        html += `</div>`;
        
        if (refl === 'Eixo x') html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(No Eixo X, o simétrico inverte o sinal do <b>y</b>. Enter para validar)</div>`;
        else if (refl === 'Eixo y') html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(No Eixo Y, o simétrico inverte o sinal do <b>x</b>. Enter para validar)</div>`;
        else if (refl === 'Origem') html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Na Origem, invertem-se os sinais de <b>x</b> e <b>y</b>. Enter para validar)</div>`;
    } 
    else if (s.phase >= 3) {
        let refl = s.reflOptions[s.reflIdx];
        let isDone = s.targetPtIdx >= s.pts.length;
        let targetName = isDone ? '' : `${s.pts[s.targetPtIdx].name}${refl !== 'Nenhuma' ? "'" : ""}`;
        
        if (s.phase === 4) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:10px;">Plano Cartesiano Concluído!</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Localize o Ponto ${targetName}</div>`;
        
        // Área do Gráfico SVG
        html += `<div style="margin: 10px 0; padding: 5px; border: 2px solid #D1D5DB; border-radius: 8px; background: white;">`;
        let svg = `<svg width="400" height="400" onclick="clickCartesianGrid7Ano(event)" style="overflow:visible; cursor: crosshair; display: block;">`;
        
        // Eixos e Grelha
        for(let i=0; i<=20; i++) {
            let pos = i * 20;
            let isCenter = i === 10;
            let stroke = isCenter ? '#111827' : '#E5E7EB';
            let strokeW = isCenter ? '2' : '1';
            svg += `<line x1="${pos}" y1="0" x2="${pos}" y2="400" stroke="${stroke}" stroke-width="${strokeW}"/>`;
            svg += `<line x1="0" y1="${pos}" x2="400" y2="${pos}" stroke="${stroke}" stroke-width="${strokeW}"/>`;
            
            if (i % 2 === 0 && i !== 10) {
                let num = i - 10;
                svg += `<text x="${pos}" y="215" font-family="'Poppins', sans-serif" font-size="10" fill="#9CA3AF" text-anchor="middle">${num}</text>`;
                svg += `<text x="185" y="${pos + 4}" font-family="'Poppins', sans-serif" font-size="10" fill="#9CA3AF" text-anchor="end">${-num}</text>`; 
            }
        }
        
        // Desenha a Figura Original se houver Reflexão (Acinzentada)
        if (refl !== 'Nenhuma') {
            if (s.pts.length > 2) {
                let polyPts = s.pts.map(p => `${200 + parseInt(p.x)*20},${200 - parseInt(p.y)*20}`).join(' ');
                svg += `<polygon points="${polyPts}" fill="rgba(156, 163, 175, 0.15)" stroke="#9CA3AF" stroke-width="2" stroke-dasharray="4,4"/>`;
            }
            s.pts.forEach(p => {
                let px = 200 + parseInt(p.x)*20; let py = 200 - parseInt(p.y)*20;
                svg += `<circle cx="${px}" cy="${py}" r="4" fill="#9CA3AF"/>`;
                svg += `<text x="${px + 8}" y="${py - 8}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="12" fill="#9CA3AF">${p.name}</text>`;
            });
        }

        // Pontos de Clique do Aluno (Refletidos)
        s.gridClicks.forEach(c => {
            let col = c.correct ? '#10B981' : '#EF4444';
            svg += `<circle cx="${c.px}" cy="${c.py}" r="5" fill="${col}"/>`;
            svg += `<rect x="${c.px + 8}" y="${c.py - 16}" width="${c.label.length * 9}" height="20" rx="4" fill="${col}" opacity="0.9"/>`;
            svg += `<text x="${c.px + 12}" y="${c.py - 2}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="12" fill="white">${c.label}</text>`;
        });

        // Desenhar Polígono Final se houver mais de 2 pontos e estiver concluído
        if (isDone && s.pts.length > 2) {
            let polyPts = s.pts.map(p => {
                let eX = parseInt(p.x); let eY = parseInt(p.y);
                if (refl === 'Eixo x') eY = -eY;
                else if (refl === 'Eixo y') eX = -eX;
                else if (refl === 'Origem') { eX = -eX; eY = -eY; }
                return `${200 + eX*20},${200 - eY*20}`;
            }).join(' ');
            svg += `<polygon points="${polyPts}" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" stroke-width="2.5" stroke-linejoin="round"/>`;
        }

        svg += `</svg></div>`;
        html += svg;
        
        if (isDone && s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:5px; font-weight: bold;">(Pressione Enter para carimbar no quadro)</div>`;
        else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:5px;">(Clique na grelha para descobrir as coordenadas e desenhar)</div>`;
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
// CONCEITOS E RETA NUMÉRICA DE RACIONAIS (7º ANO)
// =========================================
window.clickConceitosReta7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'conceitos-reta-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.clickRetaQ7AnoLine = function(event) {
    const s = activeCalcState;
    if (!s || s.operator !== 'conceitos-reta-7ano' || s.phase !== 3 || s.isDone) return;
    
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    
    // Configurações da reta idênticas às da renderização
    let num = parseFloat(s.baseVal.replace(',', '.'));
    let maxAbs = Math.max(Math.abs(num), 2);
    let rMin = Math.floor(-maxAbs) - 1;
    let rMax = Math.ceil(maxAbs) + 1;
    let range = rMax - rMin;
    
    const svgW = 500;
    const padX = 30;
    const lineW = svgW - (padX * 2);
    
    // Calcula o valor matemático clicado baseado na posição X (com snapping para decimais exatos de 1 casa)
    let relX = clickX - padX;
    let val = rMin + (relX / lineW) * range;
    
    val = Math.round(val * 10) / 10; 
    if (val < rMin) val = rMin;
    if (val > rMax) val = rMax;
    
    // Cria o Ponto Pendente Laranja
    s.pendingClick = {
        val: val,
        px: padX + ((val - rMin) / range) * lineW,
        status: 'pending'
    };
    
    if (s.el) s.el.focus();
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
};

function handleConceitosReta7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '' && s.baseVal !== '-' && s.baseVal !== ',') {
            s.phase = 2;
            s.activePart = 'ansMod';
        } 
        else if (s.phase === 2) {
            let num = parseFloat(s.baseVal.replace(',', '.'));
            let expMod = Math.abs(num).toString().replace('.', ',');
            let expOp = (num === 0 ? 0 : num * -1).toString().replace('.', ',');
            
            if (s.ansMod === expMod && s.ansOp === expOp) {
                s.phase = 3;
                s.activePart = ''; // Tira o foco das caixas
            }
        } 
        else if (s.phase === 3) {
            if (s.isDone) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            } 
            else if (s.pendingClick) {
                let num = parseFloat(s.baseVal.replace(',', '.'));
                // Valida se o aluno clicou no local matemático certo
                if (Math.abs(s.pendingClick.val - num) < 0.05) { 
                    s.isDone = true;
                    s.pendingClick.status = 'correct';
                } else {
                    s.pendingClick.status = 'wrong';
                }
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) { 
        e.preventDefault();
        if (s.phase === 2) {
            s.activePart = s.activePart === 'ansMod' ? 'ansOp' : 'ansMod';
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return; 
    } 

    if (s.activePart) {
        let val = s[s.activePart];
        if (/^[0-9]$/.test(e.key)) { 
            e.preventDefault(); 
            if (val.length < 5) val += e.key; 
        } else if (e.key === '-' && val === '' && (s.phase === 1 || (s.phase === 2 && s.activePart === 'ansOp'))) {
            e.preventDefault(); val = '-';
        } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
            e.preventDefault(); 
            if (val === '' || val === '-') val += '0,';
            else val += ',';
        } else if (e.key === 'Backspace' || e.key === 'Delete') { 
            e.preventDefault(); val = val.slice(0, -1); 
        }
        s[s.activePart] = val;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
}

function renderConceitosReta7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 400px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Módulo, Oposto e Reta (ℚ)</div>`;
        html += `<div style="display: flex; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Número Racional:</div>`;
        
        let active = s.activePart === 'baseVal';
        html += `<div onclick="clickConceitosReta7AnoPart('baseVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 70px; height: 45px; border-radius: 6px; border: 2px solid ${active ? '#4F46E5' : '#D1D5DB'}; background: ${active ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">`;
        html += s.baseVal === '' ? '&nbsp;' : s.baseVal;
        html += `</div></div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Use vírgula para decimais e '-' para negativos. Enter para testar)</div>`;
    } else {
        let num = parseFloat(s.baseVal.replace(',', '.'));
        let expMod = Math.abs(num).toString().replace('.', ',');
        let expOp = (num === 0) ? '0' : (num * -1).toString().replace('.', ',');

        html += `<div style="display: flex; flex-direction: column; gap: 15px; width: 100%; align-items: center; margin-top: 5px;">`;
        
        // CÁLCULOS ALGÉBRICOS (Módulo e Oposto)
        const getBox = (part, expVal) => {
            let active = s.activePart === part;
            let isCorrect = s[part] !== '' ? s[part] === expVal : null;
            if (s.phase >= 3) isCorrect = true;
            
            let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
            let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
            let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
            if (s.phase === 4) border = 'transparent';
            
            return `<div onclick="clickConceitosReta7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 45px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; padding: 0 5px;">${s[part] === '' ? '&nbsp;' : s[part]}</div>`;
        };

        html += `<div style="display: flex; justify-content: center; gap: 30px; width: 100%;">`;
        
        // Bloco do Módulo
        html += `<div style="display: flex; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); border-left: 3px solid var(--pencil-color); border-right: 3px solid var(--pencil-color); padding: 0 6px;">${s.baseVal}</div>`;
        html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
        html += getBox('ansMod', expMod);
        html += `</div>`;
        
        // Bloco do Oposto
        html += `<div style="display: flex; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #4B5563; text-transform: uppercase;">Oposto:</div>`;
        html += getBox('ansOp', expOp);
        html += `</div>`;
        html += `</div>`;

        // RETA NUMÉRICA INTERATIVA (Fase 3)
        if (s.phase >= 3) {
            html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
            if (s.phase === 4) html += `<div style="font-weight:600; color:#10B981; font-size:20px;">Reta Numérica Concluída!</div>`;
            else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Localize o número ${s.baseVal}</div>`;

            let maxAbs = Math.max(Math.abs(num), 2);
            let rMin = Math.floor(-maxAbs) - 1;
            let rMax = Math.ceil(maxAbs) + 1;
            let range = rMax - rMin;
            
            const svgW = 500;
            const svgH = 80;
            const padX = 30;
            const lineW = svgW - (padX * 2);
            const axisY = 40;

            html += `<div style="position: relative; margin-top: 10px; display: flex; justify-content: center; width: 100%;">`;
            let svg = `<svg width="${svgW}" height="${svgH}" onclick="clickRetaQ7AnoLine(event)" style="overflow:visible; cursor: crosshair; display: block; border: 1px dashed #D1D5DB; border-radius: 8px; background: white;">`;
            
            // Linha Base
            svg += `<line x1="${padX - 20}" y1="${axisY}" x2="${padX + lineW + 20}" y2="${axisY}" stroke="var(--pencil-color)" stroke-width="2" />`;
            // Setas
            svg += `<polygon points="${padX - 20},${axisY} ${padX - 12},${axisY - 5} ${padX - 12},${axisY + 5}" fill="var(--pencil-color)" />`;
            svg += `<polygon points="${padX + lineW + 20},${axisY} ${padX + lineW + 12},${axisY - 5} ${padX + lineW + 12},${axisY + 5}" fill="var(--pencil-color)" />`;

            // Subdivisões decimais
            let ticks = range * 10; // Subdivisão em 0.1
            for (let i = 0; i <= ticks; i++) {
                let valNum = rMin + (i * 0.1);
                let x = padX + (i / ticks) * lineW;
                
                let isInteger = Math.abs(valNum - Math.round(valNum)) < 0.01;
                
                if (isInteger) {
                    svg += `<line x1="${x}" y1="${axisY - 8}" x2="${x}" y2="${axisY + 8}" stroke="var(--pencil-color)" stroke-width="2" />`;
                    let labelStr = Math.round(valNum).toString();
                    svg += `<text x="${x}" y="${axisY + 22}" fill="var(--pencil-color)" font-family="'Poppins', sans-serif" font-size="12" font-weight="600" text-anchor="middle">${labelStr}</text>`;
                } else if (i % 5 === 0) {
                    // Marcador de meio (0.5)
                    svg += `<line x1="${x}" y1="${axisY - 4}" x2="${x}" y2="${axisY + 4}" stroke="var(--pencil-color)" stroke-width="1.5" />`;
                } else {
                    svg += `<line x1="${x}" y1="${axisY - 2}" x2="${x}" y2="${axisY + 2}" stroke="var(--pencil-color)" stroke-width="1" opacity="0.4" />`;
                }
            }

            // Ponto Pendente / Ponto Final (O clique do Aluno)
            if (s.pendingClick) {
                let isWrong = s.pendingClick.status === 'wrong';
                let col = isWrong ? '#EF4444' : (s.isDone ? '#10B981' : '#F59E0B');
                let displayStr = s.pendingClick.val.toString().replace('.', ',');
                
                svg += `<circle cx="${s.pendingClick.px}" cy="${axisY}" r="5" fill="${col}"/>`;
                svg += `<rect x="${s.pendingClick.px - 20}" y="${axisY - 32}" width="40" height="20" rx="4" fill="${col}" opacity="0.9"/>`;
                svg += `<text x="${s.pendingClick.px}" y="${axisY - 18}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="12" fill="white" text-anchor="middle">${displayStr}</text>`;
                // Tracinho conectando a bolha ao eixo
                svg += `<line x1="${s.pendingClick.px}" y1="${axisY - 12}" x2="${s.pendingClick.px}" y2="${axisY}" stroke="${col}" stroke-width="2" />`;
            }

            svg += `</svg></div>`;
            html += svg;
        }

        if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Calcule o módulo e o oposto. Enter para validar)</div>`;
        } else if (s.phase === 3) {
            if (s.isDone) html += `<div style="font-size:13px; color:#10B981; font-weight:bold; margin-top:15px; text-align: center;">Correto! Pressione Enter para carimbar.</div>`;
            else html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Clique na reta para marcar <b style="color:#4F46E5">${s.baseVal}</b>. Meça se precisar. <b style="color:#4F46E5">Enter</b> para validar)</div>`;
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
// ADIÇÃO ALGÉBRICA DE RACIONAIS (FRAÇÕES) - 7º ANO
// =========================================
window.clickAdicaoRacionais7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'adicao-racionais-7ano') {
        event.stopPropagation();
        const s = activeCalcState;

        // Lógica de alternância rápida de sinais com clique
        if (s.phase === 1 && ['f1s', 'op', 'f2s'].includes(part)) {
            s[part] = s[part] === '+' ? '-' : '+';
        } else if (s.phase === 2 && ['p2_s1', 'p2_op'].includes(part)) {
            s[part] = s[part] === '+' ? '-' : '+';
        } else if (s.phase === 4 && part === 'res_s') {
            s[part] = s[part] === '+' ? '-' : '+';
        } else {
            s.activePart = part;
        }

        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleAdicaoRacionais7AnoKeydown(e) {
    const s = activeCalcState;
    
    // Funções auxiliares MMC
    const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
    const lcm = (a, b) => (a * b) / gcd(a, b);

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            let valid = s.f1t !== '' && s.f1b !== '' && s.f1b !== '0' && s.f2t !== '' && s.f2b !== '' && s.f2b !== '0';
            if (valid) {
                s.phase = 2;
                s.activePart = 'p2_s1';
                
                // Se a primeira fração for positiva, podemos ocultar o sinal no passo 2
                if (s.f1s === '+') s.p2_s1 = '+'; 
            }
        } 
        else if (s.phase === 2) {
            let exp_s1 = s.f1s === '-' ? '-' : '+';
            let exp_op = s.op === s.f2s ? '+' : '-';
            
            // Permite omitir o '+' inicial na resposta
            let isS1Corr = s.p2_s1 === exp_s1 || (exp_s1 === '+' && s.p2_s1 === '');
            let isOpCorr = s.p2_op === exp_op;
            
            if (isS1Corr && isOpCorr) {
                s.phase = 3;
                s.activePart = 'p3_b1';
            }
        } 
        else if (s.phase === 3) {
            let b1 = parseInt(s.f1b, 10);
            let b2 = parseInt(s.f2b, 10);
            let expMmc = lcm(b1, b2);
            let expT1 = parseInt(s.f1t, 10) * (expMmc / b1);
            let expT2 = parseInt(s.f2t, 10) * (expMmc / b2);
            
            let isB1Ok = parseInt(s.p3_b1, 10) === expMmc;
            let isB2Ok = parseInt(s.p3_b2, 10) === expMmc;
            let isT1Ok = parseInt(s.p3_t1, 10) === expT1;
            let isT2Ok = parseInt(s.p3_t2, 10) === expT2;
            
            if (isB1Ok && isB2Ok && isT1Ok && isT2Ok) {
                s.phase = 4;
                s.activePart = 'res_t';
                s.res_s = '+'; // Default
            }
        } 
        else if (s.phase === 4) {
            let b1 = parseInt(s.f1b, 10);
            let b2 = parseInt(s.f2b, 10);
            let expMmc = lcm(b1, b2);
            let expT1 = parseInt(s.f1t, 10) * (expMmc / b1);
            let expT2 = parseInt(s.f2t, 10) * (expMmc / b2);
            
            let exp_s1 = s.f1s === '-' ? '-' : '+';
            let exp_op = s.op === s.f2s ? '+' : '-';
            
            let v1 = exp_s1 === '-' ? -expT1 : expT1;
            let v2 = exp_op === '-' ? -expT2 : expT2;
            let finalNum = v1 + v2;
            
            let expResS = finalNum < 0 ? '-' : '+';
            let expResT = Math.abs(finalNum);
            
            let isSok = s.res_s === expResS || (expResS === '+' && s.res_s === '');
            // Se o numerador for 0, o sinal não importa e o denominador pode ser irrelevante, mas mantemos o MMC para rigor
            if (finalNum === 0) {
                if (parseInt(s.res_t, 10) === 0 && parseInt(s.res_b, 10) === expMmc) {
                    s.phase = 5;
                    setTimeout(() => finalizeCalc(), 100);
                }
            } else {
                if (isSok && parseInt(s.res_t, 10) === expResT && parseInt(s.res_b, 10) === expMmc) {
                    s.phase = 5;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.phase === 1) fields = ['f1t', 'f1b', 'f2t', 'f2b'];
        else if (s.phase === 2) fields = ['p2_s1', 'p2_op'];
        else if (s.phase === 3) fields = ['p3_b1', 'p3_t1', 'p3_b2', 'p3_t2'];
        else if (s.phase === 4) fields = ['res_s', 'res_t', 'res_b'];

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    // Lógica para digitar sinais
    if (['p2_s1', 'p2_op', 'res_s'].includes(s.activePart)) {
        if (e.key === '+' || e.key === '-') {
            e.preventDefault(); s[s.activePart] = e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = '';
        }
    } else { // Dígitos normais
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 3) s[s.activePart] += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s[s.activePart] = val.slice(0, -1);
        }
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderAdicaoRacionais7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 20px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 500px;">`;

    const getBox = (part, val, isCorrect = null, label = null) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase === 5) border = 'transparent'; 
        
        let labelHtml = label ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${label}</div>` : '';
        let isSign = ['p2_s1', 'p2_op', 'res_s'].includes(part);
        let minW = isSign ? '35px' : '45px';
        let pad = isSign ? '2px' : '2px 5px';

        return `<div style="display: flex; flex-direction: column; align-items: center;">
            ${labelHtml}
            <div onclick="clickAdicaoRacionais7AnoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; align-items: center; min-width: ${minW}; height: 40px; padding: ${pad}; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Adição Algébrica de Frações</div>`;

    // ----------------------------------------------------
    // FASE 1: Construir a Expressão
    // ----------------------------------------------------
    html += `<div style="display: flex; align-items: center; gap: 8px; justify-content: center; width: 100%;">`;
    
    // Parêntese Aberto F1
    html += `<div style="font-size: 38px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
    
    // Sinal F1
    let colF1S = s.phase === 1 ? '#4F46E5' : 'var(--pencil-color)';
    let bgF1S = s.phase === 1 ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
    html += `<div onclick="clickAdicaoRacionais7AnoPart('f1s', event)" style="font-size: 30px; font-weight: bold; color: ${colF1S}; background: ${bgF1S}; padding: 0 8px; border-radius: 6px; cursor: pointer;">${s.f1s}</div>`;
    
    // Fração 1
    html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
    if (s.phase === 1) {
        html += getBox('f1t', s.f1t);
        html += `<div style="width: 50px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
        html += getBox('f1b', s.f1b);
    } else {
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.f1t}</div>`;
        html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.f1b}</div>`;
    }
    html += `</div>`;
    
    // Parêntese Fechado F1
    html += `<div style="font-size: 38px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
    
    // Operador Central
    let colOp = s.phase === 1 ? '#4F46E5' : 'var(--pencil-color)';
    let bgOp = s.phase === 1 ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
    html += `<div onclick="clickAdicaoRacionais7AnoPart('op', event)" style="font-size: 36px; font-weight: bold; color: ${colOp}; background: ${bgOp}; padding: 0 10px; border-radius: 6px; margin: 0 10px; cursor: pointer;">${s.op}</div>`;
    
    // Parêntese Aberto F2
    html += `<div style="font-size: 38px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
    
    // Sinal F2
    let colF2S = s.phase === 1 ? '#4F46E5' : 'var(--pencil-color)';
    let bgF2S = s.phase === 1 ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
    html += `<div onclick="clickAdicaoRacionais7AnoPart('f2s', event)" style="font-size: 30px; font-weight: bold; color: ${colF2S}; background: ${bgF2S}; padding: 0 8px; border-radius: 6px; cursor: pointer;">${s.f2s}</div>`;
    
    // Fração 2
    html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
    if (s.phase === 1) {
        html += getBox('f2t', s.f2t);
        html += `<div style="width: 50px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
        html += getBox('f2b', s.f2b);
    } else {
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.f2t}</div>`;
        html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.f2b}</div>`;
    }
    html += `</div>`;
    
    // Parêntese Fechado F2
    html += `<div style="font-size: 38px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
    
    html += `</div>`; // Fim da Fase 1

    // ----------------------------------------------------
    // FASE 2: Eliminar Parênteses
    // ----------------------------------------------------
    if (s.phase >= 2) {
        let exp_s1 = s.f1s === '-' ? '-' : '+';
        let exp_op = s.op === s.f2s ? '+' : '-';
        let isS1Corr = s.p2_s1 !== '' ? s.p2_s1 === exp_s1 || (exp_s1 === '+' && s.p2_s1 === '') : null;
        let isOpCorr = s.p2_op !== '' ? s.p2_op === exp_op : null;
        if (s.phase >= 3) { isS1Corr = true; isOpCorr = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
        
        // P2 Fração 1
        html += `<div style="display: flex; align-items: center; gap: 5px;">`;
        if (s.phase === 2) {
            html += getBox('p2_s1', s.p2_s1, isS1Corr, 'Sinal');
        } else {
            if (s.p2_s1 === '-') html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">${s.p2_s1}</div>`;
        }
        html += `<div style="display: flex; flex-direction: column; align-items: center; opacity: ${s.phase === 2 ? 0.6 : 1};">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.f1t}</div>`;
        html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.f1b}</div>`;
        html += `</div></div>`;

        // P2 Sinal Central
        if (s.phase === 2) html += getBox('p2_op', s.p2_op, isOpCorr, 'Sinal');
        else html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">${s.p2_op}</div>`;

        // P2 Fração 2
        html += `<div style="display: flex; flex-direction: column; align-items: center; opacity: ${s.phase === 2 ? 0.6 : 1};">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.f2t}</div>`;
        html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.f2b}</div>`;
        html += `</div>`;
        
        html += `</div>`; // Fim da Fase 2
    }

    // ----------------------------------------------------
    // FASE 3: Denominador Comum (MMC)
    // ----------------------------------------------------
    if (s.phase >= 3) {
        const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
        const lcm = (a, b) => (a * b) / gcd(a, b);
        
        let b1 = parseInt(s.f1b, 10); let b2 = parseInt(s.f2b, 10);
        let expMmc = lcm(b1, b2);
        let expT1 = parseInt(s.f1t, 10) * (expMmc / b1);
        let expT2 = parseInt(s.f2t, 10) * (expMmc / b2);

        let isB1Corr = s.p3_b1 !== '' ? parseInt(s.p3_b1, 10) === expMmc : null;
        let isB2Corr = s.p3_b2 !== '' ? parseInt(s.p3_b2, 10) === expMmc : null;
        let isT1Corr = s.p3_t1 !== '' ? parseInt(s.p3_t1, 10) === expT1 : null;
        let isT2Corr = s.p3_t2 !== '' ? parseInt(s.p3_t2, 10) === expT2 : null;
        if (s.phase >= 4) { isB1Corr = true; isB2Corr = true; isT1Corr = true; isT2Corr = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
        
        // P3 Fração 1
        html += `<div style="display: flex; align-items: center; gap: 5px;">`;
        if (s.p2_s1 === '-') html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">${s.p2_s1}</div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 3) {
            html += getBox('p3_t1', s.p3_t1, isT1Corr, 'Equivalente');
            html += `<div style="width: 55px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += getBox('p3_b1', s.p3_b1, isB1Corr, 'MMC');
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.p3_t1}</div>`;
            html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.p3_b1}</div>`;
        }
        html += `</div></div>`;

        // P3 Sinal Central
        html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">${s.p2_op}</div>`;

        // P3 Fração 2
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 3) {
            html += getBox('p3_t2', s.p3_t2, isT2Corr, 'Equivalente');
            html += `<div style="width: 55px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += getBox('p3_b2', s.p3_b2, isB2Corr, 'MMC');
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.p3_t2}</div>`;
            html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.p3_b2}</div>`;
        }
        html += `</div>`;
        
        html += `</div>`; // Fim da Fase 3
    }

    // ----------------------------------------------------
    // FASE 4: Resultado Final
    // ----------------------------------------------------
    if (s.phase >= 4) {
        const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
        const lcm = (a, b) => (a * b) / gcd(a, b);
        let b1 = parseInt(s.f1b, 10); let b2 = parseInt(s.f2b, 10);
        let expMmc = lcm(b1, b2);
        let expT1 = parseInt(s.f1t, 10) * (expMmc / b1);
        let expT2 = parseInt(s.f2t, 10) * (expMmc / b2);
        
        let exp_s1 = s.f1s === '-' ? '-' : '+';
        let exp_op = s.op === s.f2s ? '+' : '-';
        let v1 = exp_s1 === '-' ? -expT1 : expT1;
        let v2 = exp_op === '-' ? -expT2 : expT2;
        let finalNum = v1 + v2;
        
        let expResS = finalNum < 0 ? '-' : '+';
        let expResT = Math.abs(finalNum);
        
        let isSCorr = s.res_s !== '' ? (s.res_s === expResS || (expResS === '+' && s.res_s === '')) : null;
        let isTCorr = s.res_t !== '' ? parseInt(s.res_t, 10) === expResT : null;
        let isBCorr = s.res_b !== '' ? parseInt(s.res_b, 10) === expMmc : null;
        
        if (s.phase === 5) { isSCorr = true; isTCorr = true; isBCorr = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 10px; padding: 10px; border: 2px solid ${s.phase === 5 ? '#10B981' : 'transparent'}; border-radius: 8px; background: ${s.phase === 5 ? 'rgba(16, 185, 129, 0.05)' : 'transparent'}; width: 100%;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: ${s.phase === 5 ? '#10B981' : '#4F46E5'};"> = </div>`;
        
        html += `<div style="display: flex; align-items: center; gap: 5px;">`;
        if (s.phase === 4) {
            html += getBox('res_s', s.res_s, isSCorr, 'Sinal');
        } else {
            if (s.res_s === '-') html += `<div style="font-size: 28px; font-weight: bold; color: #10B981;">${s.res_s}</div>`;
        }
        
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 4) {
            html += getBox('res_t', s.res_t, isTCorr, 'Numerador');
            html += `<div style="width: 55px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += getBox('res_b', s.res_b, isBCorr, 'Denominador');
        } else {
            html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.res_t}</div>`;
            html += `<div style="width: 45px; height: 3px; background-color: #10B981; border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.res_b}</div>`;
        }
        html += `</div></div></div>`; // Fim da Fase 4
    }

    // Dicas do Rodapé
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Clique nos sinais para alternar. Preencha as frações. Pressione Enter)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Elimine os parênteses resolvendo os sinais. Ex: + com - dá -. Pressione Enter)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Encontre o MMC e ajuste os numeradores equivalentes. Pressione Enter)</div>`;
    else if (s.phase === 4) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Faça a soma/subtração algébrica dos numeradores e mantenha o MMC. Enter para carimbar)</div>`;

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

// =========================================
// MULTIPLICAÇÃO E DIVISÃO DE RACIONAIS (7º ANO)
// =========================================
window.clickMultDivRacionais7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'mult-div-racionais-7ano') {
        event.stopPropagation();
        const s = activeCalcState;

        // Alternância de sinais com clique
        if (s.phase === 1 && ['f1s', 'f2s'].includes(part)) {
            s[part] = s[part] === '+' ? '-' : '+';
        } else if (s.phase === 1 && part === 'op') {
            s.op = s.op === '×' ? '÷' : '×';
        } else if (s.phase === 2 && part === 'p2_s') {
            s.p2_s = s.p2_s === '+' ? '-' : '+';
        } else {
            s.activePart = part;
        }

        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleMultDivRacionais7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            let valid = s.f1t !== '' && s.f1b !== '' && s.f1b !== '0' && s.f2t !== '' && s.f2b !== '' && s.f2b !== '0';
            if (s.op === '÷' && s.f2t === '0') valid = false; // Não pode dividir por zero
            
            if (valid) {
                s.phase = 2;
                s.activePart = 'p2_s';
                let exp_s = s.f1s === s.f2s ? '+' : '-';
                if (exp_s === '+') s.p2_s = '+'; // Sugere o + se for positivo
            }
        } 
        else if (s.phase === 2) {
            let exp_s = s.f1s === s.f2s ? '+' : '-';
            let exp_t2 = s.op === '÷' ? s.f2b : s.f2t;
            let exp_b2 = s.op === '÷' ? s.f2t : s.f2b;

            let isSCorr = s.p2_s === exp_s || (exp_s === '+' && s.p2_s === '');
            let isT1Corr = s.p2_t1 === s.f1t;
            let isB1Corr = s.p2_b1 === s.f1b;
            let isT2Corr = s.p2_t2 === exp_t2;
            let isB2Corr = s.p2_b2 === exp_b2;
            
            if (isSCorr && isT1Corr && isB1Corr && isT2Corr && isB2Corr) {
                s.phase = 3;
                s.activePart = 'res_t';
            }
        } 
        else if (s.phase === 3) {
            let exp_t2 = s.op === '÷' ? s.f2b : s.f2t;
            let exp_b2 = s.op === '÷' ? s.f2t : s.f2b;
            let expResT = parseInt(s.f1t, 10) * parseInt(exp_t2, 10);
            let expResB = parseInt(s.f1b, 10) * parseInt(exp_b2, 10);
            
            if (parseInt(s.res_t, 10) === expResT && parseInt(s.res_b, 10) === expResB) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.phase === 1) fields = ['f1t', 'f1b', 'f2t', 'f2b'];
        else if (s.phase === 2) fields = ['p2_s', 'p2_t1', 'p2_b1', 'p2_t2', 'p2_b2'];
        else if (s.phase === 3) fields = ['res_t', 'res_b'];

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    if (s.activePart === 'p2_s') {
        if (e.key === '+' || e.key === '-') {
            e.preventDefault(); s[s.activePart] = e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = '';
        }
    } else { 
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 3) s[s.activePart] += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s[s.activePart] = val.slice(0, -1);
        }
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderMultDivRacionais7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 20px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 500px;">`;

    const getBox = (part, val, isCorrect = null, label = null) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase === 4) border = 'transparent'; 
        
        let labelHtml = label ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${label}</div>` : '';
        let isSign = part === 'p2_s';
        let minW = isSign ? '35px' : '45px';
        let pad = isSign ? '2px' : '2px 5px';

        return `<div style="display: flex; flex-direction: column; align-items: center;">
            ${labelHtml}
            <div onclick="clickMultDivRacionais7AnoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; align-items: center; min-width: ${minW}; height: 40px; padding: ${pad}; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Multiplicação e Divisão de Frações</div>`;

    // ----------------------------------------------------
    // FASE 1: Construir a Expressão
    // ----------------------------------------------------
    html += `<div style="display: flex; align-items: center; gap: 8px; justify-content: center; width: 100%;">`;
    
    html += `<div style="font-size: 38px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
    
    let colF1S = s.phase === 1 ? '#4F46E5' : 'var(--pencil-color)';
    let bgF1S = s.phase === 1 ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
    html += `<div onclick="clickMultDivRacionais7AnoPart('f1s', event)" style="font-size: 30px; font-weight: bold; color: ${colF1S}; background: ${bgF1S}; padding: 0 8px; border-radius: 6px; cursor: pointer;">${s.f1s}</div>`;
    
    html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
    if (s.phase === 1) {
        html += getBox('f1t', s.f1t);
        html += `<div style="width: 50px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
        html += getBox('f1b', s.f1b);
    } else {
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.f1t}</div>`;
        html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.f1b}</div>`;
    }
    html += `</div>`;
    
    html += `<div style="font-size: 38px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
    
    let colOp = s.phase === 1 ? '#4F46E5' : 'var(--pencil-color)';
    let bgOp = s.phase === 1 ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
    html += `<div onclick="clickMultDivRacionais7AnoPart('op', event)" style="font-size: 36px; font-weight: bold; color: ${colOp}; background: ${bgOp}; padding: 0 10px; border-radius: 6px; margin: 0 10px; cursor: pointer;">${s.op}</div>`;
    
    html += `<div style="font-size: 38px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
    
    let colF2S = s.phase === 1 ? '#4F46E5' : 'var(--pencil-color)';
    let bgF2S = s.phase === 1 ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
    html += `<div onclick="clickMultDivRacionais7AnoPart('f2s', event)" style="font-size: 30px; font-weight: bold; color: ${colF2S}; background: ${bgF2S}; padding: 0 8px; border-radius: 6px; cursor: pointer;">${s.f2s}</div>`;
    
    html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
    if (s.phase === 1) {
        html += getBox('f2t', s.f2t);
        html += `<div style="width: 50px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
        html += getBox('f2b', s.f2b);
    } else {
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.f2t}</div>`;
        html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.f2b}</div>`;
    }
    html += `</div>`;
    
    html += `<div style="font-size: 38px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
    html += `</div>`; 

    // ----------------------------------------------------
    // FASE 2: Resolver Sinais e Transformar Divisão em Multiplicação
    // ----------------------------------------------------
    if (s.phase >= 2) {
        let exp_s = s.f1s === s.f2s ? '+' : '-';
        let isSCorr = s.p2_s !== '' ? (s.p2_s === exp_s || (exp_s === '+' && s.p2_s === '')) : null;
        
        let exp_t2 = s.op === '÷' ? s.f2b : s.f2t;
        let exp_b2 = s.op === '÷' ? s.f2t : s.f2b;

        let isT1Corr = s.p2_t1 !== '' ? s.p2_t1 === s.f1t : null;
        let isB1Corr = s.p2_b1 !== '' ? s.p2_b1 === s.f1b : null;
        let isT2Corr = s.p2_t2 !== '' ? s.p2_t2 === exp_t2 : null;
        let isB2Corr = s.p2_b2 !== '' ? s.p2_b2 === exp_b2 : null;

        if (s.phase >= 3) { isSCorr = true; isT1Corr = true; isB1Corr = true; isT2Corr = true; isB2Corr = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
        
        if (s.phase === 2) {
            html += getBox('p2_s', s.p2_s, isSCorr, 'Sinal');
        } else {
            if (s.p2_s === '-') html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">${s.p2_s}</div>`;
            else if (s.p2_s === '+') html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); display:none;"></div>`;
        }

        html += `<div style="display: flex; flex-direction: column; align-items: center; opacity: ${s.phase === 2 ? 1 : 0.6};">`;
        if (s.phase === 2) {
            html += getBox('p2_t1', s.p2_t1, isT1Corr, '');
            html += `<div style="width: 55px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += getBox('p2_b1', s.p2_b1, isB1Corr, '');
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.p2_t1}</div>`;
            html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.p2_b1}</div>`;
        }
        html += `</div>`;

        html += `<div style="font-size: 30px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">×</div>`;

        html += `<div style="display: flex; flex-direction: column; align-items: center; opacity: ${s.phase === 2 ? 1 : 0.6};">`;
        if (s.phase === 2) {
            html += getBox('p2_t2', s.p2_t2, isT2Corr, s.op === '÷' ? 'Inverso' : '');
            html += `<div style="width: 55px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += getBox('p2_b2', s.p2_b2, isB2Corr, '');
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.p2_t2}</div>`;
            html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.p2_b2}</div>`;
        }
        html += `</div>`;
        html += `</div>`;
    }

    // ----------------------------------------------------
    // FASE 3: Resultado Final
    // ----------------------------------------------------
    if (s.phase >= 3) {
        let exp_t2 = s.op === '÷' ? s.f2b : s.f2t;
        let exp_b2 = s.op === '÷' ? s.f2t : s.f2b;
        let expResT = parseInt(s.f1t, 10) * parseInt(exp_t2, 10);
        let expResB = parseInt(s.f1b, 10) * parseInt(exp_b2, 10);
        
        let isTCorr = s.res_t !== '' ? parseInt(s.res_t, 10) === expResT : null;
        let isBCorr = s.res_b !== '' ? parseInt(s.res_b, 10) === expResB : null;
        
        if (s.phase === 4) { isTCorr = true; isBCorr = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 10px; padding: 10px; border: 2px solid ${s.phase === 4 ? '#10B981' : 'transparent'}; border-radius: 8px; background: ${s.phase === 4 ? 'rgba(16, 185, 129, 0.05)' : 'transparent'}; width: 100%;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: ${s.phase === 4 ? '#10B981' : '#4F46E5'};"> = </div>`;
        
        html += `<div style="display: flex; align-items: center; gap: 5px;">`;
        if (s.p2_s === '-') html += `<div style="font-size: 28px; font-weight: bold; color: #10B981;">${s.p2_s}</div>`;
        
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 3) {
            html += getBox('res_t', s.res_t, isTCorr, 'Numerador');
            html += `<div style="width: 55px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += getBox('res_b', s.res_b, isBCorr, 'Denominador');
        } else {
            html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.res_t}</div>`;
            html += `<div style="width: 45px; height: 3px; background-color: #10B981; border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.res_b}</div>`;
        }
        html += `</div></div></div>`;
    }

    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Clique nos sinais e operador para alternar. Preencha as frações. Enter para validar)</div>`;
    else if (s.phase === 2) {
        if (s.op === '÷') html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Defina o sinal final. Conserve a 1ª fração e multiplique pelo inverso da 2ª)</div>`;
        else html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Defina o sinal final e prepare as frações para multiplicar. Enter para validar)</div>`;
    }
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Multiplique numerador com numerador e denominador com denominador)</div>`;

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
// POTÊNCIA E RAIZ DE RACIONAIS (7º ANO)
// =========================================
window.clickPotRaizRacionais7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'pot-raiz-racionais-7ano') {
        event.stopPropagation();
        const s = activeCalcState;

        if (s.phase === 1 && part.startsWith('menu_')) {
            s.mode = part.split('_')[1]; // 'pot' ou 'raiz'
            s.activePart = s.mode === 'pot' ? 'pot_t' : 'raiz_t';
        } else if (['pot_s', 'pot_inv_s', 'pot_res_s'].includes(part)) {
            s[part] = s[part] === '+' ? '-' : '+';
        } else {
            s.activePart = part;
        }

        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handlePotRaizRacionais7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.mode === 'menu') {
            s.mode = s.activePart === 'menu_pot' ? 'pot' : 'raiz';
            s.activePart = s.mode === 'pot' ? 'pot_t' : 'raiz_t';
        } 
        else if (s.mode === 'pot') {
            if (s.phase === 1) {
                if (s.pot_t !== '' && s.pot_b !== '' && s.pot_b !== '0' && s.pot_e !== '' && s.pot_e !== '-') {
                    let e_val = parseInt(s.pot_e, 10);
                    if (e_val < 0) {
                        s.phase = 2; // Obriga a inverter a base
                        s.activePart = 'pot_inv_s';
                        if (s.pot_s === '+') s.pot_inv_s = '+';
                    } else {
                        s.phase = 3; // Vai direto pro resultado
                        s.activePart = 'pot_res_t';
                        let exp_s = (s.pot_s === '-' && e_val % 2 !== 0) ? '-' : '+';
                        if (exp_s === '+') s.pot_res_s = '+';
                    }
                }
            } 
            else if (s.phase === 2) {
                let isSCorr = s.pot_inv_s === s.pot_s || (s.pot_s === '+' && s.pot_inv_s === '');
                let isTCorr = s.pot_inv_t === s.pot_b;
                let isBCorr = s.pot_inv_b === s.pot_t;
                
                if (isSCorr && isTCorr && isBCorr) {
                    s.phase = 3;
                    s.activePart = 'pot_res_t';
                    let e_val = parseInt(s.pot_e, 10);
                    let exp_s = (s.pot_s === '-' && Math.abs(e_val) % 2 !== 0) ? '-' : '+';
                    if (exp_s === '+') s.pot_res_s = '+';
                }
            }
            else if (s.phase === 3) {
                let e_val = Math.abs(parseInt(s.pot_e, 10));
                let base_t = parseInt(s.pot_e, 10) < 0 ? s.pot_b : s.pot_t;
                let base_b = parseInt(s.pot_e, 10) < 0 ? s.pot_t : s.pot_b;
                
                let expResT = Math.pow(parseInt(base_t, 10), e_val);
                let expResB = Math.pow(parseInt(base_b, 10), e_val);
                let expResS = (s.pot_s === '-' && e_val % 2 !== 0) ? '-' : '+';
                
                let isSCorr = s.pot_res_s === expResS || (expResS === '+' && s.pot_res_s === '');
                if (isSCorr && parseInt(s.pot_res_t, 10) === expResT && parseInt(s.pot_res_b, 10) === expResB) {
                    s.phase = 4;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        } 
        else if (s.mode === 'raiz') {
            if (s.phase === 1) {
                if (s.raiz_t !== '' && s.raiz_b !== '' && s.raiz_b !== '0') {
                    let t = parseInt(s.raiz_t, 10);
                    let b = parseInt(s.raiz_b, 10);
                    let rootT = Math.sqrt(t);
                    let rootB = Math.sqrt(b);
                    
                    if (t < 0 || b < 0) {
                        s.errorMsg = 'Raiz de número negativo não existe em ℚ!';
                        s.phase = 3; 
                    } else if (!Number.isInteger(rootT) || !Number.isInteger(rootB)) {
                        s.errorMsg = 'Fração não é um quadrado perfeito!';
                        s.phase = 3;
                    } else {
                        s.phase = 2;
                        s.activePart = 'raiz_res_t';
                    }
                }
            } else if (s.phase === 2) {
                let expT = Math.sqrt(parseInt(s.raiz_t, 10));
                let expB = Math.sqrt(parseInt(s.raiz_b, 10));
                if (parseInt(s.raiz_res_t, 10) === expT && parseInt(s.raiz_res_b, 10) === expB) {
                    s.phase = 4;
                    setTimeout(() => finalizeCalc(), 100);
                }
            } else if (s.phase === 3) {
                setTimeout(() => finalizeCalc(), 100); // Erros carimbam direto
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.mode === 'menu') fields = ['menu_pot', 'menu_raiz'];
        else if (s.mode === 'pot') {
            if (s.phase === 1) fields = ['pot_s', 'pot_t', 'pot_b', 'pot_e'];
            else if (s.phase === 2) fields = ['pot_inv_s', 'pot_inv_t', 'pot_inv_b'];
            else if (s.phase === 3) fields = ['pot_res_s', 'pot_res_t', 'pot_res_b'];
        } else if (s.mode === 'raiz') {
            if (s.phase === 1) fields = ['raiz_t', 'raiz_b'];
            else if (s.phase === 2) fields = ['raiz_res_t', 'raiz_res_b'];
        }

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    // Sinais Toggle Key
    if (['pot_s', 'pot_inv_s', 'pot_res_s'].includes(s.activePart)) {
        if (e.key === '+' || e.key === '-') {
            e.preventDefault(); s[s.activePart] = e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = '';
        }
    } 
    else { 
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 3) s[s.activePart] += e.key;
        } else if (e.key === '-' && s.activePart === 'pot_e' && val === '') {
            e.preventDefault();
            s[s.activePart] = '-';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s[s.activePart] = val.slice(0, -1);
        }
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderPotRaizRacionais7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 450px;">`;

    const getBox = (part, val, isCorrect = null, label = null, extraStyle = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if ((s.mode === 'pot' && s.phase === 4) || (s.mode === 'raiz' && (s.phase === 4 || (s.phase === 3 && s.errorMsg)))) border = 'transparent'; 
        
        let labelHtml = label ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${label}</div>` : '';
        let isSign = part.endsWith('_s');
        let minW = isSign ? '35px' : '45px';
        let pad = isSign ? '2px' : '2px 5px';

        return `<div style="display: flex; flex-direction: column; align-items: center;">
            ${labelHtml}
            <div onclick="clickPotRaizRacionais7AnoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; align-items: center; min-width: ${minW}; height: 40px; padding: ${pad}; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${extraStyle}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.mode === 'menu') {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Potência e Raiz de Racionais</div>`;
        html += `<div style="display: flex; gap: 20px; margin-top: 10px;">`;
        
        let actPot = s.activePart === 'menu_pot';
        html += `<div onclick="clickPotRaizRacionais7AnoPart('menu_pot', event)" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 140px; height: 100px; border-radius: 8px; border: 2px solid ${actPot ? '#4F46E5' : '#D1D5DB'}; background: ${actPot ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; cursor: pointer; transition: all 0.2s;">
            <div style="font-size: 30px; color: var(--pencil-color);"><i class="fas fa-superscript"></i></div>
            <div style="font-size: 14px; font-weight: 600; color: var(--pencil-color); margin-top: 5px;">Potenciação</div>
        </div>`;

        let actRaiz = s.activePart === 'menu_raiz';
        html += `<div onclick="clickPotRaizRacionais7AnoPart('menu_raiz', event)" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 140px; height: 100px; border-radius: 8px; border: 2px solid ${actRaiz ? '#4F46E5' : '#D1D5DB'}; background: ${actRaiz ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; cursor: pointer; transition: all 0.2s;">
            <div style="font-size: 30px; color: var(--pencil-color);"><i class="fas fa-square-root-variable"></i></div>
            <div style="font-size: 14px; font-weight: 600; color: var(--pencil-color); margin-top: 5px;">Radiciação</div>
        </div>`;

        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Use as setas para escolher e prima Enter)</div>`;
    }
    else if (s.mode === 'pot') {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Potenciação de Racionais</div>`;
        
        html += `<div style="display: flex; align-items: center; gap: 8px; justify-content: center; width: 100%; flex-wrap: wrap;">`;
        
        // FASE 1
        html += `<div style="display: flex; align-items: center; gap: 5px;">`;
        html += `<div style="font-size: 45px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
        if (s.phase === 1) html += getBox('pot_s', s.pot_s, null, 'Sinal');
        else html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.pot_s}</div>`;
        
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 1) {
            html += getBox('pot_t', s.pot_t);
            html += `<div style="width: 50px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += getBox('pot_b', s.pot_b);
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.pot_t}</div>`;
            html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.pot_b}</div>`;
        }
        html += `</div>`;
        html += `<div style="font-size: 45px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
        
        if (s.phase === 1) {
            html += `<div style="align-self: flex-start; margin-top: -5px;">`;
            html += getBox('pot_e', s.pot_e, null, 'Expoente', 'height: 30px; font-size: 18px; min-width: 35px;');
            html += `</div>`;
        } else {
            html += `<div style="align-self: flex-start; font-size: 20px; font-weight: bold; color: #4F46E5; margin-top: 5px;">${s.pot_e}</div>`;
        }
        html += `</div>`;

        // FASE 2: Inversão (só aparece se expoente < 0)
        let e_val = parseInt(s.pot_e, 10);
        if (s.phase >= 2 && e_val < 0) {
            let isSCorr = s.pot_inv_s !== '' ? (s.pot_inv_s === s.pot_s || (s.pot_s === '+' && s.pot_inv_s === '')) : null;
            let isTCorr = s.pot_inv_t !== '' ? s.pot_inv_t === s.pot_b : null;
            let isBCorr = s.pot_inv_b !== '' ? s.pot_inv_b === s.pot_t : null;
            if (s.phase >= 3) { isSCorr = true; isTCorr = true; isBCorr = true; }

            html += `<div style="display: flex; align-items: center; gap: 5px; opacity: ${s.phase === 2 ? 1 : 0.6};">`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            html += `<div style="font-size: 45px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
            
            if (s.phase === 2) html += getBox('pot_inv_s', s.pot_inv_s, isSCorr, 'Sinal');
            else {
                if (s.pot_inv_s === '-') html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.pot_inv_s}</div>`;
            }
            
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            if (s.phase === 2) {
                html += getBox('pot_inv_t', s.pot_inv_t, isTCorr, 'Inverso');
                html += `<div style="width: 50px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
                html += getBox('pot_inv_b', s.pot_inv_b, isBCorr);
            } else {
                html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.pot_inv_t}</div>`;
                html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
                html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.pot_inv_b}</div>`;
            }
            html += `</div>`;
            html += `<div style="font-size: 45px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
            html += `<div style="align-self: flex-start; font-size: 20px; font-weight: bold; color: #4F46E5; margin-top: 5px;">${Math.abs(e_val)}</div>`;
            html += `</div>`;
        }

        // FASE 3: Resultado
        if (s.phase >= 3) {
            let abs_e = Math.abs(e_val);
            let base_t = e_val < 0 ? s.pot_b : s.pot_t;
            let base_b = e_val < 0 ? s.pot_t : s.pot_b;
            let expResT = Math.pow(parseInt(base_t, 10), abs_e);
            let expResB = Math.pow(parseInt(base_b, 10), abs_e);
            let expResS = (s.pot_s === '-' && abs_e % 2 !== 0) ? '-' : '+';

            let isSCorr = s.pot_res_s !== '' ? (s.pot_res_s === expResS || (expResS === '+' && s.pot_res_s === '')) : null;
            let isTCorr = s.pot_res_t !== '' ? parseInt(s.pot_res_t, 10) === expResT : null;
            let isBCorr = s.pot_res_b !== '' ? parseInt(s.pot_res_b, 10) === expResB : null;
            if (s.phase === 4) { isSCorr = true; isTCorr = true; isBCorr = true; }

            html += `<div style="display: flex; align-items: center; gap: 5px; padding: 10px; border: 2px solid ${s.phase === 4 ? '#10B981' : 'transparent'}; border-radius: 8px; background: ${s.phase === 4 ? 'rgba(16, 185, 129, 0.05)' : 'transparent'};">`;
            html += `<div style="font-size: 26px; font-weight: bold; color: ${s.phase === 4 ? '#10B981' : 'var(--pencil-color)'}; margin: 0 5px;">=</div>`;
            
            if (s.phase === 3) html += getBox('pot_res_s', s.pot_res_s, isSCorr, 'Sinal');
            else {
                if (s.pot_res_s === '-') html += `<div style="font-size: 28px; font-weight: bold; color: #10B981;">${s.pot_res_s}</div>`;
            }

            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            if (s.phase === 3) {
                html += getBox('pot_res_t', s.pot_res_t, isTCorr, 'Numerador');
                html += `<div style="width: 55px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
                html += getBox('pot_res_b', s.pot_res_b, isBCorr, 'Denominador');
            } else {
                html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.pot_res_t}</div>`;
                html += `<div style="width: 45px; height: 3px; background-color: #10B981; border-radius: 2px; margin: 2px 0;"></div>`;
                html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.pot_res_b}</div>`;
            }
            html += `</div></div>`;
        }

        html += `</div>`; 

        // Dicas
        if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Preencha a base e o expoente. Se o expoente for negativo, coloque o '-')</div>`;
        else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Expoente negativo: Inverte-se a base e o expoente passa a positivo)</div>`;
        else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Calcule o resultado final. Atenção à regra dos sinais!)</div>`;
    }
    else if (s.mode === 'raiz') {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Radiciação de Racionais</div>`;
        
        // Mensagem de Erro (Não existe / Não perfeita)
        if (s.errorMsg) {
            html += `<div style="padding: 10px 15px; border-radius: 8px; border: 2px dashed #EF4444; background: rgba(239, 68, 68, 0.08); font-size: 15px; font-weight: 600; color: #DC2626; text-align: center; margin-top: 10px;">${s.errorMsg}</div>`;
            html += `<div style="font-size:12px; color:#4F46E5; margin-top:10px; font-weight: 600;">Pressione Enter para carimbar no quadro.</div>`;
        } 
        else {
            html += `<div style="display: flex; align-items: center; gap: 8px; justify-content: center; width: 100%; margin-top: 10px;">`;
            
            // Radicando
            html += `<div style="display: flex; align-items: center;">`;
            html += `<div style="font-size: 70px; font-weight: 300; color: #4F46E5; line-height: 0.8; padding-top: 10px;">&radic;</div>`;
            html += `<div style="display: flex; flex-direction: column; align-items: center; border-top: 3px solid #4F46E5; padding: 5px 8px 0 8px; margin-left: -5px;">`;
            if (s.phase === 1) {
                html += getBox('raiz_t', s.raiz_t);
                html += `<div style="width: 50px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
                html += getBox('raiz_b', s.raiz_b);
            } else {
                html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.raiz_t}</div>`;
                html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
                html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.raiz_b}</div>`;
            }
            html += `</div></div>`;

            if (s.phase >= 2) {
                let expT = Math.sqrt(parseInt(s.raiz_t, 10));
                let expB = Math.sqrt(parseInt(s.raiz_b, 10));
                let isTCorr = s.raiz_res_t !== '' ? parseInt(s.raiz_res_t, 10) === expT : null;
                let isBCorr = s.raiz_res_b !== '' ? parseInt(s.raiz_res_b, 10) === expB : null;
                if (s.phase >= 3) { isTCorr = true; isBCorr = true; }

                html += `<div style="display: flex; align-items: center; gap: 5px; padding: 10px; border: 2px solid ${s.phase >= 3 ? '#10B981' : 'transparent'}; border-radius: 8px; background: ${s.phase >= 3 ? 'rgba(16, 185, 129, 0.05)' : 'transparent'};">`;
                html += `<div style="font-size: 26px; font-weight: bold; color: ${s.phase >= 3 ? '#10B981' : 'var(--pencil-color)'}; margin: 0 5px;">=</div>`;
                
                html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
                if (s.phase === 2) {
                    html += getBox('raiz_res_t', s.raiz_res_t, isTCorr, 'Raiz Num.');
                    html += `<div style="width: 55px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
                    html += getBox('raiz_res_b', s.raiz_res_b, isBCorr, 'Raiz Den.');
                } else {
                    html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.raiz_res_t}</div>`;
                    html += `<div style="width: 45px; height: 3px; background-color: #10B981; border-radius: 2px; margin: 2px 0;"></div>`;
                    html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.raiz_res_b}</div>`;
                }
                html += `</div></div>`;
            }

            html += `</div>`;
            
            if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Preencha a fração dentro da raiz. Enter para validar)</div>`;
            else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Calcule a raiz do numerador e do denominador)</div>`;
        }
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase >= (s.mode === 'pot' ? 4 : 3)) {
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
// MÉDIAS (ARITMÉTICA E PONDERADA) - 7º ANO
// =========================================
window.clickMedias7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'medias-7ano') {
        event.stopPropagation();
        const s = activeCalcState;
        if (s.phase === 1 && part.startsWith('menu_')) {
            s.activePart = part;
        } else {
            s.activePart = part;
        }
        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function parseMediasList(str) {
    return str.split(';').map(s => parseFloat(s.trim().replace(',', '.'))).filter(n => !isNaN(n));
}

function handleMedias7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
       if (s.phase === 1) {
            s.mode = s.activePart === 'menu_arit' ? 'aritmetica' : 'ponderada';
            s.phase = 2;
            s.activePart = 'valuesInput';
        }
        else if (s.phase === 2) {
            s.parsedValues = parseMediasList(s.valuesInput);
            if (s.mode === 'ponderada') {
                s.parsedWeights = parseMediasList(s.weightsInput);
            }
            
            let isValid = s.parsedValues.length > 1; // Pelo menos 2 valores
            if (s.mode === 'ponderada' && (s.parsedWeights.length !== s.parsedValues.length)) {
                isValid = false;
            }
            
            if (isValid) {
                s.phase = 3;
                s.activePart = 'sumTop';
            }
        }
        else if (s.phase === 3) {
            let expTop = 0, expBot = 0;
            if (s.mode === 'aritmetica') {
                expTop = s.parsedValues.reduce((a, b) => a + b, 0);
                expBot = s.parsedValues.length;
            } else {
                for(let i = 0; i < s.parsedValues.length; i++) {
                    expTop += s.parsedValues[i] * s.parsedWeights[i];
                    expBot += s.parsedWeights[i];
                }
            }
            
            let formatNum = (num) => parseFloat(num.toFixed(2)).toString().replace('.', ',');
            
            let isTopCorr = s.sumTop === formatNum(expTop) || parseFloat(s.sumTop.replace(',', '.')) === expTop;
            let isBotCorr = s.sumBot === formatNum(expBot) || parseFloat(s.sumBot.replace(',', '.')) === expBot;
            
            if (isTopCorr && isBotCorr) {
                s.phase = 4;
                s.activePart = 'finalAns';
            }
        }
        else if (s.phase === 4) {
            let expTop = 0, expBot = 0;
            if (s.mode === 'aritmetica') {
                expTop = s.parsedValues.reduce((a, b) => a + b, 0);
                expBot = s.parsedValues.length;
            } else {
                for(let i = 0; i < s.parsedValues.length; i++) {
                    expTop += s.parsedValues[i] * s.parsedWeights[i];
                    expBot += s.parsedWeights[i];
                }
            }
            let avg = expTop / expBot;
            
            let isFinalCorr = s.finalAns === parseFloat(avg.toFixed(2)).toString().replace('.', ',') || parseFloat(s.finalAns.replace(',', '.')) === avg;
            if (isFinalCorr) {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

   if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.phase === 1) fields = ['menu_arit', 'menu_pond'];
        else if (s.phase === 2 && s.mode === 'ponderada') fields = ['valuesInput', 'weightsInput'];
        else if (s.phase === 3) fields = ['sumTop', 'sumBot'];
        
        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 50) s[s.activePart] += e.key;
    } else if (['-', ',', '.', ' ', ';'].includes(e.key)) {
        e.preventDefault();
        let char = e.key;
        if (char === '.') char = ',';
        if (val.length < 50) s[s.activePart] += char;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderMedias7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect = null, hint = null, css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase === 5) border = 'transparent'; 
        
        return `<div style="display: flex; flex-direction: column; align-items: center;">
            ${hint ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${hint}</div>` : ''}
            <div onclick="clickMedias7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 40px; padding: 2px 10px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 22px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Cálculo de Médias</div>`;
        html += `<div style="display: flex; gap: 20px; margin-top: 10px;">`;
        
        let actArit = s.activePart === 'menu_arit';
        html += `<div onclick="clickMedias7AnoPart('menu_arit', event)" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 150px; height: 100px; border-radius: 8px; border: 2px solid ${actArit ? '#4F46E5' : '#D1D5DB'}; background: ${actArit ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; cursor: pointer; transition: all 0.2s;">
            <div style="font-size: 30px; color: var(--pencil-color);"><i class="fas fa-divide"></i></div>
            <div style="font-size: 14px; font-weight: 600; color: var(--pencil-color); margin-top: 5px;">Média Aritmética</div>
        </div>`;

        let actPond = s.activePart === 'menu_pond';
        html += `<div onclick="clickMedias7AnoPart('menu_pond', event)" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 150px; height: 100px; border-radius: 8px; border: 2px solid ${actPond ? '#4F46E5' : '#D1D5DB'}; background: ${actPond ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; cursor: pointer; transition: all 0.2s;">
            <div style="font-size: 30px; color: var(--pencil-color);"><i class="fas fa-balance-scale"></i></div>
            <div style="font-size: 14px; font-weight: 600; color: var(--pencil-color); margin-top: 5px;">Média Ponderada</div>
        </div>`;

        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Use as setas para escolher e prima Enter)</div>`;
    } 
    else if (s.phase === 2) {
        let title = s.mode === 'aritmetica' ? 'Média Aritmética Simples' : 'Média Aritmética Ponderada';
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">${title}</div>`;
        
        html += `<div style="display: flex; flex-direction: column; gap: 15px; width: 100%;">`;
        
        html += `<div style="display: flex; align-items: center; justify-content: space-between; gap: 15px;">`;
        html += `<div style="font-size: 15px; font-weight: 500; color: #4B5563;">Valores:</div>`;
        html += getBox('valuesInput', s.valuesInput, null, null, 'width: 250px; font-size: 18px; justify-content: flex-start;');
        html += `</div>`;

        if (s.mode === 'ponderada') {
            html += `<div style="display: flex; align-items: center; justify-content: space-between; gap: 15px;">`;
            html += `<div style="font-size: 15px; font-weight: 500; color: #4B5563;">Pesos respetivos:</div>`;
            html += getBox('weightsInput', s.weightsInput, null, null, 'width: 250px; font-size: 18px; justify-content: flex-start;');
            html += `</div>`;
        }

        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Separe os números por <b>;</b>. Ex: 5; 7,5; 8. Pressione Enter)</div>`;
    }
    else if (s.phase >= 3) {
        let title = s.mode === 'aritmetica' ? 'Média Aritmética Simples' : 'Média Aritmética Ponderada';
        if (s.phase === 5) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:5px;">Média Calculada!</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">${title}</div>`;

        // Construção da Expressão Fracionária (Visual Expansivo)
        let topExpr = '';
        let botExpr = '';
        
        if (s.mode === 'aritmetica') {
            topExpr = s.parsedValues.map(v => v.toString().replace('.', ',')).join(' + ');
            botExpr = s.parsedValues.length.toString();
        } else {
            let terms = [];
            let weights = [];
            for (let i = 0; i < s.parsedValues.length; i++) {
                let v = s.parsedValues[i].toString().replace('.', ',');
                let w = s.parsedWeights[i].toString().replace('.', ',');
                terms.push(`${v} &times; ${w}`);
                weights.push(w);
            }
            topExpr = terms.join(' + ');
            botExpr = weights.join(' + ');
        }

        html += `<div style="display: flex; align-items: center; gap: 15px; margin-top: 15px; width: 100%; justify-content: center; flex-wrap: wrap;">`;
        
        // Símbolo M =
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">M =</div>`;
        
        // Expressão Original
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="font-size: 18px; font-weight: 500; color: var(--pencil-color); padding: 0 5px;">${topExpr}</div>`;
        html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
        html += `<div style="font-size: 18px; font-weight: 500; color: var(--pencil-color); padding: 0 5px;">${botExpr}</div>`;
        html += `</div>`;

        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
        
        // Cálculos do Passo 3 (Somas)
        let expTop = 0, expBot = 0;
        if (s.mode === 'aritmetica') {
            expTop = s.parsedValues.reduce((a, b) => a + b, 0);
            expBot = s.parsedValues.length;
        } else {
            for(let i=0; i<s.parsedValues.length; i++) {
                expTop += s.parsedValues[i] * s.parsedWeights[i];
                expBot += s.parsedWeights[i];
            }
        }
        let formatNum = (num) => parseFloat(num.toFixed(2)).toString().replace('.', ',');
        
        let isTopCorr = s.sumTop !== '' ? (s.sumTop === formatNum(expTop) || parseFloat(s.sumTop.replace(',', '.')) === expTop) : null;
        let isBotCorr = s.sumBot !== '' ? (s.sumBot === formatNum(expBot) || parseFloat(s.sumBot.replace(',', '.')) === expBot) : null;
        if (s.phase >= 4) { isTopCorr = true; isBotCorr = true; }

        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 3) {
            html += getBox('sumTop', s.sumTop, isTopCorr);
            html += `<div style="width: 55px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += getBox('sumBot', s.sumBot, isBotCorr);
        } else {
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.sumTop}</div>`;
            html += `<div style="width: 45px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.sumBot}</div>`;
        }
        html += `</div>`;

        // Passo 4 (Resultado Final)
        if (s.phase >= 4) {
            let avg = expTop / expBot;
            let isFinalCorr = s.finalAns !== '' ? (s.finalAns === parseFloat(avg.toFixed(2)).toString().replace('.', ',') || parseFloat(s.finalAns.replace(',', '.')) === avg) : null;
            if (s.phase === 5) isFinalCorr = true;

            html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
            
            if (s.phase === 4) {
                html += getBox('finalAns', s.finalAns, isFinalCorr, 'Resultado (M)');
            } else {
                html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.finalAns}</div>`;
            }
        }
        
        html += `</div>`;

        if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Efetue as contas de cima e de baixo. Enter para validar)</div>`;
        else if (s.phase === 4) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Faça a divisão para obter a Média Final. Enter para carimbar)</div>`;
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

// =========================================
// EXPRESSÕES ALGÉBRICAS (VALOR NUMÉRICO) - 7º ANO
// =========================================
window.clickExprAlgebricas7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'expr-algebricas-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function evalAlgebraic7Ano(expr, varsStr) {
    try {
        let cleanExpr = expr.toLowerCase().replace(/ /g, '');
        
        // Substituir variáveis
        if (varsStr) {
            let vars = varsStr.split(';').map(v => v.trim()).filter(v => v.includes('='));
            vars.forEach(v => {
                let [letter, val] = v.split('=');
                letter = letter.trim().toLowerCase();
                val = val.trim();
                
                // Letras juntas a números: 2x -> 2*x
                let regexNumLet = new RegExp(`(\\d)(${letter})`, 'gi');
                cleanExpr = cleanExpr.replace(regexNumLet, `$1*${letter}`);
                
                // Substituir a letra pelo valor numérico
                let regexLet = new RegExp(`${letter}`, 'g');
                cleanExpr = cleanExpr.replace(regexLet, `(${val})`);
            });
        }
        
        // Traduzir multiplicações ocultas do aluno (ex: 2(3) -> 2*(3))
        cleanExpr = cleanExpr.replace(/(\d)(\()/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/(\))(\d)/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/(\))(\()/g, '$1*$2');
        
        cleanExpr = cleanExpr.replace(/\^/g, '**'); // Potências para JS
        cleanExpr = cleanExpr.replace(/,/g, '.');   // Vírgulas para Pontos

        let res = new Function('return ' + cleanExpr)();
        
        if (typeof res === 'number' && !isNaN(res)) {
            return Math.round(res * 1000000) / 1000000; // Limpa dízimas do JS
        }
        return null;
    } catch (e) {
        return null; // Erro matemático ignora e não avança
    }
}

function handleExprAlgebricas7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            let expected = evalAlgebraic7Ano(s.baseExpr, s.varValues);
            if (expected !== null) {
                s.expectedResult = expected;
                s.phase = 2;
                s.activePart = 'substExpr';
            }
        }
        else if (s.phase === 2) {
            // Avaliar se o aluno substituiu bem (dá o mesmo resultado e não tem letras)
            let substRes = evalAlgebraic7Ano(s.substExpr, ''); 
            let hasLetters = /[a-zA-Z]/.test(s.substExpr);
            
            if (substRes === s.expectedResult && !hasLetters) {
                s.phase = 3;
                s.activePart = 'step-0';
            }
        }
        else if (s.phase === 3) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            let currentStepVal = s.steps[stepIdx];
            
            let stepRes = evalAlgebraic7Ano(currentStepVal, '');
            if (stepRes === s.expectedResult) {
                // Chegou ao fim? (Apenas 1 número sem contas adicionais)
                let parsedVal = parseFloat(currentStepVal.replace(',', '.'));
                if (parsedVal === s.expectedResult && !isNaN(parsedVal) && /^-?\d+(?:[.,]\d+)?$/.test(currentStepVal)) {
                    s.phase = 4;
                    setTimeout(() => finalizeCalc(), 100);
                } else {
                    // Adiciona um novo passo em branco
                    if (stepIdx === s.steps.length - 1) {
                        s.steps.push('');
                        s.activePart = `step-${stepIdx + 1}`;
                    }
                }
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            s.activePart = s.activePart === 'baseExpr' ? 'varValues' : 'baseExpr';
        } else if (s.phase === 3) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            if (e.key === 'ArrowUp' && stepIdx > 0) s.activePart = `step-${stepIdx - 1}`;
            if ((e.key === 'ArrowDown' || e.key === 'Tab') && stepIdx < s.steps.length - 1) s.activePart = `step-${stepIdx + 1}`;
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    let val = '';
    if (s.phase === 1) val = s[s.activePart];
    else if (s.phase === 2) val = s.substExpr;
    else if (s.phase === 3) {
        let stepIdx = parseInt(s.activePart.split('-')[1], 10);
        val = s.steps[stepIdx];
    }

    // Filtra caracteres permitidos
    if (e.key.length === 1 && /[a-zA-Z0-9+\-*/^(),.=; ]/.test(e.key)) {
        e.preventDefault();
        if (val.length < 50) val += e.key;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else {
        return;
    }

    if (s.phase === 1) s[s.activePart] = val;
    else if (s.phase === 2) s.substExpr = val;
    else if (s.phase === 3) {
        let stepIdx = parseInt(s.activePart.split('-')[1], 10);
        s.steps[stepIdx] = val;
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderExprAlgebricas7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 440px;">`;

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Valor Numérico (Expr. Algébricas)</div>`;

    if (s.phase === 1) {
        html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%;">`;
        
        // Caixa da Expressão
        html += `<div style="display: flex; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280; width: 85px;">Expressão:</div>`;
        let actE = s.activePart === 'baseExpr';
        html += `<div onclick="clickExprAlgebricas7AnoPart('baseExpr', event)" style="flex: 1; min-height: 40px; border-radius: 6px; border: 2px solid ${actE ? '#4F46E5' : '#D1D5DB'}; background: ${actE ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 22px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px; display: flex; align-items: center;">${s.baseExpr === '' ? '&nbsp;' : s.baseExpr}</div>`;
        html += `</div>`;

        // Caixa das Variáveis
        html += `<div style="display: flex; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280; width: 85px;">Valores:</div>`;
        let actV = s.activePart === 'varValues';
        html += `<div onclick="clickExprAlgebricas7AnoPart('varValues', event)" style="flex: 1; min-height: 40px; border-radius: 6px; border: 2px solid ${actV ? '#4F46E5' : '#D1D5DB'}; background: ${actV ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 18px; font-weight: 600; color: #10B981; cursor: pointer; padding: 0 10px; display: flex; align-items: center;">${s.varValues === '' ? '&nbsp;' : s.varValues}</div>`;
        html += `</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px;">(Ex Expr: 2x+3y | Ex Valores: x=2; y=-1. Enter para validar)</div>`;
    } else {
        // Cabeçalho fixo com o problema
        html += `<div style="display: flex; flex-direction: column; width: 100%; border-bottom: 2px dashed #E5E7EB; padding-bottom: 10px; margin-bottom: 10px;">`;
        html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${s.baseExpr}</div>`;
        if (s.varValues) html += `<div style="font-size: 16px; font-weight: 600; color: #10B981;">Para: ${s.varValues}</div>`;
        html += `</div>`;

        // Fase 2: Substituição
        let actSubst = s.activePart === 'substExpr' && s.phase === 2;
        let colSubst = s.phase > 2 ? 'var(--pencil-color)' : (actSubst ? 'var(--pencil-color)' : '#9CA3AF');
        let borderSubst = actSubst ? '#4F46E5' : (s.phase > 2 ? 'transparent' : '#D1D5DB');
        let bgSubst = actSubst ? 'rgba(79, 70, 229, 0.1)' : 'transparent';

        html += `<div style="display: flex; align-items: center; gap: 10px; width: 100%; margin-bottom: 5px;">`;
        html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">=</div>`;
        html += `<div onclick="clickExprAlgebricas7AnoPart('substExpr', event)" style="display: flex; align-items: center; flex: 1; min-height: 40px; border-radius: 6px; border: 2px solid ${borderSubst}; background: ${bgSubst}; font-size: 24px; font-weight: bold; color: ${colSubst}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">${s.substExpr === '' ? '&nbsp;' : s.substExpr}</div>`;
        html += `</div>`;

        // Fase 3: Resolução (Passos)
        if (s.phase >= 3) {
            for (let i = 0; i < s.steps.length; i++) {
                let actStep = s.activePart === `step-${i}` && s.phase === 3;
                let isLast = i === s.steps.length - 1;
                let isFinalCorrect = s.phase === 4 && isLast;
                
                let colStep = isFinalCorrect ? '#10B981' : (actStep ? 'var(--pencil-color)' : (s.phase === 4 ? 'var(--pencil-color)' : '#9CA3AF'));
                let borderStep = actStep ? '#4F46E5' : (isFinalCorrect || s.phase === 4 ? 'transparent' : '#D1D5DB');
                let bgStep = actStep ? 'rgba(79, 70, 229, 0.1)' : (isFinalCorrect ? 'rgba(16, 185, 129, 0.1)' : 'transparent');
                
                if (isFinalCorrect) borderStep = '#10B981';

                html += `<div style="display: flex; align-items: center; gap: 10px; width: 100%; margin-bottom: 5px;">`;
                html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">=</div>`;
                html += `<div onclick="clickExprAlgebricas7AnoPart('step-${i}', event)" style="display: flex; align-items: center; flex: 1; min-height: 40px; border-radius: 6px; border: 2px solid ${borderStep}; background: ${bgStep}; font-size: 24px; font-weight: bold; color: ${colStep}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">${s.steps[i] === '' ? '&nbsp;' : s.steps[i]}</div>`;
                html += `</div>`;
            }
        }

        if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Reescreva substituindo as letras pelos números, use parênteses. Ex: 2*(3) + 5)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Resolva passo a passo até obter o valor final. Pressione Enter)</div>`;
        } else if (s.phase === 4) {
            html += `<div style="font-size:14px; font-weight:bold; color:#10B981; margin-top:15px; text-align: center;">Valor Numérico Calculado com Sucesso!</div>`;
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
// PROPRIEDADES DA IGUALDADE (7º ANO)
// =========================================
window.clickIgualdade7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'igualdade-7ano') {
        event.stopPropagation();
        const s = activeCalcState;
        if (s.phase === 1 && part === 'op') {
            const ops = ['+', '-', '×', '÷'];
            s.op = ops[(ops.indexOf(s.op) + 1) % ops.length];
        } else {
            s.activePart = part;
        }
        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function evalIgualdade7Ano(expr) {
    try {
        let clean = expr.replace(/,/g, '.').replace(/[^-+()\d/*.]/g, '');
        if (clean === '') return null;
        let res = new Function('return ' + clean)();
        return (typeof res === 'number' && !isNaN(res)) ? res : null;
    } catch(e) { return null; }
}

function handleIgualdade7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            let vLeft = evalIgualdade7Ano(s.leftExpr);
            let vRight = evalIgualdade7Ano(s.rightExpr);
            let vOpVal = parseFloat(s.opVal.replace(',', '.'));
            
            // Valida se as duas expressões de entrada são iguais e se o valor da operação é válido
            if (vLeft !== null && vRight !== null && vLeft === vRight && !isNaN(vOpVal)) {
                if (s.op === '÷' && vOpVal === 0) return; // Proteção: divisão por zero
                
                let expRes = 0;
                if (s.op === '+') expRes = vLeft + vOpVal;
                else if (s.op === '-') expRes = vLeft - vOpVal;
                else if (s.op === '×') expRes = vLeft * vOpVal;
                else if (s.op === '÷') expRes = vLeft / vOpVal;
                
                // Arredonda possíveis dízimas resultantes da linguagem e formata
                s.expectedRes = Math.round(expRes * 1000) / 1000;
                s.phase = 2;
                s.activePart = 'ansLeft';
            }
        } 
        else if (s.phase === 2) {
            let ansL = parseFloat(s.ansLeft.replace(',', '.'));
            let ansR = parseFloat(s.ansRight.replace(',', '.'));
            
            if (ansL === s.expectedRes && ansR === s.expectedRes) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = s.phase === 1 ? ['leftExpr', 'rightExpr', 'opVal'] : ['ansLeft', 'ansRight'];
        let idx = fields.indexOf(s.activePart);
        if (idx === -1) idx = 0;
        
        if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
            s.activePart = fields[(idx + 1) % fields.length];
        } else {
            s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.activePart === '' || s.activePart === 'op') return;
    
    let val = s[s.activePart] || '';

    if (e.key.length === 1 && /[0-9+\-*/()., ]/.test(e.key)) {
        e.preventDefault();
        let char = e.key;
        if (char === '.') char = ',';
        if (val.length < 20) s[s.activePart] += char;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderIgualdade7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 440px;">`;

    const getBox = (part, val, isCorrect = null, hint = null, css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase === 3) border = 'transparent'; 
        
        return `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">
            ${hint ? `<div style="position: absolute; top: -18px; font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap;">${hint}</div>` : ''}
            <div onclick="clickIgualdade7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 50px; height: 42px; padding: 2px 10px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 22px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Propriedades da Igualdade</div>`;

    if (s.phase === 1) {
        html += `<div style="display: flex; flex-direction: column; align-items: center; width: 100%; gap: 20px;">`;
        
        // Membros da Igualdade
        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%;">`;
        html += getBox('leftExpr', s.leftExpr, null, '1º Membro', 'min-width: 120px;');
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color);">=</div>`;
        html += getBox('rightExpr', s.rightExpr, null, '2º Membro', 'min-width: 120px;');
        html += `</div>`;

        html += `<div style="width: 80%; height: 2px; background-color: #E5E7EB; margin: 5px 0;"></div>`;

        // Operação a aplicar a ambos os lados
        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px;">`;
        html += `<div style="font-size: 14px; font-weight: 600; color: #6B7280;">Aplicar a ambos:</div>`;
        
        let actOp = s.activePart === 'op';
        html += `<div onclick="clickIgualdade7AnoPart('op', event)" style="display: flex; justify-content: center; align-items: center; width: 42px; height: 42px; border-radius: 6px; border: 2px solid ${actOp ? '#4F46E5' : '#D1D5DB'}; background: ${actOp ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 24px; font-weight: bold; color: #4F46E5; cursor: pointer; transition: all 0.2s;">${s.op}</div>`;
        html += getBox('opVal', s.opVal, null, null, 'min-width: 70px;');
        html += `</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Insira uma igualdade verdadeira. Ex: 5 = 2+3. Pressione Enter)</div>`;
    } 
    else {
        if (s.phase === 3) {
            html += `<div style="font-size:14px; font-weight:bold; color:#10B981; margin-bottom:10px; text-align: center;">A Igualdade mantém-se verdadeira!</div>`;
        }

        html += `<div style="display: flex; flex-direction: column; align-items: center; width: 100%; gap: 15px;">`;
        
        // Expressão Resultante (Apresentação Visual)
        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%;">`;
        html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color); background: rgba(0,0,0,0.03); padding: 5px 12px; border-radius: 8px;">${s.leftExpr} <span style="color: #4F46E5;">${s.op} ${s.opVal}</span></div>`;
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">=</div>`;
        html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color); background: rgba(0,0,0,0.03); padding: 5px 12px; border-radius: 8px;">${s.rightExpr} <span style="color: #4F46E5;">${s.op} ${s.opVal}</span></div>`;
        html += `</div>`;

        html += `<div style="font-size: 24px; color: #9CA3AF; transform: rotate(90deg);">&#10140;</div>`;

        // Resolução (Input do Aluno)
        let formatNum = (num) => num.toString().replace('.', ',');
        let isLCorr = s.ansLeft !== '' ? (parseFloat(s.ansLeft.replace(',', '.')) === s.expectedRes) : null;
        let isRCorr = s.ansRight !== '' ? (parseFloat(s.ansRight.replace(',', '.')) === s.expectedRes) : null;
        if (s.phase === 3) { isLCorr = true; isRCorr = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%;">`;
        if (s.phase === 2) {
            html += getBox('ansLeft', s.ansLeft, isLCorr, 'Calcula');
            html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color);">=</div>`;
            html += getBox('ansRight', s.ansRight, isRCorr, 'Calcula');
        } else {
            html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${formatNum(s.expectedRes)}</div>`;
            html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">=</div>`;
            html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${formatNum(s.expectedRes)}</div>`;
        }
        html += `</div>`;
        
        html += `</div>`;
        
        if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Calcule o resultado nos dois membros. Enter para carimbar)</div>`;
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
// RAIZ DA EQUAÇÃO E CONJUNTO UNIVERSO (7º ANO)
// =========================================
window.clickRaizEq7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'raiz-eq-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleRaizEq7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.eq.includes('=') && s.uni !== '') {
            let match = s.eq.match(/[a-zA-Z]/);
            s.varName = match ? match[0].toLowerCase() : 'x';

            let [leftSide, rightSide] = s.eq.split('=');
            let uniStr = s.uni.replace(/,/g, '.');
            s.parsedUni = uniStr.split(';').map(n => parseFloat(n.trim())).filter(n => !isNaN(n));
            
            if (s.parsedUni.length > 0) {
                s.expected = [];
                s.tests = [];
                s.roots = [];
                
                s.parsedUni.forEach(val => {
                    let lVal = evalAlgebraic7Ano(leftSide, `${s.varName}=${val}`);
                    let rVal = evalAlgebraic7Ano(rightSide, `${s.varName}=${val}`);
                    if (lVal === null) lVal = 0; 
                    if (rVal === null) rVal = 0; 
                    
                    let isTrue = Math.abs(lVal - rVal) < 0.0001;
                    if (isTrue) s.roots.push(val);
                    
                    s.expected.push({
                        left: lVal,
                        right: rVal,
                        vf: isTrue ? 'V' : 'F'
                    });
                    
                    s.tests.push({ left: '', right: '', vf: '' });
                });
                
                s.phase = 2;
                s.activePart = 't-0-left';
            }
        } 
        else if (s.phase === 2) {
            let allCorrect = true;
            s.tests.forEach((t, i) => {
                let exp = s.expected[i];
                if (t.left === '' || parseFloat(t.left.replace(',','.')) !== exp.left) allCorrect = false;
                if (t.right === '' || parseFloat(t.right.replace(',','.')) !== exp.right) allCorrect = false;
                if (t.vf !== exp.vf) allCorrect = false;
            });
            
            if (allCorrect) {
                s.phase = 3;
                s.activePart = 'solSetAns';
            }
        } 
        else if (s.phase === 3) {
            let parsedAns = s.solSetAns.split(';').map(n => parseFloat(n.replace(',','.').trim())).filter(n => !isNaN(n)).sort((a,b) => a-b);
            let sortedRoots = [...s.roots].sort((a,b) => a-b);
            
            let isCorrect = parsedAns.length === sortedRoots.length && parsedAns.every((val, index) => val === sortedRoots[index]);
            
            // Permite usar Vazio ou fechar chave sem números se não houver raiz
            if (s.roots.length === 0 && (s.solSetAns === '' || s.solSetAns.toLowerCase() === 'vazio')) isCorrect = true;

            if (isCorrect) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            s.activePart = s.activePart === 'eq' ? 'uni' : 'eq';
        } else if (s.phase === 2) {
            let parts = [];
            s.tests.forEach((t, i) => { parts.push(`t-${i}-left`, `t-${i}-right`, `t-${i}-vf`); });
            let idx = parts.indexOf(s.activePart);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = parts[(idx + 1) % parts.length];
            } else {
                s.activePart = parts[(idx - 1 + parts.length) % parts.length];
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    let val = '';
    if (s.phase === 1) val = s[s.activePart] || '';
    else if (s.phase === 2) {
        let p = s.activePart.split('-');
        val = s.tests[p[1]][p[2]] || '';
    }
    else if (s.phase === 3) val = s.solSetAns || '';

    // Filtragem de teclas por etapa
    if (s.phase === 2 && s.activePart.endsWith('-vf')) {
        if (['v', 'V', 'f', 'F'].includes(e.key)) {
            e.preventDefault(); val = e.key.toUpperCase();
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); val = '';
        }
    } else {
        if (e.key.length === 1 && /[a-zA-Z0-9+\-*/().,;= ]/.test(e.key)) {
            e.preventDefault(); val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); val = val.slice(0, -1);
        } else return;
    }

    // Guardar os dados na variável correta
    if (s.phase === 1) s[s.activePart] = val;
    else if (s.phase === 2) {
        let p = s.activePart.split('-');
        s.tests[p[1]][p[2]] = val;
    }
    else if (s.phase === 3) s.solSetAns = val;
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderRaizEq7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect, minW, hint) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 4) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center; position:relative;">
            ${hint && (active || s.phase === 1) ? `<div style="position:absolute; top:-18px; font-size:11px; color:#9CA3AF; font-weight: 600; white-space:nowrap;">${hint}</div>` : ''}
            <div onclick="clickRaizEq7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 40px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 22px; font-weight: bold; color: ${col}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Conjunto Universo e Raízes</div>`;
        html += `<div style="display:flex; flex-direction:column; gap:20px; width: 100%; margin-top: 5px;">`;
        
        html += `<div style="display:flex; align-items:center; gap:10px;">`;
        html += `<div style="font-size:15px; font-weight:500; color:#6B7280; width:100px;">Equação:</div>`;
        html += getBox('eq', s.eq, null, '180px', 'Ex: 2x+3=7');
        html += `</div>`;
        
        html += `<div style="display:flex; align-items:center; gap:10px;">`;
        html += `<div style="font-size:15px; font-weight:500; color:#6B7280; width:100px;">Universo (U):</div>`;
        html += getBox('uni', s.uni, null, '180px', 'Ex: -1; 0; 1; 2');
        html += `</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Tab para alternar. Enter para testar)</div>`;
    } 
    else {
        html += `<div style="display: flex; justify-content: space-between; align-items: center; width: 100%; border-bottom: 2px dashed #E5E7EB; padding-bottom: 10px; margin-bottom: 5px;">`;
        html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${s.eq}</div>`;
        html += `<div style="font-size: 16px; font-weight: 600; color: #10B981;">U = {${s.uni}}</div>`;
        html += `</div>`;

        let [eqLeft, eqRight] = s.eq.split('=');

        html += `<div style="display:flex; flex-direction:column; gap:15px; width:100%; margin-top: 10px;">`;
        s.parsedUni.forEach((val, i) => {
            let exp = s.expected[i];
            let t = s.tests[i];
            
            let isLCorr = t.left !== '' ? parseFloat(t.left.replace(',','.')) === exp.left : null;
            let isRCorr = t.right !== '' ? parseFloat(t.right.replace(',','.')) === exp.right : null;
            let isVfCorr = t.vf !== '' ? t.vf === exp.vf : null;
            
            if (s.phase > 2) { isLCorr = true; isRCorr = true; isVfCorr = true; }

            html += `<div style="display:flex; align-items:center; gap:15px; background: rgba(0,0,0,0.02); padding: 8px 12px; border-radius: 8px; border: 1px solid #F3F4F6;">`;
            html += `<div style="font-size:16px; font-weight:600; color:#4B5563; min-width: 80px;">${s.varName} = ${val} &rarr;</div>`;
            
            html += getBox(`t-${i}-left`, t.left, isLCorr, '60px', eqLeft);
            html += `<div style="font-size:24px; font-weight:bold; color:var(--pencil-color);">=</div>`;
            html += getBox(`t-${i}-right`, t.right, isRCorr, '60px', eqRight);
            
            html += `<div style="font-size:20px; color:#9CA3AF; margin-left: 10px;">&rarr;</div>`;
            html += getBox(`t-${i}-vf`, t.vf, isVfCorr, '45px', 'V / F');
            
            html += `</div>`;
        });
        html += `</div>`;

        if (s.phase >= 3) {
            html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
            html += `<div style="display:flex; align-items:center; gap:10px;">`;
            html += `<div style="font-size:24px; font-weight:bold; color:var(--pencil-color);">S = {</div>`;
            
            let parsedAns = s.solSetAns.split(';').map(n => parseFloat(n.replace(',','.').trim())).filter(n=>!isNaN(n)).sort((a,b)=>a-b);
            let sortedRoots = [...s.roots].sort((a,b)=>a-b);
            let isSolCorr = s.solSetAns !== '' ? (parsedAns.length === sortedRoots.length && parsedAns.every((v, idx) => v === sortedRoots[idx])) : null;
            if (s.roots.length === 0 && (s.solSetAns === '' || s.solSetAns.toLowerCase() === 'vazio')) isSolCorr = true;
            if (s.phase === 4) isSolCorr = true;

            html += getBox('solSetAns', s.solSetAns, isSolCorr, '80px', 'Solução');
            html += `<div style="font-size:24px; font-weight:bold; color:var(--pencil-color);">}</div>`;
            html += `</div>`;
        }

        if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align:center;">(Substitua os valores, calcule os 2 lados e classifique como V ou F. Enter para validar)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align:center;">(Indique o Conjunto Solução (S) com os valores verdadeiros, separados por ponto e vírgula)</div>`;
        } else if (s.phase === 4) {
            html += `<div style="font-size:14px; font-weight:bold; color:#10B981; margin-top:15px; text-align:center;">Raiz Encontrada com Sucesso!</div>`;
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
// EQUAÇÃO DO 1º GRAU - RESOLUÇÃO PASSO A PASSO (7º ANO)
// =========================================
window.clickEq1Grau7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'eq1grau-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

// Motor Algébrico para validação de equivalência de Equações Lineares
function getLinearRoot(eqStr, varName) {
    try {
        let parts = eqStr.split('=');
        if (parts.length !== 2) return null;
        let left = parts[0];
        let right = parts[1];
        
        // Avalia ambas as expressões em x=0 e x=1 para extrair a equação da reta e descobrir a raiz
        let f0_L = evalAlgebraic7Ano(left, `${varName}=0`);
        let f0_R = evalAlgebraic7Ano(right, `${varName}=0`);
        let f1_L = evalAlgebraic7Ano(left, `${varName}=1`);
        let f1_R = evalAlgebraic7Ano(right, `${varName}=1`);

        if (f0_L === null || f0_R === null || f1_L === null || f1_R === null) return null;

        let f0 = f0_L - f0_R;
        let f1 = f1_L - f1_R;
        let m = f1 - f0; // Declive (M) da função diferença

        if (m === 0) {
            if (f0 === 0) return 'identity'; // Equação do tipo 2x = 2x
            else return 'impossible'; // Equação do tipo 2x = 2x + 1
        }
        
        return Math.round((-f0 / m) * 10000) / 10000;
    } catch(e) { return null; }
}

function handleEq1Grau7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseEq.includes('=')) {
            // Descobre qual é a letra que o aluno utilizou
            let match = s.baseEq.match(/[a-zA-Z]/);
            s.varName = match ? match[0].toLowerCase() : 'x';
            
            let root = getLinearRoot(s.baseEq, s.varName);
            if (root !== null && root !== 'identity' && root !== 'impossible') {
                s.expectedRoot = root;
                s.phase = 2;
                s.activePart = 'step-0';
            }
        }
        else if (s.phase === 2) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            let stepEq = s.steps[stepIdx];
            
            if (stepEq.includes('=')) {
                let stepRoot = getLinearRoot(stepEq, s.varName);
                
                if (stepRoot !== null && typeof stepRoot === 'number' && Math.abs(stepRoot - s.expectedRoot) < 0.0001) {
                    
                    let cleanStep = stepEq.replace(/\s/g, '').toLowerCase();
                    let expRootStr = s.expectedRoot.toString().replace('.', ',');
                    let expectedFinalStr1 = `${s.varName}=${expRootStr}`;
                    let expectedFinalStr2 = `${expRootStr}=${s.varName}`;
                    
                    // Se o aluno finalizou e isolou o x (ex: x=5)
                    if (cleanStep === expectedFinalStr1 || cleanStep === expectedFinalStr2) {
                        s.phase = 3;
                        setTimeout(() => finalizeCalc(), 100);
                    } else {
                        // Se for matematicamente equivalente mas não o fim, liberta uma nova linha
                        if (stepIdx === s.steps.length - 1) {
                            s.steps.push('');
                            s.activePart = `step-${stepIdx + 1}`;
                        }
                    }
                }
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 2) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            if (e.key === 'ArrowUp' && stepIdx > 0) s.activePart = `step-${stepIdx - 1}`;
            if ((e.key === 'ArrowDown' || e.key === 'Tab') && stepIdx < s.steps.length - 1) s.activePart = `step-${stepIdx + 1}`;
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    let val = s.phase === 1 ? s.baseEq : s.steps[parseInt(s.activePart.split('-')[1], 10)];

    if (e.key.length === 1 && /[a-zA-Z0-9+\-*/().,= ]/.test(e.key)) {
        e.preventDefault();
        if (val.length < 30) val += e.key;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    if (s.phase === 1) s.baseEq = val;
    else s.steps[parseInt(s.activePart.split('-')[1], 10)] = val;

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderEq1Grau7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 440px;">`;

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Equação do 1º Grau</div>`;

    if (s.phase === 1) {
        html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Digite a Equação:</div>`;
        
        let actEq = s.activePart === 'baseEq';
        html += `<div onclick="clickEq1Grau7AnoPart('baseEq', event)" style="min-height: 45px; border-radius: 6px; border: 2px solid ${actEq ? '#4F46E5' : '#D1D5DB'}; background: ${actEq ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px; display: flex; align-items: center; justify-content: center;">${s.baseEq === '' ? '&nbsp;' : s.baseEq}</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px; text-align: center;">(Ex: 2x - 3 = 5x + 9. Pressione Enter para começar a resolver)</div>`;
    } else {
        if (s.phase === 3) {
            html += `<div style="font-weight:600; color:#10B981; font-size:20px;">Resolução Concluída!</div>`;
        }

        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); margin-bottom: 10px; margin-top: 5px; text-align: center; width: 100%; border-bottom: 2px dashed #E5E7EB; padding-bottom: 10px;">${s.baseEq}</div>`;
        
        // Renderiza cada passo do aluno
        for (let i = 0; i < s.steps.length; i++) {
            let actStep = s.activePart === `step-${i}` && s.phase === 2;
            let stepVal = s.steps[i];
            let isCorrect = null;
            
            if (stepVal.includes('=')) {
                let stepRoot = getLinearRoot(stepVal, s.varName);
                if (stepRoot !== null && typeof stepRoot === 'number') {
                    isCorrect = Math.abs(stepRoot - s.expectedRoot) < 0.0001;
                } else {
                    isCorrect = false;
                }
            }
            
            if (s.phase === 3) isCorrect = true;

            let colStep = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
            let borderStep = actStep ? '#4F46E5' : (s.phase === 3 ? 'transparent' : (isCorrect === null ? '#D1D5DB' : colStep));
            let bgStep = actStep ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
            
            // Destaque visual na raiz final após o carimbo
            if (s.phase === 3 && i === s.steps.length - 1) {
                borderStep = '#10B981';
                bgStep = 'rgba(16, 185, 129, 0.1)';
            }

            html += `<div style="display: flex; align-items: center; justify-content: center; width: 100%; margin-bottom: 5px;">`;
            html += `<div style="font-size: 20px; color: #9CA3AF; margin-right: 10px;">&rarr;</div>`;
            html += `<div onclick="clickEq1Grau7AnoPart('step-${i}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 200px; min-height: 40px; border-radius: 6px; border: 2px solid ${borderStep}; background: ${bgStep}; font-size: 24px; font-weight: bold; color: ${colStep}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">${stepVal === '' ? '&nbsp;' : stepVal}</div>`;
            html += `</div>`;
        }

        if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Escreva o próximo passo, mantendo a equação equivalente. Enter para validar)</div>`;
        } else if (s.phase === 3) {
            let expRootStr = s.expectedRoot.toString().replace('.', ',');
            html += `<div style="font-size:13px; color:#10B981; font-weight: bold; margin-top:15px; text-align: center;">Equação resolvida! Raiz: ${expRootStr}</div>`;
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

// =========================================
// PROBLEMAS COM EQUAÇÕES (7º ANO)
// =========================================
window.clickProbEq7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'prob-eq-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleProbEq7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            if (s.varName !== '' && s.varDesc.trim() !== '') {
                s.phase = 2;
                s.activePart = 'baseEq';
            }
        }
        else if (s.phase === 2 && s.baseEq.includes('=')) {
            let root = getLinearRoot(s.baseEq, s.varName);
            if (root !== null && root !== 'identity' && root !== 'impossible') {
                s.expectedRoot = root;
                s.phase = 3;
                s.activePart = 'step-0';
            }
        }
        else if (s.phase === 3) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            let stepEq = s.steps[stepIdx];
            
            if (stepEq.includes('=')) {
                let stepRoot = getLinearRoot(stepEq, s.varName);
                if (stepRoot !== null && typeof stepRoot === 'number' && Math.abs(stepRoot - s.expectedRoot) < 0.0001) {
                    let cleanStep = stepEq.replace(/\s/g, '').toLowerCase();
                    let expRootStr = s.expectedRoot.toString().replace('.', ',');
                    let expectedFinalStr1 = `${s.varName}=${expRootStr}`;
                    let expectedFinalStr2 = `${expRootStr}=${s.varName}`;
                    
                    if (cleanStep === expectedFinalStr1 || cleanStep === expectedFinalStr2) {
                        s.phase = 4;
                        s.activePart = 'finalAns';
                    } else if (stepIdx === s.steps.length - 1) {
                        s.steps.push('');
                        s.activePart = `step-${stepIdx + 1}`;
                    }
                }
            }
        }
        else if (s.phase === 4) {
            if (s.finalAns.trim() !== '') {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            s.activePart = s.activePart === 'varName' ? 'varDesc' : 'varName';
        } else if (s.phase === 3) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            if (e.key === 'ArrowUp' && stepIdx > 0) s.activePart = `step-${stepIdx - 1}`;
            if ((e.key === 'ArrowDown' || e.key === 'Tab') && stepIdx < s.steps.length - 1) s.activePart = `step-${stepIdx + 1}`;
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    let val = '';
    if (s.phase === 1) val = s[s.activePart];
    else if (s.phase === 2) val = s.baseEq;
    else if (s.phase === 3) val = s.steps[parseInt(s.activePart.split('-')[1], 10)];
    else if (s.phase === 4) val = s.finalAns;

    if (s.activePart === 'varDesc' || s.activePart === 'finalAns') {
        // Campos de texto literal permitem letras, números, espaços e acentuação
        if (e.key.length === 1 && /^[a-zA-Z0-9\u00C0-\u017F .,?!-]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 50) val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;
    } 
    else if (s.activePart === 'varName') {
        // Apenas uma letra minúscula
        if (/^[a-zA-Z]$/.test(e.key) && val.length < 1) {
            e.preventDefault(); val = e.key.toLowerCase();
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); val = '';
        } else return;
    } 
    else {
        // Campos de equação (baseEq e steps)
        if (e.key.length === 1 && /[a-zA-Z0-9+\-*/().,= ]/.test(e.key)) {
            e.preventDefault();
            if (val.length < 35) val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;
    }

    if (s.phase === 1) s[s.activePart] = val;
    else if (s.phase === 2) s.baseEq = val;
    else if (s.phase === 3) s.steps[parseInt(s.activePart.split('-')[1], 10)] = val;
    else if (s.phase === 4) s.finalAns = val;

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderProbEq7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 460px;">`;

    html += `<div style="font-weight:600; color:#4F46E5; font-size:22px; margin-bottom:5px;">Problema com Equação</div>`;

    // Fase 1: Modelação / Tradução
    let actName = s.activePart === 'varName' && s.phase === 1;
    let actDesc = s.activePart === 'varDesc' && s.phase === 1;
    
    html += `<div style="display: flex; flex-direction: column; gap: 8px; width: 100%; border: 2px solid ${s.phase === 1 ? '#4F46E5' : '#E5E7EB'}; background: ${s.phase === 1 ? 'rgba(79, 70, 229, 0.05)' : 'transparent'}; border-radius: 8px; padding: 10px;">`;
    html += `<div style="font-size: 14px; font-weight: 600; color: #4B5563; text-transform: uppercase; letter-spacing: 1px;">1. Modelação</div>`;
    html += `<div style="display: flex; align-items: center; gap: 10px; width: 100%;">`;
    html += `<div onclick="clickProbEq7AnoPart('varName', event)" style="display: flex; justify-content: center; align-items: center; width: 40px; height: 40px; border-radius: 6px; border: 2px solid ${actName ? '#4F46E5' : (s.phase>1 ? 'transparent' : '#D1D5DB')}; background: ${actName ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 24px; font-weight: bold; font-style: italic; color: #10B981; cursor: pointer; transition: all 0.2s;">${s.varName === '' ? '&nbsp;' : s.varName}</div>`;
    html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">&rarr;</div>`;
    html += `<div onclick="clickProbEq7AnoPart('varDesc', event)" style="display: flex; align-items: center; flex: 1; height: 40px; border-radius: 6px; border: 2px solid ${actDesc ? '#4F46E5' : (s.phase>1 ? 'transparent' : '#D1D5DB')}; background: ${actDesc ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 16px; font-weight: 500; color: var(--pencil-color); cursor: pointer; padding: 0 10px; transition: all 0.2s;">${s.varDesc === '' ? '&nbsp;' : s.varDesc}</div>`;
    html += `</div>`;
    
    if (s.phase === 1) html += `<div style="font-size:12px; color:#6B7280;">(Defina a incógnita. Ex: x &rarr; Idade do João. Enter para avançar)</div>`;
    html += `</div>`;

    // Fase 2 e 3: A Equação e a Resolução
    if (s.phase >= 2) {
        let actEq = s.activePart === 'baseEq' && s.phase === 2;
        
        html += `<div style="display: flex; flex-direction: column; gap: 8px; width: 100%; border: 2px solid ${(s.phase === 2 || s.phase === 3) ? '#4F46E5' : '#E5E7EB'}; background: ${(s.phase === 2 || s.phase === 3) ? 'rgba(79, 70, 229, 0.05)' : 'transparent'}; border-radius: 8px; padding: 10px;">`;
        html += `<div style="font-size: 14px; font-weight: 600; color: #4B5563; text-transform: uppercase; letter-spacing: 1px;">2. Equação e Resolução</div>`;
        html += `<div onclick="clickProbEq7AnoPart('baseEq', event)" style="display: flex; align-items: center; justify-content: center; width: 100%; min-height: 45px; border-radius: 6px; border: 2px solid ${actEq ? '#4F46E5' : (s.phase>2 ? 'transparent' : '#D1D5DB')}; background: ${actEq ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px; transition: all 0.2s; margin-bottom: 5px;">${s.baseEq === '' ? '&nbsp;' : s.baseEq}</div>`;
        
        if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280; text-align:center;">(Traduza o problema numa equação e pressione Enter para a resolver)</div>`;

        if (s.phase >= 3) {
            for (let i = 0; i < s.steps.length; i++) {
                let actStep = s.activePart === `step-${i}` && s.phase === 3;
                let stepVal = s.steps[i];
                let isCorrect = null;
                
                if (stepVal.includes('=')) {
                    let stepRoot = getLinearRoot(stepVal, s.varName);
                    if (stepRoot !== null && typeof stepRoot === 'number') isCorrect = Math.abs(stepRoot - s.expectedRoot) < 0.0001;
                    else isCorrect = false;
                }
                
                if (s.phase > 3) isCorrect = true; // Força verde na fase seguinte
    
                let colStep = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
                let borderStep = actStep ? '#4F46E5' : (s.phase > 3 ? 'transparent' : (isCorrect === null ? '#D1D5DB' : colStep));
                let bgStep = actStep ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
                
                if (s.phase > 3 && i === s.steps.length - 1) {
                    borderStep = '#10B981'; bgStep = 'rgba(16, 185, 129, 0.05)';
                }
    
                html += `<div style="display: flex; align-items: center; justify-content: center; width: 100%; margin-bottom: 5px;">`;
                html += `<div style="font-size: 18px; color: #9CA3AF; margin-right: 10px;">&rarr;</div>`;
                html += `<div onclick="clickProbEq7AnoPart('step-${i}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 200px; min-height: 40px; border-radius: 6px; border: 2px solid ${borderStep}; background: ${bgStep}; font-size: 22px; font-weight: bold; color: ${colStep}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">${stepVal === '' ? '&nbsp;' : stepVal}</div>`;
                html += `</div>`;
            }
            if (s.phase === 3) html += `<div style="font-size:12px; color:#6B7280; text-align:center;">(Resolva passo a passo até isolar a incógnita. Enter para validar)</div>`;
        }
        html += `</div>`;
    }

    // Fase 4: Resposta Contextualizada
    if (s.phase >= 4) {
        let actFinal = s.activePart === 'finalAns' && s.phase === 4;
        
        html += `<div style="display: flex; flex-direction: column; gap: 8px; width: 100%; border: 2px solid ${s.phase === 4 ? '#4F46E5' : '#10B981'}; background: ${s.phase === 4 ? 'rgba(79, 70, 229, 0.05)' : 'rgba(16, 185, 129, 0.05)'}; border-radius: 8px; padding: 10px;">`;
        html += `<div style="font-size: 14px; font-weight: 600; color: ${s.phase === 4 ? '#4F46E5' : '#10B981'}; text-transform: uppercase; letter-spacing: 1px;">3. Resposta Final</div>`;
        html += `<div onclick="clickProbEq7AnoPart('finalAns', event)" style="display: flex; align-items: center; width: 100%; min-height: 45px; border-radius: 6px; border: 2px solid ${actFinal ? '#4F46E5' : 'transparent'}; background: ${actFinal ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 18px; font-weight: 500; color: var(--pencil-color); cursor: pointer; padding: 0 10px; transition: all 0.2s;">R: ${s.finalAns === '' ? '&nbsp;' : s.finalAns}</div>`;
        
        if (s.phase === 4) html += `<div style="font-size:12px; color:#6B7280;">(Responda verbalmente à pergunta do problema. Enter para carimbar)</div>`;
        html += `</div>`;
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

// =========================================
// CLASSIFICAÇÃO DE ÂNGULOS (7º ANO)
// =========================================
window.clickClassifAngulos7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'classif-angulos-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleClassifAngulos7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '') {
            let ang = parseInt(s.baseVal, 10);
            if (ang >= 0 && ang <= 360) {
                s.phase = 2;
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
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        let val = s.baseVal;
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            // Garante que não passa de 360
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
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    } else if (s.phase === 2) {
        if (['ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            s.selectedIndex = (s.selectedIndex + 1) % s.options.length;
            s.isCorrect = null; // Reseta a cor caso tenha errado antes
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        } else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.selectedIndex = (s.selectedIndex - 1 + s.options.length) % s.options.length;
            s.isCorrect = null;
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
    }
}

function renderClassifAngulos7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 340px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Construtor de Ângulos</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        html += `<div style="font-size: 18px; font-weight: 500; color: var(--pencil-color);">Graus:</div>`;
        html += `<div onclick="clickClassifAngulos7AnoPart('baseVal', event)" style="display: flex; justify-content: center; min-width: 80px; padding: 5px; border-radius: 6px; border: 2px solid #4F46E5; background: rgba(79, 70, 229, 0.1); font-size: 35px; font-weight: bold; color: var(--pencil-color); cursor: pointer;">`;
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
        
        let rad = (ang * Math.PI) / 180;
        let endX = cx + r * Math.cos(-rad);
        let endY = cy + r * Math.sin(-rad);

        let stroke = 'currentColor'; 
        let arcR = 30;
        let arcEndX = cx + arcR * Math.cos(-rad);
        let arcEndY = cy + arcR * Math.sin(-rad);
        
        let largeArcFlag = ang > 180 ? 1 : 0;

        let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 200 200" style="overflow:visible;">`;

        // Desenhar o arco ou círculo
        if (ang === 360) {
            svg += `<circle cx="${cx}" cy="${cy}" r="${arcR}" fill="rgba(79, 70, 229, 0.2)" stroke="#4F46E5" stroke-width="2"/>`;
        } else if (ang > 0) {
            svg += `<path d="M ${cx + arcR},${cy} A ${arcR},${arcR} 0 ${largeArcFlag},0 ${arcEndX},${arcEndY} L ${cx},${cy} Z" fill="rgba(79, 70, 229, 0.2)" stroke="#4F46E5" stroke-width="2" stroke-linejoin="round"/>`;
            
            // Símbolo de ângulo reto
            if (ang === 90) {
                svg += `<rect x="${cx}" y="${cy - 20}" width="20" height="20" fill="none" stroke="#4F46E5" stroke-width="2"/>`;
                svg += `<circle cx="${cx + 10}" cy="${cy - 10}" r="2" fill="#4F46E5"/>`;
            }
        }

        // Reta Base
        svg += `<line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
        
        // Reta Móvel
        if (ang > 0 && ang < 360) {
            svg += `<line x1="${cx}" y1="${cy}" x2="${endX}" y2="${endY}" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
        }
        
        // Vértice
        svg += `<circle cx="${cx}" cy="${cy}" r="4" fill="${stroke}"/>`;
        svg += `</svg>`;
        
        html += svg;
        html += `</div>`;

        // Classificação Interativa
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 14px; font-weight: 600; color: var(--pencil-color); text-transform: uppercase;">Classificação:</div>`;

        let col = s.isCorrect === null ? 'var(--pencil-color)' : (s.isCorrect ? '#10B981' : '#EF4444');
        let border = s.isCorrect === null ? '#4F46E5' : (s.isCorrect ? '#10B981' : '#EF4444');
        let bg = s.isCorrect === null ? 'rgba(79, 70, 229, 0.1)' : (s.isCorrect ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)');

        if (s.phase === 3) { border = 'transparent'; }

        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        if (s.phase === 2) html += `<div style="font-size: 20px; color: #9CA3AF;">&larr;</div>`;

        html += `<div style="padding: 5px 25px; border-radius: 8px; border: 2px solid ${border}; background: ${bg}; font-size: 22px; font-weight: bold; color: ${col}; transition: all 0.2s;">`;
        html += s.options[s.selectedIndex];
        html += `</div>`;

        if (s.phase === 2) html += `<div style="font-size: 20px; color: #9CA3AF;">&rarr;</div>`;
        html += `</div>`;

        if (s.phase === 2) {
            if (s.isCorrect === false) {
                 html += `<div style="font-size:13px; color:#EF4444; margin-top:5px; font-weight:600;">(Incorreto! Tente novamente.)</div>`;
            } else {
                 html += `<div style="font-size:13px; color:#6B7280; margin-top:5px;">(Use as setas &larr; &rarr; para classificar e pressione Enter)</div>`;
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
// RELAÇÕES DE ÂNGULOS (7º ANO)
// =========================================
window.clickRelAngulos7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'rel-angulos-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.selectRelAngulos7Ano = function(idx) {
    if (activeCalcState && activeCalcState.operator === 'rel-angulos-7ano' && activeCalcState.phase === 1) {
        activeCalcState.relIdx = idx;
        activeCalcState.errorMsg = '';
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleRelAngulos7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '') {
            let ang = parseInt(s.baseVal, 10);
            
            // Validações lógicas (Não existe complementar > 90 nem suplementar > 180)
            if (s.relIdx === 0 && ang >= 90) {
                s.errorMsg = 'Ângulo deve ser menor que 90° para ter Complementar.';
            } else if (s.relIdx === 1 && ang >= 180) {
                s.errorMsg = 'Ângulo deve ser menor que 180° para ter Suplementar.';
            } else if (ang <= 0 || ang >= 360) {
                s.errorMsg = 'O ângulo deve estar entre 1° e 359°.';
            } else {
                s.errorMsg = '';
                s.phase = 2;
                s.activePart = 'ansVal';
                
                if (s.relIdx === 0) s.expectedAns = (90 - ang).toString();
                else if (s.relIdx === 1) s.expectedAns = (180 - ang).toString();
                else if (s.relIdx === 2) s.expectedAns = ang.toString();
            }
        } else if (s.phase === 2 && s.ansVal !== '') {
            if (s.ansVal === s.expectedAns) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        if (['ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            s.relIdx = (s.relIdx + 1) % s.relOptions.length;
            s.errorMsg = '';
        } else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.relIdx = (s.relIdx - 1 + s.relOptions.length) % s.relOptions.length;
            s.errorMsg = '';
        }
    }

    let val = s[s.activePart] || '';
    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 3) val += e.key;
        s.errorMsg = '';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
        s.errorMsg = '';
    } else return;

    s[s.activePart] = val;
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderRelAngulos7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 450px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Relações de Ângulos</div>`;
        
        // Área de Input do Ângulo Base
        html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 10px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Ângulo Base:</div>`;
        let actBase = s.activePart === 'baseVal';
        html += `<div onclick="clickRelAngulos7AnoPart('baseVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 70px; height: 45px; border-radius: 6px; border: 2px solid ${actBase ? '#4F46E5' : '#D1D5DB'}; background: ${actBase ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 5px;">${s.baseVal === '' ? '&nbsp;' : s.baseVal + '°'}</div>`;
        html += `</div>`;

        // Seletor de Relações
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
        html += `<div style="font-size: 14px; color: #6B7280; font-weight: 500;">Selecione a Relação a calcular:</div>`;
        html += `<div style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 5px;">`;

        s.relOptions.forEach((opt, idx) => {
            let isActive = idx === s.relIdx;
            let bg = isActive ? '#4F46E5' : 'transparent';
            let col = isActive ? 'white' : 'var(--pencil-color)';
            let border = isActive ? '#4F46E5' : '#D1D5DB';
            html += `<div onclick="selectRelAngulos7Ano(${idx})" style="padding: 6px 12px; border: 2px solid ${border}; border-radius: 8px; background: ${bg}; color: ${col}; font-weight: 600; font-size: 13px; cursor: pointer; transition: all 0.2s;">${opt}</div>`;
        });
        html += `</div>`;

        if (s.errorMsg !== '') {
            html += `<div style="font-size:13px; color:#EF4444; font-weight: 600; margin-top:10px; text-align:center;">${s.errorMsg}</div>`;
        } else {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Use as setas para escolher e prima Enter para avançar)</div>`;
        }

    } else {
        let angBase = parseInt(s.baseVal, 10);
        let relType = s.relOptions[s.relIdx].split(' ')[0]; // 'Complementar', 'Suplementar', 'O.P.V.'
        
        if (s.phase === 3) {
            html += `<div style="font-weight:600; color:#10B981; font-size:20px;">Ângulos Relacionados</div>`;
        } else {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Qual é o ângulo ${relType}?</div>`;
        }

        // ----------------------------------------------------
        // DESENHO GEOMÉTRICO DINÂMICO (SVG)
        // ----------------------------------------------------
        html += `<div style="margin: 15px 0; padding: 20px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; display: flex; justify-content: center; align-items: center;">`;

        let svgW = 280, svgH = 160;
        let cx = 140, cy = 120, r = 100;
        let stroke = 'var(--pencil-color)';
        
        let radBase = (angBase * Math.PI) / 180;
        let endX = cx + r * Math.cos(-radBase);
        let endY = cy + r * Math.sin(-radBase);

        // Define a cor de destaque da resposta
        let ansCol = s.phase === 3 ? '#10B981' : (s.ansVal !== '' && s.ansVal === s.expectedAns ? '#10B981' : '#EF4444');
        if (s.ansVal === '') ansCol = '#4F46E5';

        let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 280 160" style="overflow:visible;">`;

        if (s.relIdx === 0) { // COMPLEMENTAR (Soma 90)
            // Ângulo Reto Base
            svg += `<line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
            svg += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r}" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
            svg += `<rect x="${cx}" y="${cy - 20}" width="20" height="20" fill="none" stroke="#E5E7EB" stroke-width="1.5"/>`; // Símbolo 90º fraco
            
            // Reta Intermédia
            svg += `<line x1="${cx}" y1="${cy}" x2="${endX}" y2="${endY}" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
            
            // Arco 1 (Base)
            let arcR1 = 40;
            let a1X = cx + arcR1 * Math.cos(-radBase);
            let a1Y = cy + arcR1 * Math.sin(-radBase);
            svg += `<path d="M ${cx + arcR1},${cy} A ${arcR1},${arcR1} 0 0,0 ${a1X},${a1Y}" fill="rgba(79, 70, 229, 0.15)" stroke="${stroke}" stroke-width="2"/>`;
            svg += `<text x="${cx + arcR1 + 15}" y="${cy - 10}" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14">${angBase}°</text>`;
            
            // Arco 2 (Complementar/Resposta)
            if (s.phase === 3 || s.ansVal !== '') {
                let arcR2 = 50;
                let a2X = cx + arcR2 * Math.cos(-Math.PI/2);
                let a2Y = cy + arcR2 * Math.sin(-Math.PI/2);
                let a2StartX = cx + arcR2 * Math.cos(-radBase);
                let a2StartY = cy + arcR2 * Math.sin(-radBase);
                
                svg += `<path d="M ${a2StartX},${a2StartY} A ${arcR2},${arcR2} 0 0,0 ${a2X},${a2Y}" fill="rgba(16, 185, 129, 0.15)" stroke="${ansCol}" stroke-width="2"/>`;
                let displayAns = s.phase === 3 ? s.expectedAns : s.ansVal;
                svg += `<text x="${cx + 15}" y="${cy - arcR2 - 10}" fill="${ansCol}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14">${displayAns}°</text>`;
            }
        } 
        else if (s.relIdx === 1) { // SUPLEMENTAR (Soma 180)
            cx = 140; cy = 130; r = 110;
            // Reta 180º (Eixo X inteiro)
            svg += `<line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
            
            // Reta Intermédia
            endX = cx + r * Math.cos(-radBase);
            endY = cy + r * Math.sin(-radBase);
            svg += `<line x1="${cx}" y1="${cy}" x2="${endX}" y2="${endY}" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
            
            // Arco 1 (Base - sempre começa na direita)
            let arcR1 = 40;
            let a1X = cx + arcR1 * Math.cos(-radBase);
            let a1Y = cy + arcR1 * Math.sin(-radBase);
            let largeArc1 = angBase > 180 ? 1 : 0;
            svg += `<path d="M ${cx + arcR1},${cy} A ${arcR1},${arcR1} 0 ${largeArc1},0 ${a1X},${a1Y}" fill="rgba(79, 70, 229, 0.15)" stroke="${stroke}" stroke-width="2"/>`;
            svg += `<text x="${cx + arcR1 + 10}" y="${cy - 10}" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14">${angBase}°</text>`;
            
            // Arco 2 (Suplementar/Resposta - Completa os 180 para a esquerda)
            if (s.phase === 3 || s.ansVal !== '') {
                let arcR2 = 50;
                let a2X = cx - arcR2; // 180 graus
                let a2Y = cy;
                let a2StartX = cx + arcR2 * Math.cos(-radBase);
                let a2StartY = cy + arcR2 * Math.sin(-radBase);
                
                svg += `<path d="M ${a2StartX},${a2StartY} A ${arcR2},${arcR2} 0 0,0 ${a2X},${a2Y}" fill="rgba(16, 185, 129, 0.15)" stroke="${ansCol}" stroke-width="2"/>`;
                let displayAns = s.phase === 3 ? s.expectedAns : s.ansVal;
                
                // Posição ajustada do texto resposta
                let txtRad = radBase + ((Math.PI - radBase) / 2);
                let txtX = cx + (arcR2 + 20) * Math.cos(-txtRad);
                let txtY = cy + (arcR2 + 20) * Math.sin(-txtRad);
                svg += `<text x="${txtX}" y="${txtY}" fill="${ansCol}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14" text-anchor="middle" dominant-baseline="middle">${displayAns}°</text>`;
            }
        } 
        else if (s.relIdx === 2) { // O.P.V. (Iguais)
            cx = 140; cy = 80; r = 100;
            
            let baseInRad = radBase;
            // Limita visual para evitar distorção de SVG, garantindo precisão matemática até 179 graus
            if (angBase > 179) baseInRad = 45 * Math.PI / 180; 
            
            // Adiciona rotação fixa ao grupo para a cruz não ficar estática nos eixos H/V, tornando o desenho mais orgânico
            svg += `<g transform="rotate(-15, ${cx}, ${cy})">`;
            
            // Reta 1 (Base geometricamente perfeita)
            svg += `<line x1="${cx - (r - 20)}" y1="${cy}" x2="${cx + (r - 20)}" y2="${cy}" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
            
            // Reta 2 (Cruza respeitando trigonometria exata do ângulo do aluno)
            let l2X1 = cx - (r - 20) * Math.cos(baseInRad);
            let l2Y1 = cy + (r - 20) * Math.sin(baseInRad); // Eixo Y inverte em SVG
            let l2X2 = cx + (r - 20) * Math.cos(baseInRad);
            let l2Y2 = cy - (r - 20) * Math.sin(baseInRad); 
            
            svg += `<line x1="${l2X1}" y1="${l2Y1}" x2="${l2X2}" y2="${l2Y2}" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
            
            let arcR = 30;
            
            // Arco 1 (Base - Lado Direito)
            let endArc1X = cx + arcR * Math.cos(baseInRad);
            let endArc1Y = cy - arcR * Math.sin(baseInRad);
            svg += `<path d="M ${cx + arcR},${cy} A ${arcR},${arcR} 0 0,0 ${endArc1X},${endArc1Y}" fill="rgba(79, 70, 229, 0.15)" stroke="${stroke}" stroke-width="2"/>`;
            
            // Texto posicionado matematicamente a meio do ângulo
            let midRad1 = baseInRad / 2;
            let txt1X = cx + (arcR + 18) * Math.cos(midRad1);
            let txt1Y = cy - (arcR + 18) * Math.sin(midRad1);
            svg += `<text x="${txt1X}" y="${txt1Y}" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14" text-anchor="middle" dominant-baseline="middle">${angBase}°</text>`;
            
            // Arco 2 (OPV - Lado Esquerdo)
            if (s.phase === 3 || s.ansVal !== '') {
                let displayAns = s.phase === 3 ? s.expectedAns : s.ansVal;
                
                let startArc2X = cx - arcR;
                let startArc2Y = cy;
                let endArc2X = cx - arcR * Math.cos(baseInRad);
                let endArc2Y = cy + arcR * Math.sin(baseInRad);
                
                svg += `<path d="M ${startArc2X},${startArc2Y} A ${arcR},${arcR} 0 0,0 ${endArc2X},${endArc2Y}" fill="rgba(16, 185, 129, 0.15)" stroke="${ansCol}" stroke-width="2"/>`;
                
                let midRad2 = Math.PI + (baseInRad / 2);
                let txt2X = cx + (arcR + 18) * Math.cos(midRad2);
                let txt2Y = cy - (arcR + 18) * Math.sin(midRad2);
                svg += `<text x="${txt2X}" y="${txt2Y}" fill="${ansCol}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14" text-anchor="middle" dominant-baseline="middle">${displayAns}°</text>`;
            }
            
            svg += `</g>`; // Fecha o grupo da rotação
        }
        
        svg += `<circle cx="${cx}" cy="${cy}" r="3.5" fill="${stroke}"/>`;
        svg += `</svg>`;
        html += svg;
        html += `</div>`;

        // ----------------------------------------------------
        // ÁREA DE RESPOSTA
        // ----------------------------------------------------
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px;">`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #4B5563; text-transform: uppercase;">Ângulo ${relType}:</div>`;

        let isAnsCorr = s.ansVal !== '' ? s.ansVal === s.expectedAns : null;
        if (s.phase === 3) isAnsCorr = true;

        let colAns = isAnsCorr === null ? 'var(--pencil-color)' : (isAnsCorr ? '#10B981' : '#EF4444');
        let borderAns = s.activePart === 'ansVal' ? '#4F46E5' : (isAnsCorr === null ? '#D1D5DB' : colAns);
        let bgAns = s.activePart === 'ansVal' ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 3) borderAns = 'transparent';

        html += `<div onclick="clickRelAngulos7AnoPart('ansVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 40px; border-radius: 6px; border: 2px solid ${borderAns}; background: ${bgAns}; font-size: 24px; font-weight: bold; color: ${colAns}; cursor: pointer; padding: 0 5px; transition: all 0.2s;">`;
        html += s.ansVal === '' ? '&nbsp;' : s.ansVal + '°';
        html += `</div>`;
        html += `</div>`;
        
        // Equação auxiliar explicativa (mostra no final)
        if (s.phase === 3) {
            let eqText = '';
            if (s.relIdx === 0) eqText = `Pois ${s.baseVal}° + ${s.expectedAns}° = 90°`;
            else if (s.relIdx === 1) eqText = `Pois ${s.baseVal}° + ${s.expectedAns}° = 180°`;
            else if (s.relIdx === 2) eqText = `Pois são Opostos pelo Vértice.`;
            html += `<div style="font-size:13px; color:#10B981; font-weight:600; margin-top:5px;">${eqText}</div>`;
        }

        if (s.phase === 2) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Calcule e digite o valor. Pressione Enter para validar)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Carimbado com sucesso no quadro!)</div>`;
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
// RETAS PARALELAS CORTADAS POR TRANSVERSAL (7º ANO)
// =========================================
window.clickTransversais7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'transversais-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.selectTransversais7Ano = function(idx) {
    if (activeCalcState && activeCalcState.operator === 'transversais-7ano' && activeCalcState.phase === 1) {
        activeCalcState.relIdx = idx;
        activeCalcState.errorMsg = '';
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleTransversais7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseVal !== '') {
            let ang = parseInt(s.baseVal, 10);
            
            // Validações lógicas (ângulos válidos entre retas)
            if (ang <= 0 || ang >= 180) {
                s.errorMsg = 'Insira um ângulo válido entre 1° e 179°.';
            } else {
                s.errorMsg = '';
                s.phase = 2;
                s.activePart = 'ansVal';
                
                // 0: Correspondentes (Iguais)
                // 1: Alternos Internos (Iguais)
                // 2: Alternos Externos (Iguais)
                // 3: Colaterais Internos (Suplementares)
                // 4: Colaterais Externos (Suplementares)
                if (s.relIdx <= 2) {
                    s.expectedAns = ang.toString();
                } else {
                    s.expectedAns = (180 - ang).toString();
                }
            }
        } else if (s.phase === 2 && s.ansVal !== '') {
            if (s.ansVal === s.expectedAns) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.phase === 1) {
        if (['ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            s.relIdx = (s.relIdx + 1) % s.relOptions.length;
            s.errorMsg = '';
        } else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.relIdx = (s.relIdx - 1 + s.relOptions.length) % s.relOptions.length;
            s.errorMsg = '';
        }
    }

    let val = s[s.activePart] || '';
    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 3) val += e.key;
        s.errorMsg = '';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
        s.errorMsg = '';
    } else return;

    s[s.activePart] = val;
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderTransversais7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 480px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Retas Paralelas e Transversal</div>`;
        
        // Input do Ângulo Base
        html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 10px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Ângulo Base:</div>`;
        let actBase = s.activePart === 'baseVal';
        html += `<div onclick="clickTransversais7AnoPart('baseVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 70px; height: 45px; border-radius: 6px; border: 2px solid ${actBase ? '#4F46E5' : '#D1D5DB'}; background: ${actBase ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 5px;">${s.baseVal === '' ? '&nbsp;' : s.baseVal + '°'}</div>`;
        html += `</div>`;

        // Seletor de Relações
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
        html += `<div style="font-size: 14px; color: #6B7280; font-weight: 500;">Selecione a Relação a calcular:</div>`;
        html += `<div style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 5px;">`;

        s.relOptions.forEach((opt, idx) => {
            let isActive = idx === s.relIdx;
            let bg = isActive ? '#4F46E5' : 'transparent';
            let col = isActive ? 'white' : 'var(--pencil-color)';
            let border = isActive ? '#4F46E5' : '#D1D5DB';
            html += `<div onclick="selectTransversais7Ano(${idx})" style="padding: 6px 12px; border: 2px solid ${border}; border-radius: 8px; background: ${bg}; color: ${col}; font-weight: 600; font-size: 13px; cursor: pointer; transition: all 0.2s;">${opt}</div>`;
        });
        html += `</div>`;

        if (s.errorMsg !== '') {
            html += `<div style="font-size:13px; color:#EF4444; font-weight: 600; margin-top:10px; text-align:center;">${s.errorMsg}</div>`;
        } else {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Use as setas para escolher e prima Enter para avançar)</div>`;
        }

    } else {
        let angBase = parseInt(s.baseVal, 10);
        let relType = s.relOptions[s.relIdx];
        
        if (s.phase === 3) {
            html += `<div style="font-weight:600; color:#10B981; font-size:20px;">Ângulos ${relType}</div>`;
        } else {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Qual é o ângulo alvo?</div>`;
        }

        // ----------------------------------------------------
        // DESENHO GEOMÉTRICO (Trigonometria Exata em SVG)
        // ----------------------------------------------------
        html += `<div style="margin: 15px 0; padding: 20px 10px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; display: flex; justify-content: center; align-items: center;">`;

        let svgW = 320, svgH = 200;
        let stroke = 'var(--pencil-color)';
        let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 320 200" style="overflow:visible;">`;

        // Retas Paralelas (r e s)
        svg += `<line x1="30" y1="60" x2="290" y2="60" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
        svg += `<line x1="30" y1="140" x2="290" y2="140" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
        svg += `<text x="20" y="65" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-style="italic" font-size="14">r</text>`;
        svg += `<text x="20" y="145" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-style="italic" font-size="14">s</text>`;
        svg += `<text x="10" y="105" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14">r // s</text>`;

        // Definição da inclinação trigonométrica
        // Para que o visual bata certo com a posição pedagógica, determinamos qual posição geométrica vai receber o ângulo base
        let theta;
        // Definição da inclinação trigonométrica e mapeamento rigoroso dos quadrantes
        // Definição da inclinação trigonométrica e mapeamento rigoroso dos quadrantes
        let baseQuad, targetQuad;
        
        // 0: Correspondentes, 1: Alternos Internos, 2: Alternos Externos, 3: Colaterais Internos, 4: Colaterais Externos
        if (s.relIdx === 0) { 
            baseQuad = 'TR'; targetQuad = 'TR';
        } else if (s.relIdx === 1) { 
            baseQuad = 'BL'; targetQuad = 'TR';
        } else if (s.relIdx === 2) { 
            baseQuad = 'TR'; targetQuad = 'BL';
        } else if (s.relIdx === 3) { 
            baseQuad = 'BL'; targetQuad = 'TL';
        } else if (s.relIdx === 4) { 
            baseQuad = 'TR'; targetQuad = 'BR';
        }
        
        let radBase = (angBase * Math.PI) / 180;
        
        // Prevenir infinito visual no tan(90)
        let tanTheta = Math.tan(radBase);
        let offsetX = (Math.abs(angBase - 90) < 0.1) ? 0 : 40 / tanTheta;
        
        // Intersecção 1 (Topo) e Intersecção 2 (Fundo)
        let cx1 = 160 + offsetX; 
        let cx2 = 160 - offsetX; 

        // Reta Transversal (t)
        let tLen = 140; // Ligeiramente aumentada para cruzar com mais folga
        let tStartX = 160 - tLen * Math.cos(-radBase);
        let tStartY = 100 - tLen * Math.sin(-radBase);
        let tEndX = 160 + tLen * Math.cos(-radBase);
        let tEndY = 100 + tLen * Math.sin(-radBase);
        svg += `<line x1="${tStartX}" y1="${tStartY}" x2="${tEndX}" y2="${tEndY}" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
        svg += `<text x="${tEndX + 10}" y="${tEndY - 10}" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-style="italic" font-size="14">t</text>`;

        const drawAngleArc = (cx, cy, quad, color, textValue) => {
            let startDeg, endDeg, textDeg;
            
            // Lógica rigorosa de 360º positivos para evitar SVG Glitches
            if (quad === 'TR') { 
                startDeg = 360; endDeg = 360 - angBase; textDeg = 360 - (angBase / 2); 
            }
            else if (quad === 'TL') { 
                startDeg = 360 - angBase; endDeg = 180; textDeg = 180 + ((180 - angBase) / 2); 
            }
            else if (quad === 'BL') { 
                startDeg = 180; endDeg = 180 - angBase; textDeg = 180 - (angBase / 2); 
            }
            else if (quad === 'BR') { 
                startDeg = 180 - angBase; endDeg = 0; textDeg = (180 - angBase) / 2; 
            }

            let startRad = startDeg * Math.PI / 180;
            let endRad = endDeg * Math.PI / 180;
            let textRad = textDeg * Math.PI / 180;

            let arcR = 30;
            let startX = cx + arcR * Math.cos(startRad);
            let startY = cy + arcR * Math.sin(startRad);
            let endX = cx + arcR * Math.cos(endRad);
            let endY = cy + arcR * Math.sin(endRad);

            // A flag "0 0 0" formatada com espaços garante o arco menor no sentido correto sem erros de parsing
            let path = `<path d="M ${startX},${startY} A ${arcR} ${arcR} 0 0 0 ${endX},${endY}" fill="${color}26" stroke="${color}" stroke-width="2"/>`;

            let txtR = arcR + 18;
            let txtX = cx + txtR * Math.cos(textRad);
            let txtY = cy + txtR * Math.sin(textRad);
            
            // Símbolo 90º perfeito
            if (parseInt(textValue, 10) === 90) {
                let sR = 18;
                let sX = cx + sR * Math.cos(textRad);
                let sY = cy + sR * Math.sin(textRad);
                path = `<path d="M ${startX},${startY} A ${arcR} ${arcR} 0 0 0 ${endX},${endY}" fill="${color}1A" stroke="${color}" stroke-width="2"/><circle cx="${sX}" cy="${sY}" r="2.5" fill="${color}"/>`;
            }

            let textSVG = `<text x="${txtX}" y="${txtY}" fill="${color}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14" text-anchor="middle" dominant-baseline="middle">${textValue}</text>`;
            return path + textSVG;
        };

        // Desenhar Ângulo Base
        svg += drawAngleArc(cx1, 60, baseQuad, stroke, s.baseVal + '°');

        // Desenhar Ângulo Alvo
        let ansCol = s.phase === 3 ? '#10B981' : (s.ansVal !== '' && s.ansVal === s.expectedAns ? '#10B981' : '#EF4444');
        if (s.ansVal === '') ansCol = '#4F46E5';
        
        if (s.phase === 3 || s.ansVal !== '') {
            let displayAns = s.phase === 3 ? s.expectedAns : s.ansVal;
            svg += drawAngleArc(cx2, 140, targetQuad, ansCol, displayAns + '°');
        }

        // Intersecções
        svg += `<circle cx="${cx1}" cy="60" r="3.5" fill="${stroke}"/>`;
        svg += `<circle cx="${cx2}" cy="140" r="3.5" fill="${stroke}"/>`;

        svg += `</svg>`;
        html += svg;
        html += `</div>`;

        // ----------------------------------------------------
        // ÁREA DE RESPOSTA
        // ----------------------------------------------------
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px;">`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #4B5563; text-transform: uppercase;">Ângulo Alvo:</div>`;

        let isAnsCorr = s.ansVal !== '' ? s.ansVal === s.expectedAns : null;
        if (s.phase === 3) isAnsCorr = true;

        let colAns = isAnsCorr === null ? 'var(--pencil-color)' : (isAnsCorr ? '#10B981' : '#EF4444');
        let borderAns = s.activePart === 'ansVal' ? '#4F46E5' : (isAnsCorr === null ? '#D1D5DB' : colAns);
        let bgAns = s.activePart === 'ansVal' ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 3) borderAns = 'transparent';

        html += `<div onclick="clickTransversais7AnoPart('ansVal', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 40px; border-radius: 6px; border: 2px solid ${borderAns}; background: ${bgAns}; font-size: 24px; font-weight: bold; color: ${colAns}; cursor: pointer; padding: 0 5px; transition: all 0.2s;">`;
        html += s.ansVal === '' ? '&nbsp;' : s.ansVal + '°';
        html += `</div>`;
        html += `</div>`;
        
        if (s.phase === 3) {
            let eqText = s.relIdx <= 2 ? `São congruentes (têm a mesma medida).` : `São suplementares (${s.baseVal}° + ${s.expectedAns}° = 180°).`;
            html += `<div style="font-size:13px; color:#10B981; font-weight:600; margin-top:5px;">${eqText}</div>`;
        } else {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:10px; text-align:center;">(Calcule o valor do ângulo. Pressione Enter para validar)</div>`;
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
// PROPRIEDADES DOS TRIÂNGULOS (7º ANO)
// =========================================
window.clickTriangulos7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'triangulos-7ano') {
        event.stopPropagation();
        const s = activeCalcState;
        if (s.phase === 1 && part.startsWith('menu_')) {
            s.activePart = part;
        } else {
            s.activePart = part;
        }
        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleTriangulos7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.mode === 'menu') {
            s.mode = s.activePart === 'menu_existencia' ? 'existencia' : 'angulos';
            s.phase = 2;
            s.activePart = s.mode === 'existencia' ? 'sideA' : 'angA';
        }
        else if (s.mode === 'existencia') {
            if (s.phase === 2 && s.sideA !== '' && s.sideB !== '' && s.sideC !== '') {
                let a = parseFloat(s.sideA.replace(',', '.'));
                let b = parseFloat(s.sideB.replace(',', '.'));
                let c = parseFloat(s.sideC.replace(',', '.'));
                
                // Desigualdade Triangular
                s.canExist = (a + b > c) && (a + c > b) && (b + c > a);
                s.phase = 3;
                s.activePart = 'userExistAns';
            } else if (s.phase === 3 && s.userExistAns !== '') {
                let exp = s.canExist ? 'S' : 'N';
                if (s.userExistAns === exp) {
                    s.phase = 4;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        }
        else if (s.mode === 'angulos') {
            if (s.phase === 2 && s.angA !== '' && s.angB !== '') {
                let a = parseInt(s.angA, 10);
                let b = parseInt(s.angB, 10);
                if (a > 0 && b > 0 && (a + b) < 180) {
                    s.expectedAngC = (180 - (a + b)).toString();
                    s.phase = 3;
                    s.activePart = 'angCAns';
                }
            } else if (s.phase === 3 && s.angCAns !== '') {
                if (s.angCAns === s.expectedAngC) {
                    s.phase = 4;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.mode === 'menu') fields = ['menu_existencia', 'menu_angulos'];
        else if (s.mode === 'existencia' && s.phase === 2) fields = ['sideA', 'sideB', 'sideC'];
        else if (s.mode === 'angulos' && s.phase === 2) fields = ['angA', 'angB'];

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;

    if (s.activePart === 'userExistAns') {
        if (['s', 'S', 'n', 'N'].includes(e.key)) {
            e.preventDefault();
            s.userExistAns = e.key.toUpperCase();
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s.userExistAns = '';
        }
    } else {
        let val = s[s.activePart] || '';
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 4) s[s.activePart] += e.key;
        } else if ((e.key === ',' || e.key === '.') && s.mode === 'existencia' && !val.includes(',')) {
            e.preventDefault();
            s[s.activePart] += ',';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s[s.activePart] = val.slice(0, -1);
        }
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderTriangulos7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 460px;">`;

    const getBox = (part, val, isCorrect = null, label = null, minW = '50px') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase === 4) border = 'transparent';

        let labelHtml = label ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; margin-bottom: 2px;">${label}</div>` : '';

        return `<div style="display: flex; flex-direction: column; align-items: center;">
            ${labelHtml}
            <div onclick="clickTriangulos7AnoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; align-items: center; min-width: ${minW}; height: 40px; padding: 0 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 22px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.mode === 'menu') {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Estudo dos Triângulos</div>`;
        html += `<div style="display: flex; gap: 20px; margin-top: 10px;">`;

        let actEx = s.activePart === 'menu_existencia';
        html += `<div onclick="clickTriangulos7AnoPart('menu_existencia', event)" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 170px; height: 110px; border-radius: 8px; border: 2px solid ${actEx ? '#4F46E5' : '#D1D5DB'}; background: ${actEx ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; cursor: pointer; transition: all 0.2s; text-align: center; padding: 10px;">
            <div style="font-size: 26px; color: var(--pencil-color);"><i class="fas fa-ruler-combined"></i></div>
            <div style="font-size: 13px; font-weight: 600; color: var(--pencil-color); margin-top: 6px;">Condição de Existência (Lados)</div>
        </div>`;

        let actAng = s.activePart === 'menu_angulos';
        html += `<div onclick="clickTriangulos7AnoPart('menu_angulos', event)" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 170px; height: 110px; border-radius: 8px; border: 2px solid ${actAng ? '#4F46E5' : '#D1D5DB'}; background: ${actAng ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; cursor: pointer; transition: all 0.2s; text-align: center; padding: 10px;">
            <div style="font-size: 26px; color: var(--pencil-color);"><i class="fas fa-drafting-compass"></i></div>
            <div style="font-size: 13px; font-weight: 600; color: var(--pencil-color); margin-top: 6px;">Soma dos Ângulos Internos (180°)</div>
        </div>`;

        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Use as setas para escolher e prima Enter)</div>`;
    }
    else if (s.mode === 'existencia') {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Condição de Existência</div>`;

        if (s.phase === 2) {
            html += `<div style="display: flex; align-items: center; gap: 15px; margin-top: 10px;">`;
            html += getBox('sideA', s.sideA, null, 'Lado a');
            html += getBox('sideB', s.sideB, null, 'Lado b');
            html += getBox('sideC', s.sideC, null, 'Lado c');
            html += `</div>`;
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align: center;">(Insira os 3 segmentos e prima Enter para testar)</div>`;
        } else {
            let a = parseFloat(s.sideA.replace(',', '.'));
            let b = parseFloat(s.sideB.replace(',', '.'));
            let c = parseFloat(s.sideC.replace(',', '.'));

            let expAns = s.canExist ? 'S' : 'N';
            let isAnsCorr = s.userExistAns !== '' ? s.userExistAns === expAns : null;
            if (s.phase === 4) isAnsCorr = true;

            // Desenho SVG Geométrico Real
            html += `<div style="margin: 10px 0; padding: 15px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; display: flex; justify-content: center; align-items: center;">`;

            let svgW = 280, svgH = 150;
            let stroke = 'var(--pencil-color)';
            let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 280 150" style="overflow:visible;">`;

            if (s.canExist) {
                // Cálculo de coordenadas com Lei dos Cossenos para o triângulo fechar
                let cosA = (b*b + c*c - a*a) / (2 * b * c);
                let angleA = Math.acos(Math.max(-1, Math.min(1, cosA)));

                let scale = 140 / Math.max(a, b, c);
                let x1 = 40, y1 = 120;
                let x2 = x1 + c * scale, y2 = 120;
                let x3 = x1 + b * scale * Math.cos(angleA);
                let y3 = y1 - b * scale * Math.sin(angleA);

                svg += `<polygon points="${x1},${y1} ${x2},${y2} ${x3},${y3}" fill="rgba(16, 185, 129, 0.15)" stroke="#10B981" stroke-width="2.5" stroke-linejoin="round"/>`;
                svg += `<text x="${(x1 + x2)/2}" y="${y1 + 18}" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="600" font-size="12" text-anchor="middle">c = ${s.sideC}</text>`;
                svg += `<text x="${(x1 + x3)/2 - 12}" y="${(y1 + y3)/2}" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="600" font-size="12" text-anchor="middle">b = ${s.sideB}</text>`;
                svg += `<text x="${(x2 + x3)/2 + 12}" y="${(y2 + y3)/2}" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="600" font-size="12" text-anchor="middle">a = ${s.sideA}</text>`;
            } else {
                // Ilustração de segmentos que NÃO fecham
                let maxSide = Math.max(a, b, c);
                let scale = 160 / (a + b + c);

                svg += `<line x1="40" y1="120" x2="${40 + maxSide * scale * 1.5}" y2="120" stroke="#EF4444" stroke-width="3" stroke-linecap="round"/>`;
                svg += `<line x1="40" y1="120" x2="${40 + (a === maxSide ? b : a) * scale * 1.2}" y2="90" stroke="#EF4444" stroke-width="2.5" stroke-dasharray="4,3"/>`;
                svg += `<line x1="${40 + maxSide * scale * 1.5}" y1="120" x2="${40 + maxSide * scale * 1.5 - (c === maxSide ? b : c) * scale * 1.2}" y2="90" stroke="#EF4444" stroke-width="2.5" stroke-dasharray="4,3"/>`;
                svg += `<text x="140" y="70" fill="#EF4444" font-family="'Poppins', sans-serif" font-weight="bold" font-size="13" text-anchor="middle">Os segmentos não se cruzam!</text>`;
            }

            svg += `</svg>`;
            html += svg;
            html += `</div>`;

            // Verificação da Regra
            html += `<div style="display: flex; align-items: center; gap: 15px;">`;
            html += `<div style="font-size: 16px; font-weight: 500; color: #4B5563;">É possível formar o triângulo? (S / N):</div>`;
            html += getBox('userExistAns', s.userExistAns, isAnsCorr, null, '45px');
            html += `</div>`;

            if (s.phase === 3) {
                html += `<div style="font-size:12px; color:#6B7280; text-align: center;">(Cada lado tem de ser menor que a soma dos outros dois. Prima Enter)</div>`;
            } else if (s.phase === 4) {
                let msg = s.canExist ? `Triângulo válido! Cumpre a desigualdade triangular.` : `Não existe triângulo! O maior lado é maior ou igual à soma dos outros.`;
                let col = s.canExist ? `#10B981` : `#EF4444`;
                html += `<div style="font-size:13px; color:${col}; font-weight:600; text-align: center;">${msg}</div>`;
            }
        }
    }
    else if (s.mode === 'angulos') {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Soma dos Ângulos Internos</div>`;

        if (s.phase === 2) {
            html += `<div style="display: flex; align-items: center; gap: 15px; margin-top: 10px;">`;
            html += getBox('angA', s.angA, null, 'Ângulo Â');
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">+</div>`;
            html += getBox('angB', s.angB, null, 'Ângulo B̂');
            html += `</div>`;
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align: center;">(Insira 2 ângulos cuja soma seja menor que 180°. Prima Enter)</div>`;
        } else {
            let a = parseInt(s.angA, 10);
            let b = parseInt(s.angB, 10);
            let c = parseInt(s.expectedAngC, 10);

            let isCCorr = s.angCAns !== '' ? s.angCAns === s.expectedAngC : null;
            if (s.phase === 4) isCCorr = true;

            // Triângulo SVG com Arcos e Posicionamento Vetorial Interno
            html += `<div style="margin: 10px 0; padding: 15px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; display: flex; justify-content: center; align-items: center;">`;

            let svgW = 280, svgH = 170;
            let stroke = 'var(--pencil-color)';
            let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 280 170" style="overflow:visible;">`;

            let pA = { x: 40, y: 140 };
            let pB = { x: 240, y: 140 };
            
            // Ponto superior calculado pela intersecção dos ângulos Â e B̂
            let radA = (a * Math.PI) / 180;
            let radB = (b * Math.PI) / 180;
            let radC = (c * Math.PI) / 180;
            let cDist = 200; // Base AB
            let bDist = (cDist * Math.sin(radB)) / Math.sin(Math.PI - radA - radB);
            let pC = {
                x: pA.x + bDist * Math.cos(radA),
                y: pA.y - bDist * Math.sin(radA)
            };

            // Baricentro/Centroide para guiar os textos sempre para o interior
            let cent = {
                x: (pA.x + pB.x + pC.x) / 3,
                y: (pA.y + pB.y + pC.y) / 3
            };

            // Função para empurrar o texto na direção do centro
            const getInnerPos = (p, dist) => {
                let dx = cent.x - p.x;
                let dy = cent.y - p.y;
                let len = Math.sqrt(dx * dx + dy * dy);
                return {
                    x: p.x + (dx / len) * dist,
                    y: p.y + (dy / len) * dist
                };
            };

            let posA = getInnerPos(pA, 28);
            let posB = getInnerPos(pB, 28);
            let posC = getInnerPos(pC, 30);

            svg += `<polygon points="${pA.x},${pA.y} ${pB.x},${pB.y} ${pC.x},${pC.y}" fill="rgba(79, 70, 229, 0.08)" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`;

            // Arcos suaves nos 3 vértices
            let arcR = 18;
            svg += `<path d="M ${pA.x + arcR},${pA.y} A ${arcR} ${arcR} 0 0 0 ${pA.x + arcR * Math.cos(-radA)},${pA.y + arcR * Math.sin(-radA)}" fill="rgba(0,0,0,0.04)" stroke="${stroke}" stroke-width="1.5"/>`;
            svg += `<path d="M ${pB.x - arcR * Math.cos(-radB)},${pB.y + arcR * Math.sin(-radB)} A ${arcR} ${arcR} 0 0 0 ${pB.x - arcR},${pB.y}" fill="rgba(0,0,0,0.04)" stroke="${stroke}" stroke-width="1.5"/>`;

            let colC = s.phase === 4 ? '#10B981' : (isCCorr ? '#10B981' : '#4F46E5');
            let dispC = s.phase === 4 ? `${c}°` : (s.angCAns === '' ? '?' : `${s.angCAns}°`);

            // Rótulos posicionados dinamicamente em direção ao centroide
            svg += `<text x="${posA.x}" y="${posA.y}" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="12" text-anchor="middle" dominant-baseline="middle">${a}°</text>`;
            svg += `<text x="${posB.x}" y="${posB.y}" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="12" text-anchor="middle" dominant-baseline="middle">${b}°</text>`;
            svg += `<text x="${posC.x}" y="${posC.y}" fill="${colC}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="13" text-anchor="middle" dominant-baseline="middle">${dispC}</text>`;

            svg += `</svg>`;
            html += svg;
            html += `</div>`;

            // Equação Matemática da Soma dos Ângulos
            html += `<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: center;">`;
            html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">${a}° + ${b}° + </div>`;
            html += getBox('angCAns', s.angCAns, isCCorr, 'Ângulo Ĉ', '55px');
            html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);"> = 180°</div>`;
            html += `</div>`;

            if (s.phase === 3) {
                html += `<div style="font-size:12px; color:#6B7280; margin-top:5px; text-align: center;">(Calcule o ângulo restante para perfazer 180°. Prima Enter)</div>`;
            } else if (s.phase === 4) {
                html += `<div style="font-size:13px; color:#10B981; font-weight:600; margin-top:5px; text-align: center;">Correto! A soma dos ângulos internos é sempre 180°.</div>`;
            }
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
// ÂNGULOS DE POLÍGONOS REGULARES (7º ANO)
// =========================================
window.clickPoligonosReg7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'poligonos-reg-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handlePoligonosReg7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.sidesN !== '') {
            let n = parseInt(s.sidesN, 10);
            if (n >= 3 && n <= 12) {
                s.polyName = s.polyNames[n - 3];
                let si = (n - 2) * 180;
                let ai = si / n;
                let ae = 360 / n;

                s.expectedSi = si.toString();
                s.expectedAi = (Math.round(ai * 100) / 100).toString().replace('.', ',');
                s.expectedAe = (Math.round(ae * 100) / 100).toString().replace('.', ',');

                s.phase = 2;
                s.activePart = 'ansSi';
            }
        } else if (s.phase === 2) {
            let siOk = s.ansSi.trim() === s.expectedSi;
            let aiOk = s.ansAi.trim().replace('.', ',') === s.expectedAi;
            let aeOk = s.ansAe.trim().replace('.', ',') === s.expectedAe;

            if (siOk && aiOk && aeOk) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 2) {
            let fields = ['ansSi', 'ansAi', 'ansAe'];
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowDown', 'ArrowRight'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (!s.activePart) return;

    let val = s[s.activePart] || '';
    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 5) s[s.activePart] += e.key;
    } else if ((e.key === ',' || e.key === '.') && s.phase === 2 && !val.includes(',')) {
        e.preventDefault();
        s[s.activePart] += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderPoligonosReg7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect = null, label = null, minW = '60px') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase === 3) border = 'transparent';

        let labelHtml = label ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; margin-bottom: 2px;">${label}</div>` : '';

        return `<div style="display: flex; flex-direction: column; align-items: center;">
            ${labelHtml}
            <div onclick="clickPoligonosReg7AnoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; align-items: center; min-width: ${minW}; height: 40px; padding: 0 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 20px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Polígonos Regulares</div>`;
        html += `<div style="display: flex; align-items: center; gap: 12px; margin-top: 10px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Nº de Lados (n = 3 a 12):</div>`;
        html += getBox('sidesN', s.sidesN, null, null, '65px');
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align: center;">(Digite o número de lados e prima Enter)</div>`;
    } else {
        let n = parseInt(s.sidesN, 10);
        let title = s.phase === 3 ? `${s.polyName} (Calculado)` : `Ângulos do ${s.polyName}`;
        let titleCol = s.phase === 3 ? '#10B981' : '#4F46E5';

        html += `<div style="font-weight:600; color:${titleCol}; font-size:20px; margin-bottom:2px;">${title}</div>`;

        // Desenho do Polígono Regular em SVG
        html += `<div style="margin: 5px 0; padding: 12px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; display: flex; justify-content: center; align-items: center;">`;

        let svgW = 180, svgH = 180;
        let cx = 90, cy = 90, r = 70;
        let stroke = 'var(--pencil-color)';
        let pts = [];

        for (let i = 0; i < n; i++) {
            let ang = (i * 2 * Math.PI / n) - Math.PI / 2;
            pts.push(`${cx + r * Math.cos(ang)},${cy + r * Math.sin(ang)}`);
        }

        let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 180 180" style="overflow:visible;">`;
        svg += `<polygon points="${pts.join(' ')}" fill="rgba(79, 70, 229, 0.08)" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`;

        // Destaca um vértice com arco interno e prolongamento externo
        if (pts.length >= 3) {
            let p0 = { x: cx + r * Math.cos(-Math.PI / 2), y: cy + r * Math.sin(-Math.PI / 2) };
            let p1 = { x: cx + r * Math.cos(2 * Math.PI / n - Math.PI / 2), y: cy + r * Math.sin(2 * Math.PI / n - Math.PI / 2) };
            let pLast = { x: cx + r * Math.cos((n - 1) * 2 * Math.PI / n - Math.PI / 2), y: cy + r * Math.sin((n - 1) * 2 * Math.PI / n - Math.PI / 2) };

            // Ponto de centro
            svg += `<circle cx="${p0.x}" cy="${p0.y}" r="3" fill="#4F46E5"/>`;
            // Prolongamento do lado para mostrar o ângulo externo
            let dx = p0.x - pLast.x;
            let dy = p0.y - pLast.y;
            let len = Math.sqrt(dx * dx + dy * dy);
            let extX = p0.x + (dx / len) * 35;
            let extY = p0.y + (dy / len) * 35;
            svg += `<line x1="${p0.x}" y1="${p0.y}" x2="${extX}" y2="${extY}" stroke="#F59E0B" stroke-width="1.8" stroke-dasharray="3,3"/>`;
        }

        svg += `</svg>`;
        html += svg;
        html += `</div>`;

        // Fórmulas e Inputs
        let isSiCorr = s.ansSi !== '' ? s.ansSi.trim() === s.expectedSi : null;
        let isAiCorr = s.ansAi !== '' ? s.ansAi.trim().replace('.', ',') === s.expectedAi : null;
        let isAeCorr = s.ansAe !== '' ? s.ansAe.trim().replace('.', ',') === s.expectedAe : null;

        if (s.phase === 3) { isSiCorr = true; isAiCorr = true; isAeCorr = true; }

        html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%;">`;

        // 1. Soma dos Internos: Si = (n - 2) * 180°
        html += `<div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; background: rgba(0,0,0,0.02); padding: 6px 12px; border-radius: 6px;">`;
        html += `<div style="font-size: 15px; font-weight: 600; color: #4B5563;">S<sub>i</sub> = (${n} - 2) &times; 180° = </div>`;
        html += `<div style="display: flex; align-items: center; gap: 4px;">`;
        html += getBox('ansSi', s.ansSi, isSiCorr, null, '70px');
        html += `<span style="font-size: 18px; font-weight: bold; color: var(--pencil-color);">°</span>`;
        html += `</div></div>`;

        // 2. Ângulo Interno: ai = Si / n
        html += `<div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; background: rgba(0,0,0,0.02); padding: 6px 12px; border-radius: 6px;">`;
        html += `<div style="font-size: 15px; font-weight: 600; color: #4B5563;">a<sub>i</sub> = S<sub>i</sub> / ${n} = </div>`;
        html += `<div style="display: flex; align-items: center; gap: 4px;">`;
        html += getBox('ansAi', s.ansAi, isAiCorr, null, '70px');
        html += `<span style="font-size: 18px; font-weight: bold; color: var(--pencil-color);">°</span>`;
        html += `</div></div>`;

        // 3. Ângulo Externo: ae = 360° / n
        html += `<div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; background: rgba(0,0,0,0.02); padding: 6px 12px; border-radius: 6px;">`;
        html += `<div style="font-size: 15px; font-weight: 600; color: #4B5563;">a<sub>e</sub> = 360° / ${n} = </div>`;
        html += `<div style="display: flex; align-items: center; gap: 4px;">`;
        html += getBox('ansAe', s.ansAe, isAeCorr, null, '70px');
        html += `<span style="font-size: 18px; font-weight: bold; color: var(--pencil-color);">°</span>`;
        html += `</div></div>`;

        html += `</div>`;

        if (s.phase === 2) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:5px; text-align: center;">(Calcule S<sub>i</sub>, a<sub>i</sub> e a<sub>e</sub>. Tab para alternar. Prima Enter para validar)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:13px; color:#10B981; font-weight:600; margin-top:5px; text-align: center;">Cálculos corretos! a<sub>i</sub> + a<sub>e</sub> = 180°.</div>`;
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

// =========================================
// COMPRIMENTO DA CIRCUNFERÊNCIA (7º ANO)
// =========================================
window.clickCircunferencia7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'circunferencia-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleCircunferencia7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.rVal !== '' && s.piVal !== '') {
            s.phase = 2;
            s.activePart = 'ans2';
        } else if (s.phase === 2) {
            let is2Ok = s.ans2 === '2';
            let isPiOk = s.ansPi === s.piVal;
            let isROk = s.ansR === s.rVal;
            if (is2Ok && isPiOk && isROk) {
                s.phase = 3;
                s.activePart = 'ansFinal';
            }
        } else if (s.phase === 3) {
            let r = parseFloat(s.rVal.replace(',', '.'));
            let pi = parseFloat(s.piVal.replace(',', '.'));
            let expRes = 2 * pi * r;
            // Arredondamento para até 4 casas decimais e substituição do ponto por vírgula
            let expStr = (Math.round(expRes * 10000) / 10000).toString().replace('.', ',');
            
            if (s.ansFinal === expStr) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.phase === 1) fields = ['rVal', 'piVal'];
        else if (s.phase === 2) fields = ['ans2', 'ansPi', 'ansR'];

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (!s.activePart) return;

    let val = s[s.activePart] || '';
    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 6) s[s.activePart] += e.key;
    } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
        e.preventDefault();
        s[s.activePart] += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderCircunferencia7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 460px;">`;

    const getBox = (part, val, isCorrect = null, label = null, minW = '50px') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase === 4) border = 'transparent';

        let labelHtml = label ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; margin-bottom: 2px;">${label}</div>` : '';

        return `<div style="display: flex; flex-direction: column; align-items: center;">
            ${labelHtml}
            <div onclick="clickCircunferencia7AnoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; align-items: center; min-width: ${minW}; height: 40px; padding: 0 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 20px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Comprimento da Circunferência</div>`;
        html += `<div style="display: flex; align-items: center; gap: 20px; margin-top: 10px;">`;
        html += getBox('rVal', s.rVal, null, 'Raio (r)', '70px');
        html += getBox('piVal', s.piVal, null, 'Valor de π', '70px');
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align: center;">(Insira o raio e o valor de Pi considerado. Prima Enter)</div>`;
    } else {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:2px;">Cálculo do Comprimento (C)</div>`;

        // Desenho da Circunferência em SVG
        html += `<div style="margin: 5px 0; padding: 15px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; display: flex; justify-content: center; align-items: center;">`;

        let svgW = 160, svgH = 160;
        let cx = 80, cy = 80, r = 60;
        let stroke = 'var(--pencil-color)';
        
        let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 160 160" style="overflow:visible;">`;
        
        // Círculo (Fica mais grosso e verde no final para destacar o contorno)
        let circleStroke = s.phase === 4 ? '#10B981' : stroke;
        let circleWidth = s.phase === 4 ? '3.5' : '2.5';
        
        svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(79, 70, 229, 0.08)" stroke="${circleStroke}" stroke-width="${circleWidth}" />`;
        // Centro
        svg += `<circle cx="${cx}" cy="${cy}" r="3" fill="${stroke}" />`;
        // Raio
        svg += `<line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${stroke}" stroke-width="2" stroke-dasharray="4,3"/>`;
        svg += `<text x="${cx + r/2}" y="${cy - 8}" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="600" font-size="13" text-anchor="middle">r = ${s.rVal}</text>`;

        // Etiqueta visual apontando para a linha da circunferência
        if (s.phase >= 3 && s.ansFinal !== '') {
            let labelCol = s.phase === 4 ? '#10B981' : '#4F46E5';
            // Linha de chamada apontando para a borda
            svg += `<path d="M ${cx - r * 0.7},${cy - r * 0.7} L ${cx - r - 15},${cy - r - 15}" stroke="${labelCol}" stroke-width="1.5" stroke-dasharray="2,2" />`;
            // Valor do Comprimento
            svg += `<text x="${cx - r - 15}" y="${cy - r - 20}" fill="${labelCol}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14" text-anchor="middle">C = ${s.ansFinal}</text>`;
        } else if (s.phase >= 1) {
            // Antes de resolver, mostra a dúvida apontada à linha
            svg += `<path d="M ${cx - r * 0.7},${cy - r * 0.7} L ${cx - r - 15},${cy - r - 15}" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="2,2" opacity="0.5" />`;
            svg += `<text x="${cx - r - 15}" y="${cy - r - 20}" fill="${stroke}" font-family="'Poppins', sans-serif" font-weight="600" font-size="14" text-anchor="middle">C = ?</text>`;
        }

        svg += `</svg>`;
        html += svg;
        html += `</div>`;

        // Fórmulas e Inputs
        let is2Corr = s.ans2 !== '' ? s.ans2 === '2' : null;
        let isPiCorr = s.ansPi !== '' ? s.ansPi === s.piVal : null;
        let isRCorr = s.ansR !== '' ? s.ansR === s.rVal : null;

        if (s.phase >= 3) { is2Corr = true; isPiCorr = true; isRCorr = true; }

        html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%; align-items: center;">`;

        // Passo 1: Substituição na Fórmula (C = 2 * pi * r)
        html += `<div style="display: flex; align-items: center; gap: 8px; background: rgba(0,0,0,0.02); padding: 8px 16px; border-radius: 6px;">`;
        html += `<div style="font-size: 20px; font-weight: bold; color: #4B5563;">C = </div>`;
        html += getBox('ans2', s.ans2, is2Corr, 'constante');
        html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">×</div>`;
        html += getBox('ansPi', s.ansPi, isPiCorr, 'π');
        html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">×</div>`;
        html += getBox('ansR', s.ansR, isRCorr, 'r');
        html += `</div>`;

        // Passo 2: Resultado Final
        if (s.phase >= 3) {
            let rValFloat = parseFloat(s.rVal.replace(',', '.'));
            let piValFloat = parseFloat(s.piVal.replace(',', '.'));
            let expRes = 2 * piValFloat * rValFloat;
            let expStr = (Math.round(expRes * 10000) / 10000).toString().replace('.', ',');
            
            let isFinalCorr = s.ansFinal !== '' ? s.ansFinal === expStr : null;
            if (s.phase === 4) isFinalCorr = true;

            html += `<div style="display: flex; align-items: center; gap: 8px; margin-top: 5px;">`;
            html += `<div style="font-size: 22px; font-weight: bold; color: ${s.phase === 4 ? '#10B981' : '#4F46E5'};">C = </div>`;
            html += getBox('ansFinal', s.ansFinal, isFinalCorr, 'Resultado', '80px');
            html += `</div>`;
        }

        html += `</div>`;

        if (s.phase === 2) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align: center;">(Substitua os valores na fórmula C = 2 × π × r. Prima Enter)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Calcule a multiplicação final e prima Enter para carimbar)</div>`;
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
// CONSTRUÇÕES GEOMÉTRICAS (7º ANO)
// =========================================
window.clickConstrucoes7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'construcoes-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.selectConstrucoes7AnoType = function(idx) {
    if (activeCalcState && activeCalcState.operator === 'construcoes-7ano' && activeCalcState.phase === 1) {
        activeCalcState.typeIdx = idx;
        activeCalcState.phase = 2;
        activeCalcState.errorMsg = '';
        activeCalcState.activePart = 'val1';
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleConstrucoes7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1) {
            s.phase = 2;
            s.activePart = 'val1';
        } else if (s.phase === 2) {
            s.errorMsg = '';
            let v1 = parseFloat(s.val1.replace(',', '.'));
            
            if (s.typeIdx === 0) { // Mediatriz
                if (s.val1 !== '' && v1 > 0 && v1 <= 20) {
                    s.phase = 3;
                } else s.errorMsg = 'Insira um valor entre 1 e 20 cm.';
            } 
            else if (s.typeIdx === 1) { // Bissetriz
                if (s.val1 !== '' && v1 > 0 && v1 < 180) {
                    s.phase = 3;
                } else s.errorMsg = 'Insira um ângulo entre 1° e 179°.';
            } 
            else if (s.typeIdx === 2) { // Triângulo
                let v2 = parseFloat(s.val2.replace(',', '.'));
                let v3 = parseFloat(s.val3.replace(',', '.'));
                if (s.val1 !== '' && s.val2 !== '' && s.val3 !== '') {
                    if ((v1 + v2 > v3) && (v1 + v3 > v2) && (v2 + v3 > v1)) {
                        s.phase = 3;
                    } else s.errorMsg = 'Os lados não formam um triângulo válido!';
                }
            }
        } else if (s.phase === 3) {
            s.phase = 4;
            setTimeout(() => finalizeCalc(), 100);
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            if (['ArrowRight', 'ArrowDown'].includes(e.key)) s.typeIdx = (s.typeIdx + 1) % s.constTypes.length;
            else s.typeIdx = (s.typeIdx - 1 + s.constTypes.length) % s.constTypes.length;
        } else if (s.phase === 2 && s.typeIdx === 2) {
            let fields = ['val1', 'val2', 'val3'];
            let idx = fields.indexOf(s.activePart);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (!s.activePart || s.phase !== 2) return;

    let val = s[s.activePart] || '';
    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 4) s[s.activePart] += e.key;
        s.errorMsg = '';
    } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
        e.preventDefault();
        s[s.activePart] += ',';
        s.errorMsg = '';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
        s.errorMsg = '';
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderConstrucoes7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 440px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Construções Geométricas</div>`;
        html += `<div style="font-size: 14px; color: #6B7280; font-weight: 500; margin-bottom: 5px;">Selecione a construção:</div>`;
        html += `<div style="display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;">`;

        s.constTypes.forEach((type, idx) => {
            let isActive = idx === s.typeIdx;
            let bg = isActive ? '#4F46E5' : 'transparent';
            let col = isActive ? 'white' : 'var(--pencil-color)';
            let border = isActive ? '#4F46E5' : '#D1D5DB';
            html += `<div onclick="selectConstrucoes7AnoType(${idx})" style="padding: 8px 12px; border: 2px solid ${border}; border-radius: 8px; background: ${bg}; color: ${col}; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.2s;">${type}</div>`;
        });
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:15px;">(Use as setas para escolher e prima Enter)</div>`;
    } 
    else {
        let typeName = s.constTypes[s.typeIdx];
        if (s.phase === 4) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:5px;">Construção: ${typeName}</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Construção: ${typeName}</div>`;

        // ------------------------------------------------------------------
        // FASE 2: ENTRADA DOS DADOS
        // ------------------------------------------------------------------
        if (s.phase === 2) {
            const getBox = (part, val, label) => {
                let active = s.activePart === part;
                let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
                let border = active ? '#4F46E5' : '#D1D5DB';
                return `<div style="display: flex; flex-direction: column; align-items: center;">
                    <div style="font-size: 12px; color: #6B7280; font-weight: 600; margin-bottom: 4px;">${label}</div>
                    <div onclick="clickConstrucoes7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 65px; height: 42px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 22px; font-weight: bold; color: var(--pencil-color); cursor: pointer; transition: all 0.2s;">
                        ${val === '' ? '&nbsp;' : val}
                    </div>
                </div>`;
            };

            html += `<div style="display: flex; gap: 15px; margin-top: 10px;">`;
            if (s.typeIdx === 0) {
                html += getBox('val1', s.val1, 'Medida AB (cm)');
            } else if (s.typeIdx === 1) {
                html += getBox('val1', s.val1, 'Ângulo (Graus)');
            } else if (s.typeIdx === 2) {
                html += getBox('val1', s.val1, 'Lado a (cm)');
                html += getBox('val2', s.val2, 'Lado b (cm)');
                html += getBox('val3', s.val3, 'Lado c (cm)');
            }
            html += `</div>`;

            if (s.errorMsg) html += `<div style="font-size:13px; color:#EF4444; font-weight: 600; margin-top:15px; text-align:center;">${s.errorMsg}</div>`;
            else html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Insira os valores pedidos. Prima Enter para gerar)</div>`;
        } 
        // ------------------------------------------------------------------
        // FASE 3 E 4: DESENHO SVG
        // ------------------------------------------------------------------
        else {
            html += `<div style="margin: 5px 0; padding: 15px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; display: flex; justify-content: center; align-items: center;">`;
            let svgW = 340, svgH = 240;
            let stroke = 'var(--pencil-color)';
            let compassStroke = '#9CA3AF'; // Linhas auxiliares de compasso (cinza)
            let resultStroke = s.phase === 4 ? '#10B981' : '#4F46E5';
            
            let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="overflow:visible;">`;

            // 1. MEDIATRIZ
            if (s.typeIdx === 0) {
                let v = parseFloat(s.val1.replace(',', '.'));
                let scale = Math.min(220 / v, 20); // Limita o tamanho no ecrã
                let len = v * scale;
                let cx = svgW / 2;
                let cy = svgH / 2;
                let ax = cx - len / 2, ay = cy;
                let bx = cx + len / 2, by = cy;

                // Raio do compasso (pouco mais que metade)
                let arcR = len * 0.65;
                
                // Arcos de Construção
                let intY_top = cy - Math.sqrt(arcR*arcR - (len/2)*(len/2));
                let intY_bot = cy + Math.sqrt(arcR*arcR - (len/2)*(len/2));

                svg += `<path d="M ${ax+arcR},${ay} A ${arcR} ${arcR} 0 0 0 ${ax},${ay-arcR} M ${ax+arcR},${ay} A ${arcR} ${arcR} 0 0 1 ${ax},${ay+arcR}" fill="none" stroke="${compassStroke}" stroke-width="1.5" stroke-dasharray="4,4"/>`;
                svg += `<path d="M ${bx-arcR},${by} A ${arcR} ${arcR} 0 0 1 ${bx},${by-arcR} M ${bx-arcR},${by} A ${arcR} ${arcR} 0 0 0 ${bx},${by+arcR}" fill="none" stroke="${compassStroke}" stroke-width="1.5" stroke-dasharray="4,4"/>`;

                // Intersecções do compasso
                svg += `<circle cx="${cx}" cy="${intY_top}" r="2.5" fill="${compassStroke}"/>`;
                svg += `<circle cx="${cx}" cy="${intY_bot}" r="2.5" fill="${compassStroke}"/>`;

                // Segmento Original
                svg += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
                svg += `<circle cx="${ax}" cy="${ay}" r="3" fill="${stroke}"/>`;
                svg += `<circle cx="${bx}" cy="${by}" r="3" fill="${stroke}"/>`;
                svg += `<text x="${ax-12}" y="${ay+4}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14" fill="${stroke}">A</text>`;
                svg += `<text x="${bx+8}" y="${by+4}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14" fill="${stroke}">B</text>`;

                // Mediatriz
                svg += `<line x1="${cx}" y1="${intY_top - 20}" x2="${cx}" y2="${intY_bot + 20}" stroke="${resultStroke}" stroke-width="2.5"/>`;
                
                // Símbolo 90º
                svg += `<rect x="${cx}" y="${cy - 15}" width="15" height="15" fill="none" stroke="${resultStroke}" stroke-width="1.5"/>`;
                svg += `<circle cx="${cx+7.5}" cy="${cy-7.5}" r="2" fill="${resultStroke}"/>`;
            } 
            // 2. BISSETRIZ
            else if (s.typeIdx === 1) {
                let ang = parseFloat(s.val1.replace(',', '.'));
                let rad = (ang * Math.PI) / 180;
                let cx = 80, cy = 180;
                let rRay = 160;

                // Reta Base
                svg += `<line x1="${cx}" y1="${cy}" x2="${cx + rRay}" y2="${cy}" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
                // Reta de Abertura
                let openX = cx + rRay * Math.cos(-rad);
                let openY = cy + rRay * Math.sin(-rad);
                svg += `<line x1="${cx}" y1="${cy}" x2="${openX}" y2="${openY}" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
                
                // Ponto O
                svg += `<circle cx="${cx}" cy="${cy}" r="3.5" fill="${stroke}"/>`;
                svg += `<text x="${cx-15}" y="${cy+5}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="14" fill="${stroke}">O</text>`;

                // Arco auxiliar 1
                let auxR = 70;
                let p1X = cx + auxR * Math.cos(-rad);
                let p1Y = cy + auxR * Math.sin(-rad);
                let p2X = cx + auxR, p2Y = cy;
                
                svg += `<path d="M ${p2X},${p2Y} A ${auxR} ${auxR} 0 0 0 ${p1X},${p1Y}" fill="none" stroke="${compassStroke}" stroke-width="1.5" stroke-dasharray="4,4"/>`;
                svg += `<circle cx="${p1X}" cy="${p1Y}" r="2.5" fill="${compassStroke}"/>`;
                svg += `<circle cx="${p2X}" cy="${p2Y}" r="2.5" fill="${compassStroke}"/>`;

                // Arcos de intersecção da bissetriz
                let bisRad = -rad / 2;
                // Ponto central exato
                let distCross = auxR + 40; 
                let crossX = cx + distCross * Math.cos(bisRad);
                let crossY = cy + distCross * Math.sin(bisRad);
                
                // Raio da abertura de compasso dos arcos secundários
                let arcR2 = Math.sqrt(Math.pow(crossX - p1X, 2) + Math.pow(crossY - p1Y, 2));

                // Cálculos exatos dos limites dos arcos de construção
                let angCrossP1 = Math.atan2(crossY - p1Y, crossX - p1X);
                let a1Start = { x: p1X + arcR2 * Math.cos(angCrossP1 - 0.4), y: p1Y + arcR2 * Math.sin(angCrossP1 - 0.4) };
                let a1End = { x: p1X + arcR2 * Math.cos(angCrossP1 + 0.4), y: p1Y + arcR2 * Math.sin(angCrossP1 + 0.4) };
                
                let angCrossP2 = Math.atan2(crossY - p2Y, crossX - p2X);
                let a2Start = { x: p2X + arcR2 * Math.cos(angCrossP2 - 0.4), y: p2Y + arcR2 * Math.sin(angCrossP2 - 0.4) };
                let a2End = { x: p2X + arcR2 * Math.cos(angCrossP2 + 0.4), y: p2Y + arcR2 * Math.sin(angCrossP2 + 0.4) };

                // Traçado real dos dois arcos (compasso físico)
                svg += `<path d="M ${a1Start.x},${a1Start.y} A ${arcR2} ${arcR2} 0 0 1 ${a1End.x},${a1End.y}" fill="none" stroke="${compassStroke}" stroke-width="1.5" stroke-dasharray="4,4"/>`;
                svg += `<path d="M ${a2Start.x},${a2Start.y} A ${arcR2} ${arcR2} 0 0 0 ${a2End.x},${a2End.y}" fill="none" stroke="${compassStroke}" stroke-width="1.5" stroke-dasharray="4,4"/>`;
                svg += `<circle cx="${crossX}" cy="${crossY}" r="2.5" fill="${compassStroke}"/>`;

                // A Bissetriz (Reta Central)
                let bisEndX = cx + rRay * Math.cos(bisRad);
                let bisEndY = cy + rRay * Math.sin(bisRad);
                svg += `<line x1="${cx}" y1="${cy}" x2="${bisEndX}" y2="${bisEndY}" stroke="${resultStroke}" stroke-width="2.5" stroke-dasharray="8,3"/>`;

                // Fatias do ângulo congruente
                let finR = 40;
                let midX1 = cx + finR * Math.cos(bisRad);
                let midY1 = cy + finR * Math.sin(bisRad);
                let topX = cx + finR * Math.cos(-rad);
                let topY = cy + finR * Math.sin(-rad);
                
                svg += `<path d="M ${cx},${cy} L ${cx+finR},${cy} A ${finR} ${finR} 0 0 0 ${midX1},${midY1} Z" fill="rgba(16, 185, 129, 0.15)" stroke="${resultStroke}" stroke-width="1.5"/>`;
                svg += `<path d="M ${cx},${cy} L ${midX1},${midY1} A ${finR} ${finR} 0 0 0 ${topX},${topY} Z" fill="rgba(16, 185, 129, 0.15)" stroke="${resultStroke}" stroke-width="1.5"/>`;
            }
            // 3. TRIÂNGULO
            else if (s.typeIdx === 2) {
                let a = parseFloat(s.val1.replace(',', '.'));
                let b = parseFloat(s.val2.replace(',', '.'));
                let c = parseFloat(s.val3.replace(',', '.'));

                // Põe o maior lado na base
                let sides = [{v:a, l:'a'}, {v:b, l:'b'}, {v:c, l:'c'}];
                sides.sort((s1, s2) => s2.v - s1.v);
                let base = sides[0].v, left = sides[1].v, right = sides[2].v;
                
                let scale = Math.min(220 / base, 30);
                let basePx = base * scale;
                let leftPx = left * scale;
                let rightPx = right * scale;

                let cx = svgW / 2;
                let cy = 180;
                let ax = cx - basePx / 2, ay = cy;
                let bx = cx + basePx / 2, by = cy;

                // Lei dos Cossenos para descobrir as coordenadas do vértice C
                let cosA = (basePx*basePx + leftPx*leftPx - rightPx*rightPx) / (2 * basePx * leftPx);
                let angleA = Math.acos(Math.max(-1, Math.min(1, cosA)));
                let vx = ax + leftPx * Math.cos(angleA);
                let vy = ay - leftPx * Math.sin(angleA);

                // Arcos de Construção REAIS (Centrados em A e B com raio igual aos lados correspondentes)
                
                // Arco da Esquerda (Centrado em A, raio leftPx)
                let angA_V = Math.atan2(vy - ay, vx - ax);
                let a1Start = { x: ax + leftPx * Math.cos(angA_V - 0.25), y: ay + leftPx * Math.sin(angA_V - 0.25) };
                let a1End = { x: ax + leftPx * Math.cos(angA_V + 0.25), y: ay + leftPx * Math.sin(angA_V + 0.25) };
                
                svg += `<path d="M ${a1Start.x},${a1Start.y} A ${leftPx} ${leftPx} 0 0 1 ${a1End.x},${a1End.y}" fill="none" stroke="${compassStroke}" stroke-width="1.5" stroke-dasharray="4,4"/>`;
                
                // Arco da Direita (Centrado em B, raio rightPx)
                let angB_V = Math.atan2(vy - by, vx - bx);
                let a2Start = { x: bx + rightPx * Math.cos(angB_V - 0.25), y: by + rightPx * Math.sin(angB_V - 0.25) };
                let a2End = { x: bx + rightPx * Math.cos(angB_V + 0.25), y: by + rightPx * Math.sin(angB_V + 0.25) };

                svg += `<path d="M ${a2Start.x},${a2Start.y} A ${rightPx} ${rightPx} 0 0 0 ${a2End.x},${a2End.y}" fill="none" stroke="${compassStroke}" stroke-width="1.5" stroke-dasharray="4,4"/>`;
                
                // O Ponto de Intersecção
                svg += `<circle cx="${vx}" cy="${vy}" r="3" fill="${resultStroke}"/>`;

                // O Triângulo
                svg += `<polygon points="${ax},${ay} ${bx},${by} ${vx},${vy}" fill="rgba(79, 70, 229, 0.08)" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`;
                
                // Desenhar as linhas que unem ao ponto em destaque (fase 4)
                if (s.phase === 4) {
                    svg += `<line x1="${ax}" y1="${ay}" x2="${vx}" y2="${vy}" stroke="${resultStroke}" stroke-width="2.5"/>`;
                    svg += `<line x1="${bx}" y1="${by}" x2="${vx}" y2="${vy}" stroke="${resultStroke}" stroke-width="2.5"/>`;
                }

                // Rótulos (Acompanhando as Arestas com Transformações Matemáticas)
                
                // Rótulo da Base
                svg += `<text x="${cx}" y="${cy+15}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="12" fill="${stroke}" text-anchor="middle">${base} cm</text>`;
                
                // Rótulo da Esquerda
                let degLeft = angA_V * (180 / Math.PI);
                let midLX = (ax + vx) / 2;
                let midLY = (ay + vy) / 2;
                let perpL_X = midLX + 12 * Math.cos(angA_V - Math.PI/2);
                let perpL_Y = midLY + 12 * Math.sin(angA_V - Math.PI/2);
                
                svg += `<text x="${perpL_X}" y="${perpL_Y}" transform="rotate(${degLeft}, ${perpL_X}, ${perpL_Y})" font-family="'Poppins', sans-serif" font-weight="bold" font-size="12" fill="${stroke}" text-anchor="middle" dominant-baseline="middle">${left} cm</text>`;

                // Rótulo da Direita
                let degRight = angB_V * (180 / Math.PI);
                if (degRight < -90) degRight += 180; // Inversão para manter o texto legível
                let midRX = (bx + vx) / 2;
                let midRY = (by + vy) / 2;
                let perpR_X = midRX + 12 * Math.cos(angB_V + Math.PI/2);
                let perpR_Y = midRY + 12 * Math.sin(angB_V + Math.PI/2);
                
                svg += `<text x="${perpR_X}" y="${perpR_Y}" transform="rotate(${degRight}, ${perpR_X}, ${perpR_Y})" font-family="'Poppins', sans-serif" font-weight="bold" font-size="12" fill="${stroke}" text-anchor="middle" dominant-baseline="middle">${right} cm</text>`;
            }
            svg += `</svg>`;
            html += svg;
            html += `</div>`;

            if (s.phase === 3) {
                html += `<div style="font-size:12px; color:#6B7280; margin-top:10px; text-align:center;">(Os arcos definem a construção com precisão. Prima Enter para finalizar)</div>`;
            } else if (s.phase === 4) {
                html += `<div style="font-size:14px; font-weight:bold; color:#10B981; margin-top:10px; text-align:center;">Construção Carimbada!</div>`;
            }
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
// RAZÃO (DECIMAL E PERCENTUAL) - 7º ANO
// =========================================
window.clickRazao7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'razao-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleRazao7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.valTop !== '' && s.valBot !== '' && s.valBot !== '0') {
            s.phase = 2;
            s.activePart = 'valDec';
        } else if (s.phase === 2) {
            let vTop = parseFloat(s.valTop.replace(',', '.'));
            let vBot = parseFloat(s.valBot.replace(',', '.'));
            let expDec = vTop / vBot;
            
            let userDec = parseFloat(s.valDec.replace(',', '.'));
            
            if (!isNaN(userDec) && Math.abs(userDec - expDec) < 0.01) {
                s.phase = 3;
                s.activePart = 'valPerc';
            }
        } else if (s.phase === 3) {
            let userDec = parseFloat(s.valDec.replace(',', '.'));
            let expPerc = userDec * 100;
            let userPerc = parseFloat(s.valPerc.replace(',', '.'));
            
            if (!isNaN(userPerc) && Math.abs(userPerc - expPerc) < 0.1) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            s.activePart = s.activePart === 'valTop' ? 'valBot' : 'valTop';
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 6) s[s.activePart] += e.key;
    } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
        e.preventDefault();
        s[s.activePart] += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderRazao7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 400px;">`;

    const getBox = (part, val, isCorrect, hint) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 4) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center;">
            ${hint ? `<div style="font-size:11px; color:#6B7280; font-weight:600; white-space:nowrap; margin-bottom:4px;">${hint}</div>` : ''}
            <div onclick="clickRazao7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 40px; padding: 2px 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Cálculo da Razão</div>`;

    html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%; margin-top: 15px;">`;

    // 1. Fração (Razão Original)
    html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
    if (s.phase === 1) {
        html += getBox('valTop', s.valTop, null, 'Antecedente');
        html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 8px 0;"></div>`;
        html += getBox('valBot', s.valBot, null, 'Consequente');
    } else {
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.valTop}</div>`;
        html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 3px 0;"></div>`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.valBot}</div>`;
    }
    html += `</div>`;

    // 2. Forma Decimal
    if (s.phase >= 2) {
        let vTop = parseFloat(s.valTop.replace(',', '.'));
        let vBot = parseFloat(s.valBot.replace(',', '.'));
        let expDec = vTop / vBot;
        let userDec = parseFloat(s.valDec.replace(',', '.'));
        
        let isDecCorr = s.valDec !== '' ? Math.abs(userDec - expDec) < 0.01 : null;
        if (s.phase >= 3) isDecCorr = true;

        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
        
        if (s.phase === 2) {
            html += getBox('valDec', s.valDec, isDecCorr, 'Decimal');
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.valDec}</div>`;
        }
    }

    // 3. Taxa Percentual
    if (s.phase >= 3) {
        let userDec = parseFloat(s.valDec.replace(',', '.'));
        let expPerc = userDec * 100;
        let userPerc = parseFloat(s.valPerc.replace(',', '.'));
        
        let isPercCorr = s.valPerc !== '' ? Math.abs(userPerc - expPerc) < 0.1 : null;
        if (s.phase === 4) isPercCorr = true;

        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
        html += `<div style="display: flex; align-items: baseline; gap: 5px;">`;
        if (s.phase === 3) {
            html += getBox('valPerc', s.valPerc, isPercCorr, 'Percentagem');
            html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">%</div>`;
        } else {
            html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.valPerc}%</div>`;
        }
        html += `</div>`;
    }

    html += `</div>`;

    // Dicas e Footer
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Insira o antecedente e o consequente. Tab para alternar, Enter para validar)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Divida o antecedente pelo consequente para obter a forma decimal)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Multiplique por 100 para obter a taxa percentual. Enter para carimbar)</div>`;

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
// PROPORÇÃO (7º ANO)
// =========================================
window.clickProporcao7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'proporcao-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleProporcao7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.aVal !== '' && s.bVal !== '' && s.bVal !== '0' && s.cVal !== '' && s.dVal !== '' && s.dVal !== '0') {
            s.phase = 2;
            s.activePart = 'multExtremos';
        } else if (s.phase === 2) {
            let a = parseFloat(s.aVal.replace(',', '.'));
            let b = parseFloat(s.bVal.replace(',', '.'));
            let c = parseFloat(s.cVal.replace(',', '.'));
            let d = parseFloat(s.dVal.replace(',', '.'));

            let expExtremos = a * d;
            let expMeios = b * c;

            let userExtremos = parseFloat(s.multExtremos.replace(',', '.'));
            let userMeios = parseFloat(s.multMeios.replace(',', '.'));

            if (!isNaN(userExtremos) && !isNaN(userMeios) && Math.abs(userExtremos - expExtremos) < 0.01 && Math.abs(userMeios - expMeios) < 0.01) {
                s.phase = 3;
                s.activePart = 'isProporcao';
            }
        } else if (s.phase === 3) {
            let a = parseFloat(s.aVal.replace(',', '.'));
            let b = parseFloat(s.bVal.replace(',', '.'));
            let c = parseFloat(s.cVal.replace(',', '.'));
            let d = parseFloat(s.dVal.replace(',', '.'));
            
            let isProp = Math.abs((a * d) - (b * c)) < 0.01 ? 'S' : 'N';
            
            if (s.isProporcao === isProp) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.phase === 1) fields = ['aVal', 'bVal', 'cVal', 'dVal'];
        else if (s.phase === 2) fields = ['multExtremos', 'multMeios'];
        
        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (!s.activePart) return;

    if (s.activePart === 'isProporcao') {
        if (['s', 'S', 'n', 'N'].includes(e.key)) {
            e.preventDefault();
            s.isProporcao = e.key.toUpperCase();
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s.isProporcao = '';
        }
    } else {
        let val = s[s.activePart] || '';
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 6) s[s.activePart] += e.key;
        } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
            e.preventDefault();
            s[s.activePart] += ',';
        } else if (e.key === '-' && val === '') {
            e.preventDefault();
            s[s.activePart] = '-';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s[s.activePart] = val.slice(0, -1);
        }
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderProporcao7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect, hint) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 4) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center;">
            ${hint ? `<div style="font-size:11px; color:#6B7280; font-weight:600; white-space:nowrap; margin-bottom:4px;">${hint}</div>` : ''}
            <div onclick="clickProporcao7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 40px; padding: 2px 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Verificar Proporção</div>`;

    // =======================
    // BLOCO 1: As Razões
    // =======================
    html += `<div style="display: flex; align-items: center; justify-content: center; gap: 20px; width: 100%; margin-top: 10px; position: relative;">`;

    // SVG para cruzar na fase 2
    if (s.phase >= 2) {
        html += `<svg width="220" height="120" style="position: absolute; top: 0; left: 50%; transform: translateX(-50%); pointer-events: none; z-index: 0;">`;
        html += `<path d="M 50,30 L 170,95" stroke="#F59E0B" stroke-width="3" opacity="0.4" stroke-linecap="round"/>`; // Extremos (a -> d)
        html += `<path d="M 50,95 L 170,30" stroke="#3B82F6" stroke-width="3" opacity="0.4" stroke-linecap="round"/>`; // Meios (b -> c)
        html += `</svg>`;
    }

    // 1ª Razão
    html += `<div style="display: flex; flex-direction: column; align-items: center; z-index: 1;">`;
    if (s.phase === 1) {
        html += getBox('aVal', s.aVal, null, 'Extremo (a)');
        html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 8px 0;"></div>`;
        html += getBox('bVal', s.bVal, null, 'Meio (b)');
    } else {
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.aVal}</div>`;
        html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 3px 0;"></div>`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.bVal}</div>`;
    }
    html += `</div>`;

    html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); z-index: 1; margin-top: 15px;"> = </div>`;

    // 2ª Razão
    html += `<div style="display: flex; flex-direction: column; align-items: center; z-index: 1;">`;
    if (s.phase === 1) {
        html += getBox('cVal', s.cVal, null, 'Meio (c)');
        html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 8px 0;"></div>`;
        html += getBox('dVal', s.dVal, null, 'Extremo (d)');
    } else {
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.cVal}</div>`;
        html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 3px 0;"></div>`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.dVal}</div>`;
    }
    html += `</div>`;
    html += `</div>`;

    // =======================
    // BLOCO 2: Produtos (Extremos e Meios)
    // =======================
    if (s.phase >= 2) {
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
        html += `<div style="display: flex; align-items: center; justify-content: space-around; width: 100%; gap: 10px;">`;
        
        let a = parseFloat(s.aVal.replace(',', '.'));
        let b = parseFloat(s.bVal.replace(',', '.'));
        let c = parseFloat(s.cVal.replace(',', '.'));
        let d = parseFloat(s.dVal.replace(',', '.'));
        
        let expExt = a * d;
        let expMeios = b * c;
        
        let userExt = parseFloat(s.multExtremos.replace(',', '.'));
        let userMeios = parseFloat(s.multMeios.replace(',', '.'));

        let isExtCorr = s.multExtremos !== '' ? Math.abs(userExt - expExt) < 0.01 : null;
        let isMeiosCorr = s.multMeios !== '' ? Math.abs(userMeios - expMeios) < 0.01 : null;
        if (s.phase > 2) { isExtCorr = true; isMeiosCorr = true; }

        // Produto dos Extremos
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 5px;">`;
        html += `<div style="font-size: 14px; font-weight: 600; color: #F59E0B;">Produto dos Extremos</div>`;
        html += `<div style="display: flex; align-items: center; gap: 8px;">`;
        html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.aVal} &times; ${s.dVal} =</div>`;
        if (s.phase === 2) {
            html += getBox('multExtremos', s.multExtremos, isExtCorr);
        } else {
            html += `<div style="font-size: 24px; font-weight: bold; color: #10B981;">${s.multExtremos}</div>`;
        }
        html += `</div></div>`;

        // Produto dos Meios
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 5px;">`;
        html += `<div style="font-size: 14px; font-weight: 600; color: #3B82F6;">Produto dos Meios</div>`;
        html += `<div style="display: flex; align-items: center; gap: 8px;">`;
        html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.bVal} &times; ${s.cVal} =</div>`;
        if (s.phase === 2) {
            html += getBox('multMeios', s.multMeios, isMeiosCorr);
        } else {
            html += `<div style="font-size: 24px; font-weight: bold; color: #10B981;">${s.multMeios}</div>`;
        }
        html += `</div></div>`;
        html += `</div>`;
    }

    // =======================
    // BLOCO 3: Conclusão
    // =======================
    if (s.phase >= 3) {
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
        
        let a = parseFloat(s.aVal.replace(',', '.'));
        let b = parseFloat(s.bVal.replace(',', '.'));
        let c = parseFloat(s.cVal.replace(',', '.'));
        let d = parseFloat(s.dVal.replace(',', '.'));
        
        let expProp = Math.abs((a * d) - (b * c)) < 0.01 ? 'S' : 'N';
        let isPropCorr = s.isProporcao !== '' ? s.isProporcao === expProp : null;
        if (s.phase === 4) isPropCorr = true;

        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #4B5563;">Formam uma proporção? (S/N):</div>`;
        if (s.phase === 3) {
            html += getBox('isProporcao', s.isProporcao, isPropCorr, null);
        } else {
            let msg = expProp === 'S' ? 'SIM! São proporcionais.' : 'NÃO! Não são proporcionais.';
            let color = expProp === 'S' ? '#10B981' : '#EF4444';
            html += `<div style="font-size: 18px; font-weight: bold; color: ${color};">${msg}</div>`;
        }
        html += `</div>`;
    }

    // Dicas do Footer
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Insira as duas razões a comparar. Tab para alternar, Enter para validar)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Propriedade Fundamental: O produto dos extremos é igual ao produto dos meios)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Responda S ou N e prima Enter para carimbar no quadro)</div>`;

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
// REGRA DE TRÊS SIMPLES (7º ANO)
// =========================================
window.clickRegra3Simples7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'regra3-simples-7ano') {
        event.stopPropagation();
        
        // Alternar a relação de proporção com clique
        if (activeCalcState.phase === 1 && part === 'relType') {
            activeCalcState.relType = activeCalcState.relType === 'DP' ? 'IP' : 'DP';
        } else {
            activeCalcState.activePart = part;
        }
        
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleRegra3Simples7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        let a = parseFloat(s.valA.replace(',', '.'));
        let b = parseFloat(s.valB.replace(',', '.'));
        let c = parseFloat(s.valC.replace(',', '.'));
        
        if (s.phase === 1) {
            if (s.title1 !== '' && s.title2 !== '' && s.valA !== '' && s.valB !== '' && s.valC !== '' && s.valX !== '') {
                s.phase = 2;
                s.eqF1 = '';
                s.eqF2 = '';
                s.activePart = 'eqCoef';
            }
        } 
        else if (s.phase === 2) {
            let expCoef = s.relType === 'DP' ? a : c;
            let v1 = s.relType === 'DP' ? c : a;
            let v2 = b;
            
            let userCoef = parseFloat(s.eqCoef.replace(',', '.'));
            let userF1 = parseFloat((s.eqF1 || '').replace(',', '.'));
            let userF2 = parseFloat((s.eqF2 || '').replace(',', '.'));
            
            let coefMatch = userCoef === expCoef;
            let factorsMatch = (userF1 === v1 && userF2 === v2) || (userF1 === v2 && userF2 === v1);
            
            if (coefMatch && factorsMatch) {
                s.phase = 3;
                s.activePart = 'divTop';
            }
        }
        else if (s.phase === 3) {
            let expTop = s.relType === 'DP' ? b * c : a * b;
            let expBot = s.relType === 'DP' ? a : c;
            
            let userTop = parseFloat(s.divTop.replace(',', '.'));
            let userBot = parseFloat(s.divBot.replace(',', '.'));
            
            if (userTop === expTop && userBot === expBot) {
                s.phase = 4;
                s.activePart = 'finalAns';
            }
        } 
        else if (s.phase === 4) {
            let expTop = s.relType === 'DP' ? b * c : a * b;
            let expBot = s.relType === 'DP' ? a : c;
            let expFinal = expTop / expBot;
            let userFinal = parseFloat(s.finalAns.replace(',', '.'));
            
            if (!isNaN(userFinal) && Math.abs(userFinal - expFinal) < 0.01) {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.phase === 1) fields = ['title1', 'title2', 'valA', 'valB', 'valC', 'valX'];
        else if (s.phase === 2) fields = ['eqCoef', 'eqF1', 'eqF2'];
        else if (s.phase === 3) fields = ['divTop', 'divBot'];

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (!s.activePart) return;

    let val = s[s.activePart] || '';

    // Permissões de digitação conforme o campo
    if (['title1', 'title2'].includes(s.activePart)) {
        // Títulos permitem letras e espaços
        if (e.key.length === 1 && /^[a-zA-ZÀ-ÿ0-9 ]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 15) s[s.activePart] += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s[s.activePart] = val.slice(0, -1);
        }
    } else if (s.activePart === 'valX') {
        // Incógnita permite apenas uma letra minúscula
        if (e.key.length === 1 && /^[a-z]$/.test(e.key)) {
            e.preventDefault();
            s[s.activePart] = e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s[s.activePart] = '';
        }
    } else {
        // Campos numéricos normais
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 8) s[s.activePart] += e.key;
        } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
            e.preventDefault();
            if (val === '') s[s.activePart] = '0,';
            else s[s.activePart] += ',';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s[s.activePart] = val.slice(0, -1);
        }
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderRegra3Simples7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect, hint, extraStyle = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        
        if (s.phase === 5) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center;">
            ${hint ? `<div style="font-size:11px; color:#6B7280; font-weight:600; white-space:nowrap; margin-bottom:4px;">${hint}</div>` : ''}
            <div onclick="clickRegra3Simples7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 40px; padding: 2px 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 20px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${extraStyle}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Regra de Três Simples</div>`;

    // ==========================================
    // FASE 1: Construção da Grelha de Grandezas
    // ==========================================
    let opacPhase1 = s.phase > 1 ? 0.7 : 1;
    html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; width: 100%; opacity: ${opacPhase1};">`;

    // Toggle de Proporcionalidade
    html += `<div style="display: flex; align-items: center; gap: 10px; margin-bottom: 5px;">`;
    html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Tipo de Proporção:</div>`;
    
    let isRelAct = s.phase === 1 && s.activePart === 'relType';
    let relBorder = isRelAct ? '#4F46E5' : '#D1D5DB';
    let relBg = s.relType === 'DP' ? '#EEF2FF' : '#FFF7ED';
    let relCol = s.relType === 'DP' ? '#4F46E5' : '#EA580C';
    let relText = s.relType === 'DP' ? 'Diretamente Prop. (Cruzada)' : 'Inversamente Prop. (Em linha)';
    
    html += `<div onclick="clickRegra3Simples7AnoPart('relType', event)" style="padding: 6px 15px; border-radius: 6px; border: 2px solid ${relBorder}; background: ${relBg}; font-size: 14px; font-weight: bold; color: ${relCol}; cursor: pointer; transition: all 0.2s;">${relText}</div>`;
    html += `</div>`;

    // Títulos (Fora da área do SVG para não estragar as coordenadas)
    html += `<div style="display: flex; align-items: flex-end; justify-content: center; gap: 40px; width: 100%;">`;
    
    html += `<div style="display: flex; flex-direction: column; align-items: center; width: 120px;">`;
    if (s.phase === 1) html += getBox('title1', s.title1, null, 'Grandeza 1', 'border: 2px dashed #9CA3AF; width: 100%; font-size: 16px; min-height: 40px;');
    else html += `<div style="font-size: 16px; font-weight: 600; color: #4B5563; text-align: center; text-transform: uppercase;">${s.title1}</div>`;
    html += `</div>`;

    html += `<div style="display: flex; flex-direction: column; align-items: center; width: 120px;">`;
    if (s.phase === 1) html += getBox('title2', s.title2, null, 'Grandeza 2', 'border: 2px dashed #9CA3AF; width: 100%; font-size: 16px; min-height: 40px;');
    else html += `<div style="font-size: 16px; font-weight: 600; color: #4B5563; text-align: center; text-transform: uppercase;">${s.title2}</div>`;
    html += `</div>`;
    
    html += `</div>`;

    // Valores (Onde fica a cruzeta SVG)
    html += `<div style="display: flex; align-items: center; justify-content: center; gap: 40px; position: relative; margin-top: 5px;">`;

    // SVG - Coordenadas dinâmicas dependendo da fase para alinhamento milimétrico
    html += `<svg width="220" height="90" style="position: absolute; top: 0; left: 50%; transform: translateX(-50%); pointer-events: none; z-index: 0;">`;
    let yTop = s.phase === 1 ? 20 : 17; // Centro da primeira linha
    let yBot = s.phase === 1 ? 70 : 63; // Centro da segunda linha
    
    if (s.relType === 'DP') {
        html += `<path d="M 40,${yTop} L 180,${yBot}" stroke="${s.phase === 1 ? '#9CA3AF' : '#10B981'}" stroke-width="2" opacity="0.4" stroke-linecap="round"/>`;
        html += `<path d="M 40,${yBot} L 180,${yTop}" stroke="${s.phase === 1 ? '#9CA3AF' : '#10B981'}" stroke-width="2" opacity="0.4" stroke-linecap="round"/>`;
    } else {
        html += `<path d="M 40,${yTop} L 180,${yTop}" stroke="${s.phase === 1 ? '#9CA3AF' : '#F59E0B'}" stroke-width="2" opacity="0.4" stroke-linecap="round"/>`;
        html += `<path d="M 40,${yBot} L 180,${yBot}" stroke="${s.phase === 1 ? '#9CA3AF' : '#F59E0B'}" stroke-width="2" opacity="0.4" stroke-linecap="round"/>`;
    }
    html += `</svg>`;

    // Coluna 1 - Valores
    html += `<div style="display: flex; flex-direction: column; gap: 10px; z-index: 1; width: 120px; align-items: center;">`;
    if (s.phase === 1) html += getBox('valA', s.valA, null, null);
    else html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); text-align: center; height: 35px; display: flex; align-items: center;">${s.valA}</div>`;
    
    if (s.phase === 1) html += getBox('valC', s.valC, null, null);
    else html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); text-align: center; height: 35px; display: flex; align-items: center;">${s.valC}</div>`;
    html += `</div>`;

    // Coluna 2 - Valores
    html += `<div style="display: flex; flex-direction: column; gap: 10px; z-index: 1; width: 120px; align-items: center;">`;
    if (s.phase === 1) html += getBox('valB', s.valB, null, null);
    else html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); text-align: center; height: 35px; display: flex; align-items: center;">${s.valB}</div>`;
    
    if (s.phase === 1) html += getBox('valX', s.valX, null, null, 'color: #4F46E5;');
    else html += `<div style="font-size: 26px; font-weight: bold; color: #4F46E5; text-align: center; height: 35px; display: flex; align-items: center;">${s.valX}</div>`;
    html += `</div>`;

    html += `</div></div>`; // Fim da grelha

    // Cálculos prévios para Validação
    let a = parseFloat(s.valA.replace(',', '.'));
    let b = parseFloat(s.valB.replace(',', '.'));
    let c = parseFloat(s.valC.replace(',', '.'));
    
    let expCoef = s.relType === 'DP' ? a : c;
    let expV1 = s.relType === 'DP' ? c : a;
    let expV2 = b;
    let expProd = expV1 * expV2;

    let isCoefCorr = s.eqCoef !== '' ? parseFloat(s.eqCoef.replace(',','.')) === expCoef : null;
    
    let userF1 = parseFloat((s.eqF1 || '').replace(',', '.'));
    let userF2 = parseFloat((s.eqF2 || '').replace(',', '.'));
    
    let isF1Corr = null;
    let isF2Corr = null;
    
    if (s.eqF1 !== '') {
        isF1Corr = (userF1 === expV1 || userF1 === expV2);
    }
    if (s.eqF2 !== '') {
        if (s.eqF1 !== '') {
            isF2Corr = (userF1 === expV1 && userF2 === expV2) || (userF1 === expV2 && userF2 === expV1);
            isF1Corr = isF2Corr; 
        } else {
            isF2Corr = (userF2 === expV1 || userF2 === expV2);
        }
    }

    if (s.phase > 2) { isCoefCorr = true; isF1Corr = true; isF2Corr = true; }

    // ==========================================
    // FASE 2: Equação Algébrica
    // ==========================================
    if (s.phase >= 2) {
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
        
        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; opacity: ${s.phase > 2 ? 0.7 : 1};">`;
        if (s.phase === 2) {
            html += getBox('eqCoef', s.eqCoef, isCoefCorr, 'Com Incógnita');
            html += `<div style="font-size: 24px; font-weight: bold; color: #4F46E5;">${s.valX}</div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            html += getBox('eqF1', s.eqF1, isF1Corr, 'Fator 1');
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">&times;</div>`;
            html += getBox('eqF2', s.eqF2, isF2Corr, 'Fator 2');
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.eqCoef}<span style="color: #4F46E5;">${s.valX}</span></div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.eqF1} &times; ${s.eqF2}</div>`;
        }
        html += `</div>`;
    }

    // ==========================================
    // FASE 3 e 4: Divisão e Resultado Final
    // ==========================================
    if (s.phase >= 3) {
        let isTopCorr = s.divTop !== '' ? parseFloat(s.divTop.replace(',','.')) === expProd : null;
        let isBotCorr = s.divBot !== '' ? parseFloat(s.divBot.replace(',','.')) === expCoef : null;
        if (s.phase > 3) { isTopCorr = true; isBotCorr = true; }

        let expFinal = expProd / expCoef;
        let isFinalCorr = s.finalAns !== '' ? Math.abs(parseFloat(s.finalAns.replace(',','.')) - expFinal) < 0.01 : null;
        if (s.phase === 5) isFinalCorr = true;

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%; margin-top: 15px;">`;
        html += `<div style="font-size: 32px; font-weight: bold; color: #4F46E5;">${s.valX} = </div>`;
        
        // Fração Isolada
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 3) {
            html += getBox('divTop', s.divTop, isTopCorr);
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += getBox('divBot', s.divBot, isBotCorr);
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.divTop}</div>`;
            html += `<div style="width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.divBot}</div>`;
        }
        html += `</div>`;

        // Resposta Final
        if (s.phase >= 4) {
            html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;"> = </div>`;
            if (s.phase === 4) {
                html += getBox('finalAns', s.finalAns, isFinalCorr, 'Resultado Final');
            } else {
                html += `<div style="font-size: 36px; font-weight: bold; color: #10B981;">${s.finalAns}</div>`;
            }
        }
        
        html += `</div>`;
    }

    // ==========================================
    // DICAS DE RODAPÉ
    // ==========================================
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Insira os nomes e os dados. Selecione o Tipo. Pressione Enter)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Multiplique cruzado ou em linha inserindo os fatores exatos. Enter para validar)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Isole o <b>${s.valX}</b> passando o coeficiente a dividir. Enter para avançar)</div>`;
    else if (s.phase === 4) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Calcule a divisão final para descobrir a incógnita. Enter para carimbar)</div>`;

    html += `</div>`;
    s.el.innerHTML = html;

    // Selagem final "Quadro e Giz"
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

// =========================================
// REGRA DE TRÊS COMPOSTA (7º ANO) - TABELA DINÂMICA
// =========================================
window.clickRegra3Comp7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'regra3-comp-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.addRegra3CompCol = function(event) {
    const s = activeCalcState;
    if (s && s.operator === 'regra3-comp-7ano' && s.phase === 1) {
        event.stopPropagation();
        if (s.cols.length < 6) {
            s.cols.push({ title: '', v1: '', v2: '', rel: 'DP' });
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
    }
};

window.removeRegra3CompCol = function(event) {
    const s = activeCalcState;
    if (s && s.operator === 'regra3-comp-7ano' && s.phase === 1) {
        event.stopPropagation();
        if (s.cols.length > 3) {
            let removedIdx = s.cols.length - 1;
            s.cols.pop();
            // Evitar perder o foco se a caixa ativa estivesse na coluna eliminada
            if (s.activePart.startsWith(`col-${removedIdx}`)) {
                s.activePart = `col-${removedIdx - 1}-title`;
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
    }
};

window.toggleRegra3CompRel = function(idx, event) {
    const s = activeCalcState;
    if (s && s.operator === 'regra3-comp-7ano' && s.phase === 2) {
        event.stopPropagation();
        if (idx !== s.xColIdx) {
            s.cols[idx].rel = s.cols[idx].rel === 'DP' ? 'IP' : 'DP';
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
    }
};

function handleRegra3Comp7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            let allFilled = true;
            let xCount = 0;
            s.xColIdx = -1;
            s.xRowIdx = -1;
            
            s.cols.forEach((col, i) => {
                if (col.title.trim() === '') allFilled = false;
                if (col.v1.trim() === '') allFilled = false;
                if (col.v2.trim() === '') allFilled = false;
                
                if (col.v1.toLowerCase() === 'x') { xCount++; s.xColIdx = i; s.xRowIdx = 1; }
                if (col.v2.toLowerCase() === 'x') { xCount++; s.xColIdx = i; s.xRowIdx = 2; }
            });
            
            // Requer todos os campos preenchidos e exata 1 variável 'x'
            if (allFilled && xCount === 1) {
                s.phase = 2;
                s.activePart = ''; // Tira o foco para usar apenas os botões de DP/IP
            }
        } 
        else if (s.phase === 2) {
            // A fase 2 é de análise feita pelo aluno. Ao carregar Enter, ele avança, nós geramos a matemática baseada no DP/IP dele.
            s.phase = 3;
            s.activePart = 'eqRightTop';
        }
        else if (s.phase === 3) {
            let expRightTop = 1;
            let expRightBot = 1;
            
            s.cols.forEach((col, i) => {
                if (i !== s.xColIdx) {
                    let v1 = parseFloat(col.v1.replace(',', '.'));
                    let v2 = parseFloat(col.v2.replace(',', '.'));
                    if (col.rel === 'DP') {
                        expRightTop *= v1;
                        expRightBot *= v2;
                    } else { // IP inverte
                        expRightTop *= v2;
                        expRightBot *= v1;
                    }
                }
            });
            
            let userTop = parseFloat(s.eqRightTop.replace(',', '.'));
            let userBot = parseFloat(s.eqRightBot.replace(',', '.'));
            
            if (userTop === expRightTop && userBot === expRightBot) {
                s.phase = 4;
                s.activePart = 'finalAns';
            }
        }
        else if (s.phase === 4) {
            let expRightTop = 1;
            let expRightBot = 1;
            s.cols.forEach((col, i) => {
                if (i !== s.xColIdx) {
                    let v1 = parseFloat(col.v1.replace(',', '.'));
                    let v2 = parseFloat(col.v2.replace(',', '.'));
                    if (col.rel === 'DP') { expRightTop *= v1; expRightBot *= v2; } 
                    else { expRightTop *= v2; expRightBot *= v1; }
                }
            });
            
            let isXTop = s.xRowIdx === 1;
            let otherVal = isXTop ? parseFloat(s.cols[s.xColIdx].v2.replace(',', '.')) : parseFloat(s.cols[s.xColIdx].v1.replace(',', '.'));
            
            let expFinal = 0;
            if (isXTop) expFinal = (otherVal * expRightTop) / expRightBot;
            else expFinal = (otherVal * expRightBot) / expRightTop;
            
            let userFinal = parseFloat(s.finalAns.replace(',', '.'));
            if (!isNaN(userFinal) && Math.abs(userFinal - expFinal) < 0.01) {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    // Navegação Flexível da Grelha
    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.phase === 1) {
            s.cols.forEach((col, i) => {
                fields.push(`col-${i}-title`, `col-${i}-v1`, `col-${i}-v2`);
            });
        } else if (s.phase === 3) {
            fields = ['eqRightTop', 'eqRightBot'];
        }

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (!s.activePart) return;
    
    // Tratamento de digitação dinâmico
    let parts = s.activePart.split('-');
    let val = '';
    
    if (s.phase === 1 && parts[0] === 'col') {
        let colIdx = parseInt(parts[1], 10);
        let prop = parts[2]; // 'title', 'v1' ou 'v2'
        val = s.cols[colIdx][prop];
        
        if (prop === 'title') {
            if (e.key.length === 1 && /^[a-zA-ZÀ-ÿ0-9 .]$/.test(e.key)) {
                e.preventDefault();
                if (val.length < 15) s.cols[colIdx][prop] += e.key;
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault(); s.cols[colIdx][prop] = val.slice(0, -1);
            }
        } else {
            // Em v1 ou v2 permitimos números ou a letra 'x'
            if (/^[0-9]$/.test(e.key)) {
                e.preventDefault(); if (val.length < 8) s.cols[colIdx][prop] += e.key;
            } else if ((e.key === 'x' || e.key === 'X') && val === '') {
                e.preventDefault(); s.cols[colIdx][prop] = 'x';
            } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
                e.preventDefault();
                if (val === '') s.cols[colIdx][prop] = '0,';
                else s.cols[colIdx][prop] += ',';
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault(); s.cols[colIdx][prop] = val.slice(0, -1);
            }
        }
    } 
    else if (s.phase >= 3) {
        val = s[s.activePart] || '';
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault(); if (val.length < 10) s[s.activePart] += e.key;
        } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
            e.preventDefault();
            if (val === '') s[s.activePart] = '0,';
            else s[s.activePart] += ',';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = val.slice(0, -1);
        }
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderRegra3Comp7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 500px;">`;

    const getBox = (part, val, isCorrect, hint, extraStyle = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 5) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center;">
            ${hint ? `<div style="font-size:11px; color:#6B7280; font-weight:600; white-space:nowrap; margin-bottom:4px;">${hint}</div>` : ''}
            <div onclick="clickRegra3Comp7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 38px; padding: 2px 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 22px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${extraStyle}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="display: flex; align-items: center; justify-content: space-between; width: 100%; border-bottom: 2px solid #E5E7EB; padding-bottom: 8px;">`;
    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Regra de Três Composta</div>`;
    
    if (s.phase === 1) {
        html += `<div style="display: flex; gap: 10px;">`;
        if (s.cols.length > 3) html += `<button onclick="removeRegra3CompCol(event)" style="font-size: 13px; font-weight: bold; padding: 4px 10px; border-radius: 6px; background: #FEF2F2; color: #EF4444; border: 1px dashed #F87171; cursor: pointer;">- Coluna</button>`;
        if (s.cols.length < 6) html += `<button onclick="addRegra3CompCol(event)" style="font-size: 13px; font-weight: bold; padding: 4px 10px; border-radius: 6px; background: #EEF2FF; color: #4F46E5; border: 1px dashed #818CF8; cursor: pointer;">+ Coluna</button>`;
        html += `</div>`;
    }
    html += `</div>`;

    // ==========================================
    // FASE 1 e 2: Grelha de Grandezas
    // ==========================================
    html += `<div style="display: flex; gap: 15px; margin-top: 10px; flex-wrap: wrap; justify-content: center;">`;
    
    s.cols.forEach((col, i) => {
        let isXCol = (s.phase > 1 && s.xColIdx === i);
        let borderBox = isXCol ? 'border: 2px dashed #4F46E5; border-radius: 8px; padding: 10px;' : 'padding: 10px; border: 2px dashed transparent;';
        let bgBox = isXCol ? 'background: rgba(79, 70, 229, 0.05);' : 'background: transparent;';
        
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px; ${borderBox} ${bgBox}">`;
        
        if (s.phase === 1) html += getBox(`col-${i}-title`, col.title, null, null, 'border: 2px dashed #9CA3AF; width: 120px; font-size: 14px; min-height: 35px;');
        else html += `<div style="font-size: 14px; font-weight: 600; color: #4B5563; text-align: center; text-transform: uppercase;">${col.title}</div>`;

        let v1Col = col.v1 === 'x' || col.v1 === 'X' ? 'color: #4F46E5;' : '';
        if (s.phase === 1) html += getBox(`col-${i}-v1`, col.v1, null, null, v1Col);
        else html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); text-align: center; min-height: 35px; ${v1Col}">${col.v1}</div>`;

        let v2Col = col.v2 === 'x' || col.v2 === 'X' ? 'color: #4F46E5;' : '';
        if (s.phase === 1) html += getBox(`col-${i}-v2`, col.v2, null, null, v2Col);
        else html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); text-align: center; min-height: 35px; ${v2Col}">${col.v2}</div>`;
        
        if (s.phase >= 2) {
            html += `<div style="margin-top: 5px;">`;
            if (isXCol) {
                html += `<div style="font-size: 13px; font-weight: bold; color: #4F46E5; background: #EEF2FF; border: 2px solid #C7D2FE; padding: 4px 15px; border-radius: 6px;">Ref. &darr;</div>`;
            } else {
                let text = col.rel === 'DP' ? 'DP &darr;' : 'IP &uarr;';
                let btnCol = col.rel === 'DP' ? '#10B981' : '#F59E0B';
                let btnBg = col.rel === 'DP' ? '#D1FAE5' : '#FEF3C7';
                
                if (s.phase === 2) {
                    html += `<div onclick="toggleRegra3CompRel(${i}, event)" style="font-size: 13px; font-weight: bold; color: ${btnCol}; background: ${btnBg}; border: 2px solid ${btnCol}; padding: 4px 15px; border-radius: 6px; cursor: pointer; transition: all 0.2s;">${text}</div>`;
                } else {
                    html += `<div style="font-size: 13px; font-weight: bold; color: ${btnCol}; background: ${btnBg}; border: 2px solid ${btnCol}; padding: 4px 15px; border-radius: 6px;">${text}</div>`;
                }
            }
            html += `</div>`;
        }
        html += `</div>`;
    });
    html += `</div>`;

    // ==========================================
    // FASE 3 e 4: Equação (Multiplicação e Regra 3 Simples)
    // ==========================================
    if (s.phase >= 3) {
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 15px 0;"></div>`;
        
        let xCol = s.cols[s.xColIdx];
        let isXTop = s.xRowIdx === 1;
        let leftTop = xCol.v1; 
        let leftBot = xCol.v2;

        let expRightTop = 1;
        let expRightBot = 1;
        
        let fractionsHtml = '';
        let fracCount = 0;
        
        s.cols.forEach((col, i) => {
            if (i !== s.xColIdx) {
                let v1 = parseFloat(col.v1.replace(',', '.'));
                let v2 = parseFloat(col.v2.replace(',', '.'));
                let tVal, bVal, fColor;
                
                if (col.rel === 'DP') { 
                    expRightTop *= v1; 
                    expRightBot *= v2; 
                    tVal = col.v1; 
                    bVal = col.v2;
                    fColor = 'var(--pencil-color)';
                } else { 
                    // Se for Inversamente Proporcional, INVERTE visualmente e muda a cor
                    expRightTop *= v2; 
                    expRightBot *= v1; 
                    tVal = col.v2; 
                    bVal = col.v1;
                    fColor = '#F59E0B'; 
                }
                
                if (fracCount > 0) {
                    fractionsHtml += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">&times;</div>`;
                }
                
                fractionsHtml += `<div style="display: flex; flex-direction: column; align-items: center;">`;
                fractionsHtml += `<div style="font-size: 24px; font-weight: bold; color: ${fColor}; padding: 0 5px;">${tVal}</div>`;
                fractionsHtml += `<div style="width: 100%; height: 3px; background-color: ${fColor}; border-radius: 2px; margin: 4px 0;"></div>`;
                fractionsHtml += `<div style="font-size: 24px; font-weight: bold; color: ${fColor}; padding: 0 5px;">${bVal}</div>`;
                fractionsHtml += `</div>`;
                
                fracCount++;
            }
        });

        let isTopCorr = s.eqRightTop !== '' ? parseFloat(s.eqRightTop.replace(',','.')) === expRightTop : null;
        let isBotCorr = s.eqRightBot !== '' ? parseFloat(s.eqRightBot.replace(',','.')) === expRightBot : null;
        if (s.phase >= 4) { isTopCorr = true; isBotCorr = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; flex-wrap: wrap;">`;
        
        // Membro Esquerdo (A Fração do X)
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        let topCol = leftTop.toLowerCase() === 'x' ? '#4F46E5' : 'var(--pencil-color)';
        let botCol = leftBot.toLowerCase() === 'x' ? '#4F46E5' : 'var(--pencil-color)';
        html += `<div style="font-size: 26px; font-weight: bold; color: ${topCol}; padding: 0 5px;">${leftTop}</div>`;
        html += `<div style="width: 100%; min-width: 45px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
        html += `<div style="font-size: 26px; font-weight: bold; color: ${botCol}; padding: 0 5px;">${leftBot}</div>`;
        html += `</div>`;

        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;

        // As frações estruturadas passo a passo
        html += fractionsHtml;
        
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;

        // Membro Direito Resultante (Regra de 3 Simples view)
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 3) {
            html += getBox('eqRightTop', s.eqRightTop, isTopCorr, 'Multiplique de cima');
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 6px 0;"></div>`;
            html += getBox('eqRightBot', s.eqRightBot, isBotCorr, 'Multiplique de baixo');
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.eqRightTop}</div>`;
            html += `<div style="width: 100%; min-width: 50px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.eqRightBot}</div>`;
        }
        html += `</div>`;
        html += `</div>`; // Fecho flex horizontal Fase 3

        // Fase 4: Resolução Final do X
        if (s.phase >= 4) {
            let otherVal = isXTop ? parseFloat(xCol.v2.replace(',', '.')) : parseFloat(xCol.v1.replace(',', '.'));
            let expFinal = 0;
            
            // Regra de Três Simples a partir da estrutura resultante:
            // x/A = B/C  ->  x = (A * B) / C
            // A/x = B/C  ->  x = (A * C) / B
            if (isXTop) expFinal = (otherVal * expRightTop) / expRightBot;
            else expFinal = (otherVal * expRightBot) / expRightTop;
            
            let isFinalCorr = s.finalAns !== '' ? Math.abs(parseFloat(s.finalAns.replace(',','.')) - expFinal) < 0.01 : null;
            if (s.phase === 5) isFinalCorr = true;

            html += `<div style="width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; margin-top: 15px;">`;
            html += `<div style="font-size: 13px; font-weight: 600; color: #6B7280; margin-bottom: 5px;">Resultado Final</div>`;
            html += `<div style="display: flex; align-items: center;">`;
            html += `<div style="font-size: 28px; font-weight: bold; color: #4F46E5;">x =</div>`;
            
            if (s.phase === 4) {
                html += getBox('finalAns', s.finalAns, isFinalCorr, null, 'margin-left: 10px;');
            } else {
                html += `<div style="font-size: 30px; font-weight: bold; color: #10B981; margin-left: 10px; border: 2px solid transparent; padding: 2px 10px;">${s.finalAns}</div>`;
            }
            html += `</div></div>`;
        }
    }

    // ==========================================
    // DICAS DE RODAPÉ
    // ==========================================
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Insira os nomes, dados e o 'x'. Crie/Remova colunas. Pressione Enter)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Clique nos botões para definir DP ou IP para cada coluna em relação ao 'x'. Enter para validar)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Se for DP mantém, se for IP inverte. Multiplique as restantes colunas. Enter para avançar)</div>`;
    else if (s.phase === 4) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Resolva a Regra de 3 Simples resultante e insira o valor final de 'x'. Enter para carimbar)</div>`;

    html += `</div>`;
    s.el.innerHTML = html;

    // Selagem final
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

// =========================================
// PORCENTAGEM: TAXA E VARIAÇÃO (7º ANO)
// =========================================
window.clickPorcentagem7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'porcentagem-7ano') {
        event.stopPropagation();
        
        if (activeCalcState.phase === 1 && part.startsWith('menu_')) {
            activeCalcState.activePart = part;
        } else if (activeCalcState.phase === 2 && part === 'toggle_var') {
            activeCalcState.isIncrease = !activeCalcState.isIncrease;
        } else {
            activeCalcState.activePart = part;
        }
        
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handlePorcentagem7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.mode === 'menu') {
            s.mode = s.activePart === 'menu_taxa' ? 'taxa' : 'variacao';
            s.phase = 2;
            s.activePart = 'val1';
        } 
        else if (s.mode === 'taxa') {
            if (s.phase === 2 && s.val1 !== '' && s.val2 !== '' && s.val2 !== '0') {
                s.phase = 3;
                s.activePart = 'decVal';
            } else if (s.phase === 3) {
                let v1 = parseFloat(s.val1.replace(',', '.'));
                let v2 = parseFloat(s.val2.replace(',', '.'));
                let expDec = v1 / v2;
                let uDec = parseFloat(s.decVal.replace(',', '.'));
                
                if (Math.abs(uDec - expDec) < 0.01) {
                    s.phase = 4;
                    s.activePart = 'percVal';
                }
            } else if (s.phase === 4) {
                let userDec = parseFloat(s.decVal.replace(',', '.'));
                let expPerc = userDec * 100;
                let uPerc = parseFloat(s.percVal.replace(',', '.'));
                
                if (Math.abs(uPerc - expPerc) < 0.01) {
                    s.phase = 5;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        }
        else if (s.mode === 'variacao') {
            if (s.phase === 2 && s.val1 !== '' && s.val2 !== '') {
                s.phase = 3;
                s.activePart = 'varVal';
            } else if (s.phase === 3) {
                let base = parseFloat(s.val1.replace(',', '.'));
                let perc = parseFloat(s.val2.replace(',', '.'));
                let expVar = (base * perc) / 100;
                let uVar = parseFloat(s.varVal.replace(',', '.'));
                
                if (Math.abs(uVar - expVar) < 0.01) {
                    s.phase = 4;
                    s.activePart = 'finalVal';
                }
            } else if (s.phase === 4) {
                let base = parseFloat(s.val1.replace(',', '.'));
                let perc = parseFloat(s.val2.replace(',', '.'));
                let expVar = (base * perc) / 100;
                let expFinal = s.isIncrease ? base + expVar : base - expVar;
                let uFinal = parseFloat(s.finalVal.replace(',', '.'));
                
                if (Math.abs(uFinal - expFinal) < 0.01) {
                    s.phase = 5;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            s.activePart = s.activePart === 'menu_taxa' ? 'menu_variacao' : 'menu_taxa';
        } else if (s.phase === 2) {
            s.activePart = s.activePart === 'val1' ? 'val2' : 'val1';
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (!s.activePart) return;

    let val = s[s.activePart] || '';
    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 8) s[s.activePart] += e.key;
    } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
        e.preventDefault();
        if (val === '') s[s.activePart] = '0,';
        else s[s.activePart] += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderPorcentagem7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect, hint, extraStyle = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 5) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center;">
            ${hint ? `<div style="font-size:11px; color:#6B7280; font-weight:600; white-space:nowrap; margin-bottom:4px;">${hint}</div>` : ''}
            <div onclick="clickPorcentagem7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 40px; padding: 2px 10px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${extraStyle}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Estudo da Porcentagem</div>`;
        html += `<div style="display: flex; gap: 20px; margin-top: 5px;">`;
        
        let actTaxa = s.activePart === 'menu_taxa';
        html += `<div onclick="clickPorcentagem7AnoPart('menu_taxa', event)" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 150px; height: 100px; border-radius: 8px; border: 2px solid ${actTaxa ? '#4F46E5' : '#D1D5DB'}; background: ${actTaxa ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; cursor: pointer; transition: all 0.2s; text-align: center; padding: 10px;">
            <div style="font-size: 26px; color: var(--pencil-color);"><i class="fas fa-divide"></i></div>
            <div style="font-size: 14px; font-weight: 600; color: var(--pencil-color); margin-top: 6px;">Descobrir a Taxa (%)</div>
        </div>`;

        let actVar = s.activePart === 'menu_variacao';
        html += `<div onclick="clickPorcentagem7AnoPart('menu_variacao', event)" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 150px; height: 100px; border-radius: 8px; border: 2px solid ${actVar ? '#4F46E5' : '#D1D5DB'}; background: ${actVar ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; cursor: pointer; transition: all 0.2s; text-align: center; padding: 10px;">
            <div style="font-size: 26px; color: var(--pencil-color);"><i class="fas fa-tags"></i></div>
            <div style="font-size: 14px; font-weight: 600; color: var(--pencil-color); margin-top: 6px;">Aumento ou Desconto</div>
        </div>`;

        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Use as setas para escolher e prima Enter)</div>`;
    } 
    else if (s.mode === 'taxa') {
        // ==========================================
        // MODO 1: DESCOBRIR A TAXA PERCENTUAL
        // ==========================================
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Descobrir a Taxa (%)</div>`;

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 20px; width: 100%; margin-top: 10px;">`;
        
        // Passo 1: A Fração
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 2) {
            html += getBox('val1', s.val1, null, 'Parte');
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 6px 0;"></div>`;
            html += getBox('val2', s.val2, null, 'Total (Referência)');
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.val1}</div>`;
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 3px 0;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.val2}</div>`;
        }
        html += `</div>`;

        // Passo 2: O Decimal
        if (s.phase >= 3) {
            let v1 = parseFloat(s.val1.replace(',', '.'));
            let v2 = parseFloat(s.val2.replace(',', '.'));
            let expDec = v1 / v2;
            let uDec = parseFloat(s.decVal.replace(',', '.'));
            let isDecCorr = s.decVal !== '' ? Math.abs(uDec - expDec) < 0.01 : null;
            if (s.phase >= 4) isDecCorr = true;

            html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            
            if (s.phase === 3) {
                html += getBox('decVal', s.decVal, isDecCorr, 'Forma Decimal');
            } else {
                html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">${s.decVal}</div>`;
            }
        }

        // Passo 3: A Percentagem Final
        if (s.phase >= 4) {
            let userDec = parseFloat(s.decVal.replace(',', '.'));
            let expPerc = userDec * 100;
            let uPerc = parseFloat(s.percVal.replace(',', '.'));
            let isPercCorr = s.percVal !== '' ? Math.abs(uPerc - expPerc) < 0.01 : null;
            if (s.phase === 5) isPercCorr = true;

            html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(79, 70, 229, 0.08); padding: 5px 15px; border-radius: 12px; margin: 0 10px;">`;
            html += `<div style="font-size: 14px; font-weight: bold; color: #4F46E5;">&times; 100</div>`;
            html += `</div>`;

            html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            html += `<div style="display: flex; align-items: baseline; gap: 5px;">`;
            if (s.phase === 4) {
                html += getBox('percVal', s.percVal, isPercCorr, 'Taxa Final');
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">%</div>`;
            } else {
                html += `<div style="font-size: 36px; font-weight: bold; color: #10B981;">${s.percVal}%</div>`;
            }
            html += `</div>`;
        }
        
        html += `</div>`;

        if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Insira a parte e o total. Enter para validar)</div>`;
        else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Divida a parte pelo total para encontrar a Forma Decimal. Ex: 0,25)</div>`;
        else if (s.phase === 4) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Multiplique por 100 para transformar em Taxa Percentual. Enter para carimbar)</div>`;

    } 
    else if (s.mode === 'variacao') {
        // ==========================================
        // MODO 2: AUMENTO OU DESCONTO
        // ==========================================
        let titleStr = s.isIncrease ? 'Aumento Percentual' : 'Desconto Percentual';
        let titleCol = s.isIncrease ? '#10B981' : '#EF4444';
        
        if (s.phase === 2) {
            html += `<div style="display: flex; align-items: center; justify-content: space-between; width: 100%; border-bottom: 2px solid #E5E7EB; padding-bottom: 8px;">`;
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Variação Percentual</div>`;
            
            let btnBg = s.isIncrease ? '#D1FAE5' : '#FEF2F2';
            let btnText = s.isIncrease ? 'AUMENTO <i class="fas fa-arrow-up"></i>' : 'DESCONTO <i class="fas fa-arrow-down"></i>';
            html += `<div onclick="clickPorcentagem7AnoPart('toggle_var', event)" style="font-size: 14px; font-weight: bold; color: ${titleCol}; background: ${btnBg}; border: 2px solid ${titleCol}; padding: 6px 15px; border-radius: 6px; cursor: pointer; transition: all 0.2s;">${btnText}</div>`;
            html += `</div>`;
        } else {
            html += `<div style="font-weight:600; color:${titleCol}; font-size:20px; margin-bottom:10px;">${titleStr}</div>`;
        }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 20px; width: 100%; margin-top: 10px;">`;
        
        // Fase 2: Input de Dados
        html += `<div style="display: flex; flex-direction: column; gap: 15px;">`;
        html += `<div style="display: flex; align-items: center; gap: 15px; justify-content: flex-end;">`;
        html += `<div style="font-size: 15px; font-weight: 500; color: #6B7280;">Valor Inicial:</div>`;
        if (s.phase === 2) html += getBox('val1', s.val1);
        else html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); width: 80px; text-align: center;">${s.val1}</div>`;
        html += `</div>`;
        
        html += `<div style="display: flex; align-items: center; gap: 15px; justify-content: flex-end;">`;
        html += `<div style="font-size: 15px; font-weight: 500; color: #6B7280;">Taxa (%):</div>`;
        if (s.phase === 2) {
            html += `<div style="display: flex; align-items: baseline; gap: 5px;">`;
            html += getBox('val2', s.val2);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">%</div>`;
            html += `</div>`;
        } else {
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); width: 80px; text-align: center;">${s.val2}%</div>`;
        }
        html += `</div>`;
        html += `</div>`;

        // Fase 3 e 4: Resolução Algébrica
        if (s.phase >= 3) {
            let base = parseFloat(s.val1.replace(',', '.'));
            let perc = parseFloat(s.val2.replace(',', '.'));
            let expVar = (base * perc) / 100;
            let uVar = parseFloat(s.varVal.replace(',', '.'));
            let isVarCorr = s.varVal !== '' ? Math.abs(uVar - expVar) < 0.01 : null;
            if (s.phase >= 4) isVarCorr = true;

            html += `<div style="width: 2px; height: 100px; background-color: #E5E7EB; margin: 0 10px;"></div>`;
            
            html += `<div style="display: flex; flex-direction: column; gap: 15px;">`;
            
            // 1º Passo: Descobrir o valor do desconto/aumento
            html += `<div style="display: flex; align-items: center; gap: 10px;">`;
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            html += `<div style="font-size: 18px; font-weight: bold; color: var(--pencil-color);">${s.val2}</div>`;
            html += `<div style="width: 35px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 18px; font-weight: bold; color: var(--pencil-color);">100</div>`;
            html += `</div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">&times; ${s.val1} =</div>`;
            
            if (s.phase === 3) {
                html += getBox('varVal', s.varVal, isVarCorr, 'Variação');
            } else {
                html += `<div style="font-size: 24px; font-weight: bold; color: ${titleCol};">${s.varVal}</div>`;
            }
            html += `</div>`;

            // 2º Passo: Adicionar ou Subtrair ao valor inicial
            if (s.phase >= 4) {
                let expFinal = s.isIncrease ? base + expVar : base - expVar;
                let uFinal = parseFloat(s.finalVal.replace(',', '.'));
                let isFinalCorr = s.finalAns !== '' ? Math.abs(uFinal - expFinal) < 0.01 : null;
                if (s.phase === 5) isFinalCorr = true;

                let opSymbol = s.isIncrease ? '+' : '-';

                html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 5px;">`;
                html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">${s.val1} <span style="color: ${titleCol};">${opSymbol} ${s.varVal}</span> =</div>`;
                
                if (s.phase === 4) {
                    html += getBox('finalVal', s.finalVal, isFinalCorr, 'Valor Final');
                } else {
                    html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.finalVal}</div>`;
                }
                html += `</div>`;
            }
            html += `</div>`;
        }
        
        html += `</div>`;

        if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Insira os dados, clique no botão para definir Aumento/Desconto e prima Enter)</div>`;
        else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Calcule apenas o valor da variação. Multiplique pela taxa e divida por 100)</div>`;
        else if (s.phase === 4) {
            let txtOp = s.isIncrease ? 'some' : 'subtraia';
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Agora ${txtOp} a variação ao valor inicial para descobrir o Resultado Final)</div>`;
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

// =========================================
// PROBABILIDADE BÁSICA (7º ANO)
// =========================================
window.clickProbabilidade7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'probabilidade-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleProbabilidade7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.nE !== '' && s.nS !== '' && s.nS !== '0') {
            s.phase = 2;
            s.activePart = 'fracTop';
        } 
        else if (s.phase === 2) {
            let isTopCorr = s.fracTop === s.nE;
            let isBotCorr = s.fracBot === s.nS;
            if (isTopCorr && isBotCorr) {
                s.phase = 3;
                s.activePart = 'decVal';
            }
        } 
        else if (s.phase === 3) {
            let vTop = parseFloat(s.nE.replace(',', '.'));
            let vBot = parseFloat(s.nS.replace(',', '.'));
            let expDec = vTop / vBot;
            let uDec = parseFloat(s.decVal.replace(',', '.'));
            
            if (!isNaN(uDec) && Math.abs(uDec - expDec) < 0.01) {
                s.phase = 4;
                s.activePart = 'percVal';
            }
        }
        else if (s.phase === 4) {
            // Usa o decimal do ecrã para evitar rasteiras de arredondamento
            let uDec = parseFloat(s.decVal.replace(',', '.'));
            let expPerc = uDec * 100;
            let uPerc = parseFloat(s.percVal.replace(',', '.'));
            
            if (!isNaN(uPerc) && Math.abs(uPerc - expPerc) < 0.01) {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.phase === 1) fields = ['nE', 'nS'];
        else if (s.phase === 2) fields = ['fracTop', 'fracBot'];

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (!s.activePart) return;

    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 5) s[s.activePart] += e.key;
    } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
        e.preventDefault();
        if (val === '') s[s.activePart] = '0,';
        else s[s.activePart] += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderProbabilidade7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 450px;">`;

    const getBox = (part, val, isCorrect, hint, extraStyle = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 5) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center;">
            ${hint ? `<div style="font-size:11px; color:#6B7280; font-weight:600; white-space:nowrap; margin-bottom:4px;">${hint}</div>` : ''}
            <div onclick="clickProbabilidade7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 40px; padding: 2px 10px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${extraStyle}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Cálculo de Probabilidade</div>`;

    // ==========================================
    // FASE 1: Casos Favoráveis e Possíveis
    // ==========================================
    let opacPhase1 = s.phase > 1 ? 0.7 : 1;
    html += `<div style="display: flex; gap: 30px; align-items: center; justify-content: center; width: 100%; opacity: ${opacPhase1};">`;
    
    // Casos Favoráveis n(E)
    html += `<div style="display: flex; align-items: center; gap: 10px;">`;
    html += `<div style="font-size: 18px; font-weight: 600; color: #4F46E5;">n(E) =</div>`;
    if (s.phase === 1) html += getBox('nE', s.nE, null, 'Favoráveis');
    else html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.nE}</div>`;
    html += `</div>`;
    
    // Casos Possíveis n(S) / Omega
    html += `<div style="display: flex; align-items: center; gap: 10px;">`;
    html += `<div style="font-size: 18px; font-weight: 600; color: #10B981;">n(&Omega;) =</div>`;
    if (s.phase === 1) html += getBox('nS', s.nS, null, 'Possíveis (Total)');
    else html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.nS}</div>`;
    html += `</div>`;
    
    html += `</div>`;

    // ==========================================
    // FASES 2, 3, 4: Equação (Fração, Decimal, Percentagem)
    // ==========================================
    if (s.phase >= 2) {
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
        
        let isTopCorr = s.fracTop !== '' ? s.fracTop === s.nE : null;
        let isBotCorr = s.fracBot !== '' ? s.fracBot === s.nS : null;
        if (s.phase > 2) { isTopCorr = true; isBotCorr = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; flex-wrap: wrap;">`;
        
        // P(E) = 
        html += `<div style="font-size: 26px; font-weight: bold; color: #4B5563; margin-right: 5px;">P(E) =</div>`;
        
        // A Fração
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 2) {
            html += getBox('fracTop', s.fracTop, isTopCorr, 'n(E)');
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 6px 0;"></div>`;
            html += getBox('fracBot', s.fracBot, isBotCorr, 'n(&Omega;)');
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.fracTop}</div>`;
            html += `<div style="width: 45px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.fracBot}</div>`;
        }
        html += `</div>`;

        // O Decimal
        if (s.phase >= 3) {
            let vTop = parseFloat(s.nE.replace(',', '.'));
            let vBot = parseFloat(s.nS.replace(',', '.'));
            let expDec = vTop / vBot;
            let uDec = parseFloat(s.decVal.replace(',', '.'));
            
            let isDecCorr = s.decVal !== '' ? Math.abs(uDec - expDec) < 0.01 : null;
            if (s.phase > 3) isDecCorr = true;

            html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            
            if (s.phase === 3) {
                html += getBox('decVal', s.decVal, isDecCorr, 'Decimal');
            } else {
                html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.decVal}</div>`;
            }
        }

        // A Porcentagem
        if (s.phase >= 4) {
            let uDec = parseFloat(s.decVal.replace(',', '.'));
            let expPerc = uDec * 100;
            let uPerc = parseFloat(s.percVal.replace(',', '.'));
            
            let isPercCorr = s.percVal !== '' ? Math.abs(uPerc - expPerc) < 0.01 : null;
            if (s.phase === 5) isPercCorr = true;

            html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            html += `<div style="display: flex; align-items: baseline; gap: 5px;">`;
            if (s.phase === 4) {
                html += getBox('percVal', s.percVal, isPercCorr, 'Porcentagem');
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">%</div>`;
            } else {
                html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.percVal}%</div>`;
            }
            html += `</div>`;
        }
        
        html += `</div>`;
    }

    // ==========================================
    // DICAS DE RODAPÉ
    // ==========================================
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Insira os Casos Favoráveis e o Total de Casos Possíveis. Enter para validar)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Monte a fração da Probabilidade: <b>P(E) = n(E) / n(&Omega;)</b>. Enter para avançar)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Divida os valores para encontrar a Forma Decimal. Ex: 0,25. Enter para validar)</div>`;
    else if (s.phase === 4) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Multiplique por 100 para transformar em Taxa Percentual. Enter para carimbar)</div>`;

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

// =========================================
// ESTATÍSTICA (TABELA E GRÁFICO CIRCULAR) - 7º ANO
// =========================================
window.clickEstatistica7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'estatistica-7ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleEstatistica7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.catsInput !== '' && s.valsInput !== '') {
            let cats = s.catsInput.split(',').map(c => c.trim()).filter(c => c !== '');
            let vals = s.valsInput.split(',').map(v => parseInt(v.trim(), 10)).filter(v => !isNaN(v));
            
            // Requer o mesmo número de categorias e valores
            if (cats.length > 0 && cats.length === vals.length) {
                s.parsedCats = cats;
                s.parsedVals = vals;
                s.percAns = new Array(cats.length).fill('');
                s.phase = 2;
                s.activePart = 'totalAns';
            }
        } 
        else if (s.phase === 2) {
            let expectedTotal = s.parsedVals.reduce((sum, val) => sum + val, 0);
            let userTotal = parseInt(s.totalAns, 10);
            
            if (userTotal === expectedTotal) {
                s.phase = 3;
                s.activePart = 'percAns-0';
            }
        } 
        else if (s.phase === 3) {
            let expectedTotal = s.parsedVals.reduce((sum, val) => sum + val, 0);
            let allCorrect = true;
            
            for (let i = 0; i < s.parsedVals.length; i++) {
                let expPerc = (s.parsedVals[i] / expectedTotal) * 100;
                let userPerc = parseFloat(s.percAns[i].replace(',', '.'));
                // Margem para possíveis dízimas e arredondamentos
                if (isNaN(userPerc) || Math.abs(userPerc - expPerc) > 1.5) {
                    allCorrect = false;
                }
            }
            
            if (allCorrect) {
                s.phase = 4; // Finalizado (Carimba a tabela e o Gráfico Circular)
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            s.activePart = s.activePart === 'catsInput' ? 'valsInput' : 'catsInput';
        } else if (s.phase === 3) {
            let idx = parseInt(s.activePart.split('-')[1], 10);
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = `percAns-${(idx + 1) % s.percAns.length}`;
            } else {
                s.activePart = `percAns-${(idx - 1 + s.percAns.length) % s.percAns.length}`;
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (!s.activePart) return;
    let val = '';
    
    if (s.phase === 1) val = s[s.activePart];
    else if (s.phase === 2) val = s.totalAns;
    else if (s.phase === 3) val = s.percAns[parseInt(s.activePart.split('-')[1], 10)];

    if (s.activePart === 'catsInput') {
        // Letras, números e vírgulas para categorias
        if (e.key.length === 1 && /^[a-zA-ZÀ-ÿ0-9, \-]$/.test(e.key)) {
            e.preventDefault(); if (val.length < 50) val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); val = val.slice(0, -1);
        }
    } else {
        // Inputs Numéricos (Total, Frequências ou Percentagens)
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault(); if (val.length < 20) val += e.key;
        } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
            e.preventDefault();
            if (val === '') val = '0,'; else val += ',';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); val = val.slice(0, -1);
        }
    }

    if (s.phase === 1) s[s.activePart] = val;
    else if (s.phase === 2) s.totalAns = val;
    else if (s.phase === 3) s.percAns[parseInt(s.activePart.split('-')[1], 10)] = val;

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderEstatistica7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 450px;">`;

    const getBox = (part, val, isCorrect, minW, hint = null) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 4) border = 'transparent'; 
        
        return `<div style="position:relative; display:flex; flex-direction:column; align-items:center;">
            ${hint ? `<div style="font-size:11px; color:#6B7280; font-weight:600; white-space:nowrap; margin-bottom:4px;">${hint}</div>` : ''}
            <div onclick="clickEstatistica7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 40px; padding: 4px 10px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 20px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Construir Tabela de Frequências</div>`;
        html += `<div style="display: flex; flex-direction: column; gap: 15px; width: 100%;">`;
        
        html += `<div style="display: flex; align-items: center; justify-content: space-between; gap: 10px;">`;
        html += `<div style="font-size: 15px; font-weight: 500; color: #4B5563; min-width: 100px;">Categorias:</div>`;
        html += getBox('catsInput', s.catsInput, null, '250px');
        html += `</div>`;
        
        html += `<div style="display: flex; align-items: center; justify-content: space-between; gap: 10px;">`;
        html += `<div style="font-size: 15px; font-weight: 500; color: #4B5563; min-width: 100px;">Frequências:</div>`;
        html += getBox('valsInput', s.valsInput, null, '250px');
        html += `</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px; text-align: center;">(Insira categorias e os respetivos valores absolutos separados por vírgula)</div>`;
    } 
    else {
        html += `<div style="display: flex; gap: 30px; align-items: flex-start; justify-content: center; width: 100%; flex-wrap: wrap;">`;
        
        // ==========================================
        // TABELA DE FREQUÊNCIAS
        // ==========================================
        html += `<div style="display: flex; flex-direction: column; border: 2px solid #E5E7EB; border-radius: 8px; overflow: hidden;">`;
        
        // Cabeçalho da Tabela
        html += `<div style="display: flex; background: rgba(79, 70, 229, 0.05); font-weight: 600; color: #4F46E5; font-size: 16px; text-align: center; border-bottom: 2px solid #E5E7EB;">`;
        html += `<div style="width: 120px; padding: 10px; border-right: 1px solid #E5E7EB;">Categoria</div>`;
        html += `<div style="width: 80px; padding: 10px; border-right: 1px solid #E5E7EB;">Freq. Abs</div>`;
        if (s.phase >= 3) html += `<div style="width: 100px; padding: 10px;">Freq. Rel (%)</div>`;
        html += `</div>`;
        
        let expectedTotal = s.parsedVals.reduce((sum, val) => sum + val, 0);

        // Linhas de Dados
        for (let i = 0; i < s.parsedCats.length; i++) {
            html += `<div style="display: flex; font-size: 18px; font-weight: 500; color: var(--pencil-color); text-align: center; border-bottom: 1px solid #F3F4F6;">`;
            html += `<div style="width: 120px; padding: 10px; border-right: 1px solid #E5E7EB; display: flex; align-items: center; justify-content: center;">${s.parsedCats[i]}</div>`;
            html += `<div style="width: 80px; padding: 10px; border-right: 1px solid #E5E7EB; display: flex; align-items: center; justify-content: center; font-weight: bold;">${s.parsedVals[i]}</div>`;
            
            // Frequência Relativa
            if (s.phase >= 3) {
                let expPerc = (s.parsedVals[i] / expectedTotal) * 100;
                let uPerc = parseFloat(s.percAns[i].replace(',', '.'));
                let isPercCorr = s.percAns[i] !== '' ? (Math.abs(uPerc - expPerc) < 1.5) : null;
                if (s.phase === 4) isPercCorr = true;

                html += `<div style="width: 100px; padding: 8px; display: flex; align-items: center; justify-content: center;">`;
                html += getBox(`percAns-${i}`, s.percAns[i], isPercCorr, '70px');
                html += `<span style="font-size: 16px; margin-left: 3px; font-weight: bold; color: var(--pencil-color);">%</span>`;
                html += `</div>`;
            }
            html += `</div>`;
        }
        
        // Linha do Total
        let isTotalCorr = s.totalAns !== '' ? parseInt(s.totalAns, 10) === expectedTotal : null;
        if (s.phase >= 3) isTotalCorr = true;

        html += `<div style="display: flex; background: rgba(16, 185, 129, 0.05); font-size: 18px; font-weight: bold; color: var(--pencil-color); text-align: center;">`;
        html += `<div style="width: 120px; padding: 10px; border-right: 1px solid #E5E7EB; text-align: right; color: #10B981;">Total (n)</div>`;
        html += `<div style="width: 80px; padding: 8px; border-right: 1px solid #E5E7EB; display: flex; align-items: center; justify-content: center;">`;
        
        if (s.phase === 2) {
            html += getBox('totalAns', s.totalAns, isTotalCorr, '60px');
        } else {
            html += `<div style="color: #10B981;">${s.totalAns}</div>`;
        }
        html += `</div>`;
        
        if (s.phase >= 3) {
            html += `<div style="width: 100px; padding: 10px; color: #10B981;">100%</div>`;
        }
        html += `</div>`;
        html += `</div>`;

        // ==========================================
        // GRÁFICO CIRCULAR (SVG DINÂMICO) - FASE 4
        // ==========================================
        if (s.phase === 4) {
            html += `<div style="display: flex; flex-direction: column; align-items: center; padding: 15px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white;">`;
            html += `<div style="font-size: 16px; font-weight: 600; color: #4F46E5; margin-bottom: 10px;">Gráfico Circular</div>`;
            
            let svgW = 200, svgH = 200, cx = 100, cy = 100, r = 85;
            let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 200 200" style="overflow:visible;">`;
            
            // Paleta de cores harmoniosa
            const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];
            let currentAngle = -Math.PI / 2; // Começa a desenhar no topo (norte)
            let legendaHtml = `<div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 15px; max-width: 250px;">`;
            
            for (let i = 0; i < s.parsedVals.length; i++) {
                let perc = (s.parsedVals[i] / expectedTotal);
                let sliceAngle = perc * 2 * Math.PI;
                let color = colors[i % colors.length];
                
                let startX = cx + r * Math.cos(currentAngle);
                let startY = cy + r * Math.sin(currentAngle);
                
                currentAngle += sliceAngle;
                
                let endX = cx + r * Math.cos(currentAngle);
                let endY = cy + r * Math.sin(currentAngle);
                
                let largeArc = sliceAngle > Math.PI ? 1 : 0;

                // Desenha a "fatia de piza"
                if (perc === 1) { // Caso seja 100%
                    svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" stroke="#FFFFFF" stroke-width="2"/>`;
                } else {
                    svg += `<path d="M ${cx},${cy} L ${startX},${startY} A ${r},${r} 0 ${largeArc},1 ${endX},${endY} Z" fill="${color}" stroke="#FFFFFF" stroke-width="2"/>`;
                }

                // Legenda
                let percStr = (Math.round(perc * 1000) / 10).toString().replace('.', ',');
                legendaHtml += `<div style="display: flex; align-items: center; gap: 5px;">`;
                legendaHtml += `<div style="width: 12px; height: 12px; border-radius: 3px; background-color: ${color};"></div>`;
                legendaHtml += `<div style="font-size: 13px; font-weight: 500; color: #4B5563;">${s.parsedCats[i]} (${percStr}%)</div>`;
                legendaHtml += `</div>`;
            }
            
            svg += `</svg>`;
            html += svg;
            html += legendaHtml;
            html += `</div>`;
        }

        html += `</div>`; // Fecho flex horizontal

        if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Some as Frequências Absolutas para descobrir o Total (n). Pressione Enter)</div>`;
        else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Calcule a Freq. Relativa (em %) para cada categoria. Enter para finalizar)</div>`;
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
// ÁREA DO QUADRADO E RETÂNGULO (7º ANO)
// =========================================
window.clickAreaRet7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'area-ret-7ano') {
        event.stopPropagation();
        
        if (activeCalcState.phase === 1 && part === 'shapeToggle') {
            activeCalcState.shape = activeCalcState.shape === 'Retângulo' ? 'Quadrado' : 'Retângulo';
            // Se mudou para quadrado, remove o valor da altura
            if (activeCalcState.shape === 'Quadrado' && activeCalcState.activePart === 'hVal') {
                activeCalcState.activePart = 'bVal';
            }
        } else if (activeCalcState.phase === 1 && part === 'unitToggle') {
            activeCalcState.unitIdx = (activeCalcState.unitIdx + 1) % activeCalcState.units.length;
        } else {
            activeCalcState.activePart = part;
        }
        
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleAreaRet7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            let isValid = s.shape === 'Quadrado' ? (s.bVal !== '' && s.bVal !== '0') : (s.bVal !== '' && s.bVal !== '0' && s.hVal !== '' && s.hVal !== '0');
            if (isValid) {
                s.phase = 2;
                s.activePart = 'f2B';
            }
        } else if (s.phase === 2) {
            let bOk = s.f2B === s.bVal;
            let hOk = s.shape === 'Quadrado' ? (s.f2H === s.bVal) : (s.f2H === s.hVal);
            
            if (bOk && hOk) {
                s.phase = 3;
                s.activePart = 'f3Res';
            }
        } else if (s.phase === 3) {
            let b = parseFloat(s.bVal.replace(',', '.'));
            let h = s.shape === 'Quadrado' ? b : parseFloat(s.hVal.replace(',', '.'));
            let expRes = b * h;
            let userRes = parseFloat(s.f3Res.replace(',', '.'));
            
            if (!isNaN(userRes) && Math.abs(userRes - expRes) < 0.01) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        
        if (s.phase === 1 && s.shape === 'Retângulo') {
            s.activePart = s.activePart === 'bVal' ? 'hVal' : 'bVal';
        } else if (s.phase === 2) {
            s.activePart = s.activePart === 'f2B' ? 'f2H' : 'f2B';
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (!s.activePart) return;

    let val = s[s.activePart] || '';
    
    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 6) s[s.activePart] += e.key;
    } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
        e.preventDefault();
        if (val === '') s[s.activePart] = '0,';
        else s[s.activePart] += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderAreaRet7AnoOverlay() {
    const s = activeCalcState;
    const unitStr = s.units[s.unitIdx];
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 440px;">`;

    const getBox = (part, val, isCorrect, hint) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 4) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center;">
            ${hint ? `<div style="font-size:11px; color:#6B7280; font-weight:600; white-space:nowrap; margin-bottom:4px;">${hint}</div>` : ''}
            <div onclick="clickAreaRet7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 65px; height: 42px; padding: 2px 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="display: flex; align-items: center; justify-content: space-between; width: 100%; border-bottom: 2px solid #E5E7EB; padding-bottom: 8px;">`;
    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Área: Quadriláteros</div>`;
    
    if (s.phase === 1) {
        html += `<div style="display: flex; gap: 10px;">`;
        html += `<div onclick="clickAreaRet7AnoPart('shapeToggle', event)" style="font-size: 13px; font-weight: bold; padding: 4px 15px; border-radius: 6px; background: #EEF2FF; color: #4F46E5; border: 2px solid #C7D2FE; cursor: pointer;">${s.shape} &rarr;</div>`;
        html += `<div onclick="clickAreaRet7AnoPart('unitToggle', event)" style="font-size: 13px; font-weight: bold; padding: 4px 15px; border-radius: 6px; background: #F3F4F6; color: #4B5563; border: 2px solid #D1D5DB; cursor: pointer;">Unid: ${unitStr}</div>`;
        html += `</div>`;
    } else {
        html += `<div style="font-size: 16px; font-weight: bold; color: #4B5563;">${s.shape}</div>`;
    }
    html += `</div>`;

    // ==========================================
    // FASE 1: Construção e Inputs Iniciais
    // ==========================================
    html += `<div style="display: flex; flex-direction: column; align-items: center; width: 100%; margin-top: 10px;">`;
    
    // Desenho SVG do Retângulo/Quadrado com a Grelha Interna
    html += `<div style="padding: 25px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; position: relative;">`;
    
    let svgW = 240, svgH = 160;
    let rectW = s.shape === 'Quadrado' ? 120 : 160;
    let rectH = s.shape === 'Quadrado' ? 120 : 80;
    let gridSize = 20;

    // Lógica Dinâmica: Ajusta as proporções e o tamanho da grelha de acordo com os inputs
    if (s.phase > 1) {
        let b = parseFloat(s.bVal.replace(',', '.'));
        let h = s.shape === 'Quadrado' ? b : parseFloat(s.hVal.replace(',', '.'));
        
        if (!isNaN(b) && !isNaN(h) && b > 0 && h > 0) {
            let maxW = 200;
            let maxH = 120;
            let scale = Math.min(maxW / b, maxH / h);
            
            // Limites da escala para garantir que a grelha não fica microscópica (ex: se o aluno digitar 200)
            if (scale > 40) scale = 40; 
            if (scale < 6) scale = 6;   
            
            rectW = b * scale;
            rectH = h * scale;
            gridSize = scale;
        }
    }
    
    let startX = (svgW - rectW) / 2;
    let startY = (svgH - rectH) / 2;
    
    let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="overflow:visible;">`;
    
    svg += `<defs>
        <pattern id="gridPattern" width="${gridSize}" height="${gridSize}" patternUnits="userSpaceOnUse" patternTransform="translate(${startX}, ${startY})">
            <rect width="${gridSize}" height="${gridSize}" fill="rgba(79, 70, 229, 0.05)" stroke="rgba(79, 70, 229, 0.3)" stroke-width="1"/>
        </pattern>
    </defs>`;

    // Retângulo preenchido com a grelha
    svg += `<rect x="${startX}" y="${startY}" width="${rectW}" height="${rectH}" fill="url(#gridPattern)" stroke="var(--pencil-color)" stroke-width="2.5" stroke-linejoin="round"/>`;
    
    // Legenda do quadradinho 1x1 (Canto superior esquerdo) - Só desenha se a grelha for legível
    if (gridSize >= 10) {
        svg += `<rect x="${startX}" y="${startY}" width="${gridSize}" height="${gridSize}" fill="none" stroke="var(--pencil-color)" stroke-width="2"/>`;
        svg += `<circle cx="${startX + gridSize/2}" cy="${startY + gridSize/2}" r="${gridSize >= 20 ? 1.5 : 1}" fill="var(--pencil-color)"/>`;
        
        // Símbolo do tamanho unitário em cima da figura
        if (s.phase > 1) {
            svg += `<text x="${startX + gridSize/2}" y="${startY - 6}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10" fill="#6B7280" text-anchor="middle">1 ${unitStr}²</text>`;
        }
    }
    
    svg += `</svg>`;
    html += svg;

    // Inputs flutuantes (Base e Altura) posicionados relativamente à caixa SVG
    let bLabel = s.shape === 'Quadrado' ? 'Lado (l)' : 'Base (b)';
    let hLabel = s.shape === 'Quadrado' ? 'Lado (l)' : 'Altura (h)';

    html += `<div style="position: absolute; bottom: -5px; left: 50%; transform: translateX(-50%);">`;
    if (s.phase === 1) html += getBox('bVal', s.bVal, null, bLabel);
    else html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); background: white; padding: 0 5px;">${s.bVal} ${unitStr}</div>`;
    html += `</div>`;

    if (s.shape === 'Retângulo') {
        html += `<div style="position: absolute; right: -5px; top: 50%; transform: translateY(-50%);">`;
        if (s.phase === 1) html += getBox('hVal', s.hVal, null, hLabel);
        else html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); background: white; padding: 0 5px;">${s.hVal} ${unitStr}</div>`;
        html += `</div>`;
    }
    
    html += `</div>`; // Fim da caixa SVG e Dimensões
    
    // ==========================================
    // FASE 2 e 3: Substituição na Fórmula e Cálculo
    // ==========================================
    if (s.phase >= 2) {
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 15px 0 10px 0;"></div>`;
        
        let formulaStr = s.shape === 'Quadrado' ? 'A = l &times; l' : 'A = b &times; h';
        html += `<div style="font-size: 14px; font-weight: bold; color: #6B7280; text-align: center; margin-bottom: 5px;">${formulaStr}</div>`;
        
        let b = parseFloat(s.bVal.replace(',', '.'));
        let h = s.shape === 'Quadrado' ? b : parseFloat(s.hVal.replace(',', '.'));
        let expRes = b * h;
        
        let isBCorr = s.f2B !== '' ? s.f2B === s.bVal : null;
        let isHCorr = s.f2H !== '' ? (s.shape === 'Quadrado' ? s.f2H === s.bVal : s.f2H === s.hVal) : null;
        if (s.phase > 2) { isBCorr = true; isHCorr = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%;">`;
        html += `<div style="font-size: 28px; font-weight: bold; color: #4F46E5;">A = </div>`;
        
        if (s.phase === 2) {
            html += getBox('f2B', s.f2B, isBCorr, bLabel);
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">&times;</div>`;
            html += getBox('f2H', s.f2H, isHCorr, hLabel);
        } else {
            html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">${s.f2B} &times; ${s.f2H}</div>`;
            
            // FASE 3: Resultado
            let isResCorr = s.f3Res !== '' ? Math.abs(parseFloat(s.f3Res.replace(',','.')) - expRes) < 0.01 : null;
            if (s.phase === 4) isResCorr = true;
            
            html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); margin: 0 10px;">=</div>`;
            
            if (s.phase === 3) {
                html += getBox('f3Res', s.f3Res, isResCorr, 'Área Final');
                html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">${unitStr}²</div>`;
            } else {
                html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.f3Res} <span style="font-size: 22px;">${unitStr}²</span></div>`;
            }
        }
        
        html += `</div>`;
    }
    
    html += `</div>`;

    // ==========================================
    // DICAS DE RODAPÉ
    // ==========================================
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Selecione a figura e as unidades. Insira as dimensões. Enter para avançar)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Substitua as letras da fórmula pelos respetivos valores. Enter para validar)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Efetue a multiplicação final para descobrir a área total em quadradinhos. Enter para carimbar)</div>`;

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
// ÁREA DE POLÍGONOS (7º ANO) - Paralelogramo, Triângulo e Trapézio
// =========================================
window.clickAreaPolig7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'area-polig-7ano') {
        event.stopPropagation();
        
        if (activeCalcState.phase === 1 && part === 'shapeToggle') {
            const shapes = ['Paralelogramo', 'Triângulo', 'Trapézio'];
            let idx = shapes.indexOf(activeCalcState.shape);
            activeCalcState.shape = shapes[(idx + 1) % shapes.length];
            // Reseta foco caso a propriedade mude
            if (activeCalcState.shape !== 'Trapézio' && activeCalcState.activePart === 'BVal') {
                activeCalcState.activePart = 'bVal';
            }
        } else if (activeCalcState.phase === 1 && part === 'unitToggle') {
            activeCalcState.unitIdx = (activeCalcState.unitIdx + 1) % activeCalcState.units.length;
        } else {
            activeCalcState.activePart = part;
        }
        
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleAreaPolig7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            let isValid = false;
            if (s.shape === 'Trapézio') isValid = s.bVal !== '' && s.BVal !== '' && s.hVal !== '' && s.bVal !== '0' && s.BVal !== '0' && s.hVal !== '0';
            else isValid = s.bVal !== '' && s.hVal !== '' && s.bVal !== '0' && s.hVal !== '0';

            if (isValid) {
                s.phase = 2;
                s.activePart = s.shape === 'Trapézio' ? 'f2B' : 'f2b'; // Começa na primeira letra da fórmula
            }
        } else if (s.phase === 2) {
            let isCorrect = false;
            if (s.shape === 'Trapézio') {
                isCorrect = s.f2B === s.BVal && s.f2b === s.bVal && s.f2H === s.hVal;
            } else {
                isCorrect = s.f2b === s.bVal && s.f2H === s.hVal;
            }
            
            if (isCorrect) {
                s.phase = 3;
                s.activePart = 'f3Res';
            }
        } else if (s.phase === 3) {
            let b = parseFloat(s.bVal.replace(',', '.'));
            let h = parseFloat(s.hVal.replace(',', '.'));
            let B = parseFloat((s.BVal || '0').replace(',', '.'));
            
            let expRes = 0;
            if (s.shape === 'Trapézio') expRes = (B + b) * h; // Numerador
            else if (s.shape === 'Triângulo') expRes = b * h; // Numerador
            else expRes = b * h; // Resultado Final do Paralelogramo
            
            let userRes = parseFloat(s.f3Res.replace(',', '.'));
            
            if (!isNaN(userRes) && Math.abs(userRes - expRes) < 0.01) {
                if (s.shape === 'Paralelogramo') {
                    s.phase = 5; // Termina
                    setTimeout(() => finalizeCalc(), 100);
                } else {
                    s.phase = 4; // Tem de dividir por 2
                    s.activePart = 'f4Res';
                }
            }
        } else if (s.phase === 4) {
            let b = parseFloat(s.bVal.replace(',', '.'));
            let h = parseFloat(s.hVal.replace(',', '.'));
            let B = parseFloat((s.BVal || '0').replace(',', '.'));
            
            let expFinal = 0;
            if (s.shape === 'Trapézio') expFinal = ((B + b) * h) / 2;
            else expFinal = (b * h) / 2;
            
            let userRes = parseFloat(s.f4Res.replace(',', '.'));
            
            if (!isNaN(userRes) && Math.abs(userRes - expFinal) < 0.01) {
                s.phase = 5; // Termina
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        
        let fields = [];
        if (s.phase === 1) {
            if (s.shape === 'Trapézio') fields = ['BVal', 'bVal', 'hVal'];
            else fields = ['bVal', 'hVal'];
        } else if (s.phase === 2) {
            if (s.shape === 'Trapézio') fields = ['f2B', 'f2b', 'f2H'];
            else fields = ['f2b', 'f2H'];
        }

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (!s.activePart || s.activePart === 'shapeToggle' || s.activePart === 'unitToggle') return;

    let val = s[s.activePart] || '';
    
    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 6) s[s.activePart] += e.key;
    } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
        e.preventDefault();
        if (val === '') s[s.activePart] = '0,';
        else s[s.activePart] += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderAreaPolig7AnoOverlay() {
    const s = activeCalcState;
    const unitStr = s.units[s.unitIdx];
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 460px;">`;

    const getBox = (part, val, isCorrect, hint) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase >= 4 && part.startsWith('f2')) border = 'transparent';
        if (s.phase === 5) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center;">
            ${hint ? `<div style="font-size:11px; color:#6B7280; font-weight:600; white-space:nowrap; margin-bottom:4px;">${hint}</div>` : ''}
            <div onclick="clickAreaPolig7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 55px; height: 40px; padding: 2px 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 22px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="display: flex; align-items: center; justify-content: space-between; width: 100%; border-bottom: 2px solid #E5E7EB; padding-bottom: 8px;">`;
    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Área: Polígonos</div>`;
    
    if (s.phase === 1) {
        html += `<div style="display: flex; gap: 10px;">`;
        html += `<div onclick="clickAreaPolig7AnoPart('shapeToggle', event)" style="font-size: 13px; font-weight: bold; padding: 4px 15px; border-radius: 6px; background: #EEF2FF; color: #4F46E5; border: 2px solid #C7D2FE; cursor: pointer; width: 130px; text-align: center;">${s.shape} &rarr;</div>`;
        html += `<div onclick="clickAreaPolig7AnoPart('unitToggle', event)" style="font-size: 13px; font-weight: bold; padding: 4px 15px; border-radius: 6px; background: #F3F4F6; color: #4B5563; border: 2px solid #D1D5DB; cursor: pointer;">Unid: ${unitStr}</div>`;
        html += `</div>`;
    } else {
        html += `<div style="font-size: 16px; font-weight: bold; color: #4B5563;">${s.shape}</div>`;
    }
    html += `</div>`;

    // ==========================================
    // FASE 1: Construção Dinâmica SVG (Com Grelha)
    // ==========================================
    html += `<div style="display: flex; flex-direction: column; align-items: center; width: 100%; margin-top: 10px;">`;
    html += `<div style="padding: 25px 25px 40px 25px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; position: relative;">`;
    
    let svgW = 280, svgH = 160;
    
    // Calcula Escala Dinâmica com base nos Inputs
    let B = parseFloat((s.BVal || '10').replace(',', '.'));
    let b = parseFloat((s.bVal || '10').replace(',', '.'));
    let h = parseFloat((s.hVal || '10').replace(',', '.'));
    if (isNaN(B) || B <= 0) B = 10;
    if (isNaN(b) || b <= 0) b = 10;
    if (isNaN(h) || h <= 0) h = 10;

    let maxW = 220;
    let maxH = 120;
    let totalW = s.shape === 'Trapézio' ? Math.max(B, b) : (s.shape === 'Paralelogramo' ? b + (h * 0.4) : b);
    
    let scale = Math.min(maxW / totalW, maxH / h);
    if (scale > 35) scale = 35; 
    if (scale < 5) scale = 5;

    let drawW = totalW * scale;
    let drawH = h * scale;
    
    let startX = (svgW - drawW) / 2;
    let startY = (svgH - drawH) / 2;
    
    let gridSize = scale;

    let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="overflow:visible;">`;
    
    // Padrão de Grelha Dinâmica
    svg += `<defs>
        <pattern id="gridPatternP" width="${gridSize}" height="${gridSize}" patternUnits="userSpaceOnUse" patternTransform="translate(${startX}, ${startY})">
            <rect width="${gridSize}" height="${gridSize}" fill="rgba(79, 70, 229, 0.05)" stroke="rgba(79, 70, 229, 0.3)" stroke-width="1"/>
        </pattern>
    </defs>`;

    // Desenho dos Polígonos baseados na escala matemática
    let pts = '';
    let heightLines = '';

    if (s.shape === 'Paralelogramo') {
        let offset = h * 0.4 * scale;
        let baseW = b * scale;
        pts = `${startX + offset},${startY} ${startX + offset + baseW},${startY} ${startX + baseW},${startY + drawH} ${startX},${startY + drawH}`;
        heightLines = `<line x1="${startX + offset}" y1="${startY}" x2="${startX + offset}" y2="${startY + drawH}" stroke="var(--pencil-color)" stroke-width="1.5" stroke-dasharray="4,4"/>`;
        heightLines += `<path d="M ${startX+offset},${startY+drawH-12} L ${startX+offset+12},${startY+drawH-12} L ${startX+offset+12},${startY+drawH}" fill="none" stroke="var(--pencil-color)" stroke-width="1.5"/><circle cx="${startX+offset+5}" cy="${startY+drawH-5}" r="1" fill="var(--pencil-color)"/>`;
    } 
    else if (s.shape === 'Triângulo') {
        let baseW = b * scale;
        let apexX = startX + (baseW / 2);
        pts = `${apexX},${startY} ${startX + baseW},${startY + drawH} ${startX},${startY + drawH}`;
        heightLines = `<line x1="${apexX}" y1="${startY}" x2="${apexX}" y2="${startY + drawH}" stroke="var(--pencil-color)" stroke-width="1.5" stroke-dasharray="4,4"/>`;
        heightLines += `<path d="M ${apexX},${startY+drawH-12} L ${apexX+12},${startY+drawH-12} L ${apexX+12},${startY+drawH}" fill="none" stroke="var(--pencil-color)" stroke-width="1.5"/><circle cx="${apexX+5}" cy="${startY+drawH-5}" r="1" fill="var(--pencil-color)"/>`;
    } 
    else if (s.shape === 'Trapézio') {
        let baseMW = B * scale;
        let basemW = b * scale;
        let diff = (baseMW - basemW) / 2;
        pts = `${startX + diff},${startY} ${startX + diff + basemW},${startY} ${startX + baseMW},${startY + drawH} ${startX},${startY + drawH}`;
        heightLines = `<line x1="${startX + diff}" y1="${startY}" x2="${startX + diff}" y2="${startY + drawH}" stroke="var(--pencil-color)" stroke-width="1.5" stroke-dasharray="4,4"/>`;
        heightLines += `<path d="M ${startX+diff},${startY+drawH-12} L ${startX+diff+12},${startY+drawH-12} L ${startX+diff+12},${startY+drawH}" fill="none" stroke="var(--pencil-color)" stroke-width="1.5"/><circle cx="${startX+diff+5}" cy="${startY+drawH-5}" r="1" fill="var(--pencil-color)"/>`;
    }

    svg += `<polygon points="${pts}" fill="url(#gridPatternP)" stroke="var(--pencil-color)" stroke-width="2.5" stroke-linejoin="round"/>`;
    svg += heightLines;
    
    // Legenda do quadradinho 1x1 (Só exibe se a escala o permitir visualmente)
    // Legenda do quadradinho unitário 1x1 (Aplicado a todos os polígonos dinamicamente)
    if (gridSize >= 10) {
        let unitX = startX;
        
        // Descobre a posição X ideal no topo da figura para encaixar o quadrado
        if (s.shape === 'Paralelogramo') {
            unitX = startX + (h * 0.4 * scale);
        } else if (s.shape === 'Trapézio') {
            let baseMW = B * scale;
            let basemW = b * scale;
            let diff = (baseMW - basemW) / 2;
            unitX = startX + diff;
        } else if (s.shape === 'Triângulo') {
            let baseW = b * scale;
            // No triângulo encostamos à direita da linha de altura
            unitX = startX + (baseW / 2); 
        }
        
        svg += `<rect x="${unitX}" y="${startY}" width="${gridSize}" height="${gridSize}" fill="none" stroke="var(--pencil-color)" stroke-width="2"/>`;
        svg += `<circle cx="${unitX + gridSize/2}" cy="${startY + gridSize/2}" r="${gridSize >= 20 ? 1.5 : 1}" fill="var(--pencil-color)"/>`;
        
        if (s.phase > 1) {
            svg += `<text x="${unitX + gridSize/2}" y="${startY - 6}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10" fill="#6B7280" text-anchor="middle">1 ${unitStr}²</text>`;
        }
    }
    
    svg += `</svg>`;
    html += svg;

    // Inputs flutuantes (Base, Altura e Base Maior)
    let bLabel = s.shape === 'Trapézio' ? 'Base m. (b)' : 'Base (b)';
    let hLabel = 'Altura (h)';
    let bPos = s.shape === 'Trapézio' ? 'top: -15px;' : 'bottom: -5px;';
    
    html += `<div style="position: absolute; ${bPos} left: 50%; transform: translateX(-50%); z-index: 10;">`;
    if (s.phase === 1) html += getBox('bVal', s.bVal, null, bLabel);
    else html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); background: white; padding: 0 5px; border-radius: 4px;">${s.bVal} ${unitStr}</div>`;
    html += `</div>`;

    if (s.shape === 'Trapézio') {
        html += `<div style="position: absolute; bottom: -5px; left: 50%; transform: translateX(-50%); z-index: 10;">`;
        if (s.phase === 1) html += getBox('BVal', s.BVal, null, 'Base M. (B)');
        else html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); background: white; padding: 0 5px; border-radius: 4px;">${s.BVal} ${unitStr}</div>`;
        html += `</div>`;
    }

    html += `<div style="position: absolute; right: 0px; top: 50%; transform: translateY(-50%); z-index: 10;">`;
    if (s.phase === 1) html += getBox('hVal', s.hVal, null, hLabel);
    else html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); background: white; padding: 0 5px; border-radius: 4px;">${s.hVal} ${unitStr}</div>`;
    html += `</div>`;
    
    html += `</div>`; // Fim SVG Caixa
    
    // ==========================================
    // FASE 2, 3 e 4: Substituição e Cálculo
    // ==========================================
    if (s.phase >= 2) {
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 5px 0;"></div>`;
        
        let formulaStr = s.shape === 'Paralelogramo' ? 'A = b &times; h' : (s.shape === 'Triângulo' ? 'A = (b &times; h) / 2' : 'A = ((B + b) &times; h) / 2');
        html += `<div style="font-size: 14px; font-weight: bold; color: #6B7280; text-align: center; margin-bottom: 5px;">${formulaStr}</div>`;
        
        let B_val = parseFloat((s.BVal || '0').replace(',', '.'));
        let b_val = parseFloat((s.bVal || '0').replace(',', '.'));
        let h_val = parseFloat((s.hVal || '0').replace(',', '.'));
        
        let expNumerador = s.shape === 'Trapézio' ? (B_val + b_val) * h_val : b_val * h_val;
        
        let isBCorr = s.f2B !== '' ? s.f2B === s.BVal : null;
        let isbCorr = s.f2b !== '' ? s.f2b === s.bVal : null;
        let isHCorr = s.f2H !== '' ? s.f2H === s.hVal : null;
        if (s.phase > 2) { isBCorr = true; isbCorr = true; isHCorr = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%;">`;
        html += `<div style="font-size: 28px; font-weight: bold; color: #4F46E5;">A = </div>`;
        
        // Numerador (Substituição)
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="display: flex; align-items: center; gap: 5px;">`;
        if (s.phase === 2) {
            if (s.shape === 'Trapézio') {
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">(</div>`;
                html += getBox('f2B', s.f2B, isBCorr, 'B');
                html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">+</div>`;
                html += getBox('f2b', s.f2b, isbCorr, 'b');
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">) &times;</div>`;
            } else if (s.shape === 'Triângulo') {
                html += getBox('f2b', s.f2b, isbCorr, 'b');
                html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">&times;</div>`;
            } else { // Paralelogramo
                html += getBox('f2b', s.f2b, isbCorr, 'b');
                html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">&times;</div>`;
            }
            html += getBox('f2H', s.f2H, isHCorr, 'h');
        } else { // Fases 3, 4, 5
            if (s.shape === 'Trapézio') {
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">(${s.f2B} + ${s.f2b}) &times; ${s.f2H}</div>`;
            } else {
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${s.f2b} &times; ${s.f2H}</div>`;
            }
        }
        html += `</div>`; // Fim top substituição

        if (s.shape !== 'Paralelogramo') {
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">2</div>`;
        }
        html += `</div>`; // Fim Bloco 1

        // Passo 3: Numerador Calculado
        if (s.phase >= 3) {
            let isRes3Corr = s.f3Res !== '' ? Math.abs(parseFloat(s.f3Res.replace(',','.')) - expNumerador) < 0.01 : null;
            if (s.phase > 3) isRes3Corr = true;

            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            
            if (s.shape === 'Paralelogramo') {
                if (s.phase === 3) html += getBox('f3Res', s.f3Res, isRes3Corr, 'Área Final');
                else html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.f3Res} <span style="font-size: 20px;">${unitStr}²</span></div>`;
            } else {
                // Tem divisão
                html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
                if (s.phase === 3) html += getBox('f3Res', s.f3Res, isRes3Corr, 'Numerador');
                else html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${s.f3Res}</div>`;
                html += `<div style="width: 100%; min-width: 40px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">2</div>`;
                html += `</div>`;
            }
        }

        // Passo 4: Área Final (Divisão)
        if (s.phase >= 4 && s.shape !== 'Paralelogramo') {
            let expFinal = expNumerador / 2;
            let isRes4Corr = s.f4Res !== '' ? Math.abs(parseFloat(s.f4Res.replace(',','.')) - expFinal) < 0.01 : null;
            if (s.phase === 5) isRes4Corr = true;

            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">=</div>`;
            
            if (s.phase === 4) html += getBox('f4Res', s.f4Res, isRes4Corr, 'Área Final');
            else html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.f4Res} <span style="font-size: 20px;">${unitStr}²</span></div>`;
        }
        
        html += `</div>`;
    }
    
    html += `</div>`;

    // ==========================================
    // DICAS DE RODAPÉ
    // ==========================================
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Selecione a figura e as unidades. Insira as dimensões. Enter para avançar)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Substitua as letras da fórmula pelos respetivos valores. Enter para validar)</div>`;
    else if (s.phase === 3) {
        if (s.shape === 'Paralelogramo') html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Efetue a multiplicação final. Enter para carimbar)</div>`;
        else html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Efetue as contas de cima para obter o Numerador. Enter para avançar)</div>`;
    }
    else if (s.phase === 4) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Divida por 2 para descobrir a área total em quadradinhos. Enter para carimbar)</div>`;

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

// =========================================
// VOLUME: BLOCO RETANGULAR E CUBO (7º ANO)
// =========================================
window.clickVolume7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'volume-7ano') {
        event.stopPropagation();
        
        if (activeCalcState.phase === 1 && part === 'shapeToggle') {
            activeCalcState.shape = activeCalcState.shape === 'Bloco Retangular' ? 'Cubo' : 'Bloco Retangular';
            // Se for Cubo, só precisa de uma aresta
            if (activeCalcState.shape === 'Cubo' && (activeCalcState.activePart === 'lVal' || activeCalcState.activePart === 'hVal')) {
                activeCalcState.activePart = 'cVal';
            }
        } else if (activeCalcState.phase === 1 && part === 'unitToggle') {
            activeCalcState.unitIdx = (activeCalcState.unitIdx + 1) % activeCalcState.units.length;
        } else {
            activeCalcState.activePart = part;
        }
        
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleVolume7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            let isValid = s.shape === 'Cubo' ? (s.cVal !== '' && s.cVal !== '0') : (s.cVal !== '' && s.lVal !== '' && s.hVal !== '' && s.cVal !== '0' && s.lVal !== '0' && s.hVal !== '0');
            if (isValid) {
                s.phase = 2;
                s.activePart = 'f2C';
            }
        } else if (s.phase === 2) {
            let cOk = s.f2C === s.cVal;
            let lOk = s.shape === 'Cubo' ? (s.f2L === s.cVal) : (s.f2L === s.lVal);
            let hOk = s.shape === 'Cubo' ? (s.f2H === s.cVal) : (s.f2H === s.hVal);
            
            if (cOk && lOk && hOk) {
                s.phase = 3;
                s.activePart = 'f3Ab'; // Calcular Área da Base primeiro
            }
        } else if (s.phase === 3) {
            let c = parseFloat(s.cVal.replace(',', '.'));
            let l = s.shape === 'Cubo' ? c : parseFloat(s.lVal.replace(',', '.'));
            let expAb = c * l; // Área da base (Comprimento * Largura)
            let userAb = parseFloat(s.f3Ab.replace(',', '.'));
            
            if (!isNaN(userAb) && Math.abs(userAb - expAb) < 0.01) {
                s.phase = 4;
                s.activePart = 'f4Res';
            }
        } else if (s.phase === 4) {
            let c = parseFloat(s.cVal.replace(',', '.'));
            let l = s.shape === 'Cubo' ? c : parseFloat(s.lVal.replace(',', '.'));
            let h = s.shape === 'Cubo' ? c : parseFloat(s.hVal.replace(',', '.'));
            let expVol = c * l * h;
            let userVol = parseFloat(s.f4Res.replace(',', '.'));
            
            if (!isNaN(userVol) && Math.abs(userVol - expVol) < 0.01) {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        
        let fields = [];
        if (s.phase === 1) {
            if (s.shape === 'Bloco Retangular') fields = ['cVal', 'lVal', 'hVal'];
            else fields = ['cVal']; // Cubo só tem aresta
        } else if (s.phase === 2) {
            fields = ['f2C', 'f2L', 'f2H'];
        }

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (!s.activePart) return;

    let val = s[s.activePart] || '';
    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 6) s[s.activePart] += e.key;
    } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
        e.preventDefault();
        if (val === '') s[s.activePart] = '0,';
        else s[s.activePart] += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderVolume7AnoOverlay() {
    const s = activeCalcState;
    const unitStr = s.units[s.unitIdx];
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect, hint) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 5) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center;">
            ${hint ? `<div style="font-size:11px; color:#6B7280; font-weight:600; white-space:nowrap; margin-bottom:4px;">${hint}</div>` : ''}
            <div onclick="clickVolume7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 40px; padding: 2px 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="display: flex; align-items: center; justify-content: space-between; width: 100%; border-bottom: 2px solid #E5E7EB; padding-bottom: 8px;">`;
    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px;">Volume: Sólidos</div>`;
    
    if (s.phase === 1) {
        html += `<div style="display: flex; gap: 10px;">`;
        html += `<div onclick="clickVolume7AnoPart('shapeToggle', event)" style="font-size: 13px; font-weight: bold; padding: 4px 15px; border-radius: 6px; background: #EEF2FF; color: #4F46E5; border: 2px solid #C7D2FE; cursor: pointer;">${s.shape} &rarr;</div>`;
        html += `<div onclick="clickVolume7AnoPart('unitToggle', event)" style="font-size: 13px; font-weight: bold; padding: 4px 15px; border-radius: 6px; background: #F3F4F6; color: #4B5563; border: 2px solid #D1D5DB; cursor: pointer;">Unid: ${unitStr}</div>`;
        html += `</div>`;
    } else {
        html += `<div style="font-size: 16px; font-weight: bold; color: #4B5563;">${s.shape}</div>`;
    }
    html += `</div>`;

    // ==========================================
    // FASE 1: Desenho 3D Dinâmico
    // ==========================================
    html += `<div style="display: flex; flex-direction: column; align-items: center; width: 100%; margin-top: 10px;">`;
    
    html += `<div style="padding: 25px 25px 35px 25px; border: 1px dashed #D1D5DB; border-radius: 8px; background: white; position: relative;">`;
    
    let svgW = 280, svgH = 180;
    
    // Calcula Escala Dinâmica
    let c = parseFloat((s.cVal || '10').replace(',', '.'));
    let l = parseFloat((s.lVal || '5').replace(',', '.'));
    let h = parseFloat((s.hVal || '6').replace(',', '.'));
    
    if (s.shape === 'Cubo') { l = c; h = c; }
    
    if (isNaN(c) || c <= 0) c = 10;
    if (isNaN(l) || l <= 0) l = 5;
    if (isNaN(h) || h <= 0) h = 6;

    // Projeção Cavaleira (Oblíqua): a profundidade é desenhada a 45º com redução (geralmente metade)
        let depthAngle = Math.PI / 4; 
        let reduction = 0.5;
        
        // Dimensões projetadas no ecrã 2D (Largura na frente, Comprimento na profundidade)
        let frontW = s.shape === 'Cubo' ? c : l;
        let frontH = h;
        let depthX = c * reduction * Math.cos(depthAngle);
        let depthY = c * reduction * Math.sin(depthAngle);
    
    let totalW = frontW + depthX;
    let totalH = frontH + depthY;
    
    let maxW = 220;
    let maxH = 130;
    let scale = Math.min(maxW / totalW, maxH / totalH);
    if (scale > 30) scale = 30; 
    if (scale < 5) scale = 5;

    let dW = frontW * scale;
    let dH = frontH * scale;
    let dDx = depthX * scale;
    let dDy = depthY * scale;
    let gridSize = scale; // Tamanho do cubo unitário na face frontal
    
    // Ponto Inferior Esquerdo da face frontal (Origem visual)
    let startX = (svgW - (dW + dDx)) / 2;
    let startY = svgH - ((svgH - (dH + dDy)) / 2) - dDy; // Para alinhar ao centro vertical considerando o desvio
    
    let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="overflow:visible;">`;
    
    // Grelha para a Face Frontal (Representa cubos)
    svg += `<defs>
        <pattern id="gridFront" width="${gridSize}" height="${gridSize}" patternUnits="userSpaceOnUse" patternTransform="translate(${startX}, ${startY - dH})">
            <rect width="${gridSize}" height="${gridSize}" fill="rgba(79, 70, 229, 0.05)" stroke="rgba(79, 70, 229, 0.3)" stroke-width="1"/>
        </pattern>
    </defs>`;

    const sCol = 'var(--pencil-color)';
    const sFillDark = 'rgba(79, 70, 229, 0.15)'; // Top
    const sFillMid = 'rgba(79, 70, 229, 0.1)';  // Side

    // 1. Face Superior (Top)
    let ptsTop = `${startX},${startY - dH} ${startX + dDx},${startY - dH - dDy} ${startX + dW + dDx},${startY - dH - dDy} ${startX + dW},${startY - dH}`;
    svg += `<polygon points="${ptsTop}" fill="${sFillDark}" stroke="${sCol}" stroke-width="2.5" stroke-linejoin="round"/>`;
    
    // 2. Face Lateral Direita (Side)
    let ptsSide = `${startX + dW},${startY - dH} ${startX + dW + dDx},${startY - dH - dDy} ${startX + dW + dDx},${startY - dDy} ${startX + dW},${startY}`;
    svg += `<polygon points="${ptsSide}" fill="${sFillMid}" stroke="${sCol}" stroke-width="2.5" stroke-linejoin="round"/>`;
    
    // 3. Face Frontal (Front) - Com Grelha Unitária
    svg += `<rect x="${startX}" y="${startY - dH}" width="${dW}" height="${dH}" fill="url(#gridFront)" stroke="${sCol}" stroke-width="2.5" stroke-linejoin="round"/>`;
    
    // Legenda do Cubo Unitário 1x1x1
    if (gridSize >= 15) {
        let uSize = gridSize;
        let uDx = reduction * uSize * Math.cos(depthAngle);
        let uDy = reduction * uSize * Math.sin(depthAngle);
        
        // Posição no topo esquerdo da face frontal
        let ux = startX;
        let uy = startY - dH;
        
        svg += `<polygon points="${ux},${uy} ${ux+uDx},${uy-uDy} ${ux+uSize+uDx},${uy-uDy} ${ux+uSize},${uy}" fill="none" stroke="${sCol}" stroke-width="1.5"/>`;
        svg += `<polygon points="${ux+uSize},${uy} ${ux+uSize+uDx},${uy-uDy} ${ux+uSize+uDx},${uy+uSize-uDy} ${ux+uSize},${uy+uSize}" fill="none" stroke="${sCol}" stroke-width="1.5"/>`;
        svg += `<rect x="${ux}" y="${uy}" width="${uSize}" height="${uSize}" fill="none" stroke="${sCol}" stroke-width="1.5"/>`;
        svg += `<circle cx="${ux + uSize/2}" cy="${uy + uSize/2}" r="1.5" fill="${sCol}"/>`;
        
        if (s.phase > 1) {
            svg += `<text x="${ux + uSize/2}" y="${uy - uDy - 5}" font-family="'Poppins', sans-serif" font-weight="600" font-size="10" fill="#6B7280" text-anchor="middle">1 ${unitStr}³</text>`;
        }
    }
    
    svg += `</svg>`;
    html += svg;

    // Inputs flutuantes (Comprimento, Largura, Altura)
    let cLabel = s.shape === 'Cubo' ? 'Aresta (a)' : 'Comprimento (c)';
    let lLabel = 'Largura (l)';
    let hLabel = 'Altura (h)';

    // Posicionamento Matemático Inteligente Baseado na Projeção 3D do SVG
    let boxPadTop = 25; // Padding top da caixa
    let boxPadLeft = 25; // Padding left da caixa

    // Base Frontal (No Cubo é a aresta 'cVal', no Bloco é a Largura 'lVal')
    let frontTop = boxPadTop + startY + 5;
    let frontLeft = boxPadLeft + startX + (dW / 2);
    html += `<div style="position: absolute; top: ${frontTop}px; left: ${frontLeft}px; transform: translateX(-50%); z-index: 10;">`;
    if (s.shape === 'Cubo') {
        if (s.phase === 1) html += getBox('cVal', s.cVal, null, cLabel);
        else html += `<div style="font-size: 18px; font-weight: bold; color: var(--pencil-color); background: white; padding: 0 5px; border-radius: 4px;">${s.cVal} ${unitStr}</div>`;
    } else {
        if (s.phase === 1) html += getBox('lVal', s.lVal, null, lLabel);
        else html += `<div style="font-size: 18px; font-weight: bold; color: var(--pencil-color); background: white; padding: 0 5px; border-radius: 4px;">${s.lVal} ${unitStr}</div>`;
    }
    html += `</div>`;

    // Profundidade Lateral (Apenas no Bloco, mapeia o Comprimento 'cVal')
    if (s.shape === 'Bloco Retangular') {
        let depthTop = boxPadTop + startY - (dDy / 2);
        let depthLeft = boxPadLeft + startX + dW + (dDx / 2) + 10;
        html += `<div style="position: absolute; top: ${depthTop}px; left: ${depthLeft}px; transform: translateY(-50%); z-index: 10;">`;
        if (s.phase === 1) html += getBox('cVal', s.cVal, null, cLabel);
        else html += `<div style="font-size: 18px; font-weight: bold; color: var(--pencil-color); background: white; padding: 0 5px; border-radius: 4px;">${s.cVal} ${unitStr}</div>`;
        html += `</div>`;
    }

    // Altura (Colado ao centro da Aresta Vertical Esquerda)
    if (s.shape === 'Bloco Retangular') {
        let hTop = boxPadTop + startY - (dH / 2);
        let hLeft = boxPadLeft + startX - 10;
        html += `<div style="position: absolute; top: ${hTop}px; left: ${hLeft}px; transform: translate(-100%, -50%); z-index: 10;">`;
        if (s.phase === 1) html += getBox('hVal', s.hVal, null, hLabel);
        else html += `<div style="font-size: 18px; font-weight: bold; color: var(--pencil-color); background: white; padding: 0 5px; border-radius: 4px;">${s.hVal} ${unitStr}</div>`;
        html += `</div>`;
    }
    
    html += `</div>`; // Fim SVG Caixa
    
    // ==========================================
    // FASE 2, 3 e 4: Substituição e Cálculo
    // ==========================================
    if (s.phase >= 2) {
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0 5px 0;"></div>`;
        
        let formulaStr = s.shape === 'Cubo' ? 'V = a &times; a &times; a' : 'V = c &times; l &times; h';
        html += `<div style="font-size: 14px; font-weight: bold; color: #6B7280; text-align: center; margin-bottom: 5px;">${formulaStr}</div>`;
        
        let c_val = parseFloat(s.cVal.replace(',', '.'));
        let l_val = s.shape === 'Cubo' ? c_val : parseFloat(s.lVal.replace(',', '.'));
        let h_val = s.shape === 'Cubo' ? c_val : parseFloat(s.hVal.replace(',', '.'));
        
        let expAb = c_val * l_val; // Área da Base
        let expVol = expAb * h_val; // Volume
        
        let isCCorr = s.f2C !== '' ? s.f2C === s.cVal : null;
        let isLCorr = s.f2L !== '' ? (s.shape === 'Cubo' ? s.f2L === s.cVal : s.f2L === s.lVal) : null;
        let isHCorr = s.f2H !== '' ? (s.shape === 'Cubo' ? s.f2H === s.cVal : s.f2H === s.hVal) : null;
        if (s.phase > 2) { isCCorr = true; isLCorr = true; isHCorr = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%;">`;
        html += `<div style="font-size: 28px; font-weight: bold; color: #4F46E5;">V = </div>`;
        
        // Fase 2: Substituição na Fórmula
        if (s.phase === 2) {
            html += `<div style="display: flex; align-items: center; gap: 5px;">`;
            html += getBox('f2C', s.f2C, isCCorr, cLabel);
            html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">&times;</div>`;
            html += getBox('f2L', s.f2L, isLCorr, lLabel);
            html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">&times;</div>`;
            html += getBox('f2H', s.f2H, isHCorr, hLabel);
            html += `</div>`;
        } else {
            // Fases 3 e 4: Mostrar Substituição + Bracket da Área da Base
            html += `<div style="display: flex; align-items: center; gap: 5px;">`;
            html += `<div style="display: flex; flex-direction: column; align-items: center; position: relative;">`;
            // Bracket
            html += `<div style="position: absolute; top: -8px; width: 100%; height: 6px; border-bottom: 2px solid #9CA3AF; border-left: 2px solid #9CA3AF; border-right: 2px solid #9CA3AF; border-radius: 0 0 4px 4px;"></div>`;
            html += `<div style="position: absolute; top: 0px; width: 2px; height: 4px; background-color: #9CA3AF;"></div>`;
            
            // Área da Base Result (Fase 3)
            let isAbCorr = s.f3Ab !== '' ? Math.abs(parseFloat(s.f3Ab.replace(',','.')) - expAb) < 0.01 : null;
            if (s.phase > 3) isAbCorr = true;
            
            if (s.phase === 3) html += getBox('f3Ab', s.f3Ab, isAbCorr, 'Área da Base (Ab)');
            else html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); padding: 0 10px;">${s.f3Ab}</div>`;
            
            html += `</div>`;
            
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">&times;</div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${s.f2H}</div>`;
            
            // Fase 4: Volume Final
            if (s.phase >= 4) {
                let isVolCorr = s.f4Res !== '' ? Math.abs(parseFloat(s.f4Res.replace(',','.')) - expVol) < 0.01 : null;
                if (s.phase === 5) isVolCorr = true;

                html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); margin: 0 8px;">=</div>`;
                
                if (s.phase === 4) {
                    html += getBox('f4Res', s.f4Res, isVolCorr, 'Volume Final');
                    html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${unitStr}³</div>`;
                } else {
                    html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.f4Res} <span style="font-size: 22px;">${unitStr}³</span></div>`;
                }
            }
            html += `</div>`;
        }
        html += `</div>`;
    }
    
    html += `</div>`;

    // ==========================================
    // DICAS DE RODAPÉ
    // ==========================================
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Selecione o sólido. Insira as dimensões em 3D. Enter para avançar)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Substitua as letras da fórmula. O Volume mede a quantidade de cubos que cabem no interior)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Calcule primeiro a Área da Base multiplicando os dois primeiros valores. Enter para validar)</div>`;
    else if (s.phase === 4) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Multiplique a Área da Base pela Altura para descobrir o Volume Final. Enter para carimbar)</div>`;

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

// =========================================
// CONVERSÃO DE UNIDADES DE VOLUME (7º ANO)
// =========================================
window.clickUnidVolume7AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'unid-volume-7ano') {
        event.stopPropagation();
        const s = activeCalcState;
        
        if (s.phase === 1 && part.startsWith('unit_')) {
            let idx = parseInt(part.split('_')[1], 10);
            if (s.activePart === 'selectFrom') s.uFromIdx = idx;
            else if (s.activePart === 'selectTo') s.uToIdx = idx;
        } else if (s.phase === 2 && part === 'opVal') {
            s.opVal = s.opVal === '×' ? '÷' : '×';
        } else {
            s.activePart = part;
        }
        
        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleUnidVolume7AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            if (s.baseVal !== '' && s.baseVal !== '-' && s.baseVal !== ',' && s.uFromIdx !== s.uToIdx) {
                s.phase = 2;
                s.activePart = 'factorVal';
                // Sugestão automática do sinal (Direita = multiplica, Esquerda = divide)
                s.opVal = s.uFromIdx < s.uToIdx ? '×' : '÷';
            }
        } 
        else if (s.phase === 2) {
            let jumps = Math.abs(s.uFromIdx - s.uToIdx);
            let expOp = s.uFromIdx < s.uToIdx ? '×' : '÷';
            let expFactor = Math.pow(1000, jumps).toString();
            
            let isOpCorr = s.opVal === expOp;
            let isFactCorr = s.factorVal === expFactor;
            
            if (isOpCorr && isFactCorr) {
                s.phase = 3;
                s.activePart = 'finalVal';
            }
        }
        else if (s.phase === 3) {
            let val = parseFloat(s.baseVal.replace(',', '.'));
            let jumps = Math.abs(s.uFromIdx - s.uToIdx);
            let factor = Math.pow(1000, jumps);
            
            let expFinal = s.uFromIdx < s.uToIdx ? val * factor : val / factor;
            // Limpa dízimas imprecisas do Javascript
            expFinal = parseFloat(expFinal.toPrecision(12));
            
            let userFinal = parseFloat(s.finalVal.replace(',', '.'));
            
            if (!isNaN(userFinal) && Math.abs(userFinal - expFinal) < 1e-8) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            let fields = ['baseVal', 'selectFrom', 'selectTo'];
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        } else if (s.phase === 2) {
            s.activePart = s.activePart === 'factorVal' ? 'opVal' : 'factorVal';
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (!s.activePart || s.activePart.startsWith('select')) return;

    let val = s[s.activePart] || '';

    if (s.activePart === 'opVal') {
        if (e.key === 'x' || e.key === 'X' || e.key === '*') {
            e.preventDefault(); s[s.activePart] = '×';
        } else if (e.key === '/' || e.key === ':') {
            e.preventDefault(); s[s.activePart] = '÷';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = '';
        }
    } else {
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 15) s[s.activePart] += e.key;
        } else if ((e.key === ',' || e.key === '.') && (s.activePart === 'baseVal' || s.activePart === 'finalVal') && !val.includes(',')) {
            e.preventDefault();
            if (val === '' || val === '-') s[s.activePart] += '0,';
            else s[s.activePart] += ',';
        } else if (e.key === '-' && s.activePart === 'baseVal' && val === '') {
            e.preventDefault();
            s[s.activePart] = '-';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s[s.activePart] = val.slice(0, -1);
        }
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderUnidVolume7AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 520px;">`;

    const getBox = (part, val, isCorrect, hint, extraStyle = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 4) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center;">
            ${hint ? `<div style="font-size:11px; color:#6B7280; font-weight:600; white-space:nowrap; margin-bottom:4px;">${hint}</div>` : ''}
            <div onclick="clickUnidVolume7AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 60px; height: 42px; padding: 2px 10px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${extraStyle}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Conversão de Volume (Salto &times;1000)</div>`;

    // ==========================================
    // FASE 1: Seletores e Grelha de Unidades
    // ==========================================
    html += `<div style="display: flex; flex-direction: column; align-items: center; width: 100%; position: relative; margin-top: 10px;">`;

    // Desenho dos Saltos (SVG)
    if (s.uFromIdx !== s.uToIdx) {
        let svgW = 460;
        let svgH = 60;
        let startX = 20; 
        let gap = (svgW - 40) / 6;
        
        let svg = `<svg width="${svgW}" height="${svgH}" style="overflow:visible; margin-bottom: 5px;">`;
        
        let minIdx = Math.min(s.uFromIdx, s.uToIdx);
        let maxIdx = Math.max(s.uFromIdx, s.uToIdx);
        let isRight = s.uFromIdx < s.uToIdx;
        let color = isRight ? '#10B981' : '#F59E0B';
        
        for (let i = minIdx; i < maxIdx; i++) {
            let x1 = startX + (i * gap);
            let x2 = startX + ((i + 1) * gap);
            let cx = (x1 + x2) / 2;
            
            // Desenha um arco por cima
            svg += `<path d="M ${x1},55 Q ${cx},15 ${x2},55" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>`;
            
            // Desenha a seta na direção correta
            if (isRight) {
                svg += `<polygon points="${x2},55 ${x2-6},48 ${x2-2},48" fill="${color}"/>`;
                svg += `<text x="${cx}" y="12" fill="${color}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="12" text-anchor="middle">&times;1000</text>`;
            } else {
                svg += `<polygon points="${x1},55 ${x1+6},48 ${x1+2},48" fill="${color}"/>`;
                svg += `<text x="${cx}" y="12" fill="${color}" font-family="'Poppins', sans-serif" font-weight="bold" font-size="12" text-anchor="middle">&divide;1000</text>`;
            }
        }
        svg += `</svg>`;
        html += svg;
    } else {
        // Espaçamento vazio se não houver saltos
        html += `<div style="height: 65px; width: 100%;"></div>`;
    }

    // Caixas das Unidades
    html += `<div style="display: flex; justify-content: space-between; width: 100%; max-width: 460px; padding: 0 5px;">`;
    s.units.forEach((unit, idx) => {
        let isFrom = idx === s.uFromIdx;
        let isTo = idx === s.uToIdx;
        
        let bg = isFrom ? '#EEF2FF' : (isTo ? '#FFF7ED' : 'transparent');
        let border = isFrom ? '#4F46E5' : (isTo ? '#F59E0B' : '#E5E7EB');
        let col = isFrom ? '#4F46E5' : (isTo ? '#F59E0B' : '#6B7280');
        let weight = (isFrom || isTo) ? 'bold' : '600';
        
        // Clicar muda a seleção se estiver na fase 1
        let clickEvt = s.phase === 1 ? `onclick="clickUnidVolume7AnoPart('unit_${idx}', event)"` : '';
        let cur = s.phase === 1 ? 'cursor:pointer;' : '';
        
        html += `<div ${clickEvt} style="display: flex; justify-content: center; align-items: center; width: 50px; height: 35px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 15px; font-weight: ${weight}; color: ${col}; ${cur} transition: all 0.2s;">${unit}</div>`;
    });
    html += `</div>`;
    html += `</div>`;

    if (s.phase === 1) {
        html += `<div style="display: flex; gap: 20px; align-items: flex-end; margin-top: 15px;">`;
        html += getBox('baseVal', s.baseVal, null, 'Valor');
        
        let isSelFromAct = s.activePart === 'selectFrom';
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">`;
        html += `<div style="font-size: 11px; color: #6B7280; font-weight: 600;">De (Origem)</div>`;
        html += `<div onclick="clickUnidVolume7AnoPart('selectFrom', event)" style="padding: 6px 15px; border-radius: 6px; border: 2px solid ${isSelFromAct ? '#4F46E5' : '#D1D5DB'}; background: ${isSelFromAct ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 18px; font-weight: bold; color: #4F46E5; cursor: pointer;">${s.units[s.uFromIdx]}</div>`;
        html += `</div>`;

        let isSelToAct = s.activePart === 'selectTo';
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">`;
        html += `<div style="font-size: 11px; color: #6B7280; font-weight: 600;">Para (Destino)</div>`;
        html += `<div onclick="clickUnidVolume7AnoPart('selectTo', event)" style="padding: 6px 15px; border-radius: 6px; border: 2px solid ${isSelToAct ? '#F59E0B' : '#D1D5DB'}; background: ${isSelToAct ? 'rgba(245, 158, 11, 0.1)' : 'transparent'}; font-size: 18px; font-weight: bold; color: #F59E0B; cursor: pointer;">${s.units[s.uToIdx]}</div>`;
        html += `</div>`;
        html += `</div>`;
    }

    // ==========================================
    // FASE 2 e 3: Cálculo e Conversão
    // ==========================================
    if (s.phase >= 2) {
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 15px 0;"></div>`;
        
        let jumps = Math.abs(s.uFromIdx - s.uToIdx);
        let expOp = s.uFromIdx < s.uToIdx ? '×' : '÷';
        let expFactor = Math.pow(1000, jumps).toString();

        let isOpCorr = s.opVal !== '' ? s.opVal === expOp : null;
        let isFactCorr = s.factorVal !== '' ? s.factorVal === expFactor : null;
        if (s.phase > 2) { isOpCorr = true; isFactCorr = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; flex-wrap: wrap;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.baseVal} <span style="font-size: 16px; color:#6B7280;">${s.units[s.uFromIdx]}</span></div>`;
        
        // Bloco de Multiplicação/Divisão
        html += `<div style="display: flex; align-items: center; gap: 5px; background: rgba(79, 70, 229, 0.05); padding: 5px 10px; border-radius: 8px; border: 1px dashed #A5B4FC;">`;
        if (s.phase === 2) {
            html += getBox('opVal', s.opVal, isOpCorr, 'Sinal', 'min-width: 40px; font-size: 28px; color: #4F46E5;');
            html += getBox('factorVal', s.factorVal, isFactCorr, `Fator (1000${jumps > 1 ? '^' + jumps : ''})`);
        } else {
            html += `<div style="font-size: 28px; font-weight: bold; color: #4F46E5; margin: 0 5px;">${s.opVal}</div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.factorVal}</div>`;
        }
        html += `</div>`;

        // Bloco de Resultado
        html += `<div style="font-size: 28px; font-weight: bold; color: #4F46E5; margin: 0 5px;">=</div>`;

        if (s.phase >= 3) {
            let valNum = parseFloat(s.baseVal.replace(',', '.'));
            let factorNum = Math.pow(1000, jumps);
            let expFinal = s.uFromIdx < s.uToIdx ? valNum * factorNum : valNum / factorNum;
            expFinal = parseFloat(expFinal.toPrecision(12));
            
            let uFinal = parseFloat(s.finalVal.replace(',', '.'));
            let isFinalCorr = s.finalVal !== '' ? Math.abs(uFinal - expFinal) < 1e-8 : null;
            if (s.phase === 4) isFinalCorr = true;

            html += `<div style="display: flex; align-items: baseline; gap: 5px;">`;
            if (s.phase === 3) {
                html += getBox('finalVal', s.finalVal, isFinalCorr, 'Resultado Final');
                html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">${s.units[s.uToIdx]}</div>`;
            } else {
                html += `<div style="font-size: 32px; font-weight: bold; color: #10B981;">${s.finalVal} <span style="font-size: 22px;">${s.units[s.uToIdx]}</span></div>`;
            }
            html += `</div>`;
        }
        
        html += `</div>`;
    }

    // ==========================================
    // DICAS DE RODAPÉ
    // ==========================================
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Insira o valor. Clique nas caixas superiores para definir a conversão. Enter para avançar)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Clique no sinal para alternar. Conte os saltos e insira o fator total. Ex: 1000 ou 1000000)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align: center;">(Mova a vírgula para a direita ou esquerda de acordo com os zeros. Enter para carimbar)</div>`;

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
