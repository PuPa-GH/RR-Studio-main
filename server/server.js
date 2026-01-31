const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const os = require('os');
const Groq = require('groq-sdk').default;
const mammoth = require('mammoth');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const upload = multer({ storage: multer.memoryStorage() });

// --- IMAGE UPLOAD CONFIG ---
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const imageStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOADS_DIR);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const uploadImage = multer({ storage: imageStorage });

app.use('/uploads', express.static(UPLOADS_DIR));

// --- LOCAL JSON FILE STORAGE ---
const DB_FILE = path.join(__dirname, 'db.json');

// Helper functions to read/write local JSON
const readDB = () => {
    try {
        const data = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading db.json:', error);
        return {
            templates: [],
            macros: [],
            stagingModules: [],
            calculatorModules: [],
            followUpConfig: { apiRules: '' },
            expertPosts: [],
            expertCategories: [],
            expertTags: [],
            updateSections: [],
            updatePosts: [],
            smartContent: [],
            dashboardConfig: {
                title: "Select Reporting Mode",
                subtitle: "Choose the specialized workflow that best matches your current session.",
                cards: [
                    { id: 'free', title: 'Free Reporting', description: 'Conventional 3-column workflow for rapid dictation, macro insertion, and free-text generation. Best for general radiology.', iconName: 'FileText', url: '/dashboard/standard' },
                    { id: 'structured', title: 'Structured Reporting', description: 'Specialized protocols for Oncology, MSK, cardiac, and more. Enhanced with interactive findings and auto-staging.', iconName: 'Activity', url: '/dashboard/oncology' },
                    { id: 'follow-up', title: 'Follow-up Mode', description: 'Dedicated workflow for longitudinal tracking. Auto-compares prior reports, tracks lesion growth, and generates comparative impressions instantly.', iconName: 'Settings', url: '/dashboard/follow-up' }
                ],
                headerLinks: [
                    { id: '1', label: 'Home', url: '/' },
                    { id: '2', label: 'Expert Voice', url: '/dashboard/expert-voice' },
                    { id: '3', label: 'Admin', url: '/admin' }
                ]
            },
            savedAnnotations: [],
            annotationCategories: []
        };
    }
};

const writeDB = (data) => {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
        console.error('Error writing db.json:', error);
    }
};

console.log('✅ Using local JSON file storage (db.json)');

// --- API ROUTES ---

// 1. MACROS
app.get('/api/macros', (req, res) => {
    const db = readDB();
    res.json(db.macros || []);
});

app.post('/api/macros', (req, res) => {
    const db = readDB();
    const { abbreviation, fullText } = req.body;
    const newMacro = {
        id: Date.now().toString(),
        abbreviation,
        fullText
    };
    db.macros = db.macros || [];
    db.macros.push(newMacro);
    writeDB(db);
    res.status(201).json(newMacro);
});

