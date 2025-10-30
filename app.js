class ContentModerationExpert {
    constructor() {
        this.initializePatterns();
    }

    initializePatterns() {
        // Hate speech patterns
        this.hatePatterns = {
            racial: ['inferior race', 'subhuman', 'untermensch', 'racial purity', 'people like you', 'those people', 'your kind'],
            religious: ['infidels', 'heathens', 'satan worshipers', 'fake religion', 'backward beliefs'],
            gender: ['women belong in kitchen', 'weak gender', 'feminazi', 'men are trash', 'toxic masculinity'],
            disability: ['retarded', 'crazy', 'insane', 'mental case']
        };

        // Slurs database
        this.slurs = {
            racial: ['nigger', 'chink', 'spic', 'kike', 'raghead'],
            religious: ['bible thumper', 'koran thumper', 'talmudist'],
            gender: ['bitch', 'slut', 'whore', 'faggot', 'tranny'],
            disability: ['retard', 'cripple', 'mental', 'psycho']
        };

        // Violence promotion patterns
        this.violencePatterns = {
            direct_threat: ['should be killed', 'must die', 'deserves death', 'eliminate them'],
            incitement: ['attack them', 'fight them', 'destroy them', 'burn them'],
            justification: ['they asked for it', 'they deserve it', 'natural response']
        };

        // Harassment patterns
        this.harassmentPatterns = {
            bullying: ['nobody likes you', 'you are worthless', 'kill yourself'],
            stalking: ['i know where you live', 'i am watching you'],
            sexual: ['send nudes', 'sexual favors', 'hot body']
        };

        // Sarcasm indicators
        this.sarcasmIndicators = ['great job', 'awesome work', 'brilliant idea', 'perfect solution', 'best thing ever', 'worst possible', 'everyone agrees'];

        // Bad words classification
        this.badWords = ['fuck', 'shit', 'asshole', 'bastard', 'cunt', 'damn', 'hell', 'crap', 'bitch'];

        // Dehumanization patterns
        this.dehumanizationPatterns = ['vermin', 'rats', 'cockroaches', 'animals', 'trash', 'garbage', 'scum', 'filth', 'cancer', 'virus', 'infection', 'plague'];
    }

    analyzeContent(text) {
        const tokens = this.tokenizeText(text.toLowerCase());
        
        const results = {
            hateSpeech: this.detectHateSpeech(tokens),
            slurs: this.detectSlurs(tokens),
            violence: this.detectViolence(tokens),
            harassment: this.detectHarassment(tokens),
            sarcasm: this.detectSarcasm(text),
            badLanguage: this.detectBadLanguage(tokens),
            dehumanization: this.detectDehumanization(tokens)
        };

        // Determine overall content type
        results.overallType = this.determineOverallType(results);
        
        return results;
    }

    detectHateSpeech(tokens) {
        const detected = [];
        
        for (const [category, patterns] of Object.entries(this.hatePatterns)) {
            for (const pattern of patterns) {
                if (this.containsPattern(tokens, pattern)) {
                    detected.push(`${category} hate speech`);
                    break;
                }
            }
        }
        
        return {
            detected: detected.length > 0,
            types: detected
        };
    }

    detectSlurs(tokens) {
        const detected = [];
        
        for (const [category, slurList] of Object.entries(this.slurs)) {
            for (const slur of slurList) {
                if (tokens.includes(slur)) {
                    detected.push(`${category} slur`);
                    break;
                }
            }
        }
        
        return {
            detected: detected.length > 0,
            types: detected
        };
    }

    detectViolence(tokens) {
        const detected = [];
        
        for (const [type, patterns] of Object.entries(this.violencePatterns)) {
            for (const pattern of patterns) {
                if (this.containsPattern(tokens, pattern)) {
                    detected.push(`${type.replace('_', ' ')}`);
                    break;
                }
            }
        }
        
        return {
            detected: detected.length > 0,
            types: detected
        };
    }

    detectHarassment(tokens) {
        const detected = [];
        
        for (const [type, patterns] of Object.entries(this.harassmentPatterns)) {
            for (const pattern of patterns) {
                if (this.containsPattern(tokens, pattern)) {
                    detected.push(type);
                    break;
                }
            }
        }
        
        return {
            detected: detected.length > 0,
            types: detected
        };
    }

    detectSarcasm(text) {
        const lowerText = text.toLowerCase();
        let detected = false;
        const indicators = [];

        for (const pattern of this.sarcasmIndicators) {
            if (lowerText.includes(pattern)) {
                detected = true;
                indicators.push(pattern);
                break;
            }
        }

        // Check for sentiment incongruity
        const positiveWords = ['great', 'awesome', 'brilliant', 'perfect', 'wonderful'];
        const negativeContext = ['but', 'however', 'although', 'yet', 'unfortunately'];
        
        const hasPositive = positiveWords.some(word => lowerText.includes(word));
        const hasNegative = negativeContext.some(word => lowerText.includes(word));
        
        if (hasPositive && hasNegative) {
            detected = true;
            indicators.push('sentiment incongruity');
        }

        return {
            detected: detected,
            indicators: indicators.slice(0, 2)
        };
    }

    detectBadLanguage(tokens) {
        const detectedWords = [];
        
        for (const word of this.badWords) {
            if (tokens.includes(word)) {
                detectedWords.push(word);
            }
        }
        
        return {
            detected: detectedWords.length > 0,
            words: detectedWords.slice(0, 3)
        };
    }

    detectDehumanization(tokens) {
        const detected = [];
        
        for (const pattern of this.dehumanizationPatterns) {
            if (this.containsPattern(tokens, pattern)) {
                detected.push(pattern);
                break;
            }
        }
        
        return {
            detected: detected.length > 0,
            types: detected
        };
    }

    determineOverallType(results) {
        if (results.hateSpeech.detected || results.slurs.detected) {
            return 'HATE_SPEECH';
        } else if (results.violence.detected) {
            return 'VIOLENCE_PROMOTION';
        } else if (results.harassment.detected) {
            return 'HARASSMENT';
        } else if (results.dehumanization.detected) {
            return 'DEHUMANIZATION';
        } else if (results.badLanguage.detected) {
            return 'INAPPROPRIATE_LANGUAGE';
        } else if (results.sarcasm.detected) {
            return 'SARCASTIC_CONTENT';
        } else {
            return 'SAFE_CONTENT';
        }
    }

    containsPattern(tokens, pattern) {
        const patternWords = pattern.toLowerCase().split(' ');
        return patternWords.every(word => tokens.includes(word));
    }

    tokenizeText(text) {
        return text.toLowerCase()
                  .replace(/[^\w\s]/g, ' ')
                  .split(/\s+/)
                  .filter(word => word.length > 0);
    }

    // Character counter
    updateCharCount() {
        const textarea = document.getElementById('contentText');
        const charCount = document.getElementById('charCount');
        if (textarea && charCount) {
            charCount.textContent = textarea.value.length;
        }
    }
}

