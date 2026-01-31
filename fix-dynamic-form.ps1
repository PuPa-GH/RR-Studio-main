# Fix StagingModal.tsx - Add missing return statement
$file = "c:\Users\pupat\OneDrive\Desktop\Radiology-Reporting-Studio-main\client\src\components\StagingModal.tsx"
$content = Get-Content $file -Raw

# Find and replace the section that's missing the return statement
$pattern = '(?s)(    // Get current tab''s answers\s+const currentAnswers = tabAnswers\[activeModule\.id\] \|\| \{\};)\s+(export default function StagingModal)'

$replacement = @'
    // Get current tab's answers
    const currentAnswers = tabAnswers[activeModule.id] || {};

    return (
        <div className="flex flex-col h-full bg-dark-bg">
            <div className="flex-1 flex overflow-hidden">
                <div className="flex-1 overflow-y-auto p-6 md:p-8 pb-24 border-r border-dark-border custom-scrollbar">
                    {/* Tab Navigation */}
                    {allTabs.length > 1 && (
                        <div className="mb-6 flex items-center space-x-2 border-b border-dark-border pb-3">
                            {allTabs.map((tab, idx) => {
                                const hasAnswers = tabAnswers[tab.id] && Object.keys(tabAnswers[tab.id]).length > 0;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTabIndex(idx)}
                                        className={`px-4 py-2 rounded-t-lg text-sm font-medium transition-all relative ${
                                            activeTabIndex === idx
                                                ? 'bg-brand-primary/10 text-brand-primary border-b-2 border-brand-primary'
                                                : 'text-text-secondary hover:text-white hover:bg-dark-border/50'
                                        }`}
                                    >
                                        {tab.title}
                                        {hasAnswers && activeTabIndex !== idx && (
                                            <span className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full" title="Completed"></span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    <div className="mb-8 bg-blue-500/10 border border-blue-500/20 p-4 rounded-lg">
                        <h3 className="text-blue-200 font-medium mb-1">Dynamic Staging</h3>
                        <p className="text-sm text-blue-200/70">
                            Select findings below.
                        </p>
                    </div>

                    <div className="space-y-4">
                        {activeModule.features.map(feature => (
                            <FeatureRenderer
                                key={feature.id}
                                feature={feature}
                                answers={currentAnswers}
                                onAnswer={handleAnswer}
                            />
                        ))}
                    </div>
                </div>

                {/* Right Panel: Stage Summary */}
                <div className="w-80 bg-dark-surface p-6 overflow-y-auto custom-scrollbar">
                    <div className="sticky top-0 bg-dark-surface pb-4">
                        <h3 className="text-lg font-semibold text-white mb-4">Stage Summary</h3>
                        <div className="bg-brand-primary/10 border border-brand-primary/30 rounded-lg p-4 mb-4">
                            <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">{allTabs.length > 1 ? 'Combined Stage' : 'Stage'}</p>
                            <p className="text-2xl font-bold text-brand-primary">{combinedStage}</p>
                        </div>
                    </div>

                    {/* Per-Tab Summaries */}
                    {allTabs.length > 1 && (
                        <div className="space-y-4">
                            {allTabs.map(tab => {
                                const answers = tabAnswers[tab.id] || {};
                                const hasAnswers = Object.keys(answers).length > 0;
                                return (
                                    <div key={tab.id} className="border border-dark-border rounded-lg p-3">
                                        <h4 className="text-sm font-semibold text-white mb-2 flex items-center">
                                            {tab.title}
                                            {hasAnswers && <Check size={14} className="ml-2 text-green-500" />}
                                        </h4>
                                        {hasAnswers ? (
                                            <div className="text-xs text-text-secondary space-y-1">
                                                {formatHierarchicalAnswers(tab.features, answers).slice(0, 3).map((line, idx) => (
                                                    <div key={idx} className="truncate">{line}</div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-text-secondary/50 italic">No answers yet</p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="border-t border-dark-border bg-dark-surface p-4 flex items-center justify-between shrink-0">
                <button
                    onClick={onBack}
                    className="px-4 py-2 text-sm text-text-secondary hover:text-white hover:bg-dark-border rounded-lg transition-colors flex items-center"
                >
                    <ChevronLeft size={16} className="mr-1" />
                    Back
                </button>
                <div className="flex items-center space-x-3">
                    <button
                        onClick={() => setTabAnswers({})}
                        className="px-4 py-2 text-sm text-text-secondary hover:text-white hover:bg-dark-border rounded-lg transition-colors flex items-center"
                    >
                        <RotateCcw size={16} className="mr-2" />
                        Reset All
                    </button>
                    <button
                        onClick={handleInsert}
                        className="px-6 py-2 bg-brand-primary hover:bg-brand-secondary text-white font-medium rounded-lg transition-all shadow-lg shadow-brand-primary/20 flex items-center"
                    >
                        Insert Findings
                        <ChevronRight size={16} className="ml-1" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function StagingModal
'@

$content = $content -replace $pattern, $replacement

$content | Set-Content $file -NoNewline

Write-Host "✅ File fixed - added return statement!" -ForegroundColor Green
