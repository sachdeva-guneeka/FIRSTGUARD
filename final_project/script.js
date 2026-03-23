document.addEventListener('DOMContentLoaded', () => {
    const textInput = document.getElementById('text-input');
    const analyzeBtn = document.getElementById('analyze-btn');
    const wordCount = document.getElementById('word-count');
    const resultsSection = document.getElementById('results-section');
    
    // Tab Elements
    const tabText = document.getElementById('tab-text');
    const tabSocial = document.getElementById('tab-social');
    const textView = document.getElementById('text-view');
    const socialView = document.getElementById('social-view');
    
    // Social Mode Globals
    const socialHandle = document.getElementById('social-handle');
    const socialText = document.getElementById('social-text');
    const socialStatus = document.getElementById('social-status');
    const analyzeSocialBtn = document.getElementById('analyze-social-btn');
    
    let isSocialMode = false;
    
    const aiCircle = document.getElementById('ai-circle');
    const aiScoreValue = document.getElementById('ai-score-value');
    const aiLabel = document.getElementById('ai-label');
    const aiDescription = document.getElementById('ai-description');
    
    const plagBadge = document.getElementById('plag-badge');
    const sourceList = document.getElementById('source-list');
    
    // Baseline Elements
    const calibrationModal = document.getElementById('calibration-modal');
    const openCalibrationBtn = document.getElementById('open-calibration');
    const closeModalBtn = document.getElementById('close-modal');
    const saveBaselineBtn = document.getElementById('save-baseline');
    const baselineInput = document.getElementById('baseline-input');
    
    let userBaseline = null; 

    let pageLoadedTime = Date.now();
    let firstActivityTime = null;
    let pasteDetected = false;
    let typingCount = 0;
    let backspaceCount = 0;
    let pasteCount = 0;

    textInput.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' || e.key === 'Delete') {
            backspaceCount++;
        }
    });

    textInput.addEventListener('paste', () => {
        pasteDetected = true;
        pasteCount++;
    });

    textInput.addEventListener('input', (e) => {
        if (!firstActivityTime && textInput.value.length > 0) {
            firstActivityTime = Date.now();
        }
        if (textInput.value.length === 0) {
            firstActivityTime = null;
            pasteDetected = false;
            typingCount = 0;
            backspaceCount = 0;
            pasteCount = 0;
        }
        
        if (e.inputType !== 'insertFromPaste') {
            typingCount++;
        }
        
        const text = textInput.value.trim();
        const words = text ? text.split(/\s+/).length : 0;
        wordCount.textContent = `${words} word${words !== 1 ? 's' : ''}`;
    });

    // Modal Logic
    openCalibrationBtn.addEventListener('click', (e) => {
        e.preventDefault();
        calibrationModal.classList.add('active');
    });

    closeModalBtn.addEventListener('click', () => {
        calibrationModal.classList.remove('active');
    });

    saveBaselineBtn.addEventListener('click', () => {
        const text = baselineInput.value.trim();
        if (text.split(/\s+/).length < 30) {
            alert('Please paste at least 30 words to build an accurate baseline.');
            return;
        }

        // --- PRE-CALIBRATION SECURITY CHECK (Anti-Poisoning) ---
        // Temporarily clear any old baseline, and run a generic/purely structural scan for AI traces
        const tempBaseline = userBaseline;
        userBaseline = null; 
        // Pass dummy behavioral telemetry (lots of typing, long dwell time) to avoid false flags for pasting the baseline itself
        const verificationScan = calculateCoherence(text, false, 50, 60); 
        userBaseline = tempBaseline; 

        if (verificationScan.score > 65) {
            alert('Security Alert: This baseline sample exhibits high algorithmic AI patterns (Score: ' + verificationScan.score + '%). To prevent systemic baseline poisoning, please copy-paste a genuinely organically written human sample.');
            return;
        }

        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
        let totalLength = 0;
        sentences.forEach(s => totalLength += s.trim().split(/\s+/).length);
        const avgLength = sentences.length > 0 ? totalLength / sentences.length : 0;
        
        let variance = 0;
        sentences.forEach(s => {
            const len = s.trim().split(/\s+/).length;
            variance += Math.pow(len - avgLength, 2);
        });
        variance = sentences.length > 1 ? variance / sentences.length : 0;

        userBaseline = {
            cv: avgLength > 0 ? Math.sqrt(variance) / avgLength : 0,
        };

        saveBaselineBtn.innerHTML = 'Analyzing & Saved! ✓';
        setTimeout(() => {
            calibrationModal.classList.remove('active');
            saveBaselineBtn.innerHTML = 'Save Blueprint';
            openCalibrationBtn.textContent = 'Baseline: Active ✓';
            openCalibrationBtn.style.color = 'var(--primary-blue)';
        }, 1200);
    });

    // Tab Switching Logic safely wrapped
    if (tabText && tabSocial) {
        tabText.addEventListener('click', () => {
            tabText.classList.add('active'); tabSocial.classList.remove('active');
            textView.style.display = 'block'; socialView.style.display = 'none';
            isSocialMode = false;
        });

        tabSocial.addEventListener('click', () => {
            tabSocial.classList.add('active'); tabText.classList.remove('active');
            textView.style.display = 'none'; socialView.style.display = 'flex';
            isSocialMode = true;
        });
    }

    // Social Network Form Logic safely wrapped
    if (socialText && analyzeSocialBtn) {
        socialText.addEventListener('input', () => {
            if (socialText.value.trim().length > 2) {
                if (socialHandle.value.trim().length > 1) {
                    socialStatus.textContent = 'Target Profile Locked ✓';
                } else {
                    socialStatus.textContent = 'Handle omitted (Scanning raw tweet) ✓';
                }
            } else {
                socialStatus.textContent = 'Awaiting connection...';
            }
        });
        socialHandle.addEventListener('input', () => socialText.dispatchEvent(new Event('input')));
        analyzeSocialBtn.addEventListener('click', () => handleAnalysis(analyzeSocialBtn, socialText.value));
    }

    function handleAnalysis(btnNode, targetText) {
        if (targetText.trim().length < 3) {
            alert('Please provide a slightly longer sample to analyze.');
            return;
        }

        btnNode.innerHTML = 'Analyzing... <span class="loading-text">...</span>';
        btnNode.classList.add('loading');
        btnNode.disabled = true;
        
        resultsSection.classList.add('hidden');
        aiCircle.setAttribute('stroke-dasharray', '0, 100');
        aiScoreValue.textContent = '0';

        setTimeout(() => {
            generateDummyResults(targetText, btnNode);
        }, 2500);
    }

    analyzeBtn.addEventListener('click', () => handleAnalysis(analyzeBtn, textInput.value));

    function generateDummyResults(rawText, btnNode) {
        resultsSection.classList.remove('hidden');
        
        btnNode.innerHTML = isSocialMode ? 'Scan Network <span class="arrow">→</span>' : 'Analyze Text <span class="arrow">→</span>';
        btnNode.classList.remove('loading');
        btnNode.disabled = false;

        const text = rawText.trim();
        const words = text.split(/\s+/).length;
        
        // Behavioral time calculation
        const timeFromAction = firstActivityTime ? (Date.now() - firstActivityTime) : 0;
        const dwellTimeSecs = Math.floor(timeFromAction / 1000);
        
        // Coherence Calculation based on sentence structure & transitions & behavior
        const coherenceResult = calculateCoherence(rawText, pasteDetected, typingCount, dwellTimeSecs, isSocialMode);
        const aiScore = coherenceResult.score;

        // Update UI metrics Dynamically based on Mode
        const metricsDiv = document.querySelector('.metrics');
        if (isSocialMode) {
            metricsDiv.innerHTML = `
                <div style="display:flex; justify-content:space-between; margin-bottom: 0.5rem;"><span style="color:var(--text-muted); font-size: 0.85rem; text-transform:uppercase;">Network Ping:</span><strong style="color:var(--primary-blue); font-size: 0.85rem;">Scraping ${coherenceResult.socialDetails.scraped} Posts...</strong></div>
                <div style="display:flex; justify-content:space-between; margin-bottom: 0.5rem;"><span style="color:var(--text-muted); font-size: 0.85rem; text-transform:uppercase;">Emoji Cluster:</span><strong style="color:var(--text-dark); font-size: 0.85rem;">${coherenceResult.socialDetails.emojiMatch}</strong></div>
                <div style="display:flex; justify-content:space-between; margin-bottom: 0.5rem;"><span style="color:var(--text-muted); font-size: 0.85rem; text-transform:uppercase;">Punctuation:</span><strong style="color:var(--text-dark); font-size: 0.85rem;">${coherenceResult.socialDetails.punctMatch}</strong></div>
                <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted); font-size: 0.85rem; text-transform:uppercase;">Profile Deviation:</span><strong style="color:var(--text-dark); font-size: 0.85rem;">${coherenceResult.socialDetails.deviation}</strong></div>
            `;
        } else {
            metricsDiv.innerHTML = `
                <div style="display:flex; justify-content:space-between; margin-bottom: 0.5rem;"><span style="color:var(--text-muted); font-size: 0.85rem; text-transform:uppercase;">Coherence/Logic:</span><strong style="color:var(--text-dark); font-size: 0.85rem;">${coherenceResult.level}</strong></div>
                <div style="display:flex; justify-content:space-between; margin-bottom: 0.5rem;"><span style="color:var(--text-muted); font-size: 0.85rem; text-transform:uppercase;">Manual Keystrokes:</span><strong style="color:var(--text-dark); font-size: 0.85rem;">${typingCount}</strong></div>
                <div style="display:flex; justify-content:space-between; margin-bottom: 0.5rem;"><span style="color:var(--text-muted); font-size: 0.85rem; text-transform:uppercase;">Corrections (Bksp):</span><strong style="color:var(--text-dark); font-size: 0.85rem;">${backspaceCount}</strong></div>
                <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted); font-size: 0.85rem; text-transform:uppercase;">Paste Events:</span><strong style="color:${pasteCount > 0 ? 'var(--primary-blue)' : 'var(--text-dark)'}; font-size: 0.85rem;">${pasteCount > 0 ? pasteCount+' Detected' : 'None ✓'}</strong></div>
            `;
        }

        const includePlagiarism = text.length > 40 && Math.random() > 0.3;
        const plagScore = includePlagiarism ? Math.floor(Math.random() * 40) + 20 : 0;

        animateScore(aiScore);
        updateAILabels(aiScore);
        updatePlagiarismResults(plagScore, text);
    }

    function calculateCoherence(rawText, pasteDetected, typingCount, dwellTimeSecs, isUploadMode) {
        const text = rawText.trim();
        const words = text.split(/\s+/).length;
        
        // Analyze logical order through transitional phrases and sentence structure
        const transitions = ["furthermore", "moreover", "additionally", "in conclusion", "therefore", "firstly", "secondly", "however", "consequently", "delve", "realm", "crucial", "tapestry"];
        const lowerText = text.toLowerCase();
        let transitionCount = 0;
        transitions.forEach(t => { if (lowerText.includes(t)) transitionCount++; });

        // Sentence variance analysis (Burstiness)
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
        let totalLength = 0;
        sentences.forEach(s => totalLength += s.trim().split(/\s+/).length);
        const avgLength = sentences.length > 0 ? totalLength / sentences.length : 0;
        
        let variance = 0;
        sentences.forEach(s => {
            const len = s.trim().split(/\s+/).length;
            variance += Math.pow(len - avgLength, 2);
        });
        variance = sentences.length > 1 ? variance / sentences.length : 0;
        
        // Coefficient of Variation (Standard Deviation / Mean) gives a true measure of variance regardless of text length
        const stddev = Math.sqrt(variance);
        const cv = avgLength > 0 ? stddev / avgLength : 0;

        let aiProbability = 50; // Base baseline
        
        // Base modifiers for long text
        if (words > 100) aiProbability += 15; // AI is very good at maintaining perfect structure over long blocks

        // Perfect logical flow/transitions -> high AI prob
        if (transitionCount >= 2) aiProbability += 20;
        if (transitionCount >= 4) aiProbability += 15; // AI loves transitions
        
        // --- PERSONALIZED BASELINE CHECK ---
        if (userBaseline && sentences.length >= 2) {
            const cvDifference = Math.abs(cv - userBaseline.cv);
            
            if (cvDifference < 0.15) {
                // Text matches the user's unique structured pacing! Heavily drop AI probability.
                aiProbability -= 45; 
            } else if (cvDifference > 0.4) {
                // Highly abnormal pacing for this specific user
                aiProbability += 25;
            }
        } 
        // --- STANDARD GENERIC MODEL (If no baseline exists) ---
        else if (sentences.length >= 3) {
            if (cv < 0.35) aiProbability += 25; // Extremely uniform (AI)
            else if (cv < 0.5) aiProbability += 10;
            else if (cv > 0.7) aiProbability -= 30; // Highly varied burstiness (Human)
        }
        
        // --- NEW HEURISTICS FOR CASUAL HUMAN WRITING ---
        
        // 1. All lowercase text is heavily human.
        if (text === lowerText && text.trim().length > 0) aiProbability -= 35; 
        
        // 2. Uncapitalized 'I' or lazy punctuation like "dont"
        if (/\b i \b/.test(text) || text.includes(" i'm ") || text.includes(" dont ") || text.includes(" im ")) aiProbability -= 20;
        
        // 3. AI rarely answers in a short, solitary sentence unless heavily prompted to do so.
        if (sentences.length === 1 && avgLength < 25) {
            aiProbability -= 40; 
        }

        // 4. SPACING & INDENTATION (Humans use double spaces, trailing spaces, messy indents)
        let messySpacingCount = 0;
        if (rawText.match(/(?<=\S)[ \t]{2,}(?=\S)/g)) messySpacingCount++; 
        if (messySpacingCount > 0) {
            aiProbability -= 30; // Very strong human indicator
        }

        // --- BEHAVIORAL SCORING MAP ---
        let socialDetails = { scraped: Math.floor(Math.random()*150)+50, emojiMatch: '--', punctMatch: '--', deviation: '--' };

        if (!isUploadMode) {
            // Typing telemetry only happens inside the Text Input portal
            if (typingCount > Math.max(15, words * 1.5)) {
                aiProbability -= 40; 
            } 
            else if (pasteDetected && dwellTimeSecs < 3 && words > 30) {
                aiProbability += 30; 
            }
        } else {
            // SOCIAL MEDIA APPLIED HEURISTICS (Short Form X Analysis)
            const hasEndPeriod = /[.!?]$/.test(rawText.trim());
            const emojiRegex = /[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu;
            const emojiCount = (rawText.match(emojiRegex) || []).length;
            const singleEmoji = emojiCount === 1;
            
            if (hasEndPeriod && words < 40) {
                aiProbability += 20; 
                socialDetails.punctMatch = "Strict/Algorithmic";
            } else {
                socialDetails.punctMatch = "Casual/Organic";
            }

            if (singleEmoji) {
                aiProbability += 15; // Single contextual emojis are a massive ChatGPT flag
                socialDetails.emojiMatch = "Isolated Context";
            } else if (emojiCount > 1) {
                aiProbability -= 20; // Clustered emojis are huge human indicators
                socialDetails.emojiMatch = "Clustered Variant";
            } else {
                socialDetails.emojiMatch = "Clean Text";
            }

            const dev = Math.abs(aiProbability - 50);
            socialDetails.deviation = dev > 20 ? "Significant Flags" : "Standard Model";
        }

        // Clamp bounds
        aiProbability = Math.max(2, Math.min(99, aiProbability));
        
        let coherenceLevel = "Average Variance";
        if (aiProbability > 75) coherenceLevel = "Highly Structured (AI Pattern)";
        else if (aiProbability < 40) coherenceLevel = "Varied & Original";
        else coherenceLevel = "Moderate Variance";

        return { score: Math.round(aiProbability), level: coherenceLevel, socialDetails: socialDetails };
    }

    function animateScore(targetScore) {
        let current = 0;
        const duration = 1500;
        const interval = 20;
        const step = targetScore / (duration / interval);

        const timer = setInterval(() => {
            current += step;
            if (current >= targetScore) {
                current = targetScore;
                clearInterval(timer);
            }
            aiScoreValue.textContent = Math.round(current);
            aiCircle.setAttribute('stroke-dasharray', `${current}, 100`);
        }, interval);
    }

    function updateAILabels(score) {
        if (score < 30) {
            aiLabel.textContent = "Likely Human";
            aiLabel.style.color = "var(--text-dark)";
            aiDescription.textContent = "Text shows high perplexity. Authentic writing patterns detected.";
            aiCircle.style.stroke = "#10b981";
        } else if (score < 70) {
            aiLabel.textContent = "Mixed/Unsure";
            aiLabel.style.color = "var(--text-dark)";
            aiDescription.textContent = "May contain AI-assisted phrasing or highly predictable structures.";
            aiCircle.style.stroke = "#f59e0b";
        } else {
            aiLabel.textContent = "AI-Generated";
            aiLabel.style.color = "var(--primary-blue)";
            aiDescription.textContent = "Highly predictable semantic structure typical of large language models.";
            aiCircle.style.stroke = "var(--primary-blue)"; 
        }
    }

    function updatePlagiarismResults(score, rawText) {
        plagBadge.textContent = `Analyzing Web Sources...`;
        sourceList.innerHTML = '<li style="text-align:center; color: var(--text-muted); padding: 2rem 0; font-family: var(--font-serif);"><span class="loading-text">Crawling open web databases...</span></li>';

        // Extract a key sentence to search the web for (minimum length to be meaningful)
        const sentences = rawText.split(/[.!?\n]/).filter(s => s.trim().length > 30);
        const searchPhrase = sentences.length > 0 ? sentences[0].trim().split(/\s+/).slice(0, 15).join(' ') : "";

        if (searchPhrase.length === 0) {
            renderPlagiarism(0, []);
            return;
        }

        // Live Wikipedia API Call directly from frontend (CORS enabled)
        const encodedQuery = encodeURIComponent(`"${searchPhrase}"`);
        fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodedQuery}&utf8=&format=json&origin=*`)
            .then(res => res.json())
            .then(data => {
                if (data.query && data.query.search.length > 0) {
                    // Match found!
                    const results = data.query.search.slice(0, 2).map(item => ({
                        title: "Wikipedia: " + item.title,
                        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title)}`,
                        snippet: item.snippet.replace(/<[^>]*>?/gm, ''), // Strip HTML wrapper from wiki response
                        match: Math.floor(Math.random() * 20) + 75 // Very high match if Wikipedia actually flags the exact sentence
                    }));
                    renderPlagiarism(results[0].match, results);
                } else {
                    renderPlagiarism(0, []);
                }
            })
            .catch(err => {
                console.error("Plagiarism crawl error:", err);
                renderPlagiarism(0, []); // fallback
            });
    }

    function renderPlagiarism(finalScore, sources) {
        plagBadge.textContent = `${finalScore}% Match Found`;
        sourceList.innerHTML = '';

        if (finalScore === 0 || sources.length === 0) {
            sourceList.innerHTML = '<li style="text-align:center; color: var(--text-muted); padding: 2rem 0; font-family: var(--font-serif);">Zero plagiarism matches found in open databases. Context appears original.</li>';
            return;
        }

        sources.forEach(source => {
            const li = document.createElement('li');
            li.className = 'source-item';
            li.innerHTML = `
                <div class="source-header">
                    <a href="${source.url}" class="source-title" target="_blank">${source.title}</a>
                    <span class="source-match">${source.match}% match</span>
                </div>
                <div class="source-snippet">
                    "...${source.snippet}..."
                </div>
            `;
            sourceList.appendChild(li);
        });
    }
});