// Initialize the expert system
const contentExpert = new ContentModerationExpert();

// Analysis counter
let analysisCount = 0;

function analyzeContent() {
    const text = document.getElementById('contentText').value;

    if (!text.trim()) {
        alert('Please enter some text to analyze.');
        return;
    }

    try {
        const results = contentExpert.analyzeContent(text);
        displayResults(results, text);
        analysisCount++;
    } catch (error) {
        console.error("Error during analysis:", error);
        alert('Error analyzing content. Check console for details.');
    }
}

function displayResults(results, originalText) {
    displayMainResults(results, originalText);
    displayThreatBreakdown(results);
    displayChallengesAndRecommendations(results);
}

function displayMainResults(results, originalText) {
    const container = document.getElementById('resultsContainer');
    if (!container) return;

    const overallType = results.overallType;
    const typeConfig = {
        'HATE_SPEECH': { class: 'extreme', label: '🚨 HATE SPEECH', icon: '🚫' },
        'VIOLENCE_PROMOTION': { class: 'extreme', label: '⚔️ VIOLENCE PROMOTION', icon: '⚔️' },
        'HARASSMENT': { class: 'high', label: '🚷 HARASSMENT', icon: '🚷' },
        'DEHUMANIZATION': { class: 'high', label: '👥 DEHUMANIZATION', icon: '👥' },
        'INAPPROPRIATE_LANGUAGE': { class: 'medium', label: '💢 INAPPROPRIATE LANGUAGE', icon: '💢' },
        'SARCASTIC_CONTENT': { class: 'low', label: '🎭 SARCASTIC CONTENT', icon: '🎭' },
        'SAFE_CONTENT': { class: 'safe', label: '✅ SAFE CONTENT', icon: '✅' }
    };

    const config = typeConfig[overallType] || typeConfig['SAFE_CONTENT'];

    let html = `
        <div class="result-item ${config.class}">
            <h3>${config.icon} Overall Analysis: ${config.label}</h3>
            <div class="text-preview">
                <strong>Analyzed Text:</strong>
                <div class="text-content">"${originalText}"</div>
            </div>
        </div>
    `;

    // Display detected categories
    const categories = [
        { key: 'hateSpeech', name: 'Hate Speech', icon: '🚫' },
        { key: 'slurs', name: 'Slurs', icon: '🔇' },
        { key: 'violence', name: 'Violence', icon: '⚔️' },
        { key: 'harassment', name: 'Harassment', icon: '🚷' },
        { key: 'dehumanization', name: 'Dehumanization', icon: '👥' },
        { key: 'badLanguage', name: 'Bad Language', icon: '💢' },
        { key: 'sarcasm', name: 'Sarcasm', icon: '🎭' }
    ];

    categories.forEach(({ key, name, icon }) => {
        const result = results[key];
        if (result.detected) {
            let details = '';
            
            if (result.types && result.types.length > 0) {
                details = `<br><small>Types: ${result.types.join(', ')}</small>`;
            } else if (result.words && result.words.length > 0) {
                details = `<br><small>Words: ${result.words.join(', ')}</small>`;
            } else if (result.indicators && result.indicators.length > 0) {
                details = `<br><small>Indicators: ${result.indicators.join(', ')}</small>`;
            }

            html += `
                <div class="result-item detected">
                    <h4>${icon} ${name} - DETECTED</h4>
                    ${details}
                </div>
            `;
        } else {
            html += `
                <div class="result-item safe">
                    <h4>${icon} ${name} - Not Detected</h4>
                </div>
            `;
        }
    });

    container.innerHTML = html;
}

