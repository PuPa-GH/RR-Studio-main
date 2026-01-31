# Fix StagingModal.tsx
$file = "c:\Users\pupat\OneDrive\Desktop\Radiology-Reporting-Studio-main\client\src\components\StagingModal.tsx"
$content = Get-Content $file -Raw

# Fix the broken FeatureRenderer call
$content = $content -replace '(?s)answers=\{currentAnswers\}\s+return \(', 'answers={currentAnswers}
                                onAnswer={handleAnswer}
                            />
                        ))}
                    </div>
                </div>

                {/* Right Panel: Stage Summary */}
                <div className="w-80 bg-dark-surface p-6 overflow-y-auto custom-scrollbar">
                    <div className="sticky top-0 bg-dark-surface pb-4">
                        <h3 className="text-lg font-semibold text-white mb-4">Stage Summary</h3>
                        <div className="bg-brand-primary/10 border border-brand-primary/30 rounded-lg p-4">
                            <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">Stage</p>
                            <p className="text-2xl font-bold text-brand-primary">{combinedStage}</p>
                        </div>
                    </div>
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



export default function StagingModal({onClose}: StagingModalProps) {'

# Remove duplicate code section (lines 413-461)
$content = $content -replace '(?s)\s+<div className="flex flex-col h-full bg-dark-bg">.*?export default function StagingModal', 'export default function StagingModal'

$content | Set-Content $file -NoNewline

Write-Host "File fixed!" -ForegroundColor Green
