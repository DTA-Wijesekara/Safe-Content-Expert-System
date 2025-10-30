% ========== CORE CONTENT CATEGORIES ==========

content_category(hate_speech).
content_category(sarcasm).
content_category(harassment).
content_category(violence_promotion).
content_category(bad_language).
content_category(safe_content).

% ========== PROTECTED GROUPS DATABASE ==========

protected_group(racial, ['black', 'white', 'asian', 'hispanic', 'indian', 'middle_eastern']).
protected_group(religious, ['christian', 'muslim', 'jewish', 'hindu', 'buddhist', 'atheist']).
protected_group(gender, ['women', 'men', 'transgender', 'non_binary', 'lgbtq']).
protected_group(disability, ['disabled', 'handicapped', 'autistic', 'blind', 'deaf']).
protected_group(nationality, ['immigrant', 'refugee', 'foreigner', 'alien']).

% ========== HATE SPEECH PATTERNS ==========

hate_pattern(racial, ['inferior race', 'subhuman', 'untermensch', 'racial purity'], high).
hate_pattern(racial, ['people like you', 'those people', 'your kind'], medium).
hate_pattern(religious, ['infidels', 'heathens', 'satan worshipers'], high).
hate_pattern(religious, ['fake religion', 'backward beliefs'], medium).
hate_pattern(gender, ['women belong in kitchen', 'weak gender', 'feminazi'], high).
hate_pattern(gender, ['men are trash', 'toxic masculinity'], medium).
hate_pattern(disability, ['retarded', 'crazy', 'insane', 'mental case'], high).

% ========== SLURS AND INSULTS DATABASE ==========

slur(racial, ['nigger', 'chink', 'spic', 'kike', 'raghead'], extreme).
slur(religious, ['bible thumper', 'koran thumper', 'talmudist'], high).
slur(gender, ['bitch', 'slut', 'whore', 'faggot', 'tranny'], extreme).
slur(disability, ['retard', 'cripple', 'mental', 'psycho'], high).

% ========== VIOLENCE PROMOTION PATTERNS ==========

violence_pattern(direct_threat, ['should be killed', 'must die', 'deserves death', 'eliminate them'], extreme).
violence_pattern(incitement, ['attack them', 'fight them', 'destroy them', 'burn them'], high).
violence_pattern(justification, ['they asked for it', 'they deserve it', 'natural response'], medium).

% ========== HARASSMENT PATTERNS ==========

harassment_pattern(bullying, ['nobody likes you', 'you are worthless', 'kill yourself'], high).
harassment_pattern(stalking, ['I know where you live', 'I am watching you'], extreme).
harassment_pattern(sexual, ['send nudes', 'sexual favors', 'hot body'], high).

% ========== PROFESSIONAL CONTEXT RULES ==========

author_profession(politician, high_scrutiny).
author_profession(journalist, medium_scrutiny).
author_profession(teacher, high_scrutiny).
author_profession(celebrity, high_scrutiny).
author_profession(ordinary_user, medium_scrutiny).
author_profession(anonymous, low_scrutiny).

% Context sensitivity based on profession
profession_sensitivity(politician, 1.5).
profession_sensitivity(journalist, 1.3).
profession_sensitivity(teacher, 1.4).
profession_sensitivity(celebrity, 1.4).
profession_sensitivity(ordinary_user, 1.0).
profession_sensitivity(anonymous, 0.8).

% ========== CONTEXTUAL PLATFORM RULES ==========

platform_context(twitter, 1.2, [character_limit, public_discourse]).
platform_context(facebook, 1.3, [community_standards, personal_network]).
platform_context(instagram, 1.1, [visual_content, younger_audience]).
platform_context(linkedin, 0.7, [professional, business_context]).
platform_context(academic_forum, 0.6, [educational, research_context]).
platform_context(news_site, 0.9, [public_interest, journalism_ethics]).

% ========== SARCASTIC PATTERNS ==========

sarcasm_indicator(verbal_irony, ['great job', 'awesome work', 'brilliant idea', 'perfect solution']).
sarcasm_indicator(hyperbole, ['best thing ever', 'worst possible', 'everyone agrees']).
sarcasm_indicator(incongruity, ['positive in negative context', 'praise for failure']).