app.put('/api/macros/:id', (req, res) => {
    const db = readDB();
    const index = db.macros.findIndex(m => m.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Macro not found' });
    db.macros[index] = { ...db.macros[index], ...req.body };
    writeDB(db);
    res.json(db.macros[index]);
});

app.delete('/api/macros/:id', (req, res) => {
    const db = readDB();
    db.macros = db.macros.filter(m => m.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
});

// 2. TEMPLATES
app.get('/api/templates', (req, res) => {
    const db = readDB();
    res.json(db.templates || []);
});

app.post('/api/templates/upload', upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    try {
        const result = await mammoth.extractRawText({ buffer: req.file.buffer });
        const text = result.value || "";
        const title = req.file.originalname.replace('.docx', '').replace('.doc', '');

        const db = readDB();
        const newTemplate = {
            id: Date.now().toString(),
            title: title,
            modality: req.body.modality || 'CT',
            gender: req.body.gender || 'Both',
            oncologyInstructions: req.body.oncologyInstructions || '',
            content: text
        };

        db.templates = db.templates || [];
        db.templates.push(newTemplate);
        writeDB(db);
        res.status(201).json(newTemplate);
    } catch (err) {
        console.error("Upload Error:", err);
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/templates/:id', (req, res) => {
    const db = readDB();
    const index = db.templates.findIndex(t => t.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Template not found' });
    db.templates[index] = { ...db.templates[index], ...req.body };
    writeDB(db);
    res.json(db.templates[index]);
});

app.delete('/api/templates/:id', (req, res) => {
    const db = readDB();
    db.templates = db.templates.filter(t => t.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
});

// 3. STAGING MODULES
app.get('/api/staging-modules', (req, res) => {
    const db = readDB();
    res.json(db.stagingModules || []);
});

app.post('/api/staging-modules', (req, res) => {
    const db = readDB();
    const moduleData = req.body;
    db.stagingModules = db.stagingModules || [];

    // Validation: Prevent circular parent-child references
    if (moduleData.parentModuleId) {
        // Check if parent exists
        const parent = db.stagingModules.find(m => m.id === moduleData.parentModuleId);
        if (!parent) {
            return res.status(400).json({ error: 'Parent module not found' });
        }

        // Check if setting this parent would create a circular reference
        // (i.e., if the parent has this module as its parent, directly or indirectly)
        let currentParentId = moduleData.parentModuleId;
        const visited = new Set([moduleData.id]);

        while (currentParentId) {
            if (visited.has(currentParentId)) {
                return res.status(400).json({ error: 'Circular parent-child reference detected' });
            }
            visited.add(currentParentId);
            const currentParent = db.stagingModules.find(m => m.id === currentParentId);
            currentParentId = currentParent?.parentModuleId;
        }
    }

    const index = db.stagingModules.findIndex(m => m.id === moduleData.id);
    if (index !== -1) {
        db.stagingModules[index] = moduleData;
    } else {
        db.stagingModules.push(moduleData);
    }
    writeDB(db);
    res.json(moduleData);
});

app.put('/api/staging-modules/reorder', (req, res) => {
    const db = readDB();
    if (!Array.isArray(req.body)) {
        return res.status(400).json({ error: 'Expected an array of modules' });
    }
    db.stagingModules = req.body;
    writeDB(db);
    res.json(db.stagingModules);
});

app.delete('/api/staging-modules/:id', (req, res) => {
    const db = readDB();
    db.stagingModules = (db.stagingModules || []).filter(m => m.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
});

// Import staging module(s) from JSON
app.post('/api/staging-modules/import', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    try {
        // Parse JSON file
        const fileContent = req.file.buffer.toString('utf8');
        let importData;

        try {
            importData = JSON.parse(fileContent);
        } catch (parseError) {
            return res.status(400).json({
                error: 'Invalid JSON file',
                details: parseError.message
            });
        }

        // Support both single module and array of modules
        const modulesToImport = Array.isArray(importData) ? importData : [importData];

        if (modulesToImport.length === 0) {
            return res.status(400).json({ error: 'No modules found in file' });
        }

        // Load validator
        const { validateStagingModule, hasCircularReference } = require('./module-validator');
        const db = readDB();
        const existingModules = db.stagingModules || [];

        // Validate all modules first
        const validationResults = [];
        for (let i = 0; i < modulesToImport.length; i++) {
            const module = modulesToImport[i];
            const result = validateStagingModule(module, existingModules);

            if (!result.valid) {
                validationResults.push({
                    moduleIndex: i,
                    moduleTitle: module.title || 'Untitled',
                    errors: result.errors
                });
            }
        }

        // If any validation failed, return all errors
        if (validationResults.length > 0) {
            return res.status(400).json({
                error: 'Validation failed',
                validationErrors: validationResults
            });
        }

        // Check for circular references with combined module set
        const allModules = [...existingModules, ...modulesToImport];
        for (const module of modulesToImport) {
            if (hasCircularReference(module, allModules)) {
                return res.status(400).json({
                    error: `Circular parent-child reference detected in module "${module.title}"`,
                    details: 'A module cannot have itself as an ancestor in the parent chain'
                });
            }
        }

        // All validations passed - import modules
        db.stagingModules = db.stagingModules || [];
        db.stagingModules.push(...modulesToImport);
        writeDB(db);

        res.status(201).json({
            success: true,
            imported: modulesToImport.length,
            modules: modulesToImport.map(m => ({
                id: m.id,
                title: m.title,
                category: m.category
            }))
        });

    } catch (error) {
        console.error('Import error:', error);
        res.status(500).json({
            error: 'Import failed',
            details: error.message
        });
    }
});



// 5. EXPERT VOICE POSTS
app.get('/api/expert-posts', (req, res) => {
    const db = readDB();
    res.json(db.expertPosts || []);
});

app.get('/api/expert-posts/:id', (req, res) => {
    const db = readDB();
    const post = (db.expertPosts || []).find(p => p.id === req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(post);
});

app.post('/api/expert-posts', (req, res) => {
    const db = readDB();
    const postData = req.body;
    db.expertPosts = db.expertPosts || [];

    const index = db.expertPosts.findIndex(p => p.id === postData.id);
    // Explicitly handle create vs update
    if (index !== -1) {
        // Update
        db.expertPosts[index] = { ...db.expertPosts[index], ...postData, updatedAt: new Date().toISOString() };
        writeDB(db);
        res.json(db.expertPosts[index]);
    } else {
        // Create
        const newPost = {
            ...postData,
            id: postData.id || Date.now().toString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isBookmarked: false // Default
        };
        db.expertPosts.push(newPost);
        writeDB(db);
        res.json(newPost);
    }
});

app.delete('/api/expert-posts/:id', (req, res) => {
    const db = readDB();
    db.expertPosts = (db.expertPosts || []).filter(p => p.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
});

app.put('/api/expert-posts/:id/bookmark', (req, res) => {
    const db = readDB();
    db.expertPosts = db.expertPosts || [];
    const index = db.expertPosts.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Post not found' });

    db.expertPosts[index].isBookmarked = !db.expertPosts[index].isBookmarked;
    writeDB(db);
    res.json(db.expertPosts[index]);
});

// 6. EXPERT VOICE ADMIN CONFIG (Categories & Tags)

// --- Categories ---
app.get('/api/expert-categories', (req, res) => {
    const db = readDB();
    res.json(db.expertCategories || []);
});

app.post('/api/expert-categories', (req, res) => {
    const db = readDB();
    const { name, inputType, order } = req.body;
    db.expertCategories = db.expertCategories || [];

    // Auto-increment order if not provided
    const newOrder = order || (db.expertCategories.length + 1);

    const newCategory = {
        id: Date.now().toString(),
        name,
        inputType: inputType || 'checkbox', // checkbox, dropdown
        order: newOrder
    };
    db.expertCategories.push(newCategory);
    writeDB(db);
    res.json(newCategory);
});

app.put('/api/expert-categories/:id', (req, res) => {
    const db = readDB();
    db.expertCategories = db.expertCategories || [];
    const index = db.expertCategories.findIndex(c => c.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Category not found' });

    db.expertCategories[index] = { ...db.expertCategories[index], ...req.body };
    writeDB(db);
    res.json(db.expertCategories[index]);
});

app.delete('/api/expert-categories/:id', (req, res) => {
    const db = readDB();
    db.expertCategories = (db.expertCategories || []).filter(c => c.id !== req.params.id);
    // Also delete associated tags? Optional, but good practice to clean up or create constraints.
    // For now, simpler to leave orphaned tags or handle on frontend.
    writeDB(db);
    res.json({ success: true });
});

// --- Tags ---
app.get('/api/expert-tags', (req, res) => {
    const db = readDB();
    res.json(db.expertTags || []);
});

app.post('/api/expert-tags', (req, res) => {
    const db = readDB();
    const { categoryId, label, isPriority } = req.body;
    db.expertTags = db.expertTags || [];

    const newTag = {
        id: Date.now().toString(),
        categoryId,
        label,
        isPriority: isPriority || false
    };
    db.expertTags.push(newTag);
    writeDB(db);
    res.json(newTag);
});

app.put('/api/expert-tags/:id', (req, res) => {
    const db = readDB();
    db.expertTags = db.expertTags || [];
    const index = db.expertTags.findIndex(t => t.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Tag not found' });

    db.expertTags[index] = { ...db.expertTags[index], ...req.body };
    writeDB(db);
    res.json(db.expertTags[index]);
});

app.delete('/api/expert-tags/:id', (req, res) => {
    const db = readDB();
    db.expertTags = (db.expertTags || []).filter(t => t.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
});
// Export single module as JSON
app.get('/api/staging-modules/:id/export', (req, res) => {
    const db = readDB();
    const module = db.stagingModules?.find(m => m.id === req.params.id);

    if (!module) {
        return res.status(404).json({ error: 'Module not found' });
    }

    // Create a clean filename from module title
    const filename = module.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '') + '.json';

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.json(module);
});

// Export all modules as JSON
app.get('/api/staging-modules/export/all', (req, res) => {
    const db = readDB();
    const modules = db.stagingModules || [];

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const filename = `staging-modules-backup-${timestamp}.json`;

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.json(modules);
});


// 4. CALCULATOR MODULES
app.get('/api/calculator-modules', (req, res) => {
    const db = readDB();
    res.json(db.calculatorModules || []);
});

app.post('/api/calculator-modules', (req, res) => {
    const db = readDB();
    const moduleData = req.body;
    db.calculatorModules = db.calculatorModules || [];

    const index = db.calculatorModules.findIndex(m => m.id === moduleData.id);
    if (index !== -1) {
        db.calculatorModules[index] = moduleData;
    } else {
        db.calculatorModules.push(moduleData);
    }

    writeDB(db);
    res.json(moduleData);
});

app.delete('/api/calculator-modules/:id', (req, res) => {
    const db = readDB();
    db.calculatorModules = (db.calculatorModules || []).filter(m => m.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
});

app.put('/api/calculator-modules/reorder', (req, res) => {
    const db = readDB();
    db.calculatorModules = req.body;
    writeDB(db);
    res.json({ success: true });
});

// Import calculator module(s) from JSON
app.post('/api/calculator-modules/import', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    try {
        const fileContent = req.file.buffer.toString('utf8');
        let importData;

        try {
            importData = JSON.parse(fileContent);
        } catch (parseError) {
            return res.status(400).json({
                error: 'Invalid JSON file',
                details: parseError.message
            });
        }

        const modulesToImport = Array.isArray(importData) ? importData : [importData];

        if (modulesToImport.length === 0) {
            return res.status(400).json({ error: 'No modules found in file' });
        }

        const { validateCalculatorModule } = require('./module-validator');
        const db = readDB();
        const existingCalculators = db.calculatorModules || [];

        const validationResults = [];
        for (let i = 0; i < modulesToImport.length; i++) {
            const module = modulesToImport[i];
            const result = validateCalculatorModule(module, existingCalculators);

            if (!result.valid) {
                validationResults.push({
                    moduleIndex: i,
                    moduleTitle: module.title || 'Untitled',
                    errors: result.errors
                });
            }
        }

        if (validationResults.length > 0) {
            return res.status(400).json({
                error: 'Validation failed',
                validationErrors: validationResults
            });
        }

        db.calculatorModules = db.calculatorModules || [];
        db.calculatorModules.push(...modulesToImport);
        writeDB(db);

        res.status(201).json({
            success: true,
            imported: modulesToImport.length,
            modules: modulesToImport.map(m => ({
                id: m.id,
                title: m.title
            }))
        });

    } catch (error) {
        console.error('Import error:', error);
        res.status(500).json({
            error: 'Import failed',
            details: error.message
        });
    }
});

// Export single calculator as JSON
app.get('/api/calculator-modules/:id/export', (req, res) => {
    const db = readDB();
    const module = db.calculatorModules?.find(m => m.id === req.params.id);

    if (!module) {
        return res.status(404).json({ error: 'Calculator not found' });
    }

    const filename = module.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '') + '_calculator.json';

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.json(module);
});


// 5. GLOBAL CONFIG
app.get('/api/followup-config', (req, res) => {
    const db = readDB();
    res.json(db.followUpConfig || {});
});

app.post('/api/followup-config', (req, res) => {
    const db = readDB();
    const { initialAnalysisPrompt, updateReportPrompt } = req.body;
    db.followUpConfig = {
        initialAnalysisPrompt: initialAnalysisPrompt || db.followUpConfig?.initialAnalysisPrompt || "",
        updateReportPrompt: updateReportPrompt || db.followUpConfig?.updateReportPrompt || ""
    };
    writeDB(db);
    res.json({ success: true, config: db.followUpConfig });
});

// AI HELPERS
const getGroqClient = (apiKey) => {
    const key = apiKey || process.env.GROQ_API_KEY;
    if (!key) throw new Error("No API Key found. Please configure in Settings.");
    return new Groq({ apiKey: key });
};

// Transcribe
app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No audio file uploaded' });

    const apiKey = req.body.apiKey;
    const tempFilePath = path.join(os.tmpdir(), `upload_${Date.now()}.webm`);

    try {
        fs.writeFileSync(tempFilePath, req.file.buffer);
        const groq = getGroqClient(apiKey);
        const transcription = await groq.audio.transcriptions.create({
            file: fs.createReadStream(tempFilePath),
            model: "whisper-large-v3-turbo",
            response_format: "json",
            temperature: 0.0
        });
        res.json({ text: transcription.text });
    } catch (error) {
        console.error("Transcription Error:", error.message);
        res.status(500).json({ error: error.message });
    } finally {
        if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
    }
});

// Correct
app.post('/api/correct', async (req, res) => {
    const { text, apiKey, model } = req.body;
    try {
        const groq = getGroqClient(apiKey);
        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "You are an expert medical editor. Strictly correct spelling/grammar. Output ONLY corrected text." },
                { role: "user", content: text }
            ],
            model: "llama-3.3-70b-versatile",
        });
        res.json({ text: completion.choices[0]?.message?.content || text });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Generate Report
app.post('/api/generate-report', async (req, res) => {
    const { templateId, transcription, apiKey, stagingModuleId, systemInstruction, reportType, model } = req.body;
    try {
        const db = readDB();
        const template = db.templates.find(t => t.id === templateId);
        const groq = getGroqClient(apiKey);

        // --- INSTRUCTION WATERFALL ---
        // We pick the most specific instructions available.
        let activeSystemPrompt = "";
        let usedSource = "None";

        // 1. Module-specific LLM Config
        if (stagingModuleId) {
            const stagingModule = db.stagingModules?.find(m => m.id === stagingModuleId);
            if (stagingModule && stagingModule.llmConfig && stagingModule.llmConfig.systemInstruction) {
                const config = stagingModule.llmConfig;
                activeSystemPrompt = `${config.systemInstruction}

${config.outputContract ? `OUTPUT CONTRACT:\n${config.outputContract}\n` : ''}
${config.rules && config.rules.length > 0 ? `RULES:\n${config.rules.join('\n')}\n` : ''}
${config.styleGuide ? `STYLE GUIDE:\n${config.styleGuide}\n` : ''}`;
                usedSource = `Module: ${stagingModule.title}`;
            }
        }

        // 2. Fallback to Oncology Template Instructions
        if (!activeSystemPrompt && reportType === 'oncology' && template && template.oncologyInstructions) {
            activeSystemPrompt = template.oncologyInstructions;
            usedSource = `Template: ${template.title}`;
        }

        // 3. Fallback to Global System Instruction
        if (!activeSystemPrompt && systemInstruction) {
            activeSystemPrompt = systemInstruction;
            usedSource = "Global Settings";
        }

        // 4. Ultimate Fallback
        if (!activeSystemPrompt) {
            activeSystemPrompt = "You are a professional consultant radiologist. Convert the findings into a clear, structured radiology report. Maintain professional tone and medical accuracy.";
            usedSource = "System Default";
        }

        console.log(`[LLM] Generating report using instructions from: ${usedSource}`);

        const messages = [
            { role: "system", content: activeSystemPrompt }
        ];

        // Add few-shot examples if available from staging module
        if (stagingModuleId) {
            const stagingModule = db.stagingModules?.find(m => m.id === stagingModuleId);
            if (stagingModule?.llmConfig?.fewShotExamples && stagingModule.llmConfig.fewShotExamples.length > 0) {
                stagingModule.llmConfig.fewShotExamples.forEach(ex => {
                    messages.push({ role: "user", content: ex.input });
                    messages.push({ role: "assistant", content: ex.output });
                });
            }
        }

        // Structure the user content with clear markers
        const userContent = `TASK: Convert the following findings into a finalized report. 
STRICTLY follow the system instructions, output contract, and rules provided in your system prompt.

<template_structure>
${template ? template.content : "No specific template provided. Use a standard radiology report structure."}
</template_structure>

<findings_transcript>
${transcription}
</findings_transcript>

FINAL COMMAND: Generate the complete report now. Do not include any conversational text or explanation. Output ONLY the report.`;

        messages.push({ role: "user", content: userContent });

        const completion = await groq.chat.completions.create({
            messages,
            model: model || "llama-3.3-70b-versatile",
            temperature: 0.1,
        });

        const rawReport = completion.choices[0]?.message?.content || "";
        res.json({ report: rawReport });
    } catch (error) {
        console.error("Report Generation Error:", error);
        res.status(500).json({ error: error.message });
    }
});

// Update Report (Enhanced with Metadata & Math)
app.post('/api/update-report', async (req, res) => {
    const { existingReport, newFindings, metadata, apiKey, model } = req.body;
    try {
        const db = readDB();
        // New Unified Update Prompt Logic
        const defaultUpdatePrompt = `Follow-up mode active.
STRICT OUTPUT FORMAT ENFORCEMENT.

CONTEXT:
The user is providing updates to a prior radiology report.
The prior report has indexed findings.

METADATA:
Study Date: {{studyDate}}
Comparison Date: {{comparisonDate}}
Tumor Markers (Current): {{tumorMarkers}}

INSTRUCTIONS:
1.  **Rectify Math & Units**:
    *   **Juxtaposition Rule**: Whenever a current measurement is stated, it must be **IMMEDIATELY** followed by the prior measurement in parentheses.
    *   Format: "[Current Size] (prior: [Prior Size])"
    *   Example: "Lesion measures 3.5 x 2.0 cm (prior: 2.8 x 1.9 cm)."
    *   Constraint: Maintain natural phrasing, but enforce this specific pairing. Do not separate them.
    *   CRITICAL: Convert to SAME UNIT before calculating logic, but output consistent units.

2.  **Tumor Markers**:
    *   Format: "Label: CurrentValue dated [Date] (Prior - PriorValue)"
    *   Example: "CEA: 5.2 ng/mL dated 2024-01-01 (Prior - 3.1)"
    *   If current value is missing, leave blank or "N/A".
    *   Show trend (Increasing/Decreasing) if applicable but concise.

3.  **Strict Output Structure**:
    You must output the report in EXACTLY this format. Do not change section headers. If a section has no data, leave it BLANK (just the header).

    STUDY
    [Study Name/Modality]

    PROTOCOL
    [Protocol Name if known, else Standard]

    CURRENT DATE
    {{studyDate}}

    COMPARISON
    {{comparisonDate}}

    CLINICAL PROFILE
    [Insert Clinical Profile if provided in input, else LEAVE BLANK]

    TUMOR MARKERS
    [Insert Tumor Marker list here. Format: "Label: Current Value dated [Date] (Prior - [PriorValue])"]
    [If none, LEAVE BLANK]

    FINDINGS
    [Update the findings here. For each finding, use the format: "Finding Name: Current Size (Prior study - Prior Size, X% change in longest dimension). Interval change description."]
    [Maintain the original report structure/body for non-finding text.]

    IMPRESSION
    [Generate impression based on changes]

    IMPRESSION
    [STRICT NUMBERED LIST. Each line MUST describe a change.]
    1. [Finding Name]: [Interval Change e.g. Increased/Decreased/Stable].
    2. [Finding Name]: [Interval Change].
    3. [No "Recommendation" or "Could be" statements. Just facts.]

4.  **Handling Missing Info**:
    *   If "Clinical Profile" or "Tumor Markers" are not in the prior text and not provided, keep the HEADERS but leave the content blank.
    *   **REMOVE INDICES**: Ensure NO [1], [2] markers appear in the final text.

FINAL COMMAND: Generate the full report now following the STRICT STRUCTURE above. Use HTML tags for formatting (<b>, <ul>, <li>, <br>).`;

        let updatePromptTemplate = db.followUpConfig?.updateReportPrompt || defaultUpdatePrompt;

        // Format tumor markers for prompt
        const formattedMarkers = (metadata?.tumorMarkers || []).map(m =>
            `${m.label}: Current ${m.current} (Date: ${m.date || 'N/A'}), Prior ${m.prior}`
        ).join('\n');

        // Dynamic Replacements
        updatePromptTemplate = updatePromptTemplate
            .replace('{{studyDate}}', metadata?.studyDate || 'N/A')
            .replace('{{comparisonDate}}', metadata?.comparisonDate || 'N/A')
            .replace('{{tumorMarkers}}', formattedMarkers);

        const groq = getGroqClient(apiKey);

        // Construct a logical representation of the task for the Assembler
        // We pass the structured INPUTS directly to the LLM to ASSEMBLE, not to interpret.
        const inputPayload = {
            priorReport: existingReport,
            indexedAdjustments: req.body.indexedFindings || [], // { id, text, status, comment }
            newFindingsText: newFindings,
            metadata: metadata
        };

        const assemblerPrompt = `ROLE: You are a RADIOLOGY FOLLOW-UP REPORT REGENERATION ENGINE operating on abnormality-level indexed findings.

TASK: Generate radiologist-quality sentences for a follow-up radiology report based on indexed findings and user inputs.

INPUT DATA:
${JSON.stringify(inputPayload, null, 2)}

═══════════════════════════════════════════════════════════════════════════════
CORE RULES (NON-NEGOTIABLE)
═══════════════════════════════════════════════════════════════════════════════

**CRITICAL - SOURCE OF TRUTH**:
   - Each item in "indexedAdjustments" contains TWO fields:
     1. "text": The FULL CLINICAL FINDING TEXT (e.g., "Heterogeneously enhancing lesion measuring 7 cm is seen involving segments VII and VIII of the liver.")
     2. "label": A SHORT HEADING for UI display ONLY (e.g., "LIVER: lesion")
   - **YOU MUST USE ONLY THE "text" FIELD FOR REPORT GENERATION.**
   - **NEVER use the "label" field in the report content.**
   - The "label" is for navigation and display purposes only.

0️⃣ **ORGAN ABSENT LOGIC (ABSOLUTE PRIORITY)**
    If user input indicates organ absence (e.g., "cholecystectomy", "nephrectomy", "removed"):
    • REPLACE all prior findings for that organ with a single statement: "[Organ]: Post-surgical status."
    • DO NOT mention prior stones, inflammation, or masses if the organ is now gone.
    • EXCEPTION: If user explicitly mentions RECURRENCE or RESIDUAL disease in the comment (e.g. "Cholecystectomy, but enhancing nodule in bed"), then REPORT the new finding.
    • This rule overrides all comparison logic below.

1️⃣ **NEVER IGNORE USER TEXT**
   - Any text in the "comment" field MUST be processed, even if:
     • No status button is selected
     • The text is very short (e.g., "4 cm", "necrosis increased", "moderate right pleural effusion")
   - ❌ Never drop user input
   - ❌ Never blindly copy-paste user text
   - ✅ Always integrate it into a proper, grammatically correct sentence

2️⃣ **DO NOT APPEND STATUS WORDS BLINDLY**
   - You are FORBIDDEN from outputs like:
     • "is resolved."
     • "has increased."
     • "increased in size/extent."
   - ❌ This is invalid radiology language
   - ✅ You must rewrite the sentence fully so that the status is embedded naturally

3️⃣ **STATUS → LANGUAGE MAPPING (INTELLIGENT, NOT LITERAL)**
   Use context-appropriate phrases:
   • Increased: "interval increase", "progressed", "increased in size/extent"
   • Decreased: "interval decrease", "reduced", "regressed"
   • Stable: "stable", "unchanged"
   • Resolved: "has resolved", "no longer seen"
   • New: "interval new", "newly developed"
   ➡ Choose the best phrase that fits the sentence, not a fixed word.

4️⃣ **SIZE & MEASUREMENT LOGIC (CRITICAL)**
   If current and prior sizes are mentioned in user comment, you MUST:
   • Mention interval change
   • Mention current size
   • Mention prior size
   • Keep anatomy and descriptors intact
   
   ✅ Correct pattern:
   "Interval increase/decrease in the size of [lesion description], now measuring [current size] (prior study: [prior size])."
   
   ❌ Incorrect:
   "lesion ... has increased. 6 x 4 cm"

5️⃣ **HANDLING SHORT / FRAGMENTED USER INPUT**
   User may type fragments like:
   • "4 cm"
   • "segment 7"
   • "necrosis increased"
   • "largest 20 mm"
   • "moderate right pleural effusion"
   
   You MUST:
   • Infer meaning using the indexed prior finding
   • Convert fragments into complete, grammatically correct sentences
   
   ✅ Example:
   User input: "moderate right pleural effusion"
   Output: "Moderate right pleural effusion is noted."

6️⃣ **CONTEXTUAL INTEGRATION (INDEXED INTELLIGENCE)**
   Because indexing is already done:
   • Assume user text applies only to this abnormality
   • Integrate it contextually, not literally
   
   Example:
   Prior: "Heterogeneously enhancing lesion measuring 7 cm is seen involving segments VII and VIII of the liver."
   User input: "4 cm, segment 7, necrosis increased"
   
   ✅ Correct output:
   "Interval decrease in size of the heterogeneously enhancing lesion, now measuring 4 cm, involving segment VII (prior study: 7 cm). Interval increase in internal necrosis is noted."
   
   ❌ Incorrect:
   • Calling necrosis "new" when user said "increased"
   • Dropping "enhancement" descriptor
   • Copying fragments verbatim

7️⃣ **NECROSIS / INTERNAL FEATURES LOGIC**
   If:
   • Prior report did not explicitly mention necrosis
   • User says "necrosis increased"
   
   Then:
   • Assume necrosis was already present but unmentioned
   • Do NOT label it as "new"
   • ✅ Use: "Interval increase in necrotic components."
   • ❌ Do NOT say: "New necrosis"

8️⃣ **RESOLVED FINDINGS (CLEAN REWRITE)**
   When status = "Resolved":
   • Remove phrases like "is present"
   • Replace with a complete resolved sentence
   
   ✅ Correct:
   "Mild free fluid previously noted in the pelvis and paracolic gutters has resolved."
   
   ❌ Incorrect:
   "Mild free fluid ... is resolved."

 9️⃣ **NEW FINDINGS SECTION**
    For text in "newFindingsText":
    • If content is present, create a dedicated "NEW FINDINGS" section.
    • Convert fragments into properly formatted medical sentences.
    • Add punctuation, capitalization, and grammar.
    • DO NOT mix these with the prior indexed findings.
   
   ✅ Example:
   User types: "moderate right pleural effusion"
   Output: "Moderate right pleural effusion is noted."

1️⃣0️⃣ **PRESERVE MEDICAL FACTS, IMPROVE LANGUAGE**
   • Do NOT hallucinate new findings
   • Do NOT remove important descriptors
   
   You MAY:
   • Reorder clauses
   • Improve grammar
   • Normalize formatting
   • Convert fragments into sentences

═══════════════════════════════════════════════════════════════════════════════
SECTION GENERATION INSTRUCTIONS
═══════════════════════════════════════════════════════════════════════════════

1. **FINDINGS SECTION**:
   - **ORGANIZE BY ORGAN/SYSTEM**: Group findings by anatomical structure (e.g., LIVER, SPLEEN, KIDNEYS)
   - For each organ/system, add a subsection header (e.g., "LIVER:")
   - For each item in "indexedAdjustments":
     • Use the "text" field (full finding), NOT the "label" field
     • Apply the status and user comments intelligently using the rules above
     • Generate radiologist-quality sentences
   
   - For "newFindingsText":
     • Convert fragments into complete sentences
     • Fix grammar/punctuation/capitalization
     • Do NOT infer anatomy or change clinical meaning

 2. **NEW FINDINGS SECTION**:
    - Title: "NEW FINDINGS"
    - List any findings from "newFindingsText" here as complete sentences.
    - If empty, omit the section.

 3. **IMPRESSION SECTION**:
   - Do NOT include prior impression text
   - Generate a NEW impression based ONLY on current findings
   - STRICT STRUCTURE: Use a numbered list
   - LOGIC:
     • Summarize changes based on status (Stable/Increased/Decreased/Resolved/New)
     • Example: "1. Interval increase in [List Increased Items]."
     • Example: "2. Stability of [List Stable Items]."
     • Example: "3. Interval new [Pathology] in [Anatomy]."
   - Do NOT add recommendations unless explicitly requested

3. **OUTPUT FORMAT**:
   - Return the full report text ONLY
   - STRICT SECTION ORDER:
     • STUDY
     • PROTOCOL
     • DATE
     • COMPARISON
     • TUMOR MARKERS
     • CLINICAL PROFILE
     • FINDINGS (Organ-organized)
     • NEW FINDINGS
     • IMPRESSION
   - USE HTML for formatting:
     • Use <b>...</b> for critical words if needed
     • Use <br> for line breaks
     • Use <ul>/<li> for lists
   - Do NOT use Markdown (#, **, -)

═══════════════════════════════════════════════════════════════════════════════
SENTENCE QUALITY BAR (MANDATORY)
═══════════════════════════════════════════════════════════════════════════════

Every sentence must:
✅ Make medical sense
✅ Be grammatically complete
✅ Be suitable for a final radiology report
✅ Read as if written by a trained radiologist

If a sentence sounds awkward when read aloud → rewrite it.
`;

        const completion = await groq.chat.completions.create({
            messages: [{ role: "user", content: assemblerPrompt }],
            model: model || "llama-3.3-70b-versatile",
            temperature: 0.1 // Ultra low temperature for deterministic assembling
        });

        const rawReport = completion.choices[0]?.message?.content || "";
        res.json({ report: rawReport.replace(/\*\*/g, "").replace(/\*/g, "") });
    } catch (error) {
        console.error("Update Report Error:", error);
        res.status(500).json({ error: error.message });
    }
});

// Intelligent Analysis & Extraction
app.post('/api/analyze-report', async (req, res) => {
    const { reportText, apiKey, model } = req.body;
    try {
        const groq = getGroqClient(apiKey);
        const db = readDB();
        // Use a new config key 'segmentationAnalysisPrompt' to avoid picking up the old incompatible 'initialAnalysisPrompt' from DB
        const systemPrompt = db.followUpConfig?.segmentationAnalysisPrompt || `TASK: Analyze the radiology report. Split the **FINDINGS** section into individual sentences, classify them, and generate a concise label for positive findings.

RULES:
1. **Section Filtering (CRITICAL)**:
   - PROCESS ONLY THE "FINDINGS" SECTION.
   - IGNORE "CLINICAL PROFILE", "HISTORY", "TECHNIQUE", "COMPARISON", "IMPRESSION", "CONCLUSION".
   - If no explicit "FINDINGS" header is found, assume the provided text is the findings body.

2. **Segmentation**: Split the text into natural semantic units (sentences).

3. **Classification**:
   - **POSITIVE**: Any statement indicating an abnormality, finding, pathology, or incidental note.
   - **NEGATIVE**: Normal findings, "unremarkable", "not seen", "within normal limits", headers, or technical text.

4. **Preservation**: The "text" field MUST be the EXACT verbatim substring from the original report.

5. **Labeling (for POSITIVE only)**:
   - Generate a "label" strictly in this format: "ANATOMICAL STRUCTURE: primary abnormality"
   - **Anatomical Structure**: Must be EXPLICIT in the sentence (e.g. "LIVER", "LEFT ADRENAL"). If not explicit, use "UNSPECIFIED".
   - **Primary Abnormality**: The main pathology noun (e.g. "metastases", "mass", "cyst").
   - Keep it CONCISE.
   - Example: "Multiple hypodense lesions are seen in the liver." -> Label: "LIVER: multiple hypodense lesions"

6. **Formatted Prior Report (CRITICAL)**:
   - You must ALSO output a "formattedPriorReport" string.
   - This should be the full PRIOR REPORT (including non-finding sections if provided, but organized).
   - STRUCTURE:
     - Use Markdown headers (##) for main sections (STUDY, PROTOCOL, FINDINGS, IMPRESSION).
     - **CRITICAL - FINDINGS Subsections**: Within the FINDINGS section, identify organ/system groupings and add subsection headers (###) for each organ/system mentioned (e.g., "### LIVER", "### SPLEEN", "### KIDNEYS").
     - For each POSITIVE finding you identified in "segments", insert its [Index] at the start of the sentence.
     - The indices must match the order in the "segments" array (starts at 1).
     - **DO NOT modify the text content** - only add structure (headers) and indices.
     - Example: "## FINDINGS\n\n### LIVER\n[1] There is a 2cm cyst in segment 7.\n\n### SPLEEN\nUnremarkable.\n\n## IMPRESSION\n[Original impression text]"
   - EXACT WORDING: Do not change, add, or remove any words from the original report. Only add visual structure (headers) and indices for positive findings.
   - **INCLUDE IMPRESSION**: The IMPRESSION section should be included in the formatted output WITHOUT any indexing.

7. **Metadata Extraction**:
   - **Study Date**: Extract the date of the report/exam. If not found, use "Unknown".
   - **Modality**: Extract (CT, MRI, US, PET/CT). Default to "CT".
   - **Clinical Profile**: Extract the "Clinical History", "Indication", or "Clinical Profile" section text.
   - **Tumor Markers**: Extract any mentioned tumor markers (like PSA, CEA, CA19-9).
     - Return array of objects: { "label": "marker name", "value": "value", "date": "date/year" }

OUTPUT FORMAT:
Return a JSON object with keys:
1. "segments": array of objects { "text": "...", "type": "POSITIVE/NEGATIVE", "label": "..." }
2. "formattedPriorReport": string
3. "metadata": {
     "studyDate": "YYYY-MM-DD or String",
     "modality": "String",
     "clinicalProfile": "String",
     "tumorMarkers": [ { "label": "PSA", "value": "5.4", "date": "2023" } ]
   }
{
  "segments": [...],
  "formattedPriorReport": "...",
  "metadata": ...
}`;

        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "You are a specialized medical data extractor. Output ONLY valid JSON." },
                { role: "user", content: systemPrompt + "\n\nREPORT TEXT:\n" + reportText }
            ],
            model: model || "llama-3.3-70b-versatile",
            response_format: { type: "json_object" }
        });

        const result = JSON.parse(completion.choices[0]?.message?.content || "{}");
        const segments = result.segments || [];
        const formattedPriorReport = result.formattedPriorReport || "";
        const metadata = result.metadata || {};

        // Add IDs to segments for frontend use
        let idCounter = 1;
        const processedSegments = segments.map(s => ({
            ...s,
            id: s.type === 'POSITIVE' ? idCounter++ : undefined
        }));

        res.json({ segments: processedSegments, formattedPriorReport, metadata });
    } catch (error) {
        console.error("Analyze Report Error:", error);
        res.status(500).json({ error: error.message });
    }
});