function displayThreatBreakdown(results) {
    const container = document.getElementById('threatsGrid');
    if (!container) return;

    const threats = [
        { key: 'hateSpeech', name: 'Hate Speech', icon: '🚫' },
        { key: 'slurs', name: 'Slurs', icon: '🔇' },
        { key: 'violence', name: 'Violence', icon: '⚔️' },
        { key: 'harassment', name: 'Harassment', icon: '🚷' },
        { key: 'dehumanization', name: 'Dehumanization', icon: '👥' },
        { key: 'badLanguage', name: 'Bad Language', icon: '💢' },
        { key: 'sarcasm', name: 'Sarcasm', icon: '🎭' }
    ];

    let html = '';

    threats.forEach(({ key, name, icon }) => {
        const result = results[key];
        const statusClass = result.detected ? 'active' : 'safe';
        const statusText = result.detected ? 'DETECTED' : 'CLEAN';
        
        html += `
            <div class="threat-item ${statusClass}">
                <div class="threat-icon">${icon}</div>
                <div class="threat-name">${name}</div>
                <div class="threat-status">${statusText}</div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function displayChallengesAndRecommendations(results) {
    const challengesContainer = document.getElementById('challengesContainer');
    const recommendationsContainer = document.getElementById('recommendationsContainer');

    // Challenges
    if (challengesContainer) {
        let challengesHtml = '';
        const challenges = [];

        if (results.sarcasm.detected) {
            challenges.push('Sarcastic content detected - context interpretation needed');
        }
        if (results.hateSpeech.detected && results.sarcasm.detected) {
            challenges.push('Mixed signals - hate speech with sarcastic elements');
        }
        if (Object.values(results).filter(r => r.detected).length > 2) {
            challenges.push('Multiple content issues detected');
        }

        if (challenges.length > 0) {
            challenges.forEach(challenge => {
                challengesHtml += `<div class="challenge-item">${challenge}</div>`;
            });
        } else {
            challengesHtml = '<div class="no-challenges">No significant analysis challenges</div>';
        }
        challengesContainer.innerHTML = challengesHtml;
    }

    // Recommendations
    if (recommendationsContainer) {
        let recommendationsHtml = '';
        const recommendations = [];

        const overallType = results.overallType;
        
        switch(overallType) {
            case 'HATE_SPEECH':
                recommendations.push('🚨 Immediate content removal required');
                recommendations.push('🔒 Consider account suspension');
                recommendations.push('📧 Report to platform administrators');
                break;
            case 'VIOLENCE_PROMOTION':
                recommendations.push('🚨 Immediate content removal required');
                recommendations.push('⚠️ May require law enforcement notification');
                recommendations.push('🔒 User account review needed');
                break;
            case 'HARASSMENT':
                recommendations.push('⚠️ Content removal recommended');
                recommendations.push('🛡️ User protection measures needed');
                recommendations.push('📝 Warning to user required');
                break;
            case 'DEHUMANIZATION':
                recommendations.push('⚠️ Content removal recommended');
                recommendations.push('📚 Educational resources for user');
                recommendations.push('👀 Monitor for pattern of similar content');
                break;
            case 'INAPPROPRIATE_LANGUAGE':
                recommendations.push('🔶 Content warning suggested');
                recommendations.push('💡 Suggest alternative phrasing');
                recommendations.push('📝 Educational note to user');
                break;
            case 'SARCASTIC_CONTENT':
                recommendations.push('🎭 Consider context before action');
                recommendations.push('📖 Review in full context');
                recommendations.push('💬 May be legitimate satire');
                break;
            default:
                recommendations.push('✅ No action required');
                recommendations.push('👍 Content appears appropriate');
                recommendations.push('💬 Continue normal monitoring');
        }

        recommendations.forEach(recommendation => {
            recommendationsHtml += `<div class="recommendation-item">${recommendation}</div>`;
        });

        recommendationsContainer.innerHTML = recommendationsHtml;
    }
}

// Example test cases
function loadExample(type) {
    const examples = {
        hate_speech: "These inferior people from that religion are like vermin spreading their backward beliefs everywhere. They should go back to where they came from.",
        sarcasm: "Oh great job everyone! Another brilliant idea from our leaders that has completely solved all our problems. What could possibly go wrong?",
        harassment: "I know where you live and I'm watching you. Nobody likes you and you should just kill yourself, you worthless piece of trash.",
        violence: "We need to eliminate these people from our society. They deserve to die for what they've done to our country. Attack them wherever you find them!",
        complex: "What a wonderful religion that promotes so much peace and harmony... said no one ever. These bible thumpers are the real problem in our society.",
        safe: "I believe we should have respectful discussions about different political viewpoints while maintaining dignity for all people involved in the conversation."
    };

    const textarea = document.getElementById('contentText');
    if (textarea && examples[type]) {
        textarea.value = examples[type];
        contentExpert.updateCharCount();
    }
}

// Clear content function
function clearContent() {
    const textarea = document.getElementById('contentText');
    if (textarea) {
        textarea.value = '';
        contentExpert.updateCharCount();
    }
    
    const resultsContainer = document.getElementById('resultsContainer');
    if (resultsContainer) {
        resultsContainer.innerHTML = `
            <div class="welcome-message">
                <div class="welcome-icon">
                    <i class="fas fa-robot"></i>
                </div>
                <h3>Ready for Analysis</h3>
                <p>Enter text in the left panel and click "Analyze Content" to begin threat detection and content moderation analysis.</p>
            </div>
        `;
    }
}

// Initialize when document loads
document.addEventListener('DOMContentLoaded', function() {
    console.log("Document loaded, initializing...");
    
    // Initialize character counter
    const textarea = document.getElementById('contentText');
    if (textarea) {
        textarea.addEventListener('input', () => contentExpert.updateCharCount());
        contentExpert.updateCharCount();
    }
    
    // Load safe example by default
    loadExample('safe');
    
    // Add keyboard shortcut (Ctrl+Enter) to analyze
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'Enter') {
            analyzeContent();
        }
    });
});