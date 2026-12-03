/*! © 2026 De Olho no Quadro — Samuel da Silva Correia. Todos os direitos reservados. Software proprietário protegido pelas Leis nº 9.610/98 e nº 9.609/98. Proibida a cópia, redistribuição, engenharia reversa ou criação de obras derivadas sem autorização expressa. Contato: deolhonoquadro@gmail.com */
// =========================================
// MÓDULO MATEMÁTICO: 8º ANO
// =========================================
console.log("Módulo 8º Ano carregado com sucesso.");

// =========================================
// NÚMEROS REAIS E CONJUNTOS (8º ANO)
// =========================================
window.clickReais8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'reais-8ano') {
        event.stopPropagation();
        
        if (activeCalcState.phase === 1 && part.startsWith('set_')) {
            activeCalcState.baseSet = part.split('_')[1];
        } else if (activeCalcState.phase === 2 && part.startsWith('user_')) {
            const setKey = part.split('_')[1];
            activeCalcState.userSets[setKey] = !activeCalcState.userSets[setKey];
        } else {
            activeCalcState.activePart = part;
        }
        
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleReais8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.numStr.trim() !== '') {
            s.phase = 2;
            s.activePart = ''; // Foco sai do texto
        } else if (s.phase === 2) {
            // Validação Matemática Estrita dos Subconjuntos
            let exp = { N: false, Z: false, Q: false, I: false, R: true };
            if (s.baseSet === 'N') { exp.N = true; exp.Z = true; exp.Q = true; }
            else if (s.baseSet === 'Z') { exp.Z = true; exp.Q = true; }
            else if (s.baseSet === 'Q') { exp.Q = true; }
            else if (s.baseSet === 'I') { exp.I = true; }
            
            let isCorrect = true;
            ['N', 'Z', 'Q', 'I', 'R'].forEach(k => {
                if (s.userSets[k] !== exp[k]) isCorrect = false;
            });
            
            if (isCorrect) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            } else {
                // Feedback de erro (animação no render)
                s.showError = true;
                setTimeout(() => { s.showError = false; if (typeof updateCalcOverlay === 'function') updateCalcOverlay(); }, 1500);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.phase === 1 && s.activePart === 'numStr') {
        let val = s.numStr;
        // Permite números, vírgula, ponto, menos, barra (fração), raiz (texto), etc.
        if (e.key.length === 1 && /[0-9a-zA-Z.,\-\/()√]/.test(e.key)) {
            e.preventDefault();
            if (val.length < 15) s.numStr += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s.numStr = val.slice(0, -1);
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
}

function renderReais8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 400px;">`;

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Configurar Número Real</div>`;
        
        // Input do Número a classificar
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 5px; width: 100%;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Digite o número (Ex: -5, 0,333, √2):</div>`;
        let actNum = s.activePart === 'numStr';
        html += `<div onclick="clickReais8AnoPart('numStr', event)" style="display: flex; justify-content: center; align-items: center; min-width: 150px; height: 45px; border-radius: 6px; border: 2px solid ${actNum ? '#4F46E5' : '#D1D5DB'}; background: ${actNum ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 24px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px;">${s.numStr === '' ? '&nbsp;' : s.numStr}</div>`;
        html += `</div>`;
        
        // Seletor de Parametrização Pedagógica (Para não usar NLP, o professor diz ao sistema o que esperar)
        html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 5px 0;"></div>`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Selecione a natureza mais restrita do número:</div>`;
        html += `<div style="display: flex; gap: 10px;">`;
        
        const sets = [
            { id: 'N', label: 'ℕ (Natural)' },
            { id: 'Z', label: 'ℤ (Inteiro)' },
            { id: 'Q', label: 'ℚ (Racional)' },
            { id: 'I', label: '𝕀 (Irracional)' }
        ];
        
        sets.forEach(set => {
            let act = s.baseSet === set.id;
            html += `<div onclick="clickReais8AnoPart('set_${set.id}', event)" style="padding: 6px 12px; border-radius: 6px; border: 2px solid ${act ? '#4F46E5' : '#D1D5DB'}; background: ${act ? '#4F46E5' : 'transparent'}; color: ${act ? 'white' : 'var(--pencil-color)'}; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.2s;">${set.label}</div>`;
        });
        
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:10px;">(Pressione Enter para iniciar a atividade)</div>`;
    } else {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Classificação de Conjuntos Numéricos</div>`;
        
        // Exibição do Número Escrito
        html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color); margin: 10px 0;">${s.numStr}</div>`;
        
        // Diagrama/Lista de Conjuntos
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280; margin-bottom: 5px;">A quais conjuntos este número pertence?</div>`;
        html += `<div style="display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; max-width: 350px; ${s.showError ? 'animation: shake 0.4s;' : ''}">`;
        
        const allSets = [
            { id: 'N', label: 'ℕ' },
            { id: 'Z', label: 'ℤ' },
            { id: 'Q', label: 'ℚ' },
            { id: 'I', label: '𝕀' },
            { id: 'R', label: 'ℝ' }
        ];
        
        allSets.forEach(set => {
            let isSelected = s.userSets[set.id];
            let bg = isSelected ? 'rgba(79, 70, 229, 0.15)' : 'transparent';
            let border = isSelected ? '#4F46E5' : '#D1D5DB';
            let col = isSelected ? '#4F46E5' : '#9CA3AF';
            
            if (s.phase === 3) {
                bg = isSelected ? 'rgba(16, 185, 129, 0.15)' : 'transparent';
                border = isSelected ? '#10B981' : '#E5E7EB';
                col = isSelected ? '#10B981' : '#D1D5DB';
            }
            
            html += `<div onclick="${s.phase === 2 ? `clickReais8AnoPart('user_${set.id}', event)` : ''}" style="display: flex; justify-content: center; align-items: center; width: 50px; height: 50px; border-radius: 50%; border: 3px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: ${s.phase === 2 ? 'pointer' : 'default'}; transition: all 0.2s;">${set.label}</div>`;
        });
        
        html += `</div>`;
        
        if (s.phase === 2) {
            if (s.showError) html += `<div style="font-size:13px; color:#EF4444; font-weight:600; margin-top:15px;">Incorreto! Verifique bem as definições.</div>`;
            else html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Clique nos conjuntos corretos e pressione Enter)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:14px; font-weight:bold; color:#10B981; margin-top:15px; text-align: center;">Classificação Perfeita!</div>`;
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
// FRAÇÃO GERATRIZ: DÍZIMA SIMPLES (8º ANO)
// =========================================
window.clickDizimaSimples8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'dizima-simples-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function getGCD8Ano(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { let t = b; b = a % b; a = t; }
    return a;
}

function handleDizimaSimples8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseInt !== '' && s.baseInt !== '-' && s.period !== '') {
            let pStr = s.period;
            let isNeg = s.baseInt.startsWith('-');
            let bIntAbs = isNeg ? s.baseInt.slice(1) : s.baseInt;
            
            s.expNumSub1 = parseInt(bIntAbs + pStr, 10).toString();
            s.expNumSub2 = parseInt(bIntAbs, 10).toString();
            s.expDen = '9'.repeat(pStr.length);
            
            s.phase = 2;
            s.activePart = 'numSub1';
        } 
        else if (s.phase === 2) {
            if (s.numSub1 === s.expNumSub1 && s.numSub2 === s.expNumSub2 && s.den === s.expDen) {
                s.expResNum = (parseInt(s.expNumSub1, 10) - parseInt(s.expNumSub2, 10)).toString();
                s.expResDen = s.expDen;
                s.phase = 3;
                s.activePart = 'resNum';
            }
        } 
        else if (s.phase === 3) {
            if (s.resNum === s.expResNum && s.resDen === s.expResDen) {
                let gcd = getGCD8Ano(parseInt(s.resNum, 10), parseInt(s.resDen, 10));
                if (gcd > 1) {
                    s.expSimpNum = (parseInt(s.resNum, 10) / gcd).toString();
                    s.expSimpDen = (parseInt(s.resDen, 10) / gcd).toString();
                    s.phase = 4;
                    s.activePart = 'simpNum';
                } else {
                    s.phase = 5;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        } 
        else if (s.phase === 4) {
            if (s.simpNum === s.expSimpNum && s.simpDen === s.expSimpDen) {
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
        if (s.phase === 1) fields = ['baseInt', 'period'];
        else if (s.phase === 2) fields = ['numSub1', 'numSub2', 'den'];
        else if (s.phase === 3) fields = ['resNum', 'resDen'];
        else if (s.phase === 4) fields = ['simpNum', 'simpDen'];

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
        if (val.length < 6) s[s.activePart] += e.key;
    } else if (e.key === '-' && s.phase === 1 && s.activePart === 'baseInt' && val === '') {
        e.preventDefault();
        s[s.activePart] = '-';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderDizimaSimples8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect = null, hint = null, css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase === 5) border = 'transparent'; 
        
        let labelHtml = hint ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 4px;">${hint}</div>` : '';

        return `<div style="display: flex; flex-direction: column; align-items: center;">
            ${labelHtml}
            <div onclick="clickDizimaSimples8AnoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; align-items: center; min-width: 50px; height: 42px; padding: 2px 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Fração Geratriz (Dízima Simples)</div>`;

    // ----------------------------------------------------
    // FASE 1: Identificação das partes
    // ----------------------------------------------------
    html += `<div style="display: flex; align-items: flex-end; justify-content: center; gap: 5px; width: 100%;">`;
    
    if (s.phase === 1) {
        html += getBox('baseInt', s.baseInt, null, 'Parte Inteira');
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); padding-bottom: 2px;">,</div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="font-size: 11px; color: #6B7280; font-weight: 600; margin-bottom: 4px;">Período</div>`;
        html += `<div style="display: flex; align-items: center; gap: 2px;">`;
        html += getBox('period', s.period, null, null, 'border-top: 3px solid #4F46E5;');
        html += `<div style="font-size: 24px; font-weight: bold; color: #9CA3AF; margin-left: 2px;">...</div>`;
        html += `</div></div>`;
    } else {
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color);">${s.baseInt},<span style="border-top: 3px solid var(--pencil-color);">${s.period}</span>...</div>`;
    }
    
    html += `</div>`; // Fim da Fase 1

    // ----------------------------------------------------
    // FASE 2: Aplicação da Regra Prática
    // ----------------------------------------------------
    if (s.phase >= 2) {
        let isN1Corr = s.numSub1 !== '' ? s.numSub1 === s.expNumSub1 : null;
        let isN2Corr = s.numSub2 !== '' ? s.numSub2 === s.expNumSub2 : null;
        let isDCorr  = s.den !== '' ? s.den === s.expDen : null;
        if (s.phase > 2) { isN1Corr = true; isN2Corr = true; isDCorr = true; }

        let isNeg = s.baseInt.startsWith('-');

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%; margin-top: 15px;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
        
        if (isNeg) html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">-</div>`;

        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 2) {
            html += `<div style="display: flex; align-items: center; gap: 8px;">`;
            html += getBox('numSub1', s.numSub1, isN1Corr, 'Tudo até ao 1º período');
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); padding-top: 15px;">-</div>`;
            html += getBox('numSub2', s.numSub2, isN2Corr, 'O que não se repete');
            html += `</div>`;
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 6px 0;"></div>`;
            html += getBox('den', s.den, isDCorr, `Tantos 9's como algarismos do período`);
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.numSub1} - ${s.numSub2}</div>`;
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.den}</div>`;
        }
        html += `</div>`;
        html += `</div>`; // Fim da Fase 2
    }

    // ----------------------------------------------------
    // FASE 3 E 4: Fração Resultante e Simplificação
    // ----------------------------------------------------
    if (s.phase >= 3) {
        let isResTCorr = s.resNum !== '' ? s.resNum === s.expResNum : null;
        let isResBCorr = s.resDen !== '' ? s.resDen === s.expResDen : null;
        if (s.phase > 3) { isResTCorr = true; isResBCorr = true; }

        let isNeg = s.baseInt.startsWith('-');

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%; margin-top: 5px;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
        
        if (isNeg) html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">-</div>`;

        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 3) {
            html += getBox('resNum', s.resNum, isResTCorr);
            html += `<div style="width: 60px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += getBox('resDen', s.resDen, isResBCorr);
        } else {
            let color = s.phase === 5 && !s.expSimpNum ? '#10B981' : 'var(--pencil-color)';
            html += `<div style="font-size: 28px; font-weight: bold; color: ${color}; padding: 0 5px;">${s.resNum}</div>`;
            html += `<div style="width: 50px; height: 3px; background-color: ${color}; border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 28px; font-weight: bold; color: ${color}; padding: 0 5px;">${s.resDen}</div>`;
        }
        html += `</div>`;

        // Se houver simplificação (Fase 4)
        if (s.phase >= 4 && s.expSimpNum) {
            let isSimpTCorr = s.simpNum !== '' ? s.simpNum === s.expSimpNum : null;
            let isSimpBCorr = s.simpDen !== '' ? s.simpDen === s.expSimpDen : null;
            if (s.phase === 5) { isSimpTCorr = true; isSimpBCorr = true; }

            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
            
            if (isNeg) html += `<div style="font-size: 28px; font-weight: bold; color: #10B981;">-</div>`;

            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            if (s.phase === 4) {
                html += getBox('simpNum', s.simpNum, isSimpTCorr, 'Fração Irredutível');
                html += `<div style="width: 60px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
                html += getBox('simpDen', s.simpDen, isSimpBCorr);
            } else {
                html += `<div style="font-size: 32px; font-weight: bold; color: #10B981; padding: 0 5px;">${s.simpNum}</div>`;
                html += `<div style="width: 50px; height: 3px; background-color: #10B981; border-radius: 2px; margin: 2px 0;"></div>`;
                html += `<div style="font-size: 32px; font-weight: bold; color: #10B981; padding: 0 5px;">${s.simpDen}</div>`;
            }
            html += `</div>`;
        }

        html += `</div>`; // Fim da Fase 3 e 4
    }

    // Dicas do Rodapé
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Tab para alternar. Pressione Enter para preparar a fração)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(No numerador subtraia a parte não periódica. No denominador coloque os '9's correspondentes)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Efetue a subtração do numerador para criar a fração geratriz. Enter para validar)</div>`;
    else if (s.phase === 4) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Simplifique a fração ao máximo. Enter para carimbar)</div>`;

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
// FRAÇÃO GERATRIZ: DÍZIMA COMPOSTA (8º ANO)
// =========================================
window.clickDizimaComposta8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'dizima-composta-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleDizimaComposta8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseInt !== '' && s.baseInt !== '-' && s.nonPeriod !== '' && s.period !== '') {
            let pStr = s.period;
            let npStr = s.nonPeriod;
            let isNeg = s.baseInt.startsWith('-');
            let bIntAbs = isNeg ? s.baseInt.slice(1) : s.baseInt;
            
            s.expNumSub1 = parseInt(bIntAbs + npStr + pStr, 10).toString();
            s.expNumSub2 = parseInt(bIntAbs + npStr, 10).toString();
            s.expDen = '9'.repeat(pStr.length) + '0'.repeat(npStr.length);
            
            s.phase = 2;
            s.activePart = 'numSub1';
        } 
        else if (s.phase === 2) {
            if (s.numSub1 === s.expNumSub1 && s.numSub2 === s.expNumSub2 && s.den === s.expDen) {
                s.expResNum = (parseInt(s.expNumSub1, 10) - parseInt(s.expNumSub2, 10)).toString();
                s.expResDen = s.expDen;
                s.phase = 3;
                s.activePart = 'resNum';
            }
        } 
        else if (s.phase === 3) {
            if (s.resNum === s.expResNum && s.resDen === s.expResDen) {
                // Utiliza a função getGCD8Ano da ferramenta anterior
                let gcd = getGCD8Ano(parseInt(s.resNum, 10), parseInt(s.resDen, 10));
                if (gcd > 1) {
                    s.expSimpNum = (parseInt(s.resNum, 10) / gcd).toString();
                    s.expSimpDen = (parseInt(s.resDen, 10) / gcd).toString();
                    s.phase = 4;
                    s.activePart = 'simpNum';
                } else {
                    s.phase = 5;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        } 
        else if (s.phase === 4) {
            if (s.simpNum === s.expSimpNum && s.simpDen === s.expSimpDen) {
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
        if (s.phase === 1) fields = ['baseInt', 'nonPeriod', 'period'];
        else if (s.phase === 2) fields = ['numSub1', 'numSub2', 'den'];
        else if (s.phase === 3) fields = ['resNum', 'resDen'];
        else if (s.phase === 4) fields = ['simpNum', 'simpDen'];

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
        if (val.length < 6) s[s.activePart] += e.key;
    } else if (e.key === '-' && s.phase === 1 && s.activePart === 'baseInt' && val === '') {
        e.preventDefault();
        s[s.activePart] = '-';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderDizimaComposta8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 520px;">`;

    const getBox = (part, val, isCorrect = null, hint = null, css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase === 5) border = 'transparent'; 
        
        let labelHtml = hint ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 4px;">${hint}</div>` : '';

        return `<div style="display: flex; flex-direction: column; align-items: center;">
            ${labelHtml}
            <div onclick="clickDizimaComposta8AnoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; align-items: center; min-width: 50px; height: 42px; padding: 2px 8px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Fração Geratriz (Dízima Composta)</div>`;

    // ----------------------------------------------------
    // FASE 1: Identificação das partes
    // ----------------------------------------------------
    html += `<div style="display: flex; align-items: flex-end; justify-content: center; gap: 5px; width: 100%;">`;
    
    if (s.phase === 1) {
        html += getBox('baseInt', s.baseInt, null, 'Parte Inteira');
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); padding-bottom: 2px;">,</div>`;
        html += getBox('nonPeriod', s.nonPeriod, null, 'Anti-Período');
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="font-size: 11px; color: #6B7280; font-weight: 600; margin-bottom: 4px;">Período</div>`;
        html += `<div style="display: flex; align-items: center; gap: 2px;">`;
        html += getBox('period', s.period, null, null, 'border-top: 3px solid #4F46E5;');
        html += `<div style="font-size: 24px; font-weight: bold; color: #9CA3AF; margin-left: 2px;">...</div>`;
        html += `</div></div>`;
    } else {
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color);">${s.baseInt},${s.nonPeriod}<span style="border-top: 3px solid var(--pencil-color);">${s.period}</span>...</div>`;
    }
    
    html += `</div>`; // Fim da Fase 1

    // ----------------------------------------------------
    // FASE 2: Aplicação da Regra Prática
    // ----------------------------------------------------
    if (s.phase >= 2) {
        let isN1Corr = s.numSub1 !== '' ? s.numSub1 === s.expNumSub1 : null;
        let isN2Corr = s.numSub2 !== '' ? s.numSub2 === s.expNumSub2 : null;
        let isDCorr  = s.den !== '' ? s.den === s.expDen : null;
        if (s.phase > 2) { isN1Corr = true; isN2Corr = true; isDCorr = true; }

        let isNeg = s.baseInt.startsWith('-');

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%; margin-top: 15px;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
        
        if (isNeg) html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">-</div>`;

        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 2) {
            html += `<div style="display: flex; align-items: center; gap: 8px;">`;
            html += getBox('numSub1', s.numSub1, isN1Corr, 'Tudo até ao 1º período');
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); padding-top: 15px;">-</div>`;
            html += getBox('numSub2', s.numSub2, isN2Corr, 'O que não se repete');
            html += `</div>`;
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 6px 0;"></div>`;
            html += getBox('den', s.den, isDCorr, `9s(período) e 0s(anti-período)`);
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.numSub1} - ${s.numSub2}</div>`;
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.den}</div>`;
        }
        html += `</div>`;
        html += `</div>`; // Fim da Fase 2
    }

    // ----------------------------------------------------
    // FASE 3 E 4: Fração Resultante e Simplificação
    // ----------------------------------------------------
    if (s.phase >= 3) {
        let isResTCorr = s.resNum !== '' ? s.resNum === s.expResNum : null;
        let isResBCorr = s.resDen !== '' ? s.resDen === s.expResDen : null;
        if (s.phase > 3) { isResTCorr = true; isResBCorr = true; }

        let isNeg = s.baseInt.startsWith('-');

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%; margin-top: 5px;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
        
        if (isNeg) html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">-</div>`;

        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 3) {
            html += getBox('resNum', s.resNum, isResTCorr);
            html += `<div style="width: 60px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
            html += getBox('resDen', s.resDen, isResBCorr);
        } else {
            let color = s.phase === 5 && !s.expSimpNum ? '#10B981' : 'var(--pencil-color)';
            html += `<div style="font-size: 28px; font-weight: bold; color: ${color}; padding: 0 5px;">${s.resNum}</div>`;
            html += `<div style="width: 50px; height: 3px; background-color: ${color}; border-radius: 2px; margin: 2px 0;"></div>`;
            html += `<div style="font-size: 28px; font-weight: bold; color: ${color}; padding: 0 5px;">${s.resDen}</div>`;
        }
        html += `</div>`;

        // Se houver simplificação (Fase 4)
        if (s.phase >= 4 && s.expSimpNum) {
            let isSimpTCorr = s.simpNum !== '' ? s.simpNum === s.expSimpNum : null;
            let isSimpBCorr = s.simpDen !== '' ? s.simpDen === s.expSimpDen : null;
            if (s.phase === 5) { isSimpTCorr = true; isSimpBCorr = true; }

            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
            
            if (isNeg) html += `<div style="font-size: 28px; font-weight: bold; color: #10B981;">-</div>`;

            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            if (s.phase === 4) {
                html += getBox('simpNum', s.simpNum, isSimpTCorr, 'Fração Irredutível');
                html += `<div style="width: 60px; height: 3px; background-color: var(--pencil-color); border-radius: 2px; margin: 4px 0;"></div>`;
                html += getBox('simpDen', s.simpDen, isSimpBCorr);
            } else {
                html += `<div style="font-size: 32px; font-weight: bold; color: #10B981; padding: 0 5px;">${s.simpNum}</div>`;
                html += `<div style="width: 50px; height: 3px; background-color: #10B981; border-radius: 2px; margin: 2px 0;"></div>`;
                html += `<div style="font-size: 32px; font-weight: bold; color: #10B981; padding: 0 5px;">${s.simpDen}</div>`;
            }
            html += `</div>`;
        }

        html += `</div>`; // Fim da Fase 3 e 4
    }

    // Dicas do Rodapé
    if (s.phase === 1) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px;">(Tab para alternar. Pressione Enter para preparar a fração)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Numerador: Junte tudo e subtraia a parte não periódica. Denom.: Use '9' para o período e '0' para anti-período)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Efetue a subtração do numerador para criar a fração geratriz. Enter para validar)</div>`;
    else if (s.phase === 4) html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Simplifique a fração ao máximo. Enter para carimbar)</div>`;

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
// PORCENTAGEM E FATOR DE MULTIPLICAÇÃO (8º ANO)
// =========================================
window.clickPorcentagem8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'porcentagem-8ano') {
        event.stopPropagation();
        
        if (activeCalcState.phase === 1 && part.startsWith('mode_')) {
            activeCalcState.mode = part.split('_')[1];
        } else {
            activeCalcState.activePart = part;
        }
        
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handlePorcentagem8AnoKeydown(e) {
    const s = activeCalcState;
    const parseNum = (str) => parseFloat(str.replace(',', '.'));

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.valIni !== '' && s.valPerc !== '') {
            s.phase = 2;
            s.activePart = s.mode === 'taxa' ? 'fator' : 'newPerc';
        } 
        else if (s.phase === 2) {
            let p = parseNum(s.valPerc);
            let expFator = 0;
            let isValid = false;

            if (s.mode === 'taxa') {
                expFator = p / 100;
                isValid = s.fator !== '' && parseNum(s.fator) === expFator;
            } else {
                let expNewPerc = s.mode === 'aumento' ? 100 + p : 100 - p;
                expFator = expNewPerc / 100;
                let isNewPercOk = s.newPerc !== '' && parseNum(s.newPerc) === expNewPerc;
                let isFatorOk = s.fator !== '' && parseNum(s.fator) === expFator;
                isValid = isNewPercOk && isFatorOk;
            }
            
            if (isValid) {
                s.phase = 3;
                s.activePart = 'valFinal';
            }
        } 
        else if (s.phase === 3) {
            let p = parseNum(s.valPerc);
            let v = parseNum(s.valIni);
            let expFator = s.mode === 'taxa' ? p / 100 : ((s.mode === 'aumento' ? 100 + p : 100 - p) / 100);
            
            // Arredonda para 2 casas decimais (típico de moeda/valores em porcentagem)
            let expFinal = Math.round((v * expFator) * 100) / 100;
            
            if (s.valFinal !== '' && parseNum(s.valFinal) === expFinal) {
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
        if (s.phase === 1) fields = ['valIni', 'valPerc'];
        else if (s.phase === 2 && s.mode !== 'taxa') fields = ['newPerc', 'fator'];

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

function renderPorcentagem8AnoOverlay() {
    const s = activeCalcState;
    const parseNum = (str) => parseFloat(str.replace(',', '.'));
    
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect = null, hint = null, css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        if (s.phase === 4) border = 'transparent'; 
        
        let labelHtml = hint ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 4px;">${hint}</div>` : '';

        return `<div style="display: flex; flex-direction: column; align-items: center;">
            ${labelHtml}
            <div onclick="clickPorcentagem8AnoPart('${part}', event)" style="position: relative; display: flex; justify-content: center; align-items: center; min-width: 60px; height: 40px; padding: 2px 10px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 22px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Porcentagem e Fator</div>`;
        
        // Menu de Seleção de Operação
        html += `<div style="display: flex; gap: 10px; margin-bottom: 10px;">`;
        const modes = [
            { id: 'aumento', label: 'Aumento (+)' },
            { id: 'desconto', label: 'Desconto (-)' },
            { id: 'taxa', label: 'Apenas a Taxa' }
        ];
        
        modes.forEach(m => {
            let act = s.mode === m.id;
            html += `<div onclick="clickPorcentagem8AnoPart('mode_${m.id}', event)" style="padding: 6px 12px; border-radius: 6px; border: 2px solid ${act ? '#4F46E5' : '#D1D5DB'}; background: ${act ? '#4F46E5' : 'transparent'}; color: ${act ? 'white' : 'var(--pencil-color)'}; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.2s;">${m.label}</div>`;
        });
        html += `</div>`;
        
        // Inputs Base
        html += `<div style="display: flex; align-items: flex-end; gap: 15px; width: 100%; justify-content: center;">`;
        html += getBox('valIni', s.valIni, null, 'Valor Inicial');
        html += `<div style="width: 2px; height: 40px; background-color: #E5E7EB; margin: 0 5px;"></div>`;
        html += getBox('valPerc', s.valPerc, null, 'Taxa (%)');
        html += `</div>`;
        
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Insira os valores e pressione Enter para avançar)</div>`;
    } else {
        let opName = s.mode === 'aumento' ? 'Aumento' : (s.mode === 'desconto' ? 'Desconto' : 'Cálculo da Taxa');
        let opSym = s.mode === 'aumento' ? '+' : '-';
        let p = parseNum(s.valPerc);
        
        let expNewPerc = s.mode === 'aumento' ? 100 + p : (s.mode === 'desconto' ? 100 - p : p);
        let expFator = expNewPerc / 100;

        if (s.phase === 4) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:10px;">Cálculo Concluído!</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">${opName} de ${s.valPerc}%</div>`;

        html += `<div style="display: flex; flex-direction: column; gap: 15px; width: 100%; border: 2px solid ${s.phase === 4 ? '#10B981' : '#E5E7EB'}; padding: 15px; border-radius: 8px; background: ${s.phase === 4 ? 'rgba(16, 185, 129, 0.05)' : 'rgba(0,0,0,0.02)'};">`;
        
        // FASE 2: DESCOBRIR O FATOR
        html += `<div style="font-size: 14px; font-weight: 600; color: #4B5563; text-transform: uppercase; border-bottom: 2px solid #E5E7EB; padding-bottom: 5px;">1. Determinar o Fator</div>`;
        
        let isNewPercCorr = s.newPerc !== '' ? parseNum(s.newPerc) === expNewPerc : null;
        let isFatorCorr = s.fator !== '' ? parseNum(s.fator) === expFator : null;
        if (s.phase >= 3) { isNewPercCorr = true; isFatorCorr = true; }

        if (s.mode !== 'taxa') {
            html += `<div style="display: flex; align-items: center; gap: 10px;">`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">100%</div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: #4F46E5;">${opSym}</div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.valPerc}%</div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
            html += getBox('newPerc', s.newPerc, isNewPercCorr);
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">%</div>`;
            html += `</div>`;
            
            html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 5px;">`;
            html += `<div style="font-size: 16px; font-weight: bold; color: #6B7280;">Fator Decimal = </div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.phase >= 3 ? s.newPerc : (s.newPerc || '?')} / 100</div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
            html += getBox('fator', s.fator, isFatorCorr);
            html += `</div>`;
        } else {
            html += `<div style="display: flex; align-items: center; gap: 10px;">`;
            html += `<div style="font-size: 16px; font-weight: bold; color: #6B7280;">Fator Decimal = </div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.valPerc} / 100</div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
            html += getBox('fator', s.fator, isFatorCorr);
            html += `</div>`;
        }

        // FASE 3: CALCULAR O VALOR FINAL
        if (s.phase >= 3) {
            html += `<div style="font-size: 14px; font-weight: 600; color: #4B5563; text-transform: uppercase; border-bottom: 2px solid #E5E7EB; padding-bottom: 5px; margin-top: 10px;">2. Valor Final</div>`;
            
            let v = parseNum(s.valIni);
            let expFinal = Math.round((v * expFator) * 100) / 100;
            let isFinalCorr = s.valFinal !== '' ? parseNum(s.valFinal) === expFinal : null;
            if (s.phase === 4) isFinalCorr = true;

            html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 5px;">`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${s.valIni}</div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: #4F46E5;">&times;</div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${s.fator}</div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
            html += getBox('valFinal', s.valFinal, isFinalCorr, null, 'font-size: 28px;');
            html += `</div>`;
        }

        html += `</div>`;
        
        if (s.phase === 2) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:10px; text-align: center;">(Encontre o Fator multiplicativo equivalente. Pressione Enter para validar)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:10px; text-align: center;">(Multiplique o Valor Inicial pelo Fator para obter a resposta direta. Enter para carimbar)</div>`;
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
// POTENCIAÇÃO (BASE RACIONAL, EXP. INTEIRO) - 8º ANO
// =========================================
window.clickPotencia8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'potencia-8ano') {
        event.stopPropagation();
        const s = activeCalcState;

        if (s.phase === 1 && part === 'toggleType') {
            s.baseType = s.baseType === 'int' ? 'frac' : 'int';
            s.bBot = '';
        } else if (['bSign', 'invSign', 'resSign'].includes(part)) {
            if (part === 'bSign' && s.phase > 1) return;
            if (part === 'invSign' && s.phase > 2) return;
            if (part === 'resSign' && s.phase > 4) return;
            
            s[part] = s[part] === '+' ? '-' : '+';
        } else {
            s.activePart = part;
        }

        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handlePotencia8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            let isValid = s.bTop !== '' && s.expVal !== '' && s.expVal !== '-';
            if (s.baseType === 'frac' && (s.bBot === '' || s.bBot === '0')) isValid = false;
            if (s.bTop === '0' && s.expVal.startsWith('-')) isValid = false; 
            
            if (isValid) {
                let eVal = parseInt(s.expVal, 10);
                if (eVal < 0) {
                    s.phase = 2; 
                    s.activePart = 'invTop';
                    if (s.bSign === '+') s.invSign = '+'; 
                } else if (eVal > 1 && eVal <= 8) { 
                    s.phase = 3;
                    // PREENCHE AUTOMATICAMENTE O SINAL NEGATIVO NA EXPANSÃO
                    let prefix = s.bSign === '-' ? '-' : '';
                    s.expAns = new Array(eVal).fill(prefix);
                    s.activePart = 'expPart-0';
                } else {
                    s.phase = 4; 
                    s.activePart = 'resTop';
                    let expS = (s.bSign === '-' && eVal % 2 !== 0) ? '-' : '+';
                    if (expS === '+') s.resSign = '+';
                }
            }
        } 
        else if (s.phase === 2) {
            let expInvS = s.bSign; 
            let expInvT = s.baseType === 'int' ? '1' : s.bBot;
            let expInvB = s.bTop;
            
            let isSCorr = s.invSign === expInvS || (expInvS === '+' && s.invSign === '');
            let isTCorr = s.invTop === expInvT;
            let isBCorr = (s.baseType === 'frac' || s.invBot !== '') ? s.invBot === expInvB : true; 

            if (isSCorr && isTCorr && isBCorr) {
                let absExp = Math.abs(parseInt(s.expVal, 10));
                if (absExp > 1 && absExp <= 8) {
                    s.phase = 3;
                    // PREENCHE AUTOMATICAMENTE O SINAL NEGATIVO NA EXPANSÃO
                    let prefix = s.bSign === '-' ? '-' : '';
                    s.expAns = new Array(absExp).fill(prefix);
                    s.activePart = 'expPart-0';
                } else {
                    s.phase = 4;
                    s.activePart = 'resTop';
                    let expS = (s.bSign === '-' && absExp % 2 !== 0) ? '-' : '+';
                    if (expS === '+') s.resSign = '+';
                }
            }
        } 
        else if (s.phase === 3) {
            let eVal = parseInt(s.expVal, 10);
            let checkT = eVal < 0 ? (s.baseType === 'int' ? '1' : s.bBot) : s.bTop;
            let checkB = eVal < 0 ? s.bTop : (s.baseType === 'int' ? '' : s.bBot);
            
            // Validação Rigorosa: Se for negativo, OBRIGA a ter o sinal
            let allCorrect = true;
            for (let i = 0; i < s.expAns.length; i++) {
                let ans = s.expAns[i];
                let exp = checkB ? `${checkT}/${checkB}` : `${checkT}`;
                let expNeg = `-${exp}`;
                let expPos = `+${exp}`;
                
                if (s.bSign === '-') {
                    if (ans !== expNeg) allCorrect = false;
                } else {
                    if (ans !== exp && ans !== expPos) allCorrect = false;
                }
            }

            if (allCorrect) {
                s.phase = 4;
                s.activePart = 'resTop';
                let absExp = Math.abs(parseInt(s.expVal, 10));
                let expS = (s.bSign === '-' && absExp % 2 !== 0) ? '-' : '+';
                if (expS === '+') s.resSign = '+';
            } else {
                let parts = s.activePart.split('-');
                if (parts[0] === 'expPart') {
                    let idx = parseInt(parts[1], 10);
                    if (idx + 1 < s.expAns.length) s.activePart = `expPart-${idx + 1}`;
                }
            }
        }
        else if (s.phase === 4) {
            let eVal = parseInt(s.expVal, 10);
            let absExp = Math.abs(eVal);
            
            let base_t = eVal < 0 ? (s.baseType === 'int' ? '1' : s.bBot) : s.bTop;
            let base_b = eVal < 0 ? s.bTop : (s.baseType === 'frac' ? s.bBot : '1');
            
            let expResT = Math.pow(parseInt(base_t, 10), absExp);
            let expResB = Math.pow(parseInt(base_b, 10), absExp);
            let expResS = (s.bSign === '-' && absExp % 2 !== 0) ? '-' : '+';
            
            if (eVal === 0) { expResT = 1; expResB = 1; expResS = '+'; }

            let isSCorr = s.resSign === expResS || (expResS === '+' && s.resSign === '');
            let isTCorr = s.resTop !== '' && parseInt(s.resTop, 10) === expResT;
            let isBCorr = true;
            if (expResB !== 1 || s.resBot !== '') isBCorr = s.resBot !== '' && parseInt(s.resBot, 10) === expResB;

            if (isSCorr && isTCorr && isBCorr) {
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
        if (s.phase === 1) fields = s.baseType === 'int' ? ['bTop', 'expVal'] : ['bTop', 'bBot', 'expVal'];
        else if (s.phase === 2) fields = ['invTop', 'invBot'];
        else if (s.phase === 4) fields = ['resSign', 'resTop', 'resBot'];

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
                s.activePart = fields[(idx + 1) % fields.length];
            } else {
                s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        } else if (s.phase === 3 && s.activePart.startsWith('expPart')) {
            let idx = parseInt(s.activePart.split('-')[1], 10);
            if (['ArrowLeft', 'ArrowUp'].includes(e.key) && idx > 0) s.activePart = `expPart-${idx - 1}`;
            else if (['ArrowRight', 'ArrowDown', 'Tab'].includes(e.key) && idx + 1 < s.expAns.length) s.activePart = `expPart-${idx + 1}`;
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;

    if (['+', '-'].includes(e.key) && ['bSign', 'invSign', 'resSign'].includes(s.activePart)) {
        e.preventDefault();
        s[s.activePart] = e.key;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }
    
    let isExpPart = s.activePart.startsWith('expPart-');
    let expIdx = isExpPart ? parseInt(s.activePart.split('-')[1], 10) : -1;
    let val = isExpPart ? (s.expAns[expIdx] || '') : (s[s.activePart] || '');

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 6) val += e.key;
    } else if (e.key === '/' && s.phase === 1 && s.activePart === 'bTop' && s.baseType === 'int') {
        e.preventDefault();
        s.baseType = 'frac';
        s.activePart = 'bBot';
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return; 
    } else if (e.key === '-' && s.activePart === 'expVal' && val === '') {
        e.preventDefault(); val = '-';
    } else if (e.key === '-' && s.phase === 3 && val === '') { 
        e.preventDefault(); val = '-';
    } else if (e.key === '/' && s.phase === 3 && !val.includes('/')) { 
        e.preventDefault(); val += '/';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else {
        return; 
    }

    if (isExpPart) s.expAns[expIdx] = val;
    else s[s.activePart] = val;
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderPotencia8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 12px; font-family: 'Poppins', sans-serif; padding: 25px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect = null, css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 5) border = '2px solid transparent'; 
        
        let displayVal = val === '' ? '&nbsp;' : val;
        
        // TRUQUE VISUAL: Transforma "-3/2" em fração vertical perfeita, com suporte para o traço automático
        if (typeof displayVal === 'string' && displayVal.includes('/')) {
            let p = displayVal.split('/');
            let sign = '';
            let top = p[0];
            if (top.startsWith('-')) { sign = '-'; top = top.substring(1); }
            else if (top.startsWith('+')) { sign = '+'; top = top.substring(1); }
            
            displayVal = `<div style="display:flex; align-items:center; gap:4px; font-size: 0.9em;">`;
            if (sign) displayVal += `<div style="margin-top:2px;">${sign}</div>`;
            displayVal += `<div style="display:flex; flex-direction:column; align-items:center;">
                             <div>${top === '' ? '&nbsp;' : top}</div>
                             <div style="width:100%; height:3px; background-color:currentColor; margin:2px 0; border-radius:2px;"></div>
                             <div>${p[1] === '' ? '&nbsp;' : p[1]}</div>
                           </div></div>`;
        } else if (typeof displayVal === 'string' && displayVal === '-') {
            // Desenha apenas o sinal de menos se for o estado inicial pré-preenchido
            displayVal = `<div style="display:flex; align-items:center; gap:4px; font-size: 0.9em;"><div style="margin-top:2px;">-</div><div style="color:#9CA3AF;">&nbsp;</div></div>`;
        }

        return `<div onclick="clickPotencia8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 40px; min-height: 35px; padding: 2px 5px; border-bottom: ${border}; background: ${bg}; font-size: 26px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
            ${displayVal}
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Potenciação (Inteiros e Frações)</div>`;
        
        html += `<div style="display: flex; align-items: flex-end; gap: 5px; margin-top: 5px;">`;
        html += `<div onclick="clickPotencia8AnoPart('toggleType', event)" style="margin-right: 10px; margin-bottom: 5px; cursor: pointer; color: #4F46E5; background: rgba(79, 70, 229, 0.1); padding: 6px 12px; border-radius: 6px; font-size: 13px; font-weight: 600; border: 1px dashed #4F46E5;">Alternar: ${s.baseType === 'int' ? 'Inteiro' : 'Fração'}</div>`;

        html += `<div style="display: flex; align-items: center; gap: 2px;">`;
        html += `<div style="font-size: 45px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
        
        let cSign = s.bSign === '-' ? '#EF4444' : 'var(--pencil-color)';
        html += `<div onclick="clickPotencia8AnoPart('bSign', event)" style="display: inline-flex; justify-content: center; align-items: center; width: 30px; height: 35px; font-size: 26px; font-weight: bold; color: ${cSign}; cursor: pointer;">${s.bSign}</div>`;
        
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += getBox('bTop', s.bTop);
        if (s.baseType === 'frac') {
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); margin: 2px 0;"></div>`;
            html += getBox('bBot', s.bBot);
        }
        html += `</div>`;
        html += `<div style="font-size: 45px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
        html += `</div>`;
        
        html += `<div style="align-self: flex-start; margin-top: -10px; margin-left: -5px;">`;
        html += getBox('expVal', s.expVal, null, 'font-size: 20px; color: #4F46E5; height: 28px; min-width: 30px;');
        html += `</div>`;
        html += `</div>`;

        html += `<div style="font-size:12px; color:#6B7280; margin-top:15px;">(Clique no sinal para alternar. Dica: Pressione / para criar fração. Enter para resolver)</div>`;
    } else {
        if (s.phase === 5) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:15px;">Cálculo Concluído!</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:15px;">Resolução de Potências</div>`;

        let eVal = parseInt(s.expVal, 10);
        let absExp = Math.abs(eVal);
        let bTopVal = s.bTop;
        let bBotVal = s.baseType === 'frac' ? s.bBot : '';
        let bSign = s.bSign;

        html += `<div style="display: flex; align-items: flex-start; gap: 2px; flex-wrap: wrap;">`;
        
        html += `<div style="display: flex; align-items: center; gap: 2px;">`;
        html += `<div style="font-size: 35px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
        if (bSign === '-') html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${bSign}</div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${bTopVal}</div>`;
        if (s.baseType === 'frac') {
            html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); margin: 2px 0;"></div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${bBotVal}</div>`;
        }
        html += `</div>`;
        html += `<div style="font-size: 35px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
        html += `<div style="align-self: flex-start; font-size: 18px; font-weight: bold; color: #4F46E5; margin-top: -5px;">${s.expVal}</div>`;
        html += `</div>`;

        if (eVal < 0) {
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); margin: 5px 8px 0 8px;">=</div>`;
            
            let expInvS = s.bSign; 
            let expInvT = s.baseType === 'int' ? '1' : s.bBot;
            let expInvB = s.bTop;
            
            let isSCorr = s.invSign !== '' ? (s.invSign === expInvS || (expInvS === '+' && s.invSign === '')) : null;
            let isTCorr = s.invTop !== '' ? s.invTop === expInvT : null;
            let isBCorr = s.invBot !== '' ? s.invBot === expInvB : null;
            if (s.phase > 2) { isSCorr = true; isTCorr = true; isBCorr = true; }

            html += `<div style="display: flex; align-items: center; gap: 2px;">`;
            html += `<div style="font-size: 35px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
            
            if (s.phase === 2) {
                let cSign = s.invSign === '-' ? '#EF4444' : 'var(--pencil-color)';
                html += `<div onclick="clickPotencia8AnoPart('invSign', event)" style="display: inline-flex; justify-content: center; align-items: center; width: 25px; font-size: 24px; font-weight: bold; color: ${cSign}; cursor: pointer;">${s.invSign}</div>`;
            } else {
                if (s.invSign === '-') html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${s.invSign}</div>`;
            }

            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            if (s.phase === 2) {
                html += getBox('invTop', s.invTop, isTCorr, 'font-size: 22px; height: 30px;');
                html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); margin: 2px 0;"></div>`;
                html += getBox('invBot', s.invBot, isBCorr, 'font-size: 22px; height: 30px;');
            } else {
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); padding: 0 4px;">${s.invTop}</div>`;
                html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); margin: 2px 0;"></div>`;
                html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); padding: 0 4px;">${s.invBot}</div>`;
            }
            html += `</div>`;
            html += `<div style="font-size: 35px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
            html += `<div style="align-self: flex-start; font-size: 18px; font-weight: bold; color: #4F46E5; margin-top: -5px;">${absExp}</div>`;
            html += `</div>`;
        }

        if (s.phase >= 3 && absExp > 1 && absExp <= 8) {
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color); margin: 5px 8px 0 8px;">=</div>`;
            
            let checkT = eVal < 0 ? (s.baseType === 'int' ? '1' : s.bBot) : s.bTop;
            let checkB = eVal < 0 ? s.bTop : (s.baseType === 'int' ? '' : s.bBot);
            let checkS = s.bSign === '-' ? '-' : ''; 
            let expAnsFull = s.baseType === 'int' && eVal >= 0 ? `${checkS}${checkT}` : (checkB ? `${checkS}${checkT}/${checkB}` : `${checkS}${checkT}`);
            let expAnsNoSign = s.baseType === 'int' && eVal >= 0 ? checkT : (checkB ? `${checkT}/${checkB}` : checkT);

            html += `<div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 5px;">`;
            for (let i = 0; i < absExp; i++) {
                let ans = s.expAns[i];
                let isCorr = ans !== '' && ans !== '-' ? (ans === expAnsFull || ans === expAnsNoSign) : null;
                if (s.phase > 3) isCorr = true;

                html += `<div style="display: flex; align-items: center; gap: 2px;">`;
                html += `<div style="font-size: 26px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
                if (s.phase === 3) {
                    html += getBox(`expPart-${i}`, ans, isCorr, 'font-size: 20px; min-height: 35px; min-width: 50px;');
                } else {
                    // O TEXTO DA IMAGEM É GERADO AQUI SE CARIMBAR
                    let displayAns = ans;
                    if (typeof displayAns === 'string' && displayAns.includes('/')) {
                        let p = displayAns.split('/');
                        let sign = '';
                        let top = p[0];
                        if (top.startsWith('-')) { sign = '-'; top = top.substring(1); }
                        else if (top.startsWith('+')) { sign = '+'; top = top.substring(1); }
                        
                        displayAns = `<div style="display:flex; align-items:center; gap:4px; font-size: 0.9em;">`;
                        if (sign) displayAns += `<div style="margin-top:2px;">${sign}</div>`;
                        displayAns += `<div style="display:flex; flex-direction:column; align-items:center;">
                                         <div>${top === '' ? '&nbsp;' : top}</div>
                                         <div style="width:100%; height:3px; background-color:currentColor; margin:2px 0; border-radius:2px;"></div>
                                         <div>${p[1] === '' ? '&nbsp;' : p[1]}</div>
                                       </div></div>`;
                    }
                    html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">${displayAns}</div>`;
                }
                html += `<div style="font-size: 26px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
                html += `</div>`;
                
                if (i < absExp - 1) {
                    html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">&times;</div>`;
                }
            }
            html += `</div>`;
        }

        if (s.phase >= 4) {
            html += `<div style="display: flex; align-items: center; margin-top: 5px;">`;
            html += `<div style="font-size: 24px; font-weight: bold; color: #10B981; margin: 0 8px;">=</div>`;
            
            let base_t = eVal < 0 ? (s.baseType === 'int' ? '1' : s.bBot) : s.bTop;
            let base_b = eVal < 0 ? s.bTop : (s.baseType === 'frac' ? s.bBot : '1');
            
            let expResT = Math.pow(parseInt(base_t, 10), absExp);
            let expResB = Math.pow(parseInt(base_b, 10), absExp);
            let expResS = (s.bSign === '-' && absExp % 2 !== 0) ? '-' : '+';
            
            if (eVal === 0) { expResT = 1; expResB = 1; expResS = '+'; }

            let isSCorr = s.resSign !== '' ? (s.resSign === expResS || (expResS === '+' && s.resSign === '')) : null;
            let isTCorr = s.resTop !== '' && parseInt(s.resTop, 10) === expResT;
            let isBCorr = true;
            if (expResB !== 1 || s.resBot !== '') isBCorr = s.resBot !== '' && parseInt(s.resBot, 10) === expResB;
            if (s.phase === 5) { isSCorr = true; isTCorr = true; isBCorr = true; }

            if (s.phase === 4) {
                let cSign = s.resSign === '-' ? '#EF4444' : 'var(--pencil-color)';
                html += `<div onclick="clickPotencia8AnoPart('resSign', event)" style="display: inline-flex; justify-content: center; align-items: center; width: 25px; font-size: 24px; font-weight: bold; color: ${cSign}; cursor: pointer;">${s.resSign}</div>`;
            } else {
                if (s.resSign === '-') html += `<div style="font-size: 24px; font-weight: bold; color: #10B981;">${s.resSign}</div>`;
            }

            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            if (s.phase === 4) {
                html += getBox('resTop', s.resTop, isTCorr, 'font-size: 24px; height: 35px;');
                if (expResB !== 1 || s.resBot !== '') {
                    html += `<div style="width: 100%; height: 3px; background-color: var(--pencil-color); margin: 4px 0;"></div>`;
                    html += getBox('resBot', s.resBot, isBCorr, 'font-size: 24px; height: 35px;');
                }
            } else {
                html += `<div style="font-size: 28px; font-weight: bold; color: #10B981; padding: 0 5px;">${s.resTop}</div>`;
                if (s.resBot !== '' && s.resBot !== '1') {
                    html += `<div style="width: 100%; height: 3px; background-color: #10B981; margin: 2px 0;"></div>`;
                    html += `<div style="font-size: 28px; font-weight: bold; color: #10B981; padding: 0 5px;">${s.resBot}</div>`;
                }
            }
            html += `</div></div>`;
        }

        html += `</div>`; 

        if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Expoente negativo: Inverter a base. O expoente fica positivo. Enter para validar)</div>`;
        else if (s.phase === 3) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Desdobre a multiplicação preenchendo todos os fatores. Use a barra / para frações)</div>`;
        else if (s.phase === 4) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Calcule o resultado final. Atenção à regra dos sinais. Enter para carimbar)</div>`;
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
// PROPRIEDADES DAS POTÊNCIAS (8º ANO)
// =========================================
window.clickPropPot8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'prop-pot-8ano') {
        event.stopPropagation();
        const s = activeCalcState;
        
        if (s.phase === 1 && part.startsWith('prop_')) {
            s.propIdx = parseInt(part.split('_')[1], 10);
        } else {
            s.activePart = part;
        }
        
        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handlePropPot8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            s.phase = 2;
            s.activePart = 'bVal';
        }
        else if (s.phase === 2) {
            if (s.bVal !== '' && s.e1Val !== '' && s.e2Val !== '' && s.e1Val !== '-' && s.e2Val !== '-') {
                s.phase = 3;
                s.activePart = 'stepExp';
            }
        }
        else if (s.phase === 3) {
            let mode = s.propIdx; // 0: Mult, 1: Div, 2: PotPot
            let e1 = s.e1Val;
            let e2 = s.e2Val;
            
            // Aceita formatações com ou sem espaços
            let cleanInput = s.stepExp.replace(/\s/g, '');
            let expStep = '';
            
            if (mode === 0) { // Multiplicação: soma de expoentes
                expStep = e2.startsWith('-') ? `${e1}${e2}` : `${e1}+${e2}`;
                // Aceita também notação com parênteses ex: 2+(-3)
                let expStepAlt = `${e1}+(${e2})`;
                if (cleanInput === expStep || cleanInput === expStepAlt) {
                    s.phase = 4;
                    s.activePart = 'finalExp';
                }
            } else if (mode === 1) { // Divisão: subtração de expoentes
                expStep = e2.startsWith('-') ? `${e1}-(${e2})` : `${e1}-${e2}`;
                // Aceita também a simplificação direta ex: 5 - -2 => 5+2
                let expStepAlt = e2.startsWith('-') ? `${e1}+${e2.substring(1)}` : `${e1}-${e2}`;
                if (cleanInput === expStep || cleanInput === expStepAlt) {
                    s.phase = 4;
                    s.activePart = 'finalExp';
                }
            } else if (mode === 2) { // Potência de Potência: multiplicação
                expStep = `${e1}*${e2}`;
                let expStepAlt = `${e1}x${e2}`;
                // Se e2 for negativo, aceita com parênteses
                let expStepNeg = `${e1}*(${e2})`;
                let expStepNegAlt = `${e1}x(${e2})`;
                if (cleanInput === expStep || cleanInput === expStepAlt || cleanInput === expStepNeg || cleanInput === expStepNegAlt) {
                    s.phase = 4;
                    s.activePart = 'finalExp';
                }
            }
        }
        else if (s.phase === 4) {
            let mode = s.propIdx;
            let e1 = parseInt(s.e1Val, 10);
            let e2 = parseInt(s.e2Val, 10);
            let finalAns = 0;
            
            if (mode === 0) finalAns = e1 + e2;
            else if (mode === 1) finalAns = e1 - e2;
            else if (mode === 2) finalAns = e1 * e2;
            
            if (s.finalExp === finalAns.toString()) {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        
        if (s.phase === 1) {
            if (['ArrowRight', 'ArrowDown'].includes(e.key)) s.propIdx = (s.propIdx + 1) % s.props.length;
            else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) s.propIdx = (s.propIdx - 1 + s.props.length) % s.props.length;
        } else if (s.phase === 2) {
            let fields = ['bVal', 'e1Val', 'e2Val'];
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    if (s.activePart === 'bVal') {
        // Base pode ser número ou letra (ex: x, a, y, 2, 10)
        if (e.key.length === 1 && /[0-9a-zA-Z]/.test(e.key)) {
            e.preventDefault();
            if (val.length < 3) s[s.activePart] += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = val.slice(0, -1);
        }
    } else if (['e1Val', 'e2Val', 'finalExp'].includes(s.activePart)) {
        // Expoentes são numéricos (podem ser negativos)
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 4) s[s.activePart] += e.key;
        } else if (e.key === '-' && val === '') {
            e.preventDefault(); s[s.activePart] = '-';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = val.slice(0, -1);
        }
    } else if (s.activePart === 'stepExp') {
        // Operação intermediária permite sinais matemáticos
        if (e.key.length === 1 && /[0-9+\-*/xX() ]/.test(e.key)) {
            e.preventDefault();
            if (val.length < 15) s[s.activePart] += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = val.slice(0, -1);
        }
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderPropPot8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 12px; font-family: 'Poppins', sans-serif; padding: 25px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect = null, css = '', ph = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 5) border = '2px solid transparent'; 
        
        let displayVal = val === '' ? `<span style="color:#9CA3AF; font-size:0.7em;">${ph}</span>` : val;

        return `<div onclick="clickPropPot8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 35px; min-height: 40px; padding: 2px 6px; border-bottom: ${border}; background: ${bg}; font-size: 26px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
            ${displayVal === '' ? '&nbsp;' : displayVal}
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Propriedades das Potências</div>`;
        html += `<div style="font-size: 14px; color: #6B7280; margin-bottom: 5px;">Selecione a propriedade a treinar:</div>`;
        html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%;">`;
        
        s.props.forEach((prop, idx) => {
            let act = s.propIdx === idx;
            html += `<div onclick="clickPropPot8AnoPart('prop_${idx}', event)" style="padding: 10px 15px; border-radius: 6px; border: 2px solid ${act ? '#4F46E5' : '#D1D5DB'}; background: ${act ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; color: ${act ? '#4F46E5' : 'var(--pencil-color)'}; font-weight: bold; font-size: 16px; cursor: pointer; transition: all 0.2s;">
                ${act ? '<i class="fas fa-check-circle" style="margin-right:8px;"></i>' : '<i class="far fa-circle" style="margin-right:8px; color:#9CA3AF;"></i>'} ${prop}
            </div>`;
        });
        
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:10px;">(Use as setas para escolher e prima Enter)</div>`;
    } else {
        if (s.phase === 5) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:15px;">Propriedade Aplicada!</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:15px;">${s.props[s.propIdx]}</div>`;

        html += `<div style="display: flex; align-items: flex-start; gap: 8px; flex-wrap: wrap; align-items: center;">`;

        // ----------------------------------------------------
        // FASE 2: Configuração da Expressão Inicial
        // ----------------------------------------------------
        let bVal = s.phase === 2 ? getBox('bVal', s.bVal, null, 'height:45px; margin-top:5px;', 'Base') : `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.bVal}</div>`;
        let e1Val = s.phase === 2 ? getBox('e1Val', s.e1Val, null, 'font-size:18px; height:30px; margin-top:-15px;', 'exp') : `<div style="align-self: flex-start; font-size: 18px; font-weight: bold; color: #4F46E5; margin-top: -5px;">${s.e1Val}</div>`;
        let e2Val = s.phase === 2 ? getBox('e2Val', s.e2Val, null, 'font-size:18px; height:30px; margin-top:-15px;', 'exp') : `<div style="align-self: flex-start; font-size: 18px; font-weight: bold; color: #4F46E5; margin-top: -5px;">${s.e2Val}</div>`;

        if (s.propIdx === 0) { // Multiplicação
            html += `<div style="display: flex; align-items: center;">${bVal}${e1Val}</div>`;
            html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">&times;</div>`;
            let bVal2 = s.phase === 2 ? `<div style="font-size: 32px; font-weight: bold; color: #9CA3AF; padding: 0 5px;">${s.bVal || '?'}</div>` : `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.bVal}</div>`;
            html += `<div style="display: flex; align-items: center;">${bVal2}${e2Val}</div>`;
        } 
        else if (s.propIdx === 1) { // Divisão
            html += `<div style="display: flex; align-items: center;">${bVal}${e1Val}</div>`;
            html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); margin: 0 5px;">&divide;</div>`;
            let bVal2 = s.phase === 2 ? `<div style="font-size: 32px; font-weight: bold; color: #9CA3AF; padding: 0 5px;">${s.bVal || '?'}</div>` : `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.bVal}</div>`;
            html += `<div style="display: flex; align-items: center;">${bVal2}${e2Val}</div>`;
        } 
        else if (s.propIdx === 2) { // Potência de Potência
            html += `<div style="font-size: 45px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
            html += `<div style="display: flex; align-items: center;">${bVal}${e1Val}</div>`;
            html += `<div style="font-size: 45px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
            html += `${e2Val}`;
        }

        // ----------------------------------------------------
        // FASE 3: Passo Intermediário (Regra no Expoente)
        // ----------------------------------------------------
        if (s.phase >= 3) {
            html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); margin: 0 10px;">=</div>`;
            
            let e1 = parseInt(s.e1Val, 10);
            let e2 = parseInt(s.e2Val, 10);
            let expFinal = 0;
            if (s.propIdx === 0) expFinal = e1 + e2;
            else if (s.propIdx === 1) expFinal = e1 - e2;
            else if (s.propIdx === 2) expFinal = e1 * e2;
            
            let cleanInput = s.stepExp.replace(/\s/g, '');
            let isStepCorr = null;
            if (s.phase > 3) isStepCorr = true;
            else if (s.stepExp !== '') {
                if (s.propIdx === 0) isStepCorr = (cleanInput === `${s.e1Val}+${s.e2Val}` || cleanInput === `${s.e1Val}${s.e2Val}` || cleanInput === `${s.e1Val}+(${s.e2Val})`);
                else if (s.propIdx === 1) isStepCorr = (cleanInput === `${s.e1Val}-${s.e2Val}` || cleanInput === `${s.e1Val}-(${s.e2Val})` || cleanInput === `${s.e1Val}+${s.e2Val.replace('-','')}`);
                else if (s.propIdx === 2) isStepCorr = (cleanInput === `${s.e1Val}*${s.e2Val}` || cleanInput === `${s.e1Val}x${s.e2Val}` || cleanInput === `${s.e1Val}*(${s.e2Val})` || cleanInput === `${s.e1Val}x(${s.e2Val})`);
            }

            html += `<div style="display: flex; align-items: center;">`;
            html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.bVal}</div>`;
            
            if (s.phase === 3) {
                let hint = s.propIdx === 0 ? 'Soma' : (s.propIdx === 1 ? 'Subtração' : 'Multiplicação');
                html += `<div style="align-self: flex-start; margin-top: -15px;">`;
                html += getBox('stepExp', s.stepExp, isStepCorr, 'font-size:18px; height:30px;', hint);
                html += `</div>`;
            } else {
                html += `<div style="align-self: flex-start; font-size: 18px; font-weight: bold; color: #4F46E5; margin-top: -5px;">${s.stepExp}</div>`;
            }
            html += `</div>`;

            // ----------------------------------------------------
            // FASE 4: Potência Reduzida Final
            // ----------------------------------------------------
            if (s.phase >= 4) {
                html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); margin: 0 10px;">=</div>`;
                
                let isFinalCorr = null;
                if (s.phase === 5) isFinalCorr = true;
                else if (s.finalExp !== '') isFinalCorr = s.finalExp === expFinal.toString();

                html += `<div style="display: flex; align-items: center;">`;
                html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); padding: 0 5px;">${s.bVal}</div>`;
                
                if (s.phase === 4) {
                    html += `<div style="align-self: flex-start; margin-top: -15px;">`;
                    html += getBox('finalExp', s.finalExp, isFinalCorr, 'font-size:20px; height:30px;', 'Final');
                    html += `</div>`;
                } else {
                    html += `<div style="align-self: flex-start; font-size: 20px; font-weight: bold; color: #10B981; margin-top: -5px;">${s.finalExp}</div>`;
                }
                html += `</div>`;
            }
        }

        html += `</div>`; // Close row

        if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Defina a base e os dois expoentes. Pressione Enter)</div>`;
        else if (s.phase === 3) {
            let opHint = s.propIdx === 0 ? 'somar (+)' : (s.propIdx === 1 ? 'subtrair (-)' : 'multiplicar (x ou *)');
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Mantém-se a base e deve-se ${opHint} os expoentes. Pressione Enter)</div>`;
        }
        else if (s.phase === 4) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Calcule o valor do novo expoente. Pressione Enter para carimbar)</div>`;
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
// NOTAÇÃO CIENTÍFICA (8º ANO)
// =========================================
window.clickNotacao8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'notacao-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleNotacao8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.rawNum !== '' && s.rawNum !== '-' && s.rawNum !== ',') {
            // Lógica Matemática Independente para calcular a Notação Científica
            let numStr = s.rawNum.replace(',', '.');
            let num = parseFloat(numStr);
            
            if (num === 0) {
                s.expectedCoeff = '0';
                s.expectedExp = '0';
            } else {
                let exp = Math.floor(Math.log10(Math.abs(num)));
                let coeff = num / Math.pow(10, exp);
                
                // Arredonda para evitar erros de precisão do JS (ex: 4.50000000001)
                coeff = Math.round(coeff * 100000) / 100000;
                
                s.expectedCoeff = coeff.toString().replace('.', ',');
                s.expectedExp = exp.toString();
            }
            
            s.phase = 2;
            s.activePart = 'coeff';
        } 
        else if (s.phase === 2) {
            // Valida o coeficiente (tem de estar entre 1 e 10)
            if (s.coeff !== '' && s.coeff === s.expectedCoeff) {
                s.phase = 3;
                s.activePart = 'exp';
            }
        }
        else if (s.phase === 3) {
            // Valida o expoente
            if (s.exp !== '' && s.exp === s.expectedExp) {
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
        if (s.phase === 1) fields = ['rawNum'];
        else if (s.phase === 2 || s.phase === 3) fields = ['coeff', 'exp'];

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
        if (val.length < 15) s[s.activePart] += e.key;
    } else if ((e.key === ',' || e.key === '.') && ['rawNum', 'coeff'].includes(s.activePart) && !val.includes(',')) {
        e.preventDefault();
        if (val === '' || val === '-') s[s.activePart] += '0,';
        else s[s.activePart] += ',';
    } else if (e.key === '-' && ['rawNum', 'coeff', 'exp'].includes(s.activePart) && val === '') {
        // Permite negativo no início do número ou do expoente
        e.preventDefault();
        s[s.activePart] = '-';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderNotacao8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 12px; font-family: 'Poppins', sans-serif; padding: 25px; outline: none; min-width: 480px;">`;

    // Estilo "Caderno": sem caixas sólidas, apenas sublinhados interativos
    const getBox = (part, val, isCorrect = null, hint = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 4) border = '2px solid transparent'; 
        
        return `<div style="display: inline-flex; flex-direction: column; align-items: center; position: relative;">
            ${hint && (active || s.phase === 1) ? `<div style="position: absolute; top: -18px; font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap;">${hint}</div>` : ''}
            <div onclick="clickNotacao8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 45px; min-height: 35px; padding: 0 5px; border-bottom: ${border}; background: ${bg}; font-size: 32px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Notação Científica</div>`;
        html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 15px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Número:</div>`;
        html += getBox('rawNum', s.rawNum, null, 'Ex: 45000 ou 0,0032');
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:15px;">(Digite o número que deseja converter e pressione Enter)</div>`;
    } else {
        if (s.phase === 4) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:15px;">Conversão Concluída!</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:15px;">Passo a Passo (a &times; 10ⁿ)</div>`;

        // Linha Matemática do Caderno
        html += `<div style="display: flex; flex-direction: column; gap: 15px; margin-left: 10px;">`;
        
        let isCoeffCorr = s.coeff !== '' ? s.coeff === s.expectedCoeff : null;
        let isExpCorr = s.exp !== '' ? s.exp === s.expectedExp : null;
        if (s.phase >= 3) isCoeffCorr = true;
        if (s.phase === 4) isExpCorr = true;

        html += `<div style="display: flex; align-items: flex-end; gap: 10px;">`;
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); padding-bottom: 2px;">${s.rawNum}</div>`;
        html += `<div style="font-size: 32px; font-weight: bold; color: #4F46E5; padding-bottom: 2px; margin: 0 5px;">=</div>`;
        
        // Fase 2: O coeficiente 'a'
        if (s.phase === 2) {
            html += getBox('coeff', s.coeff, isCoeffCorr, 'Coeficiente (1 &le; a < 10)');
            html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); padding-bottom: 2px;">&times; 10</div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: #9CA3AF; margin-bottom: 20px; margin-left: -5px;">?</div>`;
        } 
        // Fase 3 e 4: O expoente 'n'
        else if (s.phase >= 3) {
            html += `<div style="font-size: 32px; font-weight: bold; color: ${s.phase === 4 ? '#10B981' : 'var(--pencil-color)'}; padding-bottom: 2px;">${s.coeff}</div>`;
            html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); padding-bottom: 2px;">&times; 10</div>`;
            
            if (s.phase === 3) {
                html += `<div style="align-self: flex-start; margin-top: -15px; margin-left: -5px;">`;
                html += getBox('exp', s.exp, isExpCorr, 'Expoente (n)');
                html += `</div>`;
            } else {
                html += `<div style="align-self: flex-start; font-size: 22px; font-weight: bold; color: #10B981; margin-top: -5px; margin-left: -5px;">${s.exp}</div>`;
            }
        }
        
        html += `</div>`;
        html += `</div>`; // Fim das linhas do caderno

        if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280; margin-top:20px;">(Coloque a vírgula de modo a que o número fique entre 1 e 10. Enter para validar)</div>`;
        else if (s.phase === 3) {
            let direction = parseInt(s.expectedExp) > 0 ? "esquerda (positivo)" : "direita (negativo)";
            html += `<div style="font-size:12px; color:#6B7280; margin-top:20px;">(A vírgula andou para a ${direction}. Quantas casas? Digite o expoente e prima Enter)</div>`;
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
// NÚMEROS QUADRADOS PERFEITOS (8º ANO) - NOVO VISUAL
// =========================================
window.clickQuadPerfeitos8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'quad-perfeitos-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleQuadPerfeitos8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.areaVal !== '' && parseInt(s.areaVal, 10) > 0) {
            let n = parseInt(s.areaVal, 10);
            let root = Math.sqrt(n);
            
            s.expectedIsPerf = Number.isInteger(root);
            s.expectedSide = s.expectedIsPerf ? root.toString() : null;
            
            s.phase = 2;
            s.activePart = 'isPerfAns';
        } 
        else if (s.phase === 2 && s.isPerfAns !== '') {
            let expAns = s.expectedIsPerf ? 'S' : 'N';
            if (s.isPerfAns === expAns) {
                if (s.expectedIsPerf) {
                    s.phase = 3;
                    // Garante que a 3ª variável existe
                    s.sideAns3 = s.sideAns3 || '';
                    s.activePart = 'sideAns1';
                } else {
                    // Não é quadrado perfeito, vai logo para o final mostrar os restos vermelhos
                    s.phase = 4;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        }
        else if (s.phase === 3) {
            if (s.sideAns1 === s.expectedSide && s.sideAns2 === s.expectedSide && s.sideAns3 === s.expectedSide) {
                s.phase = 4;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 3) {
            let fields = ['sideAns1', 'sideAns2', 'sideAns3'];
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % 3];
            else s.activePart = fields[(idx - 1 + 3) % 3];
            
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    if (s.activePart === 'isPerfAns') {
        if (['s', 'S', 'n', 'N'].includes(e.key)) {
            e.preventDefault(); s[s.activePart] = e.key.toUpperCase();
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = '';
        }
    } else { 
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            // Limita a área a 400 para não estourar a grelha
            if (s.activePart === 'areaVal' && parseInt(val + e.key, 10) > 400) return;
            if (val.length < 3) s[s.activePart] += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = val.slice(0, -1);
        }
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderQuadPerfeitos8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 25px; outline: none; min-width: 440px;">`;

    const getBox = (part, val, isCorrect = null, hint = '', css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 4) border = '2px solid transparent'; 
        
        return `<div style="display: inline-flex; flex-direction: column; align-items: center; position: relative;">
            ${hint && (active || s.phase === 1) ? `<div style="position: absolute; top: -18px; font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap;">${hint}</div>` : ''}
            <div onclick="clickQuadPerfeitos8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 45px; min-height: 40px; padding: 0 5px; border-bottom: ${border}; background: ${bg}; font-size: 28px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Números Quadrados Perfeitos</div>`;
        html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 15px;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Nº de quadradinhos (1m² cada):</div>`;
        html += getBox('areaVal', s.areaVal, null, 'Total (Área)');
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:15px;">(Digite um número até 400 e pressione Enter)</div>`;
    } else {
        if (s.phase === 4) html += `<div style="font-weight:600; color:${s.expectedIsPerf ? '#10B981' : '#EF4444'}; font-size:20px; margin-bottom:5px;">${s.expectedIsPerf ? 'É um Quadrado Perfeito!' : 'Não é um Quadrado Perfeito!'}</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Investigação Numérica</div>`;

        // ----------------------------------------------------
        // DESENHO DA GRELHA E EQUAÇÃO (ESTILO IMAGEM REFERÊNCIA)
        // ----------------------------------------------------
        let n = parseInt(s.areaVal, 10);
        let root = Math.floor(Math.sqrt(n));
        let isPerf = s.expectedIsPerf;
        
        let gridCols = isPerf ? root : Math.ceil(Math.sqrt(n)); 
        let gridRows = Math.ceil(n / gridCols);
        
        // Define o tamanho de cada célula (adaptável para caber no quadro)
        let maxDisplay = Math.max(gridCols, gridRows);
        let unit = Math.min(45, 250 / maxDisplay); 
        
        let padLeft = 50;
        let padBottom = 50;
        let svgW = padLeft + (gridCols * unit) + 10;
        let svgH = (gridRows * unit) + padBottom + 10;

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 20px; flex-wrap: wrap; margin-top: 15px; width: 100%;">`;
        
        // Bloco 1: O SVG do Quadrado
        let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="overflow:visible;">`;
        
        for(let i = 0; i < n; i++) {
            let r = Math.floor(i / gridCols);
            let c = i % gridCols;
            let x = padLeft + c * unit;
            let y = r * unit;
            
            let isInner = (c < root && r < root);
            let fill = '#FEF08A'; // O amarelo clássico da imagem
            let stroke = '#111827'; // Bordas pretas nítidas
            
            if (!isPerf) {
                fill = isInner ? 'rgba(79, 70, 229, 0.15)' : 'rgba(239, 68, 68, 0.2)';
                stroke = isInner ? '#4F46E5' : '#EF4444';
            }
            
            let animDelay = s.phase === 4 ? `animation: fadeInQuad 0.3s ease forwards ${i * 0.02}s; opacity: 0;` : '';
            svg += `<rect x="${x}" y="${y}" width="${unit}" height="${unit}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" style="${animDelay}"/>`;
        }

        // Cotas e Dimensões (Linhas à Esquerda e Abaixo)
        if (s.phase >= 3 || (s.phase === 4 && !isPerf)) {
            let drawRoot = isPerf ? root : root; 
            let dimW = drawRoot * unit;
            let dimH = drawRoot * unit;
            
            // Dimensão Esquerda (Altura)
            let leftX = padLeft - 15;
            svg += `<line x1="${leftX}" y1="0" x2="${leftX}" y2="${dimH}" stroke="var(--pencil-color)" stroke-width="1.5"/>`;
            svg += `<line x1="${leftX - 5}" y1="0" x2="${leftX + 5}" y2="0" stroke="var(--pencil-color)" stroke-width="1.5"/>`;
            svg += `<line x1="${leftX - 5}" y1="${dimH}" x2="${leftX + 5}" y2="${dimH}" stroke="var(--pencil-color)" stroke-width="1.5"/>`;
            
            for(let r=0; r<=drawRoot; r++) {
                svg += `<line x1="${leftX}" y1="${r*unit}" x2="${leftX+5}" y2="${r*unit}" stroke="var(--pencil-color)" stroke-width="1"/>`;
                if (r < drawRoot && drawRoot <= 8) { // Mostra 1m se não houver muitos quadrados
                    svg += `<text x="${leftX - 8}" y="${r*unit + unit/2}" font-size="11" font-weight="600" fill="var(--pencil-color)" dominant-baseline="middle" text-anchor="end">1 m</text>`;
                }
            }
            svg += `<text x="${leftX - 32}" y="${dimH/2}" font-size="16" font-weight="bold" fill="var(--pencil-color)" dominant-baseline="middle" text-anchor="end">${drawRoot} m</text>`;
            
            // Dimensão Inferior (Base)
            let botY = dimH + 15;
            svg += `<line x1="${padLeft}" y1="${botY}" x2="${padLeft + dimW}" y2="${botY}" stroke="var(--pencil-color)" stroke-width="1.5"/>`;
            svg += `<line x1="${padLeft}" y1="${botY - 5}" x2="${padLeft}" y2="${botY + 5}" stroke="var(--pencil-color)" stroke-width="1.5"/>`;
            svg += `<line x1="${padLeft + dimW}" y1="${botY - 5}" x2="${padLeft + dimW}" y2="${botY + 5}" stroke="var(--pencil-color)" stroke-width="1.5"/>`;
            
            for(let c=0; c<=drawRoot; c++) {
                svg += `<line x1="${padLeft + c*unit}" y1="${botY - 5}" x2="${padLeft + c*unit}" y2="${botY}" stroke="var(--pencil-color)" stroke-width="1"/>`;
                if (c < drawRoot && drawRoot <= 8) {
                    svg += `<text x="${padLeft + c*unit + unit/2}" y="${botY + 14}" font-size="11" font-weight="600" fill="var(--pencil-color)" text-anchor="middle">1 m</text>`;
                }
            }
            svg += `<text x="${padLeft + dimW/2}" y="${botY + 34}" font-size="16" font-weight="bold" fill="var(--pencil-color)" text-anchor="middle">${drawRoot} m</text>`;
        }
        svg += `</svg>`;
        
        html += `<div style="position: relative;">`;
        html += svg;
        if (s.phase === 4 && !isPerf) {
            let leftover = n - (root * root);
            let textoSobra = leftover === 1 ? 'Sobra 1 quadrado' : `Sobram ${leftover} quadrados`;
            html += `<div style="position:absolute; bottom: -15px; left: 50%; transform: translateX(-50%); font-weight:600; color:#EF4444; font-size:14px; white-space:nowrap;">${textoSobra}. Não forma!</div>`;
        }
        html += `</div>`;

        // Bloco 2: A Seta e a Equação Matemática (Aparece na fase 3)
        if (s.phase >= 3 && isPerf) {
            let isS1Corr = s.sideAns1 !== '' ? s.sideAns1 === s.expectedSide : null;
            let isS2Corr = s.sideAns2 !== '' ? s.sideAns2 === s.expectedSide : null;
            let isS3Corr = s.sideAns3 !== '' ? s.sideAns3 === s.expectedSide : null;
            if (s.phase === 4) { isS1Corr = true; isS2Corr = true; isS3Corr = true; }

            html += `<div style="display: flex; align-items: center; gap: 15px;">`;
            html += `<div style="font-size: 50px; color: var(--pencil-color); padding-bottom: 8px;">&#10145;</div>`; // Seta grossa igual à imagem
            
            html += `<div style="display: flex; align-items: center; gap: 8px; font-size: 32px; font-weight: bold; color: var(--pencil-color);">`;
            html += getBox('sideAns1', s.sideAns1, isS1Corr, 'Lado');
            html += `<div style="padding-bottom: 2px;">&times;</div>`;
            html += getBox('sideAns2', s.sideAns2, isS2Corr, 'Lado');
            html += `<div style="padding-bottom: 2px;">=</div>`;
            html += `<div style="display: flex; align-items: flex-start;">`;
            html += getBox('sideAns3', s.sideAns3, isS3Corr, 'Base');
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); margin-top: -5px; margin-left: 2px;">2</div>`;
            html += `</div>`;
            html += `<div style="padding-bottom: 2px;">=</div>`;
            html += `<div style="padding-bottom: 2px;">${n}</div>`;
            html += `</div>`;
            
            html += `</div>`;
        }

        html += `</div>`; // Fim do flex container horizontal

        // Estilos de Animação CSS embutidos
        html += `<style>@keyframes fadeInQuad { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }</style>`;

        // ----------------------------------------------------
        // FASE 2: Pergunta Principal
        // ----------------------------------------------------
        let isPerfCorr = s.isPerfAns !== '' ? (s.expectedIsPerf ? s.isPerfAns === 'S' : s.isPerfAns === 'N') : null;
        if (s.phase > 2) isPerfCorr = true;

        html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 25px; border-top: 2px dashed #E5E7EB; width: 100%; padding-top: 15px; justify-content: center;">`;
        html += `<div style="font-size: 16px; font-weight: 500; color: #4B5563;">É possível formar um quadrado perfeito? (S / N)</div>`;
        html += getBox('isPerfAns', s.isPerfAns, isPerfCorr);
        html += `</div>`;

        if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Responda com S ou N e pressione Enter)</div>`;
        else if (s.phase === 3) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Mapeie os lados do quadrado para a notação de potência. Tab para alternar. Enter para validar)</div>`;
        else if (s.phase === 4) html += `<div style="font-size:13px; font-weight:600; color:#10B981; margin-top:15px; text-align:center;">Carimbado no quadro com sucesso!</div>`;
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
// RAIZ QUADRADA EXATA E APROXIMADA (8º ANO)
// =========================================
window.clickRaizQuadrada8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'raiz-quadrada-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleRaizQuadrada8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.radVal !== '' && parseInt(s.radVal, 10) > 0) {
            let n = parseInt(s.radVal, 10);
            let root = Math.sqrt(n);
            s.isExact = Number.isInteger(root);
            
            if (s.isExact) {
                s.expectedExact = root.toString();
                s.phase = 2; // Fase Exata
                s.activePart = 'exactAns';
            } else {
                s.expectedLower = Math.floor(root).toString();
                s.expectedUpper = Math.ceil(root).toString();
                s.expectedApprox = (Math.round(root * 10) / 10).toString().replace('.', ',');
                
                s.phase = 3; // Fase Aproximada (Enquadramento)
                s.activePart = 'lowerRoot';
            }
        } 
        else if (s.phase === 2) {
            if (s.exactAns === s.expectedExact) {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        else if (s.phase === 3) {
            if (s.lowerRoot === s.expectedLower && s.upperRoot === s.expectedUpper) {
                s.phase = 4;
                s.activePart = 'approxAns';
            }
        }
        else if (s.phase === 4) {
            // Aceitar a vírgula para a casa decimal aproximada
            if (s.approxAns === s.expectedApprox) {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 3) {
            s.activePart = s.activePart === 'lowerRoot' ? 'upperRoot' : 'lowerRoot';
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        // Limita tamanho para não sobrecarregar visual (max 400 igual à grelha anterior)
        if (s.activePart === 'radVal' && parseInt(val + e.key, 10) > 400) return;
        if (val.length < 4) s[s.activePart] += e.key;
    } else if ((e.key === ',' || e.key === '.') && s.activePart === 'approxAns' && !val.includes(',')) {
        e.preventDefault();
        if (val === '') s[s.activePart] += '0,';
        else s[s.activePart] += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault(); s[s.activePart] = val.slice(0, -1);
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderRaizQuadrada8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 25px; outline: none; min-width: 440px;">`;

    const getBox = (part, val, isCorrect = null, hint = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 5) border = '2px solid transparent'; 
        
        return `<div style="display: inline-flex; flex-direction: column; align-items: center; position: relative;">
            ${hint && (active || s.phase === 1) ? `<div style="position: absolute; top: -18px; font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap;">${hint}</div>` : ''}
            <div onclick="clickRaizQuadrada8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 45px; min-height: 40px; padding: 0 5px; border-bottom: ${border}; background: ${bg}; font-size: 32px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Raiz Quadrada</div>`;
        html += `<div style="display: flex; align-items: center; gap: 8px; margin-top: 15px;">`;
        html += `<div style="font-size: 65px; font-weight: 300; color: #4F46E5; line-height: 0.8; padding-top: 10px;">&radic;</div>`;
        
        let act = s.activePart === 'radVal';
        html += `<div onclick="clickRaizQuadrada8AnoPart('radVal', event)" style="display: flex; align-items: center; justify-content: center; min-width: 65px; height: 50px; border-top: 3px solid #4F46E5; border-bottom: 2px solid ${act ? '#4F46E5' : '#D1D5DB'}; background: ${act ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 36px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 8px;">`;
        html += s.radVal === '' ? '&nbsp;' : s.radVal;
        html += `</div></div>`;
        
        html += `<div style="font-size:12px; color:#6B7280; margin-top:15px;">(Digite o número até 400 e pressione Enter para iniciar)</div>`;
    } 
    else if (s.isExact) {
        // ----------------------------------------------------
        // CASO 1: RAIZ EXATA (COM DESENHO GEOMÉTRICO)
        // ----------------------------------------------------
        if (s.phase === 5) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:5px;">Raiz Quadrada Exata</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Resolução Geométrica</div>`;

        let n = parseInt(s.radVal, 10);
        let root = Math.floor(Math.sqrt(n));
        
        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 30px; margin-top: 20px; width: 100%;">`;
        
        // Bloco Esquerdo: O SVG do Quadrado (Estilo Imagem de Referência)
        let unit = Math.min(30, 160 / root);
        let dimW = root * unit;
        let pad = 35;
        let svgW = dimW + pad + 10;
        let svgH = dimW + pad + 10;

        let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="overflow:visible;">`;
        
        // Grelha do quadrado perfeito
        for(let r = 0; r < root; r++) {
            for(let c = 0; c < root; c++) {
                // A cor "azul clarinho" e borda escura da imagem
                svg += `<rect x="${pad + c*unit}" y="${r*unit}" width="${unit}" height="${unit}" fill="#DBEAFE" stroke="#1E40AF" stroke-width="1.5"/>`;
            }
        }

        // Setas dimensionais
        // Esquerda
        let leftX = pad - 12;
        svg += `<line x1="${leftX}" y1="0" x2="${leftX}" y2="${dimW}" stroke="#1E40AF" stroke-width="2"/>`;
        svg += `<polygon points="${leftX},0 ${leftX-4},6 ${leftX+4},6" fill="#1E40AF"/>`;
        svg += `<polygon points="${leftX},${dimW} ${leftX-4},${dimW-6} ${leftX+4},${dimW-6}" fill="#1E40AF"/>`;
        svg += `<text x="${leftX - 8}" y="${dimW/2}" font-family="'Poppins', sans-serif" font-size="18" font-weight="600" fill="#1E40AF" dominant-baseline="middle" text-anchor="end">${root}</text>`;
        
        // Baixo
        let botY = dimW + 12;
        svg += `<line x1="${pad}" y1="${botY}" x2="${pad + dimW}" y2="${botY}" stroke="#1E40AF" stroke-width="2"/>`;
        svg += `<polygon points="${pad},${botY} ${pad+6},${botY-4} ${pad+6},${botY+4}" fill="#1E40AF"/>`;
        svg += `<polygon points="${pad+dimW},${botY} ${pad+dimW-6},${botY-4} ${pad+dimW-6},${botY+4}" fill="#1E40AF"/>`;
        svg += `<text x="${pad + dimW/2}" y="${botY + 22}" font-family="'Poppins', sans-serif" font-size="18" font-weight="600" fill="#1E40AF" text-anchor="middle">${root}</text>`;
        
        svg += `</svg>`;
        html += svg;

        html += `<div style="font-size: 40px; font-weight: bold; color: #1E40AF;">=</div>`;
        
        // Bloco Direito: A Equação da Raiz
        let isCorr = s.exactAns !== '' ? s.exactAns === s.expectedExact : null;
        if (s.phase === 5) isCorr = true;

        html += `<div style="display: flex; align-items: center; gap: 8px;">`;
        html += `<div style="font-size: 65px; font-weight: 300; color: #1E40AF; line-height: 0.8; padding-top: 10px;">&radic;</div>`;
        html += `<div style="font-size: 36px; font-weight: bold; color: #1E40AF; border-top: 3px solid #1E40AF; padding: 0 6px;">${s.radVal}</div>`;
        html += `<div style="font-size: 40px; font-weight: bold; color: #1E40AF; margin-left: 10px;">=</div>`;
        
        let act = s.activePart === 'exactAns';
        let bgAns = act ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        let borderAns = act ? '2px solid #4F46E5' : (isCorr === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let colAns = isCorr === null ? 'var(--pencil-color)' : (isCorr ? '#1E40AF' : '#EF4444');
        if (s.phase === 5) { borderAns = '2px solid transparent'; colAns = '#1E40AF'; } // Usa o azul forte na conclusão

        html += `<div onclick="clickRaizQuadrada8AnoPart('exactAns', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 45px; height: 50px; padding: 0 5px; border-bottom: ${borderAns}; background: ${bgAns}; font-size: 38px; font-weight: bold; color: ${colAns}; cursor: pointer; transition: all 0.2s;">${s.exactAns === '' ? '&nbsp;' : s.exactAns}</div>`;
        html += `</div>`;
        html += `</div>`;

        if (s.phase === 2) html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align:center;">(A raiz quadrada da área é a medida do lado. Digite o valor e prima Enter)</div>`;
        else if (s.phase === 5) html += `<div style="font-size:13px; font-weight:600; color:#10B981; margin-top:20px; text-align:center;">Carimbado no quadro com sucesso!</div>`;

    } else {
        // ----------------------------------------------------
        // CASO 2: RAIZ APROXIMADA (ENQUADRAMENTO)
        // ----------------------------------------------------
        if (s.phase === 5) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:5px;">Raiz Aproximada (1 Casa Decimal)</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Enquadramento de Raízes</div>`;

        // 1. Enquadramento
        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; margin-top: 20px; width: 100%;">`;
        
        let isLowCorr = s.lowerRoot !== '' ? s.lowerRoot === s.expectedLower : null;
        let isUppCorr = s.upperRoot !== '' ? s.upperRoot === s.expectedUpper : null;
        if (s.phase >= 4) { isLowCorr = true; isUppCorr = true; }

        html += getBox('lowerRoot', s.lowerRoot, isLowCorr, 'Exata Abaixo');
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color);">&lt;</div>`;
        
        html += `<div style="display: flex; align-items: center;">`;
        html += `<div style="font-size: 55px; font-weight: 300; color: #4F46E5; line-height: 0.8; padding-top: 10px;">&radic;</div>`;
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); border-top: 3px solid #4F46E5; padding: 0 6px;">${s.radVal}</div>`;
        html += `</div>`;
        
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color);">&lt;</div>`;
        html += getBox('upperRoot', s.upperRoot, isUppCorr, 'Exata Acima');
        html += `</div>`;

        // 2. Resultado Aproximado (Fase 4)
        if (s.phase >= 4) {
            html += `<div style="width: 80%; height: 2px; background-color: #E5E7EB; margin: 15px 0;"></div>`;
            
            html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px;">`;
            html += `<div style="display: flex; align-items: center;">`;
            html += `<div style="font-size: 55px; font-weight: 300; color: #4F46E5; line-height: 0.8; padding-top: 10px;">&radic;</div>`;
            html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); border-top: 3px solid #4F46E5; padding: 0 6px;">${s.radVal}</div>`;
            html += `</div>`;
            html += `<div style="font-size: 36px; font-weight: bold; color: var(--pencil-color);">&cong;</div>`;
            
            let isAppCorr = s.approxAns !== '' ? s.approxAns === s.expectedApprox : null;
            if (s.phase === 5) isAppCorr = true;
            html += getBox('approxAns', s.approxAns, isAppCorr, 'Aprox.');
            html += `</div>`;
        }

        if (s.phase === 3) html += `<div style="font-size:12px; color:#6B7280; margin-top:20px; text-align:center;">(Encontre as raízes exatas imediatamente abaixo e acima. Tab para alternar. Enter para validar)</div>`;
        else if (s.phase === 4) html += `<div style="font-size:12px; color:#6B7280; margin-top:20px; text-align:center;">(Com base no enquadramento, estime com 1 casa decimal e prima Enter)</div>`;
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
// RAIZ CÚBICA / ENÉSIMA (8º ANO)
// =========================================
window.clickRaizEnesima8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'raiz-enesima-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleRaizEnesima8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.idxVal !== '' && s.idxVal !== '-' && s.radVal !== '' && s.radVal !== '-') {
            let n = parseInt(s.idxVal, 10);
            let x = parseFloat(s.radVal.replace(',', '.'));
            
            // Regra: Índice par e Radicando negativo = Não Real
            if (n % 2 === 0 && x < 0) {
                s.isReal = false;
                s.phase = 3; 
                setTimeout(() => finalizeCalc(), 100);
            } else {
                s.isReal = true;
                // Cálculo da raiz com correção de precisão (ex: raiz cúbica de 64 dá 3.999999 em JS)
                let root = Math.sign(x) * Math.pow(Math.abs(x), 1/n);
                root = Math.round(root * 100000) / 100000; 
                
                s.isExact = Number.isInteger(root);
                
                if (s.isExact) {
                    s.expectedAns = root.toString();
                } else {
                    s.expectedAns = (Math.round(root * 10) / 10).toString().replace('.', ',');
                }
                
                s.phase = 2;
                s.activePart = 'ansVal';
            }
        } 
        else if (s.phase === 2) {
            if (s.ansVal === s.expectedAns) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            s.activePart = s.activePart === 'idxVal' ? 'radVal' : 'idxVal';
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (s.activePart === 'idxVal' && val.length < 2) s[s.activePart] += e.key;
        else if (s.activePart !== 'idxVal' && val.length < 6) s[s.activePart] += e.key;
    } else if (e.key === '-' && ['radVal', 'ansVal'].includes(s.activePart) && val === '') {
        e.preventDefault(); s[s.activePart] = '-';
    } else if ((e.key === ',' || e.key === '.') && ['radVal', 'ansVal'].includes(s.activePart) && !val.includes(',')) {
        e.preventDefault();
        if (val === '' || val === '-') s[s.activePart] += '0,';
        else s[s.activePart] += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault(); s[s.activePart] = val.slice(0, -1);
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderRaizEnesima8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 12px; font-family: 'Poppins', sans-serif; padding: 25px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect = null, hint = '', css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 3) border = '2px solid transparent'; 
        
        return `<div style="display: inline-flex; flex-direction: column; align-items: center; position: relative;">
            ${hint && (active || s.phase === 1) ? `<div style="position: absolute; top: -18px; font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap;">${hint}</div>` : ''}
            <div onclick="clickRaizEnesima8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 35px; min-height: 35px; padding: 0 5px; border-bottom: ${border}; background: ${bg}; font-size: 32px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Raiz Cúbica e Enésima</div>`;
        
        html += `<div style="display: flex; align-items: flex-end; gap: 4px; margin-top: 20px;">`;
        html += `<div style="margin-bottom: 25px; margin-right: -10px; z-index: 1;">`;
        html += getBox('idxVal', s.idxVal, null, 'Índice (n)', 'font-size:18px; height:25px; min-width:25px;');
        html += `</div>`;
        html += `<div style="font-size: 75px; font-weight: 300; color: #4F46E5; line-height: 0.8; padding-top: 10px;">&radic;</div>`;
        
        let act = s.activePart === 'radVal';
        html += `<div onclick="clickRaizEnesima8AnoPart('radVal', event)" style="display: flex; align-items: center; justify-content: center; min-width: 65px; height: 55px; border-top: 3px solid #4F46E5; border-bottom: 2px solid ${act ? '#4F46E5' : '#D1D5DB'}; background: ${act ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 36px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px;">`;
        html += s.radVal === '' ? '&nbsp;' : s.radVal;
        html += `</div></div>`;
        
        html += `<div style="font-size:12px; color:#6B7280; margin-top:15px;">(Tab para alternar entre Índice e Radicando. Enter para resolver)</div>`;
    } else {
        if (s.phase === 3) {
            if (!s.isReal) html += `<div style="font-weight:600; color:#EF4444; font-size:20px; margin-bottom:15px;">Atenção: Regra dos Sinais!</div>`;
            else html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:15px;">Cálculo Concluído!</div>`;
        } else {
            html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:15px;">Inversão de Potência</div>`;
        }

        html += `<div style="display: flex; align-items: center; flex-wrap: wrap; gap: 15px; margin-left: 5px;">`;
        
        // Expressão Original
        html += `<div style="display: flex; align-items: flex-end; gap: 2px;">`;
        html += `<div style="margin-bottom: 18px; margin-right: -6px; font-size: 16px; font-weight: bold; color: #4F46E5; z-index: 1;">${s.idxVal}</div>`;
        html += `<div style="font-size: 55px; font-weight: 300; color: #4F46E5; line-height: 0.8; padding-top: 10px;">&radic;</div>`;
        html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color); border-top: 3px solid #4F46E5; padding: 0 6px; margin-bottom: 2px;">${s.radVal}</div>`;
        html += `</div>`;
        
        if (!s.isReal) {
            html += `<div style="font-size: 28px; font-weight: bold; color: #EF4444;">&notin; &reals;</div>`;
            html += `</div>`; // Close flex
            html += `<div style="font-size:14px; font-weight:500; color:#EF4444; margin-top:15px;">(O índice é par e o radicando é negativo. Não existe raiz real!)</div>`;
        } else {
            let isAnsCorr = s.ansVal !== '' ? s.ansVal === s.expectedAns : null;
            if (s.phase === 3) isAnsCorr = true;

            html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color);"> = </div>`;
            
            if (s.phase === 2) {
                // A pergunta inversa
                html += `<div style="display: flex; align-items: flex-end;">`;
                html += `<div style="font-size: 45px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
                html += getBox('ansVal', s.ansVal, isAnsCorr, 'Base');
                html += `<div style="font-size: 45px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
                html += `<div style="font-size: 20px; font-weight: bold; color: #4F46E5; margin-top: -15px;">${s.idxVal}</div>`;
                html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color); margin: 0 10px;"> = ${s.radVal}</div>`;
                html += `</div>`;
            } else {
                html += `<div style="font-size: 36px; font-weight: bold; color: #10B981;">${s.ansVal}</div>`;
            }
            html += `</div>`; // Close flex

            if (s.phase === 2) {
                if (s.isExact) html += `<div style="font-size:12px; color:#6B7280; margin-top:20px; text-align:center;">(Que número elevado a ${s.idxVal} resulta em ${s.radVal}? Digite e prima Enter)</div>`;
                else html += `<div style="font-size:12px; color:#6B7280; margin-top:20px; text-align:center;">(A raiz não é exata. Indique a base com 1 casa decimal e prima Enter)</div>`;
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
// EXPOENTE FRACIONÁRIO (8º ANO)
// =========================================
window.clickExpFrac8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'exp-frac-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleExpFrac8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.bVal !== '' && s.mVal !== '' && s.nVal !== '' && s.nVal !== '0') {
            s.isNumeric = !isNaN(s.bVal) && !isNaN(s.mVal) && !isNaN(s.nVal);
            s.phase = 2;
            s.activePart = 'ansIdx';
        } 
        else if (s.phase === 2) {
            let isIdxCorr = s.ansIdx === s.nVal;
            let isBaseCorr = s.ansBase === s.bVal;
            let isExpCorr = s.ansExp === s.mVal;
            
            if (isIdxCorr && isBaseCorr && isExpCorr) {
                if (s.isNumeric) {
                    let b = parseInt(s.bVal, 10);
                    let m = parseInt(s.mVal, 10);
                    let innerCalc = Math.pow(b, m);
                    // Impede números gigantes de quebrarem a visualização
                    if (innerCalc <= 100000) {
                        s.expectedInner = innerCalc.toString();
                        s.phase = 3;
                        s.activePart = 'ansInner';
                    } else {
                        s.phase = 5;
                        setTimeout(() => finalizeCalc(), 100);
                    }
                } else {
                    s.phase = 5; // Termina se for álgebra (ex: x^(2/3))
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        }
        else if (s.phase === 3) {
            if (s.ansInner === s.expectedInner) {
                let inner = parseInt(s.expectedInner, 10);
                let n = parseInt(s.nVal, 10);
                let root = Math.pow(inner, 1/n);
                
                // Arredondamento para contornar problemas de precisão do JS
                root = Math.round(root * 100000) / 100000;
                s.isExact = Number.isInteger(root);
                
                if (s.isExact) {
                    s.expectedFinal = root.toString();
                    s.phase = 4;
                    s.activePart = 'ansFinal';
                } else {
                    s.phase = 5; // Termina no radical se não for exato (ex: raiz cúbica de 16)
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
        }
        else if (s.phase === 4) {
            if (s.ansFinal === s.expectedFinal) {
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
        if (s.phase === 1) fields = ['bVal', 'mVal', 'nVal'];
        else if (s.phase === 2) fields = ['ansIdx', 'ansBase', 'ansExp'];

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

    if (s.activePart === 'bVal' || s.activePart === 'ansBase') {
        // Base pode ser letra ou número
        if (e.key.length === 1 && /[0-9a-zA-Z]/.test(e.key)) {
            e.preventDefault();
            if (val.length < 3) s[s.activePart] += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = val.slice(0, -1);
        }
    } else {
        // Expoentes, índices e resultados são estritamente numéricos
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 6) s[s.activePart] += e.key;
        } else if (e.key === '-' && val === '' && ['mVal', 'ansExp'].includes(s.activePart)) {
            e.preventDefault(); s[s.activePart] = '-';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = val.slice(0, -1);
        }
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderExpFrac8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 12px; font-family: 'Poppins', sans-serif; padding: 25px; outline: none; min-width: 580px;">`;

    // TRUQUE VISUAL: Removemos o "position: absolute" da etiqueta (hint). 
    // Agora a etiqueta faz parte da coluna natural, garantindo que NUNCA se sobrepõe a outros elementos!
    const getBox = (part, val, isCorrect = null, hint = '', css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 5) border = '2px solid transparent'; 
        
        let hintHtml = hint && (active || s.phase === 1) ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 4px;">${hint}</div>` : '';

        return `<div style="display: inline-flex; flex-direction: column; align-items: center; justify-content: flex-end;">
            ${hintHtml}
            <div onclick="clickExpFrac8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 35px; min-height: 35px; padding: 0 5px; border-bottom: ${border}; background: ${bg}; font-size: 28px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Expoente Fracionário</div>`;
        
        // Fase 1 com alinhamento perfeito na base e as etiquetas separadas organicamente
        html += `<div style="display: flex; align-items: flex-end; margin-top: 15px;">`;
        html += getBox('bVal', s.bVal, null, 'Base', 'font-size:40px; height:50px; min-width:45px;');
        
        html += `<div style="display: flex; flex-direction: column; align-items: center; margin-bottom: 25px; margin-left: 8px;">`;
        html += getBox('mVal', s.mVal, null, 'Num.', 'font-size:20px; height:30px; min-width:35px;');
        html += `<div style="width: 120%; height: 2px; background-color: var(--pencil-color); margin: 6px 0;"></div>`;
        
        // A etiqueta Denom é colocada manualmente por baixo da caixa
        html += getBox('nVal', s.nVal, null, '', 'font-size:20px; height:30px; min-width:35px;'); 
        html += `<div style="font-size: 11px; color: #6B7280; font-weight: 600; margin-top: 4px;">Denom.</div>`;
        
        html += `</div>`;
        html += `</div>`;
        
        html += `<div style="font-size:12px; color:#6B7280; margin-top:20px;">(Insira a Base (letra ou número) e a Fração. Enter para avançar)</div>`;
    } else {
        if (s.phase === 5) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:15px;">Conversão Concluída!</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:15px;">Transformação em Radical</div>`;

        html += `<div style="display: flex; align-items: flex-end; flex-wrap: wrap; margin-left: 5px; margin-top: 15px;">`;
        
        // Exibição da Expressão Inicial Fixa (Esteticamente alinhada)
        html += `<div style="display: flex; align-items: flex-end; margin-right: 15px;">`;
        html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color); padding-bottom: 2px;">${s.bVal}</div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: center; margin-bottom: 25px; margin-left: 4px;">`;
        html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.mVal}</div>`;
        html += `<div style="width: 120%; height: 2px; background-color: var(--pencil-color); margin: 3px 0;"></div>`;
        html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.nVal}</div>`;
        html += `</div>`;
        html += `</div>`;
        
        // Fase 2: O Radical (O Sol e a Sombra)
        let isIdxCorr = s.ansIdx !== '' ? s.ansIdx === s.nVal : null;
        let isBaseCorr = s.ansBase !== '' ? s.ansBase === s.bVal : null;
        let isExpCorr = s.ansExp !== '' ? s.ansExp === s.mVal : null;
        if (s.phase >= 3) { isIdxCorr = true; isBaseCorr = true; isExpCorr = true; }

        html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color); margin: 0 15px; padding-bottom: 5px;"> = </div>`;
        
        html += `<div style="display: flex; align-items: flex-end;">`;
        html += `<div style="margin-bottom: 30px; margin-right: -10px; z-index: 1;">`;
        if (s.phase === 2) {
            html += getBox('ansIdx', s.ansIdx, isIdxCorr, 'Índice', 'font-size:18px; height:28px; min-width:30px;');
        } else {
            html += `<div style="font-size: 22px; font-weight: bold; color: #4F46E5;">${s.ansIdx}</div>`;
        }
        html += `</div>`;
        
        html += `<div style="font-size: 85px; font-weight: 300; color: #4F46E5; line-height: 0.7; padding-top: 15px;">&radic;</div>`;
        
        // Teto do radical que alberga a base e o expoente
        html += `<div style="display: flex; align-items: flex-end; border-top: 3px solid #4F46E5; padding-top: 10px; margin-top: -2px; padding-right: 15px; min-width: 60px; height: 60px;">`;
        
        if (s.phase === 2) {
            html += getBox('ansBase', s.ansBase, isBaseCorr, 'Base', 'font-size:40px; height:50px; min-width:45px;');
            html += `<div style="margin-bottom: 35px; margin-left: 6px;">`;
            html += getBox('ansExp', s.ansExp, isExpCorr, 'Exp.', 'font-size:18px; height:28px; min-width:30px;');
            html += `</div>`;
        } else {
            html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color); padding-bottom: 2px;">${s.ansBase}</div>`;
            html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color); margin-bottom: 32px; margin-left: 4px;">${s.ansExp}</div>`;
        }
        html += `</div></div>`;

        // Fase 3: Cálculo Interior
        if (s.phase >= 3 && s.isNumeric) {
            let isInnerCorr = s.ansInner !== '' ? s.ansInner === s.expectedInner : null;
            if (s.phase >= 4) isInnerCorr = true;

            html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color); margin: 0 15px; padding-bottom: 5px;"> = </div>`;
            html += `<div style="display: flex; align-items: flex-end;">`;
            html += `<div style="margin-bottom: 30px; margin-right: -10px; z-index: 1; font-size: 22px; font-weight: bold; color: #4F46E5;">${s.nVal}</div>`;
            html += `<div style="font-size: 85px; font-weight: 300; color: #4F46E5; line-height: 0.7; padding-top: 15px;">&radic;</div>`;
            html += `<div style="display: flex; align-items: flex-end; border-top: 3px solid #4F46E5; padding-top: 10px; margin-top: -2px; padding-right: 8px; min-width: 60px; height: 60px;">`;
            
            if (s.phase === 3) {
                html += getBox('ansInner', s.ansInner, isInnerCorr, 'Potência', 'font-size:40px; height:50px;');
            } else {
                html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color); padding-bottom: 2px;">${s.ansInner}</div>`;
            }
            html += `</div></div>`;
        }

        // Fase 4: Resultado Final
        if (s.phase >= 4 && s.isExact) {
            let isFinalCorr = s.ansFinal !== '' ? s.ansFinal === s.expectedFinal : null;
            if (s.phase === 5) isFinalCorr = true;

            html += `<div style="font-size: 40px; font-weight: bold; color: var(--pencil-color); margin: 0 15px; padding-bottom: 5px;"> = </div>`;
            if (s.phase === 4) {
                html += getBox('ansFinal', s.ansFinal, isFinalCorr, 'Raiz', 'font-size:40px; height:50px;');
            } else {
                html += `<div style="font-size: 45px; font-weight: bold; color: #10B981; padding-bottom: 2px;">${s.ansFinal}</div>`;
            }
        }
        
        html += `</div>`; 

        if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280; margin-top:30px; text-align:center;">(Dica: Quem está no sol passa para a sombra, quem está na sombra passa para o sol)</div>`;
        else if (s.phase === 3) html += `<div style="font-size:12px; color:#6B7280; margin-top:30px; text-align:center;">(Calcule o valor da potência dentro do radical e prima Enter)</div>`;
        else if (s.phase === 4) html += `<div style="font-size:12px; color:#6B7280; margin-top:30px; text-align:center;">(O radical resultante é exato. Indique a raiz final e prima Enter)</div>`;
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
// TIPOS DE ÂNGULOS (8º ANO)
// =========================================
window.clickTiposAngulos8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'tipos-angulos-8ano') {
        event.stopPropagation();
        const s = activeCalcState;
        
        if (s.phase === 1 && part.startsWith('rel_')) {
            s.relIdx = parseInt(part.split('_')[1], 10);
        } else {
            s.activePart = part;
        }
        
        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleTiposAngulos8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            s.phase = 2;
            s.activePart = 'ang1';
        }
        else if (s.phase === 2 && s.ang1 !== '') {
            let a1 = parseInt(s.ang1, 10);
            let valid = false;
            
            // Validações lógicas
            if (s.relIdx === 0 && a1 > 0 && a1 < 90) { // Complementar
                s.expectedAng2 = (90 - a1).toString();
                valid = true;
            } else if (s.relIdx === 1 && a1 > 0 && a1 < 180) { // Suplementar
                s.expectedAng2 = (180 - a1).toString();
                valid = true;
            } else if (s.relIdx === 2 && a1 > 0 && a1 < 180) { // OPV
                s.expectedAng2 = a1.toString();
                valid = true;
            }

            if (valid) {
                s.phase = 3;
                s.activePart = 'ansAng2';
            }
        }
        else if (s.phase === 3) {
            if (s.ansAng2 === s.expectedAng2) {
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
            if (['ArrowRight', 'ArrowDown'].includes(e.key)) s.relIdx = (s.relIdx + 1) % s.relOptions.length;
            else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) s.relIdx = (s.relIdx - 1 + s.relOptions.length) % s.relOptions.length;
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 3) s[s.activePart] += e.key;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderTiposAngulos8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 12px; font-family: 'Poppins', sans-serif; padding: 25px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect = null, hint = '', css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 4) border = '2px solid transparent'; 
        
        return `<div style="display: inline-flex; flex-direction: column; align-items: center; position: relative;">
            ${hint && (active || s.phase === 1) ? `<div style="position: absolute; top: -18px; font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap;">${hint}</div>` : ''}
            <div onclick="clickTiposAngulos8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 45px; min-height: 40px; padding: 0 5px; border-bottom: ${border}; background: ${bg}; font-size: 28px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Relações entre Ângulos</div>`;
        html += `<div style="font-size: 14px; color: #6B7280; margin-bottom: 5px;">Selecione a relação geométrica:</div>`;
        html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%;">`;
        
        s.relOptions.forEach((opt, idx) => {
            let act = s.relIdx === idx;
            html += `<div onclick="clickTiposAngulos8AnoPart('rel_${idx}', event)" style="padding: 10px 15px; border-radius: 6px; border: 2px solid ${act ? '#4F46E5' : '#D1D5DB'}; background: ${act ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; color: ${act ? '#4F46E5' : 'var(--pencil-color)'}; font-weight: bold; font-size: 16px; cursor: pointer; transition: all 0.2s;">
                ${act ? '<i class="fas fa-check-circle" style="margin-right:8px;"></i>' : '<i class="far fa-circle" style="margin-right:8px; color:#9CA3AF;"></i>'} ${opt}
            </div>`;
        });
        
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:10px;">(Use as setas para escolher e prima Enter)</div>`;
    } 
    else {
        if (s.phase === 4) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:15px;">Relação Confirmada!</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:15px;">${s.relOptions[s.relIdx].split(' (')[0]}</div>`;

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 40px; width: 100%; margin-top: 15px; margin-bottom: 15px;">`;

        // ---------------------------------------------
        // DESENHO GEOMÉTRICO DINÂMICO
        // ---------------------------------------------
        let ang1 = parseInt(s.ang1, 10) || 45;
        let svg = `<svg width="180" height="150" viewBox="0 0 180 150" style="overflow:visible;">`;
        
        let cx = 90, cy = 120, r = 50;
        
        if (s.relIdx === 0) {
            // Complementares (Canto de 90º)
            let a1Rad = ang1 * Math.PI / 180;
            let endX = cx + r * Math.cos(-a1Rad);
            let endY = cy + r * Math.sin(-a1Rad);
            
            // Retas de 90º
            svg += `<line x1="${cx}" y1="${cy}" x2="${cx+70}" y2="${cy}" stroke="var(--pencil-color)" stroke-width="3" stroke-linecap="round"/>`;
            svg += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-70}" stroke="var(--pencil-color)" stroke-width="3" stroke-linecap="round"/>`;
            svg += `<rect x="${cx}" y="${cy-12}" width="12" height="12" fill="transparent" stroke="var(--pencil-color)" stroke-width="1.5"/>`; // Símbolo 90º
            
            // Reta divisória e arcos
            if (s.phase >= 3) {
                svg += `<line x1="${cx}" y1="${cy}" x2="${cx + 80*Math.cos(-a1Rad)}" y2="${cy + 80*Math.sin(-a1Rad)}" stroke="#4F46E5" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="5 5"/>`;
                
                // Arco 1
                svg += `<path d="M ${cx+r} ${cy} A ${r} ${r} 0 0 0 ${endX} ${endY}" fill="none" stroke="#EF4444" stroke-width="2"/>`;
                svg += `<text x="${cx + (r+15)*Math.cos(-a1Rad/2)}" y="${cy + (r+15)*Math.sin(-a1Rad/2)}" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#EF4444" text-anchor="middle" dominant-baseline="middle">${ang1}&deg;</text>`;
                
                // Arco 2 (O Desconhecido)
                let a2 = s.phase === 4 ? s.expectedAng2 : '?';
                let midA2 = a1Rad + ((Math.PI/2 - a1Rad)/2);
                svg += `<path d="M ${endX} ${endY} A ${r} ${r} 0 0 0 ${cx} ${cy-r}" fill="none" stroke="#10B981" stroke-width="2"/>`;
                svg += `<text x="${cx + (r+15)*Math.cos(-midA2)}" y="${cy + (r+15)*Math.sin(-midA2)}" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#10B981" text-anchor="middle" dominant-baseline="middle">${a2}&deg;</text>`;
            }
        } 
        else if (s.relIdx === 1) {
            // Suplementares (Linha reta de 180º)
            cy = 100;
            let a1Rad = ang1 * Math.PI / 180;
            let endX = cx + r * Math.cos(-a1Rad);
            let endY = cy + r * Math.sin(-a1Rad);
            
            // Reta de 180º
            svg += `<line x1="${cx-80}" y1="${cy}" x2="${cx+80}" y2="${cy}" stroke="var(--pencil-color)" stroke-width="3" stroke-linecap="round"/>`;
            
            // Reta divisória e arcos
            if (s.phase >= 3) {
                svg += `<line x1="${cx}" y1="${cy}" x2="${cx + 80*Math.cos(-a1Rad)}" y2="${cy + 80*Math.sin(-a1Rad)}" stroke="#4F46E5" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="5 5"/>`;
                
                // Arco 1
                svg += `<path d="M ${cx+r} ${cy} A ${r} ${r} 0 0 0 ${endX} ${endY}" fill="none" stroke="#EF4444" stroke-width="2"/>`;
                svg += `<text x="${cx + (r+15)*Math.cos(-a1Rad/2)}" y="${cy + (r+15)*Math.sin(-a1Rad/2)}" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#EF4444" text-anchor="middle" dominant-baseline="middle">${ang1}&deg;</text>`;
                
                // Arco 2
                let a2 = s.phase === 4 ? s.expectedAng2 : '?';
                let midA2 = a1Rad + ((Math.PI - a1Rad)/2);
                svg += `<path d="M ${endX} ${endY} A ${r} ${r} 0 0 0 ${cx-r} ${cy}" fill="none" stroke="#10B981" stroke-width="2"/>`;
                svg += `<text x="${cx + (r+15)*Math.cos(-midA2)}" y="${cy + (r+15)*Math.sin(-midA2)}" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#10B981" text-anchor="middle" dominant-baseline="middle">${a2}&deg;</text>`;
            }
        }
        else if (s.relIdx === 2) {
            // OPV (Cruzamento de duas retas em X)
            cy = 75;
            let a1Rad = ang1 * Math.PI / 180;
            
            // Fixa a inclinação visual da reta base, e desenha a segunda reta cruzando
            let baseAngle = Math.PI / 6; // 30 graus inclinação inicial para ter ar estético
            
            let l1StartX = cx - 80*Math.cos(baseAngle), l1StartY = cy + 80*Math.sin(baseAngle);
            let l1EndX = cx + 80*Math.cos(baseAngle), l1EndY = cy - 80*Math.sin(baseAngle);
            
            let l2Angle = baseAngle + a1Rad;
            let l2StartX = cx - 80*Math.cos(l2Angle), l2StartY = cy + 80*Math.sin(l2Angle);
            let l2EndX = cx + 80*Math.cos(l2Angle), l2EndY = cy - 80*Math.sin(l2Angle);

            svg += `<line x1="${l1StartX}" y1="${l1StartY}" x2="${l1EndX}" y2="${l1EndY}" stroke="var(--pencil-color)" stroke-width="3" stroke-linecap="round"/>`;
            svg += `<line x1="${l2StartX}" y1="${l2StartY}" x2="${l2EndX}" y2="${l2EndY}" stroke="var(--pencil-color)" stroke-width="3" stroke-linecap="round"/>`;
            
            if (s.phase >= 3) {
                // Arco 1
                let midA1 = baseAngle + a1Rad/2;
                svg += `<path d="M ${cx + r*Math.cos(baseAngle)} ${cy - r*Math.sin(baseAngle)} A ${r} ${r} 0 0 0 ${cx + r*Math.cos(l2Angle)} ${cy - r*Math.sin(l2Angle)}" fill="none" stroke="#EF4444" stroke-width="2"/>`;
                svg += `<text x="${cx + (r+18)*Math.cos(midA1)}" y="${cy - (r+18)*Math.sin(midA1)}" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#EF4444" text-anchor="middle" dominant-baseline="middle">${ang1}&deg;</text>`;
                
                // Arco 2 (Oposto)
                let a2 = s.phase === 4 ? s.expectedAng2 : '?';
                let oppBaseAngle = baseAngle + Math.PI;
                let oppL2Angle = l2Angle + Math.PI;
                let midA2 = oppBaseAngle + a1Rad/2;
                
                svg += `<path d="M ${cx + r*Math.cos(oppBaseAngle)} ${cy - r*Math.sin(oppBaseAngle)} A ${r} ${r} 0 0 0 ${cx + r*Math.cos(oppL2Angle)} ${cy - r*Math.sin(oppL2Angle)}" fill="none" stroke="#10B981" stroke-width="2"/>`;
                svg += `<text x="${cx + (r+18)*Math.cos(midA2)}" y="${cy - (r+18)*Math.sin(midA2)}" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#10B981" text-anchor="middle" dominant-baseline="middle">${a2}&deg;</text>`;
            }
        }

        svg += `</svg>`;
        html += `<div style="border: 2px dashed #E5E7EB; border-radius: 8px; padding: 10px; background: rgba(0,0,0,0.02);">${svg}</div>`;

        // ---------------------------------------------
        // OPERAÇÃO MATEMÁTICA E INPUTS
        // ---------------------------------------------
        html += `<div style="display: flex; flex-direction: column; gap: 15px;">`;

        if (s.phase === 2) {
            html += `<div style="display: flex; align-items: center; gap: 10px;">`;
            html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280;">Ângulo Fornecido:</div>`;
            html += getBox('ang1', s.ang1, null, '', 'font-size:24px; height:35px;');
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">&deg;</div>`;
            html += `</div>`;
        } 
        else if (s.phase >= 3) {
            let isAng2Corr = s.ansAng2 !== '' ? s.ansAng2 === s.expectedAng2 : null;
            if (s.phase === 4) isAng2Corr = true;

            html += `<div style="display: flex; align-items: center; gap: 8px;">`;
            
            if (s.relIdx === 0) {
                html += `<div style="font-size: 28px; font-weight: bold; color: #EF4444;">${s.ang1}&deg;</div>`;
                html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">+</div>`;
                if (s.phase === 3) html += getBox('ansAng2', s.ansAng2, isAng2Corr, '', 'font-size:28px;');
                else html += `<div style="font-size: 28px; font-weight: bold; color: #10B981;">${s.ansAng2}&deg;</div>`;
                html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">= 90&deg;</div>`;
            } else if (s.relIdx === 1) {
                html += `<div style="font-size: 28px; font-weight: bold; color: #EF4444;">${s.ang1}&deg;</div>`;
                html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">+</div>`;
                if (s.phase === 3) html += getBox('ansAng2', s.ansAng2, isAng2Corr, '', 'font-size:28px;');
                else html += `<div style="font-size: 28px; font-weight: bold; color: #10B981;">${s.ansAng2}&deg;</div>`;
                html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">= 180&deg;</div>`;
            } else if (s.relIdx === 2) {
                html += `<div style="font-size: 16px; font-weight: 500; color: #6B7280; white-space: nowrap;">Ângulo Oposto:</div>`;
                if (s.phase === 3) html += getBox('ansAng2', s.ansAng2, isAng2Corr, '', 'font-size:28px;');
                else html += `<div style="font-size: 28px; font-weight: bold; color: #10B981;">${s.ansAng2}&deg;</div>`;
                html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">= ${s.ang1}&deg;</div>`;
            }
            html += `</div>`;
        }

        html += `</div>`; // Close column
        html += `</div>`; // Close row flex

        if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Digite o ângulo fornecido no problema e prima Enter)</div>`;
        else if (s.phase === 3) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Baseado na relação geométrica, calcule o valor do ângulo em falta. Enter para validar)</div>`;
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
// ELEMENTOS E CLASSIFICAÇÃO DE TRIÂNGULOS (8º ANO)
// =========================================
window.clickTriangulosElem8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'triangulos-elem-8ano') {
        event.stopPropagation();
        const s = activeCalcState;
        
        if (s.phase === 3 && part.startsWith('side_')) {
            s.sideIdx = parseInt(part.split('_')[1], 10);
        } else if (s.phase === 4 && part.startsWith('angType_')) {
            s.angIdx = parseInt(part.split('_')[1], 10);
        } else {
            s.activePart = part;
        }
        
        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleTriangulosElem8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.ang1 !== '' && s.ang2 !== '') {
            let a1 = parseInt(s.ang1, 10);
            let a2 = parseInt(s.ang2, 10);
            
            if (a1 > 0 && a2 > 0 && (a1 + a2) < 180) {
                s.isValid = true;
                let a3 = 180 - (a1 + a2);
                s.expectedAng3 = a3.toString();
                
                // Lógica Lados: 3 iguais = Equilátero(0), 2 iguais = Isósceles(1), 0 iguais = Escaleno(2)
                if (a1 === a2 && a2 === a3) s.expectedSideIdx = 0;
                else if (a1 === a2 || a1 === a3 || a2 === a3) s.expectedSideIdx = 1;
                else s.expectedSideIdx = 2;
                
                // Lógica Ângulos: tem 90 = Retângulo(1), tem > 90 = Obtusângulo(2), todos < 90 = Acutângulo(0)
                if (a1 === 90 || a2 === 90 || a3 === 90) s.expectedAngIdx = 1;
                else if (a1 > 90 || a2 > 90 || a3 > 90) s.expectedAngIdx = 2;
                else s.expectedAngIdx = 0;
                
                s.phase = 2;
                s.activePart = 'ang3';
            } else {
                s.isValid = false; // Soma excede ou iguala 180
            }
        }
        else if (s.phase === 2) {
            if (s.ang3 === s.expectedAng3) {
                s.phase = 3;
                s.activePart = 'menuSides';
            }
        }
        else if (s.phase === 3) {
            if (s.sideIdx === s.expectedSideIdx) {
                s.phase = 4;
                s.activePart = 'menuAngs';
            }
        }
        else if (s.phase === 4) {
            if (s.angIdx === s.expectedAngIdx) {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            s.activePart = s.activePart === 'ang1' ? 'ang2' : 'ang1';
        } else if (s.phase === 3) {
            if (['ArrowRight', 'ArrowDown'].includes(e.key)) s.sideIdx = (s.sideIdx + 1) % 3;
            else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) s.sideIdx = (s.sideIdx - 1 + 3) % 3;
        } else if (s.phase === 4) {
            if (['ArrowRight', 'ArrowDown'].includes(e.key)) s.angIdx = (s.angIdx + 1) % 3;
            else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) s.angIdx = (s.angIdx - 1 + 3) % 3;
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 3) s[s.activePart] += e.key;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderTriangulosElem8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 12px; font-family: 'Poppins', sans-serif; padding: 25px; outline: none; min-width: 500px;">`;

    const getBox = (part, val, isCorrect = null, hint = '', css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 5) border = '2px solid transparent'; 
        
        return `<div style="display: inline-flex; flex-direction: column; align-items: center; position: relative;">
            ${hint && (active || s.phase === 1) ? `<div style="position: absolute; top: -18px; font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap;">${hint}</div>` : ''}
            <div onclick="clickTriangulosElem8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 45px; min-height: 40px; padding: 0 5px; border-bottom: ${border}; background: ${bg}; font-size: 28px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 5) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:5px;">Triângulo Classificado!</div>`;
    else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Elementos e Classificação</div>`;

    html += `<div style="display: flex; gap: 30px; width: 100%; margin-top: 15px;">`;

    // --------------------------------------------------------
    // COLUNA ESQUERDA: DESENHO GEOMÉTRICO REPRESENTATIVO
    // --------------------------------------------------------
    let svg = `<svg width="200" height="180" viewBox="0 0 200 180" style="overflow:visible;">`;
    
    // Desenho Base (Equilátero padrão para a fase 1)
    let pts = "100,20 20,160 180,160";
    let isRect = false, isObtuso = false;
    let tA = "?", tB = "?", tC = "?";

    if (s.phase >= 2) {
        tA = s.ang1 + "º"; tB = s.ang2 + "º"; tC = s.phase >= 3 ? s.expectedAng3 + "º" : "?";
        // Escolha visual representativa baseada na classificação esperada
        if (s.expectedAngIdx === 1) { // Retângulo
            pts = "40,40 40,160 180,160"; isRect = true;
        } else if (s.expectedAngIdx === 2) { // Obtusângulo
            pts = "150,50 20,160 190,160"; isObtuso = true;
        }
        // Se Equilátero ou Acutângulo Isósceles/Escaleno, o padrão inicial serve bem visualmente
    }

    svg += `<polygon points="${pts}" fill="rgba(79, 70, 229, 0.05)" stroke="var(--pencil-color)" stroke-width="3" stroke-linejoin="round"/>`;

    if (isRect) {
        svg += `<rect x="40" y="145" width="15" height="15" fill="transparent" stroke="#EF4444" stroke-width="2"/>`;
        svg += `<text x="50" y="130" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#EF4444">${tA}</text>`;
        svg += `<text x="160" y="150" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="var(--pencil-color)">${tB}</text>`;
        svg += `<text x="60" y="55" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#10B981">${tC}</text>`;
    } else if (isObtuso) {
        svg += `<path d="M 50 160 A 30 30 0 0 0 35 148" fill="none" stroke="#EF4444" stroke-width="2"/>`;
        svg += `<text x="55" y="145" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#EF4444">${tA}</text>`;
        svg += `<text x="170" y="150" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="var(--pencil-color)">${tB}</text>`;
        svg += `<text x="135" y="70" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#10B981">${tC}</text>`;
    } else {
        // Padrão Equilátero / Acutângulo
        svg += `<text x="45" y="145" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#EF4444">${tA}</text>`;
        svg += `<text x="150" y="145" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="var(--pencil-color)">${tB}</text>`;
        svg += `<text x="100" y="50" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#10B981">${tC}</text>`;
    }

    svg += `</svg>`;
    html += `<div style="border: 2px dashed #E5E7EB; border-radius: 8px; padding: 10px; background: rgba(0,0,0,0.02); min-width: 220px; display: flex; justify-content: center;">${svg}</div>`;

    // --------------------------------------------------------
    // COLUNA DIREITA: INPUTS E CLASSIFICAÇÃO
    // --------------------------------------------------------
    html += `<div style="display: flex; flex-direction: column; justify-content: center; gap: 15px; width: 100%;">`;

    if (s.phase === 1) {
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280; margin-bottom: 5px;">Defina dois ângulos internos:</div>`;
        html += `<div style="display: flex; align-items: center; gap: 15px;">`;
        html += getBox('ang1', s.ang1, null, 'Ângulo 1');
        html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">&deg;</div>`;
        html += getBox('ang2', s.ang2, null, 'Ângulo 2');
        html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">&deg;</div>`;
        html += `</div>`;
        if (!s.isValid) html += `<div style="font-size:13px; font-weight:600; color:#EF4444;">Inválido! A soma tem de ser menor que 180º.</div>`;
    } 
    else if (s.phase >= 2) {
        // Cálculo do 3º ângulo
        html += `<div style="display: flex; align-items: center; gap: 8px; background: rgba(79, 70, 229, 0.05); padding: 10px 15px; border-radius: 8px; border: 1px solid rgba(79, 70, 229, 0.2);">`;
        html += `<div style="font-size: 20px; font-weight: bold; color: #EF4444;">${s.ang1}&deg;</div>`;
        html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">+</div>`;
        html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.ang2}&deg;</div>`;
        html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">+</div>`;
        
        let isAng3Corr = s.ang3 !== '' ? s.ang3 === s.expectedAng3 : null;
        if (s.phase >= 3) isAng3Corr = true;

        if (s.phase === 2) {
            html += getBox('ang3', s.ang3, isAng3Corr, '', 'font-size:20px; height:30px; min-width:40px;');
        } else {
            html += `<div style="font-size: 22px; font-weight: bold; color: #10B981;">${s.ang3}&deg;</div>`;
        }
        html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">= 180&deg;</div>`;
        html += `</div>`;

        // Classificação quanto aos Lados (Fase 3)
        if (s.phase >= 3) {
            html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280; margin-top: 5px;">Classificação quanto aos Lados:</div>`;
            if (s.phase === 3) {
                html += `<div style="display: flex; flex-direction: column; gap: 6px;">`;
                s.sideOptions.forEach((opt, idx) => {
                    let act = s.sideIdx === idx;
                    html += `<div onclick="clickTriangulosElem8AnoPart('side_${idx}', event)" style="padding: 6px 12px; border-radius: 6px; border: 2px solid ${act ? '#4F46E5' : '#D1D5DB'}; background: ${act ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; color: ${act ? '#4F46E5' : 'var(--pencil-color)'}; font-weight: bold; font-size: 14px; cursor: pointer; transition: all 0.2s;">
                        ${act ? '<i class="fas fa-check-circle" style="margin-right:6px;"></i>' : '<i class="far fa-circle" style="margin-right:6px; color:#9CA3AF;"></i>'} ${opt}
                    </div>`;
                });
                html += `</div>`;
            } else {
                html += `<div style="font-size: 20px; font-weight: bold; color: #4F46E5;"><i class="fas fa-check-circle" style="margin-right:6px; color:#10B981;"></i> ${s.sideOptions[s.expectedSideIdx]}</div>`;
            }
        }

        // Classificação quanto aos Ângulos (Fase 4)
        if (s.phase >= 4) {
            html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280; margin-top: 5px;">Classificação quanto aos Ângulos:</div>`;
            if (s.phase === 4) {
                html += `<div style="display: flex; flex-direction: column; gap: 6px;">`;
                s.angOptions.forEach((opt, idx) => {
                    let act = s.angIdx === idx;
                    html += `<div onclick="clickTriangulosElem8AnoPart('angType_${idx}', event)" style="padding: 6px 12px; border-radius: 6px; border: 2px solid ${act ? '#4F46E5' : '#D1D5DB'}; background: ${act ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; color: ${act ? '#4F46E5' : 'var(--pencil-color)'}; font-weight: bold; font-size: 14px; cursor: pointer; transition: all 0.2s;">
                        ${act ? '<i class="fas fa-check-circle" style="margin-right:6px;"></i>' : '<i class="far fa-circle" style="margin-right:6px; color:#9CA3AF;"></i>'} ${opt}
                    </div>`;
                });
                html += `</div>`;
            } else {
                html += `<div style="font-size: 20px; font-weight: bold; color: #4F46E5;"><i class="fas fa-check-circle" style="margin-right:6px; color:#10B981;"></i> ${s.angOptions[s.expectedAngIdx]}</div>`;
            }
        }
    }

    html += `</div>`; // Close right column
    html += `</div>`; // Close horizontal flex

    if (s.phase === 1) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Digite 2 ângulos. Tab para alternar. Enter para criar o triângulo)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(A soma dos internos é sempre 180º. Calcule o 3º ângulo e prima Enter)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Analise os 3 ângulos. Use as setas para classificar os lados e prima Enter)</div>`;
    else if (s.phase === 4) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Analise os 3 ângulos. Use as setas para classificar os ângulos e prima Enter)</div>`;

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
// CEVIANAS E PONTOS NOTÁVEIS (8º ANO)
// =========================================
window.clickCevianas8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'cevianas-8ano') {
        event.stopPropagation();
        const s = activeCalcState;
        
        if (s.phase === 1 && part.startsWith('cev_')) {
            s.cevIdx = parseInt(part.split('_')[1], 10);
        } else if (s.phase === 2 && part.startsWith('ans_')) {
            s.ansIdx = parseInt(part.split('_')[1], 10);
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleCevianas8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            s.phase = 2;
            s.ansIdx = -1; // Reset answer
        }
        else if (s.phase === 2 && s.ansIdx !== -1) {
            let rightAns = s.cevData[s.cevIdx].right;
            if (s.ansIdx === rightAns) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            } else {
                // Efeito visual de erro
                let el = s.el.querySelector('.quiz-box');
                if (el) {
                    el.style.animation = 'shake 0.4s';
                    setTimeout(() => { el.style.animation = ''; }, 400);
                }
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            if (['ArrowRight', 'ArrowDown'].includes(e.key)) s.cevIdx = (s.cevIdx + 1) % 4;
            else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) s.cevIdx = (s.cevIdx - 1 + 4) % 4;
        } else if (s.phase === 2) {
            let maxOpt = s.cevData[s.cevIdx].opts.length;
            if (s.ansIdx === -1) s.ansIdx = 0;
            else if (['ArrowRight', 'ArrowDown'].includes(e.key)) s.ansIdx = (s.ansIdx + 1) % maxOpt;
            else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) s.ansIdx = (s.ansIdx - 1 + maxOpt) % maxOpt;
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }
}

function renderCevianas8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 15px; font-family: 'Poppins', sans-serif; padding: 25px; outline: none; min-width: 550px;">`;

    if (s.phase === 3) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:5px;">${s.cevData[s.cevIdx].name} Aplicada!</div>`;
    else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Cevianas e Pontos Notáveis</div>`;

    if (s.phase === 1) {
        html += `<div style="font-size: 15px; color: #6B7280; margin-bottom: 5px;">Selecione a reta notável que deseja estudar:</div>`;
        html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%;">`;
        
        s.cevData.forEach((cev, idx) => {
            let act = s.cevIdx === idx;
            html += `<div onclick="clickCevianas8AnoPart('cev_${idx}', event)" style="padding: 12px 15px; border-radius: 8px; border: 2px solid ${act ? '#4F46E5' : '#E5E7EB'}; background: ${act ? 'rgba(79, 70, 229, 0.05)' : 'white'}; color: ${act ? '#4F46E5' : '#4B5563'}; font-weight: 600; font-size: 16px; cursor: pointer; transition: all 0.2s; display: flex; align-items: center;">
                <i class="${act ? 'fas fa-dot-circle' : 'far fa-circle'}" style="margin-right:10px; font-size: 18px;"></i> ${cev.name}
            </div>`;
        });
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:10px;">(Use as setas para escolher e prima Enter)</div>`;
    } 
    else if (s.phase === 2) {
        let data = s.cevData[s.cevIdx];
        html += `<div class="quiz-box" style="width: 100%; border: 2px solid #D1D5DB; border-radius: 8px; padding: 20px; background: white;">`;
        html += `<div style="font-size: 18px; font-weight: bold; color: var(--pencil-color); margin-bottom: 15px;"><i class="fas fa-question-circle" style="color:#F59E0B;"></i> ${data.q}</div>`;
        
        html += `<div style="display: flex; flex-direction: column; gap: 8px;">`;
        data.opts.forEach((opt, idx) => {
            let act = s.ansIdx === idx;
            html += `<div onclick="clickCevianas8AnoPart('ans_${idx}', event)" style="padding: 10px 15px; border-radius: 6px; border: 2px solid ${act ? '#4F46E5' : '#F3F4F6'}; background: ${act ? '#4F46E5' : '#F9FAFB'}; color: ${act ? 'white' : '#4B5563'}; font-weight: 500; font-size: 14px; cursor: pointer; transition: all 0.2s;">
                ${opt}
            </div>`;
        });
        html += `</div>`;
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:10px;">(Selecione a resposta correta para desenhar o triângulo. Prima Enter)</div>`;
    } 
    else if (s.phase === 3) {
        let data = s.cevData[s.cevIdx];
        html += `<div style="display: flex; gap: 30px; width: 100%; align-items: center; justify-content: center;">`;

        // --------------------------------------------------------
        // DESENHO GEOMÉTRICO (SVG do Triângulo Escaleno)
        // A(120,30), B(20,150), C(180,150)
        // --------------------------------------------------------
        let svg = `<svg width="220" height="180" viewBox="0 0 200 180" style="overflow:visible;">`;
        
        // Triângulo Base (Escaleno)
        svg += `<polygon points="120,30 20,150 180,150" fill="rgba(16, 185, 129, 0.05)" stroke="var(--pencil-color)" stroke-width="2.5" stroke-linejoin="round"/>`;
        
        // Letras dos Vértices
        svg += `<text x="120" y="20" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="var(--pencil-color)" text-anchor="middle">A</text>`;
        svg += `<text x="10" y="160" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="var(--pencil-color)" text-anchor="middle">B</text>`;
        svg += `<text x="190" y="160" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="var(--pencil-color)" text-anchor="middle">C</text>`;

        if (s.cevIdx === 0) {
            // ALTURA: Perpendicular de A à base BC. Interseta em H(120, 150).
            svg += `<line x1="120" y1="30" x2="120" y2="150" stroke="#EF4444" stroke-width="3" stroke-linecap="round"/>`;
            // Marca de 90º
            svg += `<rect x="120" y="138" width="12" height="12" fill="transparent" stroke="#EF4444" stroke-width="1.5"/>`;
            svg += `<text x="120" y="168" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#EF4444" text-anchor="middle">H</text>`;
        } 
        else if (s.cevIdx === 1) {
            // MEDIANA: De A ao Ponto Médio de BC. Midpoint = (100, 150)
            svg += `<line x1="120" y1="30" x2="100" y2="150" stroke="#3B82F6" stroke-width="3" stroke-linecap="round"/>`;
            // Ticks de igualdade (2 traços em cada metade da base)
            svg += `<line x1="58" y1="145" x2="62" y2="155" stroke="var(--pencil-color)" stroke-width="2"/><line x1="63" y1="145" x2="67" y2="155" stroke="var(--pencil-color)" stroke-width="2"/>`;
            svg += `<line x1="138" y1="145" x2="142" y2="155" stroke="var(--pencil-color)" stroke-width="2"/><line x1="143" y1="145" x2="147" y2="155" stroke="var(--pencil-color)" stroke-width="2"/>`;
            svg += `<text x="100" y="168" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#3B82F6" text-anchor="middle">M</text>`;
        }
        else if (s.cevIdx === 2) {
            // BISSETRIZ: Divide o ângulo A. Linha aprox. até (108, 150)
            svg += `<line x1="120" y1="30" x2="108" y2="150" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>`;
            // Arcos mostrando ângulos iguais no vértice A
            svg += `<path d="M 112 40 A 15 15 0 0 0 106 48" fill="none" stroke="#F59E0B" stroke-width="2"/>`;
            svg += `<path d="M 126 43 A 15 15 0 0 0 115 48" fill="none" stroke="#F59E0B" stroke-width="2"/>`;
            // Ticks nos ângulos
            svg += `<line x1="107" y1="42" x2="111" y2="46" stroke="#F59E0B" stroke-width="1.5"/>`;
            svg += `<line x1="119" y1="43" x2="123" y2="47" stroke="#F59E0B" stroke-width="1.5"/>`;
        }
        else if (s.cevIdx === 3) {
            // MEDIATRIZ: Perpendicular a BC passando no ponto médio (100, 150).
            svg += `<line x1="100" y1="10" x2="100" y2="180" stroke="#8B5CF6" stroke-width="3" stroke-linecap="round"/>`;
            // Marca de 90º
            svg += `<rect x="100" y="138" width="12" height="12" fill="transparent" stroke="#8B5CF6" stroke-width="1.5"/>`;
            // Ticks de igualdade na base
            svg += `<line x1="58" y1="145" x2="62" y2="155" stroke="var(--pencil-color)" stroke-width="2"/><line x1="63" y1="145" x2="67" y2="155" stroke="var(--pencil-color)" stroke-width="2"/>`;
            svg += `<line x1="138" y1="145" x2="142" y2="155" stroke="var(--pencil-color)" stroke-width="2"/><line x1="143" y1="145" x2="147" y2="155" stroke="var(--pencil-color)" stroke-width="2"/>`;
            svg += `<text x="90" y="168" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#8B5CF6" text-anchor="middle">M</text>`;
        }

        svg += `</svg>`;
        
        // Container do SVG
        html += `<div style="border: 2px dashed #E5E7EB; border-radius: 8px; padding: 15px; background: rgba(0,0,0,0.02); display: flex; justify-content: center; min-width: 230px;">${svg}</div>`;

        // Bloco de Informação e Carimbo
        let colors = ['#EF4444', '#3B82F6', '#F59E0B', '#8B5CF6']; // Cores para Altura, Mediana, Bissetriz, Mediatriz
        let c = colors[s.cevIdx];
        
        html += `<div style="display: flex; flex-direction: column; gap: 15px; flex: 1;">`;
        html += `<div style="font-size: 16px; font-weight: bold; color: ${c}; border-bottom: 2px solid ${c}; padding-bottom: 5px;">Definição Visual</div>`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #4B5563;">${data.opts[data.right]}</div>`;
        
        html += `<div style="margin-top: 15px; padding: 15px; border-radius: 8px; background: rgba(16, 185, 129, 0.1); border: 2px dashed #10B981;">`;
        html += `<div style="font-size: 12px; font-weight: bold; color: #10B981; text-transform: uppercase;">Ponto Notável (Encontro de 3)</div>`;
        html += `<div style="font-size: 20px; font-weight: bold; color: #10B981; margin-top: 5px;"><i class="fas fa-bullseye" style="margin-right: 5px;"></i> ${data.p}</div>`;
        html += `</div>`;
        
        html += `</div>`; // Close Info Block
        html += `</div>`; // Close Flex row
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
// CONGRUÊNCIA DE TRIÂNGULOS (8º ANO)
// =========================================
window.clickCongruencia8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'congruencia-8ano') {
        event.stopPropagation();
        const s = activeCalcState;
        
        if (s.phase === 1 && part.startsWith('case_')) {
            s.caseIdx = parseInt(part.split('_')[1], 10);
        } else {
            s.activePart = part;
        }
        
        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleCongruencia8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            s.phase = 2;
            s.activePart = 'val1';
        }
        else if (s.phase === 2) {
            let curCase = s.cases[s.caseIdx];
            let v1OK = s.val1 === curCase.vals[0];
            let v2OK = s.val2 === curCase.vals[1];
            let v3OK = s.val3 === curCase.vals[2];
            
            if (v1OK && v2OK && v3OK) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            } else {
                // Shake effect on error
                let el = s.el.querySelector('.inputs-container');
                if (el) {
                    el.style.animation = 'shake 0.4s';
                    setTimeout(() => { el.style.animation = ''; }, 400);
                }
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            if (['ArrowRight', 'ArrowDown'].includes(e.key)) s.caseIdx = (s.caseIdx + 1) % s.cases.length;
            else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) s.caseIdx = (s.caseIdx - 1 + s.cases.length) % s.cases.length;
        } else if (s.phase === 2) {
            let fields = ['val1', 'val2', 'val3'];
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % 3];
            else s.activePart = fields[(idx - 1 + 3) % 3];
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 3) s[s.activePart] += e.key;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderCongruencia8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 15px; font-family: 'Poppins', sans-serif; padding: 25px; outline: none; min-width: 580px;">`;

    const getBox = (part, val, isCorrect = null, hint = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 3) border = '2px solid transparent'; 
        
        return `<div style="display: inline-flex; flex-direction: column; align-items: center; position: relative;">
            ${hint && (active || s.phase === 1) ? `<div style="position: absolute; top: -18px; font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap;">${hint}</div>` : ''}
            <div onclick="clickCongruencia8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 45px; min-height: 40px; padding: 0 5px; border-bottom: ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; border-radius: 4px;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 3) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:5px;">Congruência Garantida!</div>`;
    else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Casos de Congruência</div>`;

    if (s.phase === 1) {
        html += `<div style="font-size: 15px; color: #6B7280; margin-bottom: 5px;">Selecione o caso de congruência:</div>`;
        html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%;">`;
        
        s.cases.forEach((c, idx) => {
            let act = s.caseIdx === idx;
            html += `<div onclick="clickCongruencia8AnoPart('case_${idx}', event)" style="padding: 12px 15px; border-radius: 8px; border: 2px solid ${act ? '#4F46E5' : '#E5E7EB'}; background: ${act ? 'rgba(79, 70, 229, 0.05)' : 'white'}; color: ${act ? '#4F46E5' : '#4B5563'}; font-weight: 600; font-size: 16px; cursor: pointer; transition: all 0.2s; display: flex; align-items: center;">
                <i class="${act ? 'fas fa-check-circle' : 'far fa-circle'}" style="margin-right:10px; font-size: 18px;"></i> ${c.name}
            </div>`;
        });
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:10px;">(Use as setas para escolher e prima Enter)</div>`;
    } 
    else {
        let curCase = s.cases[s.caseIdx];
        
        html += `<div style="font-size: 16px; font-weight: bold; color: #4B5563; margin-bottom: 5px;">Caso Aplicado: <span style="color: #4F46E5;">${curCase.name}</span></div>`;

        // --------------------------------------------------------
        // DESENHO GEOMÉTRICO COMPARATIVO
        // --------------------------------------------------------
        let svg = `<svg width="420" height="160" viewBox="0 0 420 160" style="overflow:visible;">`;
        
        // Triângulo 1 (Referência)
        svg += `<polygon points="20,130 90,30 170,130" fill="rgba(79, 70, 229, 0.05)" stroke="#4F46E5" stroke-width="2.5" stroke-linejoin="round"/>`;
        svg += `<text x="95" y="15" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#4F46E5" text-anchor="middle">Triângulo 1</text>`;
        
        // Marcas Visuais Genéricas de Congruência (Tracejados / Arcos)
        svg += `<line x1="45" y1="80" x2="55" y2="75" stroke="#EF4444" stroke-width="2"/><line x1="48" y1="86" x2="58" y2="81" stroke="#EF4444" stroke-width="2"/>`; // Lado Esq
        svg += `<line x1="135" y1="75" x2="145" y2="80" stroke="#EF4444" stroke-width="2"/>`; // Lado Dir
        svg += `<line x1="90" y1="125" x2="90" y2="135" stroke="#EF4444" stroke-width="2"/><line x1="95" y1="125" x2="95" y2="135" stroke="#EF4444" stroke-width="2"/><line x1="100" y1="125" x2="100" y2="135" stroke="#EF4444" stroke-width="2"/>`; // Base
        
        svg += `<path d="M 35 130 A 15 15 0 0 0 42 115" fill="none" stroke="#F59E0B" stroke-width="2"/>`; // Ângulo Esq
        svg += `<path d="M 155 130 A 15 15 0 0 1 148 115" fill="none" stroke="#F59E0B" stroke-width="2"/><path d="M 150 130 A 20 20 0 0 1 140 110" fill="none" stroke="#F59E0B" stroke-width="2"/>`; // Ângulo Dir
        
        // O símbolo matemático de Congruência (Três traços)
        let symColor = s.phase === 3 ? '#10B981' : '#D1D5DB';
        svg += `<text x="210" y="85" font-family="'Poppins', sans-serif" font-size="32" font-weight="bold" fill="${symColor}" text-anchor="middle">&cong;</text>`;
        
        // Triângulo 2 (O Alvo)
        svg += `<polygon points="250,130 320,30 400,130" fill="rgba(16, 185, 129, 0.05)" stroke="#10B981" stroke-width="2.5" stroke-linejoin="round"/>`;
        svg += `<text x="325" y="15" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#10B981" text-anchor="middle">Triângulo 2</text>`;
        
        // Replica as marcas no Triângulo 2
        svg += `<line x1="275" y1="80" x2="285" y2="75" stroke="#EF4444" stroke-width="2"/><line x1="278" y1="86" x2="288" y2="81" stroke="#EF4444" stroke-width="2"/>`; 
        svg += `<line x1="365" y1="75" x2="375" y2="80" stroke="#EF4444" stroke-width="2"/>`; 
        svg += `<line x1="320" y1="125" x2="320" y2="135" stroke="#EF4444" stroke-width="2"/><line x1="325" y1="125" x2="325" y2="135" stroke="#EF4444" stroke-width="2"/><line x1="330" y1="125" x2="330" y2="135" stroke="#EF4444" stroke-width="2"/>`; 
        svg += `<path d="M 265 130 A 15 15 0 0 0 272 115" fill="none" stroke="#F59E0B" stroke-width="2"/>`; 
        svg += `<path d="M 385 130 A 15 15 0 0 1 378 115" fill="none" stroke="#F59E0B" stroke-width="2"/><path d="M 380 130 A 20 20 0 0 1 370 110" fill="none" stroke="#F59E0B" stroke-width="2"/>`; 

        svg += `</svg>`;
        html += `<div style="border: 2px dashed #E5E7EB; border-radius: 8px; padding: 15px; background: rgba(0,0,0,0.02); display: flex; justify-content: center; width: 100%; margin-bottom: 10px;">${svg}</div>`;

        // --------------------------------------------------------
        // TABELA DE MAPEMANETO LÓGICO
        // --------------------------------------------------------
        html += `<div class="inputs-container" style="display: flex; gap: 30px; width: 100%; justify-content: space-between; align-items: stretch;">`;
        
        // Dados do Triângulo 1 (Referência Fixa)
        html += `<div style="display: flex; flex-direction: column; gap: 10px; background: rgba(79, 70, 229, 0.05); padding: 15px; border-radius: 8px; border: 1px solid rgba(79, 70, 229, 0.2); flex: 1;">`;
        html += `<div style="font-size: 13px; font-weight: bold; color: #4F46E5; border-bottom: 1px solid rgba(79, 70, 229, 0.2); padding-bottom: 5px;">Triângulo 1 (Dados)</div>`;
        for(let i=0; i<3; i++) {
            html += `<div style="display: flex; align-items: center; justify-content: space-between;">`;
            html += `<span style="font-size: 14px; font-weight: 500; color: #4B5563;">${curCase.hints[i]}:</span>`;
            html += `<span style="font-size: 18px; font-weight: bold; color: var(--pencil-color);">${curCase.vals[i]}${curCase.units[i]}</span>`;
            html += `</div>`;
        }
        html += `</div>`;

        // Símbolo de Igualdade Intermédio
        html += `<div style="display: flex; align-items: center; font-size: 24px; font-weight: bold; color: #9CA3AF;"> = </div>`;

        // Inputs do Triângulo 2
        html += `<div style="display: flex; flex-direction: column; gap: 10px; background: rgba(16, 185, 129, 0.05); padding: 15px; border-radius: 8px; border: 1px solid rgba(16, 185, 129, 0.2); flex: 1;">`;
        html += `<div style="font-size: 13px; font-weight: bold; color: #10B981; border-bottom: 1px solid rgba(16, 185, 129, 0.2); padding-bottom: 5px;">Triângulo 2 (Condição)</div>`;
        
        let vals = [s.val1, s.val2, s.val3];
        for(let i=0; i<3; i++) {
            let isCorr = vals[i] !== '' ? vals[i] === curCase.vals[i] : null;
            if (s.phase === 3) isCorr = true;

            html += `<div style="display: flex; align-items: center; justify-content: space-between;">`;
            html += `<span style="font-size: 14px; font-weight: 500; color: #4B5563;">${curCase.hints[i]}:</span>`;
            html += `<div style="display: flex; align-items: center; gap: 5px;">`;
            if (s.phase === 2) {
                html += getBox(`val${i+1}`, vals[i], isCorr);
            } else {
                html += `<div style="font-size: 20px; font-weight: bold; color: #10B981;">${vals[i]}</div>`;
            }
            html += `<span style="font-size: 16px; font-weight: bold; color: var(--pencil-color);">${curCase.units[i]}</span>`;
            html += `</div></div>`;
        }
        html += `</div>`;

        html += `</div>`; // Close inputs-container
    }

    if (s.phase === 1) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Use as setas para escolher e prima Enter)</div>`;
    else if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Para garantir a congruência, copie os valores exatos na ordem do caso. Tab para alternar. Enter para validar)</div>`;
    else if (s.phase === 3) html += `<div style="font-size:13px; font-weight:600; color:#10B981; margin-top:15px; text-align:center;">Os três critérios foram cumpridos. Congruência provada!</div>`;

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
// EXPRESSÕES ALGÉBRICAS E VALOR NUMÉRICO (8º ANO)
// =========================================
window.clickExprAlgebricas8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'expr-algebricas-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function evalAlgebraic8Ano(expr, varsStr) {
    try {
        let cleanExpr = expr.toLowerCase().replace(/ /g, '');
        if (varsStr) {
            let vars = varsStr.split(';').map(v => v.trim()).filter(v => v.includes('='));
            vars.forEach(v => {
                let [letter, val] = v.split('=');
                letter = letter.trim().toLowerCase();
                val = val.trim();
                let regexNumLet = new RegExp(`(\\d)(${letter})`, 'gi');
                cleanExpr = cleanExpr.replace(regexNumLet, `$1*${letter}`);
                let regexLet = new RegExp(`${letter}`, 'g');
                cleanExpr = cleanExpr.replace(regexLet, `(${val})`);
            });
        }
        cleanExpr = cleanExpr.replace(/(\d)(\()/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/(\))(\d)/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/(\))(\()/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/\^/g, '**'); 
        cleanExpr = cleanExpr.replace(/,/g, '.');   
        let res = new Function('return ' + cleanExpr)();
        if (typeof res === 'number' && !isNaN(res)) return Math.round(res * 1000000) / 1000000; 
        return null;
    } catch (e) {
        return null; 
    }
}

function checkEquivalence8Ano(expr1, expr2) {
    try {
        let vars = expr1.match(/[a-zA-Z]/g);
        if (!vars) vars = [];
        vars = [...new Set(vars)]; 
        const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
        let testVarsStr = vars.map((v, i) => `${v}=${primes[i % primes.length]}`).join(';');
        
        let res1 = evalAlgebraic8Ano(expr1, testVarsStr);
        let res2 = evalAlgebraic8Ano(expr2, testVarsStr);
        
        return res1 !== null && res2 !== null && Math.abs(res1 - res2) < 0.0001;
    } catch(e) {
        return false;
    }
}

function handleExprAlgebricas8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            if (s.mode === 'menu') {
                s.mode = s.activePart === 'menu_num' ? 'num' : 'simp';
                s.activePart = 'baseExpr';
            } else if (s.mode === 'num' && s.baseExpr !== '') {
                let expected = evalAlgebraic8Ano(s.baseExpr, s.varValues);
                if (expected !== null) {
                    s.expectedResult = expected;
                    s.phase = 2;
                    s.activePart = 'substExpr';
                }
            } else if (s.mode === 'simp' && s.baseExpr !== '') {
                s.phase = 3;
                s.activePart = 'step-0';
            }
        }
        else if (s.phase === 2 && s.mode === 'num') {
            let substRes = evalAlgebraic8Ano(s.substExpr, ''); 
            let hasLetters = /[a-zA-Z]/.test(s.substExpr);
            if (substRes === s.expectedResult && !hasLetters) {
                s.phase = 3;
                s.activePart = 'step-0';
            }
        }
        else if (s.phase === 3) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            let currentStepVal = s.steps[stepIdx];
            
            if (s.mode === 'num') {
                let stepRes = evalAlgebraic8Ano(currentStepVal, '');
                if (stepRes === s.expectedResult) {
                    let parsedVal = parseFloat(currentStepVal.replace(',', '.'));
                    if (parsedVal === s.expectedResult && !isNaN(parsedVal) && /^-?\d+(?:[.,]\d+)?$/.test(currentStepVal)) {
                        s.phase = 4;
                        setTimeout(() => finalizeCalc(), 100);
                    } else if (stepIdx === s.steps.length - 1) {
                        s.steps.push('');
                        s.activePart = `step-${stepIdx + 1}`;
                    }
                }
            } else if (s.mode === 'simp') {
                if (currentStepVal.trim() === '') {
                    s.steps.pop();
                    s.phase = 4;
                    setTimeout(() => finalizeCalc(), 100);
                } else if (checkEquivalence8Ano(s.baseExpr, currentStepVal)) {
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

    if (['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1 && s.mode === 'menu') {
            s.activePart = s.activePart === 'menu_num' ? 'menu_simp' : 'menu_num';
        } else if (s.phase === 1 && s.mode === 'num') {
            s.activePart = s.activePart === 'baseExpr' ? 'varValues' : 'baseExpr';
        } else if (s.phase === 3) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            if (['ArrowUp', 'ArrowLeft'].includes(e.key) && stepIdx > 0) s.activePart = `step-${stepIdx - 1}`;
            if (['ArrowDown', 'ArrowRight', 'Tab'].includes(e.key) && stepIdx < s.steps.length - 1) s.activePart = `step-${stepIdx + 1}`;
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.activePart === '') return;
    
    let val = '';
    if (s.phase === 1) val = s[s.activePart] || '';
    else if (s.phase === 2) val = s.substExpr;
    else if (s.phase === 3) {
        let stepIdx = parseInt(s.activePart.split('-')[1], 10);
        val = s.steps[stepIdx] || '';
    }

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

function renderExprAlgebricas8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 460px;">`;

    if (s.phase === 1 && s.mode === 'menu') {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:10px;">Cálculos Algébricos</div>`;
        html += `<div style="display: flex; gap: 20px; margin-top: 10px; width: 100%; justify-content: center;">`;
        
        let actNum = s.activePart === 'menu_num';
        html += `<div onclick="clickExprAlgebricas8AnoPart('menu_num', event)" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 160px; height: 100px; border-radius: 8px; border: 2px solid ${actNum ? '#4F46E5' : '#D1D5DB'}; background: ${actNum ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; cursor: pointer; transition: all 0.2s; text-align: center;">
            <div style="font-size: 30px; color: var(--pencil-color);"><i class="fas fa-calculator"></i></div>
            <div style="font-size: 14px; font-weight: 600; color: var(--pencil-color); margin-top: 5px;">Valor Numérico</div>
        </div>`;

        let actSimp = s.activePart === 'menu_simp';
        html += `<div onclick="clickExprAlgebricas8AnoPart('menu_simp', event)" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 160px; height: 100px; border-radius: 8px; border: 2px solid ${actSimp ? '#4F46E5' : '#D1D5DB'}; background: ${actSimp ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; cursor: pointer; transition: all 0.2s; text-align: center;">
            <div style="font-size: 30px; color: var(--pencil-color);"><i class="fas fa-compress-alt"></i></div>
            <div style="font-size: 14px; font-weight: 600; color: var(--pencil-color); margin-top: 5px;">Simplificação</div>
        </div>`;

        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; width:100%; text-align:center;">(Use as setas para escolher e prima Enter)</div>`;
    } 
    else {
        let title = s.mode === 'num' ? 'Valor Numérico' : 'Simplificação Algébrica';
        if (s.phase === 4) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:5px;">Concluído!</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">${title}</div>`;

        if (s.phase === 1) {
            html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%;">`;
            
            html += `<div style="display: flex; align-items: center; gap: 10px;">`;
            html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280; width: 85px;">Expressão:</div>`;
            let actE = s.activePart === 'baseExpr';
            html += `<div onclick="clickExprAlgebricas8AnoPart('baseExpr', event)" style="flex: 1; min-height: 40px; border-radius: 6px; border: 2px solid ${actE ? '#4F46E5' : '#D1D5DB'}; background: ${actE ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 22px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px; display: flex; align-items: center;">${s.baseExpr === '' ? '&nbsp;' : s.baseExpr}</div>`;
            html += `</div>`;

            if (s.mode === 'num') {
                html += `<div style="display: flex; align-items: center; gap: 10px;">`;
                html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280; width: 85px;">Valores:</div>`;
                let actV = s.activePart === 'varValues';
                html += `<div onclick="clickExprAlgebricas8AnoPart('varValues', event)" style="flex: 1; min-height: 40px; border-radius: 6px; border: 2px solid ${actV ? '#4F46E5' : '#D1D5DB'}; background: ${actV ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 18px; font-weight: 600; color: #10B981; cursor: pointer; padding: 0 10px; display: flex; align-items: center;">${s.varValues === '' ? '&nbsp;' : s.varValues}</div>`;
                html += `</div>`;
            }
            
            html += `</div>`;
            if (s.mode === 'num') html += `<div style="font-size:12px; color:#6B7280; margin-top:10px;">(Ex Expr: 2x+3y | Ex Valores: x=2; y=-1. Enter para validar)</div>`;
            else html += `<div style="font-size:12px; color:#6B7280; margin-top:10px;">(Ex: 3x + 2y - x + 5. Enter para iniciar a simplificação)</div>`;
        } else {
            // Cabeçalho fixo
            html += `<div style="display: flex; flex-direction: column; width: 100%; border-bottom: 2px dashed #E5E7EB; padding-bottom: 10px; margin-bottom: 10px;">`;
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${s.baseExpr}</div>`;
            if (s.mode === 'num' && s.varValues) html += `<div style="font-size: 16px; font-weight: 600; color: #10B981;">Para: ${s.varValues}</div>`;
            html += `</div>`;

            // Fase 2: Substituição (apenas para 'num')
            if (s.mode === 'num') {
                let actSubst = s.activePart === 'substExpr' && s.phase === 2;
                let colSubst = s.phase > 2 ? 'var(--pencil-color)' : (actSubst ? 'var(--pencil-color)' : '#9CA3AF');
                let borderSubst = actSubst ? '#4F46E5' : (s.phase > 2 ? 'transparent' : '#D1D5DB');
                let bgSubst = actSubst ? 'rgba(79, 70, 229, 0.1)' : 'transparent';

                html += `<div style="display: flex; align-items: center; gap: 10px; width: 100%; margin-bottom: 5px;">`;
                html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">=</div>`;
                html += `<div onclick="clickExprAlgebricas8AnoPart('substExpr', event)" style="display: flex; align-items: center; flex: 1; min-height: 40px; border-radius: 6px; border: 2px solid ${borderSubst}; background: ${bgSubst}; font-size: 24px; font-weight: bold; color: ${colSubst}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">${s.substExpr === '' ? '&nbsp;' : s.substExpr}</div>`;
                html += `</div>`;
            }

            // Fase 3: Resolução (Passos)
            if (s.phase >= 3) {
                for (let i = 0; i < s.steps.length; i++) {
                    let actStep = s.activePart === `step-${i}` && s.phase === 3;
                    let isLast = i === s.steps.length - 1;
                    
                    let isCorrect = null;
                    if (s.phase === 4) isCorrect = true;
                    else if (s.mode === 'simp' && s.steps[i] !== '') isCorrect = checkEquivalence8Ano(s.baseExpr, s.steps[i]);
                    else if (s.mode === 'num' && s.steps[i] !== '') isCorrect = evalAlgebraic8Ano(s.steps[i], '') === s.expectedResult;

                    let colStep = (s.phase === 4 && isLast) ? '#10B981' : (isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? 'var(--pencil-color)' : '#EF4444'));
                    let borderStep = actStep ? '#4F46E5' : (s.phase === 4 || (isCorrect && !isLast) ? 'transparent' : '#D1D5DB');
                    let bgStep = actStep ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
                    
                    if (s.phase === 4 && isLast) { borderStep = 'transparent'; bgStep = 'rgba(16, 185, 129, 0.1)'; }

                    if (s.steps[i] === '' && !actStep && s.phase === 4) continue;

                    html += `<div style="display: flex; align-items: center; gap: 10px; width: 100%; margin-bottom: 5px;">`;
                    html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">=</div>`;
                    html += `<div onclick="clickExprAlgebricas8AnoPart('step-${i}', event)" style="display: flex; align-items: center; flex: 1; min-height: 40px; border-radius: 6px; border: 2px solid ${borderStep}; background: ${bgStep}; font-size: 24px; font-weight: bold; color: ${colStep}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">${s.steps[i] === '' ? '&nbsp;' : s.steps[i]}</div>`;
                    html += `</div>`;
                }
            }

            if (s.phase === 2 && s.mode === 'num') {
                html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align: center;">(Substitua as letras pelos números, usando parênteses. Ex: 2*(3) + 5)</div>`;
            } else if (s.phase === 3) {
                if (s.mode === 'num') html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align: center;">(Resolva passo a passo até obter o valor final. Pressione Enter)</div>`;
                else html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align: center;">(Junte os termos semelhantes. Enter adiciona nova linha. Enter numa linha vazia finaliza)</div>`;
            } else if (s.phase === 4) {
                html += `<div style="font-size:13px; font-weight:bold; color:#10B981; margin-top:15px; text-align: center;">Carimbado no quadro!</div>`;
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
// OPERAÇÕES COM MONÔMIOS (8º ANO)
// =========================================
window.clickMonomios8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'monomios-8ano') {
        event.stopPropagation();
        if (activeCalcState.phase === 1 && part === 'op') {
            const ops = ['+', '-', '×', '÷', '^'];
            activeCalcState.op = ops[(ops.indexOf(activeCalcState.op) + 1) % ops.length];
        } else {
            activeCalcState.activePart = part;
        }
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function evalMonomio8Ano(expr, varsStr) {
    try {
        let cleanExpr = expr.toLowerCase().replace(/ /g, '');
        if (varsStr) {
            let vars = varsStr.split(';').map(v => v.trim()).filter(v => v.includes('='));
            vars.forEach(v => {
                let [letter, val] = v.split('=');
                letter = letter.trim().toLowerCase();
                val = val.trim();
                // 2x -> 2*x
                let regexNumLet = new RegExp(`(\\d)(${letter})`, 'gi');
                cleanExpr = cleanExpr.replace(regexNumLet, `$1*${letter}`);
                // Substituir a letra pelo valor numérico
                let regexLet = new RegExp(`${letter}`, 'g');
                cleanExpr = cleanExpr.replace(regexLet, `(${val})`);
            });
        }
        
        // Multiplicações ocultas (ex: 2(3) -> 2*(3))
        cleanExpr = cleanExpr.replace(/(\d)(\()/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/(\))(\d)/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/(\))(\()/g, '$1*$2');
        
        cleanExpr = cleanExpr.replace(/\^/g, '**'); 
        cleanExpr = cleanExpr.replace(/,/g, '.');   

        let res = new Function('return ' + cleanExpr)();
        
        if (typeof res === 'number' && !isNaN(res)) {
            return Math.round(res * 1000000) / 1000000; 
        }
        return null;
    } catch (e) {
        return null; 
    }
}

function checkMonomioEquivalence8Ano(expr1, expr2) {
    try {
        let vars = (expr1 + expr2).match(/[a-zA-Z]/g);
        if (!vars) vars = [];
        vars = [...new Set(vars)]; 
        const primes = [2, 3, 5, 7, 11, 13, 17, 19];
        let testVarsStr = vars.map((v, i) => `${v}=${primes[i % primes.length]}`).join(';');
        
        let res1 = evalMonomio8Ano(expr1, testVarsStr);
        let res2 = evalMonomio8Ano(expr2, testVarsStr);
        
        return res1 !== null && res2 !== null && Math.abs(res1 - res2) < 0.0001;
    } catch(e) {
        return false;
    }
}

function handleMonomios8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.m1 !== '' && s.m2 !== '') {
            // Monta a expressão base validável
            let opStr = s.op;
            if (opStr === '×') opStr = '*';
            if (opStr === '÷') opStr = '/';
            
            if (s.op === '^') s.baseExpr = `(${s.m1})^(${s.m2})`;
            else s.baseExpr = `(${s.m1})${opStr}(${s.m2})`;

            s.phase = 2;
            s.activePart = 'step-0';
        } 
        else if (s.phase === 2) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            let currentStepVal = s.steps[stepIdx];
            
            if (currentStepVal.trim() === '') {
                s.steps.pop();
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            } else if (checkMonomioEquivalence8Ano(s.baseExpr, currentStepVal)) {
                if (stepIdx === s.steps.length - 1) {
                    s.steps.push('');
                    s.activePart = `step-${stepIdx + 1}`;
                }
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            s.activePart = s.activePart === 'm1' ? 'm2' : 'm1';
        } else if (s.phase === 2) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            if (['ArrowUp', 'ArrowLeft'].includes(e.key) && stepIdx > 0) s.activePart = `step-${stepIdx - 1}`;
            if (['ArrowDown', 'ArrowRight', 'Tab'].includes(e.key) && stepIdx < s.steps.length - 1) s.activePart = `step-${stepIdx + 1}`;
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.activePart === '') return;
    
    let val = '';
    if (s.phase === 1) val = s[s.activePart] || '';
    else if (s.phase === 2) {
        let stepIdx = parseInt(s.activePart.split('-')[1], 10);
        val = s.steps[stepIdx] || '';
    }

    if (e.key === 'Dead') {
        // Resolve o problema da tecla morta (^) nos teclados PT/BR
        e.preventDefault();
        if (val.length < 35) val += '^';
    } else if (e.key.length === 1 && /[a-zA-Z0-9+\-*/^(),.= ]/.test(e.key)) {
        e.preventDefault();
        if (val.length < 35) val += e.key;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else {
        return;
    }

    if (s.phase === 1) s[s.activePart] = val;
    else if (s.phase === 2) {
        let stepIdx = parseInt(s.activePart.split('-')[1], 10);
        s.steps[stepIdx] = val;
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderMonomios8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 480px;">`;

    if (s.phase === 3) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:5px;">Simplificação Concluída!</div>`;
    else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Operações com Monômios</div>`;

    if (s.phase === 1) {
        html += `<div style="display: flex; align-items: center; gap: 12px; width: 100%; justify-content: center; margin-top: 15px;">`;
        
        let actM1 = s.activePart === 'm1';
        html += `<div onclick="clickMonomios8AnoPart('m1', event)" style="display: flex; align-items: center; justify-content: center; min-width: 120px; height: 50px; border-radius: 6px; border: 2px solid ${actM1 ? '#4F46E5' : '#D1D5DB'}; background: ${actM1 ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px;">${s.m1 === '' ? '&nbsp;' : s.m1}</div>`;
        
        html += `<div onclick="clickMonomios8AnoPart('op', event)" style="display: flex; justify-content: center; align-items: center; width: 45px; height: 45px; border-radius: 8px; border: 2px solid #4F46E5; background: rgba(79, 70, 229, 0.1); font-size: 28px; font-weight: bold; color: #4F46E5; cursor: pointer; transition: all 0.2s; user-select: none;">${s.op}</div>`;
        
        let actM2 = s.activePart === 'm2';
        html += `<div onclick="clickMonomios8AnoPart('m2', event)" style="display: flex; align-items: center; justify-content: center; min-width: 120px; height: 50px; border-radius: 6px; border: 2px solid ${actM2 ? '#4F46E5' : '#D1D5DB'}; background: ${actM2 ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px;">${s.m2 === '' ? '&nbsp;' : s.m2}</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; width: 100%; text-align: center;">(Insira os monômios, clique no operador para o alterar e prima Enter)</div>`;
    } else {
        // Expressão Base Formalizada
        let baseVisual = '';
        if (s.op === '^') {
            baseVisual = `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">(${s.m1})<sup style="color: #4F46E5; font-size: 18px;">${s.m2}</sup></div>`;
        } else {
            baseVisual = `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">(${s.m1}) <span style="color: #4F46E5;">${s.op}</span> (${s.m2})</div>`;
        }
        
        html += `<div style="display: flex; flex-direction: column; width: 100%; border-bottom: 2px dashed #E5E7EB; padding-bottom: 15px; margin-bottom: 10px; align-items: center;">`;
        html += baseVisual;
        html += `</div>`;

        // Resolução (Passos)
        for (let i = 0; i < s.steps.length; i++) {
            let actStep = s.activePart === `step-${i}` && s.phase === 2;
            let isLast = i === s.steps.length - 1;
            
            let isCorrect = null;
            if (s.phase === 3) isCorrect = true;
            else if (s.steps[i] !== '') isCorrect = checkMonomioEquivalence8Ano(s.baseExpr, s.steps[i]);

            let colStep = (s.phase === 3 && isLast) ? '#10B981' : (isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444'));
            let borderStep = actStep ? '#4F46E5' : (s.phase === 3 || (isCorrect && !isLast) ? 'transparent' : '#D1D5DB');
            let bgStep = actStep ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
            
            if (s.phase === 3 && isLast) { borderStep = 'transparent'; bgStep = 'rgba(16, 185, 129, 0.1)'; }
            if (s.steps[i] === '' && !actStep && s.phase === 3) continue;

            html += `<div style="display: flex; align-items: center; gap: 10px; width: 100%; margin-bottom: 5px;">`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">=</div>`;
            html += `<div onclick="clickMonomios8AnoPart('step-${i}', event)" style="display: flex; align-items: center; flex: 1; min-height: 45px; border-radius: 6px; border: 2px solid ${borderStep}; background: ${bgStep}; font-size: 26px; font-weight: bold; color: ${colStep}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">${s.steps[i] === '' ? '&nbsp;' : s.steps[i]}</div>`;
            html += `</div>`;
        }

        if (s.phase === 2) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align: center;">(Simplifique os coeficientes e a parte literal. Enter adiciona um passo. Enter vazio finaliza)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:13px; font-weight:bold; color:#10B981; margin-top:15px; text-align: center;">Carimbado no quadro!</div>`;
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
// OPERAÇÕES COM POLINÔMIOS (8º ANO)
// =========================================
window.clickPolinomios8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'polinomios-8ano') {
        event.stopPropagation();
        if (activeCalcState.phase === 1 && part === 'op') {
            const ops = ['+', '-', '×', '÷'];
            activeCalcState.op = ops[(ops.indexOf(activeCalcState.op) + 1) % ops.length];
        } else {
            activeCalcState.activePart = part;
        }
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function checkPolinomioEquivalence8Ano(expr1, expr2) {
    try {
        let vars = (expr1 + expr2).match(/[a-zA-Z]/g);
        if (!vars) vars = [];
        vars = [...new Set(vars)]; 
        // Usar primos maiores para evitar falsos positivos em polinómios complexos
        const primes = [7, 11, 13, 17, 19, 23, 29, 31];
        let testVarsStr = vars.map((v, i) => `${v}=${primes[i % primes.length]}`).join(';');
        
        // Reutilizamos o avaliador dos monómios, pois a lógica algébrica é idêntica
        let res1 = evalMonomio8Ano(expr1, testVarsStr);
        let res2 = evalMonomio8Ano(expr2, testVarsStr);
        
        return res1 !== null && res2 !== null && Math.abs(res1 - res2) < 0.0001;
    } catch(e) {
        return false;
    }
}

function handlePolinomios8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.p1 !== '' && s.p2 !== '') {
            let opStr = s.op;
            if (opStr === '×') opStr = '*';
            if (opStr === '÷') opStr = '/';
            
            s.baseExpr = `(${s.p1})${opStr}(${s.p2})`;
            s.phase = 2;
            s.activePart = 'step-0';
        } 
        else if (s.phase === 2) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            let currentStepVal = s.steps[stepIdx];
            
            if (currentStepVal.trim() === '') {
                s.steps.pop();
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            } else if (checkPolinomioEquivalence8Ano(s.baseExpr, currentStepVal)) {
                if (stepIdx === s.steps.length - 1) {
                    s.steps.push('');
                    s.activePart = `step-${stepIdx + 1}`;
                }
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            s.activePart = s.activePart === 'p1' ? 'p2' : 'p1';
        } else if (s.phase === 2) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            if (['ArrowUp', 'ArrowLeft'].includes(e.key) && stepIdx > 0) s.activePart = `step-${stepIdx - 1}`;
            if (['ArrowDown', 'ArrowRight', 'Tab'].includes(e.key) && stepIdx < s.steps.length - 1) s.activePart = `step-${stepIdx + 1}`;
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.activePart === '') return;
    
    let val = '';
    if (s.phase === 1) val = s[s.activePart] || '';
    else if (s.phase === 2) {
        let stepIdx = parseInt(s.activePart.split('-')[1], 10);
        val = s.steps[stepIdx] || '';
    }

    if (e.key === 'Dead') {
        e.preventDefault();
        if (val.length < 50) val += '^';
    } else if (e.key.length === 1 && /[a-zA-Z0-9+\-*/^(),.= ]/.test(e.key)) {
        e.preventDefault();
        if (val.length < 50) val += e.key;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else {
        return;
    }

    if (s.phase === 1) s[s.activePart] = val;
    else if (s.phase === 2) {
        let stepIdx = parseInt(s.activePart.split('-')[1], 10);
        s.steps[stepIdx] = val;
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderPolinomios8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 550px;">`;

    if (s.phase === 3) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:5px;">Simplificação Concluída!</div>`;
    else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Operações com Polinômios</div>`;

    if (s.phase === 1) {
        html += `<div style="display: flex; align-items: center; gap: 10px; width: 100%; justify-content: center; margin-top: 15px;">`;
        
        let actP1 = s.activePart === 'p1';
        html += `<div style="font-size: 35px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
        html += `<div onclick="clickPolinomios8AnoPart('p1', event)" style="display: flex; align-items: center; justify-content: center; min-width: 150px; height: 50px; border-radius: 6px; border: 2px solid ${actP1 ? '#4F46E5' : '#D1D5DB'}; background: ${actP1 ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 24px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px;">${s.p1 === '' ? '&nbsp;' : s.p1}</div>`;
        html += `<div style="font-size: 35px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;

        html += `<div onclick="clickPolinomios8AnoPart('op', event)" style="display: flex; justify-content: center; align-items: center; width: 45px; height: 45px; border-radius: 8px; border: 2px solid #4F46E5; background: rgba(79, 70, 229, 0.1); font-size: 28px; font-weight: bold; color: #4F46E5; cursor: pointer; transition: all 0.2s; user-select: none; margin: 0 5px;">${s.op}</div>`;
        
        let actP2 = s.activePart === 'p2';
        html += `<div style="font-size: 35px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">(</div>`;
        html += `<div onclick="clickPolinomios8AnoPart('p2', event)" style="display: flex; align-items: center; justify-content: center; min-width: 150px; height: 50px; border-radius: 6px; border: 2px solid ${actP2 ? '#4F46E5' : '#D1D5DB'}; background: ${actP2 ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 24px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px;">${s.p2 === '' ? '&nbsp;' : s.p2}</div>`;
        html += `<div style="font-size: 35px; font-weight: 300; color: var(--pencil-color); padding-bottom: 5px;">)</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; width: 100%; text-align: center;">(Insira os polinômios, clique no operador para o alterar e prima Enter)</div>`;
    } else {
        // Expressão Base
        html += `<div style="display: flex; flex-direction: column; width: 100%; border-bottom: 2px dashed #E5E7EB; padding-bottom: 15px; margin-bottom: 10px; align-items: center;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">(${s.p1}) <span style="color: #4F46E5;">${s.op}</span> (${s.p2})</div>`;
        html += `</div>`;

        // Passos de Resolução
        for (let i = 0; i < s.steps.length; i++) {
            let actStep = s.activePart === `step-${i}` && s.phase === 2;
            let isLast = i === s.steps.length - 1;
            
            let isCorrect = null;
            if (s.phase === 3) isCorrect = true;
            else if (s.steps[i] !== '') isCorrect = checkPolinomioEquivalence8Ano(s.baseExpr, s.steps[i]);

            let colStep = (s.phase === 3 && isLast) ? '#10B981' : (isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444'));
            let borderStep = actStep ? '#4F46E5' : (s.phase === 3 || (isCorrect && !isLast) ? 'transparent' : '#D1D5DB');
            let bgStep = actStep ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
            
            if (s.phase === 3 && isLast) { borderStep = 'transparent'; bgStep = 'rgba(16, 185, 129, 0.1)'; }
            if (s.steps[i] === '' && !actStep && s.phase === 3) continue;

            html += `<div style="display: flex; align-items: center; gap: 10px; width: 100%; margin-bottom: 5px;">`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">=</div>`;
            html += `<div onclick="clickPolinomios8AnoPart('step-${i}', event)" style="display: flex; align-items: center; flex: 1; min-height: 45px; border-radius: 6px; border: 2px solid ${borderStep}; background: ${bgStep}; font-size: 24px; font-weight: bold; color: ${colStep}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">${s.steps[i] === '' ? '&nbsp;' : s.steps[i]}</div>`;
            html += `</div>`;
        }

        if (s.phase === 2) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align: center;">(Remova os parênteses, efetue as operações e junte termos semelhantes. Enter adiciona um passo. Enter vazio finaliza)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:13px; font-weight:bold; color:#10B981; margin-top:15px; text-align: center;">Polinómio simplificado e carimbado no quadro!</div>`;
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
// EQUAÇÃO DO 1º GRAU - RESOLUÇÃO PASSO A PASSO (8º ANO)
// =========================================
window.clickEq1Grau8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'eq1grau-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function evalAlgebraic8AnoEq(expr, varsStr) {
    try {
        let cleanExpr = expr.toLowerCase().replace(/ /g, '');
        if (varsStr) {
            let vars = varsStr.split(';').map(v => v.trim()).filter(v => v.includes('='));
            vars.forEach(v => {
                let [letter, val] = v.split('=');
                letter = letter.trim().toLowerCase();
                val = val.trim();
                let regexNumLet = new RegExp(`(\\d)(${letter})`, 'gi');
                cleanExpr = cleanExpr.replace(regexNumLet, `$1*${letter}`);
                let regexLet = new RegExp(`${letter}`, 'g');
                cleanExpr = cleanExpr.replace(regexLet, `(${val})`);
            });
        }
        cleanExpr = cleanExpr.replace(/(\d)(\()/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/(\))(\d)/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/(\))(\()/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/\^/g, '**'); 
        cleanExpr = cleanExpr.replace(/,/g, '.');   
        let res = new Function('return ' + cleanExpr)();
        if (typeof res === 'number' && !isNaN(res)) return Math.round(res * 1000000) / 1000000; 
        return null;
    } catch (e) { return null; }
}

function getLinearRoot8Ano(eqStr, varName) {
    try {
        let parts = eqStr.split('=');
        if (parts.length !== 2) return null;
        let left = parts[0];
        let right = parts[1];
        
        let f0_L = evalAlgebraic8AnoEq(left, `${varName}=0`);
        let f0_R = evalAlgebraic8AnoEq(right, `${varName}=0`);
        let f1_L = evalAlgebraic8AnoEq(left, `${varName}=1`);
        let f1_R = evalAlgebraic8AnoEq(right, `${varName}=1`);

        if (f0_L === null || f0_R === null || f1_L === null || f1_R === null) return null;

        let f0 = f0_L - f0_R;
        let f1 = f1_L - f1_R;
        let m = f1 - f0;

        if (m === 0) {
            if (f0 === 0) return 'identity'; 
            else return 'impossible'; 
        }
        
        return Math.round((-f0 / m) * 10000) / 10000;
    } catch(e) { return null; }
}

function handleEq1Grau8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseEq.includes('=')) {
            let match = s.baseEq.match(/[a-zA-Z]/);
            s.varName = match ? match[0].toLowerCase() : 'x';
            
            let root = getLinearRoot8Ano(s.baseEq, s.varName);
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
                let stepRoot = getLinearRoot8Ano(stepEq, s.varName);
                
                if (stepRoot !== null && typeof stepRoot === 'number' && Math.abs(stepRoot - s.expectedRoot) < 0.0001) {
                    
                    let cleanStep = stepEq.replace(/\s/g, '').toLowerCase();
                    let expRootStr = s.expectedRoot.toString().replace('.', ',');
                    let expectedFinalStr1 = `${s.varName}=${expRootStr}`;
                    let expectedFinalStr2 = `${expRootStr}=${s.varName}`;
                    
                    if (cleanStep === expectedFinalStr1 || cleanStep === expectedFinalStr2) {
                        s.phase = 3;
                        setTimeout(() => finalizeCalc(), 100);
                    } else {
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
        if (val.length < 40) val += e.key;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    if (s.phase === 1) s.baseEq = val;
    else s.steps[parseInt(s.activePart.split('-')[1], 10)] = val;

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderEq1Grau8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 440px;">`;

    html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Equação do 1º Grau</div>`;

    if (s.phase === 1) {
        html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Digite a Equação:</div>`;
        
        let actEq = s.activePart === 'baseEq';
        html += `<div onclick="clickEq1Grau8AnoPart('baseEq', event)" style="min-height: 45px; border-radius: 6px; border: 2px solid ${actEq ? '#4F46E5' : '#D1D5DB'}; background: ${actEq ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px; display: flex; align-items: center; justify-content: center;">${s.baseEq === '' ? '&nbsp;' : s.baseEq}</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px; text-align: center;">(Ex: 2(x - 3) = 4x + 8. Pressione Enter para começar a resolver)</div>`;
    } else {
        if (s.phase === 3) {
            html += `<div style="font-weight:600; color:#10B981; font-size:20px;">Resolução Concluída!</div>`;
        }

        html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); margin-bottom: 10px; margin-top: 5px; text-align: center; width: 100%; border-bottom: 2px dashed #E5E7EB; padding-bottom: 10px;">${s.baseEq}</div>`;
        
        for (let i = 0; i < s.steps.length; i++) {
            let actStep = s.activePart === `step-${i}` && s.phase === 2;
            let stepVal = s.steps[i];
            let isCorrect = null;
            
            if (stepVal.includes('=')) {
                let stepRoot = getLinearRoot8Ano(stepVal, s.varName);
                if (stepRoot !== null && typeof stepRoot === 'number') {
                    isCorrect = Math.abs(stepRoot - s.expectedRoot) < 0.0001;
                } else {
                    isCorrect = false;
                }
            }
            
            if (s.phase === 3) isCorrect = true;

            let colStep = (s.phase === 3 && i === s.steps.length - 1) ? '#10B981' : (isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444'));
            let borderStep = actStep ? '#4F46E5' : (s.phase === 3 || (isCorrect && i !== s.steps.length - 1) ? 'transparent' : '#D1D5DB');
            let bgStep = actStep ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
            
            if (s.phase === 3 && i === s.steps.length - 1) {
                borderStep = '#10B981';
                bgStep = 'rgba(16, 185, 129, 0.1)';
            }

            if (s.steps[i] === '' && !actStep && s.phase === 3) continue;

            html += `<div style="display: flex; align-items: center; justify-content: center; width: 100%; margin-bottom: 5px;">`;
            html += `<div style="font-size: 20px; color: #9CA3AF; margin-right: 10px;">&rarr;</div>`;
            html += `<div onclick="clickEq1Grau8AnoPart('step-${i}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 200px; min-height: 40px; border-radius: 6px; border: 2px solid ${borderStep}; background: ${bgStep}; font-size: 24px; font-weight: bold; color: ${colStep}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">${stepVal === '' ? '&nbsp;' : stepVal}</div>`;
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
// EQUAÇÃO FRACIONÁRIA (8º ANO)
// =========================================
window.clickEqFrac8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'eq-frac-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function evalEqFrac8Ano(expr, varsStr) {
    try {
        let cleanExpr = expr.toLowerCase().replace(/ /g, '');
        if (varsStr) {
            let vars = varsStr.split(';').map(v => v.trim()).filter(v => v.includes('='));
            vars.forEach(v => {
                let [letter, val] = v.split('=');
                letter = letter.trim().toLowerCase();
                val = val.trim();
                let regexNumLet = new RegExp(`(\\d)(${letter})`, 'gi');
                cleanExpr = cleanExpr.replace(regexNumLet, `$1*${letter}`);
                let regexLet = new RegExp(`${letter}`, 'g');
                cleanExpr = cleanExpr.replace(regexLet, `(${val})`);
            });
        }
        cleanExpr = cleanExpr.replace(/(\d)(\()/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/(\))(\d)/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/(\))(\()/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/\^/g, '**'); 
        cleanExpr = cleanExpr.replace(/,/g, '.');   
        let res = new Function('return ' + cleanExpr)();
        if (typeof res === 'number' && !isNaN(res) && isFinite(res)) return Math.round(res * 1000000) / 1000000; 
        return null; // Se houver divisão por zero (Infinity), devolve null
    } catch (e) { return null; }
}

function findCE8Ano(eq, varName) {
    let ce = [];
    let parts = eq.split('=');
    if (parts.length !== 2) return ce;
    for(let i = -20; i <= 20; i++) {
        let l = evalEqFrac8Ano(parts[0], `${varName}=${i}`);
        let r = evalEqFrac8Ano(parts[1], `${varName}=${i}`);
        if (l === null || r === null) {
            ce.push(i); // Encontrou restrição (divisão por zero)
        }
    }
    return ce;
}

function findRootEqFrac8Ano(eq, varName, ceArray) {
    let parts = eq.split('=');
    if (parts.length !== 2) return [];
    let roots = [];
    for(let i = -1000; i <= 1000; i++) {
        let x = i / 10; 
        if (ceArray.includes(x)) continue;
        let l = evalEqFrac8Ano(parts[0], `${varName}=${x}`);
        let r = evalEqFrac8Ano(parts[1], `${varName}=${x}`);
        if (l !== null && r !== null && Math.abs(l - r) < 0.0001) {
            roots.push(x);
        }
    }
    return roots;
}

function handleEqFrac8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseEq.includes('=')) {
            let match = s.baseEq.match(/[a-zA-Z]/);
            s.varName = match ? match[0].toLowerCase() : 'x';
            
            s.ceValues = findCE8Ano(s.baseEq, s.varName);
            s.roots = findRootEqFrac8Ano(s.baseEq, s.varName, s.ceValues);
            
            s.phase = 2;
            s.activePart = 'ceInput';
        }
        else if (s.phase === 2) {
            if (s.activePart === 'ceInput') {
                let userCE = s.ceInput.split(';').map(n => parseFloat(n.replace(',', '.'))).filter(n => !isNaN(n)).sort((a,b)=>a-b);
                let expCE = [...s.ceValues].sort((a,b)=>a-b);
                
                let ceMatch = userCE.length === expCE.length && userCE.every((v, i) => v === expCE[i]);
                if (s.ceValues.length === 0 && (s.ceInput.trim() === '' || s.ceInput.trim().toLowerCase() === 'nenhuma')) ceMatch = true;

                if (ceMatch) {
                    s.phase = 3;
                    s.activePart = 'step-0';
                }
            } else if (s.activePart.startsWith('ceStep-')) {
                let stepIdx = parseInt(s.activePart.split('-')[1], 10);
                if (s.ceSteps[stepIdx].trim() === '') {
                    s.ceSteps.pop();
                    s.activePart = 'ceInput';
                } else if (stepIdx === s.ceSteps.length - 1) {
                    s.ceSteps.push('');
                    s.activePart = `ceStep-${stepIdx + 1}`;
                }
            }
        }
        else if (s.phase === 3) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            let stepEq = s.steps[stepIdx];
            
            if (stepEq.includes('=')) {
                let isValidStep = false;
                if (s.roots.length > 0) {
                    isValidStep = true;
                    for (let r of s.roots) {
                        let parts = stepEq.split('=');
                        let l = evalEqFrac8Ano(parts[0], `${s.varName}=${r}`);
                        let r_val = evalEqFrac8Ano(parts[1], `${s.varName}=${r}`);
                        if (l === null || r_val === null || Math.abs(l - r_val) > 0.001) {
                            isValidStep = false;
                        }
                    }
                } else {
                    // Equação impossível, vamos testar se o passo também o é
                    isValidStep = true;
                    let parts = stepEq.split('=');
                    let l_test = evalEqFrac8Ano(parts[0], `${s.varName}=1`); 
                    let r_test = evalEqFrac8Ano(parts[1], `${s.varName}=1`);
                    if (l_test !== null && r_test !== null && Math.abs(l_test - r_test) < 0.001) isValidStep = false;
                }

                if (isValidStep) {
                    let cleanStep = stepEq.replace(/\s/g, '').toLowerCase();
                    let isFinalForm = false;
                    if (s.roots.length === 1) {
                        let expRootStr = s.roots[0].toString().replace('.', ',');
                        isFinalForm = (cleanStep === `${s.varName}=${expRootStr}` || cleanStep === `${expRootStr}=${s.varName}`);
                    } else if (s.roots.length === 0 && s.ceValues.length > 0) {
                        let expCEStr = s.ceValues[0].toString().replace('.', ',');
                        isFinalForm = (cleanStep === `${s.varName}=${expCEStr}` || cleanStep === `${expCEStr}=${s.varName}`);
                    }

                    if (isFinalForm) {
                        s.phase = 4;
                        s.activePart = 'solSetAns';
                    } else {
                        if (stepIdx === s.steps.length - 1) {
                            s.steps.push('');
                            s.activePart = `step-${stepIdx + 1}`;
                        }
                    }
                }
            }
        }
        else if (s.phase === 4) {
            let parsedAns = s.solSetAns.split(';').map(n => parseFloat(n.replace(',','.').trim())).filter(n => !isNaN(n)).sort((a,b)=>a-b);
            let sortedRoots = [...s.roots].sort((a,b)=>a-b);
            let isCorrect = parsedAns.length === sortedRoots.length && parsedAns.every((val, index) => val === sortedRoots[index]);
            
            if (s.roots.length === 0 && (s.solSetAns === '' || s.solSetAns.toLowerCase() === 'vazio')) isCorrect = true;

            if (isCorrect) {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 2) {
            let parts = [];
            s.ceSteps.forEach((_, i) => parts.push(`ceStep-${i}`));
            parts.push('ceInput');
            let idx = parts.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowDown'].includes(e.key)) s.activePart = parts[(idx + 1) % parts.length];
            else s.activePart = parts[(idx - 1 + parts.length) % parts.length];
        } else if (s.phase === 3) {
            let stepIdx = parseInt(s.activePart.split('-')[1], 10);
            if (e.key === 'ArrowUp' && stepIdx > 0) s.activePart = `step-${stepIdx - 1}`;
            if ((e.key === 'ArrowDown' || e.key === 'Tab') && stepIdx < s.steps.length - 1) s.activePart = `step-${stepIdx + 1}`;
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    let val = '';
    if (s.phase === 1) val = s.baseEq;
    else if (s.phase === 2) {
        if (s.activePart === 'ceInput') val = s.ceInput;
        else val = s.ceSteps[parseInt(s.activePart.split('-')[1], 10)];
    }
    else if (s.phase === 3) val = s.steps[parseInt(s.activePart.split('-')[1], 10)];
    else if (s.phase === 4) val = s.solSetAns;

    if (s.activePart === 'ceInput' || s.phase === 4) {
        if (e.key.length === 1 && /[a-zA-Z0-9.,;\- ]/.test(e.key)) {
            e.preventDefault();
            if (val.length < 30) val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); val = val.slice(0, -1);
        } else return;
    } else {
        // Agora permite usar !=, < e > para as restrições
        if (e.key.length === 1 && /[a-zA-Z0-9+\-*/().,=!<> ]/.test(e.key)) {
            e.preventDefault();
            if (val.length < 40) val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); val = val.slice(0, -1);
        } else return;
    }

    if (s.phase === 1) s.baseEq = val;
    else if (s.phase === 2) {
        if (s.activePart === 'ceInput') s.ceInput = val;
        else s.ceSteps[parseInt(s.activePart.split('-')[1], 10)] = val;
    }
    else if (s.phase === 3) s.steps[parseInt(s.activePart.split('-')[1], 10)] = val;
    else if (s.phase === 4) s.solSetAns = val;

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function formatFractionalEquation8Ano(str) {
    if (!str) return '';
    // Expressão regular para detetar a/b ou (a+b)/(c+d) e montar HTML vertical
    const fractionRegex = /(?:([a-zA-Z0-9^]+)|\(([^)]+)\))\s*\/\s*(?:([a-zA-Z0-9^]+)|\(([^)]+)\))/g;
    return str.replace(fractionRegex, function(match, numStr, numPar, denStr, denPar) {
        let top = numStr || numPar;
        let bot = denStr || denPar;
        return `<div style="display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin: 0 4px; line-height: 1.1; font-size: 0.9em;">
            <div style="padding: 0 2px;">${top}</div>
            <div style="width:100%; height:3px; background-color:currentColor; margin: 2px 0; border-radius:2px;"></div>
            <div style="padding: 0 2px;">${bot}</div>
        </div>`;
    });
}

function renderEqFrac8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 15px; outline: none; min-width: 460px;">`;

    const getBox = (part, val, isCorrect, minW, hint) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 5) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center; position:relative;">
            ${hint && (active || s.phase === 1) ? `<div style="position:absolute; top:-18px; font-size:11px; color:#9CA3AF; font-weight: 600; white-space:nowrap;">${hint}</div>` : ''}
            <div onclick="clickEqFrac8AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 40px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 22px; font-weight: bold; color: ${col}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 5) html += `<div style="font-weight:600; color:#10B981; font-size:20px; margin-bottom:5px;">Equação Fracionária Resolvida!</div>`;
    else html += `<div style="font-weight:600; color:#4F46E5; font-size:20px; margin-bottom:5px;">Equação Fracionária</div>`;

    if (s.phase === 1) {
        html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Digite a Equação:</div>`;
        
        let actEq = s.activePart === 'baseEq';
        let baseContent = s.baseEq === '' ? '&nbsp;' : formatFractionalEquation8Ano(s.baseEq);
        html += `<div onclick="clickEqFrac8AnoPart('baseEq', event)" style="min-height: 45px; border-radius: 6px; border: 2px solid ${actEq ? '#4F46E5' : '#D1D5DB'}; background: ${actEq ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 26px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px; display: flex; align-items: center; justify-content: center;">${baseContent}</div>`;
        
        html += `</div>`;
        html += `<div style="font-size:13px; color:#6B7280; margin-top:10px; text-align: center;">(Use '/' para frações. Ex: 2/x + 3 = 5/(x-1). Pressione Enter)</div>`;
    } else {
        html += `<div style="display: flex; justify-content: space-between; align-items: center; width: 100%; border-bottom: 2px dashed #E5E7EB; padding-bottom: 10px; margin-bottom: 10px;">`;
        html += `<div style="display:flex; align-items:center; font-size: 26px; font-weight: bold; color: var(--pencil-color);">${formatFractionalEquation8Ano(s.baseEq)}</div>`;
        
        html += `</div>`;

        if (s.phase >= 2) {
            html += `<div style="display: flex; flex-direction: column; width: 100%; border: 2px solid ${s.phase === 2 ? '#4F46E5' : '#E5E7EB'}; background: ${s.phase === 2 ? 'rgba(79, 70, 229, 0.05)' : 'transparent'}; border-radius: 8px; padding: 10px; margin-bottom: 10px;">`;
            html += `<div style="font-size: 14px; font-weight: 600; color: #4B5563; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">1. Condição de Existência (C.E.)</div>`;
            
            for (let i = 0; i < s.ceSteps.length; i++) {
                let actStep = s.activePart === `ceStep-${i}` && s.phase === 2;
                let stepVal = s.ceSteps[i];
                let borderStep = actStep ? '#4F46E5' : (s.phase > 2 ? 'transparent' : '#D1D5DB');
                let bgStep = actStep ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
                
                if (s.ceSteps[i] === '' && !actStep && s.phase > 2) continue;

                html += `<div style="display: flex; align-items: center; justify-content: center; width: 100%; margin-bottom: 5px;">`;
                html += `<div style="font-size: 18px; color: #9CA3AF; margin-right: 10px;">&rarr;</div>`;
                html += `<div onclick="clickEqFrac8AnoPart('ceStep-${i}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 200px; min-height: 40px; border-radius: 6px; border: 2px solid ${borderStep}; background: ${bgStep}; font-size: 20px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px; transition: all 0.2s;">${stepVal === '' ? '&nbsp;' : stepVal}</div>`;
                html += `</div>`;
            }

            let userCE = s.ceInput.split(';').map(n => parseFloat(n.replace(',', '.'))).filter(n => !isNaN(n)).sort((a,b)=>a-b);
            let expCE = [...s.ceValues].sort((a,b)=>a-b);
            let ceMatch = s.ceInput !== '' ? (userCE.length === expCE.length && userCE.every((v, i) => v === expCE[i])) : null;
            if (s.ceValues.length === 0 && (s.ceInput.trim() === '' || s.ceInput.trim().toLowerCase() === 'nenhuma')) ceMatch = true;
            if (s.phase >= 3) ceMatch = true;

            html += `<div style="display: flex; align-items: center; gap: 8px; justify-content: center; margin-top: 5px;">`;
            html += `<div style="font-size: 16px; font-weight: 600; color: #EF4444;">C.E. (${s.varName} &ne;):</div>`;
            html += getBox('ceInput', s.ceInput, ceMatch, '60px');
            html += `</div>`;
            html += `</div>`;
        }

        if (s.phase >= 3) {
            for (let i = 0; i < s.steps.length; i++) {
                let actStep = s.activePart === `step-${i}` && s.phase === 3;
                let stepVal = s.steps[i];
                let isCorrect = null;
                
                if (stepVal.includes('=')) {
                    let stepRoots = findRootEqFrac8Ano(stepVal, s.varName, []); 
                    let isValidStep = false;
                    if (s.roots.length > 0) {
                        isValidStep = true;
                        for (let r of s.roots) {
                            let parts = stepVal.split('=');
                            let l = evalEqFrac8Ano(parts[0], `${s.varName}=${r}`);
                            let r_val = evalEqFrac8Ano(parts[1], `${s.varName}=${r}`);
                            if (l === null || r_val === null || Math.abs(l - r_val) > 0.001) isValidStep = false;
                        }
                    } else {
                        isValidStep = true;
                        let parts = stepVal.split('=');
                        let l_test = evalEqFrac8Ano(parts[0], `${s.varName}=1`); 
                        let r_test = evalEqFrac8Ano(parts[1], `${s.varName}=1`);
                        if (l_test !== null && r_test !== null && Math.abs(l_test - r_test) < 0.001) isValidStep = false;
                    }
                    isCorrect = isValidStep;
                }
                
                if (s.phase >= 4) isCorrect = true;

                let colStep = (s.phase >= 4 && i === s.steps.length - 1) ? '#10B981' : (isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444'));
                let borderStep = actStep ? '#4F46E5' : (s.phase >= 4 || (isCorrect && i !== s.steps.length - 1) ? 'transparent' : '#D1D5DB');
                let bgStep = actStep ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
                
                if (s.phase >= 4 && i === s.steps.length - 1) {
                    borderStep = 'transparent';
                    bgStep = 'rgba(16, 185, 129, 0.05)';
                }

                if (s.steps[i] === '' && !actStep && s.phase >= 4) continue;

                let stepContent = stepVal === '' ? '&nbsp;' : formatFractionalEquation8Ano(stepVal);

                html += `<div style="display: flex; align-items: center; justify-content: center; width: 100%; margin-bottom: 5px;">`;
                html += `<div style="font-size: 20px; color: #9CA3AF; margin-right: 10px;">&rarr;</div>`;
                html += `<div onclick="clickEqFrac8AnoPart('step-${i}', event)" style="display: flex; justify-content: center; align-items: center; min-width: 200px; min-height: 40px; border-radius: 6px; border: 2px solid ${borderStep}; background: ${bgStep}; font-size: 24px; font-weight: bold; color: ${colStep}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">${stepContent}</div>`;
                html += `</div>`;
            }
        }

        if (s.phase >= 4) {
            html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 10px 0;"></div>`;
            html += `<div style="display:flex; align-items:center; gap:10px;">`;
            html += `<div style="font-size:24px; font-weight:bold; color:var(--pencil-color);">S = {</div>`;
            
            let parsedAns = s.solSetAns.split(';').map(n => parseFloat(n.replace(',','.').trim())).filter(n=>!isNaN(n)).sort((a,b)=>a-b);
            let sortedRoots = [...s.roots].sort((a,b)=>a-b);
            let isSolCorr = s.solSetAns !== '' ? (parsedAns.length === sortedRoots.length && parsedAns.every((v, idx) => v === sortedRoots[idx])) : null;
            if (s.roots.length === 0 && (s.solSetAns === '' || s.solSetAns.toLowerCase() === 'vazio')) isSolCorr = true;
            if (s.phase === 5) isSolCorr = true;

            html += getBox('solSetAns', s.solSetAns, isSolCorr, '80px', 'Solução');
            html += `<div style="font-size:24px; font-weight:bold; color:var(--pencil-color);">}</div>`;
            
            if (s.roots.length === 0) {
                html += `<div style="font-size:12px; color:#EF4444; font-weight:bold; margin-left: 10px;">A raiz encontrada coincide com a C.E.!</div>`;
            }
            
            html += `</div>`;
        }

        if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Determine os valores que anulam os denominadores. Enter para validar)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Multiplique tudo pelo MMC para eliminar os denominadores e resolva. Enter valida a linha)</div>`;
        } else if (s.phase === 4) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:15px; text-align: center;">(Indique o Conjunto Solução (S), verificando a C.E. Enter para carimbar)</div>`;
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
// EQUAÇÃO DO 1º GRAU COM 2 INCÓGNITAS (8º ANO)
// =========================================
window.clickEq2Incog8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'eq2-incog-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function evalSideEq2Incog8Ano(expr, var1, val1, var2, val2) {
    try {
        let cleanExpr = expr.toLowerCase().replace(/ /g, '');
        
        let regexNumLet1 = new RegExp(`(\\d)(${var1})`, 'gi');
        cleanExpr = cleanExpr.replace(regexNumLet1, `$1*${var1}`);
        let regexNumLet2 = new RegExp(`(\\d)(${var2})`, 'gi');
        cleanExpr = cleanExpr.replace(regexNumLet2, `$1*${var2}`);
        
        let regexLet1 = new RegExp(`${var1}`, 'g');
        cleanExpr = cleanExpr.replace(regexLet1, `(${val1})`);
        let regexLet2 = new RegExp(`${var2}`, 'g');
        cleanExpr = cleanExpr.replace(regexLet2, `(${val2})`);
        
        cleanExpr = cleanExpr.replace(/(\d)(\()/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/(\))(\d)/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/(\))(\()/g, '$1*$2');
        cleanExpr = cleanExpr.replace(/,/g, '.');   

        let res = new Function('return ' + cleanExpr)();
        if (typeof res === 'number' && !isNaN(res) && isFinite(res)) return Math.round(res * 10000) / 10000; 
        return null;
    } catch (e) { return null; }
}

function handleEq2Incog8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.phase === 1 && s.baseEq.includes('=')) {
            // Extrai as letras únicas da equação
            let letters = s.baseEq.match(/[a-zA-Z]/g);
            if (letters) {
                let uniqueVars = [...new Set(letters.map(l => l.toLowerCase()))];
                if (uniqueVars.length === 2) {
                    s.vars = uniqueVars.sort(); // Ex: ['x', 'y']
                    s.errorMsg = '';
                    s.phase = 2;
                    s.activePart = 'p-0-v1';
                } else {
                    s.errorMsg = 'A equação deve conter exatamente DUAS letras diferentes (ex: x e y).';
                }
            } else {
                s.errorMsg = 'A equação deve conter letras.';
            }
        } 
        else if (s.phase === 2) {
            // Verifica os pares
            let [leftSide, rightSide] = s.baseEq.split('=');
            let allCorrect = true;
            
            for (let i = 0; i < s.pairs.length; i++) {
                let pair = s.pairs[i];
                if (pair.v1 !== '' && pair.v2 !== '' && pair.v1 !== '-' && pair.v2 !== '-') {
                    let num1 = parseFloat(pair.v1.replace(',', '.'));
                    let num2 = parseFloat(pair.v2.replace(',', '.'));
                    
                    let lVal = evalSideEq2Incog8Ano(leftSide, s.vars[0], num1, s.vars[1], num2);
                    let rVal = evalSideEq2Incog8Ano(rightSide, s.vars[0], num1, s.vars[1], num2);
                    
                    if (lVal !== null && rVal !== null && Math.abs(lVal - rVal) < 0.0001) {
                        pair.correct = true;
                    } else {
                        pair.correct = false;
                        allCorrect = false;
                    }
                } else {
                    allCorrect = false;
                }
            }

            if (allCorrect) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            } else {
                // Tenta avançar o foco se apenas validou uma linha isolada
                let parts = s.activePart.split('-');
                if (parts[0] === 'p') {
                    let idx = parseInt(parts[1], 10);
                    if (s.pairs[idx].correct && idx < 2) {
                        s.activePart = `p-${idx + 1}-v1`;
                    }
                }
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 2) {
            let fields = [];
            for (let i = 0; i < 3; i++) { fields.push(`p-${i}-v1`, `p-${i}-v2`); }
            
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
    
    let val = '';
    if (s.phase === 1) val = s.baseEq;
    else if (s.phase === 2) {
        let p = s.activePart.split('-'); // p-0-v1
        val = s.pairs[parseInt(p[1], 10)][p[2]];
    }

    if (s.phase === 1) {
        if (e.key.length === 1 && /[a-zA-Z0-9+\-*/().,= ]/.test(e.key)) {
            e.preventDefault(); if (val.length < 35) val += e.key;
            s.errorMsg = '';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); val = val.slice(0, -1);
            s.errorMsg = '';
        } else return;
        s.baseEq = val;
    } else if (s.phase === 2) {
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault(); if (val.length < 5) val += e.key;
        } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
            e.preventDefault(); 
            if (val === '' || val === '-') val += '0,';
            else val += ',';
        } else if (e.key === '-' && val === '') {
            e.preventDefault(); val = '-';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); val = val.slice(0, -1);
        } else return;
        
        let p = s.activePart.split('-');
        s.pairs[parseInt(p[1], 10)][p[2]] = val;
        s.pairs[parseInt(p[1], 10)].correct = null; // Reset cor ao editar
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderEq2Incog8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 10px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 480px;">`;

    const getBox = (part, val, isCorrect, minW, hint) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '#4F46E5' : (isCorrect === null ? '#D1D5DB' : (isCorrect ? '#10B981' : '#EF4444'));
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 3) border = 'transparent';
        
        return `<div style="display:flex; flex-direction:column; align-items:center; position:relative;">
            ${hint && (active || s.phase === 1) ? `<div style="position:absolute; top:-20px; font-size:12px; color:#6B7280; font-weight: 600; white-space:nowrap;">${hint}</div>` : ''}
            <div onclick="clickEq2Incog8AnoPart('${part}', event)" style="display: flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 42px; border-radius: 6px; border: 2px solid ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; padding: 0 10px; transition: all 0.2s;">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 3) html += `<div style="font-weight:600; color:#10B981; font-size:22px; margin-bottom:5px;">Soluções Encontradas!</div>`;
    else html += `<div style="font-weight:600; color:#4F46E5; font-size:22px; margin-bottom:5px;">Equação com 2 Incógnitas</div>`;

    if (s.phase === 1) {
        html += `<div style="display: flex; flex-direction: column; gap: 10px; width: 100%; margin-top: 10px;">`;
        html += `<div style="font-size: 15px; font-weight: 500; color: #6B7280;">Digite uma equação com 2 letras (ex: x e y):</div>`;
        
        let actEq = s.activePart === 'baseEq';
        html += `<div onclick="clickEq2Incog8AnoPart('baseEq', event)" style="min-height: 50px; border-radius: 6px; border: 2px solid ${actEq ? '#4F46E5' : '#D1D5DB'}; background: ${actEq ? 'rgba(79, 70, 229, 0.1)' : 'transparent'}; font-size: 28px; font-weight: bold; color: var(--pencil-color); cursor: pointer; padding: 0 10px; display: flex; align-items: center; justify-content: center;">${s.baseEq === '' ? '&nbsp;' : s.baseEq}</div>`;
        
        if (s.errorMsg !== '') {
            html += `<div style="font-size:13px; font-weight:600; color:#EF4444; text-align:center;">${s.errorMsg}</div>`;
        } else {
            html += `<div style="font-size:13px; color:#6B7280; text-align: center;">(Ex: 2x + y = 10. Pressione Enter para testar pares)</div>`;
        }
        html += `</div>`;
    } else {
        html += `<div style="display: flex; flex-direction: column; width: 100%; border-bottom: 2px dashed #E5E7EB; padding-bottom: 15px; margin-bottom: 10px; align-items: center;">`;
        html += `<div style="font-size: 32px; font-weight: bold; color: var(--pencil-color);">${s.baseEq}</div>`;
        html += `</div>`;

        html += `<div style="display:flex; flex-direction:column; gap:15px; width:100%; align-items: center;">`;
        html += `<div style="font-size: 15px; font-weight: 600; color: #4B5563;">Encontre 3 pares ordenados ( ${s.vars[0]} , ${s.vars[1]} ) que sejam solução:</div>`;
        
        for (let i = 0; i < s.pairs.length; i++) {
            let pair = s.pairs[i];
            let isCorr = pair.correct;
            if (s.phase === 3) isCorr = true;

            html += `<div style="display:flex; align-items:center; gap:10px; background: rgba(0,0,0,0.02); padding: 15px; border-radius: 8px; border: 1px solid #F3F4F6;">`;
            
            // Etiqueta do Par
            html += `<div style="font-size:18px; font-weight:600; color:#9CA3AF; min-width: 60px;">Par ${i+1}:</div>`;
            
            // ( x , y )
            html += `<div style="font-size:32px; font-weight:300; color:var(--pencil-color); padding-bottom: 5px;">(</div>`;
            html += getBox(`p-${i}-v1`, pair.v1, isCorr, '60px', s.vars[0]);
            html += `<div style="font-size:28px; font-weight:bold; color:var(--pencil-color); padding-bottom: 5px;">,</div>`;
            html += getBox(`p-${i}-v2`, pair.v2, isCorr, '60px', s.vars[1]);
            html += `<div style="font-size:32px; font-weight:300; color:var(--pencil-color); padding-bottom: 5px;">)</div>`;
            
            // Ícone de validação
            if (isCorr === true) {
                html += `<div style="font-size: 24px; color: #10B981; margin-left: 10px;"><i class="fas fa-check-circle"></i></div>`;
            } else if (isCorr === false) {
                html += `<div style="font-size: 24px; color: #EF4444; margin-left: 10px;"><i class="fas fa-times-circle"></i></div>`;
            } else {
                html += `<div style="font-size: 24px; color: transparent; margin-left: 10px;"><i class="fas fa-circle"></i></div>`; // Spacer
            }
            
            html += `</div>`;
        }
        html += `</div>`;

        if (s.phase === 2) {
            html += `<div style="font-size:13px; color:#6B7280; margin-top:20px; text-align:center;">(Insira os valores. O sistema valida ao pressionar Enter)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:14px; font-weight:bold; color:#10B981; margin-top:20px; text-align:center;">As 3 soluções estão corretas e carimbadas no quadro!</div>`;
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
// SISTEMAS DE EQUAÇÕES (8º ANO) - REBOOT COMPLETO
// =========================================
window.clickSistemas8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'sistemas-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function parseQuadCoeffs8Ano(eqStr) {
    let parts = eqStr.split('=');
    if (parts.length !== 2) return null;
    let evalSide = (side, xVal, yVal) => {
        let clean = side.toLowerCase().replace(/\s/g, '');
        clean = clean.replace(/\^/g, '**');
        clean = clean.replace(/(\d)([a-zA-Z])/g, '$1*$2');
        clean = clean.replace(/([a-zA-Z])(\d)/g, '$1*$2');
        clean = clean.replace(/x/g, `(${xVal})`);
        clean = clean.replace(/y/g, `(${yVal})`);
        clean = clean.replace(/(\d)(\()/g, '$1*$2');
        clean = clean.replace(/(\))(\d)/g, '$1*$2');
        clean = clean.replace(/(\))(\()/g, '$1*$2');
        clean = clean.replace(/,/g, '.');
        try {
            let res = new Function('return ' + clean)();
            return (typeof res === 'number' && !isNaN(res) && isFinite(res)) ? res : 0;
        } catch(e) { return 0; }
    };
    let f = (x, y) => evalSide(parts[0], x, y) - evalSide(parts[1], x, y);
    let F = f(0, 0);
    let A = (f(1, 0) + f(-1, 0) - 2*F) / 2;
    let D = (f(1, 0) - f(-1, 0)) / 2;
    let B = (f(0, 1) + f(0, -1) - 2*F) / 2;
    let E = (f(0, 1) - f(0, -1)) / 2;
    let C = f(1, 1) - (A + B + D + E + F);
    return { 
        A: Math.round(A*1000)/1000, 
        B: Math.round(B*1000)/1000, 
        C: Math.round(C*1000)/1000, 
        D: Math.round(D*1000)/1000, 
        E: Math.round(E*1000)/1000, 
        F: Math.round(F*1000)/1000 
    };
}

function solveFullSystem8Ano(eq1Str, eq2Str) {
    let c1 = parseQuadCoeffs8Ano(eq1Str);
    let c2 = parseQuadCoeffs8Ano(eq2Str);
    if (!c1 || !c2) return null;

    let isLin1 = (c1.A === 0 && c1.B === 0 && c1.C === 0);
    let isLin2 = (c2.A === 0 && c2.B === 0 && c2.C === 0);

    let lin, other, linIdx;
    if (isLin2) { lin = c2; other = c1; linIdx = 2; }
    else if (isLin1) { lin = c1; other = c2; linIdx = 1; }
    else return null;

    let isoVar = 'x', otherVar = 'y', m = 0, k = 0;
    if (lin.D !== 0) {
        isoVar = 'x'; otherVar = 'y';
        m = -lin.E / lin.D;
        k = -lin.F / lin.D;
    } else if (lin.E !== 0) {
        isoVar = 'y'; otherVar = 'x';
        m = -lin.D / lin.E;
        k = -lin.F / lin.E;
    } else return null;

    let qa = 0, qb = 0, qc = 0;
    if (isoVar === 'x') {
        qa = other.A * (m**2) + other.B + other.C * m;
        qb = 2 * other.A * m * k + other.C * k + other.D * m + other.E;
        qc = other.A * (k**2) + other.D * k + other.F;
    } else {
        qa = other.B * (m**2) + other.A + other.C * m;
        qb = 2 * other.B * m * k + other.C * k + other.E * m + other.D;
        qc = other.B * (k**2) + other.E * k + other.F;
    }

    qa = Math.round(qa * 1000) / 1000;
    qb = Math.round(qb * 1000) / 1000;
    qc = Math.round(qc * 1000) / 1000;

    let gcd3 = (n1, n2, n3) => {
        let g2 = (a, b) => b === 0 ? a : g2(b, a % b);
        let a = Math.abs(Math.round(n1)), b = Math.abs(Math.round(n2)), c = Math.abs(Math.round(n3));
        return g2(g2(a, b), c);
    };

    let scale = 1;
    if (qa !== 0 && Number.isInteger(qa) && Number.isInteger(qb) && Number.isInteger(qc)) {
        let g = gcd3(qa, qb, qc);
        if (g > 1) {
            scale = g;
            if (qa < 0) scale = -scale;
        }
    }
    let simA = qa / scale, simB = qb / scale, simC = qc / scale;

    let isQuad = Math.abs(qa) > 0.0001;
    let r1 = 0, r2 = 0, delta = 0, x1 = 0, y1 = 0, x2 = 0, y2 = 0;

    if (isQuad) {
        delta = simB**2 - 4 * simA * simC;
        if (delta < 0) return null;
        let sqrtD = Math.sqrt(delta);
        r1 = (-simB + sqrtD) / (2 * simA);
        r2 = (-simB - sqrtD) / (2 * simA);
        r1 = Math.round(r1 * 1000) / 1000;
        r2 = Math.round(r2 * 1000) / 1000;

        if (isoVar === 'x') {
            x1 = Math.round((m * r1 + k) * 1000) / 1000; y1 = r1;
            x2 = Math.round((m * r2 + k) * 1000) / 1000; y2 = r2;
        } else {
            x1 = r1; y1 = Math.round((m * r1 + k) * 1000) / 1000;
            x2 = r2; y2 = Math.round((m * r2 + k) * 1000) / 1000;
        }
    } else {
        if (Math.abs(qb) < 0.0001) return null;
        r1 = -qc / qb;
        r1 = Math.round(r1 * 1000) / 1000;
        if (isoVar === 'x') {
            x1 = Math.round((m * r1 + k) * 1000) / 1000; y1 = r1;
        } else {
            x1 = r1; y1 = Math.round((m * r1 + k) * 1000) / 1000;
        }
    }

    let isoExprStr = '';
    if (m === 1) isoExprStr = `${otherVar} + ${k}`;
    else if (m === -1) isoExprStr = `${k} - ${otherVar}`;
    else isoExprStr = `${m}*${otherVar} + ${k}`;
    isoExprStr = isoExprStr.replace('+ -', '- ').replace('+ 0', '').replace('- 0', '');

    let reducedEqStr = '';
    if (isQuad) {
        let bSign = simB >= 0 ? `+ ${simB}` : `- ${Math.abs(simB)}`;
        let cSign = simC >= 0 ? `+ ${simC}` : `- ${Math.abs(simC)}`;
        let aStr = simA === 1 ? '' : (simA === -1 ? '-' : `${simA}`);
        reducedEqStr = `${aStr}${otherVar}² ${bSign}${otherVar} ${cSign} = 0`;
    } else {
        reducedEqStr = `${qb}${otherVar} + ${qc} = 0`;
    }

    return {
        isoVar, otherVar, m, k, isoExprStr,
        qa, qb, qc, simA, simB, simC, isQuad, delta,
        r1, r2, x1, y1, x2, y2, reducedEqStr
    };
}

function handleSistemas8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.eq1.includes('=') && s.eq2.includes('=')) {
            let res = solveFullSystem8Ano(s.eq1, s.eq2);
            if (res) {
                s.sys = res;
                s.phase = 2;
                s.activePart = 'substInput';
                s.steps = [''];
            }
        } 
        else if (s.phase === 2) {
            if (s.activePart === 'substInput') {
                s.activePart = 'step-0';
            } else if (s.activePart.startsWith('step-')) {
                let idx = parseInt(s.activePart.split('-')[1], 10);
                if (s.steps[idx].trim() === '') {
                    s.steps.pop();
                    s.phase = 3;
                    s.activePart = s.sys.isQuad ? 'coefA' : 'root1Val';
                } else if (idx === s.steps.length - 1) {
                    s.steps.push('');
                    s.activePart = `step-${idx + 1}`;
                }
            }
        }
        else if (s.phase === 3) {
            if (s.sys.isQuad) {
                let aOk = parseFloat(s.coefA) === s.sys.simA;
                let bOk = parseFloat(s.coefB) === s.sys.simB;
                let cOk = parseFloat(s.coefC) === s.sys.simC;
                let dOk = s.deltaVal === '' || parseFloat(s.deltaVal) === s.sys.delta;
                
                let r1Ok = (parseFloat(s.root1Val) === s.sys.r1 && parseFloat(s.root2Val) === s.sys.r2) ||
                           (parseFloat(s.root1Val) === s.sys.r2 && parseFloat(s.root2Val) === s.sys.r1);

                if (aOk && bOk && cOk && dOk && r1Ok) {
                    s.phase = 4;
                    s.activePart = 'pairedX1';
                }
            } else {
                let r1Ok = parseFloat(s.root1Val) === s.sys.r1;
                if (r1Ok) {
                    s.phase = 4;
                    s.activePart = 'pairedX1';
                }
            }
        }
        else if (s.phase === 4) {
            let px1 = parseFloat(s.pairedX1.replace(',', '.'));
            let x1Ok = Math.abs(px1 - s.sys.x1) < 0.001 || Math.abs(px1 - s.sys.x2) < 0.001;
            let x2Ok = true;
            if (s.sys.isQuad) {
                let px2 = parseFloat(s.pairedX2.replace(',', '.'));
                x2Ok = Math.abs(px2 - s.sys.x2) < 0.001 || Math.abs(px2 - s.sys.x1) < 0.001;
            }
            if (x1Ok && x2Ok) {
                s.phase = 5;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        else if (s.phase === 5) {
            finalizeCalc();
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.phase === 1) fields = ['eq1', 'eq2'];
        else if (s.phase === 2) {
            fields = ['substInput'];
            s.steps.forEach((_, i) => fields.push(`step-${i}`));
        } else if (s.phase === 3) {
            fields = s.sys.isQuad ? ['coefA', 'coefB', 'coefC', 'deltaVal', 'root1Val', 'root2Val'] : ['root1Val'];
        } else if (s.phase === 4) {
            fields = s.sys.isQuad ? ['pairedX1', 'pairedX2'] : ['pairedX1'];
        }

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
    let isStep = s.activePart.startsWith('step-');
    let val = isStep ? (s.steps[parseInt(s.activePart.split('-')[1], 10)] || '') : (s[s.activePart] || '');

    if (e.key === 'Dead') {
        e.preventDefault();
        val += '^';
    } else if (e.key.length === 1 && /[a-zA-Z0-9+\-*/^(),.=!<> ]/.test(e.key)) {
        e.preventDefault();
        if (val.length < 50) val += e.key;
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    if (isStep) s.steps[parseInt(s.activePart.split('-')[1], 10)] = val;
    else s[s.activePart] = val;
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderSistemas8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; min-width: 600px; max-width: 95vw;">`;

    const getBox = (part, val, isCorrect, minW, hint, css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
        if (s.phase === 5) border = '2px solid transparent'; 
        
        let labelHtml = hint ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${hint}</div>` : '';

        return `<div style="display:inline-flex; flex-direction:column; align-items:center; position:relative;">
            ${labelHtml}
            <div onclick="clickSistemas8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 38px; padding: 0 8px; border-bottom: ${border}; background: ${bg}; font-size: 22px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:22px; margin-bottom:5px;">Sistemas de Equações</div>`;
        html += `<div style="display: flex; flex-direction: column; gap: 15px; width: 100%; align-items: center; margin-top: 10px;">`;
        html += `<div style="font-size: 15px; font-weight: 500; color: #6B7280;">Monte o Sistema de Equações:</div>`;
        
        html += `<div style="display: flex; align-items: center; gap: 15px; justify-content: center;">`;
        html += `<div style="font-size: 120px; font-weight: 200; color: var(--pencil-color); line-height: 0.8; margin-top: -10px;">{</div>`;
        html += `<div style="display: flex; flex-direction: column; gap: 14px;">`;
        html += getBox('eq1', s.eq1, null, '260px', '1ª Equação (ex: x^2 + y^2 = 20)');
        html += getBox('eq2', s.eq2, null, '260px', '2ª Equação (ex: x + y = 6)');
        html += `</div>`;
        html += `</div>`;
        
        html += `<div style="font-size:13px; color:#6B7280; text-align: center; margin-top: 15px;">(Tab para alternar. Pressione Enter para iniciar a resolução)</div>`;
        html += `</div>`;
    } else {
        const sys = s.sys;

        // Container dos 3 Painéis Lado a Lado
        html += `<div style="display: flex; gap: 20px; width: 100%; justify-content: center; align-items: flex-start; flex-wrap: wrap;">`;

        // ========================================================
        // PAINEL [ 1 ]: SISTEMA, SUBSTITUIÇÃO E REDUÇÃO
        // ========================================================
        html += `<div style="display: flex; flex-direction: column; gap: 10px; border: 2px solid ${s.phase === 2 ? '#4F46E5' : '#E5E7EB'}; background: ${s.phase === 2 ? 'rgba(79, 70, 229, 0.02)' : 'white'}; border-radius: 10px; padding: 15px; min-width: 320px; max-width: 380px; box-shadow: 0 4px 6px rgba(0,0,0,0.03);">`;
        
        // Número 1 do Quadrante
        html += `<div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #F3F4F6; padding-bottom: 5px;">`;
        html += `<div style="font-size: 24px; font-weight: bold; color: #9CA3AF; border: 2px solid #E5E7EB; border-radius: 6px; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;">1</div>`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #4B5563; text-transform: uppercase;">Substituição e Redução</div>`;
        html += `</div>`;

        // O Sistema com Chave
        html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 5px;">`;
        html += `<div style="font-size: 70px; font-weight: 200; color: var(--pencil-color); line-height: 0.8; margin-top: -5px;">{</div>`;
        html += `<div style="display: flex; flex-direction: column; gap: 2px; font-size: 18px; font-weight: bold; color: var(--pencil-color);">`;
        html += `<div>${s.eq1}</div>`;
        html += `<div>${s.eq2}</div>`;
        html += `</div>`;
        html += `</div>`;

        // Substituição
        let isSubstCorr = s.substInput !== '' ? (s.substInput.replace(/\s/g, '').toLowerCase() === `${sys.isoVar}=${sys.isoExprStr.replace(/\s/g, '').toLowerCase()}` || s.substInput.replace(/\s/g, '').toLowerCase() === `${sys.isoVar}=${sys.k}-${sys.otherVar}`) : null;
        if (s.phase > 2) isSubstCorr = true;

        html += `<div style="display: flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 500; color: #4B5563; margin-top: 5px;">`;
        html += `<span>Substituição:</span>`;
        if (s.phase === 2 && s.activePart === 'substInput') {
            html += getBox('substInput', s.substInput, isSubstCorr, '140px', '');
        } else {
            html += `<span style="background: #D1FAE5; color: #047857; padding: 2px 8px; border-radius: 6px; font-weight: bold; font-size: 16px;">${sys.isoVar} = ${sys.isoExprStr}</span>`;
        }
        html += `</div>`;

        // Desenvolvimento
        html += `<div style="font-size: 13px; font-style: italic; color: #6B7280; margin-top: 2px;">Reorganizando e reduzindo:</div>`;
        
        for (let i = 0; i < s.steps.length; i++) {
            let act = s.activePart === `step-${i}` && s.phase === 2;
            let val = s.steps[i];
            if (val === '' && !act && s.phase > 2) continue;
            
            html += `<div style="display: flex; align-items: center; gap: 6px; width: 100%;">`;
            html += `<div style="font-size: 14px; color: #9CA3AF;">&rarr;</div>`;
            if (s.phase === 2 && act) {
                html += getBox(`step-${i}`, val, null, '200px', '', 'font-size: 17px;');
            } else {
                html += `<div style="font-size: 17px; font-weight: 600; color: var(--pencil-color); padding: 2px 5px;">${val}</div>`;
            }
            html += `</div>`;
        }

        // Equação Final com a Chave por baixo
        html += `<div style="display: flex; flex-direction: column; align-items: center; margin-top: 6px; width: 100%;">`;
        html += `<div style="font-size: 18px; font-weight: bold; color: #1E40AF; background: #EFF6FF; padding: 4px 12px; border-radius: 6px; border: 1px dashed #93C5FD;">${sys.reducedEqStr}</div>`;
        html += `<div style="font-size: 12px; color: #6B7280; font-style: italic; margin-top: 2px;">Equação final</div>`;
        html += `</div>`;

        html += `</div>`; // Fim Painel 1

        // ========================================================
        // PAINEL [ 2 ]: RESOLUÇÃO DA EQUAÇÃO (BHASKARA / 1º GRAU)
        // ========================================================
        if (s.phase >= 3) {
            html += `<div style="display: flex; flex-direction: column; gap: 10px; border: 2px solid ${s.phase === 3 ? '#4F46E5' : '#E5E7EB'}; background: ${s.phase === 3 ? 'rgba(79, 70, 229, 0.02)' : 'white'}; border-radius: 10px; padding: 15px; min-width: 320px; max-width: 380px; box-shadow: 0 4px 6px rgba(0,0,0,0.03);">`;
            
            // Número 2 do Quadrante
            html += `<div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #F3F4F6; padding-bottom: 5px;">`;
            html += `<div style="font-size: 24px; font-weight: bold; color: #9CA3AF; border: 2px solid #E5E7EB; border-radius: 6px; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;">2</div>`;
            html += `<div style="font-size: 13px; font-weight: 600; color: #4B5563; text-transform: uppercase;">Resolução da Equação</div>`;
            html += `</div>`;

            // Badge Verde da Equação Reduzida
            html += `<div style="display: flex; justify-content: center; width: 100%; margin-top: 5px;">`;
            html += `<div style="background: #10B981; color: white; padding: 4px 16px; border-radius: 6px; font-weight: bold; font-size: 18px; box-shadow: 0 2px 4px rgba(16,185,129,0.3);">${sys.reducedEqStr}</div>`;
            html += `</div>`;

            if (sys.isQuad) {
                // Coeficientes a, b, c
                let isAOk = s.coefA !== '' ? parseFloat(s.coefA) === sys.simA : null;
                let isBOk = s.coefB !== '' ? parseFloat(s.coefB) === sys.simB : null;
                let isCOk = s.coefC !== '' ? parseFloat(s.coefC) === sys.simC : null;
                if (s.phase > 3) { isAOk = true; isBOk = true; isCOk = true; }

                html += `<div style="display: flex; justify-content: center; gap: 15px; font-size: 16px; font-weight: bold; color: var(--pencil-color); margin-top: 5px;">`;
                html += `<div style="display:flex; align-items:center; gap:4px;">a = ${s.phase === 3 ? getBox('coefA', s.coefA, isAOk, '35px', '') : sys.simA}</div>`;
                html += `<div style="display:flex; align-items:center; gap:4px;">b = ${s.phase === 3 ? getBox('coefB', s.coefB, isBOk, '45px', '') : sys.simB}</div>`;
                html += `<div style="display:flex; align-items:center; gap:4px;">c = ${s.phase === 3 ? getBox('coefC', s.coefC, isCOk, '45px', '') : sys.simC}</div>`;
                html += `</div>`;

                // Fórmula com Fração e Delta
                let bDisp = sys.simB < 0 ? `(-${Math.abs(sys.simB)})` : sys.simB;
                let bSq = sys.simB < 0 ? `(${sys.simB})²` : `${sys.simB}²`;
                
                html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px; margin-top: 5px;">`;
                html += `<div style="font-size: 14px; font-weight: 500; color: #4B5563;">${sys.otherVar} = <span style="font-size:18px;">&minus;b &plusmn; &radic;&Delta;</span> / 2a</div>`;
                
                // Delta Intermédio
                let isDeltaOk = s.deltaVal !== '' ? parseFloat(s.deltaVal) === sys.delta : null;
                if (s.phase > 3) isDeltaOk = true;

                html += `<div style="display: flex; align-items: center; gap: 6px; font-size: 15px; font-weight: bold; color: var(--pencil-color);">`;
                html += `<span>&Delta; = b² - 4ac = </span>`;
                if (s.phase === 3) html += getBox('deltaVal', s.deltaVal, isDeltaOk, '45px', '');
                else html += `<span style="color:#10B981;">${sys.delta}</span>`;
                html += `</div>`;

                // Raízes y' e y''
                let isR1Ok = s.root1Val !== '' ? (parseFloat(s.root1Val) === sys.r1 || parseFloat(s.root1Val) === sys.r2) : null;
                let isR2Ok = s.root2Val !== '' ? (parseFloat(s.root2Val) === sys.r1 || parseFloat(s.root2Val) === sys.r2) : null;
                if (s.phase > 3) { isR1Ok = true; isR2Ok = true; }

                html += `<div style="display: flex; justify-content: space-around; width: 100%; margin-top: 10px; font-size: 18px; font-weight: bold; color: var(--pencil-color);">`;
                html += `<div style="display:flex; align-items:center; gap:4px;">${sys.otherVar}' = ${s.phase === 3 ? getBox('root1Val', s.root1Val, isR1Ok, '45px', '') : sys.r1}</div>`;
                html += `<div style="display:flex; align-items:center; gap:4px;">${sys.otherVar}'' = ${s.phase === 3 ? getBox('root2Val', s.root2Val, isR2Ok, '45px', '') : sys.r2}</div>`;
                html += `</div>`;

                html += `</div>`;
            } else {
                // Caso Linear
                html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px; margin-top: 15px;">`;
                html += `<div style="font-size: 20px; font-weight: bold; color: var(--pencil-color);">${sys.reducedEqStr}</div>`;
                let isR1Ok = s.root1Val !== '' ? parseFloat(s.root1Val) === sys.r1 : null;
                if (s.phase > 3) isR1Ok = true;
                html += `<div style="display:flex; align-items:center; gap:6px; font-size:22px; font-weight:bold; color:var(--pencil-color);">`;
                html += `<span>${sys.otherVar} = </span>`;
                if (s.phase === 3) html += getBox('root1Val', s.root1Val, isR1Ok, '50px', '');
                else html += `<span style="color:#10B981;">${sys.r1}</span>`;
                html += `</div>`;
                html += `</div>`;
            }

            html += `</div>`; // Fim Painel 2
        }

        // ========================================================
        // PAINEL [ 3 ]: DETERMINAÇÃO DOS PARES ORDENADOS
        // ========================================================
        if (s.phase >= 4) {
            html += `<div style="display: flex; flex-direction: column; gap: 10px; border: 2px solid ${s.phase === 4 ? '#4F46E5' : '#E5E7EB'}; background: ${s.phase === 4 ? 'rgba(79, 70, 229, 0.02)' : 'white'}; border-radius: 10px; padding: 15px; min-width: 320px; max-width: 380px; box-shadow: 0 4px 6px rgba(0,0,0,0.03);">`;
            
            // Número 3 do Quadrante
            html += `<div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #F3F4F6; padding-bottom: 5px;">`;
            html += `<div style="font-size: 24px; font-weight: bold; color: #9CA3AF; border: 2px solid #E5E7EB; border-radius: 6px; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;">3</div>`;
            html += `<div style="font-size: 13px; font-weight: 600; color: #4B5563; text-transform: uppercase;">Pares Ordenados</div>`;
            html += `</div>`;

            let isPx1Ok = s.pairedX1 !== '' ? (parseFloat(s.pairedX1.replace(',','.')) === sys.x1 || parseFloat(s.pairedX1.replace(',','.')) === sys.x2) : null;
            let isPx2Ok = s.pairedX2 !== '' ? (parseFloat(s.pairedX2.replace(',','.')) === sys.x1 || parseFloat(s.pairedX2.replace(',','.')) === sys.x2) : null;
            if (s.phase === 5) { isPx1Ok = true; isPx2Ok = true; }

            if (sys.isQuad) {
                // Duas Colunas com 'e' no meio
                html += `<div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-top: 5px;">`;
                
                // Coluna 1
                html += `<div style="display: flex; flex-direction: column; gap: 4px; font-size: 15px; font-weight: 600; color: var(--pencil-color);">`;
                html += `<div style="color: #4F46E5;">Para ${sys.otherVar}' = ${sys.r1}:</div>`;
                html += `<div>${sys.isoVar} = ${sys.k} - ${sys.otherVar}</div>`;
                html += `<div>${sys.isoVar} = ${sys.k} - ${sys.r1}</div>`;
                html += `<div style="display:flex; align-items:center; gap:4px;">${sys.isoVar} = ${s.phase === 4 ? getBox('pairedX1', s.pairedX1, isPx1Ok, '40px', '') : sys.x1}</div>`;
                html += `<div style="font-size: 12px; color: #047857; margin-top: 4px; font-weight: bold;">1ª sol: (${sys.x1}, ${sys.r1})</div>`;
                html += `</div>`;

                html += `<div style="font-size: 20px; font-weight: bold; color: #9CA3AF; margin-top: 40px;">e</div>`;

                // Coluna 2
                html += `<div style="display: flex; flex-direction: column; gap: 4px; font-size: 15px; font-weight: 600; color: var(--pencil-color);">`;
                html += `<div style="color: #4F46E5;">Para ${sys.otherVar}'' = ${sys.r2}:</div>`;
                html += `<div>${sys.isoVar} = ${sys.k} - ${sys.otherVar}</div>`;
                html += `<div>${sys.isoVar} = ${sys.k} - ${sys.r2}</div>`;
                html += `<div style="display:flex; align-items:center; gap:4px;">${sys.isoVar} = ${s.phase === 4 ? getBox('pairedX2', s.pairedX2, isPx2Ok, '40px', '') : sys.x2}</div>`;
                html += `<div style="font-size: 12px; color: #047857; margin-top: 4px; font-weight: bold;">2ª sol: (${sys.x2}, ${sys.r2})</div>`;
                html += `</div>`;

                html += `</div>`;
            } else {
                html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 16px; font-weight: 600; color: var(--pencil-color); margin-top: 10px;">`;
                html += `<div>Para ${sys.otherVar} = ${sys.r1}:</div>`;
                html += `<div>${sys.isoVar} = ${sys.isoExprStr}</div>`;
                html += `<div style="display:flex; align-items:center; gap:4px;">${sys.isoVar} = ${s.phase === 4 ? getBox('pairedX1', s.pairedX1, isPx1Ok, '45px', '') : sys.x1}</div>`;
                html += `<div style="font-size: 14px; color: #047857; font-weight: bold;">Solução: (${sys.x1}, ${sys.r1})</div>`;
                html += `</div>`;
            }

            html += `</div>`; // Fim Painel 3
        }

        html += `</div>`; // Fim do container de painéis

        // ========================================================
        // RODAPÉ: CONJUNTO SOLUÇÃO FORMAL
        // ========================================================
        if (s.phase >= 4) {
            let solText = '';
            if (sys.isQuad) solText = `S = { (${sys.x1}, ${sys.y1}) e (${sys.x2}, ${sys.y2}) }`;
            else solText = `S = { (${sys.x1}, ${sys.y1}) }`;

            html += `<div style="display: flex; justify-content: center; width: 100%; margin-top: 15px;">`;
            html += `<div style="background: #10B981; color: white; padding: 8px 24px; border-radius: 8px; font-weight: bold; font-size: 22px; box-shadow: 0 4px 6px rgba(16,185,129,0.3); letter-spacing: 1px;">${solText}</div>`;
            html += `</div>`;
        }

        if (s.phase === 2) {
            html += `<div style="font-size:12px; color:#6B7280; text-align: center; margin-top: 10px;">(Isole a incógnita, substitua e escreva a equação final. Enter avança)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:12px; color:#6B7280; text-align: center; margin-top: 10px;">(Preencha os coeficientes, delta e raízes. Tab para alternar. Enter para avançar)</div>`;
        } else if (s.phase === 4) {
            html += `<div style="font-size:12px; color:#6B7280; text-align: center; margin-top: 10px;">(Calcule os valores de ${sys.isoVar} para cada raiz. Enter para carimbar)</div>`;
        } else if (s.phase === 5) {
            html += `<div style="font-size:13px; font-weight:bold; color:#10B981; text-align: center; margin-top: 10px;">Sistema resolvido com rigor absoluto e carimbado no quadro!</div>`;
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
// EQUAÇÃO DO 2º GRAU COMPLETA (8º ANO)
// =========================================
window.clickEq2Grau8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'eq2grau-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function parseQuadEq8Ano(eqStr) {
    let parts = eqStr.split('=');
    if (parts.length !== 2) return null;
    let evalSide = (side, xVal) => {
        let clean = side.toLowerCase().replace(/\s/g, '');
        clean = clean.replace(/\^/g, '**');
        clean = clean.replace(/(\d)([a-zA-Z])/g, '$1*$2');
        clean = clean.replace(/([a-zA-Z])(\d)/g, '$1*$2');
        clean = clean.replace(/x/g, `(${xVal})`);
        clean = clean.replace(/(\d)(\()/g, '$1*$2');
        clean = clean.replace(/(\))(\d)/g, '$1*$2');
        clean = clean.replace(/(\))(\()/g, '$1*$2');
        clean = clean.replace(/,/g, '.');
        try {
            let res = new Function('return ' + clean)();
            return (typeof res === 'number' && !isNaN(res) && isFinite(res)) ? res : 0;
        } catch(e) { return 0; }
    };
    let f = (x) => evalSide(parts[0], x) - evalSide(parts[1], x);
    let c = f(0);
    let aPlusBPlusC = f(1);
    let aMinusBPlusC = f(-1);
    let a = (aPlusBPlusC + aMinusBPlusC - 2 * c) / 2;
    let b = (aPlusBPlusC - aMinusBPlusC) / 2;
    a = Math.round(a * 1000) / 1000;
    b = Math.round(b * 1000) / 1000;
    c = Math.round(c * 1000) / 1000;
    if (a === 0) return null;
    let delta = b * b - 4 * a * c;
    delta = Math.round(delta * 1000) / 1000;
    let sqrtDelta = delta >= 0 ? Math.round(Math.sqrt(delta) * 1000) / 1000 : null;
    let x1 = sqrtDelta !== null ? Math.round(((-b + sqrtDelta) / (2 * a)) * 1000) / 1000 : null;
    let x2 = sqrtDelta !== null ? Math.round(((-b - sqrtDelta) / (2 * a)) * 1000) / 1000 : null;
    return { a, b, c, delta, sqrtDelta, x1, x2 };
}

function handleEq2Grau8AnoKeydown(e) {
    const s = activeCalcState;

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.baseEq.includes('=')) {
            let res = parseQuadEq8Ano(s.baseEq);
            if (res) {
                s.parsed = res;
                s.phase = 2;
                s.activePart = 'in_a';
            }
        } 
        else if (s.phase === 2) {
            let aOk = parseFloat(s.in_a) === s.parsed.a;
            let bOk = parseFloat(s.in_b) === s.parsed.b;
            let cOk = parseFloat(s.in_c) === s.parsed.c;
            if (aOk && bOk && cOk) {
                s.phase = 3;
                s.activePart = 'd_b2';
            }
        }
        else if (s.phase === 3) {
            let expB2 = s.parsed.b * s.parsed.b;
            let exp4ac = Math.abs(4 * s.parsed.a * s.parsed.c);
            let b2Ok = parseFloat(s.d_b2) === expB2;
            let acOk = parseFloat(s.d_4ac) === exp4ac;
            let deltaOk = parseFloat(s.d_val) === s.parsed.delta;
            
            if (b2Ok && acOk && deltaOk) {
                if (s.parsed.delta < 0) {
                    s.phase = 6;
                    setTimeout(() => finalizeCalc(), 100);
                } else {
                    s.phase = 4;
                    s.activePart = 'bh_oppB';
                }
            }
        }
        else if (s.phase === 4) {
            let expOppB = -s.parsed.b;
            let expSqd = s.parsed.sqrtDelta;
            let exp2a = 2 * s.parsed.a;
            let oppBOk = parseFloat(s.bh_oppB) === expOppB;
            let sqdOk = parseFloat(s.bh_sqd) === expSqd;
            let a2Ok = parseFloat(s.bh_2a) === exp2a;
            if (oppBOk && sqdOk && a2Ok) {
                s.phase = 5;
                s.activePart = 'r_x1';
            }
        }
        else if (s.phase === 5) {
            let ux1 = parseFloat(s.r_x1.replace(',', '.'));
            let ux2 = parseFloat(s.r_x2.replace(',', '.'));
            let rOk = (Math.abs(ux1 - s.parsed.x1) < 0.001 && Math.abs(ux2 - s.parsed.x2) < 0.001) ||
                      (Math.abs(ux1 - s.parsed.x2) < 0.001 && Math.abs(ux2 - s.parsed.x1) < 0.001);
            if (rOk) {
                s.phase = 6;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        else if (s.phase === 6) {
            finalizeCalc();
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = [];
        if (s.phase === 1) fields = ['baseEq'];
        else if (s.phase === 2) fields = ['in_a', 'in_b', 'in_c'];
        else if (s.phase === 3) fields = ['d_b2', 'd_4ac', 'd_val'];
        else if (s.phase === 4) fields = ['bh_oppB', 'bh_sqd', 'bh_2a'];
        else if (s.phase === 5) fields = ['r_x1', 'r_x2'];

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    if (s.phase === 1) {
        if (e.key === 'Dead') { e.preventDefault(); val += '^'; }
        else if (e.key.length === 1 && /[a-zA-Z0-9+\-*/^(),.= ]/.test(e.key)) {
            e.preventDefault();
            if (val.length < 40) val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;
        s.baseEq = val;
    } else {
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 8) val += e.key;
        } else if (e.key === '-' && val === '') {
            e.preventDefault();
            val = '-';
        } else if ((e.key === ',' || e.key === '.') && ['r_x1', 'r_x2'].includes(s.activePart) && !val.includes(',')) {
            e.preventDefault();
            val += ',';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;
        s[s.activePart] = val;
    }

    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderEq2Grau8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 14px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; width: 680px; max-width: 95vw; background: #FFFDF0; border: 3px solid #FCD34D; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.08);">`;

    const getBox = (part, val, isCorrect, minW, hint = '', css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 6) border = '2px solid transparent'; 
        
        let labelHtml = hint ? `<div style="font-size: 10px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${hint}</div>` : '';

        return `<div style="display:inline-flex; flex-direction:column; align-items:center;">
            ${labelHtml}
            <div onclick="clickEq2Grau8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 32px; padding: 0 6px; border-bottom: ${border}; background: ${bg}; font-size: 19px; font-weight: bold; color: ${col}; cursor: pointer; border-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    // BANNER SUPERIOR
    html += `<div style="display: flex; flex-direction: column; align-items: center; width: 100%; border-bottom: 2px dashed #FCD34D; padding-bottom: 10px;">`;
    html += `<div style="background: #1E3A8A; color: #FBBF24; font-size: 22px; font-weight: 900; letter-spacing: 1px; padding: 6px 24px; border-radius: 12px; border: 3px dashed #FBBF24; box-shadow: 0 4px 6px rgba(0,0,0,0.15);">PASSO A PASSO</div>`;
    html += `<div style="font-size: 15px; font-weight: 700; color: #1E3A8A; border: 2px solid #93C5FD; border-radius: 20px; padding: 2px 16px; margin-top: 6px; background: #EFF6FF;">Equação do 2º grau completa</div>`;
    html += `</div>`;

    // BARRA RESOLVER
    html += `<div style="display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%; background: #FEF3C7; border: 2px solid #FDE68A; border-radius: 12px; padding: 8px 16px;">`;
    html += `<div style="background: #EC4899; color: white; font-weight: 900; font-size: 16px; padding: 4px 14px; border-radius: 8px;">Resolver:</div>`;
    if (s.phase === 1) {
        html += getBox('baseEq', s.baseEq, null, '240px', '', 'font-size: 22px; height: 38px;');
    } else {
        html += `<div style="font-size: 24px; font-weight: bold; font-style: italic; color: #1F2937;">${s.baseEq}</div>`;
    }
    html += `</div>`;

    if (s.phase === 1) {
        html += `<div style="font-size: 13px; color: #6B7280; text-align: center;">(Digite uma equação do 2º grau completa, ex: x^2 - 7x + 12 = 0, e prima Enter)</div>`;
    } else {
        const p = s.parsed;

        // GRELHA 2x2 DOS 4 PASSOS
        html += `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; width: 100%; margin-top: 4px;">`;

        // ----------------------------------------------------
        // CARD 1: IDENTIFIQUE OS COEFICIENTES (VERDE)
        // ----------------------------------------------------
        let aCorr = s.in_a !== '' ? parseFloat(s.in_a) === p.a : null;
        let bCorr = s.in_b !== '' ? parseFloat(s.in_b) === p.b : null;
        let cCorr = s.in_c !== '' ? parseFloat(s.in_c) === p.c : null;
        if (s.phase > 2) { aCorr = true; bCorr = true; cCorr = true; }

        html += `<div style="display: flex; flex-direction: column; gap: 8px; border: 2px solid #10B981; border-radius: 12px; padding: 12px; background: #ECFDF5;">`;
        html += `<div style="display: flex; align-items: center; gap: 8px;">`;
        html += `<div style="background: #10B981; color: white; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 14px;">1</div>`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #065F46;">1. Identifique os coeficientes</div>`;
        html += `</div>`;
        
        html += `<div style="display: flex; align-items: center; justify-content: space-around; background: #D1FAE5; border: 1.5px dashed #34D399; border-radius: 8px; padding: 6px 10px; margin-top: 4px;">`;
        html += `<div style="display:flex; align-items:center; gap:3px; font-size:16px; font-weight:bold; color:#065F46;">a = ${s.phase === 2 ? getBox('in_a', s.in_a, aCorr, '32px') : p.a}</div>`;
        html += `<div style="display:flex; align-items:center; gap:3px; font-size:16px; font-weight:bold; color:#065F46;">b = ${s.phase === 2 ? getBox('in_b', s.in_b, bCorr, '38px') : p.b}</div>`;
        html += `<div style="display:flex; align-items:center; gap:3px; font-size:16px; font-weight:bold; color:#065F46;">c = ${s.phase === 2 ? getBox('in_c', s.in_c, cCorr, '38px') : p.c}</div>`;
        html += `</div>`;
        
        html += `<div style="font-size: 11px; color: #047857; text-align: center; margin-top: 2px;">Lembre-se: na forma <i>ax² + bx + c = 0</i></div>`;
        html += `</div>`;

        // ----------------------------------------------------
        // CARD 2: CALCULE O DISCRIMINANTE (AZUL)
        // ----------------------------------------------------
        let expB2 = p.b * p.b;
        let exp4ac = Math.abs(4 * p.a * p.c);
        let b2Corr = s.d_b2 !== '' ? parseFloat(s.d_b2) === expB2 : null;
        let acCorr = s.d_4ac !== '' ? parseFloat(s.d_4ac) === exp4ac : null;
        let dCorr = s.d_val !== '' ? parseFloat(s.d_val) === p.delta : null;
        if (s.phase > 3) { b2Corr = true; acCorr = true; dCorr = true; }

        let signBetween = (4 * p.a * p.c) >= 0 ? '&minus;' : '+';

        html += `<div style="display: flex; flex-direction: column; gap: 6px; border: 2px solid #2563EB; border-radius: 12px; padding: 12px; background: #EFF6FF;">`;
        html += `<div style="display: flex; align-items: center; gap: 8px;">`;
        html += `<div style="background: #2563EB; color: white; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 14px;">2</div>`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #1E40AF;">2. Calcule o discriminante</div>`;
        html += `</div>`;

        html += `<div style="display: flex; flex-direction: column; gap: 3px; font-size: 14px; font-weight: 700; color: #1E3A8A; margin-top: 2px;">`;
        html += `<div>&Delta; = b² &minus; 4ac</div>`;
        let bDisp = p.b < 0 ? `(${p.b})²` : `${p.b}²`;
        html += `<div>&Delta; = ${bDisp} &minus; 4 &middot; ${p.a} &middot; ${p.c}</div>`;
        
        html += `<div style="display:flex; align-items:center; gap:4px;">`;
        html += `<span>&Delta; = </span>`;
        if (s.phase === 3) {
            html += getBox('d_b2', s.d_b2, b2Corr, '38px');
            html += `<span>${signBetween}</span>`;
            html += getBox('d_4ac', s.d_4ac, acCorr, '38px');
        } else {
            html += `<span>${expB2} ${signBetween} ${exp4ac}</span>`;
        }
        html += `</div>`;

        html += `<div style="display:flex; align-items:center; gap:4px; font-size: 16px;">`;
        html += `<span style="font-weight: 900;">&Delta; = </span>`;
        if (s.phase === 3) {
            html += getBox('d_val', s.d_val, dCorr, '45px');
        } else {
            html += `<span style="color: #10B981; font-weight: 900;">${p.delta}</span>`;
        }
        html += `</div>`;
        html += `</div>`;
        html += `</div>`;

        // ----------------------------------------------------
        // CARD 3: APLIQUE A FÓRMULA DE BHASKARA (LARANJA)
        // ----------------------------------------------------
        let expOppB = -p.b;
        let expSqd = p.sqrtDelta;
        let exp2a = 2 * p.a;

        let oppBCorr = s.bh_oppB !== '' ? parseFloat(s.bh_oppB) === expOppB : null;
        let sqdCorr = s.bh_sqd !== '' ? parseFloat(s.bh_sqd) === expSqd : null;
        let a2Corr = s.bh_2a !== '' ? parseFloat(s.bh_2a) === exp2a : null;
        if (s.phase > 4) { oppBCorr = true; sqdCorr = true; a2Corr = true; }

        html += `<div style="display: flex; flex-direction: column; gap: 6px; border: 2px solid #F97316; border-radius: 12px; padding: 12px; background: #FFF7ED;">`;
        html += `<div style="display: flex; align-items: center; gap: 8px;">`;
        html += `<div style="background: #F97316; color: white; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 14px;">3</div>`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #9A3412;">3. Aplique a fórmula de Bhaskara</div>`;
        html += `</div>`;

        html += `<div style="display: flex; flex-direction: column; gap: 6px; font-size: 14px; font-weight: 700; color: #9A3412; margin-top: 2px;">`;
        html += `<div style="display:flex; align-items:center; gap:6px;">x = <span style="display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; line-height:1.1;"><span>&minus;b &plusmn; &radic;&Delta;</span><span style="width:100%; height:2px; background:#9A3412;"></span><span>2a</span></span></div>`;
        
        let oppBDisp = p.b < 0 ? `&minus;(${p.b})` : `&minus;${p.b}`;
        html += `<div style="display:flex; align-items:center; gap:6px;">x = <span style="display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; line-height:1.1;"><span>${oppBDisp} &plusmn; &radic;${p.delta}</span><span style="width:100%; height:2px; background:#9A3412;"></span><span>2 &middot; ${p.a}</span></span></div>`;

        html += `<div style="display:flex; align-items:center; gap:6px; font-size:16px;">x = `;
        if (s.phase === 4) {
            html += `<span style="display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; line-height:1.1;">`;
            html += `<span style="display:flex; align-items:center; gap:2px;">${getBox('bh_oppB', s.bh_oppB, oppBCorr, '32px')} &plusmn; ${getBox('bh_sqd', s.bh_sqd, sqdCorr, '32px')}</span>`;
            html += `<span style="width:100%; height:2px; background:#9A3412; margin:2px 0;"></span>`;
            html += `<span>${getBox('bh_2a', s.bh_2a, a2Corr, '32px')}</span>`;
            html += `</span>`;
        } else if (s.phase > 4) {
            html += `<span style="display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; line-height:1.1;">`;
            html += `<span>${expOppB} &plusmn; ${expSqd}</span>`;
            html += `<span style="width:100%; height:2px; background:#9A3412; margin:2px 0;"></span>`;
            html += `<span>${exp2a}</span>`;
            html += `</span>`;
        }
        html += `</div>`;

        html += `</div>`;
        html += `</div>`;

        // ----------------------------------------------------
        // CARD 4: ENCONTRE AS RAÍZES (ROXO)
        // ----------------------------------------------------
        let x1Corr = s.r_x1 !== '' ? (parseFloat(s.r_x1) === p.x1 || parseFloat(s.r_x1) === p.x2) : null;
        let x2Corr = s.r_x2 !== '' ? (parseFloat(s.r_x2) === p.x1 || parseFloat(s.r_x2) === p.x2) : null;
        if (s.phase === 6) { x1Corr = true; x2Corr = true; }

        html += `<div style="display: flex; flex-direction: column; gap: 6px; border: 2px solid #7C3AED; border-radius: 12px; padding: 12px; background: #F5F3FF;">`;
        html += `<div style="display: flex; align-items: center; gap: 8px;">`;
        html += `<div style="background: #7C3AED; color: white; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 14px;">4</div>`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #5B21B6;">4. Encontre as raízes</div>`;
        html += `</div>`;

        if (p.delta >= 0) {
            html += `<div style="display: flex; flex-direction: column; gap: 6px; font-size: 14px; font-weight: 700; color: #5B21B6; margin-top: 2px;">`;
            
            // Linha x1
            html += `<div style="display:flex; align-items:center; gap:6px;">`;
            html += `<span>x₁ = <span style="display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; line-height:1.1;"><span>${expOppB} + ${expSqd}</span><span style="width:100%; height:2px; background:#5B21B6;"></span><span>${exp2a}</span></span> = </span>`;
            if (s.phase === 5) html += getBox('r_x1', s.r_x1, x1Corr, '38px');
            else html += `<span style="color:#10B981; font-weight:900; font-size:16px;">${p.x1}</span>`;
            html += `</div>`;

            // Linha x2
            html += `<div style="display:flex; align-items:center; gap:6px;">`;
            html += `<span>x₂ = <span style="display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; line-height:1.1;"><span>${expOppB} &minus; ${expSqd}</span><span style="width:100%; height:2px; background:#5B21B6;"></span><span>${exp2a}</span></span> = </span>`;
            if (s.phase === 5) html += getBox('r_x2', s.r_x2, x2Corr, '38px');
            else html += `<span style="color:#10B981; font-weight:900; font-size:16px;">${p.x2}</span>`;
            html += `</div>`;

            // Badge Resposta
            html += `<div style="background: #EDE9FE; border: 1.5px solid #C4B5FD; border-radius: 8px; padding: 6px; text-align: center; margin-top: 4px; font-size: 13px; font-weight: 800; color: #5B21B6;">`;
            html += `Resposta: x₁ = ${s.phase === 6 ? p.x1 : (s.r_x1 || '?')} e x₂ = ${s.phase === 6 ? p.x2 : (s.r_x2 || '?')}`;
            html += `</div>`;

            html += `</div>`;
        } else {
            html += `<div style="font-size: 13px; font-weight: 800; color: #DC2626; margin-top: 10px;">&Delta; < 0 &implies; Não existem raízes reais!</div>`;
        }
        html += `</div>`;

        html += `</div>`; // Fim da Grelha 2x2

        // ----------------------------------------------------
        // CARTÕES INFERIORES: SOMA E PRODUTO & DICA
        // ----------------------------------------------------
        html += `<div style="display: grid; grid-template-columns: 1fr 1.2fr; gap: 12px; width: 100%; margin-top: 4px;">`;
        
        // Card Soma e Produto
        let sVal = Math.round((-p.b / p.a) * 100) / 100;
        let pVal = Math.round((p.c / p.a) * 100) / 100;
        html += `<div style="background: #FFFBEB; border: 1.5px dashed #F59E0B; border-radius: 12px; padding: 10px; display: flex; flex-direction: column; gap: 4px;">`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #B45309; text-transform: uppercase;">Soma e Produto</div>`;
        html += `<div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; color: #92400E;">`;
        html += `<div>S = &minus;b/a = ${sVal}</div>`;
        html += `<div>P = c/a = ${pVal}</div>`;
        html += `</div>`;
        if (p.delta >= 0 && Number.isInteger(p.x1) && Number.isInteger(p.x2)) {
            html += `<div style="font-size: 11px; color: #78350F; margin-top: 2px;">Números que somam ${sVal} e multiplicam ${pVal}: <b style="color:#059669;">${p.x1} e ${p.x2}</b></div>`;
        }
        html += `</div>`;

        // Card Dica
        html += `<div style="background: #FDF2F8; border: 1.5px dashed #EC4899; border-radius: 12px; padding: 10px; font-size: 11px; font-weight: 600; color: #9D174D; display: flex; flex-direction: column; justify-content: center;">`;
        html += `<div style="font-weight: 800; text-transform: uppercase; margin-bottom: 2px; color: #BE185D;">Dica Pedagógica:</div>`;
        html += `<div>Na equação completa, resolve-se por Bhaskara e pode-se conferir o resultado mentalmente usando Soma e Produto.</div>`;
        html += `</div>`;

        html += `</div>`; // Fim cartões inferiores

        // INSTRUÇÕES DE FASE
        if (s.phase === 2) html += `<div style="font-size: 12px; color: #6B7280;">(Passo 1: Identifique a, b e c. Tab para navegar. Pressione Enter)</div>`;
        else if (s.phase === 3) html += `<div style="font-size: 12px; color: #6B7280;">(Passo 2: Calcule b², 4ac e o valor final de &Delta;. Pressione Enter)</div>`;
        else if (s.phase === 4) html += `<div style="font-size: 12px; color: #6B7280;">(Passo 3: Preencha &minus;b, &radic;&Delta; e 2a na fórmula de Bhaskara. Pressione Enter)</div>`;
        else if (s.phase === 5) html += `<div style="font-size: 12px; color: #6B7280;">(Passo 4: Calcule x₁ e x₂. Pressione Enter para concluir)</div>`;
        else if (s.phase === 6) html += `<div style="font-size: 13px; font-weight: bold; color: #10B981;">Equação do 2º Grau resolvida com rigor absoluto e carimbada no quadro!</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 6) {
        s.el.style.border = '3px solid #10B981';
        s.el.style.boxShadow = '0 10px 25px rgba(16,185,129,0.15)';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

// =========================================
// POLÍGONOS - IDENTIFICAÇÃO E PROPRIEDADES (8º ANO)
// =========================================
const POLIGONOS_DATA_8ANO = [
    { n: 3, nome: 'Triângulo', color: '#E53935', bg: '#FFEBEE', desc: '3 lados, 3 vértices e 3 ângulos internos' },
    { n: 4, nome: 'Quadrilátero', color: '#E91E63', bg: '#FCE4EC', desc: '4 lados, 4 vértices e 4 ângulos internos' },
    { n: 5, nome: 'Pentágono', color: '#C2185B', bg: '#F8BBD0', desc: '5 lados, 5 vértices e 5 ângulos internos' },
    { n: 6, nome: 'Hexágono', color: '#7B1FA2', bg: '#F3E5F5', desc: '6 lados, 6 vértices e 6 ângulos internos' },
    { n: 7, nome: 'Heptágono', color: '#1976D2', bg: '#E3F2FD', desc: '7 lados, 7 vértices e 7 ângulos internos' },
    { n: 8, nome: 'Octógono', color: '#03A9F4', bg: '#E1F5FE', desc: '8 lados, 8 vértices e 8 ângulos internos' },
    { n: 9, nome: 'Eneágono', color: '#00BCD4', bg: '#E0F7FA', desc: '9 lados, 9 vértices e 9 ângulos internos' },
    { n: 10, nome: 'Decágono', color: '#00C853', bg: '#E8F5E9', desc: '10 lados, 10 vértices e 10 ângulos internos' },
    { n: 11, nome: 'Undecágono', color: '#FFB300', bg: '#FFF8E1', desc: '11 lados, 11 vértices e 11 ângulos internos' },
    { n: 12, nome: 'Dodecágono', color: '#FF6D00', bg: '#FFF3E0', desc: '12 lados, 12 vértices e 12 ângulos internos' }
];

window.setPoligonos8AnoTab = function(tab, event) {
    if (activeCalcState && activeCalcState.operator === 'poligonos-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activeTab = tab;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.selectPoligono8AnoItem = function(idx, event) {
    if (activeCalcState && activeCalcState.operator === 'poligonos-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.selectedPoly = idx;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.clickPoligonos8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'poligonos-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function generatePolygonSVG8Ano(n, color, size = 64, withLabels = false) {
    let cx = 50, cy = 50, r = 38;
    let offset = -Math.PI / 2;
    if (n === 4) offset = -Math.PI / 4;
    else if ([6, 8, 10, 12].includes(n)) offset = (Math.PI / n) - (Math.PI / 2);

    let pts = [];
    let vertexPoints = [];
    for (let i = 0; i < n; i++) {
        let angle = offset + i * ((2 * Math.PI) / n);
        let x = Math.round((cx + r * Math.cos(angle)) * 10) / 10;
        let y = Math.round((cy + r * Math.sin(angle)) * 10) / 10;
        pts.push(`${x},${y}`);
        vertexPoints.push({ x, y });
    }

    let svg = `<svg width="${size}" height="${size}" viewBox="0 0 100 100" style="overflow:visible; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.15));">`;
    svg += `<polygon points="${pts.join(' ')}" fill="${color}" stroke="#1F2937" stroke-width="2.5" stroke-linejoin="round" />`;

    if (withLabels) {
        vertexPoints.forEach((pt, i) => {
            svg += `<circle cx="${pt.x}" cy="${pt.y}" r="3.5" fill="#FFFFFF" stroke="#1F2937" stroke-width="1.8" />`;
        });
    }

    svg += `</svg>`;
    return svg;
}

function handlePoligonos8AnoKeydown(e) {
    const s = activeCalcState;

    if (s.activeTab === 'galeria') {
        if (['ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            s.selectedPoly = (s.selectedPoly + 1) % POLIGONOS_DATA_8ANO.length;
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }
        if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.selectedPoly = (s.selectedPoly - 1 + POLIGONOS_DATA_8ANO.length) % POLIGONOS_DATA_8ANO.length;
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }
    } else if (s.activeTab === 'desafio') {
        const target = POLIGONOS_DATA_8ANO[s.quizIdx];
        const expDiag = (target.n * (target.n - 3)) / 2;
        const expSoma = (target.n - 2) * 180;

        if (e.key === 'Enter') {
            e.preventDefault();
            let ladosOk = parseInt(s.in_lados, 10) === target.n;
            let nomeOk = s.in_nome.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') === target.nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            let diagOk = parseInt(s.in_diagonais, 10) === expDiag;
            let somaOk = parseInt(s.in_soma, 10) === expSoma;

            if (ladosOk && nomeOk && diagOk && somaOk) {
                if (s.quizIdx < POLIGONOS_DATA_8ANO.length - 1) {
                    s.quizIdx++;
                    s.in_lados = '';
                    s.in_nome = '';
                    s.in_diagonais = '';
                    s.in_soma = '';
                    s.activePart = 'in_lados';
                } else {
                    s.phase = 3;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            let fields = ['in_lados', 'in_nome', 'in_diagonais', 'in_soma'];
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (!s.activePart) return;
        let val = s[s.activePart] || '';

        if (s.activePart === 'in_nome') {
            if (e.key.length === 1 && /[a-zA-ZáàâãéèêíïóôõöúçñÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇÑ ]/.test(e.key)) {
                e.preventDefault();
                if (val.length < 20) val += e.key;
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                val = val.slice(0, -1);
            }
        } else {
            if (/^[0-9]$/.test(e.key)) {
                e.preventDefault();
                if (val.length < 5) val += e.key;
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                val = val.slice(0, -1);
            }
        }

        s[s.activePart] = val;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
}

function renderPoligonos8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 18px; outline: none; width: 780px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    // CABEÇALHO DA FERRAMENTA
    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 26px; font-weight: 800; color: #1F2937;">Polígonos</div>`;
    html += `<span style="background: #EEF2FF; color: #4F46E5; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 12px; text-transform: uppercase;">8º Ano • Geometria</span>`;
    html += `</div>`;

    // ABAS DE NAVEGAÇÃO
    html += `<div style="display:flex; gap:6px;">`;
    const tabs = [
        { id: 'galeria', label: '1. Formas (3 a 12)' },
        { id: 'identificar', label: '2. O que é & Identificação' },
        { id: 'desafio', label: '3. Treino Interativo' }
    ];
    tabs.forEach(t => {
        let isAct = s.activeTab === t.id;
        html += `<button onclick="setPoligonos8AnoTab('${t.id}', event)" style="padding: 6px 12px; border-radius: 8px; border: none; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s; background: ${isAct ? '#4F46E5' : '#F3F4F6'}; color: ${isAct ? '#FFFFFF' : '#4B5563'};">${t.label}</button>`;
    });
    html += `</div>`;
    html += `</div>`;

    // ABA 1: GALERIA COMPLETA (EXATAMENTE COMO NA IMAGEM)
    if (s.activeTab === 'galeria') {
        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 12px;">`;
        
        // GRELHA 5x2 IDÊNTICA À IMAGEM
        html += `<div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; width: 100%; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px;">`;
        POLIGONOS_DATA_8ANO.forEach((p, idx) => {
            let isSel = s.selectedPoly === idx;
            html += `<div onclick="selectPoligono8AnoItem(${idx}, event)" style="display:flex; flex-direction:column; align-items:center; gap:6px; padding: 8px 4px; border-radius: 10px; cursor: pointer; transition: transform 0.15s, border 0.15s; background: ${isSel ? p.bg : '#FFFFFF'}; border: 2px solid ${isSel ? p.color : '#F3F4F6'}; transform: ${isSel ? 'scale(1.05)' : 'scale(1)'}; box-shadow: ${isSel ? '0 4px 10px rgba(0,0,0,0.08)' : 'none'};">`;
            html += generatePolygonSVG8Ano(p.n, p.color, 54);
            html += `<div style="font-size: 13px; font-weight: 800; color: #1F2937; text-align: center; white-space: nowrap;">${p.nome}</div>`;
            html += `</div>`;
        });
        html += `</div>`;

        // PAINEL DE RAIO-X DO POLÍGONO SELECIONADO
        const sel = POLIGONOS_DATA_8ANO[s.selectedPoly];
        const somaAng = (sel.n - 2) * 180;
        const totalDiag = (sel.n * (sel.n - 3)) / 2;
        const angInt = Math.round((somaAng / sel.n) * 10) / 10;
        const angExt = Math.round((360 / sel.n) * 10) / 10;

        html += `<div style="display: flex; gap: 14px; width: 100%; border: 2px solid ${sel.color}; background: ${sel.bg}; border-radius: 12px; padding: 14px; align-items: center;">`;
        html += `<div style="display:flex; flex-direction:column; align-items:center; gap:4px; min-width: 120px;">`;
        html += generatePolygonSVG8Ano(sel.n, sel.color, 90, true);
        html += `<div style="font-size: 11px; font-weight: 700; color: #4B5563;">Vértices destacados</div>`;
        html += `</div>`;

        html += `<div style="display:flex; flex-direction:column; gap:6px; flex-grow: 1;">`;
        html += `<div style="display:flex; align-items:center; gap:8px;">`;
        html += `<div style="font-size: 20px; font-weight: 900; color: ${sel.color};">${sel.nome}</div>`;
        html += `<div style="background: white; color: #1F2937; font-size: 12px; font-weight: 800; padding: 2px 8px; border-radius: 6px; border: 1px solid #E5E7EB;">n = ${sel.n} lados</div>`;
        html += `</div>`;

        html += `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 12px; font-weight: 600; color: #374151;">`;
        html += `<div style="background: white; padding: 6px 10px; border-radius: 6px; border-left: 3px solid ${sel.color};"><b>Lados & Vértices:</b> ${sel.n} lados e ${sel.n} vértices</div>`;
        html += `<div style="background: white; padding: 6px 10px; border-radius: 6px; border-left: 3px solid ${sel.color};"><b>Total de Diagonais:</b> D = ${totalDiag} <span style="font-size:10px; color:#6B7280;">(${sel.n}&middot;${sel.n-3}/2)</span></div>`;
        html += `<div style="background: white; padding: 6px 10px; border-radius: 6px; border-left: 3px solid ${sel.color};"><b>Soma dos Ângulos (Sᵢ):</b> ${somaAng}&deg; <span style="font-size:10px; color:#6B7280;">(${sel.n}&minus;2)&middot;180&deg;</span></div>`;
        html += `<div style="background: white; padding: 6px 10px; border-radius: 6px; border-left: 3px solid ${sel.color};"><b>Ângulo Interno Regular:</b> aᵢ = ${angInt}&deg; (aₑ = ${angExt}&deg;)</div>`;
        html += `</div>`;
        html += `</div>`;
        html += `</div>`;

        html += `<div style="font-size: 11px; color: #6B7280; text-align: center;">(Clique em qualquer polígono ou use as setas do teclado para inspecionar todas as propriedades)</div>`;
        html += `</div>`;
    }

    // ABA 2: O QUE É UM POLÍGONO E COMO IDENTIFICAR
    else if (s.activeTab === 'identificar') {
        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 10px;">`;
        
        // BLOCO 1: DEFINIÇÃO FUNDAMENTAL
        html += `<div style="background: #EFF6FF; border: 2px solid #93C5FD; border-radius: 10px; padding: 12px;">`;
        html += `<div style="font-size: 14px; font-weight: 800; color: #1E40AF; margin-bottom: 4px;">O QUE É UM POLÍGONO?</div>`;
        html += `<div style="font-size: 13px; color: #1E3A8A; line-height: 1.4;">É uma figura geométrica <b>plana</b> e <b>fechada</b>, formada exclusivamente por <b>segmentos de reta</b> consecutivos que não se cruzam. A palavra vem do grego: <i>poly</i> (muitos) + <i>gonos</i> (ângulos).</div>`;
        html += `</div>`;

        // BLOCO 2: COMO IDENTIFICAR (AS 3 REGRAS INFALÍVEIS)
        html += `<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">`;
        
        html += `<div style="background: #F0FDF4; border: 1.5px solid #86EFAC; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 4px;">`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #15803D;">1. É FECHADO?</div>`;
        html += `<div style="font-size: 11px; color: #166534;">O contorno precisa começar e terminar no mesmo vértice. Linhas abertas não formam polígonos.</div>`;
        html += `</div>`;

        html += `<div style="background: #F0FDF4; border: 1.5px solid #86EFAC; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 4px;">`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #15803D;">2. SÓ SEGMENTOS RETOS?</div>`;
        html += `<div style="font-size: 11px; color: #166534;">Todos os lados são retos. Se tiver qualquer curvatura ou arco (como no círculo), NÃO é polígono.</div>`;
        html += `</div>`;

        html += `<div style="background: #F0FDF4; border: 1.5px solid #86EFAC; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 4px;">`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #15803D;">3. NÃO SE CRUZAM?</div>`;
        html += `<div style="font-size: 11px; color: #166534;">Os segmentos de reta só podem tocar-se nas suas extremidades (vértices). Não podem cruzar entre si.</div>`;
        html += `</div>`;
        html += `</div>`;

        // BLOCO 3: POLÍGONOS VS NÃO POLÍGONOS (EXEMPLOS VISUAIS)
        html += `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 2px;">`;
        
        // É Polígono
        html += `<div style="background: #ECFDF5; border: 2px solid #10B981; border-radius: 10px; padding: 10px; display: flex; flex-direction: column; align-items: center; gap: 6px;">`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #065F46;">&check; SÃO POLÍGONOS</div>`;
        html += `<div style="display: flex; gap: 14px; align-items: center;">`;
        html += generatePolygonSVG8Ano(3, '#10B981', 44);
        html += generatePolygonSVG8Ano(5, '#10B981', 44);
        html += generatePolygonSVG8Ano(6, '#10B981', 44);
        html += `</div>`;
        html += `<div style="font-size: 11px; color: #047857; text-align:center;">Planos, fechados, retos e sem auto-interseção.</div>`;
        html += `</div>`;

        // NÃO é Polígono
        html += `<div style="background: #FEF2F2; border: 2px solid #EF4444; border-radius: 10px; padding: 10px; display: flex; flex-direction: column; align-items: center; gap: 6px;">`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #991B1B;">&cross; NÃO SÃO POLÍGONOS</div>`;
        html += `<div style="display: flex; gap: 14px; align-items: center;">`;
        // Círculo
        html += `<svg width="44" height="44" viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="#F87171" stroke="#991B1B" stroke-width="3"/></svg>`;
        // Linha Aberta
        html += `<svg width="44" height="44" viewBox="0 0 100 100"><polyline points="20,80 50,20 80,80" fill="none" stroke="#991B1B" stroke-width="4" stroke-linecap="round"/></svg>`;
        // Forma que se cruza (ampulheta / 8)
        html += `<svg width="44" height="44" viewBox="0 0 100 100"><polygon points="20,20 80,80 20,80 80,20" fill="#F87171" stroke="#991B1B" stroke-width="3"/></svg>`;
        html += `</div>`;
        html += `<div style="font-size: 11px; color: #B91C1C; text-align:center;">Curvas, contornos abertos ou linhas que se cruzam.</div>`;
        html += `</div>`;

        html += `</div>`;

        // REGRA DE IDENTIFICAÇÃO DO NOME
        html += `<div style="background: #FFFBEB; border: 1.5px solid #FCD34D; border-radius: 8px; padding: 8px 12px; font-size: 12px; color: #92400E; text-align: center;">`;
        html += `<b>Regra de Ouro:</b> O nome do polígono indica o número de lados ($n$). Em todo polígono simples: <b>Nº de Lados = Nº de Vértices = Nº de Ângulos Internos = n</b>.`;
        html += `</div>`;

        html += `</div>`;
    }

    // ABA 3: TREINO INTERATIVO (DESAFIO DE IDENTIFICAÇÃO)
    else if (s.activeTab === 'desafio') {
        const target = POLIGONOS_DATA_8ANO[s.quizIdx];
        const expDiag = (target.n * (target.n - 3)) / 2;
        const expSoma = (target.n - 2) * 180;

        let ladosCorr = s.in_lados !== '' ? parseInt(s.in_lados, 10) === target.n : null;
        let nomeCorr = s.in_nome !== '' ? s.in_nome.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') === target.nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') : null;
        let diagCorr = s.in_diagonais !== '' ? parseInt(s.in_diagonais, 10) === expDiag : null;
        let somaCorr = s.in_soma !== '' ? parseInt(s.in_soma, 10) === expSoma : null;

        const getQuizBox = (part, val, isCorr, minW, hint) => {
            let active = s.activePart === part;
            let col = isCorr === null ? 'var(--pencil-color)' : (isCorr ? '#10B981' : '#EF4444');
            let border = active ? '2px solid #4F46E5' : (isCorr === null ? '2px dashed #9CA3AF' : '2px solid transparent');
            let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
            return `<div style="display:inline-flex; flex-direction:column; align-items:center;">
                <div style="font-size: 11px; color: #6B7280; font-weight: 600; margin-bottom: 2px;">${hint}</div>
                <div onclick="clickPoligonos8AnoPart('${part}', event)" style="display:inline-flex; justify-content:center; align-items:center; min-width:${minW}; min-height:36px; padding: 0 10px; border-bottom: ${border}; background:${bg}; font-size:18px; font-weight:bold; color:${col}; cursor:pointer; border-radius:4px; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                    ${val === '' ? '&nbsp;' : val}
                </div>
            </div>`;
        };

        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 12px; align-items: center;">`;
        html += `<div style="display:flex; justify-content:space-between; width:100%; align-items:center;">`;
        html += `<div style="font-size: 14px; font-weight: 700; color: #4B5563;">Desafio ${s.quizIdx + 1} de ${POLIGONOS_DATA_8ANO.length}: Identifique o polígono abaixo</div>`;
        html += `<div style="font-size: 12px; color: #9CA3AF; font-weight: 600;">(Tab para alternar • Enter valida)</div>`;
        html += `</div>`;

        html += `<div style="display: flex; gap: 20px; width: 100%; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 16px; align-items: center; justify-content: space-around;">`;
        
        // FIGURA CENTRAL
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 6px;">`;
        html += generatePolygonSVG8Ano(target.n, target.color, 110, true);
        html += `<div style="font-size: 12px; font-weight: 700; color: #6B7280;">Conte os lados e vértices</div>`;
        html += `</div>`;

        // CAMPOS DE IDENTIFICAÇÃO
        html += `<div style="display: flex; flex-direction: column; gap: 10px; min-width: 320px;">`;
        html += `<div style="display:flex; gap:10px;">`;
        html += getQuizBox('in_lados', s.in_lados, ladosCorr, '70px', 'Nº de Lados (n)');
        html += getQuizBox('in_nome', s.in_nome, nomeCorr, '180px', 'Nome do Polígono');
        html += `</div>`;

        html += `<div style="display:flex; gap:10px;">`;
        html += getQuizBox('in_diagonais', s.in_diagonais, diagCorr, '110px', 'Diagonais [n(n-3)/2]');
        html += getQuizBox('in_soma', s.in_soma, somaCorr, '140px', 'Soma Ângulos [(n-2)·180°]');
        html += `</div>`;
        html += `</div>`;

        html += `</div>`;

        if (ladosCorr && nomeCorr && diagCorr && somaCorr) {
            html += `<div style="font-size: 14px; font-weight: 800; color: #10B981; text-align: center;">Excelente! Pressione Enter para ir para o próximo polígono.</div>`;
        } else {
            html += `<div style="font-size: 12px; color: #6B7280; text-align: center;">Preencha os 4 campos para validar as propriedades do polígono.</div>`;
        }
        html += `</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;

    s.el.style.border = '2px dashed var(--tool-border)';
    s.el.style.background = 'var(--tool-bg)';
    s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
}

// =========================================
// ÂNGULOS INTERNOS E EXTERNOS (8º ANO)
// =========================================
window.setAngIntExt8AnoTab = function(tab, event) {
    if (activeCalcState && activeCalcState.operator === 'ang-int-ext-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activeTab = tab;
        activeCalcState.activePart = tab === 'internos' ? 'si_t' : 'se_total';
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.selectAngIntExt8AnoPoly = function(idx, event) {
    if (activeCalcState && activeCalcState.operator === 'ang-int-ext-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.selectedPoly = idx;
        // Limpa respostas para novo cálculo no novo polígono
        activeCalcState.si_t = '';
        activeCalcState.si_total = '';
        activeCalcState.si_ai = '';
        activeCalcState.se_total = '';
        activeCalcState.se_ae = '';
        activeCalcState.se_rel = '';
        activeCalcState.activePart = activeCalcState.activeTab === 'internos' ? 'si_t' : 'se_total';
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.clickAngIntExt8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'ang-int-ext-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

// Gera os vértices com a rotação geométrica uniforme
function getPolygonVertices8Ano(n, cx, cy, r) {
    let offset = -Math.PI / 2;
    if (n === 4) offset = -Math.PI / 4;
    else if ([6, 8, 10, 12].includes(n)) offset = (Math.PI / n) - (Math.PI / 2);

    let vertices = [];
    for (let i = 0; i < n; i++) {
        let angle = offset + i * ((2 * Math.PI) / n);
        let x = Math.round((cx + r * Math.cos(angle)) * 10) / 10;
        let y = Math.round((cy + r * Math.sin(angle)) * 10) / 10;
        vertices.push({ x, y, angle });
    }
    return vertices;
}

// SVG DINÂMICO PARA ÂNGULOS INTERNOS (TRIANGULAÇÃO VISUAL)
function generateInternalAngleSVG8Ano(n, color) {
    let cx = 110, cy = 110, r = 85;
    let v = getPolygonVertices8Ano(n, cx, cy, r);
    let pts = v.map(p => `${p.x},${p.y}`).join(' ');

    let svg = `<svg width="220" height="220" viewBox="0 0 220 220" style="overflow:visible; filter:drop-shadow(0 4px 8px rgba(0,0,0,0.08));">`;
    
    // Cores alternadas suaves para os triângulos internos
    const triColors = ['rgba(239, 68, 68, 0.15)', 'rgba(59, 130, 246, 0.15)', 'rgba(16, 185, 129, 0.15)', 'rgba(245, 158, 11, 0.15)', 'rgba(139, 92, 246, 0.15)', 'rgba(236, 72, 153, 0.15)', 'rgba(20, 184, 166, 0.15)', 'rgba(99, 102, 241, 0.15)', 'rgba(234, 179, 8, 0.15)', 'rgba(168, 85, 247, 0.15)'];

    // Desenha cada triângulo partindo do vértice 0
    for (let i = 1; i < n - 1; i++) {
        let triPts = `${v[0].x},${v[0].y} ${v[i].x},${v[i].y} ${v[i+1].x},${v[i+1].y}`;
        svg += `<polygon points="${triPts}" fill="${triColors[(i-1) % triColors.length]}" stroke="#4F46E5" stroke-width="1.8" stroke-dasharray="4,3" />`;
        
        // Centróide para a etiqueta T1, T2, etc.
        let tx = Math.round((v[0].x + v[i].x + v[i+1].x) / 3);
        let ty = Math.round((v[0].y + v[i].y + v[i+1].y) / 3);
        svg += `<text x="${tx}" y="${ty + 4}" font-size="11" font-weight="900" fill="#4338CA" text-anchor="middle">T${i}</text>`;
    }

    // Contorno do Polígono
    svg += `<polygon points="${pts}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" />`;

    // Vértice mestre da triangulação em destaque
    svg += `<circle cx="${v[0].x}" cy="${v[0].y}" r="6" fill="#F59E0B" stroke="#B45309" stroke-width="2" />`;
    svg += `<text x="${v[0].x}" y="${v[0].y - 9}" font-size="10" font-weight="bold" fill="#B45309" text-anchor="middle">Vértice Base</text>`;

    // Restantes vértices
    for (let i = 1; i < n; i++) {
        svg += `<circle cx="${v[i].x}" cy="${v[i].y}" r="3.5" fill="#FFFFFF" stroke="#374151" stroke-width="1.8" />`;
    }

    svg += `</svg>`;
    return svg;
}

// SVG DINÂMICO PARA ÂNGULOS EXTERNOS (PROLONGAMENTOS DE LADO E ARCOS)
function generateExternalAngleSVG8Ano(n, color) {
    let cx = 110, cy = 110, r = 70;
    let v = getPolygonVertices8Ano(n, cx, cy, r);
    let pts = v.map(p => `${p.x},${p.y}`).join(' ');

    let svg = `<svg width="220" height="220" viewBox="0 0 220 220" style="overflow:visible; filter:drop-shadow(0 4px 8px rgba(0,0,0,0.08));">`;
    
    // Preenchimento do polígono
    svg += `<polygon points="${pts}" fill="${color}" fill-opacity="0.12" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" />`;

    // Prolongamentos dos lados e arcos externos
    for (let i = 0; i < n; i++) {
        let p1 = v[i];
        let p2 = v[(i + 1) % n];

        let dx = p2.x - p1.x;
        let dy = p2.y - p1.y;
        let len = Math.sqrt(dx * dx + dy * dy);
        let ux = dx / len;
        let uy = dy / len;

        // Ponto estendido além de p2
        let extLen = 28;
        let ex = Math.round(p2.x + ux * extLen);
        let ey = Math.round(p2.y + uy * extLen);

        // Linha tracejada do prolongamento
        svg += `<line x1="${p2.x}" y1="${p2.y}" x2="${ex}" y2="${ey}" stroke="#EF4444" stroke-width="2" stroke-dasharray="3,2" />`;
        
        // Ponto indicador do ângulo externo
        let midAngle = (p2.angle + p1.angle) / 2;
        let arcX = Math.round(p2.x + ux * 14 - uy * 10);
        let arcY = Math.round(p2.y + uy * 14 + ux * 10);
        svg += `<circle cx="${arcX}" cy="${arcY}" r="3" fill="#EF4444" />`;
        
        // Vértice do polígono
        svg += `<circle cx="${p2.x}" cy="${p2.y}" r="3.5" fill="#FFFFFF" stroke="#1F2937" stroke-width="1.8" />`;
    }

    svg += `<text x="${cx}" y="${cy + 5}" font-size="12" font-weight="900" fill="#EF4444" text-anchor="middle">&Sigma; = 360&deg;</text>`;
    svg += `</svg>`;
    return svg;
}

function handleAngIntExt8AnoKeydown(e) {
    const s = activeCalcState;
    const target = POLIGONOS_DATA_8ANO[s.selectedPoly];
    const n = target.n;

    // Valores teóricos calculados
    const expT = n - 2;
    const expSi = expT * 180;
    const expAi = Math.round((expSi / n) * 10) / 10;
    const expSe = 360;
    const expAe = Math.round((360 / n) * 10) / 10;

    if (e.key === 'Enter') {
        e.preventDefault();
        if (s.activeTab === 'internos') {
            let tOk = parseInt(s.si_t, 10) === expT;
            let siOk = parseInt(s.si_total, 10) === expSi;
            let uAi = parseFloat(s.si_ai.replace(',', '.'));
            let aiOk = Math.abs(uAi - expAi) < 0.2;

            if (tOk && siOk && aiOk) {
                // Alterna automaticamente para a aba de ângulos externos após completar a de internos
                s.activeTab = 'externos';
                s.activePart = 'se_total';
            }
        } else {
            let seOk = parseInt(s.se_total, 10) === expSe;
            let uAe = parseFloat(s.se_ae.replace(',', '.'));
            let aeOk = Math.abs(uAe - expAe) < 0.2;
            let uRel = parseFloat(s.se_rel.replace(',', '.'));
            let relOk = Math.abs(uRel - expAi) < 0.2;

            if (seOk && aeOk && relOk) {
                s.phase = 2;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let fields = s.activeTab === 'internos' ? ['si_t', 'si_total', 'si_ai'] : ['se_total', 'se_ae', 'se_rel'];
        let idx = fields.indexOf(s.activePart);
        if (idx === -1) idx = 0;
        if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
        else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (!s.activePart) return;
    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 6) val += e.key;
    } else if ((e.key === ',' || e.key === '.') && ['si_ai', 'se_ae', 'se_rel'].includes(s.activePart) && !val.includes(',')) {
        e.preventDefault();
        val += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    s[s.activePart] = val;
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderAngIntExt8AnoOverlay() {
    const s = activeCalcState;
    const sel = POLIGONOS_DATA_8ANO[s.selectedPoly];
    const n = sel.n;

    // Fórmulas e resultados fixos de apoio
    const expT = n - 2;
    const expSi = expT * 180;
    const expAi = Math.round((expSi / n) * 10) / 10;
    const expAiDisp = Number.isInteger(expAi) ? expAi.toString() : expAi.toString().replace('.', ',');
    const expSe = 360;
    const expAe = Math.round((360 / n) * 10) / 10;
    const expAeDisp = Number.isInteger(expAe) ? expAe.toString() : expAe.toString().replace('.', ',');

    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 18px; outline: none; width: 780px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getBox = (part, val, isCorrect, minW, hint = '', unit = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 2) border = '2px solid transparent'; 
        
        let labelHtml = hint ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${hint}</div>` : '';

        return `<div style="display:inline-flex; flex-direction:column; align-items:center;">
            ${labelHtml}
            <div style="display:flex; align-items:center; gap:2px;">
                <div onclick="clickAngIntExt8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 34px; padding: 0 8px; border-bottom: ${border}; background: ${bg}; font-size: 18px; font-weight: bold; color: ${col}; cursor: pointer; border-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                    ${val === '' ? '&nbsp;' : val}
                </div>
                ${unit ? `<span style="font-weight:bold; font-size:16px; color:#4B5563;">${unit}</span>` : ''}
            </div>
        </div>`;
    };

    // CABEÇALHO & SELETOR DE ABAS
    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 24px; font-weight: 800; color: #1F2937;">Ângulos Internos e Externos</div>`;
    html += `<span style="background: #EEF2FF; color: #4F46E5; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 12px; text-transform: uppercase;">8º Ano • Geometria</span>`;
    html += `</div>`;

    // ABAS
    html += `<div style="display:flex; gap:6px;">`;
    const tabs = [
        { id: 'internos', label: '1. Soma dos Âng. Internos (Sᵢ)' },
        { id: 'externos', label: '2. Soma dos Âng. Externos (Sₑ)' }
    ];
    tabs.forEach(t => {
        let isAct = s.activeTab === t.id;
        html += `<button onclick="setAngIntExt8AnoTab('${t.id}', event)" style="padding: 7px 14px; border-radius: 8px; border: none; font-size: 12px; font-weight: 800; cursor: pointer; transition: all 0.2s; background: ${isAct ? '#4F46E5' : '#F3F4F6'}; color: ${isAct ? '#FFFFFF' : '#4B5563'}; box-shadow: ${isAct ? '0 2px 5px rgba(79,70,229,0.3)' : 'none'};">${t.label}</button>`;
    });
    html += `</div>`;
    html += `</div>`;

    // CARROSSEL DINÂMICO DOS 10 POLÍGONOS (MEDIDAS FIXAS PRÉ-DEFINIDAS)
    html += `<div style="display: flex; gap: 8px; width: 100%; overflow-x: auto; padding: 6px 2px; scrollbar-width: thin;">`;
    POLIGONOS_DATA_8ANO.forEach((p, idx) => {
        let isSel = s.selectedPoly === idx;
        html += `<div onclick="selectAngIntExt8AnoPoly(${idx}, event)" style="display:flex; align-items:center; gap:6px; padding: 6px 12px; border-radius: 10px; cursor: pointer; white-space: nowrap; transition: all 0.15s; background: ${isSel ? p.color : '#F9FAFB'}; color: ${isSel ? '#FFFFFF' : '#374151'}; border: 1.5px solid ${isSel ? p.color : '#E5E7EB'}; font-size: 12px; font-weight: 700; box-shadow: ${isSel ? '0 2px 6px rgba(0,0,0,0.15)' : 'none'};">`;
        html += `<span>${p.nome}</span>`;
        html += `<span style="background:${isSel ? 'rgba(255,255,255,0.25)' : '#E5E7EB'}; padding: 1px 6px; border-radius: 10px; font-size: 10px;">${p.n}L</span>`;
        html += `</div>`;
    });
    html += `</div>`;

    // CORPO PRINCIPAL COM PAINEL DUPLO (SVG INTERATIVO + PASSO A PASSO)
    html += `<div style="display: grid; grid-template-columns: 240px 1fr; gap: 16px; width: 100%; align-items: stretch; margin-top: 4px;">`;

    // COLUNA DA ESQUERDA: DEMONSTRAÇÃO VISUAL
    html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px; gap: 8px;">`;
    if (s.activeTab === 'internos') {
        html += generateInternalAngleSVG8Ano(n, sel.color);
        html += `<div style="font-size: 11px; font-weight: 700; color: #4338CA; text-align: center; background: #EEF2FF; border-radius: 6px; padding: 4px 8px; width: 100%;">`;
        html += `<b>Triangulação:</b> ${expT} triângulo(s) formado(s)`;
        html += `</div>`;
    } else {
        html += generateExternalAngleSVG8Ano(n, sel.color);
        html += `<div style="font-size: 11px; font-weight: 700; color: #B91C1C; text-align: center; background: #FEF2F2; border-radius: 6px; padding: 4px 8px; width: 100%;">`;
        html += `<b>Giro Completo:</b> &Sigma; dos ângulos externos = 360&deg;`;
        html += `</div>`;
    }
    html += `</div>`;

    // COLUNA DA DIREITA: RESOLUÇÃO PASSO A PASSO
    html += `<div style="display: flex; flex-direction: column; gap: 10px; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px; justify-content: space-between;">`;

    if (s.activeTab === 'internos') {
        // ========================================================
        // PASSO A PASSO: ÂNGULOS INTERNOS
        // ========================================================
        let tOk = s.si_t !== '' ? parseInt(s.si_t, 10) === expT : null;
        let siOk = s.si_total !== '' ? parseInt(s.si_total, 10) === expSi : null;
        let uAi = parseFloat(s.si_ai.replace(',', '.'));
        let aiOk = s.si_ai !== '' ? Math.abs(uAi - expAi) < 0.2 : null;
        if (s.phase === 2) { tOk = true; siOk = true; aiOk = true; }

        html += `<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px dashed #D1D5DB; padding-bottom:6px;">`;
        html += `<div style="font-size: 15px; font-weight: 800; color: #4338CA;">Cálculo dos Ângulos Internos (${sel.nome})</div>`;
        html += `<div style="font-size: 12px; font-weight: 700; color: #6B7280; background: white; padding: 2px 8px; border-radius: 6px; border: 1px solid #E5E7EB;">n = ${n} lados</div>`;
        html += `</div>`;

        // Passo 1: Triângulos
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">1. Triângulos a partir de um vértice (n &minus; 2):</div>`;
        html += `<div style="display:flex; align-items:center; gap:6px; font-size:14px; font-weight:bold;">`;
        html += `<span>${n} &minus; 2 = </span>`;
        html += getBox('si_t', s.si_t, tOk, '42px', '');
        html += `</div>`;
        html += `</div>`;

        // Passo 2: Fórmula Si = (n-2) * 180°
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">2. Soma dos Ângulos Internos [Sᵢ = (n&minus;2)&middot;180&deg;]:</div>`;
        html += `<div style="display:flex; align-items:center; gap:6px; font-size:14px; font-weight:bold;">`;
        html += `<span>${expT} &times; 180&deg; = </span>`;
        html += getBox('si_total', s.si_total, siOk, '60px', '', '&deg;');
        html += `</div>`;
        html += `</div>`;

        // Passo 3: Ângulo Interno Regular
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">3. Cada Ângulo Interno Regular (aᵢ = Sᵢ / n):</div>`;
        html += `<div style="display:flex; align-items:center; gap:6px; font-size:14px; font-weight:bold;">`;
        html += `<span>${expSi}&deg; &divide; ${n} = </span>`;
        html += getBox('si_ai', s.si_ai, aiOk, '60px', '', '&deg;');
        html += `</div>`;
        html += `</div>`;

        // Resumo Pedagógico
        html += `<div style="background: #EEF2FF; border-left: 3px solid #4F46E5; border-radius: 6px; padding: 6px 10px; font-size: 11px; color: #3730A3;">`;
        html += `<b>Conclusão:</b> Todo polígono de <b>${n} lados</b> divide-se em <b>${expT} triângulos</b>. Como cada triângulo soma 180&deg;, a soma interna é sempre <b>${expSi}&deg;</b>.`;
        html += `</div>`;

    } else {
        // ========================================================
        // PASSO A PASSO: ÂNGULOS EXTERNOS
        // ========================================================
        let seOk = s.se_total !== '' ? parseInt(s.se_total, 10) === expSe : null;
        let uAe = parseFloat(s.se_ae.replace(',', '.'));
        let aeOk = s.se_ae !== '' ? Math.abs(uAe - expAe) < 0.2 : null;
        let uRel = parseFloat(s.se_rel.replace(',', '.'));
        let relOk = s.se_rel !== '' ? Math.abs(uRel - expAi) < 0.2 : null;
        if (s.phase === 2) { seOk = true; aeOk = true; relOk = true; }

        html += `<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px dashed #D1D5DB; padding-bottom:6px;">`;
        html += `<div style="font-size: 15px; font-weight: 800; color: #B91C1C;">Cálculo dos Ângulos Externos (${sel.nome})</div>`;
        html += `<div style="font-size: 12px; font-weight: 700; color: #6B7280; background: white; padding: 2px 8px; border-radius: 6px; border: 1px solid #E5E7EB;">n = ${n} lados</div>`;
        html += `</div>`;

        // Passo 1: Propriedade Invariante (Sempre 360°)
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">1. Soma dos Ângulos Externos (Sₑ invariante):</div>`;
        html += `<div style="display:flex; align-items:center; gap:6px; font-size:14px; font-weight:bold;">`;
        html += `<span>Sₑ = </span>`;
        html += getBox('se_total', s.se_total, seOk, '55px', '', '&deg;');
        html += `</div>`;
        html += `</div>`;

        // Passo 2: Ângulo Externo Regular
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">2. Cada Ângulo Externo Regular (aₑ = 360&deg; / n):</div>`;
        html += `<div style="display:flex; align-items:center; gap:6px; font-size:14px; font-weight:bold;">`;
        html += `<span>360&deg; &divide; ${n} = </span>`;
        html += getBox('se_ae', s.se_ae, aeOk, '60px', '', '&deg;');
        html += `</div>`;
        html += `</div>`;

        // Passo 3: Relação Suplementar (ai + ae = 180°)
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">3. Relação Suplementar (aᵢ = 180&deg; &minus; aₑ):</div>`;
        html += `<div style="display:flex; align-items:center; gap:6px; font-size:14px; font-weight:bold;">`;
        html += `<span>180&deg; &minus; ${expAeDisp}&deg; = </span>`;
        html += getBox('se_rel', s.se_rel, relOk, '60px', '', '&deg;');
        html += `</div>`;
        html += `</div>`;

        // Resumo Pedagógico
        html += `<div style="background: #FEF2F2; border-left: 3px solid #EF4444; border-radius: 6px; padding: 6px 10px; font-size: 11px; color: #991B1B;">`;
        html += `<b>Regra de Ouro:</b> Em <b>qualquer polígono convexo</b>, a soma externa é sempre exatamente <b>360&deg;</b>, e em cada vértice temos <b>aᵢ + aₑ = 180&deg;</b>.`;
        html += `</div>`;
    }

    html += `</div>`; // Fim coluna direita
    html += `</div>`; // Fim grid principal

    // RODAPÉ COM INSTRUÇÕES
    if (s.phase === 2) {
        html += `<div style="font-size: 13px; font-weight: bold; color: #10B981; margin-top: 4px;">Propriedades angulares demonstradas com sucesso e carimbadas no quadro!</div>`;
    } else {
        html += `<div style="font-size: 12px; color: #6B7280; margin-top: 4px;">(Escolha o polígono no topo. Tab alterna os campos • Enter valida o cálculo passo a passo)</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 2) {
        s.el.style.border = '2px solid #10B981';
        s.el.style.boxShadow = '0 10px 25px rgba(16,185,129,0.15)';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

// =========================================
// QUADRILÁTEROS - CARACTERÍSTICAS, ÁREA & ÂNGULOS (8º ANO)
// =========================================
const QUADRILATEROS_DATA_8ANO = [
    {
        id: 'quadrado',
        nome: 'Quadrado',
        color: '#DC2626',
        bg: '#FEF2F2',
        badge: 'Paralelogramo',
        lados: '4 lados congruentes (iguais) e paralelos dois a dois',
        angulos: '4 ângulos retos de 90° (equiângulo)',
        diagonais: 'Iguais, perpendiculares e cruzam-se no ponto médio',
        areaFormula: 'A = l²',
        perimFormula: 'P = 4 · l',
        params: { l: 6 },
        paramText: 'l = 6 cm',
        expArea: 36,
        areaSub: 'A = 6² = 36 cm²',
        expPerim: 24,
        perimSub: 'P = 4 · 6 = 24 cm',
        angles: [90, 90, 90, 90],
        missingIdx: 3
    },
    {
        id: 'retangulo',
        nome: 'Retângulo',
        color: '#2563EB',
        bg: '#EFF6FF',
        badge: 'Paralelogramo',
        lados: 'Lados opostos iguais e paralelos dois a dois',
        angulos: '4 ângulos retos de 90° (equiângulo)',
        diagonais: 'Iguais e cruzam-se no ponto médio',
        areaFormula: 'A = b · h',
        perimFormula: 'P = 2(b + h)',
        params: { b: 8, h: 5 },
        paramText: 'b = 8 cm, h = 5 cm',
        expArea: 40,
        areaSub: 'A = 8 · 5 = 40 cm²',
        expPerim: 26,
        perimSub: 'P = 2(8 + 5) = 26 cm',
        angles: [90, 90, 90, 90],
        missingIdx: 2
    },
    {
        id: 'losango',
        nome: 'Losango',
        color: '#D97706',
        bg: '#FFFBEB',
        badge: 'Paralelogramo',
        lados: '4 lados congruentes (iguais) e paralelos dois a dois',
        angulos: 'Ângulos opostos iguais',
        diagonais: 'Perpendiculares entre si e bissetrizes dos ângulos internos',
        areaFormula: 'A = (D · d) / 2',
        perimFormula: 'P = 4 · l',
        params: { D: 10, d: 6, l: 5 },
        paramText: 'D = 10 cm, d = 6 cm, l = 5 cm',
        expArea: 30,
        areaSub: 'A = (10 · 6) / 2 = 30 cm²',
        expPerim: 20,
        perimSub: 'P = 4 · 5 = 20 cm',
        angles: [120, 60, 120, 60],
        missingIdx: 1
    },
    {
        id: 'paralelogramo',
        nome: 'Paralelogramo',
        color: '#7C3AED',
        bg: '#F5F3FF',
        badge: 'Paralelogramo',
        lados: 'Lados opostos iguais e paralelos dois a dois',
        angulos: 'Ângulos opostos iguais (consecutivos somam 180°)',
        diagonais: 'Cruzam-se mutuamente nos respetivos pontos médios',
        areaFormula: 'A = b · h',
        perimFormula: 'P = 2(a + b)',
        params: { b: 9, h: 4, a: 5 },
        paramText: 'b = 9 cm, h = 4 cm, lado a = 5 cm',
        expArea: 36,
        areaSub: 'A = 9 · 4 = 36 cm²',
        expPerim: 28,
        perimSub: 'P = 2(5 + 9) = 28 cm',
        angles: [110, 70, 110, 70],
        missingIdx: 3
    },
    {
        id: 'trapezio_geral',
        nome: 'Trapézio (Geral)',
        color: '#EA580C',
        bg: '#FFF7ED',
        badge: 'Trapézio',
        lados: 'Apenas um par de lados paralelos (Base Maior B e Base Menor b)',
        angulos: 'Os ângulos adjacentes ao mesmo lado não paralelo somam 180°',
        diagonais: 'Cruzam-se no interior sem propriedades de simetria',
        areaFormula: 'A = [(B + b) · h] / 2',
        perimFormula: 'P = B + b + L₁ + L₂',
        params: { B: 12, b: 6, h: 5, l1: 6, l2: 7 },
        paramText: 'B = 12 cm, b = 6 cm, h = 5 cm, lados oblíquos: 6 cm e 7 cm',
        expArea: 45,
        areaSub: 'A = [(12 + 6) · 5] / 2 = 45 cm²',
        expPerim: 31,
        perimSub: 'P = 12 + 6 + 6 + 7 = 31 cm',
        angles: [75, 105, 120, 60],
        missingIdx: 2
    },
    {
        id: 'trapezio_iso',
        nome: 'Trapézio Isósceles',
        color: '#0D9488',
        bg: '#F0FDFA',
        badge: 'Trapézio',
        lados: 'Um par de bases paralelas e lados não paralelos iguais',
        angulos: 'Os dois ângulos da base maior são iguais (e os da base menor também)',
        diagonais: 'Diagonais congruentes (possuem exatamente a mesma medida)',
        areaFormula: 'A = [(B + b) · h] / 2',
        perimFormula: 'P = B + b + 2 · L',
        params: { B: 12, b: 6, h: 4, l: 5 },
        paramText: 'B = 12 cm, b = 6 cm, h = 4 cm, lado não paralelo L = 5 cm',
        expArea: 36,
        areaSub: 'A = [(12 + 6) · 4] / 2 = 36 cm²',
        expPerim: 28,
        perimSub: 'P = 12 + 6 + 2(5) = 28 cm',
        angles: [65, 115, 115, 65],
        missingIdx: 1
    },
    {
        id: 'trapezio_ret',
        nome: 'Trapézio Retângulo',
        color: '#DB2777',
        bg: '#FDF2F8',
        badge: 'Trapézio',
        lados: 'Um par de lados paralelos e um lado oblíquo perpendicular às bases',
        angulos: 'Possui exatamente dois ângulos retos de 90°',
        diagonais: 'Possuem medidas diferentes',
        areaFormula: 'A = [(B + b) · h] / 2',
        perimFormula: 'P = B + b + h + L',
        params: { B: 10, b: 6, h: 4, l: 5 },
        paramText: 'B = 10 cm, b = 6 cm, h = 4 cm, lado oblíquo L = 5 cm',
        expArea: 32,
        areaSub: 'A = [(10 + 6) · 4] / 2 = 32 cm²',
        expPerim: 25,
        perimSub: 'P = 10 + 6 + 4 + 5 = 25 cm',
        angles: [90, 90, 130, 50],
        missingIdx: 3
    },
    {
        id: 'trapezio_esc',
        nome: 'Trapézio Escaleno',
        color: '#16A34A',
        bg: '#F0FDF4',
        badge: 'Trapézio',
        lados: 'Lados não paralelos com medidas totalmente diferentes',
        angulos: 'Os 4 ângulos internos possuem medidas diferentes',
        diagonais: 'Diagonais desiguais',
        areaFormula: 'A = [(B + b) · h] / 2',
        perimFormula: 'P = B + b + L₁ + L₂',
        params: { B: 14, b: 6, h: 4, l1: 5, l2: 6 },
        paramText: 'B = 14 cm, b = 6 cm, h = 4 cm, lados: 5 cm e 6 cm',
        expArea: 40,
        areaSub: 'A = [(14 + 6) · 4] / 2 = 40 cm²',
        expPerim: 31,
        perimSub: 'P = 14 + 6 + 5 + 6 = 31 cm',
        angles: [70, 110, 125, 55],
        missingIdx: 2
    },
    {
        id: 'deltoide',
        nome: 'Deltoide (Pipa)',
        color: '#9333EA',
        bg: '#FAF5FF',
        badge: 'Não Paralelogramo',
        lados: 'Dois pares de lados adjacentes congruentes (iguais)',
        angulos: 'Um par de ângulos opostos congruentes (entre lados desiguais)',
        diagonais: 'Perpendiculares; a diagonal maior é bissetriz e eixo de simetria',
        areaFormula: 'A = (D · d) / 2',
        perimFormula: 'P = 2(a + b)',
        params: { D: 12, d: 8, a: 5, b: 7 },
        paramText: 'D = 12 cm, d = 8 cm, lados: 5 cm e 7 cm',
        expArea: 48,
        areaSub: 'A = (12 · 8) / 2 = 48 cm²',
        expPerim: 24,
        perimSub: 'P = 2(5 + 7) = 24 cm',
        angles: [80, 110, 60, 110],
        missingIdx: 1
    }
];

window.setQuadrilateros8AnoTab = function(tab, event) {
    if (activeCalcState && activeCalcState.operator === 'quadrilateros-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activeTab = tab;
        activeCalcState.activePart = tab === 'calculo' ? 'calc_area' : (tab === 'angulos' ? 'ang_soma' : '');
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.selectQuadrilatero8AnoItem = function(idx, event) {
    if (activeCalcState && activeCalcState.operator === 'quadrilateros-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.selectedQuad = idx;
        activeCalcState.calc_area = '';
        activeCalcState.calc_perim = '';
        activeCalcState.ang_soma = '';
        activeCalcState.ang_x = '';
        activeCalcState.activePart = activeCalcState.activeTab === 'calculo' ? 'calc_area' : (activeCalcState.activeTab === 'angulos' ? 'ang_soma' : '');
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.clickQuadrilateros8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'quadrilateros-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function generateQuadSVG8Ano(id, color, size = 70, withDetails = false) {
    let svg = `<svg width="${size}" height="${size}" viewBox="0 0 100 100" style="overflow:visible; filter:drop-shadow(0 2px 4px rgba(0,0,0,0.1));">`;
    let pts = '';
    let extras = '';

    if (id === 'quadrado') {
        pts = '22,22 78,22 78,78 22,78';
        if (withDetails) {
            extras += `<rect x="22" y="22" width="10" height="10" fill="none" stroke="${color}" stroke-width="1.5" />`;
            extras += `<rect x="68" y="22" width="10" height="10" fill="none" stroke="${color}" stroke-width="1.5" />`;
            extras += `<rect x="68" y="68" width="10" height="10" fill="none" stroke="${color}" stroke-width="1.5" />`;
            extras += `<rect x="22" y="68" width="10" height="10" fill="none" stroke="${color}" stroke-width="1.5" />`;
            extras += `<text x="50" y="16" font-size="11" font-weight="bold" fill="#1F2937" text-anchor="middle">L</text>`;
            extras += `<text x="14" y="54" font-size="11" font-weight="bold" fill="#1F2937" text-anchor="middle">L</text>`;
        }
    } else if (id === 'retangulo') {
        pts = '14,28 86,28 86,72 14,72';
        if (withDetails) {
            extras += `<rect x="14" y="28" width="8" height="8" fill="none" stroke="${color}" stroke-width="1.5" />`;
            extras += `<rect x="78" y="28" width="8" height="8" fill="none" stroke="${color}" stroke-width="1.5" />`;
            extras += `<rect x="78" y="64" width="8" height="8" fill="none" stroke="${color}" stroke-width="1.5" />`;
            extras += `<rect x="14" y="64" width="8" height="8" fill="none" stroke="${color}" stroke-width="1.5" />`;
            extras += `<text x="50" y="22" font-size="11" font-weight="bold" fill="#1F2937" text-anchor="middle">b</text>`;
            extras += `<text x="8" y="54" font-size="11" font-weight="bold" fill="#1F2937" text-anchor="middle">h</text>`;
        }
    } else if (id === 'losango') {
        pts = '50,15 86,50 50,85 14,50';
        if (withDetails) {
            extras += `<line x1="50" y1="15" x2="50" y2="85" stroke="#4B5563" stroke-width="1.5" stroke-dasharray="3,2" />`;
            extras += `<line x1="14" y1="50" x2="86" y2="50" stroke="#4B5563" stroke-width="1.5" stroke-dasharray="3,2" />`;
            extras += `<text x="54" y="46" font-size="10" font-weight="bold" fill="#1F2937">D</text>`;
            extras += `<text x="70" y="60" font-size="10" font-weight="bold" fill="#1F2937">d</text>`;
        }
    } else if (id === 'paralelogramo') {
        pts = '32,26 92,26 68,74 8,74';
        if (withDetails) {
            extras += `<line x1="32" y1="26" x2="32" y2="74" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="3,2" />`;
            extras += `<rect x="32" y="66" width="8" height="8" fill="none" stroke="#DC2626" stroke-width="1.5" />`;
            extras += `<text x="26" y="52" font-size="10" font-weight="bold" fill="#DC2626">h</text>`;
            extras += `<text x="40" y="86" font-size="11" font-weight="bold" fill="#1F2937">b</text>`;
        }
    } else if (id === 'trapezio_geral') {
        pts = '30,26 70,26 88,74 12,74';
        if (withDetails) {
            extras += `<line x1="30" y1="26" x2="30" y2="74" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="3,2" />`;
            extras += `<rect x="30" y="66" width="8" height="8" fill="none" stroke="#DC2626" stroke-width="1.5" />`;
            extras += `<text x="50" y="20" font-size="11" font-weight="bold" fill="#1F2937" text-anchor="middle">b</text>`;
            extras += `<text x="50" y="88" font-size="11" font-weight="bold" fill="#1F2937" text-anchor="middle">B</text>`;
            extras += `<text x="24" y="52" font-size="10" font-weight="bold" fill="#DC2626">h</text>`;
        }
    } else if (id === 'trapezio_iso') {
        pts = '28,26 72,26 86,74 14,74';
        if (withDetails) {
            extras += `<line x1="28" y1="26" x2="28" y2="74" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="3,2" />`;
            extras += `<rect x="28" y="66" width="8" height="8" fill="none" stroke="#DC2626" stroke-width="1.5" />`;
            extras += `<text x="50" y="20" font-size="11" font-weight="bold" fill="#1F2937" text-anchor="middle">b</text>`;
            extras += `<text x="50" y="88" font-size="11" font-weight="bold" fill="#1F2937" text-anchor="middle">B</text>`;
            extras += `<text x="22" y="52" font-size="10" font-weight="bold" fill="#DC2626">h</text>`;
        }
    } else if (id === 'trapezio_ret') {
        pts = '20,26 72,26 88,74 20,74';
        if (withDetails) {
            extras += `<rect x="20" y="26" width="8" height="8" fill="none" stroke="${color}" stroke-width="1.5" />`;
            extras += `<rect x="20" y="66" width="8" height="8" fill="none" stroke="${color}" stroke-width="1.5" />`;
            extras += `<text x="12" y="52" font-size="10" font-weight="bold" fill="#DC2626">h</text>`;
            extras += `<text x="46" y="20" font-size="11" font-weight="bold" fill="#1F2937">b</text>`;
            extras += `<text x="50" y="88" font-size="11" font-weight="bold" fill="#1F2937">B</text>`;
        }
    } else if (id === 'trapezio_esc') {
        pts = '36,26 68,26 90,74 14,74';
        if (withDetails) {
            extras += `<line x1="36" y1="26" x2="36" y2="74" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="3,2" />`;
            extras += `<rect x="36" y="66" width="8" height="8" fill="none" stroke="#DC2626" stroke-width="1.5" />`;
            extras += `<text x="52" y="20" font-size="11" font-weight="bold" fill="#1F2937">b</text>`;
            extras += `<text x="50" y="88" font-size="11" font-weight="bold" fill="#1F2937">B</text>`;
            extras += `<text x="30" y="52" font-size="10" font-weight="bold" fill="#DC2626">h</text>`;
        }
    } else if (id === 'deltoide') {
        pts = '50,15 82,44 50,85 18,44';
        if (withDetails) {
            extras += `<line x1="50" y1="15" x2="50" y2="85" stroke="#4B5563" stroke-width="1.5" stroke-dasharray="3,2" />`;
            extras += `<line x1="18" y1="44" x2="82" y2="44" stroke="#4B5563" stroke-width="1.5" stroke-dasharray="3,2" />`;
            extras += `<text x="54" y="38" font-size="10" font-weight="bold" fill="#1F2937">D</text>`;
            extras += `<text x="68" y="56" font-size="10" font-weight="bold" fill="#1F2937">d</text>`;
        }
    }

    svg += `<polygon points="${pts}" fill="${color}" fill-opacity="${withDetails ? '0.18' : '0.9'}" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" />`;
    svg += extras;
    svg += `</svg>`;
    return svg;
}

function handleQuadrilateros8AnoKeydown(e) {
    const s = activeCalcState;
    const cur = QUADRILATEROS_DATA_8ANO[s.selectedQuad];

    if (s.activeTab === 'galeria') {
        if (['ArrowRight', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            s.selectedQuad = (s.selectedQuad + 1) % QUADRILATEROS_DATA_8ANO.length;
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }
        if (['ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.selectedQuad = (s.selectedQuad - 1 + QUADRILATEROS_DATA_8ANO.length) % QUADRILATEROS_DATA_8ANO.length;
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }
    } else if (s.activeTab === 'calculo') {
        if (e.key === 'Enter') {
            e.preventDefault();
            let areaOk = parseInt(s.calc_area, 10) === cur.expArea;
            let perimOk = parseInt(s.calc_perim, 10) === cur.expPerim;

            if (areaOk && perimOk) {
                s.phase = 2;
                setTimeout(() => finalizeCalc(), 100);
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.activePart = s.activePart === 'calc_area' ? 'calc_perim' : 'calc_area';
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (!s.activePart) return;
        let val = s[s.activePart] || '';

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 5) val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;

        s[s.activePart] = val;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    } else if (s.activeTab === 'angulos') {
        let knownSum = cur.angles.reduce((acc, val, i) => i !== cur.missingIdx ? acc + val : acc, 0);
        let expX = cur.angles[cur.missingIdx];

        if (e.key === 'Enter') {
            e.preventDefault();
            let somaOk = parseInt(s.ang_soma, 10) === knownSum;
            let xOk = parseInt(s.ang_x, 10) === expX;

            if (somaOk && xOk) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            s.activePart = s.activePart === 'ang_soma' ? 'ang_x' : 'ang_soma';
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (!s.activePart) return;
        let val = s[s.activePart] || '';

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 5) val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;

        s[s.activePart] = val;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
}

function renderQuadrilateros8AnoOverlay() {
    const s = activeCalcState;
    const cur = QUADRILATEROS_DATA_8ANO[s.selectedQuad];

    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 18px; outline: none; width: 780px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getBox = (part, val, isCorrect, minW, hint = '', unit = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase > 1) border = '2px solid transparent'; 
        
        let labelHtml = hint ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${hint}</div>` : '';

        return `<div style="display:inline-flex; flex-direction:column; align-items:center;">
            ${labelHtml}
            <div style="display:flex; align-items:center; gap:3px;">
                <div onclick="clickQuadrilateros8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 34px; padding: 0 8px; border-bottom: ${border}; background: ${bg}; font-size: 18px; font-weight: bold; color: ${col}; cursor: pointer; border-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                    ${val === '' ? '&nbsp;' : val}
                </div>
                ${unit ? `<span style="font-weight:bold; font-size:15px; color:#4B5563;">${unit}</span>` : ''}
            </div>
        </div>`;
    };

    // CABEÇALHO DA FERRAMENTA & NAVEGAÇÃO DE ABAS
    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 24px; font-weight: 800; color: #1F2937;">Quadriláteros</div>`;
    html += `<span style="background: #EEF2FF; color: #4F46E5; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 12px; text-transform: uppercase;">8º Ano • Geometria</span>`;
    html += `</div>`;

    // ABAS PEDAGÓGICAS
    html += `<div style="display:flex; gap:6px;">`;
    const tabs = [
        { id: 'galeria', label: '1. Galeria & Características (9 Formas)' },
        { id: 'calculo', label: '2. Cálculo de Área & Perímetro' },
        { id: 'angulos', label: '3. Soma dos Ângulos (360°)' }
    ];
    tabs.forEach(t => {
        let isAct = s.activeTab === t.id;
        html += `<button onclick="setQuadrilateros8AnoTab('${t.id}', event)" style="padding: 7px 12px; border-radius: 8px; border: none; font-size: 12px; font-weight: 800; cursor: pointer; transition: all 0.2s; background: ${isAct ? '#4F46E5' : '#F3F4F6'}; color: ${isAct ? '#FFFFFF' : '#4B5563'}; box-shadow: ${isAct ? '0 2px 5px rgba(79,70,229,0.3)' : 'none'};">${t.label}</button>`;
    });
    html += `</div>`;
    html += `</div>`;

    // NOTA FIXA DO QUADRO (DAS IMAGENS DE REFERÊNCIA)
    html += `<div style="display: flex; justify-content: space-between; align-items: center; width: 100%; background: #FEF3C7; border: 1.5px dashed #F59E0B; border-radius: 10px; padding: 6px 14px;">`;
    html += `<div style="font-size: 12px; font-weight: 800; color: #B45309; text-transform: uppercase;">Propriedade Geral Fundamental:</div>`;
    html += `<div style="font-size: 12px; font-weight: 700; color: #92400E;">Todo quadrilátero possui <b>4 lados</b>, <b>4 vértices</b>, <b>4 ângulos</b> e a soma dos ângulos internos é <b>Sᵢ = 360°</b>.</div>`;
    html += `</div>`;

    // ABA 1: GALERIA E CARACTERÍSTICAS COMPLETAS (9 FORMAS)
    if (s.activeTab === 'galeria') {
        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 12px;">`;
        
        // GRELHA DOS 9 QUADRILÁTEROS
        html += `<div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; width: 100%;">`;
        QUADRILATEROS_DATA_8ANO.forEach((q, idx) => {
            let isSel = s.selectedQuad === idx;
            html += `<div onclick="selectQuadrilatero8AnoItem(${idx}, event)" style="display:flex; flex-direction:column; align-items:center; gap:4px; padding: 8px 4px; border-radius: 10px; cursor: pointer; transition: all 0.15s; background: ${isSel ? q.bg : '#F9FAFB'}; border: 2px solid ${isSel ? q.color : '#E5E7EB'}; transform: ${isSel ? 'scale(1.04)' : 'scale(1)'}; box-shadow: ${isSel ? '0 4px 8px rgba(0,0,0,0.08)' : 'none'};">`;
            html += generateQuadSVG8Ano(q.id, q.color, 46);
            html += `<div style="font-size: 11px; font-weight: 800; color: #1F2937; text-align: center; white-space: nowrap;">${q.nome}</div>`;
            html += `<span style="font-size: 9px; font-weight: 700; color: ${q.color}; background: white; padding: 1px 6px; border-radius: 4px; border: 1px solid #E5E7EB;">${q.badge}</span>`;
            html += `</div>`;
        });
        html += `</div>`;

        // RAIO-X PEDAGÓGICO COMPLETO DO QUADRILÁTERO SELECIONADO
        html += `<div style="display: grid; grid-template-columns: 200px 1fr; gap: 14px; width: 100%; border: 2px solid ${cur.color}; background: ${cur.bg}; border-radius: 12px; padding: 14px; align-items: center;">`;
        
        // Figura Ilustrada com Medidas e Ângulos
        html += `<div style="display:flex; flex-direction:column; align-items:center; gap:6px;">`;
        html += generateQuadSVG8Ano(cur.id, cur.color, 120, true);
        html += `<div style="font-size: 11px; font-weight: 800; color: ${cur.color};">${cur.paramText}</div>`;
        html += `</div>`;

        // Ficha Técnica Completa
        html += `<div style="display: flex; flex-direction: column; gap: 6px;">`;
        html += `<div style="display:flex; justify-content:space-between; align-items:center;">`;
        html += `<div style="font-size: 20px; font-weight: 900; color: ${cur.color};">${cur.nome}</div>`;
        html += `<div style="background: white; padding: 2px 10px; border-radius: 6px; font-size: 11px; font-weight: 800; color: #374151; border: 1px solid #E5E7EB;">Classificação: <b>${cur.badge}</b></div>`;
        html += `</div>`;

        html += `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 12px; font-weight: 600; color: #374151;">`;
        html += `<div style="background: white; padding: 6px 8px; border-radius: 6px; border-left: 3px solid ${cur.color};"><b>Lados:</b> ${cur.lados}</div>`;
        html += `<div style="background: white; padding: 6px 8px; border-radius: 6px; border-left: 3px solid ${cur.color};"><b>Ângulos:</b> ${cur.angulos}</div>`;
        html += `<div style="background: white; padding: 6px 8px; border-radius: 6px; border-left: 3px solid ${cur.color};"><b>Diagonais:</b> ${cur.diagonais}</div>`;
        html += `<div style="background: white; padding: 6px 8px; border-radius: 6px; border-left: 3px solid ${cur.color};"><b>Área:</b> <b style="color:${cur.color};">${cur.areaFormula}</b> | <b>P:</b> ${cur.perimFormula}</div>`;
        html += `</div>`;

        html += `</div>`;
        html += `</div>`;

        html += `<div style="font-size: 11px; color: #6B7280; text-align: center;">(Clique em qualquer quadrilátero ou use as setas do teclado para explorar suas características completas)</div>`;
        html += `</div>`;
    }

    // ABA 2: CÁLCULO PASSO A PASSO DE ÁREA E PERÍMETRO
    else if (s.activeTab === 'calculo') {
        let areaOk = s.calc_area !== '' ? parseInt(s.calc_area, 10) === cur.expArea : null;
        let perimOk = s.calc_perim !== '' ? parseInt(s.calc_perim, 10) === cur.expPerim : null;
        if (s.phase === 2) { areaOk = true; perimOk = true; }

        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 12px;">`;

        // SELETOR RÁPIDO DO QUADRILÁTERO PARA CÁLCULO
        html += `<div style="display: flex; gap: 6px; width: 100%; overflow-x: auto; padding-bottom: 4px;">`;
        QUADRILATEROS_DATA_8ANO.forEach((q, idx) => {
            let isSel = s.selectedQuad === idx;
            html += `<button onclick="selectQuadrilatero8AnoItem(${idx}, event)" style="padding: 5px 10px; border-radius: 8px; border: 1.5px solid ${isSel ? q.color : '#E5E7EB'}; background: ${isSel ? q.color : '#FFFFFF'}; color: ${isSel ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer; white-space: nowrap;">${q.nome}</button>`;
        });
        html += `</div>`;

        // GRELHA DE RESOLUÇÃO (ILUSTRAÇÃO + ETAPAS)
        html += `<div style="display: grid; grid-template-columns: 220px 1fr; gap: 16px; width: 100%; align-items: stretch;">`;
        
        // Figura do Problema
        html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 12px; gap: 6px;">`;
        html += generateQuadSVG8Ano(cur.id, cur.color, 120, true);
        html += `<div style="font-size: 13px; font-weight: 900; color: ${cur.color};">${cur.nome}</div>`;
        html += `<div style="font-size: 11px; font-weight: 700; color: #4B5563; text-align: center;">${cur.paramText}</div>`;
        html += `</div>`;

        // Painel Passo a Passo
        html += `<div style="display: flex; flex-direction: column; gap: 8px; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px; justify-content: space-between;">`;
        
        // Passo 1: Identificação dos Dados
        html += `<div style="background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 6px 12px; font-size: 12px; color: #374151;">`;
        html += `<b>1. Medidas dadas:</b> ${cur.paramText}`;
        html += `</div>`;

        // Passo 2: Cálculo da Área
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">`;
        html += `<div>2. Área [Fórmula: <b>${cur.areaFormula}</b>]:</div>`;
        html += `<div style="font-size: 11px; color: #6B7280;">Substituição: ${cur.areaSub.split('=')[1]}</div>`;
        html += `</div>`;
        html += getBox('calc_area', s.calc_area, areaOk, '60px', '', 'cm²');
        html += `</div>`;

        // Passo 3: Cálculo do Perímetro
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">`;
        html += `<div>3. Perímetro [Fórmula: <b>${cur.perimFormula}</b>]:</div>`;
        html += `<div style="font-size: 11px; color: #6B7280;">Soma dos 4 lados: ${cur.perimSub.split('=')[1]}</div>`;
        html += `</div>`;
        html += getBox('calc_perim', s.calc_perim, perimOk, '60px', '', 'cm');
        html += `</div>`;

        // Conclusão
        html += `<div style="background: #ECFDF5; border-left: 3px solid #10B981; border-radius: 6px; padding: 6px 10px; font-size: 11px; color: #065F46;">`;
        html += `<b>Resultado:</b> Área = <b>${cur.expArea} cm²</b> e Perímetro = <b>${cur.expPerim} cm</b>.`;
        html += `</div>`;

        html += `</div>`;
        html += `</div>`;

        if (areaOk && perimOk) {
            html += `<div style="font-size: 13px; font-weight: bold; color: #10B981; text-align: center;">Cálculos corretos! Pressione Enter para carimbar no quadro.</div>`;
        } else {
            html += `<div style="font-size: 11px; color: #6B7280; text-align: center;">(Preencha a Área e o Perímetro. Tab alterna os campos • Enter valida)</div>`;
        }
        html += `</div>`;
    }

    // ABA 3: SOMA DOS ÂNGULOS INTERNOS (360°) - ENCONTRAR O ÂNGULO DESCONHECIDO (x)
    else if (s.activeTab === 'angulos') {
        let knownSum = cur.angles.reduce((acc, val, i) => i !== cur.missingIdx ? acc + val : acc, 0);
        let expX = cur.angles[cur.missingIdx];

        let somaOk = s.ang_soma !== '' ? parseInt(s.ang_soma, 10) === knownSum : null;
        let xOk = s.ang_x !== '' ? parseInt(s.ang_x, 10) === expX : null;
        if (s.phase === 3) { somaOk = true; xOk = true; }

        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 12px;">`;

        // SELETOR RÁPIDO DO QUADRILÁTERO
        html += `<div style="display: flex; gap: 6px; width: 100%; overflow-x: auto; padding-bottom: 4px;">`;
        QUADRILATEROS_DATA_8ANO.forEach((q, idx) => {
            let isSel = s.selectedQuad === idx;
            html += `<button onclick="selectQuadrilatero8AnoItem(${idx}, event)" style="padding: 5px 10px; border-radius: 8px; border: 1.5px solid ${isSel ? q.color : '#E5E7EB'}; background: ${isSel ? q.color : '#FFFFFF'}; color: ${isSel ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer; white-space: nowrap;">${q.nome}</button>`;
        });
        html += `</div>`;

        // GRELHA DO PROBLEMA ANGULAR
        html += `<div style="display: grid; grid-template-columns: 220px 1fr; gap: 16px; width: 100%; align-items: stretch;">`;
        
        // Figura do Quadrilátero com os 4 Ângulos
        html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 12px; gap: 8px;">`;
        html += generateQuadSVG8Ano(cur.id, cur.color, 110, true);
        
        html += `<div style="display:flex; flex-wrap:wrap; justify-content:center; gap:4px; font-size:11px; font-weight:bold;">`;
        cur.angles.forEach((ang, i) => {
            if (i === cur.missingIdx) {
                html += `<span style="background:#EF4444; color:white; padding:2px 8px; border-radius:4px;">&ang;${String.fromCharCode(65+i)} = x (?)</span>`;
            } else {
                html += `<span style="background:#E5E7EB; color:#374151; padding:2px 8px; border-radius:4px;">&ang;${String.fromCharCode(65+i)} = ${ang}&deg;</span>`;
            }
        });
        html += `</div>`;
        html += `</div>`;

        // Resolução Algébrica Passo a Passo
        html += `<div style="display: flex; flex-direction: column; gap: 8px; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px; justify-content: space-between;">`;
        
        // Passo 1: Montar a Equação Fundamental
        let knownExpr = cur.angles.map((ang, i) => i === cur.missingIdx ? 'x' : `${ang}°`).join(' + ');
        html += `<div style="background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 6px 12px; font-size: 12px; color: #374151;">`;
        html += `<b>1. Equação dos Ângulos:</b> ${knownExpr} = <b>360°</b>`;
        html += `</div>`;

        // Passo 2: Somar os Ângulos Conhecidos
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">2. Soma dos 3 ângulos conhecidos:</div>`;
        html += getBox('ang_soma', s.ang_soma, somaOk, '60px', '', '&deg;');
        html += `</div>`;

        // Passo 3: Isolar x e Encontrar o Valor
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">`;
        html += `<div>3. Calcular o ângulo desconhecido (x):</div>`;
        html += `<div style="font-size: 11px; color: #6B7280;">x = 360° &minus; ${knownSum}°</div>`;
        html += `</div>`;
        html += getBox('ang_x', s.ang_x, xOk, '60px', '', '&deg;');
        html += `</div>`;

        // Fecho Pedagógico
        html += `<div style="background: #EFF6FF; border-left: 3px solid #2563EB; border-radius: 6px; padding: 6px 10px; font-size: 11px; color: #1E40AF;">`;
        html += `<b>Verificação:</b> ${knownSum}° + <b>${expX}°</b> = <b>360°</b>. A propriedade dos quadriláteros foi comprovada!`;
        html += `</div>`;

        html += `</div>`;
        html += `</div>`;

        if (somaOk && xOk) {
            html += `<div style="font-size: 13px; font-weight: bold; color: #10B981; text-align: center;">Ângulo descoberto com sucesso! Pressione Enter para carimbar.</div>`;
        } else {
            html += `<div style="font-size: 11px; color: #6B7280; text-align: center;">(Some os 3 ângulos e subtraia de 360°. Tab alterna os campos • Enter valida)</div>`;
        }
        html += `</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase > 1) {
        s.el.style.border = '2px solid #10B981';
        s.el.style.boxShadow = '0 10px 25px rgba(16,185,129,0.15)';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

// =========================================
// TRANSFORMAÇÕES GEOMÉTRICAS NO PLANO (8º ANO)
// =========================================
window.setTransf8AnoTab = function(tab, event) {
    if (activeCalcState && activeCalcState.operator === 'transf-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activeTab = tab;
        activeCalcState.in_ax = ''; activeCalcState.in_ay = '';
        activeCalcState.in_bx = ''; activeCalcState.in_by = '';
        activeCalcState.in_cx = ''; activeCalcState.in_cy = '';
        activeCalcState.activePart = 'in_ax';
        activeCalcState.phase = 1;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.setTransf8AnoSubOption = function(key, val, event) {
    if (activeCalcState && activeCalcState.operator === 'transf-8ano') {
        if (event) event.stopPropagation();
        activeCalcState[key] = val;
        activeCalcState.in_ax = ''; activeCalcState.in_ay = '';
        activeCalcState.in_bx = ''; activeCalcState.in_by = '';
        activeCalcState.in_cx = ''; activeCalcState.in_cy = '';
        activeCalcState.activePart = 'in_ax';
        activeCalcState.phase = 1;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.clickTransf8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'transf-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function getTransfExpectedCoords8Ano(s) {
    let A = { x: 2, y: 1 };
    let B = { x: 5, y: 1 };
    let C = { x: 2, y: 4 };

    let ruleName = '';
    let ruleFormula = '';
    let expA = { x: 0, y: 0 };
    let expB = { x: 0, y: 0 };
    let expC = { x: 0, y: 0 };

    if (s.activeTab === 'reflexao') {
        if (s.refType === 'y') {
            ruleName = 'Reflexão no Eixo Y (Espelho Vertical)';
            ruleFormula = '(x, y) → (-x, y) [inverte sinal de x]';
            expA = { x: -A.x, y: A.y };
            expB = { x: -B.x, y: B.y };
            expC = { x: -C.x, y: C.y };
        } else if (s.refType === 'x') {
            ruleName = 'Reflexão no Eixo X (Espelho Horizontal)';
            ruleFormula = '(x, y) → (x, -y) [inverte sinal de y]';
            expA = { x: A.x, y: -A.y };
            expB = { x: B.x, y: -B.y };
            expC = { x: C.x, y: -C.y };
        } else {
            ruleName = 'Reflexão na Origem (Simetria Central)';
            ruleFormula = '(x, y) → (-x, -y) [inverte ambos os sinais]';
            expA = { x: -A.x, y: -A.y };
            expB = { x: -B.x, y: -B.y };
            expC = { x: -C.x, y: -C.y };
        }
    } else if (s.activeTab === 'translacao') {
        let dx = s.transVetor.dx;
        let dy = s.transVetor.dy;
        ruleName = `Translação por Vetor v(${dx >= 0 ? '+' + dx : dx}, ${dy >= 0 ? '+' + dy : dy})`;
        ruleFormula = `(x, y) → (x + (${dx}), y + (${dy})) [soma o deslocamento]`;
        expA = { x: A.x + dx, y: A.y + dy };
        expB = { x: B.x + dx, y: B.y + dy };
        expC = { x: C.x + dx, y: C.y + dy };
    } else if (s.activeTab === 'rotacao') {
        if (s.rotAng === 90) {
            ruleName = 'Rotação de 90° Anti-horária (em torno da Origem)';
            ruleFormula = '(x, y) → (-y, x)';
            expA = { x: -A.y, y: A.x };
            expB = { x: -B.y, y: B.x };
            expC = { x: -C.y, y: C.x };
        } else if (s.rotAng === 180) {
            ruleName = 'Rotação de 180° (Meia-volta / Origem)';
            ruleFormula = '(x, y) → (-x, -y)';
            expA = { x: -A.x, y: -A.y };
            expB = { x: -B.x, y: -B.y };
            expC = { x: -C.x, y: -C.y };
        } else {
            ruleName = 'Rotação de 270° Anti-horária (90° Horária)';
            ruleFormula = '(x, y) → (y, -x)';
            expA = { x: A.y, y: -A.x };
            expB = { x: B.y, y: -B.x };
            expC = { x: C.y, y: -C.x };
        }
    }
    return { A, B, C, expA, expB, expC, ruleName, ruleFormula };
}

function generateCartesianSVG8Ano(s, tData, isAllCorrect) {
    let size = 260;
    let cx = 130, cy = 130;
    let scale = 15; // 15 pixels por unidade de -8 a +8

    let toSvg = (x, y) => ({ sx: cx + x * scale, sy: cy - y * scale });

    let svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="background:#FAFAFA; border:1.5px solid #E5E7EB; border-radius:10px; overflow:visible;">`;

    // Grade Cartesiana
    for (let i = -7; i <= 7; i++) {
        let p1 = toSvg(i, -7.5);
        let p2 = toSvg(i, 7.5);
        let q1 = toSvg(-7.5, i);
        let q2 = toSvg(7.5, i);
        let isMain = i === 0;
        let strokeCol = isMain ? '#374151' : '#E5E7EB';
        let strokeW = isMain ? '2' : '1';
        svg += `<line x1="${p1.sx}" y1="${p1.sy}" x2="${p2.sx}" y2="${p2.sy}" stroke="${strokeCol}" stroke-width="${strokeW}" />`;
        svg += `<line x1="${q1.sx}" y1="${q1.sy}" x2="${q2.sx}" y2="${q2.sy}" stroke="${strokeCol}" stroke-width="${strokeW}" />`;
    }

    // Números nos Eixos
    [-6, -4, -2, 2, 4, 6].forEach(val => {
        let px = toSvg(val, 0);
        let py = toSvg(0, val);
        svg += `<text x="${px.sx}" y="${px.sy + 12}" font-size="9" fill="#9CA3AF" text-anchor="middle">${val}</text>`;
        svg += `<text x="${py.sx - 8}" y="${py.sy + 3}" font-size="9" fill="#9CA3AF" text-anchor="middle">${val}</text>`;
    });

    // Rótulos dos eixos
    svg += `<text x="${size - 10}" y="${cy - 4}" font-size="11" font-weight="bold" fill="#374151">x</text>`;
    svg += `<text x="${cx + 6}" y="12" font-size="11" font-weight="bold" fill="#374151">y</text>`;

    // Triângulo Original (Azul)
    let aSvg = toSvg(tData.A.x, tData.A.y);
    let bSvg = toSvg(tData.B.x, tData.B.y);
    let cSvg = toSvg(tData.C.x, tData.C.y);

    let origPts = `${aSvg.sx},${aSvg.sy} ${bSvg.sx},${bSvg.sy} ${cSvg.sx},${cSvg.sy}`;
    svg += `<polygon points="${origPts}" fill="rgba(59, 130, 246, 0.25)" stroke="#2563EB" stroke-width="2" />`;

    svg += `<circle cx="${aSvg.sx}" cy="${aSvg.sy}" r="3.5" fill="#2563EB" />`;
    svg += `<text x="${aSvg.sx - 4}" y="${aSvg.sy + 12}" font-size="10" font-weight="bold" fill="#1D4ED8">A(2,1)</text>`;
    svg += `<circle cx="${bSvg.sx}" cy="${bSvg.sy}" r="3.5" fill="#2563EB" />`;
    svg += `<text x="${bSvg.sx + 4}" y="${bSvg.sy + 12}" font-size="10" font-weight="bold" fill="#1D4ED8">B(5,1)</text>`;
    svg += `<circle cx="${cSvg.sx}" cy="${cSvg.sy}" r="3.5" fill="#2563EB" />`;
    svg += `<text x="${cSvg.sx - 6}" y="${cSvg.sy - 5}" font-size="10" font-weight="bold" fill="#1D4ED8">C(2,4)</text>`;

    // Triângulo Transformado
    let eaSvg = toSvg(tData.expA.x, tData.expA.y);
    let ebSvg = toSvg(tData.expB.x, tData.expB.y);
    let ecSvg = toSvg(tData.expC.x, tData.expC.y);
    let transPts = `${eaSvg.sx},${eaSvg.sy} ${ebSvg.sx},${ebSvg.sy} ${ecSvg.sx},${ecSvg.sy}`;

    if (isAllCorrect) {
        if (s.activeTab === 'reflexao') {
            svg += `<line x1="${aSvg.sx}" y1="${aSvg.sy}" x2="${eaSvg.sx}" y2="${eaSvg.sy}" stroke="#10B981" stroke-width="1.5" stroke-dasharray="3,3" />`;
            svg += `<line x1="${bSvg.sx}" y1="${bSvg.sy}" x2="${ebSvg.sx}" y2="${ebSvg.sy}" stroke="#10B981" stroke-width="1.5" stroke-dasharray="3,3" />`;
            svg += `<line x1="${cSvg.sx}" y1="${cSvg.sy}" x2="${ecSvg.sx}" y2="${ecSvg.sy}" stroke="#10B981" stroke-width="1.5" stroke-dasharray="3,3" />`;
        } else if (s.activeTab === 'translacao') {
            svg += `<line x1="${aSvg.sx}" y1="${aSvg.sy}" x2="${eaSvg.sx}" y2="${eaSvg.sy}" stroke="#8B5CF6" stroke-width="1.8" stroke-dasharray="3,3" />`;
            svg += `<line x1="${bSvg.sx}" y1="${bSvg.sy}" x2="${ebSvg.sx}" y2="${ebSvg.sy}" stroke="#8B5CF6" stroke-width="1.8" stroke-dasharray="3,3" />`;
            svg += `<line x1="${cSvg.sx}" y1="${cSvg.sy}" x2="${ecSvg.sx}" y2="${ecSvg.sy}" stroke="#8B5CF6" stroke-width="1.8" stroke-dasharray="3,3" />`;
        }

        svg += `<polygon points="${transPts}" fill="rgba(16, 185, 129, 0.3)" stroke="#10B981" stroke-width="2.2" />`;
        svg += `<circle cx="${eaSvg.sx}" cy="${eaSvg.sy}" r="4" fill="#10B981" />`;
        svg += `<text x="${eaSvg.sx}" y="${eaSvg.sy - 6}" font-size="10" font-weight="900" fill="#047857" text-anchor="middle">A'</text>`;
        svg += `<circle cx="${ebSvg.sx}" cy="${ebSvg.sy}" r="4" fill="#10B981" />`;
        svg += `<text x="${ebSvg.sx}" y="${ebSvg.sy - 6}" font-size="10" font-weight="900" fill="#047857" text-anchor="middle">B'</text>`;
        svg += `<circle cx="${ecSvg.sx}" cy="${ecSvg.sy}" r="4" fill="#10B981" />`;
        svg += `<text x="${ecSvg.sx}" y="${ecSvg.sy - 6}" font-size="10" font-weight="900" fill="#047857" text-anchor="middle">C'</text>`;
    } else {
        svg += `<polygon points="${transPts}" fill="none" stroke="#D1D5DB" stroke-width="1.5" stroke-dasharray="4,4" />`;
    }

    svg += `</svg>`;
    return svg;
}

function handleTransf8AnoKeydown(e) {
    const s = activeCalcState;
    const tData = getTransfExpectedCoords8Ano(s);
    let fields = ['in_ax', 'in_ay', 'in_bx', 'in_by', 'in_cx', 'in_cy'];

    if (e.key === 'Enter') {
        e.preventDefault();
        let axOk = parseInt(s.in_ax, 10) === tData.expA.x;
        let ayOk = parseInt(s.in_ay, 10) === tData.expA.y;
        let bxOk = parseInt(s.in_bx, 10) === tData.expB.x;
        let byOk = parseInt(s.in_by, 10) === tData.expB.y;
        let cxOk = parseInt(s.in_cx, 10) === tData.expC.x;
        let cyOk = parseInt(s.in_cy, 10) === tData.expC.y;

        if (axOk && ayOk && bxOk && byOk && cxOk && cyOk) {
            s.phase = 2;
            setTimeout(() => finalizeCalc(), 100);
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let idx = fields.indexOf(s.activePart);
        if (idx === -1) idx = 0;
        if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
        else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (!s.activePart) return;
    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 3) val += e.key;
    } else if (e.key === '-' && val === '') {
        e.preventDefault();
        val = '-';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    s[s.activePart] = val;
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderTransf8AnoOverlay() {
    const s = activeCalcState;
    const tData = getTransfExpectedCoords8Ano(s);

    let axOk = s.in_ax !== '' ? parseInt(s.in_ax, 10) === tData.expA.x : null;
    let ayOk = s.in_ay !== '' ? parseInt(s.in_ay, 10) === tData.expA.y : null;
    let bxOk = s.in_bx !== '' ? parseInt(s.in_bx, 10) === tData.expB.x : null;
    let byOk = s.in_by !== '' ? parseInt(s.in_by, 10) === tData.expB.y : null;
    let cxOk = s.in_cx !== '' ? parseInt(s.in_cx, 10) === tData.expC.x : null;
    let cyOk = s.in_cy !== '' ? parseInt(s.in_cy, 10) === tData.expC.y : null;

    let isAllCorrect = axOk && ayOk && bxOk && byOk && cxOk && cyOk;
    if (s.phase === 2) isAllCorrect = true;

    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 18px; outline: none; width: 780px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getCoordBox = (part, val, isCorrect) => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 2) border = '2px solid transparent';

        return `<div onclick="clickTransf8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 38px; min-height: 32px; padding: 0 6px; border-bottom: ${border}; background: ${bg}; font-size: 17px; font-weight: bold; color: ${col}; cursor: pointer; border-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
            ${val === '' ? '&nbsp;' : val}
        </div>`;
    };

    // CABEÇALHO & SELEÇÃO DE ABAS
    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 24px; font-weight: 800; color: #1F2937;">Transformações Geométricas</div>`;
    html += `<span style="background: #EEF2FF; color: #4F46E5; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 12px; text-transform: uppercase;">8º Ano • Isometrias</span>`;
    html += `</div>`;

    html += `<div style="display:flex; gap:6px;">`;
    const tabs = [
        { id: 'reflexao', label: '1. Reflexão (Simetria)' },
        { id: 'translacao', label: '2. Translação (Vetor)' },
        { id: 'rotacao', label: '3. Rotação (Giro)' }
    ];
    tabs.forEach(t => {
        let isAct = s.activeTab === t.id;
        html += `<button onclick="setTransf8AnoTab('${t.id}', event)" style="padding: 7px 12px; border-radius: 8px; border: none; font-size: 12px; font-weight: 800; cursor: pointer; transition: all 0.2s; background: ${isAct ? '#4F46E5' : '#F3F4F6'}; color: ${isAct ? '#FFFFFF' : '#4B5563'}; box-shadow: ${isAct ? '0 2px 5px rgba(79,70,229,0.3)' : 'none'};">${t.label}</button>`;
    });
    html += `</div>`;
    html += `</div>`;

    // SUB-SELETOR DA TRANSFORMAÇÃO ATIVA
    html += `<div style="display: flex; justify-content: space-between; align-items: center; width: 100%; background: #F9FAFB; border: 1.5px solid #E5E7EB; border-radius: 10px; padding: 8px 14px;">`;
    
    if (s.activeTab === 'reflexao') {
        html += `<div style="font-size: 12px; font-weight: 700; color: #374151;">Selecione o Eixo de Simetria:</div>`;
        html += `<div style="display:flex; gap:6px;">`;
        [
            { key: 'y', label: 'Eixo Y (Vertical)' },
            { key: 'x', label: 'Eixo X (Horizontal)' },
            { key: 'origem', label: 'Origem (0, 0)' }
        ].forEach(opt => {
            let isAct = s.refType === opt.key;
            html += `<button onclick="setTransf8AnoSubOption('refType', '${opt.key}', event)" style="padding: 4px 10px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1.5px solid ${isAct ? '#2563EB' : '#D1D5DB'}; background: ${isAct ? '#2563EB' : 'white'}; color: ${isAct ? 'white' : '#374151'}; cursor: pointer;">${opt.label}</button>`;
        });
        html += `</div>`;
    } else if (s.activeTab === 'translacao') {
        html += `<div style="font-size: 12px; font-weight: 700; color: #374151;">Selecione o Vetor Deslocamento:</div>`;
        html += `<div style="display:flex; gap:6px;">`;
        [
            { dx: 3, dy: 2, label: 'v(+3, +2)' },
            { dx: -4, dy: 1, label: 'v(-4, +1)' },
            { dx: 1, dy: -3, label: 'v(+1, -3)' }
        ].forEach(opt => {
            let isAct = s.transVetor.dx === opt.dx && s.transVetor.dy === opt.dy;
            html += `<button onclick="setTransf8AnoSubOption('transVetor', {dx:${opt.dx}, dy:${opt.dy}}, event)" style="padding: 4px 10px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1.5px solid ${isAct ? '#8B5CF6' : '#D1D5DB'}; background: ${isAct ? '#8B5CF6' : 'white'}; color: ${isAct ? 'white' : '#374151'}; cursor: pointer;">${opt.label}</button>`;
        });
        html += `</div>`;
    } else if (s.activeTab === 'rotacao') {
        html += `<div style="font-size: 12px; font-weight: 700; color: #374151;">Giro em torno da Origem (0,0):</div>`;
        html += `<div style="display:flex; gap:6px;">`;
        [
            { ang: 90, label: '90° Anti-horário' },
            { ang: 180, label: '180° (Meia-volta)' },
            { ang: 270, label: '270° Anti-horário' }
        ].forEach(opt => {
            let isAct = s.rotAng === opt.ang;
            html += `<button onclick="setTransf8AnoSubOption('rotAng', ${opt.ang}, event)" style="padding: 4px 10px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1.5px solid ${isAct ? '#D97706' : '#D1D5DB'}; background: ${isAct ? '#D97706' : 'white'}; color: ${isAct ? 'white' : '#374151'}; cursor: pointer;">${opt.label}</button>`;
        });
        html += `</div>`;
    }

    html += `</div>`;

    // PAINEL DUPLO: PLANO CARTESIANO (ESQ) + RESOLUÇÃO ALGÉBRICA (DIR)
    html += `<div style="display: grid; grid-template-columns: 280px 1fr; gap: 16px; width: 100%; align-items: stretch; margin-top: 4px;">`;

    // PLANO CARTESIANO
    html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 10px; gap: 6px;">`;
    html += generateCartesianSVG8Ano(s, tData, isAllCorrect);
    html += `<div style="display:flex; gap:12px; font-size:11px; font-weight:700;">`;
    html += `<span style="color:#2563EB;">&#9632; Original: ABC</span>`;
    html += `<span style="color:${isAllCorrect ? '#10B981' : '#9CA3AF'};">&#9632; Transformado: A'B'C'</span>`;
    html += `</div>`;
    html += `</div>`;

    // RESOLUÇÃO PASSO A PASSO
    html += `<div style="display: flex; flex-direction: column; gap: 10px; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px; justify-content: space-between;">`;

    html += `<div style="background: white; border: 1.5px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
    html += `<div style="font-size: 13px; font-weight: 800; color: #1F2937;">${tData.ruleName}</div>`;
    html += `<div style="font-size: 12px; font-weight: 700; color: #4F46E5; margin-top: 2px;">Lei de Correspondência: <b>${tData.ruleFormula}</b></div>`;
    html += `</div>`;

    html += `<div style="display: flex; flex-direction: column; gap: 8px;">`;

    // Vértice A
    html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 6px 12px;">`;
    html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">Vértice <b>A(2, 1)</b> &rarr; <b>A'</b></div>`;
    html += `<div style="display:flex; align-items:center; gap:4px; font-size:16px; font-weight:bold; color:#1F2937;">`;
    html += `<span>(</span>`;
    html += getCoordBox('in_ax', s.in_ax, axOk);
    html += `<span>,</span>`;
    html += getCoordBox('in_ay', s.in_ay, ayOk);
    html += `<span>)</span>`;
    html += `</div>`;
    html += `</div>`;

    // Vértice B
    html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 6px 12px;">`;
    html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">Vértice <b>B(5, 1)</b> &rarr; <b>B'</b></div>`;
    html += `<div style="display:flex; align-items:center; gap:4px; font-size:16px; font-weight:bold; color:#1F2937;">`;
    html += `<span>(</span>`;
    html += getCoordBox('in_bx', s.in_bx, bxOk);
    html += `<span>,</span>`;
    html += getCoordBox('in_by', s.in_by, byOk);
    html += `<span>)</span>`;
    html += `</div>`;
    html += `</div>`;

    // Vértice C
    html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 6px 12px;">`;
    html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">Vértice <b>C(2, 4)</b> &rarr; <b>C'</b></div>`;
    html += `<div style="display:flex; align-items:center; gap:4px; font-size:16px; font-weight:bold; color:#1F2937;">`;
    html += `<span>(</span>`;
    html += getCoordBox('in_cx', s.in_cx, cxOk);
    html += `<span>,</span>`;
    html += getCoordBox('in_cy', s.in_cy, cyOk);
    html += `<span>)</span>`;
    html += `</div>`;
    html += `</div>`;

    html += `</div>`;

    html += `<div style="background: #F0FDF4; border-left: 3px solid #10B981; border-radius: 6px; padding: 6px 10px; font-size: 11px; color: #166534;">`;
    html += `<b>Propriedade de Isometria:</b> O tamanho dos lados, a área e os ângulos do triângulo permanecem inalterados após a transformação!`;
    html += `</div>`;

    html += `</div>`;
    html += `</div>`;

    // RODAPÉ
    if (isAllCorrect) {
        html += `<div style="font-size: 13px; font-weight: bold; color: #10B981; margin-top: 4px;">Transformação geométrica realizada com sucesso! Pressione Enter para carimbar no quadro.</div>`;
    } else {
        html += `<div style="font-size: 12px; color: #6B7280; margin-top: 4px;">(Calcule as novas coordenadas aplicando a regra. Tab navega • Enter valida e carimba)</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 2) {
        s.el.style.border = '2px solid #10B981';
        s.el.style.boxShadow = '0 10px 25px rgba(16,185,129,0.15)';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

window.renderTransf8AnoOverlay = renderTransf8AnoOverlay;
window.handleTransf8AnoKeydown = handleTransf8AnoKeydown;

// =========================================
// PRINCÍPIO FUNDAMENTAL DA CONTAGEM (8º ANO)
// =========================================
const CONTAGEM_SCENARIOS_8ANO = [
    {
        id: 'roupas',
        titulo: 'Combinações de Roupas',
        enunciado: 'Para se vestir, uma pessoa dispõe de 3 camisetas (Azul, Branca e Preta) e 2 calças (Jeans e Moletom). Quantos conjuntos diferentes de roupa ela pode formar?',
        etapas: [
            { nome: 'Camisetas', count: 3, items: ['Azul', 'Branca', 'Preta'] },
            { nome: 'Calças', count: 2, items: ['Jeans', 'Moletom'] }
        ],
        total: 6,
        explicacao: 'Para cada uma das 3 camisetas, há 2 escolhas de calça: 3 × 2 = 6 looks possíveis.'
    },
    {
        id: 'lanche',
        titulo: 'Montagem de Combo de Lanche',
        enunciado: 'Um lanche promocional é composto por 2 opções de sanduíche (Burguer ou Frango), 3 opções de bebida (Suco, Refri ou Água) e 2 de sobremesa (Sorvete ou Fruta). Quantos combos diferentes podem ser montados?',
        etapas: [
            { nome: 'Sanduíche', count: 2, items: ['Burguer', 'Frango'] },
            { nome: 'Bebida', count: 3, items: ['Suco', 'Refri', 'Água'] },
            { nome: 'Sobremesa', count: 2, items: ['Sorvete', 'Fruta'] }
        ],
        total: 12,
        explicacao: 'Multiplicamos as opções de cada etapa sucessiva: 2 × 3 × 2 = 12 combos diferentes.'
    },
    {
        id: 'moeda_dado',
        titulo: 'Lançamento de Moeda e Dado',
        enunciado: 'No lançamento simultâneo de uma moeda (Cara ou Coroa) e um dado de 6 faces (1 a 6), quantos pares de resultados possíveis podem ocorrer no espaço amostral?',
        etapas: [
            { nome: 'Moeda', count: 2, items: ['Cara', 'Coroa'] },
            { nome: 'Dado', count: 6, items: ['1', '2', '3', '4', '5', '6'] }
        ],
        total: 12,
        explicacao: 'A moeda oferece 2 resultados e o dado oferece 6: 2 × 6 = 12 pares possíveis.'
    }
];

const CONTAGEM_CODES_8ANO = [
    {
        id: 'distintos',
        titulo: 'Algarismos Distintos (Sem Repetição)',
        enunciado: 'Com os algarismos {1, 2, 3, 4, 5}, quantos números de 3 algarismos DISTINTOS podemos formar?',
        casas: [
            { nome: 'Centenas', opc: 5, dica: '5 algarismos disponíveis' },
            { nome: 'Dezenas', opc: 4, dica: '4 restantes (não pode repetir)' },
            { nome: 'Unidades', opc: 3, dica: '3 restantes' }
        ],
        total: 60,
        regra: 'Como não pode haver repetição, as opções diminuem em 1 a cada ordem: 5 × 4 × 3 = 60.'
    },
    {
        id: 'repeticao',
        titulo: 'Algarismos com Repetição Permitida',
        enunciado: 'Com os algarismos {1, 2, 3, 4, 5}, quantos números de 3 algarismos podemos formar podendo REPETIR algarismos?',
        casas: [
            { nome: 'Centenas', opc: 5, dica: '5 algarismos disponíveis' },
            { nome: 'Dezenas', opc: 5, dica: '5 opções (pode repetir)' },
            { nome: 'Unidades', opc: 5, dica: '5 opções (pode repetir)' }
        ],
        total: 125,
        regra: 'Como os algarismos podem se repetir, todas as ordens mantêm as 5 opções: 5 × 5 × 5 = 125.'
    },
    {
        id: 'senhas',
        titulo: 'Formação de Senha com Letras e Números',
        enunciado: 'Uma senha segura é formada por 2 letras distintas de {A, B, C, D} seguidas por 2 algarismos distintos de {7, 8, 9}. Quantas senhas podem ser criadas?',
        casas: [
            { nome: '1ª Letra', opc: 4, dica: '4 letras disponíveis' },
            { nome: '2ª Letra', opc: 3, dica: '3 letras restantes' },
            { nome: '1º Dígito', opc: 3, dica: '3 dígitos disponíveis' },
            { nome: '2º Dígito', opc: 2, dica: '2 dígitos restantes' }
        ],
        total: 72,
        regra: 'Multiplicamos as possibilidades das etapas de letras e dígitos: 4 × 3 × 3 × 2 = 72 senhas.'
    }
];

window.setContagem8AnoTab = function(tab, event) {
    if (activeCalcState && activeCalcState.operator === 'contagem-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activeTab = tab;
        activeCalcState.phase = 1;
        if (tab === 'arvore') activeCalcState.activePart = 'in_d1';
        else if (tab === 'multiplicativo') activeCalcState.activePart = 'm_total';
        else if (tab === 'senhas') activeCalcState.activePart = 'in_c1';
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.selectContagemScenario = function(idx, event) {
    if (activeCalcState && activeCalcState.operator === 'contagem-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.scenarioIdx = idx;
        activeCalcState.in_d1 = '';
        activeCalcState.in_d2 = '';
        activeCalcState.in_d3 = '';
        activeCalcState.in_total = '';
        activeCalcState.activePart = 'in_d1';
        activeCalcState.phase = 1;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.selectContagemCode = function(idx, event) {
    if (activeCalcState && activeCalcState.operator === 'contagem-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.codeIdx = idx;
        activeCalcState.in_c1 = '';
        activeCalcState.in_c2 = '';
        activeCalcState.in_c3 = '';
        activeCalcState.in_c4 = '';
        activeCalcState.in_ctotal = '';
        activeCalcState.activePart = 'in_c1';
        activeCalcState.phase = 1;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.clickContagem8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'contagem-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function generateTreeSVG8Ano(scenIdx) {
    if (scenIdx === 0) {
        // Cenário 1: 3 Camisetas x 2 Calças = 6 Combinações
        let svg = `<svg width="430" height="210" viewBox="0 0 430 210" style="background:#FAFAFA; border:1.5px solid #E5E7EB; border-radius:10px; overflow:visible;">`;
        svg += `<circle cx="20" cy="105" r="5" fill="#4F46E5" />`;
        svg += `<text x="18" y="90" font-size="10" font-weight="bold" fill="#4F46E5" text-anchor="middle">Início</text>`;

        let cams = ['Azul', 'Branca', 'Preta'];
        let calcas = ['Jeans', 'Moletom'];
        let yCams = [40, 105, 170];

        for (let i = 0; i < 3; i++) {
            let yc = yCams[i];
            svg += `<line x1="20" y1="105" x2="110" y2="${yc}" stroke="#818CF8" stroke-width="1.8" />`;
            svg += `<circle cx="110" cy="${yc}" r="4" fill="#6366F1" />`;
            svg += `<text x="116" y="${yc + 3}" font-size="10" font-weight="bold" fill="#312E81">${cams[i]}</text>`;

            let yPants = [yc - 18, yc + 18];
            for (let j = 0; j < 2; j++) {
                let yp = yPants[j];
                svg += `<line x1="165" y1="${yc}" x2="235" y2="${yp}" stroke="#A78BFA" stroke-width="1.4" />`;
                svg += `<circle cx="235" cy="${yp}" r="3.5" fill="#8B5CF6" />`;
                svg += `<text x="242" y="${yp + 3}" font-size="9" font-weight="600" fill="#4C1D95">${calcas[j]}</text>`;
                svg += `<text x="325" y="${yp + 3}" font-size="9" font-weight="700" fill="#047857">&rarr; (${cams[i]}, ${calcas[j]})</text>`;
            }
        }
        svg += `</svg>`;
        return svg;
    } else if (scenIdx === 1) {
        // Cenário 2: 2 Sanduíches x 3 Bebidas x 2 Sobremesas = 12 Combinações
        let svg = `<svg width="450" height="230" viewBox="0 0 450 230" style="background:#FAFAFA; border:1.5px solid #E5E7EB; border-radius:10px; overflow:visible;">`;
        svg += `<circle cx="16" cy="115" r="5" fill="#4F46E5" />`;
        svg += `<text x="16" y="98" font-size="9" font-weight="bold" fill="#4F46E5" text-anchor="middle">Início</text>`;

        let sands = ['Burguer', 'Frango'];
        let drinks = ['Suco', 'Refri', 'Água'];
        let ySands = [60, 170];

        for (let i = 0; i < 2; i++) {
            let ys = ySands[i];
            svg += `<line x1="16" y1="115" x2="85" y2="${ys}" stroke="#818CF8" stroke-width="1.8" />`;
            svg += `<circle cx="85" cy="${ys}" r="4" fill="#6366F1" />`;
            svg += `<text x="90" y="${ys + 3}" font-size="9" font-weight="bold" fill="#312E81">${sands[i]}</text>`;

            let yDrinks = [ys - 30, ys, ys + 30];
            for (let j = 0; j < 3; j++) {
                let yd = yDrinks[j];
                svg += `<line x1="135" y1="${ys}" x2="190" y2="${yd}" stroke="#A78BFA" stroke-width="1.4" />`;
                svg += `<circle cx="190" cy="${yd}" r="3" fill="#8B5CF6" />`;
                svg += `<text x="195" y="${yd + 3}" font-size="8" font-weight="600" fill="#4C1D95">${drinks[j]}</text>`;

                let yDesserts = [yd - 8, yd + 8];
                let desserts = ['Sorv.', 'Fruta'];
                for (let k = 0; k < 2; k++) {
                    let ydes = yDesserts[k];
                    svg += `<line x1="228" y1="${yd}" x2="270" y2="${ydes}" stroke="#34D399" stroke-width="1.2" />`;
                    svg += `<circle cx="270" cy="${ydes}" r="2.5" fill="#10B981" />`;
                    svg += `<text x="275" y="${ydes + 3}" font-size="8" font-weight="bold" fill="#047857">${desserts[k]}</text>`;
                    svg += `<text x="325" y="${ydes + 3}" font-size="8" font-weight="600" fill="#374151">&rarr; (${sands[i][0]}, ${drinks[j][0]}, ${desserts[k][0]})</text>`;
                }
            }
        }
        svg += `</svg>`;
        return svg;
    } else {
        // Cenário 3: Moeda (2) x Dado (6) = 12 Pares
        let svg = `<svg width="430" height="220" viewBox="0 0 430 220" style="background:#FAFAFA; border:1.5px solid #E5E7EB; border-radius:10px; overflow:visible;">`;
        svg += `<circle cx="20" cy="110" r="5" fill="#4F46E5" />`;
        svg += `<text x="18" y="95" font-size="10" font-weight="bold" fill="#4F46E5" text-anchor="middle">Início</text>`;

        let coin = ['Cara', 'Coroa'];
        let yCoin = [55, 165];

        for (let i = 0; i < 2; i++) {
            let yc = yCoin[i];
            svg += `<line x1="20" y1="110" x2="100" y2="${yc}" stroke="#818CF8" stroke-width="1.8" />`;
            svg += `<circle cx="100" cy="${yc}" r="4" fill="#6366F1" />`;
            svg += `<text x="106" y="${yc + 3}" font-size="10" font-weight="bold" fill="#312E81">${coin[i]}</text>`;

            for (let d = 1; d <= 6; d++) {
                let yd = yc - 42 + (d - 1) * 17;
                svg += `<line x1="145" y1="${yc}" x2="225" y2="${yd}" stroke="#F59E0B" stroke-width="1.2" />`;
                svg += `<circle cx="225" cy="${yd}" r="3" fill="#D97706" />`;
                svg += `<text x="232" y="${yd + 3}" font-size="9" font-weight="bold" fill="#92400E">Dado: ${d}</text>`;
                svg += `<text x="315" y="${yd + 3}" font-size="9" font-weight="700" fill="#047857">&rarr; (${coin[i][0]}, ${d})</text>`;
            }
        }
        svg += `</svg>`;
        return svg;
    }
}

function handleContagem8AnoKeydown(e) {
    const s = activeCalcState;

    if (s.activeTab === 'arvore') {
        const scen = CONTAGEM_SCENARIOS_8ANO[s.scenarioIdx];
        let hasD3 = scen.etapas.length > 2;
        let fields = hasD3 ? ['in_d1', 'in_d2', 'in_d3', 'in_total'] : ['in_d1', 'in_d2', 'in_total'];

        if (e.key === 'Enter') {
            e.preventDefault();
            let d1Ok = parseInt(s.in_d1, 10) === scen.etapas[0].count;
            let d2Ok = parseInt(s.in_d2, 10) === scen.etapas[1].count;
            let d3Ok = !hasD3 || parseInt(s.in_d3, 10) === scen.etapas[2].count;
            let totOk = parseInt(s.in_total, 10) === scen.total;

            if (d1Ok && d2Ok && d3Ok && totOk) {
                s.phase = 2;
                setTimeout(() => finalizeCalc(), 100);
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (!s.activePart) return;
        let val = s[s.activePart] || '';

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 5) val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;

        s[s.activePart] = val;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();

    } else if (s.activeTab === 'multiplicativo') {
        let fields = ['m_n1', 'm_n2', 'm_n3', 'm_total'];
        let n1 = parseInt(s.m_n1, 10) || 1;
        let n2 = parseInt(s.m_n2, 10) || 1;
        let n3 = parseInt(s.m_n3, 10) || 1;
        let expTotal = n1 * n2 * n3;

        if (e.key === 'Enter') {
            e.preventDefault();
            if (parseInt(s.m_total, 10) === expTotal) {
                s.phase = 2;
                setTimeout(() => finalizeCalc(), 100);
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (!s.activePart) return;
        let val = s[s.activePart] || '';

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 5) val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;

        s[s.activePart] = val;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();

    } else if (s.activeTab === 'senhas') {
        const code = CONTAGEM_CODES_8ANO[s.codeIdx];
        let numCasas = code.casas.length;
        let fields = [];
        for (let i = 0; i < numCasas; i++) fields.push(`in_c${i+1}`);
        fields.push('in_ctotal');

        if (e.key === 'Enter') {
            e.preventDefault();
            let allCasasOk = true;
            for (let i = 0; i < numCasas; i++) {
                if (parseInt(s[`in_c${i+1}`], 10) !== code.casas[i].opc) {
                    allCasasOk = false;
                    break;
                }
            }
            let totOk = parseInt(s.in_ctotal, 10) === code.total;

            if (allCasasOk && totOk) {
                s.phase = 2;
                setTimeout(() => finalizeCalc(), 100);
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (!s.activePart) return;
        let val = s[s.activePart] || '';

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 5) val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;

        s[s.activePart] = val;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
}

function renderContagem8AnoOverlay() {
    const s = activeCalcState;

    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 18px; outline: none; width: 780px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getBox = (part, val, isCorrect, minW = '42px', hint = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 2) border = '2px solid transparent';

        let labelHtml = hint ? `<div style="font-size: 10px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${hint}</div>` : '';

        return `<div style="display:inline-flex; flex-direction:column; align-items:center;">
            ${labelHtml}
            <div onclick="clickContagem8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 34px; padding: 0 8px; border-bottom: ${border}; background: ${bg}; font-size: 18px; font-weight: bold; color: ${col}; cursor: pointer; border-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    // CABEÇALHO & SELEÇÃO DE ABAS
    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 24px; font-weight: 800; color: #1F2937;">Princípio da Contagem</div>`;
    html += `<span style="background: #EEF2FF; color: #4F46E5; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 12px; text-transform: uppercase;">8º Ano • PFC</span>`;
    html += `</div>`;

    html += `<div style="display:flex; gap:6px;">`;
    const tabs = [
        { id: 'arvore', label: '1. Árvore de Possibilidades' },
        { id: 'multiplicativo', label: '2. Princípio Multiplicativo' },
        { id: 'senhas', label: '3. Códigos e Senhas (Casas)' }
    ];
    tabs.forEach(t => {
        let isAct = s.activeTab === t.id;
        html += `<button onclick="setContagem8AnoTab('${t.id}', event)" style="padding: 7px 12px; border-radius: 8px; border: none; font-size: 12px; font-weight: 800; cursor: pointer; transition: all 0.2s; background: ${isAct ? '#4F46E5' : '#F3F4F6'}; color: ${isAct ? '#FFFFFF' : '#4B5563'}; box-shadow: ${isAct ? '0 2px 5px rgba(79,70,229,0.3)' : 'none'};">${t.label}</button>`;
    });
    html += `</div>`;
    html += `</div>`;

    // ABA 1: ÁRVORE DE POSSIBILIDADES
    if (s.activeTab === 'arvore') {
        const scen = CONTAGEM_SCENARIOS_8ANO[s.scenarioIdx];
        let hasD3 = scen.etapas.length > 2;

        let d1Ok = s.in_d1 !== '' ? parseInt(s.in_d1, 10) === scen.etapas[0].count : null;
        let d2Ok = s.in_d2 !== '' ? parseInt(s.in_d2, 10) === scen.etapas[1].count : null;
        let d3Ok = hasD3 ? (s.in_d3 !== '' ? parseInt(s.in_d3, 10) === scen.etapas[2].count : null) : true;
        let totOk = s.in_total !== '' ? parseInt(s.in_total, 10) === scen.total : null;
        if (s.phase === 2) { d1Ok = true; d2Ok = true; d3Ok = true; totOk = true; }

        // SELETOR DE CENÁRIOS
        html += `<div style="display:flex; gap:6px; width:100%;">`;
        CONTAGEM_SCENARIOS_8ANO.forEach((sc, idx) => {
            let isSel = s.scenarioIdx === idx;
            html += `<button onclick="selectContagemScenario(${idx}, event)" style="padding: 6px 12px; border-radius: 8px; border: 1.5px solid ${isSel ? '#4F46E5' : '#E5E7EB'}; background: ${isSel ? '#4F46E5' : '#FFFFFF'}; color: ${isSel ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer;">${sc.titulo}</button>`;
        });
        html += `</div>`;

        // ENUNCIADO DO PROBLEMA
        html += `<div style="background: #F8FAFC; border-left: 4px solid #4F46E5; border-radius: 8px; padding: 10px 14px; width: 100%; font-size: 13px; color: #1E293B; line-height: 1.4;">`;
        html += `<b>Problema:</b> ${scen.enunciado}`;
        html += `</div>`;

        // PAINEL DUPLO: SVG DA ÁRVORE + RESOLUÇÃO
        html += `<div style="display: grid; grid-template-columns: 440px 1fr; gap: 14px; width: 100%; align-items: stretch;">`;
        
        // Coluna Esquerda: Árvore Visual
        html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center;">`;
        html += generateTreeSVG8Ano(s.scenarioIdx);
        html += `</div>`;

        // Coluna Direita: Resolução Passo a Passo
        html += `<div style="display: flex; flex-direction: column; gap: 10px; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px; justify-content: space-between;">`;
        
        html += `<div style="font-size: 14px; font-weight: 800; color: #1E40AF; border-bottom: 1.5px dashed #CBD5E1; padding-bottom: 4px;">Identificação das Etapas:</div>`;

        // Etapa 1
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 6px 10px;">`;
        html += `<div style="font-size: 12px; font-weight: 600; color: #374151;">1ª Decisão (${scen.etapas[0].nome}):</div>`;
        html += getBox('in_d1', s.in_d1, d1Ok, '38px', 'Opções');
        html += `</div>`;

        // Etapa 2
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 6px 10px;">`;
        html += `<div style="font-size: 12px; font-weight: 600; color: #374151;">2ª Decisão (${scen.etapas[1].nome}):</div>`;
        html += getBox('in_d2', s.in_d2, d2Ok, '38px', 'Opções');
        html += `</div>`;

        // Etapa 3 (se existir)
        if (hasD3) {
            html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 6px 10px;">`;
            html += `<div style="font-size: 12px; font-weight: 600; color: #374151;">3ª Decisão (${scen.etapas[2].nome}):</div>`;
            html += getBox('in_d3', s.in_d3, d3Ok, '38px', 'Opções');
            html += `</div>`;
        }

        // Linha Multiplicativa Final
        html += `<div style="display: flex; flex-direction: column; gap: 4px; background: #EEF2FF; border: 1.5px solid #C7D2FE; border-radius: 8px; padding: 8px 10px; align-items: center;">`;
        html += `<div style="font-size: 11px; font-weight: 700; color: #4338CA;">Princípio Multiplicativo (PFC):</div>`;
        html += `<div style="display: flex; align-items: center; gap: 6px; font-size: 16px; font-weight: 800; color: #1E1B4B;">`;
        html += `<span>${scen.etapas[0].count}</span>`;
        html += `<span>&times;</span>`;
        html += `<span>${scen.etapas[1].count}</span>`;
        if (hasD3) {
            html += `<span>&times;</span>`;
            html += `<span>${scen.etapas[2].count}</span>`;
        }
        html += `<span>=</span>`;
        html += getBox('in_total', s.in_total, totOk, '50px', 'Total');
        html += `</div>`;
        html += `</div>`;

        html += `<div style="font-size: 11px; color: #64748B; font-style: italic;">${scen.explicacao}</div>`;

        html += `</div>`;
        html += `</div>`;
    }

    // ABA 2: PRINCÍPIO MULTIPLICATIVO (DINÂMICO / CALCULADORA)
    else if (s.activeTab === 'multiplicativo') {
        let n1 = parseInt(s.m_n1, 10) || 1;
        let n2 = parseInt(s.m_n2, 10) || 1;
        let n3 = parseInt(s.m_n3, 10) || 1;
        let expTotal = n1 * n2 * n3;
        let totOk = s.m_total !== '' ? parseInt(s.m_total, 10) === expTotal : null;
        if (s.phase === 2) totOk = true;

        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 14px;">`;

        html += `<div style="background: #F0FDF4; border: 1.5px solid #86EFAC; border-radius: 10px; padding: 12px; font-size: 13px; color: #166534; line-height: 1.5;">`;
        html += `<b>Enunciado do Princípio Fundamental da Contagem:</b><br>`;
        html += `Se uma decisão pode ser tomada de <b>n₁</b> maneiras e, sucessivamente, outra decisão de <b>n₂</b> maneiras e uma terceira de <b>n₃</b> maneiras, o número total de possibilidades para a sequência de escolhas é dado pelo produto: <b>Total = n₁ &times; n₂ &times; n₃</b>.`;
        html += `</div>`;

        // SIMULADOR DE ETAPAS INTERATIVO
        html += `<div style="display: flex; flex-direction: column; gap: 10px; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 16px; align-items: center;">`;
        html += `<div style="font-size: 14px; font-weight: 800; color: #1F2937;">Simulador de Decisões Sucessivas:</div>`;
        
        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; margin-top: 6px;">`;
        
        // Etapa 1
        html += `<div style="display:flex; flex-direction:column; align-items:center; gap:4px; background:white; border:1.5px solid #E5E7EB; border-radius:8px; padding:8px 12px;">`;
        html += `<div style="font-size: 11px; font-weight: 700; color: #4B5563;">1ª Etapa (n₁)</div>`;
        html += getBox('m_n1', s.m_n1, null, '50px', '');
        html += `</div>`;

        html += `<div style="font-size: 24px; font-weight: 900; color: #9CA3AF;">&times;</div>`;

        // Etapa 2
        html += `<div style="display:flex; flex-direction:column; align-items:center; gap:4px; background:white; border:1.5px solid #E5E7EB; border-radius:8px; padding:8px 12px;">`;
        html += `<div style="font-size: 11px; font-weight: 700; color: #4B5563;">2ª Etapa (n₂)</div>`;
        html += getBox('m_n2', s.m_n2, null, '50px', '');
        html += `</div>`;

        html += `<div style="font-size: 24px; font-weight: 900; color: #9CA3AF;">&times;</div>`;

        // Etapa 3
        html += `<div style="display:flex; flex-direction:column; align-items:center; gap:4px; background:white; border:1.5px solid #E5E7EB; border-radius:8px; padding:8px 12px;">`;
        html += `<div style="font-size: 11px; font-weight: 700; color: #4B5563;">3ª Etapa (n₃)</div>`;
        html += getBox('m_n3', s.m_n3, null, '50px', '');
        html += `</div>`;

        html += `<div style="font-size: 24px; font-weight: 900; color: #9CA3AF;">=</div>`;

        // Total
        html += `<div style="display:flex; flex-direction:column; align-items:center; gap:4px; background:#EEF2FF; border:2px solid #818CF8; border-radius:8px; padding:8px 14px;">`;
        html += `<div style="font-size: 11px; font-weight: 800; color: #3730A3;">Total de Opções</div>`;
        html += getBox('m_total', s.m_total, totOk, '70px', '');
        html += `</div>`;

        html += `</div>`;

        html += `<div style="font-size: 12px; color: #6B7280; margin-top: 6px;">(Você pode editar as quantidades em n₁, n₂ e n₃ para simular qualquer exercício da sala de aula)</div>`;

        html += `</div>`;
        html += `</div>`;
    }

    // ABA 3: CÓDIGOS, SENHAS E CASAS DECIMAIS
    else if (s.activeTab === 'senhas') {
        const code = CONTAGEM_CODES_8ANO[s.codeIdx];
        let numCasas = code.casas.length;

        let allCasasOk = true;
        let cOkList = [];
        for (let i = 0; i < numCasas; i++) {
            let val = s[`in_c${i+1}`];
            let isOk = val !== '' ? parseInt(val, 10) === code.casas[i].opc : null;
            cOkList.push(isOk);
            if (!isOk) allCasasOk = false;
        }
        let totOk = s.in_ctotal !== '' ? parseInt(s.in_ctotal, 10) === code.total : null;
        if (s.phase === 2) { totOk = true; cOkList = cOkList.map(() => true); }

        // SELETOR DO TIPO DE PROBLEMA
        html += `<div style="display:flex; gap:6px; width:100%;">`;
        CONTAGEM_CODES_8ANO.forEach((cd, idx) => {
            let isSel = s.codeIdx === idx;
            html += `<button onclick="selectContagemCode(${idx}, event)" style="padding: 6px 12px; border-radius: 8px; border: 1.5px solid ${isSel ? '#4F46E5' : '#E5E7EB'}; background: ${isSel ? '#4F46E5' : '#FFFFFF'}; color: ${isSel ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer;">${cd.titulo}</button>`;
        });
        html += `</div>`;

        // ENUNCIADO
        html += `<div style="background: #FFFBEB; border-left: 4px solid #F59E0B; border-radius: 8px; padding: 10px 14px; width: 100%; font-size: 13px; color: #92400E; line-height: 1.4;">`;
        html += `<b>Desafio:</b> ${code.enunciado}`;
        html += `</div>`;

        // MÉTODO DOS TRAÇOS / CASAS DECIMAIS
        html += `<div style="display: flex; flex-direction: column; gap: 14px; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 16px; width: 100%; align-items: center;">`;
        html += `<div style="font-size: 14px; font-weight: 800; color: #1F2937;">Método dos Traços (Preenchimento das Casas):</div>`;

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;">`;
        for (let i = 0; i < numCasas; i++) {
            html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px; background: white; border: 1.5px solid #E5E7EB; border-radius: 8px; padding: 8px 12px; min-width: 80px;">`;
            html += `<div style="font-size: 11px; font-weight: 700; color: #4B5563;">${code.casas[i].nome}</div>`;
            html += getBox(`in_c${i+1}`, s[`in_c${i+1}`], cOkList[i], '44px', '');
            html += `<div style="font-size: 9px; color: #9CA3AF; text-align: center; max-width: 85px;">${code.casas[i].dica}</div>`;
            html += `</div>`;

            if (i < numCasas - 1) {
                html += `<div style="font-size: 20px; font-weight: 900; color: #9CA3AF;">&times;</div>`;
            }
        }

        html += `<div style="font-size: 20px; font-weight: 900; color: #9CA3AF;">=</div>`;

        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px; background: #ECFDF5; border: 2px solid #34D399; border-radius: 8px; padding: 8px 14px; min-width: 90px;">`;
        html += `<div style="font-size: 11px; font-weight: 800; color: #065F46;">Possibilidades</div>`;
        html += getBox('in_ctotal', s.in_ctotal, totOk, '60px', '');
        html += `<div style="font-size: 9px; color: #047857; font-weight: bold;">Total Final</div>`;
        html += `</div>`;

        html += `</div>`;

        html += `<div style="background: #F1F5F9; border-radius: 6px; padding: 6px 12px; font-size: 12px; color: #475569; text-align: center;">`;
        html += `<b>Explicação Didática:</b> ${code.regra}`;
        html += `</div>`;

        html += `</div>`;
    }

    // RODAPÉ COM FEEDBACK
    if (s.phase === 2) {
        html += `<div style="font-size: 13px; font-weight: bold; color: #10B981; margin-top: 4px;">Problema de contagem resolvido com sucesso e carimbado no quadro!</div>`;
    } else {
        html += `<div style="font-size: 12px; color: #6B7280; margin-top: 4px;">(Preencha as opções de cada etapa. Tab navega • Enter valida a resposta)</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 2) {
        s.el.style.border = '2px solid #10B981';
        s.el.style.boxShadow = '0 10px 25px rgba(16,185,129,0.15)';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

window.renderContagem8AnoOverlay = renderContagem8AnoOverlay;
window.handleContagem8AnoKeydown = handleContagem8AnoKeydown;

// =========================================
// PROBABILIDADE (8º ANO)
// =========================================
const PROBABILIDADE_SCENARIOS_8ANO = [
    {
        id: 'dado_primo',
        titulo: 'Dado: Número Primo',
        objeto: 'dado',
        enunciado: 'Lança-se um dado equilibrado de 6 faces (1 a 6). Qual é a probabilidade de se obter um número primo?',
        espaco_txt: '{ 1, 2, 3, 4, 5, 6 }',
        evento_txt: '{ 2, 3, 5 }',
        n_omega: 6,
        n_evento: 3,
        simp_num: 1,
        simp_den: 2,
        decimal: 0.5,
        decimal_str: '0,5',
        porc: 50,
        explicacao: 'Espaço amostral: 6 faces possíveis. Números primos no dado: 2, 3 e 5 (3 casos favoráveis). Logo: 3/6 = 1/2 = 50%.'
    },
    {
        id: 'dado_maior4',
        titulo: 'Dado: Maior que 4',
        objeto: 'dado',
        enunciado: 'Lança-se um dado equilibrado de 6 faces. Qual é a probabilidade de sair uma face estritamente maior que 4?',
        espaco_txt: '{ 1, 2, 3, 4, 5, 6 }',
        evento_txt: '{ 5, 6 }',
        n_omega: 6,
        n_evento: 2,
        simp_num: 1,
        simp_den: 3,
        decimal: 0.33,
        decimal_str: '0,33',
        porc: 33.3,
        explicacao: 'Faces maiores que 4: { 5, 6 } (2 casos favoráveis em 6 possíveis). Logo: 2/6 = 1/3 ≈ 33,3%.'
    },
    {
        id: 'urna_cores',
        titulo: 'Urna: Bola Vermelha',
        objeto: 'urna',
        enunciado: 'Uma urna opaca contém 4 bolas azuis, 3 bolas vermelhas e 3 amarelas. Retira-se uma bola ao acaso. Qual a probabilidade de ser vermelha?',
        espaco_txt: '10 bolas no total (4 Azuis + 3 Vermelhas + 3 Amarelas)',
        evento_txt: '3 bolas vermelhas',
        n_omega: 10,
        n_evento: 3,
        simp_num: 3,
        simp_den: 10,
        decimal: 0.3,
        decimal_str: '0,3',
        porc: 30,
        explicacao: 'Total na urna: 4 + 3 + 3 = 10 bolas. Bolas vermelhas: 3. Logo: 3/10 = 0,3 = 30%.'
    },
    {
        id: 'moedas_duas',
        titulo: '2 Moedas: Exatamente 1 Cara',
        objeto: 'moedas',
        enunciado: 'Ao lançar duas moedas honestas ao mesmo tempo, qual é a probabilidade de se obter exatamente uma cara?',
        espaco_txt: '{ (C,C), (C,K), (K,C), (K,K) }',
        evento_txt: '{ (C,K), (K,C) }',
        n_omega: 4,
        n_evento: 2,
        simp_num: 1,
        simp_den: 2,
        decimal: 0.5,
        decimal_str: '0,5',
        porc: 50,
        explicacao: 'Espaço amostral completo tem 4 pares ordenados. Com exatamente 1 cara temos 2 pares: (C,K) e (K,C). Logo: 2/4 = 1/2 = 50%.'
    }
];

const PROBABILIDADE_ESCALA_8ANO = [
    {
        evento: 'Obter o número 7 no lançamento de um dado comum de 6 faces',
        p: '0',
        tipo: 'impossivel',
        tipo_nome: 'Evento Impossível (0%)',
        dica: 'O dado só possui faces de 1 a 6.'
    },
    {
        evento: 'Obter um número menor que 7 no lançamento de um dado comum',
        p: '1',
        tipo: 'certo',
        tipo_nome: 'Evento Certo (100%)',
        dica: 'Todas as faces {1, 2, 3, 4, 5, 6} são menores que 7.'
    },
    {
        evento: 'Tirar uma carta de Copas num baralho comum de 52 cartas',
        p: '13/52 = 25%',
        tipo: 'provavel',
        tipo_nome: 'Evento Provável / Aleatório (25%)',
        dica: '13 cartas de copas em 52 (chance entre 0% e 100%).'
    }
];

window.setProbabilidade8AnoTab = function(tab, event) {
    if (activeCalcState && activeCalcState.operator === 'probabilidade-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activeTab = tab;
        activeCalcState.phase = 1;
        if (tab === 'experimento') activeCalcState.activePart = 'in_fav';
        else if (tab === 'calculadora') activeCalcState.activePart = 'c_fav';
        else if (tab === 'escala') activeCalcState.activePart = 'e_tipo';
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.selectProbabilidadeScenario = function(idx, event) {
    if (activeCalcState && activeCalcState.operator === 'probabilidade-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.scenIdx = idx;
        activeCalcState.in_fav = '';
        activeCalcState.in_tot = '';
        activeCalcState.in_snum = '';
        activeCalcState.in_sden = '';
        activeCalcState.in_dec = '';
        activeCalcState.in_porc = '';
        activeCalcState.activePart = 'in_fav';
        activeCalcState.phase = 1;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.selectProbabilidadeEscala = function(idx, event) {
    if (activeCalcState && activeCalcState.operator === 'probabilidade-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.e_qIdx = idx;
        activeCalcState.e_tipo = '';
        activeCalcState.activePart = 'e_tipo';
        activeCalcState.phase = 1;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.clickProbabilidade8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'probabilidade-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function generateProbSVG8Ano(scen) {
    if (scen.objeto === 'dado') {
        // SVG do Dado com 6 Faces
        let svg = `<svg width="220" height="150" viewBox="0 0 220 150" style="background:#FAFAFA; border:1.5px solid #E5E7EB; border-radius:10px;">`;
        let faces = [1, 2, 3, 4, 5, 6];
        faces.forEach((f, i) => {
            let col = i % 3;
            let row = Math.floor(i / 3);
            let x = 20 + col * 66;
            let y = 18 + row * 66;
            let isFav = (scen.id === 'dado_primo' && [2, 3, 5].includes(f)) ||
                        (scen.id === 'dado_maior4' && [5, 6].includes(f));
            
            svg += `<rect x="${x}" y="${y}" width="48" height="48" rx="8" fill="${isFav ? '#D1FAE5' : '#FFFFFF'}" stroke="${isFav ? '#10B981' : '#D1D5DB'}" stroke-width="${isFav ? '2.5' : '1.5'}" />`;
            svg += `<text x="${x + 24}" y="${y + 31}" font-size="20" font-weight="900" fill="${isFav ? '#047857' : '#374151'}" text-anchor="middle">${f}</text>`;
            if (isFav) {
                svg += `<circle cx="${x + 40}" cy="${y + 8}" r="4" fill="#10B981" />`;
            }
        });
        svg += `</svg>`;
        return svg;
    } else if (scen.objeto === 'urna') {
        // SVG de Urna com Bolas Coloridas
        let svg = `<svg width="220" height="150" viewBox="0 0 220 150" style="background:#FAFAFA; border:1.5px solid #E5E7EB; border-radius:10px;">`;
        // Contorno da Urna
        svg += `<path d="M 50 20 L 70 50 L 70 130 Q 110 142 150 130 L 150 50 L 170 20 Z" fill="rgba(243, 244, 246, 0.6)" stroke="#9CA3AF" stroke-width="2" stroke-linejoin="round" />`;
        
        let balls = [
            { col: '#3B82F6', cx: 88, cy: 75 }, { col: '#3B82F6', cx: 110, cy: 72 }, { col: '#3B82F6', cx: 132, cy: 75 }, { col: '#3B82F6', cx: 100, cy: 92 },
            { col: '#EF4444', cx: 120, cy: 92 }, { col: '#EF4444', cx: 88, cy: 110 }, { col: '#EF4444', cx: 132, cy: 110 },
            { col: '#F59E0B', cx: 110, cy: 112 }, { col: '#F59E0B', cx: 98, cy: 126 }, { col: '#F59E0B', cx: 122, cy: 126 }
        ];
        balls.forEach(b => {
            svg += `<circle cx="${b.cx}" cy="${b.cy}" r="8.5" fill="${b.col}" stroke="#FFFFFF" stroke-width="1.5" />`;
        });
        svg += `<text x="110" y="36" font-size="10" font-weight="bold" fill="#6B7280" text-anchor="middle">Urna (10 bolas)</text>`;
        svg += `</svg>`;
        return svg;
    } else {
        // SVG das 2 Moedas
        let svg = `<svg width="220" height="150" viewBox="0 0 220 150" style="background:#FAFAFA; border:1.5px solid #E5E7EB; border-radius:10px;">`;
        let pairs = [
            { p: '(C, C)', isFav: false, x: 25, y: 30 },
            { p: '(C, K)', isFav: true, x: 118, y: 30 },
            { p: '(K, C)', isFav: true, x: 25, y: 90 },
            { p: '(K, K)', isFav: false, x: 118, y: 90 }
        ];
        pairs.forEach(item => {
            svg += `<rect x="${item.x}" y="${item.y}" width="78" height="42" rx="8" fill="${item.isFav ? '#D1FAE5' : '#FFFFFF'}" stroke="${item.isFav ? '#10B981' : '#D1D5DB'}" stroke-width="${item.isFav ? '2.5' : '1.5'}" />`;
            svg += `<text x="${item.x + 39}" y="${item.y + 26}" font-size="14" font-weight="900" fill="${item.isFav ? '#047857' : '#374151'}" text-anchor="middle">${item.p}</text>`;
        });
        svg += `</svg>`;
        return svg;
    }
}

function handleProbabilidade8AnoKeydown(e) {
    const s = activeCalcState;

    if (s.activeTab === 'experimento') {
        const scen = PROBABILIDADE_SCENARIOS_8ANO[s.scenIdx];
        let fields = ['in_fav', 'in_tot', 'in_snum', 'in_sden', 'in_dec', 'in_porc'];

        if (e.key === 'Enter') {
            e.preventDefault();
            let favOk = parseInt(s.in_fav, 10) === scen.n_evento;
            let totOk = parseInt(s.in_tot, 10) === scen.n_omega;
            let snumOk = parseInt(s.in_snum, 10) === scen.simp_num;
            let sdenOk = parseInt(s.in_sden, 10) === scen.simp_den;
            
            let uDec = parseFloat(s.in_dec.replace(',', '.'));
            let decOk = Math.abs(uDec - scen.decimal) < 0.05;
            
            let uPorc = parseFloat(s.in_porc.replace(',', '.'));
            let porcOk = Math.abs(uPorc - scen.porc) < 0.6;

            if (favOk && totOk && snumOk && sdenOk && decOk && porcOk) {
                s.phase = 2;
                setTimeout(() => finalizeCalc(), 100);
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (!s.activePart) return;
        let val = s[s.activePart] || '';

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 5) val += e.key;
        } else if ((e.key === ',' || e.key === '.') && ['in_dec', 'in_porc'].includes(s.activePart) && !val.includes(',')) {
            e.preventDefault();
            val += ',';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;

        s[s.activePart] = val;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();

    } else if (s.activeTab === 'calculadora') {
        let fields = ['c_fav', 'c_tot', 'c_porc'];
        let fav = parseInt(s.c_fav, 10) || 1;
        let tot = parseInt(s.c_tot, 10) || 1;
        let expPorc = Math.round((fav / tot) * 1000) / 10;

        if (e.key === 'Enter') {
            e.preventDefault();
            let uPorc = parseFloat(s.c_porc.replace(',', '.'));
            if (Math.abs(uPorc - expPorc) < 0.5) {
                s.phase = 2;
                setTimeout(() => finalizeCalc(), 100);
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (!s.activePart) return;
        let val = s[s.activePart] || '';

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 5) val += e.key;
        } else if ((e.key === ',' || e.key === '.') && s.activePart === 'c_porc' && !val.includes(',')) {
            e.preventDefault();
            val += ',';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;

        s[s.activePart] = val;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();

    } else if (s.activeTab === 'escala') {
        const q = PROBABILIDADE_ESCALA_8ANO[s.e_qIdx];

        if (e.key === 'Enter') {
            e.preventDefault();
            let clean = s.e_tipo.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            let isOk = clean === q.tipo;

            if (isOk) {
                s.phase = 2;
                setTimeout(() => finalizeCalc(), 100);
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
            e.preventDefault();
            let val = s.e_tipo || '';
            if (val.length < 15) s.e_tipo = val + e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s.e_tipo = (s.e_tipo || '').slice(0, -1);
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
}

function renderProbabilidade8AnoOverlay() {
    const s = activeCalcState;

    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 18px; outline: none; width: 780px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getBox = (part, val, isCorrect, minW = '42px', hint = '', unit = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 2) border = '2px solid transparent';

        let labelHtml = hint ? `<div style="font-size: 10px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${hint}</div>` : '';

        return `<div style="display:inline-flex; flex-direction:column; align-items:center;">
            ${labelHtml}
            <div style="display:flex; align-items:center; gap:2px;">
                <div onclick="clickProbabilidade8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 34px; padding: 0 8px; border-bottom: ${border}; background: ${bg}; font-size: 18px; font-weight: bold; color: ${col}; cursor: pointer; border-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                    ${val === '' ? '&nbsp;' : val}
                </div>
                ${unit ? `<span style="font-size:15px; font-weight:bold; color:#4B5563;">${unit}</span>` : ''}
            </div>
        </div>`;
    };

    // CABEÇALHO & SELEÇÃO DE ABAS
    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 24px; font-weight: 800; color: #1F2937;">Probabilidade</div>`;
    html += `<span style="background: #EEF2FF; color: #4F46E5; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 12px; text-transform: uppercase;">8º Ano • BNCC</span>`;
    html += `</div>`;

    html += `<div style="display:flex; gap:6px;">`;
    const tabs = [
        { id: 'experimento', label: '1. Experimentos Clássicos' },
        { id: 'calculadora', label: '2. Calculadora de Laplace' },
        { id: 'escala', label: '3. Escala (Certo, Provável, Impossível)' }
    ];
    tabs.forEach(t => {
        let isAct = s.activeTab === t.id;
        html += `<button onclick="setProbabilidade8AnoTab('${t.id}', event)" style="padding: 7px 12px; border-radius: 8px; border: none; font-size: 12px; font-weight: 800; cursor: pointer; transition: all 0.2s; background: ${isAct ? '#4F46E5' : '#F3F4F6'}; color: ${isAct ? '#FFFFFF' : '#4B5563'}; box-shadow: ${isAct ? '0 2px 5px rgba(79,70,229,0.3)' : 'none'};">${t.label}</button>`;
    });
    html += `</div>`;
    html += `</div>`;

    // FORMULA FIXA DE APOIO (LEI DE LAPLACE)
    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; background: #EFF6FF; border: 1.5px solid #BFDBFE; border-radius: 10px; padding: 8px 14px;">`;
    html += `<div style="font-size: 12px; font-weight: 800; color: #1E40AF; text-transform: uppercase;">Fórmula Clássica de Laplace:</div>`;
    html += `<div style="font-size: 13px; font-weight: 700; color: #1E3A8A;">P(E) = <span style="display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; line-height:1.1; margin:0 4px;"><span style="color:#047857;">Casos Favoráveis n(E)</span><span style="width:100%; height:1.5px; background:#1E3A8A;"></span><span style="color:#1E40AF;">Casos Possíveis n(&Omega;)</span></span></div>`;
    html += `</div>`;

    // ABA 1: EXPERIMENTOS CLÁSSICOS
    if (s.activeTab === 'experimento') {
        const scen = PROBABILIDADE_SCENARIOS_8ANO[s.scenIdx];

        let favOk = s.in_fav !== '' ? parseInt(s.in_fav, 10) === scen.n_evento : null;
        let totOk = s.in_tot !== '' ? parseInt(s.in_tot, 10) === scen.n_omega : null;
        let snumOk = s.in_snum !== '' ? parseInt(s.in_snum, 10) === scen.simp_num : null;
        let sdenOk = s.in_sden !== '' ? parseInt(s.in_sden, 10) === scen.simp_den : null;
        
        let uDec = parseFloat(s.in_dec.replace(',', '.'));
        let decOk = s.in_dec !== '' ? Math.abs(uDec - scen.decimal) < 0.05 : null;
        
        let uPorc = parseFloat(s.in_porc.replace(',', '.'));
        let porcOk = s.in_porc !== '' ? Math.abs(uPorc - scen.porc) < 0.6 : null;

        if (s.phase === 2) { favOk = true; totOk = true; snumOk = true; sdenOk = true; decOk = true; porcOk = true; }

        // SELETOR DE EXPERIMENTOS
        html += `<div style="display:flex; gap:6px; width:100%;">`;
        PROBABILIDADE_SCENARIOS_8ANO.forEach((sc, idx) => {
            let isSel = s.scenIdx === idx;
            html += `<button onclick="selectProbabilidadeScenario(${idx}, event)" style="padding: 6px 12px; border-radius: 8px; border: 1.5px solid ${isSel ? '#4F46E5' : '#E5E7EB'}; background: ${isSel ? '#4F46E5' : '#FFFFFF'}; color: ${isSel ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer;">${sc.titulo}</button>`;
        });
        html += `</div>`;

        // ENUNCIADO
        html += `<div style="background: #F8FAFC; border-left: 4px solid #4F46E5; border-radius: 8px; padding: 10px 14px; width: 100%; font-size: 13px; color: #1E293B; line-height: 1.4;">`;
        html += `<b>Enunciado:</b> ${scen.enunciado}`;
        html += `</div>`;

        // GRELHA DO EXPERIMENTO (SVG + PASSOS DA PROBABILIDADE)
        html += `<div style="display: grid; grid-template-columns: 240px 1fr; gap: 14px; width: 100%; align-items: stretch;">`;

        // Coluna Esquerda: Ilustração Visual
        html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;">`;
        html += generateProbSVG8Ano(scen);
        html += `<div style="font-size: 11px; font-weight: 600; color: #6B7280; text-align: center;">Destaque em verde: casos favoráveis</div>`;
        html += `</div>`;

        // Coluna Direita: As 3 Formas de Representação
        html += `<div style="display: flex; flex-direction: column; gap: 8px; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 12px; justify-content: space-between;">`;

        // Passo 1: Casos Favoráveis e Espaço Amostral
        html += `<div style="background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px; display:flex; justify-content:space-between; align-items:center;">`;
        html += `<div style="font-size: 12px; color: #374151;">`;
        html += `<div>1. <b>Fração Inicial:</b></div>`;
        html += `<div style="font-size: 11px; color: #6B7280;">Favoráveis &divide; Possíveis</div>`;
        html += `</div>`;
        html += `<div style="display:flex; flex-direction:column; align-items:center;">`;
        html += getBox('in_fav', s.in_fav, favOk, '38px', 'Favoráveis');
        html += `<div style="width:100%; height:2px; background:#4B5563; margin:2px 0;"></div>`;
        html += getBox('in_tot', s.in_tot, totOk, '38px', 'Possíveis');
        html += `</div>`;
        html += `</div>`;

        // Passo 2: Fração Irredutível (Simplificada)
        html += `<div style="background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px; display:flex; justify-content:space-between; align-items:center;">`;
        html += `<div style="font-size: 12px; color: #374151;">`;
        html += `<div>2. <b>Fração Simplificada:</b></div>`;
        html += `<div style="font-size: 11px; color: #6B7280;">Forma irredutível da fração</div>`;
        html += `</div>`;
        html += `<div style="display:flex; flex-direction:column; align-items:center;">`;
        html += getBox('in_snum', s.in_snum, snumOk, '38px', 'Numerador');
        html += `<div style="width:100%; height:2px; background:#4B5563; margin:2px 0;"></div>`;
        html += getBox('in_sden', s.in_sden, sdenOk, '38px', 'Denominador');
        html += `</div>`;
        html += `</div>`;

        // Passo 3: Decimal e Percentagem
        html += `<div style="background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px; display:flex; justify-content:space-between; align-items:center;">`;
        html += `<div style="font-size: 12px; color: #374151;">`;
        html += `<div>3. <b>Decimal e Percentual:</b></div>`;
        html += `<div style="font-size: 11px; color: #6B7280;">Dividir e multiplicar por 100</div>`;
        html += `</div>`;
        html += `<div style="display:flex; align-items:center; gap:8px;">`;
        html += getBox('in_dec', s.in_dec, decOk, '50px', 'Decimal');
        html += `<span style="font-weight:900; color:#9CA3AF;">=</span>`;
        html += getBox('in_porc', s.in_porc, porcOk, '50px', 'Percentagem', '%');
        html += `</div>`;
        html += `</div>`;

        html += `</div>`; // Fim coluna direita
        html += `</div>`; // Fim grid
    }

    // ABA 2: CALCULADORA LIVRE DE LAPLACE COM BARRA DE PROBABILIDADE
    else if (s.activeTab === 'calculadora') {
        let fav = parseInt(s.c_fav, 10) || 1;
        let tot = parseInt(s.c_tot, 10) || 1;
        let expPorc = Math.round((fav / tot) * 1000) / 10;
        let uPorc = parseFloat(s.c_porc.replace(',', '.'));
        let porcOk = s.c_porc !== '' ? Math.abs(uPorc - expPorc) < 0.5 : null;
        if (s.phase === 2) porcOk = true;

        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 14px;">`;

        html += `<div style="background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 12px; align-items: center;">`;
        html += `<div style="font-size: 14px; font-weight: 800; color: #1F2937;">Insira os valores de qualquer exercício da sala de aula:</div>`;

        // Fração interativa
        html += `<div style="display: flex; align-items: center; gap: 16px;">`;
        html += `<div style="font-size: 18px; font-weight: bold; color: #374151;">P(E) =</div>`;
        
        html += `<div style="display:flex; flex-direction:column; align-items:center;">`;
        html += getBox('c_fav', s.c_fav, null, '60px', 'Casos Favoráveis');
        html += `<div style="width:100%; height:2.5px; background:#1F2937; margin:3px 0;"></div>`;
        html += getBox('c_tot', s.c_tot, null, '60px', 'Casos Possíveis');
        html += `</div>`;

        html += `<div style="font-size: 24px; font-weight: 900; color: #9CA3AF;">=</div>`;

        html += getBox('c_porc', s.c_porc, porcOk, '70px', 'Probabilidade (%)', '%');
        html += `</div>`;

        // BARRA GRADIENTE DE PROBABILIDADE (0% A 100%)
        let barPos = Math.min(Math.max(expPorc, 0), 100);
        html += `<div style="display:flex; flex-direction:column; width:100%; max-width:540px; gap:4px; margin-top:8px;">`;
        html += `<div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; color:#6B7280;">`;
        html += `<span>0% (Impossível)</span>`;
        html += `<span>50% (Equiprovável)</span>`;
        html += `<span>100% (Certo)</span>`;
        html += `</div>`;

        html += `<div style="position:relative; width:100%; height:16px; background:linear-gradient(to right, #EF4444, #F59E0B, #10B981); border-radius:10px; box-shadow:inset 0 1px 3px rgba(0,0,0,0.15);">`;
        html += `<div style="position:absolute; left:${barPos}%; top:-4px; transform:translateX(-50%); width:10px; height:24px; background:#1E1B4B; border:2px solid white; border-radius:4px; box-shadow:0 2px 4px rgba(0,0,0,0.3);"></div>`;
        html += `</div>`;

        html += `<div style="font-size:12px; font-weight:bold; color:#1E40AF; text-align:center; margin-top:4px;">`;
        html += `Posição calculada: <b>${expPorc}%</b> de chance de ocorrência`;
        html += `</div>`;
        html += `</div>`;

        html += `</div>`;
        html += `</div>`;
    }

    // ABA 3: ESCALA DE PROBABILIDADE (CERTO, PROVÁVEL, IMPOSSÍVEL)
    else if (s.activeTab === 'escala') {
        const q = PROBABILIDADE_ESCALA_8ANO[s.e_qIdx];
        let clean = (s.e_tipo || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        let tipoOk = s.e_tipo !== '' ? clean === q.tipo : null;
        if (s.phase === 2) tipoOk = true;

        html += `<div style="display:flex; flex-direction:column; width:100%; gap:12px;">`;

        // SELETOR DE CASOS
        html += `<div style="display:flex; gap:6px; width:100%;">`;
        PROBABILIDADE_ESCALA_8ANO.forEach((item, idx) => {
            let isSel = s.e_qIdx === idx;
            html += `<button onclick="selectProbabilidadeEscala(${idx}, event)" style="padding: 6px 12px; border-radius: 8px; border: 1.5px solid ${isSel ? '#4F46E5' : '#E5E7EB'}; background: ${isSel ? '#4F46E5' : '#FFFFFF'}; color: ${isSel ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer;">Exemplo ${idx + 1}</button>`;
        });
        html += `</div>`;

        // CARTÃO DA SITUAÇÃO
        html += `<div style="background: #FFFBEB; border-left: 4px solid #F59E0B; border-radius: 8px; padding: 12px 16px; width: 100%;">`;
        html += `<div style="font-size: 14px; font-weight: 800; color: #92400E;">Situação Analisada:</div>`;
        html += `<div style="font-size: 13px; color: #78350F; margin-top: 4px;">"${q.evento}"</div>`;
        html += `</div>`;

        // CLASSIFICAÇÃO
        html += `<div style="display:flex; flex-direction:column; align-items:center; gap:10px; background:#FAFAFA; border:2px solid #E5E7EB; border-radius:12px; padding:16px;">`;
        html += `<div style="font-size: 13px; font-weight: 700; color: #374151;">Como classifica este evento? (Digite: <b>impossivel</b>, <b>provavel</b> ou <b>certo</b>)</div>`;
        
        html += getBox('e_tipo', s.e_tipo, tipoOk, '180px', 'Classificação do Evento');

        html += `<div style="font-size: 12px; color: #6B7280; text-align: center;">${q.dica}</div>`;

        html += `</div>`;
        html += `</div>`;
    }

    // RODAPÉ
    if (s.phase === 2) {
        html += `<div style="font-size: 13px; font-weight: bold; color: #10B981; margin-top: 4px;">Cálculo de probabilidade validado com sucesso e carimbado no quadro!</div>`;
    } else {
        html += `<div style="font-size: 12px; color: #6B7280; margin-top: 4px;">(Tab navega entre os campos • Enter valida o cálculo passo a passo)</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 2) {
        s.el.style.border = '2px solid #10B981';
        s.el.style.boxShadow = '0 10px 25px rgba(16,185,129,0.15)';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

window.renderProbabilidade8AnoOverlay = renderProbabilidade8AnoOverlay;
window.handleProbabilidade8AnoKeydown = handleProbabilidade8AnoKeydown;

// =========================================
// ESTATÍSTICA BÁSICA E VARIÁVEIS (8º ANO)
// =========================================
const ESTATISTICA_VAR_EXEMPLOS_8ANO = [
    {
        pesquisa: 'Cor favorita dos estudantes (Azul, Verde, Preto, Vermelho)',
        tipo: 'qualitativa_nominal',
        label: 'Qualitativa Nominal',
        dica: 'Expressa uma qualidade/atributo sem nenhuma ordem ou hierarquia numérica.'
    },
    {
        pesquisa: 'Nível de escolaridade dos pais (Fundamental, Médio, Superior)',
        tipo: 'qualitativa_ordinal',
        label: 'Qualitativa Ordinal',
        dica: 'Expressa uma qualidade/categoria com uma ordem ou grau natural de progressão.'
    },
    {
        pesquisa: 'Número de irmãos de cada aluno na turma (0, 1, 2, 3...)',
        tipo: 'quantitativa_discreta',
        label: 'Quantitativa Discreta',
        dica: 'Expressa uma contagem numérica inteira (não admite valores decimais fracionados).'
    },
    {
        pesquisa: 'Massa corporal dos atletas em quilogramas (54,2 kg; 68,5 kg; 71,0 kg)',
        tipo: 'quantitativa_continua',
        label: 'Quantitativa Contínua',
        dica: 'Expressa uma medição contínua que pode assumir infinitos valores decimais.'
    }
];

const ESTATISTICA_TABELA_8ANO = {
    titulo: 'Modalidade Desportiva Favorita (Amostra: N = 20 alunos)',
    totalN: 20,
    linhas: [
        { cat: 'Futebol', fi: 10, fr: 0.5, fp: 50, ang: 180, cor: '#3B82F6' },
        { cat: 'Vôlei', fi: 5, fr: 0.25, fp: 25, ang: 90, cor: '#10B981' },
        { cat: 'Basquete', fi: 3, fr: 0.15, fp: 15, ang: 54, cor: '#F59E0B' },
        { cat: 'Natação', fi: 2, fr: 0.1, fp: 10, ang: 36, cor: '#8B5CF6' }
    ]
};

window.setEstatistica8AnoTab = function(tab, event) {
    if (activeCalcState && activeCalcState.operator === 'estatistica-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activeTab = tab;
        activeCalcState.phase = 1;
        if (tab === 'tabela') activeCalcState.activePart = 'tab_fi_0';
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.selectEstatisticaVarEx = function(idx, event) {
    if (activeCalcState && activeCalcState.operator === 'estatistica-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.v_exIdx = idx;
        activeCalcState.v_selected = '';
        activeCalcState.phase = 1;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.chooseEstatisticaVarType = function(type, event) {
    if (activeCalcState && activeCalcState.operator === 'estatistica-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.v_selected = type;
        const cur = ESTATISTICA_VAR_EXEMPLOS_8ANO[activeCalcState.v_exIdx];
        if (type === cur.tipo) {
            activeCalcState.phase = 2;
            setTimeout(() => finalizeCalc(), 100);
        }
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.setEstatisticaChartType = function(type, event) {
    if (activeCalcState && activeCalcState.operator === 'estatistica-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.chartType = type;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.clickEstatistica8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'estatistica-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function getPieSlicePath8Ano(cx, cy, r, startDeg, endDeg) {
    if (endDeg - startDeg >= 359.9) {
        return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
    }
    let a1 = (startDeg - 90) * Math.PI / 180;
    let a2 = (endDeg - 90) * Math.PI / 180;
    let x1 = Math.round((cx + r * Math.cos(a1)) * 10) / 10;
    let y1 = Math.round((cy + r * Math.sin(a1)) * 10) / 10;
    let x2 = Math.round((cx + r * Math.cos(a2)) * 10) / 10;
    let y2 = Math.round((cy + r * Math.sin(a2)) * 10) / 10;
    let largeArc = (endDeg - startDeg > 180) ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

function generateStatsChartsSVG8Ano(chartType) {
    const dados = ESTATISTICA_TABELA_8ANO.linhas;

    if (chartType === 'pizza') {
        // Gráfico de Setores (Pizza)
        let svg = `<svg width="250" height="230" viewBox="0 0 250 230" style="overflow:visible; filter:drop-shadow(0 3px 6px rgba(0,0,0,0.1));">`;
        let cx = 125, cy = 115, r = 85;
        let curAngle = 0;

        dados.forEach(d => {
            let nextAngle = curAngle + d.ang;
            let path = getPieSlicePath8Ano(cx, cy, r, curAngle, nextAngle);
            svg += `<path d="${path}" fill="${d.cor}" stroke="#FFFFFF" stroke-width="2.5" />`;

            // Rótulo de Percentagem dentro da fatia
            let midAngle = ((curAngle + nextAngle) / 2 - 90) * Math.PI / 180;
            let tx = Math.round(cx + (r * 0.62) * Math.cos(midAngle));
            let ty = Math.round(cy + (r * 0.62) * Math.sin(midAngle));
            svg += `<text x="${tx}" y="${ty + 4}" font-size="11" font-weight="900" fill="#FFFFFF" text-anchor="middle">${d.fp}%</text>`;

            curAngle = nextAngle;
        });

        svg += `<circle cx="${cx}" cy="${cy}" r="14" fill="#FFFFFF" />`;
        svg += `</svg>`;
        return svg;
    } else {
        // Gráfico de Barras / Colunas
        let svg = `<svg width="270" height="230" viewBox="0 0 270 230" style="background:#FAFAFA; border:1.5px solid #E5E7EB; border-radius:10px; overflow:visible;">`;
        let ox = 40, oy = 180;

        // Eixos
        svg += `<line x1="${ox}" y1="20" x2="${ox}" y2="${oy}" stroke="#4B5563" stroke-width="2" />`;
        svg += `<line x1="${ox}" y1="${oy}" x2="250" y2="${oy}" stroke="#4B5563" stroke-width="2" />`;

        // Linhas de grade e valores no eixo Y
        [2, 4, 6, 8, 10].forEach(val => {
            let y = oy - (val / 10) * 140;
            svg += `<line x1="${ox}" y1="${y}" x2="245" y2="${y}" stroke="#E5E7EB" stroke-width="1" stroke-dasharray="2,2" />`;
            svg += `<text x="${ox - 6}" y="${y + 4}" font-size="9" fill="#6B7280" text-anchor="end">${val}</text>`;
        });

        // Colunas
        let barW = 34;
        dados.forEach((d, i) => {
            let x = ox + 18 + i * 48;
            let h = (d.fi / 10) * 140;
            let y = oy - h;

            svg += `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="4" fill="${d.cor}" />`;
            svg += `<text x="${x + barW / 2}" y="${y - 4}" font-size="10" font-weight="bold" fill="${d.cor}" text-anchor="middle">${d.fi}</text>`;
            svg += `<text x="${x + barW / 2}" y="${oy + 14}" font-size="9" font-weight="600" fill="#374151" text-anchor="middle">${d.cat.substring(0, 4)}.</text>`;
        });

        svg += `</svg>`;
        return svg;
    }
}

function handleEstatistica8AnoKeydown(e) {
    const s = activeCalcState;

    if (s.activeTab === 'tabela') {
        const N = ESTATISTICA_TABELA_8ANO.totalN;
        const totalRows = ESTATISTICA_TABELA_8ANO.linhas.length;
        let fields = [];
        for (let i = 0; i < totalRows; i++) {
            fields.push(`tab_fi_${i}`, `tab_fr_${i}`, `tab_fp_${i}`, `tab_ang_${i}`);
        }

        if (e.key === 'Enter') {
            e.preventDefault();
            let allOk = true;

            // Soma dos fi digitados pelo utilizador
            let sumFi = 0;
            for (let i = 0; i < totalRows; i++) {
                sumFi += parseInt(s.tab_fi[i], 10) || 0;
            }

            if (sumFi !== N) {
                allOk = false;
            } else {
                for (let i = 0; i < totalRows; i++) {
                    let fi = parseInt(s.tab_fi[i], 10);
                    if (isNaN(fi) || fi <= 0) { allOk = false; break; }

                    let expFr = Math.round((fi / N) * 100) / 100;
                    let expFp = Math.round((fi / N) * 1000) / 10;
                    let expAng = Math.round((fi / N) * 360);

                    let uFr = parseFloat((s.tab_fr[i] || '').replace(',', '.'));
                    let frOk = Math.abs(uFr - expFr) < 0.02;

                    let uFp = parseFloat((s.tab_fp[i] || '').replace(',', '.'));
                    let fpOk = Math.abs(uFp - expFp) < 0.5;

                    let uAng = parseInt(s.tab_ang[i], 10);
                    let angOk = Math.abs(uAng - expAng) <= 1;

                    if (!frOk || !fpOk || !angOk) {
                        allOk = false;
                        break;
                    }
                }
            }

            if (allOk) {
                s.phase = 2;
                setTimeout(() => finalizeCalc(), 100);
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (!s.activePart) return;
        let pParts = s.activePart.split('_');
        let colType = pParts[1];
        let rowIdx = parseInt(pParts[2], 10);
        let val = s[`tab_${colType}`][rowIdx] || '';

        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 5) val += e.key;
        } else if ((e.key === ',' || e.key === '.') && ['fr', 'fp'].includes(colType) && !val.includes(',')) {
            e.preventDefault();
            val += ',';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            val = val.slice(0, -1);
        } else return;

        s[`tab_${colType}`][rowIdx] = val;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
}

function renderEstatistica8AnoOverlay() {
    const s = activeCalcState;
    const N = ESTATISTICA_TABELA_8ANO.totalN;
    const totalRows = ESTATISTICA_TABELA_8ANO.linhas.length;

    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 18px; outline: none; width: 780px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getTableBox = (part, val, isCorrect, minW = '42px', unit = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 2) border = '2px solid transparent';

        return `<div style="display:inline-flex; align-items:center; gap:2px;">
            <div onclick="clickEstatistica8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 32px; padding: 0 6px; border-bottom: ${border}; background: ${bg}; font-size: 16px; font-weight: bold; color: ${col}; cursor: pointer; border-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                ${val === '' ? '&nbsp;' : val}
            </div>
            ${unit ? `<span style="font-size:12px; font-weight:bold; color:#6B7280;">${unit}</span>` : ''}
        </div>`;
    };

    // CABEÇALHO & ABAS
    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 24px; font-weight: 800; color: #1F2937;">Estatística Básica</div>`;
    html += `<span style="background: #EEF2FF; color: #4F46E5; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 12px; text-transform: uppercase;">8º Ano • Tabelas & Gráficos</span>`;
    html += `</div>`;

    html += `<div style="display:flex; gap:6px;">`;
    const tabs = [
        { id: 'variaveis', label: '1. Tipos de Variáveis' },
        { id: 'tabela', label: '2. Tabela de Frequências' },
        { id: 'graficos', label: '3. Gráficos Dinâmicos' }
    ];
    tabs.forEach(t => {
        let isAct = s.activeTab === t.id;
        html += `<button onclick="setEstatistica8AnoTab('${t.id}', event)" style="padding: 7px 12px; border-radius: 8px; border: none; font-size: 12px; font-weight: 800; cursor: pointer; transition: all 0.2s; background: ${isAct ? '#4F46E5' : '#F3F4F6'}; color: ${isAct ? '#FFFFFF' : '#4B5563'}; box-shadow: ${isAct ? '0 2px 5px rgba(79,70,229,0.3)' : 'none'};">${t.label}</button>`;
    });
    html += `</div>`;
    html += `</div>`;

    // ABA 1: VARIÁVEIS
    if (s.activeTab === 'variaveis') {
        const curEx = ESTATISTICA_VAR_EXEMPLOS_8ANO[s.v_exIdx];
        let isAnswered = s.v_selected !== '';
        let isCorrect = isAnswered && s.v_selected === curEx.tipo;

        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 12px;">`;
        html += `<div style="display:flex; gap:6px; width:100%;">`;
        ESTATISTICA_VAR_EXEMPLOS_8ANO.forEach((ex, idx) => {
            let isSel = s.v_exIdx === idx;
            html += `<button onclick="selectEstatisticaVarEx(${idx}, event)" style="padding: 6px 12px; border-radius: 8px; border: 1.5px solid ${isSel ? '#4F46E5' : '#E5E7EB'}; background: ${isSel ? '#4F46E5' : '#FFFFFF'}; color: ${isSel ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer;">Exemplo ${idx + 1}</button>`;
        });
        html += `</div>`;

        html += `<div style="background: #F8FAFC; border-left: 4px solid #4F46E5; border-radius: 8px; padding: 12px 16px; width: 100%;">`;
        html += `<div style="font-size: 14px; font-weight: 800; color: #1E293B;">Pesquisa Amostral:</div>`;
        html += `<div style="font-size: 14px; font-weight: 600; color: #334155; margin-top: 4px;">"${curEx.pesquisa}"</div>`;
        html += `</div>`;

        html += `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%;">`;
        const tiposVar = [
            { id: 'qualitativa_nominal', cat: 'Qualitativa', nome: 'Nominal', desc: 'Atributo sem ordem ou hierarquia (ex: cor, esporte)' },
            { id: 'qualitativa_ordinal', cat: 'Qualitativa', nome: 'Ordinal', desc: 'Categoria com progressão ou nível (ex: escolaridade)' },
            { id: 'quantitativa_discreta', cat: 'Quantitativa', nome: 'Discreta', desc: 'Contagem finita em números inteiros (ex: irmãos)' },
            { id: 'quantitativa_continua', cat: 'Quantitativa', nome: 'Contínua', desc: 'Medição contínua com decimais possíveis (ex: peso, altura)' }
        ];

        tiposVar.forEach(t => {
            let isChoice = s.v_selected === t.id;
            let btnBg = '#FFFFFF', btnBorder = '#E5E7EB', textCol = '#1F2937';
            if (isChoice) {
                if (isCorrect) { btnBg = '#D1FAE5'; btnBorder = '#10B981'; textCol = '#047857'; }
                else { btnBg = '#FEE2E2'; btnBorder = '#EF4444'; textCol = '#991B1B'; }
            }
            html += `<button onclick="chooseEstatisticaVarType('${t.id}', event)" style="display:flex; flex-direction:column; align-items:flex-start; gap:4px; padding: 10px 14px; border-radius: 10px; border: 2px solid ${btnBorder}; background: ${btnBg}; cursor: pointer; text-align: left; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">`;
            html += `<div style="display:flex; align-items:center; gap:6px;"><span style="font-size: 11px; font-weight: 800; color: #4F46E5; text-transform: uppercase;">${t.cat}</span><span style="font-size: 14px; font-weight: 800; color: ${textCol};">${t.nome}</span></div>`;
            html += `<div style="font-size: 11px; color: #64748B;">${t.desc}</div>`;
            html += `</button>`;
        });
        html += `</div>`;

        if (isAnswered) {
            html += `<div style="background: ${isCorrect ? '#ECFDF5' : '#FEF2F2'}; border-left: 3px solid ${isCorrect ? '#10B981' : '#EF4444'}; border-radius: 6px; padding: 8px 12px; font-size: 12px; color: ${isCorrect ? '#065F46' : '#991B1B'}; width: 100%;">`;
            html += `<b>${isCorrect ? 'Correto!' : 'Tente novamente:'}</b> ${curEx.dica}`;
            html += `</div>`;
        }
        html += `</div>`;
    }

    // ABA 2: TABELA DE FREQUÊNCIAS LIVRE E DINÂMICA
    else if (s.activeTab === 'tabela') {
        const dados = ESTATISTICA_TABELA_8ANO.linhas;

        // Calcular a soma atual de fi
        let sumFi = 0;
        let allFiFilled = true;
        for (let i = 0; i < totalRows; i++) {
            let val = parseInt(s.tab_fi[i], 10);
            if (!isNaN(val)) sumFi += val;
            else allFiFilled = false;
        }

        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 10px;">`;
        html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; background:#F8FAFC; border:1px solid #E2E8F0; border-radius:8px; padding:6px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #1E293B;">Modalidade Desportiva Favorita (Amostra: N = ${N} alunos)</div>`;
        html += `<div style="font-size: 11px; font-weight: 700; color: #4F46E5;">Fórmulas: fᵣ = fᵢ/${N} &bull; f% = fᵣ&times;100 &bull; &alpha; = f%&times;3,6&deg;</div>`;
        html += `</div>`;

        html += `<div style="overflow-x:auto; width:100%;">`;
        html += `<table style="width: 100%; border-collapse: collapse; text-align: center; font-size: 13px;">`;
        html += `<tr style="background: #F1F5F9; border-bottom: 2px solid #CBD5E1; color: #334155; font-weight: 800;">`;
        html += `<th style="padding: 8px; text-align: left;">Variável (Modalidade)</th>`;
        html += `<th style="padding: 8px;">Freq. Absoluta (fᵢ)</th>`;
        html += `<th style="padding: 8px;">Freq. Relativa (fᵣ)</th>`;
        html += `<th style="padding: 8px;">Freq. Percentual (f%)</th>`;
        html += `<th style="padding: 8px;">Ângulo do Setor (&alpha;)</th>`;
        html += `</tr>`;

        dados.forEach((d, i) => {
            let rawFi = s.tab_fi[i];
            let fiVal = parseInt(rawFi, 10);
            let hasFi = !isNaN(fiVal) && fiVal >= 0;

            // Validação de fi: se todos estiverem preenchidos, valida se a soma bate N
            let fiOk = null;
            if (rawFi !== '') {
                fiOk = allFiFilled ? (sumFi === N) : null;
            }

            // Validação dinâmica de fr, fp e ang com base no fi digitado pelo utilizador
            let frOk = null;
            let fpOk = null;
            let angOk = null;

            if (hasFi && fiVal > 0) {
                let expFr = Math.round((fiVal / N) * 100) / 100;
                let expFp = Math.round((fiVal / N) * 1000) / 10;
                let expAng = Math.round((fiVal / N) * 360);

                if (s.tab_fr[i] !== '') {
                    let uFr = parseFloat(s.tab_fr[i].replace(',', '.'));
                    frOk = Math.abs(uFr - expFr) < 0.02;
                }
                if (s.tab_fp[i] !== '') {
                    let uFp = parseFloat(s.tab_fp[i].replace(',', '.'));
                    fpOk = Math.abs(uFp - expFp) < 0.5;
                }
                if (s.tab_ang[i] !== '') {
                    let uAng = parseInt(s.tab_ang[i], 10);
                    angOk = Math.abs(uAng - expAng) <= 1;
                }
            }

            if (s.phase === 2) { fiOk = true; frOk = true; fpOk = true; angOk = true; }

            html += `<tr style="border-bottom: 1px solid #E2E8F0; background: ${i % 2 === 0 ? '#FFFFFF' : '#FAFAFA'};">`;
            html += `<td style="padding: 6px 10px; text-align: left; font-weight: 700; color: ${d.cor};">&#9632; ${d.cat}</td>`;
            html += `<td style="padding: 6px;">${getTableBox(`tab_fi_${i}`, s.tab_fi[i], fiOk, '36px')}</td>`;
            html += `<td style="padding: 6px;">${getTableBox(`tab_fr_${i}`, s.tab_fr[i], frOk, '44px')}</td>`;
            html += `<td style="padding: 6px;">${getTableBox(`tab_fp_${i}`, s.tab_fp[i], fpOk, '44px', '%')}</td>`;
            html += `<td style="padding: 6px;">${getTableBox(`tab_ang_${i}`, s.tab_ang[i], angOk, '44px', '&deg;')}</td>`;
            html += `</tr>`;
        });

        // Rodapé com somatório dinâmico
        let sumCol = allFiFilled ? (sumFi === N ? '#059669' : '#DC2626') : '#4B5563';
        html += `<tr style="background: #EEF2FF; font-weight: 900; color: #1E1B4B; border-top: 2px solid #818CF8;">`;
        html += `<td style="padding: 8px 10px; text-align: left;">Total (&Sigma;)</td>`;
        html += `<td style="padding: 8px; color: ${sumCol};">${sumFi} / ${N}</td>`;
        html += `<td style="padding: 8px;">1,00</td>`;
        html += `<td style="padding: 8px;">100%</td>`;
        html += `<td style="padding: 8px;">360&deg;</td>`;
        html += `</tr>`;

        html += `</table>`;
        html += `</div>`;

        html += `<div style="font-size: 11px; color: #64748B; text-align: center;">(Digite os valores de fᵢ somando 20. O sistema validará fᵣ, f% e &alpha; calculados para as suas escolhas)</div>`;
        html += `</div>`;
    }

    // ABA 3: GRÁFICOS DINÂMICOS BASEADOS NOS DADOS REAIS DO UTILIZADOR
    else if (s.activeTab === 'graficos') {
        const defaultDados = ESTATISTICA_TABELA_8ANO.linhas;

        // Monta os dados dinâmicos com base no que foi digitado na tabela
        let userDados = defaultDados.map((d, i) => {
            let userFi = parseInt(s.tab_fi[i], 10);
            let fi = (!isNaN(userFi) && userFi > 0) ? userFi : d.fi;
            let fp = Math.round((fi / N) * 1000) / 10;
            let ang = Math.round((fi / N) * 360);
            return { cat: d.cat, fi: fi, fp: fp, ang: ang, cor: d.cor };
        });

        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 12px;">`;
        html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%;">`;
        html += `<div style="font-size: 13px; font-weight: 700; color: #374151;">Gráficos Gerados Dinamicamente da sua Tabela:</div>`;
        html += `<div style="display:flex; gap:6px;">`;
        html += `<button onclick="setEstatisticaChartType('pizza', event)" style="padding: 5px 12px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1.5px solid ${s.chartType === 'pizza' ? '#4F46E5' : '#D1D5DB'}; background: ${s.chartType === 'pizza' ? '#4F46E5' : 'white'}; color: ${s.chartType === 'pizza' ? 'white' : '#374151'}; cursor: pointer;">Gráfico de Setores (Pizza)</button>`;
        html += `<button onclick="setEstatisticaChartType('colunas', event)" style="padding: 5px 12px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1.5px solid ${s.chartType === 'colunas' ? '#4F46E5' : '#D1D5DB'}; background: ${s.chartType === 'colunas' ? '#4F46E5' : 'white'}; color: ${s.chartType === 'colunas' ? 'white' : '#374151'}; cursor: pointer;">Gráfico de Colunas</button>`;
        html += `</div>`;
        html += `</div>`;

        html += `<div style="display: grid; grid-template-columns: 290px 1fr; gap: 16px; width: 100%; align-items: center; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px;">`;

        // Coluna Esquerda: Renderiza o gráfico com userDados
        html += `<div style="display:flex; justify-content:center; align-items:center;">`;
        if (s.chartType === 'pizza') {
            let svg = `<svg width="250" height="230" viewBox="0 0 250 230" style="overflow:visible; filter:drop-shadow(0 3px 6px rgba(0,0,0,0.1));">`;
            let cx = 125, cy = 115, r = 85;
            let curAngle = 0;

            userDados.forEach(d => {
                let nextAngle = curAngle + d.ang;
                let path = getPieSlicePath8Ano(cx, cy, r, curAngle, nextAngle);
                svg += `<path d="${path}" fill="${d.cor}" stroke="#FFFFFF" stroke-width="2.5" />`;
                let midAngle = ((curAngle + nextAngle) / 2 - 90) * Math.PI / 180;
                let tx = Math.round(cx + (r * 0.62) * Math.cos(midAngle));
                let ty = Math.round(cy + (r * 0.62) * Math.sin(midAngle));
                svg += `<text x="${tx}" y="${ty + 4}" font-size="11" font-weight="900" fill="#FFFFFF" text-anchor="middle">${d.fp}%</text>`;
                curAngle = nextAngle;
            });
            svg += `<circle cx="${cx}" cy="${cy}" r="14" fill="#FFFFFF" />`;
            svg += `</svg>`;
            html += svg;
        } else {
            let svg = `<svg width="270" height="230" viewBox="0 0 270 230" style="background:#FAFAFA; border:1.5px solid #E5E7EB; border-radius:10px; overflow:visible;">`;
            let ox = 40, oy = 180;
            svg += `<line x1="${ox}" y1="20" x2="${ox}" y2="${oy}" stroke="#4B5563" stroke-width="2" />`;
            svg += `<line x1="${ox}" y1="${oy}" x2="250" y2="${oy}" stroke="#4B5563" stroke-width="2" />`;

            let maxVal = Math.max(...userDados.map(d => d.fi), 10);
            for (let v = 2; v <= maxVal; v += 2) {
                let y = oy - (v / maxVal) * 140;
                svg += `<line x1="${ox}" y1="${y}" x2="245" y2="${y}" stroke="#E5E7EB" stroke-width="1" stroke-dasharray="2,2" />`;
                svg += `<text x="${ox - 6}" y="${y + 4}" font-size="9" fill="#6B7280" text-anchor="end">${v}</text>`;
            }

            let barW = 34;
            userDados.forEach((d, i) => {
                let x = ox + 18 + i * 48;
                let h = (d.fi / maxVal) * 140;
                let y = oy - h;
                svg += `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="4" fill="${d.cor}" />`;
                svg += `<text x="${x + barW / 2}" y="${y - 4}" font-size="10" font-weight="bold" fill="${d.cor}" text-anchor="middle">${d.fi}</text>`;
                svg += `<text x="${x + barW / 2}" y="${oy + 14}" font-size="9" font-weight="600" fill="#374151" text-anchor="middle">${d.cat.substring(0, 4)}.</text>`;
            });
            svg += `</svg>`;
            html += svg;
        }
        html += `</div>`;

        // Coluna Direita: Legenda Dinâmica
        html += `<div style="display: flex; flex-direction: column; gap: 8px;">`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #1F2937; border-bottom: 1.5px dashed #CBD5E1; padding-bottom: 4px;">Legenda Dinâmica da Amostra:</div>`;

        userDados.forEach(d => {
            html += `<div style="display:flex; justify-content:space-between; align-items:center; background:white; border:1px solid #E5E7EB; border-radius:6px; padding:6px 10px;">`;
            html += `<div style="display:flex; align-items:center; gap:6px;">`;
            html += `<span style="display:inline-block; width:12px; height:12px; border-radius:3px; background:${d.cor};"></span>`;
            html += `<span style="font-size:12px; font-weight:700; color:#374151;">${d.cat}</span>`;
            html += `</div>`;
            html += `<div style="font-size:11px; font-weight:700; color:#6B7280;">${d.fi} alunos &bull; <b>${d.fp}%</b> (${d.ang}&deg;)</div>`;
            html += `</div>`;
        });

        html += `<div style="background:#EFF6FF; border-left:3px solid #3B82F6; border-radius:6px; padding:6px 10px; font-size:11px; color:#1E40AF; margin-top:4px;">`;
        html += `Os gráficos adaptam-se automaticamente a qualquer distribuição de frequência inserida na tabela!`;
        html += `</div>`;

        html += `</div>`;
        html += `</div>`;
        html += `</div>`;
    }

    // RODAPÉ
    if (s.phase === 2) {
        html += `<div style="font-size: 13px; font-weight: bold; color: #10B981; margin-top: 4px;">Tabela e cálculos estatísticos validados com sucesso!</div>`;
    } else {
        html += `<div style="font-size: 12px; color: #6B7280; margin-top: 4px;">(Tab navega entre os campos • Enter valida as contas da sua tabela)</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 2) {
        s.el.style.border = '2px solid #10B981';
        s.el.style.boxShadow = '0 10px 25px rgba(16,185,129,0.15)';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

window.renderEstatistica8AnoOverlay = renderEstatistica8AnoOverlay;
window.handleEstatistica8AnoKeydown = handleEstatistica8AnoKeydown;

// =========================================
// MEDIDAS ESTATÍSTICAS (8º ANO)
// =========================================
const MEDIDAS_SCENARIOS_8ANO = [
    {
        id: 'notas',
        titulo: 'Notas de Matemática (N ímpar = 5)',
        contexto: 'Notas obtidas por um estudante nos 5 trabalhos do bimestre:',
        raw: [4, 7, 8, 7, 9],
        rol: [4, 7, 7, 8, 9],
        N: 5,
        soma: 35,
        media: 7.0,
        media_str: '7',
        moda: '7',
        mediana: 7.0,
        mediana_str: '7',
        mediana_pos: '3ª posição (termo central)',
        amp_max: 9,
        amp_min: 4,
        amplitude: 5,
        explicacao: 'Como N = 5 é ímpar, a mediana é exatamente o 3º termo do Rol: 7. A moda é 7 (aparece 2 vezes).'
    },
    {
        id: 'pontos',
        titulo: 'Pontos no Campeonato (N par = 6)',
        contexto: 'Pontuações de uma equipa em 6 jogos consecutivos:',
        raw: [12, 18, 15, 20, 15, 10],
        rol: [10, 12, 15, 15, 18, 20],
        N: 6,
        soma: 90,
        media: 15.0,
        media_str: '15',
        moda: '15',
        mediana: 15.0,
        mediana_str: '15',
        mediana_pos: 'Média do 3º e 4º termos: (15 + 15)/2',
        amp_max: 20,
        amp_min: 10,
        amplitude: 10,
        explicacao: 'Como N = 6 é par, a mediana é a média aritmética dos dois termos centrais: (15 + 15)/2 = 15.'
    },
    {
        id: 'temperatura',
        titulo: 'Temperaturas Máximas (Mediana com Decimal)',
        contexto: 'Temperaturas máximas (°C) registadas numa cidade durante 6 dias:',
        raw: [21, 24, 26, 21, 23, 29],
        rol: [21, 21, 23, 24, 26, 29],
        N: 6,
        soma: 144,
        media: 24.0,
        media_str: '24',
        moda: '21',
        mediana: 23.5,
        mediana_str: '23,5',
        mediana_pos: 'Média do 3º e 4º termos: (23 + 24)/2',
        amp_max: 29,
        amp_min: 21,
        amplitude: 8,
        explicacao: 'Os dois termos centrais do Rol são 23 e 24. A mediana é a média entre eles: (23 + 24)/2 = 23,5 °C.'
    }
];

function calcCustomStats8Ano(rawStr) {
    if (!rawStr) return null;
    let parts = rawStr.split(/[,;\s]+/).map(v => parseFloat(v.replace(',', '.'))).filter(v => !isNaN(v));
    if (parts.length === 0) return null;
    let rol = [...parts].sort((a, b) => a - b);
    let N = rol.length;
    let soma = Math.round(rol.reduce((a, b) => a + b, 0) * 100) / 100;
    let media = Math.round((soma / N) * 100) / 100;
    
    // Mediana
    let mediana = 0;
    let medianaDesc = '';
    if (N % 2 !== 0) {
        let midIdx = Math.floor(N / 2);
        mediana = rol[midIdx];
        medianaDesc = `Termo central (posição ${midIdx + 1})`;
    } else {
        let mid1 = rol[N / 2 - 1];
        let mid2 = rol[N / 2];
        mediana = Math.round(((mid1 + mid2) / 2) * 100) / 100;
        medianaDesc = `Média dos termos centrais: (${mid1} + ${mid2})/2`;
    }

    // Moda
    let counts = {};
    let maxC = 0;
    rol.forEach(val => {
        counts[val] = (counts[val] || 0) + 1;
        if (counts[val] > maxC) maxC = counts[val];
    });

    let modas = [];
    if (maxC > 1) {
        for (let k in counts) {
            if (counts[k] === maxC) modas.push(k);
        }
    }
    let modaStr = modas.length > 0 ? modas.join(', ') : 'Amodal (nenhuma)';

    // Amplitude
    let ampMin = rol[0];
    let ampMax = rol[rol.length - 1];
    let amplitude = Math.round((ampMax - ampMin) * 100) / 100;

    return { raw: parts, rol, N, soma, media, mediana, medianaDesc, modaStr, ampMin, ampMax, amplitude };
}

window.setMedidas8AnoTab = function(tab, event) {
    if (activeCalcState && activeCalcState.operator === 'medidas-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activeTab = tab;
        activeCalcState.phase = 1;
        if (tab === 'guiado') activeCalcState.activePart = 'in_soma';
        else if (tab === 'livre') activeCalcState.activePart = 'free_soma';
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.selectMedidasScenario = function(idx, event) {
    if (activeCalcState && activeCalcState.operator === 'medidas-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.scenIdx = idx;
        activeCalcState.in_soma = '';
        activeCalcState.in_media = '';
        activeCalcState.in_moda = '';
        activeCalcState.in_mediana = '';
        activeCalcState.in_amp = '';
        activeCalcState.activePart = 'in_soma';
        activeCalcState.phase = 1;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.clickMedidas8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'medidas-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleMedidas8AnoKeydown(e) {
    const s = activeCalcState;

    if (s.activeTab === 'guiado') {
        const scen = MEDIDAS_SCENARIOS_8ANO[s.scenIdx];
        let fields = ['in_soma', 'in_media', 'in_moda', 'in_mediana', 'in_amp'];

        if (e.key === 'Enter') {
            e.preventDefault();
            let somaOk = parseInt(s.in_soma, 10) === scen.soma;
            let uMed = parseFloat((s.in_media || '').replace(',', '.'));
            let medOk = Math.abs(uMed - scen.media) < 0.05;
            let modaClean = (s.in_moda || '').trim().toLowerCase().replace(/\s/g, '');
            let expModaClean = scen.moda.toLowerCase().replace(/\s/g, '');
            let modaOk = modaClean === expModaClean || (modaClean === 'amodal' && expModaClean === 'amodal');
            let uMediana = parseFloat((s.in_mediana || '').replace(',', '.'));
            let medianaOk = Math.abs(uMediana - scen.mediana) < 0.05;
            let ampOk = parseInt(s.in_amp, 10) === scen.amplitude;

            if (somaOk && medOk && modaOk && medianaOk && ampOk) {
                s.phase = 2;
                setTimeout(() => finalizeCalc(), 100);
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (!s.activePart) return;
        let val = s[s.activePart] || '';

        if (s.activePart === 'in_moda') {
            if (e.key.length === 1 && /[0-9a-zA-Z, ]/.test(e.key)) {
                e.preventDefault();
                if (val.length < 15) val += e.key;
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                val = val.slice(0, -1);
            } else return;
        } else {
            if (/^[0-9]$/.test(e.key)) {
                e.preventDefault();
                if (val.length < 6) val += e.key;
            } else if ((e.key === ',' || e.key === '.') && ['in_media', 'in_mediana'].includes(s.activePart) && !val.includes(',')) {
                e.preventDefault();
                val += ',';
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                val = val.slice(0, -1);
            } else return;
        }

        s[s.activePart] = val;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();

    } else if (s.activeTab === 'livre') {
        let stats = calcCustomStats8Ano(s.rawInput);
        let fields = ['rawInput', 'free_soma', 'free_media', 'free_moda', 'free_mediana', 'free_amp'];

        if (e.key === 'Enter') {
            e.preventDefault();
            if (stats) {
                let somaOk = parseFloat(s.free_soma.replace(',', '.')) === stats.soma;
                let uMed = parseFloat(s.free_media.replace(',', '.'));
                let medOk = Math.abs(uMed - stats.media) < 0.05;
                let uMediana = parseFloat(s.free_mediana.replace(',', '.'));
                let medianaOk = Math.abs(uMediana - stats.mediana) < 0.05;
                let ampOk = parseFloat(s.free_amp.replace(',', '.')) === stats.amplitude;

                if (somaOk && medOk && medianaOk && ampOk) {
                    s.phase = 2;
                    setTimeout(() => finalizeCalc(), 100);
                }
            }
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
            return;
        }

        if (!s.activePart) return;
        let val = s[s.activePart] || '';

        if (s.activePart === 'rawInput') {
            if (e.key.length === 1 && /[0-9,;.\- ]/.test(e.key)) {
                e.preventDefault();
                if (val.length < 50) val += e.key;
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                val = val.slice(0, -1);
            } else return;
        } else if (s.activePart === 'free_moda') {
            if (e.key.length === 1 && /[0-9a-zA-Z,.\- ]/.test(e.key)) {
                e.preventDefault();
                if (val.length < 20) val += e.key;
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                val = val.slice(0, -1);
            } else return;
        } else {
            if (/^[0-9]$/.test(e.key)) {
                e.preventDefault();
                if (val.length < 6) val += e.key;
            } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
                e.preventDefault();
                val += ',';
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                val = val.slice(0, -1);
            } else return;
        }

        s[s.activePart] = val;
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
}

function renderMedidas8AnoOverlay() {
    const s = activeCalcState;

    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 18px; outline: none; width: 780px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getBox = (part, val, isCorrect, minW = '46px', hint = '', unit = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 2) border = '2px solid transparent';

        let labelHtml = hint ? `<div style="font-size: 10px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${hint}</div>` : '';

        return `<div style="display:inline-flex; flex-direction:column; align-items:center;">
            ${labelHtml}
            <div style="display:flex; align-items:center; gap:2px;">
                <div onclick="clickMedidas8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 34px; padding: 0 8px; border-bottom: ${border}; background: ${bg}; font-size: 18px; font-weight: bold; color: ${col}; cursor: pointer; border-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                    ${val === '' ? '&nbsp;' : val}
                </div>
                ${unit ? `<span style="font-size:15px; font-weight:bold; color:#4B5563;">${unit}</span>` : ''}
            </div>
        </div>`;
    };

    // CABEÇALHO & SELEÇÃO DE ABAS
    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 24px; font-weight: 800; color: #1F2937;">Medidas Estatísticas</div>`;
    html += `<span style="background: #EEF2FF; color: #4F46E5; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 12px; text-transform: uppercase;">8º Ano • Tendência Central & Dispersão</span>`;
    html += `</div>`;

    html += `<div style="display:flex; gap:6px;">`;
    const tabs = [
        { id: 'guiado', label: '1. Exercícios Guiados' },
        { id: 'livre', label: '2. Calculadora Livre' },
        { id: 'conceitos', label: '3. Resumo & Conceitos' }
    ];
    tabs.forEach(t => {
        let isAct = s.activeTab === t.id;
        html += `<button onclick="setMedidas8AnoTab('${t.id}', event)" style="padding: 7px 12px; border-radius: 8px; border: none; font-size: 12px; font-weight: 800; cursor: pointer; transition: all 0.2s; background: ${isAct ? '#4F46E5' : '#F3F4F6'}; color: ${isAct ? '#FFFFFF' : '#4B5563'}; box-shadow: ${isAct ? '0 2px 5px rgba(79,70,229,0.3)' : 'none'};">${t.label}</button>`;
    });
    html += `</div>`;
    html += `</div>`;

    // ABA 1: EXERCÍCIOS GUIADOS
    if (s.activeTab === 'guiado') {
        const scen = MEDIDAS_SCENARIOS_8ANO[s.scenIdx];

        let somaOk = s.in_soma !== '' ? parseInt(s.in_soma, 10) === scen.soma : null;
        let uMed = parseFloat((s.in_media || '').replace(',', '.'));
        let medOk = s.in_media !== '' ? Math.abs(uMed - scen.media) < 0.05 : null;

        let modaClean = (s.in_moda || '').trim().toLowerCase().replace(/\s/g, '');
        let expModaClean = scen.moda.toLowerCase().replace(/\s/g, '');
        let modaOk = s.in_moda !== '' ? (modaClean === expModaClean || (modaClean === 'amodal' && expModaClean === 'amodal')) : null;

        let uMediana = parseFloat((s.in_mediana || '').replace(',', '.'));
        let medianaOk = s.in_mediana !== '' ? Math.abs(uMediana - scen.mediana) < 0.05 : null;

        let ampOk = s.in_amp !== '' ? parseInt(s.in_amp, 10) === scen.amplitude : null;

        if (s.phase === 2) { somaOk = true; medOk = true; modaOk = true; medianaOk = true; ampOk = true; }

        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 12px;">`;

        // SELETOR DE CENÁRIOS
        html += `<div style="display:flex; gap:6px; width:100%;">`;
        MEDIDAS_SCENARIOS_8ANO.forEach((sc, idx) => {
            let isSel = s.scenIdx === idx;
            html += `<button onclick="selectMedidasScenario(${idx}, event)" style="padding: 6px 12px; border-radius: 8px; border: 1.5px solid ${isSel ? '#4F46E5' : '#E5E7EB'}; background: ${isSel ? '#4F46E5' : '#FFFFFF'}; color: ${isSel ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer;">${sc.titulo}</button>`;
        });
        html += `</div>`;

        // ENUNCIADO E DADOS BRUTOS
        html += `<div style="background: #F8FAFC; border-left: 4px solid #4F46E5; border-radius: 8px; padding: 10px 14px; width: 100%; font-size: 13px; color: #1E293B; line-height: 1.4;">`;
        html += `<b>Situação:</b> ${scen.contexto} <span style="background:#EEF2FF; color:#4338CA; padding:2px 8px; border-radius:6px; font-weight:bold; font-size:14px; margin-left:4px;">${scen.raw.join(' &bull; ')}</span>`;
        html += `</div>`;

        // ROL EM DESTAQUE VISUAL (ORDENAÇÃO)
        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: #FFFBEB; border: 1.5px solid #FCD34D; border-radius: 10px; padding: 10px 14px; width: 100%;">`;
        html += `<div style="display:flex; flex-direction:column; gap:2px;">`;
        html += `<div style="font-size: 12px; font-weight: 800; color: #B45309; text-transform: uppercase;">1º Passo Fundamental: Organizar o Rol (Ordem Crescente)</div>`;
        html += `<div style="font-size: 11px; color: #78350F;">Total de dados: <b>N = ${scen.N}</b> (${scen.N % 2 === 0 ? 'Par' : 'Ímpar'})</div>`;
        html += `</div>`;

        // Caixas das posições do Rol
        html += `<div style="display: flex; gap: 6px; align-items: center;">`;
        scen.rol.forEach((val, i) => {
            let isCenter = (scen.N % 2 !== 0 && i === Math.floor(scen.N / 2)) ||
                           (scen.N % 2 === 0 && (i === scen.N / 2 - 1 || i === scen.N / 2));
            
            html += `<div style="display:flex; flex-direction:column; align-items:center; gap:2px;">`;
            html += `<span style="font-size:9px; font-weight:700; color:${isCenter ? '#9A3412' : '#9CA3AF'};">${i + 1}º</span>`;
            html += `<div style="background:${isCenter ? '#FEF08A' : 'white'}; border:1.5px solid ${isCenter ? '#F59E0B' : '#D1D5DB'}; color:${isCenter ? '#92400E' : '#1F2937'}; font-weight:900; font-size:15px; width:34px; height:34px; display:flex; align-items:center; justify-content:center; border-radius:6px; box-shadow:0 1px 2px rgba(0,0,0,0.05);">${val}</div>`;
            html += `</div>`;
        });
        html += `</div>`;
        html += `</div>`;

        // GRELHA 2x2 DAS 4 MEDIDAS ESTATÍSTICAS
        html += `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; width: 100%;">`;

        // CARD 1: MÉDIA ARITMÉTICA
        html += `<div style="display: flex; flex-direction: column; gap: 8px; background: #FAFAFA; border: 1.5px solid #E5E7EB; border-radius: 10px; padding: 12px;">`;
        html += `<div style="display:flex; justify-content:space-between; align-items:center;">`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #1E40AF;">Média Aritmética (x̄)</div>`;
        html += `<div style="font-size: 10px; font-weight: 700; color: #6B7280; background: white; padding: 1px 6px; border-radius: 4px; border: 1px solid #E5E7EB;">x̄ = &Sigma;x / N</div>`;
        html += `</div>`;
        html += `<div style="display: flex; align-items: center; justify-content: space-between; font-size: 13px; font-weight: 600; color: #374151;">`;
        html += `<span>1. Soma de todos:</span>`;
        html += getBox('in_soma', s.in_soma, somaOk, '50px', 'Soma (&Sigma;)');
        html += `</div>`;
        html += `<div style="display: flex; align-items: center; justify-content: space-between; font-size: 13px; font-weight: 600; color: #374151;">`;
        html += `<span>2. Dividir por N (${scen.N}):</span>`;
        html += getBox('in_media', s.in_media, medOk, '50px', 'Média (x̄)');
        html += `</div>`;
        html += `</div>`;

        // CARD 2: MODA
        html += `<div style="display: flex; flex-direction: column; gap: 8px; background: #FAFAFA; border: 1.5px solid #E5E7EB; border-radius: 10px; padding: 12px;">`;
        html += `<div style="display:flex; justify-content:space-between; align-items:center;">`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #047857;">Moda (Mₒ)</div>`;
        html += `<div style="font-size: 10px; font-weight: 700; color: #6B7280; background: white; padding: 1px 6px; border-radius: 4px; border: 1px solid #E5E7EB;">Valor Mais Frequente</div>`;
        html += `</div>`;
        html += `<div style="font-size: 11px; color: #6B7280;">Observe qual elemento tem a maior frequência no conjunto:</div>`;
        html += `<div style="display: flex; align-items: center; justify-content: space-between; font-size: 13px; font-weight: 600; color: #374151; margin-top: 4px;">`;
        html += `<span>Moda do conjunto:</span>`;
        html += getBox('in_moda', s.in_moda, modaOk, '70px', 'Moda (Mₒ)');
        html += `</div>`;
        html += `</div>`;

        // CARD 3: MEDIANA
        html += `<div style="display: flex; flex-direction: column; gap: 8px; background: #FAFAFA; border: 1.5px solid #E5E7EB; border-radius: 10px; padding: 12px;">`;
        html += `<div style="display:flex; justify-content:space-between; align-items:center;">`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #B45309;">Mediana (M_d)</div>`;
        html += `<div style="font-size: 10px; font-weight: 700; color: #6B7280; background: white; padding: 1px 6px; border-radius: 4px; border: 1px solid #E5E7EB;">Centro do Rol</div>`;
        html += `</div>`;
        html += `<div style="font-size: 11px; color: #92400E; font-weight: 600;">${scen.mediana_pos}</div>`;
        html += `<div style="display: flex; align-items: center; justify-content: space-between; font-size: 13px; font-weight: 600; color: #374151; margin-top: 4px;">`;
        html += `<span>Valor da Mediana:</span>`;
        html += getBox('in_mediana', s.in_mediana, medianaOk, '60px', 'Mediana (M_d)');
        html += `</div>`;
        html += `</div>`;

        // CARD 4: AMPLITUDE
        html += `<div style="display: flex; flex-direction: column; gap: 8px; background: #FAFAFA; border: 1.5px solid #E5E7EB; border-radius: 10px; padding: 12px;">`;
        html += `<div style="display:flex; justify-content:space-between; align-items:center;">`;
        html += `<div style="font-size: 13px; font-weight: 800; color: #7C3AED;">Amplitude (A)</div>`;
        html += `<div style="font-size: 10px; font-weight: 700; color: #6B7280; background: white; padding: 1px 6px; border-radius: 4px; border: 1px solid #E5E7EB;">A = Máx &minus; Mín</div>`;
        html += `</div>`;
        html += `<div style="font-size: 11px; color: #6B7280;">Diferença entre extremos: ${scen.amp_max} &minus; ${scen.amp_min}</div>`;
        html += `<div style="display: flex; align-items: center; justify-content: space-between; font-size: 13px; font-weight: 600; color: #374151; margin-top: 4px;">`;
        html += `<span>Amplitude Total:</span>`;
        html += getBox('in_amp', s.in_amp, ampOk, '50px', 'Amplitude (A)');
        html += `</div>`;
        html += `</div>`;

        html += `</div>`;
        html += `</div>`;
    }

    // ABA 2: CALCULADORA LIVRE PARA QUALQUER CONJUNTO
    else if (s.activeTab === 'livre') {
        let stats = calcCustomStats8Ano(s.rawInput);

        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 12px;">`;

        html += `<div style="background: #EFF6FF; border: 1.5px solid #BFDBFE; border-radius: 10px; padding: 10px 14px; width: 100%;">`;
        html += `<div style="font-size: 12px; font-weight: 800; color: #1E40AF; text-transform: uppercase;">Modo Livre de Análise Estatística:</div>`;
        html += `<div style="font-size: 12px; color: #1E3A8A; margin-top: 2px;">Digite quaisquer números separados por vírgula ou espaço para calcular todas as medidas:</div>`;
        html += `</div>`;

        // ENTRADA DE NÚMEROS LIVRES
        html += `<div style="display:flex; flex-direction:column; gap:4px; width:100%; background:#FAFAFA; border:2px solid #E5E7EB; border-radius:10px; padding:12px;">`;
        html += `<div style="font-size: 11px; font-weight: 700; color: #4B5563;">Conjunto de Dados Brutos (Edite livremente):</div>`;
        html += getBox('rawInput', s.rawInput, null, '280px', '', '');
        html += `</div>`;

        if (stats) {
            let somaOk = s.free_soma !== '' ? parseFloat(s.free_soma.replace(',', '.')) === stats.soma : null;
            let uMed = parseFloat((s.free_media || '').replace(',', '.'));
            let medOk = s.free_media !== '' ? Math.abs(uMed - stats.media) < 0.05 : null;
            let uMediana = parseFloat((s.free_mediana || '').replace(',', '.'));
            let medianaOk = s.free_mediana !== '' ? Math.abs(uMediana - stats.mediana) < 0.05 : null;
            let ampOk = s.free_amp !== '' ? parseFloat(s.free_amp.replace(',', '.')) === stats.amplitude : null;
            if (s.phase === 2) { somaOk = true; medOk = true; medianaOk = true; ampOk = true; }

            html += `<div style="background: #F0FDF4; border: 1px solid #86EFAC; border-radius: 8px; padding: 8px 12px; font-size: 12px; color: #166534;">`;
            html += `<b>Rol Ordenado (N = ${stats.N}):</b> [ ${stats.rol.join(', ')} ]`;
            html += `</div>`;

            html += `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%;">`;

            html += `<div style="background:white; border:1px solid #E5E7EB; border-radius:8px; padding:10px; display:flex; justify-content:space-between; align-items:center;">`;
            html += `<div style="font-size:12px; font-weight:600; color:#374151;">Média (&Sigma; / ${stats.N}):</div>`;
            html += getBox('free_media', s.free_media, medOk, '55px', 'x̄');
            html += `</div>`;

            html += `<div style="background:white; border:1px solid #E5E7EB; border-radius:8px; padding:10px; display:flex; justify-content:space-between; align-items:center;">`;
            html += `<div style="font-size:12px; font-weight:600; color:#374151;">Moda (${stats.modaStr}):</div>`;
            html += getBox('free_moda', s.free_moda, null, '65px', 'Mₒ');
            html += `</div>`;

            html += `<div style="background:white; border:1px solid #E5E7EB; border-radius:8px; padding:10px; display:flex; justify-content:space-between; align-items:center;">`;
            html += `<div style="font-size:12px; font-weight:600; color:#374151;">Mediana:</div>`;
            html += getBox('free_mediana', s.free_mediana, medianaOk, '55px', 'M_d');
            html += `</div>`;

            html += `<div style="background:white; border:1px solid #E5E7EB; border-radius:8px; padding:10px; display:flex; justify-content:space-between; align-items:center;">`;
            html += `<div style="font-size:12px; font-weight:600; color:#374151;">Amplitude (${stats.ampMax} &minus; ${stats.ampMin}):</div>`;
            html += getBox('free_amp', s.free_amp, ampOk, '55px', 'A');
            html += `</div>`;

            html += `</div>`;
        }

        html += `</div>`;
    }

    // ABA 3: RESUMO & CONCEITOS VISUAIS
    else if (s.activeTab === 'conceitos') {
        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 10px;">`;

        const conceitosList = [
            {
                nome: 'Média Aritmética (x̄)',
                cor: '#2563EB',
                bg: '#EFF6FF',
                sub: 'Ponto de Equilíbrio dos Dados',
                desc: 'Soma-se todos os valores e divide-se pela quantidade de elementos (N). É influenciada por valores extremos (outliers).'
            },
            {
                nome: 'Moda (Mₒ)',
                cor: '#059669',
                bg: '#ECFDF5',
                sub: 'Valor de Maior Frequência',
                desc: 'O valor que mais se repete. Um conjunto pode ter uma moda (unimodal), duas (bimodal), várias (multimodal) ou nenhuma se todos forem distintos (amodal).'
            },
            {
                nome: 'Mediana (M_d)',
                cor: '#D97706',
                bg: '#FFFBEB',
                sub: 'O Divisor Central de 50%',
                desc: 'Após ordenar o Rol: se N for ímpar, é o termo central exato; se N for par, é a média aritmética dos dois termos do meio. Não sofre com valores extremos!'
            },
            {
                nome: 'Amplitude (A)',
                cor: '#7C3AED',
                bg: '#F5F3FF',
                sub: 'Medida de Dispersão',
                desc: 'A diferença direta entre o maior e o menor valor do conjunto: A = x_máx - x_mín. Indica a extensão da variação dos dados.'
            }
        ];

        conceitosList.forEach(c => {
            html += `<div style="background:${c.bg}; border:1.5px solid ${c.cor}; border-radius:10px; padding:10px 14px; display:flex; justify-content:space-between; align-items:center;">`;
            html += `<div style="display:flex; flex-direction:column; gap:2px; max-width:85%;">`;
            html += `<div style="display:flex; align-items:center; gap:8px;">`;
            html += `<span style="font-size:14px; font-weight:800; color:${c.cor};">${c.nome}</span>`;
            html += `<span style="font-size:10px; font-weight:700; color:${c.cor}; background:white; padding:1px 6px; border-radius:4px; border:1px solid ${c.cor};">${c.sub}</span>`;
            html += `</div>`;
            html += `<div style="font-size:11px; color:#374151; line-height:1.4;">${c.desc}</div>`;
            html += `</div>`;
            html += `</div>`;
        });

        html += `</div>`;
    }

    // RODAPÉ
    if (s.phase === 2) {
        html += `<div style="font-size: 13px; font-weight: bold; color: #10B981; margin-top: 4px;">Medidas estatísticas validadas com sucesso e carimbadas no quadro!</div>`;
    } else {
        html += `<div style="font-size: 12px; color: #6B7280; margin-top: 4px;">(Tab navega entre os campos • Enter valida as contas da sua tabela)</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 2) {
        s.el.style.border = '2px solid #10B981';
        s.el.style.boxShadow = '0 10px 25px rgba(16,185,129,0.15)';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

window.renderMedidas8AnoOverlay = renderMedidas8AnoOverlay;
window.handleMedidas8AnoKeydown = handleMedidas8AnoKeydown;

// =========================================
// ÁREAS DE FIGURAS PLANAS (8º ANO)
// =========================================
window.setAreaPlanas8AnoTab = function(tab, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    if (activeCalcState && activeCalcState.operator === 'areaplanas-8ano') {
        activeCalcState.activeTab = tab;
        activeCalcState.phase = 1;
        
        // Garante os valores por defeito ao alternar entre abas
        if (tab === 'circulo') {
            activeCalcState.c_r = activeCalcState.c_r || '5';
            activeCalcState.activePart = 'c_r';
        } else if (tab === 'partes') {
            activeCalcState.cs_tipo = activeCalcState.cs_tipo || 'coroa';
            activeCalcState.cs_R = activeCalcState.cs_R || '10';
            activeCalcState.cs_r = activeCalcState.cs_r || '6';
            activeCalcState.cs_ang = activeCalcState.cs_ang || '60';
            activeCalcState.in_cs_1 = '';
            activeCalcState.in_cs_2 = '';
            activeCalcState.in_cs_f = '';
            activeCalcState.activePart = 'cs_R';
        } else if (tab === 'poligonos') {
            activeCalcState.p_tipo = activeCalcState.p_tipo || 'triangulo';
            activeCalcState.p_v1 = activeCalcState.p_v1 || '12';
            activeCalcState.p_v2 = activeCalcState.p_v2 || '8';
            activeCalcState.p_v3 = activeCalcState.p_v3 || '6';
            activeCalcState.in_p_area = '';
            activeCalcState.activePart = 'p_v1';
        }

        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.setAreaPlanas8AnoSub = function(key, val, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    if (activeCalcState && activeCalcState.operator === 'areaplanas-8ano') {
        activeCalcState[key] = val;
        activeCalcState.phase = 1;
        
        if (key === 'cs_tipo') {
            activeCalcState.in_cs_1 = '';
            activeCalcState.in_cs_2 = '';
            activeCalcState.in_cs_f = '';
            activeCalcState.activePart = 'cs_R';
        } else if (key === 'p_tipo') {
            activeCalcState.in_p_area = '';
            activeCalcState.activePart = 'p_v1';
        }
        
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.clickAreaPlanas8AnoPart = function(part, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    if (activeCalcState && activeCalcState.operator === 'areaplanas-8ano') {
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function getPieSlicePathArea8Ano(cx, cy, r, startDeg, endDeg) {
    if (endDeg - startDeg >= 359.9) return `M ${cx-r} ${cy} A ${r} ${r} 0 1 0 ${cx+r} ${cy} A ${r} ${r} 0 1 0 ${cx-r} ${cy} Z`;
    let a1 = (startDeg - 90) * Math.PI / 180;
    let a2 = (endDeg - 90) * Math.PI / 180;
    let x1 = cx + r * Math.cos(a1); let y1 = cy + r * Math.sin(a1);
    let x2 = cx + r * Math.cos(a2); let y2 = cy + r * Math.sin(a2);
    let largeArc = (endDeg - startDeg > 180) ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

function generateAreaSVG8Ano(tab, sub) {
    let svg = `<svg width="250" height="250" viewBox="0 0 250 250" style="background:#FAFAFA; border:1.5px solid #E5E7EB; border-radius:12px; overflow:visible; filter:drop-shadow(0 2px 4px rgba(0,0,0,0.05));">`;
    const cx = 125, cy = 125;

    if (tab === 'circulo') {
        svg += `<circle cx="${cx}" cy="${cy}" r="95" fill="#DBEAFE" stroke="#3B82F6" stroke-width="2.5"/>`;
        svg += `<circle cx="${cx}" cy="${cy}" r="4" fill="#1D4ED8"/>`;
        svg += `<line x1="${cx}" y1="${cy}" x2="${cx+95}" y2="${cy}" stroke="#1D4ED8" stroke-width="2.5" stroke-dasharray="4,2"/>`;
        svg += `<text x="${cx+45}" y="${cy-8}" font-size="14" font-weight="bold" fill="#1E3A8A">r</text>`;
    } else if (tab === 'partes') {
        if (sub === 'coroa') {
            svg += `<circle cx="${cx}" cy="${cy}" r="95" fill="#D1FAE5" stroke="#10B981" stroke-width="2.5"/>`;
            svg += `<circle cx="${cx}" cy="${cy}" r="55" fill="#FAFAFA" stroke="#10B981" stroke-width="2.5"/>`;
            svg += `<circle cx="${cx}" cy="${cy}" r="4" fill="#047857"/>`;
            svg += `<line x1="${cx}" y1="${cy}" x2="${cx+95}" y2="${cy}" stroke="#047857" stroke-width="2.5"/>`;
            svg += `<text x="${cx+70}" y="${cy-8}" font-size="14" font-weight="bold" fill="#064E3B">R</text>`;
            svg += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-55}" stroke="#047857" stroke-width="2.5"/>`;
            svg += `<text x="${cx+8}" y="${cy-30}" font-size="14" font-weight="bold" fill="#064E3B">r</text>`;
        } else if (sub === 'setor') {
            let ang = parseInt(activeCalcState.cs_ang, 10) || 60;
            let path = getPieSlicePathArea8Ano(cx, cy, 95, 0, ang);
            svg += `<circle cx="${cx}" cy="${cy}" r="95" fill="none" stroke="#E5E7EB" stroke-width="2"/>`;
            svg += `<path d="${path}" fill="#FEF08A" stroke="#EAB308" stroke-width="2.5"/>`;
            let arcPath = getPieSlicePathArea8Ano(cx, cy, 25, 0, ang);
            svg += `<path d="${arcPath}" fill="none" stroke="#A16207" stroke-width="1.5"/>`;
            svg += `<text x="${cx+32}" y="${cy+6}" font-size="12" font-weight="bold" fill="#713F12">&alpha;</text>`;
            svg += `<line x1="${cx}" y1="${cy}" x2="${cx+95}" y2="${cy}" stroke="#CA8A04" stroke-width="2"/>`;
            svg += `<text x="${cx+50}" y="${cy+16}" font-size="14" font-weight="bold" fill="#854D0E">r</text>`;
        }
    } else if (tab === 'poligonos') {
        if (sub === 'triangulo') {
            svg += `<polygon points="35,200 215,200 125,40" fill="#E0E7FF" stroke="#4F46E5" stroke-width="2.5"/>`;
            svg += `<line x1="125" y1="40" x2="125" y2="200" stroke="#4338CA" stroke-width="2" stroke-dasharray="4,2"/>`;
            svg += `<rect x="125" y="190" width="10" height="10" fill="none" stroke="#4338CA" stroke-width="1.5"/>`;
            svg += `<text x="125" y="224" font-size="16" font-weight="bold" fill="#312E81" text-anchor="middle">b</text>`;
            svg += `<text x="108" y="130" font-size="15" font-weight="bold" fill="#312E81">h</text>`;
        } else if (sub === 'trapezio') {
            svg += `<polygon points="75,60 175,60 215,200 35,200" fill="#FCE7F3" stroke="#DB2777" stroke-width="2.5"/>`;
            svg += `<line x1="75" y1="60" x2="75" y2="200" stroke="#BE185D" stroke-width="2" stroke-dasharray="4,2"/>`;
            svg += `<rect x="75" y="190" width="10" height="10" fill="none" stroke="#BE185D" stroke-width="1.5"/>`;
            svg += `<text x="125" y="48" font-size="16" font-weight="bold" fill="#9D174D" text-anchor="middle">b</text>`;
            svg += `<text x="125" y="224" font-size="16" font-weight="bold" fill="#9D174D" text-anchor="middle">B</text>`;
            svg += `<text x="60" y="135" font-size="15" font-weight="bold" fill="#9D174D">h</text>`;
        } else if (sub === 'losango') {
            svg += `<polygon points="125,30 215,125 125,220 35,125" fill="#FEF3C7" stroke="#D97706" stroke-width="2.5"/>`;
            svg += `<line x1="125" y1="30" x2="125" y2="220" stroke="#B45309" stroke-width="2" stroke-dasharray="4,2"/>`;
            svg += `<line x1="35" y1="125" x2="215" y2="125" stroke="#B45309" stroke-width="2" stroke-dasharray="4,2"/>`;
            svg += `<text x="135" y="195" font-size="16" font-weight="bold" fill="#92400E">D</text>`;
            svg += `<text x="55" y="115" font-size="16" font-weight="bold" fill="#92400E">d</text>`;
        }
    }
    svg += `</svg>`;
    return svg;
}

function handleAreaPlanas8AnoKeydown(e) {
    const s = activeCalcState;
    const PI = 3.14;

    let fields = [];
    if (s.activeTab === 'circulo') fields = ['c_r', 'in_c_d', 'in_c_c', 'in_c_a'];
    else if (s.activeTab === 'partes' && s.cs_tipo === 'coroa') fields = ['cs_R', 'cs_r', 'in_cs_1', 'in_cs_2', 'in_cs_f'];
    else if (s.activeTab === 'partes' && s.cs_tipo === 'setor') fields = ['cs_R', 'cs_ang', 'in_cs_1', 'in_cs_f'];
    else if (s.activeTab === 'poligonos' && s.p_tipo === 'trapezio') fields = ['p_v1', 'p_v2', 'p_v3', 'in_p_area'];
    else if (s.activeTab === 'poligonos') fields = ['p_v1', 'p_v2', 'in_p_area'];

    if (e.key === 'Enter') {
        e.preventDefault();
        let isOk = true;

        if (s.activeTab === 'circulo') {
            let r = parseFloat((s.c_r || '0').replace(',', '.'));
            let ed = 2 * r;
            let ec = Math.round(2 * PI * r * 100) / 100;
            let ea = Math.round(PI * r * r * 100) / 100;

            let ud = parseFloat((s.in_c_d || '').replace(',', '.'));
            let uc = parseFloat((s.in_c_c || '').replace(',', '.'));
            let ua = parseFloat((s.in_c_a || '').replace(',', '.'));

            if (s.in_c_d === '' || Math.abs(ud - ed) >= 0.05) isOk = false;
            if (s.in_c_c === '' || Math.abs(uc - ec) >= 0.15) isOk = false;
            if (s.in_c_a === '' || Math.abs(ua - ea) >= 0.15) isOk = false;

        } else if (s.activeTab === 'partes') {
            if (s.cs_tipo === 'coroa') {
                let R = parseFloat((s.cs_R || '0').replace(',', '.'));
                let r = parseFloat((s.cs_r || '0').replace(',', '.'));
                let e1 = Math.round(PI * R * R * 100) / 100;
                let e2 = Math.round(PI * r * r * 100) / 100;
                let ef = Math.round((e1 - e2) * 100) / 100;

                let u1 = parseFloat((s.in_cs_1 || '').replace(',', '.'));
                let u2 = parseFloat((s.in_cs_2 || '').replace(',', '.'));
                let uf = parseFloat((s.in_cs_f || '').replace(',', '.'));

                if (s.in_cs_1 === '' || Math.abs(u1 - e1) >= 0.15) isOk = false;
                if (s.in_cs_2 === '' || Math.abs(u2 - e2) >= 0.15) isOk = false;
                if (s.in_cs_f === '' || Math.abs(uf - ef) >= 0.15) isOk = false;
            } else {
                let r = parseFloat((s.cs_R || '0').replace(',', '.'));
                let ang = parseInt(s.cs_ang, 10) || 0;
                let e1 = Math.round(PI * r * r * 100) / 100;
                let ef = Math.round(e1 * (ang / 360) * 100) / 100;

                let u1 = parseFloat((s.in_cs_1 || '').replace(',', '.'));
                let uf = parseFloat((s.in_cs_f || '').replace(',', '.'));

                if (s.in_cs_1 === '' || Math.abs(u1 - e1) >= 0.15) isOk = false;
                if (s.in_cs_f === '' || Math.abs(uf - ef) >= 0.15) isOk = false;
            }

        } else if (s.activeTab === 'poligonos') {
            let v1 = parseFloat((s.p_v1 || '0').replace(',', '.'));
            let v2 = parseFloat((s.p_v2 || '0').replace(',', '.'));
            let v3 = parseFloat((s.p_v3 || '0').replace(',', '.'));
            let ea = 0;

            if (s.p_tipo === 'triangulo') ea = (v1 * v2) / 2;
            else if (s.p_tipo === 'trapezio') ea = ((v1 + v2) * v3) / 2;
            else if (s.p_tipo === 'losango') ea = (v1 * v2) / 2;

            ea = Math.round(ea * 100) / 100;
            let ua = parseFloat((s.in_p_area || '').replace(',', '.'));
            
            if (s.in_p_area === '' || Math.abs(ua - ea) >= 0.05) isOk = false;
        }

        if (isOk) {
            s.phase = 2;
            setTimeout(() => finalizeCalc(), 100);
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        let idx = fields.indexOf(s.activePart);
        if (idx === -1) idx = 0;
        if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
        else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (!s.activePart) return;
    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 6) val += e.key;
    } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
        e.preventDefault();
        val += ',';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        val = val.slice(0, -1);
    } else return;

    s[s.activePart] = val;
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderAreaPlanas8AnoOverlay() {
    const s = activeCalcState;
    const PI = 3.14;

    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 18px; outline: none; width: 780px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getBox = (part, val, isCorrect, minW = '50px', hint = '', unit = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 2) border = '2px solid transparent';

        let labelHtml = hint ? `<div style="font-size: 10px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${hint}</div>` : '';

        return `<div style="display:inline-flex; flex-direction:column; align-items:center;">
            ${labelHtml}
            <div style="display:flex; align-items:center; gap:3px;">
                <div onclick="clickAreaPlanas8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 34px; padding: 0 8px; border-bottom: ${border}; background: ${bg}; font-size: 18px; font-weight: bold; color: ${col}; cursor: pointer; border-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                    ${val === '' ? '&nbsp;' : val}
                </div>
                ${unit ? `<span style="font-size:14px; font-weight:bold; color:#4B5563;">${unit}</span>` : ''}
            </div>
        </div>`;
    };

    // CABEÇALHO & SELEÇÃO DE ABAS
    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 24px; font-weight: 800; color: #1F2937;">Áreas de Figuras Planas</div>`;
    html += `<span style="background: #EEF2FF; color: #4F46E5; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 12px; text-transform: uppercase;">8º Ano • Geometria</span>`;
    html += `</div>`;

    html += `<div style="display:flex; gap:6px;">`;
    const tabs = [
        { id: 'circulo', label: '1. Círculo & Circunferência' },
        { id: 'partes', label: '2. Coroa & Setor Circular' },
        { id: 'poligonos', label: '3. Polígonos Planos' }
    ];
    tabs.forEach(t => {
        let isAct = s.activeTab === t.id;
        html += `<button type="button" onclick="setAreaPlanas8AnoTab('${t.id}', event)" style="padding: 7px 12px; border-radius: 8px; border: none; font-size: 12px; font-weight: 800; cursor: pointer; transition: all 0.2s; background: ${isAct ? '#4F46E5' : '#F3F4F6'}; color: ${isAct ? '#FFFFFF' : '#4B5563'}; box-shadow: ${isAct ? '0 2px 5px rgba(79,70,229,0.3)' : 'none'};">${t.label}</button>`;
    });
    html += `</div>`;
    html += `</div>`;

    // GRID PRINCIPAL DE RENDERIZAÇÃO
    html += `<div style="display: grid; grid-template-columns: 300px 1fr; gap: 16px; width: 100%; align-items: stretch; margin-top: 4px;">`;

    if (s.activeTab === 'circulo') {
        let r = parseFloat((s.c_r || '0').replace(',', '.'));
        let ed = 2 * r;
        let ec = Math.round(2 * PI * r * 100) / 100;
        let ea = Math.round(PI * r * r * 100) / 100;

        let ud = parseFloat((s.in_c_d || '').replace(',', '.'));
        let uc = parseFloat((s.in_c_c || '').replace(',', '.'));
        let ua = parseFloat((s.in_c_a || '').replace(',', '.'));

        let dOk = s.in_c_d !== '' ? Math.abs(ud - ed) < 0.05 : null;
        let cOk = s.in_c_c !== '' ? Math.abs(uc - ec) < 0.15 : null;
        let aOk = s.in_c_a !== '' ? Math.abs(ua - ea) < 0.15 : null;
        if (s.phase === 2) { dOk = true; cOk = true; aOk = true; }

        html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px; gap: 12px;">`;
        html += generateAreaSVG8Ano('circulo');
        html += `<div style="display:flex; align-items:center; gap:8px; background:white; border:1px solid #D1D5DB; padding:6px 12px; border-radius:8px;">`;
        html += `<div style="font-size:13px; font-weight:700; color:#1F2937;">Raio (r) = </div>`;
        html += getBox('c_r', s.c_r, null, '50px', '', 'cm');
        html += `</div>`;
        html += `</div>`;

        html += `<div style="display: flex; flex-direction: column; gap: 10px; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px; justify-content: space-between;">`;
        html += `<div style="background: #EFF6FF; border-left: 3px solid #3B82F6; border-radius: 6px; padding: 8px 12px; font-size: 12px; color: #1E40AF; font-weight:bold;">Utilize &pi; = 3,14 para os cálculos.</div>`;

        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">1. Diâmetro (d = 2r):</div>`;
        html += getBox('in_c_d', s.in_c_d, dOk, '60px', '', 'cm');
        html += `</div>`;

        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">2. Comprimento (C = 2&middot;&pi;&middot;r):</div>`;
        html += getBox('in_c_c', s.in_c_c, cOk, '60px', '', 'cm');
        html += `</div>`;

        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
        html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">3. Área Total (A = &pi;&middot;r&sup2;):</div>`;
        html += getBox('in_c_a', s.in_c_a, aOk, '60px', '', 'cm&sup2;');
        html += `</div>`;
        html += `</div>`;

    } else if (s.activeTab === 'partes') {
        let isCoroa = (s.cs_tipo || 'coroa') === 'coroa';

        html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px; gap: 8px;">`;
        html += `<div style="display:flex; gap:6px; width:100%; margin-bottom:4px;">`;
        html += `<button type="button" onclick="setAreaPlanas8AnoSub('cs_tipo', 'coroa', event)" style="flex:1; padding: 6px; border-radius: 6px; border: 1.5px solid ${isCoroa ? '#10B981' : '#D1D5DB'}; background: ${isCoroa ? '#10B981' : '#FFFFFF'}; color: ${isCoroa ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer;">Coroa</button>`;
        html += `<button type="button" onclick="setAreaPlanas8AnoSub('cs_tipo', 'setor', event)" style="flex:1; padding: 6px; border-radius: 6px; border: 1.5px solid ${!isCoroa ? '#EAB308' : '#D1D5DB'}; background: ${!isCoroa ? '#EAB308' : '#FFFFFF'}; color: ${!isCoroa ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer;">Setor</button>`;
        html += `</div>`;
        
        html += generateAreaSVG8Ano('partes', s.cs_tipo || 'coroa');

        html += `<div style="display:flex; gap:10px; background:white; border:1px solid #D1D5DB; padding:6px 12px; border-radius:8px; width:100%; justify-content:center;">`;
        if (isCoroa) {
            html += getBox('cs_R', s.cs_R || '10', null, '40px', 'R (Maior)');
            html += getBox('cs_r', s.cs_r || '6', null, '40px', 'r (Menor)');
        } else {
            html += getBox('cs_R', s.cs_R || '10', null, '40px', 'Raio (r)');
            html += getBox('cs_ang', s.cs_ang || '60', null, '40px', 'Âng (&alpha;)&deg;');
        }
        html += `</div>`;
        html += `</div>`;

        html += `<div style="display: flex; flex-direction: column; gap: 10px; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px; justify-content: space-between;">`;
        html += `<div style="background: #EFF6FF; border-left: 3px solid #3B82F6; border-radius: 6px; padding: 8px 12px; font-size: 12px; color: #1E40AF; font-weight:bold;">Utilize &pi; = 3,14 para os cálculos.</div>`;

        if (isCoroa) {
            let R = parseFloat((s.cs_R || '10').replace(',', '.'));
            let r = parseFloat((s.cs_r || '6').replace(',', '.'));
            let e1 = Math.round(PI * R * R * 100) / 100;
            let e2 = Math.round(PI * r * r * 100) / 100;
            let ef = Math.round((e1 - e2) * 100) / 100;

            let u1 = parseFloat((s.in_cs_1 || '').replace(',', '.'));
            let u2 = parseFloat((s.in_cs_2 || '').replace(',', '.'));
            let uf = parseFloat((s.in_cs_f || '').replace(',', '.'));

            let ok1 = s.in_cs_1 !== '' ? Math.abs(u1 - e1) < 0.15 : null;
            let ok2 = s.in_cs_2 !== '' ? Math.abs(u2 - e2) < 0.15 : null;
            let okf = s.in_cs_f !== '' ? Math.abs(uf - ef) < 0.15 : null;
            if (s.phase === 2) { ok1 = true; ok2 = true; okf = true; }

            html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
            html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">1. Área do Círculo Maior (&pi;&middot;R&sup2;):</div>`;
            html += getBox('in_cs_1', s.in_cs_1, ok1, '60px', '', 'cm&sup2;');
            html += `</div>`;

            html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
            html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">2. Área do Círculo Menor (&pi;&middot;r&sup2;):</div>`;
            html += getBox('in_cs_2', s.in_cs_2, ok2, '60px', '', 'cm&sup2;');
            html += `</div>`;

            html += `<div style="display: flex; align-items: center; justify-content: space-between; background: #F0FDF4; border: 1px solid #86EFAC; border-radius: 8px; padding: 8px 12px;">`;
            html += `<div style="font-size: 13px; font-weight: 800; color: #065F46;">3. Área da Coroa (Subtração):</div>`;
            html += getBox('in_cs_f', s.in_cs_f, okf, '60px', '', 'cm&sup2;');
            html += `</div>`;
        } else {
            let r = parseFloat((s.cs_R || '10').replace(',', '.'));
            let ang = parseInt(s.cs_ang || '60', 10) || 0;
            let e1 = Math.round(PI * r * r * 100) / 100;
            let ef = Math.round(e1 * (ang / 360) * 100) / 100;

            let u1 = parseFloat((s.in_cs_1 || '').replace(',', '.'));
            let uf = parseFloat((s.in_cs_f || '').replace(',', '.'));

            let ok1 = s.in_cs_1 !== '' ? Math.abs(u1 - e1) < 0.15 : null;
            let okf = s.in_cs_f !== '' ? Math.abs(uf - ef) < 0.15 : null;
            if (s.phase === 2) { ok1 = true; okf = true; }

            html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
            html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">1. Área Total do Círculo (&pi;&middot;r&sup2;):</div>`;
            html += getBox('in_cs_1', s.in_cs_1, ok1, '60px', '', 'cm&sup2;');
            html += `</div>`;

            html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 8px 12px;">`;
            html += `<div style="font-size: 13px; font-weight: 600; color: #374151;">2. Proporção do Setor (&alpha; &divide; 360&deg;):</div>`;
            html += `<div style="font-size: 18px; font-weight: 900; color: #EAB308;">${ang} / 360</div>`;
            html += `</div>`;

            html += `<div style="display: flex; align-items: center; justify-content: space-between; background: #FEFCE8; border: 1px solid #FDE047; border-radius: 8px; padding: 8px 12px;">`;
            html += `<div style="font-size: 13px; font-weight: 800; color: #854D0E;">3. Área do Setor Circular:</div>`;
            html += getBox('in_cs_f', s.in_cs_f, okf, '60px', '', 'cm&sup2;');
            html += `</div>`;
        }
        html += `</div>`;

    } else if (s.activeTab === 'poligonos') {
        let pTipo = s.p_tipo || 'triangulo';

        html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px; gap: 8px;">`;
        html += `<div style="display:flex; gap:4px; width:100%; margin-bottom:4px;">`;
        html += `<button type="button" onclick="setAreaPlanas8AnoSub('p_tipo', 'triangulo', event)" style="flex:1; padding: 4px; border-radius: 6px; border: 1.5px solid ${pTipo === 'triangulo' ? '#4F46E5' : '#D1D5DB'}; background: ${pTipo === 'triangulo' ? '#4F46E5' : '#FFFFFF'}; color: ${pTipo === 'triangulo' ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer;">Triângulo</button>`;
        html += `<button type="button" onclick="setAreaPlanas8AnoSub('p_tipo', 'trapezio', event)" style="flex:1; padding: 4px; border-radius: 6px; border: 1.5px solid ${pTipo === 'trapezio' ? '#DB2777' : '#D1D5DB'}; background: ${pTipo === 'trapezio' ? '#DB2777' : '#FFFFFF'}; color: ${pTipo === 'trapezio' ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer;">Trapézio</button>`;
        html += `<button type="button" onclick="setAreaPlanas8AnoSub('p_tipo', 'losango', event)" style="flex:1; padding: 4px; border-radius: 6px; border: 1.5px solid ${pTipo === 'losango' ? '#D97706' : '#D1D5DB'}; background: ${pTipo === 'losango' ? '#D97706' : '#FFFFFF'}; color: ${pTipo === 'losango' ? '#FFFFFF' : '#374151'}; font-size: 11px; font-weight: 700; cursor: pointer;">Losango</button>`;
        html += `</div>`;
        
        html += generateAreaSVG8Ano('poligonos', pTipo);

        html += `<div style="display:flex; gap:6px; background:white; border:1px solid #D1D5DB; padding:6px 12px; border-radius:8px; width:100%; justify-content:center;">`;
        if (pTipo === 'triangulo') {
            html += getBox('p_v1', s.p_v1 || '12', null, '40px', 'Base (b)');
            html += getBox('p_v2', s.p_v2 || '8', null, '40px', 'Alt (h)');
        } else if (pTipo === 'trapezio') {
            html += getBox('p_v1', s.p_v1 || '12', null, '35px', 'B');
            html += getBox('p_v2', s.p_v2 || '8', null, '35px', 'b');
            html += getBox('p_v3', s.p_v3 || '6', null, '35px', 'h');
        } else if (pTipo === 'losango') {
            html += getBox('p_v1', s.p_v1 || '12', null, '40px', 'D');
            html += getBox('p_v2', s.p_v2 || '8', null, '40px', 'd');
        }
        html += `</div>`;
        html += `</div>`;

        let v1 = parseFloat((s.p_v1 || '12').replace(',', '.'));
        let v2 = parseFloat((s.p_v2 || '8').replace(',', '.'));
        let v3 = parseFloat((s.p_v3 || '6').replace(',', '.'));
        let ea = 0;
        let formula = '';
        if (pTipo === 'triangulo') { ea = (v1 * v2) / 2; formula = `A = (b &middot; h) / 2`; }
        else if (pTipo === 'trapezio') { ea = ((v1 + v2) * v3) / 2; formula = `A = ((B + b) &middot; h) / 2`; }
        else if (pTipo === 'losango') { ea = (v1 * v2) / 2; formula = `A = (D &middot; d) / 2`; }
        ea = Math.round(ea * 100) / 100;

        let ua = parseFloat((s.in_p_area || '').replace(',', '.'));
        let ok = s.in_p_area !== '' ? Math.abs(ua - ea) < 0.05 : null;
        if (s.phase === 2) ok = true;

        html += `<div style="display: flex; flex-direction: column; gap: 10px; background: #FAFAFA; border: 2px solid #E5E7EB; border-radius: 12px; padding: 14px; justify-content: center;">`;
        html += `<div style="background: white; border: 1.5px solid #E5E7EB; border-radius: 8px; padding: 10px 14px;">`;
        html += `<div style="font-size: 14px; font-weight: 800; color: #1F2937; margin-bottom: 4px;">Fórmula da Área:</div>`;
        html += `<div style="font-size: 16px; font-weight: 700; color: #4F46E5;">${formula}</div>`;
        html += `</div>`;

        html += `<div style="display: flex; align-items: center; justify-content: space-between; background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px 14px; margin-top: 10px;">`;
        html += `<div style="font-size: 14px; font-weight: 800; color: #374151;">Calcule a Área (A):</div>`;
        html += getBox('in_p_area', s.in_p_area, ok, '70px', '', 'cm&sup2;');
        html += `</div>`;
        html += `</div>`;
    }

    html += `</div>`;

    if (s.phase === 2) {
        html += `<div style="font-size: 13px; font-weight: bold; color: #10B981; margin-top: 6px;">Cálculos de área validados com sucesso! Pressione Enter para carimbar.</div>`;
    } else {
        html += `<div style="font-size: 12px; color: #6B7280; margin-top: 6px;">(Edite as medidas base livremente. Tab navega entre os campos • Enter valida o cálculo final)</div>`;
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 2) {
        s.el.style.border = '2px solid #10B981';
        s.el.style.boxShadow = '0 10px 25px rgba(16,185,129,0.15)';
    } else {
        s.el.style.border = '2px dashed var(--tool-border)';
        s.el.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)';
    }
}

window.renderAreaPlanas8AnoOverlay = renderAreaPlanas8AnoOverlay;
window.handleAreaPlanas8AnoKeydown = handleAreaPlanas8AnoKeydown;

// =========================================
// VOLUME DE PRISMAS E CILINDRO (8º ANO)
// =========================================
window.clickVolume8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'volume-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.toggleVolume8AnoShape = function(dir, event) {
    if (activeCalcState && activeCalcState.operator === 'volume-8ano' && activeCalcState.phase === 1) {
        event.stopPropagation();
        if (dir === 'next') activeCalcState.shapeIdx = (activeCalcState.shapeIdx + 1) % activeCalcState.shapes.length;
        else activeCalcState.shapeIdx = (activeCalcState.shapeIdx - 1 + activeCalcState.shapes.length) % activeCalcState.shapes.length;
        activeCalcState.v1 = ''; activeCalcState.v2 = ''; activeCalcState.v3 = '';
        activeCalcState.activePart = 'v1';
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.toggleVolume8AnoUnit = function(dir, event) {
    if (activeCalcState && activeCalcState.operator === 'volume-8ano' && activeCalcState.phase === 1) {
        event.stopPropagation();
        if (dir === 'next') activeCalcState.unitIdx = (activeCalcState.unitIdx + 1) % activeCalcState.units.length;
        else activeCalcState.unitIdx = (activeCalcState.unitIdx - 1 + activeCalcState.units.length) % activeCalcState.units.length;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleVolume8AnoKeydown(e) {
    const s = activeCalcState;
    const shape = s.shapes[s.shapeIdx];
    
    const parseNum = (str) => parseFloat(str.replace(',', '.'));

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            let valid = false;
            if (shape === 'Cubo' && s.v1 !== '') valid = true;
            else if (shape === 'Paralelepípedo' && s.v1 !== '' && s.v2 !== '' && s.v3 !== '') valid = true;
            else if (shape === 'Cilindro' && s.v1 !== '' && s.v2 !== '') valid = true;

            if (valid) {
                s.phase = 2;
                s.activePart = 'ab_1';
            }
        } 
        else if (s.phase === 2) {
            let v1 = parseNum(s.v1);
            let v2 = parseNum(s.v2);
            
            let expAb1 = 0, expAb2 = 0;
            if (shape === 'Cubo') { expAb1 = v1; expAb2 = v1; }
            else if (shape === 'Paralelepípedo') { expAb1 = v1; expAb2 = v2; }
            else if (shape === 'Cilindro') { expAb1 = v1; expAb2 = v1; } 

            let is1Corr = s.ab_1 !== '' && parseNum(s.ab_1) === expAb1;
            let is2Corr = s.ab_2 !== '' && parseNum(s.ab_2) === expAb2;
            
            if (is1Corr && is2Corr) {
                s.phase = 3;
                s.activePart = 'ab_res';
            }
        }
        else if (s.phase === 3) {
            let v1 = parseNum(s.v1);
            let v2 = parseNum(s.v2);
            
            let expAb = 0;
            if (shape === 'Cubo') expAb = v1 * v1;
            else if (shape === 'Paralelepípedo') expAb = v1 * v2;
            else if (shape === 'Cilindro') expAb = 3.14 * v1 * v1;

            expAb = Math.round(expAb * 10000) / 10000;

            if (s.ab_res !== '' && Math.abs(parseNum(s.ab_res) - expAb) < 0.001) {
                s.phase = 4;
                s.activePart = 'v_ab';
            }
        }
        else if (s.phase === 4) {
            let v1 = parseNum(s.v1);
            let v2 = parseNum(s.v2);
            let v3 = parseNum(s.v3);
            
            let expAb = 0, expH = 0;
            if (shape === 'Cubo') { expAb = v1 * v1; expH = v1; }
            else if (shape === 'Paralelepípedo') { expAb = v1 * v2; expH = v3; }
            else if (shape === 'Cilindro') { expAb = 3.14 * v1 * v1; expH = v2; }
            
            expAb = Math.round(expAb * 10000) / 10000;

            let isAbCorr = s.v_ab !== '' && Math.abs(parseNum(s.v_ab) - expAb) < 0.001;
            let isHCorr = s.v_h !== '' && parseNum(s.v_h) === expH;
            
            if (isAbCorr && isHCorr) {
                s.phase = 5;
                s.activePart = 'v_res';
            }
        }
        else if (s.phase === 5) {
            let v1 = parseNum(s.v1);
            let v2 = parseNum(s.v2);
            let v3 = parseNum(s.v3);
            
            let expV = 0;
            if (shape === 'Cubo') expV = v1 * v1 * v1;
            else if (shape === 'Paralelepípedo') expV = v1 * v2 * v3;
            else if (shape === 'Cilindro') expV = 3.14 * v1 * v1 * v2;

            expV = Math.round(expV * 10000) / 10000;

            if (s.v_res !== '' && Math.abs(parseNum(s.v_res) - expV) < 0.001) {
                s.phase = 6;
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
            if (shape === 'Cubo') fields = ['v1'];
            else if (shape === 'Paralelepípedo') fields = ['v1', 'v2', 'v3'];
            else if (shape === 'Cilindro') fields = ['v1', 'v2'];
        } else if (s.phase === 2) {
            fields = ['ab_1', 'ab_2'];
        } else if (s.phase === 4) {
            fields = ['v_ab', 'v_h'];
        }

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
        return;
    }

    if (s.activePart === '') return;
    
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

function renderVolume8AnoOverlay() {
    const s = activeCalcState;
    const shape = s.shapes[s.shapeIdx];
    const unit = s.units[s.unitIdx];
    
    const parseNum = (str) => parseFloat(str.replace(',', '.'));
    
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 25px; outline: none; min-width: 580px;">`;

    const getBox = (part, val, isCorrect = null, hint = '', css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #D1D5DB' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 6) border = '2px solid transparent'; 
        
        let hintHtml = hint && (active || s.phase === 1) ? `<div style="position: absolute; top: -18px; font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap;">${hint}</div>` : '';

        return `<div style="display: inline-flex; flex-direction: column; align-items: center; position: relative;">
            ${hintHtml}
            <div onclick="clickVolume8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 50px; min-height: 40px; padding: 0 10px; border-bottom: ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    if (s.phase === 1) {
        html += `<div style="font-weight:600; color:#4F46E5; font-size:22px; margin-bottom:10px;">Cálculo de Volume (V = A<sub>b</sub> &times; h)</div>`;
        
        html += `<div style="display: flex; align-items: center; gap: 10px; margin-bottom: 5px;">`;
        html += `<div style="font-size: 18px; color: #9CA3AF; cursor: pointer;" onclick="toggleVolume8AnoShape('prev', event)">&larr;</div>`;
        html += `<div style="font-size: 20px; font-weight: bold; color: #1F2937; min-width: 180px; text-align: center; border-bottom: 2px solid #4F46E5; padding-bottom: 4px;">${shape}</div>`;
        html += `<div style="font-size: 18px; color: #9CA3AF; cursor: pointer;" onclick="toggleVolume8AnoShape('next', event)">&rarr;</div>`;
        html += `</div>`;

        html += `<div style="display: flex; gap: 20px; align-items: flex-end; margin-top: 15px; margin-bottom: 10px;">`;
        if (shape === 'Cubo') {
            html += getBox('v1', s.v1, null, 'Aresta (a)');
        } else if (shape === 'Paralelepípedo') {
            html += getBox('v1', s.v1, null, 'Comp. (a)');
            html += getBox('v2', s.v2, null, 'Larg. (b)');
            html += getBox('v3', s.v3, null, 'Altura (c)');
        } else if (shape === 'Cilindro') {
            html += getBox('v1', s.v1, null, 'Raio (r)');
            html += getBox('v2', s.v2, null, 'Altura (h)');
        }
        html += `</div>`;

        html += `<div style="display: flex; align-items: center; gap: 10px; margin-top: 10px;">`;
        html += `<div style="font-size: 14px; font-weight: 500; color: #6B7280;">Unidade:</div>`;
        html += `<div style="font-size: 16px; color: #9CA3AF; cursor: pointer;" onclick="toggleVolume8AnoUnit('prev', event)">&larr;</div>`;
        html += `<div style="font-size: 18px; font-weight: bold; color: #4F46E5; min-width: 40px; text-align: center;">${unit}</div>`;
        html += `<div style="font-size: 16px; color: #9CA3AF; cursor: pointer;" onclick="toggleVolume8AnoUnit('next', event)">&rarr;</div>`;
        html += `</div>`;
        
        html += `<div style="font-size:12px; color:#6B7280; margin-top:20px;">(Preencha as medidas do sólido. Tab para alternar. Prima Enter)</div>`;
    } else {
        if (s.phase === 6) html += `<div style="font-weight:600; color:#10B981; font-size:22px; margin-bottom:5px;">Volume Calculado!</div>`;
        else html += `<div style="font-weight:600; color:#4F46E5; font-size:22px; margin-bottom:5px;">Volume: ${shape}</div>`;

        html += `<div style="display: flex; width: 100%; gap: 20px; align-items: stretch;">`;

        // ============================================
        // COLUNA ESQUERDA: DESENHO SVG COM OS NÚMEROS NOS LUGARES CERTOS
        // ============================================
        html += `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 15px; min-width: 220px;">`;
        
        let svg = `<svg width="180" height="180" viewBox="0 0 180 180" style="overflow:visible;">`;
        const strokeCol = 'var(--pencil-color)';
        const fLight = 'rgba(79, 70, 229, 0.1)';
        const fMid = 'rgba(79, 70, 229, 0.2)';
        const fDark = 'rgba(79, 70, 229, 0.3)';

        let v1_val = parseFloat(s.v1.replace(',', '.')) || 5;
        let v2_val = parseFloat(s.v2.replace(',', '.')) || 5;
        let v3_val = parseFloat(s.v3.replace(',', '.')) || 5;

        let t1 = s.v1 ? `${s.v1} ${unit}` : '';
        let t2 = s.v2 ? `${s.v2} ${unit}` : '';
        let t3 = s.v3 ? `${s.v3} ${unit}` : '';

        if (shape === 'Cubo' || shape === 'Paralelepípedo') {
            let l = v1_val;
            let w = shape === 'Cubo' ? v1_val : v2_val;
            let h = shape === 'Cubo' ? v1_val : v3_val;

            // Vetores isométricos adaptados dinamicamente
            let vec1 = {x: -0.8 * l, y: -0.3 * l}; // Esquerda (Comprimento)
            let vec2 = {x: 0.8 * w, y: -0.3 * w};  // Direita (Largura)
            let vec3 = {x: 0, y: -1 * h};          // Cima (Altura)

            let boxW = Math.abs(vec1.x) + Math.abs(vec2.x);
            let boxH = Math.abs(vec3.y) + Math.abs(vec1.y) + Math.abs(vec2.y);
            let scale = Math.min(120 / (boxW || 1), 120 / (boxH || 1));

            vec1.x *= scale; vec1.y *= scale;
            vec2.x *= scale; vec2.y *= scale;
            vec3.x *= scale; vec3.y *= scale;

            // Ponto frontal inferior
            let p0 = { x: 90 - (vec1.x + vec2.x)/2, y: 90 + (boxH * scale)/2 - Math.abs(vec1.y + vec2.y)/2 };
            let p1 = { x: p0.x + vec1.x, y: p0.y + vec1.y };
            let p2 = { x: p0.x + vec2.x, y: p0.y + vec2.y };
            let p3 = { x: p0.x + vec1.x + vec2.x, y: p0.y + vec1.y + vec2.y };

            let p0_top = { x: p0.x + vec3.x, y: p0.y + vec3.y };
            let p1_top = { x: p1.x + vec3.x, y: p1.y + vec3.y };
            let p2_top = { x: p2.x + vec3.x, y: p2.y + vec3.y };
            let p3_top = { x: p3.x + vec3.x, y: p3.y + vec3.y };

            // Base tracejada invisível (Trás) e Base verde (Chão)
            svg += `<polygon points="${p1.x},${p1.y} ${p3.x},${p3.y} ${p2.x},${p2.y} ${p0.x},${p0.y}" fill="rgba(16, 185, 129, 0.25)" stroke="#10B981" stroke-width="2.5" stroke-dasharray="3,3" stroke-linejoin="round"/>`; 
            svg += `<line x1="${p3.x}" y1="${p3.y}" x2="${p3_top.x}" y2="${p3_top.y}" stroke="${strokeCol}" stroke-width="2.5" stroke-dasharray="3,3" stroke-linecap="round"/>`;

            // Faces Visíveis
            svg += `<polygon points="${p0_top.x},${p0_top.y} ${p1_top.x},${p1_top.y} ${p3_top.x},${p3_top.y} ${p2_top.x},${p2_top.y}" fill="${fLight}" stroke="${strokeCol}" stroke-width="2.5" stroke-linejoin="round"/>`; // Topo
            svg += `<polygon points="${p0.x},${p0.y} ${p1.x},${p1.y} ${p1_top.x},${p1_top.y} ${p0_top.x},${p0_top.y}" fill="${fMid}" stroke="${strokeCol}" stroke-width="2.5" stroke-linejoin="round"/>`; // Esquerda
            svg += `<polygon points="${p0.x},${p0.y} ${p2.x},${p2.y} ${p2_top.x},${p2_top.y} ${p0_top.x},${p0_top.y}" fill="${fDark}" stroke="${strokeCol}" stroke-width="2.5" stroke-linejoin="round"/>`; // Direita

            // Textos Posicionados
            let t1Label = shape === 'Cubo' ? t1 : t1; // Comp
            let t2Label = shape === 'Cubo' ? t1 : t2; // Larg
            let t3Label = shape === 'Cubo' ? t1 : t3; // Altura

            svg += `<text x="${p0.x + vec1.x/2 - 10}" y="${p0.y + vec1.y/2 + 20}" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="800" font-size="14" text-anchor="middle">${t1Label}</text>`;
            svg += `<text x="${p0.x + vec2.x/2 + 10}" y="${p0.y + vec2.y/2 + 20}" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="800" font-size="14" text-anchor="middle">${t2Label}</text>`;
            svg += `<text x="${p2.x + 8}" y="${p2.y + vec3.y/2}" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="800" font-size="14" text-anchor="start" dominant-baseline="middle">${t3Label}</text>`;
        } 
        else if (shape === 'Cilindro') {
            let r = v1_val;
            let h = v2_val;
            
            let ry = r * 0.35; 
            let boxW = 2 * r;
            let boxH = h + 2 * ry;
            
            let scale = Math.min(120 / (boxW || 1), 120 / (boxH || 1));
            r *= scale;
            h *= scale;
            ry *= scale;

            let cx = 90;
            let cyTop = 90 - h/2;
            let cyBot = 90 + h/2;

            // Traço fundo (parte invisível da base)
            svg += `<path d="M${cx - r},${cyBot} A${r},${ry} 0 0,1 ${cx + r},${cyBot}" fill="none" stroke="${strokeCol}" stroke-width="2.5" stroke-dasharray="4,4"/>`;
            // Corpo da Frente
            svg += `<path d="M${cx - r},${cyTop} L${cx - r},${cyBot} A${r},${ry} 0 0,0 ${cx + r},${cyBot} L${cx + r},${cyTop} Z" fill="${fMid}" stroke="${strokeCol}" stroke-width="2.5" stroke-linejoin="round"/>`;
            // Topo do Cilindro
            svg += `<ellipse cx="${cx}" cy="${cyTop}" rx="${r}" ry="${ry}" fill="${fLight}" stroke="${strokeCol}" stroke-width="2.5"/>`;
            // Base destacada verde tracejada (sobreposta)
            svg += `<ellipse cx="${cx}" cy="${cyBot}" rx="${r}" ry="${ry}" fill="rgba(16, 185, 129, 0.25)" stroke="#10B981" stroke-width="2.5" stroke-dasharray="4,4"/>`;
            // Reta do Raio na Base
            svg += `<line x1="${cx}" y1="${cyBot}" x2="${cx + r}" y2="${cyBot}" stroke="${strokeCol}" stroke-width="2.5" stroke-dasharray="3,3"/>`;
            
            let rText = s.v1 ? `r=${s.v1}` : '';
            let hText = s.v2 ? `h=${s.v2}` : '';
            
            svg += `<text x="${cx + r/2}" y="${cyBot - 5}" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="800" font-size="14" text-anchor="middle">${rText}</text>`;
            svg += `<text x="${cx + r + 10}" y="${90}" fill="${strokeCol}" font-family="'Poppins', sans-serif" font-weight="800" font-size="14" text-anchor="start" dominant-baseline="middle">${hText}</text>`;
        }
        
        svg += `</svg>`;
        html += svg;
        html += `<div style="font-size:12px; font-weight:700; color:#10B981; margin-top:5px; display:flex; align-items:center; gap:6px;"><i class="fas fa-layer-group"></i> Área da Base destacada</div>`;
        html += `</div>`;

        // ============================================
        // COLUNA DIREITA: CÁLCULOS IDÊNTICOS ÀS IMAGENS
        // ============================================
        html += `<div style="display: flex; flex-direction: column; gap: 15px; flex: 1; justify-content: center;">`;

        let v1 = parseNum(s.v1);
        let v2 = parseNum(s.v2);
        let v3 = parseNum(s.v3);
        
        let expAb1 = 0, expAb2 = 0, expAb = 0;
        if (shape === 'Cubo') { expAb1 = v1; expAb2 = v1; expAb = v1 * v1; }
        else if (shape === 'Paralelepípedo') { expAb1 = v1; expAb2 = v2; expAb = v1 * v2; }
        else if (shape === 'Cilindro') { expAb1 = v1; expAb2 = v1; expAb = 3.14 * v1 * v1; }
        expAb = Math.round(expAb * 10000) / 10000;
        
        let is1Corr = s.phase >= 2 && s.ab_1 !== '' ? parseNum(s.ab_1) === expAb1 : null;
        let is2Corr = s.phase >= 2 && s.ab_2 !== '' ? parseNum(s.ab_2) === expAb2 : null;
        let isAbCorr = s.phase >= 3 && s.ab_res !== '' ? Math.abs(parseNum(s.ab_res) - expAb) < 0.001 : null;
        
        if (s.phase > 2) { is1Corr = true; is2Corr = true; }
        if (s.phase > 3) { isAbCorr = true; }

        let b1Border = s.phase >= 2 && s.phase <= 3 ? '#10B981' : '#E5E7EB';
        let b1Bg = s.phase >= 2 && s.phase <= 3 ? '#F0FDF4' : 'transparent';

        html += `<div style="display: flex; flex-direction: column; border: 2px solid ${b1Border}; border-radius: 12px; padding: 15px; background: ${b1Bg}; transition: all 0.3s;">`;
        html += `<div style="font-size: 15px; font-weight: 800; color: #047857; margin-bottom: 12px;">1. Área da Base (A<sub>b</sub>)</div>`;
        
        html += `<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: #059669;">A<sub>b</sub> = </div>`;
        
        if (shape === 'Cilindro') {
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">3,14 &times; </div>`;
        }

        if (s.phase === 2) {
            html += getBox('ab_1', s.ab_1, is1Corr, '', 'height: 40px;');
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">&times;</div>`;
            html += getBox('ab_2', s.ab_2, is2Corr, '', 'height: 40px;');
        } else if (s.phase > 2) {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${expAb1.toString().replace('.',',')} &times; ${expAb2.toString().replace('.',',')}</div>`;
        }

        if (s.phase >= 3) {
            html += `<div style="font-size: 26px; font-weight: bold; color: #10B981; margin-left: 5px;">=</div>`;
            if (s.phase === 3) {
                html += getBox('ab_res', s.ab_res, isAbCorr, '', 'height: 40px; border-color: #10B981; background: #D1FAE5; color: #047857;');
            } else {
                html += `<div style="font-size: 26px; font-weight: 800; color: #047857; background: #D1FAE5; padding: 4px 12px; border-radius: 8px;">${expAb.toString().replace('.',',')}</div>`;
            }
        }
        html += `</div></div>`;

        if (s.phase >= 4) {
            let expH = 0;
            if (shape === 'Cubo') expH = v1;
            else if (shape === 'Paralelepípedo') expH = v3;
            else if (shape === 'Cilindro') expH = v2;
            
            let expV = Math.round(expAb * expH * 10000) / 10000;
            
            let isVAbCorr = s.v_ab !== '' ? Math.abs(parseNum(s.v_ab) - expAb) < 0.001 : null;
            let isVHCorr = s.v_h !== '' ? parseNum(s.v_h) === expH : null;
            let isVResCorr = s.v_res !== '' ? Math.abs(parseNum(s.v_res) - expV) < 0.001 : null;
            
            if (s.phase > 4) { isVAbCorr = true; isVHCorr = true; }
            if (s.phase > 5) { isVResCorr = true; }

            let b2Border = s.phase >= 4 ? '#4F46E5' : '#E5E7EB';
            let b2Bg = s.phase >= 4 ? '#EEF2FF' : 'transparent';
            
            html += `<div style="display: flex; flex-direction: column; border: 2px solid ${b2Border}; border-radius: 12px; padding: 15px; background: ${b2Bg}; transition: all 0.3s;">`;
            html += `<div style="font-size: 15px; font-weight: 800; color: #3730A3; margin-bottom: 12px;">2. Volume Final (V = A<sub>b</sub> &times; h)</div>`;
            
            html += `<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">`;
            html += `<div style="font-size: 28px; font-weight: bold; color: #4F46E5;">V = </div>`;
            
            if (s.phase === 4) {
                html += getBox('v_ab', s.v_ab, isVAbCorr, '', 'height: 42px;');
                html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">&times;</div>`;
                html += getBox('v_h', s.v_h, isVHCorr, '', 'height: 42px;');
            } else if (s.phase >= 5) {
                html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">${expAb.toString().replace('.',',')} &times; ${expH.toString().replace('.',',')}</div>`;
            }

            if (s.phase >= 5) {
                html += `<div style="font-size: 28px; font-weight: bold; color: #4F46E5; margin-left: 5px;">=</div>`;
                if (s.phase === 5) {
                    html += getBox('v_res', s.v_res, isVResCorr, '', 'height: 48px; font-size: 32px; border-color: #4F46E5; border-style: dashed; border-width: 2px; background: #E0E7FF; color: #3730A3;');
                } else {
                    html += `<div style="display: flex; align-items: center; gap: 6px; font-size: 36px; font-weight: 900; color: #3730A3; background: #E0E7FF; padding: 6px 16px; border-radius: 10px; border: 2px dashed #4F46E5;">${expV.toString().replace('.',',')} <span style="font-size: 22px; margin-top: 6px;">${unit}³</span></div>`;
                }
            }
            html += `</div></div>`;
        }
        
        html += `</div>`; 
        html += `</div>`; 

        if (s.phase === 2) {
            let formula = shape === 'Cilindro' ? 'r &times; r' : (shape === 'Cubo' ? 'a &times; a' : 'a &times; b');
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Passo 1: Identifique os valores para a Área da Base: ${formula}. Enter para validar)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Calcule o resultado da Área da Base. Enter para validar)</div>`;
        } else if (s.phase === 4) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Passo 2: Mapeie a Área da Base multiplicada pela Altura do sólido. Enter para validar)</div>`;
        } else if (s.phase === 5) {
            html += `<div style="font-size:12px; color:#6B7280; margin-top:15px; text-align:center;">(Calcule o Volume Final multiplicando os dois valores. Enter para carimbar)</div>`;
        }
    }

    html += `</div>`;
    s.el.innerHTML = html;

    if (s.phase === 6) {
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
// UNIDADES DE CAPACIDADE E VOLUME (8º ANO)
// =========================================
window.setCapacidade8AnoTab = function(tab, event) {
    if (activeCalcState && activeCalcState.operator === 'capacidade-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activeTab = tab;
        activeCalcState.phase = 1;
        activeCalcState.valInput = '';
        activeCalcState.valRes = '';
        activeCalcState.activePart = 'valInput';
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.clickCapacidade8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'capacidade-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.changeCapacidade8AnoUnit = function(type, dir, event) {
    if (activeCalcState && activeCalcState.operator === 'capacidade-8ano' && activeCalcState.phase === 1) {
        if (event) event.stopPropagation();
        const s = activeCalcState;
        
        if (s.activeTab === 'escala') {
            let max = s.unitsEscala.length;
            if (type === 'from') {
                if (dir === 'next') s.fromIdx = (s.fromIdx + 1) % max;
                else s.fromIdx = (s.fromIdx - 1 + max) % max;
            } else {
                if (dir === 'next') s.toIdx = (s.toIdx + 1) % max;
                else s.toIdx = (s.toIdx - 1 + max) % max;
            }
        } else {
            let max = s.bridges.length;
            if (dir === 'next') s.bridgeIdx = (s.bridgeIdx + 1) % max;
            else s.bridgeIdx = (s.bridgeIdx - 1 + max) % max;
        }
        
        if (s.el) s.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleCapacidade8AnoKeydown(e) {
    const s = activeCalcState;
    const parseNum = (str) => parseFloat(str.replace(',', '.'));

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.valInput !== '' && s.valInput !== ',' && s.valInput !== '-') {
            // Avança se as unidades de origem e destino forem diferentes (na escala)
            if (s.activeTab === 'escala' && s.fromIdx === s.toIdx) return;
            s.phase = 2;
            s.activePart = 'valRes';
        } 
        else if (s.phase === 2 && s.valRes !== '') {
            let valIn = parseNum(s.valInput);
            let expRes = 0;
            
            if (s.activeTab === 'escala') {
                let jumps = s.toIdx - s.fromIdx; // Positivo = Direita (Multiplica), Negativo = Esquerda (Divide)
                if (jumps > 0) expRes = valIn * Math.pow(10, jumps);
                else expRes = valIn / Math.pow(10, Math.abs(jumps));
            } else {
                let bridge = s.bridges[s.bridgeIdx];
                if (bridge.op === '×') expRes = valIn * bridge.factor;
                else expRes = valIn / bridge.factor;
            }
            
            // Arredonda para evitar problemas de ponto flutuante do JS
            expRes = Math.round(expRes * 100000) / 100000;
            let userRes = parseNum(s.valRes);
            
            if (Math.abs(userRes - expRes) < 0.0001) {
                s.phase = 3;
                setTimeout(() => finalizeCalc(), 100);
            }
        }
        
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (s.phase === 1) {
            if (s.activeTab === 'escala') {
                let fields = ['valInput', 'fromUnit', 'toUnit'];
                let idx = fields.indexOf(s.activePart);
                if (idx === -1) idx = 0;
                if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
                else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
            }
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.activePart === '') return;
    
    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 10) s[s.activePart] += e.key;
    } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
        e.preventDefault();
        if (val === '') s[s.activePart] = '0,';
        else s[s.activePart] += ',';
    } else if (e.key === '-' && val === '' && s.activePart === 'valInput') {
        e.preventDefault();
        s[s.activePart] = '-';
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        s[s.activePart] = val.slice(0, -1);
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderCapacidade8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 12px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; width: 620px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getBox = (part, val, isCorrect = null, minW = '60px', css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 3) border = '2px solid transparent'; 

        return `<div onclick="clickCapacidade8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 40px; padding: 0 8px; border-bottom: ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; border-radius: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); ${css}">
            ${val === '' ? '&nbsp;' : val}
        </div>`;
    };

    // CABEÇALHO
    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 22px; font-weight: 800; color: #1F2937;">Capacidade e Volume</div>`;
    html += `</div>`;

    // ABAS DE NAVEGAÇÃO
    html += `<div style="display:flex; gap:6px;">`;
    const tabs = [
        { id: 'escala', label: '1. Escala de Litros' },
        { id: 'ponte', label: '2. Ponte Volume &harr; Capacidade' }
    ];
    tabs.forEach(t => {
        let isAct = s.activeTab === t.id;
        html += `<button onclick="setCapacidade8AnoTab('${t.id}', event)" style="padding: 6px 12px; border-radius: 8px; border: none; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s; background: ${isAct ? '#4F46E5' : '#F3F4F6'}; color: ${isAct ? '#FFFFFF' : '#4B5563'};">${t.label}</button>`;
    });
    html += `</div>`;
    html += `</div>`;

    // ============================================
    // ABA 1: ESCALA DE LITROS
    // ============================================
    if (s.activeTab === 'escala') {
        if (s.phase === 1) {
            html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 15px; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 15px; margin-top: 5px;">`;
            html += `<div style="font-size: 14px; font-weight: 700; color: #4B5563;">Configurar Conversão de Capacidade:</div>`;
            
            html += `<div style="display: flex; align-items: center; justify-content: space-around; width: 100%; flex-wrap: wrap; gap: 10px;">`;
            
            html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">`;
            html += `<span style="font-size: 12px; font-weight: 600; color: #6B7280;">Valor a Converter:</span>`;
            html += getBox('valInput', s.valInput, null, '100px');
            html += `</div>`;
            
            let actFrom = s.activePart === 'fromUnit';
            html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">`;
            html += `<span style="font-size: 12px; font-weight: 600; color: #6B7280;">De (Origem):</span>`;
            html += `<div style="display: flex; align-items: center; gap: 6px;">`;
            html += `<div style="font-size: 16px; color: #9CA3AF; cursor: pointer; padding: 4px;" onclick="changeCapacidade8AnoUnit('from', 'prev', event)">&larr;</div>`;
            html += `<div onclick="clickCapacidade8AnoPart('fromUnit', event)" style="font-size: 20px; font-weight: bold; color: ${actFrom ? '#4F46E5' : 'var(--pencil-color)'}; background: ${actFrom ? 'rgba(79,70,229,0.1)' : 'white'}; border: 2px solid ${actFrom ? '#4F46E5' : '#D1D5DB'}; border-radius: 6px; padding: 4px 12px; cursor: pointer; min-width: 60px; text-align: center;">${s.unitsEscala[s.fromIdx]}</div>`;
            html += `<div style="font-size: 16px; color: #9CA3AF; cursor: pointer; padding: 4px;" onclick="changeCapacidade8AnoUnit('from', 'next', event)">&rarr;</div>`;
            html += `</div></div>`;

            html += `<div style="font-size: 24px; color: #9CA3AF; margin-top: 20px;">&rarr;</div>`;

            let actTo = s.activePart === 'toUnit';
            html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">`;
            html += `<span style="font-size: 12px; font-weight: 600; color: #6B7280;">Para (Destino):</span>`;
            html += `<div style="display: flex; align-items: center; gap: 6px;">`;
            html += `<div style="font-size: 16px; color: #9CA3AF; cursor: pointer; padding: 4px;" onclick="changeCapacidade8AnoUnit('to', 'prev', event)">&larr;</div>`;
            html += `<div onclick="clickCapacidade8AnoPart('toUnit', event)" style="font-size: 20px; font-weight: bold; color: ${actTo ? '#4F46E5' : 'var(--pencil-color)'}; background: ${actTo ? 'rgba(79,70,229,0.1)' : 'white'}; border: 2px solid ${actTo ? '#4F46E5' : '#D1D5DB'}; border-radius: 6px; padding: 4px 12px; cursor: pointer; min-width: 60px; text-align: center;">${s.unitsEscala[s.toIdx]}</div>`;
            html += `<div style="font-size: 16px; color: #9CA3AF; cursor: pointer; padding: 4px;" onclick="changeCapacidade8AnoUnit('to', 'next', event)">&rarr;</div>`;
            html += `</div></div>`;
            
            html += `</div>`;
            html += `<div style="font-size:11px; color:#6B7280; text-align: center; margin-top: 4px;">(Tab para alternar campos. Prima Enter para processar a escala)</div>`;
            html += `</div>`;
        } else {
            // FASE 2: RESOLUÇÃO DA ESCALA
            html += `<div style="display: flex; flex-direction: column; width: 100%; border: 2px solid ${s.phase === 3 ? '#10B981' : '#4F46E5'}; background: ${s.phase === 3 ? 'rgba(16,185,129,0.02)' : 'rgba(79,70,229,0.02)'}; border-radius: 12px; padding: 15px; margin-top: 5px; gap: 15px; align-items: center;">`;
            
            // Gráfico SVG dos Saltos
            let svgW = 560; let svgH = 80;
            let jumpW = svgW / 7;
            let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="overflow:visible; margin-top: 10px;">`;
            
            s.unitsEscala.forEach((u, i) => {
                let isTarget = (i === s.fromIdx || i === s.toIdx);
                let col = isTarget ? '#4F46E5' : '#9CA3AF';
                let weight = isTarget ? 'bold' : '600';
                let size = isTarget ? '18' : '15';
                let cx = (i * jumpW) + (jumpW / 2);
                
                svg += `<text x="${cx}" y="65" font-family="'Poppins', sans-serif" font-weight="${weight}" font-size="${size}" fill="${col}" text-anchor="middle">${u}</text>`;
                
                // Pontos na base
                svg += `<circle cx="${cx}" cy="45" r="${isTarget ? 4 : 2}" fill="${col}"/>`;
                if (i < 6) {
                    svg += `<line x1="${cx}" y1="45" x2="${cx + jumpW}" y2="45" stroke="#E5E7EB" stroke-width="2"/>`;
                }
            });
            
            // Desenhar os arcos dos saltos
            let startI = Math.min(s.fromIdx, s.toIdx);
            let endI = Math.max(s.fromIdx, s.toIdx);
            let isRight = s.toIdx > s.fromIdx;
            let opLabel = isRight ? '&times; 10' : '&divide; 10';
            let jumpColor = isRight ? '#10B981' : '#F59E0B';
            let jumpsCount = endI - startI;
            
            for (let i = startI; i < endI; i++) {
                let cx1 = (i * jumpW) + (jumpW / 2);
                let cx2 = ((i + 1) * jumpW) + (jumpW / 2);
                let midX = (cx1 + cx2) / 2;
                
                svg += `<path d="M ${cx1} 40 Q ${midX} -5 ${cx2} 40" fill="none" stroke="${jumpColor}" stroke-width="2.5" stroke-dasharray="4,2"/>`;
                svg += `<text x="${midX}" y="12" font-family="'Poppins', sans-serif" font-weight="bold" font-size="11" fill="${jumpColor}" text-anchor="middle">${opLabel}</text>`;
                
                // Setinhas no fim do arco
                if (isRight) svg += `<polygon points="${cx2},40 ${cx2-4},33 ${cx2+4},33" fill="${jumpColor}"/>`;
                else svg += `<polygon points="${cx1},40 ${cx1-4},33 ${cx1+4},33" fill="${jumpColor}"/>`;
            }
            svg += `</svg>`;
            html += svg;

            // Equação Matemática e Resultado
            let valIn = parseFloat(s.valInput.replace(',', '.'));
            let expRes = isRight ? valIn * Math.pow(10, jumpsCount) : valIn / Math.pow(10, jumpsCount);
            expRes = Math.round(expRes * 100000) / 100000;
            
            let isCorr = s.valRes !== '' ? Math.abs(parseFloat(s.valRes.replace(',', '.')) - expRes) < 0.0001 : null;
            if (s.phase === 3) isCorr = true;

            html += `<div style="display: flex; align-items: center; justify-content: center; gap: 12px; background: white; padding: 12px 20px; border-radius: 10px; border: 1px solid #E5E7EB; width: 90%; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.valInput} <span style="font-size: 16px; color: #6B7280;">${s.unitsEscala[s.fromIdx]}</span></div>`;
            
            let fatorTotal = Math.pow(10, jumpsCount);
            let opSign = isRight ? '&times;' : '&divide;';
            html += `<div style="background: ${isRight ? '#D1FAE5' : '#FEF3C7'}; color: ${isRight ? '#047857' : '#B45309'}; padding: 4px 12px; border-radius: 8px; font-weight: bold; font-size: 18px; border: 1px dashed ${jumpColor};">${opSign} ${fatorTotal}</div>`;
            
            html += `<div style="font-size: 26px; font-weight: bold; color: #4F46E5;"> = </div>`;
            
            if (s.phase === 2) {
                html += getBox('valRes', s.valRes, isCorr, '100px');
            } else {
                html += `<div style="font-size: 28px; font-weight: 900; color: #10B981; background: #D1FAE5; padding: 4px 16px; border-radius: 8px;">${s.valRes}</div>`;
            }
            html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">${s.unitsEscala[s.toIdx]}</div>`;
            html += `</div>`;

            if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280;">(Acompanhe os saltos na escala e calcule o resultado final. Prima Enter)</div>`;
            else html += `<div style="font-size:13px; font-weight:bold; color:#10B981;">Conversão carimbada com sucesso!</div>`;
            
            html += `</div>`;
        }
    } 
    // ============================================
    // ABA 2: PONTE VOLUME <-> CAPACIDADE
    // ============================================
    else if (s.activeTab === 'ponte') {
        if (s.phase === 1) {
            html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 15px; background: #FDF4FF; border: 2px solid #FBCFE8; border-radius: 12px; padding: 15px; margin-top: 5px;">`;
            html += `<div style="font-size: 14px; font-weight: 700; color: #9D174D;">Estabelecer Relação Volume &harr; Capacidade:</div>`;
            
            // Selector de Pontes
            html += `<div style="display: flex; align-items: center; justify-content: center; gap: 10px;">`;
            html += `<div style="font-size: 18px; color: #F472B6; cursor: pointer; padding: 4px;" onclick="changeCapacidade8AnoUnit('bridge', 'prev', event)">&larr;</div>`;
            html += `<div style="font-size: 18px; font-weight: bold; color: #BE185D; background: white; border: 2px solid #FBCFE8; border-radius: 8px; padding: 8px 16px; min-width: 260px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">${s.bridges[s.bridgeIdx].name}</div>`;
            html += `<div style="font-size: 18px; color: #F472B6; cursor: pointer; padding: 4px;" onclick="changeCapacidade8AnoUnit('bridge', 'next', event)">&rarr;</div>`;
            html += `</div>`;

            html += `<div style="display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 5px;">`;
            html += `<span style="font-size: 14px; font-weight: 600; color: #831843;">Valor a Converter:</span>`;
            html += getBox('valInput', s.valInput, null, '120px', 'border-color: #BE185D; color: #831843;');
            html += `<span style="font-size: 18px; font-weight: bold; color: #831843;">${s.bridges[s.bridgeIdx].from}</span>`;
            html += `</div>`;

            html += `<div style="font-size:11px; color:#9D174D; text-align: center; margin-top: 4px;">(Escolha a ponte, introduza o valor e prima Enter)</div>`;
            html += `</div>`;
        } else {
            let bridge = s.bridges[s.bridgeIdx];
            
            html += `<div style="display: flex; flex-direction: column; width: 100%; border: 2px solid ${s.phase === 3 ? '#10B981' : '#BE185D'}; background: ${s.phase === 3 ? 'rgba(16,185,129,0.02)' : 'rgba(190, 24, 93, 0.02)'}; border-radius: 12px; padding: 20px; margin-top: 5px; gap: 20px; align-items: center;">`;
            
            // Ilustração Didática da Ponte
            html += `<div style="display: flex; align-items: center; gap: 20px; background: white; padding: 15px 25px; border-radius: 12px; border: 1px dashed #FBCFE8; box-shadow: 0 4px 6px rgba(0,0,0,0.02);">`;
            html += `<div style="font-size: 22px; font-weight: 900; color: #831843;">1 ${bridge.from}</div>`;
            html += `<div style="font-size: 24px; color: #F472B6;">&harr;</div>`;
            html += `<div style="font-size: 22px; font-weight: 900; color: #047857;">${bridge.factor} ${bridge.to}</div>`;
            html += `</div>`;

            // Cálculo Prático
            let valIn = parseFloat(s.valInput.replace(',', '.'));
            let expRes = bridge.op === '×' ? valIn * bridge.factor : valIn / bridge.factor;
            expRes = Math.round(expRes * 100000) / 100000;

            let isCorr = s.valRes !== '' ? Math.abs(parseFloat(s.valRes.replace(',', '.')) - expRes) < 0.0001 : null;
            if (s.phase === 3) isCorr = true;

            html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px;">`;
            html += `<div style="font-size: 28px; font-weight: bold; color: var(--pencil-color);">${s.valInput} <span style="font-size: 16px; color: #6B7280;">${bridge.from}</span></div>`;
            
            let opColor = bridge.op === '×' ? '#10B981' : '#F59E0B';
            let bgOpColor = bridge.op === '×' ? '#D1FAE5' : '#FEF3C7';
            
            html += `<div style="background: ${bgOpColor}; color: ${opColor}; padding: 6px 14px; border-radius: 8px; font-weight: bold; font-size: 20px; border: 1px dashed ${opColor};">${bridge.op} ${bridge.factor}</div>`;
            
            html += `<div style="font-size: 28px; font-weight: bold; color: #BE185D;"> = </div>`;
            
            if (s.phase === 2) {
                html += getBox('valRes', s.valRes, isCorr, '120px', 'border-color: #BE185D;');
            } else {
                html += `<div style="font-size: 32px; font-weight: 900; color: #10B981; background: #D1FAE5; padding: 4px 18px; border-radius: 8px; border: 2px solid #10B981;">${s.valRes}</div>`;
            }
            html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${bridge.to}</div>`;
            
            html += `</div>`;

            if (s.phase === 2) html += `<div style="font-size:12px; color:#6B7280; margin-top:5px;">(Multiplique ou divida aplicando a regra da ponte de equivalência. Prima Enter)</div>`;
            else html += `<div style="font-size:13px; font-weight:bold; color:#10B981; margin-top:5px;">Conversão carimbada com sucesso!</div>`;

            html += `</div>`;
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
// RAZÃO, PROPORÇÃO E GRANDEZAS (8º ANO)
// =========================================
window.clickGrandezas8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'grandezas-8ano') {
        event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.toggleGrandezas8AnoRel = function(type, event) {
    if (activeCalcState && activeCalcState.operator === 'grandezas-8ano' && activeCalcState.phase === 2) {
        event.stopPropagation();
        activeCalcState.relType = type;
        activeCalcState.k1Ans = '';
        activeCalcState.k2Ans = '';
        activeCalcState.activePart = 'k1Ans';
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleGrandezas8AnoKeydown(e) {
    const s = activeCalcState;
    const parseNum = (str) => parseFloat(str.replace(',', '.'));

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.x1 !== '' && s.y1 !== '' && s.x2 !== '' && s.y2 !== '') {
            let nX1 = parseNum(s.x1), nY1 = parseNum(s.y1);
            let nX2 = parseNum(s.x2), nY2 = parseNum(s.y2);
            
            // Impede 0 nos divisores por segurança matemática inicial
            if (nX1 !== 0 && nX2 !== 0) {
                s.phase = 2;
                s.activePart = 'k1Ans';
            }
        } 
        else if (s.phase === 2) {
            let x1 = parseNum(s.x1), y1 = parseNum(s.y1);
            let x2 = parseNum(s.x2), y2 = parseNum(s.y2);
            
            let expK1 = s.relType === 'DP' ? y1 / x1 : x1 * y1;
            let expK2 = s.relType === 'DP' ? y2 / x2 : x2 * y2;
            
            // Arredondamento para evitar bugs do JS
            expK1 = Math.round(expK1 * 100000) / 100000;
            expK2 = Math.round(expK2 * 100000) / 100000;
            
            let isK1Corr = s.k1Ans !== '' && Math.abs(parseNum(s.k1Ans) - expK1) < 0.0001;
            let isK2Corr = s.k2Ans !== '' && Math.abs(parseNum(s.k2Ans) - expK2) < 0.0001;
            
            if (isK1Corr && isK2Corr) {
                s.phase = 3;
                s.activePart = 'isPropAns';
            }
        } 
        else if (s.phase === 3 && s.isPropAns !== '') {
            let x1 = parseNum(s.x1), y1 = parseNum(s.y1);
            let x2 = parseNum(s.x2), y2 = parseNum(s.y2);
            
            let expK1 = s.relType === 'DP' ? y1 / x1 : x1 * y1;
            let expK2 = s.relType === 'DP' ? y2 / x2 : x2 * y2;
            
            let areEqual = Math.abs(expK1 - expK2) < 0.0001;
            let expectedAns = areEqual ? 'S' : 'N';
            
            if (s.isPropAns === expectedAns) {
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
        if (s.phase === 1) fields = ['x1', 'y1', 'x2', 'y2'];
        else if (s.phase === 2) fields = ['k1Ans', 'k2Ans'];

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.activePart === '') return;
    let val = s[s.activePart] || '';

    if (s.activePart === 'isPropAns') {
        if (['s', 'S', 'n', 'N'].includes(e.key)) {
            e.preventDefault(); s[s.activePart] = e.key.toUpperCase();
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = '';
        }
    } else {
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 8) s[s.activePart] += e.key;
        } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
            e.preventDefault();
            if (val === '') s[s.activePart] = '0,';
            else s[s.activePart] += ',';
        } else if (e.key === '-' && val === '') {
            e.preventDefault(); s[s.activePart] = '-';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            s[s.activePart] = val.slice(0, -1);
        }
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderGrandezas8AnoOverlay() {
    const s = activeCalcState;
    const parseNum = (str) => parseFloat(str.replace(',', '.'));
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; width: 600px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getBox = (part, val, isCorrect = null, hint = '', css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 4) border = '2px solid transparent'; 
        
        let labelHtml = hint ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 4px;">${hint}</div>` : '';

        return `<div style="display: inline-flex; flex-direction: column; align-items: center;">
            ${labelHtml}
            <div onclick="clickGrandezas8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: 60px; min-height: 40px; padding: 0 8px; border-bottom: ${border}; background: ${bg}; font-size: 20px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; border-radius: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 22px; font-weight: 800; color: #1F2937;">Grandezas e Proporcionalidade</div>`;
    html += `</div>`;
    html += `</div>`;

    // ============================================
    // FASE 1: TABELA DE VALORES (INPUT)
    // ============================================
    html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 10px; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 15px; margin-top: 5px;">`;
    html += `<div style="font-size: 14px; font-weight: 700; color: #4B5563;">1. Registe dois momentos da Grandeza X e Y:</div>`;
    
    html += `<div style="display: flex; justify-content: center; gap: 20px; width: 100%;">`;
    
    // Tabela Header
    html += `<div style="display: flex; flex-direction: column; gap: 15px; margin-top: 25px;">`;
    html += `<div style="font-size: 14px; font-weight: 600; color: #9CA3AF; height: 40px; display: flex; align-items: center;">Momento 1:</div>`;
    html += `<div style="font-size: 14px; font-weight: 600; color: #9CA3AF; height: 40px; display: flex; align-items: center;">Momento 2:</div>`;
    html += `</div>`;

    // Coluna X
    html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px;">`;
    html += `<div style="font-size: 16px; font-weight: 800; color: #4F46E5;">Grandeza X</div>`;
    if (s.phase === 1) {
        html += getBox('x1', s.x1, null, '', 'width: 100px;');
        html += getBox('x2', s.x2, null, '', 'width: 100px;');
    } else {
        html += `<div style="display: flex; align-items: center; justify-content: center; width: 100px; height: 40px; background: white; border: 1px solid #D1D5DB; border-radius: 6px; font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.x1}</div>`;
        html += `<div style="display: flex; align-items: center; justify-content: center; width: 100px; height: 40px; background: white; border: 1px solid #D1D5DB; border-radius: 6px; font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.x2}</div>`;
    }
    html += `</div>`;

    // Coluna Y
    html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px;">`;
    html += `<div style="font-size: 16px; font-weight: 800; color: #10B981;">Grandeza Y</div>`;
    if (s.phase === 1) {
        html += getBox('y1', s.y1, null, '', 'width: 100px;');
        html += getBox('y2', s.y2, null, '', 'width: 100px;');
    } else {
        html += `<div style="display: flex; align-items: center; justify-content: center; width: 100px; height: 40px; background: white; border: 1px solid #D1D5DB; border-radius: 6px; font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.y1}</div>`;
        html += `<div style="display: flex; align-items: center; justify-content: center; width: 100px; height: 40px; background: white; border: 1px solid #D1D5DB; border-radius: 6px; font-size: 20px; font-weight: bold; color: var(--pencil-color);">${s.y2}</div>`;
    }
    html += `</div>`;

    html += `</div>`;
    
    if (s.phase === 1) html += `<div style="font-size:11px; color:#6B7280; text-align: center; margin-top: 5px;">(Preencha as 4 medidas e prima Enter para avançar)</div>`;
    html += `</div>`;

    // ============================================
    // FASE 2 e 3: TESTE DE PROPORCIONALIDADE E CONSTANTE (k)
    // ============================================
    if (s.phase >= 2) {
        html += `<div style="display: flex; flex-direction: column; width: 100%; border: 2px solid ${s.phase === 4 ? '#10B981' : '#4F46E5'}; background: ${s.phase === 4 ? 'rgba(16,185,129,0.02)' : 'rgba(79,70,229,0.02)'}; border-radius: 12px; padding: 15px; margin-top: 5px; gap: 15px;">`;
        
        // Seletor de Teste DP/IP
        html += `<div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px dashed #D1D5DB; padding-bottom: 10px;">`;
        html += `<div style="font-size: 14px; font-weight: 700; color: #4B5563;">2. Teste a Constante (k):</div>`;
        
        html += `<div style="display: flex; gap: 10px;">`;
        let actDP = s.relType === 'DP';
        html += `<div onclick="${s.phase === 2 ? `toggleGrandezas8AnoRel('DP', event)` : ''}" style="padding: 6px 12px; border-radius: 6px; border: 2px solid ${actDP ? '#4F46E5' : '#D1D5DB'}; background: ${actDP ? '#4F46E5' : 'white'}; color: ${actDP ? 'white' : '#6B7280'}; font-weight: 600; font-size: 13px; cursor: ${s.phase === 2 ? 'pointer' : 'default'}; transition: all 0.2s;">Dir. Prop. (k = Y/X)</div>`;
        
        let actIP = s.relType === 'IP';
        html += `<div onclick="${s.phase === 2 ? `toggleGrandezas8AnoRel('IP', event)` : ''}" style="padding: 6px 12px; border-radius: 6px; border: 2px solid ${actIP ? '#F59E0B' : '#D1D5DB'}; background: ${actIP ? '#F59E0B' : 'white'}; color: ${actIP ? 'white' : '#6B7280'}; font-weight: 600; font-size: 13px; cursor: ${s.phase === 2 ? 'pointer' : 'default'}; transition: all 0.2s;">Inv. Prop. (k = X·Y)</div>`;
        html += `</div>`;
        html += `</div>`;

        // Cálculo do k1 e k2
        let x1 = parseNum(s.x1), y1 = parseNum(s.y1);
        let x2 = parseNum(s.x2), y2 = parseNum(s.y2);
        
        let expK1 = s.relType === 'DP' ? y1 / x1 : x1 * y1;
        let expK2 = s.relType === 'DP' ? y2 / x2 : x2 * y2;
        expK1 = Math.round(expK1 * 100000) / 100000;
        expK2 = Math.round(expK2 * 100000) / 100000;
        
        let isK1Corr = s.k1Ans !== '' ? Math.abs(parseNum(s.k1Ans) - expK1) < 0.0001 : null;
        let isK2Corr = s.k2Ans !== '' ? Math.abs(parseNum(s.k2Ans) - expK2) < 0.0001 : null;
        if (s.phase > 2) { isK1Corr = true; isK2Corr = true; }

        let colorTest = s.relType === 'DP' ? '#4F46E5' : '#F59E0B';
        let opSymbol = s.relType === 'DP' ? '÷' : '×';

        html += `<div style="display: flex; justify-content: space-around; width: 100%; align-items: flex-end;">`;
        
        // K1
        html += `<div style="display: flex; align-items: center; gap: 8px;">`;
        html += `<div style="display: flex; flex-direction: column; align-items: center; font-size: 16px; font-weight: 600; color: #4B5563;">`;
        if (s.relType === 'DP') {
            html += `<div>${s.y1}</div>`;
            html += `<div style="width: 100%; height: 2px; background: #9CA3AF; margin: 2px 0;"></div>`;
            html += `<div>${s.x1}</div>`;
        } else {
            html += `<div>${s.x1} &times; ${s.y1}</div>`;
        }
        html += `</div>`;
        
        html += `<div style="font-size: 24px; font-weight: bold; color: ${colorTest}; margin: 0 5px;">&rarr;</div>`;
        html += `<div style="font-size: 22px; font-weight: bold; color: ${colorTest};">k<sub>1</sub> = </div>`;
        if (s.phase === 2) html += getBox('k1Ans', s.k1Ans, isK1Corr, '', `border-color: ${colorTest};`);
        else html += `<div style="font-size: 24px; font-weight: 900; color: ${colorTest}; background: white; padding: 4px 12px; border-radius: 8px; border: 2px solid ${colorTest};">${expK1.toString().replace('.',',')}</div>`;
        html += `</div>`;

        // K2
        html += `<div style="display: flex; align-items: center; gap: 8px;">`;
        html += `<div style="display: flex; flex-direction: column; align-items: center; font-size: 16px; font-weight: 600; color: #4B5563;">`;
        if (s.relType === 'DP') {
            html += `<div>${s.y2}</div>`;
            html += `<div style="width: 100%; height: 2px; background: #9CA3AF; margin: 2px 0;"></div>`;
            html += `<div>${s.x2}</div>`;
        } else {
            html += `<div>${s.x2} &times; ${s.y2}</div>`;
        }
        html += `</div>`;
        
        html += `<div style="font-size: 24px; font-weight: bold; color: ${colorTest}; margin: 0 5px;">&rarr;</div>`;
        html += `<div style="font-size: 22px; font-weight: bold; color: ${colorTest};">k<sub>2</sub> = </div>`;
        if (s.phase === 2) html += getBox('k2Ans', s.k2Ans, isK2Corr, '', `border-color: ${colorTest};`);
        else html += `<div style="font-size: 24px; font-weight: 900; color: ${colorTest}; background: white; padding: 4px 12px; border-radius: 8px; border: 2px solid ${colorTest};">${expK2.toString().replace('.',',')}</div>`;
        html += `</div>`;

        html += `</div>`;

        if (s.phase === 2) {
            html += `<div style="font-size:11px; color:#6B7280; text-align: center; margin-top: 10px;">(Calcule k1 e k2 para os dois momentos. Pode alternar o teste. Prima Enter para validar)</div>`;
        }

        // FASE 3 E 4: CONCLUSÃO
        if (s.phase >= 3) {
            html += `<div style="width: 100%; height: 2px; background-color: #E5E7EB; margin: 5px 0;"></div>`;
            html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%;">`;
            
            let areEqual = Math.abs(expK1 - expK2) < 0.0001;
            let expectedAns = areEqual ? 'S' : 'N';
            let isPropCorr = s.isPropAns !== '' ? s.isPropAns === expectedAns : null;
            if (s.phase === 4) isPropCorr = true;

            html += `<div style="font-size: 15px; font-weight: 700; color: #4B5563;">3. Como k<sub>1</sub> e k<sub>2</sub> ${areEqual ? 'são iguais' : 'são diferentes'}, formam ${s.relType === 'DP' ? 'Proporção Direta' : 'Proporção Inversa'}? (S/N)</div>`;
            
            if (s.phase === 3) {
                html += getBox('isPropAns', s.isPropAns, isPropCorr, '', 'width: 45px;');
            } else {
                let badgeCol = areEqual ? '#10B981' : '#EF4444';
                let badgeBg = areEqual ? '#D1FAE5' : '#FEE2E2';
                let textRes = areEqual ? (s.relType === 'DP' ? 'São Grandezas DIRETAMENTE Proporcionais!' : 'São Grandezas INVERSAMENTE Proporcionais!') : 'NÃO SÃO Proporcionais dessa forma!';
                
                html += `<div style="font-size: 16px; font-weight: 800; color: ${badgeCol}; background: ${badgeBg}; padding: 6px 14px; border-radius: 8px; border: 2px dashed ${badgeCol};">${textRes}</div>`;
            }

            html += `</div>`;

            if (s.phase === 3) html += `<div style="font-size:11px; color:#6B7280; text-align: center; margin-top: 5px;">(Responda com S ou N e prima Enter para carimbar)</div>`;
            else html += `<div style="font-size:13px; font-weight:bold; color:#10B981; text-align: center; margin-top: 5px;">Análise concluída e carimbada com sucesso!</div>`;
        }

        html += `</div>`;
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
// RAZÕES ESPECIAIS (8º ANO)
// =========================================
window.setRazoesEsp8AnoTab = function(tab, event) {
    if (activeCalcState && activeCalcState.operator === 'razoes-esp-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activeTab = tab;
        activeCalcState.phase = 1;
        activeCalcState.val1 = '';
        activeCalcState.val2 = '';
        activeCalcState.resSub1 = '';
        activeCalcState.resSub2 = '';
        activeCalcState.resFinal = '';
        activeCalcState.activePart = 'val1';
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.clickRazoesEsp8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'razoes-esp-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleRazoesEsp8AnoKeydown(e) {
    const s = activeCalcState;
    const parseNum = (str) => parseFloat(str.replace(',', '.'));

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1 && s.val1 !== '' && s.val2 !== '') {
            let n2 = parseNum(s.val2);
            if (n2 !== 0) { // Proteção contra divisão por zero
                s.phase = 2;
                s.activePart = 'resSub1';
            }
        } 
        else if (s.phase === 2) {
            let v1 = s.val1;
            let v2 = s.val2;
            
            let is1Corr = s.resSub1 === v1;
            let is2Corr = s.resSub2 === v2;
            
            if (is1Corr && is2Corr) {
                s.phase = 3;
                s.activePart = 'resFinal';
            }
        } 
        else if (s.phase === 3 && s.resFinal !== '') {
            let num = parseNum(s.val1);
            let den = parseNum(s.val2);
            let userAns = parseNum(s.resFinal);
            
            if (s.activeTab === 'escala') {
                // Escala exige 1:x (ou 1/x). Então o aluno calcula X dividindo den/num.
                let exp = den / num;
                exp = Math.round(exp * 1000) / 1000;
                if (Math.abs(userAns - exp) < 0.001) {
                    s.phase = 4;
                    setTimeout(() => finalizeCalc(), 100);
                }
            } else {
                // Velocidade e Densidade exigem num/den
                let exp = num / den;
                exp = Math.round(exp * 1000) / 1000;
                if (Math.abs(userAns - exp) < 0.001) {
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
        if (s.phase === 1) fields = ['val1', 'val2'];
        else if (s.phase === 2) fields = ['resSub1', 'resSub2'];

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.activePart === '') return;
    let val = s[s.activePart] || '';

    if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (val.length < 10) s[s.activePart] += e.key;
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

function renderRazoesEsp8AnoOverlay() {
    const s = activeCalcState;
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; width: 620px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getBox = (part, val, isCorrect = null, minW = '60px', hint = '', css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 4) border = '2px solid transparent'; 

        let labelHtml = hint ? `<div style="font-size: 11px; color: #6B7280; font-weight: 600; white-space: nowrap; margin-bottom: 2px;">${hint}</div>` : '';

        return `<div style="display: inline-flex; flex-direction: column; align-items: center;">
            ${labelHtml}
            <div onclick="clickRazoesEsp8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 40px; padding: 0 8px; border-bottom: ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; border-radius: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); ${css}">
                ${val === '' ? '&nbsp;' : val}
            </div>
        </div>`;
    };

    // CABEÇALHO E ABAS
    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 22px; font-weight: 800; color: #1F2937;">Razões Especiais</div>`;
    html += `</div>`;
    html += `<div style="display:flex; gap:6px;">`;
    const tabs = [
        { id: 'velocidade', label: '1. Velocidade Média' },
        { id: 'densidade', label: '2. Densidade Demogr.' },
        { id: 'escala', label: '3. Escala' }
    ];
    tabs.forEach(t => {
        let isAct = s.activeTab === t.id;
        html += `<button onclick="setRazoesEsp8AnoTab('${t.id}', event)" style="padding: 6px 10px; border-radius: 8px; border: none; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s; background: ${isAct ? '#4F46E5' : '#F3F4F6'}; color: ${isAct ? '#FFFFFF' : '#4B5563'};">${t.label}</button>`;
    });
    html += `</div>`;
    html += `</div>`;

    // CONFIGURAÇÕES BASEADAS NA ABA SELECIONADA
    let title = '', formSym = '', formTop = '', formBot = '', unitTop = '', unitBot = '', unitRes = '';
    let hint1 = '', hint2 = '';

    if (s.activeTab === 'velocidade') {
        title = 'Velocidade Média';
        formSym = 'V<sub>m</sub>'; formTop = '&Delta;s'; formBot = '&Delta;t';
        unitTop = 'km'; unitBot = 'h'; unitRes = 'km/h';
        hint1 = 'Distância Percorrida'; hint2 = 'Tempo Gasto';
    } else if (s.activeTab === 'densidade') {
        title = 'Densidade Demográfica';
        formSym = 'D'; formTop = 'Hab.'; formBot = 'Área';
        unitTop = 'hab'; unitBot = 'km²'; unitRes = 'hab/km²';
        hint1 = 'Total de Habitantes'; hint2 = 'Área do Local';
    } else {
        title = 'Escala de Mapas';
        formSym = 'E'; formTop = 'd'; formBot = 'D';
        unitTop = 'cm (mapa)'; unitBot = 'cm (real)'; unitRes = 'cm';
        hint1 = 'Dist. no Mapa (cm)'; hint2 = 'Dist. Real (cm)';
    }

    // FASE 1: INPUT DOS VALORES
    if (s.phase === 1) {
        html += `<div style="display: flex; flex-direction: column; width: 100%; gap: 15px; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 15px; margin-top: 5px;">`;
        html += `<div style="font-size: 14px; font-weight: 700; color: #4B5563;">Configurar os valores do problema:</div>`;
        
        html += `<div style="display: flex; justify-content: center; gap: 30px; width: 100%; margin-top: 5px;">`;
        
        html += `<div style="display: flex; align-items: flex-end; gap: 8px;">`;
        html += getBox('val1', s.val1, null, '120px', hint1);
        html += `<div style="font-size: 16px; font-weight: bold; color: #9CA3AF; padding-bottom: 6px;">${unitTop}</div>`;
        html += `</div>`;

        html += `<div style="display: flex; align-items: flex-end; gap: 8px;">`;
        html += getBox('val2', s.val2, null, '120px', hint2);
        html += `<div style="font-size: 16px; font-weight: bold; color: #9CA3AF; padding-bottom: 6px;">${unitBot}</div>`;
        html += `</div>`;

        html += `</div>`;
        html += `<div style="font-size:11px; color:#6B7280; text-align: center; margin-top: 5px;">(Preencha as duas medidas e prima Enter para avançar)</div>`;
        html += `</div>`;
    } 
    // FASE 2, 3 e 4: SUBSTITUIÇÃO E CÁLCULO
    else {
        html += `<div style="display: flex; flex-direction: column; width: 100%; border: 2px solid ${s.phase === 4 ? '#10B981' : '#4F46E5'}; background: ${s.phase === 4 ? 'rgba(16,185,129,0.02)' : 'rgba(79,70,229,0.02)'}; border-radius: 12px; padding: 20px; margin-top: 5px; gap: 15px; align-items: center;">`;
        
        // Fórmula Escrita
        html += `<div style="display: flex; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 26px; font-weight: 900; color: #4F46E5;">${formSym} = </div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">${formTop}</div>`;
        html += `<div style="width: 100%; height: 3px; background: var(--pencil-color); border-radius: 2px; margin: 3px 0;"></div>`;
        html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">${formBot}</div>`;
        html += `</div>`;
        html += `</div>`;

        // Substituição
        let is1Corr = s.resSub1 !== '' ? s.resSub1 === s.val1 : null;
        let is2Corr = s.resSub2 !== '' ? s.resSub2 === s.val2 : null;
        if (s.phase > 2) { is1Corr = true; is2Corr = true; }

        html += `<div style="display: flex; align-items: center; gap: 20px; margin-top: 15px;">`;
        
        html += `<div style="display: flex; align-items: center; gap: 10px;">`;
        html += `<div style="font-size: 26px; font-weight: 900; color: var(--pencil-color);"> = </div>`;
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 2) {
            html += getBox('resSub1', s.resSub1, is1Corr, '80px');
            html += `<div style="width: 100%; height: 3px; background: var(--pencil-color); border-radius: 2px; margin: 5px 0;"></div>`;
            html += getBox('resSub2', s.resSub2, is2Corr, '80px');
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 8px;">${s.val1}</div>`;
            html += `<div style="width: 100%; height: 3px; background: var(--pencil-color); border-radius: 2px; margin: 3px 0;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 8px;">${s.val2}</div>`;
        }
        html += `</div>`;
        html += `</div>`;

        // Resultado Final
        if (s.phase >= 3) {
            html += `<div style="font-size: 26px; font-weight: 900; color: var(--pencil-color);"> = </div>`;
            
            let num = parseFloat(s.val1.replace(',', '.'));
            let den = parseFloat(s.val2.replace(',', '.'));
            
            if (s.activeTab === 'escala') {
                let exp = Math.round((den / num) * 1000) / 1000;
                let isResCorr = s.resFinal !== '' ? Math.abs(parseFloat(s.resFinal.replace(',', '.')) - exp) < 0.001 : null;
                if (s.phase === 4) isResCorr = true;

                html += `<div style="display: flex; align-items: center; gap: 8px;">`;
                html += `<div style="font-size: 26px; font-weight: bold; color: ${s.phase === 4 ? '#10B981' : 'var(--pencil-color)'};">1 :</div>`;
                if (s.phase === 3) {
                    html += getBox('resFinal', s.resFinal, isResCorr, '100px');
                } else {
                    html += `<div style="font-size: 28px; font-weight: 900; color: #10B981; background: #D1FAE5; padding: 4px 16px; border-radius: 8px; border: 2px solid #10B981;">${s.resFinal}</div>`;
                }
                html += `</div>`;
            } else {
                let exp = Math.round((num / den) * 1000) / 1000;
                let isResCorr = s.resFinal !== '' ? Math.abs(parseFloat(s.resFinal.replace(',', '.')) - exp) < 0.001 : null;
                if (s.phase === 4) isResCorr = true;

                html += `<div style="display: flex; align-items: baseline; gap: 8px;">`;
                if (s.phase === 3) {
                    html += getBox('resFinal', s.resFinal, isResCorr, '100px');
                } else {
                    html += `<div style="font-size: 32px; font-weight: 900; color: #10B981; background: #D1FAE5; padding: 4px 16px; border-radius: 8px; border: 2px solid #10B981;">${s.resFinal}</div>`;
                }
                html += `<div style="font-size: 20px; font-weight: bold; color: #6B7280; margin-left: 5px;">${unitRes}</div>`;
                html += `</div>`;
            }
        }
        
        html += `</div>`;

        // Dicas do Rodapé
        if (s.phase === 2) {
            html += `<div style="font-size:12px; color:#6B7280; text-align: center; margin-top: 10px;">(Substitua as letras da fórmula pelos valores dados. Tab para alternar. Prima Enter)</div>`;
        } else if (s.phase === 3) {
            if (s.activeTab === 'escala') {
                html += `<div style="font-size:12px; color:#6B7280; text-align: center; margin-top: 10px;">(A escala representa-se na forma 1:x. Divida a medida Real pela do Mapa. Prima Enter)</div>`;
            } else {
                html += `<div style="font-size:12px; color:#6B7280; text-align: center; margin-top: 10px;">(Efetue a divisão entre os valores e prima Enter para carimbar)</div>`;
            }
        } else if (s.phase === 4) {
            html += `<div style="font-size:13px; font-weight:bold; color:#10B981; text-align: center; margin-top: 10px;">Razão Especial calculada e carimbada com sucesso!</div>`;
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
// REGRA DE TRÊS SIMPLES (8º ANO)
// =========================================
window.clickRegra3Simples8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'regra3-simples-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.toggleRegra3Simples8AnoRel = function(type, event) {
    if (activeCalcState && activeCalcState.operator === 'regra3-simples-8ano' && activeCalcState.phase === 1) {
        if (event) event.stopPropagation();
        activeCalcState.relType = type;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

function handleRegra3Simples8AnoKeydown(e) {
    const s = activeCalcState;
    const parseNum = (str) => parseFloat(str.replace(',', '.'));

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            // Requer as três variáveis numéricas preenchidas
            if (s.v1 !== '' && s.v2 !== '' && s.v3 !== '') {
                s.phase = 2;
                s.activePart = 'eqCoef';
            }
        } 
        else if (s.phase === 2) {
            let n1 = parseNum(s.v1);
            let n2 = parseNum(s.v2);
            let n3 = parseNum(s.v3);
            
            let expCoef = s.relType === 'DP' ? n1 : n3;
            let expF1 = s.relType === 'DP' ? n3 : n1;
            let expF2 = n2; // O valor 2 está sempre associado a multiplicar pelo outro
            
            let isCoefOk = s.eqCoef !== '' && parseNum(s.eqCoef) === expCoef;
            let isF1Ok = s.eqF1 !== '' && parseNum(s.eqF1) === expF1;
            let isF2Ok = s.eqF2 !== '' && parseNum(s.eqF2) === expF2;
            let isFOk = (isF1Ok && isF2Ok) || (s.eqF1 !== '' && s.eqF2 !== '' && parseNum(s.eqF1) === expF2 && parseNum(s.eqF2) === expF1);
            
            if (isCoefOk && isFOk) {
                s.phase = 3;
                s.activePart = 'divTop';
            }
        } 
        else if (s.phase === 3) {
            let n1 = parseNum(s.v1);
            let n2 = parseNum(s.v2);
            let n3 = parseNum(s.v3);
            
            let expBot = s.relType === 'DP' ? n1 : n3;
            let expTop = s.relType === 'DP' ? (n3 * n2) : (n1 * n2);
            
            // Arredondamentos por segurança
            expTop = Math.round(expTop * 100000) / 100000;
            
            let isTopOk = s.divTop !== '' && Math.abs(parseNum(s.divTop) - expTop) < 0.0001;
            let isBotOk = s.divBot !== '' && parseNum(s.divBot) === expBot;
            
            if (isTopOk && isBotOk) {
                s.phase = 4;
                s.activePart = 'finalAns';
            }
        }
        else if (s.phase === 4) {
            let n1 = parseNum(s.v1);
            let n2 = parseNum(s.v2);
            let n3 = parseNum(s.v3);
            
            let expBot = s.relType === 'DP' ? n1 : n3;
            let expTop = s.relType === 'DP' ? (n3 * n2) : (n1 * n2);
            let expFinal = expTop / expBot;
            
            expFinal = Math.round(expFinal * 1000) / 1000;
            
            let isFinalOk = s.finalAns !== '' && Math.abs(parseNum(s.finalAns) - expFinal) < 0.0001;
            
            if (isFinalOk) {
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
        if (s.phase === 1) fields = ['title1', 'title2', 'v1', 'v2', 'v3'];
        else if (s.phase === 2) fields = ['eqCoef', 'eqF1', 'eqF2'];
        else if (s.phase === 3) fields = ['divTop', 'divBot'];

        if (fields.length > 0) {
            let idx = fields.indexOf(s.activePart);
            if (idx === -1) idx = 0;
            if (['Tab', 'ArrowRight', 'ArrowDown'].includes(e.key)) s.activePart = fields[(idx + 1) % fields.length];
            else s.activePart = fields[(idx - 1 + fields.length) % fields.length];
        }
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        return;
    }

    if (s.activePart === '') return;
    let val = s[s.activePart] || '';

    // Lógica para Títulos vs Lógica para Números
    if (s.activePart.startsWith('title')) {
        // Títulos aceitam letras, números e espaços
        if (e.key.length === 1 && /[a-zA-Z0-9\u00C0-\u017F .,\-%]/.test(e.key)) {
            e.preventDefault();
            if (val.length < 18) s[s.activePart] += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = val.slice(0, -1);
        }
    } else {
        // Valores matemáticos (apenas números, vírgula e hífen)
        if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 8) s[s.activePart] += e.key;
        } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
            e.preventDefault();
            if (val === '') s[s.activePart] = '0,';
            else s[s.activePart] += ',';
        } else if (e.key === '-' && val === '') {
            e.preventDefault(); s[s.activePart] = '-';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); s[s.activePart] = val.slice(0, -1);
        }
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderRegra3Simples8AnoOverlay() {
    const s = activeCalcState;
    const parseNum = (str) => parseFloat(str.replace(',', '.'));
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; width: 560px; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getBox = (part, val, isCorrect = null, minW = '60px', css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 5) border = '2px solid transparent'; 

        // Se for um título, ajusta o CSS para parecer um cabeçalho sublinhado
        if (part.startsWith('title')) {
            border = active ? '2px solid #4F46E5' : '2px solid transparent';
            bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
            col = '#1F2937';
            css += ' border-bottom: 2px solid ' + (active ? '#4F46E5' : '#D1D5DB') + '; font-size: 16px; font-weight: 700; border-radius: 4px; padding: 2px 8px;';
        }

        return `<div onclick="clickRegra3Simples8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 38px; padding: 0 8px; border: ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; border-radius: 6px; ${css}">
            ${val === '' ? (part.startsWith('title') ? '<span style="color:#9CA3AF; font-size:12px;">Definir Grandeza</span>' : '&nbsp;') : val}
        </div>`;
    };

    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 22px; font-weight: 800; color: #1F2937;">Regra de Três Simples</div>`;
    html += `</div>`;
    
    // Toggle DP / IP (no cabeçalho direito)
    html += `<div style="display: flex; gap: 6px;">`;
    let actDP = s.relType === 'DP';
    html += `<div onclick="${s.phase === 1 ? `toggleRegra3Simples8AnoRel('DP', event)` : ''}" style="padding: 4px 10px; border-radius: 6px; border: 2px solid ${actDP ? '#4F46E5' : '#E5E7EB'}; background: ${actDP ? '#4F46E5' : 'white'}; color: ${actDP ? 'white' : '#6B7280'}; font-weight: 600; font-size: 12px; cursor: ${s.phase === 1 ? 'pointer' : 'default'}; transition: all 0.2s;" title="Diretamente Proporcional">Dir. Prop. (DP)</div>`;
    
    let actIP = s.relType === 'IP';
    html += `<div onclick="${s.phase === 1 ? `toggleRegra3Simples8AnoRel('IP', event)` : ''}" style="padding: 4px 10px; border-radius: 6px; border: 2px solid ${actIP ? '#F59E0B' : '#E5E7EB'}; background: ${actIP ? '#F59E0B' : 'white'}; color: ${actIP ? 'white' : '#6B7280'}; font-weight: 600; font-size: 12px; cursor: ${s.phase === 1 ? 'pointer' : 'default'}; transition: all 0.2s;" title="Inversamente Proporcional">Inv. Prop. (IP)</div>`;
    html += `</div>`;

    html += `</div>`;

    // ============================================
    // FASE 1: TABELA E MONTAGEM
    // ============================================
    html += `<div style="display: flex; flex-direction: column; align-items: center; width: 100%; gap: 15px; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 20px 15px; margin-top: 5px;">`;
    
    html += `<div style="display: flex; align-items: center; justify-content: center; gap: 20px; width: 100%;">`;
    
    // COLUNA 1
    html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; min-width: 140px;">`;
    if (s.phase === 1) html += getBox('title1', s.title1, null, '120px');
    else html += `<div style="font-size: 16px; font-weight: 700; color: #1F2937; border-bottom: 2px solid #D1D5DB; padding-bottom: 4px; width: 100%; text-align: center;">${s.title1}</div>`;
    
    if (s.phase === 1) html += getBox('v1', s.v1, null, '80px');
    else html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${s.v1}</div>`;
    
    if (s.phase === 1) html += getBox('v3', s.v3, null, '80px');
    else html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${s.v3}</div>`;
    html += `</div>`;

    // OPERADOR VISUAL DO MEIO (SETAS CRUZADAS OU HORIZONTAIS)
    html += `<div style="display: flex; align-items: center; justify-content: center; width: 80px; height: 100px; margin-top: 30px;">`;
    let svgCol = s.relType === 'DP' ? '#4F46E5' : '#F59E0B';
    let svg = `<svg width="60" height="80" viewBox="0 0 60 80" style="overflow:visible;">`;
    
    if (s.relType === 'DP') {
        // Setas Cruzadas (Multiplicação em X)
        svg += `<line x1="5" y1="10" x2="55" y2="70" stroke="${svgCol}" stroke-width="2.5" stroke-linecap="round"/>`;
        svg += `<polygon points="55,70 51,62 47,66" fill="${svgCol}" transform="rotate(0, 55, 70)"/>`;
        
        svg += `<line x1="55" y1="10" x2="5" y2="70" stroke="${svgCol}" stroke-width="2.5" stroke-linecap="round"/>`;
        svg += `<polygon points="5,70 13,66 9,62" fill="${svgCol}" transform="rotate(0, 5, 70)"/>`;
    } else {
        // Setas Horizontais (Multiplicação Direta)
        svg += `<line x1="0" y1="15" x2="60" y2="15" stroke="${svgCol}" stroke-width="2.5" stroke-linecap="round"/>`;
        svg += `<polygon points="60,15 52,11 52,19" fill="${svgCol}"/>`;
        
        svg += `<line x1="0" y1="65" x2="60" y2="65" stroke="${svgCol}" stroke-width="2.5" stroke-linecap="round"/>`;
        svg += `<polygon points="60,65 52,61 52,69" fill="${svgCol}"/>`;
    }
    svg += `</svg>`;
    html += svg;
    html += `</div>`;

    // COLUNA 2
    html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; min-width: 140px;">`;
    if (s.phase === 1) html += getBox('title2', s.title2, null, '120px');
    else html += `<div style="font-size: 16px; font-weight: 700; color: #1F2937; border-bottom: 2px solid #D1D5DB; padding-bottom: 4px; width: 100%; text-align: center;">${s.title2}</div>`;
    
    if (s.phase === 1) html += getBox('v2', s.v2, null, '80px');
    else html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">${s.v2}</div>`;
    
    html += `<div style="font-size: 26px; font-weight: 900; color: #EF4444; border-bottom: 2px solid transparent; min-height: 40px; display: flex; align-items: center;">${s.valX}</div>`;
    html += `</div>`;

    html += `</div>`;
    if (s.phase === 1) html += `<div style="font-size:11px; color:#6B7280; text-align: center; margin-top: 5px;">(Tab para alternar campos. Selecione se é DP ou IP no topo. Prima Enter para montar a equação)</div>`;
    html += `</div>`;

    // ============================================
    // FASE 2, 3 e 4: EQUAÇÃO E CÁLCULOS
    // ============================================
    if (s.phase >= 2) {
        let b2Border = s.phase === 5 ? '#10B981' : '#4F46E5';
        let b2Bg = s.phase === 5 ? 'rgba(16,185,129,0.02)' : 'rgba(79,70,229,0.02)';

        html += `<div style="display: flex; flex-direction: column; width: 100%; border: 2px solid ${b2Border}; background: ${b2Bg}; border-radius: 12px; padding: 20px; margin-top: 5px; gap: 15px; align-items: center;">`;
        
        let n1 = parseNum(s.v1), n2 = parseNum(s.v2), n3 = parseNum(s.v3);
        let expCoef = s.relType === 'DP' ? n1 : n3;
        let expF1 = s.relType === 'DP' ? n3 : n1;
        let expF2 = n2;
        let expTop = expF1 * expF2;
        expTop = Math.round(expTop * 100000) / 100000;
        let expBot = expCoef;

        let isCoefOk = s.eqCoef !== '' ? parseNum(s.eqCoef) === expCoef : null;
        let isF1Ok = s.eqF1 !== '' ? parseNum(s.eqF1) === expF1 : null;
        let isF2Ok = s.eqF2 !== '' ? parseNum(s.eqF2) === expF2 : null;
        let isFOk = (isF1Ok && isF2Ok) || (s.eqF1 !== '' && s.eqF2 !== '' && parseNum(s.eqF1) === expF2 && parseNum(s.eqF2) === expF1);
        if (s.phase > 2) { isCoefOk = true; isF1Ok = true; isF2Ok = true; isFOk = true; }

        let isTopOk = s.divTop !== '' ? Math.abs(parseNum(s.divTop) - expTop) < 0.0001 : null;
        let isBotOk = s.divBot !== '' ? parseNum(s.divBot) === expBot : null;
        if (s.phase > 3) { isTopOk = true; isBotOk = true; }

        // Linha 1: A Equação Mapeada
        html += `<div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: center;">`;
        if (s.phase === 2) {
            html += getBox('eqCoef', s.eqCoef, isCoefOk, '70px');
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.eqCoef}</div>`;
        }
        html += `<div style="font-size: 24px; font-weight: bold; color: var(--pencil-color);">&middot; <span style="color:#EF4444;">${s.valX}</span></div>`;
        html += `<div style="font-size: 24px; font-weight: bold; color: #4F46E5;"> = </div>`;
        
        if (s.phase === 2) {
            let colF = isFOk === null ? 'var(--pencil-color)' : (isFOk ? '#10B981' : '#EF4444');
            let borderF = (s.activePart === 'eqF1' || s.activePart === 'eqF2') ? '2px solid #4F46E5' : (isFOk === null ? '2px dashed #9CA3AF' : '2px solid ' + colF);
            html += `<div style="display:flex; align-items:center; gap:8px; padding: 4px 10px; border: ${borderF}; border-radius: 8px; background: rgba(0,0,0,0.02);">`;
            html += getBox('eqF1', s.eqF1, null, '60px', 'border:none; box-shadow:none; border-bottom: 2px solid #9CA3AF;');
            html += `<div style="font-size: 22px; font-weight: bold; color: var(--pencil-color);">&times;</div>`;
            html += getBox('eqF2', s.eqF2, null, '60px', 'border:none; box-shadow:none; border-bottom: 2px solid #9CA3AF;');
            html += `</div>`;
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color);">${s.eqF1} &times; ${s.eqF2}</div>`;
        }
        html += `</div>`;

        // Linha 2: Isolar o X
        if (s.phase >= 3) {
            html += `<div style="display: flex; align-items: center; gap: 15px; margin-top: 10px;">`;
            html += `<div style="font-size: 28px; font-weight: 900; color: #EF4444;">${s.valX} = </div>`;
            
            html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
            if (s.phase === 3) {
                html += getBox('divTop', s.divTop, isTopOk, '90px');
                html += `<div style="width: 100%; height: 3px; background: var(--pencil-color); margin: 6px 0; border-radius: 2px;"></div>`;
                html += getBox('divBot', s.divBot, isBotOk, '70px');
            } else {
                let divCol = s.phase === 5 ? '#10B981' : 'var(--pencil-color)';
                html += `<div style="font-size: 26px; font-weight: bold; color: ${divCol}; padding: 0 8px;">${s.divTop}</div>`;
                html += `<div style="width: 100%; height: 3px; background: ${divCol}; margin: 2px 0; border-radius: 2px;"></div>`;
                html += `<div style="font-size: 26px; font-weight: bold; color: ${divCol}; padding: 0 8px;">${s.divBot}</div>`;
            }
            html += `</div>`;
            
            // Linha 3: Resultado Final
            if (s.phase >= 4) {
                let expFinal = Math.round((expTop / expBot) * 1000) / 1000;
                let isFinalOk = s.finalAns !== '' ? Math.abs(parseNum(s.finalAns) - expFinal) < 0.0001 : null;
                if (s.phase === 5) isFinalOk = true;

                html += `<div style="font-size: 26px; font-weight: bold; color: #4F46E5;"> = </div>`;
                if (s.phase === 4) {
                    html += getBox('finalAns', s.finalAns, isFinalOk, '90px');
                } else {
                    html += `<div style="font-size: 32px; font-weight: 900; color: #10B981; background: #D1FAE5; padding: 6px 20px; border-radius: 8px; border: 2px solid #10B981; box-shadow: 0 4px 6px rgba(16,185,129,0.2);">${s.finalAns}</div>`;
                }
            }
            
            html += `</div>`;
        }

        if (s.phase === 2) {
            html += `<div style="font-size:12px; color:#6B7280; text-align: center; margin-top: 10px;">(Siga a indicação das setas na tabela para mapear a equação. Prima Enter para validar)</div>`;
        } else if (s.phase === 3) {
            html += `<div style="font-size:12px; color:#6B7280; text-align: center; margin-top: 10px;">(Isole o 'x'. Calcule a multiplicação no numerador e mova o número que multiplicava com o x para o denominador)</div>`;
        } else if (s.phase === 4) {
            html += `<div style="font-size:12px; color:#6B7280; text-align: center; margin-top: 10px;">(Efetue a divisão e prima Enter para carimbar o resultado final)</div>`;
        } else if (s.phase === 5) {
            html += `<div style="font-size:13px; font-weight:bold; color:#10B981; text-align: center; margin-top: 10px;">Regra de Três Simples resolvida e carimbada com sucesso!</div>`;
        }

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
// REGRA DE TRÊS COMPOSTA (8º ANO)
// =========================================
window.clickRegra3Comp8AnoPart = function(part, event) {
    if (activeCalcState && activeCalcState.operator === 'regra3-comp-8ano') {
        if (event) event.stopPropagation();
        activeCalcState.activePart = part;
        if (activeCalcState.el) activeCalcState.el.focus();
        if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
    }
};

window.toggleRegra3Comp8AnoRel = function(colIdx, type, event) {
    if (activeCalcState && activeCalcState.operator === 'regra3-comp-8ano' && activeCalcState.phase === 2) {
        if (event) event.stopPropagation();
        // Não altera a relação da coluna do X
        if (colIdx !== activeCalcState.xColIdx) {
            activeCalcState.cols[colIdx].rel = type;
            if (activeCalcState.el) activeCalcState.el.focus();
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
    }
};

window.addRegra3Comp8AnoCol = function(event) {
    if (activeCalcState && activeCalcState.operator === 'regra3-comp-8ano' && activeCalcState.phase === 1) {
        if (event) event.stopPropagation();
        if (activeCalcState.cols.length < 5) {
            activeCalcState.cols.push({ title: '', v1: '', v2: '', rel: 'DP' });
            if (activeCalcState.el) activeCalcState.el.focus();
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
    }
};

window.removeRegra3Comp8AnoCol = function(event) {
    if (activeCalcState && activeCalcState.operator === 'regra3-comp-8ano' && activeCalcState.phase === 1) {
        if (event) event.stopPropagation();
        if (activeCalcState.cols.length > 3) {
            activeCalcState.cols.pop();
            // Evita que o activePart fique apontando para uma coluna que não existe
            activeCalcState.activePart = 'col-0-title';
            if (activeCalcState.el) activeCalcState.el.focus();
            if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
        }
    }
};

function handleRegra3Comp8AnoKeydown(e) {
    const s = activeCalcState;
    const parseNum = (str) => parseFloat(str.replace(',', '.'));

    if (e.key === 'Enter') {
        e.preventDefault();
        
        if (s.phase === 1) {
            // Valida se há exatamente um "x" e se o resto são números
            let xCount = 0;
            let xCol = -1;
            let xRow = -1; // 1 para v1, 2 para v2
            let allValid = true;

            s.cols.forEach((col, idx) => {
                ['v1', 'v2'].forEach((r, rIdx) => {
                    let val = col[r].trim().toLowerCase();
                    if (val === 'x') {
                        xCount++;
                        xCol = idx;
                        xRow = rIdx + 1;
                    } else if (val === '' || isNaN(parseNum(val))) {
                        allValid = false;
                    }
                });
            });

            if (xCount === 1 && allValid) {
                s.xColIdx = xCol;
                s.xRowIdx = xRow;
                s.phase = 2; // Passa para a fase de decidir DP/IP
                s.activePart = ''; // Tira o foco
            }
        } 
        else if (s.phase === 2) {
            // Simplesmente avança depois do aluno ajustar as setas
            s.phase = 3;
            s.activePart = 'eqRightTop';
        }
        else if (s.phase === 3) {
            // Calcula o produto esperado do numerador e denominador do lado direito
            let expTop = 1;
            let expBot = 1;

            s.cols.forEach((col, idx) => {
                if (idx !== s.xColIdx) {
                    let topVal = parseNum(col.v1);
                    let botVal = parseNum(col.v2);
                    
                    if (col.rel === 'IP') {
                        // Inverte a fração para IP
                        expTop *= botVal;
                        expBot *= topVal;
                    } else {
                        // Mantém para DP
                        expTop *= topVal;
                        expBot *= botVal;
                    }
                }
            });

            expTop = Math.round(expTop * 10000) / 10000;
            expBot = Math.round(expBot * 10000) / 10000;

            let isTopOk = s.eqRightTop !== '' && Math.abs(parseNum(s.eqRightTop) - expTop) < 0.0001;
            let isBotOk = s.eqRightBot !== '' && Math.abs(parseNum(s.eqRightBot) - expBot) < 0.0001;

            if (isTopOk && isBotOk) {
                s.phase = 4;
                s.activePart = 'finalAns';
            }
        }
        else if (s.phase === 4) {
            // O aluno calcula o X isolado
            let expRightTop = parseNum(s.eqRightTop);
            let expRightBot = parseNum(s.eqRightBot);
            
            let xCol = s.cols[s.xColIdx];
            let expFinal = 0;

            if (s.xRowIdx === 1) {
                // x / v2 = rightTop / rightBot => x = (v2 * rightTop) / rightBot
                let v2 = parseNum(xCol.v2);
                expFinal = (v2 * expRightTop) / expRightBot;
            } else {
                // v1 / x = rightTop / rightBot => x = (v1 * rightBot) / rightTop
                let v1 = parseNum(xCol.v1);
                expFinal = (v1 * expRightBot) / expRightTop;
            }

            expFinal = Math.round(expFinal * 1000) / 1000;
            let isFinalOk = s.finalAns !== '' && Math.abs(parseNum(s.finalAns) - expFinal) < 0.0001;
            
            if (isFinalOk) {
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
            s.cols.forEach((_, i) => {
                fields.push(`col-${i}-title`, `col-${i}-v1`, `col-${i}-v2`);
            });
        } else if (s.phase === 3) {
            fields = ['eqRightTop', 'eqRightBot'];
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

    if (s.activePart === '') return;
    
    let parts = s.activePart.split('-');
    let isColField = parts[0] === 'col';
    
    let val = '';
    if (isColField) {
        val = s.cols[parseInt(parts[1], 10)][parts[2]] || '';
    } else {
        val = s[s.activePart] || '';
    }

    if (isColField && parts[2] === 'title') {
        // Títulos
        if (e.key.length === 1 && /[a-zA-Z0-9\u00C0-\u017F .,\-%]/.test(e.key)) {
            e.preventDefault();
            if (val.length < 15) val += e.key;
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); val = val.slice(0, -1);
        }
    } else {
        // Valores (permite 'x' nos v1 e v2 da fase 1)
        if (s.phase === 1 && isColField && (e.key === 'x' || e.key === 'X')) {
            e.preventDefault();
            if (val === '') val = 'x';
        } else if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            if (val.length < 8 && val !== 'x') val += e.key;
        } else if ((e.key === ',' || e.key === '.') && !val.includes(',')) {
            e.preventDefault();
            if (val === '') val = '0,';
            else if (val !== 'x') val += ',';
        } else if (e.key === '-' && val === '') {
            e.preventDefault(); val = '-';
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault(); val = val.slice(0, -1);
        }
    }

    if (isColField) {
        s.cols[parseInt(parts[1], 10)][parts[2]] = val;
    } else {
        s[s.activePart] = val;
    }
    
    if (typeof updateCalcOverlay === 'function') updateCalcOverlay();
}

function renderRegra3Comp8AnoOverlay() {
    const s = activeCalcState;
    const parseNum = (str) => parseFloat(str.replace(',', '.'));
    let html = `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; font-family: 'Poppins', sans-serif; padding: 20px; outline: none; width: auto; max-width: 95vw; background: #FFFFFF; border-radius: 16px;">`;

    const getBox = (part, val, isCorrect = null, minW = '60px', css = '') => {
        let active = s.activePart === part;
        let col = isCorrect === null ? 'var(--pencil-color)' : (isCorrect ? '#10B981' : '#EF4444');
        let border = active ? '2px solid #4F46E5' : (isCorrect === null ? '2px dashed #9CA3AF' : '2px solid transparent');
        let bg = active ? 'rgba(79, 70, 229, 0.1)' : 'white';
        if (s.phase === 5) border = '2px solid transparent'; 

        if (part.includes('title')) {
            border = active ? '2px solid #4F46E5' : '2px solid transparent';
            bg = active ? 'rgba(79, 70, 229, 0.1)' : 'transparent';
            col = '#1F2937';
            css += ' border-bottom: 2px solid ' + (active ? '#4F46E5' : '#D1D5DB') + '; font-size: 16px; font-weight: 700; border-radius: 4px; padding: 2px 8px; text-align: center;';
        }

        let isX = val.toLowerCase() === 'x';
        if (isX) col = '#EF4444';

        return `<div onclick="clickRegra3Comp8AnoPart('${part}', event)" style="display: inline-flex; justify-content: center; align-items: center; min-width: ${minW}; min-height: 38px; padding: 0 8px; border: ${border}; background: ${bg}; font-size: 24px; font-weight: bold; color: ${col}; cursor: pointer; transition: all 0.2s; border-radius: 6px; ${css}">
            ${val === '' ? (part.includes('title') ? '<span style="color:#9CA3AF; font-size:12px;">Grandeza</span>' : '&nbsp;') : val}
        </div>`;
    };

    html += `<div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom: 2px solid #F3F4F6; padding-bottom: 10px;">`;
    html += `<div style="display:flex; align-items:center; gap:8px;">`;
    html += `<div style="font-size: 22px; font-weight: 800; color: #1F2937;">Regra de Três Composta</div>`;
    html += `</div>`;
    
    if (s.phase === 1) {
        html += `<div style="display: flex; gap: 8px;">`;
        if (s.cols.length > 3) html += `<button onclick="removeRegra3Comp8AnoCol(event)" style="padding: 4px 10px; border-radius: 6px; border: 1px solid #EF4444; background: #FEF2F2; color: #EF4444; font-weight: bold; font-size: 13px; cursor: pointer;"><i class="fas fa-minus"></i> Col</button>`;
        if (s.cols.length < 5) html += `<button onclick="addRegra3Comp8AnoCol(event)" style="padding: 4px 10px; border-radius: 6px; border: 1px solid #10B981; background: #ECFDF5; color: #10B981; font-weight: bold; font-size: 13px; cursor: pointer;"><i class="fas fa-plus"></i> Col</button>`;
        html += `</div>`;
    }
    html += `</div>`;

    // ============================================
    // FASE 1 e 2: TABELA DE GRANDEZAS
    // ============================================
    html += `<div style="display: flex; align-items: flex-start; justify-content: center; gap: 20px; width: 100%; background: #F9FAFB; border: 2px solid #E5E7EB; border-radius: 12px; padding: 20px 15px; margin-top: 5px; flex-wrap: wrap;">`;
    
    // Labels das Linhas (Momento 1 e Momento 2)
    html += `<div style="display: flex; flex-direction: column; gap: 15px; margin-top: ${s.phase >= 2 ? '65px' : '45px'};">`;
    html += `<div style="font-size: 14px; font-weight: 600; color: #9CA3AF; height: 38px; display: flex; align-items: center;">L1:</div>`;
    html += `<div style="font-size: 14px; font-weight: 600; color: #9CA3AF; height: 38px; display: flex; align-items: center;">L2:</div>`;
    html += `</div>`;

    s.cols.forEach((col, i) => {
        let isXCol = i === s.xColIdx;
        
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 15px; min-width: 120px; background: ${isXCol && s.phase >= 2 ? 'rgba(239,68,68,0.05)' : 'transparent'}; padding: ${s.phase >= 2 ? '10px' : '0'}; border-radius: 8px; border: 1px solid ${isXCol && s.phase >= 2 ? '#FCA5A5' : 'transparent'};">`;
        
        // FASE 2: TOOGLES DP / IP
        if (s.phase >= 2) {
            if (isXCol) {
                html += `<div style="padding: 4px 10px; border-radius: 6px; border: 2px dashed #EF4444; background: #FEE2E2; color: #EF4444; font-weight: 700; font-size: 12px;">Referência (x)</div>`;
            } else {
                let actDP = col.rel === 'DP';
                let actIP = col.rel === 'IP';
                html += `<div style="display: flex; gap: 4px;">`;
                html += `<div onclick="${s.phase === 2 ? `toggleRegra3Comp8AnoRel(${i}, 'DP', event)` : ''}" style="padding: 4px 8px; border-radius: 6px; border: 1px solid ${actDP ? '#4F46E5' : '#D1D5DB'}; background: ${actDP ? '#4F46E5' : 'white'}; color: ${actDP ? 'white' : '#6B7280'}; font-weight: 700; font-size: 11px; cursor: ${s.phase === 2 ? 'pointer' : 'default'}; transition: all 0.2s;" title="Diretamente Proporcional">DP</div>`;
                html += `<div onclick="${s.phase === 2 ? `toggleRegra3Comp8AnoRel(${i}, 'IP', event)` : ''}" style="padding: 4px 8px; border-radius: 6px; border: 1px solid ${actIP ? '#F59E0B' : '#D1D5DB'}; background: ${actIP ? '#F59E0B' : 'white'}; color: ${actIP ? 'white' : '#6B7280'}; font-weight: 700; font-size: 11px; cursor: ${s.phase === 2 ? 'pointer' : 'default'}; transition: all 0.2s;" title="Inversamente Proporcional">IP</div>`;
                html += `</div>`;
            }
        }

        // Título e Valores
        if (s.phase === 1) {
            html += getBox(`col-${i}-title`, col.title, null, '110px');
            html += getBox(`col-${i}-v1`, col.v1, null, '80px');
            html += getBox(`col-${i}-v2`, col.v2, null, '80px');
        } else {
            let colV1 = col.v1.toLowerCase() === 'x' ? '#EF4444' : 'var(--pencil-color)';
            let colV2 = col.v2.toLowerCase() === 'x' ? '#EF4444' : 'var(--pencil-color)';
            html += `<div style="font-size: 16px; font-weight: 700; color: #1F2937; border-bottom: 2px solid #D1D5DB; padding-bottom: 4px; width: 100%; text-align: center;">${col.title}</div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: ${colV1};">${col.v1}</div>`;
            html += `<div style="font-size: 24px; font-weight: bold; color: ${colV2};">${col.v2}</div>`;
        }
        
        html += `</div>`;
    });
    
    html += `</div>`;

    if (s.phase === 1) {
        html += `<div style="font-size:12px; color:#6B7280; text-align: center; margin-top: 5px;">(Preencha as grandezas, garantindo que coloca exatamente um 'x' no valor desconhecido. Prima Enter)</div>`;
    } else if (s.phase === 2) {
        html += `<div style="font-size:12px; color:#4F46E5; font-weight:600; text-align: center; margin-top: 5px;">(Identifique a relação de cada grandeza com a coluna referência (DP ou IP) e prima Enter)</div>`;
    }

    // ============================================
    // FASE 3 E 4: EQUAÇÃO MATEMÁTICA
    // ============================================
    if (s.phase >= 3) {
        let b2Border = s.phase === 5 ? '#10B981' : '#4F46E5';
        let b2Bg = s.phase === 5 ? 'rgba(16,185,129,0.02)' : 'rgba(79,70,229,0.02)';

        html += `<div style="display: flex; flex-direction: column; width: 100%; border: 2px solid ${b2Border}; background: ${b2Bg}; border-radius: 12px; padding: 20px; margin-top: 5px; gap: 15px; align-items: center;">`;
        
        let xCol = s.cols[s.xColIdx];
        let xFracTop = xCol.v1;
        let xFracBot = xCol.v2;
        let isXTop = xFracTop.toLowerCase() === 'x';
        
        let expTop = 1;
        let expBot = 1;

        s.cols.forEach((col, idx) => {
            if (idx !== s.xColIdx) {
                let topVal = parseNum(col.v1);
                let botVal = parseNum(col.v2);
                if (col.rel === 'IP') { expTop *= botVal; expBot *= topVal; } 
                else { expTop *= topVal; expBot *= botVal; }
            }
        });

        expTop = Math.round(expTop * 10000) / 10000;
        expBot = Math.round(expBot * 10000) / 10000;

        let isTopOk = s.eqRightTop !== '' && Math.abs(parseNum(s.eqRightTop) - expTop) < 0.0001;
        let isBotOk = s.eqRightBot !== '' && Math.abs(parseNum(s.eqRightBot) - expBot) < 0.0001;
        if (s.phase > 3) { isTopOk = true; isBotOk = true; }

        html += `<div style="display: flex; align-items: center; justify-content: center; gap: 20px; width: 100%;">`;
        
        // Lado Esquerdo (Fração do X, sempre mantida)
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        html += `<div style="font-size: 26px; font-weight: bold; color: ${isXTop ? '#EF4444' : 'var(--pencil-color)'}; padding: 0 8px;">${xFracTop}</div>`;
        html += `<div style="width: 100%; height: 3px; background: var(--pencil-color); margin: 4px 0; border-radius: 2px;"></div>`;
        html += `<div style="font-size: 26px; font-weight: bold; color: ${!isXTop ? '#EF4444' : 'var(--pencil-color)'}; padding: 0 8px;">${xFracBot}</div>`;
        html += `</div>`;

        html += `<div style="font-size: 26px; font-weight: bold; color: #4F46E5;"> = </div>`;
        
        // Lado Direito (Multiplicação agrupada)
        html += `<div style="display: flex; flex-direction: column; align-items: center;">`;
        if (s.phase === 3) {
            html += getBox('eqRightTop', s.eqRightTop, isTopOk, '100px', 'Multiplique Numeradores');
            html += `<div style="width: 100%; height: 3px; background: var(--pencil-color); margin: 6px 0; border-radius: 2px;"></div>`;
            html += getBox('eqRightBot', s.eqRightBot, isBotOk, '100px', 'Multiplique Denominadores');
        } else {
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 8px;">${s.eqRightTop}</div>`;
            html += `<div style="width: 100%; height: 3px; background: var(--pencil-color); margin: 4px 0; border-radius: 2px;"></div>`;
            html += `<div style="font-size: 26px; font-weight: bold; color: var(--pencil-color); padding: 0 8px;">${s.eqRightBot}</div>`;
        }
        html += `</div>`;
        
        html += `</div>`;

        if (s.phase === 3) {
            html += `<div style="font-size:12px; color:#6B7280; text-align: center; margin-top: 10px;">(Atenção às colunas IP: multiplique invertendo. Calcule o Numerador e Denominador final e prima Enter)</div>`;
        }
        
        // Resultado Final
        if (s.phase >= 4) {
            let finalExp = 0;
            if (s.xRowIdx === 1) { // x no topo
                let botVal = parseNum(xFracBot);
                finalExp = (botVal * expTop) / expBot;
            } else { // x em baixo
                let topVal = parseNum(xFracTop);
                finalExp = (topVal * expBot) / expTop;
            }
            finalExp = Math.round(finalExp * 1000) / 1000;
            
            let isFinalOk = s.finalAns !== '' && Math.abs(parseNum(s.finalAns) - finalExp) < 0.0001;
            if (s.phase === 5) isFinalOk = true;

            html += `<div style="width: 80%; height: 2px; background-color: #E5E7EB; margin: 5px 0;"></div>`;
            html += `<div style="display: flex; align-items: center; justify-content: center; gap: 15px; width: 100%;">`;
            html += `<div style="font-size: 28px; font-weight: 900; color: #EF4444;">x = </div>`;
            
            if (s.phase === 4) {
                html += getBox('finalAns', s.finalAns, isFinalOk, '100px');
            } else {
                html += `<div style="font-size: 32px; font-weight: 900; color: #10B981; background: #D1FAE5; padding: 6px 24px; border-radius: 8px; border: 2px solid #10B981; box-shadow: 0 4px 6px rgba(16,185,129,0.2);">${s.finalAns}</div>`;
            }
            html += `</div>`;
            
            if (s.phase === 4) html += `<div style="font-size:12px; color:#6B7280; text-align: center; margin-top: 5px;">(Isole o 'x' e calcule o resultado final. Prima Enter para carimbar)</div>`;
            else if (s.phase === 5) html += `<div style="font-size:13px; font-weight:bold; color:#10B981; text-align: center; margin-top: 5px;">Regra de Três Composta resolvida e carimbada com sucesso!</div>`;
        }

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