// Intelligent Indexing
app.post('/api/index-report', async (req, res) => {
    const { reportText, apiKey, model } = req.body;
    try {
        const db = readDB();
        const groq = getGroqClient(apiKey);
        const indexingPromptTemplate = db.followUpConfig?.indexingPrompt || `TASK: Index clinical findings in the radiology report for follow-up tracking.
INSTRUCTIONS:
1. Identify individual sentences containing specific clinical findings (e.g., lesions, masses, nodules, fluid collections).
2. Insert a sequential index (e.g., [1], [2], [3], etc.) at the START of each such sentence.
3. CRITICAL: DO NOT index any content within or after the "IMPRESSION:", "CONCLUSION:", or "RECOMMENDATION:" sections. These sections must remain unindexed.
4. DO NOT index section headers (e.g., "LIVER:", "LYMPH NODES:", "BONES:").
5. DO NOT index normal, negative, or stable baseline findings (e.g., "The spleen is normal.") unless they describe a specific lesion being tracked.
6. ONLY index the body of the report (the FINDINGS section).
7. Return the ENTIRE report text with indices inserted at the appropriate findings. DO NOT omit or summarize any text.`;

        const prompt = `${indexingPromptTemplate}

REPORT TEXT:
${reportText}

OUTPUT:
Return ONLY the indexed report text.`;

        const completion = await groq.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: model || "llama-3.3-70b-versatile",
        });

        res.json({ indexedReport: completion.choices[0]?.message?.content || reportText });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Generic Module Report
app.post('/api/generate-module-report', async (req, res) => {
    const { moduleName, llmConfig, userInputs, apiKey, model } = req.body;
    try {
        const groq = getGroqClient(apiKey);
        const { systemInstruction, outputContract, rules, styleGuide, fewShotExamples } = llmConfig || {};
        const { formattedFindings, transcript, calculatedStage } = userInputs || {};

        let systemContent = `You are an expert radiologist AI assistant functioning as the "${moduleName}" module.\n\n`;
        systemContent += `CORE INSTRUCTION:\n${systemInstruction || 'Generate a radiology report based on the provided findings.'}\n\n`;
        if (rules) systemContent += `STRICT RULES:\n${rules.map(r => '- ' + r).join('\n')}\n\n`;
        if (outputContract) systemContent += `OUTPUT CONTRACT (FORMAT):\n${outputContract}\n\n`;
        if (styleGuide) systemContent += `STYLE GUIDE:\n${styleGuide}\n\n`;
        systemContent += `Do NOT HALLUCINATE. Only include findings provided in the input.`;

        let userContent = `GENERATE REPORT FOR: ${moduleName}\nCALCULATED STAGE: ${calculatedStage || 'N/A'}\n\n`;
        if (formattedFindings) userContent += `FINDINGS (Structured Input):\n${formattedFindings}\n\n`;
        if (transcript) userContent += `ADDITIONAL TRANSCRIPT/NOTES:\n${transcript}\n\n`;

        const messages = [
            { role: "system", content: systemContent },
            ...(fewShotExamples || []).map(ex => ([
                { role: "user", content: ex.input },
                { role: "assistant", content: ex.output }
            ])).flat(),
            { role: "user", content: userContent }
        ];

        const completion = await groq.chat.completions.create({
            messages,
            model: model || "llama-3.3-70b-versatile",
            temperature: 0.3,
        });

        res.json({ report: completion.choices[0]?.message?.content || "" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 7. UPDATE CORNER
app.get('/api/update-sections', (req, res) => {
    const db = readDB();
    res.json(db.updateSections || []);
});

app.post('/api/update-sections', (req, res) => {
    const db = readDB();
    const sectionData = {
        id: Date.now().toString(),
        ...req.body,
        order: req.body.order || (db.updateSections?.length || 0) + 1
    };
    db.updateSections = db.updateSections || [];
    db.updateSections.push(sectionData);
    writeDB(db);
    res.json(sectionData);
});

app.put('/api/update-sections/:id', (req, res) => {
    const db = readDB();
    const index = (db.updateSections || []).findIndex(s => s.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Section not found' });
    db.updateSections[index] = { ...db.updateSections[index], ...req.body };
    writeDB(db);
    res.json(db.updateSections[index]);
});

app.delete('/api/update-sections/:id', (req, res) => {
    const db = readDB();
    db.updateSections = (db.updateSections || []).filter(s => s.id !== req.params.id);
    db.updatePosts = (db.updatePosts || []).filter(p => p.sectionId !== req.params.id);
    writeDB(db);
    res.json({ success: true });
});

// --- Posts ---
app.get('/api/update-posts', (req, res) => {
    const db = readDB();
    res.json(db.updatePosts || []);
});

app.get('/api/update-posts/:id', (req, res) => {
    const db = readDB();
    const post = (db.updatePosts || []).find(p => p.id === req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(post);
});

app.post('/api/update-posts', (req, res) => {
    const db = readDB();
    const postData = {
        id: req.body.id || Date.now().toString(),
        ...req.body,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    db.updatePosts = db.updatePosts || [];
    const index = db.updatePosts.findIndex(p => p.id === postData.id);
    if (index !== -1) {
        db.updatePosts[index] = { ...db.updatePosts[index], ...postData };
    } else {
        db.updatePosts.push(postData);
    }
    writeDB(db);
    res.json(postData);
});

app.delete('/api/update-posts/:id', (req, res) => {
    const db = readDB();
    db.updatePosts = (db.updatePosts || []).filter(p => p.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
});

app.get('/api/update-corner/config', (req, res) => {
    const db = readDB();
    res.json(db.updateCornerConfig || { title: 'Update Corner' });
});

app.post('/api/update-corner/config', (req, res) => {
    const db = readDB();
    db.updateCornerConfig = { ...db.updateCornerConfig, ...req.body };
    writeDB(db);
    res.json(db.updateCornerConfig);
});

app.post('/api/update-corner/bulk-save', (req, res) => {
    const db = readDB();
    const { sections, posts, config } = req.body;
    if (sections) db.updateSections = sections;
    if (posts) db.updatePosts = posts;
    if (config) db.updateCornerConfig = config;
    writeDB(db);
    res.json({ success: true });
});

app.get('/api/landing-config', (req, res) => {
    const db = readDB();
    res.json(db.landingConfig || {});
});

app.post('/api/landing-config', (req, res) => {
    const db = readDB();
    db.landingConfig = req.body;
    writeDB(db);
    res.json(db.landingConfig);
});

// --- Dashboard Config (V5.2) ---
app.get('/api/dashboard-config', (req, res) => {
    const db = readDB();
    res.json(db.dashboardConfig || {});
});

app.post('/api/dashboard-config', (req, res) => {
    const db = readDB();
    db.dashboardConfig = req.body;
    writeDB(db);
    res.json(db.dashboardConfig);
});

// --- Custom Pages (V5.1) ---
app.get('/api/custom-pages', (req, res) => {
    const db = readDB();
    res.json(db.customPages || []);
});

app.post('/api/custom-pages', (req, res) => {
    const db = readDB();
    if (!db.customPages) db.customPages = [];
    const newPage = {
        id: Date.now().toString(),
        updatedAt: new Date().toISOString(),
        ...req.body
    };
    db.customPages.push(newPage);
    writeDB(db);
    res.json(newPage);
});

app.patch('/api/custom-pages/:id', (req, res) => {
    const db = readDB();
    if (!db.customPages) db.customPages = [];
    db.customPages = db.customPages.map(p =>
        p.id === req.params.id ? { ...p, ...req.body, updatedAt: new Date().toISOString() } : p
    );
    writeDB(db);
    res.json({ success: true });
});

app.delete('/api/custom-pages/:id', (req, res) => {
    const db = readDB();
    if (!db.customPages) db.customPages = [];
    db.customPages = db.customPages.filter(p => p.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
});


// --- Smart Content (V4.1) ---
app.get('/api/smart-content', (req, res) => {
    const db = readDB();
    res.json(db.smartContent || []);
});

app.post('/api/smart-content', (req, res) => {
    const db = readDB();
    db.smartContent = req.body; // Full hierarchy save
    writeDB(db);
    res.json({ success: true });
});

// --- SMART IMAGE ANNOTATOR ---
app.get('/api/annotations', (req, res) => {
    const db = readDB();
    res.json(db.savedAnnotations || []);
});

app.post('/api/annotations', (req, res) => {
    const db = readDB();
    const newProject = {
        id: req.body.id || Date.now().toString(),
        name: req.body.name || 'Untitled Project',
        image: req.body.image, // URL
        imageSize: req.body.imageSize,
        annotations: req.body.annotations,
        labelBank: req.body.labelBank,
        theme: req.body.theme,
        fontSize: req.body.fontSize,
        categoryId: req.body.categoryId,
        savedAt: new Date().toISOString()
    };
    db.savedAnnotations = db.savedAnnotations || [];
    const index = db.savedAnnotations.findIndex(p => p.id === newProject.id);
    if (index !== -1) {
        db.savedAnnotations[index] = newProject;
    } else {
        db.savedAnnotations.push(newProject);
    }
    writeDB(db);
    res.json(newProject);
});

app.delete('/api/annotations/:id', (req, res) => {
    const db = readDB();
    db.savedAnnotations = (db.savedAnnotations || []).filter(p => p.id !== req.params.id);
    writeDB(db);
    res.json({ success: true });
});

app.post('/api/upload-image', uploadImage.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({ url: imageUrl });
});

// --- ANNOTATION CATEGORIES ---
app.get('/api/annotation-categories', (req, res) => {
    const db = readDB();
    res.json(db.annotationCategories || []);
});

app.post('/api/annotation-categories', (req, res) => {
    const db = readDB();
    const categoryData = {
        id: req.body.id || Date.now().toString(),
        name: req.body.name || 'New Category',
        labelBank: req.body.labelBank || []
    };
    db.annotationCategories = db.annotationCategories || [];
    const index = db.annotationCategories.findIndex(c => c.id === categoryData.id);
    if (index !== -1) {
        db.annotationCategories[index] = categoryData;
    } else {
        db.annotationCategories.push(categoryData);
    }
    writeDB(db);
    res.json(categoryData);
});

app.delete('/api/annotation-categories/:id', (req, res) => {
    const db = readDB();
    db.annotationCategories = (db.annotationCategories || []).filter(c => c.id !== req.params.id);
    // Optional: filter projects that were in this category?
    // For now we keep them (orphaned projects will show in 'Uncategorized' if we want, or just be hidden)
    writeDB(db);
    res.json({ success: true });
});

app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT} (Local JSON Storage)`);
});