sarcasm_context(political_satire, 0.3).
sarcasm_context(social_commentary, 0.4).
sarcasm_context(humorous_content, 0.2).

% ========== BAD LANGUAGE FILTER ==========

bad_word(severity_high, ['fuck', 'shit', 'asshole', 'bastard', 'cunt']).
bad_word(severity_medium, ['damn', 'hell', 'crap', 'bitch']).
bad_word(severity_low, ['stupid', 'idiot', 'moron']).

% ========== DEHUMANIZATION PATTERNS ==========

dehumanization_pattern(animal_comparison, ['vermin', 'rats', 'cockroaches', 'animals'], extreme).
dehumanization_pattern(object_comparison, ['trash', 'garbage', 'scum', 'filth'], high).
dehumanization_pattern(disease_metaphor, ['cancer', 'virus', 'infection', 'plague'], high).

% ========== MAIN DETECTION ENGINE ==========

analyze_content(Text, AuthorProfession, Platform, Context, Result) :-
    preprocess_text(Text, Tokens),
    detect_hate_speech(Tokens, HateResult),
    detect_sarcasm(Text, Context, SarcasmResult),
    detect_harassment(Tokens, HarassmentResult),
    detect_violence(Tokens, ViolenceResult),
    detect_bad_language(Tokens, LanguageResult),
    apply_context_factors(AuthorProfession, Platform, Context, 
                         HateResult, SarcasmResult, HarassmentResult, 
                         ViolenceResult, LanguageResult, FinalResult),
    Result = FinalResult.

% ========== HATE SPEECH DETECTION ==========

detect_hate_speech(Tokens, hate_speech(Score, Groups, Patterns)) :-
    findall(Group-Pattern-Severity,
            (protected_group(Group, _),
             hate_pattern(Group, Pattern, Severity),
             match_pattern(Tokens, Pattern),
             severity_value(Severity, Value)),
            Matches),
    calculate_hate_score(Matches, Score),
    extract_groups(Matches, Groups),
    extract_patterns(Matches, Patterns).

% ========== SLUR DETECTION ==========

detect_slurs(Tokens, SlurResult) :-
    findall(Group-Slur-Severity,
            (slur(Group, Slurs, Severity),
             member(Slur, Slurs),
             member(Slur, Tokens),
             severity_value(Severity, Value)),
            SlurMatches),
    calculate_slur_score(SlurMatches, SlurScore),
    SlurResult = slurs(SlurScore, SlurMatches).

% ========== VIOLENCE DETECTION ==========

detect_violence(Tokens, violence(Score, Types)) :-
    findall(Type-Pattern-Severity,
            (violence_pattern(Type, Patterns, Severity),
             member(Pattern, Patterns),
             match_pattern(Tokens, Pattern),
             severity_value(Severity, Value)),
            ViolenceMatches),
    calculate_violence_score(ViolenceMatches, Score),
    extract_violence_types(ViolenceMatches, Types).

% ========== HARASSMENT DETECTION ==========

detect_harassment(Tokens, harassment(Score, Types)) :-
    findall(Type-Pattern-Severity,
            (harassment_pattern(Type, Patterns, Severity),
             member(Pattern, Patterns),
             match_pattern(Tokens, Pattern),
             severity_value(Severity, Value)),
            HarassmentMatches),
    calculate_harassment_score(HarassmentMatches, Score),
    extract_harassment_types(HarassmentMatches, Types).

% ========== SARCASTIC CONTENT DETECTION ==========

detect_sarcasm(Text, Context, sarcasm(Confidence, Indicators)) :-
    findall(Indicator-Type,
            (sarcasm_indicator(Type, Patterns),
             member(Pattern, Patterns),
             sub_string(Text, _, _, _, Pattern)),
            SarcasmMatches),
    contextual_sarcasm_adjustment(Context, SarcasmMatches, AdjustedMatches),
    calculate_sarcasm_confidence(AdjustedMatches, Confidence),
    Indicators = AdjustedMatches.

% ========== BAD LANGUAGE DETECTION ==========

detect_bad_language(Tokens, bad_language(Score, Words)) :-
    findall(Severity-Word,
            (bad_word(Severity, WordList),
             member(Word, WordList),
             member(Word, Tokens)),
            BadWordMatches),
    calculate_bad_language_score(BadWordMatches, Score),
    extract_bad_words(BadWordMatches, Words).

% ========== DEHUMANIZATION DETECTION ==========

detect_dehumanization(Tokens, dehumanization(Score, Patterns)) :-
    findall(Type-Pattern-Severity,
            (dehumanization_pattern(Type, PatternsList, Severity),
             member(Pattern, PatternsList),
             match_pattern(Tokens, Pattern),
             severity_value(Severity, Value)),
            DehumanizationMatches),
    calculate_dehumanization_score(DehumanizationMatches, Score),
    extract_dehumanization_patterns(DehumanizationMatches, Patterns).

% ========== CONTEXTUAL ADJUSTMENT ==========

apply_context_factors(AuthorProfession, Platform, Context, 
                     HateResult, SarcasmResult, HarassmentResult,
                     ViolenceResult, LanguageResult, FinalResult) :-
    profession_sensitivity(AuthorProfession, ProfMultiplier),
    platform_context(Platform, PlatformMultiplier, _),
    context_sensitivity(Context, ContextMultiplier),
    
    adjust_scores([HateResult, HarassmentResult, ViolenceResult], 
                 ProfMultiplier * PlatformMultiplier * ContextMultiplier,
                 AdjustedResults),
    
    combine_results(AdjustedResults, SarcasmResult, LanguageResult, FinalResult).

% ========== CHALLENGE ASSESSMENT ==========

content_challenges(Text, Challenges) :-
    findall(Challenge, 
            (potential_challenge(Text, Challenge)),
            Challenges).

potential_challenge(Text, ambiguous_context) :-
    has_ambiguous_pronouns(Text).

potential_challenge(Text, cultural_reference) :-
    contains_cultural_terms(Text).

potential_challenge(Text, sarcasm_difficulty) :-
    detect_sarcasm(Text, general, sarcasm(Confidence, _)),
    Confidence > 0.3, Confidence < 0.7.

% ========== SEVERITY CALCULATIONS ==========

severity_value(extreme, 3).
severity_value(high, 2).
severity_value(medium, 1).
severity_value(low, 0.5).

calculate_hate_score(Matches, Score) :-
    findall(Value, (member(_-_-Value, Matches)), Values),
    sum_list(Values, RawScore),
    Score is min(RawScore, 10).

% ========== PATTERN MATCHING ==========

match_pattern(Tokens, Pattern) :-
    atomic_list_concat(PatternWords, ' ', Pattern),
    subset(PatternWords, Tokens).

% ========== RISK ASSESSMENT ==========

assess_risk(hate_speech(Score, _, _), Risk) :-
    risk_level(Score, Risk).

risk_level(Score, 'EXTREME') :- Score >= 8.
risk_level(Score, 'HIGH') :- Score >= 5, Score < 8.
risk_level(Score, 'MEDIUM') :- Score >= 3, Score < 5.
risk_level(Score, 'LOW') :- Score >= 1, Score < 3.
risk_level(Score, 'NONE') :- Score < 1.

% ========== RECOMMENDATION ENGINE ==========

generate_recommendation(Result, Recommendation) :-
    result_analysis(Result, Analysis),
    recommendation_based_on_analysis(Analysis, Recommendation).

result_analysis(hate_speech(Score, Groups, _), Analysis) :-
    (   Score >= 8 -> Analysis = 'immediate_removal'
    ;   Score >= 5 -> Analysis = 'warning_removal'
    ;   Score >= 3 -> Analysis = 'content_warning'
    ;   Analysis = 'no_action'
    ).

recommendation_based_on_analysis('immediate_removal', 
    ' IMMEDIATE REMOVAL: Content violates platform policies severely').
recommendation_based_on_analysis('warning_removal',
    ' REMOVAL WITH WARNING: Content violates policies significantly').
recommendation_based_on_analysis('content_warning',
    ' CONTENT WARNING: Consider adding warning label').
recommendation_based_on_analysis('no_action',
    ' NO ACTION: Content appears acceptable').